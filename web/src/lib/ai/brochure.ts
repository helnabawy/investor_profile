import "server-only";
import { generateText } from "ai";
import type { LanguageModelV4 } from "@ai-sdk/provider";
import { resolveModels, type AiConfig } from "./config";
import { fallbackModel } from "./fallback";
import type { Project } from "@/lib/types";

export const BROCHURE_MAX_CHARS = 30_000;

/** Text fields with an Arabic twin (`developer` / `developer_ar`). */
const PAIRED = ["title", "developer", "area", "city", "property_type", "bedrooms", "handover", "payment_plan", "roi", "description"] as const;
const MAX: Record<string, number> = { title: 200, description: 5000, payment_plan: 200, developer: 120, area: 120, city: 120 };

const INSTRUCTIONS = `You read the text of a real-estate developer's project brochure (mostly UAE off-plan projects) and fill a project listing.
Reply with only one JSON object. Include a key only when the brochure states it; never guess or invent prices, yields, dates or names.
Keys:
- title: the project's name (not the developer's)
- developer: the developer company, e.g. "Aldar", "Emaar"
- area: the community or district, e.g. "Saadiyat Island", "Dubai Marina"
- city: e.g. "Abu Dhabi", "Dubai"
- property_type: e.g. "Apartments", "Villas & Townhouses"
- status: "off-plan", "ready" or "sold-out"
- bedrooms: the unit mix in short form, e.g. "Studio – 3 BR"
- price_from: the lowest starting price as a plain number, e.g. 1450000
- currency: a 3-letter code, AED when the brochure says AED or Dirham
- handover: the completion date, e.g. "Q4 2028"
- payment_plan: the plan in short form, e.g. "60/40" or "10% booking, 50% during construction, 40% on handover"
- roi: an expected yield only when the brochure gives one, e.g. "7%"
- description: 2–4 sentences in English describing the project for buyers, using only facts from the brochure
- amenities: an array of short amenity names, at most 20
For each text key above you may also add the Arabic version with the suffix "_ar" (title_ar, developer_ar, area_ar, city_ar, property_type_ar, bedrooms_ar, handover_ar, payment_plan_ar, roi_ar, description_ar, amenities_ar) but only when the brochure itself has that text in Arabic.
Write English values in English even when the brochure text around them is Arabic.`;

const str = (v: unknown, max = 500) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);
const list = (v: unknown) =>
  Array.isArray(v) ? v.map((x) => str(x, 80)).filter((x): x is string => !!x).slice(0, 40) : undefined;

/** Reads project details out of a brochure's text with the site's AI provider. Only fields found are returned. */
export async function extractProjectFromBrochure(ai: AiConfig, text: string): Promise<Partial<Project>> {
  const models = resolveModels(ai);
  if (!models.length) throw new Error("no-provider");
  const { text: reply } = await generateText({
    model: fallbackModel(models.map((m) => m.model as LanguageModelV4)),
    instructions: INSTRUCTIONS,
    prompt: text.slice(0, BROCHURE_MAX_CHARS),
    temperature: 0.1,
    maxOutputTokens: 3000,
    maxRetries: models.length > 1 ? 0 : 1,
    timeout: { totalMs: 55_000 },
    providerOptions: { anthropic: { effort: "low" }, groq: { reasoningEffort: "low" } },
  });
  const raw = JSON.parse(reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1)) as Record<string, unknown>;

  const out: Partial<Project> = {};
  const put = (k: string, v: unknown) => { if (v !== undefined) (out as Record<string, unknown>)[k] = v; };
  for (const k of PAIRED) {
    put(k, str(raw[k], MAX[k]));
    put(`${k}_ar`, str(raw[`${k}_ar`], MAX[k]));
  }
  put("amenities", list(raw.amenities));
  put("amenities_ar", list(raw.amenities_ar));
  const status = String(raw.status ?? "").toLowerCase().replace(/[\s_-]/g, "");
  put("status", status === "ready" ? "ready" : status === "soldout" ? "sold-out" : status === "offplan" ? "off-plan" : undefined);
  const price = Number(String(raw.price_from ?? "").replace(/[^\d.]/g, ""));
  put("price_from", Number.isFinite(price) && price > 0 ? price : undefined);
  const cur = str(raw.currency, 3)?.toUpperCase();
  put("currency", cur && /^[A-Z]{3}$/.test(cur) ? cur : undefined);
  return out;
}

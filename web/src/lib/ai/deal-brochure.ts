import "server-only";
import { generateText } from "ai";
import type { LanguageModelV4 } from "@ai-sdk/provider";
import { resolveModels, type AiConfig } from "./config";
import { fallbackModel } from "./fallback";
import type { Deal } from "@/lib/types";
import { BROCHURE_MAX_CHARS } from "./brochure";

const INSTRUCTIONS = `You read the text of a real-estate project's brochure and fill a deal listing for a unit in that project.
Reply with only one JSON object. Include a key only when the brochure states it; never guess or invent a unit, size, room count, dates, prices, buyer details or amenities.
Keys:
- unit: the specific unit description, e.g. "2 BR, Tower B, high floor", only when stated
- project_name: the project's name
- area: the community or district
- property_type: e.g. "Apartment", "Villa", "Townhouse"
- bedrooms: number or type, e.g. "2" or "Studio"
- bathrooms: number
- size: the unit's size with units, e.g. "1,250 sq ft"
- description: 2–4 sentences in English describing the unit using only facts from the brochure
- amenities: an array of short amenity names, at most 20
For each text key above you may also add the Arabic version with the suffix "_ar" (unit_ar, project_name_ar, area_ar, property_type_ar, bedrooms_ar, description_ar, amenities_ar) but only when the brochure itself has that text in Arabic.
Write English values in English even when the brochure text around them is Arabic.
Do not return prices, currency, dates, paid amounts or buyer details; those belong to the completed deal and must be entered separately.`;

const MAX: Record<string, number> = {
  unit: 120, project_name: 160, area: 120, property_type: 60, bedrooms: 20,
  bathrooms: 20, size: 40, description: 4000,
};
const str = (v: unknown, max: number) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;
const list = (v: unknown) =>
  Array.isArray(v) ? v.map((x) => str(x, 80)).filter((x): x is string => !!x).slice(0, 20) : undefined;

/** Reads only descriptive unit details from a brochure, never completed-deal financial data. */
export async function extractDealFromBrochure(ai: AiConfig, text: string): Promise<Partial<Deal>> {
  const models = resolveModels(ai);
  if (!models.length) throw new Error("no-provider");
  const { text: reply } = await generateText({
    model: fallbackModel(models.map((m) => m.model as LanguageModelV4)),
    instructions: INSTRUCTIONS,
    prompt: text.slice(0, BROCHURE_MAX_CHARS),
    temperature: 0.1,
    maxOutputTokens: 2500,
    maxRetries: models.length > 1 ? 0 : 1,
    timeout: { totalMs: 55_000 },
    providerOptions: { anthropic: { effort: "low" }, groq: { reasoningEffort: "low" } },
  });
  const raw = JSON.parse(reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1)) as Record<string, unknown>;
  const out: Partial<Deal> = {};
  const put = (k: string, v: unknown) => { if (v !== undefined) (out as Record<string, unknown>)[k] = v; };
  for (const k of Object.keys(MAX)) {
    const value = (k === "bedrooms" || k === "bathrooms") && typeof raw[k] === "number" && Number.isFinite(raw[k])
      ? String(raw[k])
      : str(raw[k], MAX[k]);
    put(k, value);
    if (k !== "bathrooms" && k !== "size") put(`${k}_ar`, str(raw[`${k}_ar`], MAX[k]));
  }
  put("amenities", list(raw.amenities));
  put("amenities_ar", list(raw.amenities_ar));
  return out;
}

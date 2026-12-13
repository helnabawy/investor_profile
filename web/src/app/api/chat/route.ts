import { headers } from "next/headers";
import {
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type ModelMessage,
  type UIMessage,
  type UIMessageChunk,
} from "ai";
import type { LanguageModelV4 } from "@ai-sdk/provider";
import { getTenantBySite, tenantPlan } from "@/lib/tenant";
import { supabaseAdmin } from "@/lib/supabase/server";
import { resolveModels } from "@/lib/ai/config";
import { fallbackModel } from "@/lib/ai/fallback";
import { buildInstructions, loadCatalogue, loadDeals, retrieveSnippets } from "@/lib/ai/knowledge";
import { chatTools } from "@/lib/ai/tools";
import { clientHash, LIMITS, minutesAgo } from "@/lib/rate-limit";
import { corsFor, preflight } from "@/lib/cors";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { SITE } from "@/lib/i18n/site";
import { siteLocales } from "@/lib/tenant";

// Leaves room for the model timeouts below, so a slow or rate-limited provider ends in a readable
// error instead of the platform cutting the stream off with the visitor still waiting.
export const maxDuration = 60;

const MAX_HISTORY = 20;
const MAX_INPUT_CHARS = 2000;

const json = (status: number, error: string, headers?: HeadersInit) => Response.json({ error }, { status, headers });

// Browser preflight for chat calls made from an exported copy of the site.
export async function OPTIONS(req: Request) {
  const site = (await headers()).get("x-site");
  return preflight(req, site ? await getTenantBySite(site) : null);
}

export async function POST(req: Request) {
  const h = await headers();
  const site = h.get("x-site");
  // Only the visitor's newest message is taken from the request. Earlier turns come from our own
  // chat_messages table, so a client cannot inflate the prompt or forge assistant replies.
  const body = (await req.json().catch(() => null)) as { messages?: UIMessage[]; sessionId?: string; locale?: string } | null;
  const tenant = site ? await getTenantBySite(site) : null;
  // The language of the page the visitor is on; the concierge answers and errors in it.
  const locale: Locale = isLocale(body?.locale) ? body.locale : tenant ? siteLocales(tenant).defaultLocale : "en";
  const m = SITE[locale].api;
  if (!site) return json(400, m.unknownSite);
  if (!tenant || tenant.ai_config?.enabled === false) return json(404, m.chatUnavailable);
  const cors = corsFor(req, tenant);
  if (!cors) return json(403, m.chatNotAllowed);

  const last = body?.messages?.at(-1);
  const lastText = last?.parts?.map((p) => (p.type === "text" ? p.text : "")).join("").trim() ?? "";
  if (!last || last.role !== "user" || !lastText) return json(400, m.noMessage, cors);
  if (lastText.length > MAX_INPUT_CHARS) return json(413, m.tooLong, cors);

  const db = supabaseAdmin();
  const client = clientHash(h);
  const started = Date.now();
  const since = new Date(Date.now() - 86_400_000).toISOString();

  // Everything the reply needs is read in parallel, so the visitor waits for about three database
  // round trips before the model is called instead of seven. The session and prompt data are loaded
  // even for a request the rate limits then refuse; that costs a few reads, not a model call.
  const [{ count: recent }, { count: today }, { count: daily }, sessionId, catalogue, snippets, deals] = await Promise.all([
    // Rate limits: per visitor (survives session rotation), per tenant per day, per session burst (below).
    db.from("chat_messages").select("id", { count: "exact", head: true }).eq("client_hash", client).eq("role", "user").gte("created_at", minutesAgo(10)),
    db.from("chat_messages").select("id", { count: "exact", head: true }).eq("client_hash", client).eq("role", "user").gte("created_at", minutesAgo(24 * 60)),
    db.from("chat_messages").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).eq("role", "user").gte("created_at", since),
    ensureSession(db, tenant.id, body?.sessionId),
    loadCatalogue(db, tenant.id),
    retrieveSnippets(db, tenant.id, lastText),
    loadDeals(db, tenant.id),
  ]);
  if ((recent ?? 0) >= LIMITS.chatPer10Min || (today ?? 0) >= LIMITS.chatPerDay) {
    return json(429, m.tooMany, cors);
  }
  if ((daily ?? 0) >= tenantPlan(tenant).dailyChat) {
    return json(429, m.busy, cors);
  }

  const [{ count: burst }, { data: past }] = await Promise.all([
    db.from("chat_messages").select("id", { count: "exact", head: true })
      .eq("session_id", sessionId).eq("role", "user").gte("created_at", new Date(Date.now() - 60_000).toISOString()),
    db.from("chat_messages").select("role,content").eq("session_id", sessionId).order("created_at", { ascending: false }).limit(MAX_HISTORY - 1),
  ]);
  if ((burst ?? 0) >= 8) return json(429, m.slowDown, cors);

  const models = resolveModels(tenant.ai_config ?? {});
  if (!models.length) return json(503, "No AI provider configured. Set GOOGLE_GENERATIVE_AI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY or ANTHROPIC_API_KEY.", cors);

  const history: ModelMessage[] = [
    ...((past ?? []) as { role: "user" | "assistant"; content: string }[]).reverse().map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: lastText },
  ];
  // Saved while the model starts answering; the reply is stored only after it, so the two stay in order.
  const savedQuestion = db.from("chat_messages")
    .insert({ session_id: sessionId, tenant_id: tenant.id, role: "user", content: lastText, client_hash: client })
    .then(({ error }) => { if (error) console.error("[chat] could not save the question", error); });
  const prepMs = Date.now() - started;

  const result = streamText({
    model: fallbackModel(models.map((m) => m.model as LanguageModelV4)),
    instructions: buildInstructions(tenant, catalogue, snippets, locale, deals),
    messages: history,
    tools: chatTools(db, tenant, sessionId, locale),
    stopWhen: isStepCount(4),
    // With a fallback, an overloaded model is skipped rather than retried (a retry of a 503 "high demand"
    // can take ~10s and usually fails again). A single model gets one retry.
    maxRetries: models.length > 1 ? 0 : 1,
    // A stuck first model is skipped after 12s by fallbackModel, so allow time for the next one.
    timeout: { firstChunkMs: 28_000, totalMs: 45_000 },
    temperature: tenant.ai_config?.temperature ?? 0.4,
    maxOutputTokens: 600,
    // Claude thinks before answering by default (medium effort on Haiku 5.5), which makes a chat reply
    // wait several seconds. Short concierge answers don't need it. Groq's gpt-oss models reason too.
    providerOptions: { anthropic: { effort: "low" }, groq: { reasoningEffort: "low" } },
    onEnd: async ({ text }) => {
      await savedQuestion;
      if (!text?.trim()) return;
      await db.from("chat_messages").insert({ session_id: sessionId, tenant_id: tenant.id, role: "assistant", content: text });
      await db.from("chat_sessions").update({ updated_at: new Date().toISOString() }).eq("id", sessionId);
    },
    onError: ({ error }) => console.error("[chat] stream error", error),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: (error) => {
        console.error("[chat] failed", error);
        return visitorError(error, locale);
      },
    }).pipeThrough(
      // A timeout ends the stream as an "abort", which the chat would show as a silent stop.
      new TransformStream<UIMessageChunk, UIMessageChunk>({
        transform(chunk, out) {
          if (chunk.type === "abort") {
            console.error("[chat] timed out", chunk);
            out.enqueue({ type: "error", errorText: m.timeout });
          } else out.enqueue(chunk);
        },
      }),
    ),
    // Time spent before the model was called, readable in the browser's network panel.
    headers: { ...cors, "server-timing": `prep;dur=${prepMs}` },
  });
}

/** What the visitor sees when the model fails: the cause in plain words, never the provider's raw error. */
function visitorError(error: unknown, locale: Locale) {
  const m = SITE[locale].api;
  const e = error as { name?: string; message?: string; statusCode?: number } | undefined;
  const text = `${e?.name ?? ""} ${e?.message ?? ""}`;
  if (e?.statusCode === 429 || /429|quota|rate.?limit|resource.?exhausted/i.test(text)) return m.usageLimit;
  if (e?.statusCode === 503 || /overload|unavailable|503|high demand|try again later/i.test(text)) return m.veryBusy;
  if (/timeout|timed out|abort|no output within/i.test(text)) return m.timeout;
  if (e?.statusCode === 400 || e?.statusCode === 401 || e?.statusCode === 403 || e?.statusCode === 404 || /api key|permission|not found|does not exist/i.test(text)) return m.notAvailable;
  return m.couldNotAnswer;
}

// The widget generates the session id (kept in localStorage) so it can resume conversations.
async function ensureSession(db: ReturnType<typeof supabaseAdmin>, tenantId: string, id?: string) {
  const valid = id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (valid) {
    const { data } = await db.from("chat_sessions").select("id,tenant_id").eq("id", id).maybeSingle();
    if (data?.tenant_id === tenantId) return data.id as string;
    if (!data) {
      const { error } = await db.from("chat_sessions").insert({ id, tenant_id: tenantId });
      if (!error) return id;
    }
  }
  const { data, error } = await db.from("chat_sessions").insert({ tenant_id: tenantId }).select("id").single();
  if (error) throw error;
  return data.id as string;
}

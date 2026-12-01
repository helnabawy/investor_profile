import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { getTenantBySite } from "@/lib/tenant";
import { supabaseAdmin } from "@/lib/supabase/server";
import { PREVIEW_COOKIE, verifyPreviewToken } from "@/lib/preview";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|pingdom|monitor/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Records one page view or WhatsApp tap on an agent's site (sent with navigator.sendBeacon).
 * Always answers 204 so it never shows an error to a visitor. Skips bots, unpublished sites and the
 * agent's own previews from the dashboard.
 */
export async function POST(req: Request) {
  const h = await headers();
  const done = () => new Response(null, { status: 204 });
  const ua = h.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return done();
  const site = h.get("x-site");
  const tenant = site ? await getTenantBySite(site) : null;
  if (!tenant) return done();
  const preview = (await cookies()).get(PREVIEW_COOKIE)?.value;
  if (preview && verifyPreviewToken(preview) === tenant.id) return done();

  const body = (await req.json().catch(() => null)) as { kind?: string; path?: string; ref?: string; locale?: string } | null;
  const kind = body?.kind === "whatsapp" ? "whatsapp" : "view";
  const path = typeof body?.path === "string" && body.path.startsWith("/") ? body.path.split(/[?#]/)[0].slice(0, 300) : null;
  if (!path) return done();
  const project = path.match(/^\/projects\/([0-9a-f-]{36})$/)?.[1];
  // Only the referring site's host, and only when it is another site (not the agent's own pages).
  let referrer: string | null = null;
  try {
    const r = new URL(String(body?.ref ?? ""));
    const self = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(":")[0];
    if (r.hostname && r.hostname !== self) referrer = r.hostname.replace(/^www\./, "").slice(0, 120);
  } catch {}

  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dubai" }).format(new Date());
  const ip = (process.env.TRUSTED_IP_HEADER && h.get(process.env.TRUSTED_IP_HEADER)) || h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
  const salt = process.env.PREVIEW_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "onroad";
  const visitor = createHash("sha256").update(`${salt}|${day}|${tenant.id}|${ip}|${ua}`).digest("base64url").slice(0, 22);

  await supabaseAdmin().from("site_events").insert({
    tenant_id: tenant.id, day, kind, path, project_id: project && UUID.test(project) ? project : null, referrer,
    locale: body?.locale === "ar" ? "ar" : "en", visitor,
  }).then(({ error }) => error && console.error("[track]", error.message));
  return done();
}

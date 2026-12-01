import "server-only";
import { createHmac } from "node:crypto";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { supabaseAdmin } from "./supabase/server";

/**
 * True for addresses a webhook must never reach: loopback, private, link-local, carrier-grade NAT,
 * multicast/reserved, and their IPv6 equivalents. Agents type the URL, so without this check the
 * server could be pointed at its own database or a cloud metadata endpoint.
 */
export function isPrivateAddress(ip: string) {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19));
  }
  const v6 = ip.toLowerCase();
  if (v6.startsWith("::ffff:")) return isPrivateAddress(v6.slice(7));
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80") || v6.startsWith("ff");
}

/** A webhook URL is usable when it is https and every address its host resolves to is public. */
export async function checkWebhookUrl(raw: string): Promise<"ok" | "invalid" | "private"> {
  let url: URL;
  try { url = new URL(raw); } catch { return "invalid"; }
  if (url.protocol !== "https:" || url.username || url.password || raw.length > 500) return "invalid";
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal") || host.endsWith(".local")) return "private";
  try {
    const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
    if (!addrs.length || addrs.some((a) => isPrivateAddress(a.address))) return "private";
  } catch { return "invalid"; }
  return "ok";
}

/**
 * POSTs one event to the tenant's webhook, signed so the receiver can check it came from OnRoad:
 *   X-OnRoad-Signature: sha256=<hex HMAC-SHA256 of the raw body, keyed with the tenant's secret>
 * Never throws; returns the HTTP status (0 when not sent). Redirects are not followed.
 */
export async function sendWebhook(tenantId: string, event: string, data: unknown, override?: { url: string; secret: string }) {
  const cfg = override ?? (await supabaseAdmin().from("tenant_integrations").select("webhook_url, webhook_secret").eq("tenant_id", tenantId).maybeSingle()).data;
  const url = override?.url ?? (cfg as { webhook_url?: string } | null)?.webhook_url;
  const secret = override?.secret ?? (cfg as { webhook_secret?: string } | null)?.webhook_secret;
  if (!url || !secret) return 0;
  if ((await checkWebhookUrl(url)) !== "ok") return 0;
  const body = JSON.stringify({ event, sentAt: new Date().toISOString(), data });
  const signature = createHmac("sha256", secret).update(body).digest("hex");
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": "OnRoad-Webhooks/1", "X-OnRoad-Event": event, "X-OnRoad-Signature": `sha256=${signature}` },
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });
    return res.status;
  } catch (e) {
    console.error("[webhook] send failed", tenantId, (e as Error).message);
    return 0;
  }
}

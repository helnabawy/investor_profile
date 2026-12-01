import "server-only";
import { after } from "next/server";
import { Resend } from "resend";
import { env, rootProtocol } from "./env";
import { whatsappLink } from "./format";
import { sendWebhook } from "./webhooks";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Tenant } from "./types";
import type { Locale } from "./i18n/locales";

export type LeadInput = {
  name?: string;
  email?: string;
  phone?: string;
  interest?: string;
  budget?: string;
  message?: string;
  source: "form" | "chat";
  sessionId?: string;
  clientHash?: string;
  /** Language of the page the visitor wrote from, so the agent can reply in it. */
  locale?: Locale;
};

const clip = (v: string | undefined, n = 500) => (v ? v.trim().slice(0, n) || null : null);

export async function saveLead(db: SupabaseClient, tenant: Tenant, input: LeadInput) {
  const row = {
    tenant_id: tenant.id,
    name: clip(input.name, 120),
    email: clip(input.email, 200),
    phone: clip(input.phone, 40),
    interest: clip(input.interest),
    budget: clip(input.budget, 80),
    message: clip(input.message, 4000),
    source: input.source,
    session_id: input.sessionId ?? null,
    client_hash: input.clientHash ?? null,
    locale: input.locale ?? null,
  };
  const { data, error } = await db.from("leads").insert(row).select("id, created_at").single();
  if (error) throw error;
  const id = data.id as string;
  // Email and webhook go out after the response, so a slow inbox or CRM never holds up the visitor.
  after(async () => {
    await Promise.all([
      notifyAgent(tenant, id, row).catch((e) => console.error("[leads] notify failed", e)),
      sendWebhook(tenant.id, "lead.created", {
        site: { slug: tenant.slug, name: tenant.name },
        lead: { id, createdAt: data.created_at, name: row.name, email: row.email, phone: row.phone, interest: row.interest, budget: row.budget, message: row.message, source: row.source, language: row.locale ?? "en", dashboardUrl: dashboardLink(id) },
      }),
    ]);
  });
  return id;
}

const platformUrl = () => (process.env.NEXT_PUBLIC_PLATFORM_URL?.replace(/\/$/, "") || `${rootProtocol}://${env.rootDomain}`);
const dashboardLink = (id: string) => `${platformUrl()}/admin/leads?id=${id}`;
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

type Row = { name: string | null; email: string | null; phone: string | null; interest: string | null; budget: string | null; message: string | null; source: string; locale: string | null };

async function notifyAgent(tenant: Tenant, id: string, lead: Row) {
  const to = tenant.contact?.email;
  const key = process.env.RESEND_API_KEY;
  const fields: [string, string | null][] = [
    ["Name", lead.name], ["Phone", lead.phone], ["Email", lead.email], ["Interested in", lead.interest], ["Budget", lead.budget],
    ["Message", lead.message], ["Came from", lead.source === "chat" ? "AI concierge" : "Contact form"], ["Language", lead.locale === "ar" ? "Arabic (reply in Arabic)" : "English"],
  ];
  const text = fields.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n");
  if (!key || !to) {
    console.log(`[leads] new ${lead.source} lead for ${tenant.slug}:\n  ${text.replace(/\n/g, "\n  ")}`);
    return;
  }
  const wa = whatsappLink(lead.phone ?? undefined, `Hi ${lead.name ?? ""}, this is ${tenant.name}.`.replace("Hi ,", "Hi,"));
  const button = (href: string, label: string, primary = false) =>
    `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;border-radius:8px;font-weight:600;text-decoration:none;${primary ? "background:#16a34a;color:#ffffff" : "background:#f1f1f4;color:#1c1233"}">${esc(label)}</a>`;
  const html = `<!doctype html><html><body style="margin:0;background:#f6f5f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1c1233">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;border:1px solid #e6e3ee">
<tr><td style="padding:28px 28px 8px"><p style="margin:0;font-size:13px;color:#6b6580">${esc(tenant.name)} · new ${lead.source === "chat" ? "concierge" : "website"} lead</p>
<h1 style="margin:6px 0 0;font-size:22px;line-height:1.3">${esc(lead.name ?? "A website visitor")}${lead.interest ? ` is interested in ${esc(lead.interest)}` : " sent an enquiry"}</h1></td></tr>
<tr><td style="padding:16px 28px 4px">${[wa && button(wa, "Reply on WhatsApp", true), lead.email && button(`mailto:${lead.email}`, "Reply by email"), lead.phone && button(`tel:${lead.phone.replace(/\s/g, "")}`, "Call")].filter(Boolean).join("")}</td></tr>
<tr><td style="padding:8px 28px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">
${fields.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:9px 0;border-top:1px solid #eeebf4;color:#6b6580;width:130px;vertical-align:top">${esc(k)}</td><td dir="auto" style="padding:9px 0;border-top:1px solid #eeebf4;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}
</table></td></tr>
<tr><td style="padding:12px 28px 28px"><a href="${esc(dashboardLink(id))}" style="color:#6a2bd1;font-weight:600">Open this lead in your dashboard →</a></td></tr>
</table><p style="font-size:12px;color:#8a849c;margin:16px 0 0">Sent by OnRoad because someone contacted you through your website.</p>
</td></tr></table></body></html>`;
  await new Resend(key).emails.send({
    from: process.env.LEADS_FROM_EMAIL ?? "OnRoad <leads@resend.dev>",
    to,
    replyTo: lead.email ?? undefined,
    subject: `New lead: ${lead.name ?? "website visitor"}${lead.interest ? ` · ${lead.interest.slice(0, 60)}` : ""}${lead.locale === "ar" ? " (Arabic)" : ""}`,
    text: `You have a new lead from your website.\n\n${text}\n\nOpen it in your dashboard: ${dashboardLink(id)}`,
    html,
  });
}

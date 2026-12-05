import Link from "next/link";
import { getAdmin } from "@/lib/admin/context";
import { PageTitle } from "@/components/admin/ui";
import { StatusSelect } from "./status-select";
import { NotesForm } from "./notes-form";
import { Download, Handshake, Search } from "lucide-react";
import type { Lead } from "@/lib/types";
import { whatsappLink } from "@/lib/format";
import { timeAgo } from "@/lib/admin/time";
import { adminT } from "@/lib/i18n/admin-server";
import { ADMIN } from "@/lib/i18n/admin";

const STATUSES = [
  ["new", "a-pill-blue"],
  ["contacted", "a-pill-amber"],
  ["qualified", "a-pill-green"],
  ["closed", "a-pill-grey"],
] as const;
type Status = (typeof STATUSES)[number][0];
const pill = (s: string) => STATUSES.find(([k]) => k === s) ?? STATUSES[0];
const COLS = "grid-cols-[minmax(0,1.5fr)_minmax(0,1.6fr)_minmax(0,0.9fr)_96px_120px_104px]";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ status?: string; id?: string; q?: string }> }) {
  const { db, tenant } = await getAdmin();
  const { t, locale } = await adminT();
  const tl = t.leads;
  const statusLabel = (s: Status) => tl.statuses[s];
  const { status, id, q: rawQ } = await searchParams;
  const q = rawQ?.trim().slice(0, 100) ?? "";
  const [leadRows, dealRows] = await Promise.all([
    db.from("leads").select("*").eq("tenant_id", tenant.id).order("created_at", { ascending: false }).limit(500),
    db.from("deals").select("id,lead_id").eq("tenant_id", tenant.id).not("lead_id", "is", null),
  ]);
  const fetched = (leadRows.data ?? []) as Lead[];
  // Leads that became a sale, so a won lead reads differently from one that just went quiet.
  const dealOf = new Map(((dealRows.data ?? []) as { id: string; lead_id: string }[]).map((d) => [d.lead_id, d.id]));
  // Search runs over every field the agent might remember (digits-only for phone numbers).
  const needle = q.toLowerCase(), digits = q.replace(/\D/g, "");
  const all = q
    ? fetched.filter((l) => [l.name, l.email, l.interest, l.message, l.budget, l.notes].some((v) => v?.toLowerCase().includes(needle))
        || (digits.length >= 3 && (l.phone ?? "").replace(/\D/g, "").includes(digits)))
    : fetched;
  const leads = status ? all.filter((l) => l.status === status) : all;
  const cur = leads.find((l) => l.id === id) ?? leads[0];
  const href = (p0: { status?: string; id?: string }) => {
    const p = new URLSearchParams(Object.entries({ q, ...p0 }).filter(([, v]) => v) as [string, string][]);
    return p.size ? `?${p}` : "?";
  };
  // The agent's calendar day (UAE), not the server's UTC one.
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dubai" }).format(new Date());
  const followPill = (l: Lead) => {
    if (!l.follow_up_on || l.status === "closed") return null;
    const cls = l.follow_up_on < today ? "a-pill-amber" : l.follow_up_on === today ? "a-pill-blue" : "a-pill-grey";
    const label = l.follow_up_on < today ? tl.overdue : l.follow_up_on === today ? tl.dueToday : tl.followUpOn(new Date(`${l.follow_up_on}T00:00:00`).toLocaleDateString(locale === "ar" ? "ar-AE" : "en-GB", { day: "numeric", month: "short" }));
    return <span className={`a-pill ${cls}`}>{label}</span>;
  };
  // Greet the buyer in the language they wrote in.
  const wa = cur && whatsappLink(cur.phone ?? undefined, ADMIN[cur.locale ?? "en"].leads.waGreeting(cur.name ?? "", tenant.name));
  const arabicPill = (l: Lead) => l.locale === "ar" && <span className="a-pill a-pill-grey" lang="ar" title={tl.arabicHint}>{tl.arabic}</span>;

  return (
    <div>
      <PageTitle title={tl.title} subtitle={tl.subtitle}>
        {fetched.length > 0 && <a href="/admin/leads/export" className="a-btn a-btn-ghost" download><Download size={16} aria-hidden /> {tl.exportCsv}</a>}
      </PageTitle>
      <div className="flex flex-wrap items-start gap-6">
        <section className="flex min-w-0 flex-[2_1_520px] flex-col gap-4">
          <form role="search" className="flex flex-wrap gap-2">
            {status && <input type="hidden" name="status" value={status} />}
            <label className="relative min-w-0 flex-[1_1_16rem]">
              <span className="sr-only">{tl.search}</span>
              <Search size={16} aria-hidden className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-faint" />
              <input name="q" type="search" defaultValue={q} placeholder={tl.searchPlaceholder} className="a-input !ps-9" />
            </label>
            <button className="a-btn a-btn-ghost">{tl.searchButton}</button>
            {q && <Link href={status ? `?status=${status}` : "?"} className="a-btn a-btn-ghost">{tl.clearSearch}</Link>}
          </form>
          <nav aria-label={tl.filterAria} className="flex flex-wrap gap-1.5">
            {[["", tl.all] as const, ...STATUSES.map(([k]) => [k, statusLabel(k)] as const)].map(([k, label]) => (
              <Link key={k} href={href({ status: k })} aria-current={(status ?? "") === k ? "page" : undefined} className="a-tab">
                {label} <span>{k ? all.filter((l) => l.status === k).length : all.length}</span>
              </Link>
            ))}
          </nav>
          <div className="overflow-x-auto rounded-xl border bg-surface">
            <div className="stagger md:min-w-[760px]">
              <div aria-hidden className={`hidden ${COLS} gap-4 px-5 py-3 text-[0.85rem] font-medium text-quiet md:grid`}>
                <span>{tl.colBuyer}</span><span>{tl.colInterest}</span><span>{tl.colBudget}</span><span>{tl.colSource}</span><span>{tl.colReceived}</span><span>{tl.colStatus}</span>
              </div>
              {leads.map((l) => {
                const [key, cls] = pill(l.status);
                return (
                  <Link key={l.id} href={href({ status, id: l.id })} scroll={false} aria-current={l.id === cur?.id ? "true" : undefined}
                    className={`a-row flex min-h-16 flex-wrap items-center gap-x-3 gap-y-1 border-t px-4 py-3 md:grid ${COLS} md:gap-4 md:px-5 md:py-2.5`}>
                    <span className="flex w-full min-w-0 flex-col leading-snug md:w-auto"><span className="truncate font-semibold">{l.name ?? tl.anonymous}</span><span className="a-muted truncate text-[0.85rem]"><bdi dir="ltr">{l.email ?? l.phone ?? ""}</bdi></span></span>
                    <span className="w-full truncate text-[0.95rem] text-ink-2 md:w-auto">{l.interest ?? l.message ?? "—"}</span>
                    <span className="truncate text-[0.95rem] tabular-nums max-md:hidden">{l.budget ?? "—"}</span>
                    <span className="flex flex-wrap items-center gap-1.5 text-[0.9rem] text-ink-2">{l.source === "chat" ? tl.concierge : tl.form}{arabicPill(l)}{followPill(l)}</span>
                    <span className="a-muted text-[0.9rem]">{timeAgo(l.created_at, locale)}</span>
                    <span>{dealOf.has(l.id) ? <span className="a-pill a-pill-green">{tl.dealRecorded}</span> : <span className={`a-pill ${cls}`}>{statusLabel(key)}</span>}</span>
                  </Link>
                );
              })}
              {!leads.length && <p className="a-muted border-t px-5 py-9 text-center">{q ? tl.noMatch(q) : status ? tl.noneWithStatus : tl.none}</p>}
            </div>
          </div>
        </section>

        {cur && (
          <aside key={cur.id} aria-label={tl.selected} className="p-pop flex min-w-0 flex-[1_1_320px] flex-col rounded-xl border bg-surface">
            <div className="flex flex-col gap-3.5 px-5 pb-4 pt-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold">{cur.name ?? tl.anonymous}</h2>
                  <p className="a-muted flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">{cur.source === "chat" ? tl.concierge : tl.form} · {timeAgo(cur.created_at, locale)}{arabicPill(cur)}</p>
                </div>
                <span className={`a-pill ${pill(cur.status)[1]}`}>{statusLabel(pill(cur.status)[0])}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {wa && <a href={wa} target="_blank" rel="noreferrer" className="a-btn a-btn-primary flex-[1_1_150px]">{tl.replyWhatsApp}</a>}
                {cur.phone && <a href={`tel:${cur.phone.replace(/\s/g, "")}`} className="a-btn a-btn-ghost">{tl.call}</a>}
                {cur.email && <a href={`mailto:${cur.email}`} className={`a-btn ${wa ? "a-btn-ghost" : "a-btn-primary flex-1"}`}>{tl.email}</a>}
              </div>
            </div>
            <dl className="border-t px-5 py-1 text-[0.95rem]">
              {([["email", tl.email, cur.email], ["phone", tl.phone, cur.phone], ["interest", tl.interest, cur.interest], ["budget", tl.budgetField, cur.budget]] as const).filter(([, , v]) => v).map(([k, label, v]) => (
                <div key={k} className="flex justify-between gap-4 border-t border-line-soft py-2.5 first:border-0"><dt className="a-muted">{label}</dt>
                  <dd className="min-w-0 text-end [overflow-wrap:anywhere]">{k === "email" || k === "phone" ? <bdi dir="ltr">{v}</bdi> : v}</dd></div>
              ))}
            </dl>
            {(cur.message || cur.session_id) && (
              <div className="flex flex-col gap-2 border-t px-5 py-4">
                <h3 className="text-[0.95rem] font-semibold">{tl.asked}</h3>
                {cur.message && <p dir="auto" className="whitespace-pre-line text-[0.95rem] text-ink-2">{cur.message}</p>}
                {cur.session_id && <Link href={`/admin/chats/${cur.session_id}`} className="a-link inline-flex min-h-11 items-center self-start text-[0.95rem]">{tl.readTranscript}</Link>}
              </div>
            )}
            <div className="flex flex-col gap-1.5 border-t px-5 pb-4 pt-4">
              <span className="text-[0.95rem] font-semibold">{tl.moveTo}</span>
              <StatusSelect key={cur.id} id={cur.id} value={cur.status} />
            </div>
            <div className="flex flex-col gap-2 border-t px-5 py-4">
              {dealOf.has(cur.id) ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="a-pill a-pill-green">{tl.dealRecorded}</span>
                  <Link href={`/admin/deals/${dealOf.get(cur.id)}`} className="a-link inline-flex min-h-11 items-center text-[0.95rem]">{tl.viewDeal}</Link>
                </div>
              ) : (
                <>
                  <Link href={`/admin/deals/new?lead=${cur.id}`} className="a-btn a-btn-ghost self-start"><Handshake size={16} aria-hidden /> {tl.markWon}</Link>
                  <p className="a-muted text-sm">{tl.markWonHint}</p>
                </>
              )}
            </div>
            <div className="border-t px-5 pb-3 pt-4">
              <NotesForm key={cur.id} id={cur.id} notes={cur.notes} followUp={cur.follow_up_on} />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

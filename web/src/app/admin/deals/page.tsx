import Link from "next/link";
import { ChevronRight, ExternalLink, Plus } from "lucide-react";
import { getAdmin, siteUrl } from "@/lib/admin/context";
import { PageTitle } from "@/components/admin/ui";
import { formatFullPrice, formatPrice } from "@/lib/format";
import { DEAL_COLUMNS, type Deal } from "@/lib/types";
import { dealGrowth, monthYear, TRACK_RECORD_PATH } from "@/lib/deals";
import { pct } from "@/lib/price-growth";
import { adminT } from "@/lib/i18n/admin-server";
import { formatNumber } from "@/lib/i18n/locales";
import { MenuButton } from "./menu-button";

const COLS = "grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)_96px_150px_110px_150px_20px]";
const TABS = ["", "on", "off"] as const;

export default async function DealsAdmin({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { db, tenant } = await getAdmin();
  const { show } = await searchParams;
  const { t, locale } = await adminT();
  const td = t.deals;
  const { data } = await db.from("deals").select(DEAL_COLUMNS).eq("tenant_id", tenant.id)
    .order("closed_on", { ascending: false }).order("created_at", { ascending: false });
  const all = (data ?? []) as Deal[];
  const tab = TABS.includes(show as (typeof TABS)[number]) ? (show as (typeof TABS)[number]) : "";
  const inTab = (k: (typeof TABS)[number]) => (k === "on" ? all.filter((d) => d.show_on_site) : k === "off" ? all.filter((d) => !d.show_on_site) : all);
  const deals = inTab(tab);
  const onSite = inTab("on").length;
  // One total per currency: an agent selling in AED and USD sees both, never a mixed sum.
  const totals = new Map<string, number>();
  for (const d of all) totals.set(d.currency, (totals.get(d.currency) ?? 0) + Number(d.bought_price));
  const stats: [string, string][] = [
    [td.statDeals, formatNumber(all.length, locale)],
    [td.statValue, [...totals].map(([currency, sum]) => formatPrice(sum, currency, locale)).join(" · ") || "—"],
    [td.statFromLeads, formatNumber(all.filter((d) => d.lead_id).length, locale)],
  ];
  const tabLabel = { "": td.tabAll, on: td.tabOnSite, off: td.tabHidden } as const;
  const pageUrl = `${siteUrl(tenant).replace(/\/$/, "")}${TRACK_RECORD_PATH}`;
  const inMenu = (tenant.nav ?? []).some((n) => n.href === TRACK_RECORD_PATH);

  return (
    <div>
      <PageTitle title={td.title} subtitle={td.subtitle}>
        <Link href="/admin/deals/new" className="a-btn a-btn-primary"><Plus size={16} aria-hidden /> {td.add}</Link>
      </PageTitle>

      <div className="mb-6 flex flex-wrap items-stretch gap-6">
        <dl className="flex min-w-0 flex-[2_1_420px] flex-wrap items-center gap-x-12 gap-y-3.5 rounded-xl border bg-surface px-6 py-5">
          {stats.map(([label, value]) => (
            <div key={label}><dt className="a-muted text-[0.85rem]">{label}</dt><dd className="text-[1.4rem] font-semibold tabular-nums">{value}</dd></div>
          ))}
        </dl>
        <section className="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5 rounded-xl border bg-surface px-5 py-4">
          <div>
            <h2 className="font-semibold">{td.pageTitle}</h2>
            <p className="a-muted text-sm">{onSite ? td.pageOn(onSite) : td.pageOff}</p>
          </div>
          {onSite > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <a href={pageUrl} target="_blank" rel="noreferrer" className="a-btn a-btn-ghost a-btn-sm">{td.viewPage} <ExternalLink size={14} aria-hidden className="rtl:-scale-x-100" /></a>
              <MenuButton inMenu={inMenu} />
            </div>
          )}
        </section>
      </div>

      <nav aria-label={td.filterAria} className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map((k) => (
          <Link key={k} href={k ? `?show=${k}` : "?"} aria-current={tab === k ? "page" : undefined} className="a-tab">
            {tabLabel[k]} <span>{inTab(k).length}</span>
          </Link>
        ))}
      </nav>

      <div className="overflow-x-auto rounded-xl border bg-surface">
        <div className="stagger md:min-w-[900px]">
          <div aria-hidden className={`hidden ${COLS} gap-4 px-5 py-3 text-[0.85rem] font-medium text-quiet md:grid`}>
            <span>{td.colUnit}</span><span>{td.colBuyer}</span><span>{td.colSold}</span><span>{td.colBought}</span><span>{td.colGain}</span><span>{td.colOnSite}</span><span />
          </div>
          {deals.map((d) => {
            const growth = dealGrowth(d.bought_price, d.current_value);
            const where = [d.project_name, d.area].filter(Boolean).join(" · ");
            return (
              <Link key={d.id} href={`/admin/deals/${d.id}`} className={`a-row flex min-h-16 flex-wrap items-center gap-x-3 gap-y-1.5 border-t px-4 py-3 md:grid ${COLS} md:gap-4 md:px-5 md:py-2.5`}>
                <span className="flex w-full min-w-0 flex-col leading-snug md:w-auto">
                  <span className="truncate font-semibold">{d.unit}</span>
                  {where && <span className="a-muted truncate text-[0.85rem]">{where}</span>}
                </span>
                <span className="truncate text-[0.95rem] text-ink-2 max-md:hidden">{d.client_name ?? "—"}</span>
                <span className="a-muted text-[0.9rem]">{monthYear(d.closed_on, locale)}</span>
                <span className="tabular-nums">{formatFullPrice(d.bought_price, d.currency, locale)}</span>
                <span>{growth == null
                  ? <span className="a-muted text-[0.85rem]">{td.noValue}</span>
                  : <span className={`a-pill ${growth >= 0 ? "a-pill-green" : "a-pill-amber"}`}><bdi dir="ltr">{pct(growth)}</bdi></span>}</span>
                <span className={`text-[0.9rem] font-medium ${d.show_on_site ? "text-success" : "text-quiet"}`}>{d.show_on_site ? (d.show_price ? td.shown : td.shownNoPrice) : td.hidden}<span className="a-pill a-pill-green ms-2 align-middle">{d.availability === "sale" ? td.forSale : td.forRent}</span></span>
                <ChevronRight size={18} className="text-faint rtl:-scale-x-100 max-md:hidden" aria-hidden />
              </Link>
            );
          })}
          {!deals.length && <p className="a-muted border-t px-5 py-9 text-center">{all.length ? td.noneInTab : td.none}</p>}
        </div>
      </div>
      <p className="a-muted mt-4 text-sm">{td.sectionHint}</p>
    </div>
  );
}

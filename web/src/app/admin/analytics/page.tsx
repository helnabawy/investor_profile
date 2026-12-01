import Link from "next/link";
import { getAdmin, siteUrl } from "@/lib/admin/context";
import { PageTitle } from "@/components/admin/ui";
import { adminT } from "@/lib/i18n/admin-server";
import { formatNumber, type Locale } from "@/lib/i18n/locales";

type Stats = {
  visitors: number; views: number; whatsapp: number;
  daily: { day: string; visitors: number; views: number }[];
  projects: { id: string; views: number; visitors: number }[];
  pages: { path: string; views: number }[];
  referrers: { host: string; visitors: number }[];
};
const RANGES = [7, 30, 90] as const;
/** YYYY-MM-DD in the UAE, `back` days ago. */
const dubaiDay = (back = 0) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dubai" }).format(new Date(Date.now() - back * 86_400_000));

/** A short ranked list with a proportion bar under each row. */
function List({ title, rows, empty, locale }: { title: string; rows: [React.ReactNode, number][]; empty?: string; locale: Locale }) {
  const top = Math.max(1, ...rows.map(([, v]) => v));
  return (
    <section className="a-card flex min-w-0 flex-[1_1_300px] flex-col gap-3 !p-5">
      <h2 className="text-[1rem] font-semibold">{title}</h2>
      {rows.length ? (
        <ol className="flex flex-col gap-2.5">
          {rows.map(([label, v], i) => (
            <li key={i} className="flex flex-col gap-1">
              <span className="flex items-baseline justify-between gap-3 text-[0.93rem]"><span className="min-w-0 truncate">{label}</span><span className="tabular-nums text-ink-2">{formatNumber(v, locale)}</span></span>
              <span aria-hidden className="h-1.5 rounded-full bg-wash"><span className="block h-full rounded-full bg-brand" style={{ width: `${(v / top) * 100}%` }} /></span>
            </li>
          ))}
        </ol>
      ) : <p className="a-muted text-sm">{empty ?? "—"}</p>}
    </section>
  );
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { db, tenant } = await getAdmin();
  const { t, locale } = await adminT();
  const a = t.analytics;
  const n = (v: number) => formatNumber(v, locale);
  const asked = Number((await searchParams).days);
  const days = (RANGES as readonly number[]).includes(asked) ? asked : 30;
  const since = dubaiDay(days - 1);
  const sinceTs = `${since}T00:00:00+04:00`;

  const [{ data: raw }, chats, leads] = await Promise.all([
    db.rpc("site_stats", { t: tenant.id, since }),
    db.from("chat_sessions").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).gte("created_at", sinceTs),
    db.from("leads").select("id", { count: "exact", head: true }).eq("tenant_id", tenant.id).gte("created_at", sinceTs),
  ]);
  const s = (raw ?? { visitors: 0, views: 0, whatsapp: 0, daily: [], projects: [], pages: [], referrers: [] }) as Stats;
  const leadCount = leads.count ?? 0;
  const titles = s.projects.length
    ? Object.fromEntries(((await db.from("projects").select("id, title").in("id", s.projects.map((p) => p.id))).data ?? []).map((p) => [p.id, p.title as string]))
    : {};

  // Every day in the range, including days nobody visited, so gaps read as zero rather than vanish.
  const byDay = new Map(s.daily.map((d) => [d.day, d]));
  const series = Array.from({ length: days }, (_, i) => {
    const day = dubaiDay(days - 1 - i);
    return { day, visitors: byDay.get(day)?.visitors ?? 0, views: byDay.get(day)?.views ?? 0 };
  });
  const peak = Math.max(1, ...series.map((d) => d.visitors));
  const fmtDay = (d: string, long = false) => new Date(`${d}T00:00:00`).toLocaleDateString(locale === "ar" ? "ar-AE" : "en-GB", long ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });
  const rate = s.visitors ? Math.round((leadCount / s.visitors) * 1000) / 10 : 0;
  const base = siteUrl(tenant).replace(/\/$/, "");

  const tiles: [string, string, string?][] = [
    [a.visitors, n(s.visitors), a.visitorsHint], [a.views, n(s.views)], [a.chats, n(chats.count ?? 0)],
    [a.whatsapp, n(s.whatsapp)], [a.leads, n(leadCount)], [a.conversion, `${formatNumber(rate, locale)}%`],
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageTitle title={a.title} subtitle={a.subtitle}>
        <nav aria-label={a.rangeAria} className="flex gap-1.5">
          {RANGES.map((r) => <Link key={r} href={`?days=${r}`} aria-current={r === days ? "page" : undefined} className="a-tab">{a.days(r)}</Link>)}
        </nav>
      </PageTitle>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {tiles.map(([label, value, hint]) => (
          <div key={label} className="a-card flex flex-col gap-1 !p-4" title={hint}>
            <span className="a-muted text-[0.85rem]">{label}</span>
            <span className="text-[1.6rem] font-semibold leading-tight tracking-[-0.02em] tabular-nums">{value}</span>
          </div>
        ))}
      </div>

      <section className="a-card flex flex-col gap-4 !p-5">
        <h2 className="text-[1rem] font-semibold">{a.daily}</h2>
        {s.visitors === 0 ? <p className="a-muted py-6 text-center">{a.none}</p> : (
          <>
            {/* One series: bars in the brand colour, 2px gaps, rounded data-ends on the baseline, a tooltip per bar. */}
            <div aria-hidden className="flex h-44 items-end gap-[2px] border-b border-line" dir="ltr">
              {series.map((d) => (
                <div key={d.day} className="group relative flex h-full min-w-0 flex-1 items-end">
                  <div className="w-full rounded-t-[4px] bg-brand transition-opacity group-hover:opacity-80" style={{ height: d.visitors ? `${Math.max(2, (d.visitors / peak) * 100)}%` : 0 }} />
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-inverse px-2 py-1 text-xs text-white shadow group-hover:block">{a.dayTip(fmtDay(d.day, true), d.visitors)}</span>
                </div>
              ))}
            </div>
            <div aria-hidden className="flex justify-between text-[0.8rem] text-faint" dir="ltr">
              <span>{fmtDay(series[0].day)}</span><span>{formatNumber(peak, locale)} ▲</span><span>{fmtDay(series[series.length - 1].day)}</span>
            </div>
            <table className="sr-only">
              <caption>{a.table}</caption>
              <thead><tr><th scope="col">{a.colDay}</th><th scope="col">{a.colVisitors}</th><th scope="col">{a.colViews}</th></tr></thead>
              <tbody>{series.map((d) => <tr key={d.day}><td>{fmtDay(d.day, true)}</td><td>{d.visitors}</td><td>{d.views}</td></tr>)}</tbody>
            </table>
          </>
        )}
      </section>

      <div className="flex flex-wrap gap-4">
        <List locale={locale} title={a.topProjects} rows={s.projects.map((p) => [titles[p.id] ? <Link className="a-link" href={`/admin/projects/${p.id}`}>{titles[p.id]}</Link> : a.deleted, p.visitors])} />
        <List locale={locale} title={a.topPages} rows={s.pages.map((p) => [<a key={p.path} className="a-link" href={`${base}${p.path === "/" ? "" : p.path}`} target="_blank" rel="noreferrer" dir="ltr">{p.path}</a>, p.views])} />
        <List locale={locale} title={a.referrers} rows={s.referrers.map((r) => [<span key={r.host} dir="ltr">{r.host}</span>, r.visitors])} empty={a.direct} />
      </div>
      <p className="a-muted text-sm">{a.privacy}</p>
    </div>
  );
}

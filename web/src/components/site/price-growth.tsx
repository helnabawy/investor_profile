"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, TrendingUp } from "lucide-react";
import { availabilityLabel, growthRows, pct, type GrowthRow, type PriceGrowth } from "@/lib/price-growth";
import { formatPrice } from "@/lib/format";
import { useSiteT } from "@/components/site/link";
import { formatNumber, type Locale } from "@/lib/i18n/locales";

const fullIn = (locale: Locale) => (n: number) => formatNumber(n, locale);
const range = (xs: number[], f: (n: number) => string) => {
  const lo = Math.min(...xs), hi = Math.max(...xs);
  return f(lo) === f(hi) ? f(lo) : `${f(lo)}–${f(hi)}`;
};
const pctRange = (xs: number[]) => {
  const lo = Math.round(Math.min(...xs) * 100), hi = Math.round(Math.max(...xs) * 100);
  return lo === hi ? `+${lo}%` : `+${lo}–${hi}%`;
};

/** Clean ticks (1, 2, 2.5 or 5 × 10ⁿ) spanning [lo, hi]. */
function ticks(lo: number, hi: number, count = 4) {
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const start = Math.floor(lo / step) * step, end = Math.ceil(hi / step) * step;
  const out: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) out.push(v);
  return out;
}

/**
 * Animates once when scrolled into view. Server HTML is drawn at the final values, so the charts
 * read correctly without JS; the start position is only applied after hydration, off-screen.
 */
function useEnter<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [phase, setPhase] = useState<"static" | "armed" | "in">("static");
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight * 0.85) return; // already on screen: leave it be
    setPhase("armed");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setPhase("in"); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, phase] as const;
}

export function PriceGrowthSection({ growth, currency }: { growth: PriceGrowth; currency: string }) {
  const rows = growthRows(growth);
  const psfRows = rows.filter((r) => r.psfBefore && r.psfNow);
  const paidRows = rows.filter((r) => r.paidReturn != null);
  const gainRows = rows.filter((r) => r.gain > 0);
  const { t: d, locale } = useSiteT();
  const g = d.growth;
  const full = fullIn(locale);
  const price = (n: number | null | undefined, cur = currency) => formatPrice(n, cur, locale);
  const short = (n: number) => formatPrice(n, "", locale).trim();
  const before = growth.beforeLabel || d.card.launch;
  const now = growth.nowLabel || d.card.today;
  if (!rows.length) return null;

  const best = paidRows.reduce<GrowthRow | null>((a, r) => (!a || r.paidReturn! > a.paidReturn! ? r : a), null);
  const rising = rows.every((r) => r.growth > 0);
  const stockRows = rows.filter((r) => r.available != null);
  const inStock = stockRows.reduce((n, r) => n + r.available!, 0);
  const soldOut = stockRows.filter((r) => r.available === 0).map((r) => r.unit);

  // Both charts read the same way: a starting amount, an arrow, what it became or earned, the
  // change, and a bar underneath (light = the starting amount, dark = the gain on top).
  const priceItems: CompareItem[] = rows.map((r) => ({
    unit: r.unit, base: Math.min(r.before, r.now), gain: Math.max(r.gain, 0),
    from: short(r.before), to: short(r.now), pct: pct(r.growth),
    sub: r.gain > 0 ? `${short(r.gain)} ${g.gainWord}` : null,
    stock: r.available ?? null,
    aria: `${r.unit}: ${before} ${price(r.before)}, ${now} ${price(r.now)}, ${pct(r.growth)}${r.available != null ? `, ${availabilityLabel(r.available, locale)}` : ""}`,
  }));
  const paidItems: CompareItem[] = paidRows.map((r) => ({
    unit: r.unit, base: r.paid!, gain: Math.max(r.gain, 0),
    from: short(r.paid!), to: short(r.gain), pct: pct(r.paidReturn!), sub: null, stock: null,
    aria: `${r.unit}: ${g.paidSoFar} ${price(r.paid)}, ${g.gain} ${price(r.gain)}, ${pct(r.paidReturn!)} ${g.onMoneyPaid}`,
  }));

  return (
    <section aria-labelledby="growth-title" className="c-card flex flex-col gap-8 p-5 sm:p-7">
      <header className="flex flex-col gap-1.5">
        <span className="c-label flex items-center gap-1.5 font-medium uppercase tracking-[0.08em]">
          <TrendingUp size={15} className="text-primary" aria-hidden /> {g.title}{growth.label ? ` · ${growth.label}` : ""}
        </span>
        <h2 id="growth-title" className="text-balance text-[1.5rem] font-bold leading-tight">
          {rising
            ? <>{g.up} <span className="whitespace-nowrap" dir="ltr">{pctRange(rows.map((r) => r.growth)).slice(1)}</span> {g.since(before)}</>
            : g.versus(before, now)}
        </h2>
        <p className="text-muted-foreground">{g.everyUnit(before, now)}</p>
      </header>

      <dl className="flex flex-wrap gap-3">
        {/* Only unit types that gained: a range like "−100K–0" says nothing about gains. */}
        {gainRows.length > 0 && (
          <Tile label={g.gainedPerUnit(currency, before)} value={range(gainRows.map((r) => r.gain), short)}
            sub={g.dependingOnType} />
        )}
        {best && (
          <Tile label={g.bestGain} value={pct(best.paidReturn!)}
            sub={g.bestSub(best.unit, price(best.gain), price(best.paid!))} />
        )}
        {psfRows.length > 0 && (
          <Tile label={g.perSqftNow(currency, now)} value={range(psfRows.map((r) => r.psfNow!), full)}
            sub={g.atBefore(range(psfRows.map((r) => r.psfBefore!), full), before)} />
        )}
        {stockRows.length > 0 && (
          <Tile label={g.unitsForSale} value={inStock ? full(inStock) : d.card.soldOut}
            sub={soldOut.length && inStock ? g.soldOutList(soldOut.join(locale === "ar" ? "، " : ", ")) : g.acrossTypes(stockRows.length)} />
        )}
      </dl>

      <Chart title={g.chartTitle(g.unitPrice, before, now)} keys={[[g.keyBefore(before), "pg-before"], [g.gainSince(before), "pg-now"]]}>
        <CompareRows items={priceItems} heads={[before, now, g.change]} currency={currency} locale={locale} />
      </Chart>

      {paidItems.length > 0 && (
        <Chart title={g.paidEarned} sub={g.paidEarnedSub} keys={[[g.paidSoFar, "pg-paid"], [g.gainSince(before), "pg-now"]]}>
          <CompareRows items={paidItems} heads={[g.paidSoFar, g.gain, g.returnHead]} currency={currency} locale={locale} />
        </Chart>
      )}

      <details className="pg-details group">
        <summary className="cursor-pointer font-medium text-primary">{g.seeAll}</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-start text-[0.92rem] tabular-nums">
            <thead className="text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="py-2 pe-3 font-medium">{g.unit}</th>
                <th scope="col" className="py-2 pe-3 font-medium">{g.size}</th>
                <th scope="col" className="py-2 pe-3 text-end font-medium">{before}</th>
                <th scope="col" className="py-2 pe-3 text-end font-medium">{now}</th>
                <th scope="col" className="py-2 pe-3 text-end font-medium">{g.gain}</th>
                {psfRows.length > 0 && <th scope="col" className="py-2 pe-3 text-end font-medium">{g.perSqft}</th>}
                {stockRows.length > 0 && <th scope="col" className="py-2 pe-3 text-end font-medium">{g.forSale}</th>}
                {paidRows.length > 0 && <th scope="col" className="py-2 text-end font-medium">{g.onPaid}</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.unit} className="border-b last:border-0">
                  <th scope="row" className="py-2 pe-3 font-medium">{r.unit}</th>
                  <td className="py-2 pe-3 text-muted-foreground">{r.size ?? "—"}</td>
                  <td className="py-2 pe-3 text-end">{full(r.before)}</td>
                  <td className="py-2 pe-3 text-end">{full(r.now)}</td>
                  <td className="py-2 pe-3 text-end">{full(r.gain)} <span className="text-muted-foreground">({pct(r.growth)})</span></td>
                  {psfRows.length > 0 && <td className="py-2 pe-3 text-end">{r.psfBefore && r.psfNow ? `${full(r.psfBefore)} ${g.arrow} ${full(r.psfNow)}` : "—"}</td>}
                  {stockRows.length > 0 && <td className="py-2 pe-3 text-end">{r.available == null ? "—" : r.available === 0 ? d.card.soldOut : full(r.available)}</td>}
                  {paidRows.length > 0 && <td className="py-2 text-end">{r.paid ? <>{pct(r.paidReturn!)} <span className="text-muted-foreground">{g.of(full(r.paid))}</span></> : "—"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-muted-foreground">{g.amountsIn(currency)}</p>
        </div>
      </details>

      <p className="border-t pt-4 text-sm text-muted-foreground">
        {growth.note ? `${growth.note}. ` : ""}{g.disclaimer}
      </p>
    </section>
  );
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex min-w-0 flex-[1_1_10.5rem] flex-col gap-1 rounded-[var(--radius)] bg-muted px-4 py-3.5">
      <dt className="c-label">{label}</dt>
      <dd className="font-heading text-[1.4rem] font-bold leading-tight">{value}</dd>
      {sub && <dd className="text-sm text-muted-foreground">{sub}</dd>}
    </div>
  );
}

/** A chart's heading, its one-line key (if it needs one) and the chart. */
function Chart({ title, sub, keys, children }: { title: string; sub?: string; keys?: [string, string][]; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="text-lg font-bold">{title}</h3>
        {sub && <p className="text-[0.95rem] text-muted-foreground">{sub}</p>}
      </div>
      {keys && (
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          {keys.map(([label, cls]) => <li key={label} className="flex items-center gap-2"><span className={`pg-key ${cls}`} aria-hidden />{label}</li>)}
        </ul>
      )}
      {children}
    </div>
  );
}

type CompareItem = { unit: string; base: number; gain: number; from: string; to: string; pct: string; sub: string | null; stock: number | null; aria: string };

/**
 * One row per unit type, read at a glance: the starting amount and what it became side by side
 * under named columns, the change beside them, and the bar (start + gain) underneath.
 */
function CompareRows({ items, heads, currency, locale }: { items: CompareItem[]; heads: [string, string, string]; currency: string; locale: Locale }) {
  const [ref, phase] = useEnter<HTMLUListElement>();
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;
  const max = Math.max(...items.map((it) => it.base + it.gain));
  return (
    <div className="flex flex-col">
      <div className="pg-cmp pg-cmp-head" aria-hidden>
        <span className="pg-label" />
        <span className="pg-nums"><span>{heads[0]}</span><span className="pg-arrow" /><span>{heads[1]}</span></span>
        <span className="pg-pct">{heads[2]}</span>
      </div>
      <ul ref={ref} data-phase={phase} className="pg-chart flex flex-col">
        {items.map((it, i) => (
          <li key={it.unit} className="pg-cmp" style={{ "--i": i } as React.CSSProperties} aria-label={it.aria}>
            <span className="pg-label flex flex-col items-start gap-1">
              <span className="font-semibold">{it.unit}</span>
              {/* Units for sale of this type, as the agent entered them: "Available: 4" / "Sold out". */}
              {it.stock != null && (
                <span aria-hidden className={`inline-flex items-center gap-1.5 text-[0.8rem] font-medium ${it.stock ? "text-foreground" : "text-muted-foreground"}`}>
                  {it.stock > 0 && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                  {availabilityLabel(it.stock, locale)}
                </span>
              )}
            </span>
            <span className="pg-nums" aria-hidden>
              <span className="pg-was">{it.from}</span>
              <Arrow className="pg-arrow" size={16} strokeWidth={2.25} />
              <span className="pg-is c-figure">{it.to}</span>
            </span>
            <span className="pg-pct" aria-hidden>
              <span className="text-[1.05rem] font-bold text-primary" dir="ltr">{it.pct}</span>
              {it.sub && <span className="text-xs text-muted-foreground">{it.sub}</span>}
            </span>
            <span className="pg-track" aria-hidden>
              <span className="pg-stack" style={{ width: `${((it.base + it.gain) / max) * 100}%`, transformOrigin: locale === "ar" ? "right" : "left" }}>
                <span className="pg-before" style={{ flexGrow: it.base }} />
                {it.gain > 0 && <span className="pg-now" style={{ flexGrow: it.gain }} />}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">{currency}</p>
    </div>
  );
}

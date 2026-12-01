"use client";
import { useEffect, useRef, useState } from "react";
import { TrendingUp } from "lucide-react";
import { availabilityLabel, growthRows, pct, type GrowthRow, type PriceGrowth } from "@/lib/price-growth";
import { formatPrice } from "@/lib/format";
import { useSiteT } from "@/components/site/link";
import { formatNumber, type Locale } from "@/lib/i18n/locales";
import type { SiteDict } from "@/lib/i18n/site";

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

type Metric = "price" | "psf";

export function PriceGrowthSection({ growth, currency }: { growth: PriceGrowth; currency: string }) {
  const rows = growthRows(growth);
  const psfRows = rows.filter((r) => r.psfBefore && r.psfNow);
  const paidRows = rows.filter((r) => r.paidReturn != null);
  const [metric, setMetric] = useState<Metric>("price");
  const { t: d, locale } = useSiteT();
  const g = d.growth;
  const full = fullIn(locale);
  const price = (n: number | null | undefined, cur = currency) => formatPrice(n, cur, locale);
  const before = growth.beforeLabel || d.card.launch;
  const now = growth.nowLabel || d.card.today;
  if (!rows.length) return null;

  const best = paidRows.reduce<GrowthRow | null>((a, r) => (!a || r.paidReturn! > a.paidReturn! ? r : a), null);
  const rising = rows.every((r) => r.growth > 0);
  const stockRows = rows.filter((r) => r.available != null);
  const inStock = stockRows.reduce((n, r) => n + r.available!, 0);
  const soldOut = stockRows.filter((r) => r.available === 0).map((r) => r.unit);

  return (
    <section aria-labelledby="growth-title" className="c-card flex flex-col gap-7 p-5 sm:p-7">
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
        <Tile label={g.gainedPerUnit(currency, before)} value={range(rows.map((r) => r.gain), (n) => price(n, "").trim())}
          sub={g.dependingOnType} />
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

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold">{g.chartTitle(metric === "price" ? g.unitPrice : g.pricePerSqft, before, now)}</h3>
          {psfRows.length > 0 && (
            <div role="radiogroup" aria-label={g.measure} className="pg-toggle">
              {(["price", "psf"] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={metric === m} onClick={() => setMetric(m)}>
                  {m === "price" ? g.unitPrice : g.perSqft}
                </button>
              ))}
            </div>
          )}
        </div>
        <ReadKey label={g.howToRead}>
          <span className="pg-key-item"><span className="pg-key-dot pg-before" />{g.keyBefore(before)}</span>
          <span className="pg-key-item"><span className="pg-key-arrow" />{g.keyArrow}</span>
          <span className="pg-key-item"><span className="pg-key-dot pg-now" />{g.keyNow(now)}</span>
        </ReadKey>
        <Dumbbell rows={metric === "price" ? rows : psfRows} metric={metric} currency={currency} before={before} now={now} d={d} locale={locale} />
      </div>

      {paidRows.length > 0 && (
        <div className="flex flex-col gap-4">
          <div>
            <h3 className="text-lg font-bold">{g.paidEarned}</h3>
            <p className="text-[0.95rem] text-muted-foreground">{g.paidEarnedSub}</p>
          </div>
          <ReadKey label={g.howToRead}>
            <span className="pg-key-item"><span className="pg-key-bar pg-paid" />{g.paidSoFar}</span>
            <span className="text-muted-foreground">{g.keyPlus}</span>
            <span className="pg-key-item"><span className="pg-key-bar pg-now" />{g.gainSince(before)}</span>
            <span className="basis-full text-muted-foreground sm:basis-auto">= {g.keyEquals}</span>
          </ReadKey>
          <PaidBars rows={paidRows} currency={currency} d={d} locale={locale} />
        </div>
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

/** The chart's own key, drawn with the same marks the chart uses, so nothing has to be decoded twice. */
function ReadKey({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="pg-readkey">
      <span className="c-label font-medium">{label}</span>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">{children}</div>
    </div>
  );
}

/** Renders a dictionary sentence where **figures** are marked for emphasis. */
function Words({ text }: { text: string }) {
  return <>{text.split("**").map((t, i) => (i % 2 ? <strong key={i} className="font-semibold text-foreground">{t}</strong> : t))}</>;
}

/** The selected row, said in a sentence. Updates on hover, tap and keyboard focus. */
function Story({ d, text }: { d: SiteDict; text: string }) {
  return (
    <div className="pg-story">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span className="text-sm font-semibold text-primary">{d.growth.inWords}</span>
        <span className="text-xs text-muted-foreground">{d.growth.hint}</span>
      </p>
      <p aria-live="polite" className="text-[0.95rem] leading-relaxed text-muted-foreground"><Words text={text} /></p>
    </div>
  );
}

type Anchor = "start" | "mid" | "end";
/** Where a direct label sits against its dot: centred, or pushed away from the other dot and the track edges. */
function anchor(pos: number, other: number): Anchor {
  if (pos < 12) return "start";
  if (pos > 88) return "end";
  if (Math.abs(pos - other) < 22) return pos < other ? "end" : "start";
  return "mid";
}

function Dumbbell({ rows, metric, currency, before, now, d, locale }: { rows: GrowthRow[]; metric: Metric; currency: string; before: string; now: string; d: SiteDict; locale: Locale }) {
  const full = fullIn(locale);
  const g = d.growth;
  const [ref, phase] = useEnter<HTMLDivElement>();
  const a = (r: GrowthRow) => (metric === "price" ? r.before : r.psfBefore!);
  const b = (r: GrowthRow) => (metric === "price" ? r.now : r.psfNow!);
  const t = ticks(Math.min(...rows.map(a)), Math.max(...rows.map(b)));
  const lo = t[0], hi = t[t.length - 1];
  // Amounts grow in the reading direction: rightwards in English, leftwards in Arabic, so the
  // arrow always travels from the unit's name toward its value.
  const rtl = locale === "ar";
  const x = (v: number) => { const p = ((v - lo) / (hi - lo)) * 100; return rtl ? 100 - p : p; };
  const money = (v: number) => (metric === "price" ? formatPrice(v, currency, locale) : `${currency} ${full(v)}`);
  const tick = (v: number) => (metric === "price" ? formatPrice(v, "", locale).trim() : full(v));
  // The row with the widest move carries the direct labels: it teaches the encoding once.
  const taught = rows.reduce((best, r, i) => (Math.abs(b(r) - a(r)) / (hi - lo) > Math.abs(b(rows[best]) - a(rows[best])) / (hi - lo) ? i : best), 0);
  const [active, setActive] = useState(taught);
  const cur = rows[Math.min(active, rows.length - 1)];
  const up = b(cur) >= a(cur);
  const story = metric === "price"
    ? g.storyPrice(cur.unit, before, money(a(cur)), now, money(b(cur)), money(Math.abs(b(cur) - a(cur))), pct((b(cur) - a(cur)) / a(cur)), up)
    : g.storyPsf(cur.unit, before, money(a(cur)), now, money(b(cur)), pct((b(cur) - a(cur)) / a(cur)), up);

  return (
    <div className="flex flex-col gap-3">
      <div ref={ref} data-phase={phase} className="pg-chart">
        <ul className="flex flex-col">
          {rows.map((r, i) => {
            const from = x(a(r)), to = x(b(r));
            const delta = (b(r) - a(r)) / a(r);
            const fwd = to >= from;
            return (
              <li key={r.unit} tabIndex={0} data-active={i === active || undefined}
                className={`pg-row ${i === taught ? "pg-taught" : ""}`} style={{ "--i": i } as React.CSSProperties}
                onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}
                aria-label={`${r.unit}: ${before} ${money(a(r))}, ${now} ${money(b(r))}, ${pct(delta)}${r.available != null ? `, ${availabilityLabel(r.available, locale)}` : ""}`}>
                <span className="pg-label">
                  <span className="font-medium">{r.unit}</span>
                  {r.size && <span className="block text-[0.8rem] text-muted-foreground">{r.size}{/\d$/.test(r.size) ? g.sqm : ""}</span>}
                  {r.available != null && (
                    <span className={`mt-1 inline-flex items-center gap-1.5 text-[0.8rem] font-medium ${r.available ? "text-foreground" : "text-muted-foreground"}`}>
                      {r.available > 0 && <span className="pg-key pg-now !h-1.5 !w-1.5 rounded-full" aria-hidden />}
                      {availabilityLabel(r.available, locale)}
                    </span>
                  )}
                </span>
                <span className="pg-track" dir="ltr" aria-hidden>
                  {t.map((v) => <span key={v} className="pg-grid" style={{ left: `${x(v)}%` }} />)}
                  <span className={`pg-link ${fwd ? "" : "pg-rev"} ${Math.abs(to - from) < 5 ? "pg-short" : ""}`}
                    style={{ left: `${Math.min(from, to)}%`, width: `${Math.abs(to - from)}%`, transformOrigin: fwd ? "left" : "right" }} />
                  <span className="pg-dot pg-before" style={{ left: `${from}%` }} />
                  <span className="pg-dot pg-now pg-moving" style={{ left: `${to}%`, "--from": `${from}%` } as React.CSSProperties} />
                  {i === taught && (
                    <>
                      <span className="pg-ann" data-anchor={anchor(from, to)} dir="auto" style={{ left: `${from}%` }}>{g.keyBefore(before)}</span>
                      <span className="pg-ann pg-ann-now" data-anchor={anchor(to, from)} dir="auto" style={{ left: `${to}%` }}>{g.keyNow(now)}</span>
                    </>
                  )}
                </span>
                <span className="pg-value" aria-hidden>
                  <span className="c-figure">{metric === "price" ? formatPrice(b(r), "", locale).trim() : full(b(r))}</span>
                  <span className="text-sm font-semibold text-primary" dir="ltr">{pct(delta)}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <div className="pg-row pg-axis" aria-hidden>
          <span className="pg-label" />
          <span className="pg-track" dir="ltr">
            {t.map((v) => <span key={v} className="pg-tick" style={{ left: `${x(v)}%` }}>{tick(v)}</span>)}
          </span>
          <span className="pg-value text-xs text-muted-foreground">{currency}</span>
        </div>
      </div>
      <Story d={d} text={story} />
    </div>
  );
}

function PaidBars({ rows, currency, d, locale }: { rows: GrowthRow[]; currency: string; d: SiteDict; locale: Locale }) {
  const g = d.growth;
  const money = (v: number | null | undefined) => formatPrice(v, currency, locale);
  const [ref, phase] = useEnter<HTMLUListElement>();
  const max = Math.max(...rows.map((r) => r.paid! + Math.max(r.gain, 0)));
  const best = rows.reduce((bi, r, i) => (r.paidReturn! > rows[bi].paidReturn! ? i : bi), 0);
  const [active, setActive] = useState(best);
  const cur = rows[Math.min(active, rows.length - 1)];
  return (
    <div className="flex flex-col gap-3">
      <ul ref={ref} data-phase={phase} className="pg-chart flex flex-col">
        {rows.map((r, i) => (
          <li key={r.unit} tabIndex={0} data-active={i === active || undefined} className="pg-row" style={{ "--i": i } as React.CSSProperties}
            onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}
            aria-label={`${r.unit}: ${g.paid(money(r.paid))}, ${g.gainOf(money(r.gain))}, ${pct(r.paidReturn!)} ${g.onMoneyPaid}`}>
            <span className="pg-label font-medium">{r.unit}</span>
            <span className="pg-track" aria-hidden>
              <span className="pg-stack" style={{ width: `${((r.paid! + Math.max(r.gain, 0)) / max) * 100}%`, transformOrigin: locale === "ar" ? "right" : "left" }}>
                <span className="pg-paid" style={{ flexGrow: r.paid! }} />
                {r.gain > 0 && <span className="pg-now" style={{ flexGrow: r.gain }} />}
              </span>
            </span>
            <span className="pg-value" aria-hidden>
              <span className="c-figure" dir="ltr">{pct(r.paidReturn!)}</span>
              <span className="text-sm text-muted-foreground">{formatPrice(r.gain, "", locale).trim()} {g.gainWord}</span>
            </span>
          </li>
        ))}
      </ul>
      <Story d={d} text={g.storyPaid(cur.unit, money(cur.paid), money(cur.gain), formatNumber(Math.round(cur.paidReturn! * 100), locale), pct(cur.paidReturn!))} />
    </div>
  );
}

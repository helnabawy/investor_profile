import { Bath, BedDouble, Camera, KeyRound, MapPin, Ruler } from "lucide-react";
import Link from "@/components/site/link";
import type { DealAvailability, PublicDeal } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { dealPath } from "@/lib/deals";
import { pct } from "@/lib/price-growth";
import type { Locale } from "@/lib/i18n/locales";
import { SITE } from "@/lib/i18n/site";
import { resized } from "@/lib/image";

/** Bedrooms, bathrooms and size as a row of icons; the words are there for screen readers. */
/** With `fill`, a missing fact shows as a dash, so cards in a row keep the same lines. */
export function DealFacts({ d, locale = "en", className = "", fill = false }: { d: Pick<PublicDeal, "bedrooms" | "bathrooms" | "size">; locale?: Locale; className?: string; fill?: boolean }) {
  const c = SITE[locale].deals;
  const items = ([[BedDouble, c.bedrooms, d.bedrooms], [Bath, c.bathrooms, d.bathrooms], [Ruler, c.size, d.size]] as const)
    .filter(([, , v]) => fill || v).map(([i, l, v]) => [i, l, v || "—"] as const);
  if (!items.length) return null;
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground ${className}`}>
      {items.map(([Icon, label, value]) => (
        <li key={label} className="flex items-center gap-1.5">
          <Icon size={16} aria-hidden className="shrink-0" /><span className="sr-only">{label}: </span><bdi>{value}</bdi>
        </li>
      ))}
    </ul>
  );
}

/** A past client's unit back on the market through the agent: for sale (filled) or for rent (outlined). */
export function AvailableTag({ kind, locale = "en", className = "" }: { kind: DealAvailability; locale?: Locale; className?: string }) {
  const c = SITE[locale].deals;
  const look = kind === "sale" ? "bg-primary text-primary-foreground" : "bg-card text-primary ring-1 ring-inset ring-primary";
  return (
    <span className={`c-badge gap-1.5 ${look} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />{kind === "sale" ? c.availableToBuy : c.availableForRent}
    </span>
  );
}

/** "3 photos" as a small badge over a picture. */
export function PhotoCount({ n, label, className = "" }: { n: number; label: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white ${className}`}>
      <Camera size={14} aria-hidden /><span className="sr-only">{label}: </span>{n}
    </span>
  );
}

/**
 * One finished deal on the track record, laid out like a property listing: photo, the headline
 * figure, the unit, where it is and its facts. The whole card opens the deal's own page.
 * Amounts appear only when the agent chose to show the price; otherwise the gain is a percentage.
 */
export function DealCard({ d, locale = "en" }: { d: PublicDeal; locale?: Locale }) {
  const t = SITE[locale], c = t.deals;
  const where = [d.project_name, d.area].filter(Boolean).join(locale === "ar" ? "، " : ", ");
  const priced = d.bought_price != null;
  const cover = d.images[0];
  return (
    <Link href={dealPath(d.id)} className="c-card group flex h-full flex-col overflow-hidden transition hover:border-primary">
      {/* A deal with no photo keeps the same shape, so a row of cards stays level. */}
      <div className={`relative aspect-[3/2] overflow-hidden ${cover ? "bg-muted" : "c-tile flex items-center justify-center"}`}>
        {cover
          // eslint-disable-next-line @next/next/no-img-element
          ? <img {...resized(cover, "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw")} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          : <KeyRound size={44} strokeWidth={1.25} aria-hidden className="opacity-60" />}
        <AvailableTag kind={d.availability} locale={locale} className="absolute start-3.5 top-3.5" />
        {d.images.length > 1 && <PhotoCount n={d.images.length} label={c.photos} className="absolute bottom-3 end-3" />}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        {/* The type line keeps its height when empty, so the figures below line up across a row. */}
        <span className="c-label min-h-[1lh]">{d.property_type ? <bdi>{d.property_type}</bdi> : "—"}</span>
        {d.growth != null ? (
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="c-figure text-[1.6rem] leading-none text-primary"><bdi dir="ltr">{pct(d.growth)}</bdi></span>
            <span className="text-sm text-muted-foreground">{c.gain} {c.sincePurchase}</span>
          </p>
        ) : (
          <p className="c-figure text-[1.6rem] leading-none text-muted-foreground">—</p>
        )}
        <div>
          {/* <bdi>: an English unit on the Arabic site ("2 BR apartment") keeps its word order. */}
          <h3 className="text-[1.15rem] font-bold leading-snug"><bdi>{d.unit}</bdi></h3>
          {where && <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin size={15} aria-hidden className="shrink-0" /><bdi>{where}</bdi></p>}
        </div>
        <DealFacts d={d} locale={locale} fill />
        {/* Always two columns: the amounts, or "Price on request" when the agent keeps the price private. */}
        <div className="mt-auto flex gap-3 border-t pt-3.5">
          <span className="flex flex-1 flex-col"><span className="c-label">{c.boughtFor}</span><span className={`c-figure whitespace-nowrap text-[1.05rem] ${priced ? "" : "text-muted-foreground"}`}>{priced ? formatPrice(d.bought_price, d.currency, locale) : t.card.priceOnRequest}</span></span>
          <span className="flex flex-1 flex-col"><span className="c-label">{c.worthToday}</span><span className={`c-figure whitespace-nowrap text-[1.05rem] ${d.current_value != null ? "" : "text-muted-foreground"}`}>{d.current_value != null ? formatPrice(d.current_value, d.currency, locale) : priced ? "—" : t.card.priceOnRequest}</span></span>
        </div>
      </div>
    </Link>
  );
}

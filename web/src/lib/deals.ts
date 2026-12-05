// Finished sales (the `deals` table) and the buyer's gain shown on a site's track record.
// Shared by the dashboard form, the server action, the site section and the concierge.
import { parseAmount, pct } from "./price-growth";
import { intlLocale, type Locale } from "./i18n/locales";
import { DEAL_AVAILABILITY, type Deal, type DealAvailability, type PublicDeal } from "./types";

export const TRACK_RECORD_PATH = "/track-record";
/** A deal's own page on the site. */
export const dealPath = (id: string) => `${TRACK_RECORD_PATH}/${id}`;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (v: string) => DAY.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

/** The agent's calendar day (UAE), not the server's UTC one. */
export const dubaiToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dubai" }).format(new Date());

/** The gain as a fraction of the purchase price, or null when today's value is not known. */
export const dealGrowth = (bought: number | null | undefined, now: number | null | undefined) =>
  bought && now ? (now - bought) / bought : null;

/** "Mar 2025" / "مارس 2025" from a YYYY-MM-DD day. */
export function monthYear(day: string | null | undefined, locale: Locale = "en") {
  if (!day || !isDay(day)) return "";
  return new Intl.DateTimeFormat(intlLocale(locale), { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
}

export type DealInput = Omit<Deal, "id" | "tenant_id" | "project_id" | "lead_id" | "created_at">;
export type DealError = "unit" | "price" | "date" | "availability";

/**
 * Reads the deal form. Amounts are read the way agents type them ("1.2M", "1,150,000"). A deal needs
 * a unit, what the buyer paid, the day it closed and whether it is available to buy or for rent;
 * everything else is optional.
 */
export function cleanDeal(get: (key: string) => string, on: (key: string) => boolean): { row: DealInput } | { error: DealError } {
  const text = (k: string, max: number) => get(k).slice(0, max) || null;
  const lines = (k: string, max: number, each: number) => get(k).split("\n").map((s) => s.trim().slice(0, each)).filter(Boolean).slice(0, max);
  const unit = get("unit").slice(0, 120);
  if (!unit) return { error: "unit" };
  const bought = parseAmount(get("bought_price"));
  if (!bought) return { error: "price" };
  const closed = get("closed_on");
  if (!isDay(closed)) return { error: "date" };
  const availability = get("availability");
  if (!(DEAL_AVAILABILITY as readonly string[]).includes(availability)) return { error: "availability" };
  const value = parseAmount(get("current_value"));
  const valued = get("valued_on");
  const showOnSite = on("show_on_site");
  return {
    row: {
      unit, unit_ar: text("unit_ar", 120),
      project_name: text("project_name", 160), project_name_ar: text("project_name_ar", 160),
      area: text("area", 120), area_ar: text("area_ar", 120),
      property_type: text("property_type", 60), property_type_ar: text("property_type_ar", 60),
      bedrooms: text("bedrooms", 20), bathrooms: text("bathrooms", 20), size: text("size", 40),
      description: text("description", 4000), description_ar: text("description_ar", 4000),
      amenities: lines("amenities", 30, 80), amenities_ar: lines("amenities_ar", 30, 80),
      // Photo links only; anything else pasted into the field is dropped.
      images: lines("images", 20, 600).filter((u) => /^https?:\/\//.test(u)),
      client_name: text("client_name", 160), client_phone: text("client_phone", 40), notes: text("notes", 4000),
      bought_price: bought, current_value: value, paid: parseAmount(get("paid")),
      currency: get("currency").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 8) || "AED",
      closed_on: closed,
      // A value with no date was set today.
      valued_on: value ? (isDay(valued) ? valued : dubaiToday()) : null,
      show_on_site: showOnSite,
      // The price can only be shown on a deal that is itself shown.
      show_price: showOnSite && on("show_price"),
      availability: availability as DealAvailability,
    },
  };
}

/** Headline figures for a track record: how many deals, and the gain across those with a value today. */
export function dealTotals(deals: Pick<PublicDeal, "growth">[]) {
  const gains = deals.map((d) => d.growth).filter((g): g is number => g != null);
  return {
    count: deals.length,
    valued: gains.length,
    average: gains.length ? gains.reduce((a, b) => a + b, 0) / gains.length : null,
    best: gains.length ? Math.max(...gains) : null,
  };
}

/** The site's public deals as lines for the concierge, so it quotes the same figures the page shows. */
export function dealsSummary(deals: PublicDeal[]) {
  const money = (n: number, currency: string) => `${currency} ${n.toLocaleString("en-US")}`;
  return deals.slice(0, 30).map((d) => [
    `• ${d.unit}${d.unit_ar ? ` (Arabic: ${d.unit_ar})` : ""}`,
    [d.project_name, d.area].filter(Boolean).join(", "),
    [d.property_type, d.bedrooms && `${d.bedrooms} bed`, d.bathrooms && `${d.bathrooms} bath`, d.size].filter(Boolean).join(", "),
    `sold ${monthYear(d.closed_on)}`,
    d.availability === "sale" ? "AVAILABLE TO BUY" : "AVAILABLE FOR RENT",
    d.bought_price != null && `bought for ${money(d.bought_price, d.currency)}`,
    d.current_value != null && `worth ${money(d.current_value, d.currency)}`,
    d.growth != null && `buyer's gain ${pct(d.growth)}${d.valued_on ? ` as of ${monthYear(d.valued_on)}` : ""}`,
    `page: ${dealPath(d.id)}`,
  ].filter(Boolean).join(" | "));
}

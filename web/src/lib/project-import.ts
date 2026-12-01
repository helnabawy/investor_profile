// Spreadsheet import of projects: the column set, a CSV reader, and one row check shared by the
// browser (live preview) and the server (which checks every row again before saving).

export type ImportRow = {
  title: string; title_ar: string | null; developer: string | null; area: string | null; city: string | null;
  property_type: string | null; status: "off-plan" | "ready" | "sold-out"; bedrooms: string | null;
  price_from: number | null; currency: string; handover: string | null; payment_plan: string | null; roi: string | null;
  description: string | null; description_ar: string | null; amenities: string[]; images: string[];
  brochure_url: string | null; featured: boolean; for_sale: boolean;
};

/** Accepted headings for each field (compared lower-case, spaces and dashes ignored). The first is the template's. */
export const IMPORT_COLUMNS: { key: keyof ImportRow; names: string[]; example: string }[] = [
  { key: "title", names: ["title", "project", "name", "projectname"], example: "Marina Vista Residences" },
  { key: "title_ar", names: ["title_ar", "titlearabic", "arabictitle"], example: "مارينا فيستا ريزيدنسز" },
  { key: "developer", names: ["developer"], example: "Emaar" },
  { key: "area", names: ["area", "community", "location"], example: "Dubai Marina" },
  { key: "city", names: ["city"], example: "Dubai" },
  { key: "property_type", names: ["property_type", "type", "propertytype"], example: "Apartment" },
  { key: "status", names: ["status"], example: "off-plan" },
  { key: "bedrooms", names: ["bedrooms", "beds", "bedroom"], example: "1–3 BR" },
  { key: "price_from", names: ["price_from", "price", "startingprice", "pricefrom"], example: "1450000" },
  { key: "currency", names: ["currency"], example: "AED" },
  { key: "handover", names: ["handover", "completion"], example: "Q4 2027" },
  { key: "payment_plan", names: ["payment_plan", "paymentplan", "plan"], example: "60/40" },
  { key: "roi", names: ["roi", "yield"], example: "7%" },
  { key: "description", names: ["description", "about"], example: "Waterfront tower with marina views." },
  { key: "description_ar", names: ["description_ar", "descriptionarabic"], example: "برج على الواجهة البحرية." },
  { key: "amenities", names: ["amenities", "features"], example: "Pool | Gym | Beach access" },
  { key: "images", names: ["images", "photos", "imageurls", "image"], example: "https://example.com/1.jpg | https://example.com/2.jpg" },
  { key: "brochure_url", names: ["brochure_url", "brochure"], example: "" },
  { key: "featured", names: ["featured"], example: "yes" },
  { key: "for_sale", names: ["for_sale", "forsale", "resale"], example: "no" },
];
export const MAX_IMPORT_ROWS = 300;

const norm = (h: string) => h.toLowerCase().replace(/[\s_\-]/g, "");

/** RFC 4180 CSV: quoted fields, doubled quotes, commas/newlines inside quotes; also reads ; or tab separated files. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, "");
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const sep = [",", ";", "\t"].reduce((a, b) => (firstLine.split(b).length > firstLine.split(a).length ? b : a), ",");
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

/** Which column of the file feeds each field (by heading); fields with no matching heading are left out. */
export function mapHeadings(headings: string[]) {
  const map: Partial<Record<keyof ImportRow, number>> = {};
  headings.forEach((h, i) => {
    const col = IMPORT_COLUMNS.find((c) => c.names.some((n) => norm(n) === norm(h)));
    if (col && map[col.key] === undefined) map[col.key] = i;
  });
  return map;
}

const yes = (v: string) => /^(y|yes|true|1|x|نعم)$/i.test(v.trim());
const text = (v: string | undefined, max = 500) => (v?.trim() ? v.trim().slice(0, max) : null);
const splitList = (v: string | undefined) => (v ?? "").split(/\s*[|\n]\s*/).map((s) => s.trim()).filter(Boolean);

/** One spreadsheet row as a project, or the reasons it can't be one (error codes, translated by the caller). */
export function checkRow(get: (k: keyof ImportRow) => string | undefined): { row?: ImportRow; errors: ("title" | "price" | "status" | "image")[] } {
  const errors: ("title" | "price" | "status" | "image")[] = [];
  const title = text(get("title"), 200);
  if (!title) errors.push("title");
  const rawPrice = (get("price_from") ?? "").replace(/[^\d.]/g, "");
  const price = rawPrice ? Number(rawPrice) : null;
  const typedPrice = (get("price_from") ?? "").trim();
  if ((typedPrice && !rawPrice) || (rawPrice && (!Number.isFinite(price) || price! <= 0))) errors.push("price");
  const rawStatus = norm(get("status") ?? "");
  const status = !rawStatus || rawStatus === "offplan" ? "off-plan" : rawStatus === "ready" ? "ready" : rawStatus === "soldout" ? "sold-out" : null;
  if (!status) errors.push("status");
  const images = splitList(get("images")).slice(0, 20);
  if (images.some((u) => !/^https:\/\/\S+$/.test(u))) errors.push("image");
  if (errors.length) return { errors };
  return {
    errors,
    row: {
      title: title!, title_ar: text(get("title_ar"), 200), developer: text(get("developer"), 120), area: text(get("area"), 120),
      city: text(get("city"), 120), property_type: text(get("property_type"), 80), status: status!, bedrooms: text(get("bedrooms"), 80),
      price_from: price, currency: (text(get("currency"), 3) ?? "AED").toUpperCase(), handover: text(get("handover"), 80),
      payment_plan: text(get("payment_plan"), 200), roi: text(get("roi"), 80), description: text(get("description"), 5000),
      description_ar: text(get("description_ar"), 5000), amenities: splitList(get("amenities")).slice(0, 40), images,
      brochure_url: /^https:\/\/\S+$/.test(get("brochure_url")?.trim() ?? "") ? get("brochure_url")!.trim() : null,
      featured: yes(get("featured") ?? ""), for_sale: yes(get("for_sale") ?? ""),
    },
  };
}

/** The downloadable template: headings plus one example row. */
export function templateCsv() {
  const q = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return "﻿" + [IMPORT_COLUMNS.map((c) => c.names[0]), IMPORT_COLUMNS.map((c) => q(c.example))].map((r) => r.join(",")).join("\r\n") + "\r\n";
}

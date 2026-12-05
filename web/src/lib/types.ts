import type { ThemeConfig } from "./theme";
import type { AiConfig } from "./ai/config";
import type { Section } from "./sections/registry";
import type { PriceGrowth } from "./price-growth";
import type { Locale } from "./i18n/locales";

// Visitor-facing text has an Arabic twin named `<field>_ar` (columns and jsonb keys alike); see src/lib/i18n/content.ts.

export type Contact = {
  email?: string;
  phone?: string;
  whatsapp?: string; // digits only, international format
  address?: string;
  address_ar?: string;
  hours?: string;
  hours_ar?: string;
  socials?: Record<string, string>;
  /** Floating WhatsApp button on every page (default on when a WhatsApp number is set). */
  whatsappButton?: boolean;
};

export type NavItem = { label: string; label_ar?: string; href: string };

export type Tenant = {
  id: string;
  slug: string;
  name: string;
  name_ar: string | null;
  tagline: string | null;
  tagline_ar: string | null;
  /** Language served at the site's plain URLs; the other one lives under /ar or /en. */
  default_locale: Locale;
  /** Languages the site is published in (always includes default_locale). */
  locales: Locale[];
  domains: string[];
  plan: string;
  theme: ThemeConfig;
  ai_config: AiConfig;
  contact: Contact;
  nav: NavItem[];
  published: boolean;
  /** Origins of exported copies of the site that may call the chat and contact endpoints. */
  allowed_origins: string[];
};

export type Page = {
  id: string;
  tenant_id: string;
  slug: string;
  title: string;
  title_ar: string | null;
  description: string | null;
  description_ar: string | null;
  sections: Section[];
  published: boolean;
  sort: number;
};

export type Project = {
  id: string;
  tenant_id: string;
  title: string;
  developer: string | null;
  area: string | null;
  city: string | null;
  property_type: string | null;
  status: "off-plan" | "ready" | "sold-out";
  bedrooms: string | null;
  price_from: number | null;
  currency: string;
  handover: string | null;
  payment_plan: string | null;
  roi: string | null;
  description: string | null;
  amenities: string[];
  title_ar: string | null;
  developer_ar: string | null;
  area_ar: string | null;
  city_ar: string | null;
  property_type_ar: string | null;
  bedrooms_ar: string | null;
  handover_ar: string | null;
  payment_plan_ar: string | null;
  roi_ar: string | null;
  description_ar: string | null;
  amenities_ar: string[];
  images: string[];
  brochure_url: string | null;
  /** Launch-vs-today prices per unit type, charted on the project page. */
  price_growth: PriceGrowth | null;
  /** Shown to visitors as an "Available for sale" tag. */
  for_sale: boolean;
  featured: boolean;
  published: boolean;
  sort: number;
};

export type Faq = { id: string; tenant_id: string; question: string; question_ar: string | null; answer: string; answer_ar: string | null; published: boolean; sort: number };

export type Lead = {
  id: string;
  tenant_id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  interest: string | null;
  budget: string | null;
  message: string | null;
  source: "form" | "chat";
  status: "new" | "contacted" | "qualified" | "closed";
  session_id: string | null;
  locale: Locale | null;
  /** The agent's private note. */
  notes: string | null;
  /** Day the agent plans to follow up (YYYY-MM-DD). */
  follow_up_on: string | null;
  created_at: string;
};

export const DEAL_AVAILABILITY = ["sale", "rent"] as const;
export type DealAvailability = (typeof DEAL_AVAILABILITY)[number];

/** A finished sale, as the agent records it. Client details and notes are private to the dashboard. */
export type Deal = {
  id: string;
  tenant_id: string;
  project_id: string | null;
  lead_id: string | null;
  unit: string;
  unit_ar: string | null;
  project_name: string | null;
  project_name_ar: string | null;
  area: string | null;
  area_ar: string | null;
  property_type: string | null;
  property_type_ar: string | null;
  bedrooms: string | null;
  bathrooms: string | null;
  /** Free text, "651 sq ft". */
  size: string | null;
  description: string | null;
  description_ar: string | null;
  amenities: string[];
  amenities_ar: string[];
  /** The deal's own photos. With none, the site borrows the linked project's. */
  images: string[];
  client_name: string | null;
  client_phone: string | null;
  notes: string | null;
  bought_price: number;
  /** What the unit is worth today; with bought_price it gives the buyer's gain. */
  current_value: number | null;
  /** What the buyer has paid so far (off-plan). */
  paid: number | null;
  currency: string;
  closed_on: string; // YYYY-MM-DD
  valued_on: string | null;
  show_on_site: boolean;
  show_price: boolean;
  /** Shown on every card: the unit is available to buy ("sale") or for rent ("rent"). */
  availability: DealAvailability;
  created_at: string;
};

/**
 * A deal as the site may show it (the public_deals() database function). No client details; the
 * amounts are null unless the agent chose to show the price. `growth` is the gain as a fraction.
 */
export type PublicDeal = {
  id: string;
  unit: string;
  unit_ar?: string | null;
  project_name: string | null;
  project_name_ar?: string | null;
  area: string | null;
  area_ar?: string | null;
  property_type: string | null;
  property_type_ar?: string | null;
  bedrooms: string | null;
  bathrooms: string | null;
  size: string | null;
  description: string | null;
  description_ar?: string | null;
  amenities: string[];
  amenities_ar?: string[];
  /** The deal's photos, or its published project's when it has none of its own. */
  images: string[];
  /** Set only when the deal's project is published, so the page can link to it. */
  project_id: string | null;
  currency: string;
  closed_on: string;
  valued_on: string | null;
  growth: number | null;
  bought_price: number | null;
  current_value: number | null;
  paid: number | null;
  availability: DealAvailability;
};

export const DEAL_COLUMNS =
  "id,tenant_id,project_id,lead_id,unit,unit_ar,project_name,project_name_ar,area,area_ar,property_type,property_type_ar,bedrooms,bathrooms,size,description,description_ar,amenities,amenities_ar,images,client_name,client_phone,notes,bought_price,current_value,paid,currency,closed_on,valued_on,show_on_site,show_price,availability,created_at";

export const PROJECT_COLUMNS =
  "id,tenant_id,title,developer,area,city,property_type,status,bedrooms,price_from,currency,handover,payment_plan,roi,description,amenities,images,brochure_url,price_growth,for_sale,featured,published,sort,title_ar,developer_ar,area_ar,city_ar,property_type_ar,bedrooms_ar,handover_ar,payment_plan_ar,roi_ar,description_ar,amenities_ar";

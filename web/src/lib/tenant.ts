import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { supabaseAdmin, supabasePublic } from "./supabase/server";
import type { Faq, Page, Project, PublicDeal, Tenant } from "./types";
import { PROJECT_COLUMNS } from "./types";
import type { ThemeConfig } from "./theme";
import { PREVIEW_COOKIE, verifyPreviewToken } from "./preview";
import { isMulti } from "./env";
import { PLANS, planOf, type Plan } from "./plans";
import { isLocale, type Locale } from "./i18n/locales";
import { localize } from "./i18n/content";
import { withStockArabic } from "./i18n/stock-labels";

const TENANT_COLUMNS = "id,slug,name,name_ar,tagline,tagline_ar,default_locale,locales,domains,plan,theme,ai_config,contact,nav,published,allowed_origins";
const SHUHAB_SLUG = "shuhab-alshehhi";

/** The limits that apply to a site. A self-hosted or managed install (single mode) is never limited. */
export function tenantPlan(tenant: Pick<Tenant, "plan" | "slug">): Plan {
  const plan = isMulti ? planOf(tenant.plan) : PLANS.team;
  return isMulti && tenant.slug === SHUHAB_SLUG && plan.id === "free"
    ? { ...plan, maxProjects: 100 }
    : plan;
}

/**
 * `site` is what proxy.ts put in the URL: a tenant slug (subdomain / single mode)
 * or a full hostname (custom domain). Slugs never contain dots, so that is the discriminator.
 */
export const getTenantBySite = cache(async (site: string): Promise<Tenant | null> => {
  const db = supabasePublic();
  const key = decodeURIComponent(site).toLowerCase();
  const q = db.from("tenants").select(TENANT_COLUMNS).eq("published", true);
  const { data } = key.includes(".") ? await q.contains("domains", [key]).maybeSingle() : await q.eq("slug", key).maybeSingle();
  const tenant = (data as Tenant | null) ?? null;
  if (!tenant) return null;
  // A downgraded site keeps its saved domains but they stop resolving; its subdomain still works.
  if (key.includes(".") && !tenantPlan(tenant).customDomain) return null;
  const draft = await previewTheme(tenant);
  return draft ? { ...tenant, theme: draft } : tenant;
});

/**
 * While a browser holds a valid preview token for this tenant (see src/lib/preview.ts), the site
 * renders the unpublished draft theme. Everyone else, and the same browser once the draft is
 * published or discarded, sees the live theme.
 */
async function previewTheme(tenant: Tenant): Promise<ThemeConfig | null> {
  const token = (await cookies()).get(PREVIEW_COOKIE)?.value;
  if (!token || verifyPreviewToken(token) !== tenant.id) return null;
  // The preview runs on the site host, where the admin's session cookie does not exist; the
  // signed token is the authorisation, so read the draft with the service role.
  const { data } = await supabaseAdmin().from("theme_drafts").select("theme").eq("tenant_id", tenant.id).maybeSingle();
  return (data?.theme as ThemeConfig | undefined) ?? null;
}

/** The site's languages, normalised: the default is always one of them. */
export function siteLocales(tenant: Pick<Tenant, "default_locale" | "locales">) {
  const def: Locale = isLocale(tenant.default_locale) ? tenant.default_locale : "en";
  const list = (tenant.locales ?? []).filter(isLocale);
  return { defaultLocale: def, locales: list.includes(def) ? list : [def, ...list] };
}

/** Language the visitor asked for with a /ar or /en prefix (set by the proxy), or null for plain URLs. */
export const requestedLocale = cache(async (): Promise<Locale | null> => {
  const v = (await headers()).get("x-locale");
  return isLocale(v) ? v : null;
});

/** Language of the current site page: the prefix's, when the site publishes it, else the site default. */
export const siteLocale = cache(async (): Promise<Locale> => {
  const site = (await headers()).get("x-site");
  const tenant = site ? await getTenantBySite(site) : null;
  const asked = await requestedLocale();
  if (!tenant) return asked ?? "en";
  const { defaultLocale, locales } = siteLocales(tenant);
  return asked && locales.includes(asked) ? asked : defaultLocale;
});

/** The site's tenant with its content in the page's language (for site pages, not the admin). */
export async function requireTenant(site: string) {
  const t = await getTenantBySite(site);
  if (!t) notFound();
  return localize(withStockArabic(t), await siteLocale());
}

export const getPage = cache(async (tenantId: string, slug: string) => {
  const { data } = await supabasePublic()
    .from("pages")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data ? localize(data as Page, await siteLocale()) : null;
});

// Primitive arguments on purpose: React cache() compares arguments by identity, so an options
// object would miss the cache on every call.
export const getProjects = cache(async (tenantId: string, featuredOnly = false, limit = 0) => {
  let q = supabasePublic()
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("tenant_id", tenantId)
    .eq("published", true)
    .order("sort")
    .order("created_at", { ascending: false });
  if (featuredOnly) q = q.eq("featured", true);
  if (limit) q = q.limit(limit);
  const { data } = await q;
  return localize((data ?? []) as Project[], await siteLocale());
});

export const getProject = cache(async (tenantId: string, id: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await supabasePublic()
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("tenant_id", tenantId)
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  return data ? localize(data as Project, await siteLocale()) : null;
});

export const getFaqs = cache(async (tenantId: string) => {
  const { data } = await supabasePublic()
    .from("faqs")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("published", true)
    .order("sort");
  return localize((data ?? []) as Faq[], await siteLocale());
});

/**
 * Finished deals the agent chose to show, newest first. Read through the public_deals() database
 * function, which leaves out client details and blanks the amounts unless the agent shows the price.
 */
export const getPublicDeals = cache(async (tenantId: string) => {
  const { data } = await supabasePublic().rpc("public_deals", { t: tenantId });
  return localize((data ?? []) as PublicDeal[], await siteLocale());
});

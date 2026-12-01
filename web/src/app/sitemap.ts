import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { siteForHost } from "@/lib/host";
import { getTenantBySite } from "@/lib/tenant";
import { pathRouting, sitePathPrefix } from "@/lib/env";
import { supabasePublic } from "@/lib/supabase/server";
import { requestOrigin, siteSitemap } from "@/lib/seo";
import type { Tenant } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * One sitemap per address. An agent's own host (subdomain or custom domain) lists that site.
 * The platform host lists OnRoad's pages and, when sites live under paths on it, every published site.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await requestOrigin();
  const site = siteForHost((await headers()).get("host") ?? "");
  if (site) {
    const tenant = await getTenantBySite(site);
    return tenant ? siteSitemap(tenant, origin) : [];
  }
  const platform: MetadataRoute.Sitemap = [
    { url: `${origin}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/signup`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${origin}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
  if (!pathRouting) return platform;
  const { data } = await supabasePublic().from("tenants")
    .select("id,slug,default_locale,locales,ai_config").eq("published", true).order("created_at");
  const sites = await Promise.all((data as Tenant[] | null ?? []).map((t) => siteSitemap(t, `${origin}${sitePathPrefix}/${t.slug}`)));
  return [...platform, ...sites.flat()];
}

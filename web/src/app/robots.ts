import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { siteForHost } from "@/lib/host";
import { getTenantBySite } from "@/lib/tenant";
import { requestOrigin } from "@/lib/seo";

export const dynamic = "force-dynamic";

/** Crawl rules for whichever address asked: the platform, an agent's host, or an unknown/unpublished one. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await requestOrigin();
  const site = siteForHost((await headers()).get("host") ?? "");
  if (site && !(await getTenantBySite(site))) return { rules: { userAgent: "*", disallow: "/" } };
  const privatePaths = site ? ["/api/"] : ["/admin", "/api/", "/auth/", "/reset-password", "/forgot-password"];
  return { rules: { userAgent: "*", allow: "/", disallow: privatePaths }, sitemap: `${origin}/sitemap.xml` };
}

import "server-only";
import { headers } from "next/headers";
import type { MetadataRoute } from "next";
import { supabasePublic } from "./supabase/server";
import { siteLocales } from "./tenant";
import type { Tenant } from "./types";

/** The origin this request came in on, e.g. https://www.onroaduae.com. */
export async function requestOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost";
  const proto = h.get("x-forwarded-proto") ?? (/localhost|127\.0\.0\.1/.test(host) ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Sitemap entries for one published site living at `base` (its own origin, or origin + "/<slug>" under
 * path routing): home, projects, the concierge, custom pages and each project, in every language
 * the site publishes, with each address pointing at its other-language twins.
 */
export async function siteSitemap(tenant: Tenant, base: string): Promise<MetadataRoute.Sitemap> {
  const db = supabasePublic();
  const [{ data: projects }, { data: pages }, { data: deals }] = await Promise.all([
    db.from("projects").select("id").eq("tenant_id", tenant.id).eq("published", true),
    db.from("pages").select("slug").eq("tenant_id", tenant.id).eq("published", true),
    db.rpc("public_deals", { t: tenant.id }),
  ]);
  const { defaultLocale, locales } = siteLocales(tenant);
  const prefix = (l: string) => (l === defaultLocale ? "" : `/${l}`);
  const at = (l: string, path: string) => {
    const u = `${base}${prefix(l)}${path === "/" ? "" : path}`;
    return /^https?:\/\/[^/]+$/.test(u) ? `${u}/` : u; // a bare origin gets its trailing slash
  };
  const paths = new Set<string>(["/", "/projects"]);
  if (tenant.ai_config?.enabled !== false) paths.add("/concierge");
  const shown = ((deals ?? []) as { id: string }[]);
  if (shown.length) paths.add("/track-record"); // the page opens once a deal is shown
  for (const d of shown) paths.add(`/track-record/${d.id}`);
  for (const p of pages ?? []) if (p.slug) paths.add(`/${p.slug}`); // "" is the home page
  for (const p of projects ?? []) paths.add(`/projects/${p.id}`);
  return [...paths].flatMap((path) => {
    const languages = locales.length > 1 ? Object.fromEntries(locales.map((l) => [l, at(l, path)])) : undefined;
    return locales.map((l) => ({
      url: at(l, path),
      changeFrequency: path.startsWith("/projects/") ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path === "/projects" ? 0.8 : 0.6,
      alternates: languages ? { languages } : undefined,
    }));
  });
}

/** JSON for a <script type="application/ld+json">, safe to inline (no "</script>" breakout). */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

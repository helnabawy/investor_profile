// Which site a request's Host header belongs to. Used by the proxy (edge) and by robots/sitemap,
// so it stays free of server-only imports.
const MODE = process.env.DEPLOY_MODE === "single" ? "single" : "multi";
const TENANT_SLUG = process.env.TENANT_SLUG ?? "demo";
export const ROOT = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000").toLowerCase();

/** A tenant slug (subdomain / single mode), a custom domain, or null for the platform itself. */
export function siteForHost(rawHost: string): string | null {
  if (MODE === "single") return TENANT_SLUG;
  const host = rawHost.toLowerCase();
  if (host === ROOT || host === `www.${ROOT}`) return null;
  // Vercel's own deployment URLs (production alias and per-branch previews) serve the platform root.
  if (host.endsWith(".vercel.app")) return null;
  if (host.endsWith(`.${ROOT}`)) {
    const sub = host.slice(0, -(ROOT.length + 1));
    return /^[a-z0-9-]+$/.test(sub) ? sub : null;
  }
  return host.split(":")[0]; // custom domain
}

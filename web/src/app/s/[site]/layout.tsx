import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getProjects, getTenantBySite, requestedLocale, requireTenant, siteLocale, siteLocales, tenantPlan } from "@/lib/tenant";
import { jsonLd } from "@/lib/seo";
import { initials } from "@/lib/format";
import { siteT } from "@/lib/i18n/server";
import { arabicFont, googleFontsHref, loungeInk, resolveTheme, siteLayout, themeCss } from "@/lib/theme";
import { googleFontsCss } from "@/lib/google-fonts";
import { LoungeSidebar } from "@/components/lounge/sidebar";
import { LoungeFooter } from "@/components/lounge/footer";
import { NotOnHome } from "@/components/lounge/not-on-home";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { ChatWidget } from "@/components/site/chat";
import { WhatsAppFab } from "@/components/site/whatsapp-fab";
import { SiteAnalytics } from "@/components/site/analytics";
import { whatsappLink } from "@/lib/format";
import { SiteBaseProvider } from "@/components/site/link";
import { TemplateHeader } from "@/components/templates/header";
import { TemplateFooter } from "@/components/templates/footer";

type Props = { children: React.ReactNode; params: Promise<{ site: string }> };

/** Where the site lives and which page this is (set by the proxy). */
async function sitePaths() {
  const h = await headers();
  // "/s/<slug>" when the site is served under a path (see the proxy), "" on its own host.
  const root = h.get("x-site-root") ?? "";
  return { root, path: h.get("x-site-path") ?? "/" };
}

const join = (base: string, path: string) => (path === "/" ? base || "/" : base + path);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = (await params).site;
  const t = await requireTenant(site);
  const { defaultLocale, locales } = siteLocales((await getTenantBySite(site))!);
  const { root, path } = await sitePaths();
  // hreflang: each published language's address for this page, the default one as x-default.
  const languages = locales.length > 1
    ? Object.fromEntries([
        ...locales.map((l) => [l, join(root + (l === defaultLocale ? "" : `/${l}`), path)]),
        ["x-default", join(root, path)],
      ])
    : undefined;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.includes("localhost") ? "http" : "https");
  // Share preview: the site's own photography (backdrop, portrait, else its first featured project).
  const photo = t.theme?.backdropUrl || t.theme?.portraitUrl || (await getProjects(t.id, true, 1))[0]?.images?.[0];
  const locale = await siteLocale();
  return {
    metadataBase: host ? new URL(`${proto}://${host}`) : undefined,
    title: { default: t.name, template: `%s · ${t.name}` },
    description: t.tagline ?? undefined,
    // Without an uploaded favicon the tab shows the agent's initials in their colour, not OnRoad's mark.
    icons: { icon: t.theme?.faviconUrl || letterIcon(initials(t.name), resolveTheme(t.theme).primary) },
    alternates: languages ? { languages } : undefined,
    openGraph: {
      type: "website",
      siteName: t.name,
      title: t.name,
      description: t.tagline ?? undefined,
      locale: locale === "ar" ? "ar_AE" : "en_AE",
      images: photo ? [photo] : undefined,
    },
    twitter: { card: photo ? "summary_large_image" : "summary", title: t.name, description: t.tagline ?? undefined, images: photo ? [photo] : undefined },
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const t = await getTenantBySite((await params).site);
  const theme = resolveTheme(t?.theme);
  return { themeColor: siteLayout(t?.theme) === "lounge" ? loungeInk(theme.primary) : theme.background };
}

/** A square SVG favicon: the letters on the brand colour (system fonts render Arabic too). */
function letterIcon(letters: string, color: string) {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${esc(color)}"/><text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="${letters.length > 1 ? 28 : 36}" font-weight="700" fill="#fff">${esc(letters)}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export default async function TenantLayout(props: Props) {
  const raw = await getTenantBySite((await props.params).site);
  const { root, path } = await sitePaths();
  const asked = await requestedLocale();
  const locale = await siteLocale();
  const { defaultLocale, locales } = raw ? siteLocales(raw) : { defaultLocale: locale, locales: [locale] };
  // /en on an English site, or /ar on a site that does not publish Arabic: the plain address.
  if (raw && asked && (asked === defaultLocale || !locales.includes(asked))) redirect(join(root, path));
  const base = root + (locale === defaultLocale ? "" : `/${locale}`);
  return (
    <SiteBaseProvider base={base} root={root} locale={locale} defaultLocale={defaultLocale} locales={locales}>
      {/* read by apiUrl(): where this site's /api/… calls go when it is served under a path */}
      {root ? <meta name="site-root" content={root} /> : null}
      <TenantShell {...props} />
      <SiteAnalytics />
    </SiteBaseProvider>
  );
}

async function TenantShell({ children, params }: Props) {
  const tenant = await requireTenant((await params).site);
  const { t, locale } = await siteT();
  const theme = resolveTheme(tenant.theme);
  const ai = tenant.ai_config ?? {};
  const layout = siteLayout(tenant.theme);
  // The lounge UI face rides in the same stylesheet request as the theme fonts.
  const fonts = googleFontsHref(theme, locale, arabicFont(tenant.theme), layout === "lounge" ? ["family=Hanken+Grotesk:wght@400;500;600"] : []);
  const fontsCss = fonts ? await googleFontsCss(fonts) : null;
  const chat = ai.enabled !== false && (
    <ChatWidget
      storageKey={tenant.slug}
      hideOnHome={layout === "lounge"}
      assistantName={ai.assistantName || t.common.assistantName(tenant.name)}
      greeting={ai.greeting || t.common.greeting(tenant.name)}
      suggestions={ai.suggestions?.length ? ai.suggestions : t.chat.suggestions}
    />
  );
  const wa = tenant.contact?.whatsappButton !== false ? whatsappLink(tenant.contact?.whatsapp, t.common.waHello(tenant.name)) : null;
  const floating = (
    <>
      {wa && <WhatsAppFab href={wa} label={t.common.chatOnWhatsApp} />}
      {chat}
    </>
  );
  const head = (
    <>
      {fonts && (
        <>
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
          {fontsCss ? (
            <style dangerouslySetInnerHTML={{ __html: fontsCss }} />
          ) : (
            <>
              <link rel="preconnect" href="https://fonts.googleapis.com" />
              <link rel="stylesheet" href={fonts} />
            </>
          )}
        </>
      )}
      <style dangerouslySetInnerHTML={{ __html: themeCss(theme, locale, arabicFont(tenant.theme)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(agentLd(tenant)) }} />
    </>
  );

  if (layout === "lounge") {
    return (
      <div className="lounge min-h-screen bg-background">
        {head}
        <LoungeSidebar
          name={tenant.name}
          logoUrl={tenant.theme?.logoUrl}
          portraitUrl={tenant.theme?.portraitUrl}
          nav={tenant.nav ?? []}
          cta={{ label: tenant.theme?.ctaLabel || t.common.bookConsultation, href: tenant.theme?.ctaHref || "/contact" }}
        />
        <div className="lg:ps-[16rem]">
          <main>{children}</main>
          <NotOnHome><LoungeFooter tenant={tenant} poweredBy={tenantPlan(tenant).badge} /></NotOnHome>
        </div>
        {floating}
      </div>
    );
  }

  if (layout !== "classic") {
    // Horizon, Ledger, Atelier and Foyer share one shell; `.tpl-<name>` scopes each one's shapes.
    // Foyer's home page is a single screen, so its header and footer appear on inner pages only.
    const footer = <TemplateFooter name={tenant.name} tagline={tenant.tagline} contact={tenant.contact ?? {}} nav={tenant.nav ?? []} poweredBy={tenantPlan(tenant).badge} />;
    return (
      <div className={`tpl tpl-${layout} min-h-screen bg-background`}>
        {head}
        <TemplateHeader
          kind={layout}
          hideOnHome={layout === "foyer"}
          name={tenant.name}
          tagline={tenant.tagline}
          logoUrl={tenant.theme?.logoUrl}
          nav={tenant.nav ?? []}
          phone={tenant.contact?.phone}
          cta={{ label: tenant.theme?.ctaLabel || t.common.bookConsultation, href: tenant.theme?.ctaHref || "/contact" }}
        />
        <main>{children}</main>
        {layout === "foyer" ? <NotOnHome>{footer}</NotOnHome> : footer}
        {floating}
      </div>
    );
  }

  return (
    <>
      {head}
      <SiteHeader
        name={tenant.name}
        logoUrl={tenant.theme?.logoUrl}
        nav={tenant.nav ?? []}
        phone={tenant.contact?.phone}
        cta={{ label: tenant.theme?.ctaLabel || t.common.bookConsultation, href: tenant.theme?.ctaHref || "/contact" }}
      />
      <main>{children}</main>
      <SiteFooter name={tenant.name} tagline={tenant.tagline} contact={tenant.contact ?? {}} nav={tenant.nav ?? []} poweredBy={tenantPlan(tenant).badge} />
      {floating}
    </>
  );
}

/** Who runs the site, for search engines (schema.org RealEstateAgent). */
function agentLd(t: Awaited<ReturnType<typeof requireTenant>>) {
  const c = t.contact ?? {};
  const socials = Object.values(c.socials ?? {}).filter((u) => /^https?:\/\//.test(u));
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: t.name,
    description: t.tagline ?? undefined,
    logo: t.theme?.logoUrl || undefined,
    image: t.theme?.portraitUrl || t.theme?.backdropUrl || undefined,
    telephone: c.phone || undefined,
    email: c.email || undefined,
    address: c.address ? { "@type": "PostalAddress", streetAddress: c.address } : undefined,
    openingHours: c.hours || undefined,
    sameAs: socials.length ? socials : undefined,
  };
}

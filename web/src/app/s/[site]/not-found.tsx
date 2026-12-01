import Link from "@/components/site/link";
import { siteT } from "@/lib/i18n/server";

/** A missing page or project on an agent's site: stays inside the site's own header, footer and theme. */
export default async function SiteNotFound() {
  const { t } = await siteT();
  return (
    <section className="mx-auto flex min-h-[70dvh] max-w-2xl flex-col items-start justify-center px-5 pb-20 pt-32">
      <p className="eyebrow mb-3">404</p>
      <h1 className="text-3xl md:text-5xl">{t.states.notFoundTitle}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{t.states.notFoundBody}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">{t.states.backHome}</Link>
        <Link href="/projects" className="btn btn-outline">{t.common.browseProjects}</Link>
      </div>
    </section>
  );
}

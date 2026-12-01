import type { Metadata } from "next";
import { requireTenant } from "@/lib/tenant";
import { siteT } from "@/lib/i18n/server";

type Props = { params: Promise<{ site: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireTenant((await params).site);
  return { title: (await siteT()).t.privacy.title };
}

/** Every agent site's privacy notice, written from the agent's own name and contact details. */
export default async function SitePrivacy({ params }: Props) {
  const tenant = await requireTenant((await params).site);
  const { t } = await siteT();
  const p = t.privacy;
  const c = tenant.contact ?? {};
  const ways = [c.email, c.phone ?? c.whatsapp].filter(Boolean) as string[];
  const contact = ways.length ? p.contactVia(ways.join(p.or)) : p.contactFallback(tenant.name);
  return (
    <article className="mx-auto max-w-[70ch] px-5 pb-20 pt-32">
      <h1 className="text-3xl md:text-5xl">{p.title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{p.intro(tenant.name)}</p>
      <div className="mt-10 flex flex-col gap-7">
        {p.sections(tenant.name, contact).map(([h, body]) => (
          <section key={h}>
            <h2 className="font-heading text-xl">{h}</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}

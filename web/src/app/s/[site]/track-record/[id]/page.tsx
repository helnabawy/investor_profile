import type { Metadata } from "next";
import Link from "@/components/site/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, MapPin } from "lucide-react";
import { requireTenant, getPublicDeals } from "@/lib/tenant";
import { formatFullPrice, whatsappLink } from "@/lib/format";
import { TRACK_RECORD_PATH, monthYear } from "@/lib/deals";
import { pct } from "@/lib/price-growth";
import { AvailableTag, DealCard, DealFacts, PhotoCount } from "@/components/site/deal-card";
import { ContactForm, OpenChatButton } from "@/components/sections/client";
import { siteT } from "@/lib/i18n/server";
import { resized } from "@/lib/image";

type Props = { params: Promise<{ site: string; id: string }> };

const uuid = /^[0-9a-f-]{36}$/i;

/** The deal, and the rest of the site's public deals. Only deals the agent switched on exist here. */
async function load(site: string, id: string) {
  const tenant = await requireTenant(site);
  const deals = uuid.test(id) ? await getPublicDeals(tenant.id) : [];
  return { tenant, deal: deals.find((d) => d.id === id), others: deals.filter((d) => d.id !== id) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, id } = await params;
  const { deal: d } = await load(site, id);
  if (!d) return {};
  const { t, locale } = await siteT();
  const description = d.description?.slice(0, 160)
    || [t.deals.sold(monthYear(d.closed_on, locale)), d.property_type, d.project_name, d.area].filter(Boolean).join(" · ");
  return {
    title: d.unit,
    description,
    openGraph: { type: "website", title: d.unit, description, images: d.images.slice(0, 1) },
    twitter: { card: d.images[0] ? "summary_large_image" : "summary", title: d.unit, description, images: d.images.slice(0, 1) },
  };
}

export default async function DealPage({ params }: Props) {
  const { site, id } = await params;
  const { tenant, deal: d, others } = await load(site, id);
  if (!d) notFound();
  const { t, locale } = await siteT();
  const c = t.deals;

  const comma = locale === "ar" ? "، " : ", ";
  const where = [d.project_name, d.area].filter(Boolean).join(comma);
  const sold = monthYear(d.closed_on, locale);
  const priced = d.bought_price != null;
  const details: [string, string | null][] = [
    [c.propertyType, d.property_type],
    [c.bedrooms, d.bedrooms],
    [c.bathrooms, d.bathrooms],
    [c.size, d.size],
    [c.project, d.project_name],
    [c.location, d.area],
    [c.soldOn, sold],
  ];
  // Bought-for against worth-today, as two bars on the same scale.
  const top = Math.max(d.bought_price ?? 0, d.current_value ?? 0);
  const bars: [string, number, boolean][] = priced && d.current_value != null && top > 0
    ? [[c.boughtFor, d.bought_price!, false], [c.worthToday, d.current_value, true]]
    : [];
  const money: [string, number | null][] = [[c.boughtFor, d.bought_price], [c.worthToday, d.current_value], [c.paidSoFar, d.paid]];

  // The enquiry asks to buy or to rent this unit, as the agent tagged it.
  const ask = d.availability === "sale"
    ? { title: c.buyTitle, sub: c.buyTitleSub, interest: c.buyInterest(d.unit), wa: c.buyWa(d.unit) }
    : { title: c.rentTitle, sub: c.rentTitleSub, interest: c.rentInterest(d.unit), wa: c.rentWa(d.unit) };
  const wa = whatsappLink(tenant.contact?.whatsapp, ask.wa);
  const tel = tenant.contact?.phone;
  const chat = tenant.ai_config?.enabled !== false;
  const [cover, second, third, ...rest] = d.images;
  const photo = "h-full w-full object-cover";
  const round = "overflow-hidden rounded-[calc(var(--radius)+8px)]";

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 pb-20 pt-24 lg:pt-28">
      <Link href={TRACK_RECORD_PATH} className="inline-flex min-h-11 items-center gap-2 self-start font-medium text-primary hover:underline"><ArrowLeft size={18} className="rtl:-scale-x-100" aria-hidden /> {c.allDeals}</Link>

      {cover && (
        // One large photo with two stacked beside it; on a phone only the large one, the rest follow below.
        <div className={`relative grid h-[min(460px,62vw)] gap-3 ${second ? "sm:grid-cols-3" : ""} ${third ? "sm:grid-rows-2" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className={`${round} ${second ? "sm:col-span-2" : ""} ${third ? "sm:row-span-2" : ""}`}><img {...resized(cover, "(min-width: 1024px) 60vw, 100vw")} alt={d.unit} fetchPriority="high" className={photo} /></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {second && <div className={`${round} hidden sm:block`}><img {...resized(second, "(min-width: 1024px) 30vw, 50vw")} alt="" className={photo} /></div>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {third && <div className={`${round} hidden sm:block`}><img {...resized(third, "(min-width: 1024px) 30vw, 50vw")} alt="" className={photo} /></div>}
          {d.images.length > 1 && (
            <a href="#photos" className={`absolute bottom-3.5 end-3.5 ${rest.length ? "" : "sm:hidden"}`}><PhotoCount n={d.images.length} label={c.photos} className="!px-3 !py-1.5 !text-sm" /></a>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div className="flex min-w-0 flex-col gap-2.5">
          <span className="flex flex-wrap gap-2">
            <AvailableTag kind={d.availability} locale={locale} />
            {d.property_type && <span className="c-badge bg-muted"><bdi>{d.property_type}</bdi></span>}
          </span>
          <h1 className="text-balance text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold leading-[1.1]"><bdi>{d.unit}</bdi></h1>
          {where && <p className="flex items-center gap-2 text-[1.06rem] text-muted-foreground"><MapPin size={18} aria-hidden className="shrink-0" /> <bdi>{where}</bdi></p>}
          <DealFacts d={d} locale={locale} className="!text-base" />
        </div>
        {d.growth != null ? (
          <div className="flex flex-col">
            <span className="c-label">{c.gainTitle}</span>
            <span className="c-figure text-[2.4rem] leading-tight text-primary"><bdi dir="ltr">{pct(d.growth)}</bdi></span>
            <span className="text-sm text-muted-foreground">{c.sincePurchase}{d.valued_on ? ` · ${c.valued(monthYear(d.valued_on, locale))}` : ""}</span>
          </div>
        ) : priced && (
          <div className="flex flex-col">
            <span className="c-label">{c.boughtFor}</span>
            <span className="c-figure text-[2rem] leading-tight">{formatFullPrice(d.bought_price, d.currency, locale)}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-start gap-x-10 gap-y-8">
        <div className="flex min-w-0 flex-[999_1_34rem] flex-col gap-6">
          <section className="c-card flex flex-col gap-1 px-6 pb-2 pt-6">
            <h2 className="text-[1.35rem] font-bold">{c.details}</h2>
            <dl className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-x-6">
              {details.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex flex-col gap-0.5 py-4">
                  <dt className="c-label">{k}</dt>
                  <dd className="c-figure text-lg"><bdi>{v}</bdi></dd>
                </div>
              ))}
            </dl>
          </section>

          {priced && (
            <section className="c-card flex flex-col gap-5 p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[1.35rem] font-bold">{c.theNumbers}</h2>
                {d.growth != null && <span className="c-figure text-primary"><bdi dir="ltr">{pct(d.growth)}</bdi> <span className="text-sm font-normal text-muted-foreground">{c.gain}</span></span>}
              </div>
              {bars.length > 0 && (
                <div className="flex flex-col gap-2.5" aria-hidden>
                  {bars.map(([label, value, accent]) => (
                    <div key={label} className="flex items-center gap-3">
                      <span className="w-24 shrink-0 text-sm text-muted-foreground">{label}</span>
                      <span className="h-3.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <span className={`block h-full rounded-full ${accent ? "bg-primary" : "bg-[color-mix(in_srgb,var(--primary)_40%,var(--card))]"}`} style={{ width: `${Math.max(4, (value / top) * 100)}%` }} />
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <dl className="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-x-6 gap-y-4">
                {money.filter(([, v]) => v != null).map(([k, v]) => (
                  <div key={k} className="flex flex-col gap-0.5">
                    <dt className="c-label">{k}</dt>
                    <dd className="c-figure text-lg">{formatFullPrice(v, d.currency, locale)}</dd>
                  </div>
                ))}
              </dl>
              {d.current_value != null && d.valued_on && <p className="border-t pt-4 text-sm text-muted-foreground">{c.valuedOn} {monthYear(d.valued_on, locale)}</p>}
            </section>
          )}

          {d.description && (
            <section className="c-card flex flex-col gap-3 p-7">
              <h2 className="text-[1.35rem] font-bold">{c.about}</h2>
              <p className="whitespace-pre-line text-[1.06rem] leading-relaxed text-muted-foreground" dir="auto">{d.description}</p>
            </section>
          )}

          {d.amenities.length > 0 && (
            <section className="c-card flex flex-col gap-4 p-7">
              <h2 className="text-[1.35rem] font-bold">{c.amenities}</h2>
              <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {d.amenities.map((a) => <li key={a} className="flex items-center gap-2.5"><Check size={19} className="shrink-0 text-primary" aria-hidden />{a}</li>)}
              </ul>
            </section>
          )}

          {d.project_id && (
            <Link href={`/projects/${d.project_id}`} className="c-card group flex flex-wrap items-center justify-between gap-3 p-6 transition hover:border-primary">
              <span className="flex flex-col"><span className="c-label">{c.partOf}</span><span className="text-lg font-bold"><bdi>{d.project_name}</bdi></span></span>
              <span className="inline-flex items-center gap-2 font-medium text-primary">{c.viewProject} <ArrowRight size={18} className="rtl:-scale-x-100" aria-hidden /></span>
            </Link>
          )}

          {d.images.length > 1 && (
            <section id="photos" className={`scroll-mt-28 ${rest.length ? "" : "sm:hidden"}`}>
              <h2 className="sr-only">{c.photos}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {/* The mosaic already shows the second and third photo on wider screens. */}
                {d.images.slice(1).map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src + i} {...resized(src, "(min-width: 640px) 50vw, 100vw")} alt="" loading="lazy" decoding="async" className={`aspect-[4/3] w-full rounded-[calc(var(--radius)+4px)] object-cover ${i < 2 ? "sm:hidden" : ""}`} />
                ))}
              </div>
            </section>
          )}

          <p className="text-sm text-muted-foreground">{c.disclaimer}</p>
        </div>

        <aside className="flex min-w-0 flex-[1_1_21rem] flex-col gap-4 lg:sticky lg:top-24">
          <div className="c-card p-7 shadow-[0_12px_32px_rgb(0_0_0/0.07)]">
            <h2 className="text-[1.35rem] font-bold">{ask.title}</h2>
            <p className="mb-5 mt-1 text-[0.95rem] text-muted-foreground">{ask.sub}</p>
            <ContactForm interest={ask.interest} />
          </div>
          {(wa || tel || chat) && (
            <div className="flex flex-col gap-3 rounded-[calc(var(--radius)+4px)] bg-muted p-6">
              <p className="font-heading text-lg font-bold">{t.project.talkNow}</p>
              {wa && <a href={wa} target="_blank" rel="noreferrer" className="btn btn-light">{t.common.chatOnWhatsApp}</a>}
              {tel && <a href={`tel:${tel.replace(/\s/g, "")}`} className="btn btn-light">{t.common.call} <bdi dir="ltr">{tel}</bdi></a>}
              {chat && <OpenChatButton label={c.askAbout} variant="light" />}
            </div>
          )}
        </aside>
      </div>

      {others.length > 0 && (
        <section className="mt-6 flex flex-col gap-6 border-t pt-10">
          <h2 className="text-[1.6rem] font-bold">{c.moreDeals}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.slice(0, 3).map((o) => <DealCard key={o.id} d={o} locale={locale} />)}
          </div>
        </section>
      )}
    </div>
  );
}

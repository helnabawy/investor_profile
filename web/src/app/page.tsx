import type { Metadata } from "next";
import Link from "next/link";
import { jsonLd, requestOrigin } from "@/lib/seo";
import { contactSalesHref } from "@/lib/platform";
import { whatsappLink } from "@/lib/format";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { env, subdomainUrl } from "@/lib/env";
import { TemplateCarousel } from "@/components/marketing/template-carousel";
import { TEMPLATES } from "@/lib/templates";
import { PLANS as LIMITS } from "@/lib/plans";
import { platformDisplayFont, platformFont } from "@/lib/fonts";
import { RevealOnScroll } from "@/components/motion/reveal";
import { Skyline } from "@/components/marketing/skyline";
import { PathEdge } from "@/components/marketing/roof-edge";
import { LandingNav } from "@/components/marketing/landing-nav";
import { supabaseServer } from "@/lib/supabase/server";

const DESCRIPTION = "A professional property website with an AI concierge that answers buyers 24/7 in English and Arabic and turns every chat into a lead. Built for real-estate agents in the UAE.";

export async function generateMetadata(): Promise<Metadata> {
  const origin = await requestOrigin();
  return {
    metadataBase: new URL(origin),
    description: DESCRIPTION,
    icons: { icon: "/logo-mark.svg", apple: "/og-icon.png" },
    alternates: { canonical: "/" },
    openGraph: { type: "website", siteName: "OnRoad", url: "/", title: "OnRoad — websites & AI concierge for real-estate agents", description: DESCRIPTION, images: [{ url: "/og.png", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: "OnRoad — websites & AI concierge for real-estate agents", description: DESCRIPTION, images: ["/og.png"] },
  };
}

// Platform marketing page (root domain in multi-tenant mode). Tenant sites never reach this route.

const STEPS = [
  ["Create your account", "Enter your business name, pick a site address and choose a starting template."],
  ["Add your projects", "Upload photos, prices and payment plans. Add FAQs so the concierge answers well."],
  ["Share your link", "Buyers browse and ask questions. Leads arrive ready for a WhatsApp follow-up."],
];

// Plan names and limits come from src/lib/plans.ts, so this page cannot promise what the app does
// not enforce. The Solo price is a placeholder until it is decided (see PRODUCT.md, "Evidence on Hand").
// The questions agents ask before they sign up. Also published as FAQPage data for search engines.
const FAQ: [string, string][] = [
  ["Do I need any technical skills?", "No. You fill in your business details, add projects with photos and prices, and the site builds itself from a template. Most agents are live the same day."],
  ["Does the site work in Arabic?", "Yes. Every site can publish in English and Arabic with proper right-to-left layout, and the concierge answers buyers in the language they write in. The dashboard has an Arabic interface too."],
  ["Can the AI concierge make things up?", "It is instructed never to invent projects, prices or availability, and to answer from your own projects, FAQ and notes. When it isn't sure, it tells the buyer to confirm with you. You can read every conversation in your dashboard."],
  ["Who owns the leads?", "You do. Every enquiry and conversation lands in your leads inbox and by email, with a one-tap WhatsApp reply. Nothing is shared with other agents."],
  ["Can I use my own domain?", "Yes, on the Solo and Team plans. Until then your site lives on our address, and links keep working when you switch."],
  ["Can I show my RERA permit numbers?", "Yes. Add them to a project's details or description, so they appear on the page and the concierge can quote them."],
  ["What happens if I stop paying?", "Your site moves to the Free plan limits. Your content and leads are kept, and nothing is deleted unless you ask us to."],
];

// Pricing is hidden until the plans and prices are final. Flip to true to show the plans above the FAQ again.
const SHOW_PRICING = false;

const CONTACT_WHATSAPP = whatsappLink("+971507288122", "Hi OnRoad, I'd like to know more about a website for my real-estate business.");
const TEAM_ASK = contactSalesHref("Hi OnRoad, I'd like to talk about the Team plan for my brokerage.", "Team plan");
const perDay = (n: number) => `${n.toLocaleString("en")} concierge messages a day`;
const PLANS = [
  { name: LIMITS.free.name, price: "Free", per: "", desc: "Try it with your listings", cta: "Start free", href: "/signup",
    items: ["Your site on our subdomain", `Up to ${LIMITS.free.maxProjects} projects`, perDay(LIMITS.free.dailyChat), "All templates", "OnRoad badge in the footer"] },
  { name: LIMITS.solo.name, price: "AED 199", per: " a month", desc: "For independent agents", cta: "Start free, upgrade later", href: "/signup", highlight: true,
    items: ["Your own domain", "Unlimited projects", perDay(LIMITS.solo.dailyChat), "All templates", "No badge"] },
  { name: LIMITS.team.name, price: "Contact us", per: "", desc: "For brokerages",
    ...(TEAM_ASK ? { cta: "Talk to us", href: TEAM_ASK } : { cta: "Start free, upgrade later", href: "/signup" }),
    items: ["Everything in Solo", perDay(LIMITS.team.dailyChat), "Managed setup on your domain", "Accounts for several agents (coming soon)"] },
];

const IMG = (id: string, w = 1400) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70`;
const FRAME = "overflow-hidden rounded-xl border border-line bg-surface";
const LEAD = "m-0 text-[1.05rem] text-ink-3";
const H2 = "text-balance text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.08] tracking-[-0.02em]";

const D = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

function Bubble({ who, children, className = "", style }: { who: "buyer" | "bot"; children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return who === "buyer"
    ? <p style={style} className={`max-w-[90%] self-end rounded-[12px_4px_12px_12px] bg-brand px-3.5 py-2.5 text-[0.95rem] text-white ${className}`}>{children}</p>
    : <p style={style} className={`max-w-[92%] self-start rounded-[4px_12px_12px_12px] border border-line bg-subtle px-3.5 py-2.5 text-[0.95rem] ${className}`}>{children}</p>;
}

/** Headline words that rise in one after another; `from` continues the stagger across spans. */
function HeadlineWords({ text, from }: { text: string; from: number }) {
  const words = text.split(" ");
  return <>{words.map((w, i) => (
    <span key={i}><span className="h-word" style={{ "--i": from + i } as React.CSSProperties}>{w}</span>{i < words.length - 1 && " "}</span>
  ))}</>;
}

/** Three dots where the concierge's answer is about to appear. */
function Typing({ d, until, className = "" }: { d: number; until: number; className?: string }) {
  return (
    <span aria-hidden style={{ "--d": `${d}s`, "--until": `${until}s` } as React.CSSProperties}
      className={`p-typing typing flex items-center gap-1 self-start rounded-[4px_12px_12px_12px] border border-line bg-subtle px-3.5 py-3.5 text-faint ${className}`}>
      <span /><span /><span />
    </span>
  );
}

export default async function Landing() {
  const signedIn = !!(await (await supabaseServer()).auth.getUser()).data.user;
  const demo = subdomainUrl("demo");
  return (
    <div className={`platform ${platformFont.variable} ${platformDisplayFont.variable} min-h-screen bg-canvas`}>
      <RevealOnScroll />
      <LandingNav demoUrl={demo} signedIn={signedIn} />
      {/* The app bar's bottom edge is the logo's pen path, hanging into the hero and drawn in on load. */}
      <PathEdge invert color="var(--c-surface)" ground="var(--c-sunken)" line="var(--c-brand-line)" anchor="var(--c-brand)" />

      {/* Hero: the claim and the action on the left, the product doing it on the right. */}
      <section className="relative overflow-hidden bg-[linear-gradient(to_bottom,var(--c-sunken)_0%,var(--c-sunken)_62%,var(--c-canvas)_100%)]">
        {/* The identity's violet light, pooled behind the product. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(48%_62%_at_76%_38%,var(--c-glow),transparent_72%)]" />
        <Skyline />
        {/* The skyline stands on the bottom edge of the hero. */}
        <div data-skyline-base aria-hidden className="absolute inset-x-0 bottom-14 h-0" />
        <div className="relative mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-14 gap-y-12 px-6 pb-16 pt-4 md:pb-20 md:pt-8">
          {/* Left: the claim and the action. */}
          <div data-skyline-avoid className="flex min-w-0 flex-[1_1_440px] flex-col gap-7">
            <h1 data-skyline-avoid className="max-w-[15ch] text-balance text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.02] tracking-[-0.025em]">
              <HeadlineWords from={0} text="A professional property website with an" />{" "}
              <span className="text-brand-ink"><HeadlineWords from={6} text="AI concierge," /></span>{" "}
              <span className="h-pen"><HeadlineWords from={8} text="live in minutes." /><svg aria-hidden className="h-pen-path" viewBox="0 0 100 12" preserveAspectRatio="none"><path d="M0 6.5C32 2 64 11 100 4.5" vectorEffect="non-scaling-stroke" /></svg><i aria-hidden className="h-pen-a" /><i aria-hidden className="h-pen-a" /></span>
            </h1>
            <div style={D(0.2)} className="p-in flex flex-col gap-5">
              <p className="max-w-[46ch] text-[1.15rem] text-ink-2">Show your portfolio clearly, answer buyers instantly, and turn every conversation into a lead. No web team needed.</p>
              <div className="flex flex-wrap gap-2.5">
                <Link href={demo} className="a-btn a-btn-primary !min-h-[52px] !rounded-full !px-7 !text-[1.05rem]">See a live demo<ArrowRight size={18} aria-hidden /></Link>
                <a href={CONTACT_WHATSAPP!} target="_blank" rel="noreferrer" className="a-btn a-btn-ghost !min-h-[52px] !rounded-full !px-7 !text-[1.05rem]">Contact us<MessageCircle size={18} aria-hidden /></a>
              </div>
              <p className="text-[0.95rem] text-ink-3">Set up in three steps. Your own subdomain or custom domain.</p>
            </div>
          </div>

          {/* Right: the product doing it — an agent's site, the concierge answering, the lead that results. */}
          <div className="flex min-w-0 flex-[1.15_1_480px] flex-col">
            <div style={D(0.35)} className={`p-in ${FRAME} shadow-[0_30px_60px_-36px_rgb(var(--c-shadow-rgb)/0.55)]`}>
              <div className="flex items-center gap-2.5 border-b border-line bg-subtle px-3.5 py-2.5">
                <span aria-hidden className="flex gap-[5px]">{[0, 1, 2].map((i) => <span key={i} className="h-[9px] w-[9px] rounded-full bg-line-strong" />)}</span>
                <span className="flex-1 truncate rounded-md bg-wash px-3 py-0.5 text-[0.8rem] text-ink-2">aurelia.{env.rootDomain}</span>
              </div>
              <div className="relative flex min-h-[300px] flex-col justify-end overflow-hidden bg-[#10221b] text-[#f6f4ef] md:min-h-[400px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMG("1512453979798-5ea266f8880c", 1800)} alt="Example agent site with a Dubai skyline behind a headline and a question box" fetchPriority="high" className="p-photo absolute inset-0 h-full w-full object-cover object-[center_40%]" />
                <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_22_17/0.5)_0%,rgb(10_22_17/0.3)_35%,rgb(10_22_17/0.92)_100%)]" />
                <div className="relative flex flex-col gap-3.5 px-6 pb-24 pt-14 md:px-9 md:pb-28">
                  <p className="max-w-[19ch] text-balance font-[Georgia,serif] text-[clamp(1.4rem,2.3vw,2.1rem)] leading-[1.08]">Invest in Dubai property with clear numbers and one advisor you can reach.</p>
                  <div className="flex max-w-[460px] gap-1.5 rounded-[3px] bg-[#f6f4ef] p-1.5">
                    <span className="min-w-0 flex-1 truncate px-2.5 py-2 text-[0.85rem] text-[#12241d]">What can I buy for AED 1.5M with a payment plan?</span>
                    <span className="rounded-[2px] bg-[#1e4d3b] px-4 py-2 text-[0.85rem] font-semibold">Ask</span>
                  </div>
                </div>
              </div>
            </div>
            <div aria-hidden className="relative z-[1] -mt-20 flex flex-wrap items-start gap-4 px-4 md:px-6">
              <div style={D(0.55)} className={`p-pop ${FRAME} flex min-w-0 flex-[1.2_1_250px] flex-col gap-2.5 px-4 py-4 shadow-[0_24px_48px_-28px_rgb(var(--c-shadow-rgb)/0.5)]`}>
                <p className="text-[0.82rem] font-medium text-quiet">Aurelia Concierge</p>
                <Bubble who="buyer" className="p-pop" style={D(0.8)}>What can I buy for AED 1.5M with a payment plan?</Bubble>
                <div className="grid">
                  <Typing d={1.2} until={1.95} className="col-start-1 row-start-1" />
                  <Bubble who="bot" className="p-pop col-start-1 row-start-1" style={D(1.95)}>Marina Vista Residences starts from AED 1.45M on a 60/40 plan. Shall I connect you with the advisor?</Bubble>
                </div>
              </div>
              <div style={D(2.55)} className={`p-lead ${FRAME} mt-10 flex min-w-0 flex-[1_1_220px] flex-col gap-2 border-brand-line px-4 py-4 shadow-[0_24px_48px_-28px_rgb(var(--c-brand-rgb)/0.55)]`}>
                <div className="flex items-center justify-between gap-3"><span className="font-semibold">New lead</span><span className="a-pill a-pill-blue">Concierge</span></div>
                <p className="text-[0.95rem] text-ink-2">2-bedroom in Dubai Marina · Budget AED 1.5M · full conversation attached</p>
                <span className="self-start rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white">Reply on WhatsApp</span>
              </div>
            </div>
            <p style={D(2.9)} className="p-in mt-4 px-4 text-[0.85rem] text-quiet md:px-6">Example with a fictional agent and sample data.</p>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto flex max-w-[1240px] scroll-mt-4 flex-col gap-12 px-6 pb-14 pt-24 md:pb-16 md:pt-28">
        <div data-reveal className="flex flex-col gap-3.5">
          <h2 className={`${H2} max-w-[18ch]`}>Three things, working together</h2>
          <p className={`${LEAD} max-w-[60ch]`}>One sign-up gives you a public site, an assistant that knows your inventory, and one place where every enquiry lands.</p>
        </div>
        <div className="flex flex-wrap gap-x-9 gap-y-10">
          <div data-reveal className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
            <div aria-hidden className={`p-lift ${FRAME} flex h-[232px] gap-3 bg-[#f6f4ef] p-4 text-[#12241d]`}>
              {[["1486406146926-c627a92ad1ab", "Marina Vista Residences", "From AED 1.45M · 60/40"], ["1546412414-8035e1776c9a", "Downtown Arc Tower", "From AED 1.15M · Ready"]].map(([id, t, s]) => (
                <div key={t} className="min-w-0 flex-1 overflow-hidden rounded-[3px] border border-[#dad6ca] bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={IMG(id, 600)} alt="" loading="lazy" className="block h-28 w-full object-cover" />
                  <p className="px-3 py-2.5 font-[Georgia,serif] text-[0.95rem] leading-tight">{t}<span className="mt-1 block font-[family-name:var(--font-platform)] text-[0.8rem] text-[#4c5952]">{s}</span></p>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-1.5"><h3 className="text-[1.25rem] tracking-[-0.01em]">Your portfolio site</h3><p className={LEAD}>Projects with prices, payment plans and yields on every card. Pick a template, then add your name, colours and domain.</p></div>
          </div>
          <div data-reveal style={D(0.1)} className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
            <div aria-hidden className={`p-lift ${FRAME} flex h-[232px] flex-col justify-center gap-2.5 bg-subtle p-5`}>
              <Bubble who="buyer">Anything ready under AED 1.5M?</Bubble>
              <p className="max-w-[92%] self-start rounded-[4px_12px_12px_12px] border border-line bg-surface px-3.5 py-2.5 text-[0.95rem]">Yes, from AED 1.15M in Downtown.</p>
              <p className="mt-1 text-[0.82rem] text-quiet">Answered from your projects</p>
            </div>
            <div className="flex flex-col gap-1.5"><h3 className="text-[1.25rem] tracking-[-0.01em]">A buyer asks the concierge</h3><p className={LEAD}>It answers day and night, only from your own projects, FAQs and notes. It never invents listings.</p></div>
          </div>
          <div data-reveal style={D(0.2)} className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
            <div aria-hidden className={`p-lift ${FRAME} flex h-[232px] flex-col`}>
              <p className="border-b border-line px-4 py-3 text-[0.82rem] font-medium text-quiet">Leads</p>
              <div className="flex flex-col gap-0.5 bg-brand-tint px-4 py-3.5 shadow-[inset_3px_0_0_var(--c-brand)]"><span className="flex items-center justify-between gap-3"><span className="font-semibold">New enquiry</span><span className="a-pill a-pill-blue">New</span></span><span className="text-sm text-ink-2">Downtown · Budget AED 1.5M</span></div>
              <div className="flex flex-col gap-0.5 border-t border-line px-4 py-3.5"><span className="flex items-center justify-between gap-3"><span className="font-semibold">Earlier enquiry</span><span className="a-pill a-pill-amber">Contacted</span></span><span className="text-sm text-ink-2">Dubai Marina · Budget AED 2.5M</span></div>
            </div>
            <div className="flex flex-col gap-1.5"><h3 className="text-[1.25rem] tracking-[-0.01em]">The lead lands in your inbox</h3><p className={LEAD}>Every form and chat enquiry arrives with the buyer&apos;s interest, budget and the full conversation.</p></div>
          </div>
        </div>
      </section>

      <PathEdge color="var(--c-inverse)" line="var(--c-brand)" anchor="var(--c-brand)" />
      <section id="how" className="scroll-mt-4 bg-inverse text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap gap-x-20 gap-y-12 px-6 py-24 md:py-28">
          <h2 data-reveal className={`${H2} min-w-0 max-w-[10ch] flex-[1_1_280px]`}>Live in three steps</h2>
          <ol className="flex min-w-0 flex-[2_1_480px] flex-col">
            {STEPS.map(([title, body], i) => (
              <li key={title} data-reveal style={D(0.08 + i * 0.12)} className="flex flex-wrap gap-x-8 gap-y-1.5 border-t border-white/20 py-6 last:border-b">
                <span className="flex flex-[0_0_88px] items-center gap-2.5 self-start pt-1 text-[0.95rem] font-medium text-[var(--c-on-inverse-accent)]"><span aria-hidden className="step-dot" />Step {i + 1}</span>
                <span className="flex min-w-0 flex-[1_1_320px] flex-col gap-1"><span className="text-[1.35rem] font-semibold tracking-[-0.015em]">{title}</span><span className="max-w-[56ch] text-[var(--c-on-inverse-2)]">{body}</span></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <PathEdge invert color="var(--c-inverse)" ground="var(--c-canvas)" />
      <section id="templates" className="flex scroll-mt-4 flex-col gap-9 overflow-hidden pb-14 pt-14 md:pb-16 md:pt-16">
        <div data-reveal className="mx-auto flex w-full max-w-[1240px] flex-col gap-3.5 px-6">
          <h2 className={H2}>Start from a template</h2>
          <p className={`${LEAD} max-w-[60ch]`}>Each one sets the layout of your whole site. Switch any time and preview the change on your own site before buyers see it.</p>
        </div>
        <div data-reveal style={D(0.1)}>
          <TemplateCarousel templates={TEMPLATES.map(({ id, name, tags, description }) => ({ id, name, tags, description }))} />
        </div>
      </section>

      <PathEdge color="var(--c-sunken)" line="var(--c-brand-line)" anchor="var(--c-brand)" />
      <section id="pricing" className="scroll-mt-4 bg-sunken">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-11 px-6 pb-14 pt-16 md:pb-16 md:pt-20">
          {SHOW_PRICING && <>
          <div data-reveal className="flex flex-col gap-3.5">
            <h2 className={H2}>Simple pricing</h2>
            <p className={LEAD}>Start free on our address. Move to your own domain when you are ready.</p>
          </div>
          <div className="flex flex-wrap items-stretch gap-5">
            {PLANS.map((p, i) => (
              <div key={p.name} data-reveal style={D(i * 0.1)} className={`p-lift flex min-w-0 flex-[1_1_300px] flex-col gap-5 rounded-[14px] border p-7 ${p.highlight ? "border-inverse-line bg-[linear-gradient(160deg,var(--c-inverse)_40%,var(--c-inverse-deep))] text-white shadow-[0_28px_56px_-32px_rgb(var(--c-shadow-rgb)/0.7)]" : "border-line bg-surface"}`}>
                <div>
                  <h3 className="text-[1.25rem]">{p.name}</h3>
                  <p className={`text-[0.95rem] ${p.highlight ? "text-[var(--c-on-inverse-2)]" : "text-ink-3"}`}>{p.desc}</p>
                </div>
                <p className="p-display text-[2.35rem] leading-none tracking-[-0.02em]">{p.price}{p.per && <span className={`text-[1.05rem] font-normal tracking-normal ${p.highlight ? "text-[var(--c-on-inverse-2)]" : "text-ink-3"}`}>{p.per}</span>}</p>
                <ul className="flex flex-col gap-2.5">
                  {p.items.map((i) => <li key={i} className="flex items-start gap-2.5 text-[0.97rem]"><Check size={18} strokeWidth={2.2} className={`mt-0.5 shrink-0 ${p.highlight ? "text-[var(--c-on-inverse-accent)]" : "text-brand-ink"}`} aria-hidden />{i}</li>)}
                </ul>
                {p.href.startsWith("/")
                  ? <Link href={p.href} className={`a-btn mt-auto !min-h-[50px] !rounded-full !text-base ${p.highlight ? "bg-white text-inverse hover:bg-[var(--c-feature-soft)]" : "a-btn-ghost"}`}>{p.cta}</Link>
                  : <a href={p.href} target="_blank" rel="noreferrer" className="a-btn a-btn-ghost mt-auto !min-h-[50px] !rounded-full !text-base">{p.cta}</a>}
              </div>
            ))}
          </div>
          </>}

          <div id="faq" className={`flex scroll-mt-4 flex-col gap-6 ${SHOW_PRICING ? "pt-6" : ""}`}>
            <h2 data-reveal className="text-[clamp(1.6rem,2.6vw,2.1rem)] tracking-[-0.015em]">Questions agents ask</h2>
            <div data-reveal className="divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-surface">
              {FAQ.map(([q, a]) => (
                <details key={q} className="faq-item group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-[1.05rem] font-medium [&::-webkit-details-marker]:hidden">
                    {q}
                    <span aria-hidden className="text-[1.4rem] leading-none text-ink-3 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-[70ch] px-6 pb-5 text-[1rem] leading-relaxed text-ink-2">{a}</p>
                </details>
              ))}
            </div>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
            }) }} />
          </div>
        </div>
      </section>

      <PathEdge invert color="var(--c-sunken)" ground="var(--c-feature)" line="var(--c-feature-line)" anchor="var(--c-on-brand)" />
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,var(--c-feature)_0%,var(--c-feature-deep)_100%)] text-white">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_80%_at_88%_100%,var(--c-feature-glow),transparent_70%)]" />
        <div className="relative mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-x-16 gap-y-8 px-6 py-20 md:py-24">
          <div data-reveal className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
            <h2 className="max-w-[16ch] text-balance text-[clamp(2.1rem,4.4vw,3.75rem)] leading-[1.04] tracking-[-0.025em]">Ready to put your portfolio online?</h2>
            <p className="text-[1.15rem] text-[var(--c-feature-ink)]">Create your site now and add your first project today.</p>
          </div>
          <Link href="/signup" className="a-btn !min-h-14 !rounded-full bg-white !px-7 !text-[1.05rem] !font-semibold text-[var(--c-feature-strong)] hover:bg-[var(--c-feature-soft)]">Create your site <ArrowRight size={18} aria-hidden /></Link>
        </div>
      </section>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4 text-[0.95rem] text-ink-3">
          <span>© {new Date().getFullYear()} OnRoad</span>
          <nav aria-label="Legal and account" className="flex flex-wrap items-center gap-x-5">
            <Link href="/privacy" className="a-link inline-flex min-h-11 items-center">Privacy</Link>
            <Link href="/terms" className="a-link inline-flex min-h-11 items-center">Terms</Link>
            <Link href={signedIn ? "/admin" : "/login"} className="a-link inline-flex min-h-11 items-center">{signedIn ? "Dashboard" : "Sign in"}</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

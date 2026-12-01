import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { platformDisplayFont, platformFont } from "@/lib/fonts";
import { salesEmail } from "@/lib/platform";

export const LEGAL_UPDATED = "1 December 2026";

/** Shell for the platform's legal pages: readable measure, numbered sections, a way back. */
export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: [string, React.ReactNode][] }) {
  return (
    <div className={`platform ${platformFont.variable} ${platformDisplayFont.variable} min-h-screen bg-canvas`}>
      <header className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-6 py-4">
        <Logo />
        <Link href="/" className="a-link inline-flex min-h-11 items-center text-[0.95rem]">Back to OnRoad</Link>
      </header>
      <main className="mx-auto max-w-[72ch] px-6 pb-24 pt-10">
        <p className="a-muted text-sm">Last updated {LEGAL_UPDATED}</p>
        <h1 className="mt-2 text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-tight tracking-[-0.02em]">{title}</h1>
        <p className="mt-4 text-lg text-ink-2">{intro}</p>
        <ol className="mt-10 flex flex-col gap-9">
          {sections.map(([h, body], i) => (
            <li key={h} className="flex flex-col gap-2.5">
              <h2 className="text-[1.15rem] font-semibold"><span className="a-muted me-2 tabular-nums">{i + 1}.</span>{h}</h2>
              <div className="legal-body flex flex-col gap-2.5 text-[1rem] leading-relaxed text-ink-2">{body}</div>
            </li>
          ))}
        </ol>
        <p className="mt-14 border-t border-line pt-6 text-[0.95rem] text-ink-3">
          Questions about this page? {salesEmail ? <>Email <a className="a-link" href={`mailto:${salesEmail}`}>{salesEmail}</a>.</> : "Contact the OnRoad team."}
        </p>
      </main>
    </div>
  );
}

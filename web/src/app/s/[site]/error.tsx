"use client";
import { useEffect } from "react";
import Link, { useSiteT } from "@/components/site/link";

/** A page on an agent's site failed to render: the site's shell stays, with a way to retry. */
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useSiteT();
  useEffect(() => { console.error(error); }, [error]);
  return (
    <section role="alert" className="mx-auto flex min-h-[70dvh] max-w-2xl flex-col items-start justify-center px-5 pb-20 pt-32">
      <h1 className="text-3xl md:text-5xl">{t.states.errorTitle}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{t.states.errorBody}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button onClick={reset} className="btn btn-primary">{t.states.retry}</button>
        <Link href="/" className="btn btn-outline">{t.states.backHome}</Link>
      </div>
    </section>
  );
}

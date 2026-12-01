import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { platformArabicFont, platformFont } from "@/lib/fonts";
import { adminT } from "@/lib/i18n/admin-server";

export async function generateMetadata() {
  return { title: (await adminT()).t.states.notFoundTitle, icons: { icon: "/logo-mark.svg" } };
}

/** An address that is neither a platform page nor a published site. */
export default async function NotFound() {
  const s = (await adminT()).t.states;
  return (
    <div className={`admin ${platformFont.variable} ${platformArabicFont.variable} flex min-h-screen flex-col bg-canvas px-6 py-6 md:px-8`}>
      <Logo label={s.logoHome} />
      <main className="m-auto flex w-full max-w-[460px] flex-col items-start gap-3 py-12">
        <p className="a-muted text-sm font-medium">404</p>
        <h1 className="text-[1.9rem] font-semibold leading-tight tracking-[-0.02em]">{s.notFoundTitle}</h1>
        <p className="a-muted text-base">{s.notFoundBody}</p>
        <Link href="/" className="a-btn a-btn-primary mt-4">{s.backHome}</Link>
      </main>
    </div>
  );
}

import Link from "@/components/site/link";
import type { Tenant } from "@/lib/types";
import { siteT } from "@/lib/i18n/server";
import { LinkedText } from "@/components/site/linked-text";

/** Quiet closing line for lounge inner pages (the sidebar already carries navigation and contact). */
export async function LoungeFooter({ tenant, poweredBy }: { tenant: Tenant; poweredBy: boolean }) {
  const { t } = await siteT();
  return (
    <footer className="font-ui mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t px-5 py-8 text-[0.8rem] text-muted-foreground">
      <span>© {new Date().getFullYear()} {tenant.name}{tenant.contact?.address && <> · <LinkedText text={tenant.contact.address} /></>} · <Link href="/privacy" className="underline underline-offset-2">{t.privacy.link}</Link></span>
      {poweredBy && <span>{t.common.poweredBy} <a className="underline underline-offset-2" href={process.env.NEXT_PUBLIC_PLATFORM_URL ?? "#"}>OnRoad</a></span>}
    </footer>
  );
}

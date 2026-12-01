import { getAdmin } from "@/lib/admin/context";
import { SettingsForm } from "./settings-form";
import { env, isMulti } from "@/lib/env";
import { tenantPlan } from "@/lib/tenant";
import { cnameTarget } from "@/lib/domains";
import { adminT } from "@/lib/i18n/admin-server";
import { PasswordForm } from "@/components/admin/password-form";
import { WebhookForm } from "./webhook-form";

export default async function SettingsPage() {
  const { db, tenant, user } = await getAdmin();
  const { data: hook } = await db.from("tenant_integrations").select("webhook_url, webhook_secret").eq("tenant_id", tenant.id).maybeSingle();
  const a = (await adminT()).t.auth;
  return (
    <>
      <SettingsForm tenant={tenant} multi={isMulti} rootDomain={env.rootDomain} planName={tenantPlan(tenant).name} customDomains={tenantPlan(tenant).customDomain} cnameTarget={cnameTarget} />
      <section className="flex max-w-[1000px] flex-wrap gap-x-12 gap-y-4 border-t py-8">
        <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-1">
          <h2 className="text-[1.05rem] font-semibold">{a.webhookTitle}</h2>
          <p className="a-muted text-sm">{a.webhookHint}</p>
        </div>
        <div className="flex min-w-0 flex-[2.4_1_420px] flex-col gap-4"><WebhookForm url={hook?.webhook_url ?? ""} secret={hook?.webhook_secret ?? null} /></div>
      </section>
      {/* Its own form, outside the site form: changing the password never saves half-edited site settings. */}
      <section className="flex max-w-[1000px] flex-wrap gap-x-12 gap-y-4 border-t py-8">
        <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-1">
          <h2 className="text-[1.05rem] font-semibold">{a.accountTitle}</h2>
          <p className="a-muted text-sm [overflow-wrap:anywhere]">{a.accountHint(user.email ?? "")}</p>
        </div>
        <div className="flex min-w-0 flex-[2.4_1_420px] flex-col gap-4"><PasswordForm compact /></div>
      </section>
    </>
  );
}

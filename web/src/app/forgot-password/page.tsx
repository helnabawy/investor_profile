import { AuthShell } from "@/components/admin/auth-shell";
import { adminT } from "@/lib/i18n/admin-server";
import { ForgotForm } from "./forgot-form";

export async function generateMetadata() {
  return { title: (await adminT()).t.auth.forgotMeta, icons: { icon: "/logo-mark.svg" } };
}

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const a = (await adminT()).t.auth;
  return (
    <AuthShell title={a.forgotTitle} subtitle={a.forgotSub}>
      {error === "expired" && <p role="alert" className="mb-4 rounded-lg bg-warning-soft p-3 text-sm text-warning">{a.linkExpired}</p>}
      <ForgotForm />
    </AuthShell>
  );
}

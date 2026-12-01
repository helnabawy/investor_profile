import { redirect } from "next/navigation";
import { AuthShell } from "@/components/admin/auth-shell";
import { adminT } from "@/lib/i18n/admin-server";
import { supabaseServer } from "@/lib/supabase/server";
import { PasswordForm } from "@/components/admin/password-form";

export async function generateMetadata() {
  return { title: (await adminT()).t.auth.resetMeta, icons: { icon: "/logo-mark.svg" } };
}

/** Reached from the reset email via /auth/callback, which signed the visitor in. Without a session the link was bad. */
export default async function ResetPasswordPage() {
  const { data } = await (await supabaseServer()).auth.getUser();
  if (!data.user) redirect("/forgot-password?error=expired");
  const a = (await adminT()).t.auth;
  return (
    <AuthShell title={a.resetTitle} subtitle={a.resetSub}>
      <PasswordForm then="/admin" />
    </AuthShell>
  );
}

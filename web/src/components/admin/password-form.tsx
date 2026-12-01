"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useAdminT } from "@/components/admin/i18n";

/** Sets a new password for the signed-in user. Used after a reset link, and in Site settings. */
export function PasswordForm({ then, compact = false }: { then?: string; compact?: boolean }) {
  const a = useAdminT().t.auth;
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const pw = String(f.get("password"));
    setError("");
    setDone(false);
    if (pw.length < 8) return setError(a.tooShort);
    if (pw !== String(f.get("confirm"))) return setError(a.mismatch);
    setBusy(true);
    const { error } = await supabaseBrowser().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setError(error.message);
    form.reset();
    if (then) { router.push(then); router.refresh(); } else setDone(true);
  }
  const input = compact ? "" : "!min-h-12 !text-base";
  return (
    <form onSubmit={submit} className="flex flex-col gap-[18px]">
      <label className="field"><span>{a.newPassword}</span><input name="password" type="password" dir="ltr" required minLength={8} autoComplete="new-password" className={input} /></label>
      <label className="field"><span>{a.confirmPassword}</span><input name="confirm" type="password" dir="ltr" required minLength={8} autoComplete="new-password" className={input} /></label>
      {error && <p role="alert" className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>}
      {done && <p role="status" className="rounded-lg bg-success-soft px-3.5 py-2.5 text-sm text-success">{a.passwordSaved}</p>}
      <button className={`a-btn a-btn-primary ${compact ? "self-start" : "mt-1 !min-h-[50px] !text-base"}`} disabled={busy}>{busy ? a.saving : a.savePassword}</button>
    </form>
  );
}

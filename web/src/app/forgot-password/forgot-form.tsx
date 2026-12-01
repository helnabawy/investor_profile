"use client";
import { useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useAdminT } from "@/components/admin/i18n";

/** Asks Supabase to email a reset link. Always shows the same reply, so it never reveals which emails have accounts. */
export function ForgotForm() {
  const a = useAdminT().t.auth;
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    setError("");
    const email = String(new FormData(e.currentTarget).get("email")).trim();
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    // Rate limits are worth showing; "user not found" never is.
    if (error && error.status === 429) { setState("idle"); return setError(error.message); }
    setState("sent");
  }
  if (state === "sent") {
    return (
      <div className="flex flex-col gap-5">
        <p role="status" className="rounded-lg bg-success-soft px-3.5 py-3 text-[0.95rem] text-success">{a.linkSent}</p>
        <Link href="/login" className="a-link self-start">{a.backToSignIn}</Link>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-[18px]">
      <label className="field"><span>{a.email}</span><input name="email" type="email" dir="ltr" required autoComplete="email" placeholder="you@youragency.com" className="!min-h-12 !text-base" /></label>
      {error && <p role="alert" className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>}
      <button className="a-btn a-btn-primary mt-1 !min-h-[50px] !text-base" disabled={state === "busy"}>{state === "busy" ? a.sending : a.sendLink}</button>
      <Link href="/login" className="a-link mt-1 self-start text-[0.95rem]">{a.backToSignIn}</Link>
    </form>
  );
}

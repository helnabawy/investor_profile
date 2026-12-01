import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

/**
 * Where Supabase's email links land (password reset, and any later email sign-in). Accepts both link
 * styles: `?code=` (the default PKCE link) and `?token_hash=&type=` (a custom email template).
 * On success the session cookie is set and the visitor continues to `next`, which must be a local path.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const raw = url.searchParams.get("next") ?? "/admin";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/admin";
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const db = await supabaseServer();
  const { error } = code
    ? await db.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await db.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error("missing code") };
  const dest = url.clone();
  dest.search = "";
  if (error) {
    dest.pathname = "/forgot-password";
    dest.searchParams.set("error", "expired");
  } else {
    dest.pathname = next;
  }
  return NextResponse.redirect(dest);
}

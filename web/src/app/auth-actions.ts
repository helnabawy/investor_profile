"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

/** Sign out from the landing page's app bar and stay on the landing page. */
export async function signOutHome() {
  await (await supabaseServer()).auth.signOut();
  redirect("/");
}

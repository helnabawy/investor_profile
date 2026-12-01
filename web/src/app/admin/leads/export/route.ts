import { getAdmin } from "@/lib/admin/context";
import type { Lead } from "@/lib/types";

/**
 * All of the current site's leads as CSV. Starts with a byte-order mark so Excel reads Arabic correctly,
 * and neutralises cells that a spreadsheet would run as a formula (=, +, -, @).
 */
export async function GET() {
  const { db, tenant } = await getAdmin();
  const { data } = await db.from("leads").select("*").eq("tenant_id", tenant.id).order("created_at", { ascending: false }).limit(10000);
  const cols: [string, (l: Lead) => string | null][] = [
    ["Received", (l) => l.created_at], ["Name", (l) => l.name], ["Phone", (l) => l.phone], ["Email", (l) => l.email],
    ["Interest", (l) => l.interest], ["Budget", (l) => l.budget], ["Message", (l) => l.message], ["Source", (l) => l.source],
    ["Status", (l) => l.status], ["Language", (l) => l.locale], ["Follow up on", (l) => l.follow_up_on], ["Notes", (l) => l.notes],
  ];
  const cell = (v: string | null) => {
    let s = v ?? "";
    // A phone number ("+971 50 …") cannot run as a formula; anything else starting with a trigger is defused.
    if (/^[=+\-@\t\r]/.test(s) && !/^\+[\d\s().-]+$/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = "﻿" + [cols.map(([h]) => h).join(","), ...((data ?? []) as Lead[]).map((l) => cols.map(([, f]) => cell(f(l))).join(","))].join("\r\n");
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${tenant.slug}-leads-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

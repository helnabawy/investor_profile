"use client";
import { useState, useTransition } from "react";
import { Check, Plus } from "lucide-react";
import { addTrackRecordToMenu } from "../actions";
import { useAdminT } from "@/components/admin/i18n";

/** Adds the track record link to the site menu; once it is there, says so instead. */
export function MenuButton({ inMenu }: { inMenu: boolean }) {
  const { t } = useAdminT();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (inMenu) return <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success"><Check size={16} aria-hidden /> {t.deals.inMenu}</span>;
  return (
    <>
      <button type="button" className="a-btn a-btn-ghost a-btn-sm" disabled={pending}
        onClick={() => start(async () => { const r = await addTrackRecordToMenu(); setError(r.ok ? null : r.error ?? null); })}>
        <Plus size={14} aria-hidden /> {t.deals.addToMenu}
      </button>
      {error && <span role="alert" className="text-sm text-danger">{error}</span>}
    </>
  );
}

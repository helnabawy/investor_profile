"use client";
import { useActionState } from "react";
import { saveLeadNotes } from "../actions";
import { useAdminT } from "@/components/admin/i18n";

/** Private note and follow-up day for the selected lead. */
export function NotesForm({ id, notes, followUp }: { id: string; notes: string | null; followUp: string | null }) {
  const [state, action, pending] = useActionState(saveLeadNotes, null);
  const tl = useAdminT().t.leads;
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <label className="field"><span>{tl.notes}</span>
        <textarea name="notes" rows={3} maxLength={4000} defaultValue={notes ?? ""} placeholder={tl.notesPlaceholder} dir="auto" />
      </label>
      <div className="flex flex-wrap items-end gap-3">
        <label className="field min-w-0 flex-[1_1_10rem]"><span>{tl.followUp}</span>
          <input type="date" name="follow_up_on" defaultValue={followUp ?? ""} />
        </label>
        <button className="a-btn a-btn-ghost" disabled={pending}>{tl.saveNotes}</button>
      </div>
      <p role="status" className="min-h-5 text-sm">
        {state?.ok && !pending && <span className="text-success">{tl.saved}</span>}
        {state && !state.ok && <span className="text-danger">{state.error}</span>}
      </p>
    </form>
  );
}

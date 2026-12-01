"use client";
import { useEffect } from "react";
import { useAdminT } from "@/components/admin/i18n";

/** A dashboard screen failed: the sidebar stays, and the agent can retry without losing their place. */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useAdminT();
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div role="alert" className="a-card flex max-w-xl flex-col items-start gap-3">
      <h1 className="text-xl font-semibold">{t.states.errorTitle}</h1>
      <p className="a-muted">{t.states.errorBody}</p>
      <button onClick={reset} className="a-btn a-btn-primary mt-2">{t.states.retry}</button>
    </div>
  );
}

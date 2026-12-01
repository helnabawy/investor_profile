"use client";
import { useActionState, useState, useTransition } from "react";
import { saveWebhook, testWebhook, type ActionResult } from "../actions";
import { useAdminT } from "@/components/admin/i18n";

/** Webhook address, its signing secret, and a test button. */
export function WebhookForm({ url, secret }: { url: string; secret: string | null }) {
  const a = useAdminT().t.auth;
  const [state, action, pending] = useActionState(saveWebhook, null);
  const [test, setTest] = useState<ActionResult | null>(null);
  const [testing, start] = useTransition();
  const msg = test ?? (state ? (state.ok ? { ok: true, error: state.id === "removed" ? a.webhookRemoved : a.webhookSaved } : state) : null);
  return (
    <form action={(f) => { setTest(null); action(f); }} className="flex flex-col gap-4">
      <label className="field"><span>{a.webhookUrl}</span>
        <input name="webhook_url" type="url" dir="ltr" defaultValue={url} placeholder="https://hooks.zapier.com/hooks/catch/…" />
      </label>
      {secret && url && (
        <label className="field"><span>{a.webhookSecret}</span>
          <input readOnly dir="ltr" value={secret} className="font-mono" onFocus={(e) => e.currentTarget.select()} />
          <small>{a.webhookSecretHint}</small>
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        <button className="a-btn a-btn-primary" disabled={pending}>{a.webhookSave}</button>
        {url && <button type="button" className="a-btn a-btn-ghost" disabled={testing} onClick={() => start(async () => setTest(await testWebhook()))}>{a.webhookTest}</button>}
      </div>
      <p role="status" className="min-h-5 text-sm">{msg && <span className={msg.ok ? "text-success" : "text-danger"}>{msg.error}</span>}</p>
    </form>
  );
}

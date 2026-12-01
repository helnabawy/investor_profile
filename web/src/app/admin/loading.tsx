import { adminT } from "@/lib/i18n/admin-server";

/** Shown in the dashboard's content area while a screen's data loads; the sidebar stays put. */
export default async function AdminLoading() {
  const { t } = await adminT();
  return (
    <div role="status" aria-label={t.states.loading} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2.5">
        <div className="skel h-8 w-56" />
        <div className="skel h-4 w-[min(22rem,70%)]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skel h-24" />)}
      </div>
      <div className="skel h-72" />
    </div>
  );
}

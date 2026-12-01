import Link from "next/link";
import { ChevronRight, Plus, Upload } from "lucide-react";
import { getAdmin } from "@/lib/admin/context";
import { PageTitle, UpgradeNote } from "@/components/admin/ui";
import { tenantPlan } from "@/lib/tenant";
import { formatFullPrice } from "@/lib/format";
import { PROJECT_COLUMNS, type Project } from "@/lib/types";
import { adminT } from "@/lib/i18n/admin-server";

const STATUS: Record<Project["status"], ["statusOffPlan" | "statusReady" | "statusSoldOut", string]> = {
  "off-plan": ["statusOffPlan", "a-pill-blue"],
  ready: ["statusReady", "a-pill-green"],
  "sold-out": ["statusSoldOut", "a-pill-grey"],
};
const COLS = "grid-cols-[minmax(0,2.2fr)_96px_140px_96px_minmax(0,1.2fr)_96px_20px]";

export default async function ProjectsAdmin({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { db, tenant } = await getAdmin();
  const { status } = await searchParams;
  const { t, locale } = await adminT();
  const tp = t.projectsList;
  const statusLabel = (k: Project["status"]) => t.project[STATUS[k][0]];
  const { data } = await db.from("projects").select(PROJECT_COLUMNS).eq("tenant_id", tenant.id).order("sort").order("created_at", { ascending: false });
  const all = (data ?? []) as Project[];
  const projects = status ? all.filter((p) => p.status === status) : all;
  const plan = tenantPlan(tenant);
  const full = plan.maxProjects !== null && all.length >= plan.maxProjects;
  return (
    <div>
      <PageTitle title={t.project.projects} subtitle={tp.subtitle}>
        <div className="flex flex-wrap items-center gap-3">
          {plan.maxProjects !== null && <p className="a-muted text-sm">{tp.used(all.length, plan.maxProjects)}</p>}
          {!full && <Link href="/admin/projects/import" className="a-btn a-btn-ghost"><Upload size={16} aria-hidden /> {t.importer.link}</Link>}
          {!full && <Link href="/admin/projects/new" className="a-btn a-btn-primary"><Plus size={16} aria-hidden /> {t.overview.addProject}</Link>}
        </div>
      </PageTitle>
      {full && <div className="mb-4"><UpgradeNote site={tenant.name}>{tp.planFull(plan.name, plan.maxProjects ?? 0)}</UpgradeNote></div>}

      <nav aria-label={t.leads.filterAria} className="mb-4 flex flex-wrap gap-1.5">
        {[["", t.leads.all] as const, ...(Object.keys(STATUS) as Project["status"][]).map((k) => [k, statusLabel(k)] as const)].map(([k, label]) => (
          <Link key={k} href={k ? `?status=${k}` : "?"} aria-current={(status ?? "") === k ? "page" : undefined} className="a-tab">
            {label} <span>{k ? all.filter((p) => p.status === k).length : all.length}</span>
          </Link>
        ))}
      </nav>

      <div className="overflow-x-auto rounded-xl border bg-surface">
        <div className="stagger md:min-w-[880px]">
          <div aria-hidden className={`hidden ${COLS} gap-4 px-5 py-3 md:grid text-[0.85rem] font-medium text-quiet`}>
            <span>{tp.colProject}</span><span>{tp.colStatus}</span><span>{tp.colPrice}</span><span>{tp.colHandover}</span><span>{tp.colPlan}</span><span>{tp.colOnSite}</span><span />
          </div>
          {projects.map((p) => {
            const key = STATUS[p.status] ? p.status : "off-plan";
            const [, cls] = STATUS[key];
            const label = statusLabel(key);
            const meta = [p.area, p.property_type, p.featured && tp.featured].filter(Boolean).join(" · ");
            return (
              <Link key={p.id} href={`/admin/projects/${p.id}`} className={`a-row flex min-h-[76px] flex-wrap items-center gap-x-3 gap-y-2 border-t px-4 py-3 md:grid ${COLS} md:gap-4 md:px-5 md:py-2`}>
                <span className="flex w-full min-w-0 items-center gap-3.5 md:w-auto">
                  {p.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.images[0]} alt="" loading="lazy" className="h-[54px] w-[72px] shrink-0 rounded-md border object-cover" />
                  ) : (
                    <span className="flex h-[54px] w-[72px] shrink-0 items-center justify-center rounded-md border border-warning-line bg-warning-soft text-center text-xs font-medium text-warning">{tp.noPhoto}</span>
                  )}
                  <span className="flex min-w-0 flex-col leading-snug">
                    <span className="truncate font-semibold">{p.title}</span>
                    <span className={`truncate text-[0.85rem] ${p.images[0] ? "a-muted" : "text-warning"}`}>{p.images[0] ? meta : `${meta ? `${meta} · ` : ""}${tp.addPhoto}`}</span>
                  </span>
                </span>
                <span><span className={`a-pill ${cls}`}>{label}</span></span>
                <span className="tabular-nums">{p.price_from ? formatFullPrice(p.price_from, p.currency, locale) : "—"}</span>
                <span className="text-[0.95rem] max-md:hidden">{p.handover ?? "—"}</span>
                <span className="truncate text-[0.95rem] text-ink-2 max-md:hidden">{p.payment_plan ?? "—"}</span>
                <span className={`text-[0.9rem] font-medium ${p.published ? "text-success" : "text-quiet"}`}>{p.published ? t.ui.published : tp.hidden}</span>
                <ChevronRight size={18} className="text-faint rtl:-scale-x-100 max-md:hidden" aria-hidden />
              </Link>
            );
          })}
          {!projects.length && <p className="a-muted border-t px-5 py-9 text-center">{status ? tp.noneWithStatus : tp.none}</p>}
        </div>
      </div>
      <p className="a-muted mt-4 text-sm">{tp.featuredHint}</p>
    </div>
  );
}

import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/admin/context";
import { DEAL_COLUMNS, type Deal, type Lead } from "@/lib/types";
import { dubaiToday } from "@/lib/deals";
import { DealForm, type ProjectOption } from "./deal-form";
import { DealBrochureStart } from "./deal-brochure-start";

const uuid = /^[0-9a-f-]{36}$/i;

export default async function EditDeal({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lead?: string }> }) {
  const { id } = await params;
  const { lead: leadId } = await searchParams;
  const { db, tenant } = await getAdmin();
  const projectsQuery = db.from("projects").select("id,title,title_ar,area,area_ar").eq("tenant_id", tenant.id).order("sort").order("created_at", { ascending: false });

  if (id === "new") {
    const [{ data: projects }, lead] = await Promise.all([
      projectsQuery,
      leadId && uuid.test(leadId)
        ? db.from("leads").select("id,name,phone,interest").eq("id", leadId).eq("tenant_id", tenant.id).maybeSingle().then((r) => r.data as Pick<Lead, "id" | "name" | "phone" | "interest"> | null)
        : null,
    ]);
    return <DealBrochureStart tenantId={tenant.id} projects={(projects ?? []) as ProjectOption[]} lead={lead} today={dubaiToday()} />;
  }

  if (!uuid.test(id)) notFound();
  const [{ data }, { data: projects }] = await Promise.all([
    db.from("deals").select(DEAL_COLUMNS).eq("id", id).eq("tenant_id", tenant.id).maybeSingle(),
    projectsQuery,
  ]);
  if (!data) notFound();
  return <DealForm tenantId={tenant.id} projects={(projects ?? []) as ProjectOption[]} deal={data as Deal} today={dubaiToday()} />;
}

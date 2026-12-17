"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, X } from "lucide-react";
import { deleteDeal, saveDeal } from "../../actions";
import { FormMessage, SubmitButton } from "@/components/admin/ui";
import { UploadButton } from "@/components/admin/image-upload";
import { BiField, BiInput, TranslateButton } from "@/components/admin/bilingual";
import { useAdminT } from "@/components/admin/i18n";
import type { Deal, Lead } from "@/lib/types";
import { dealGrowth } from "@/lib/deals";
import { parseAmount, pct } from "@/lib/price-growth";
import { formatFullPrice } from "@/lib/format";

export type ProjectOption = { id: string; title: string; title_ar: string | null; area: string | null; area_ar: string | null };

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="a-card flex flex-col gap-[18px]">
      <div><h2 className="text-[1.05rem] font-semibold">{title}</h2>{hint && <p className="a-muted text-sm">{hint}</p>}</div>
      {children}
    </section>
  );
}

const MAX_PHOTOS = 20;

export function DealForm({ tenantId, deal, draft, incoming, projects, lead, today, notice }: {
  tenantId: string; deal?: Deal; draft?: Partial<Deal>; incoming?: string[];
  projects: ProjectOption[]; lead?: Pick<Lead, "id" | "name" | "phone" | "interest"> | null; today: string; notice?: React.ReactNode;
}) {
  const [state, action] = useActionState(saveDeal, null);
  const { t, locale, arabicOn } = useAdminT();
  const td = t.deals;
  const d = deal;
  const p: Partial<Deal> | undefined = deal ?? draft;
  const [projectId, setProjectId] = useState(p?.project_id ?? "");
  // Project name and area are the deal's own copy; picking a project fills them in.
  const [place, setPlace] = useState({
    project_name: p?.project_name ?? "", project_name_ar: p?.project_name_ar ?? "", area: p?.area ?? "", area_ar: p?.area_ar ?? "",
  });
  const [showOnSite, setShowOnSite] = useState(p?.show_on_site ?? false);
  const [images, setImages] = useState<string[]>(p?.images ?? []);
  const [seenIncoming, setSeenIncoming] = useState(incoming);
  if (incoming !== seenIncoming) {
    setSeenIncoming(incoming);
    if (incoming?.length) setImages((cur) => [...cur, ...incoming.filter((u) => !cur.includes(u))]);
  }
  // Mirrors the fields the heading and the gain preview read, so both update as the agent types.
  const [v, setV] = useState({
    unit: p?.unit ?? "", currency: p?.currency ?? "AED", bought_price: p?.bought_price ? String(p.bought_price) : "",
    current_value: p?.current_value ? String(p.current_value) : "", paid: p?.paid ? String(p.paid) : "",
  });
  const track = (e: React.FormEvent<HTMLFormElement>) => {
    const el = e.target as HTMLInputElement;
    if (el.name in v) setV((x) => ({ ...x, [el.name]: el.value }));
  };
  const pickProject = (id: string) => {
    setProjectId(id);
    const p = projects.find((x) => x.id === id);
    if (p) setPlace({ project_name: p.title, project_name_ar: p.title_ar ?? "", area: p.area ?? "", area_ar: p.area_ar ?? "" });
  };
  const place2 = (name: "project_name" | "area", label: string) => (
    <>
      <BiField className="basis-full" name={name} label={label} maxLength={name === "area" ? 120 : 160}
        value={place[name]} valueAr={place[`${name}_ar`]}
        onChange={(x) => setPlace((s) => ({ ...s, [name]: x }))} onChangeAr={(x) => setPlace((s) => ({ ...s, [`${name}_ar`]: x }))} />
      {/* Keep the Arabic when the site has Arabic switched off, so turning it back on loses nothing. */}
      {!arabicOn && <input type="hidden" name={`${name}_ar`} value={place[`${name}_ar`]} />}
    </>
  );

  const bought = parseAmount(v.bought_price), now = parseAmount(v.current_value), paid = parseAmount(v.paid);
  const growth = dealGrowth(bought, now);
  const gain = bought && now ? now - bought : null;
  const leadId = d?.lead_id ?? lead?.id ?? "";

  return (
    <div className="flex flex-col gap-6">
      <form action={action} onChange={track} className="contents">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/admin/deals" aria-label={td.backToDeals} className="a-btn a-btn-ghost !w-11 !px-0"><ArrowLeft size={18} className="rtl:-scale-x-100" aria-hidden /></Link>
            <div className="min-w-0">
              <p className="a-muted text-sm">{td.title}</p>
              <h1 className="truncate text-[1.4rem] font-semibold leading-tight tracking-[-0.02em]">{v.unit || (d ? td.untitled : td.newDeal)}</h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3"><FormMessage state={state} /><TranslateButton /><SubmitButton>{d ? td.save : td.create}</SubmitButton></div>
        </div>
        {notice}
        {d && <input type="hidden" name="id" value={d.id} />}
        <input type="hidden" name="lead_id" value={leadId} />
        <input type="hidden" name="images" value={images.join("\n")} />

        <div className="flex flex-wrap items-start gap-6">
          <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-6">
            <Card title={td.theUnit}>
              <div className="flex flex-wrap gap-4">
                <BiInput className="basis-full" name="unit" label={td.unit} required maxLength={120} placeholder={td.unitPh} hint={td.unitHint}
                  defaultValue={p?.unit} defaultValueAr={p?.unit_ar} />
                <label className="field basis-full"><span>{td.project}</span>
                  <select name="project_id" value={projectId} onChange={(e) => pickProject(e.target.value)}>
                    <option value="">{td.projectNone}</option>
                    {projects.map((p) => <option key={p.id} value={p.id}>{(locale === "ar" && p.title_ar) || p.title}</option>)}
                  </select>
                  <small>{td.projectHint}</small>
                </label>
                {place2("project_name", td.projectName)}
                {place2("area", td.area)}
              </div>
            </Card>

            <Card title={td.details} hint={td.detailsHint}>
              <div className="flex flex-wrap gap-4">
                <BiInput className="basis-full" name="property_type" label={td.propertyType} maxLength={60} placeholder={td.propertyTypePh}
                  defaultValue={p?.property_type} defaultValueAr={p?.property_type_ar} />
                <label className="field min-w-0 flex-[1_1_150px]"><span>{td.bedrooms}</span>
                  <input name="bedrooms" dir="auto" maxLength={20} defaultValue={p?.bedrooms ?? ""} placeholder={td.bedroomsPh} />
                </label>
                <label className="field min-w-0 flex-[1_1_150px]"><span>{td.bathrooms}</span>
                  <input name="bathrooms" dir="auto" maxLength={20} defaultValue={p?.bathrooms ?? ""} placeholder="2" />
                </label>
                <label className="field min-w-0 flex-[1_1_180px]"><span>{td.size}</span>
                  <input name="size" dir="auto" maxLength={40} defaultValue={p?.size ?? ""} placeholder={td.sizePh} />
                </label>
              </div>
              <BiInput name="description" label={td.description} multiline rows={5} maxLength={4000} placeholder={td.descriptionPh}
                defaultValue={p?.description} defaultValueAr={p?.description_ar} />
              <BiInput name="amenities" label={td.amenities} multiline rows={4} hint={t.project.onePerLine}
                defaultValue={p?.amenities?.join("\n")} defaultValueAr={p?.amenities_ar?.join("\n")} />
            </Card>

            <Card title={td.photos} hint={td.photosHint}>
              <div className="flex flex-wrap gap-3">
                {images.map((src, i) => (
                  <div key={src + i} className="group relative h-[108px] w-[148px] overflow-hidden rounded-lg border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    {i === 0 && <span className="absolute start-1.5 top-1.5 rounded-full bg-inverse px-2 py-px text-xs font-medium text-white">{t.project.cover}</span>}
                    <div className="absolute inset-x-1.5 bottom-1.5 flex justify-end gap-1">
                      {i > 0 && <button type="button" className="rounded-md bg-surface/95 px-2 py-1 text-xs font-medium shadow" onClick={() => setImages([src, ...images.filter((_, j) => j !== i)])}>{t.project.makeCover}</button>}
                      <button type="button" className="rounded-md bg-surface/95 p-1 shadow" onClick={() => setImages(images.filter((_, j) => j !== i))} aria-label={t.project.removePhoto}><X size={14} aria-hidden /></button>
                    </div>
                  </div>
                ))}
                {images.length < MAX_PHOTOS && (
                  <div className="flex min-h-[108px] flex-[1_1_200px] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line-bold bg-subtle p-3 text-center">
                    <UploadButton tenantId={tenantId} multiple label={t.project.uploadPhotos} onUploaded={(u) => setImages([...images, ...u].slice(0, MAX_PHOTOS))} />
                    <span className="a-muted text-[0.82rem]">{t.project.photoTypes}</span>
                  </div>
                )}
              </div>
              <label className="field"><span>{t.project.pasteLink}</span>
                <input type="url" dir="ltr" placeholder={t.project.pasteLinkPh} onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  const url = e.currentTarget.value.trim();
                  if (/^https?:\/\//.test(url) && images.length < MAX_PHOTOS) { setImages([...images, url]); e.currentTarget.value = ""; }
                }} />
              </label>
            </Card>

            <Card title={td.theNumbers} hint={td.numbersHint}>
              <div className="flex flex-wrap gap-4">
                <div className="field min-w-0 flex-[1_1_240px]"><span>{td.boughtPrice}</span>
                  <div className="flex gap-2" dir="ltr">
                    <input name="currency" aria-label={td.currency} defaultValue={p?.currency ?? "AED"} maxLength={8} className="!w-20 shrink-0" />
                    <input name="bought_price" aria-label={td.boughtPrice} inputMode="decimal" required defaultValue={p?.bought_price ?? ""} placeholder="1,450,000" className="tabular-nums" />
                  </div>
                </div>
                <label className="field min-w-0 flex-[1_1_200px]"><span>{td.closedOn}</span>
                  <input name="closed_on" type="date" required max={today} defaultValue={p?.closed_on ?? today} dir="ltr" />
                </label>
                <label className="field min-w-0 flex-[1_1_240px]"><span>{td.currentValue}</span>
                  <input name="current_value" inputMode="decimal" defaultValue={p?.current_value ?? ""} placeholder="1,720,000" dir="ltr" className="tabular-nums" />
                  <small>{td.currentValueHint}</small>
                </label>
                <label className="field min-w-0 flex-[1_1_200px]"><span>{td.valuedOn}</span>
                  <input name="valued_on" type="date" max={today} defaultValue={p?.valued_on ?? today} dir="ltr" />
                </label>
                <label className="field min-w-0 flex-[1_1_240px]"><span>{td.paid}</span>
                  <input name="paid" inputMode="decimal" defaultValue={p?.paid ?? ""} dir="ltr" className="tabular-nums" />
                  <small>{td.paidHint}</small>
                </label>
              </div>
            </Card>

            <Card title={td.theBuyer} hint={td.buyerHint}>
              {lead && !d && <p className="a-pill a-pill-blue self-start">{td.fromLead(lead.name ?? t.leads.anonymous)}</p>}
              <div className="flex flex-wrap gap-4">
                <label className="field min-w-0 flex-[1_1_240px]"><span>{td.clientName}</span>
                  <input name="client_name" dir="auto" maxLength={160} defaultValue={p?.client_name ?? lead?.name ?? ""} />
                </label>
                <label className="field min-w-0 flex-[1_1_200px]"><span>{td.clientPhone}</span>
                  <input name="client_phone" type="tel" dir="ltr" maxLength={40} defaultValue={p?.client_phone ?? lead?.phone ?? ""} />
                </label>
                <label className="field basis-full"><span>{td.notes}</span>
                  <textarea name="notes" dir="auto" rows={3} maxLength={4000} placeholder={td.notesPh} defaultValue={p?.notes ?? (lead?.interest && !d ? lead.interest : "")} />
                </label>
              </div>
            </Card>
          </div>

          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-6 lg:sticky lg:top-6">
            <section className="a-card flex flex-col gap-2 !p-5" aria-live="polite">
              <h2 className="font-semibold">{td.gainTitle}</h2>
              {growth == null || gain == null ? <p className="a-muted text-sm">{td.gainEmpty}</p> : (
                <>
                  <p className={`text-[2.2rem] font-semibold leading-none tabular-nums ${growth >= 0 ? "text-success" : "text-warning"}`}><bdi dir="ltr">{pct(growth)}</bdi></p>
                  <p className="text-[0.95rem] text-ink-2">{td.gainOf(formatFullPrice(gain, v.currency, locale))}</p>
                  {paid && <p className="a-muted text-sm">{td.onPaid(pct(gain / paid))}</p>}
                </>
              )}
            </section>

            <section className="a-card flex flex-col gap-4 !p-5">
              <h2 className="font-semibold">{td.onSite}</h2>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" name="show_on_site" checked={showOnSite} onChange={(e) => setShowOnSite(e.target.checked)} className="mt-0.5 h-5 w-5" />
                <span><span className="font-medium">{td.showOnSite}</span><span className="a-muted block text-sm">{td.showOnSiteHint}</span></span>
              </label>
              <label className={`flex items-start gap-3 ${showOnSite ? "cursor-pointer" : "opacity-60"}`}>
                <input type="checkbox" name="show_price" defaultChecked={p?.show_price ?? false} disabled={!showOnSite} className="mt-0.5 h-5 w-5" />
                <span><span className="font-medium">{td.showPrice}</span><span className="a-muted block text-sm">{td.showPriceHint}</span></span>
              </label>
              {/* Required: a new deal starts with neither picked, so the agent chooses. */}
              <fieldset className="flex flex-col gap-2.5 border-t pt-4">
                <legend className="contents"><span className="font-medium">{td.tag}</span><span className="a-muted block text-sm">{td.tagHint}</span></legend>
                {([["sale", td.forSale, td.forSaleHint], ["rent", td.forRent, td.forRentHint]] as const).map(([value, label, hint]) => (
                  <label key={value} className="flex cursor-pointer items-start gap-3">
                    <input type="radio" name="availability" value={value} required defaultChecked={p?.availability === value} className="mt-0.5 h-5 w-5" />
                    <span><span className="font-medium">{label}</span><span className="a-muted block text-sm">{hint}</span></span>
                  </label>
                ))}
              </fieldset>
            </section>
          </div>
        </div>
      </form>
      {d && (
        <form action={deleteDeal.bind(null, d.id)} onSubmit={(e) => { if (!window.confirm(td.confirmDelete)) e.preventDefault(); }}>
          <button className="a-btn a-btn-danger"><Trash2 size={15} aria-hidden /> {td.deleteDeal}</button>
        </form>
      )}
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { Check, FileText, Loader2 } from "lucide-react";
import { DealForm } from "./deal-form";
import { extractDealBrochure } from "../../actions";
import { uploadMedia } from "@/components/admin/image-upload";
import { useAdminT } from "@/components/admin/i18n";
import { readBrochure, releasePhotos, type BrochurePhoto } from "@/lib/admin/brochure-reader";
import type { Deal, Lead } from "@/lib/types";
import type { ProjectOption } from "./deal-form";

const PRESELECT = 6;
const MAX_PHOTOS = 20;

type Phase =
  | { at: "idle" }
  | { at: "reading"; page: number; pages: number }
  | { at: "extracting" }
  | { at: "done"; message: string; tone: "ok" | "warn" };

export function DealBrochureStart({ tenantId, projects, lead, today }: {
  tenantId: string; projects: ProjectOption[]; lead?: Pick<Lead, "id" | "name" | "phone" | "interest"> | null; today: string;
}) {
  const { t } = useAdminT();
  const b = t.brochure;
  const [phase, setPhase] = useState<Phase>({ at: "idle" });
  const [draft, setDraft] = useState<Partial<Deal> | undefined>();
  const [formKey, setFormKey] = useState(0);
  const [photos, setPhotos] = useState<BrochurePhoto[]>([]);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const [incoming, setIncoming] = useState<string[] | undefined>();
  const fileRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef<BrochurePhoto[]>([]);
  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => () => releasePhotos(photosRef.current), []);

  const busy = phase.at === "reading" || phase.at === "extracting";

  async function onFile(file: File | undefined) {
    if (!file) return;
    releasePhotos(photos);
    setPhotos([]); setPicked(new Set()); setUploadError("");
    setPhase({ at: "reading", page: 0, pages: 0 });
    let read;
    try {
      read = await readBrochure(file, (page, pages) => setPhase({ at: "reading", page, pages }));
    } catch (e) {
      return setPhase({ at: "done", tone: "warn", message: (e as Error).message === "too-large" ? b.tooLarge : b.readError });
    }
    const availablePhotos = read.photos.slice(0, MAX_PHOTOS);
    releasePhotos(read.photos.slice(MAX_PHOTOS));
    setPhotos(availablePhotos);
    setPicked(new Set(availablePhotos.slice(0, PRESELECT).map((p) => p.id)));
    if (read.text.trim().length < 40) return setPhase({ at: "done", tone: "warn", message: b.noText });

    setPhase({ at: "extracting" });
    const res = await extractDealBrochure(read.text).catch(() => ({ ok: false as const, error: "failed" as const, deal: undefined }));
    if (!res.ok || !res.deal) return setPhase({ at: "done", tone: "warn", message: b.errors[res.error ?? "failed"] });
    setDraft({ ...res.deal, images: added });
    setIncoming(undefined);
    setFormKey((k) => k + 1);
    setPhase({ at: "done", tone: "ok", message: b.filled });
  }

  async function addPhotos() {
    const chosen = photos.filter((p) => picked.has(p.id));
    if (!chosen.length) return;
    setUploading(true); setUploadError("");
    try {
      const urls = await Promise.all(chosen.map((p) => uploadMedia(tenantId, new File([p.blob], "brochure.jpg", { type: "image/jpeg" }))));
      setAdded((a) => [...a, ...urls]);
      setIncoming(urls);
      const left = photos.filter((p) => !picked.has(p.id));
      releasePhotos(chosen);
      setPhotos(left);
      setPicked(new Set());
    } catch (e) {
      setUploadError((e as Error).message === "file-too-large" ? t.upload.tooLarge : (e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const card = (
    <section className="a-card flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-[1_1_280px]">
          <h2 className="flex items-start gap-2 text-[1.05rem] font-semibold">
            <FileText size={18} className="mt-[0.2em] shrink-0" aria-hidden />
            <span>{b.title} <span className="a-muted whitespace-nowrap text-sm font-normal">· {b.optional}</span></span>
          </h2>
          <p className="a-muted text-sm">{b.hint}</p>
        </div>
        <button type="button" className="a-btn a-btn-ghost" disabled={busy || uploading} onClick={() => fileRef.current?.click()}>
          {busy ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <FileText size={15} aria-hidden />}
          {phase.at === "idle" ? b.choose : b.another}
        </button>
        <input ref={fileRef} type="file" accept="application/pdf,.pdf" className="hidden" aria-label={b.choose}
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; void onFile(f); }} />
      </div>

      <div aria-live="polite">
        {phase.at === "reading" && <p className="a-muted text-sm">{phase.pages ? b.reading(phase.page, phase.pages) : "…"}</p>}
        {phase.at === "extracting" && <p className="a-muted text-sm">{b.extracting}</p>}
        {phase.at === "done" && (
          <p className={`rounded-lg px-3.5 py-2.5 text-sm ${phase.tone === "ok" ? "bg-success-soft text-success" : "border border-warning-line bg-warning-soft text-warning-strong"}`}>
            {phase.message}
          </p>
        )}
      </div>

      {photos.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">{b.photosFound(photos.length)}</p>
            <div className="flex gap-2">
              <button type="button" className="a-btn a-btn-ghost !min-h-0 !py-1 text-sm" onClick={() => setPicked(new Set(photos.map((p) => p.id)))}>{b.selectAll}</button>
              <button type="button" className="a-btn a-btn-ghost !min-h-0 !py-1 text-sm" onClick={() => setPicked(new Set())}>{b.selectNone}</button>
            </div>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
            {photos.map((p) => {
              const on = picked.has(p.id);
              return (
                <label key={p.id} className={`relative block h-[100px] cursor-pointer overflow-hidden rounded-lg border-2 ${on ? "border-brand" : "border-transparent opacity-70"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" className="h-full w-full object-cover" />
                  <input type="checkbox" checked={on} onChange={() => toggle(p.id)} className="sr-only" />
                  <span className={`absolute end-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border ${on ? "bg-inverse text-white" : "bg-surface/90"}`}>
                    {on && <Check size={13} strokeWidth={3} aria-hidden />}
                  </span>
                </label>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="a-btn a-btn-primary" disabled={!picked.size || uploading} onClick={addPhotos}>
              {uploading ? <><Loader2 size={15} className="animate-spin" aria-hidden /> {b.uploading}</> : b.usePhotos(picked.size)}
            </button>
            {uploadError && <span role="alert" className="text-sm text-danger">{uploadError}</span>}
          </div>
        </div>
      )}
      {added.length > 0 && <p className="text-sm text-success">{b.added(added.length)}</p>}
    </section>
  );

  return <DealForm key={formKey} tenantId={tenantId} projects={projects} lead={lead} today={today} draft={draft} incoming={incoming} notice={card} />;
}

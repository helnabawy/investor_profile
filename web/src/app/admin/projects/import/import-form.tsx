"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { useAdminT } from "@/components/admin/i18n";
import { importProjects } from "../../actions";
import { checkRow, IMPORT_COLUMNS, mapHeadings, MAX_IMPORT_ROWS, parseCsv, templateCsv, type ImportRow } from "@/lib/project-import";

type Parsed = { raw: Record<string, string>[]; checked: ReturnType<typeof checkRow>[]; ignored: string[] };

export function ImportForm() {
  const { t, locale } = useAdminT();
  const im = t.importer;
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [error, setError] = useState("");
  const [publish, setPublish] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; error?: string; count?: number } | null>(null);
  const [pending, start] = useTransition();

  function downloadTemplate() {
    const url = URL.createObjectURL(new Blob([templateCsv()], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "onroad-projects-template.csv" });
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onFile(file: File | undefined) {
    setParsed(null); setError(""); setResult(null);
    if (!file) return;
    let rows: string[][];
    try { rows = parseCsv(await file.text()); } catch { return setError(im.readError); }
    if (rows.length < 2) return setError(im.readError);
    const [head, ...body] = rows;
    const map = mapHeadings(head);
    if (map.title === undefined) return setError(im.noTitle);
    const known = new Set(Object.values(map));
    const ignored = head.filter((h, i) => h.trim() && !known.has(i));
    const raw = body.slice(0, MAX_IMPORT_ROWS).map((cells) =>
      Object.fromEntries(IMPORT_COLUMNS.filter((c) => map[c.key] !== undefined).map((c) => [c.key, cells[map[c.key]!] ?? ""])));
    setParsed({ raw, checked: raw.map((r) => checkRow((k: keyof ImportRow) => r[k])), ignored });
    if (body.length > MAX_IMPORT_ROWS) setError(im.tooMany(MAX_IMPORT_ROWS));
  }

  const good = parsed?.checked.filter((c) => c.row).length ?? 0;
  const bad = (parsed?.checked.length ?? 0) - good;
  const money = (v: number | null | undefined, cur = "AED") => (v ? `${cur} ${v.toLocaleString(locale === "ar" ? "ar-AE" : "en")}` : "—");

  if (result?.ok) {
    return (
      <div role="status" className="a-card flex flex-col items-start gap-3">
        <p className="text-lg font-semibold text-success">{im.done(result.count ?? 0)}</p>
        <Link href="/admin/projects" className="a-btn a-btn-primary">{im.viewProjects}</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="a-card flex flex-col items-start gap-3">
        <h2 className="text-[1.05rem] font-semibold">1. {im.step1}</h2>
        <p className="a-muted text-sm">{im.step1Hint}</p>
        <button type="button" onClick={downloadTemplate} className="a-btn a-btn-ghost"><Download size={16} aria-hidden /> {im.download}</button>
      </section>

      <section className="a-card flex flex-col gap-4">
        <h2 className="text-[1.05rem] font-semibold">2. {im.step2}</h2>
        <label className="field"><span>{im.choose}</span>
          <input type="file" accept=".csv,text/csv" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        {error && <p role="alert" className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{error}</p>}
        {parsed && (
          <>
            <p className="font-medium">{im.preview(good, bad)}</p>
            {parsed.ignored.length > 0 && <p className="a-muted text-sm">{im.ignored(parsed.ignored.join(", "))}</p>}
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-sunken text-start text-quiet">
                  <tr>{[im.colRow, im.colTitle, im.colArea, im.colPrice, im.colStatus, im.colProblem].map((h) => <th key={h} scope="col" className="px-3 py-2 text-start font-medium">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {parsed.checked.map((c, i) => (
                    <tr key={i} className={`border-t ${c.row ? "" : "bg-danger-soft"}`}>
                      <td className="px-3 py-2 tabular-nums">{i + 2}</td>
                      <td className="px-3 py-2" dir="auto">{c.row?.title ?? parsed.raw[i].title ?? "—"}</td>
                      <td className="px-3 py-2" dir="auto">{c.row?.area ?? parsed.raw[i].area ?? "—"}</td>
                      <td className="px-3 py-2 tabular-nums">{c.row ? money(c.row.price_from, c.row.currency) : parsed.raw[i].price_from || "—"}</td>
                      <td className="px-3 py-2">{c.row ? c.row.status : parsed.raw[i].status || "—"}</td>
                      <td className={`px-3 py-2 ${c.row ? "text-success" : "text-danger"}`}>{c.row ? im.ok : c.errors.map((e) => im.errors[e]).join(" · ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} className="mt-0.5 h-5 w-5" />
              <span><span className="font-medium">{im.publish}</span><span className="a-muted block text-sm">{im.publishHint}</span></span>
            </label>
            {bad > 0 && <p className="text-sm text-danger">{im.fixRows}</p>}
            {result && !result.ok && <p role="alert" className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">{result.error}</p>}
            <button type="button" className="a-btn a-btn-primary self-start" disabled={pending || bad > 0 || good === 0}
              onClick={() => start(async () => setResult(await importProjects(parsed.raw, publish)))}>
              {pending ? im.importing : im.importN(good)}
            </button>
          </>
        )}
      </section>
    </div>
  );
}

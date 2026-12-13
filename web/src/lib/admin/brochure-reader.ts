// Reads a developer brochure in the browser: its text (sent to the AI to fill the project form) and its
// photos (offered to the agent, who picks which to upload). The PDF itself never leaves the browser.

export const BROCHURE_LIMITS = { bytes: 200 * 1024 * 1024, pages: 40, chars: 30_000, photos: 24 };
const MIN_W = 600, MIN_H = 400, MAX_SIDE = 2000, PAGE_W = 1600;

export type BrochurePhoto = { id: string; blob: Blob; url: string; width: number; height: number };
export type Brochure = { text: string; pages: number; photos: BrochurePhoto[] };

type ImageObj = { width: number; height: number; bitmap?: ImageBitmap; data?: Uint8ClampedArray; kind?: number };

export async function readBrochure(file: File, onProgress?: (page: number, pages: number) => void): Promise<Brochure> {
  if (file.size > BROCHURE_LIMITS.bytes) throw new Error("too-large");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const doc = await task.promise;
  const pages = Math.min(doc.numPages, BROCHURE_LIMITS.pages);
  const texts: string[] = [];
  const photos: BrochurePhoto[] = [];
  const seen = new Set<string>();

  try {
    for (let n = 1; n <= pages; n++) {
      onProgress?.(n, pages);
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      const line = content.items.map((i) => ("str" in i ? i.str + (i.hasEOL ? "\n" : " ") : "")).join("").replace(/[ \t]+/g, " ").trim();
      if (line) texts.push(`--- page ${n} ---\n${line}`);

      if (photos.length >= BROCHURE_LIMITS.photos) continue;
      let found = 0;
      const ops = await page.getOperatorList();
      for (let i = 0; i < ops.fnArray.length && photos.length < BROCHURE_LIMITS.photos; i++) {
        const fn = ops.fnArray[i];
        if (fn !== pdfjs.OPS.paintImageXObject && fn !== pdfjs.OPS.paintImageXObjectRepeat) continue;
        const id = ops.argsArray[i]?.[0];
        if (typeof id !== "string" || seen.has(id)) continue;
        seen.add(id);
        const img = await objectOf(id.startsWith("g_") ? page.commonObjs : page.objs, id);
        if (!img || img.width < MIN_W || img.height < MIN_H) continue;
        const blob = await imageToJpeg(img);
        if (blob) { photos.push(photo(blob, img.width, img.height)); found++; }
      }
      // A flattened brochure (each page one picture, or vector art) has no usable embedded photo: offer the page itself.
      if (!found && photos.length < BROCHURE_LIMITS.photos) {
        const shot = await renderPage(page);
        if (shot) photos.push(shot);
      }
      page.cleanup();
    }
  } finally {
    await task.destroy();
  }
  return { text: texts.join("\n\n").slice(0, BROCHURE_LIMITS.chars), pages, photos };
}

export function releasePhotos(photos: BrochurePhoto[]) {
  photos.forEach((p) => URL.revokeObjectURL(p.url));
}

function photo(blob: Blob, width: number, height: number): BrochurePhoto {
  return { id: crypto.randomUUID(), blob, url: URL.createObjectURL(blob), width, height };
}

/** An image object of the page, waiting briefly for it to arrive from the worker. */
function objectOf(objs: { get(id: string, cb?: (v: unknown) => void): unknown }, id: string): Promise<ImageObj | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 4000);
    try {
      objs.get(id, (v) => { clearTimeout(timer); resolve((v as ImageObj) ?? null); });
    } catch { clearTimeout(timer); resolve(null); }
  });
}

function canvasOf(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

const toJpeg = (c: HTMLCanvasElement) => new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));

async function imageToJpeg(img: ImageObj): Promise<Blob | null> {
  let source: CanvasImageSource | null = img.bitmap ?? null;
  if (!source && img.data) {
    const px = img.width * img.height;
    let rgba: Uint8ClampedArray<ArrayBuffer>;
    if (img.data.length === px * 4) rgba = new Uint8ClampedArray(img.data);
    else if (img.data.length === px * 3) {
      rgba = new Uint8ClampedArray(px * 4);
      for (let s = 0, d = 0; s < img.data.length; s += 3, d += 4) {
        rgba[d] = img.data[s]; rgba[d + 1] = img.data[s + 1]; rgba[d + 2] = img.data[s + 2]; rgba[d + 3] = 255;
      }
    } else return null; // 1-bit masks and other packed formats are not photos
    const raw = canvasOf(img.width, img.height);
    raw.getContext("2d")!.putImageData(new ImageData(rgba, img.width, img.height), 0, 0);
    source = raw;
  }
  if (!source) return null;
  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const out = canvasOf(Math.round(img.width * scale), Math.round(img.height * scale));
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = "#fff"; // transparent areas would turn black in a JPEG
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(source, 0, 0, out.width, out.height);
  return toJpeg(out);
}

async function renderPage(page: import("pdfjs-dist").PDFPageProxy): Promise<BrochurePhoto | null> {
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: PAGE_W / base.width });
  const canvas = canvasOf(Math.round(viewport.width), Math.round(viewport.height));
  try {
    await page.render({ canvas, viewport }).promise;
  } catch { return null; }
  const blob = await toJpeg(canvas);
  return blob ? photo(blob, canvas.width, canvas.height) : null;
}

/**
 * Photos on tenant sites are mostly hotlinked originals (developers' 2,000px renders, uploads straight from a
 * phone). Sending them through Next's image resizer gives each screen a WebP at the width it shows,
 * which is what Lighthouse's "properly size images" and "next-gen formats" checks want.
 *
 * Use it on a plain <img>: `<img {...resized(src, "(min-width: 1024px) 33vw, 100vw")} alt="" />`.
 * SVGs, data: URLs, relative paths and plain-http URLs (local storage in development) are left alone. The widths must be in Next's deviceSizes/imageSizes and
 * the quality in `images.qualities` (see next.config.ts), or the resizer refuses the request.
 */
const WIDTHS = [256, 384, 640, 828, 1080, 1200, 1920] as const;
const QUALITY = 75;

const resizable = (src: string) => /^https:\/\//i.test(src) && !/\.svg(\?|#|$)/i.test(src);

/** One resized URL; `width` is snapped up to the next allowed width. */
export function resizedUrl(src: string, width: number) {
  if (!resizable(src)) return src;
  const w = WIDTHS.find((x) => x >= width) ?? WIDTHS[WIDTHS.length - 1];
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${QUALITY}`;
}

/**
 * `src`, `srcSet` and `sizes` for an <img>. `sizes` is how wide it shows (a media-query list, as in HTML);
 * `max` caps the widths offered, for images that never show large (a 112px avatar needs no 1920px copy).
 */
export function resized(src: string, sizes: string, max = 1920): { src: string; srcSet?: string; sizes?: string } {
  if (!resizable(src)) return { src };
  const widths = WIDTHS.filter((w) => w <= max);
  return {
    src: resizedUrl(src, Math.min(1080, max)),
    srcSet: widths.map((w) => `${resizedUrl(src, w)} ${w}w`).join(", "),
    sizes,
  };
}

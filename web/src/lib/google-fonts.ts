import "server-only";

/**
 * A tenant's theme fonts come from Google Fonts. Linking the stylesheet costs a render-blocking round trip to
 * fonts.googleapis.com before the browser even learns which font files to fetch. Instead the server fetches
 * that CSS once (cached for a week) and the page carries it inline, so the browser goes straight to the files
 * on fonts.gstatic.com.
 *
 * Google tailors the CSS to the browser asking. A current Chrome user agent gets WOFF2 with unicode-range
 * subsets, which every browser we support can use (next/font/google asks the same way).
 */
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

// Scripts no tenant site is written in. Their @font-face blocks would never download, but they add CSS weight.
const UNUSED = /\/\*\s*(?:cyrillic|cyrillic-ext|greek|greek-ext|vietnamese|hebrew|math|symbols)\s*\*\/\s*@font-face\s*\{[^}]*\}\s*/g;

/** The stylesheet's CSS, ready to inline, or null if Google could not be reached (then link it instead). */
export async function googleFontsCss(href: string): Promise<string | null> {
  try {
    const res = await fetch(href, { headers: { "User-Agent": UA }, next: { revalidate: 604_800 }, signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const css = await res.text();
    // Only inline what is plainly font CSS: it goes into a <style> tag.
    if (!css.includes("@font-face") || /<\/?style|<script/i.test(css)) return null;
    return css.replace(UNUSED, "").replace(/\n\s*/g, "");
  } catch {
    return null;
  }
}

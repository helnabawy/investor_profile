import Link from "next/link";

// OnRoad logo: a road running to the horizon inside a circle, which doubles as the "O" of OnRoad.
// Platform surfaces only (landing, admin, auth). Tenant sites never use it as their own brand.

// One path, real cut-outs (evenodd), so the mark sits on any background.
export const LOGO_MARK_PATH =
  "M32 6 A26 26 0 1 1 32 58 A26 26 0 1 1 32 6 Z " +
  "M30 16 H34 L44.57 54.76 A26 26 0 0 1 19.43 54.76 Z M30.6 44 H33.4 L34 53 H30 Z M31 32 H33 L33.3 39 H30.7 Z M31.4 22.5 H32.6 L32.8 27.5 H31.2 Z";

export function LogoMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className={`shrink-0 text-brand-ink ${className}`}>
      <path d={LOGO_MARK_PATH} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export function Logo({ href = "/", label = "OnRoad home" }: { href?: string; label?: string }) {
  return (
    <Link href={href} aria-label={label} className="flex min-h-11 items-center gap-2 text-xl font-bold tracking-[-0.03em] text-ink">
      <LogoMark />
      <span>On<span className="font-normal">Road</span></span>
    </Link>
  );
}

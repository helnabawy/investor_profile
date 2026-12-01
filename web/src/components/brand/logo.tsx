import Link from "next/link";

// OnRoad logo: the "ON ROAD" wordmark, with the A drawn as a pen nib on a bezier path.
// Platform surfaces only (landing, admin, auth). Tenant sites never use it as their own brand.
// Drawn in currentColor so it follows light and dark themes. The favicon (public/logo-mark.svg,
// public/favicon.ico) is the white nib on a brand-violet tile. Linked, it wears brand-ink.

export function Wordmark({ height = 26,className = "" }: { height?: number; className?: string }) {
  return (
    <svg viewBox="-1 -11 383 72" height={height} width={(height * 383) / 72} aria-hidden className={`shrink-0 ${className}`}>
      <g fill="currentColor">
        <path fillRule="evenodd" d="M30 0A30 30 0 1 1 30 60A30 30 0 1 1 30 0ZM30 13A17 17 0 1 0 30 47A17 17 0 1 0 30 13Z" />
        <path d="M66 60V0L103 34V0H116V60L79 26V60Z" />
        <path fillRule="evenodd" d="M147 0H167A18.5 18.5 0 0 1 167 37H160V60H147ZM160 13H167A5.5 5.5 0 0 1 167 24H160Z" />
        <path d="M161 33H175L193 60H178Z" />
        <path fillRule="evenodd" d="M229.5 0A30 30 0 1 1 229.5 60A30 30 0 1 1 229.5 0ZM229.5 13A17 17 0 1 0 229.5 47A17 17 0 1 0 229.5 13Z" />
        <path fillRule="evenodd" d="M333 0H351A30 30 0 0 1 351 60H333ZM346 13H351A17 17 0 0 1 351 47H346Z" />
        <rect x="266.5" y="17" width="9" height="9" />
        <rect x="320" y="-10" width="7" height="7" />
        <circle cx="285" cy="-4.5" r="2" />
        <circle cx="320" cy="20" r="2" />
        <path d="M301.5 7L298.3 15H304.7Z" />
        <circle cx="301.5" cy="35.5" r="3.2" />
        <rect x="288.5" y="55" width="26" height="5" />
      </g>
      <g fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
        <path d="M285 -4.5L320 20" strokeWidth=".8" opacity=".35" />
        <path d="M271 17C271 7 287 7 301.5 7C314 7 322 3 323.5 -3" strokeWidth="2.2" />
        <path d="M301.5 9L288.5 38Q295.6 45 295.8 55M301.5 9L314.5 38Q307.4 45 307.2 55M301.5 14V33" strokeWidth="2.4" />
      </g>
    </svg>
  );
}

export function Logo({ href = "/", label = "OnRoad home" }: { href?: string; label?: string }) {
  return (
    <Link href={href} aria-label={label} className="flex min-h-11 items-center text-brand-ink">
      <Wordmark />
    </Link>
  );
}

/**
 * Seams between landing-page sections, taken from the logo: the A of ON ROAD is a pen nib drawing a
 * bezier path. `PathEdge` sits directly above a section and gives it a soft bezier crest, with an
 * optional thin "road" line echoing the crest and, at its top, a pen-tool anchor: a square point
 * with a level handle and a round control dot at each end. Colours may be CSS variables (they are
 * set as styles, not SVG attributes). The crest rises, the road draws outward from the anchor,
 * then the handle opens.
 */

const H = 64; // px, height of the seam
const GAP = 14; // px between the crest and its road line

/** A bezier arch across the 0–100 width, from `edge` at both sides to `top` in the middle. */
const arch = (edge: number, top: number) => `M0 ${edge} C28 ${edge} 30 ${top} 50 ${top} C70 ${top} 72 ${edge} 100 ${edge}`;

export function PathEdge({ color, line, anchor, invert, ground, className = "" }: {
  color: string; line?: string; anchor?: string;
  /** Hang down instead of rising: `color` is then the section above, hanging into `ground`, the section below. */
  invert?: boolean; ground?: string; className?: string;
}) {
  // The flat side overshoots by 2px so no hairline of the other colour shows along it.
  const shape = invert
    ? `M0 -2 L0 0 C28 0 30 ${H - GAP} 50 ${H - GAP} C70 ${H - GAP} 72 0 100 0 L100 -2 Z`
    : `${arch(H - GAP, GAP)} L100 ${H + 2} L0 ${H + 2} Z`;
  const road = invert ? arch(GAP, H - 6) : arch(H - GAP, 6);
  return (
    <div aria-hidden data-reveal style={ground ? { background: ground } : undefined}
      className={`sky-edge pointer-events-none relative z-[1] overflow-hidden leading-[0] ${invert ? "-mt-px" : "-mb-px"} ${className}`}>
      <svg width="100%" height={H} viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" className="block">
        <g className={`sky-rise ${invert ? "tail-rise" : ""}`}>
          <path d={shape} style={{ fill: color }} />
        </g>
      </svg>
      {/* The road line is its own layer so it can be wiped in from the anchor outward. */}
      {line && (
        <svg width="100%" height={H} viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" className="roof-line absolute inset-0">
          <path d={road} fill="none" style={{ stroke: line }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      {/* The pen-tool anchor on the crest. Real elements, so they keep their shape at any width. */}
      {anchor && (
        <span style={{ "--pen": anchor } as React.CSSProperties} className={`pen-anchor absolute left-1/2 -translate-x-1/2 ${invert ? "bottom-px" : "top-px"}`}>
          <span className="pen-handle" /><span className="pen-dot" /><span className="pen-dot" /><span className="pen-point" />
        </span>
      )}
    </div>
  );
}

interface StepEdgeProps {
  /** Colour of the surface that rises (the next section). */
  color: string;
  /** Which side the raised step sits on. */
  side?: "left" | "right";
  /** Width of the raised step, as a CSS length. */
  width?: string;
  /** Step height in rem. The convex shoulder and the concave fillet each take half of it, forming one S-curve. */
  height?: number;
  /** Must include a display utility (defaults to `flex`), e.g. "hidden md:flex". */
  className?: string;
}

/**
 * Rounded stepped transition. Sits at the bottom edge of a section (absolute, bottom-0) and lets the following
 * section rise into it as a tab: a rounded shoulder, then a concave fillet that flows into the lower plateau.
 * Decorative only.
 */
export function StepEdge({ color, side = "left", width = "40%", height = 3, className = "" }: StepEdgeProps) {
  const h = `${height}rem`;
  const c = `${height / 2}rem`;
  const left = side === "left";
  // Concave fillet: colour fills the corner nearest the tab, minus a circle centred on the far top corner.
  const fillet = `radial-gradient(circle at ${left ? "100% 0" : "0 0"}, transparent calc(${c} - 0.5px), ${color} ${c})`;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 items-end ${left ? "" : "flex-row-reverse"} ${className || "flex"}`} style={{ height: h }}>
      <div className="h-full" style={{ width, background: color, [left ? "borderTopRightRadius" : "borderTopLeftRadius"]: c }} />
      <div style={{ width: c, height: c, background: fillet, marginInline: "-0.5px" }} />
    </div>
  );
}

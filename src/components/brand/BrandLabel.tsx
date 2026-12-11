import type { HTMLAttributes } from "react";

type Tone = "dark" | "light";

/** Small section label with a soft jade pip. Sentence case by design. */
export function BrandLabel({ tone = "dark", className = "", children, ...rest }: HTMLAttributes<HTMLParagraphElement> & { tone?: Tone }) {
  const color = tone === "dark" ? "text-brand-emerald" : "text-brand-jade";
  return (
    <p {...rest} className={`brand-label inline-flex items-center gap-2.5 ${color} ${className}`}>
      <span aria-hidden className="relative grid size-2 place-items-center">
        <span className="absolute size-2 rounded-full bg-brand-jade/30" />
        <span className="size-1 rounded-full bg-brand-jade" />
      </span>
      {children}
    </p>
  );
}

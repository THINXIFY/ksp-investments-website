import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Variant = "white" | "emerald" | "dark" | "outline-dark" | "outline-light";
type Size = "md" | "sm";

const VARIANTS: Record<Variant, { shell: string; dot: string }> = {
  // Primary on dark surfaces.
  white: {
    shell: "bg-brand-white text-brand-obsidian hover:bg-[#eef5f2]",
    dot: "bg-brand-obsidian text-brand-white",
  },
  // Secondary on dark surfaces.
  emerald: {
    shell: "bg-brand-emerald/90 text-brand-white ring-1 ring-inset ring-white/10 hover:bg-brand-petrol hover:ring-brand-jade/40",
    dot: "bg-brand-jade/20 text-brand-jade",
  },
  // Primary on porcelain.
  dark: {
    shell: "bg-brand-obsidian text-brand-white hover:bg-brand-forest",
    dot: "bg-brand-white/10 text-brand-jade",
  },
  "outline-dark": {
    shell: "text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/15 hover:ring-brand-obsidian/40 hover:bg-brand-white",
    dot: "bg-brand-obsidian/[0.06] text-brand-obsidian",
  },
  "outline-light": {
    shell: "text-brand-white ring-1 ring-inset ring-white/20 hover:ring-brand-jade/50 hover:bg-white/[0.04]",
    dot: "bg-white/10 text-brand-white",
  },
};

const SIZES: Record<Size, { shell: string; dot: string }> = {
  md: { shell: "min-h-12 gap-3 pl-6 pr-1.5 text-[0.9375rem]", dot: "size-9" },
  sm: { shell: "min-h-10 gap-2.5 pl-5 pr-1 text-sm", dot: "size-8" },
};

interface PillButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Show the circular arrow chip. Without it the pill is padded evenly. */
  arrow?: boolean;
  current?: boolean;
  onClick?: () => void;
}

/**
 * Rounded pill link. The arrow chip carries the micro-interaction: on hover the arrow leaves to the right while a
 * second one slides in from the left.
 */
export function PillButton({ href, children, variant = "white", size = "md", className = "", arrow = true, current, onClick }: PillButtonProps) {
  const v = VARIANTS[variant];
  const s = SIZES[size];
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      className={`group/pill font-brand-ui relative inline-flex items-center justify-between rounded-full font-medium tracking-[-0.01em] whitespace-nowrap transition-[background-color,box-shadow,color] duration-500 ease-out-expo ${s.shell} ${arrow ? "" : "pr-6"} ${v.shell} ${className}`}
    >
      <span>{children}</span>
      {arrow ? (
        <span aria-hidden className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full ${s.dot} ${v.dot}`}>
          <ArrowRight strokeWidth={1.6} className="size-4 transition-transform duration-500 ease-out-expo group-hover/pill:translate-x-[150%] motion-reduce:transition-none" />
          <ArrowRight strokeWidth={1.6} className="absolute size-4 -translate-x-[150%] transition-transform duration-500 ease-out-expo group-hover/pill:translate-x-0 motion-reduce:transition-none" />
        </span>
      ) : null}
    </Link>
  );
}

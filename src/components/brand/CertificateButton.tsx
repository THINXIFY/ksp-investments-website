import { ArrowUpRight, FileBadge } from "lucide-react";
import { COMPANY } from "@/data/company";

/**
 * "Registration Certificate" pill. Links to the certificate once COMPANY.certificate.href is set; until then it is a
 * non-interactive "coming soon" label that links nowhere. `tone` is the surface it sits on.
 */
export function CertificateButton({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const { label, href } = COMPANY.certificate;
  const ring = tone === "dark" ? "text-brand-white ring-white/20" : "text-brand-obsidian ring-brand-obsidian/15";
  const chip = tone === "dark" ? "bg-white/10 text-brand-jade" : "bg-brand-obsidian/[0.06]";
  const base = `font-brand-ui group inline-flex min-h-12 items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 text-[0.9375rem] ring-1 ring-inset ${ring} ${className}`;

  if (!href)
    return (
      <span className={`${base} cursor-default`}>
        {label}
        <span className={`rounded-full px-3 py-1.5 text-[0.6875rem] uppercase tracking-[0.12em] ${chip}`}>Coming soon</span>
      </span>
    );

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${base} transition-colors ${tone === "dark" ? "hover:bg-white/[0.06] hover:ring-brand-jade/60" : "hover:bg-brand-porcelain hover:ring-brand-obsidian/35"}`}>
      <FileBadge aria-hidden className="-ml-1 size-4 text-brand-jade" strokeWidth={1.75} />
      {label}
      <span aria-hidden className={`grid size-9 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45 ${chip}`}>
        <ArrowUpRight className="size-4" strokeWidth={1.75} />
      </span>
      <span className="sr-only">(PDF, opens in a new tab)</span>
    </a>
  );
}

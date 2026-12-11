import { Mail } from "lucide-react";
import type { TeamMember } from "@/data/team";

export const pad = (n: number) => String(n).padStart(2, "0");

/** Visible marker on development profiles so stand-ins are never mistaken for real people. */
export function PlaceholderBadge({ member, className = "" }: { member: TeamMember; className?: string }) {
  if (member.status === "approved") return null;
  return (
    <span className={`font-brand-ui inline-flex items-center gap-1.5 rounded-full bg-brand-white/95 px-2.5 py-1 text-[0.6875rem] uppercase tracking-[0.12em] text-brand-emerald ring-1 ring-brand-obsidian/10 ${className}`}>
      <span aria-hidden className="size-1.5 rounded-full bg-brand-jade" />
      Placeholder profile
    </span>
  );
}

/** Email address with an icon. */
export function TeamEmail({ member, tone = "dark" }: { member: TeamMember; tone?: "dark" | "light" }) {
  const c = tone === "dark" ? "text-brand-obsidian hover:text-brand-forest" : "text-brand-white hover:text-brand-jade";
  const icon = tone === "dark" ? "bg-brand-jade/15 text-brand-forest" : "bg-white/10 text-brand-jade";
  return (
    <a href={`mailto:${member.email}`} className={`group/mail inline-flex max-w-full items-center gap-3 text-[0.9375rem] transition-colors ${c}`}>
      <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-full ${icon} transition-colors group-hover/mail:bg-brand-jade group-hover/mail:text-brand-obsidian`}>
        <Mail className="size-4" strokeWidth={1.75} />
      </span>
      <span className="truncate underline decoration-brand-jade/50 decoration-1 underline-offset-4 group-hover/mail:decoration-current">
        <span className="sr-only">Email </span>
        {member.email}
      </span>
    </a>
  );
}

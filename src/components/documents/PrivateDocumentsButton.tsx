"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, FileLock2 } from "lucide-react";

const PrivateDocumentsDialog = dynamic(() => import("@/components/documents/PrivateDocumentsDialog").then((m) => m.PrivateDocumentsDialog), { ssr: false });

type Variant = "light" | "dark" | "jade";

const STYLES: Record<Variant, { shell: string; dot: string }> = {
  // On dark surfaces.
  light: { shell: "bg-brand-white text-brand-obsidian hover:bg-[#eef5f2]", dot: "bg-brand-obsidian text-brand-jade" },
  // Accent on dark surfaces: the most prominent option.
  jade: { shell: "bg-brand-jade text-brand-obsidian hover:bg-[#86c8b4]", dot: "bg-brand-obsidian text-brand-jade" },
  // On light surfaces.
  dark: { shell: "bg-brand-obsidian text-brand-white hover:bg-brand-forest", dot: "bg-brand-white/10 text-brand-jade" },
};

/** "Access Private Documents": opens the OTP-verified private documents dialog. */
export function PrivateDocumentsButton({ variant = "light", className = "", icon = true }: { variant?: Variant; className?: string; icon?: boolean }) {
  const [open, setOpen] = useState(false);
  const s = STYLES[variant];
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`group/pd font-brand-ui inline-flex min-h-12 shrink-0 items-center gap-3 whitespace-nowrap rounded-full py-1.5 pl-5 pr-1.5 text-[0.875rem] font-medium sm:text-[0.9375rem] transition-colors duration-300 ${s.shell} ${className}`}
      >
        {icon ? <FileLock2 aria-hidden strokeWidth={1.6} className="size-[1.125rem]" /> : null}
        Access Private Documents
        <span aria-hidden className={`relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full ${s.dot}`}>
          <ArrowRight strokeWidth={1.8} className="size-4 transition-transform duration-500 ease-out-expo group-hover/pd:translate-x-[180%]" />
          <ArrowRight strokeWidth={1.8} className="absolute size-4 -translate-x-[180%] transition-transform duration-500 ease-out-expo group-hover/pd:translate-x-0" />
        </span>
      </button>
      {open ? <PrivateDocumentsDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}

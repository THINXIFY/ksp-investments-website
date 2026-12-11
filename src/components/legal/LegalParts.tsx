"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Check, CircleDashed, Copy } from "lucide-react";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { LEGAL_DRAFT, LEGAL_UPDATED } from "@/data/legal";

/** Renders text with inline [label](href) links: internal paths use Link, mailto and external URLs a plain anchor. */
export function RichText({ text, dark = false }: { text: string; dark?: boolean }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  const cls = dark
    ? "text-brand-white underline decoration-brand-jade/60 underline-offset-4 hover:text-brand-jade"
    : "text-brand-forest underline decoration-brand-jade/60 underline-offset-4 transition-colors hover:text-brand-obsidian hover:decoration-brand-forest";
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        const [, label, href] = m;
        if (href.startsWith("/"))
          return (
            <Link key={i} href={href} className={cls}>
              {label}
            </Link>
          );
        const external = href.startsWith("http");
        return (
          <a key={i} href={href} className={`${cls} [overflow-wrap:anywhere]`} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {label}
            {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </a>
        );
      })}
    </>
  );
}

/** Copies a value and announces the result. Tone matches the surface it sits on. */
export function CopyButton({ value, label, tone = "light" }: { value: string; label: string; tone?: "light" | "dark" }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = false;
    }
    setState(ok ? "done" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };
  const shell =
    tone === "dark"
      ? "text-white/60 ring-white/15 hover:bg-white/10 hover:text-brand-jade"
      : "text-[#6b706f] ring-brand-obsidian/12 hover:bg-brand-porcelain hover:text-brand-forest hover:ring-brand-jade/60";
  return (
    <button type="button" onClick={copy} aria-label={state === "done" ? `${label} copied` : `Copy ${label}`} className={`relative grid size-9 shrink-0 place-items-center rounded-full ring-1 ring-inset transition-colors ${shell}`}>
      {state === "done" ? <Check aria-hidden className="size-4 text-brand-jade" strokeWidth={2.25} /> : <Copy aria-hidden className="size-3.5" strokeWidth={1.75} />}
      <span aria-live="polite" className="sr-only">
        {state === "done" ? `${label} copied` : state === "failed" ? `Could not copy. ${label}: ${value}` : ""}
      </span>
      {state === "done" ? (
        <span aria-hidden className="font-brand-ui pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 animate-[brand-rise_0.4s_cubic-bezier(0.16,1,0.3,1)_both] whitespace-nowrap rounded-full bg-brand-obsidian px-2.5 py-1 text-[0.6875rem] text-brand-white motion-reduce:animate-none">
          Copied
        </span>
      ) : null}
    </button>
  );
}

/** "To be confirmed" callout, shown only while the legal pages are in draft. */
export function ReviewNote({ text, dark = false }: { text: string; dark?: boolean }) {
  if (!LEGAL_DRAFT) return null;
  return (
    <p className={`font-brand-ui flex items-start gap-2.5 rounded-[0.875rem] border border-dashed px-4 py-3 text-[0.8125rem] leading-relaxed ${dark ? "border-brand-jade/40 text-white/70" : "border-brand-jade/70 bg-brand-jade/[0.06] text-[#3d4a47]"}`}>
      <CircleDashed aria-hidden className="mt-0.5 size-3.5 shrink-0 text-brand-forest" strokeWidth={2} />
      <span>
        <span className="font-medium text-brand-forest">To be confirmed: </span>
        {text}
      </span>
    </p>
  );
}

/** Compact dark hero shared by the legal pages (about 380px on desktop). */
export function LegalHero({ id, eyebrow, title, description }: { id: string; eyebrow: string; title: string; description: string }) {
  return (
    <section aria-labelledby={id} className="on-dark relative isolate overflow-hidden bg-brand-obsidian text-brand-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-aurora-a absolute -right-[10%] -top-[70%] aspect-square w-[50%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.8),transparent)] blur-2xl" />
        <div className="absolute inset-0 opacity-[0.045] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:7rem_100%]" />
      </div>
      <div className="mx-auto flex max-w-[86rem] flex-col justify-end px-5 pb-12 pt-32 sm:px-8 lg:h-[23.75rem] lg:px-12 lg:pb-14 lg:pt-28">
        <BrandLabel tone="light" className="brand-enter" style={{ "--enter-delay": "0.05s" } as CSSProperties}>
          {eyebrow}
        </BrandLabel>
        <h1 id={id} className="brand-enter font-brand-ui mt-4 text-[clamp(2.25rem,1.4rem+2.8vw,4rem)] leading-[1] tracking-[-0.05em]" style={{ "--enter-delay": "0.12s" } as CSSProperties}>
          {title}
        </h1>
        <div className="brand-enter mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between" style={{ "--enter-delay": "0.2s" } as CSSProperties}>
          <p className="brand-body max-w-[36rem] text-[#c9d2d0]">{description}</p>
          <p className="font-brand-ui flex shrink-0 items-center gap-3 text-[0.8125rem] text-white/55">
            {LEGAL_DRAFT ? <span className="rounded-full bg-brand-jade/15 px-2.5 py-1 text-brand-jade">Draft for review</span> : null}
            Last updated {LEGAL_UPDATED}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Notice at the top of a draft legal page. */
export function DraftNotice() {
  if (!LEGAL_DRAFT) return null;
  return (
    <p className="font-brand-ui flex items-start gap-3 rounded-[1rem] bg-brand-white px-5 py-4 text-[0.875rem] leading-relaxed text-[#4a4f4e] ring-1 ring-brand-jade/40">
      <CircleDashed aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-forest" strokeWidth={2} />
      <span>
        <span className="font-medium text-brand-obsidian">Draft under review. </span>
        Some details are still being confirmed and are marked “To be confirmed”. This text has not yet been approved for publication.
      </span>
    </p>
  );
}

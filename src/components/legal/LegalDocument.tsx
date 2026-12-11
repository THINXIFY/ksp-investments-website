"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { ScrollTrigger } from "@/lib/gsap";
import { DraftNotice, ReviewNote, RichText } from "@/components/legal/LegalParts";
import type { LegalBlock, LegalDocumentData } from "@/data/legal";

const pad = (n: number) => String(n).padStart(2, "0");
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const RELATED = [
  { href: "/impressum", label: "Impressum" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
] as const;

function Block({ b }: { b: LegalBlock }) {
  if (b.type === "p")
    return (
      <p className="brand-body text-[#3d4241]">
        <RichText text={b.text} />
      </p>
    );
  if (b.type === "list")
    return (
      <ul className="space-y-2.5">
        {b.items.map((it) => (
          <li key={it} className="brand-body relative pl-6 text-[#3d4241]">
            <span aria-hidden className="absolute left-0 top-[0.72em] h-px w-3 bg-brand-jade" />
            <RichText text={it} />
          </li>
        ))}
      </ul>
    );
  if (b.type === "facts")
    return (
      <dl className="grid overflow-hidden rounded-[1rem] ring-1 ring-brand-obsidian/[0.08] sm:grid-cols-2">
        {b.rows.map(([k, v]) => (
          <div key={k} className="border-b border-brand-obsidian/[0.06] bg-brand-porcelain/60 px-4 py-3 sm:[&:nth-last-child(-n+2)]:border-b-0 [&:last-child]:border-b-0">
            <dt className="font-brand-ui text-xs text-[#6b706f]">{k}</dt>
            <dd className="font-brand-ui mt-0.5 text-[0.9375rem] text-brand-obsidian [overflow-wrap:anywhere]">{v}</dd>
          </div>
        ))}
      </dl>
    );
  return <ReviewNote text={b.text} />;
}

/**
 * Legal document layout: a sticky numbered contents list on desktop (the section being read is highlighted), a
 * collapsible "On this page" bar on smaller screens, and numbered sections at a comfortable reading width.
 */
export function LegalDocument({ doc }: { doc: LegalDocumentData }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(doc.sections[0].id);
  const [open, setOpen] = useState(false);
  useSectionReveal(root);

  useEffect(() => {
    const els = doc.sections.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [doc.sections]);

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    setOpen(false);
    setActive(id);
    history.replaceState(null, "", `#${id}`);
    // Scroll after the mobile list has collapsed, so the target is measured on the final layout. The collapse changes
    // the page height, and the ScrollTrigger refresh that follows interrupts a smooth scroll in flight: land again
    // after each refresh within a short window (deferred, as ScrollTrigger restores its position right after the event).
    const land = () => el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        land();
        el.focus({ preventScroll: true });
      }),
    );
    const again = () => window.setTimeout(land, 60);
    ScrollTrigger.addEventListener("refresh", again);
    window.setTimeout(() => ScrollTrigger.removeEventListener("refresh", again), 1800);
  };

  const activeIndex = doc.sections.findIndex((s) => s.id === active);
  const toc = (mobile: boolean) => (
    <ol className="space-y-0.5">
      {doc.sections.map((s, i) => {
        const on = s.id === active;
        return (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              onClick={(e) => go(e, s.id)}
              aria-current={on ? "location" : undefined}
              className={`font-brand-ui group relative flex items-baseline gap-3 rounded-lg py-2 pl-4 pr-2 text-[0.875rem] leading-snug transition-colors duration-300 ${on ? "text-brand-obsidian" : "text-[#6b706f] hover:text-brand-obsidian"} ${mobile ? "" : ""}`}
            >
              <span aria-hidden className={`absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full transition-colors duration-300 ${on ? "bg-brand-jade" : "bg-brand-obsidian/10 group-hover:bg-brand-obsidian/25"}`} />
              <span className={`text-xs tabular-nums ${on ? "text-brand-forest" : "text-[#a3a3a3]"}`}>{pad(i + 1)}</span>
              {s.title}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <div ref={root} className="relative bg-brand-white text-brand-obsidian">
      {/* Mobile and tablet: collapsible contents bar. */}
      <div className="sticky top-16 z-20 border-b border-brand-obsidian/[0.08] bg-brand-white/95 backdrop-blur-md lg:hidden">
        <div className="mx-auto max-w-[86rem] px-5 sm:px-8">
          <button type="button" aria-expanded={open} aria-controls="legal-toc-mobile" onClick={() => setOpen((o) => !o)} className="font-brand-ui flex min-h-14 w-full items-center justify-between gap-3 text-left text-sm">
            <span className="min-w-0 truncate">
              <span className="text-[#6b706f]">On this page: </span>
              <span className="text-brand-obsidian">
                {pad(activeIndex + 1)} {doc.sections[activeIndex]?.title}
              </span>
            </span>
            <ChevronDown aria-hidden className={`size-4 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`} strokeWidth={1.75} />
          </button>
          <nav id="legal-toc-mobile" aria-label="On this page" hidden={!open} className="max-h-[60vh] overflow-y-auto pb-4">
            {toc(true)}
          </nav>
        </div>
      </div>

      <div className="mx-auto grid max-w-[86rem] gap-12 px-5 pb-24 pt-10 sm:px-8 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-16 lg:px-12 lg:pb-28 lg:pt-14">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-28">
            <p className="font-brand-ui mb-3 pl-4 text-xs uppercase tracking-[0.14em] text-[#6b706f]">On this page</p>
            {toc(false)}
            <div className="mt-8 border-t border-brand-obsidian/[0.08] pl-4 pt-6">
              <p className="font-brand-ui text-xs uppercase tracking-[0.14em] text-[#6b706f]">Related</p>
              <ul className="mt-3 space-y-2">
                {RELATED.filter((r) => !r.href.includes(doc.slug === "privacy" ? "privacy" : "terms")).map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="font-brand-ui inline-flex items-center gap-1.5 text-sm text-brand-forest hover:text-brand-obsidian">
                      {r.label}
                      <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </aside>

        <article className="min-w-0 max-w-[46rem]">
          <DraftNotice />
          {doc.sections.map((s, i) => (
            <section key={s.id} id={s.id} tabIndex={-1} aria-labelledby={`${s.id}-h`} data-reveal-group className="outline-none scroll-mt-36 border-b border-brand-obsidian/[0.07] py-10 first-of-type:pt-10 last:border-b-0 lg:scroll-mt-28">
              <div data-anim data-reveal-item className="flex items-baseline gap-4">
                <span aria-hidden className="font-brand-ui text-sm tabular-nums text-brand-jade">{pad(i + 1)}</span>
                <h2 id={`${s.id}-h`} className="font-brand-ui text-[clamp(1.375rem,1.15rem+0.7vw,1.75rem)] leading-tight tracking-[-0.03em] outline-none">
                  {s.title}
                </h2>
              </div>
              <div data-anim data-reveal-item className="mt-5 space-y-4 lg:pl-9">
                {s.blocks.map((b, k) => (
                  <Block key={k} b={b} />
                ))}
              </div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}

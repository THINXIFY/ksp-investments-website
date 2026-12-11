"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Compass } from "lucide-react";
import { INVESTMENT_SECTORS, SECTOR_GROUPS, type SectorGroupId } from "@/data/investment-sectors";
import { SERVICE_AREAS } from "@/data/services";
import { SERVICE_CATEGORIES, SV_HERO_IMAGE } from "@/data/services-page";
import { categoryHref, sectorLink, serviceDeepLink, type MegaId } from "@/data/navigation";

/* Shared content (also used by the mobile navigation). */

/** The nine services in their three established categories (Services page, section 03). */
export const SERVICE_GROUPS = SERVICE_CATEGORIES.map((c) => ({
  id: c.id,
  title: c.title,
  services: c.services.map((s) => ({ slug: s.slug, title: SERVICE_AREAS.find((a) => a.slug === s.slug)?.title ?? s.slug })),
}));

export const sectorsOf = (g: SectorGroupId) => INVESTMENT_SECTORS.filter((s) => s.group === g);

const ORDER: MegaId[] = ["investments", "services"];

/** Staggered rise of the columns on a fresh open (none when switching between menus). */
const rise = (on: boolean, i: number): { className: string; style?: CSSProperties } =>
  on ? { className: "step-rise", style: { "--rise-delay": `${0.04 + i * 0.05}s` } as CSSProperties } : { className: "" };

const pill =
  "group/c inline-flex min-h-11 shrink-0 items-center gap-3 rounded-full bg-brand-white py-1.5 pl-5 pr-1.5 font-brand-ui text-sm font-medium text-brand-obsidian transition-colors duration-300 hover:bg-[#e6f2ee]";
const pillDot = "grid size-8 place-items-center rounded-full bg-brand-obsidian text-brand-jade transition-transform duration-500 ease-out-expo group-hover/c:rotate-45";

/* ------------------------------------------------------------------ */
/* Investments: dark, photographic category cards                      */
/* ------------------------------------------------------------------ */

function InvestmentsMenu({ onNavigate, stagger }: { onNavigate: () => void; stagger: boolean }) {
  return (
    <>
      <div className="grid grid-cols-4 gap-2.5 p-2.5">
        {SECTOR_GROUPS.map((g, i) => {
          const sectors = sectorsOf(g.id);
          const cover = sectors[0].image;
          const r = rise(stagger, i);
          return (
            <section key={g.id} className={`group/card overflow-hidden rounded-[1.25rem] bg-white/[0.03] ring-1 ring-inset ring-white/[0.06] ${r.className}`} style={r.style}>
              {/* Photographic header: opens the whole category. */}
              <Link href={categoryHref(g.id)} onClick={onNavigate} className="relative isolate flex h-[6.5rem] items-end justify-between gap-3 overflow-hidden px-4 pb-3.5 xl:h-28">
                <Image src={cover.src} alt="" fill sizes="(min-width: 1280px) 19rem, 15rem" quality={70} className="-z-20 object-cover transition-transform duration-700 ease-out-expo group-hover/card:scale-[1.06]" style={{ objectPosition: cover.position }} />
                <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,59,55,0.25)_0%,rgba(16,20,19,0.55)_45%,rgba(20,24,23,0.96)_100%)]" />
                <span className="min-w-0">
                  <span className="block font-brand-ui text-[0.9375rem] font-medium leading-tight text-brand-white xl:text-base">{g.filterLabel}</span>
                  <span className="mt-0.5 block font-brand-ui text-[0.75rem] text-brand-white/60">
                    {sectors.length} sectors
                  </span>
                </span>
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-brand-white ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-[background-color,color,transform] duration-500 ease-out-expo group-hover/card:rotate-45 group-hover/card:bg-brand-jade group-hover/card:text-brand-obsidian">
                  <ArrowUpRight strokeWidth={1.6} className="size-3.5" />
                </span>
              </Link>
              <ul className="px-2 pb-2.5 pt-2">
                {sectors.map((s) => (
                  <li key={s.slug}>
                    <Link
                      href={sectorLink(s.slug)}
                      onClick={onNavigate}
                      className="group/l flex min-h-10 items-center gap-2.5 rounded-xl px-2.5 py-1.5 font-brand-ui text-[0.8125rem] leading-snug text-brand-white/70 transition-[color,background-color] duration-300 hover:bg-white/[0.05] hover:text-brand-white focus-visible:bg-white/[0.05] focus-visible:text-brand-white xl:text-[0.875rem]"
                    >
                      <span aria-hidden className="h-px w-2 shrink-0 bg-white/20 transition-[width,background-color] duration-500 ease-out-expo group-hover/l:w-4 group-hover/l:bg-brand-jade group-focus-visible/l:w-4 group-focus-visible/l:bg-brand-jade" />
                      <span className="flex-1">{s.title}</span>
                      <ArrowUpRight aria-hidden strokeWidth={1.5} className="size-3.5 shrink-0 -translate-x-1 text-brand-jade opacity-0 transition-[opacity,transform] duration-300 group-hover/l:translate-x-0 group-hover/l:opacity-100 group-focus-visible/l:translate-x-0 group-focus-visible/l:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-6 border-t border-white/[0.06] bg-white/[0.02] px-6 py-3">
        <Link href="/investor-challenge" onClick={onNavigate} className="group/q inline-flex min-h-11 items-center gap-2 font-brand-ui text-[0.875rem] text-brand-white/60 transition-colors duration-300 hover:text-brand-white">
          Test your thinking: <span className="text-brand-white">Take the Investor Challenge</span>
          <ArrowRight aria-hidden strokeWidth={1.6} className="size-3.5 text-brand-jade transition-transform duration-300 group-hover/q:translate-x-0.5" />
        </Link>
        <Link href="/investments" onClick={onNavigate} className={pill}>
          Explore All Investments
          <span aria-hidden className={pillDot}>
            <ArrowUpRight strokeWidth={1.6} className="size-4" />
          </span>
        </Link>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Services: light, editorial columns with icon rows                   */
/* ------------------------------------------------------------------ */

function ServicesMenu({ onNavigate, stagger }: { onNavigate: () => void; stagger: boolean }) {
  const intro = rise(stagger, 0);
  return (
    <div className="grid grid-cols-[15.5rem_minmax(0,1fr)] text-brand-obsidian xl:grid-cols-[19rem_minmax(0,1fr)]">
      {/* Feature: photograph, short introduction and the main call to action. */}
      <Link href="/services" onClick={onNavigate} className={`group/f on-dark relative isolate m-2 flex flex-col justify-end overflow-hidden rounded-[1.25rem] p-6 text-brand-white ${intro.className}`} style={intro.style}>
        <Image src={SV_HERO_IMAGE.src} alt="" fill sizes="(min-width: 1280px) 19rem, 15.5rem" quality={72} className="-z-20 object-cover transition-transform duration-[1200ms] ease-out-expo group-hover/f:scale-[1.05]" style={{ objectPosition: SV_HERO_IMAGE.position }} />
        <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,59,55,0.2)_0%,rgba(16,24,23,0.55)_45%,rgba(14,22,21,0.95)_100%)]" />
        <span className="brand-label text-brand-jade">Business Expertise</span>
        <span className="mt-3 block font-brand-ui text-[1.375rem] leading-[1.15] tracking-[-0.025em] xl:text-[1.5rem]">Nine areas of expertise, three disciplines.</span>
        <span className="mt-5 inline-flex items-center gap-3 self-start whitespace-nowrap rounded-full bg-brand-white py-1.5 pl-4 pr-1.5 font-brand-ui text-[0.8125rem] font-medium xl:pl-5 xl:text-sm text-brand-obsidian transition-colors duration-300 group-hover/f:bg-[#e6f2ee]">
          Explore All Services
          <span aria-hidden className="grid size-8 place-items-center rounded-full bg-brand-obsidian text-brand-jade transition-transform duration-500 ease-out-expo group-hover/f:rotate-45">
            <ArrowUpRight strokeWidth={1.6} className="size-4" />
          </span>
        </span>
      </Link>

      <div className="flex min-w-0 flex-col px-6 pb-5 pt-7 xl:px-9">
        <div className="grid grid-cols-3 gap-6 xl:gap-10">
          {SERVICE_GROUPS.map((g, i) => {
            const r = rise(stagger, i + 1);
            return (
              <section key={g.id} aria-labelledby={`svc-${g.id}`} className={r.className} style={r.style}>
                <p aria-hidden className="font-brand-ui text-[0.75rem] tabular-nums text-brand-emerald">{String(i + 1).padStart(2, "0")}</p>
                <h3 id={`svc-${g.id}`} className="mt-1.5 font-brand-ui text-[0.9375rem] font-medium leading-tight tracking-[-0.01em] text-brand-obsidian xl:text-base">
                  {g.title}
                </h3>
                <ul className="mt-4 border-t border-brand-obsidian/[0.1]">
                  {g.services.map((s) => (
                    <li key={s.slug} className="border-b border-brand-obsidian/[0.06]">
                      <Link
                        href={serviceDeepLink(s.slug)}
                        onClick={onNavigate}
                        className="group/l relative flex min-h-[3.125rem] items-center justify-between gap-3 py-2 font-brand-ui text-[0.8125rem] leading-snug text-[#3d4241] transition-colors duration-300 hover:text-brand-obsidian focus-visible:text-brand-obsidian min-[1200px]:text-[0.875rem] xl:text-[0.9375rem]"
                      >
                        <span aria-hidden className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-brand-forest transition-transform duration-500 ease-out-expo group-hover/l:scale-x-100 group-focus-visible/l:scale-x-100" />
                        <span className="transition-transform duration-500 ease-out-expo group-hover/l:translate-x-1 group-focus-visible/l:translate-x-1">{s.title}</span>
                        <ArrowUpRight aria-hidden strokeWidth={1.5} className="size-4 shrink-0 -translate-x-1 text-brand-forest opacity-0 transition-[opacity,transform] duration-300 group-hover/l:translate-x-0 group-hover/l:opacity-100 group-focus-visible/l:translate-x-0 group-focus-visible/l:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <Link href="/service-navigator" onClick={onNavigate} className="group/q mt-auto inline-flex min-h-11 items-center gap-2.5 self-start pt-5 font-brand-ui text-[0.875rem] text-[#5f6564] transition-colors duration-300 hover:text-brand-obsidian">
          <Compass aria-hidden strokeWidth={1.5} className="size-4 text-brand-forest" />
          Not sure where to begin? <span className="font-medium text-brand-obsidian underline decoration-brand-jade decoration-1 underline-offset-[5px]">Try the Service Navigator</span>
          <ArrowRight aria-hidden strokeWidth={1.6} className="size-3.5 text-brand-forest transition-transform duration-300 group-hover/q:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

/** Each menu has its own surface: Investments dark and photographic, Services light and editorial. */
const MENUS: Record<MegaId, { label: string; surface: "dark" | "light"; render: (p: { onNavigate: () => void; stagger: boolean }) => ReactNode }> = {
  investments: { label: "Investments", surface: "dark", render: (p) => <InvestmentsMenu {...p} /> },
  services: { label: "Services", surface: "light", render: (p) => <ServicesMenu {...p} /> },
};

interface MegaPanelProps {
  mega: MegaId | null;
  onNavigate: () => void;
  /** Horizontal centre (viewport px) of the open menu's trigger, for the pointer notch. */
  anchor: (id: MegaId) => number | null;
}

/**
 * One floating dropdown panel for both menus. Its height eases between menus and the content slides in the direction
 * of travel; the last menu stays rendered while the panel closes.
 */
export function MegaPanel({ mega, onNavigate, anchor }: MegaPanelProps) {
  const open = mega !== null;
  const [view, setView] = useState<{ id: MegaId | null; dir: "rise" | "next" | "prev"; run: number; open: boolean }>({ id: mega, dir: "rise", run: 0, open: false });
  // Derived state: follow `mega`, remembering the direction of travel; keep the last menu rendered while closing.
  if (open && !view.open) setView({ id: mega, dir: "rise", run: view.run + 1, open: true });
  else if (open && mega !== view.id) setView({ ...view, id: mega, dir: view.id && ORDER.indexOf(mega) < ORDER.indexOf(view.id) ? "prev" : "next" });
  else if (!open && view.open) setView({ ...view, open: false });

  const shell = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [notch, setNotch] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = inner.current;
    // Nothing to measure while closed (avoids a forced layout during page start-up).
    if (!el || !view.id) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [view.id]);

  useLayoutEffect(() => {
    if (!mega || !shell.current) return;
    const x = anchor(mega);
    if (x != null) setNotch(x - shell.current.getBoundingClientRect().left);
  }, [mega, anchor]);

  const anim = view.dir === "next" ? "step-next" : view.dir === "prev" ? "step-prev" : "";
  const light = view.id ? MENUS[view.id].surface === "light" : false;

  return (
    <div
      ref={shell}
      id="mega-panel"
      role="region"
      aria-label={view.id ? `${MENUS[view.id].label} menu` : undefined}
      inert={!open}
      className={`absolute inset-x-1.5 top-full pt-3 sm:inset-x-4 lg:inset-x-3 xl:inset-x-7 transition-[opacity,translate,filter,visibility] duration-400 ease-out-expo motion-reduce:transition-none ${
        open ? "visible translate-y-0 opacity-100 blur-0" : "invisible -translate-y-2 opacity-0 blur-[3px]"
      }`}
    >
      {notch != null ? (
        <span
          aria-hidden
          className={`absolute top-[0.4375rem] size-3 -translate-x-1/2 rotate-45 rounded-[3px] ring-1 transition-[left,background-color] duration-500 ease-out-expo motion-reduce:transition-none ${light ? "ring-brand-obsidian/[0.06]" : "ring-white/[0.08]"}`}
          style={{ left: notch, backgroundColor: light ? "#f8f8f8" : "#171b1a" }}
        />
      ) : null}
      <div
        className={`relative overflow-hidden rounded-[1.5rem] shadow-[0_40px_80px_-35px_rgba(0,0,0,0.85)] ring-1 ring-inset transition-[height,background-color] duration-500 ease-out-expo motion-reduce:transition-none ${
          light ? "text-brand-obsidian ring-brand-obsidian/[0.06]" : "on-dark text-brand-white ring-white/[0.08]"
        }`}
        style={{ ...(height != null ? { height } : {}), backgroundColor: light ? "#f8f8f8" : "#151918" }}
      >
        {/* Soft deep-forest light on the dark surface. */}
        <div aria-hidden className={`pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_18rem_at_0%_0%,rgba(0,59,55,0.5),transparent_70%)] transition-opacity duration-500 ${light ? "opacity-0" : "opacity-100"}`} />
        <div ref={inner} className="relative max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain">
          {view.id ? (
            <div key={`${view.id}-${view.run}`} className={anim}>
              {MENUS[view.id].render({ onNavigate, stagger: view.dir === "rise" })}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

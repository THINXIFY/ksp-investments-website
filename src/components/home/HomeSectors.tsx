"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { INVESTMENT_SECTORS, SECTOR_GROUPS } from "@/data/investment-sectors";
import { sectorLink } from "@/data/navigation";
import { HOME_SECTOR_COPY } from "@/data/home-content";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { gsap } from "@/lib/gsap";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";

const pad = (n: number) => String(n).padStart(2, "0");
const groupLabel = (id: string) => SECTOR_GROUPS.find((g) => g.id === id)?.filterLabel ?? "";
const TOTAL = INVESTMENT_SECTORS.length;
const FADE_MS = 1100;

/**
 * Section 04: interactive editorial sector directory. A numbered list on the left drives a large photographic canvas
 * on the right (cinematic crossfade, slow settle, the active number set into the image). Phones get a chip rail.
 */
export function HomeSectors() {
  const root = useRef<HTMLElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");

  useSectionReveal(root, (el, desktop) => {
    // Directory rows are dealt in one after another, each settling from a slight angle.
    if (desktop)
      gsap.from(el.querySelectorAll("[data-sector-row]"), {
      x: -36,
      rotate: -2.5,
      opacity: 0,
      transformOrigin: "0% 50%",
      duration: 0.9,
      ease: "expo.out",
      stagger: 0.05,
      scrollTrigger: { trigger: el.querySelector("[data-sector-tilt]"), start: "top 80%", once: true },
    });
    // The photographic canvas arrives tilted back in 3D and levels out as it reaches the reading position.
    const tilt = el.querySelector("[data-sector-tilt]");
    if (tilt)
      gsap.fromTo(
        tilt,
        { rotateX: desktop ? 14 : 8, y: desktop ? 70 : 30, transformPerspective: 1600, transformOrigin: "50% 100%" },
        { rotateX: 0, y: 0, ease: "none", scrollTrigger: { trigger: tilt, start: "top 98%", end: "top 40%", scrub: 0.7 } },
      );
  });
  useEffect(() => () => clearTimeout(timer.current), []);

  const select = (i: number) => {
    if (i === active) return;
    clearTimeout(timer.current);
    setPrev(active);
    setActive(i);
    timer.current = setTimeout(() => setPrev(null), FADE_MS);
    chipRefs.current[i]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };

  // Up/Down (and Home/End) move through the directory and select, like a listbox.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number, refs: typeof rowRefs) => {
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: TOTAL - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + TOTAL) % TOTAL;
    select(n);
    refs.current[n]?.focus();
  };

  const s = INVESTMENT_SECTORS[active];

  return (
    <section id="sectors" ref={root} aria-labelledby="sectors-heading" className="relative bg-brand-porcelain pb-28 pt-24 text-brand-obsidian sm:pb-32 lg:pb-36 lg:pt-28">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <BrandLabel data-anim data-reveal>
              Where We Focus
            </BrandLabel>
            <h2 id="sectors-heading" data-anim data-reveal data-lines className="mt-5 font-brand-ui text-[clamp(2.25rem,1.2rem+3.4vw,4.5rem)] font-normal leading-[1.02] tracking-[-0.045em] [text-wrap:balance]">
              Diverse Industries.
              <span className="block text-brand-emerald/60">A Clear Investment Focus.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[26rem] text-[#4a4f4e] lg:col-span-4 lg:justify-self-end lg:pb-3">
            From essential industries to emerging technologies, we explore businesses that contribute to economic activity, innovation and future growth.
          </p>
        </div>

        {/* Phones and tablets: a compact chip rail above the canvas. */}
        <div className="mt-10 lg:hidden">
          <div role="group" aria-label="Investment sectors" className="brand-snap -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8">
            {INVESTMENT_SECTORS.map((x, i) => (
              <button data-nav-sound
                key={x.slug}
                ref={(n) => {
                  chipRefs.current[i] = n;
                }}
                type="button"
                aria-pressed={i === active}
                onClick={() => select(i)}
                onKeyDown={(e) => onKeyDown(e, i, chipRefs)}
                className={`font-brand-ui inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm transition-colors duration-300 ${
                  i === active ? "bg-brand-obsidian text-brand-white" : "bg-brand-white text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/10"
                }`}
              >
                <span className={`tabular-nums ${i === active ? "text-brand-jade" : "text-brand-emerald"}`}>{pad(i + 1)}</span>
                {x.title}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          {/* Directory (desktop). */}
          <div data-anim data-reveal className="hidden lg:block">
            <div role="group" aria-label="Investment sectors" className="relative">
              {/* Sliding selection indicator. */}
              <span aria-hidden className="absolute left-0 top-0 h-11 w-full rounded-xl bg-brand-white shadow-[0_12px_30px_-20px_rgba(24,24,24,0.35)] ring-1 ring-inset ring-brand-obsidian/[0.06] transition-transform duration-500 ease-out-expo motion-reduce:transition-none" style={{ transform: `translateY(${active * 2.75}rem)` }} />
              <span aria-hidden className="absolute left-0 top-0 h-11 w-[3px] rounded-full bg-brand-jade transition-transform duration-500 ease-out-expo motion-reduce:transition-none" style={{ transform: `translateY(${active * 2.75}rem) scaleY(0.55)` }} />
              <ul>
                {INVESTMENT_SECTORS.map((x, i) => {
                  const on = i === active;
                  return (
                    <li key={x.slug} data-sector-row>
                      <button data-nav-sound
                        ref={(n) => {
                          rowRefs.current[i] = n;
                        }}
                        type="button"
                        aria-pressed={on}
                        onClick={() => select(i)}
                        onPointerEnter={(e) => canHover && e.pointerType === "mouse" && select(i)}
                        onKeyDown={(e) => onKeyDown(e, i, rowRefs)}
                        className="group relative flex h-11 w-full items-center gap-5 rounded-xl px-4 text-left outline-offset-0"
                      >
                        <span className={`font-brand-ui w-6 text-xs tabular-nums transition-colors duration-300 ${on ? "text-brand-jade" : "text-brand-obsidian/65"}`}>{pad(i + 1)}</span>
                        <span className={`font-brand-ui flex-1 text-[0.9375rem] tracking-[-0.01em] transition-[color,transform] duration-500 ease-out-expo ${on ? "translate-x-1 text-brand-obsidian" : "text-brand-obsidian/60 group-hover:text-brand-obsidian"}`}>{x.title}</span>
                        <span className={`font-brand-ui text-[0.6875rem] transition-opacity duration-300 ${on ? "text-brand-emerald opacity-100" : "text-brand-obsidian/65 opacity-0 group-hover:opacity-100"}`}>{groupLabel(x.group)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Photographic canvas. */}
          <div data-sector-tilt className="relative">
            <div data-fx="clip" aria-live="polite" aria-atomic="true" className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[38.5rem]">
              {INVESTMENT_SECTORS.map((x, i) => {
                const on = i === active;
                if (!on && i !== prev) return null;
                return (
                  <div key={x.slug} className={`absolute inset-0 ${on ? "z-10 animate-[brand-fade_1.1s_cubic-bezier(0.22,0.61,0.36,1)_both] motion-reduce:animate-none" : "z-0"}`}>
                    <div className={`absolute inset-0 ${on ? "animate-[sector-settle_2.4s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none" : ""}`}>
                      <Image src={x.image.src} alt={on ? x.image.alt : ""} fill sizes="(min-width: 1024px) 56vw, 100vw" quality={80} className="object-cover saturate-[0.9]" style={{ objectPosition: x.image.position }} />
                    </div>
                  </div>
                );
              })}
              <div aria-hidden className="absolute inset-0 z-20 bg-[linear-gradient(180deg,rgba(16,16,16,0.25)_0%,transparent_26%,rgba(8,16,15,0.35)_42%,rgba(8,16,15,0.92)_100%)] lg:bg-[linear-gradient(180deg,rgba(16,16,16,0.25)_0%,transparent_30%,transparent_45%,rgba(8,16,15,0.88)_100%)]" />
              {/* Active number set into the photograph. */}
              <span key={active} aria-hidden className="pointer-events-none absolute right-6 top-3 z-20 animate-[brand-rise_1s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[clamp(5rem,3rem+7vw,10rem)] font-light leading-none tracking-[-0.06em] text-white/[0.32] motion-reduce:animate-none sm:right-8 sm:top-5">
                {pad(active + 1)}
              </span>
              <div key={`c${active}`} className="absolute inset-x-0 bottom-0 z-30 p-6 pb-24 text-brand-white sm:p-8 sm:pb-24 lg:p-10 lg:pb-24">
                <p className="brand-label animate-[brand-rise_0.9s_0.1s_cubic-bezier(0.16,1,0.3,1)_both] text-brand-jade motion-reduce:animate-none">{groupLabel(s.group)}</p>
                <h3 className="mt-3 max-w-[18ch] animate-[brand-rise_0.9s_0.18s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] font-normal leading-[1.05] tracking-[-0.035em] motion-reduce:animate-none">{s.title}</h3>
                <p className="brand-body mt-3 max-w-[30rem] animate-[brand-rise_0.9s_0.26s_cubic-bezier(0.16,1,0.3,1)_both] text-[#d5dcda] motion-reduce:animate-none">{HOME_SECTOR_COPY[s.slug] ?? s.description}</p>
              </div>
            </div>
            {/* Stepped porcelain notch holding the exploration link. */}
            <div className="absolute bottom-0 left-0 z-40">
              <div className="rounded-tr-[1.75rem] bg-brand-porcelain pr-3 pt-3">
                <Link href={sectorLink(s.slug)} className="group/x font-brand-ui inline-flex min-h-12 items-center gap-3 rounded-full bg-brand-obsidian py-1.5 pl-5 pr-1.5 text-sm font-medium text-brand-white transition-colors duration-300 hover:bg-brand-forest">
                  <span>Explore<span aria-hidden className="sm:hidden"> sector</span><span className="max-sm:sr-only"> {s.title}</span></span>
                  <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand-jade text-brand-obsidian">
                    <ArrowUpRight strokeWidth={1.6} className="size-4 transition-transform duration-300 group-hover/x:rotate-45" />
                  </span>
                </Link>
              </div>
              <span aria-hidden className="absolute bottom-full left-0 size-6" style={{ background: "radial-gradient(circle at 100% 0, transparent calc(1.5rem - 0.5px), var(--color-brand-porcelain) 1.5rem)" }} />
              <span aria-hidden className="absolute bottom-0 left-full size-6" style={{ background: "radial-gradient(circle at 100% 0, transparent calc(1.5rem - 0.5px), var(--color-brand-porcelain) 1.5rem)" }} />
            </div>
          </div>
        </div>

        <div data-anim data-reveal className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-brand-obsidian/10 pt-8 sm:flex-row sm:items-center lg:mt-14">
          <p className="font-brand-ui text-sm text-[#5d6362]">
            {TOTAL} areas of investment interest across {SECTOR_GROUPS.length} categories, not a list of current holdings.
          </p>
          <PillButton href="/investments" variant="dark">
            Discover All Industries
          </PillButton>
        </div>
      </div>

      <StepEdge color="var(--color-brand-petrol)" side="right" width="36%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-petrol)" side="right" width="52%" height={2.25} className="md:hidden" />
    </section>
  );
}

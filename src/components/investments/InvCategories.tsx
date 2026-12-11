"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { StepEdge } from "@/components/brand/StepEdge";
import { CATEGORIES } from "@/data/investments";
import { INVESTMENT_SECTORS } from "@/data/investment-sectors";
import { requestSectorFilter } from "@/components/investments/sector-filter";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 03 Investment Categories: a dark cinematic showcase. Four selectors on the left; on the right a large photograph
 * that wipes in from the bottom for each category, with its description, sector count and sector names. The CTA
 * filters the directory below to that category and scrolls to it.
 */
export function InvCategories() {
  const root = useRef<HTMLElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActiveState] = useState(0);
  // The previous photograph stays fully visible underneath while the new one wipes in over it.
  const [prev, setPrev] = useState<number | null>(null);
  useSectionReveal(root, (el, desktop) => {
    // The photographic stage grows into place as the section scrolls in.
    const stage = el.querySelector("[data-cat-stage]");
    gsap.fromTo(stage, { scale: desktop ? 0.88 : 0.94, y: desktop ? 70 : 30 }, { scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top 15%", scrub: 0.7 } });
  });

  const setActive = (i: number) => {
    if (i === active) return;
    setPrev(active);
    setActiveState(i);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: CATEGORIES.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + CATEGORIES.length) % CATEGORIES.length;
    setActive(n);
    btns.current[n]?.focus();
  };

  const c = CATEGORIES[active];
  const sectors = INVESTMENT_SECTORS.filter((s) => s.group === c.id);

  const explore = () => {
    requestSectorFilter(c.id);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // After the directory re-renders, land its heading just below the fixed header (explicit offset; margins stack).
    const land = () => {
      const el = document.getElementById("sectors");
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: reduce ? "auto" : "smooth" });
    };
    requestAnimationFrame(() => requestAnimationFrame(land));
    // The filtered grid changes the page height, and ScrollTrigger refreshes that follow interrupt a smooth scroll in
    // flight: land again after each one within a short window (deferred: ScrollTrigger restores its scroll position
    // right after the refresh event).
    const again = () => window.setTimeout(land, 60);
    ScrollTrigger.addEventListener("refresh", again);
    window.setTimeout(() => ScrollTrigger.removeEventListener("refresh", again), 1800);
  };

  return (
    <section id="investment-categories" ref={root} aria-labelledby="inv-cat-heading" className="on-dark relative isolate overflow-hidden bg-brand-obsidian pb-28 pt-24 text-brand-white sm:pb-32 lg:pb-36 lg:pt-28">
      <StepEdge color="var(--color-brand-white)" side="left" width="42%" height={3.5} className="bottom-auto! -top-px! hidden rotate-180 md:flex" />
      <StepEdge color="var(--color-brand-white)" side="left" width="52%" height={2.25} className="bottom-auto! -top-px! flex rotate-180 md:hidden" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-[12%] top-[20%] aspect-square w-[42%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.6),transparent)] blur-2xl" />
        <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:7rem_100%]" />
      </div>

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Header and selectors. */}
          <div className="lg:col-span-5 xl:col-span-6">
            <BrandLabel tone="light" data-anim data-reveal>
              Our Investment Universe
            </BrandLabel>
            <h2 id="inv-cat-heading" data-anim data-reveal className="brand-h2 mt-5">
              Different Industries.
              <span className="block text-brand-jade/70">A Shared Focus on Value.</span>
            </h2>
            <p data-anim data-reveal className="brand-body mt-6 max-w-[28rem] text-[#c9d2d0]">
              Four complementary investment categories bring together traditional industries and evolving commercial opportunities.
            </p>

            <div role="group" aria-label="Investment categories" data-reveal-group className="mt-10">
              {CATEGORIES.map((x, i) => {
                const on = i === active;
                const count = INVESTMENT_SECTORS.filter((s) => s.group === x.id).length;
                return (
                  <button data-nav-sound
                    key={x.id}
                    ref={(n) => {
                      btns.current[i] = n;
                    }}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(i)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    data-anim
                    data-reveal-item
                    className="group relative flex w-full items-center gap-5 py-4 text-left sm:py-5"
                  >
                    <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-white/10" />
                    <span aria-hidden className={`absolute left-0 top-0 h-px bg-brand-jade transition-[width] duration-700 ease-out-expo ${on ? "w-full" : "w-0 group-hover:w-12"}`} />
                    <span className={`font-brand-ui w-6 text-xs tabular-nums transition-colors ${on ? "text-brand-jade" : "text-white/35"}`}>{pad(i + 1)}</span>
                    <span className={`flex-1 font-brand-ui text-[1.125rem] tracking-[-0.02em] transition-colors duration-300 sm:text-[1.25rem] ${on ? "text-brand-white" : "text-white/50 group-hover:text-white/85"}`}>{x.title}</span>
                    <span className={`font-brand-ui rounded-full px-2.5 py-0.5 text-xs tabular-nums transition-colors duration-300 ${on ? "bg-brand-jade/15 text-brand-jade" : "bg-white/[0.05] text-white/40"}`}>{pad(count)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photographic composition. */}
          <div data-cat-stage className="relative origin-center lg:col-span-7 xl:col-span-6">
            <div className="relative h-[24rem] overflow-hidden rounded-[2rem] bg-brand-carbon sm:h-[30rem] lg:h-full lg:min-h-[36rem]">
              {CATEGORIES.map((x, i) => (
                <div
                  key={x.id}
                  aria-hidden={i !== active}
                  className="absolute inset-0 transition-[clip-path] duration-[1100ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
                  style={{ clipPath: i === active || i === prev ? "inset(0 0 0 0)" : "inset(100% 0 0 0)", zIndex: i === active ? 2 : i === prev ? 1 : 0 }}
                >
                  <div className={`absolute inset-0 transition-transform duration-[1600ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100" : "scale-[1.08]"}`}>
                    <Image src={x.image.src} alt={i === active ? x.image.alt : ""} fill sizes="(min-width: 1024px) 55vw, 100vw" quality={80} className="object-cover" style={{ objectPosition: x.image.position }} />
                  </div>
                </div>
              ))}
              <div className="absolute inset-0 z-[3] bg-[linear-gradient(180deg,rgba(16,16,16,0.1)_25%,rgba(16,16,16,0.82)_100%)]" />

              <div key={c.id} className="absolute inset-x-0 bottom-0 z-[4] p-6 sm:p-8 lg:p-10" aria-live="polite">
                <div className="flex items-end justify-between gap-6">
                  <div className="max-w-[26rem] animate-[brand-rise_0.8s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none">
                    <p className="font-brand-ui text-sm text-brand-jade">Category {pad(active + 1)}</p>
                    <h3 className="mt-2 font-brand-ui text-[1.75rem] leading-[1.05] tracking-[-0.035em] sm:text-[2.25rem]">{c.title}</h3>
                    <p className="brand-body mt-3 text-[0.9375rem] text-[#d5dcda]">{c.text}</p>
                  </div>
                  <p className="hidden shrink-0 text-right sm:block">
                    <span className="block font-brand-ui text-[3.5rem] font-light leading-none tracking-[-0.05em] tabular-nums lg:text-[4.5rem]">{pad(sectors.length)}</span>
                    <span className="font-brand-ui text-xs text-brand-silver">sectors</span>
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/12 pt-5">
                  {sectors.map((s, i) => (
                    <span key={s.slug} className="font-brand-ui animate-[brand-rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both] rounded-full bg-white/[0.07] px-3 py-1 text-xs text-[#d5dcda] ring-1 ring-inset ring-white/10 backdrop-blur-md motion-reduce:animate-none" style={{ animationDelay: `${0.1 + i * 0.05}s` }}>
                      {s.title}
                    </span>
                  ))}
                  <button type="button" onClick={explore} className="group font-brand-ui ml-auto inline-flex min-h-10 items-center gap-2.5 rounded-full bg-brand-white py-1 pl-4 pr-1 text-sm text-brand-obsidian transition-colors hover:bg-[#eef5f2] max-sm:mt-2 max-sm:ml-0">
                    View {sectors.length} sectors
                    <span className="grid size-8 place-items-center rounded-full bg-brand-obsidian text-brand-white">
                      <ArrowDown aria-hidden strokeWidth={1.6} className="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <StepEdge color="var(--color-brand-porcelain)" side="right" width="40%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="right" width="56%" height={2.25} className="md:hidden" />
    </section>
  );
}

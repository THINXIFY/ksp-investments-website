"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { MoveHorizontal } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";
import { DotGlobe, type GlobeMode } from "@/components/brand/DotGlobe";
import { ScrollTrigger } from "@/lib/gsap";

/** Three lenses on the outlook. Descriptive only: no locations, coverage or volumes are implied. */
const LENSES: { mode: GlobeMode; title: string; text: string }[] = [
  { mode: "markets", title: "International Markets", text: "Understanding business potential across different economic environments." },
  { mode: "industries", title: "Industry Transformation", text: "Recognising how innovation and changing demand reshape industries." },
  { mode: "connections", title: "Global Connections", text: "Exploring how capital, commerce and ideas move across borders." },
];

/** Illustrative great-circle arcs between broad regions, drawn only for the "connections" lens. */
const ARCS: [number, number][][] = [
  [[48, 10], [24, 54]],
  [[48, 10], [40, -80]],
  [[24, 54], [10, 105]],
  [[10, 105], [36, 138]],
  [[48, 10], [-15, -50]],
  [[24, 54], [-5, 25]],
];

/** The company's registered country, which the globe turns to face as the section scrolls in. */
const HOME = { lat: 35.9, lon: 14.4, label: "Malta" };

const INTERVAL_MS = 6000;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Section 08: an interactive outlook. Three lenses cycle on their own (pausing on hover, focus or when off screen) and
 * each changes what the globe shows: pulsing signals, orbital rings or connecting arcs. Visitors can drag the globe.
 */
export function HomeGlobal() {
  const root = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  // Scroll-linked turn: the globe swings round to face Malta while the section scrolls into view (1 = at rest).
  const turn = useRef(1);
  useSectionReveal(root, (el) => {
    const stage = el.querySelector("[data-globe-stage]");
    turn.current = 0;
    const st = ScrollTrigger.create({
      trigger: stage ?? el,
      start: "top bottom",
      end: "center 55%",
      onUpdate: (self) => {
        turn.current = self.progress;
      },
    });
    turn.current = st.progress;
    return () => {
      turn.current = 1;
    };
  });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const paused = hold || !visible;
  const go = (i: number) => setActive((i + LENSES.length) % LENSES.length);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: LENSES.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + LENSES.length) % LENSES.length;
    go(n);
    tabRefs.current[n]?.focus();
  };

  const lens = LENSES[active];

  return (
    <section id="global-perspective" ref={root} aria-labelledby="global-heading" className="on-dark relative isolate overflow-hidden bg-brand-obsidian pb-28 pt-20 text-brand-white sm:pb-32 lg:pb-36 lg:pt-24">
      <div aria-hidden className="pointer-events-none absolute -right-[10%] top-[5%] -z-20 aspect-square w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.55),transparent)] blur-2xl" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 opacity-60 [background-image:linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:7rem_100%] [mask-image:linear-gradient(180deg,transparent,#000_30%,#000_70%,transparent)]" />

      <div className="relative mx-auto grid max-w-[86rem] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-12">
        {/* Globe stage. */}
        <div data-fx="grow" data-globe-stage className="relative order-first h-[23rem] sm:h-[30rem] lg:order-last lg:col-span-7 lg:-mr-12 lg:h-[44rem]">
          <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute left-1/2 top-1/2 aspect-square h-[94%] w-auto -translate-x-1/2 -translate-y-1/2 text-brand-jade">
            <circle cx="50" cy="50" r="49.5" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.15" strokeDasharray="0.4 1.6" />
            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="0.12" />
          </svg>
          <DotGlobe arcs={ARCS} mode={lens.mode} focus={HOME} turn={turn} draggable interactive scale={0.4} cx={0.5} />
          <p className="font-brand-ui pointer-events-none absolute right-0 top-0 inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1.5 text-xs text-brand-silver ring-1 ring-inset ring-white/10 backdrop-blur-md sm:right-6 sm:top-6">
            <MoveHorizontal aria-hidden strokeWidth={1.5} className="size-3.5 text-brand-jade" />
            Drag to Explore
          </p>
          <div aria-hidden className="font-brand-ui pointer-events-none absolute bottom-0 left-0 sm:bottom-8 sm:left-6">
            <p className="text-xs tabular-nums text-brand-jade">
              {pad(active + 1)} <span className="text-brand-silver/60">/ {pad(LENSES.length)}</span>
            </p>
            <p key={active} className="mt-1 animate-[brand-rise_0.8s_cubic-bezier(0.16,1,0.3,1)_both] text-[1.375rem] tracking-[-0.03em] motion-reduce:animate-none sm:text-2xl">
              {lens.title}
            </p>
          </div>
        </div>

        {/* Copy and lenses. */}
        <div className="lg:col-span-5">
          <BrandLabel tone="light" data-anim data-reveal>
            Global Outlook
          </BrandLabel>
          <h2 id="global-heading" data-anim data-reveal data-lines className="mt-5 font-brand-ui text-[clamp(2.5rem,1.6rem+2.6vw,3.75rem)] font-normal leading-[0.98] tracking-[-0.05em]">
            One World.
            <span className="brand-gradient-text block pb-[0.06em]">Many Perspectives.</span>
          </h2>
          <p data-anim data-reveal className="brand-body mt-6 max-w-[26rem] text-brand-silver">
            Understanding business through the markets, industries and economic forces that connect the world.
          </p>

          <div
            data-anim
            data-reveal
            role="group"
            aria-label="Global outlook lenses"
            className="mt-9 border-t border-white/10"
            onPointerEnter={() => setHold(true)}
            onPointerLeave={() => setHold(false)}
            onFocus={() => setHold(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
            }}
          >
            {LENSES.map((l, i) => {
              const on = i === active;
              return (
                <button data-nav-sound
                  key={l.mode}
                  ref={(n) => {
                    tabRefs.current[i] = n;
                  }}
                  type="button"
                  aria-pressed={on}
                  onClick={() => go(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className="group relative block w-full border-b border-white/10 py-5 text-left"
                >
                  <span aria-hidden className="absolute inset-x-0 -bottom-px h-px overflow-hidden">
                    {on ? (
                      <span
                        className="hero-progress-fill absolute inset-0 bg-brand-jade"
                        style={{ "--hero-duration": `${INTERVAL_MS}ms`, animationPlayState: paused ? "paused" : "running" } as CSSProperties}
                        onAnimationEnd={(e) => {
                          if (e.animationName === "hero-progress") go(active + 1);
                        }}
                      />
                    ) : null}
                  </span>
                  <span className="flex items-baseline gap-5">
                    <span className={`font-brand-ui text-sm tabular-nums transition-colors duration-500 ${on ? "text-brand-jade" : "text-brand-silver/50"}`}>{pad(i + 1)}</span>
                    <span className="flex-1">
                      <span className={`block font-brand-ui text-[1.25rem] tracking-[-0.025em] transition-colors duration-500 sm:text-[1.375rem] ${on ? "text-brand-white" : "text-brand-white/45 group-hover:text-brand-white/80"}`}>{l.title}</span>
                      <span className={`grid transition-[grid-template-rows,opacity] duration-700 ease-out-expo motion-reduce:transition-none ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                        <span className="overflow-hidden">
                          <span className="brand-body block pt-1.5 text-[0.9375rem] text-brand-silver">{l.text}</span>
                        </span>
                      </span>
                    </span>
                    <span aria-hidden className={`size-2 shrink-0 self-center rounded-full transition-[background-color,box-shadow] duration-500 ${on ? "bg-brand-jade shadow-[0_0_0_5px_rgba(112,187,165,0.18)]" : "bg-white/15"}`} />
                  </span>
                </button>
              );
            })}
          </div>

          <div data-anim data-reveal className="mt-9">
            <PillButton href="/about" variant="white">
              Explore Our Global Outlook
            </PillButton>
          </div>
        </div>
      </div>

      <StepEdge color="var(--color-brand-porcelain)" side="left" width="40%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="56%" height={2.25} className="md:hidden" />
    </section>
  );
}

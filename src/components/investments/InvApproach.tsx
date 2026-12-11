"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ScrollTrigger } from "@/lib/gsap";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { STAGES } from "@/data/investments";

const pad = (n: number) => String(n).padStart(2, "0");
const N = STAGES.length;
const LAST = N - 1;
/** Scroll distance per stage while pinned, as a share of the viewport height. */
const PER_STAGE = 0.55;

/**
 * 08 Investment Approach. Desktop (motion allowed): the section pins and scrolling opens one stage after another; the
 * jade process line fills continuously, the photograph and description change at each stage and the scroll snaps to
 * stages. Clicking a stage scrolls to it. Without motion (or below 1024px wide), stages are chosen by click on desktop
 * and shown as a stacked sequence of cards on smaller screens.
 */
export function InvApproach() {
  const root = useRef<HTMLElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const fill = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useSectionReveal(root, (el, desktop) => {
    if (!desktop) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * PER_STAGE * LAST)}`,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      // Settle on a stage rather than between two.
      snap: { snapTo: 1 / LAST, duration: { min: 0.25, max: 0.6 }, delay: 0.08, ease: "power2.inOut" },
      onUpdate: (self) => {
        if (fill.current) fill.current.style.width = `${self.progress * 100}%`;
        setActive(Math.min(LAST, Math.round(self.progress * LAST)));
      },
    });
    trigger.current = st;
    return () => {
      trigger.current = null;
      if (fill.current) fill.current.style.width = "";
    };
  }, { eager: true });

  const go = (i: number) => {
    const n = Math.max(0, Math.min(LAST, i));
    const st = trigger.current;
    if (st) {
      // Pinned: move the page to that stage's scroll position; onUpdate selects it.
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: st.start + ((st.end - st.start) * n) / LAST, behavior: reduce ? "auto" : "smooth" });
    } else setActive(n);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: LAST };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = Math.max(0, Math.min(LAST, map[e.key]));
    go(n);
    btns.current[n]?.focus();
  };
  const s = STAGES[active];

  return (
    <section id="approach" ref={root} aria-labelledby="inv-approach-heading" className="relative bg-brand-white pb-28 pt-20 text-brand-obsidian sm:pb-32 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:pb-16 lg:pt-24 [@media(max-height:820px)]:lg:pb-6 [@media(max-height:820px)]:lg:pt-[4.5rem]">
      <div className="mx-auto w-full max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Our Process
            </BrandLabel>
            <h2 id="inv-approach-heading" data-anim data-reveal className="brand-h2 mt-5 [@media(max-height:820px)]:lg:mt-3">
              From Initial Insight
              <span className="block text-brand-emerald/60">to Considered Decisions.</span>
            </h2>
          </div>
          <div data-anim data-reveal className="lg:col-span-5 lg:justify-self-end lg:pb-2">
            <p className="brand-body max-w-[28rem] text-[#4a4f4e]">A structured approach to understanding opportunities, evaluating businesses and considering potential investment participation.</p>
            <div className="mt-6 flex flex-wrap gap-3 [@media(max-height:820px)]:lg:mt-4">
              <PillButton href="/contact?type=investment#enquiry-form" variant="dark" size="sm">
                Discuss an Opportunity
              </PillButton>
              <PillButton href="/services" variant="outline-dark" size="sm">
                Explore Our Expertise
              </PillButton>
            </div>
          </div>
        </div>

        {/* Desktop: process line and stage panel. */}
        <div className="hidden lg:block">
          <div className="relative mt-10 xl:mt-12 [@media(max-height:820px)]:lg:mt-6">
            <div aria-hidden className="absolute left-[10%] right-[10%] top-[1.375rem] h-px bg-brand-obsidian/12">
              {/* Width follows the scroll while pinned; otherwise it follows the selected stage. */}
              <div ref={fill} className="h-full bg-brand-jade transition-[width] duration-300 ease-out" style={{ width: `${(active / LAST) * 100}%` }} />
            </div>
            <div role="group" aria-label="Process stages" className="relative grid grid-cols-5">
              {STAGES.map((x, i) => {
                const on = i === active;
                const done = i < active;
                return (
                  <button data-nav-sound
                    key={x.title}
                    ref={(n) => {
                      btns.current[i] = n;
                    }}
                    type="button"
                    aria-pressed={on}
                    onClick={() => go(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className="group flex flex-col items-center gap-3 text-center"
                  >
                    <span
                      className={`font-brand-ui grid size-11 place-items-center rounded-full text-sm tabular-nums transition-[background-color,color,box-shadow,transform] duration-500 ${
                        on ? "scale-110 bg-brand-obsidian text-brand-white shadow-[0_0_0_7px_rgba(112,187,165,0.22)]" : done ? "bg-brand-jade text-brand-obsidian" : "bg-brand-white text-brand-obsidian/65 ring-1 ring-inset ring-brand-obsidian/15 group-hover:ring-brand-obsidian/40"
                      }`}
                    >
                      {pad(i + 1)}
                    </span>
                    <span className={`font-brand-ui text-base tracking-[-0.01em] transition-colors duration-300 ${on ? "text-brand-obsidian" : "text-brand-obsidian/65 group-hover:text-brand-obsidian/80"}`}>{x.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid overflow-hidden rounded-[2rem] bg-brand-porcelain ring-1 ring-brand-obsidian/[0.06] lg:grid-cols-12 xl:mt-10 [@media(max-height:820px)]:lg:mt-5">
            <div className="relative h-[min(26rem,calc(100vh-33rem))] min-h-[11rem] overflow-hidden lg:col-span-7 [@media(max-height:820px)]:h-auto">
              {STAGES.map((x, i) => (
                <div
                  key={x.title}
                  aria-hidden={i !== active}
                  className="absolute inset-0 transition-[clip-path] duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
                  style={{ clipPath: i <= active ? "inset(0 0 0 0)" : "inset(0 0 0 100%)", zIndex: i }}
                >
                  <div className={`absolute inset-0 transition-transform duration-[1400ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100" : "scale-[1.08]"}`}>
                    <Image src={x.image.src} alt={i === active ? x.image.alt : ""} fill sizes="55vw" quality={78} className="object-cover" style={{ objectPosition: x.image.position }} />
                  </div>
                </div>
              ))}
              <span className="font-brand-ui absolute bottom-5 left-5 z-10 rounded-full bg-[rgba(16,16,16,0.45)] px-3 py-1 text-xs text-brand-white ring-1 ring-inset ring-white/15 backdrop-blur-md">
                Stage {pad(active + 1)} &middot; {s.title}
              </span>
            </div>
            <div className="flex flex-col justify-between p-8 lg:col-span-5 xl:p-10 [@media(max-height:820px)]:lg:p-6">
              <div key={active} aria-live="polite">
                <p aria-hidden data-n={pad(active + 1)} className="font-brand-ui before:content-[attr(data-n)] animate-[brand-rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both] text-[4rem] [@media(max-height:820px)]:text-[2.25rem] font-light leading-none tracking-[-0.06em] text-brand-obsidian/15 tabular-nums motion-reduce:animate-none xl:text-[4.5rem]" />
                <h3 className="mt-3 animate-[brand-rise_0.7s_0.05s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui [@media(max-height:820px)]:mt-1 [@media(max-height:820px)]:text-[1.625rem] text-[2rem] leading-tight tracking-[-0.035em] motion-reduce:animate-none xl:text-[2.25rem]">{s.title}</h3>
                <p className="brand-body mt-3 max-w-[24rem] animate-[brand-rise_0.7s_0.1s_cubic-bezier(0.16,1,0.3,1)_both] text-[#4a4f4e] motion-reduce:animate-none">{s.text}</p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-brand-obsidian/10 pt-5 [@media(max-height:820px)]:mt-4 [@media(max-height:820px)]:pt-4">
                <p className="font-brand-ui text-sm text-brand-obsidian/65">
                  {active < LAST ? "Scroll to continue" : "Process complete"} <span className="text-brand-jade">&middot;</span> <span className="tabular-nums text-brand-obsidian">{pad(active + 1)}</span> / {pad(N)}
                </p>
                <div className="flex gap-2">
                  <button data-nav-sound type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous stage" className="grid size-11 place-items-center rounded-full bg-brand-white text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/12 transition-[box-shadow,opacity] hover:ring-brand-obsidian/40 disabled:opacity-35">
                    <ArrowLeft aria-hidden strokeWidth={1.6} className="size-4" />
                  </button>
                  <button data-nav-sound type="button" onClick={() => go(active + 1)} disabled={active === LAST} aria-label="Next stage" className="grid size-11 place-items-center rounded-full bg-brand-obsidian text-brand-white transition-[background-color,opacity] hover:bg-brand-forest disabled:opacity-35">
                    <ArrowRight aria-hidden strokeWidth={1.6} className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Smaller screens: the stages as a sequence that opens card by card while scrolling. */}
        <ol data-reveal-group className="relative mt-10 space-y-4 lg:hidden">
          <span aria-hidden className="absolute bottom-6 left-[1.375rem] top-6 w-px bg-brand-obsidian/10" />
          {STAGES.map((x, i) => (
            <li key={x.title} data-anim data-reveal-item className="relative pl-14">
              <span className="font-brand-ui absolute left-0 top-0 grid size-11 place-items-center rounded-full bg-brand-obsidian text-sm text-brand-white tabular-nums shadow-[0_0_0_6px_#fff]">{pad(i + 1)}</span>
              <div className="overflow-hidden rounded-[1.5rem] bg-brand-porcelain ring-1 ring-brand-obsidian/[0.06]">
                <div className="relative h-[11rem] sm:h-[14rem]">
                  <Image src={x.image.src} alt={x.image.alt} fill sizes="(min-width: 640px) 80vw, 90vw" quality={75} className="object-cover" style={{ objectPosition: x.image.position }} />
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="font-brand-ui text-[1.375rem] leading-tight tracking-[-0.03em]">{x.title}</h3>
                  <p className="brand-body mt-2 text-[0.9375rem] text-[#4a4f4e]">{x.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

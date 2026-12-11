"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { SV_STAGES } from "@/data/services-page";

const STEP_MS = 6000;
const N = SV_STAGES.length;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 07 Our Approach: a horizontal journey set into one wide photograph. The stage photograph changes with the journey; a
 * white journey bar along the bottom carries the four stages, a line that fills between them and a jade marker that
 * slides to the active stage. Advances on its own (pausing on hover, focus or off screen); stages can be chosen
 * directly. Compact: no pinning.
 */
export function SvApproach() {
  const root = useRef<HTMLElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  useSectionReveal(root);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (i: number) => setActive((i + N) % N);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: N - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + N) % N;
    go(n);
    btns.current[n]?.focus();
  };
  const paused = hold || !visible;
  const s = SV_STAGES[active];
  // Marker and fill positions: stage centres sit at 12.5%, 37.5%, 62.5%, 87.5% of the bar.
  const centre = (i: number) => `${(i + 0.5) * (100 / N)}%`;

  return (
    <section id="approach" ref={root} aria-labelledby="sv-approach-heading" className="relative bg-brand-white pb-28 pt-20 text-brand-obsidian sm:pb-32 lg:pb-32 lg:pt-24">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Our Approach
            </BrandLabel>
            <h2 id="sv-approach-heading" data-anim data-reveal className="brand-h2 mt-5">
              From Understanding
              <span className="block text-brand-emerald/60">to Meaningful Direction.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[26rem] text-[#4a4f4e] lg:col-span-5 lg:justify-self-end lg:pb-2">
            Four steps that take a conversation from first objectives to practical next steps.
          </p>
        </div>

        <div
          data-fx="clip"
          className="on-dark relative isolate mt-12 h-[30rem] overflow-hidden rounded-[2rem] bg-brand-obsidian text-brand-white sm:h-[32rem] lg:mt-14 lg:h-[34rem]"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
          onPointerLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
          }}
        >
          {SV_STAGES.map((x, i) => (
            <div key={x.title} aria-hidden={i !== active} className={`absolute inset-0 -z-10 transition-[opacity,transform] duration-[1200ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100 opacity-100" : "scale-[1.05] opacity-0"}`}>
              <Image src={x.image.src} alt={i === active ? x.image.alt : ""} fill sizes="(min-width: 1024px) 86rem, 100vw" quality={80} className="object-cover" style={{ objectPosition: x.image.position }} />
            </div>
          ))}
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,59,55,0.05)_0%,rgba(16,16,16,0.35)_45%,rgba(16,16,16,0.82)_100%)]" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(16,16,16,0.6)_0%,rgba(16,16,16,0.25)_45%,transparent_70%)]" />

          {/* Active stage copy. */}
          <div key={active} aria-live="polite" className="absolute inset-x-0 bottom-[8.5rem] px-6 sm:bottom-[9rem] sm:px-10 lg:px-12">
            <p className="font-brand-ui animate-[brand-rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both] text-sm text-brand-jade motion-reduce:animate-none">Stage {pad(active + 1)}</p>
            <h3 className="mt-2 animate-[brand-rise_0.7s_0.05s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[2.25rem] leading-none tracking-[-0.045em] motion-reduce:animate-none sm:text-[3rem] lg:text-[3.75rem]">{s.title}</h3>
            <p className="brand-body mt-3 max-w-[30rem] animate-[brand-rise_0.7s_0.1s_cubic-bezier(0.16,1,0.3,1)_both] text-[#d5dcda] motion-reduce:animate-none">{s.text}</p>
          </div>

          {/* Journey bar. */}
          <div className="absolute inset-x-3 bottom-3 rounded-[1.5rem] bg-brand-white px-2 pb-3 pt-5 text-brand-obsidian sm:inset-x-4 sm:bottom-4 sm:px-4">
            <div aria-hidden className="absolute top-[1.625rem] h-px bg-brand-obsidian/12" style={{ left: centre(0), right: `calc(100% - ${centre(N - 1)})` }}>
              <div className="h-full bg-brand-jade transition-[width] duration-700 ease-out-expo motion-reduce:transition-none" style={{ width: `${(active / (N - 1)) * 100}%` }} />
            </div>
            <span aria-hidden className="absolute top-[1.625rem] size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-jade shadow-[0_0_0_6px_rgba(112,187,165,0.22)] transition-[left] duration-700 ease-out-expo motion-reduce:transition-none" style={{ left: centre(active) }} />
            <div role="group" aria-label="Approach stages" className="relative grid grid-cols-4">
              {SV_STAGES.map((x, i) => {
                const on = i === active;
                return (
                  <button data-nav-sound
                    key={x.title}
                    ref={(n) => {
                      btns.current[i] = n;
                    }}
                    type="button"
                    aria-pressed={on}
                    aria-label={`Stage ${i + 1}: ${x.title}`}
                    onClick={() => go(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className="group flex flex-col items-center gap-2 pt-5 text-center"
                  >
                    <span className={`font-brand-ui text-[0.9375rem] tracking-[-0.015em] transition-colors duration-300 sm:text-base ${on ? "text-brand-obsidian" : "text-brand-obsidian/65 group-hover:text-brand-obsidian/80"}`}>{x.title}</span>
                    <span className="relative h-[2px] w-10 overflow-hidden rounded-full bg-brand-obsidian/10 sm:w-16">
                      {on ? (
                        <span
                          className="hero-progress-fill absolute inset-0 bg-brand-emerald"
                          style={{ "--hero-duration": `${STEP_MS}ms`, animationPlayState: paused ? "paused" : "running" } as CSSProperties}
                          onAnimationEnd={(e) => {
                            if (e.animationName === "hero-progress") go(active + 1);
                          }}
                        />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { JOURNEY } from "@/data/partnerships-page";

const STEP_MS = 5500;
const N = JOURNEY.length;
const R = 44;
const C = 2 * Math.PI * R;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 05 Partnership Journey: stage list on the left; on the right the stage photograph with a white indicator card. The
 * ring on the card fills continuously across all four stages (one quarter per stage) and advances the journey as it
 * runs; it pauses on hover, focus or off screen and can be driven directly. Reduced motion: no autoplay, the ring
 * shows the selected stage.
 */
export function PartnersJourney() {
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
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: N - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + N) % N;
    go(n);
    btns.current[n]?.focus();
  };
  const paused = hold || !visible;
  const s = JOURNEY[active];
  const from = C * (1 - active / N);
  const to = C * (1 - (active + 1) / N);

  return (
    <section id="journey" ref={root} aria-labelledby="pj-heading" className="relative bg-brand-white pb-28 pt-20 text-brand-obsidian sm:pb-32 lg:pb-32 lg:pt-24">
      <div
        className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-12"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
        onPointerLeave={() => setHold(false)}
        onFocus={() => setHold(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
        }}
      >
        <div className="lg:col-span-6">
          <BrandLabel data-anim data-reveal>
            Partnership Journey
          </BrandLabel>
          <h2 id="pj-heading" data-anim data-reveal className="brand-h2 mt-5">
            A Relationship Begins
            <span className="block text-brand-emerald/60">With Understanding.</span>
          </h2>

          <div role="group" aria-label="Journey stages" data-anim data-reveal className="mt-10">
            {JOURNEY.map((x, i) => {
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
                  className="group relative flex w-full items-center gap-5 border-t border-brand-obsidian/10 py-4 text-left last:border-b"
                >
                  <span className={`font-brand-ui grid size-9 shrink-0 place-items-center rounded-full text-xs tabular-nums transition-[background-color,color,box-shadow] duration-500 ${on ? "bg-brand-obsidian text-brand-white shadow-[0_0_0_5px_rgba(112,187,165,0.22)]" : done ? "bg-brand-jade text-brand-obsidian" : "text-brand-obsidian/65 ring-1 ring-inset ring-brand-obsidian/15"}`}>
                    {pad(i + 1)}
                  </span>
                  <span className={`font-brand-ui text-[1.1875rem] tracking-[-0.02em] transition-colors duration-300 ${on ? "text-brand-obsidian" : "text-brand-obsidian/65 group-hover:text-brand-obsidian/80"}`}>{x.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative lg:col-span-6">
          <div data-fx="clip" className="relative h-[22rem] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:h-[28rem] lg:h-[34rem]">
            {JOURNEY.map((x, i) => (
              <div key={x.title} aria-hidden={i !== active} className={`absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100 opacity-100" : "scale-[1.05] opacity-0"}`}>
                <Image src={x.image.src} alt={i === active ? x.image.alt : ""} fill sizes="(min-width: 1024px) 55vw, 100vw" quality={80} className="object-cover" style={{ objectPosition: x.image.position }} />
              </div>
            ))}
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,59,55,0.05),rgba(16,16,16,0.25))]" />
          </div>

          {/* Indicator card. */}
          <div className="relative z-10 -mt-16 mx-4 flex items-center gap-5 rounded-[1.5rem] bg-brand-white p-5 shadow-[0_30px_60px_-30px_rgba(16,16,16,0.45)] ring-1 ring-brand-obsidian/[0.06] sm:mx-8 sm:gap-6 sm:p-6 lg:absolute lg:-bottom-8 lg:left-8 lg:mx-0 lg:mt-0 lg:w-[30rem]">
            <div className="relative size-24 shrink-0">
              <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
                <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(24,24,24,0.08)" strokeWidth="3" />
                {[0, 1, 2, 3].map((q) => (
                  <line key={q} x1="50" y1="3" x2="50" y2="9" stroke="rgba(24,24,24,0.18)" strokeWidth="1.5" transform={`rotate(${q * 90 + 90} 50 50)`} />
                ))}
                <circle
                  key={active}
                  cx="50"
                  cy="50"
                  r={R}
                  fill="none"
                  stroke="var(--color-brand-jade)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  className="ring-run"
                  style={{ strokeDashoffset: to, "--ring-from": from, "--ring-to": to, "--ring-duration": `${STEP_MS}ms`, animationPlayState: paused ? "paused" : "running" } as CSSProperties}
                  onAnimationEnd={(e) => {
                    if (e.animationName === "ring-fill") go(active + 1);
                  }}
                />
              </svg>
              <span className="font-brand-ui absolute inset-0 grid place-items-center text-[1.375rem] tracking-[-0.04em] tabular-nums">
                {pad(active + 1)}
                <span className="sr-only"> of {N}</span>
              </span>
            </div>
            <div key={active} aria-live="polite" className="min-w-0 animate-[brand-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none">
              <p className="font-brand-ui text-xs text-brand-emerald">Stage {pad(active + 1)}</p>
              <h3 className="mt-1 font-brand-ui text-[1.5rem] leading-tight tracking-[-0.03em]">{s.title}</h3>
              <p className="brand-body mt-1.5 text-[0.9375rem] text-[#4a4f4e]">{s.text}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

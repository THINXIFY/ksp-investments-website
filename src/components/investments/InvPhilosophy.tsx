"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { StepEdge } from "@/components/brand/StepEdge";
import { PRINCIPLES } from "@/data/investments";

const INTERVAL_MS = 6500;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 05 Investment Philosophy: deep petrol. A large photographic feature carries the selected principle; four selectors
 * with progress bars advance on their own (pausing on hover, focus or off screen) and can be chosen directly.
 */
export function InvPhilosophy() {
  const root = useRef<HTMLElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  useSectionReveal(root, (el, desktop) => {
    // The photographic feature wipes open from its left edge as it scrolls in.
    gsap.fromTo(
      el.querySelector("[data-phil-stage]"),
      { clipPath: desktop ? "inset(6% 22% 6% 0% round 2rem)" : "inset(5% 8% 5% 8% round 2rem)" },
      { clipPath: "inset(0% 0% 0% 0% round 2rem)", ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "top 10%", scrub: 0.7 } },
    );
  });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (i: number) => setActive((i + PRINCIPLES.length) % PRINCIPLES.length);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: PRINCIPLES.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + PRINCIPLES.length) % PRINCIPLES.length;
    go(n);
    btns.current[n]?.focus();
  };
  const paused = hold || !visible;
  const p = PRINCIPLES[active];

  return (
    <section id="philosophy" ref={root} aria-labelledby="inv-philosophy-heading" className="on-dark relative isolate overflow-hidden bg-brand-petrol pb-28 pt-24 text-brand-white sm:pb-32 lg:pb-36 lg:pt-28">
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="42%" height={3.5} className="bottom-auto! -top-px! hidden rotate-180 md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="52%" height={2.25} className="bottom-auto! -top-px! flex rotate-180 md:hidden" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-[10%] top-[10%] aspect-square w-[45%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.75),transparent)] blur-2xl" />
      </div>

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div
          className="grid gap-10 lg:grid-cols-12 lg:gap-12"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
          onPointerLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
          }}
        >
          {/* Photographic feature. */}
          <div data-phil-stage className="relative order-2 h-[24rem] overflow-hidden rounded-[2rem] bg-brand-carbon shadow-[0_50px_90px_-50px_rgba(0,0,0,0.9)] sm:h-[30rem] lg:order-1 lg:col-span-7 lg:h-[36rem]">
            <div data-parallax className="absolute inset-x-0 -top-[8%] h-[116%]">
              {PRINCIPLES.map((x, i) => (
                <div key={x.title} aria-hidden={i !== active} className={`absolute inset-0 transition-[opacity,transform] duration-[1200ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}>
                  <Image src={x.image.src} alt={i === active ? x.image.alt : ""} fill sizes="(min-width: 1024px) 55vw, 100vw" quality={80} className="object-cover" style={{ objectPosition: x.image.position }} />
                </div>
              ))}
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(35,55,57,0.15)_20%,rgba(16,16,16,0.85)_100%)]" />
            <div key={active} className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10" aria-live="polite">
              <p className="font-brand-ui animate-[brand-rise_0.8s_cubic-bezier(0.16,1,0.3,1)_both] text-[4rem] font-light leading-none tracking-[-0.06em] text-white/20 tabular-nums motion-reduce:animate-none sm:text-[5.5rem]">{pad(active + 1)}</p>
              <h3 className="mt-2 animate-[brand-rise_0.8s_0.06s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[1.875rem] leading-[1.05] tracking-[-0.035em] motion-reduce:animate-none sm:text-[2.5rem]">{p.title}</h3>
              <p className="brand-body mt-3 max-w-[30rem] animate-[brand-rise_0.8s_0.12s_cubic-bezier(0.16,1,0.3,1)_both] text-[#d5dcda] motion-reduce:animate-none">{p.text}</p>
            </div>
          </div>

          {/* Header and selectors. */}
          <div className="order-1 flex flex-col lg:order-2 lg:col-span-5">
            <BrandLabel tone="light" data-anim data-reveal>
              How We Think
            </BrandLabel>
            <h2 id="inv-philosophy-heading" data-anim data-reveal className="brand-h2 mt-5">
              Understanding Comes First.
              <span className="block text-brand-jade/75">Decisions Follow.</span>
            </h2>
            <p data-anim data-reveal className="brand-body mt-6 max-w-[28rem] text-[#c9d2d0]">
              Our investment thinking emphasises commercial understanding, careful assessment and a considered view of future business potential.
            </p>

            <div role="group" aria-label="Investment principles" data-anim data-reveal className="mt-10 grid grid-cols-2 gap-x-5 lg:mt-auto lg:grid-cols-1">
              {PRINCIPLES.map((x, i) => {
                const on = i === active;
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
                    className="group relative flex items-baseline gap-4 py-4 text-left"
                  >
                    <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-white/12" />
                    <span aria-hidden className="absolute inset-x-0 top-0 h-px overflow-hidden">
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
                    <span className={`font-brand-ui text-xs tabular-nums transition-colors ${on ? "text-brand-jade" : "text-white/35"}`}>{pad(i + 1)}</span>
                    <span className={`font-brand-ui text-[1rem] tracking-[-0.015em] transition-colors duration-300 sm:text-[1.125rem] ${on ? "text-brand-white" : "text-white/50 group-hover:text-white/85"}`}>{x.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <StepEdge color="var(--color-brand-porcelain)" side="right" width="40%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="right" width="56%" height={2.25} className="md:hidden" />
    </section>
  );
}

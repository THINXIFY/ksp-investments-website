"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "@/lib/gsap";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { QUESTIONS } from "@/data/investor-challenge";

const INTERVAL_MS = 4200;
const LETTERS = ["A", "B", "C"] as const;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 07 Investor Challenge: a compact deep-forest panel. Large type and the CTA on the left; on the right a preview card
 * that steps through the real questions (answers are not revealed). The quiz itself lives at /investor-challenge.
 */
export function InvChallenge() {
  const root = useRef<HTMLElement>(null);
  const [q, setQ] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  useSectionReveal(root, (el, desktop) => {
    // The panel scales up into place as it enters.
    gsap.fromTo(el.querySelector("[data-chal-panel]"), { scale: desktop ? 0.9 : 0.96, y: 60 }, { scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: 0.7 } });
  });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const paused = hold || !visible;
  const item = QUESTIONS[q];

  return (
    <section id="investor-challenge" ref={root} aria-labelledby="inv-challenge-heading" className="relative bg-brand-porcelain pb-16 sm:pb-20 lg:pb-24">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div data-chal-panel className="on-dark relative isolate origin-top overflow-hidden rounded-[2rem] bg-brand-forest px-6 py-10 text-brand-white sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -right-[10%] -top-[60%] aspect-square w-[55%] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.22),transparent)] blur-2xl" />
            <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:6rem_100%]" />
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <BrandLabel tone="light">Test Your Perspective</BrandLabel>
              <h2 id="inv-challenge-heading" className="mt-5 font-brand-ui text-[clamp(2rem,1rem+2.4vw,3.125rem)] font-normal leading-[1.02] tracking-[-0.05em]">
                How Do You
                <span className="brand-gradient-text block pb-[0.06em]">Think About Investment?</span>
              </h2>
              <p className="brand-body mt-5 max-w-[30rem] text-[#c9d8d4]">Explore five investment-related questions covering diversification, risk, due diligence and long-term decision-making.</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <PillButton href="/investor-challenge" variant="white">
                  Take the Challenge
                </PillButton>
                <p className="font-brand-ui text-sm text-[#b9cbc6]">
                  {QUESTIONS.length} questions <span className="text-brand-jade">&middot;</span> Approximately 1 minute
                </p>
              </div>
            </div>

            {/* Preview. */}
            <div className="lg:col-span-6" onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)} onPointerLeave={() => setHold(false)}>
              <div className="rounded-[1.5rem] bg-[rgba(16,16,16,0.32)] p-5 ring-1 ring-inset ring-white/10 backdrop-blur-md sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-brand-ui text-xs text-[#b9cbc6]">
                    Question <span className="text-brand-white tabular-nums">{pad(q + 1)}</span> / {pad(QUESTIONS.length)}
                  </p>
                  <div role="group" aria-label="Preview questions" className="flex items-center gap-1.5">
                    {QUESTIONS.map((x, i) => {
                      const on = i === q;
                      return (
                        <button
                          key={x.id}
                          type="button"
                          aria-label={`Preview question ${i + 1}`}
                          aria-pressed={on}
                          onClick={() => setQ(i)}
                          className="group grid h-11 min-w-6 place-items-center px-1"
                        >
                          <span className={`relative block h-1 overflow-hidden rounded-full transition-[width,background-color] duration-500 ${on ? "w-8 bg-white/15" : "w-2.5 bg-white/25 group-hover:bg-white/50"}`}>
                            {on ? (
                              <span
                                className="hero-progress-fill absolute inset-0 bg-brand-jade"
                                style={{ "--hero-duration": `${INTERVAL_MS}ms`, animationPlayState: paused ? "paused" : "running" } as CSSProperties}
                                onAnimationEnd={(e) => {
                                  if (e.animationName === "hero-progress") setQ((v) => (v + 1) % QUESTIONS.length);
                                }}
                              />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div key={item.id} aria-live="polite">
                  <p className="mt-5 min-h-[3.4em] animate-[brand-rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[1.1875rem] leading-snug tracking-[-0.02em] motion-reduce:animate-none sm:text-[1.375rem]">{item.question}</p>
                  <ul className="mt-5 space-y-2">
                    {item.options.map((o, i) => (
                      <li key={o} className="font-brand-ui flex animate-[brand-rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both] items-center gap-3 rounded-xl bg-white/[0.05] px-3.5 py-2.5 text-sm text-[#dfe7e5] ring-1 ring-inset ring-white/8 motion-reduce:animate-none" style={{ animationDelay: `${0.08 + i * 0.06}s` }}>
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-[0.6875rem] text-brand-jade">{LETTERS[i]}</span>
                        {o}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

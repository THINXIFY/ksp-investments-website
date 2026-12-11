"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { QUESTIONS } from "@/data/service-navigator";

const STEP_MS = 3600;
const pad = (n: number) => String(n).padStart(2, "0");
const TOTAL = QUESTIONS.length;

/**
 * 05 Service Navigator: a compact deep-forest panel. Copy and the CTA on the left; on the right a preview of the real
 * five-question navigator that steps through each question (an option is highlighted to show progression), then a
 * closing state that points to the full navigator. No recommendations are shown here.
 */
export function SvNavigatorPanel() {
  const root = useRef<HTMLElement>(null);
  // 0..TOTAL-1 = questions, TOTAL = closing state.
  const [step, setStep] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  useSectionReveal(root);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const paused = hold || !visible;
  // After the closing state, the preview starts again.
  useEffect(() => {
    if (step !== TOTAL || paused) return;
    const t = window.setTimeout(() => setStep(0), 4200);
    return () => window.clearTimeout(t);
  }, [step, paused]);
  const q = QUESTIONS[Math.min(step, TOTAL - 1)];
  const done = step === TOTAL;
  // The highlighted option moves through the list so each question shows a "selected" state without implying an answer.
  const pick = step % q.options.length;

  return (
    <section id="service-navigator-preview" ref={root} aria-labelledby="sv-nav-heading" className="relative bg-brand-white pb-20 pt-20 sm:pb-24 lg:pb-24 lg:pt-24">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div data-fx="grow" className="on-dark relative isolate overflow-hidden rounded-[2rem] bg-brand-forest px-6 py-10 text-brand-white sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -left-[10%] -top-[50%] aspect-square w-[50%] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.2),transparent)] blur-2xl" />
          </div>
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <BrandLabel tone="light">Service Navigator</BrandLabel>
              <h2 id="sv-nav-heading" className="mt-5 font-brand-ui text-[clamp(2rem,1rem+2.6vw,3.25rem)] font-normal leading-[1.02] tracking-[-0.05em]">
                Not Sure Where
                <span className="brand-gradient-text block pb-[0.06em]">to Begin?</span>
              </h2>
              <p className="brand-body mt-5 max-w-[28rem] text-[#c9d8d4]">Find the areas of expertise most relevant to your business objectives through a short guided consultation.</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <PillButton href="/service-navigator" variant="white">
                  Find Your Service
                </PillButton>
                <p className="font-brand-ui text-sm text-[#b9cbc6]">
                  {TOTAL} short questions <span className="text-brand-jade">&middot;</span> Guided overview
                </p>
              </div>
            </div>

            {/* Preview. */}
            <div className="lg:col-span-7" onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)} onPointerLeave={() => setHold(false)}>
              <div aria-hidden className="rounded-[1.5rem] bg-[rgba(16,16,16,0.3)] p-5 ring-1 ring-inset ring-white/10 sm:p-7">
                {/* Progress: one segment per question; the running one fills over its step. */}
                <div className="flex items-center gap-1.5">
                  {QUESTIONS.map((x, i) => (
                    <span key={x.id} className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                      {i < step ? <span className="absolute inset-0 bg-brand-jade" /> : null}
                      {i === step ? (
                        <span
                          className="hero-progress-fill absolute inset-0 bg-brand-jade"
                          style={{ "--hero-duration": `${STEP_MS}ms`, animationPlayState: paused ? "paused" : "running" } as CSSProperties}
                          onAnimationEnd={(e) => {
                            if (e.animationName === "hero-progress") setStep((s) => s + 1);
                          }}
                        />
                      ) : null}
                    </span>
                  ))}
                </div>

                {!done ? (
                  <div key={step}>
                    <p className="font-brand-ui mt-5 text-xs text-[#b9cbc6]">
                      Question <span className="tabular-nums text-brand-white">{pad(step + 1)}</span> / {pad(TOTAL)}
                    </p>
                    <p className="mt-2 animate-[brand-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[1.1875rem] leading-snug tracking-[-0.02em] motion-reduce:animate-none sm:text-[1.375rem]">{q.question}</p>
                    <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                      {q.options.slice(0, 4).map((o, i) => {
                        const on = i === pick;
                        return (
                          <li
                            key={o.id}
                            className={`font-brand-ui flex animate-[brand-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm ring-1 ring-inset transition-[background-color,box-shadow,color] duration-500 motion-reduce:animate-none ${
                              on ? "bg-brand-jade/15 text-brand-white ring-brand-jade/50" : "bg-white/[0.04] text-[#dfe7e5] ring-white/8"
                            }`}
                            style={{ animationDelay: `${0.06 + i * 0.05}s` }}
                          >
                            <span className={`grid size-4 shrink-0 place-items-center rounded-full ring-1 ring-inset transition-colors ${on ? "bg-brand-jade ring-brand-jade" : "ring-white/30"}`}>
                              {on ? <span className="size-1.5 rounded-full bg-brand-forest" /> : null}
                            </span>
                            {o.label}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : (
                  <div className="flex min-h-[12.5rem] animate-[brand-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] flex-col items-start justify-center motion-reduce:animate-none">
                    <p className="font-brand-ui text-xs text-brand-jade">All {TOTAL} questions answered</p>
                    <p className="mt-2 font-brand-ui text-[1.375rem] leading-snug tracking-[-0.02em]">Your personalised overview of relevant expertise is prepared in the full navigator.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

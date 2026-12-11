"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, RotateCcw, X } from "lucide-react";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { QUESTIONS, TOTAL, levelFor, scoreOf } from "@/data/investor-challenge";

const LETTERS = ["A", "B", "C"] as const;
const pad = (n: number) => String(n).padStart(2, "0");
const R = 66;
const C = 2 * Math.PI * R;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Phase = "quiz" | "results";

/**
 * Investor Challenge: a dark, compact workspace. A short introduction sits beside the question panel; one question at
 * a time with a progress bar, large A/B/C options (a radio group with arrow-key support), Back and Next, and
 * directional transitions. Answers persist when going back. Results show an animated score ring, a descriptive band
 * and a review of every answer. Educational only: no advice, suitability assessment or recommendation.
 */
export function InvestorChallenge() {
  const [phase, setPhase] = useState<Phase>("quiz");
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<(number | undefined)[]>(() => Array(TOTAL).fill(undefined));
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [shown, setShown] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const options = useRef<(HTMLButtonElement | null)[]>([]);
  const moved = useRef(false);

  const q = QUESTIONS[index];
  const pick = picks[index];
  const score = scoreOf(picks);
  const level = levelFor(score);

  // Move focus to the new question or the results heading after navigation (never on first load).
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [index, phase]);

  // Results: count the score up and fill the ring (instant under reduced motion).
  useEffect(() => {
    if (phase !== "results") return;
    let raf = 0;
    const start = performance.now();
    const dur = reduced() ? 0 : 1200;
    const tick = (t: number) => {
      const p = dur ? Math.min((t - start) / dur, 1) : 1;
      setShown(Math.round(score * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, score]);

  const choose = (i: number) => setPicks((p) => p.map((v, k) => (k === index ? i : v)));

  const onOptionKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: 2 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + 3) % 3;
    choose(n);
    options.current[n]?.focus();
  };

  const next = () => {
    if (pick === undefined) return;
    moved.current = true;
    setDir("next");
    if (index + 1 < TOTAL) setIndex(index + 1);
    else {
      setShown(0);
      setPhase("results");
    }
  };
  const back = () => {
    if (index === 0) return;
    moved.current = true;
    setDir("prev");
    setIndex(index - 1);
  };
  const retake = () => {
    moved.current = true;
    setPicks(Array(TOTAL).fill(undefined));
    setDir("next");
    setIndex(0);
    setPhase("quiz");
  };

  return (
    <section aria-labelledby="ic-heading" className="on-dark relative isolate overflow-hidden bg-brand-obsidian text-brand-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-aurora-a absolute left-1/2 top-[-35%] aspect-square w-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.7),transparent)] blur-2xl" />
        <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:7rem_100%]" />
      </div>

      <div className="mx-auto max-w-[86rem] px-5 pb-20 pt-28 sm:px-8 sm:pt-[7.5rem] lg:px-12 lg:pb-24">
        {/* Compact centred introduction. */}
        <div className="mx-auto max-w-[44rem] text-center">
          <BrandLabel tone="light" className="brand-enter">
            Investor Challenge
          </BrandLabel>
          <h1 id="ic-heading" className="font-brand-ui mt-4 text-[clamp(2rem,1.2rem+2.6vw,3.5rem)] leading-[1.02] tracking-[-0.045em]">
            Think Like <span className="brand-gradient-text">an Investor.</span>
          </h1>
          <p className="brand-body mx-auto mt-4 max-w-[32rem] text-[#c9d2d0]">Explore your understanding of investment principles through five short questions.</p>
          <p className="font-brand-ui mt-4 text-[0.8125rem] text-white/50">
            5 questions <span className="text-brand-jade">&middot;</span> About 1 minute <span className="text-brand-jade">&middot;</span> Educational only
          </p>
        </div>

        {/* Workspace. */}
        <div className="mx-auto mt-9 max-w-[68rem] lg:mt-10">
          <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(150deg,#1d2626_0%,#171a1a_55%,#1a2a2a_100%)] shadow-[0_50px_100px_-50px_rgba(0,0,0,0.8)] ring-1 ring-inset ring-white/10">
            <div aria-hidden className="brand-glow pointer-events-none absolute -right-24 -top-32 size-[26rem] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.16),transparent)]" />
            {phase === "quiz" ? (
              <div className="relative">
                {/* Topic tracker: one segment per question, filling as the visitor moves through. */}
                <ol
                  role="progressbar"
                  aria-label="Challenge progress"
                  aria-valuemin={1}
                  aria-valuemax={TOTAL}
                  aria-valuenow={index + 1}
                  aria-valuetext={`Question ${index + 1} of ${TOTAL}: ${q.topic}`}
                  className="grid grid-cols-5 border-b border-white/10"
                >
                  {QUESTIONS.map((x, i) => {
                    const on = i === index;
                    const done = picks[i] !== undefined && !on;
                    return (
                      <li key={x.id} className="relative px-2 pb-4 pt-5 sm:px-5">
                        <span className={`font-brand-ui flex items-center gap-2 text-[0.8125rem] transition-colors duration-300 ${on ? "text-brand-white" : done ? "text-white/60" : "text-white/30"}`}>
                          <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[0.625rem] tabular-nums transition-colors duration-300 ${on ? "bg-brand-jade text-brand-obsidian" : done ? "bg-brand-jade/15 text-brand-jade" : "ring-1 ring-inset ring-white/15"}`}>
                            {done ? <Check className="size-3" strokeWidth={2.5} /> : i + 1}
                          </span>
                          <span className="hidden truncate md:inline">{x.topic}</span>
                        </span>
                        <span aria-hidden className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-transparent">
                          <span className={`block h-full bg-brand-jade transition-[width] duration-700 ease-out-expo motion-reduce:transition-none ${i < index || (on && pick !== undefined) ? "w-full" : on ? "w-1/3" : "w-0"}`} />
                        </span>
                      </li>
                    );
                  })}
                </ol>

                <div key={index} className={`grid gap-7 p-5 sm:p-9 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:p-10 ${dir === "next" ? "step-next" : "step-prev"}`}>
                  <div>
                    <p className="font-brand-ui flex items-baseline gap-3">
                      <span aria-hidden className="text-[3.5rem] font-light leading-none tracking-[-0.06em] text-brand-jade/70 tabular-nums lg:text-[4.5rem]">{pad(index + 1)}</span>
                      <span className="text-sm text-white/50">
                        <span className="sr-only">Question {index + 1} </span>of {pad(TOTAL)}
                      </span>
                    </p>
                    <p className="font-brand-ui mt-5 text-sm text-brand-jade">{q.topic}</p>
                    <h2 ref={heading} id="ic-question" tabIndex={-1} className="font-brand-ui mt-2 text-[clamp(1.375rem,1rem+1.2vw,2rem)] leading-[1.15] tracking-[-0.03em] outline-none">
                      {q.question}
                    </h2>
                  </div>
                  <div role="radiogroup" aria-labelledby="ic-question" className="grid content-center gap-3">
                    {q.options.map((o, i) => {
                      const on = pick === i;
                      return (
                        <button
                          key={o}
                          ref={(n) => {
                            options.current[i] = n;
                          }}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          tabIndex={on || (pick === undefined && i === 0) ? 0 : -1}
                          onClick={() => choose(i)}
                          onKeyDown={(e) => onOptionKey(e, i)}
                          className={`group flex min-h-16 w-full items-center gap-4 rounded-[1.25rem] px-4 py-3.5 text-left ring-1 ring-inset transition-[background-color,box-shadow,transform] duration-300 active:scale-[0.99] sm:px-5 ${on ? "bg-brand-jade/[0.12] ring-brand-jade/70" : "bg-white/[0.03] ring-white/10 hover:bg-white/[0.06] hover:ring-white/25"}`}
                        >
                          <span className={`font-brand-ui grid size-10 shrink-0 place-items-center rounded-full text-sm transition-colors duration-300 ${on ? "bg-brand-jade text-brand-obsidian" : "bg-white/[0.06] text-white/80 group-hover:bg-white/10"}`}>{LETTERS[i]}</span>
                          <span className="font-brand-ui flex-1 text-[1rem] leading-snug sm:text-[1.0625rem]">{o}</span>
                          <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-full transition-[opacity,transform] duration-300 ${on ? "scale-100 bg-brand-jade text-brand-obsidian opacity-100" : "scale-75 opacity-0"}`}>
                            <Check className="size-3.5" strokeWidth={2.5} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-5 sm:px-9 lg:px-10">
                  <button type="button" onClick={back} disabled={index === 0} className="font-brand-ui inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 text-[0.9375rem] text-brand-white ring-1 ring-inset ring-white/20 transition-colors hover:bg-white/[0.05] hover:ring-brand-jade/50 disabled:pointer-events-none disabled:opacity-35">
                    <ArrowLeft aria-hidden className="size-4" strokeWidth={1.75} />
                    Back
                  </button>
                  <button type="button" onClick={next} disabled={pick === undefined} className="font-brand-ui inline-flex min-h-12 items-center gap-3 rounded-full bg-brand-white py-1.5 pl-6 pr-1.5 text-[0.9375rem] text-brand-obsidian transition-colors hover:bg-[#eef5f2] disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50">
                    {index + 1 < TOTAL ? "Next Question" : "See Results"}
                    <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand-obsidian text-brand-white">
                      <ArrowRight className="size-4" strokeWidth={1.75} />
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="step-rise relative p-5 sm:p-9 lg:p-10">
                <div className="grid items-center gap-7 sm:grid-cols-[auto_1fr] sm:gap-10">
                  <div className="relative mx-auto size-40 sm:mx-0">
                    <svg viewBox="0 0 160 160" className="size-40 -rotate-90" aria-hidden>
                      <circle cx="80" cy="80" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                      <circle cx="80" cy="80" r={R} fill="none" stroke="#70bba5" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - shown / TOTAL)} className="transition-[stroke-dashoffset] duration-300 ease-out" />
                    </svg>
                    <p className="absolute inset-0 grid place-items-center text-center">
                      <span>
                        <span className="font-brand-ui block text-[3rem] font-light leading-none tracking-[-0.05em] tabular-nums">{shown}</span>
                        <span className="font-brand-ui mt-1 block text-sm text-white/55">of {TOTAL} correct</span>
                      </span>
                    </p>
                  </div>
                  <div className="text-center sm:text-left">
                    <p className="font-brand-ui text-sm text-brand-jade">Your result</p>
                    <h2 ref={heading} tabIndex={-1} className="font-brand-ui mt-2 text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] leading-[1.05] tracking-[-0.04em] outline-none">
                      {level.name}
                    </h2>
                    <p className="brand-body mt-3 max-w-[30rem] text-[#c9d2d0]">{level.message}</p>
                    <p role="status" className="sr-only">
                      You answered {score} of {TOTAL} questions correctly.
                    </p>
                  </div>
                </div>

                <ol className="mt-8 divide-y divide-white/10 border-y border-white/10">
                  {QUESTIONS.map((x, i) => {
                    const ok = picks[i] === x.correct;
                    return (
                      <li key={x.id}>
                        <details className="group/d">
                          <summary className="flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
                            <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full ${ok ? "bg-brand-jade/15 text-brand-jade" : "bg-white/[0.06] text-white/55"}`}>
                              {ok ? <Check className="size-3.5" strokeWidth={2.5} /> : <X className="size-3.5" strokeWidth={2.5} />}
                            </span>
                            <span className="font-brand-ui flex-1 text-[0.9375rem]">
                              <span className="mr-2 text-white/40 tabular-nums">{pad(i + 1)}</span>
                              {x.topic}
                              <span className="sr-only">{ok ? ", correct" : ", incorrect"}</span>
                            </span>
                            <span className="font-brand-ui hidden text-xs text-white/45 sm:inline">{ok ? "Correct" : "Review"}</span>
                            <ChevronDown aria-hidden className="size-4 text-white/50 transition-transform duration-300 group-open/d:rotate-180" strokeWidth={1.75} />
                          </summary>
                          <div className="pb-5 pl-11 text-[0.9375rem] leading-relaxed text-[#c9d2d0]">
                            <p className="font-brand-ui text-brand-white">{x.question}</p>
                            {!ok && picks[i] !== undefined ? <p className="mt-2 text-white/55">Your answer: {x.options[picks[i]!]}</p> : null}
                            <p className="mt-1 text-brand-jade">Answer: {x.options[x.correct]}</p>
                            <p className="mt-3">{x.explanation}</p>
                            <p className="mt-2 text-white/55">Takeaway: {x.takeaway}</p>
                          </div>
                        </details>
                      </li>
                    );
                  })}
                </ol>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button type="button" onClick={retake} className="font-brand-ui inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-brand-white py-1.5 pl-6 pr-1.5 text-[0.9375rem] text-brand-obsidian transition-colors hover:bg-[#eef5f2]">
                    Retake Challenge
                    <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand-obsidian text-brand-white">
                      <RotateCcw className="size-4" strokeWidth={1.75} />
                    </span>
                  </button>
                  <PillButton href="/investments" variant="outline-light">
                    Explore Investments
                  </PillButton>
                </div>
                <p className="mt-6 text-xs leading-relaxed text-white/45">For general education only. This challenge is not investment advice, a suitability assessment or a recommendation.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

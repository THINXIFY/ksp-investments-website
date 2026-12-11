"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building,
  Building2,
  CalendarDays,
  ChartLine,
  Check,
  ClipboardCheck,
  Compass,
  Cpu,
  Handshake,
  House,
  KeyRound,
  Layers,
  LayoutGrid,
  Leaf,
  MessagesSquare,
  Rocket,
  RotateCcw,
  Search,
  Target,
  TrendingUp,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { QUESTIONS, isComplete, optionOf, recommend, serviceHref, validOption, type Answers, type StepId } from "@/data/service-navigator";

const STORAGE_KEY = "ksp-service-navigator:v1";
const COUNT = QUESTIONS.length;
const RESULTS = COUNT;
const pad = (n: number) => String(n).padStart(2, "0");

const ICONS: Record<string, LucideIcon> = {
  "objective:invest": TrendingUp,
  "objective:assets": Layers,
  "objective:venture": Rocket,
  "objective:realestate": Building,
  "objective:advice": Compass,
  "profile:individual": User,
  "profile:owner": Briefcase,
  "profile:company": Building2,
  "profile:assetowner": KeyRound,
  "sector:tech": Cpu,
  "sector:realestate": House,
  "sector:energy": Leaf,
  "sector:diversified": LayoutGrid,
  "sector:exploring": Search,
  "support:strategy": Target,
  "support:evaluation": ClipboardCheck,
  "support:oversight": ChartLine,
  "support:partnership": Handshake,
  "next:understand": BookOpen,
  "next:discuss": MessagesSquare,
  "next:consult": CalendarDays,
  "next:partner": Users,
};

/** Index of the first unanswered question (COUNT when everything is answered). */
const firstOpen = (a: Answers) => {
  const i = QUESTIONS.findIndex((q) => !validOption(q.id, a[q.id]));
  return i === -1 ? COUNT : i;
};

/** Reads saved progress and re-validates it, so a stale or tampered entry can never produce an invalid flow. */
function restore(): { answers: Answers; step: number } | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { answers?: Record<string, unknown>; step?: unknown };
    const answers: Answers = {};
    for (const q of QUESTIONS) {
      const v = data.answers?.[q.id];
      if (validOption(q.id, v)) answers[q.id] = v;
      else break; // keep only an unbroken run of valid answers from the start
    }
    const max = firstOpen(answers);
    const cap = max === COUNT ? RESULTS : max;
    const step = typeof data.step === "number" && Number.isInteger(data.step) ? Math.min(Math.max(data.step, 0), cap) : cap;
    return { answers, step };
  } catch {
    return null;
  }
}

function save(answers: Answers, step: number) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, step }));
  } catch {
    /* private mode or blocked storage: the tool still works, it just will not survive a refresh */
  }
}

/**
 * Service Navigator: a light consultation workspace. Desktop shows a progress sidebar (each answered step can be
 * revisited) beside the active question; phones show a compact segmented indicator. Options are a radio group with
 * icons and short descriptions. Results summarise the answers, list the most relevant areas of expertise with the
 * reason for each, and hand off to the contact form (category, subject and message prefilled via ?type=&service=&nav=).
 * Answers persist in sessionStorage for the visit.
 */
export function ServiceNavigator() {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [announce, setAnnounce] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const opts = useRef<(HTMLButtonElement | null)[]>([]);
  const moved = useRef(false);

  // Restore saved progress once, after hydration (deferred so server and first client render match).
  useEffect(() => {
    const t = window.setTimeout(() => {
      const saved = restore();
      if (saved) {
        setAnswers(saved.answers);
        setStep(saved.step);
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  }, [step]);

  const q = step < COUNT ? QUESTIONS[step] : null;
  const maxReach = firstOpen(answers);
  const result = step === RESULTS && isComplete(answers) ? recommend(answers) : null;

  const go = (next: number) => {
    moved.current = true;
    setDir(next < step ? "prev" : "next");
    setStep(next);
    save(answers, next);
    setAnnounce(next === RESULTS ? "Your suggestions are ready." : `Step ${next + 1} of ${COUNT}: ${QUESTIONS[next].short}`);
  };

  const choose = (id: StepId, value: string) => {
    const next: Answers = { ...answers, [id]: value };
    setAnswers(next);
    save(next, step);
  };

  const onOptionKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (!q) return;
    const n = q.options.length;
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const k = (map[e.key] + n) % n;
    choose(q.id, q.options[k].id);
    opts.current[k]?.focus();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!q || !validOption(q.id, answers[q.id])) return;
    const nextAnswers = answers;
    go(step + 1 >= COUNT ? (isComplete(nextAnswers) ? RESULTS : firstOpen(nextAnswers)) : step + 1);
  };

  const restart = () => {
    setAnswers({});
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    moved.current = true;
    setDir("prev");
    setStep(0);
    setAnnounce("Started again. Step 1 of 5.");
  };

  const stepper = (
    <ol className="space-y-1.5">
      {QUESTIONS.map((x, i) => {
        const current = step === i;
        const picked = optionOf(x.id, answers[x.id]);
        const reachable = i <= maxReach;
        return (
          <li key={x.id}>
            <button
              type="button"
              disabled={!reachable || current}
              aria-current={current ? "step" : undefined}
              onClick={() => go(i)}
              className={`group flex w-full items-start gap-3.5 rounded-[1.125rem] px-3.5 py-3 text-left transition-colors duration-300 disabled:cursor-default ${current ? "bg-brand-white shadow-[0_14px_30px_-20px_rgba(16,16,16,0.35)] ring-1 ring-brand-jade/50" : reachable ? "hover:bg-brand-white/70" : "opacity-55"}`}
            >
              <span className={`font-brand-ui mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-xs tabular-nums transition-colors duration-300 ${current ? "bg-brand-obsidian text-brand-jade" : picked ? "bg-brand-jade text-brand-obsidian" : "ring-1 ring-inset ring-brand-obsidian/15 text-[#6b706f]"}`}>
                {picked && !current ? <Check aria-hidden className="size-3.5" strokeWidth={2.5} /> : i + 1}
              </span>
              <span className="min-w-0">
                <span className="font-brand-ui block text-[0.9375rem] text-brand-obsidian">{x.short}</span>
                <span className="mt-0.5 block truncate text-[0.8125rem] text-[#6b706f]">{picked ? picked.label : current ? "In progress" : "Not answered"}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );

  return (
    <section aria-labelledby="sn-heading" className="relative bg-brand-porcelain text-brand-obsidian">
      {/* Compact dark introduction band (keeps the global header legible); the light workspace overlaps its lower edge. */}
      <div className="on-dark relative isolate overflow-hidden bg-brand-obsidian text-brand-white">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="hero-aurora-a absolute -right-[8%] -top-[60%] aspect-square w-[50%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.8),transparent)] blur-2xl" />
          <div className="absolute inset-0 opacity-[0.045] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:7rem_100%]" />
        </div>
        <div className="mx-auto grid max-w-[86rem] gap-5 px-5 pb-36 pt-28 sm:px-8 sm:pt-32 lg:grid-cols-12 lg:items-end lg:gap-10 lg:px-12 lg:pb-40 lg:pt-32">
          <div className="lg:col-span-7">
            <BrandLabel tone="light" className="brand-enter">
              Service Navigator
            </BrandLabel>
            <h1 id="sn-heading" className="font-brand-ui mt-4 text-[clamp(1.875rem,1.1rem+2.3vw,3.125rem)] leading-[1.03] tracking-[-0.045em]">
              Find the Right Direction
              <span className="brand-gradient-text block pb-[0.06em]">for Your Business.</span>
            </h1>
          </div>
          <p className="brand-body max-w-[28rem] text-[#c9d2d0] lg:col-span-5 lg:justify-self-end lg:pb-1.5">Answer five short questions to explore areas of business expertise relevant to your objectives.</p>
        </div>
      </div>

      <div className="relative mx-auto -mt-28 max-w-[86rem] px-5 pb-20 sm:px-8 lg:-mt-32 lg:px-12 lg:pb-24">
        <p role="status" aria-live="polite" className="sr-only">
          {announce}
        </p>

        <div className="overflow-hidden rounded-[2rem] bg-brand-white shadow-[0_40px_90px_-55px_rgba(16,16,16,0.45)] ring-1 ring-brand-obsidian/[0.06] lg:grid lg:grid-cols-[17.5rem_1fr]">
          {/* Progress sidebar (desktop). */}
          <aside aria-label={result ? "Your answers" : "Your progress"} className="hidden border-r border-brand-obsidian/[0.06] bg-[#f3f6f5] p-5 lg:block">
            <p className="font-brand-ui px-3.5 pb-3 pt-2 text-xs uppercase tracking-[0.14em] text-[#6b706f]">{result ? "Your answers" : "Your progress"}</p>
            {stepper}
            <p className="mt-5 px-3.5 text-[0.8125rem] leading-relaxed text-[#6b706f]">Answers are kept while you move between steps. Select any answered step to change it.</p>
          </aside>

          <div className="min-w-0 p-5 sm:p-9 lg:p-10">
            {q ? (
              <form onSubmit={onSubmit} noValidate>
                {/* Progress (phones and tablets). */}
                <div className="lg:hidden">
                  <p className="font-brand-ui text-sm text-[#6b706f]">
                    Step <span className="tabular-nums text-brand-obsidian">{step + 1}</span> of {COUNT} <span className="text-brand-jade">&middot;</span> {q.short}
                  </p>
                  <div role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={COUNT} aria-valuenow={step + 1} className="mt-3 flex gap-1.5">
                    {QUESTIONS.map((x, i) => (
                      <span key={x.id} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i < step || validOption(x.id, answers[x.id]) ? "bg-brand-jade" : i === step ? "bg-brand-obsidian/40" : "bg-brand-obsidian/10"}`} />
                    ))}
                  </div>
                </div>

                <div key={step} className={dir === "next" ? "step-next" : "step-prev"}>
                  <p className="font-brand-ui mt-7 hidden text-sm text-brand-emerald lg:mt-0 lg:block">
                    Step {pad(step + 1)} <span className="text-[#a3a3a3]">/ {pad(COUNT)}</span>
                  </p>
                  <h2 ref={heading} id="sn-question" tabIndex={-1} className="font-brand-ui mt-6 text-[clamp(1.375rem,1.05rem+1vw,1.875rem)] leading-[1.15] tracking-[-0.03em] outline-none lg:mt-2">
                    {q.question}
                  </h2>
                  <p className="mt-2 text-[0.9375rem] text-[#6b706f]">{q.hint}</p>

                  <div role="radiogroup" aria-labelledby="sn-question" className="mt-6 grid gap-3 sm:grid-cols-2">
                    {q.options.map((o, i) => {
                      const on = answers[q.id] === o.id;
                      const none = !validOption(q.id, answers[q.id]);
                      const Icon = ICONS[`${q.id}:${o.id}`] ?? Compass;
                      return (
                        <button
                          key={o.id}
                          ref={(n) => {
                            opts.current[i] = n;
                          }}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          tabIndex={on || (none && i === 0) ? 0 : -1}
                          onClick={() => choose(q.id, o.id)}
                          onKeyDown={(e) => onOptionKey(e, i)}
                          className={`group relative flex items-start gap-4 rounded-[1.25rem] p-4 text-left ring-1 ring-inset transition-[background-color,box-shadow,transform] duration-300 active:scale-[0.99] sm:p-5 ${on ? "bg-brand-jade/[0.08] ring-brand-jade" : "bg-brand-white ring-brand-obsidian/10 hover:bg-brand-porcelain hover:ring-brand-obsidian/25"}`}
                        >
                          <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-[0.875rem] transition-colors duration-300 ${on ? "bg-brand-obsidian text-brand-jade" : "bg-brand-porcelain text-brand-emerald group-hover:bg-brand-white"}`}>
                            <Icon className="size-5" strokeWidth={1.6} />
                          </span>
                          <span className="min-w-0 flex-1 pr-6">
                            <span className="font-brand-ui block text-[1rem] leading-snug">{o.label}</span>
                            <span className="mt-1 block text-[0.875rem] leading-snug text-[#6b706f]">{o.description}</span>
                          </span>
                          <span aria-hidden className={`absolute right-4 top-4 grid size-5 place-items-center rounded-full transition-[opacity,transform] duration-300 ${on ? "scale-100 bg-brand-jade text-brand-obsidian opacity-100" : "scale-75 opacity-0"}`}>
                            <Check className="size-3" strokeWidth={2.75} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-brand-obsidian/[0.08] pt-6">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="font-brand-ui inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 text-[0.9375rem] ring-1 ring-inset ring-brand-obsidian/15 transition-colors hover:bg-brand-porcelain hover:ring-brand-obsidian/35 disabled:pointer-events-none disabled:opacity-35">
                      <ArrowLeft aria-hidden className="size-4" strokeWidth={1.75} />
                      Back
                    </button>
                    {maxReach > 0 ? (
                      <button type="button" onClick={restart} className="font-brand-ui inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-sm text-[#6b706f] transition-colors hover:text-brand-obsidian">
                        <RotateCcw aria-hidden className="size-3.5" strokeWidth={1.75} />
                        Start Again
                      </button>
                    ) : null}
                  </div>
                  <button type="submit" disabled={!validOption(q.id, answers[q.id])} className="font-brand-ui inline-flex min-h-12 items-center gap-3 rounded-full bg-brand-obsidian py-1.5 pl-6 pr-1.5 text-[0.9375rem] text-brand-white transition-colors hover:bg-brand-forest disabled:cursor-not-allowed disabled:bg-brand-obsidian/15 disabled:text-brand-obsidian/45">
                    {step + 1 < COUNT ? "Next" : "See Suggestions"}
                    <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand-white/10 text-brand-jade">
                      <ArrowRight className="size-4" strokeWidth={1.75} />
                    </span>
                  </button>
                </div>
              </form>
            ) : result ? (
              <div className="step-rise">
                <p className="font-brand-ui text-sm text-brand-emerald">Your suggestions</p>
                <h2 ref={heading} tabIndex={-1} className="font-brand-ui mt-2 text-[clamp(1.5rem,1.1rem+1.3vw,2.25rem)] leading-[1.1] tracking-[-0.035em] outline-none">
                  Areas to Explore
                </h2>
                <p className="brand-body mt-3 max-w-[40rem] text-[#4a4f4e]">Based on your answers, these areas of expertise are the most relevant. They are informational: the scope of any work is agreed in discussion.</p>

                {/* Answer summary (phones and tablets; desktop shows it in the sidebar). */}
                <ul aria-label="Your answers" className="mt-5 flex flex-wrap gap-2 lg:hidden">
                  {result.summary.map((s) => (
                    <li key={s.label} className="rounded-full bg-brand-porcelain px-3 py-1.5 text-[0.8125rem] text-[#4a4f4e]">
                      <span className="text-[#8a8f8e]">{s.label}:</span> {s.value}
                    </li>
                  ))}
                </ul>

                <article className="on-dark relative mt-6 overflow-hidden rounded-[1.5rem] bg-[linear-gradient(135deg,#181818_0%,#1c2626_55%,#233739_100%)] p-6 text-brand-white sm:p-8">
                  <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.2),transparent)]" />
                  <p className="font-brand-ui inline-flex items-center gap-2 rounded-full bg-brand-jade/15 px-3 py-1 text-xs text-brand-jade">Most relevant</p>
                  <h3 className="font-brand-ui mt-4 text-[clamp(1.375rem,1.1rem+0.9vw,1.875rem)] leading-tight tracking-[-0.03em]">{result.primary.service.title}</h3>
                  <p className="mt-2 text-[0.9375rem] text-white/70">{result.primary.service.summary}</p>
                  <p className="brand-body mt-4 max-w-[44rem] text-[#c9d2d0]">
                    <span className="text-brand-white">Why: </span>
                    {result.primary.why}
                  </p>
                  <Link href={serviceHref(result.primary.service.slug)} className="font-brand-ui mt-5 inline-flex items-center gap-1.5 text-sm text-brand-jade underline decoration-brand-jade/40 underline-offset-4 hover:decoration-brand-jade">
                    Read about this area
                    <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                  </Link>
                </article>

                {result.complementary.length ? (
                  <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                    {result.complementary.map((c) => (
                      <li key={c.key} className="flex flex-col rounded-[1.25rem] p-5 ring-1 ring-inset ring-brand-obsidian/10">
                        <h3 className="font-brand-ui text-[1.125rem] leading-tight tracking-[-0.02em]">{c.service.title}</h3>
                        <p className="mt-2 flex-1 text-[0.875rem] leading-relaxed text-[#5a5f5e]">{c.why}</p>
                        <Link href={serviceHref(c.service.slug)} className="font-brand-ui mt-4 inline-flex items-center gap-1.5 text-sm text-brand-emerald underline decoration-brand-jade/50 underline-offset-4 hover:decoration-brand-emerald">
                          Read more
                          <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="mt-7 flex flex-col gap-3 border-t border-brand-obsidian/[0.08] pt-6 sm:flex-row sm:flex-wrap sm:items-center">
                  <PillButton href={result.consultationHref} variant="dark">
                    Discuss Your Objectives
                  </PillButton>
                  <PillButton href={result.steps[0].href} variant="outline-dark">
                    {result.steps[0].label}
                  </PillButton>
                  <button type="button" onClick={restart} className="font-brand-ui inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-sm text-[#6b706f] transition-colors hover:text-brand-obsidian sm:ml-auto">
                    <RotateCcw aria-hidden className="size-3.5" strokeWidth={1.75} />
                    Start Again
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

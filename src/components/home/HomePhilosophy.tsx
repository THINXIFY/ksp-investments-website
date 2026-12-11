"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";

/** Media layers drift against the pointer by `depth` (px at the edge of the section). */
const drift = (depth: number) => ({ transform: `translate3d(calc(var(--mx, 0) * ${-depth}px), calc(var(--my, 0) * ${-depth}px), 0) scale(1.06)` }) as CSSProperties;

/** Rounded so server and client serialise identical attribute values (avoids hydration mismatches). */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Risk Awareness: a precision instrument of measured arcs and ticks. */
function Instrument() {
  const ticks = Array.from({ length: 72 }, (_, i) => i);
  return (
    <svg aria-hidden viewBox="0 0 400 400" className="absolute -right-[28%] -top-[32%] size-[112%] text-brand-jade">
      <g fill="none" stroke="currentColor">
        {[70, 110, 150, 190].map((r, i) => (
          <circle key={r} cx="200" cy="200" r={r} strokeOpacity={0.12 + i * 0.05} strokeWidth="0.8" />
        ))}
        <g className="brand-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          {ticks.map((i) => {
            const a = (i / 72) * Math.PI * 2;
            const r1 = i % 6 === 0 ? 172 : 180;
            return <line key={i} x1={r2(200 + Math.cos(a) * r1)} y1={r2(200 + Math.sin(a) * r1)} x2={r2(200 + Math.cos(a) * 190)} y2={r2(200 + Math.sin(a) * 190)} strokeOpacity={i % 6 === 0 ? 0.7 : 0.3} strokeWidth="0.8" />;
          })}
        </g>
        <path d="M200 200 L340 120" strokeOpacity="0.8" strokeWidth="1" />
        <path d="M60 200 A140 140 0 0 1 321 130" stroke="#cfede3" strokeOpacity="0.6" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="10" y1="200" x2="390" y2="200" strokeOpacity="0.15" strokeDasharray="2 6" />
        <line x1="200" y1="10" x2="200" y2="390" strokeOpacity="0.15" strokeDasharray="2 6" />
      </g>
      <circle cx="200" cy="200" r="5" fill="#cfede3" />
      <circle cx="340" cy="120" r="4" fill="currentColor" />
    </svg>
  );
}

interface PanelProps {
  n: string;
  title: string;
  text: string;
  className?: string;
  children: React.ReactNode;
  large?: boolean;
}

function Panel({ n, title, text, className = "", children, large = false }: PanelProps) {
  return (
    <li data-anim data-reveal-item className={`group relative isolate flex flex-col justify-end overflow-hidden rounded-[1.75rem] ring-1 ring-inset ring-white/[0.07] ${className}`}>
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">{children}</div>
      <div className="relative p-6 sm:p-7 lg:p-8">
        <p className="font-brand-ui flex items-center gap-3 text-sm text-brand-jade">
          <span className="tabular-nums">{n}</span>
          <span aria-hidden className="h-px w-8 bg-brand-jade/40 transition-[width] duration-700 ease-out-expo group-hover:w-14" />
        </p>
        <h3 className={`mt-4 font-brand-ui font-normal leading-[1.05] tracking-[-0.035em] text-brand-white ${large ? "text-[clamp(1.875rem,1.3rem+1.6vw,3rem)]" : "text-[1.5rem] lg:text-[1.625rem]"}`}>{title}</h3>
        <p className={`brand-body mt-3 text-[#cdd5d3] ${large ? "max-w-[28rem]" : "max-w-[22rem] text-[0.9375rem]"}`}>{text}</p>
      </div>
    </li>
  );
}

/**
 * Section 05: investment philosophy on a deep petrol and obsidian field. One dominant feature panel and three
 * complementary ones, each with its own material: architectural photography, a monochrome facade study, a precision
 * instrument and a sculptural tower. Media layers move gently against the pointer.
 */
export function HomePhilosophy() {
  const root = useRef<HTMLElement>(null);

  useSectionReveal(root, (el, desktop) => {
    if (!desktop || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  });

  const media = "absolute inset-0 transition-transform duration-[1200ms] ease-out";

  return (
    <section id="philosophy" ref={root} aria-labelledby="philosophy-heading" className="on-dark relative isolate overflow-hidden bg-[linear-gradient(180deg,#233739_0%,#1b2a2b_38%,#181818_100%)] pb-28 pt-20 text-brand-white sm:pb-32 lg:pb-36 lg:pt-24">
      <div aria-hidden className="brand-glow pointer-events-none absolute -left-[10%] top-[18%] -z-10 aspect-square w-[45%] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.18),transparent)] blur-2xl" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:7rem_100%]" />

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <BrandLabel tone="light" data-anim data-reveal>
              What Guides Us
            </BrandLabel>
            <h2 id="philosophy-heading" data-anim data-reveal className="brand-h2 mt-5">
              Strong Fundamentals.
              <span className="block text-brand-silver">Smarter Decisions.</span>
            </h2>
          </div>
          <div className="lg:col-span-5 lg:pb-2">
            <p data-anim data-reveal className="brand-body max-w-[30rem] text-[#c9d0ce]">
              We believe sound investment thinking starts with understanding businesses, examining risks and recognising the factors that support lasting commercial value.
            </p>
            <div data-anim data-reveal className="mt-7">
              <PillButton href="/investments" variant="white">
                Our Investment Philosophy
              </PillButton>
            </div>
          </div>
        </div>

        <ul data-reveal-group className="mt-14 grid gap-4 md:grid-cols-2 lg:mt-16 lg:grid-cols-12 lg:grid-rows-[17rem_19rem] lg:gap-5">
          <Panel n="01" title="Business Fundamentals" text="Understanding how businesses operate, compete and create value within their markets." large className="min-h-[26rem] md:col-span-2 lg:col-span-6 lg:row-span-2 lg:min-h-0">
            <div className={media} style={drift(14)}>
              <Image src="/images/approach-architecture.jpg" alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" quality={80} className="object-cover object-[50%_60%] transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.04]" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,59,55,0.25),rgba(16,16,16,0.15)_40%,rgba(10,18,17,0.92))]" />
          </Panel>

          <Panel n="02" title="Research & Insight" text="Using reliable information, market knowledge and careful analysis to develop informed views." className="min-h-[18rem] md:col-span-2 lg:col-span-6 lg:min-h-0">
            <div className={media} style={drift(8)}>
              <Image src="/images/ab-principles-bg.jpg" alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" quality={78} className="object-cover object-[50%_35%] grayscale" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(13,31,29,0.96)_0%,rgba(13,31,29,0.78)_45%,rgba(0,59,55,0.25)_100%)]" />
          </Panel>

          <Panel n="03" title="Risk Awareness" text="Recognising uncertainties, commercial challenges and potential risks before making decisions." className="min-h-[20rem] bg-brand-carbon lg:col-span-3 lg:min-h-0">
            <div className={media} style={drift(18)}>
              <Instrument />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-brand-carbon via-brand-carbon/85 to-transparent" />
          </Panel>

          <Panel n="04" title="Sustainable Value" text="Looking beyond short-term trends toward business strength, adaptability and lasting relevance." className="min-h-[20rem] lg:col-span-3 lg:min-h-0">
            <div className={media} style={drift(10)}>
              <Image src="/images/ab-tower.jpg" alt="" fill sizes="(min-width: 1024px) 24vw, (min-width: 768px) 50vw, 100vw" quality={78} className="object-cover object-[60%_30%] grayscale" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,59,55,0.35),rgba(10,18,17,0.55)_40%,rgba(10,18,17,0.95))]" />
          </Panel>
        </ul>
      </div>

      <StepEdge color="var(--color-brand-white)" side="left" width="40%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-white)" side="left" width="56%" height={2.25} className="md:hidden" />
    </section>
  );
}

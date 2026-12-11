"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";

const STAGES = [
  { n: "01", title: "Identify", text: "Recognise businesses and assets with relevant commercial potential.", img: { src: "/images/hero-bg.webp", position: "50% 55%" } },
  { n: "02", title: "Research", text: "Understand market conditions, business models and underlying fundamentals.", img: { src: "/images/inv-overview-tower.jpg", position: "50% 40%" } },
  { n: "03", title: "Analyse", text: "Examine financial performance, commercial factors and potential risks.", img: { src: "/images/ab-cta.jpg", position: "50% 50%" } },
  { n: "04", title: "Plan", text: "Consider investment structures, business objectives and suitable frameworks.", img: { src: "/images/partners-architecture.jpg", position: "50% 50%" } },
  { n: "05", title: "Review", text: "Monitor developments and respond to changing business conditions.", img: { src: "/images/home-philosophy-dusk.webp", position: "50% 60%" } },
] as const;

/**
 * Section 07: a compact, scroll-responsive journey. As each stage crosses the reading line it becomes active, the
 * pathway draws on with scroll, and the presentation card beside it (sticky within the list's height only) updates.
 * Every stage is also directly selectable. No scroll hijacking; on phones it is a simple vertical sequence.
 */
export function HomeApproach() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useSectionReveal(root, (el, desktop) => {
    const list = el.querySelector("[data-journey]");
    const fill = el.querySelector("[data-journey-fill]");
    if (fill && list) {
      gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 62%", end: "bottom 62%", scrub: 0.6 } });
    }
    if (!desktop) return;
    const triggers = Array.from(el.querySelectorAll<HTMLElement>("[data-stage]")).map((row, i) =>
      ScrollTrigger.create({ trigger: row, start: "top 62%", end: "bottom 62%", onToggle: (self) => self.isActive && setActive(i) }),
    );
    return () => triggers.forEach((t) => t.kill());
  });

  const s = STAGES[active];

  return (
    <section id="approach" ref={root} aria-labelledby="approach-heading" className="relative isolate overflow-x-clip bg-brand-porcelain pb-28 pt-20 text-brand-obsidian sm:pb-32 lg:pb-36 lg:pt-24">
      {/* Architectural detail: fine column rules and a large faint arch. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] [background-image:linear-gradient(to_right,rgba(51,67,64,0.06)_1px,transparent_1px)] [background-size:7rem_100%]" />
      <div aria-hidden className="pointer-events-none absolute -right-40 top-20 -z-10 h-[40rem] w-[26rem] rounded-t-full border border-brand-emerald/10" />

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 xl:grid-cols-12 xl:items-end xl:gap-12">
          <div className="xl:col-span-6">
            <BrandLabel data-anim data-reveal>
              How We Work
            </BrandLabel>
            <h2 id="approach-heading" data-anim data-reveal data-lines className="brand-h2 mt-5">
              From Initial Insight
              <span className="block text-brand-emerald/60">to Informed Action.</span>
            </h2>
          </div>
          <div className="xl:col-span-6 xl:pb-2 xl:pl-10">
            <p data-anim data-reveal className="brand-body max-w-[30rem] text-[#4a4f4e]">
              A clear process that brings together market research, business analysis and careful decision-making.
            </p>
            <div data-anim data-reveal className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:flex-nowrap sm:items-center [&>a]:whitespace-nowrap">
              <PillButton href="/investments#approach" variant="dark">
                Explore Our Process
              </PillButton>
              <PillButton href="/investor-challenge" variant="outline-dark">
                Take the Investor Challenge
              </PillButton>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-14">
          {/* Journey. */}
          <ol data-journey className="relative lg:col-span-6">
            <span aria-hidden className="absolute bottom-6 left-[1.6rem] top-6 w-px bg-brand-obsidian/10 sm:left-[2.1rem]" />
            <span aria-hidden data-journey-fill className="absolute bottom-6 left-[1.6rem] top-6 w-px origin-top bg-brand-jade sm:left-[2.1rem]" />
            {STAGES.map((x, i) => {
              const on = i === active;
              return (
                <li key={x.n} data-stage className="relative">
                  <button data-nav-sound type="button" aria-pressed={on} onClick={() => setActive(i)} className="group flex w-full items-start gap-5 py-5 text-left sm:gap-7 lg:py-7">
                    <span className={`relative z-10 grid size-[3.25rem] shrink-0 place-items-center rounded-full font-brand-ui text-sm tabular-nums transition-[background-color,color,box-shadow] duration-500 sm:size-[4.25rem] sm:text-base ${on ? "bg-brand-obsidian text-brand-jade shadow-[0_0_0_6px_rgba(112,187,165,0.15)]" : "bg-brand-porcelain text-brand-obsidian/65 ring-1 ring-inset ring-brand-obsidian/15 group-hover:text-brand-obsidian"}`}>
                      {x.n}
                    </span>
                    <span className="flex-1 pt-2 sm:pt-3">
                      <span className={`block font-brand-ui text-[clamp(1.75rem,1.2rem+1.8vw,3rem)] font-normal leading-none tracking-[-0.045em] transition-colors duration-500 ${on ? "text-brand-obsidian" : "text-brand-obsidian/30 group-hover:text-brand-obsidian/60"}`}>{x.title}</span>
                      <span className={`brand-body mt-3 block max-w-[28rem] text-[#4a4f4e] transition-opacity duration-500 lg:transition-[opacity] ${on ? "opacity-100" : "lg:opacity-40"}`}>{x.text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Presentation card (desktop). */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-28">
              <div aria-live="polite" className="relative h-[32rem] overflow-hidden rounded-[2rem] bg-brand-obsidian">
                {STAGES.map((x, i) => (
                  <div key={x.n} aria-hidden={i !== active} className={`absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}>
                    <Image src={x.img.src} alt="" fill sizes="45vw" quality={78} className="object-cover saturate-[0.85]" style={{ objectPosition: x.img.position }} />
                  </div>
                ))}
                <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,16,16,0.2),transparent_35%,rgba(8,16,15,0.9))]" />
                <span aria-hidden className="absolute right-7 top-5 font-brand-ui text-[9rem] font-light leading-none tracking-[-0.06em] text-white/15">
                  <span key={active} className="block animate-[brand-rise_0.9s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none">
                    {s.n}
                  </span>
                </span>
                <div key={`t${active}`} className="absolute inset-x-0 bottom-0 p-9 text-brand-white">
                  <p className="brand-label animate-[brand-rise_0.8s_cubic-bezier(0.16,1,0.3,1)_both] text-brand-jade motion-reduce:animate-none">Stage {s.n}</p>
                  <p className="mt-3 animate-[brand-rise_0.8s_0.08s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[2.5rem] leading-none tracking-[-0.04em] motion-reduce:animate-none">{s.title}</p>
                  <p className="brand-body mt-3 max-w-[26rem] animate-[brand-rise_0.8s_0.16s_cubic-bezier(0.16,1,0.3,1)_both] text-[#d5dcda] motion-reduce:animate-none">{s.text}</p>
                </div>
              </div>
              <div aria-hidden className="mt-5 flex gap-1.5">
                {STAGES.map((x, i) => (
                  <span key={x.n} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-brand-jade" : "bg-brand-obsidian/10"}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <StepEdge color="var(--color-brand-obsidian)" side="right" width="38%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-obsidian)" side="right" width="52%" height={2.25} className="md:hidden" />
    </section>
  );
}

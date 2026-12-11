"use client";

import { useRef } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { OBJECTIVES } from "@/data/partnerships-page";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 04 Building Value Together: light asymmetric editorial. A sticky heading column on the left; on the right the four
 * collaboration objectives in two offset columns, each with a photograph that eases in on hover. Objectives are
 * presented as possibilities, not promised outcomes.
 */
export function PartnersValue() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);

  const card = (o: (typeof OBJECTIVES)[number], i: number) => (
    <li key={o.title} className="group">
      <div className="relative h-[13rem] overflow-hidden rounded-[1.5rem] bg-brand-obsidian sm:h-[15rem]">
        <Image src={o.image.src} alt={o.image.alt} fill sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 100vw" quality={78} className="object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.06] motion-reduce:transition-none" style={{ objectPosition: o.image.position }} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(0,59,55,0.35))]" />
        <span className="font-brand-ui absolute left-4 top-4 rounded-full bg-brand-white px-2.5 py-0.5 text-xs tabular-nums text-brand-obsidian">{pad(i + 1)}</span>
      </div>
      <div className="relative pt-5">
        <span aria-hidden className="absolute left-0 top-0 h-[2px] w-10 bg-brand-jade transition-[width] duration-500 ease-out-expo group-hover:w-full" />
        <h3 className="font-brand-ui text-[1.3125rem] leading-tight tracking-[-0.025em]">{o.title}</h3>
        <p className="brand-body mt-2 text-[0.9375rem] text-[#4a4f4e]">{o.text}</p>
      </div>
    </li>
  );

  return (
    <section id="building-value" ref={root} aria-labelledby="pv-heading" className="relative bg-brand-porcelain pb-24 pt-20 text-brand-obsidian sm:pb-28 lg:pb-28 lg:pt-24">
      <div className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <BrandLabel data-anim data-reveal>
              Building Value Together
            </BrandLabel>
            <h2 id="pv-heading" data-anim data-reveal className="brand-h2 mt-5">
              Where Collaboration
              <span className="block text-brand-emerald/60">Creates Opportunity.</span>
            </h2>
            <p data-anim data-reveal className="brand-body mt-5 max-w-[26rem] text-[#4a4f4e]">
              Every partnership is different. These are the objectives a well-matched collaboration can help both sides pursue.
            </p>
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 sm:gap-6 lg:col-span-8 lg:gap-8">
          <ul data-fx="rise" className="space-y-10">
            {OBJECTIVES.filter((_, i) => i % 2 === 0).map((o) => card(o, OBJECTIVES.indexOf(o)))}
          </ul>
          <ul data-fx="rise" className="space-y-10 sm:mt-20">
            {OBJECTIVES.filter((_, i) => i % 2 === 1).map((o) => card(o, OBJECTIVES.indexOf(o)))}
          </ul>
        </div>
      </div>
    </section>
  );
}

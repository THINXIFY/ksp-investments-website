"use client";

import { useRef } from "react";
import { ChartNoAxesCombined, Compass, Scale, ShieldCheck, type LucideIcon } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";

const VALUES: { title: string; text: string; icon: LucideIcon }[] = [
  { title: "Integrity", text: "Approaching business relationships with honesty and professionalism.", icon: ShieldCheck },
  { title: "Commercial Insight", text: "Understanding the fundamentals behind businesses and markets.", icon: ChartNoAxesCombined },
  { title: "Responsible Judgment", text: "Recognising risks and evaluating opportunities carefully.", icon: Scale },
  { title: "Forward Thinking", text: "Considering innovation, adaptability and future business potential.", icon: Compass },
];

/**
 * Section 05, "What Defines Us": an editorial header and a 2×2 grid of value panels. Panels are white on porcelain;
 * on hover or keyboard focus a panel turns deep petrol with white type and jade accents (400ms). Panels reveal with a
 * light stagger; descriptions stay visible at all times.
 */
export function AboutValues() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);

  return (
    <section id="values" ref={root} aria-labelledby="values-heading" className="relative bg-brand-porcelain py-16 text-brand-obsidian sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              What Defines Us
            </BrandLabel>
            <h2 id="values-heading" data-anim data-reveal className="brand-h2 mt-5">
              Clear Principles.
              <span className="block text-brand-emerald/60">Stronger Business Thinking.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[28rem] text-[#4a4f4e] lg:col-span-5 lg:justify-self-end lg:pb-2">
            Our values shape how we understand businesses, evaluate opportunities and develop commercial relationships.
          </p>
        </div>

        <ul data-fx="converge" className="mt-8 grid gap-3 sm:mt-10 sm:gap-4 md:grid-cols-2 lg:mt-12 lg:gap-5">
          {VALUES.map((v, i) => {
            const Icon = v.icon;
            return (
              <li key={v.title}>
                <article
                  tabIndex={0}
                  aria-labelledby={`value-${i}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-brand-white p-5 outline-none ring-1 ring-inset ring-brand-obsidian/[0.07] transition-[background-color,box-shadow] duration-[400ms] ease-out hover:bg-brand-petrol hover:shadow-[0_30px_60px_-35px_rgba(35,55,57,0.7)] hover:ring-brand-petrol focus-visible:bg-brand-petrol focus-visible:ring-2 focus-visible:ring-brand-jade sm:p-8 lg:p-9"
                >
                  {/* Accent line: a short jade rule that extends across the panel when active. */}
                  <span aria-hidden className="absolute inset-x-5 top-0 h-px bg-brand-obsidian/[0.06] transition-colors duration-[400ms] group-hover:bg-white/10 group-focus-visible:bg-white/10 sm:inset-x-8 lg:inset-x-9" />
                  <span aria-hidden className="absolute inset-x-5 top-0 h-[2px] sm:inset-x-8 lg:inset-x-9">
                    <span className="block h-full w-10 bg-brand-jade transition-[width] duration-[400ms] ease-out group-hover:w-full group-focus-visible:w-full" />
                  </span>

                  <div className="flex items-start justify-between gap-4">
                    <span className="font-brand-ui text-[2.25rem] font-light leading-none tracking-[-0.05em] text-brand-obsidian/20 tabular-nums transition-colors duration-[400ms] group-hover:text-brand-jade group-focus-visible:text-brand-jade sm:text-[3.5rem] lg:text-[4rem]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="grid size-10 shrink-0 place-items-center rounded-full text-brand-emerald ring-1 ring-inset ring-brand-obsidian/10 transition-colors duration-[400ms] group-hover:bg-white/[0.06] group-hover:text-brand-jade group-hover:ring-brand-jade/40 group-focus-visible:text-brand-jade group-focus-visible:ring-brand-jade/40 sm:size-12">
                      <Icon strokeWidth={1.5} className="size-5" />
                    </span>
                  </div>

                  <h3 id={`value-${i}`} className="mt-5 font-brand-ui text-[1.3125rem] leading-tight tracking-[-0.03em] transition-colors duration-[400ms] group-hover:text-brand-white group-focus-visible:text-brand-white sm:mt-8 lg:mt-9 lg:text-[1.75rem]">
                    {v.title}
                  </h3>
                  <p className="brand-body mt-2 max-w-[28rem] sm:mt-3 text-[0.9375rem] text-[#4a4f4e] transition-colors duration-[400ms] group-hover:text-[#c9d2d0] group-focus-visible:text-[#c9d2d0] sm:text-base">{v.text}</p>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

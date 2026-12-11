"use client";

import { useRef } from "react";
import { Building2, Crosshair, ShieldCheck, Telescope, TrendingUp, Wallet, type LucideIcon } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { CRITERIA } from "@/data/investments";

const ICONS: LucideIcon[] = [Building2, TrendingUp, Wallet, Crosshair, ShieldCheck, Telescope];

/** Grid placement per panel: three rows of two with alternating widths (7/5, 5/7, 7/5) on desktop. */
const LAYOUT = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7", "lg:col-span-7", "lg:col-span-5"];

/**
 * 06 Evaluation Criteria: porcelain, an asymmetric six-panel framework (alternating 7/5 and 5/7 columns). All content is visible at rest; on hover or
 * keyboard focus a panel turns deep forest with white type and its jade accent line runs across the top.
 */
export function InvCriteria() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root, (el, desktop) => {
    // Panels converge from alternating sides as each row scrolls in.
    el.querySelectorAll("[data-crit]").forEach((n, i) =>
      gsap.fromTo(
        n,
        { x: (i % 2 ? 1 : -1) * (desktop ? 70 : 24), autoAlpha: 0 },
        { x: 0, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: n, start: "top 96%", end: "top 70%", scrub: 0.6 } },
      ),
    );
  });

  return (
    <section id="criteria" ref={root} aria-labelledby="inv-criteria-heading" className="relative bg-brand-porcelain pb-20 pt-16 text-brand-obsidian sm:pb-24 lg:pb-28 lg:pt-20">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              What We Consider
            </BrandLabel>
            <h2 id="inv-criteria-heading" data-anim data-reveal className="brand-h2 mt-5">
              The Fundamentals
              <span className="block text-brand-emerald/60">Behind Every Opportunity.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[28rem] text-[#4a4f4e] lg:col-span-5 lg:justify-self-end lg:pb-2">
            We consider the individual characteristics of businesses and assets, from commercial performance to strategic relevance.
          </p>
        </div>

        <ul className="mt-10 grid gap-3 sm:gap-4 md:grid-cols-2 lg:mt-12 lg:grid-cols-12 lg:gap-5">
          {CRITERIA.map((c, i) => {
            const Icon = ICONS[i];
            const wide = LAYOUT[i] === "lg:col-span-7";
            return (
              <li key={c.title} data-crit className={LAYOUT[i]}>
                <article
                  tabIndex={0}
                  aria-labelledby={`criterion-${i}`}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-brand-white p-6 outline-none ring-1 ring-inset ring-brand-obsidian/[0.07] transition-[background-color,box-shadow] duration-[400ms] ease-out hover:bg-brand-forest hover:ring-brand-forest focus-visible:bg-brand-forest focus-visible:ring-2 focus-visible:ring-brand-jade sm:p-8 ${
                    wide ? "lg:flex-row lg:items-end lg:gap-10" : ""
                  }`}
                >
                  <span aria-hidden className="absolute inset-x-6 top-0 h-[2px] sm:inset-x-8">
                    <span className="block h-full w-10 bg-brand-jade transition-[width] duration-[400ms] ease-out group-hover:w-full group-focus-visible:w-full" />
                  </span>

                  <div className={`flex items-start justify-between gap-4 ${wide ? "lg:w-[11rem] lg:shrink-0 lg:self-stretch" : ""}`}>
                    <span aria-hidden data-n={String(i + 1).padStart(2, "0")} className={`font-brand-ui font-light leading-none tracking-[-0.05em] text-brand-obsidian/20 tabular-nums before:content-[attr(data-n)] transition-colors duration-[400ms] group-hover:text-brand-jade group-focus-visible:text-brand-jade ${wide ? "text-[2.5rem] lg:text-[5rem]" : "text-[2.5rem] lg:text-[3rem]"}`}>
                    </span>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full text-brand-emerald ring-1 ring-inset ring-brand-obsidian/10 transition-colors duration-[400ms] group-hover:text-brand-jade group-hover:ring-brand-jade/40 group-focus-visible:text-brand-jade group-focus-visible:ring-brand-jade/40 lg:hidden">
                      <Icon strokeWidth={1.5} className="size-5" />
                    </span>
                  </div>

                  <div className={`mt-6 ${wide ? "lg:mt-0 lg:flex-1" : ""}`}>
                    <span className="mb-5 hidden size-11 place-items-center rounded-full text-brand-emerald ring-1 ring-inset ring-brand-obsidian/10 transition-colors duration-[400ms] group-hover:text-brand-jade group-hover:ring-brand-jade/40 group-focus-visible:text-brand-jade group-focus-visible:ring-brand-jade/40 lg:grid">
                      <Icon strokeWidth={1.5} className="size-5" />
                    </span>
                    <h3 id={`criterion-${i}`} className="font-brand-ui text-[1.3125rem] leading-tight tracking-[-0.03em] transition-colors duration-[400ms] group-hover:text-brand-white group-focus-visible:text-brand-white lg:text-[1.5rem]">
                      {c.title}
                    </h3>
                    <p className={`brand-body mt-2 text-[0.9375rem] text-[#4a4f4e] transition-colors duration-[400ms] group-hover:text-[#c9d2d0] group-focus-visible:text-[#c9d2d0] max-w-[28rem]`}>{c.text}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

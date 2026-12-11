"use client";

import { useRef } from "react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { SECTOR_PAGES } from "@/data/sector-pages";
import { INVESTMENT_SECTORS } from "@/data/investment-sectors";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Sector page, section 03: the four areas of interest as an editorial ledger on porcelain. Each row carries a number,
 * title, description and a minimal icon; on hover or keyboard focus a row turns deep forest with white type, its jade
 * rule grows and the icon fills. Rows rise in with the scroll. All content is readable without interaction.
 */
export function SectorAreas({ slug }: { slug: string }) {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);
  const page = SECTOR_PAGES[slug];
  const sector = INVESTMENT_SECTORS.find((s) => s.slug === slug);
  if (!page || !sector) return null;

  return (
    <section id="areas" ref={root} aria-labelledby="sector-areas-heading" className="relative bg-brand-porcelain pb-24 pt-14 text-brand-obsidian sm:pb-24 lg:pb-20 lg:pt-12">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Areas of Interest
            </BrandLabel>
            <h2 id="sector-areas-heading" data-anim data-reveal className="brand-h2 mt-5">
              Where We See <span className="text-brand-emerald/60">Potential.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[26rem] text-[#4a4f4e] lg:col-span-5 lg:justify-self-end lg:pb-2">
            Four areas within {sector.title} that we consider most relevant to long-term commercial value.
          </p>
        </div>

        <ul data-fx="rise" className="mt-8 grid gap-3 lg:grid-cols-2 lg:gap-4">
          {page.areas.map((a, i) => {
            const Icon = a.icon;
            return (
              <li key={a.title}>
                <article
                  tabIndex={0}
                  aria-labelledby={`area-${i}`}
                  className="group relative flex h-full items-start gap-5 overflow-hidden rounded-[1.5rem] bg-brand-white p-6 outline-none ring-1 ring-inset ring-brand-obsidian/[0.07] transition-[background-color,box-shadow] duration-[400ms] ease-out hover:bg-brand-forest hover:ring-brand-forest focus-visible:bg-brand-forest focus-visible:ring-2 focus-visible:ring-brand-jade sm:gap-6 sm:p-6"
                >
                  {/* Jade rule on the leading edge: grows to full height when active. */}
                  <span aria-hidden className="absolute left-0 top-6 h-8 w-[3px] rounded-r-full bg-brand-jade transition-[top,height] duration-[400ms] ease-out group-hover:top-0 group-hover:h-full group-focus-visible:top-0 group-focus-visible:h-full sm:top-7" />
                  <span className="font-brand-ui w-12 shrink-0 text-[2.25rem] font-light leading-none tracking-[-0.05em] text-brand-obsidian/20 tabular-nums transition-colors duration-[400ms] group-hover:text-brand-jade group-focus-visible:text-brand-jade sm:w-14 sm:text-[2.75rem]">
                    {pad(i + 1)}
                  </span>
                  <div className="min-w-0 flex-1 pt-1">
                    <h3 id={`area-${i}`} className="font-brand-ui text-[1.25rem] leading-tight tracking-[-0.025em] transition-colors duration-[400ms] group-hover:text-brand-white group-focus-visible:text-brand-white lg:text-[1.375rem]">
                      {a.title}
                    </h3>
                    <p className="brand-body mt-2 text-[0.9375rem] text-[#4a4f4e] transition-colors duration-[400ms] group-hover:text-[#c9d2d0] group-focus-visible:text-[#c9d2d0]">{a.text}</p>
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full text-brand-emerald ring-1 ring-inset ring-brand-obsidian/10 transition-[background-color,color,box-shadow,transform] duration-[400ms] group-hover:rotate-[-8deg] group-hover:bg-brand-jade group-hover:text-brand-obsidian group-hover:ring-brand-jade group-focus-visible:bg-brand-jade group-focus-visible:text-brand-obsidian">
                    <Icon aria-hidden strokeWidth={1.5} className="size-5" />
                  </span>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

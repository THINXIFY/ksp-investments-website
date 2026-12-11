"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";
import { SECTOR_PAGES } from "@/data/sector-pages";
import { INVESTMENT_SECTORS } from "@/data/investment-sectors";
import { categoryTitle } from "@/data/investments";
import { sectorLink } from "@/data/navigation";

/**
 * Sector page, section 04: a compact dark invitation. Copy and the two buttons on the left; two related sectors as
 * small photographic links on the right. Steps up out of the porcelain section above and runs into the footer.
 */
export function SectorCta({ slug }: { slug: string }) {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);
  const page = SECTOR_PAGES[slug];
  if (!page) return null;
  const related = page.related.map((r) => INVESTMENT_SECTORS.find((s) => s.slug === r)).filter((s): s is NonNullable<typeof s> => !!s);

  return (
    <section id="sector-cta" ref={root} aria-labelledby="sector-cta-heading" className="relative bg-brand-porcelain">
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="42%" height={3.5} className="bottom-auto! -top-px! z-20! hidden rotate-180 md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="52%" height={2.25} className="bottom-auto! -top-px! z-20! flex rotate-180 md:hidden" />
      <div className="on-dark relative isolate overflow-hidden bg-[linear-gradient(120deg,#101010_0%,#161818_45%,#1b2d2d_80%,#1f3233_100%)] text-brand-white">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-[10%] top-[10%] aspect-square w-[40%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.6),transparent)] blur-2xl" />
          <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:7rem_100%]" />
        </div>

        <div className="mx-auto grid max-w-[86rem] gap-10 px-5 pb-14 pt-20 sm:px-8 sm:pb-16 sm:pt-24 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-12 lg:pb-12 lg:pt-20">
          <div className="lg:col-span-6">
            <BrandLabel tone="light" data-anim data-reveal>
              Let&rsquo;s Connect
            </BrandLabel>
            <h2 id="sector-cta-heading" data-anim data-reveal className="mt-5 font-brand-ui text-[clamp(1.875rem,1rem+2.4vw,3rem)] font-normal leading-[1.02] tracking-[-0.05em]">
              Have an Opportunity
              <span className="brand-gradient-text block pb-[0.06em]">in This Sector?</span>
            </h2>
            <p data-anim data-reveal className="brand-body mt-5 max-w-[30rem] text-[#c9d2d0]">
              Introduce a business, asset or project and we will consider whether it aligns with our investment interests.
            </p>
            <div data-anim data-reveal className="mt-7 flex flex-wrap gap-3">
              <PillButton href="/contact" variant="white">
                Contact Us
              </PillButton>
              <PillButton href="/investments#sectors" variant="outline-light">
                Explore All Sectors
              </PillButton>
            </div>
          </div>

          {/* Related sectors. */}
          <div className="lg:col-span-6">
            <p data-anim data-reveal className="font-brand-ui text-sm text-brand-silver">
              Related sectors
            </p>
            <ul data-fx="rise" className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((s) => (
                <li key={s.slug}>
                  <Link href={sectorLink(s.slug)} className="group relative isolate flex h-[10rem] flex-col justify-end overflow-hidden rounded-[1.5rem] p-5 outline-none ring-1 ring-inset ring-white/10 focus-visible:ring-2 focus-visible:ring-brand-jade sm:h-[11.5rem]">
                    <div aria-hidden className="absolute inset-0 -z-10">
                      <Image src={s.image.src} alt="" fill sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw" quality={75} className="object-cover transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.06] motion-reduce:transition-none" style={{ objectPosition: s.image.position }} />
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,16,16,0.1)_20%,rgba(16,16,16,0.85))]" />
                    </div>
                    <span className="font-brand-ui text-xs text-brand-jade">{categoryTitle(s.group)}</span>
                    <span className="mt-1 flex items-end justify-between gap-3">
                      <span className="font-brand-ui text-[1.1875rem] leading-tight tracking-[-0.025em]">{s.title}</span>
                      <span aria-hidden className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-white text-brand-obsidian transition-colors duration-300 group-hover:bg-brand-jade">
                        <ArrowRight strokeWidth={1.6} className="size-3.5 transition-transform duration-500 ease-out-expo group-hover:translate-x-7" />
                        <ArrowRight strokeWidth={1.6} className="absolute size-3.5 -translate-x-7 transition-transform duration-500 ease-out-expo group-hover:translate-x-0" />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

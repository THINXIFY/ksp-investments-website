"use client";

import { useRef, type CSSProperties } from "react";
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

/**
 * Sector page hero (all sector pages): a full-bleed industry photograph under a clean obsidian overlay, with left-aligned
 * type, one call to action and a quiet link back to the directory. Deliberately simpler than the framed split heroes
 * of About and Investments. Fixed height on desktop (485px). The photograph settles slowly on load and drifts with the
 * scroll; the copy eases away as the hero leaves.
 */
export function SectorHero({ slug }: { slug: string }) {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);
  const page = SECTOR_PAGES[slug];
  const index = INVESTMENT_SECTORS.findIndex((s) => s.slug === slug);
  const sector = INVESTMENT_SECTORS[index];
  if (!page || !sector) return null;
  const { hero } = page;
  const enter = (d: number) => ({ "--enter-delay": `${d}s` }) as CSSProperties;

  return (
    <section ref={root} aria-labelledby="sector-hero-heading" className="on-dark relative isolate overflow-hidden bg-brand-obsidian text-brand-white lg:h-[30.3125rem]">
      {/* Photograph and overlay. */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div data-parallax className="absolute inset-x-0 -top-[8%] h-[116%]">
          <div className="hero-frame-zoom absolute inset-0">
            <Image src={hero.image.src} alt="" fill priority sizes="100vw" quality={82} className="object-cover" style={{ objectPosition: hero.image.position }} />
          </div>
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,16,16,0.55),rgba(16,16,16,0.82))] lg:bg-[linear-gradient(90deg,rgba(16,16,16,0.94)_0%,rgba(16,16,16,0.82)_34%,rgba(16,16,16,0.35)_68%,rgba(16,16,16,0.15)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,59,55,0.18),transparent_40%,rgba(16,16,16,0.45))]" />
      </div>
      <span className="sr-only">{hero.image.alt}</span>

      <div data-fx="exit" className="relative mx-auto flex h-full max-w-[86rem] flex-col justify-end px-5 pb-24 pt-32 sm:px-8 sm:pb-24 lg:px-12 lg:pb-[4.75rem] lg:pt-24">
        <BrandLabel tone="light" className="brand-enter" style={enter(0.05)}>
          {categoryTitle(sector.group)}
        </BrandLabel>
        <h1 id="sector-hero-heading" className="mt-4 max-w-[40rem] font-brand-ui text-[clamp(2.125rem,1rem+2.6vw,3.25rem)] font-normal leading-[1.02] tracking-[-0.05em]">
          <span className="brand-enter block" style={enter(0.12)}>
            {hero.lines[0]}
          </span>
          <span className="brand-enter block" style={enter(0.22)}>
            <span className="brand-gradient-text pb-[0.06em]">{hero.lines[1]}</span>
          </span>
        </h1>
        <p className="brand-body brand-enter mt-4 max-w-[32rem] text-[#d0d8d6]" style={enter(0.34)}>
          {hero.description}
        </p>
        <div className="brand-enter mt-6 flex flex-wrap items-center gap-x-6 gap-y-3" style={enter(0.46)}>
          <PillButton href="/contact?type=investment#enquiry-form" variant="white">
            Discuss an Opportunity
          </PillButton>
          <Link href="/investments#sectors" className="group font-brand-ui inline-flex min-h-11 items-center gap-2 text-sm text-brand-white/85 hover:text-brand-white">
            <span className="border-b border-brand-jade/50 pb-0.5 transition-colors group-hover:border-brand-white">All sectors</span>
            <ArrowRight aria-hidden strokeWidth={1.6} className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <p className="font-brand-ui pointer-events-none absolute bottom-[4.75rem] right-12 hidden text-xs tabular-nums text-white/55 lg:block">
        Sector <span className="text-brand-jade">{String(index + 1).padStart(2, "0")}</span> / {String(INVESTMENT_SECTORS.length).padStart(2, "0")}
      </p>

      <StepEdge color="var(--color-brand-white)" side="left" width="46%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-white)" side="left" width="60%" height={2.25} className="md:hidden" />
    </section>
  );
}

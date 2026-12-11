"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { SECTOR_PAGES } from "@/data/sector-pages";
import { INVESTMENT_SECTORS } from "@/data/investment-sectors";
import { categoryTitle } from "@/data/investments";
import { categoryHref } from "@/data/navigation";

/**
 * Sector page, section 02: light editorial overview. A large photograph opens from an inset frame as it scrolls in,
 * with an optional detail photograph drifting over its corner; the industry heading and two paragraphs sit beside it.
 */
export function SectorOverview({ slug }: { slug: string }) {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);
  const page = SECTOR_PAGES[slug];
  const sector = INVESTMENT_SECTORS.find((s) => s.slug === slug);
  if (!page || !sector) return null;
  const { overview } = page;

  return (
    <section id="overview" ref={root} aria-labelledby="sector-overview-heading" className="relative bg-brand-white pb-20 pt-12 text-brand-obsidian sm:pb-20 lg:pb-12 lg:pt-8">
      <div className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-12">
        {/* Photography. */}
        <div className={`relative lg:col-span-6 ${overview.detail ? "pb-10 sm:pb-14 lg:pb-0" : ""}`}>
          <div data-fx="clip" className="relative h-[19rem] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:h-[24rem] lg:h-[23rem]">
            <div data-parallax className="absolute inset-x-0 -top-[8%] h-[116%]">
              <Image src={overview.image.src} alt={overview.image.alt} fill sizes="(min-width: 1024px) 46vw, 100vw" quality={80} className="object-cover" style={{ objectPosition: overview.image.position }} />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(0,59,55,0.3))]" />
          </div>
          {overview.detail ? (
            <div data-fx="drift" data-fx-speed="34" className="absolute -bottom-2 right-4 w-[46%] sm:right-6 lg:-bottom-8 lg:-right-6 lg:w-[38%]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] shadow-[0_30px_60px_-30px_rgba(16,16,16,0.55)] ring-[6px] ring-brand-white">
                <Image src={overview.detail.src} alt={overview.detail.alt} fill sizes="(min-width: 1024px) 20vw, 46vw" quality={78} className="object-cover" style={{ objectPosition: overview.detail.position }} />
              </div>
            </div>
          ) : null}
        </div>

        {/* Editorial copy. */}
        <div className="lg:col-span-6 lg:pl-2">
          <BrandLabel data-anim data-reveal>
            Sector Overview
          </BrandLabel>
          <h2 id="sector-overview-heading" data-anim data-reveal className="brand-h2 mt-5">
            {overview.heading[0]}
            <span className="block text-brand-emerald/60">{overview.heading[1]}</span>
          </h2>
          <div data-anim data-reveal className="brand-body mt-5 max-w-[38rem] space-y-3 text-[#4a4f4e]">
            <p>{overview.paragraphs[0]}</p>
            <p>{overview.paragraphs[1]}</p>
          </div>
          <div data-anim data-reveal className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-brand-obsidian/10 pt-4">
            <p className="font-brand-ui text-sm text-brand-obsidian/65">
              Category <span className="text-brand-jade">&middot;</span> <span className="text-brand-obsidian">{categoryTitle(sector.group)}</span>
            </p>
            <Link href={categoryHref(sector.group)} className="group font-brand-ui inline-flex min-h-11 items-center gap-2 text-sm text-brand-emerald">
              <span className="border-b border-brand-jade/50 pb-0.5 transition-colors group-hover:border-brand-emerald">View related sectors</span>
              <ArrowUpRight aria-hidden strokeWidth={1.6} className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

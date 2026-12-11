"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { StepEdge } from "@/components/brand/StepEdge";

const LINKS = [
  { title: "Explore Investments", text: "Sixteen sectors across four investment categories.", href: "/investments", image: { src: "/images/ab-real-assets.jpg", position: "50% 45%" } },
  { title: "Discover Our Expertise", text: "Nine areas of business and consulting expertise.", href: "/services", image: { src: "/images/approach-architecture.jpg", position: "50% 55%" } },
  { title: "Explore Partnerships", text: "Ways to collaborate and build value together.", href: "/partnerships", image: { src: "/images/partners-architecture.jpg", position: "50% 40%" } },
];

/** Contact, section 05: a compact deep-forest band with three onward routes, running into the footer. */
export function ContactExplore() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);

  return (
    <section id="explore" ref={root} aria-labelledby="explore-heading" className="relative bg-brand-porcelain">
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="42%" height={3.5} className="bottom-auto! -top-px! z-20! hidden rotate-180 md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="52%" height={2.25} className="bottom-auto! -top-px! z-20! flex rotate-180 md:hidden" />
      <div className="on-dark relative isolate overflow-hidden bg-[linear-gradient(160deg,#003b37_0%,#0f2b29_55%,#101010_100%)] text-brand-white">
        <div className="mx-auto max-w-[86rem] px-5 pb-16 pt-24 sm:px-8 sm:pb-20 lg:px-12 lg:pb-20 lg:pt-24">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <BrandLabel tone="light" data-anim data-reveal>
                Keep Exploring
              </BrandLabel>
              <h2 id="explore-heading" data-anim data-reveal className="mt-5 font-brand-ui text-[clamp(1.875rem,1rem+2.4vw,3rem)] font-normal leading-[1.03] tracking-[-0.05em]">
                Discover More <span className="brand-gradient-text">About Us.</span>
              </h2>
            </div>
          </div>

          <ul data-fx="rise" className="mt-10 grid gap-3 md:grid-cols-3 lg:mt-12 lg:gap-4">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="group relative flex h-full items-center gap-4 overflow-hidden rounded-[1.5rem] bg-white/[0.05] p-3 pr-5 ring-1 ring-inset ring-white/10 outline-none transition-colors duration-300 hover:bg-white/[0.09] focus-visible:ring-2 focus-visible:ring-brand-jade">
                  <span className="relative size-20 shrink-0 overflow-hidden rounded-[1rem] sm:size-24">
                    <Image src={l.image.src} alt="" fill sizes="96px" quality={70} className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-110" style={{ objectPosition: l.image.position }} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-brand-ui text-[1.125rem] leading-tight tracking-[-0.02em]">{l.title}</span>
                    <span className="mt-1 block font-brand-ui text-[0.8125rem] leading-snug text-[#b9cbc6]">{l.text}</span>
                  </span>
                  <ArrowRight aria-hidden strokeWidth={1.6} className="size-4 shrink-0 text-brand-jade transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

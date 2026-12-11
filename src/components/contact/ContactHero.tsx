"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { StepEdge } from "@/components/brand/StepEdge";

/**
 * Contact, section 01: a compact hero (about 450px on desktop). Type on the left; an architectural photograph fills the
 * right side and fades into obsidian. No buttons: the enquiry workspace follows directly. Minimal motion.
 */
export function ContactHero() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);
  const enter = (d: number) => ({ "--enter-delay": `${d}s` }) as CSSProperties;

  return (
    <section ref={root} aria-labelledby="contact-hero-heading" className="on-dark relative isolate overflow-hidden bg-brand-obsidian text-brand-white lg:h-[28rem]">
      <div aria-hidden className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[52%]">
        <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(180deg,rgba(0,0,0,0.4),rgba(0,0,0,0.12))] lg:[mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.6)_28%,#000_62%)]">
          <div data-parallax className="absolute inset-x-0 -top-[8%] h-[116%]">
            <Image src="/images/ab-cta.jpg" alt="" fill priority sizes="(min-width: 1024px) 52vw, 100vw" quality={80} className="object-cover object-[50%_45%]" />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,59,55,0.18),rgba(16,16,16,0.35))]" />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute -left-[10%] -top-[40%] -z-10 aspect-square w-[45%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.7),transparent)] blur-2xl" />

      <div className="relative mx-auto flex h-full max-w-[86rem] flex-col justify-center px-5 pb-20 pt-32 sm:px-8 lg:px-12 lg:pb-16 lg:pt-24">
        <BrandLabel tone="light" className="brand-enter" style={enter(0.05)}>
          Contact Us
        </BrandLabel>
        <h1 id="contact-hero-heading" className="mt-5 max-w-[46rem] font-brand-ui text-[clamp(2rem,0.9rem+2.9vw,3.375rem)] font-normal leading-[1.03] tracking-[-0.05em]">
          <span className="brand-enter block" style={enter(0.12)}>
            Every Opportunity
          </span>
          <span className="brand-enter block" style={enter(0.22)}>
            <span className="brand-gradient-text pb-[0.06em]">Starts With a Conversation.</span>
          </span>
        </h1>
        <p className="brand-body brand-enter mt-5 max-w-[34rem] text-[#c9d2d0]" style={enter(0.34)}>
          Tell us about your business, investment interests or partnership ambitions. We welcome conversations that explore new possibilities.
        </p>
      </div>

      <StepEdge color="var(--color-brand-porcelain)" side="left" width="46%" height={3} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="60%" height={2.25} className="md:hidden" />
    </section>
  );
}

"use client";

import { useRef, type PointerEvent } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { gsap } from "@/lib/gsap";
import { revealSplitWords } from "@/lib/animations";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";

export interface CinematicCtaProps {
  id: string;
  headingId: string;
  eyebrow: string;
  heading: [string, string];
  description: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  image: { src: string; position: string };
  /** Colour of the section above, used for the stepped top edge. */
  edgeColor?: string;
  /** Font-size utility for the heading; lets a longer second line stay on one line. */
  headingSize?: string;
  /** Homepage finale: the panel opens as a widening circle with the scroll and the heading rises word by word. */
  cinematic?: boolean;
}

/**
 * Closing CTA shared by the homepage and inner pages: a full-width obsidian-to-petrol panel whose stepped top edge rises out of porcelain, flowing into the footer. Copy on the left; a dusk
 * photograph of glass towers on the right, fading into the panel, with gentle parallax. Ambient emerald light drifts
 * slowly and follows the pointer (fine pointers only).
 */
export function CinematicCta({ id, headingId, eyebrow, heading, description, primary, secondary, image, edgeColor = "var(--color-brand-porcelain)", headingSize = "text-[clamp(2.375rem,1.3rem+3.4vw,4.5rem)]", cinematic = false }: CinematicCtaProps) {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root, (el, desktop) => {
    if (!cinematic) return;
    const panel = el.querySelector("[data-cta-panel]");
    const heading = el.querySelector("[data-cta-words]");
    if (heading) revealSplitWords(heading, { trigger: heading, start: "top 85%" });
    if (panel)
      gsap.fromTo(
        panel,
        { clipPath: `circle(${desktop ? 14 : 22}% at 50% 62%)` },
        { clipPath: "circle(150% at 50% 62%)", ease: "none", scrollTrigger: { trigger: el, start: "top 92%", end: desktop ? "top 18%" : "top 35%", scrub: 0.6 } },
      );
  });

  const light = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--lx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--ly", `${e.clientY - r.top}px`);
  };

  return (
    <section id={id} ref={root} aria-labelledby={headingId} className="relative" style={{ background: edgeColor }}>
      {/* Stepped top edge, matching the other section transitions: porcelain steps down over the right side. */}
      <StepEdge color={edgeColor} side="left" width="42%" height={3.5} className="bottom-auto! -top-px! z-20! hidden rotate-180 md:flex" />
      <StepEdge color={edgeColor} side="left" width="52%" height={2.25} className="bottom-auto! -top-px! z-20! flex rotate-180 md:hidden" />
      <div
        data-anim={cinematic ? undefined : true}
        data-reveal-mask={cinematic ? undefined : true}
        data-cta-panel={cinematic ? true : undefined}
        onPointerMove={light}
        className="group/cta on-dark relative isolate w-full overflow-hidden bg-[linear-gradient(120deg,#101010_0%,#161818_40%,#1b2d2d_75%,#1f3233_100%)] text-brand-white"
      >
        {/* Photograph: full-bleed on the right at desktop, a banner on top on smaller screens. */}
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[18rem] overflow-hidden [mask-image:linear-gradient(180deg,#000_45%,transparent)] sm:h-[24rem] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[60%] lg:[mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.55)_22%,#000_55%)]">
          <div data-parallax className="absolute inset-x-0 -top-[10%] h-[120%]">
            <Image src={image.src} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" quality={80} style={{ objectPosition: image.position }} className="object-cover saturate-[0.85] transition-transform duration-[2000ms] ease-out-expo group-hover/cta:scale-[1.03]" />
          </div>
          <div className="absolute inset-0 bg-[#07110f]/30" />
          <div className="absolute inset-0 bg-[linear-gradient(200deg,transparent_40%,rgba(0,59,55,0.35))]" />
        </div>

        {/* Ambient light: a slow emerald glow, a pointer-following highlight, fine architectural flutes and grain. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="brand-glow absolute -left-40 -top-48 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.22),transparent)] blur-2xl" />
          <div className="absolute -bottom-56 left-[30%] size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.55),transparent)] blur-2xl" />
          <div className="absolute inset-0 opacity-0 transition-opacity duration-700 [background:radial-gradient(30rem_circle_at_var(--lx,30%)_var(--ly,40%),rgba(112,187,165,0.1),transparent_65%)] group-hover/cta:opacity-100" />
          <div className="absolute inset-y-0 left-0 w-[55%] opacity-50 [background-image:linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:3.5rem_100%] [mask-image:linear-gradient(90deg,#000,transparent)]" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-brand-obsidian" />
        </div>

        <div className="relative mx-auto grid min-h-[36rem] max-w-[86rem] items-end px-5 pb-14 pt-[14rem] sm:px-8 sm:pb-16 sm:pt-[19rem] lg:grid-cols-12 lg:items-center lg:px-12 lg:py-28">
          <div data-fx="drift" data-fx-speed="28" className="lg:col-span-7 xl:col-span-6">
            <BrandLabel tone="light" data-anim data-reveal>
              {eyebrow}
            </BrandLabel>
            <h2 id={headingId} data-anim data-reveal={cinematic ? undefined : true} data-cta-words={cinematic ? true : undefined} className={`mt-6 font-brand-ui ${headingSize} font-normal leading-[1] tracking-[-0.05em]`}>
              {heading[0]}
              <span className="brand-gradient-text block pb-[0.08em]">{heading[1]}</span>
            </h2>
            <p data-anim data-reveal className="brand-body mt-6 max-w-[30rem] text-[#c9d2d0]">
              {description}
            </p>
            <div data-anim data-reveal className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:items-center [&>a]:whitespace-nowrap">
              <PillButton href={primary.href} variant="white">
                {primary.label}
              </PillButton>
              <PillButton href={secondary.href} variant="outline-light">
                {secondary.label}
              </PillButton>
            </div>
          </div>

          {/* Quiet accent on the photograph: a fine jade hairline and ring, purely decorative. */}
          <div aria-hidden className="pointer-events-none absolute bottom-12 right-12 hidden items-center gap-4 lg:flex">
            <span className="h-px w-24 bg-gradient-to-r from-transparent to-brand-jade/70" />
            <span className="relative grid size-14 place-items-center rounded-full ring-1 ring-inset ring-white/20 backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-brand-jade shadow-[0_0_0_6px_rgba(112,187,165,0.15)]" />
              <span className="brand-spin-slow absolute inset-1 rounded-full border border-dashed border-brand-jade/30" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

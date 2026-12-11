"use client";

import { Fragment, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { StepEdge } from "@/components/brand/StepEdge";
import { PillButton } from "@/components/brand/PillButton";

export interface SplitHeroProps {
  id: string;
  eyebrow: string;
  /** Two heading lines; the second is set in the gradient. */
  lines: [string, string];
  description: string;
  /** Short facts under the description. `v` is optional secondary text. Omit for none. */
  captions?: readonly { k: string; v?: string }[];
  /** Optional buttons under the description (first one primary). */
  actions?: readonly { label: string; href: string }[];
  image: { src: string; alt: string; position: string };
  /** Glass tag on the photograph. */
  tag: { label: string; meta?: string };
  /** Colour of the following section, for the stepped bottom edge. */
  edgeColor?: string;
  /** Font-size utility for the heading; longer lines need a smaller scale to stay on one line each. */
  headingSize?: string;
  /** Scroll-linked exit: copy drifts up and fades, the framed photograph eases back. Off by default. */
  exitMotion?: boolean;
}

/**
 * Inner-page hero: a compact split banner. Editorial type on the left; on the right a framed photograph inside an
 * offset jade frame with a glass tag. Words rise in on load, the photograph unmasks upward and drifts with parallax.
 */
export function SplitHero({ id, eyebrow, lines, description, captions = [], actions = [], image, tag, edgeColor = "var(--color-brand-porcelain)", headingSize = "text-[clamp(2.125rem,0.9rem+3.3vw,4rem)]", exitMotion = false }: SplitHeroProps) {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root, (el) => {
    if (!exitMotion) return;
    const st = { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 };
    gsap.to(el.querySelector("[data-hero-copy]"), { yPercent: -14, autoAlpha: 0.2, ease: "none", scrollTrigger: st });
    gsap.to(el.querySelector("[data-hero-figure]"), { y: -50, scale: 0.94, ease: "none", scrollTrigger: st });
  });
  let w = 0;

  return (
    <section ref={root} aria-labelledby={id} className="on-dark relative isolate overflow-hidden bg-brand-obsidian text-brand-white">
      {/* Light: an emerald bloom behind the photograph, a slow sweep and a fine vertical grid. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-aurora-a absolute -right-[10%] -top-[40%] aspect-square w-[60%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.85),rgba(35,55,57,0.25)_55%,transparent)] blur-2xl" />
        <div className="absolute -left-[12%] bottom-[-60%] aspect-square w-[45%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.45),transparent)] blur-2xl" />
        <div className="absolute inset-0 opacity-[0.045] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:7rem_100%]" />
        <div className="hero-sweep absolute inset-y-0 -left-1/3 w-1/3 bg-[linear-gradient(100deg,transparent,rgba(112,187,165,0.06),transparent)]" />
      </div>

      <div className="relative mx-auto grid max-w-[86rem] gap-12 px-5 pb-20 pt-28 sm:px-8 sm:pb-24 sm:pt-32 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:px-12 lg:pb-24 lg:pt-32">
        <div data-hero-copy>
          <BrandLabel tone="light" className="brand-enter" style={{ "--enter-delay": "0.05s" } as CSSProperties}>
            {eyebrow}
          </BrandLabel>
          <h1 id={id} className={`mt-6 font-brand-ui ${headingSize} font-normal leading-[1] tracking-[-0.055em]`}>
            {lines.map((line, li) => (
              <span key={line} className="block whitespace-nowrap pb-[0.06em]">
                {line.split(" ").map((word, i, arr) => {
                  const d = 0.12 + w++ * 0.09;
                  return (
                    <Fragment key={`${word}-${i}`}>
                      <span className={`brand-enter inline-block ${li === 1 ? "brand-gradient-text pb-[0.06em]" : ""}`} style={{ "--enter-delay": `${d}s` } as CSSProperties}>
                        {word}
                      </span>
                      {i < arr.length - 1 ? " " : null}
                    </Fragment>
                  );
                })}
              </span>
            ))}
          </h1>
          <p className="brand-body brand-enter mt-6 max-w-[31rem] text-[#c9d2d0]" style={{ "--enter-delay": "0.5s" } as CSSProperties}>
            {description}
          </p>

          {actions.length ? (
            <div className="brand-enter mt-8 flex flex-wrap gap-3" style={{ "--enter-delay": "0.62s" } as CSSProperties}>
              {actions.map((a, i) => (
                <PillButton key={a.href} href={a.href} variant={i === 0 ? "white" : "outline-light"}>
                  {a.label}
                </PillButton>
              ))}
            </div>
          ) : null}

          {captions.length ? (
          <dl className="brand-enter mt-10 grid max-w-[31rem] border-t border-white/12 pt-5" style={{ "--enter-delay": "0.7s", gridTemplateColumns: `repeat(${captions.length}, minmax(0, 1fr))` } as CSSProperties}>
            {captions.map((c, i) => (
              <div key={c.k} className={`pr-3 ${i ? "border-l border-white/12 pl-3 sm:pl-5" : ""}`}>
                <dt className="font-brand-ui text-[0.9375rem] tracking-[-0.01em] text-brand-white">{c.k}</dt>
                {c.v ? <dd className="font-brand-ui mt-1 text-xs text-brand-silver sm:text-[0.8125rem]">{c.v}</dd> : null}
              </div>
            ))}
          </dl>
          ) : null}
        </div>

        {/* Framed photograph. */}
        <div data-hero-figure className="origin-top">
        <figure className="brand-enter relative mx-auto w-full max-w-[36rem] lg:mr-0" style={{ "--enter-delay": "0.3s" } as CSSProperties}>
          {/* Offset architectural frame. */}
          <div aria-hidden className="absolute -right-3 -top-3 bottom-8 left-8 rounded-[2rem] ring-1 ring-inset ring-brand-jade/30 sm:-right-5 sm:-top-5 sm:left-12" />
          <div aria-hidden className="absolute -right-3 -top-3 size-16 rounded-tr-[2rem] border-r-2 border-t-2 border-brand-jade/70 sm:-right-5 sm:-top-5" />

          <div className={`about-mask relative aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-[0_50px_90px_-40px_rgba(0,0,0,0.95)] ring-1 ring-inset ring-white/10 lg:aspect-auto lg:h-[min(27rem,58vh)]`} style={{ "--d": "0.35s" } as CSSProperties}>
            <div data-parallax className="absolute inset-x-0 -top-[8%] h-[116%]">
              <Image src={image.src} alt={image.alt} fill priority sizes="(min-width: 1024px) 40vw, 92vw" quality={85} className="object-cover" style={{ objectPosition: image.position }} />
            </div>
            {/* Soft grade: keeps the natural light, settles the edges into the page. */}
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,16,16,0)_45%,rgba(8,20,19,0.72))]" />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,59,55,0.28),transparent_45%)]" />

            <figcaption className="absolute inset-x-4 bottom-4 flex flex-col items-start gap-1 rounded-2xl min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between min-[420px]:gap-3 bg-[rgba(16,16,16,0.45)] px-4 py-3 ring-1 ring-inset ring-white/12 backdrop-blur-md sm:inset-x-5 sm:bottom-5">
              <span className="font-brand-ui flex items-center gap-2.5 whitespace-nowrap text-sm text-brand-white">
                <span className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-brand-jade/60 motion-reduce:animate-none" />
                  <span className="relative size-2 rounded-full bg-brand-jade" />
                </span>
                {tag.label}
              </span>
              {tag.meta ? <span className="font-brand-ui whitespace-nowrap pl-[1.125rem] text-xs tabular-nums text-brand-silver min-[420px]:pl-0">{tag.meta}</span> : null}
            </figcaption>
          </div>
        </figure>
        </div>
      </div>

      <StepEdge color={edgeColor} side="left" width="46%" height={3.5} className="hidden md:flex" />
      <StepEdge color={edgeColor} side="left" width="60%" height={2.25} className="md:hidden" />
    </section>
  );
}

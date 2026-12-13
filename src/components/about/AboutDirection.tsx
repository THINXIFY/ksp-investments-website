"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { Eye, Target, type LucideIcon } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { StepEdge } from "@/components/brand/StepEdge";

const slider = (file: string) => encodeURI(`/images/slider/${file}`);

interface Panel {
  n: string;
  label: string;
  word: string;
  text: string;
  icon: LucideIcon;
  img: { src: string; alt: string; position: string };
}

const VISION: Panel = {
  n: "01",
  label: "Our Vision",
  word: "Vision",
  text: "To build a forward-thinking investment business that connects capital, innovation and commercial potential across international markets.",
  icon: Eye,
  img: { src: slider("Sunrise Over the Modern Skyline-1.jpg"), alt: "A glass tower and city skyline at sunrise", position: "70% 55%" },
};

const MISSION: Panel = {
  n: "02",
  label: "Our Mission",
  word: "Mission",
  text: "To identify business potential, support informed investment decisions and develop relationships focused on lasting commercial value.",
  icon: Target,
  img: { src: slider("Waterfront Strategy Meeting in Valletta-3.jpg"), alt: "Colleagues in discussion around a boardroom table overlooking Valletta", position: "58% 50%" },
};

/**
 * Section, "Our Direction": an asymmetric composition on obsidian. A wide landscape Vision panel sits under the
 * heading; a tall portrait Mission panel rises beside both. Photographs unmask upward once on entry and drift with
 * parallax; on hover the photograph eases in, the jade rule extends and the icon brightens.
 */
export function AboutDirection() {
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useSectionReveal(root);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const panel = (p: Panel, delay: number, frame: string, sizes: string) => {
    const Icon = p.icon;
    return (
      <article
        aria-labelledby={`direction-${p.n}`}
        className={`group on-dark relative isolate overflow-hidden rounded-[2rem] bg-brand-carbon text-brand-white transition-[clip-path] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${frame}`}
        style={{ clipPath: seen ? "inset(0 0 0 0 round 2rem)" : "inset(100% 0 0 0 round 2rem)", transitionDelay: `${delay}s` } as CSSProperties}
      >
        <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
          <div data-parallax className="absolute inset-x-0 -top-[10%] h-[120%]">
            <div className="absolute inset-0 transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.05] motion-reduce:transition-none">
              <Image src={p.img.src} alt="" fill sizes={sizes} quality={82} className="object-cover" style={{ objectPosition: p.img.position }} />
            </div>
          </div>
          {/* Refined grade: obsidian from the base for legibility, a faint forest tint from the top. */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,59,55,0.3)_0%,rgba(16,16,16,0.22)_32%,rgba(16,16,16,0.72)_58%,rgba(16,16,16,0.92)_100%)]" />
          <div className="absolute inset-0 bg-[#101010]/10 transition-colors duration-700 group-hover:bg-transparent" />
        </div>
        <span className="sr-only">{p.img.alt}</span>

        <div className="relative flex h-full flex-col justify-between p-6 sm:p-8 lg:p-10">
          <div className="flex items-center justify-between">
            <span className="grid size-12 place-items-center rounded-full bg-white/[0.06] text-brand-jade ring-1 ring-inset ring-white/15 backdrop-blur-md transition-[background-color,box-shadow] duration-500 group-hover:bg-brand-jade/15 group-hover:ring-brand-jade/50">
              <Icon strokeWidth={1.4} className="size-5" />
            </span>
            <span className="font-brand-ui text-sm tabular-nums text-white/60">{p.n}</span>
          </div>

          <div>
            <p className="font-brand-ui flex items-center gap-3 text-sm text-brand-jade">
              {p.label}
              <span aria-hidden className="h-px w-8 bg-brand-jade/60 transition-[width] duration-700 ease-out-expo group-hover:w-20" />
            </p>
            <h3 id={`direction-${p.n}`} className="mt-3 font-brand-ui text-[clamp(2.75rem,1.6rem+3.6vw,4.75rem)] font-normal leading-[0.95] tracking-[-0.055em]">
              <span className="brand-gradient-text">{p.word}</span>
            </h3>
            <p className="brand-body mt-4 max-w-[30rem] text-[0.9375rem] text-[#d5dcda] sm:text-base">{p.text}</p>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="direction" ref={root} aria-labelledby="direction-heading" className="relative isolate overflow-hidden bg-brand-obsidian pb-28 pt-24 text-brand-white sm:pb-32 lg:pb-36 lg:pt-28">
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="42%" height={3.5} className="bottom-auto! -top-px! hidden rotate-180 md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="52%" height={2.25} className="bottom-auto! -top-px! flex rotate-180 md:hidden" />

      {/* Subtle emerald light. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-[15%] top-[10%] aspect-square w-[45%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.55),transparent)] blur-2xl" />
        <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:7rem_100%]" />
      </div>

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
          <div className="flex flex-col gap-10 lg:col-span-7 lg:gap-12">
            <div className="on-dark">
              <BrandLabel tone="light" data-anim data-reveal>
                Our Direction
              </BrandLabel>
              <h2 id="direction-heading" data-anim data-reveal className="brand-h2 mt-5">
                A Clear Vision.
                <span className="block text-brand-jade/70">A Defined Purpose.</span>
              </h2>
            </div>
            {panel(VISION, 0, "h-[24rem] sm:h-[26rem] lg:h-[28rem]", "(min-width: 1024px) 55vw, 100vw")}
          </div>
          <div data-fx="drift" data-fx-speed="36" className="lg:col-span-5">
            {panel(MISSION, 0.15, "h-[26rem] sm:h-[30rem] lg:h-full", "(min-width: 1024px) 40vw, 100vw")}
          </div>
        </div>
      </div>

      <StepEdge color="var(--color-brand-white)" side="right" width="40%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-white)" side="right" width="56%" height={2.25} className="md:hidden" />
    </section>
  );
}

"use client";

import { useRef, type ReactNode } from "react";
import { fadeUp, revealSplitLines } from "@/lib/animations";
import { useMotion } from "@/hooks/useMotion";
import { applyScrollFx } from "@/lib/scroll-fx";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";
import { FlutedGlassArt } from "@/components/home/art/FlutedGlassArt";
import { ParticleSphereArt } from "@/components/home/art/ParticleSphereArt";
import { MetallicFormsArt } from "@/components/home/art/MetallicFormsArt";

interface Panel {
  n: string;
  title: string;
  text: string;
  tone: "dark" | "light";
  art: ReactNode;
  surface: string;
}

const PANELS: readonly Panel[] = [
  {
    n: "01",
    title: "Future-Focused Thinking",
    text: "Looking beyond today’s market conditions to identify businesses with lasting potential.",
    tone: "dark",
    art: <FlutedGlassArt />,
    surface: "bg-brand-forest",
  },
  {
    n: "02",
    title: "Commercial Intelligence",
    text: "Combining market research, business knowledge and careful analysis.",
    tone: "dark",
    art: <ParticleSphereArt />,
    surface: "bg-brand-obsidian",
  },
  {
    n: "03",
    title: "Collective Expertise",
    text: "Connecting knowledge across industries, disciplines and business environments.",
    tone: "light",
    art: <MetallicFormsArt />,
    surface: "bg-[#eef2f0]",
  },
];

/** Porcelain notch cut into a panel's top-left corner, with concave fillets on both inner edges. */
function CornerNotch({ children }: { children: ReactNode }) {
  const fillet = (at: string) => `radial-gradient(circle at ${at}, transparent calc(1rem - 0.5px), var(--color-brand-porcelain) 1rem)`;
  return (
    <div className="absolute left-0 top-0 z-10">
      <div className="rounded-br-[1.25rem] bg-brand-porcelain pb-3 pl-1 pr-4 pt-1">{children}</div>
      <span aria-hidden className="absolute left-full top-0 size-4" style={{ background: fillet("100% 100%") }} />
      <span aria-hidden className="absolute left-0 top-full size-4" style={{ background: fillet("100% 100%") }} />
    </div>
  );
}

/**
 * Section 02: editorial introduction on porcelain with an asymmetric 40/30/30 composition of three art-directed panels.
 */
export function PerspectiveIntro() {
  const root = useRef<HTMLElement>(null);

  useMotion(root, ({ desktop }) => {
    const el = root.current;
    if (!el) return;
    el.querySelectorAll("[data-lines]").forEach((n) => revealSplitLines(n));
    fadeUp(el.querySelectorAll("[data-intro-reveal]"), { trigger: el, start: "top 80%", y: 22, stagger: 0.1 });
    // Panels rise with the scroll, each travelling further than the last (data-fx="rise").
    applyScrollFx(el, desktop);
  });

  return (
    <section id="about" ref={root} aria-labelledby="perspective-heading" className="relative bg-brand-porcelain pb-24 pt-14 text-brand-obsidian sm:pb-28 sm:pt-16 lg:pb-32 lg:pt-20">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-intro-reveal>
              Who We Are
            </BrandLabel>
            <h2 id="perspective-heading" data-anim data-lines className="brand-h2 mt-5 max-w-[14ch] text-brand-obsidian">
              Business Insight. <span className="text-brand-emerald/70">Built for Tomorrow.</span>
            </h2>
          </div>
          <div className="lg:col-span-5 lg:pb-2">
            <p data-anim data-intro-reveal className="brand-body max-w-[34rem] text-[#4a4f4e]">
              At KSP Investments, we combine investment knowledge, corporate expertise and market understanding to explore business potential. Our focus is sound judgement, productive relationships and value that extends beyond immediate results.
            </p>
            <div data-anim data-intro-reveal className="mt-7">
              <PillButton href="/about" variant="dark">
                About Our Company
              </PillButton>
            </div>
          </div>
        </div>

        <ul data-intro-panels data-fx="rise" aria-label="Who we are" className="mt-14 grid gap-4 sm:mt-16 md:grid-cols-2 lg:mt-20 lg:grid-cols-[4fr_3fr_3fr] lg:gap-5">
          {PANELS.map((p, i) => {
            const dark = p.tone === "dark";
            return (
              <li
                key={p.n}
                data-intro-panel
                className={`group relative isolate flex min-h-[24rem] flex-col justify-end overflow-hidden rounded-[1.75rem] ${p.surface} transition-[transform,box-shadow] duration-700 ease-out-expo hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:min-h-[27rem] lg:min-h-[33rem] ${
                  i === 0 ? "md:col-span-2 lg:col-span-1" : ""
                } ${dark ? "text-brand-white shadow-[0_30px_60px_-40px_rgba(0,59,55,0.8)] hover:shadow-[0_40px_80px_-40px_rgba(0,59,55,0.9)]" : "text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/[0.06] shadow-[0_30px_60px_-45px_rgba(24,24,24,0.45)]"}`}
              >
                <div className="absolute inset-0 -z-10">{p.art}</div>
                {dark ? <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-gradient-to-t from-black/75 via-black/35 to-transparent" /> : null}

                {i === 0 ? (
                  <CornerNotch>
                    <span className="brand-label grid size-10 place-items-center rounded-full bg-brand-obsidian text-brand-white">{p.n}</span>
                  </CornerNotch>
                ) : (
                  <span className={`brand-label absolute left-6 top-6 rounded-full px-3 py-1 backdrop-blur-md ${dark ? "bg-white/[0.06] text-brand-silver ring-1 ring-inset ring-white/10" : "bg-white/60 text-brand-emerald ring-1 ring-inset ring-brand-obsidian/10"}`}>{p.n}</span>
                )}

                <div className="relative p-6 sm:p-7 lg:p-8">
                  <h3 className="brand-h3">{p.title}</h3>
                  <p className={`brand-body mt-3 max-w-[26rem] text-[0.9375rem] ${dark ? "text-[#d5dcda]" : "text-[#4a4f4e]"}`}>{p.text}</p>
                  <span aria-hidden className={`mt-6 block h-px origin-left scale-x-[0.18] transition-transform duration-700 ease-out-expo group-hover:scale-x-100 ${dark ? "bg-brand-jade/70" : "bg-brand-emerald/40"}`} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <StepEdge color="var(--color-brand-obsidian)" side="right" width="34%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-obsidian)" side="right" width="48%" height={2.25} className="md:hidden" />
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Briefcase, Landmark, TrendingUp, type LucideIcon } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";

/** Three focus areas, kept descriptive. */
const FOCUS: { title: string; text: string; icon: LucideIcon }[] = [
  { title: "Capital", text: "Investment thinking applied with care and commercial purpose.", icon: Landmark },
  { title: "Business", text: "Understanding how companies operate, compete and create value.", icon: Briefcase },
  { title: "Growth", text: "Potential that extends beyond immediate results.", icon: TrendingUp },
];

/**
 * Section 02, "Our Identity": an editorial header (heading left, copy right), then a wide architectural photograph
 * beside three interactive focus rows. The active row (hover or focus) expands its description and lights its rule.
 */
export function AboutIdentity() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useSectionReveal(root);

  return (
    <section id="who-we-are" ref={root} aria-labelledby="identity-heading" className="relative bg-brand-porcelain pb-24 pt-20 text-brand-obsidian sm:pb-28 lg:pb-32 lg:pt-28">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        {/* Header. */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Our Identity
            </BrandLabel>
            <h2 id="identity-heading" data-anim data-reveal className="brand-h2 mt-5">
              More Than Capital.
              <span className="block text-brand-emerald/60">A Broader Business Vision.</span>
            </h2>
          </div>
          <div data-anim data-reveal className="brand-body space-y-4 text-[#4a4f4e] lg:col-span-5">
            <p>KSP Investments brings together investment thinking, business knowledge and market insight to explore opportunities across established and emerging industries.</p>
            <p>Our focus is on understanding businesses, building productive relationships and identifying potential for lasting commercial value.</p>
          </div>
        </div>

        {/* Photograph and focus areas. */}
        <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-8">
          <div data-fx="clip" className="relative h-[20rem] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:h-[26rem] lg:col-span-7 lg:h-[30rem]">
            <div data-parallax className="absolute inset-x-0 -top-[8%] h-[116%]">
              <Image src="/images/home-about.webp" alt="A glass office building with angular facets at dusk" fill sizes="(min-width: 1024px) 55vw, 100vw" quality={82} className="object-cover object-[50%_40%]" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,59,55,0.1)_0%,transparent_45%,rgba(8,16,15,0.7)_100%)]" />
            <p className="on-dark font-brand-ui absolute bottom-6 left-6 right-6 flex items-center justify-between text-sm text-brand-white sm:bottom-8 sm:left-8 sm:right-8">
              <span className="flex items-center gap-2.5">
                <span className="size-1.5 rounded-full bg-brand-jade shadow-[0_0_0_4px_rgba(112,187,165,0.25)]" />
                Capital &middot; Business &middot; Growth
              </span>
            </p>
          </div>

          <div data-anim data-reveal className="flex flex-col rounded-[2rem] bg-brand-white p-3 ring-1 ring-brand-obsidian/[0.06] lg:col-span-5">
            <ul className="flex flex-col gap-1">
              {FOCUS.map((f, i) => {
                const on = i === active;
                const Icon = f.icon;
                return (
                  <li key={f.title}>
                    <button data-nav-sound
                      type="button"
                      aria-expanded={on}
                      onClick={() => setActive(i)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                      onFocus={() => setActive(i)}
                      className={`group relative flex w-full items-start gap-5 rounded-[1.5rem] p-5 text-left transition-colors duration-500 sm:p-6 ${on ? "bg-brand-obsidian text-brand-white" : "hover:bg-brand-porcelain"}`}
                    >
                      <span className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-500 ${on ? "bg-brand-jade/15 text-brand-jade" : "bg-brand-obsidian/[0.05] text-brand-emerald"}`}>
                        <Icon strokeWidth={1.5} className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-brand-ui text-[1.375rem] tracking-[-0.03em] lg:text-[1.5rem]">{f.title}</span>
                          <span className={`font-brand-ui text-xs tabular-nums ${on ? "text-brand-jade" : "text-brand-obsidian/65"}`}>{String(i + 1).padStart(2, "0")}</span>
                        </span>
                        <span className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                          <span className="overflow-hidden">
                            <span className="brand-body block pt-2 text-[0.9375rem] text-[#c9d2d0]">{f.text}</span>
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-auto flex items-center gap-4 border-t border-brand-obsidian/[0.07] px-5 pb-4 pt-5 sm:mx-1 sm:px-5">
              <PillButton href="/investments" variant="dark" size="sm">
                Our Investments
              </PillButton>
              <span aria-hidden className="hidden h-px flex-1 bg-gradient-to-r from-brand-jade/60 to-transparent sm:block" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

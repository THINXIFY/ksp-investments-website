"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { AUDIENCES } from "@/data/services-page";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 06 Who We Work With: three large photographic panels. Desktop: the active panel (hover, focus or tap) widens to show
 * its description and CTA while the others collapse to a vertical title. Below 1024px the panels stack with all content
 * visible, so nothing depends on hover.
 */
export function SvAudiences() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useSectionReveal(root);

  return (
    <section id="who-we-work-with" ref={root} aria-labelledby="sv-audiences-heading" className="relative bg-brand-porcelain pb-24 pt-20 text-brand-obsidian sm:pb-28 lg:pb-28 lg:pt-24">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Who We Work With
            </BrandLabel>
            <h2 id="sv-audiences-heading" data-anim data-reveal className="brand-h2 mt-5">
              Different Ambitions.
              <span className="block text-brand-emerald/60">A Shared Focus on Progress.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[26rem] text-[#4a4f4e] lg:col-span-5 lg:justify-self-end lg:pb-2">
            Our expertise supports organisations at different stages, each with its own priorities and starting point.
          </p>
        </div>

        <ul data-fx="rise" className="mt-12 grid gap-4 lg:mt-14 lg:flex lg:h-[34rem] lg:gap-4">
          {AUDIENCES.map((a, i) => {
            const on = i === active;
            return (
              <li
                key={a.title}
                data-nav-sound
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`on-dark group relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-[2rem] bg-brand-obsidian text-brand-white transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:min-h-0 lg:basis-0 ${on ? "lg:grow-[2.4]" : "lg:grow"}`}
              >
                <div aria-hidden className="absolute inset-0 -z-10">
                  <Image src={a.image.src} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" quality={78} className={`object-cover transition-transform duration-[1400ms] ease-out-expo motion-reduce:transition-none ${on ? "scale-100" : "scale-[1.06]"}`} style={{ objectPosition: a.image.position }} />
                  <div className={`absolute inset-0 transition-colors duration-700 ${on ? "bg-[linear-gradient(180deg,rgba(0,59,55,0.05)_30%,rgba(16,16,16,0.85))]" : "bg-[linear-gradient(180deg,rgba(16,16,16,0.35),rgba(16,16,16,0.8))] max-lg:bg-[linear-gradient(180deg,rgba(0,59,55,0.05)_30%,rgba(16,16,16,0.85))]"}`} />
                </div>

                <span className="font-brand-ui absolute left-6 top-6 rounded-full bg-[rgba(16,16,16,0.4)] px-3 py-1 text-xs tabular-nums text-brand-white ring-1 ring-inset ring-white/15 backdrop-blur-sm">{pad(i + 1)}</span>

                {/* Collapsed (desktop only): vertical title. */}
                <p aria-hidden className={`font-brand-ui absolute bottom-8 left-1/2 hidden origin-center -translate-x-1/2 whitespace-nowrap text-[1.125rem] tracking-[-0.02em] [writing-mode:vertical-rl] rotate-180 transition-opacity duration-500 lg:block ${on ? "opacity-0" : "opacity-100"}`}>
                  {a.title}
                </p>

                <div className={`relative p-6 transition-opacity duration-500 sm:p-8 ${on ? "lg:opacity-100 lg:delay-200" : "lg:pointer-events-none lg:opacity-0"}`}>
                  <h3 className="max-w-[24rem] font-brand-ui text-[1.625rem] leading-[1.08] tracking-[-0.035em] lg:text-[2rem]">{a.title}</h3>
                  <p className="brand-body mt-3 max-w-[28rem] text-[0.9375rem] text-[#d5dcda]">{a.text}</p>
                  <div className="mt-6">
                    <PillButton href={a.cta.href} variant="white" size="sm">
                      {a.cta.label}
                    </PillButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

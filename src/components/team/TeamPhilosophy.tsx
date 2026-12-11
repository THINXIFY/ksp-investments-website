"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { pad } from "@/components/team/TeamParts";

const PRINCIPLES = [
  { title: "Strategic Thinking", text: "Looking beyond the immediate to weigh options, priorities and long-term consequences." },
  { title: "Professional Integrity", text: "Acting with transparency, consistency and respect in every relationship and decision." },
  { title: "Collaborative Leadership", text: "Combining perspectives across disciplines to reach clearer, better-informed decisions." },
] as const;

/**
 * 02 Leadership Philosophy: compact light editorial. Copy and three principles on the left; on the right an
 * asymmetric pair of photographs that unmask and drift with the scroll. The active principle (on hover) lifts
 * and draws its jade rule.
 */
export function TeamPhilosophy() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useSectionReveal(root);

  return (
    <section id="philosophy" ref={root} aria-labelledby="tp-heading" className="relative overflow-hidden bg-brand-white pb-24 pt-20 text-brand-obsidian sm:pb-28 lg:pb-32 lg:pt-28">
      <div className="mx-auto grid max-w-[86rem] gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-12">
        <div className="lg:col-span-6">
          <BrandLabel data-anim data-reveal>
            Leadership Philosophy
          </BrandLabel>
          <h2 id="tp-heading" data-anim data-reveal className="brand-h2 mt-5 lg:text-[clamp(2.25rem,0.6rem+2.6vw,3.25rem)]">
            Different Perspectives.
            <span className="block text-brand-emerald/60">One Shared Direction.</span>
          </h2>
          <div data-anim data-reveal className="brand-body mt-6 max-w-[34rem] space-y-3 text-[#4a4f4e]">
            <p>Strong business decisions begin with collaboration, commercial understanding and a clear sense of purpose.</p>
            <p>Our leadership philosophy brings together investment thinking, strategic insight and professional expertise to explore opportunities across industries and international markets.</p>
          </div>

          <ul data-reveal-group className="mt-9 border-t border-brand-obsidian/10">
            {PRINCIPLES.map((p, i) => {
              const on = i === active;
              return (
                <li
                  key={p.title}
                  data-anim
                  data-reveal-item
                  onPointerEnter={() => setActive(i)}
                  className="relative grid cursor-default grid-cols-[2.75rem_1fr] gap-x-3 border-b border-brand-obsidian/10 py-5"
                >
                  <span aria-hidden className={`absolute -bottom-px left-0 h-px bg-brand-jade transition-[width] duration-700 ease-out-expo motion-reduce:transition-none ${on ? "w-full" : "w-0"}`} />
                  <span className={`font-brand-ui pt-0.5 text-sm tabular-nums transition-colors duration-300 ${on ? "text-brand-forest" : "text-brand-silver"}`}>{pad(i + 1)}</span>
                  <div className={`transition-transform duration-500 ease-out-expo motion-reduce:transition-none ${on ? "translate-x-1.5" : ""}`}>
                    <h3 className="font-brand-ui text-[1.1875rem] leading-tight tracking-[-0.02em]">{p.title}</h3>
                    <p className={`brand-body mt-1.5 text-[0.9375rem] transition-colors duration-300 ${on ? "text-[#3d4241]" : "text-[#6b706f]"}`}>{p.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Asymmetric photographs: a tall frame, and a smaller one overlapping its lower-left corner. */}
        <div className="relative lg:col-span-6">
          <div className="relative ml-auto w-[88%] sm:w-[80%]">
            <span aria-hidden className="absolute -right-3 -top-3 h-full w-full rounded-[2rem] ring-1 ring-brand-jade/45 sm:-right-4 sm:-top-4" />
            <div data-fx="clip" className="relative h-[22rem] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:h-[28rem] lg:h-[34rem]">
              <Image src="/images/partners-hero-boardroom.webp" alt="A bright boardroom with a long table and white chairs" fill sizes="(min-width: 1024px) 45vw, 88vw" quality={80} className="object-cover object-[45%_55%]" />
              <div className="absolute inset-0 bg-[linear-gradient(200deg,transparent_50%,rgba(0,59,55,0.3))]" />
            </div>
          </div>
          <div data-fx="drift" data-fx-speed="40" className="absolute -bottom-10 left-0 w-[48%] sm:w-[42%] lg:-bottom-12">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-brand-obsidian ring-[6px] ring-brand-white shadow-[0_30px_60px_-30px_rgba(16,16,16,0.5)]">
              <Image src="/images/ab-governance.jpg" alt="A meeting space overlooking a city skyline through tall windows" fill sizes="(min-width: 1024px) 24vw, 45vw" quality={78} className="object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

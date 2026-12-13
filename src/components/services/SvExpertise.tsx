"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { EXPERTISE } from "@/data/services-page";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 02 Our Expertise: light editorial composition. Heading and copy on the left with three large expertise indicators;
 * on the right an asymmetric pair of photographs: a tall frame that changes with the selected indicator and a small
 * architectural study drifting over its edge. Photographs open with the scroll.
 */
export function SvExpertise() {
  const root = useRef<HTMLElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  useSectionReveal(root);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: EXPERTISE.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + EXPERTISE.length) % EXPERTISE.length;
    setActive(n);
    btns.current[n]?.focus();
  };
  const x = EXPERTISE[active];

  return (
    <section id="expertise" ref={root} aria-labelledby="sv-expertise-heading" className="relative bg-brand-white pb-24 pt-16 text-brand-obsidian sm:pb-28 lg:pb-28 lg:pt-20">
      <div className="mx-auto grid max-w-[86rem] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12">
        <div className="flex flex-col lg:col-span-6">
          <BrandLabel data-anim data-reveal>
            Our Expertise
          </BrandLabel>
          <h2 id="sv-expertise-heading" data-anim data-reveal className="mt-5 font-brand-ui text-[clamp(2.25rem,1.1rem+3vw,4rem)] font-normal leading-[0.98] tracking-[-0.055em]">
            Beyond Advice.
            <span className="block text-brand-emerald/60">Towards Opportunity.</span>
          </h2>
          <div data-anim data-reveal className="brand-body mt-7 max-w-[34rem] space-y-4 text-[#4a4f4e]">
            <p>Business opportunities require more than ambition. They require a clear understanding of markets, commercial priorities and the decisions that shape future growth.</p>
            <p>Our expertise brings together investment thinking, corporate strategy and business intelligence to support a more informed commercial direction.</p>
          </div>

          {/* Indicators. */}
          <div data-anim data-reveal className="mt-10 lg:mt-auto lg:pt-10">
            <div role="group" aria-label="Areas of expertise" className="grid grid-cols-3 gap-2 rounded-[1.5rem] bg-brand-porcelain p-1.5">
              {EXPERTISE.map((e, i) => {
                const on = i === active;
                return (
                  <button
                    key={e.title}
                    ref={(n) => {
                      btns.current[i] = n;
                    }}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(i)}
                    onPointerEnter={(ev) => ev.pointerType === "mouse" && setActive(i)}
                    onKeyDown={(ev) => onKeyDown(ev, i)}
                    className={`relative rounded-[1.125rem] px-3 py-4 text-left transition-[background-color,box-shadow,color] duration-500 sm:px-5 ${on ? "bg-brand-obsidian text-brand-white shadow-[0_18px_40px_-24px_rgba(16,16,16,0.7)]" : "text-brand-obsidian/60 hover:text-brand-obsidian"}`}
                  >
                    <span className={`font-brand-ui block text-xs tabular-nums transition-colors ${on ? "text-brand-jade" : "text-brand-obsidian/65"}`}>{pad(i + 1)}</span>
                    <span className="mt-1 block font-brand-ui text-[1.0625rem] tracking-[-0.02em] sm:text-[1.25rem]">{e.title}</span>
                  </button>
                );
              })}
            </div>
            <p key={active} aria-live="polite" className="brand-body mt-5 min-h-[3.2em] max-w-[34rem] animate-[brand-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] text-[#4a4f4e] motion-reduce:animate-none">
              <span className="text-brand-obsidian">{x.title}.</span> {x.text}
            </p>
          </div>
        </div>

        {/* Photographs. */}
        <div className="relative lg:col-span-6">
          <div data-fx="clip" className="relative ml-auto h-[22rem] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:h-[30rem] lg:h-[38rem] lg:w-[88%]">
            {EXPERTISE.map((e, i) => (
              <div key={e.title} aria-hidden={i !== active} className={`absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}>
                <Image src={e.image.src} alt={i === active ? e.image.alt : ""} fill sizes="(min-width: 1024px) 42vw, 100vw" quality={80} className="object-cover" style={{ objectPosition: e.image.position }} />
              </div>
            ))}
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,59,55,0.05),rgba(16,16,16,0.32))]" />
            <p className="on-dark font-brand-ui absolute right-5 top-5 rounded-full bg-[rgba(16,16,16,0.35)] px-3 py-1 text-xs text-brand-white backdrop-blur-sm">
              {pad(active + 1)} &middot; {x.title}
            </p>
          </div>
          <div data-fx="drift" data-fx-speed="44" className="absolute -bottom-6 left-0 hidden w-[34%] lg:block">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem] shadow-[0_30px_60px_-30px_rgba(16,16,16,0.55)] ring-[6px] ring-brand-white">
              <Image src="/images/home-about-img.jpg" alt="" fill sizes="16vw" quality={75} className="object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

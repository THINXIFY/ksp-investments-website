"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PRINCIPLES } from "@/data/partnerships-page";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 02 Partnership Philosophy: light editorial. Header row, then a wide photographic band that changes with the selected
 * principle; a white principles card is set into its right edge (below it on smaller screens). The band opens with
 * the scroll.
 */
export function PartnersPhilosophy() {
  const root = useRef<HTMLElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  useSectionReveal(root);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: PRINCIPLES.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + PRINCIPLES.length) % PRINCIPLES.length;
    setActive(n);
    btns.current[n]?.focus();
  };
  const p = PRINCIPLES[active];

  return (
    <section id="philosophy" ref={root} aria-labelledby="pp-heading" className="relative bg-brand-white pb-24 pt-16 text-brand-obsidian sm:pb-28 lg:pb-28 lg:pt-20">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Partnership Philosophy
            </BrandLabel>
            <h2 id="pp-heading" data-anim data-reveal className="brand-h2 mt-5">
              Shared Ambitions.
              <span className="block text-brand-emerald/60">Meaningful Relationships.</span>
            </h2>
          </div>
          <div data-anim data-reveal className="brand-body space-y-3 text-[#4a4f4e] lg:col-span-5 lg:pb-2">
            <p>The strongest partnerships combine complementary expertise with genuine commercial alignment.</p>
            <p>We look for relationships built on trust, clear priorities and a shared commitment to long-term value.</p>
          </div>
        </div>

        <div className="relative mt-12 lg:mt-16">
          <div data-fx="clip" className="relative h-[20rem] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:h-[26rem] lg:mr-[20%] lg:h-[32rem]">
            {PRINCIPLES.map((x, i) => (
              <div key={x.title} aria-hidden={i !== active} className={`absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}>
                <Image src={x.image.src} alt={i === active ? x.image.alt : ""} fill sizes="(min-width: 1024px) 70vw, 100vw" quality={80} className="object-cover" style={{ objectPosition: x.image.position }} />
              </div>
            ))}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,16,16,0.4),transparent_55%)]" />
            <p key={active} className="on-dark font-brand-ui absolute bottom-7 left-7 animate-[brand-rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both] text-brand-white motion-reduce:animate-none">
              <span className="block text-[4rem] font-light leading-none tracking-[-0.06em] text-white/30 tabular-nums">{pad(active + 1)}</span>
            </p>
          </div>

          {/* Principles card. */}
          <div data-anim data-reveal className="relative z-10 mt-4 rounded-[1.75rem] bg-brand-white p-3 ring-1 ring-brand-obsidian/[0.07] lg:absolute lg:right-0 lg:top-1/2 lg:mt-0 lg:w-[26rem] lg:-translate-y-1/2 lg:shadow-[0_40px_80px_-40px_rgba(16,16,16,0.45)]">
            <div role="group" aria-label="Partnership principles" className="space-y-1">
              {PRINCIPLES.map((x, i) => {
                const on = i === active;
                return (
                  <button data-nav-sound
                    key={x.title}
                    ref={(n) => {
                      btns.current[i] = n;
                    }}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(i)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className={`group flex w-full items-center gap-4 rounded-[1.25rem] px-4 py-4 text-left transition-colors duration-300 ${on ? "bg-brand-porcelain" : "hover:bg-brand-porcelain/60"}`}
                  >
                    <span className={`font-brand-ui text-xs tabular-nums transition-colors ${on ? "text-brand-emerald" : "text-brand-obsidian/65"}`}>{pad(i + 1)}</span>
                    <span className={`flex-1 font-brand-ui text-[1.1875rem] tracking-[-0.02em] transition-colors ${on ? "text-brand-obsidian" : "text-brand-obsidian/65"}`}>{x.title}</span>
                    <span aria-hidden className={`h-px bg-brand-jade transition-[width] duration-500 ease-out-expo ${on ? "w-8" : "w-0"}`} />
                  </button>
                );
              })}
            </div>
            <p key={active} aria-live="polite" className="brand-body animate-[brand-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] px-4 pb-3 pt-4 text-[0.9375rem] text-[#4a4f4e] motion-reduce:animate-none">
              {p.text}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

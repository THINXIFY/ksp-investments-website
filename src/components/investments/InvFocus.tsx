"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { FOCUS_AREAS } from "@/data/investments";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 02 Investment Focus: editorial header, then an asymmetric pair of photographs. A narrow portrait study on the left;
 * a wide landscape panel on the right that crossfades with the selected focus area. The three focus areas sit on a
 * white panel set into the photograph's lower edge (below it on small screens).
 */
export function InvFocus() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  useSectionReveal(root, (el, desktop) => {
    // Photographs open from an inset frame as they scroll in; the selector panel rises into place.
    el.querySelectorAll("[data-scrub-clip]").forEach((n, i) =>
      gsap.fromTo(
        n,
        { clipPath: "inset(9% 7% 9% 7% round 2rem)" },
        { clipPath: "inset(0% 0% 0% 0% round 2rem)", ease: "none", scrollTrigger: { trigger: n, start: "top 95%", end: `top ${desktop ? 40 - i * 6 : 55}%`, scrub: 0.6 } },
      ),
    );
    if (desktop) gsap.fromTo(el.querySelector("[data-focus-panel]"), { y: 90 }, { y: 0, ease: "none", scrollTrigger: { trigger: el.querySelector("[data-focus-panel]"), start: "top bottom", end: "top 60%", scrub: 0.6 } });
  });

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: FOCUS_AREAS.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + FOCUS_AREAS.length) % FOCUS_AREAS.length;
    setActive(n);
    tabs.current[n]?.focus();
  };

  return (
    <section id="investment-focus" ref={root} aria-labelledby="inv-focus-heading" className="relative bg-brand-white pb-24 pt-16 text-brand-obsidian sm:pb-28 lg:pb-32 lg:pt-20">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-12">
            <BrandLabel data-anim data-reveal>
              Where We Invest
            </BrandLabel>
            <h2 id="inv-focus-heading" data-anim data-reveal className="brand-h2 mt-5">
              Looking Beyond Today.
              <span className="block text-brand-emerald/60">Recognising Tomorrow&rsquo;s Potential.</span>
            </h2>
          </div>
          <div data-anim data-reveal className="brand-body grid gap-4 text-[#4a4f4e] md:grid-cols-2 md:gap-8 lg:col-span-10 lg:gap-12">
            <p>Our investment interests span established businesses, productive assets and emerging industries. We consider commercial fundamentals, changing market conditions and opportunities for future development.</p>
            <p>We take a broad business perspective, recognising that potential exists across different industries, technologies and economic environments.</p>
          </div>
        </div>

        <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-12">
          {/* Portrait study. */}
          <div data-scrub-clip className="relative hidden h-[32rem] overflow-hidden rounded-[2rem] lg:col-span-4 lg:block lg:h-[28rem]">
            <div data-parallax className="absolute inset-x-0 -top-[10%] h-[120%]">
              <Image src="/images/inv-overview-tower.jpg" alt="" fill sizes="28vw" quality={80} className="object-cover object-[50%_40%]" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(16,16,16,0.6))]" />
            <p className="on-dark font-brand-ui absolute bottom-6 left-6 text-sm text-brand-white">
              <span className="text-brand-jade">{pad(FOCUS_AREAS.length)}</span> areas of focus
            </p>
          </div>

          {/* Landscape panel with focus selector. */}
          <div className="lg:col-span-8">
            <div data-scrub-clip className="relative h-[18rem] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:h-[24rem] lg:h-[28rem]">
              {FOCUS_AREAS.map((f, i) => (
                <div key={f.title} aria-hidden={i !== active} className={`absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100 opacity-100" : "scale-[1.05] opacity-0"}`}>
                  <Image src={f.image.src} alt={i === active ? f.image.alt : ""} fill sizes="(min-width: 1024px) 58vw, 100vw" quality={80} className="object-cover" style={{ objectPosition: f.image.position }} />
                </div>
              ))}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,16,16,0.05)_40%,rgba(16,16,16,0.45))]" />
            </div>

            <div data-focus-panel role="group" aria-label="Focus areas" className="relative z-10 mt-4 grid rounded-[1.75rem] bg-brand-white p-2 ring-1 ring-brand-obsidian/[0.07] sm:grid-cols-3 lg:mx-8 lg:-mt-24 lg:shadow-[0_30px_70px_-40px_rgba(16,16,16,0.4)]">
              {FOCUS_AREAS.map((f, i) => {
                const on = i === active;
                return (
                  <button data-nav-sound
                    key={f.title}
                    ref={(n) => {
                      tabs.current[i] = n;
                    }}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(i)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className={`group relative rounded-[1.375rem] p-5 text-left transition-colors duration-500 sm:p-6 ${on ? "bg-brand-porcelain" : "hover:bg-brand-porcelain/60"}`}
                  >
                    <span aria-hidden className="absolute inset-x-5 top-0 h-[2px] overflow-hidden sm:inset-x-6">
                      <span className={`block h-full bg-brand-jade transition-[width] duration-700 ease-out-expo ${on ? "w-full" : "w-0"}`} />
                    </span>
                    <span className={`font-brand-ui block text-xs tabular-nums transition-colors ${on ? "text-brand-emerald" : "text-brand-obsidian/65"}`}>{pad(i + 1)}</span>
                    <span className="mt-2 block font-brand-ui text-[1.1875rem] leading-tight tracking-[-0.025em] lg:text-[1.3125rem]">{f.title}</span>
                    <span className={`brand-body mt-2 block text-[0.875rem] transition-colors duration-500 ${on ? "text-[#4a4f4e]" : "text-[#5f6564]"}`}>{f.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

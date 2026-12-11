"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";

const MALTA_VIEW = encodeURI("/images/slider/Executive Desk Overlooking Malta Harbor-2.png");
const VALLETTA = encodeURI("/images/Valletta Golden Hour Waterfront (1).png");

/** Three foundations. Descriptive only: no dates, figures or registration details. */
const AREAS = [
  {
    word: "Malta",
    title: "Our Corporate Base",
    text: "KSP Investments (Europe) Limited is registered in Malta (company no. C 96886), a European business location at the centre of the Mediterranean.",
    img: { src: MALTA_VIEW, alt: "The Valletta skyline and Grand Harbour seen from an office window", position: "62% 28%", zoom: "scale-[1.45] origin-[62%_28%]" },
  },
  {
    word: "Investment",
    title: "Our Business Focus",
    text: "Investment thinking and business expertise applied across established and emerging industries.",
    img: { src: "/images/ab-analysis.jpg", alt: "Hands reviewing printed analysis on a desk", position: "50% 50%", zoom: "" },
  },
  {
    word: "International",
    title: "Our Market Outlook",
    text: "An outlook that connects European markets with broader international commercial opportunities.",
    img: { src: "/images/svc-globe.jpg", alt: "Close-up of a desk globe", position: "45% 50%", zoom: "" },
  },
];

const INTERVAL_MS = 7000;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Section 03, "Our Foundations": an interactive corporate profile. A large typographic statement and a photograph
 * change together across three foundations (auto-advancing, pausing on hover, focus or off screen). A small Valletta
 * photograph keeps Malta in view throughout.
 */
export function AboutFoundations() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false);
  useSectionReveal(root);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (i: number) => setActive((i + AREAS.length) % AREAS.length);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: AREAS.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + AREAS.length) % AREAS.length;
    go(n);
    tabs.current[n]?.focus();
  };
  const paused = hold || !visible;
  const a = AREAS[active];

  return (
    <section id="foundations" ref={root} aria-labelledby="foundations-heading" className="relative bg-brand-white pb-24 pt-20 text-brand-obsidian sm:pb-28 lg:pb-32 lg:pt-24">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Our Foundations
            </BrandLabel>
            <h2 id="foundations-heading" data-anim data-reveal className="brand-h2 mt-5">
              A Clear Identity.
              <span className="block text-brand-emerald/60">An International Outlook.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[28rem] text-[#4a4f4e] lg:col-span-5 lg:justify-self-end lg:pb-2">
            Registered in Malta, our outlook connects European markets with broader international commercial opportunities.
          </p>
        </div>

        {/* Interactive profile. */}
        <div
          data-fx="grow"
          className="on-dark relative isolate mt-12 origin-top overflow-hidden rounded-[2rem] bg-brand-obsidian text-brand-white lg:mt-16"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
          onPointerLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
          }}
        >
          <div aria-hidden className="pointer-events-none absolute -left-32 -top-40 -z-10 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.7),transparent)] blur-2xl" />
          <div className="grid lg:grid-cols-12">
            {/* Statement and selector. */}
            <div className="relative flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:min-h-[34rem] lg:p-12">
              <div key={active} aria-live="polite">
                <p className="brand-label animate-[brand-rise_0.8s_cubic-bezier(0.16,1,0.3,1)_both] text-brand-jade motion-reduce:animate-none">
                  {pad(active + 1)} / {pad(AREAS.length)} &middot; {a.title}
                </p>
                <p className="mt-4 animate-[brand-rise_0.9s_0.06s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[clamp(3rem,1.5rem+5vw,6rem)] font-normal leading-[0.95] tracking-[-0.06em] motion-reduce:animate-none">
                  <span className="brand-gradient-text">{a.word}</span>
                </p>
                <p className="brand-body mt-5 max-w-[26rem] animate-[brand-rise_0.9s_0.14s_cubic-bezier(0.16,1,0.3,1)_both] text-[#c9d2d0] motion-reduce:animate-none">{a.text}</p>
              </div>

              <div role="group" aria-label="Our foundations" className="mt-10 grid grid-cols-3 gap-3">
                {AREAS.map((x, i) => {
                  const on = i === active;
                  return (
                    <button data-nav-sound
                      key={x.word}
                      ref={(n) => {
                        tabs.current[i] = n;
                      }}
                      type="button"
                      aria-pressed={on}
                      onClick={() => go(i)}
                      onKeyDown={(e) => onKeyDown(e, i)}
                      className="group relative pb-3 pt-4 text-left"
                    >
                      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-white/15" />
                      <span aria-hidden className="absolute inset-x-0 top-0 h-px overflow-hidden">
                        {on ? (
                          <span
                            className="hero-progress-fill absolute inset-0 bg-brand-jade"
                            style={{ "--hero-duration": `${INTERVAL_MS}ms`, animationPlayState: paused ? "paused" : "running" } as CSSProperties}
                            onAnimationEnd={(e) => {
                              if (e.animationName === "hero-progress") go(active + 1);
                            }}
                          />
                        ) : null}
                      </span>
                      <span className={`font-brand-ui block text-xs tabular-nums transition-colors ${on ? "text-brand-jade" : "text-brand-silver/60"}`}>{pad(i + 1)}</span>
                      <span className={`font-brand-ui mt-1 block text-[0.9375rem] tracking-[-0.01em] transition-colors duration-300 sm:text-base ${on ? "text-brand-white" : "text-brand-white/50 group-hover:text-brand-white/85"}`}>{x.word}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Photograph and Valletta card. */}
            <div className="relative h-[22rem] overflow-hidden sm:h-[28rem] lg:col-span-6 lg:h-auto">
              {AREAS.map((x, i) => (
                <div key={x.word} aria-hidden={i !== active} className={`absolute inset-0 transition-[opacity,transform] duration-[1200ms] ease-out-expo motion-reduce:transition-none ${i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}>
                  <Image src={x.img.src} alt={i === active ? x.img.alt : ""} fill sizes="(min-width: 1024px) 45vw, 100vw" quality={80} className={`object-cover ${x.img.zoom}`} style={{ objectPosition: x.img.position }} />
                </div>
              ))}
              <div className="absolute inset-0 bg-[linear-gradient(90deg,#181818_0%,rgba(24,24,24,0.35)_30%,rgba(0,59,55,0.15)_100%)] max-lg:bg-[linear-gradient(180deg,rgba(24,24,24,0.1),rgba(24,24,24,0.55))]" />

              {/* Valletta card: same footprint as before; the photograph unmasks upward once and zooms gently on hover. */}
              <div
                className="group/malta absolute bottom-5 right-5 h-[13.25rem] w-[13rem] overflow-hidden rounded-[1.5rem] bg-brand-obsidian shadow-[0_30px_60px_-30px_rgba(0,0,0,0.85)] transition-[clip-path] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:bottom-7 sm:right-7 sm:h-[14.75rem] sm:w-[15rem]"
                style={{ clipPath: seen ? "inset(0 0 0 0 round 1.5rem)" : "inset(100% 0 0 0 round 1.5rem)" }}
              >
                {/* The source file carries its own rounded frame; a 1.1 crop anchored right of centre keeps the photograph edge to edge
                    and its built-in Malta badge whole, also at the 1.14 hover zoom. */}
                <div className={`absolute inset-0 transition-transform duration-[1600ms] ease-out-expo motion-reduce:transition-none ${seen ? "scale-100" : "scale-[1.08]"}`}>
                  <Image
                    src={VALLETTA}
                    alt="Valletta's waterfront and skyline at golden hour"
                    fill
                    sizes="(min-width: 640px) 15rem, 13rem"
                    quality={85}
                    loading="lazy"
                    className="origin-[60%_50%] scale-[1.1] object-cover object-center transition-transform duration-[1200ms] ease-out-expo group-hover/malta:scale-[1.14] motion-reduce:transition-none"
                  />
                </div>
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(16,16,16,0.04)_0%,rgba(16,16,16,0.1)_55%,rgba(8,24,22,0.38)_100%)]" />
                <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.5rem] ring-1 ring-inset ring-white/12" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

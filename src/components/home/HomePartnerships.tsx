"use client";

import { useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";

const AUDIENCES = [
  {
    title: "Business Owners",
    text: "Explore business development, ownership possibilities and corporate collaboration.",
    href: "/contact?type=investment",
    img: { src: "/images/team-hero.webp", alt: "An executive meeting room with a long table overlooking a city at dusk", position: "55% 50%" },
  },
  {
    title: "Entrepreneurs & Innovators",
    text: "Introduce new ventures, emerging technologies and innovative business ideas.",
    href: "/contact?type=investment",
    img: { src: "/images/ab-governance.jpg", alt: "An open workspace with tables beside floor-to-ceiling windows", position: "50% 50%" },
  },
  {
    title: "Strategic Partners",
    text: "Explore joint ventures, commercial relationships and collaborative growth.",
    href: "/contact?type=partnership",
    img: { src: "/images/svc-venture.jpg", alt: "Colleagues collaborating around a laptop in a meeting", position: "45% 50%" },
  },
] as const;

/** Themes for the marquee, taken from the audience panels' own wording. */
const THEMES = ["Business Owners", "Joint Ventures", "Entrepreneurs & Innovators", "Commercial Relationships", "Strategic Partners", "Corporate Collaboration", "Collaborative Growth"];

/**
 * Section 09: three asymmetric editorial photo panels (with hover reveals, image drift and circular arrow links),
 * then a deep petrol opportunity panel with the section's calls to action.
 */
export function HomePartnerships() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  useSectionReveal(root, (el) => {
    // Infinite marquee: a slow drift that quickens with the scroll speed and eases to a stop under the pointer.
    const track = el.querySelector("[data-marquee]");
    const band = track?.parentElement;
    if (!track || !band) return;
    const loop = gsap.to(track, { xPercent: -50, duration: 46, ease: "none", repeat: -1 });
    let hover = false;
    const settle = (v: number) => gsap.to(loop, { timeScale: v, duration: 0.8, ease: "power2.out", overwrite: true });
    const st = ScrollTrigger.create({
      trigger: band,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => {
        if (hover) return;
        const boost = Math.min(4, Math.abs(self.getVelocity()) / 400);
        gsap.to(loop, { timeScale: 1 + boost, duration: 0.25, overwrite: true, onComplete: () => void (hover || settle(1)) });
      },
    });
    if (!st.isActive) loop.pause();
    const enter = () => {
      hover = true;
      settle(0);
    };
    const leave = () => {
      hover = false;
      settle(1);
    };
    band.addEventListener("pointerenter", enter);
    band.addEventListener("pointerleave", leave);
    return () => {
      band.removeEventListener("pointerenter", enter);
      band.removeEventListener("pointerleave", leave);
    };
  });

  const spot = (e: PointerEvent<HTMLLIElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  return (
    <section id="partnerships" ref={root} aria-labelledby="partnerships-heading" className="relative bg-brand-porcelain pb-16 pt-20 text-brand-obsidian sm:pb-20 lg:pb-24 lg:pt-24">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <BrandLabel data-anim data-reveal>
              Working Together
            </BrandLabel>
            <h2 id="partnerships-heading" data-anim data-reveal data-lines className="brand-h2 mt-5">
              Building Relationships.
              <span className="block text-brand-emerald/60">Creating Business Opportunities.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[28rem] text-[#4a4f4e] lg:col-span-4 lg:justify-self-end lg:pb-2">
            Connecting with business leaders, entrepreneurs and organisations to explore collaboration and shared commercial interests.
          </p>
        </div>

        {/* Marquee of partnership themes (decorative; the same words appear in the panels below). */}
        <div aria-hidden className="relative -mx-5 mt-12 select-none overflow-hidden border-y border-brand-obsidian/10 py-5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] sm:-mx-8 lg:-mx-12 lg:mt-14">
          <div data-marquee className="flex w-max will-change-transform">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {THEMES.map((t) => (
                  <span key={t} className="font-brand-ui flex items-center whitespace-nowrap text-[clamp(1.375rem,1rem+1.2vw,2.25rem)] tracking-[-0.03em] text-brand-obsidian/80">
                    {t}
                    <span className="mx-7 inline-block size-2 rotate-45 rounded-[2px] bg-brand-jade lg:mx-10" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Audience panels: on desktop an expanding row (the focused panel widens), stacked cards on smaller screens. */}
        <ul data-fx="rise" className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-12 lg:flex lg:h-[38rem] lg:gap-5" onPointerLeave={() => setOpen(0)}>
          {AUDIENCES.map((a, i) => {
            const on = i === open;
            return (
              <li
                key={a.title}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
                onFocus={() => setOpen(i)}
                onPointerMove={spot}
                className={`group relative isolate h-[27rem] overflow-hidden rounded-[1.75rem] bg-brand-obsidian transition-[flex-grow] duration-[900ms] ease-out-expo sm:h-[32rem] lg:h-full lg:min-w-0 lg:basis-0 motion-reduce:transition-none ${i === 0 ? "md:col-span-2" : ""} ${on ? "lg:grow-[1.9]" : "lg:grow"}`}
              >
                <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
                  <div data-parallax className="absolute inset-x-0 -top-[8%] h-[116%]">
                    <Image src={a.img.src} alt="" fill sizes="(min-width: 1024px) 50vw, (min-width: 768px) 50vw, 100vw" quality={78} className={`object-cover saturate-[0.9] transition-transform duration-[1600ms] ease-out-expo ${on ? "lg:scale-[1.04]" : "lg:scale-[1.12]"}`} style={{ objectPosition: a.img.position }} />
                  </div>
                  <div className={`absolute inset-0 transition-colors duration-700 ${on ? "bg-[#07110f]/20" : "bg-[#07110f]/20 lg:bg-[#07110f]/55"}`} />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,16,16,0.15)_0%,transparent_35%,rgba(8,16,15,0.92)_100%)]" />
                  {/* Pointer spotlight. */}
                  <div className="absolute inset-0 opacity-0 transition-opacity duration-500 [background:radial-gradient(22rem_circle_at_var(--x,50%)_var(--y,50%),rgba(112,187,165,0.22),transparent_60%)] group-hover:opacity-100" />
                </div>
                <div className="flex h-full flex-col justify-between p-6 text-brand-white sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <span className="brand-label rounded-full bg-black/25 px-3 py-1 text-brand-jade ring-1 ring-inset ring-white/15 backdrop-blur-md">{String(i + 1).padStart(2, "0")}</span>
                    <span aria-hidden className={`grid size-12 place-items-center rounded-full transition-[background-color,color,transform] duration-500 ease-out-expo ${on ? "rotate-45 bg-brand-jade text-brand-obsidian" : "bg-white/10 text-brand-white ring-1 ring-inset ring-white/20 backdrop-blur-md"}`}>
                      <ArrowUpRight strokeWidth={1.6} className="size-5" />
                    </span>
                  </div>
                  <div className="max-w-[28rem]">
                    <h3 className="font-brand-ui text-[1.75rem] font-normal leading-[1.05] tracking-[-0.035em] lg:text-[2rem]">{a.title}</h3>
                    {/* Description and link open with the panel on desktop; always visible on smaller screens. */}
                    <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-out-expo motion-reduce:transition-none ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[1fr] opacity-100 lg:grid-rows-[0fr] lg:opacity-0"}`}>
                      <div className="overflow-hidden">
                        <p className="brand-body mt-3 text-[0.9375rem] text-[#d5dcda] lg:w-[24rem]">{a.text}</p>
                        <Link href={a.href} className="font-brand-ui mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-white px-5 text-sm font-medium text-brand-obsidian transition-colors duration-300 after:absolute after:inset-0 after:content-[''] hover:bg-brand-jade">
                          Connect With Us
                          <span className="sr-only">: {a.title}</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Opportunity panel. */}
        <div data-anim data-reveal-mask className="relative mt-5 overflow-hidden rounded-[2rem] bg-brand-petrol text-brand-white lg:mt-6">
          <div aria-hidden className="absolute inset-0 [background-image:linear-gradient(90deg,rgba(0,0,0,0.18),rgba(255,255,255,0.05)_30%,transparent_55%,rgba(0,0,0,0.12))] [background-size:2.25rem_100%] [mask-image:linear-gradient(90deg,transparent,#000_55%)]" />
          <div aria-hidden className="brand-glow absolute -right-20 -top-32 size-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.3),transparent)] blur-2xl" />
          <div className="relative grid gap-8 p-8 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-14">
            <div className="lg:col-span-7">
              <p className="brand-label text-brand-jade">Have a Business Proposal?</p>
              <p className="mt-4 font-brand-ui text-[clamp(1.75rem,1.2rem+1.8vw,2.75rem)] leading-[1.05] tracking-[-0.04em] [text-wrap:balance]">Share Your Ideas.<span className="block">Let’s Explore the Potential.</span></p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <PillButton href="/contact?type=investment" variant="white">
                Introduce an Opportunity
              </PillButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

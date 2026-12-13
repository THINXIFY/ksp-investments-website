"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { CertificateButton } from "@/components/brand/CertificateButton";

const AREAS = [
  { title: "Corporate Structure", text: "A limited company registered in Malta, with a defined framework for managing its business interests." },
  { title: "Accountability & Oversight", text: "Clear responsibilities and review, so that decisions can be followed and explained." },
  { title: "Responsible Decision-Making", text: "Considered evaluation of opportunities, risks and long-term business effects." },
];

/**
 * Section 06, "Corporate Responsibility": header with photograph, then three numbered panels whose hairline borders
 * draw in once the row enters the viewport. CTAs lead to the team, the corporate information in the footer and a
 * documents request through the contact page.
 */
export function AboutGovernance() {
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useSectionReveal(root);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="governance" ref={root} aria-labelledby="governance-heading" className="relative bg-brand-white pb-36 pt-24 text-brand-obsidian sm:pb-40 lg:pb-48 lg:pt-32">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-6">
            <BrandLabel data-anim data-reveal>
              Corporate Responsibility
            </BrandLabel>
            <h2 id="governance-heading" data-anim data-reveal className="brand-h2 mt-5">
              Professional Standards.
              <span className="block text-brand-emerald/60">Responsible Business.</span>
            </h2>
            <p data-anim data-reveal className="brand-body mt-6 max-w-[32rem] text-[#4a4f4e]">
              A clear corporate framework supports responsible decision-making, accountability and careful oversight of business interests.
            </p>
            <div data-anim data-reveal className="mt-9 flex flex-wrap gap-3">
              <PillButton href="/team" variant="dark">
                Meet Our Team
              </PillButton>
              <PillButton href="#corporate-information" variant="outline-dark">
                Corporate Information
              </PillButton>
              <PillButton href="/contact?type=corporate" variant="outline-dark">
                Request Documents
              </PillButton>
              <CertificateButton />
            </div>
          </div>
          <div data-fx="wipe" className="relative h-[18rem] overflow-hidden rounded-[2rem] sm:h-[24rem] lg:col-span-6 lg:h-[28rem]">
            <div data-parallax className="absolute inset-x-0 -top-[10%] h-[120%]">
              <Image src="/images/inv-philosophy-bg.jpg" alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" quality={80} className="object-cover" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(200deg,transparent_40%,rgba(0,59,55,0.45))]" />
          </div>
        </div>

        <div ref={row} data-fx="rise" className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-20 lg:gap-6">
          {AREAS.map((a, i) => (
            <article key={a.title} className="group relative overflow-hidden rounded-[1.5rem] bg-brand-porcelain p-7 transition-colors duration-500 hover:bg-brand-obsidian sm:p-8 lg:min-h-[17rem]">
              <svg aria-hidden className="pointer-events-none absolute inset-0 size-full" preserveAspectRatio="none">
                <rect x="0.5" y="0.5" width="calc(100% - 1px)" height="calc(100% - 1px)" rx="24" fill="none" stroke="rgba(24,24,24,0.12)" vectorEffect="non-scaling-stroke" />
                <rect
                  x="0.5"
                  y="0.5"
                  width="calc(100% - 1px)"
                  height="calc(100% - 1px)"
                  rx="24"
                  fill="none"
                  pathLength={1}
                  stroke="var(--color-brand-jade)"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                  className={seen ? "about-draw" : "opacity-0 motion-reduce:opacity-100"}
                  style={{ "--d": `${i * 0.25}s` } as CSSProperties}
                />
              </svg>
              <div className="relative flex h-full flex-col">
                <span className="font-brand-ui text-sm tabular-nums text-brand-emerald transition-colors duration-500 group-hover:text-brand-jade">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-10 font-brand-ui text-[1.375rem] leading-tight tracking-[-0.03em] transition-colors duration-500 group-hover:text-brand-white lg:mt-auto lg:text-[1.5rem]">{a.title}</h3>
                <p className="brand-body mt-3 text-[0.9375rem] text-[#4a4f4e] transition-colors duration-500 group-hover:text-[#c9d2d0]">{a.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";
import { PARTNER_ENQUIRY, PARTNER_TYPES } from "@/data/partnerships-page";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 03 Partnership Opportunities: deep petrol. Four photographic panels stacked as wide bands; the active band expands to
 * reveal its description, three collaboration areas and an enquiry CTA, while the others stay as slim titled strips.
 * Works the same on every screen size (tap or keyboard to open).
 */
export function PartnersOpportunities() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  useSectionReveal(root);

  return (
    <section id="opportunities" ref={root} aria-labelledby="po-heading" className="on-dark relative isolate overflow-hidden bg-brand-petrol pb-28 pt-24 text-brand-white sm:pb-32 lg:pb-32 lg:pt-28">
      <StepEdge color="var(--color-brand-white)" side="left" width="42%" height={3.5} className="bottom-auto! -top-px! hidden rotate-180 md:flex" />
      <StepEdge color="var(--color-brand-white)" side="left" width="52%" height={2.25} className="bottom-auto! -top-px! flex rotate-180 md:hidden" />
      <div aria-hidden className="pointer-events-none absolute -left-[10%] top-[10%] -z-10 aspect-square w-[45%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.75),transparent)] blur-2xl" />

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel tone="light" data-anim data-reveal>
              Partnership Opportunities
            </BrandLabel>
            <h2 id="po-heading" data-anim data-reveal className="brand-h2 mt-5">
              Different Strengths.
              <span className="block text-brand-jade/75">New Possibilities.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[26rem] text-[#c9d2d0] lg:col-span-5 lg:justify-self-end lg:pb-2">
            Four kinds of partnership we are open to exploring, each with its own areas of collaboration.
          </p>
        </div>

        <ul data-fx="rise" className="mt-12 space-y-3 lg:mt-14">
          {PARTNER_TYPES.map((t, i) => {
            const on = i === open;
            return (
              <li key={t.title} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)} className="group relative isolate overflow-hidden rounded-[1.75rem] ring-1 ring-inset ring-white/10">
                <div aria-hidden className="absolute inset-0 -z-10">
                  <Image src={t.image.src} alt="" fill sizes="(min-width: 1024px) 86rem, 100vw" quality={78} className={`object-cover transition-transform duration-[1400ms] ease-out-expo motion-reduce:transition-none ${on ? "scale-100" : "scale-[1.08]"}`} style={{ objectPosition: t.image.position }} />
                  <div className={`absolute inset-0 transition-colors duration-700 ${on ? "bg-[linear-gradient(90deg,rgba(16,16,16,0.88)_0%,rgba(16,16,16,0.62)_45%,rgba(16,16,16,0.5)_100%)]" : "bg-[rgba(24,36,37,0.82)] group-hover:bg-[rgba(24,36,37,0.72)]"}`} />
                </div>

                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`po-panel-${i}`} onClick={() => setOpen(i)} className="flex w-full items-center gap-5 px-6 py-6 text-left sm:px-8">
                    <span className={`font-brand-ui text-[1.75rem] font-light leading-none tracking-[-0.05em] tabular-nums transition-colors duration-500 sm:text-[2.25rem] ${on ? "text-brand-jade" : "text-white/35"}`}>{pad(i + 1)}</span>
                    <span className="flex-1 font-brand-ui text-[1.25rem] leading-tight tracking-[-0.025em] sm:text-[1.625rem]">{t.title}</span>
                    <ChevronDown aria-hidden strokeWidth={1.5} className={`size-5 shrink-0 text-brand-jade transition-transform duration-500 ${on ? "rotate-180" : ""}`} />
                  </button>
                </h3>

                <div id={`po-panel-${i}`} className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden" inert={!on}>
                    <div className="grid gap-8 px-6 pb-8 sm:px-8 sm:pl-[5.5rem] lg:grid-cols-12 lg:pb-10 lg:pt-2">
                      <div className="lg:col-span-6">
                        <p className="brand-body max-w-[30rem] text-[#d5dcda]">{t.text}</p>
                        <div className="mt-7">
                          <PillButton href={PARTNER_ENQUIRY} variant="white" size="sm">
                            Enquire About This Partnership
                          </PillButton>
                        </div>
                      </div>
                      <div className="lg:col-span-5 lg:col-start-8">
                        <p className="font-brand-ui text-xs text-brand-silver">Collaboration areas</p>
                        <ul className="mt-3 space-y-2">
                          {t.areas.map((a) => (
                            <li key={a} className="font-brand-ui flex items-center gap-3 rounded-xl bg-white/[0.06] px-4 py-3 text-sm ring-1 ring-inset ring-white/10">
                              <span className="grid size-5 place-items-center rounded-full bg-brand-jade/20 text-brand-jade">
                                <Check aria-hidden strokeWidth={2} className="size-3" />
                              </span>
                              {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <StepEdge color="var(--color-brand-porcelain)" side="right" width="40%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="right" width="56%" height={2.25} className="md:hidden" />
    </section>
  );
}

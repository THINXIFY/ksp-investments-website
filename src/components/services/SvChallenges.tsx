"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { StepEdge } from "@/components/brand/StepEdge";
import { SERVICE_AREAS } from "@/data/services";
import { CHALLENGES } from "@/data/services-page";
import { serviceDeepLink } from "@/data/navigation";

const pad = (n: number) => String(n).padStart(2, "0");
const titleOf = (slug: string) => SERVICE_AREAS.find((s) => s.slug === slug)?.title ?? slug;

/**
 * 04 Business Challenges: deep petrol. A large photograph on the left changes with the open scenario; on the right,
 * four expandable scenario panels, each with a short explanation and links to the relevant services in the directory.
 */
export function SvChallenges() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  useSectionReveal(root);

  return (
    <section id="challenges" ref={root} aria-labelledby="sv-challenges-heading" className="on-dark relative isolate overflow-hidden bg-brand-petrol pb-28 pt-24 text-brand-white sm:pb-32 lg:pb-32 lg:pt-28">
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="42%" height={3.5} className="bottom-auto! -top-px! hidden rotate-180 md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="left" width="52%" height={2.25} className="bottom-auto! -top-px! flex rotate-180 md:hidden" />
      <div aria-hidden className="pointer-events-none absolute -right-[10%] top-[20%] -z-10 aspect-square w-[45%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.7),transparent)] blur-2xl" />

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8">
            <BrandLabel tone="light" data-anim data-reveal>
              Business Challenges
            </BrandLabel>
            <h2 id="sv-challenges-heading" data-anim data-reveal className="brand-h2 mt-5">
              Turning Complex Challenges
              <span className="block text-brand-jade/75">Into Clearer Direction.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[24rem] text-[#c9d2d0] lg:col-span-4 lg:justify-self-end lg:pb-2">
            Four situations where connected expertise makes the difference.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          {/* Photograph. */}
          <div data-fx="wipe" className="relative h-[18rem] overflow-hidden rounded-[2rem] bg-brand-carbon sm:h-[24rem] lg:col-span-6 lg:h-auto lg:min-h-[32rem]">
            {CHALLENGES.map((x, i) => (
              <div key={x.title} aria-hidden={i !== open} className={`absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out-expo motion-reduce:transition-none ${i === open ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}>
                <Image src={x.image.src} alt={i === open ? x.image.alt : ""} fill sizes="(min-width: 1024px) 45vw, 100vw" quality={80} className="object-cover" style={{ objectPosition: x.image.position }} />
              </div>
            ))}
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(35,55,57,0.08),rgba(16,16,16,0.6))]" />
            <p key={open} aria-hidden data-n={pad(open + 1)} className="font-brand-ui before:content-[attr(data-n)] absolute bottom-6 left-6 animate-[brand-rise_0.6s_cubic-bezier(0.16,1,0.3,1)_both] text-[4.5rem] font-light leading-none tracking-[-0.06em] text-white/25 tabular-nums motion-reduce:animate-none" />
          </div>

          {/* Scenario panels. */}
          <div className="flex flex-col lg:col-span-6">
            <ul data-fx="rise" className="space-y-2">
              {CHALLENGES.map((x, i) => {
                const on = i === open;
                return (
                  <li key={x.title} className={`overflow-hidden rounded-[1.5rem] transition-[background-color,box-shadow] duration-500 ${on ? "bg-white/[0.05] ring-1 ring-inset ring-white/12" : "ring-1 ring-inset ring-white/[0.06] hover:bg-white/[0.03]"}`}>
                    <h3>
                      <button type="button" aria-expanded={on} aria-controls={`challenge-${i}`} onClick={() => setOpen(i)} className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6">
                        <span className={`font-brand-ui text-xs tabular-nums transition-colors ${on ? "text-brand-jade" : "text-white/60"}`}>{pad(i + 1)}</span>
                        <span className={`flex-1 font-brand-ui text-[1.125rem] tracking-[-0.02em] transition-colors duration-300 sm:text-[1.3125rem] ${on ? "text-brand-white" : "text-white/70"}`}>{x.title}</span>
                        <Plus aria-hidden strokeWidth={1.5} className={`size-5 shrink-0 text-brand-jade transition-transform duration-500 ${on ? "rotate-45" : ""}`} />
                      </button>
                    </h3>
                    <div id={`challenge-${i}`} className={`grid transition-[grid-template-rows] duration-500 ease-out-expo ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden" inert={!on}>
                        <div className="px-5 pb-6 sm:px-6 sm:pl-[3.25rem]">
                          <p className="brand-body text-[0.9375rem] text-[#c9d2d0]">{x.text}</p>
                          <p className="font-brand-ui mt-4 text-xs text-[#c4cbc9]">Relevant expertise</p>
                          <ul className="mt-2 flex flex-wrap gap-2">
                            {x.services.map((slug) => (
                              <li key={slug}>
                                <Link href={serviceDeepLink(slug)} className="group font-brand-ui inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/[0.06] px-3.5 text-[0.8125rem] text-brand-white ring-1 ring-inset ring-white/12 transition-colors hover:bg-brand-jade/20 hover:ring-brand-jade/50">
                                  {titleOf(slug)}
                                  <ArrowUpRight aria-hidden strokeWidth={1.6} className="size-3.5 text-brand-jade transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Link href="/investments#sectors" className="group font-brand-ui mt-6 inline-flex min-h-11 items-center gap-2 self-start text-sm text-brand-white/80 hover:text-brand-white">
              <span className="border-b border-brand-jade/50 pb-0.5 transition-colors group-hover:border-brand-white">Explore Investment Sectors</span>
              <ArrowUpRight aria-hidden strokeWidth={1.6} className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>

      <StepEdge color="var(--color-brand-white)" side="right" width="40%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-white)" side="right" width="56%" height={2.25} className="md:hidden" />
    </section>
  );
}

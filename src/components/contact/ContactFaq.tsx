"use client";

import { useId, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";

const FAQ: readonly { q: string; a: string }[] = [
  {
    q: "What types of enquiries can I submit?",
    a: "You can contact us about investment opportunities, our business and consulting services, partnerships, corporate information or any general question. Choose the category that fits best in the enquiry form.",
  },
  {
    q: "How can I introduce an investment opportunity?",
    a: "Select “Investment Opportunity”, choose the relevant sector and describe the business, asset or project, its current stage and what you are seeking. Please do not send confidential documents with a first enquiry.",
  },
  {
    q: "How can my company explore a partnership?",
    a: "Select “Partnership Opportunity”, choose the partnership area closest to your idea and tell us about your organisation, its strengths and the collaboration you have in mind.",
  },
  {
    q: "Which business services can I enquire about?",
    a: "Our expertise covers investment and capital, corporate strategy and growth, and intelligence and innovation. Select “Business & Consulting Services” and choose an area, or use the Service Navigator if you are unsure.",
  },
  {
    q: "What information should I include in my enquiry?",
    a: "A short description of your organisation, your objective and any relevant context such as sector, location or timing. Clear, concise details help us direct your enquiry appropriately.",
  },
];

/** Contact, section 04: a compact accessible accordion (one panel open at a time, all closable). */
export function ContactFaq() {
  const root = useRef<HTMLElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [open, setOpen] = useState<number | null>(0);
  useSectionReveal(root);

  return (
    <section id="faq" ref={root} aria-labelledby="faq-heading" className="relative bg-brand-porcelain pb-28 pt-20 text-brand-obsidian sm:pb-32 lg:pb-32 lg:pt-24">
      <div className="mx-auto grid max-w-[86rem] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12">
        <div className="lg:col-span-4">
          <BrandLabel data-anim data-reveal>
            Questions
          </BrandLabel>
          <h2 id="faq-heading" data-anim data-reveal className="brand-h2 mt-5">
            Before You <span className="block text-brand-emerald/60">Get in Touch.</span>
          </h2>
          <p data-anim data-reveal className="brand-body mt-4 max-w-[24rem] text-[#4a4f4e]">
            Short answers to the questions we are asked most often.
          </p>
        </div>

        <ul data-fx="rise" className="space-y-2 lg:col-span-8">
          {FAQ.map((f, i) => {
            const on = open === i;
            return (
              <li key={f.q} className={`overflow-hidden rounded-[1.25rem] ring-1 ring-inset transition-[background-color,box-shadow] duration-300 ${on ? "bg-brand-white ring-brand-obsidian/10 shadow-[0_24px_50px_-36px_rgba(16,16,16,0.4)]" : "bg-brand-white/60 ring-brand-obsidian/[0.06] hover:bg-brand-white"}`}>
                <h3>
                  <button type="button" id={`${uid}-q${i}`} aria-expanded={on} aria-controls={`${uid}-a${i}`} onClick={() => setOpen(on ? null : i)} className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-7">
                    <span className={`font-brand-ui text-xs tabular-nums transition-colors ${on ? "text-brand-emerald" : "text-brand-obsidian/65"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 font-brand-ui text-[1.0625rem] tracking-[-0.015em] sm:text-[1.1875rem]">{f.q}</span>
                    <span className={`grid size-8 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-300 ${on ? "rotate-45 bg-brand-obsidian text-brand-jade" : "text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/15"}`}>
                      <Plus aria-hidden strokeWidth={1.6} className="size-4" />
                    </span>
                  </button>
                </h3>
                <div id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`} className={`grid transition-[grid-template-rows] duration-500 ease-out-expo motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden" inert={!on}>
                    <p className="brand-body px-5 pb-6 text-[0.9375rem] text-[#4a4f4e] sm:pl-[3.75rem] sm:pr-16">{f.a}</p>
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

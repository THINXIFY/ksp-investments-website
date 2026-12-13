"use client";

import Image from "next/image";
import { useRef } from "react";
import { PARTNER_LOGOS } from "@/data/partnerships-page";
import { useSectionReveal } from "@/hooks/useSectionReveal";

export function PartnersLogos() {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);

  return (
    <section ref={root} aria-labelledby="partner-logos-heading" className="bg-brand-white py-16 text-brand-obsidian lg:py-20">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <h2 id="partner-logos-heading" data-anim data-reveal className="brand-h2 text-center">
          Partner Logos
        </h2>
        <ul role="list" data-reveal-group className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:mt-10">
          {PARTNER_LOGOS.map(({ name, file }) => (
            <li
              key={file}
              data-anim
              data-reveal-item
              className="group grid min-h-24 place-items-center rounded-2xl bg-brand-white px-4 py-5 ring-1 ring-inset ring-brand-obsidian/10 hover:bg-brand-porcelain hover:ring-brand-emerald/30 motion-safe:transition-colors motion-safe:duration-300 last:col-span-2 last:w-[calc(50%-0.375rem)] last:justify-self-center sm:min-h-32 sm:last:col-span-1 sm:last:w-auto sm:last:justify-self-stretch"
            >
              <div className="relative h-12 w-full max-w-40 sm:h-16">
                <Image
                  src={`/images/partners/${file}`}
                  alt={name}
                  fill
                  sizes="(min-width: 640px) 160px, 35vw"
                  className="object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

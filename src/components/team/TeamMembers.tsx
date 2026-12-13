"use client";

import { useRef } from "react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import type { TeamMember } from "@/data/team";
import { PendingBadge, TeamEmail, pad } from "@/components/team/TeamParts";

/**
 * The whole team in one section, directly after the hero, without photographs. The CEO leads in one full-width dark
 * card; the management team follows in light cards, two above three on desktop (finance, then sales), two columns on
 * tablet with the last card spanning the row, one column on phones. Every card shows role, name, description and email,
 * so nothing is hidden behind a click. Content comes from data/team.ts.
 *
 * Members arrive as props from the server page, so profile data that is not published (placeholders in production)
 * never reaches the browser bundle.
 */
export function TeamMembers({ executives, management }: { executives: TeamMember[]; management: TeamMember[] }) {
  const root = useRef<HTMLElement>(null);
  useSectionReveal(root);

  const executive = (m: TeamMember, i: number) => (
    <li key={m.id} data-anim data-reveal-item>
      <article aria-labelledby={`tm-${m.id}`} className="group on-dark relative isolate flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-[linear-gradient(135deg,#181818_0%,#1c2626_55%,#233739_100%)] p-7 text-brand-white sm:p-9 lg:p-10">
        <div aria-hidden className="absolute -right-24 -top-28 -z-10 size-[22rem] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.18),transparent)] opacity-60 transition-opacity duration-700 group-hover:opacity-100" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:3.5rem_100%] [mask-image:linear-gradient(90deg,transparent,#000)]" />
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="flex items-start justify-between gap-4">
              <span aria-hidden className="font-brand-ui text-[3rem] font-light leading-[0.8] tracking-[-0.06em] text-brand-jade/60 tabular-nums sm:text-[3.5rem]">{pad(i + 1)}</span>
              <span className="lg:hidden"><PendingBadge member={m} /></span>
            </div>
            <p className="font-brand-ui mt-10 text-sm uppercase tracking-[0.14em] text-brand-jade lg:mt-14">{m.role}</p>
            <h4 id={`tm-${m.id}`} className="font-brand-ui mt-3 text-[clamp(2rem,1.3rem+2.2vw,3.25rem)] leading-[1.02] tracking-[-0.04em]">
              {m.name}
            </h4>
            <span aria-hidden className="mt-5 block h-px w-12 bg-brand-jade transition-[width] duration-700 ease-out-expo group-hover:w-24 motion-reduce:transition-none" />
          </div>
          <div className="flex flex-col lg:col-span-6 lg:border-l lg:border-white/10 lg:pl-12">
            <span className="hidden self-end lg:block"><PendingBadge member={m} /></span>
            <p className="brand-body max-w-[34rem] text-[#c9d2d0] lg:mt-auto lg:pt-10">{m.description}</p>
            <div className="pt-8">
              <TeamEmail member={m} tone="light" />
            </div>
          </div>
        </div>
      </article>
    </li>
  );

  // Desktop: six columns, the first two cards span three each and the rest two each (2 above 3). Tablet: two columns,
  // with a final odd card spanning the row.
  const span = (i: number) => {
    const n = management.length;
    const lg = n === 5 ? (i < 2 ? "lg:col-span-3" : "lg:col-span-2") : "lg:col-span-2";
    const sm = n % 2 === 1 && i === n - 1 ? "sm:col-span-2" : "";
    return `${lg} ${sm}`;
  };

  const member = (m: TeamMember, i: number) => (
    <li key={m.id} data-anim data-reveal-item className={span(i)}>
      <article aria-labelledby={`tm-${m.id}`} className="group relative flex h-full flex-col rounded-[1.5rem] bg-brand-white p-6 ring-1 ring-brand-obsidian/[0.06] transition-[box-shadow,translate] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_30px_60px_-35px_rgba(0,59,55,0.45)] motion-reduce:transition-none sm:p-7">
        <span aria-hidden className="absolute inset-x-6 top-0 h-[2px] origin-left scale-x-[0.18] bg-brand-jade transition-transform duration-700 ease-out-expo group-hover:scale-x-100 motion-reduce:transition-none sm:inset-x-7" />
        <div className="flex items-center justify-between gap-3">
          <span aria-hidden className="font-brand-ui text-sm tabular-nums text-brand-silver transition-colors group-hover:text-brand-forest">{pad(executives.length + i + 1)}</span>
          <PendingBadge member={m} className="bg-brand-porcelain!" />
        </div>
        <p className="font-brand-ui mt-6 text-[0.8125rem] uppercase leading-snug tracking-[0.12em] text-brand-forest">{m.role}</p>
        <h4 id={`tm-${m.id}`} className="font-brand-ui mt-2 text-[1.375rem] leading-tight tracking-[-0.03em]">
          {m.name}
        </h4>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-[#5a5f5e]">{m.description}</p>
        <div className="mt-auto border-t border-brand-obsidian/[0.08] pt-5 [&_a]:text-sm">
          <TeamEmail member={m} />
        </div>
      </article>
    </li>
  );

  return (
    <section id="our-team" ref={root} aria-labelledby="tm-heading" className="relative bg-brand-porcelain pb-24 pt-16 text-brand-obsidian sm:pb-28 lg:pb-28 lg:pt-20">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              Our Team
            </BrandLabel>
            <h2 id="tm-heading" data-anim data-reveal className="brand-h2 mt-5">
              Leadership With Purpose.
              <span className="block text-brand-emerald/60">Expertise Across Every Dimension.</span>
            </h2>
          </div>
          <p data-anim data-reveal className="brand-body max-w-[28rem] text-[#4a4f4e] lg:col-span-5 lg:justify-self-end lg:pb-2">
            The people behind KSP Investments: executive leadership supported by a finance and sales team working together across the company’s investment, client and partnership activities.
          </p>
        </div>

        {executives.length + management.length === 0 ? (
          <p data-anim data-reveal className="brand-body mt-10 max-w-[36rem] text-[#4a4f4e]">
            Team profiles will be published here once they have been confirmed.
          </p>
        ) : (
          <>
            {executives.length > 0 && (
              <div className="mt-12 lg:mt-14">
                <h3 className="font-brand-ui text-sm uppercase tracking-[0.14em] text-[#6b706f]">Executive Leadership</h3>
                <ul data-reveal-group className="mt-5 grid gap-5">
                  {executives.map(executive)}
                </ul>
              </div>
            )}
            {management.length > 0 && (
              <div className="mt-14 lg:mt-16">
                <h3 className="font-brand-ui text-sm uppercase tracking-[0.14em] text-[#6b706f]">Finance &amp; Sales</h3>
                <ul data-reveal-group className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6">
                  {management.map(member)}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

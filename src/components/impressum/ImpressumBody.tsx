"use client";

import { useRef } from "react";
import Link from "next/link";
import { CertificateButton } from "@/components/brand/CertificateButton";
import { ArrowUpRight, Briefcase, Building2, CalendarDays, FileText, Globe, Hash, Landmark, Mail, MapPin, MessageSquare, Scale, ShieldCheck, type LucideIcon } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLogo } from "@/components/brand/BrandWordmark";
import { PillButton } from "@/components/brand/PillButton";
import { CopyButton, DraftNotice } from "@/components/legal/LegalParts";
import { COMPANY, COMPANY_INTRO } from "@/data/company";
import { LEGAL_DRAFT } from "@/data/legal";

const pad = (n: number) => String(n).padStart(2, "0");

function Heading({ n, title, id }: { n: number; title: string; id: string }) {
  return (
    <h2 id={id} data-anim data-reveal className="font-brand-ui flex items-baseline gap-3 text-[1.375rem] leading-tight tracking-[-0.03em]">
      <span aria-hidden className="text-sm tabular-nums text-brand-jade">{pad(n)}</span>
      {title}
    </h2>
  );
}

interface Fact {
  icon: LucideIcon;
  label: string;
  value: string | null;
  copy?: string;
  href?: string;
}

/**
 * Impressum body: a dark corporate identity card beside corporate contact details, a grid of corporate information,
 * registration details with a link to the Malta Business Registry, concise legal information, and a compact enquiry
 * CTA. Every value comes from data/company.ts (itself derived from config/brand.ts); unconfirmed values are shown as
 * "To be confirmed" only while the legal pages are in draft, otherwise hidden.
 */
export function ImpressumBody() {
  const root = useRef<HTMLDivElement>(null);
  useSectionReveal(root);
  const email = COMPANY.email;
  const office = COMPANY.registeredOffice?.join(", ") ?? null;

  const facts: Fact[] = [
    { icon: Hash, label: "Company number", value: COMPANY.registrationNumber, copy: COMPANY.registrationNumber },
    { icon: Landmark, label: "Jurisdiction", value: COMPANY.jurisdiction },
    { icon: Briefcase, label: "Business classification", value: COMPANY.classification },
    { icon: Building2, label: "Legal structure", value: COMPANY.legalForm },
    { icon: CalendarDays, label: "Date of incorporation", value: COMPANY.incorporated },
    { icon: Globe, label: "Website", value: COMPANY.website, href: COMPANY.url },
    { icon: MapPin, label: "Registered office", value: office },
  ];
  const shown = facts.filter((f) => f.value || LEGAL_DRAFT);

  return (
    <div ref={root} className="relative bg-brand-porcelain pb-24 pt-12 text-brand-obsidian sm:pb-28 lg:pb-32 lg:pt-16">
      <div className="mx-auto max-w-[86rem] space-y-14 px-5 sm:px-8 lg:space-y-16 lg:px-12">
        <DraftNotice />

        {/* 01 Identity and contact. */}
        <section aria-labelledby="imp-identity" className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          <div data-anim data-reveal className="on-dark relative isolate overflow-hidden rounded-[2rem] bg-[linear-gradient(135deg,#101010_0%,#181818_45%,#1f3233_100%)] p-7 text-brand-white sm:p-10 lg:col-span-7">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
              <div className="brand-glow absolute -right-24 -top-28 size-[24rem] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.2),transparent)]" />
              <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:3.5rem_100%] [mask-image:linear-gradient(90deg,transparent,#000)]" />
            </div>
            <div className="flex items-start justify-between gap-6">
              <BrandLogo sizes="280px" className="h-10 w-auto sm:h-11" />
              <span className="font-brand-ui hidden rounded-full px-3 py-1 text-xs text-white/60 ring-1 ring-inset ring-white/15 sm:inline">Corporate identity</span>
            </div>
            <h2 id="imp-identity" className="sr-only">
              Company identity
            </h2>
            <p className="font-brand-ui mt-14 text-xs uppercase tracking-[0.16em] text-brand-jade">Legal name</p>
            <p className="font-brand-ui mt-2 text-[clamp(1.5rem,1.05rem+1.5vw,2.375rem)] leading-[1.08] tracking-[-0.03em]">{COMPANY.legalName}</p>
            <p className="mt-3 text-[0.9375rem] text-white/65">
              {COMPANY.classification} registered in {COMPANY.jurisdiction}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-sm">
              <span className="font-brand-ui inline-flex items-center gap-2 text-white/80">
                <Hash aria-hidden className="size-4 text-brand-jade" strokeWidth={1.6} />
                Company No. {COMPANY.registrationNumber}
              </span>
              <span className="font-brand-ui inline-flex items-center gap-2 text-white/80">
                <Landmark aria-hidden className="size-4 text-brand-jade" strokeWidth={1.6} />
                {COMPANY.registry.name}
              </span>
            </div>
          </div>

          <div data-anim data-reveal className="flex flex-col rounded-[2rem] bg-brand-white p-7 ring-1 ring-brand-obsidian/[0.06] sm:p-9 lg:col-span-5">
            <p className="font-brand-ui text-xs uppercase tracking-[0.16em] text-[#6b706f]">Corporate contact</p>
            <ul className="mt-6 flex-1 divide-y divide-brand-obsidian/[0.07]">
              {email ? (
                <li className="flex items-center gap-4 py-4 first:pt-0">
                  <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-porcelain text-brand-emerald">
                    <Mail className="size-[1.125rem]" strokeWidth={1.6} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-[#6b706f]">Email</span>
                    <a href={`mailto:${email}`} className="font-brand-ui block text-[1.0625rem] [overflow-wrap:anywhere] text-brand-obsidian underline decoration-brand-jade/50 underline-offset-4 hover:text-brand-forest">
                      {email}
                    </a>
                  </span>
                  <CopyButton value={email} label="email address" />
                </li>
              ) : null}
              <li className="flex items-center gap-4 py-4">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-porcelain text-brand-emerald">
                  <Globe className="size-[1.125rem]" strokeWidth={1.6} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-[#6b706f]">Website</span>
                  <a href={COMPANY.url} className="font-brand-ui block text-[1.0625rem] [overflow-wrap:anywhere] text-brand-obsidian underline decoration-brand-jade/50 underline-offset-4 hover:text-brand-forest">
                    {COMPANY.website}
                  </a>
                </span>
                <CopyButton value={COMPANY.url} label="website address" />
              </li>
              <li className="flex items-center gap-4 py-4 last:pb-0">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-porcelain text-brand-emerald">
                  <MessageSquare className="size-[1.125rem]" strokeWidth={1.6} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-[#6b706f]">Online enquiries</span>
                  <Link href="/contact?type=corporate#enquiry-form" className="font-brand-ui inline-flex items-center gap-1.5 text-[1.0625rem] text-brand-obsidian underline decoration-brand-jade/50 underline-offset-4 hover:text-brand-forest">
                    Enquiry form
                    <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.6} />
                  </Link>
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* 02 Corporate information. */}
        <section aria-labelledby="imp-info">
          <Heading n={2} id="imp-info" title="Corporate information" />
          <dl data-fx="rise" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.label} className="group relative flex flex-col overflow-hidden rounded-[1.25rem] bg-brand-white p-5 ring-1 ring-brand-obsidian/[0.06] transition-shadow duration-500 hover:shadow-[0_24px_50px_-35px_rgba(0,59,55,0.5)]">
                  <span aria-hidden className="absolute inset-x-5 top-0 h-[2px] origin-left scale-x-[0.2] bg-brand-jade transition-transform duration-700 ease-out-expo group-hover:scale-x-100 motion-reduce:transition-none" />
                  <div className="flex items-center justify-between gap-2">
                    <Icon aria-hidden className="size-5 text-brand-emerald" strokeWidth={1.5} />
                    {f.copy ? <CopyButton value={f.copy} label={f.label.toLowerCase()} /> : null}
                  </div>
                  <dt className="font-brand-ui mt-6 text-xs text-[#6b706f]">{f.label}</dt>
                  <dd className="font-brand-ui mt-1 text-[1.0625rem] leading-snug [overflow-wrap:anywhere]">
                    {f.value ? (
                      f.href ? (
                        <a href={f.href} className="underline decoration-brand-jade/50 underline-offset-4 hover:text-brand-forest">
                          {f.value}
                        </a>
                      ) : (
                        f.value
                      )
                    ) : (
                      <span className="text-[#8a8f8e]">To be confirmed</span>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        {/* 03 Registration and 04 legal information. */}
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          <section aria-labelledby="imp-registration" className="rounded-[2rem] bg-brand-white p-7 ring-1 ring-brand-obsidian/[0.06] sm:p-9">
            <Heading n={3} id="imp-registration" title="Company registration" />
            <div data-anim data-reveal className="mt-5 space-y-4">
              <p className="brand-body text-[#3d4241]">
                {COMPANY.legalName} is registered with the {COMPANY.registry.name} under company number {COMPANY.registrationNumber}. Official company information can be checked with the registry.
              </p>
              <p className="brand-body text-[#3d4241]">Registration as a company does not in itself authorise the provision of regulated financial services. This website does not offer any regulated service.</p>
              <div className="flex flex-wrap gap-3">
                {[
                  { href: COMPANY.recordUrl, label: "View Company Record" },
                  { href: COMPANY.registry.url, label: "Malta Business Registry" },
                ].map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="font-brand-ui group inline-flex min-h-12 items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 text-[0.9375rem] text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/15 transition-colors hover:bg-brand-porcelain hover:ring-brand-obsidian/35">
                    {l.label}
                    <span aria-hidden className="grid size-9 place-items-center rounded-full bg-brand-obsidian/[0.06] transition-transform duration-500 group-hover:rotate-45">
                      <ArrowUpRight className="size-4" strokeWidth={1.75} />
                    </span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ))}
                <CertificateButton />
              </div>
            </div>
          </section>

          <section aria-labelledby="imp-legal" className="rounded-[2rem] bg-brand-white p-7 ring-1 ring-brand-obsidian/[0.06] sm:p-9">
            <Heading n={4} id="imp-legal" title="Legal information" />
            <ul data-anim data-reveal className="mt-5 space-y-5">
              {[
                { icon: FileText, t: "Website content", d: `${COMPANY_INTRO} It publishes this website and is responsible for its content. The information is general in nature and is not investment, financial, legal or tax advice.` },
                { icon: Scale, t: "External links", d: "Links to other websites are provided for convenience. We are not responsible for the content of websites we do not operate." },
                { icon: ShieldCheck, t: "Privacy and terms", d: "How we handle personal data and the terms of use for this website are set out in our Privacy Policy and Terms & Conditions." },
              ].map(({ icon: Icon, t, d }) => (
                <li key={t} className="flex gap-4">
                  <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-emerald" strokeWidth={1.5} />
                  <span>
                    <span className="font-brand-ui block text-[1rem]">{t}</span>
                    <span className="brand-body mt-1 block text-[0.9375rem] text-[#4a4f4e]">{d}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-brand-obsidian/[0.07] pt-5">
              {[
                { href: "/privacy-policy", label: "Privacy Policy" },
                { href: "/terms-and-conditions", label: "Terms & Conditions" },
              ].map((l) => (
                <Link key={l.href} href={l.href} className="font-brand-ui inline-flex items-center gap-1.5 text-sm text-brand-forest underline decoration-brand-jade/50 underline-offset-4 hover:text-brand-obsidian">
                  {l.label}
                  <ArrowUpRight aria-hidden className="size-3.5" strokeWidth={1.75} />
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Compact corporate enquiry CTA. */}
        <section aria-labelledby="imp-cta" data-anim data-reveal className="on-dark relative isolate flex flex-col gap-6 overflow-hidden rounded-[2rem] bg-brand-forest px-7 py-8 text-brand-white sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div aria-hidden className="pointer-events-none absolute -left-20 -top-24 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.25),transparent)]" />
          <div>
            <h2 id="imp-cta" className="font-brand-ui text-[1.5rem] leading-tight tracking-[-0.03em]">
              Corporate enquiries
            </h2>
            <p className="mt-2 max-w-[32rem] text-[0.9375rem] text-white/70">Questions about our company or its corporate information? Send us a message and choose “Corporate Information”.</p>
          </div>
          <PillButton href="/contact?type=corporate#enquiry-form" variant="white">
            Contact Us
          </PillButton>
        </section>
      </div>
    </div>
  );
}

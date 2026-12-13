"use client";

import { CertificateButton } from "@/components/brand/CertificateButton";
import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Building2, FileLock2, Check, Copy, Globe, Handshake, Hash, Landmark, Mail, MapPin, MessageSquare, type LucideIcon } from "lucide-react";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { BRAND } from "@/config/brand";
import { PrivateDocumentsButton } from "@/components/documents/PrivateDocumentsButton";
import type { EnquiryId } from "@/data/contact";
import { useContact } from "@/components/contact/ContactProvider";

const CHANNELS: readonly { type: EnquiryId; title: string; text: string; icon: LucideIcon }[] = [
  { type: "general", title: "General enquiries", text: "Questions about our company, our interests or how we work.", icon: MessageSquare },
  { type: "partnership", title: "Partnership enquiries", text: "Collaboration, co-investment and joint initiatives.", icon: Handshake },
  { type: "corporate", title: "Corporate information", text: "Requests about our company and its documentation.", icon: Building2 },
];

/** Small copy-to-clipboard button with a brief confirmation, announced to screen readers. */
function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      window.setTimeout(() => setDone(false), 1800);
    } catch {
      /* Clipboard unavailable: the value stays selectable as text. */
    }
  };
  return (
    <button type="button" onClick={copy} aria-label={done ? `${label} copied` : `Copy ${label}`} className="grid size-8 shrink-0 place-items-center rounded-full text-white/55 ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/10 hover:text-brand-jade">
      {done ? <Check aria-hidden strokeWidth={2} className="size-3.5 text-brand-jade" /> : <Copy aria-hidden strokeWidth={1.75} className="size-3.5" />}
      <span aria-live="polite" className="sr-only">
        {done ? `${label} copied` : ""}
      </span>
    </button>
  );
}

/**
 * Contact, section 03: a Valletta photograph with a prominent company-details card set into it (legal name, company
 * number, jurisdiction, email, website, and the address once confirmed), beside corporate contact routes that open the
 * enquiry form with the matching category selected. All details come from config/brand.ts.
 */
export function ContactInfo() {
  const root = useRef<HTMLElement>(null);
  const { setType, scrollToForm } = useContact();
  useSectionReveal(root);
  const { email, address } = BRAND.contact;

  const open = (t: EnquiryId) => {
    setType(t);
    scrollToForm();
  };

  return (
    <section id="contact-information" ref={root} aria-labelledby="ci-heading" className="relative bg-brand-white pb-24 pt-20 text-brand-obsidian sm:pb-28 lg:pb-28 lg:pt-24">
      <div className="mx-auto grid max-w-[86rem] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-12">
        {/* Photograph and location. */}
        <div className="relative lg:col-span-7">
          <div data-fx="clip" className="relative h-[18rem] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:h-[24rem] lg:h-[36rem]">
            <div data-parallax className="absolute inset-x-0 -top-[8%] h-[116%]">
              {/* The source carries its own rounded frame and badge at the top: a slight zoom and a low focal point keep both out of view. */}
              <Image src={encodeURI("/images/Valletta Golden Hour Waterfront.jpg")} alt="Valletta's waterfront and skyline at golden hour" fill sizes="(min-width: 1024px) 55vw, 100vw" quality={82} className="scale-[1.08] object-cover object-[50%_82%]" />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(8,24,22,0.55))]" />
            <div className="on-dark absolute left-5 top-5 flex items-center gap-3 rounded-full bg-[rgba(16,16,16,0.5)] py-2 pl-2 pr-5 text-brand-white ring-1 ring-inset ring-white/15 backdrop-blur-md sm:left-7 sm:top-7">
              <span className="relative grid size-9 place-items-center rounded-full bg-brand-jade/20 text-brand-jade">
                <span className="absolute inset-0 animate-ping rounded-full bg-brand-jade/20 motion-reduce:animate-none" />
                <MapPin aria-hidden strokeWidth={1.6} className="relative size-4" />
              </span>
              <span className="font-brand-ui text-sm">
                Malta <span className="text-white/55">&middot; Mediterranean</span>
              </span>
            </div>
          </div>

          {/* Company details: set into the photograph on large screens, overlapping its lower edge below that. */}
          <div data-anim data-reveal className="on-dark relative z-10 mx-3 -mt-14 overflow-hidden rounded-[1.75rem] bg-[linear-gradient(135deg,#101010_0%,#181818_45%,#1f3233_100%)] p-6 text-brand-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-white/10 sm:mx-6 sm:p-8 lg:absolute lg:inset-x-6 lg:bottom-6 lg:mx-0 lg:mt-0">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.18),transparent)]" />
            <p className="font-brand-ui flex items-center gap-2.5 text-sm text-brand-jade">
              <Building2 aria-hidden strokeWidth={1.6} className="size-4" />
              Company Details
            </p>
            <p className="font-brand-ui mt-3 text-[clamp(1.25rem,0.95rem+1vw,1.75rem)] leading-[1.15] tracking-[-0.02em]">{BRAND.legalName}</p>
            <p className="mt-1.5 text-sm text-white/60">Limited company registered in {BRAND.jurisdiction}</p>

            <div className="mt-6 grid gap-x-6 gap-y-4 border-t border-white/10 pt-5 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Hash aria-hidden strokeWidth={1.6} className="size-4 shrink-0 text-brand-jade" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-white/65">Company number</p>
                  <p className="font-brand-ui text-[1.0625rem] tracking-[0.02em]">{BRAND.registrationNumber}</p>
                </div>
                <CopyButton value={BRAND.registrationNumber} label="company number" />
              </div>
              <div className="flex items-center gap-3">
                <Landmark aria-hidden strokeWidth={1.6} className="size-4 shrink-0 text-brand-jade" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-white/65">Jurisdiction</p>
                  <p className="font-brand-ui text-[1.0625rem]">{BRAND.jurisdiction}</p>
                </div>
              </div>
              {email ? (
                <div className="flex items-center gap-3">
                  <Mail aria-hidden strokeWidth={1.6} className="size-4 shrink-0 text-brand-jade" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white/65">Email</p>
                    <p className="font-brand-ui truncate text-[1.0625rem]">
                      <a href={`mailto:${email}`} className="underline decoration-brand-jade/50 underline-offset-4 transition-colors hover:text-brand-jade">
                        {email}
                      </a>
                    </p>
                  </div>
                  <CopyButton value={email} label="email address" />
                </div>
              ) : null}
              <div className="flex items-center gap-3">
                <Globe aria-hidden strokeWidth={1.6} className="size-4 shrink-0 text-brand-jade" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-white/65">Website</p>
                  <p className="font-brand-ui truncate text-[1.0625rem]">
                    <a href={BRAND.url} className="underline decoration-brand-jade/50 underline-offset-4 transition-colors hover:text-brand-jade">
                      {BRAND.domain}
                    </a>
                  </p>
                </div>
              </div>
              {address ? (
                <div className="flex items-start gap-3 sm:col-span-2">
                  <MapPin aria-hidden strokeWidth={1.6} className="mt-0.5 size-4 shrink-0 text-brand-jade" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white/65">Registered office</p>
                    <p className="font-brand-ui text-[1.0625rem]">{address.join(", ")}</p>
                  </div>
                </div>
              ) : null}
            </div>

            <CertificateButton tone="dark" className="mt-6" />

            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-white/[0.05] p-4 ring-1 ring-inset ring-brand-jade/20 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-center gap-3.5">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-jade/15 text-brand-jade">
                  <FileLock2 strokeWidth={1.5} className="size-5" />
                </span>
                <span>
                  <span className="font-brand-ui block text-[1rem] text-brand-white">Private Documents</span>
                  <span className="mt-0.5 block text-[0.8125rem] leading-snug text-white/55">Sent by email after a one-time verification.</span>
                </span>
              </div>
              <PrivateDocumentsButton variant="jade" icon={false} className="w-full justify-between pl-6 sm:w-auto" />
            </div>
          </div>
        </div>

        {/* Routes. */}
        <div className="lg:col-span-5">
          <BrandLabel data-anim data-reveal>
            Contact Information
          </BrandLabel>
          <h2 id="ci-heading" data-anim data-reveal className="brand-h2 mt-5">
            Connected <span className="text-brand-emerald/60">Across Borders.</span>
          </h2>
          <p data-anim data-reveal className="brand-body mt-4 max-w-[28rem] text-[#4a4f4e]">
            Registered in Malta, we welcome enquiries from businesses and partners in every market.
          </p>

          <ul data-fx="rise" className="mt-8 divide-y divide-brand-obsidian/[0.08] border-y border-brand-obsidian/[0.08]">
            {CHANNELS.map((c) => {
              const Icon = c.icon;
              return (
                <li key={c.type}>
                  <button type="button" onClick={() => open(c.type)} className="group flex w-full items-start gap-4 py-5 text-left">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-porcelain text-brand-emerald transition-colors duration-300 group-hover:bg-brand-obsidian group-hover:text-brand-jade">
                      <Icon aria-hidden strokeWidth={1.6} className="size-[1.125rem]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-brand-ui text-[1.125rem] tracking-[-0.02em]">{c.title}</span>
                      <span className="brand-body mt-1 block text-[0.9375rem] text-[#4a4f4e]">{c.text}</span>
                      <span className="font-brand-ui mt-2 inline-flex items-center gap-1.5 text-sm text-brand-emerald">
                        <span className="border-b border-brand-jade/50 pb-0.5 transition-colors group-hover:border-brand-emerald">Use the enquiry form</span>
                        <ArrowUpRight aria-hidden strokeWidth={1.6} className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

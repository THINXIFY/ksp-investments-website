"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, Plus } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { BRAND } from "@/config/brand";
import { INVESTMENT_SECTORS } from "@/data/investment-sectors";
import { SERVICE_AREAS } from "@/data/services";
import { sectorLink, serviceDeepLink } from "@/data/navigation";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { BrandLogo } from "@/components/brand/BrandWordmark";

/** Decorative WebGL globe (three.js), loaded only when the footer approaches the viewport. */
const GlobeMesh = dynamic(() => import("@/components/brand/GlobeMesh"), { ssr: false });

/**
 * Oversized footer wordmark. Each letter clips one shared, word-wide background (offset by its own position, --x), so a
 * soft, low-intensity Jade tint can glide across the whole word: it follows the mouse (--mx) with an eased lag and fades
 * in and out (--glow). Both are registered custom properties (globals.css), so the browser interpolates them smoothly
 * without a JavaScript animation loop. Mouse / trackpad only; touch and keyboard users see the static gradient.
 */
function FooterWordmark({ word }: { word: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    const measure = () => {
      p.style.setProperty("--w", `${p.clientWidth}px`);
      p.querySelectorAll<HTMLElement>("[data-sig-letter]").forEach((s) => s.style.setProperty("--x", `${s.offsetLeft}px`));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(p);
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => ro.disconnect();
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      p.style.setProperty("--mx", `${e.clientX - p.getBoundingClientRect().left}px`);
      p.style.setProperty("--glow", "1");
    };
    const leave = () => p.style.setProperty("--glow", "0");
    p.addEventListener("pointermove", move);
    p.addEventListener("pointerleave", leave);
    return () => {
      ro.disconnect();
      p.removeEventListener("pointermove", move);
      p.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <p ref={ref} className="sig-word relative mx-auto -mb-[0.125em] max-w-[94rem] whitespace-nowrap px-3 text-center text-[clamp(2rem,0.2rem+8.4vw,9.5rem)] font-semibold leading-none tracking-[-0.045em]">
      {[...word].map((c, i) =>
        c === " " ? (
          <span key={i} className="inline-block w-[0.22em]" />
        ) : (
          <span key={i} data-sig-letter className="sig-letter inline-block bg-clip-text text-transparent">
            {c}
          </span>
        ),
      )}
    </p>
  );
}

/** Background globe at 10% opacity. Purely decorative: no pointer events, hidden from assistive technology. */
function FooterGlobe() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute left-1/2 top-0 size-[min(64rem,150vw)] -translate-x-1/2 -translate-y-[12%] opacity-10">
      {near ? <GlobeMesh /> : null}
    </div>
  );
}

interface FooterLink {
  label: string;
  href: string;
}

interface Group {
  title: string;
  links: FooterLink[];
  all?: FooterLink;
}

const GROUPS: Group[] = [
  {
    title: "Our Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Our Team", href: "/team" },
      { label: "Philosophy", href: "/#philosophy" },
      { label: "Approach", href: "/investments#approach" },
      { label: "Partnerships", href: "/partnerships" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Investment Focus",
    links: INVESTMENT_SECTORS.slice(0, 5).map((s) => ({ label: s.title, href: sectorLink(s.slug) })),
    all: { label: "All Investments", href: "/investments" },
  },
  {
    title: "Business Expertise",
    links: SERVICE_AREAS.slice(0, 5).map((s) => ({ label: s.title, href: serviceDeepLink(s.slug) })),
    all: { label: "All Services", href: "/services" },
  },
  {
    title: "Interactive Tools",
    links: [
      { label: "Investor Challenge", href: "/investor-challenge" },
      { label: "Service Navigator", href: "/service-navigator" },
    ],
  },
];


const LEGAL: FooterLink[] = [
  { label: "Impressum", href: "/impressum" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
];

/**
 * Routes whose page already closes with its own call to action (CinematicCta, HomeCta, SectorCta, the Impressum
 * enquiry band, the contact page itself). The footer's conversation band is omitted there to avoid two CTAs in a row.
 */
const OWN_CTA = /^\/($|about|investments|partnerships|services|team|contact|impressum)(\/|$)/;

/** Link with a hairline underline that draws in from the left and a small arrow that slides in on hover. */
function FooterAnchor({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`group/l relative inline-flex min-h-10 items-center gap-1.5 py-1 text-[0.9375rem] text-brand-white/65 transition-colors duration-300 hover:text-brand-white md:min-h-0 md:py-[0.1875rem] md:text-[0.875rem] md:leading-snug ${className}`}
    >
      <span className="relative">
        {children}
        <span aria-hidden className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-brand-jade transition-transform duration-500 ease-out-expo group-hover/l:scale-x-100 group-focus-visible/l:scale-x-100" />
      </span>
      <ArrowUpRight aria-hidden strokeWidth={1.6} className="size-3.5 shrink-0 -translate-x-1 text-brand-jade opacity-0 transition-[opacity,transform] duration-500 ease-out-expo group-hover/l:translate-x-0 group-hover/l:opacity-100" />
    </Link>
  );
}

/** Small jade disc whose arrow rotates on hover; used for "All …" and panel links. */
function ArrowDisc() {
  return (
    <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-jade/15 text-brand-jade transition-[background-color,color,transform] duration-500 ease-out-expo group-hover/a:rotate-45 group-hover/a:bg-brand-jade group-hover/a:text-brand-obsidian">
      <ArrowUpRight strokeWidth={1.8} className="size-3.5" />
    </span>
  );
}

/** A link column. On phones it is a disclosure (collapsed by default); from md up it is always open. */
function FooterColumn({ group }: { group: Group }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div data-anim data-reveal-item className="border-b border-white/[0.08] md:border-0">
      <h2 className="text-[0.8125rem] uppercase tracking-[0.14em] text-brand-jade">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className="flex min-h-14 w-full items-center justify-between text-left md:hidden">
          {group.title}
          <Plus aria-hidden strokeWidth={1.5} className={`size-4 text-brand-white/60 transition-transform duration-500 ease-out-expo ${open ? "rotate-45" : ""}`} />
        </button>
        <span className="hidden md:block">{group.title}</span>
      </h2>
      <div id={id} className={`grid transition-[grid-template-rows] duration-500 ease-out-expo motion-reduce:transition-none md:grid-rows-[1fr] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <ul className="pb-5 md:mt-3 md:pb-0">
            {group.links.map((l) => (
              <li key={l.href}>
                <FooterAnchor href={l.href}>{l.label}</FooterAnchor>
              </li>
            ))}
            {group.all ? (
              <li className="mt-2">
                <Link href={group.all.href} className="group/a inline-flex min-h-10 items-center gap-2 whitespace-nowrap text-sm font-medium text-brand-white md:min-h-0 md:py-1">
                  {group.all.label}
                  <ArrowDisc />
                </Link>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Tier 1: compact conversation band, shown only where the page does not already end with its own CTA. */
function ConversationBand() {
  return (
    <div data-footer-cta className="relative border-b border-white/[0.08] py-9 lg:py-11">
      <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-64 w-[min(60rem,100%)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.14),transparent)] blur-2xl" />
      <div data-anim data-reveal className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between md:gap-12">
        <div className="max-w-[40rem]">
          <p className="text-xs uppercase tracking-[0.16em] text-brand-jade">Start a conversation</p>
          <h2 className="mt-3 text-balance text-[clamp(1.75rem,1.2rem+1.9vw,2.75rem)] leading-[1.06] tracking-[-0.03em]">New Connections. Greater Possibilities.</h2>
          <p className="brand-body mt-3 max-w-[34rem] text-[0.9375rem] text-brand-silver">Share your objectives with our team and we will come back to you to explore how we might work together.</p>
        </div>
        <Link
          href="/contact"
          className="group/cta inline-flex shrink-0 items-center gap-4 self-start rounded-full bg-brand-white py-1.5 pl-6 pr-1.5 text-[0.9375rem] font-medium text-brand-obsidian transition-[background-color,box-shadow] duration-500 ease-out-expo hover:bg-brand-jade hover:shadow-[0_0_0_6px_rgba(112,187,165,0.14)] md:self-auto"
        >
          Get in Touch
          <span aria-hidden className="relative grid size-10 place-items-center overflow-hidden rounded-full bg-brand-obsidian text-brand-white">
            <ArrowUpRight strokeWidth={1.7} className="size-[1.125rem] transition-transform duration-500 ease-out-expo group-hover/cta:-translate-y-full group-hover/cta:translate-x-full" />
            <ArrowUpRight strokeWidth={1.7} className="absolute size-[1.125rem] -translate-x-full translate-y-full transition-transform duration-500 ease-out-expo group-hover/cta:translate-x-0 group-hover/cta:translate-y-0" />
          </span>
        </Link>
      </div>
    </div>
  );
}

/** Tier 2: corporate information on a petrol panel, all values from BRAND (config/brand.ts). */
function CorporatePanel() {
  const email = BRAND.contact.email;
  const rows: { k: string; v: string }[] = [
    { k: "Company No.", v: BRAND.registrationNumber },
    { k: "Jurisdiction", v: BRAND.jurisdiction },
    ...(BRAND.contact.address ? [{ k: "Registered office", v: BRAND.contact.address.join(", ") }] : []),
  ];
  return (
    <div id="corporate-information" data-anim data-reveal className="relative isolate scroll-mt-28 overflow-hidden rounded-[1.5rem] bg-brand-petrol p-5 sm:px-7 sm:py-6">
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-24 -z-10 size-64 rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.16),transparent)]" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="text-xs uppercase tracking-[0.16em] text-brand-jade">Corporate Information</h2>
        <Link href="/impressum" className="group/a hidden items-center gap-2 text-[0.8125rem] text-brand-white/60 sm:inline-flex transition-colors duration-300 hover:text-brand-white">
          Impressum
          <ArrowDisc />
        </Link>
      </div>
      <p className="mt-2 text-[1.125rem] leading-snug tracking-[-0.01em] text-brand-white">{BRAND.legalName}</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t border-white/10 pt-4">
        <dl className="flex flex-wrap gap-x-10 gap-y-3">
          {rows.map((r) => (
            <div key={r.k}>
              <dt className="text-xs text-brand-white/65">{r.k}</dt>
              <dd className="mt-1 text-[0.9375rem] text-brand-white/90">{r.v}</dd>
            </div>
          ))}
        </dl>
        {email ? (
          <a
            href={`mailto:${email}`}
            className="group/a inline-flex items-center gap-3 rounded-full bg-brand-obsidian/40 py-1.5 pl-4 pr-1.5 text-[0.9375rem] text-brand-white transition-colors duration-300 hover:bg-brand-obsidian/70"
          >
            <span className="whitespace-nowrap">{email}</span>
            <ArrowDisc />
          </a>
        ) : null}
      </div>
    </div>
  );
}

/** Circular back-to-top control: the ring fills with page scroll progress and the arrow lifts on hover. */
function BackToTop() {
  const ring = useRef<SVGCircleElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      ring.current?.setAttribute("stroke-dashoffset", String(1 - p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <button type="button" onClick={toTop} aria-label="Back to top" className="group/top relative grid size-12 shrink-0 place-items-center rounded-full bg-white/[0.04] text-brand-white transition-colors duration-500 hover:bg-brand-jade hover:text-brand-obsidian">
      <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90">
        <circle cx="24" cy="24" r="23" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <circle ref={ring} cx="24" cy="24" r="23" fill="none" stroke="#70BBA5" strokeWidth="1.25" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
      </svg>
      <span aria-hidden className="relative h-[1.125rem] w-[1.125rem] overflow-hidden">
        <ArrowUp strokeWidth={1.5} className="absolute inset-0 size-[1.125rem] transition-transform duration-500 ease-out-expo group-hover/top:-translate-y-full" />
        <ArrowUp strokeWidth={1.5} className="absolute inset-0 size-[1.125rem] translate-y-full transition-transform duration-500 ease-out-expo group-hover/top:translate-y-0" />
      </span>
    </button>
  );
}

/**
 * Global footer (FT-01), three tiers on obsidian with restrained emerald light:
 * 1. a compact conversation band, omitted on pages that already close with their own CTA;
 * 2. brand beside a petrol corporate-information panel, then four link groups (disclosures on phones);
 * 3. copyright, legal links and back-to-top, above an oversized wordmark whose letters rise in on scroll.
 * Brand text, legal name, registration and contact details all come from BRAND (config/brand.ts).
 */
export function Footer() {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname() ?? "/";
  const showCta = !OWN_CTA.test(pathname);
  const year = new Date().getFullYear();
  const word = BRAND.name.toUpperCase();

  useSectionReveal(root, (el) => {
    const letters = el.querySelectorAll("[data-sig-letter]");
    if (!letters.length) return;
    gsap.fromTo(
      letters,
      { yPercent: 105 },
      { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.035, scrollTrigger: { trigger: el.querySelector("[data-sig]"), start: "top 98%", once: true } },
    );
  });

  return (
    <footer ref={root} className="on-dark relative isolate overflow-hidden bg-brand-obsidian font-brand-ui text-brand-white">
      {/* Ambient light: deep forest on the left, soft jade behind the wordmark. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-48 -top-24 size-[38rem] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.5),transparent)] blur-2xl" />
        <div className="brand-glow absolute -bottom-40 left-1/2 h-[26rem] w-[min(70rem,120%)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.1),transparent)] blur-2xl" />
        <FooterGlobe />
      </div>

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        {showCta ? <ConversationBand /> : null}

        {/* Tier 2: brand and corporate details side by side, then four even link columns. */}
        <div className="grid gap-7 pt-9 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-10">
          <div data-anim data-reveal className="lg:col-span-5">
            <Link href="/" aria-label={BRAND.homeLabel} className="inline-flex items-center rounded-full outline-offset-4">
              <BrandLogo decorative sizes="280px" className="h-10 w-auto sm:h-11" />
            </Link>
            <p className="brand-body mt-4 max-w-[26rem] text-[0.9375rem] text-brand-silver">{BRAND.intro}</p>
          </div>
          <div className="lg:col-span-7">
            <CorporatePanel />
          </div>
        </div>

        <nav aria-label="Footer" data-reveal-group className="mt-7 grid border-t border-white/[0.08] md:mt-8 md:grid-cols-2 md:gap-x-8 md:gap-y-8 md:pt-8 lg:grid-cols-[1fr_1.15fr_1.45fr_1fr] xl:gap-x-10">
          {GROUPS.map((g) => (
            <FooterColumn key={g.title} group={g} />
          ))}
        </nav>

        {/* Tier 3. */}
        <div className="relative mt-8 flex flex-col gap-2 border-t border-white/[0.08] py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <p className="pr-16 text-[0.8125rem] text-brand-silver lg:pr-0">
            &copy; <span suppressHydrationWarning>{year}</span> {BRAND.legalName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6 sm:gap-8">
            <ul className="flex flex-wrap gap-x-4 gap-y-0 sm:gap-x-5">
              {LEGAL.map((l) => (
                <li key={l.href}>
                  <FooterAnchor href={l.href} className="!text-[0.8125rem] max-lg:[&>svg]:hidden">
                    {l.label}
                  </FooterAnchor>
                </li>
              ))}
            </ul>
            <div className="absolute right-0 top-4 lg:static">
              <BackToTop />
            </div>
          </div>
        </div>
      </div>

      {/* Oversized wordmark: letters rise in on scroll; sits on the bottom edge without clipping the capitals. */}
      <div aria-hidden data-sig className="relative select-none overflow-hidden pt-1">
        <FooterWordmark word={word} />
      </div>
    </footer>
  );
}

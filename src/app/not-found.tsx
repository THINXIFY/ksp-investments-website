import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PillButton } from "@/components/brand/PillButton";
import { BrandLogo } from "@/components/brand/BrandWordmark";

// Next.js serves this with a genuine 404 status; noindex keeps it out of search results.
export const metadata: Metadata = {
  title: { absolute: "Page Not Found | KSP Investments" },
  robots: { index: false, follow: true },
};

const QUICK = [
  { label: "About Us", href: "/about" },
  { label: "Our Services", href: "/services" },
  { label: "Contact Us", href: "/contact" },
];

const enter = (s: number) => ({ "--enter-delay": `${s}s` }) as CSSProperties;

/**
 * Custom 404 (UX-01): a full-viewport obsidian composition with an oversized 404, slow orbital geometry and soft
 * deep-forest light, a clear heading and recovery actions. Pure server markup; motion is CSS only.
 */
export default function NotFound() {
  return (
    <main id="main" className="on-dark relative isolate flex min-h-[100svh] items-center overflow-hidden bg-brand-obsidian text-brand-white">
      {/* Ambient light and orbital lines. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 size-[56rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.55),transparent)]" />
        <div className="absolute -bottom-40 -right-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.12),transparent)]" />
        <svg viewBox="0 0 1000 1000" className="absolute left-1/2 top-1/2 h-[150vmin] w-[150vmin] -translate-x-1/2 -translate-y-1/2" fill="none">
          <g className="nf-orbit">
            <ellipse cx="500" cy="500" rx="420" ry="160" stroke="rgba(255,255,255,0.07)" transform="rotate(-18 500 500)" />
            <circle cx="900" cy="372" r="3" fill="#70BBA5" />
          </g>
          <g className="nf-orbit-rev">
            <ellipse cx="500" cy="500" rx="330" ry="330" stroke="rgba(255,255,255,0.05)" strokeDasharray="2 10" />
            <circle cx="170" cy="500" r="2" fill="rgba(112,187,165,0.7)" />
          </g>
          <ellipse cx="500" cy="500" rx="470" ry="210" stroke="rgba(112,187,165,0.10)" transform="rotate(14 500 500)" />
        </svg>
        <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:6rem_100%] [mask-image:radial-gradient(closest-side,#000,transparent)]" />
      </div>

      <div className="mx-auto w-full max-w-[86rem] px-5 pb-16 pt-28 text-center sm:px-8 lg:px-12">
        <p className="brand-enter brand-label inline-flex items-center gap-3 text-brand-jade" style={enter(0.05)}>
          <span aria-hidden className="h-px w-8 bg-brand-jade/60" />
          Page Not Found
          <span aria-hidden className="h-px w-8 bg-brand-jade/60" />
        </p>

        <p
          aria-hidden
          className="brand-enter mt-2 select-none bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(212,233,226,0.55)_45%,rgba(112,187,165,0.08)_100%)] bg-clip-text font-brand-ui text-[clamp(8rem,3rem+24vw,21rem)] font-medium leading-[0.85] tracking-[-0.07em] text-transparent"
          style={enter(0.15)}
        >
          404
        </p>

        <h1 className="brand-enter mt-4 font-brand-ui text-[clamp(2rem,1.4rem+2.4vw,3.5rem)] leading-[1.05] tracking-[-0.035em]" style={enter(0.3)}>
          A Different Direction.
        </h1>
        <p className="brand-enter brand-body mx-auto mt-5 max-w-[34rem] text-[#c9d2d0]" style={enter(0.4)}>
          The page you&rsquo;re looking for may have moved or is no longer available. Let&rsquo;s help you find your way.
        </p>

        <div className="brand-enter mt-9 flex flex-col items-stretch justify-center gap-3 xs:flex-row xs:items-center" style={enter(0.5)}>
          <PillButton href="/" variant="white">
            Back to Homepage
          </PillButton>
          <PillButton href="/investments" variant="outline-light">
            Explore Investments
          </PillButton>
        </div>

        <nav aria-label="Helpful links" className="brand-enter mt-10" style={enter(0.6)}>
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
            {QUICK.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="group inline-flex min-h-11 items-center gap-2 font-brand-ui text-[0.9375rem] text-brand-white/65 transition-colors duration-300 hover:text-brand-white">
                  <span className="relative">
                    {l.label}
                    <span aria-hidden className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-brand-jade transition-transform duration-500 ease-out-expo group-hover:scale-x-100" />
                  </span>
                  <ArrowRight aria-hidden strokeWidth={1.6} className="size-3.5 text-brand-jade transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="brand-enter mt-14 flex justify-center opacity-70" style={enter(0.7)}>
          <BrandLogo sizes="200px" className="h-7 w-auto" />
        </div>
      </div>
    </main>
  );
}

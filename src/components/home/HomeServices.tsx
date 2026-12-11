"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SERVICE_AREAS } from "@/data/services";
import { serviceDeepLink } from "@/data/navigation";
import { HOME_SERVICE_COPY } from "@/data/home-content";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { useMotion } from "@/hooks/useMotion";
import { ScrollTrigger } from "@/lib/gsap";
import { jumpTo } from "@/lib/smooth-scroll";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";

/** Homepage photography for the six featured services (chosen so no image repeats elsewhere on the homepage). */
const PHOTOS: Record<string, { src: string; alt: string; position: string }> = {
  "investment-capital-strategy": { src: "/images/home-cta.webp", alt: "A city skyline at night with illuminated office towers", position: "50% 55%" },
  "mergers-acquisitions": { src: "/images/svc-ma.jpg", alt: "Three professionals in discussion at a meeting table", position: "50% 40%" },
  "strategic-consulting": { src: "/images/svc-corporate.jpg", alt: "Overhead view of a team working together around a desk", position: "50% 50%" },
  "global-partnerships": { src: "/images/svc-globe-2.jpg", alt: "Close-up of a desk globe showing Europe", position: "40% 50%" },
  "research-risk-valuation": { src: "/images/inv-overview-analysis.jpg", alt: "Hands reviewing printed financial charts and documents", position: "50% 45%" },
  "technology-advisory": { src: "/images/svc-technology.jpg", alt: "Streaks of blue light from fibre-optic data transmission", position: "50% 50%" },
};

const FEATURED = SERVICE_AREAS.slice(0, 6);
const TOTAL = FEATURED.length;
const INTERVAL_MS = 7000;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Section 06: editorial service showcase. An immersive photograph with an animated number, the service's title,
 * description and capabilities beside it, and a compact numbered selector with a sliding indicator beneath.
 */
export function HomeServices() {
  const root = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [{ active, prev, dir }, setView] = useState<{ active: number; prev: number | null; dir: number }>({ active: 0, prev: null, dir: 1 });
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Desktop with motion: the section pins and the scroll steps through the services (no autoplay). */
  const [stacked, setStacked] = useState(false);
  const pin = useRef<ScrollTrigger | null>(null);
  const fromScroll = useRef(0);

  /** Show service `n`, keeping the outgoing photograph briefly for the transition. */
  const step = useCallback((n: number) => {
    setView((v) => (v.active === n ? v : { active: n, prev: v.active, dir: n > v.active ? 1 : -1 }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setView((v) => ({ ...v, prev: null })), 1500);
  }, []);

  useSectionReveal(root);

  useMotion(
    root,
    ({ desktop }) => {
      const section = root.current;
      if (!desktop || !section) return;
      setStacked(true);
      const stage = section.querySelector("[data-svc-stage]");
      const st = ScrollTrigger.create({
        trigger: stage ?? section,
        start: "center 52%",
        end: () => `+=${Math.round(window.innerHeight * 0.45 * (TOTAL - 1))}`,
        pin: section,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const i = Math.round(self.progress * (TOTAL - 1));
          if (i === fromScroll.current) return;
          fromScroll.current = i;
          step(i);
        },
      });
      pin.current = st;
      return () => {
        pin.current = null;
        setStacked(false);
      };
    },
    { eager: true },
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  // Autoplay only runs while the showcase is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep the active card in view on the mobile rail (horizontal scroll only, never the page).
  useEffect(() => {
    const rail = railRef.current;
    const card = tabRefs.current[active];
    if (!rail || !card || rail.scrollWidth <= rail.clientWidth) return;
    rail.scrollTo({ left: card.offsetLeft - 20, behavior: "smooth" });
  }, [active]);

  const paused = hold || !visible || stacked;

  const go = (i: number, scroll = true) => {
    // Pinned: the stack does not wrap around, and a click moves the scroll to that service's step.
    const n = stacked ? Math.max(0, Math.min(TOTAL - 1, i)) : (i + TOTAL) % TOTAL;
    fromScroll.current = n;
    if (n === active) return;
    step(n);
    const st = pin.current;
    if (scroll && st && st.isActive) jumpTo(st.start + ((st.end - st.start) * n) / (TOTAL - 1));
  };

  /** Photograph entrance: the scroll-driven stack on desktop, otherwise the original reveal. */
  const photoAnim = (on: boolean) => {
    if (!stacked) return on ? "z-10 animate-[hero-art-in_1.4s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none" : "z-0";
    const ease = "_1s_cubic-bezier(0.16,1,0.3,1)_both]";
    if (dir > 0) return on ? `z-10 animate-[svc-stack-in${ease}` : `z-0 animate-[svc-stack-recede${ease}`;
    return on ? `z-0 animate-[svc-stack-emerge${ease}` : `z-10 animate-[svc-stack-out${ease}`;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TOTAL - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = (map[e.key] + TOTAL) % TOTAL;
    go(n);
    tabRefs.current[n]?.focus();
  };

  const s = FEATURED[active];

  return (
    <section id="expertise" ref={root} aria-labelledby="expertise-heading" className="relative bg-brand-white pb-24 pt-20 text-brand-obsidian sm:pb-28 lg:pb-32 lg:pt-24">
      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <BrandLabel data-anim data-reveal>
              What We Do
            </BrandLabel>
            <h2 id="expertise-heading" data-anim data-reveal data-lines className="brand-h2 mt-5">
              Business Expertise.
              <span className="block text-brand-emerald/60">Beyond Capital.</span>
            </h2>
          </div>
          <div className="lg:col-span-5 lg:pb-2">
            <p data-anim data-reveal className="brand-body max-w-[30rem] text-[#4a4f4e]">
              Combining financial knowledge, commercial experience and corporate expertise to address complex business needs.
            </p>
            <div data-anim data-reveal className="mt-7 flex flex-wrap gap-3">
              <PillButton href="/services" variant="dark">
                Explore Our Services
              </PillButton>
              <PillButton href="/service-navigator" variant="outline-dark">
                Find Your Service
              </PillButton>
            </div>
          </div>
        </div>

        <div
          data-anim
          data-reveal
          data-svc-stage
          className="mt-14 lg:mt-16"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
          onPointerLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
          }}
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
            {/* Photograph. */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-brand-obsidian sm:aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:h-[32rem]">
              {FEATURED.map((x, i) => {
                const on = i === active;
                if (!on && i !== prev) return null;
                const p = PHOTOS[x.slug];
                return (
                  <div key={x.slug} className={`absolute inset-0 overflow-hidden rounded-[2rem] ${photoAnim(on)}`}>
                    <Image src={p.src} alt={on ? p.alt : ""} fill sizes="(min-width: 1024px) 55vw, 100vw" quality={80} className="object-cover saturate-[0.92]" style={{ objectPosition: p.position }} />
                  </div>
                );
              })}
              <div aria-hidden className="absolute inset-0 z-20 bg-[linear-gradient(200deg,transparent_45%,rgba(8,16,15,0.75))]" />
              <div aria-hidden className="absolute bottom-5 left-6 z-30 overflow-hidden font-brand-ui text-[clamp(4.5rem,3rem+5vw,8rem)] font-light leading-[0.9] tracking-[-0.06em] text-brand-white sm:bottom-6 sm:left-8">
                <span key={active} className="block animate-[service-num_0.9s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none">
                  {s.number}
                </span>
              </div>
            </div>

            {/* Editorial feature copy. */}
            <div className="flex flex-col lg:col-span-5">
              <div key={active} aria-live="polite" className="flex-1">
                <p className="brand-label animate-[brand-rise_0.8s_cubic-bezier(0.16,1,0.3,1)_both] text-brand-emerald motion-reduce:animate-none">
                  Service {s.number} of {pad(TOTAL)}
                </p>
                <h3 className="mt-4 animate-[brand-rise_0.8s_0.08s_cubic-bezier(0.16,1,0.3,1)_both] font-brand-ui text-[clamp(1.875rem,1.3rem+1.6vw,2.75rem)] font-normal leading-[1.05] tracking-[-0.04em] motion-reduce:animate-none">{s.title}</h3>
                <p className="brand-body mt-5 animate-[brand-rise_0.8s_0.16s_cubic-bezier(0.16,1,0.3,1)_both] text-[#4a4f4e] motion-reduce:animate-none">{HOME_SERVICE_COPY[s.slug]?.description ?? s.description}</p>
                <ul className="mt-6 grid animate-[brand-rise_0.8s_0.24s_cubic-bezier(0.16,1,0.3,1)_both] grid-cols-2 gap-x-4 gap-y-2.5 motion-reduce:animate-none">
                  {(HOME_SERVICE_COPY[s.slug]?.focus ?? s.capabilities).map((c) => (
                    <li key={c} className="font-brand-ui flex items-center gap-2.5 text-sm text-brand-obsidian/80">
                      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-brand-jade" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8 flex items-center justify-between gap-4 border-t border-brand-obsidian/10 pt-6">
                <Link href={serviceDeepLink(s.slug)} className="group/x font-brand-ui inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand-obsidian">
                  <span className="border-b border-brand-jade pb-0.5 transition-colors group-hover/x:border-brand-obsidian">Explore This Service</span>
                  <ArrowUpRight aria-hidden strokeWidth={1.6} className="size-4 transition-transform duration-300 group-hover/x:rotate-45" />
                </Link>
                <div className="flex gap-2">
                  <button data-nav-sound type="button" onClick={() => go(active - 1)} aria-label="Previous service" className="grid size-11 place-items-center rounded-full ring-1 ring-inset ring-brand-obsidian/15 transition-colors duration-300 hover:bg-brand-obsidian hover:text-brand-white">
                    <ArrowLeft aria-hidden strokeWidth={1.5} className="size-[1.125rem]" />
                  </button>
                  <button data-nav-sound type="button" onClick={() => go(active + 1)} aria-label="Next service" className="grid size-11 place-items-center rounded-full bg-brand-obsidian text-brand-white transition-colors duration-300 hover:bg-brand-forest">
                    <ArrowRight aria-hidden strokeWidth={1.5} className="size-[1.125rem]" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Selector: auto-advancing cards, each with a progress bar. A scrollable rail on small screens. */}
          <div
            ref={railRef}
            role="group"
            aria-label="Featured services"
            className="brand-snap relative -mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:mt-10 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {FEATURED.map((x, i) => {
              const on = i === active;
              return (
                <button data-nav-sound
                  key={x.slug}
                  ref={(n) => {
                    tabRefs.current[i] = n;
                  }}
                  type="button"
                  aria-pressed={on}
                  onClick={() => go(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={`group relative flex min-h-[7.5rem] w-[13.5rem] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[1.25rem] p-4 text-left transition-[background-color,box-shadow,transform] duration-500 ease-out-expo lg:w-auto ${
                    on ? "bg-brand-obsidian text-brand-white shadow-[0_18px_40px_-22px_rgba(16,16,16,0.6)]" : "bg-brand-porcelain text-brand-obsidian ring-1 ring-inset ring-brand-obsidian/[0.06] hover:-translate-y-0.5 hover:bg-[#eef3f1]"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className={`font-brand-ui text-xs tabular-nums transition-colors ${on ? "text-brand-jade" : "text-brand-obsidian/65"}`}>{x.number}</span>
                    <ArrowUpRight aria-hidden strokeWidth={1.6} className={`size-4 transition-[transform,opacity,color] duration-500 ${on ? "rotate-45 text-brand-jade opacity-100" : "opacity-0 group-hover:opacity-60"}`} />
                  </span>
                  <span className={`mt-4 font-brand-ui text-[0.9375rem] leading-snug tracking-[-0.015em] transition-colors duration-300 ${on ? "" : "text-brand-obsidian/70 group-hover:text-brand-obsidian"}`}>{x.title}</span>
                  <span aria-hidden className={`absolute inset-x-4 bottom-0 h-[2px] overflow-hidden rounded-full ${on ? "bg-white/10" : "bg-transparent"}`}>
                    {on && !stacked ? (
                      <span
                        className="hero-progress-fill absolute inset-0 bg-brand-jade"
                        style={{ "--hero-duration": `${INTERVAL_MS}ms`, animationPlayState: paused ? "paused" : "running" } as CSSProperties}
                        onAnimationEnd={(e) => {
                          if (e.animationName === "hero-progress") go(active + 1);
                        }}
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

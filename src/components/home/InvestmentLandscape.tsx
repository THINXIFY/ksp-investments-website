"use client";

import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { fadeUp, parallax, revealSplitLines } from "@/lib/animations";
import { useMotion } from "@/hooks/useMotion";
import { applyScrollFx } from "@/lib/scroll-fx";
import { ScrollTrigger } from "@/lib/gsap";
import { jumpTo } from "@/lib/smooth-scroll";
import { LANDSCAPE, type LandscapeTheme } from "@/data/landscape";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { SectorArt } from "@/components/home/art/SectorArt";

const TOTAL = LANDSCAPE.length;
/** Panels on screen at once on desktop: one expanded plus three collapsed. */
const WINDOW = 4;
const pad = (n: number) => String(n).padStart(2, "0");

const arrowBtn =
  "grid size-12 place-items-center rounded-full text-brand-white ring-1 ring-inset ring-white/15 transition-[background-color,box-shadow,opacity] duration-300 hover:bg-white/[0.06] hover:ring-brand-jade/60 disabled:pointer-events-none disabled:opacity-30";

/**
 * Background of a theme card: the supplied photograph (natural colour) or, where none exists yet, the procedural
 * artwork. Sits in an oversized wrapper so the scroll parallax never exposes an edge, under a 70% emerald-black veil
 * and a deeper bottom gradient for the copy.
 */
function ThemeVisual({ theme, sizes, zoom = "" }: { theme: LandscapeTheme; sizes: string; zoom?: string }) {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
      <div data-land-parallax className="absolute inset-x-0 -top-[6%] h-[112%] will-change-transform">
        <div className={`absolute inset-0 transition-transform duration-[1600ms] ease-out-expo motion-reduce:transition-none ${zoom}`}>
          {theme.image ? (
            <Image src={theme.image.src} alt="" fill sizes={sizes} quality={78} className="object-cover" style={{ objectPosition: theme.image.position }} />
          ) : (
            <SectorArt art={theme.art} />
          )}
        </div>
      </div>
      <div className="absolute inset-0 bg-[#07110f]/70" />
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#050b0a]/85 via-[#050b0a]/35 to-transparent" />
    </div>
  );
}

/** Segmented position indicator shared by desktop and mobile. */
function Position({ index, windowStart }: { index: number; windowStart?: number }) {
  return (
    <div className="flex items-center gap-4">
      <p className="font-brand-ui text-sm tabular-nums text-brand-silver">
        <span className="text-brand-white">{pad(index + 1)}</span>
        <span aria-hidden className="mx-1.5 text-white/25">/</span>
        {pad(TOTAL)}
      </p>
      <div aria-hidden className="flex items-center gap-1.5">
        {LANDSCAPE.map((t, i) => {
          const inWindow = windowStart === undefined || (i >= windowStart && i < windowStart + WINDOW);
          return (
            <span
              key={t.n}
              className={`h-[3px] rounded-full transition-[width,background-color] duration-500 ease-out-expo ${i === index ? "w-8 bg-brand-jade" : inWindow ? "w-3 bg-white/35" : "w-3 bg-white/12"}`}
            />
          );
        })}
      </div>
    </div>
  );
}

/** Activation reveal for the expanded copy: each line rises out of a soft blur in turn; leaving is quick and quiet. */
const reveal = (on: boolean) =>
  `transition-[opacity,transform,filter] motion-reduce:transition-none ${
    on ? "translate-y-0 opacity-100 blur-0 duration-[900ms] ease-out-expo" : "translate-y-3 opacity-0 blur-[3px] duration-200 ease-in"
  }`;
const delay = (on: boolean, ms: number) => (on ? { transitionDelay: `${ms}ms` } : undefined);

/** Desktop: horizontal gallery of expandable cinematic panels. */
function DesktopGallery() {
  const [{ active, start }, setState] = useState({ active: 0, start: 0 });
  const headingRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const fromScroll = useRef(0);

  const select = useCallback((i: number, focus = false, scroll = true) => {
    const next = Math.max(0, Math.min(TOTAL - 1, i));
    setState((s) => {
      // Keep the selection away from the window's edges so the neighbouring themes are always revealed: selecting the
      // rightmost visible card slides the next ones into view (the selected card keeps one predecessor beside it), and
      // selecting the leftmost does the same backwards.
      let st = s.start;
      if (next >= st + WINDOW - 1) st = next - 1;
      else if (next <= st) st = next - (WINDOW - 2);
      st = Math.max(0, Math.min(TOTAL - WINDOW, st));
      return { active: next, start: st };
    });
    if (focus) requestAnimationFrame(() => headingRefs.current[next]?.focus({ preventScroll: true }));
    // While the section is pinned, a click or key moves the scroll to that theme's step so the two never disagree.
    fromScroll.current = next;
    const st = pin.current;
    if (scroll && st && st.isActive) {
      jumpTo(st.start + ((st.end - st.start) * next) / (TOTAL - 1));
    }
  }, []);

  // Pinned sequence (desktop, motion allowed): the section holds in place while scrolling steps through the seven
  // themes, one panel expanding after another. Clicks, arrows and keys keep working and stay in step with the scroll.
  useMotion(
    wrap,
    ({ desktop }) => {
      const section = wrap.current?.closest("section");
      if (!desktop || !section) return;
      const st = ScrollTrigger.create({
        trigger: wrap.current,
        start: "center 52%",
        end: () => `+=${Math.round(window.innerHeight * 0.42 * (TOTAL - 1))}`,
        pin: section,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const i = Math.round(self.progress * (TOTAL - 1));
          if (i === fromScroll.current) return;
          fromScroll.current = i;
          select(i, false, false);
        },
      });
      pin.current = st;
      return () => {
        pin.current = null;
      };
    },
    { eager: true },
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      select(active + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      select(active - 1);
    }
  };

  const current = LANDSCAPE[active];

  return (
    <div ref={wrap} className="hidden lg:block">
      <div role="region" aria-roledescription="carousel" aria-label="Investment themes" onKeyDown={onKeyDown}>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {`${current.title}, ${active + 1} of ${TOTAL}`}
        </p>
        <div className="flex h-[34rem] xl:h-[36rem]">
          {LANDSCAPE.map((t, i) => {
            const isActive = i === active;
            const visible = i >= start && i < start + WINDOW;
            const contentId = `landscape-panel-${t.art}`;
            return (
              <div
                key={t.n}
                role="group"
                aria-roledescription="slide"
                aria-label={`${t.n} of ${pad(TOTAL)}: ${t.title}`}
                aria-hidden={!visible}
                inert={!visible}
                data-art-idle={!isActive}
                className="group relative isolate min-w-0 overflow-hidden rounded-[1.75rem] transition-[flex-grow,margin,opacity] duration-[900ms] ease-out-expo motion-reduce:transition-none"
                style={{ flexGrow: isActive ? 6.2 : visible ? 1 : 0.0001, flexBasis: 0, marginLeft: visible && i !== start ? "0.75rem" : 0, opacity: visible ? 1 : 0 }}
              >
                <div data-anim data-land-panel className="absolute inset-0 isolate">
                <ThemeVisual theme={t} sizes="(min-width: 1280px) 62vw, 66vw" zoom={isActive ? "scale-[1.02]" : "scale-[1.14] group-hover:scale-[1.09]"} />
                <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-white/[0.08] transition-[box-shadow] duration-500 group-hover:ring-brand-jade/30" />

                {/* Collapsed face: the whole panel is the control. */}
                {!isActive ? (
                  <button data-nav-sound
                    type="button"
                    onClick={() => select(i, true)}
                    aria-controls={contentId}
                    aria-expanded={false}
                    aria-label={`Show ${t.title}`}
                    className="absolute inset-0 flex flex-col items-center justify-between px-2 py-7 text-brand-white outline-offset-[-6px]"
                  >
                    <span className="font-brand-ui text-sm tabular-nums text-brand-silver">{t.n}</span>
                    <span className="brand-vertical font-brand-ui whitespace-nowrap text-[1.0625rem] font-medium tracking-[-0.02em]">{t.short}</span>
                    <span aria-hidden className="grid size-9 place-items-center rounded-full ring-1 ring-inset ring-white/20 transition-[background-color,box-shadow] duration-300 group-hover:bg-brand-jade/20 group-hover:ring-brand-jade/60">
                      <ArrowRight strokeWidth={1.5} className="size-4" />
                    </span>
                  </button>
                ) : null}

                {/* Expanded face. */}
                <div
                  id={contentId}
                  inert={!isActive}
                  aria-hidden={!isActive}
                  className={`absolute inset-x-0 bottom-0 p-8 text-brand-white xl:p-10 ${isActive ? "" : "pointer-events-none"}`}
                >
                  <div className="flex w-[34rem] max-w-full flex-col items-start">
                    <span className={`brand-label rounded-full bg-white/[0.07] px-3 py-1 text-brand-jade ring-1 ring-inset ring-white/10 backdrop-blur-md ${reveal(isActive)}`} style={delay(isActive, 260)}>
                      {t.n}
                    </span>
                    <h3
                      ref={(n) => {
                        headingRefs.current[i] = n;
                      }}
                      tabIndex={-1}
                      style={delay(isActive, 340)}
                      className={`${reveal(isActive)} mt-5 font-brand-ui text-[2rem] font-normal leading-[1.05] tracking-[-0.035em] outline-none xl:text-[2.5rem]`}
                    >
                      {t.title}
                    </h3>
                    <p className={`brand-body mt-4 max-w-[28rem] text-[#d5dcda] ${reveal(isActive)}`} style={delay(isActive, 440)}>
                      {t.description}
                    </p>
                    <div className={`mt-7 ${reveal(isActive)}`} style={delay(isActive, 540)}>
                    <Link
                      href={t.href}
                      className={`group/cta font-brand-ui inline-flex min-h-11 items-center gap-3 rounded-full bg-white/[0.08] py-1.5 pl-5 pr-1.5 text-sm font-medium ring-1 ring-inset ring-white/15 backdrop-blur-md transition-[background-color,box-shadow] duration-300 hover:bg-brand-white hover:text-brand-obsidian`}
                    >
                      Discover Sector
                      <span aria-hidden className="grid size-8 place-items-center rounded-full bg-brand-jade text-brand-obsidian">
                        <ArrowUpRight strokeWidth={1.6} className="size-4 transition-transform duration-300 group-hover/cta:rotate-45" />
                      </span>
                    </Link>
                    </div>
                  </div>
                </div>
                </div>
              </div>
            );
          })}
        </div>

        <div data-anim data-land-control className="mt-8 flex items-center justify-between gap-6">
          <Position index={active} windowStart={start} />
          <div className="flex items-center gap-2">
            <button data-nav-sound type="button" onClick={() => select(active - 1)} disabled={active === 0} aria-label="Previous investment theme" className={arrowBtn}>
              <ArrowLeft aria-hidden strokeWidth={1.5} className="size-5" />
            </button>
            <button data-nav-sound type="button" onClick={() => select(active + 1)} disabled={active === TOTAL - 1} aria-label="Next investment theme" className={arrowBtn}>
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Below 1024px: touch-friendly snap carousel, one card in view with the next one peeking in. */
function MobileCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const raf = useRef(0);

  const step = () => {
    const el = track.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[1] as HTMLElement | undefined;
    if (!first) return 1;
    return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  };

  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const el = track.current;
      if (!el) return;
      setIndex(Math.max(0, Math.min(TOTAL - 1, Math.round(el.scrollLeft / step()))));
    });
  };

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: Math.max(0, Math.min(TOTAL - 1, i)) * step(), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Investment themes" className="lg:hidden">
      <div ref={track} onScroll={onScroll} className="brand-snap -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8">
        {LANDSCAPE.map((t, i) => (
          <div
            key={t.n}
            role="group"
            aria-roledescription="slide"
            aria-label={`${t.n} of ${pad(TOTAL)}: ${t.title}`}
            data-art-idle={i !== index}
            className="w-[84%] shrink-0 snap-start overflow-hidden rounded-[1.5rem] bg-brand-carbon ring-1 ring-inset ring-white/[0.08] sm:w-[60%] md:w-[46%]"
          >
            <div data-anim data-land-card className="relative isolate aspect-[5/4] overflow-hidden">
              <ThemeVisual theme={t} sizes="(min-width: 768px) 46vw, (min-width: 640px) 60vw, 84vw" zoom={i === index ? "scale-[1.02]" : "scale-[1.08]"} />
              <span className="brand-label absolute left-4 top-4 rounded-full bg-black/30 px-3 py-1 text-brand-jade ring-1 ring-inset ring-white/10 backdrop-blur-md">{t.n}</span>
            </div>
            <div className="flex flex-col items-start p-5 sm:p-6">
              <h3 className="brand-h3 text-brand-white">{t.title}</h3>
              <p className="brand-body mt-2.5 text-[0.9375rem] text-[#c9d0ce]">{t.description}</p>
              <Link href={t.href} className="font-brand-ui mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand-jade">
                Discover Sector
                <ArrowUpRight aria-hidden strokeWidth={1.6} className="size-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {`${LANDSCAPE[index].title}, ${index + 1} of ${TOTAL}`}
      </p>
      <div data-anim data-land-control className="mt-6 flex items-center justify-between gap-4">
        <Position index={index} />
        <div className="flex items-center gap-2">
          <button data-nav-sound type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous investment theme" className={arrowBtn}>
            <ArrowLeft aria-hidden strokeWidth={1.5} className="size-5" />
          </button>
          <button data-nav-sound type="button" onClick={() => go(index + 1)} disabled={index === TOTAL - 1} aria-label="Next investment theme" className={arrowBtn}>
            <ArrowRight aria-hidden strokeWidth={1.5} className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Section 03: cinematic, interactive gallery of the seven investment themes on obsidian. */
export function InvestmentLandscape() {
  const root = useRef<HTMLElement>(null);

  useMotion(root, ({ desktop }) => {
    const el = root.current;
    if (!el) return;
    el.querySelectorAll("[data-lines]").forEach((n) => revealSplitLines(n));
    fadeUp(el.querySelectorAll("[data-land-reveal]"), { trigger: el, start: "top 78%", y: 22, stagger: 0.1 });
    const gallery = el.querySelector("[data-land-gallery]");
    // Staggered entrance: each card rises in turn (only the visible ones take time; hidden ones are already out of view).
    fadeUp(desktop ? el.querySelectorAll("[data-land-panel]") : el.querySelectorAll("[data-land-card]"), { trigger: gallery, start: "top 85%", y: 48, duration: 1.15, stagger: 0.1 });
    fadeUp(el.querySelectorAll("[data-land-control]"), { trigger: gallery, start: "top 70%", y: 14, delay: 0.4 });
    // Gentle scroll parallax on every card background.
    el.querySelectorAll("[data-land-parallax]").forEach((n) => parallax(n, { amount: 4, trigger: gallery }));
    // The gallery grows into place as it scrolls in (data-fx="grow").
    applyScrollFx(el, desktop);
  });

  return (
    <section id="investment-universe" ref={root} aria-labelledby="landscape-heading" className="on-dark relative isolate overflow-hidden bg-brand-obsidian pb-20 pt-16 text-brand-white sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24">
      <div aria-hidden className="pointer-events-none absolute -right-[20%] top-[-10%] -z-10 aspect-square w-[55%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.7),transparent)] blur-2xl" />
      <div aria-hidden className="pointer-events-none absolute -left-[15%] bottom-[-20%] -z-10 aspect-square w-[45%] rounded-full bg-[radial-gradient(closest-side,rgba(51,67,64,0.55),transparent)] blur-2xl" />

      <div className="mx-auto max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <BrandLabel tone="light" data-anim data-land-reveal>
              Investment Landscape
            </BrandLabel>
            <h2 id="landscape-heading" data-anim data-lines className="brand-h2 mt-5">
              Exploring Markets.
              <br />
              <span className="text-brand-silver">Identifying Potential.</span>
            </h2>
          </div>
          <p data-anim data-land-reveal className="brand-body max-w-[30rem] text-brand-silver lg:col-span-5 lg:justify-self-end lg:pb-2">
            A broad investment focus spanning established industries, emerging technologies and businesses with future growth potential.
          </p>
        </div>

        <div data-land-gallery data-fx="grow" className="mt-12 origin-top lg:mt-14">
          <DesktopGallery />
          <MobileCarousel />
        </div>

        <div data-anim data-land-reveal className="mt-12 flex flex-col items-start gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between lg:mt-14">
          <p className="brand-body max-w-[32rem] text-[0.9375rem] text-brand-silver">These industries represent areas of investment interest, rather than current holdings or completed transactions.</p>
          <PillButton href="/investments#sectors" variant="white">
            View All Investment Sectors
          </PillButton>
        </div>
      </div>
    </section>
  );
}

"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type TouchEvent,
} from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Building2, Mail, Pause, Play, ShieldCheck } from "lucide-react";
import { BRAND, LOGO, REGISTRATION_LINE } from "@/config/brand";
import {
  HERO_INTERVAL_MS,
  HERO_SLIDES_V2,
  type HeroSlideV2,
} from "@/data/home-hero";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";
import { HeroAmbient } from "@/components/home/HeroAmbient";
import { useMotion } from "@/hooks/useMotion";
import { gsap } from "@/lib/gsap";

type TextState = "active" | "leaving" | "idle";

const COUNT = HERO_SLIDES_V2.length;
/** How long the outgoing artwork stays painted under the incoming one. */
const TRAIL_MS = 1500;
const EASE = "ease-out-expo";
const pad = (n: number) => String(n).padStart(2, "0");

/** One slide's copy. Words rise out of a soft blur in sequence; only the active slide is exposed and focusable. */
function SlideCopy({
  slide,
  index,
  state,
  intro,
}: {
  slide: HeroSlideV2;
  index: number;
  state: TextState;
  intro: boolean;
}) {
  const active = state === "active";
  const shown = state !== "idle";
  const first = intro && index === 0;

  const rise = (ms: number): { className: string; style: CSSProperties } => ({
    className: `${first ? "brand-enter" : `${shown ? "translate-y-0 opacity-100 blur-0" : "translate-y-4 opacity-0 blur-[6px]"} ${active ? `transition-[opacity,transform,filter] duration-[900ms] ${EASE} motion-reduce:transition-none` : ""}`}`,
    style: first
      ? ({ "--enter-delay": `${ms / 1000}s` } as CSSProperties)
      : active
        ? { transitionDelay: `${ms}ms` }
        : {},
  });

  let w = 0;
  const words = (line: string, gradient: boolean) =>
    line.split(" ").map((word, i, all) => {
      const r = rise(260 + w++ * 70);
      // The space sits outside the inline-block, otherwise it collapses and the words run together.
      return (
        <Fragment key={i}>
          <span className={`inline-block ${r.className}`} style={r.style}>
            {/* Inner span: scrubbed by scroll (the words break apart as the hero leaves), separate from the CSS entrance. */}
            <span
              data-hero-word
              className={`inline-block ${gradient ? "brand-gradient-text pb-[0.08em]" : ""}`}
            >
              {word}
            </span>
          </span>
          {i < all.length - 1 ? " " : null}
        </Fragment>
      );
    });

  const eyebrow = rise(120);
  const desc = rise(720);
  const ctas = rise(860);

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${COUNT}: ${slide.label}`}
      aria-hidden={!active}
      inert={!active}
      className={`[grid-area:1/1] ${state === "leaving" ? "-translate-y-3 opacity-0 blur-[4px] transition-[opacity,transform,filter] duration-500 ease-in motion-reduce:transition-none" : ""} ${state === "idle" ? "pointer-events-none" : ""}`}
    >
      <p
        className={`brand-label inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-2 pr-4 text-brand-silver backdrop-blur-sm ${eyebrow.className}`}
        style={eyebrow.style}
      >
        <span
          aria-hidden
          className="size-1.5 rounded-full bg-brand-jade shadow-[0_0_12px_2px_rgba(112,187,165,0.6)]"
        />
        {slide.eyebrow}
      </p>
      <h2 className="brand-display mt-6 max-w-[20ch] text-[clamp(2.375rem,1.2rem+3.2vw,4.25rem)] sm:mt-7">
        <span className="block">{words(slide.heading[0], false)}</span>
        <span className="block">{words(slide.heading[1], true)}</span>
      </h2>
      <p
        className={`brand-body mt-6 max-w-[32rem] text-brand-silver sm:mt-7 ${desc.className}`}
        style={desc.style}
      >
        {slide.description}
      </p>
      <div
        className={`mt-8 flex flex-col items-stretch gap-3 xs:flex-row xs:items-center ${ctas.className}`}
        style={ctas.style}
      >
        <PillButton href={slide.primary.href} variant="white">
          {slide.primary.label}
        </PillButton>
        <PillButton href={slide.secondary.href} variant="emerald">
          {slide.secondary.label}
        </PillButton>
      </div>
    </div>
  );
}

/** Opening curtain over the photo frame (first load only): a jade line draws across, then the frame opens. */
function HeroCurtain() {
  return (
    <div aria-hidden className="hero-curtain pointer-events-none absolute inset-0 z-50 overflow-hidden rounded-[2rem]">
      <div className="hero-curtain-top absolute inset-x-0 top-0 h-1/2 bg-brand-obsidian" />
      <div className="hero-curtain-bottom absolute inset-x-0 bottom-0 h-1/2 bg-brand-obsidian" />
      <div className="hero-curtain-line absolute inset-x-0 top-1/2 h-px origin-left -translate-y-1/2 bg-brand-jade shadow-[0_0_14px_2px_rgba(112,187,165,0.55)]" />
    </div>
  );
}

/** The KSP letters from the official logo (left 41% of the file) as a faint watermark behind the headline. */
const MARK_W = 620;
function HeroMark() {
  return (
    <div
      aria-hidden
      className="hero-mark pointer-events-none absolute -left-[4%] top-1/2 -z-10 hidden w-[min(40rem,92%)] -translate-y-[58%] md:block"
    >
      <div className="relative" style={{ aspectRatio: `${MARK_W} / ${LOGO.dark.height}` }}>
        <div className="hero-mark-letters absolute inset-0 overflow-hidden">
          <Image
            src={LOGO.dark.src}
            alt=""
            width={LOGO.dark.width}
            height={LOGO.dark.height}
            sizes="(min-width: 1024px) 1600px, 1200px"
            className="absolute left-0 top-0 h-full w-auto max-w-none"
          />
        </div>
        <svg viewBox={`0 0 ${MARK_W} ${LOGO.dark.height}`} className="hero-mark-arc absolute inset-0 size-full overflow-visible">
          <path
            d="M4 214 C 70 150, 170 104, 262 104 C 320 104, 370 128, 402 154"
            pathLength={1}
            fill="none"
            stroke="#70bba5"
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray="1 1"
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * Section 01: three-slide hero. Copy on the left, a framed, art-directed window on the right that tilts and layers
 * gently with the pointer. Artwork is procedural for now; a slide's `image` (once supplied) is shown in the frame.
 */
export function HomeHero() {
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [cycle, setCycle] = useState(0);
  const [intro, setIntro] = useState(true);
  const [announce, setAnnounce] = useState("");
  const [userPaused, setUserPaused] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  // Speed: only the first slide's photographs load with the page; the others follow once it has loaded and is idle.
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    let idle = 0;
    const go = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      idle = w.requestIdleCallback ? w.requestIdleCallback(() => setWarm(true), { timeout: 2500 }) : window.setTimeout(() => setWarm(true), 1200);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      const w = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, []);

  const root = useRef<HTMLElement>(null);
  // Scroll: the content layer drifts up and fades as the hero scrolls away.
  // Layered depth: each layer leaves at its own speed, the headline words drift apart, and the content fades.
  useMotion(root, ({ desktop }) => {
    const el = root.current;
    if (!el) return;
    const st = (end = "bottom top") => ({ trigger: el, start: "top top", end, scrub: 0.6, invalidateOnRefresh: true });
    const k = desktop ? 1 : 0.5;
    el.querySelectorAll<HTMLElement>("[data-hero-layer]").forEach((n) => {
      const speed = Number(n.dataset.heroLayer) || 0;
      gsap.to(n, { y: () => speed * k * el.offsetHeight, ease: "none", scrollTrigger: st() });
    });
    const content = el.querySelector("[data-hero-content]");
    if (content) gsap.to(content, { opacity: 0.25, ease: "none", scrollTrigger: st() });
    el.querySelectorAll("h2").forEach((h) => {
      const words = h.querySelectorAll<HTMLElement>("[data-hero-word]");
      gsap.to(words, {
        y: (i) => -(desktop ? 70 : 34) - (i % 3) * (desktop ? 26 : 12),
        rotate: (i) => (i % 2 ? 4 : -3),
        opacity: 0,
        filter: "blur(6px)",
        ease: "none",
        stagger: 0.08,
        scrollTrigger: st(desktop ? "65% top" : "75% top"),
      });
    });
  });
  const frame = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const tilt = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });

  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const playing = !reduced && !userPaused;
  // Holds still only for the visitor's own Pause, keyboard focus inside it, a hidden tab, or when scrolled away.
  const paused = !playing || focusIn || hidden || offscreen;

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    const el = root.current;
    const io = el
      ? new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), {
          threshold: 0.25,
        })
      : null;
    if (el) io?.observe(el);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  const goTo = useCallback(
    (next: number, manual: boolean) => {
      const target = (next + COUNT) % COUNT;
      if (target === index) return;
      clearTimeout(timer.current);
      setIntro(false);
      setPrev(index);
      setIndex(target);
      setCycle((c) => c + 1);
      if (manual)
        setAnnounce(
          `Slide ${target + 1} of ${COUNT}: ${HERO_SLIDES_V2[target].label}`,
        );
      timer.current = setTimeout(() => setPrev(null), TRAIL_MS);
    },
    [index],
  );
  const next = useCallback(
    (manual = true) => goTo(index + 1, manual),
    [goTo, index],
  );
  const previous = useCallback(() => goTo(index - 1, true), [goTo, index]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("input, textarea, select")) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      previous();
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    // Only a clearly horizontal swipe changes slide; vertical scrolling is untouched.
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6)
      (dx < 0 ? next : previous)();
  };

  // Pointer-driven 3D tilt of the frame and parallax of the artwork layers (fine pointers, motion allowed).
  const tiltStep = useRef<() => void>(() => {});
  useEffect(() => {
    tiltStep.current = () => {
      const s = tilt.current;
      s.x += (s.tx - s.x) * 0.08;
      s.y += (s.ty - s.y) * 0.08;
      const el = frame.current;
      if (el) {
        el.style.transform = `perspective(1600px) rotateY(${(s.x * 4).toFixed(3)}deg) rotateX(${(-s.y * 3).toFixed(3)}deg)`;
        el.querySelectorAll<SVGGElement | HTMLElement>("[data-depth]").forEach(
          (layer) => {
            const d = Number(layer.dataset.depth) || 0;
            layer.style.transform = `translate(${(s.x * 14 * d).toFixed(2)}px, ${(s.y * 10 * d).toFixed(2)}px)`;
          },
        );
      }
      s.raf =
        Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > 0.001
          ? requestAnimationFrame(() => tiltStep.current())
          : 0;
    };
  });
  useEffect(() => {
    const s = tilt.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);
  const kickTilt = () => {
    if (!tilt.current.raf)
      tilt.current.raf = requestAnimationFrame(() => tiltStep.current());
  };

  // Pointer light (HERO-04): a soft jade glow that eases after the mouse. Fine pointers only; off for reduced motion.
  const glowRef = useRef<HTMLDivElement>(null);
  const glow = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0, on: false });
  useEffect(() => () => cancelAnimationFrame(glow.current.raf), []);
  const moveGlow = (e: PointerEvent<HTMLElement>) => {
    const el = glowRef.current;
    if (!el || reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    const g = glow.current;
    g.tx = e.clientX - r.left;
    g.ty = e.clientY - r.top;
    if (!g.on) {
      g.on = true;
      g.x = g.tx;
      g.y = g.ty;
      el.style.opacity = "1";
    }
    if (g.raf) return;
    const step = () => {
      g.x += (g.tx - g.x) * 0.1;
      g.y += (g.ty - g.y) * 0.1;
      el.style.setProperty("--gx", `${g.x.toFixed(1)}px`);
      el.style.setProperty("--gy", `${g.y.toFixed(1)}px`);
      g.raf = Math.abs(g.tx - g.x) + Math.abs(g.ty - g.y) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    g.raf = requestAnimationFrame(step);
  };
  const hideGlow = () => {
    glow.current.on = false;
    if (glowRef.current) glowRef.current.style.opacity = "0";
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse") moveGlow(e);
    if (
      e.pointerType !== "mouse" ||
      reduced ||
      !window.matchMedia("(min-width: 1024px)").matches
    )
      return;
    const r = e.currentTarget.getBoundingClientRect();
    tilt.current.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    tilt.current.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    kickTilt();
  };
  const onPointerLeave = () => {
    hideGlow();
    tilt.current.tx = 0;
    tilt.current.ty = 0;
    kickTilt();
  };

  const stateOf = (i: number): TextState =>
    i === index ? "active" : i === prev ? "leaving" : "idle";

  return (
    <section
      id="top"
      ref={root}
      aria-roledescription="carousel"
      aria-label="Featured"
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      // Keyboard focus only: a mouse click on a control must never freeze the slider.
      onFocus={(e) =>
        setFocusIn((e.target as HTMLElement).matches(":focus-visible"))
      }
      onBlur={(e) =>
        !e.currentTarget.contains(e.relatedTarget as Node | null) &&
        setFocusIn(false)
      }
      className="on-dark relative isolate overflow-hidden bg-brand-obsidian text-brand-white [touch-action:pan-y]"
    >
      <h1 className="sr-only">Strategic Capital. Sustainable Growth.</h1>

      {/* Slide photographs, full bleed at 10% opacity, cross-fading with the slides. */}
      <div
        aria-hidden
        data-hero-layer="0.22"
        className="pointer-events-none absolute inset-0 -z-20 overflow-hidden [mask-image:linear-gradient(180deg,#000_78%,transparent)]"
      >
        {HERO_SLIDES_V2.map((s, i) => {
          const on = i === index;
          const leaving = i === prev;
          // Keep the leaving slide's animation instance (same key) so it fades out without jumping.
          const run = on ? `a${cycle}` : leaving ? `a${cycle - 1}` : "idle";
          return (
            <div
              key={s.id}
              className={`absolute inset-0 transition-opacity duration-[1400ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] motion-reduce:transition-none ${on ? "opacity-10" : "opacity-0"}`}
            >
              <div
                key={run}
                className={`absolute -inset-[4%] ${on || leaving ? "hero-backdrop-drift" : ""}`}
              >
                {on || leaving || warm ? <Image
                  src={s.backdrop.src}
                  alt=""
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  quality={70}
                  className="object-cover"
                  style={{ objectPosition: s.backdrop.position }}
                /> : null}
              </div>
            </div>
          );
        })}
      </div>

      <HeroAmbient />

      <div
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-700 motion-reduce:hidden"
        style={{ background: "radial-gradient(36rem circle at var(--gx, 60%) var(--gy, 40%), rgba(112,187,165,0.11), rgba(112,187,165,0.035) 42%, transparent 70%)" }}
      />

      <div data-hero-content className="relative mx-auto max-w-[86rem] px-5 pb-16 pt-[6.75rem] sm:px-8 sm:pb-20 sm:pt-[7.5rem] lg:px-12 lg:pb-[5.5rem] lg:pt-[8rem]">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div data-hero-layer="-0.1" className="relative grid lg:col-span-7">
            <HeroMark />
            {HERO_SLIDES_V2.map((s, i) => (
              <SlideCopy
                key={s.id}
                slide={s}
                index={i}
                state={stateOf(i)}
                intro={intro}
              />
            ))}
          </div>

          {/* Framed photograph window. */}
          <div
            className={`lg:col-span-5 ${intro ? "brand-enter" : ""}`}
            style={{ "--enter-delay": "0.2s" } as CSSProperties}
          >
            <div data-hero-layer="-0.24">
            <div
              ref={frame}
              className="relative h-[16.5rem] transition-transform duration-300 ease-out [transform-style:preserve-3d] xs:h-[20rem] sm:h-[25rem] lg:h-[28.5rem] xl:h-[29.5rem]"
            >
              {/* Depth: an emerald glass plate set back behind the frame, and a soft glow beneath it. */}
              <div
                aria-hidden
                className="absolute -bottom-10 left-[10%] right-[10%] h-24 rounded-full bg-brand-jade/20 blur-3xl"
              />
              <div
                aria-hidden
                className="absolute inset-0 hidden rounded-[2rem] bg-gradient-to-br from-brand-forest/70 sm:block to-brand-emerald/30 ring-1 ring-inset ring-brand-jade/20 [transform:translate3d(1.25rem,1.25rem,-60px)]"
              />
              <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-brand-carbon ring-1 ring-inset ring-white/10 shadow-[0_50px_100px_-50px_rgba(0,0,0,0.9),0_0_0_1px_rgba(112,187,165,0.06)]">
                {/* All three photographs stay mounted (and loaded) so a change never waits on the network. The incoming one
                    wipes in over the outgoing one, then settles with a slow zoom while it is active. */}
                {HERO_SLIDES_V2.map((s, i) => {
                  const isActive = i === index;
                  const isPrev = i === prev;
                  const run = isActive
                    ? `a${cycle}`
                    : isPrev
                      ? `a${cycle - 1}`
                      : "idle";
                  return (
                    <div
                      key={s.id}
                      className={`absolute inset-0 ${isActive ? `z-20 ${intro ? "" : "animate-[hero-art-in_1.5s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:animate-none"}` : isPrev ? "z-10" : "z-0 opacity-0"}`}
                    >
                      <div data-depth="0.6" className="absolute -inset-[3%]">
                        <div
                          key={run}
                          className={`absolute inset-0 ${isActive || isPrev ? "hero-frame-zoom" : ""}`}
                        >
                          {isActive || isPrev || warm ? <Image
                            src={s.image.src}
                            alt={isActive ? s.image.alt : ""}
                            fill
                            priority={i === 0}
                            sizes="(min-width: 1280px) 38rem, (min-width: 1024px) 42vw, 100vw"
                            quality={82}
                            className="object-cover"
                            style={{ objectPosition: s.image.position }}
                          /> : null}
                        </div>
                      </div>
                      {/* Light emerald-tinted shade (about 30%) that keeps natural colour. */}
                      <div
                        aria-hidden
                        className="absolute inset-0 bg-[linear-gradient(155deg,rgba(0,59,55,0.3)_0%,rgba(16,16,16,0.26)_55%,rgba(16,24,23,0.34)_100%)]"
                      />
                    </div>
                  );
                })}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(180deg,transparent_60%,rgba(16,16,16,0.4))]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-30 rounded-[2rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.10),transparent_28%)] ring-1 ring-inset ring-white/[0.12]"
                />
              </div>
              {/* Stepped label notch, bottom-left. */}
              <div className="absolute bottom-0 left-0 z-40 hidden sm:block">
                <div className="rounded-tr-[1.5rem] bg-brand-obsidian py-3 pl-1 pr-5">
                  <p className="brand-label flex items-center gap-3 text-brand-white">
                    <span className="tabular-nums text-brand-jade">
                      {pad(index + 1)}
                    </span>
                    <span aria-hidden className="h-px w-6 bg-white/25" />
                    {HERO_SLIDES_V2[index].label}
                  </p>
                </div>
                <span
                  aria-hidden
                  className="absolute bottom-full left-0 size-5"
                  style={{
                    background:
                      "radial-gradient(circle at 100% 0, transparent calc(1.25rem - 0.5px), var(--color-brand-obsidian) 1.25rem)",
                  }}
                />
                <span
                  aria-hidden
                  className="absolute bottom-0 left-full size-5"
                  style={{
                    background:
                      "radial-gradient(circle at 100% 0, transparent calc(1.25rem - 0.5px), var(--color-brand-obsidian) 1.25rem)",
                  }}
                />
              </div>
              {intro ? <HeroCurtain /> : null}
            </div>
            </div>
          </div>
        </div>

        {/* Controls: minimalist progress lines, counter, previous / next and pause. */}
        <div data-hero-layer="-0.05" className="mt-10 flex items-center gap-5 sm:mt-12 lg:gap-10">
          <ol className="brand-enter grid flex-1 grid-cols-3 gap-2 sm:gap-5" style={{ "--enter-delay": "1s" } as CSSProperties}>
            {HERO_SLIDES_V2.map((s, i) => {
              const active = i === index;
              return (
                <li key={s.id}>
                  <button data-nav-sound
                    type="button"
                    onClick={() => goTo(i, true)}
                    aria-label={`${pad(i + 1)} ${s.label} (slide ${i + 1} of ${COUNT})`}
                    aria-current={active ? "true" : undefined}
                    className="group flex w-full flex-col gap-2.5 py-5 text-left md:py-2"
                  >
                    <span
                      className={`font-brand-ui hidden items-baseline gap-2.5 text-[0.8125rem] transition-colors duration-500 md:flex ${active ? "text-brand-white" : "text-brand-silver/80 group-hover:text-brand-white"}`}
                    >
                      <span className="tabular-nums text-brand-jade">
                        {pad(i + 1)}
                      </span>{" "}
                      {s.label}
                    </span>
                    <span
                      aria-hidden
                      className="relative block h-px w-full overflow-hidden rounded-full bg-white/15"
                    >
                      {active ? (
                        <span
                          key={cycle}
                          className="hero-progress-fill absolute inset-0 bg-brand-jade"
                          style={
                            {
                              "--hero-duration": `${HERO_INTERVAL_MS}ms`,
                              animationPlayState: paused ? "paused" : "running",
                            } as CSSProperties
                          }
                          onAnimationEnd={(e) => {
                            if (e.animationName === "hero-progress" && playing)
                              next(false);
                          }}
                        />
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="brand-enter flex items-center gap-2" style={{ "--enter-delay": "1.1s" } as CSSProperties}>
            <button data-nav-sound
              type="button"
              onClick={previous}
              aria-label="Previous slide"
              className="grid size-11 place-items-center rounded-full ring-1 ring-inset ring-white/15 transition-[background-color,box-shadow] duration-300 hover:bg-white/[0.06] hover:ring-brand-jade/60"
            >
              <ArrowLeft
                aria-hidden
                strokeWidth={1.5}
                className="size-[1.125rem]"
              />
            </button>
            <button data-nav-sound
              type="button"
              onClick={() => next()}
              aria-label="Next slide"
              className="grid size-11 place-items-center rounded-full ring-1 ring-inset ring-white/15 transition-[background-color,box-shadow] duration-300 hover:bg-white/[0.06] hover:ring-brand-jade/60"
            >
              <ArrowRight
                aria-hidden
                strokeWidth={1.5}
                className="size-[1.125rem]"
              />
            </button>
            {!reduced ? (
              <button
                type="button"
                onClick={() => setUserPaused((v) => !v)}
                aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                aria-pressed={userPaused}
                className="grid size-11 place-items-center rounded-full bg-brand-emerald/70 ring-1 ring-inset ring-white/10 transition-colors duration-300 hover:bg-brand-petrol"
              >
                {userPaused ? (
                  <Play aria-hidden strokeWidth={1.5} className="size-4" />
                ) : (
                  <Pause aria-hidden strokeWidth={1.5} className="size-4" />
                )}
              </button>
            ) : null}
          </div>
        </div>

        {/* Verified company details (HERO-07): confirmed facts only, from src/config/brand.ts. */}
        <ul data-hero-layer="-0.02" className="font-brand-ui mt-5 flex flex-wrap items-center gap-x-7 gap-y-2.5 text-[0.8125rem] text-brand-silver lg:mt-4">
          <li className="brand-enter flex items-center gap-2" style={{ "--enter-delay": "1.2s" } as CSSProperties}>
            <Building2 aria-hidden strokeWidth={1.5} className="size-4 text-brand-jade" />
            {BRAND.legalName}
          </li>
          <li className="brand-enter flex items-center gap-2" style={{ "--enter-delay": "1.3s" } as CSSProperties}>
            <ShieldCheck aria-hidden strokeWidth={1.5} className="size-4 text-brand-jade" />
            {REGISTRATION_LINE}
          </li>
          {BRAND.contact.email ? (
            <li className="brand-enter" style={{ "--enter-delay": "1.4s" } as CSSProperties}>
              <a href={`mailto:${BRAND.contact.email}`} className="flex items-center gap-2 transition-colors duration-300 hover:text-brand-white">
                <Mail aria-hidden strokeWidth={1.5} className="size-4 text-brand-jade" />
                {BRAND.contact.email}
              </a>
            </li>
          ) : null}
        </ul>
      </div>

      {/* Announced only after a manual change, never during autoplay. */}
      <p role="status" aria-live="polite" className="sr-only">
        {announce}
      </p>

      <StepEdge
        color="var(--color-brand-porcelain)"
        side="left"
        width="38%"
        height={3.5}
        className="hidden md:flex"
      />
      <StepEdge
        color="var(--color-brand-porcelain)"
        side="left"
        width="56%"
        height={2.25}
        className="md:hidden"
      />
    </section>
  );
}

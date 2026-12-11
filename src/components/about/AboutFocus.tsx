"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useMotion } from "@/hooks/useMotion";
import { useSectionReveal } from "@/hooks/useSectionReveal";
import { categoryHref } from "@/data/navigation";
import { BrandLabel } from "@/components/brand/BrandLabel";
import { PillButton } from "@/components/brand/PillButton";
import { StepEdge } from "@/components/brand/StepEdge";

/** The four sector categories, with concise descriptions drawn from the sectors they contain. */
const CATEGORIES = [
  { id: "real-assets", title: "Real Assets & Infrastructure", text: "Property, energy, logistics and the infrastructure that connects economies.", img: { src: "/images/ab-real-assets.jpg", alt: "A dense city skyline under a pale sky", position: "50% 60%" } },
  { id: "technology", title: "Technology & Innovation", text: "Artificial intelligence, digital services and financial technology.", img: { src: "/images/ab-technology.jpg", alt: "A server cabinet lit in deep blue", position: "40% 50%" } },
  { id: "industry", title: "Industry & Commerce", text: "Manufacturing, mobility, consumer markets and hospitality.", img: { src: "/images/ab-industry.jpg", alt: "A robotic arm on a factory floor", position: "60% 50%" } },
  { id: "health", title: "Health & Sustainability", text: "Healthcare, life sciences, agriculture and environmental solutions.", img: { src: "/images/ab-health.jpg", alt: "Researchers working in a bright laboratory", position: "45% 50%" } },
];

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Section 04, "Where We Look": an obsidian showcase of four large photographic panels. On desktop with motion the
 * section pins and vertical scroll moves the panels sideways (images drift inside their frames and each panel's copy
 * rises as it arrives). Directional buttons jump between panels. Phones, tablets and reduced motion get a native
 * swipeable rail with snap points; the same buttons scroll it.
 */
export function AboutFocus() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  useSectionReveal(root);

  useMotion(root, ({ desktop }) => {
    const r = rail.current;
    const t = track.current;
    const section = root.current;
    if (!desktop || !r || !t || !section) return;
    r.style.overflowX = "hidden";
    const distance = () => Math.max(0, t.scrollWidth - r.clientWidth);
    const tween = gsap.to(t, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => setActive(Math.round(self.progress * (CATEGORIES.length - 1))),
      },
    });
    pin.current = tween.scrollTrigger ?? null;
    // Inside each panel: the image drifts against the motion and the copy rises as the panel arrives.
    t.querySelectorAll<HTMLElement>("[data-focus-panel]").forEach((panel) => {
      const img = panel.querySelector("[data-focus-img]");
      const copy = panel.querySelector("[data-focus-copy]");
      if (img) gsap.fromTo(img, { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      if (copy) gsap.from(copy, { y: 40, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left 70%" } });
    });
    return () => {
      r.style.overflowX = "";
      pin.current = null;
    };
  }, { eager: true });

  const goTo = (i: number) => {
    const n = Math.max(0, Math.min(CATEGORIES.length - 1, i));
    const st = pin.current;
    if (st) {
      window.scrollTo({ top: st.start + ((st.end - st.start) * n) / (CATEGORIES.length - 1), behavior: "smooth" });
    } else {
      const r = rail.current;
      const panel = track.current?.children[n] as HTMLElement | undefined;
      if (r && panel) r.scrollTo({ left: panel.offsetLeft - (track.current?.offsetLeft ?? 0), behavior: "smooth" });
    }
    setActive(n);
  };

  const onRailScroll = () => {
    if (pin.current) return;
    const r = rail.current;
    const first = track.current?.children[0] as HTMLElement | undefined;
    if (!r || !first) return;
    setActive(Math.max(0, Math.min(CATEGORIES.length - 1, Math.round(r.scrollLeft / (first.offsetWidth + 20)))));
  };

  return (
    <section id="investment-focus" ref={root} aria-labelledby="focus-heading" className="on-dark relative isolate overflow-hidden bg-brand-obsidian pb-24 pt-20 text-brand-white sm:pb-28 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-16">
      <div aria-hidden className="pointer-events-none absolute -right-40 top-0 -z-10 size-[36rem] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.6),transparent)] blur-2xl" />

      <div className="mx-auto w-full max-w-[86rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <BrandLabel tone="light" data-anim data-reveal>
              Where We Look
            </BrandLabel>
            <h2 id="focus-heading" data-anim data-reveal className="brand-h2 mt-5">
              Industries That Matter.
              <span className="block text-brand-silver">Businesses With Potential.</span>
            </h2>
          </div>
          <div data-anim data-reveal className="lg:col-span-5 lg:pb-2">
            <p className="brand-body max-w-[28rem] text-brand-silver">Exploring industries that contribute to economic development, technological advancement and changing global demand.</p>
            <div className="mt-6">
              <PillButton href="/investments" variant="white" size="sm">
                Explore Our Investments
              </PillButton>
            </div>
          </div>
        </div>

        {/* Navigation and progress. */}
        <div data-anim data-reveal className="mt-10 flex items-center gap-5 lg:mt-10">
          <p className="font-brand-ui w-14 text-sm tabular-nums text-brand-silver">
            <span className="text-brand-white">{pad(active + 1)}</span> / {pad(CATEGORIES.length)}
          </p>
          <div aria-hidden className="relative h-px flex-1 bg-white/12">
            <span className="absolute inset-y-0 left-0 bg-brand-jade transition-[width] duration-500 ease-out-expo" style={{ width: `${((active + 1) / CATEGORIES.length) * 100}%` }} />
          </div>
          <div className="flex gap-2">
            <button data-nav-sound type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous category" className="grid size-11 place-items-center rounded-full ring-1 ring-inset ring-white/15 transition-colors duration-300 hover:bg-white/[0.06] disabled:opacity-35">
              <ArrowLeft aria-hidden strokeWidth={1.5} className="size-[1.125rem]" />
            </button>
            <button data-nav-sound type="button" onClick={() => goTo(active + 1)} disabled={active === CATEGORIES.length - 1} aria-label="Next category" className="grid size-11 place-items-center rounded-full bg-brand-white text-brand-obsidian transition-colors duration-300 hover:bg-brand-jade disabled:opacity-35">
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-[1.125rem]" />
            </button>
          </div>
        </div>
      </div>

      {/* Showcase rail: aligned to the content column on the left, bleeding off the right edge. */}
      <div
        ref={rail}
        onScroll={onRailScroll}
        role="region"
        aria-roledescription="carousel"
        aria-label="Investment categories"
        className="brand-snap mt-8 snap-x snap-mandatory scroll-pl-[max(1.25rem,calc((100vw-86rem)/2+1.25rem))] overflow-x-auto [scrollbar-width:none] sm:scroll-pl-[max(2rem,calc((100vw-86rem)/2+2rem))] lg:mt-8 lg:scroll-pl-[max(3rem,calc((100vw-86rem)/2+3rem))] [&::-webkit-scrollbar]:hidden"
      >
        <div ref={track} className="flex w-max gap-5 pl-[max(1.25rem,calc((100vw-86rem)/2+1.25rem))] pr-5 sm:pl-[max(2rem,calc((100vw-86rem)/2+2rem))] lg:pl-[max(3rem,calc((100vw-86rem)/2+3rem))] lg:pr-12">
          {CATEGORIES.map((c, i) => (
            <article
              key={c.id}
              data-focus-panel
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${CATEGORIES.length}: ${c.title}`}
              className="group relative isolate h-[26rem] w-[82vw] shrink-0 snap-start overflow-hidden rounded-[2rem] bg-brand-carbon sm:h-[30rem] sm:w-[34rem] lg:h-[min(32rem,54vh)] lg:w-[min(54rem,60vw)]"
            >
              <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
                <div data-focus-img className="absolute -inset-x-[10%] inset-y-0">
                  <Image src={c.img.src} alt="" fill sizes="(min-width: 1024px) 62vw, 82vw" quality={80} className="object-cover saturate-[0.85] transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.04]" style={{ objectPosition: c.img.position }} />
                </div>
                <div className="absolute inset-0 bg-[#07110f]/45" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,16,16,0.1)_0%,transparent_35%,rgba(8,16,15,0.92)_100%)]" />
                <div className="absolute inset-y-0 left-0 w-1/2 bg-[linear-gradient(90deg,rgba(0,59,55,0.35),transparent)]" />
              </div>
              <span aria-hidden className="pointer-events-none absolute -right-2 -top-6 font-brand-ui text-[clamp(7rem,4rem+8vw,13rem)] font-light leading-none tracking-[-0.07em] text-white/[0.12]">
                {pad(i + 1)}
              </span>
              <div data-focus-copy className="absolute inset-x-0 bottom-0 flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
                <div className="max-w-[30rem]">
                  <p className="brand-label text-brand-jade">Category {pad(i + 1)}</p>
                  <h3 className="mt-3 font-brand-ui text-[clamp(1.75rem,1.2rem+1.8vw,2.75rem)] font-normal leading-[1.02] tracking-[-0.04em]">{c.title}</h3>
                  <p className="brand-body mt-3 text-[0.9375rem] text-[#d5dcda]">{c.text}</p>
                </div>
                <Link href={categoryHref(c.id)} className="group/l font-brand-ui inline-flex min-h-11 shrink-0 items-center gap-3 self-start rounded-full bg-white/[0.1] py-1.5 pl-5 pr-1.5 text-sm font-medium ring-1 ring-inset ring-white/20 backdrop-blur-md transition-colors duration-300 hover:bg-brand-white hover:text-brand-obsidian lg:self-auto">
                  View sectors
                  <span aria-hidden className="grid size-8 place-items-center rounded-full bg-brand-jade text-brand-obsidian">
                    <ArrowUpRight strokeWidth={1.6} className="size-4 transition-transform duration-300 group-hover/l:rotate-45" />
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      <StepEdge color="var(--color-brand-porcelain)" side="right" width="40%" height={3.5} className="hidden md:flex" />
      <StepEdge color="var(--color-brand-porcelain)" side="right" width="56%" height={2.25} className="md:hidden" />
    </section>
  );
}

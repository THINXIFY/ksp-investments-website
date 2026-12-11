"use client";

import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "investment-focus", label: "Where We Invest" },
  { id: "investment-categories", label: "Categories" },
  { id: "sectors", label: "Sectors" },
  { id: "philosophy", label: "Philosophy" },
  { id: "criteria", label: "Criteria" },
  { id: "investor-challenge", label: "Investor Challenge" },
  { id: "approach", label: "Our Process" },
];

/**
 * Investments page navigator (xl screens): a slim frosted rail of dots fixed to the right edge. It appears once the hero
 * has scrolled away, hides over the closing CTA and footer, marks the section in view and jumps to a section on click.
 */
export function InvSectionNav() {
  const [active, setActive] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter((n): n is HTMLElement => !!n);
    // A section is "current" when it crosses the middle band of the viewport.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((n) => io.observe(n));

    const first = els[0];
    const end = document.getElementById("investments-cta");
    const onScroll = () => {
      if (!first || !end) return;
      const vh = window.innerHeight;
      setShown(first.getBoundingClientRect().top < vh * 0.5 && end.getBoundingClientRect().top > vh * 0.5);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <nav
      aria-label="Sections on this page"
      inert={!shown}
      className={`fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 transition-[opacity,transform] duration-500 ease-out-expo 2xl:right-6 xl:block ${shown ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-4 opacity-0"}`}
    >
      <ul className="flex flex-col gap-1 rounded-full bg-[rgba(24,24,24,0.55)] px-1.5 py-2.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-white/10 backdrop-blur-md">
        {SECTIONS.map((s) => {
          const on = s.id === active;
          return (
            <li key={s.id}>
              <button type="button" onClick={() => jump(s.id)} aria-current={on ? "true" : undefined} className="group relative grid size-6 place-items-center">
                <span className={`block rounded-full transition-all duration-500 ease-out-expo ${on ? "h-4 w-1.5 bg-brand-jade" : "size-1.5 bg-white/45 group-hover:bg-white"}`} />
                <span className="font-brand-ui pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-full bg-brand-obsidian/90 px-3 py-1 text-xs text-brand-white opacity-0 ring-1 ring-inset ring-white/10 transition-[opacity,transform] duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
                  {s.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

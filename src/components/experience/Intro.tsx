"use client";

import { useEffect } from "react";
import { BrandLogo } from "@/components/brand/BrandWordmark";
import { EXPERIENCE } from "@/lib/experience";

/**
 * Branded intro (UX-01). Rendered in the server HTML but only displayed when the head script has marked the session's
 * first visit (`html.intro-on`). It covers the start-up moment in which animated content is still hidden, and lifts as
 * soon as the page is interactive and its fonts are ready: there is no minimum display time. A safety timer here and
 * in the head script guarantees it always dismisses.
 */
export function Intro() {
  useEffect(() => {
    const d = document.documentElement;
    if (!d.classList.contains("intro-on")) return;
    let done = false;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    const lift = () => {
      if (done) return;
      done = true;
      d.classList.add("intro-out");
      exitTimer = setTimeout(() => d.classList.remove("intro-on", "intro-out"), EXPERIENCE.intro.exitMs);
    };
    const fonts = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1200))]).then(() => requestAnimationFrame(lift));
    const safety = setTimeout(lift, EXPERIENCE.intro.maxMs);
    return () => {
      clearTimeout(safety);
      if (!done) return;
      clearTimeout(exitTimer);
      d.classList.remove("intro-on", "intro-out");
    };
  }, []);

  return (
    <div id="ksp-intro" aria-hidden="true">
      <div className="intro-glow" />
      <div className="intro-stage">
        <div className="intro-logo">
          <BrandLogo decorative priority sizes="320px" className="h-12 w-auto sm:h-14" />
        </div>
        <span className="intro-track">
          <span className="intro-bar" />
        </span>
      </div>
    </div>
  );
}

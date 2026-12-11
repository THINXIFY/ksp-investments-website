"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/smooth-scroll";

const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Weighted, inertial scrolling for mouse and trackpad visitors (Lenis), driven by the GSAP ticker so every
 * ScrollTrigger reads the same position on the same frame. Touch devices and visitors who prefer reduced motion keep
 * native scrolling. Nested scroll areas (menus, carousels, dialogs) scroll natively.
 */
export function SmoothScroll() {
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    const start = () => {
      if (lenis || !mq.matches) return;
      lenis = new Lenis({ autoRaf: false, autoToggle: true, allowNestedScroll: true, stopInertiaOnNavigate: true, lerp: 0.1, wheelMultiplier: 1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
    };
    const stop = () => {
      if (!lenis) return;
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenis = null;
      setLenis(null);
    };
    const sync = () => (mq.matches ? start() : stop());

    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return null;
}

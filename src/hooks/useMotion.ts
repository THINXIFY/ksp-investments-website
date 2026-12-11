"use client";

import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

export interface MotionEnv {
  /** Viewport is at least 1024px wide. */
  desktop: boolean;
  /** Viewport is at least 1280px wide and the primary pointer is a mouse/trackpad. */
  finePointer: boolean;
}

type Setup = (env: MotionEnv) => void | (() => void);

export interface MotionOptions {
  /**
   * Set up immediately instead of when the section approaches the viewport. Needed for pinned ScrollTriggers, whose
   * pin spacing must exist from the start so that jumping to a later section never shifts the page.
   */
  eager?: boolean;
}

/** How far ahead of the viewport a deferred section is prepared (OPT-01). */
const PREPARE_AHEAD = "120% 0px 120% 0px";

/**
 * Runs `setup` inside a scoped gsap context + matchMedia, only when the visitor
 * has not requested reduced motion. Everything created in `setup` (tweens,
 * ScrollTriggers) is reverted on unmount and whenever a query stops matching.
 * `setup` may return a cleanup function for non-GSAP resources (listeners).
 *
 * Performance (OPT-01): setup is deferred until the scope comes within ~1 viewport of the screen, so a long page does
 * not measure and prepare every section's animations during start-up. Sections in view set up on the first frame;
 * the animations themselves are unchanged.
 */
export function useMotion(scope: RefObject<HTMLElement | null>, setup: Setup, { eager = false }: MotionOptions = {}) {
  useGSAP(
    () => {
      let mm: gsap.MatchMedia | null = null;
      const start = () => {
        mm = gsap.matchMedia();
        mm.add(
          {
            motion: "(prefers-reduced-motion: no-preference)",
            desktop: "(min-width: 1024px)",
            finePointer: "(min-width: 1280px) and (hover: hover) and (pointer: fine)",
          },
          (ctx) => {
            const c = ctx.conditions as Record<string, boolean>;
            if (!c.motion) return;
            return setup({ desktop: !!c.desktop, finePointer: !!c.finePointer });
          },
        );
      };
      const el = scope.current;
      let io: IntersectionObserver | null = null;
      if (eager || !el || typeof IntersectionObserver === "undefined") start();
      else {
        io = new IntersectionObserver(
          (entries) => {
            if (!entries.some((e) => e.isIntersecting)) return;
            io?.disconnect();
            io = null;
            start();
          },
          { rootMargin: PREPARE_AHEAD },
        );
        io.observe(el);
      }
      return () => {
        io?.disconnect();
        mm?.revert();
      };
    },
    { scope },
  );
}

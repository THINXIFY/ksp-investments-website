"use client";

import type { RefObject } from "react";
import { fadeUp, parallax, revealImage, revealSplitLines } from "@/lib/animations";
import { useMotion, type MotionOptions } from "@/hooks/useMotion";
import { applyScrollFx } from "@/lib/scroll-fx";

/**
 * Shared scroll choreography for the redesigned homepage sections. Mark elements (all with `data-anim` so they start
 * hidden only while motion is on):
 * - `data-reveal`: heading block, staggered rise as the section enters;
 * - `data-lines` (with data-anim): a headline that rises line by line out of masks;
 * - `data-reveal-group` containing `data-reveal-item`: staggered rise of a set (cards, rows) when the group enters;
 * - `data-reveal-mask`: an image frame revealed by an upward clip mask;
 * - `data-parallax` (no data-anim): a drifting media layer, which must overflow its clipping parent by ~8%;
 * - `data-fx`: scroll-linked effects (grow, clip, wipe, drift, converge, exit), see lib/scroll-fx.ts.
 */
export function useSectionReveal(
  root: RefObject<HTMLElement | null>,
  extra?: (el: HTMLElement, desktop: boolean) => void | (() => void),
  options?: MotionOptions,
) {
  useMotion(root, ({ desktop }) => {
    const el = root.current;
    if (!el) return;
    el.querySelectorAll("[data-lines]").forEach((n) => revealSplitLines(n));
    fadeUp(el.querySelectorAll("[data-reveal]:not([data-lines])"), { trigger: el, start: "top 78%", y: 26, duration: 1, stagger: 0.09 });
    el.querySelectorAll("[data-reveal-group]").forEach((g) =>
      fadeUp(g.querySelectorAll("[data-reveal-item]"), { trigger: g, start: "top 86%", y: 40, duration: 1.1, stagger: 0.11 }),
    );
    el.querySelectorAll("[data-reveal-mask]").forEach((n) => revealImage(n, null, { trigger: n, start: "top 88%", duration: 1.35 }));
    el.querySelectorAll("[data-parallax]").forEach((n) => parallax(n, { amount: desktop ? 5 : 3 }));
    applyScrollFx(el, desktop);
    return extra?.(el, desktop);
  }, options);
}

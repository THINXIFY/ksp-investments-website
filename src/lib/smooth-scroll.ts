"use client";

import type Lenis from "lenis";

/** The page's Lenis instance while smooth scrolling is active (desktop, fine pointer, motion allowed); otherwise null. */
let instance: Lenis | null = null;

export const getLenis = () => instance;
export const setLenis = (l: Lenis | null) => {
  instance = l;
};

/** Jump to a vertical position at once, keeping Lenis in step when it is running. */
export function jumpTo(top: number) {
  if (instance) instance.scrollTo(top, { immediate: true, force: true });
  else window.scrollTo({ top, behavior: "instant" });
}

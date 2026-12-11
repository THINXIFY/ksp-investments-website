"use client";

import { useEffect } from "react";
import { useSound } from "@/lib/sound";
import { navigateSound } from "@/lib/sounds/navigate";

/** Links and navigation controls that play the sound. Mark anything else with data-nav-sound, or opt out with data-no-sound. */
const TARGETS = 'a[href], header button, nav button, [role="menuitem"], [role="tab"], [data-nav-sound]';

/**
 * Plays the "navigate" sound whenever a visitor clicks a link or a navigation control, site-wide. One delegated
 * listener (capture phase, so it still fires when page transitions intercept the click); repeated clicks within
 * 120 ms play once. Renders nothing.
 */
export function NavigationSound() {
  const play = useSound(navigateSound, { volume: 0.8 });
  useEffect(() => {
    let last = 0;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0) return;
      const el = (e.target as Element | null)?.closest?.(TARGETS);
      if (!el || el.closest("[data-no-sound]") || el.matches(":disabled, [aria-disabled='true']")) return;
      const now = performance.now();
      if (now - last < 120) return;
      last = now;
      play();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [play]);
  return null;
}

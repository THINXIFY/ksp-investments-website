"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

/** Light-to-dark and dark-to-light boundaries that blend with the scroll (by section id: from → to). */
const BOUNDARIES: [string, string][] = [
  ["about", "investment-universe"],
  ["investment-universe", "sectors"],
  ["sectors", "philosophy"],
  ["philosophy", "expertise"],
  ["approach", "global-perspective"],
  ["global-perspective", "partnerships"],
];

/** The section's base colour: its background colour, or the first stop of its background gradient. */
function baseColour(el: Element) {
  const cs = getComputedStyle(el);
  if (cs.backgroundColor && !/rgba\([^)]*,\s*0\)|transparent/.test(cs.backgroundColor)) return cs.backgroundColor;
  return cs.backgroundImage.match(/rgba?\([^)]+\)/)?.[0] ?? null;
}

/**
 * Homepage scroll colour: as a section's lower edge travels up the screen, its bottom padding fades into the colour of
 * the section below, so moving between light and dark feels like one continuous surface. Sits beneath the stepped
 * edges and never covers content; skipped for reduced motion. Rendered once, after the sections it affects.
 */
export function ToneBlend() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const bands: HTMLElement[] = [];
      BOUNDARIES.forEach(([from, to]) => {
        const a = document.getElementById(from);
        const b = document.getElementById(to);
        const colour = b && baseColour(b);
        if (!a || !colour) return;
        const pad = parseFloat(getComputedStyle(a).paddingBottom) || 0;
        const band = document.createElement("div");
        band.setAttribute("aria-hidden", "true");
        band.style.cssText = `position:absolute;inset-inline:0;bottom:0;height:${Math.min(pad, 144)}px;pointer-events:none;opacity:0;background:linear-gradient(180deg,transparent,color-mix(in srgb,${colour} 18%,transparent) 45%,color-mix(in srgb,${colour} 55%,transparent) 80%,${colour})`;
        a.prepend(band);
        bands.push(band);
        gsap.to(band, { opacity: 0.5, ease: "none", scrollTrigger: { trigger: a, start: "bottom 88%", end: "bottom 30%", scrub: 0.5 } });
      });
      return () => bands.forEach((n) => n.remove());
    });
    return () => mm.revert();
  });
  return null;
}

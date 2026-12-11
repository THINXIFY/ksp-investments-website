"use client";

import { gsap } from "@/lib/gsap";

/**
 * Declarative scroll-linked effects. Mark an element with `data-fx` and call `applyScrollFx(section, desktop)` inside a
 * motion setup (useSectionReveal does this for every section that uses it). All effects are scrubbed to the scroll, so
 * they reverse when scrolling back, and they only run when motion is allowed (the caller's matchMedia handles that).
 *
 * - `grow`     scales up (0.9 → 1) and rises into place as it enters.
 * - `clip`     opens from an inset frame; keeps the element's own corner radius.
 * - `wipe`     opens from its left edge.
 * - `drift`    moves against the scroll for depth (`data-fx-speed`, px, default 40). Use on decorative layers or blocks
 *              with room around them.
 * - `converge` direct children slide in from alternating sides and fade up.
 * - `rise`     direct children rise into place, each travelling further than the last, for a staggered depth.
 * - `exit`     drifts up and fades as its section scrolls away (for hero content).
 *
 * Do not combine `data-fx` with `data-reveal` / `data-reveal-mask` on the same element (they animate the same
 * properties); put one on a wrapper instead.
 */
export function applyScrollFx(root: Element, desktop: boolean) {
  root.querySelectorAll<HTMLElement>("[data-fx]").forEach((n) => {
    const radius = getComputedStyle(n).borderTopLeftRadius || "0px";
    const scrub = 0.7;
    switch (n.dataset.fx) {
      case "grow":
        gsap.fromTo(
          n,
          { scale: desktop ? 0.9 : 0.95, y: desktop ? 60 : 28 },
          { scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: n, start: "top 98%", end: "top 40%", scrub } },
        );
        break;
      case "clip":
        gsap.fromTo(
          n,
          { clipPath: `inset(${desktop ? "9% 7%" : "5% 5%"} round ${radius})` },
          { clipPath: `inset(0% 0% round ${radius})`, ease: "none", scrollTrigger: { trigger: n, start: "top 96%", end: "top 42%", scrub } },
        );
        break;
      case "wipe":
        gsap.fromTo(
          n,
          { clipPath: `inset(${desktop ? "6% 24% 6% 0%" : "5% 10% 5% 0%"} round ${radius})` },
          { clipPath: `inset(0% 0% 0% 0% round ${radius})`, ease: "none", scrollTrigger: { trigger: n, start: "top 92%", end: "top 30%", scrub } },
        );
        break;
      case "drift": {
        const s = Number(n.dataset.fxSpeed ?? 40) * (desktop ? 1 : 0.5);
        gsap.fromTo(n, { y: s }, { y: -s, ease: "none", scrollTrigger: { trigger: n, start: "top bottom", end: "bottom top", scrub: true } });
        break;
      }
      case "converge":
        Array.from(n.children).forEach((c, i) =>
          gsap.fromTo(
            c,
            { x: (i % 2 ? 1 : -1) * (desktop ? 70 : 22), opacity: 0 },
            { x: 0, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: c, start: "top 97%", end: "top 70%", scrub: 0.6 } },
          ),
        );
        break;
      case "rise":
        Array.from(n.children).forEach((c, i) =>
          gsap.fromTo(
            c,
            { y: (desktop ? 80 : 40) + i * (desktop ? 45 : 16), opacity: 0 },
            { y: 0, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: n, start: "top 96%", end: `top ${desktop ? 40 : 60}%`, scrub: 0.7 } },
          ),
        );
        break;
      case "exit":
        gsap.to(n, { yPercent: -12, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: n.closest("section") ?? n, start: "top top", end: "bottom top", scrub: 0.6 } });
        break;
    }
  });
}

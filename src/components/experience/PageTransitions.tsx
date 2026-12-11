"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { EXPERIENCE } from "@/lib/experience";

type Phase = "idle" | "cover" | "reveal";

const { coverMs, revealMs, maxMs } = EXPERIENCE.transition;

/** Internal navigation to a different page, made with a plain left click. */
function isPageNavigation(e: MouseEvent): boolean {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return false;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return false; // external, mailto:, tel:
  return url.pathname !== window.location.pathname; // same-page anchors and query changes stay instant
}

/**
 * Page transitions (UX-01). A deep-forest curtain rises over the outgoing page the moment an internal link is clicked,
 * while the router navigates in parallel (nothing is intercepted or delayed). When the new route commits, the curtain
 * lifts off the incoming page. Back/Forward and deep links are untouched; the header stays above the curtain.
 */
export function PageTransitions() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [seen, setSeen] = useState(pathname);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // Route committed: lift the curtain (derived from the pathname change, no effect needed).
  if (pathname !== seen) {
    setSeen(pathname);
    if (phase === "cover") setPhase("reveal");
  }

  useEffect(() => {
    if (phase !== "reveal") return;
    clearTimers();
    timers.current.push(setTimeout(() => setPhase("idle"), revealMs + 40));
    return clearTimers;
  }, [phase]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!isPageNavigation(e) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      clearTimers();
      setPhase("cover");
      // A navigation that fails or never completes must not leave the curtain down.
      timers.current.push(setTimeout(() => setPhase((p) => (p === "cover" ? "reveal" : p)), maxMs));
    };
    // Capture phase: runs before Next's Link handler, which prevents the default action.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-phase={phase}
      className="page-curtain"
      style={{ "--cover": `${coverMs}ms`, "--reveal": `${revealMs}ms` } as CSSProperties}
    >
      <span className="page-curtain-line" />
      <span className="page-curtain-progress" />
    </div>
  );
}

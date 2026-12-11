/**
 * UX-01 shared timing for the branded intro and page transitions. Nothing here is a waiting period: the intro lifts as
 * soon as the page is ready (the values below are only animation lengths and safety limits), and transitions never
 * hold navigation back.
 */
export const EXPERIENCE = {
  intro: {
    /** sessionStorage key: the intro plays once per browsing session. */
    storageKey: "ksp-intro",
    /** Length of the exit (curtain lifting off the page). */
    exitMs: 700,
    /** Safety limit: the overlay always lifts by then, even if scripts or fonts fail. */
    maxMs: 2600,
  },
  transition: {
    /** Curtain covering the outgoing page (runs while the next page loads). */
    coverMs: 220,
    /** Curtain lifting off the incoming page. */
    revealMs: 340,
    /** Safety limit: a navigation that never completes still reveals the page. */
    maxMs: 8000,
  },
} as const;

/**
 * Inline script for <head>: decides before first paint whether the intro shows (first visit of the session, motion
 * allowed), so there is no flash and no hydration mismatch. A timer guarantees the overlay never stays.
 */
export const INTRO_GUARD = `(function(){try{var d=document.documentElement;if(location.pathname.indexOf('/admin')===0||window.matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('${EXPERIENCE.intro.storageKey}'))return;sessionStorage.setItem('${EXPERIENCE.intro.storageKey}','1');d.classList.add('intro-on');setTimeout(function(){d.classList.remove('intro-on','intro-out')},${EXPERIENCE.intro.maxMs + EXPERIENCE.intro.exitMs})}catch(e){}})();`;

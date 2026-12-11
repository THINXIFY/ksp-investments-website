import type { CSSProperties } from "react";

/** Fine film grain (SVG turbulence) so the large gradients never band. */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/** Rising hairlines: x position (%), delay and duration in seconds. */
const LINES = [
  [9, 0, 11],
  [23, 4.5, 13],
  [41, 2, 12],
  [58, 7, 14],
  [74, 1.2, 10],
  [88, 5.5, 12.5],
] as const;

/**
 * Hero background: slow emerald aurora drifting in opposite corners, a soft diagonal light sweep, a few fine light
 * lines rising along the vertical grid, and film grain. CSS only; everything is still for reduced motion.
 */
export function HeroAmbient() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="hero-aurora-a absolute -left-[18%] -top-[38%] aspect-square w-[64%] rounded-full bg-[radial-gradient(closest-side,rgba(0,59,55,0.9),rgba(35,55,57,0.35)_55%,transparent)] blur-2xl" />
      <div className="hero-aurora-b absolute -bottom-[34%] -right-[14%] aspect-square w-[58%] rounded-full bg-[radial-gradient(closest-side,rgba(112,187,165,0.24),rgba(0,59,55,0.38)_50%,transparent)] blur-2xl" />
      <div className="hero-aurora-c absolute left-[30%] top-[10%] aspect-[2/1] w-[46%] rounded-full bg-[radial-gradient(closest-side,rgba(51,67,64,0.5),transparent)] blur-3xl" />

      {/* Vertical architectural grid, fading downwards. */}
      <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px)] [background-size:7rem_100%] [mask-image:linear-gradient(to_bottom,#000,transparent_75%)]" />
      {LINES.map(([x, delay, dur]) => (
        <span
          key={x}
          className="hero-rise-line absolute bottom-0 h-40 w-px bg-gradient-to-t from-transparent via-[#9fd6c4]/50 to-transparent opacity-0"
          style={{ left: `${x}%`, animationDelay: `${delay}s`, animationDuration: `${dur}s` } as CSSProperties}
        />
      ))}

      <div className="hero-sweep absolute -inset-y-1/4 left-0 w-[38%] rotate-[18deg] bg-gradient-to-r from-transparent via-white/[0.035] to-transparent" />
      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
      {/* Vignette keeps the eye on the copy and the frame. */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_55%,rgba(0,0,0,0.45))]" />
    </div>
  );
}

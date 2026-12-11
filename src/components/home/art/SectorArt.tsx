"use client";

import { useId, type ReactNode } from "react";
import type { LandscapeArt } from "@/data/landscape";

const W = 400;
const H = 560;
const JADE = "#70BBA5";
const MINT = "#CFEDE3";

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Seeded dust particles shared by every artwork. */
function Dust({ seed, count = 70 }: { seed: number; count?: number }) {
  const rnd = rng(seed);
  return (
    <g className="brand-drift-y" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cx={r2(rnd() * W)} cy={r2(rnd() * H)} r={r2(0.4 + rnd() * 1.1)} fill={rnd() > 0.85 ? MINT : JADE} opacity={r2(0.15 + rnd() * 0.5)} />
      ))}
    </g>
  );
}

/** Gradient fills scoped to one artwork instance (desktop and mobile both render every artwork). */
interface Fills {
  glow: string;
  sky: string;
}

const spin = { transformBox: "fill-box", transformOrigin: "center" } as const;

/* ---- Motifs --------------------------------------------------------------------------------------------- */

function RealEstate({ glow }: Fills) {
  // Looking up between towers: trapezoids converging on a vanishing point above the frame.
  const vx = 200;
  const vy = -260;
  const towers = [
    [-30, 120],
    [110, 190],
    [205, 300],
    [300, 430],
  ];
  const toward = (x: number, y: number, k: number) => [x + (vx - x) * k, y + (vy - y) * k];
  return (
    <g fill="none" stroke={JADE}>
      {towers.map(([x0, x1], ti) => {
        const [tl0, tl1] = toward(x0, H, 0.62);
        const [tr0, tr1] = toward(x1, H, 0.62);
        const floors = Array.from({ length: 22 }, (_, f) => f / 22);
        return (
          <g key={ti} strokeOpacity={0.25 + ti * 0.12}>
            <path d={`M${x0} ${H}L${r2(tl0)} ${r2(tl1)}L${r2(tr0)} ${r2(tr1)}L${x1} ${H}`} strokeWidth="1" fill={ti % 2 ? "rgba(112,187,165,0.05)" : "rgba(0,59,55,0.25)"} />
            {floors.map((k) => {
              const [a0, a1] = toward(x0, H, k * 0.62);
              const [b0, b1] = toward(x1, H, k * 0.62);
              return <line key={k} x1={r2(a0)} y1={r2(a1)} x2={r2(b0)} y2={r2(b1)} strokeWidth="0.5" strokeOpacity={0.5} />;
            })}
          </g>
        );
      })}
      <circle cx="200" cy="40" r="120" fill={glow} stroke="none" />
    </g>
  );
}

function Ai({ glow }: Fills) {
  const rnd = rng(21);
  const pts = Array.from({ length: 46 }, () => [40 + rnd() * 320, 60 + rnd() * 440] as const);
  const edges: [number, number][] = [];
  pts.forEach((p, i) =>
    pts.forEach((q, j) => {
      if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 78) edges.push([i, j]);
    }),
  );
  return (
    <g>
      <circle cx="200" cy="250" r="150" fill={glow} />
      <g stroke={JADE} strokeWidth="0.7">
        {edges.map(([i, j]) => (
          <line key={`${i}-${j}`} x1={r2(pts[i][0])} y1={r2(pts[i][1])} x2={r2(pts[j][0])} y2={r2(pts[j][1])} strokeOpacity="0.32" />
        ))}
      </g>
      <g fill="none" stroke={MINT} strokeWidth="1" strokeDasharray="2 10" className="brand-dash">
        <path d="M40 420 H140 V300 H260 V170 H360" />
        <path d="M60 120 H160 V230 H300 V380 H370" strokeOpacity="0.6" />
      </g>
      {pts.map(([x, y], i) => (
        <circle key={i} cx={r2(x)} cy={r2(y)} r={i % 7 === 0 ? 3 : 1.6} fill={i % 7 === 0 ? MINT : JADE} />
      ))}
      <rect x="170" y="220" width="60" height="60" rx="14" fill="none" stroke={MINT} strokeOpacity="0.8" />
      <rect x="184" y="234" width="32" height="32" rx="8" fill={JADE} fillOpacity="0.5" />
    </g>
  );
}

function Health({ glow }: Fills) {
  const n = 34;
  return (
    <g transform="rotate(-18 200 280)">
      <ellipse cx="200" cy="280" rx="170" ry="240" fill={glow} />
      {Array.from({ length: n }, (_, i) => {
        const y = 20 + (i / (n - 1)) * 520;
        const ph = i * 0.42;
        const x1 = 200 + Math.sin(ph) * 70;
        const x2 = 200 - Math.sin(ph) * 70;
        const d1 = Math.cos(ph);
        return (
          <g key={i}>
            <line x1={r2(x1)} y1={y} x2={r2(x2)} y2={y} stroke={JADE} strokeOpacity={r2(0.12 + Math.abs(d1) * 0.3)} strokeWidth="0.8" />
            <circle cx={r2(x1)} cy={y} r={r2(2.2 + d1 * 1.4)} fill={d1 > 0 ? MINT : JADE} opacity={r2(0.45 + d1 * 0.4)} />
            <circle cx={r2(x2)} cy={y} r={r2(2.2 - d1 * 1.4)} fill={d1 < 0 ? MINT : JADE} opacity={r2(0.45 - d1 * 0.4)} />
          </g>
        );
      })}
      <circle cx="200" cy="280" r="190" fill="none" stroke={JADE} strokeOpacity="0.18" strokeDasharray="1 6" className="brand-spin-slow" style={spin} />
    </g>
  );
}

function Energy({ glow }: Fills) {
  const cy = 330;
  return (
    <g>
      <circle cx="200" cy={cy} r="210" fill={glow} />
      <g fill="none" stroke={JADE}>
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx="200" cy={cy} r={60 + i * 26} strokeOpacity={r2(0.55 - i * 0.05)} strokeWidth="0.8" />
        ))}
      </g>
      <g stroke={MINT} strokeWidth="0.6" className="brand-spin-slow" style={spin}>
        {Array.from({ length: 48 }, (_, i) => {
          const a = (i / 48) * Math.PI * 2;
          return <line key={i} x1={r2(200 + Math.cos(a) * 66)} y1={r2(cy + Math.sin(a) * 66)} x2={r2(200 + Math.cos(a) * (i % 4 ? 90 : 120))} y2={r2(cy + Math.sin(a) * (i % 4 ? 90 : 120))} strokeOpacity="0.45" />;
        })}
      </g>
      <circle cx="200" cy={cy} r="44" fill={JADE} fillOpacity="0.35" stroke={MINT} strokeOpacity="0.7" />
      <rect x="0" y={cy} width={W} height={H - cy} fill="#0d1413" fillOpacity="0.82" />
      <g stroke={JADE} strokeWidth="0.6">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="0" x2={W} y1={cy + 6 + i * i * 1.7} y2={cy + 6 + i * i * 1.7} strokeOpacity={r2(0.5 - i * 0.03)} />
        ))}
      </g>
    </g>
  );
}

function Industry({ glow }: Fills) {
  const slab = (y: number, o: number, k: number) => (
    <g key={k} transform={`translate(0 ${y})`}>
      <path d="M200 0 L340 70 L200 140 L60 70 Z" fill={`rgba(112,187,165,${o})`} stroke={MINT} strokeOpacity="0.6" strokeWidth="0.8" />
      <path d="M60 70 L60 92 L200 162 L340 92 L340 70" fill="none" stroke={JADE} strokeOpacity="0.5" strokeWidth="0.8" />
      {Array.from({ length: 14 }, (_, i) => (
        <line key={i} x1={r2(200 - 140 + i * 10)} y1={r2(70 + i * 5)} x2={r2(200 + i * 10)} y2={r2(i * 5)} stroke={JADE} strokeOpacity="0.22" strokeWidth="0.5" />
      ))}
    </g>
  );
  return (
    <g>
      <circle cx="200" cy="260" r="190" fill={glow} />
      <g className="brand-spin-slow" style={spin}>
        <circle cx="200" cy="250" r="168" fill="none" stroke={JADE} strokeOpacity="0.25" />
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2;
          return <line key={i} x1={r2(200 + Math.cos(a) * 168)} y1={r2(250 + Math.sin(a) * 168)} x2={r2(200 + Math.cos(a) * 180)} y2={r2(250 + Math.sin(a) * 180)} stroke={JADE} strokeOpacity="0.45" />;
        })}
      </g>
      {[slab(110, 0.06, 0), slab(190, 0.1, 1), slab(270, 0.16, 2)]}
    </g>
  );
}

function Logistics({ glow }: Fills) {
  const rnd = rng(66);
  const streams = Array.from({ length: 14 }, (_, i) => {
    const sy = 300 + i * 18 + rnd() * 10;
    return `M-20 ${r2(sy + 120)} C 120 ${r2(sy + 60)}, 220 ${r2(sy - 120 - i * 6)}, 430 ${r2(110 + i * 4)}`;
  });
  return (
    <g fill="none">
      <circle cx="380" cy="130" r="170" fill={glow} />
      {streams.map((d, i) => (
        <path key={i} d={d} stroke={JADE} strokeOpacity={r2(0.15 + (i % 4) * 0.08)} strokeWidth="0.8" />
      ))}
      {streams.filter((_, i) => i % 3 === 0).map((d, i) => (
        <path key={i} d={d} stroke={MINT} strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1 26" className="brand-dash" />
      ))}
      <circle cx="372" cy="124" r="4" fill={MINT} />
      <circle cx="372" cy="124" r="14" stroke={MINT} strokeOpacity="0.5" />
    </g>
  );
}

function Agriculture({ glow, sky }: Fills) {
  const hy = 210;
  return (
    <g>
      <circle cx="270" cy="150" r="60" fill={JADE} fillOpacity="0.22" stroke={MINT} strokeOpacity="0.5" />
      <circle cx="270" cy="150" r="190" fill={glow} />
      <g fill="none" stroke={JADE} strokeWidth="0.8">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M-40 ${hy + 10 + i * 8} Q 200 ${hy - 20 + i * 5}, 440 ${hy + 16 + i * 9}`} strokeOpacity={r2(0.15 + i * 0.03)} />
        ))}
      </g>
      <g stroke={JADE} strokeWidth="0.7">
        {Array.from({ length: 31 }, (_, i) => {
          const bx = -400 + i * 40;
          return <line key={i} x1="200" y1={hy} x2={bx} y2={H + 20} strokeOpacity={r2(0.12 + (i % 3 === 0 ? 0.3 : 0.12))} />;
        })}
      </g>
      <rect x="0" y="0" width={W} height={hy} fill={sky} />
    </g>
  );
}

const MOTIFS: Record<LandscapeArt, { node: (f: Fills) => ReactNode; light: string; seed: number }> = {
  "real-estate": { node: RealEstate, light: "50% 0%", seed: 11 },
  ai: { node: Ai, light: "50% 45%", seed: 12 },
  health: { node: Health, light: "30% 40%", seed: 13 },
  energy: { node: Energy, light: "50% 60%", seed: 14 },
  industry: { node: Industry, light: "60% 30%", seed: 15 },
  logistics: { node: Logistics, light: "90% 20%", seed: 16 },
  agriculture: { node: Agriculture, light: "70% 25%", seed: 17 },
};

/**
 * Procedural, monochrome-emerald artwork for one investment theme. Each motif has its own composition and light
 * source; dust particles and slow motion are shared. Motion pauses when the wrapper sets data-art-idle="true".
 */
export function SectorArt({ art, className = "" }: { art: LandscapeArt; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const m = MOTIFS[art];
  const Motif = m.node;
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden bg-brand-carbon ${className}`} style={{ backgroundImage: `radial-gradient(120% 80% at ${m.light}, rgba(0,59,55,0.95), rgba(35,55,57,0.45) 45%, #101010 85%)` }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id={`glow-${uid}`}>
            <stop offset="0" stopColor={JADE} stopOpacity="0.32" />
            <stop offset="1" stopColor={JADE} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`sky-${uid}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#101010" stopOpacity="0.6" />
            <stop offset="1" stopColor="#101010" stopOpacity="0" />
          </linearGradient>
        </defs>
        <Motif glow={`url(#glow-${uid})`} sky={`url(#sky-${uid})`} />
        <Dust seed={m.seed} />
      </svg>
      {/* Cinematic grain + vignette. */}
      <div className="absolute inset-0 bg-[radial-gradient(130%_90%_at_50%_40%,transparent_45%,rgba(0,0,0,0.65))]" />
    </div>
  );
}

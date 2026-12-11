"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useCanvasLoop } from "@/components/brand/useCanvasLoop";

const DEG = Math.PI / 180;
type V3 = [number, number, number];

/** Land dots (Natural Earth 1:110m, public domain), fetched once per page and shared by every globe. */
let landPromise: Promise<Float32Array> | null = null;
function loadLand() {
  landPromise ??= fetch("/data/globe-land.json")
    .then((r) => r.json() as Promise<{ dots: number[] }>)
    .then(({ dots }) => {
      const out = new Float32Array((dots.length / 2) * 3);
      for (let i = 0, j = 0; i < dots.length; i += 2, j += 3) {
        const lat = (dots[i] / 10) * DEG;
        const lon = (dots[i + 1] / 10) * DEG;
        out[j] = Math.cos(lat) * Math.sin(lon);
        out[j + 1] = Math.sin(lat);
        out[j + 2] = Math.cos(lat) * Math.cos(lon);
      }
      return out;
    })
    .catch(() => new Float32Array(0));
  return landPromise;
}

const toV = (lat: number, lon: number): V3 => [Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG), Math.cos(lat * DEG) * Math.cos(lon * DEG)];
function slerp(a: V3, b: V3, t: number): V3 {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(dot);
  if (om < 1e-4) return a;
  const s = Math.sin(om);
  const k1 = Math.sin((1 - t) * om) / s;
  const k2 = Math.sin(t * om) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

/** Light direction (upper left, towards the viewer), normalised. */
const L: V3 = (() => {
  const v: V3 = [-0.55, 0.55, 0.63];
  const m = Math.hypot(...v);
  return [v[0] / m, v[1] / m, v[2] / m];
})();

const BUCKETS = 10;

interface DotGlobeProps {
  /** Fine great-circle arcs with soft travelling light between illustrative regions (no implied presence). */
  arcs?: [number, number][][];
  /** Two slow orbital rings with small bodies passing behind and in front of the globe. */
  orbits?: boolean;
  /** Globe radius as a fraction of the smaller canvas side. */
  scale?: number;
  /** Horizontal centre as a fraction of the width. */
  cx?: number;
  /** Respond to the pointer with a gentle extra rotation (fine pointers only). */
  interactive?: boolean;
  /**
   * Emphasis controlled by the page. When set, the globe eases between three illustrative states: pulsing signals
   * across the land (markets), orbital rings (industries) or arcs (connections). Purely descriptive: no real locations.
   */
  mode?: GlobeMode;
  /** Turn the globe to face one real place (with a gentle sway) and mark it with a labelled, pulsing point. */
  focus?: { lat: number; lon: number; label?: string };
  /** Let the visitor rotate the globe by dragging (mouse, pen or a horizontal swipe), with inertia. */
  draggable?: boolean;
  /**
   * Scroll-linked turn, 0 to 1, written by the page (e.g. a scrubbed ScrollTrigger). Below 1 the globe is rotated
   * away by the remaining fraction of a turn, so it swings round to its resting orientation as the value reaches 1.
   */
  turn?: RefObject<number>;
  className?: string;
}

export type GlobeMode = "markets" | "industries" | "connections";

/**
 * Realistic dot-matrix globe: land drawn from real coastlines as lit dots (a soft terminator from the light source),
 * an atmospheric halo, rim light and a faint graticule. Slow rotation; still for reduced motion; half density on phones.
 */
export function DotGlobe({ arcs, orbits = false, scale = 0.4, cx: cxFrac = 0.5, interactive = false, mode, draggable = false, focus, turn, className = "" }: DotGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [land, setLand] = useState<Float32Array | null>(null);
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const drag = useRef({ off: 0, vel: 0, down: false, lastX: 0, id: -1 });
  // Current (eased) visibility of each layer.
  // When the arcs layer was last switched on (loop time), so the arcs draw outward from their origin each time.
  const arcStart = useRef<number | null>(null);
  const mix = useRef({ sparkle: mode === "markets" ? 1 : 0, orbit: mode ? (mode === "industries" ? 1 : 0) : orbits ? 1 : 0, arc: mode ? (mode === "connections" ? 1 : 0) : arcs ? 1 : 0 });

  useEffect(() => {
    const el = canvasRef.current;
    if (!draggable || !el) return;
    const d = drag.current;
    const down = (e: PointerEvent) => {
      d.down = true;
      d.lastX = e.clientX;
      d.vel = 0;
      d.id = e.pointerId;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!d.down || e.pointerId !== d.id) return;
      const r = el.getBoundingClientRect();
      const delta = ((e.clientX - d.lastX) / Math.min(r.width, r.height)) * 2.4;
      d.lastX = e.clientX;
      d.off += delta;
      d.vel = delta;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== d.id) return;
      d.down = false;
      el.style.cursor = "";
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [draggable]);

  useEffect(() => {
    let live = true;
    loadLand().then((d) => live && setLand(d));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!interactive) return;
    const mql = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const onMove = (e: PointerEvent) => {
      const el = canvasRef.current;
      if (!el || !mql.matches) return;
      const r = el.getBoundingClientRect();
      pointer.current.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      pointer.current.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [interactive]);

  useCanvasLoop(
    canvasRef,
    ({ ctx, width, height, time, still }) => {
      const p = pointer.current;
      p.x += (p.tx - p.x) * 0.04;
      p.y += (p.ty - p.y) * 0.04;
      const d = drag.current;
      if (!d.down) {
        d.off += d.vel;
        d.vel *= 0.95;
      }
      const m = mix.current;
      const target = mode
        ? { sparkle: mode === "markets" ? 1 : 0, orbit: mode === "industries" ? 1 : 0, arc: mode === "connections" ? 1 : 0 }
        : { sparkle: 0, orbit: orbits ? 1 : 0, arc: arcs ? 1 : 0 };
      const k = still ? 1 : 0.045;
      m.sparkle += (target.sparkle - m.sparkle) * k;
      m.orbit += (target.orbit - m.orbit) * k;
      m.arc += (target.arc - m.arc) * k;
      const small = width < 520;
      const cx = width * cxFrac;
      const cy = height * 0.5;
      const R = Math.min(width, height) * scale;
      if (target.arc < 0.5) arcStart.current = null;
      else if (arcStart.current === null) arcStart.current = time;
      const drawn = still || arcStart.current === null ? 1 : Math.min(1, (time - arcStart.current) / 1.6);
      const spin = turn ? (1 - Math.max(0, Math.min(1, turn.current))) * 2.6 : 0;
      const rot = spin + (focus ? -focus.lon * DEG + Math.sin(time * 0.22) * 0.14 + p.x * 0.25 + d.off : -0.35 + time * 0.045 + p.x * 0.35 + d.off);
      const tilt = focus ? focus.lat * DEG * 0.8 + p.y * 0.08 : 0.32 + p.y * 0.1;
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const rotate = (x: number, y: number, z: number): V3 => {
        const x1 = x * cr + z * sr;
        const z1 = -x * sr + z * cr;
        return [x1, y * ct - z1 * st, y * st + z1 * ct];
      };

      // Orbits are split into back and front halves around the globe.
      const orbit = (front: boolean) => {
        if (m.orbit < 0.01) return;
        ctx.globalAlpha = m.orbit;
        [
          { rx: 1.42, ry: 0.36, rot: -0.32, speed: 0.12, phase: 0 },
          { rx: 1.7, ry: 0.5, rot: 0.42, speed: -0.08, phase: 2.2 },
        ].forEach((o) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(o.rot);
          ctx.lineWidth = 1;
          ctx.strokeStyle = front ? "rgba(207,237,227,0.28)" : "rgba(163,163,163,0.12)";
          ctx.beginPath();
          ctx.ellipse(0, 0, R * o.rx, R * o.ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
          ctx.stroke();
          const a = (time * o.speed + o.phase) % (Math.PI * 2);
          const inFront = Math.sin(a) > 0;
          if (inFront === front) {
            const bx = Math.cos(a) * R * o.rx;
            const by = Math.sin(a) * R * o.ry;
            const g = ctx.createRadialGradient(bx, by, 0, bx, by, 9);
            g.addColorStop(0, "rgba(240,250,246,0.95)");
            g.addColorStop(1, "rgba(112,187,165,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(bx, by, 9, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });
        ctx.globalAlpha = 1;
      };

      // Atmosphere.
      const atm = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.38);
      atm.addColorStop(0, "rgba(112,187,165,0.26)");
      atm.addColorStop(0.4, "rgba(0,59,55,0.18)");
      atm.addColorStop(1, "rgba(0,59,55,0)");
      ctx.fillStyle = atm;
      ctx.fillRect(0, 0, width, height);

      orbit(false);

      // Body with directional shading.
      const body = ctx.createRadialGradient(cx + L[0] * R * 0.55, cy - L[1] * R * 0.55, R * 0.05, cx, cy, R * 1.02);
      body.addColorStop(0, "#1c403b");
      body.addColorStop(0.55, "#0d1f1d");
      body.addColorStop(1, "#070c0b");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Faint graticule, front hemisphere only.
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = "rgba(207,237,227,0.07)";
      const line = (pts: V3[]) => {
        ctx.beginPath();
        let pen = false;
        for (const [x, y, z] of pts) {
          const [a, b, c] = rotate(x, y, z);
          if (c <= 0) {
            pen = false;
            continue;
          }
          const sx = cx + a * R;
          const sy = cy - b * R;
          if (pen) ctx.lineTo(sx, sy);
          else ctx.moveTo(sx, sy);
          pen = true;
        }
        ctx.stroke();
      };
      for (let lat = -60; lat <= 60; lat += 30) line(Array.from({ length: 73 }, (_, i) => toV(lat, i * 5)));
      for (let lon = 0; lon < 180; lon += 30) line(Array.from({ length: 73 }, (_, i) => toV(i * 5 - 180, lon)));

      // Land dots, bucketed by brightness.
      if (land && land.length) {
        const paths: Path2D[] = Array.from({ length: BUCKETS }, () => new Path2D());
        const step = small ? 2 : 1;
        const base = Math.max(0.7, R / 260);
        for (let j = 0; j < land.length; j += 3 * step) {
          const [x, y, z] = rotate(land[j], land[j + 1], land[j + 2]);
          if (z <= 0.02) continue;
          // Lambert term in view space gives a soft day/night falloff.
          const lit = Math.max(0, x * L[0] + y * L[1] + z * L[2]);
          const lum = 0.16 + lit * 0.84;
          const b = Math.min(BUCKETS - 1, Math.floor(lum * BUCKETS));
          const sx = cx + x * R;
          const sy = cy - y * R;
          const rr = base * (0.55 + z * 0.75) * (small ? 1.25 : 1);
          paths[b].moveTo(sx + rr, sy);
          paths[b].arc(sx, sy, rr, 0, Math.PI * 2);
        }
        for (let b = 0; b < BUCKETS; b++) {
          const t = (b + 0.5) / BUCKETS;
          // Dark side: muted jade; lit side: towards porcelain.
          const r = Math.round(70 + (236 - 70) * t * t);
          const g = Math.round(130 + (246 - 130) * t);
          const bl = Math.round(115 + (240 - 115) * t * t);
          ctx.fillStyle = `rgba(${r},${g},${bl},${0.35 + t * 0.6})`;
          ctx.fill(paths[b]);
        }
      }

      // Market signals: a sparse, deterministic set of land dots that pulse softly (illustrative, not locations).
      if (land && land.length && m.sparkle > 0.01) {
        ctx.globalAlpha = m.sparkle;
        for (let j = 0, n = 0; j < land.length; j += 3 * 83, n++) {
          const [x, y, z] = rotate(land[j], land[j + 1], land[j + 2]);
          if (z <= 0.15) continue;
          const sx = cx + x * R;
          const sy = cy - y * R;
          const ph = (time * 0.35 + n * 0.618) % 1;
          ctx.strokeStyle = `rgba(207,237,227,${(1 - ph) * 0.7 * z})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(sx, sy, 2 + ph * 14, 0, Math.PI * 2);
          ctx.stroke();
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 5);
          g.addColorStop(0, `rgba(240,250,246,${0.95 * z})`);
          g.addColorStop(1, "rgba(112,187,165,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Arcs with travelling light.
      if (arcs && m.arc > 0.01) {
        ctx.globalAlpha = m.arc;
        arcs.forEach(([[la1, lo1], [la2, lo2]], k) => {
          const a = toV(la1, lo1);
          const bv = toV(la2, lo2);
          const n = 36;
          const pts = Array.from({ length: n + 1 }, (_, i) => {
            const t = i / n;
            const [x, y, z] = slerp(a, bv, t);
            const lift = 1 + Math.sin(t * Math.PI) * 0.14;
            const [rx, ry, rz] = rotate(x * lift, y * lift, z * lift);
            return { x: cx + rx * R, y: cy - ry * R, z: rz };
          });
          // Draw-on: each arc grows from its origin in turn, then the travelling light begins.
          const t0 = Math.max(0, Math.min(1, (drawn - k * 0.08) / 0.6));
          const grown = 1 - Math.pow(1 - t0, 3);
          const last = Math.round(grown * n);
          ctx.lineWidth = 0.8;
          for (let i = 1; i <= last; i++) {
            if ((pts[i].z + pts[i - 1].z) / 2 < 0) continue;
            ctx.strokeStyle = "rgba(112,187,165,0.4)";
            ctx.beginPath();
            ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
            ctx.lineTo(pts[i].x, pts[i].y);
            ctx.stroke();
          }
          const q = pts[Math.round(((time * 0.1 + k * 0.29) % 1) * n)];
          if (grown < 1) {
            const h = pts[last];
            if (h.z > 0 && last > 0) {
              ctx.fillStyle = "rgba(232,246,240,0.9)";
              ctx.beginPath();
              ctx.arc(h.x, h.y, 1.8, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (q.z > 0) {
            const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 6);
            g.addColorStop(0, "rgba(232,246,240,0.9)");
            g.addColorStop(1, "rgba(112,187,165,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(q.x, q.y, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        });
        ctx.globalAlpha = 1;
      }

      // Rim light on the lit limb, plus a soft shadow on the far side.
      const rim = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      rim.addColorStop(0, "rgba(220,244,236,0.7)");
      rim.addColorStop(0.5, "rgba(112,187,165,0.15)");
      rim.addColorStop(1, "rgba(112,187,165,0)");
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      const shade = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.45, R * 0.4, cx, cy, R * 1.05);
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(1, "rgba(0,0,0,0.5)");
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      orbit(true);

      // Focus marker: soft pulses, a bright core and a hairline label.
      if (focus) {
        const [fx, fy, fz] = rotate(...toV(focus.lat, focus.lon));
        if (fz > 0) {
          const sx = cx + fx * R;
          const sy = cy - fy * R;
          for (let k = 0; k < 2; k++) {
            const ph = (time * 0.45 + k * 0.5) % 1;
            ctx.strokeStyle = `rgba(112,187,165,${(1 - ph) * 0.8})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(sx, sy, 4 + ph * 26, 0, Math.PI * 2);
            ctx.stroke();
          }
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 10);
          g.addColorStop(0, "rgba(240,250,246,1)");
          g.addColorStop(0.4, "rgba(112,187,165,0.9)");
          g.addColorStop(1, "rgba(112,187,165,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, 10, 0, Math.PI * 2);
          ctx.fill();
          if (focus.label) {
            const lx = sx + 46;
            const ly = sy - 34;
            ctx.strokeStyle = "rgba(207,237,227,0.55)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(sx + 6, sy - 5);
            ctx.lineTo(lx - 6, ly + 4);
            ctx.lineTo(lx + 2, ly + 4);
            ctx.stroke();
            ctx.fillStyle = "rgba(248,248,248,0.95)";
            ctx.font = "500 13px Inter, system-ui, sans-serif";
            ctx.fillText(focus.label, lx + 6, ly + 8);
          }
        }
      }
    },
    { maxDpr: 2, version: land, redraw: mode },
  );

  return <canvas ref={canvasRef} aria-hidden className={`absolute inset-0 size-full ${draggable ? "cursor-grab touch-pan-y" : ""} ${className}`} />;
}

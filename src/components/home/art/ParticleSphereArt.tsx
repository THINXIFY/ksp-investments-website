"use client";

import { useRef } from "react";
import { useCanvasLoop } from "@/components/brand/useCanvasLoop";

const POINTS = 420;
const LINK = 0.21;

/** Points evenly spread over a unit sphere (Fibonacci lattice) and the short edges between neighbours. */
function buildSphere() {
  const pts: [number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < POINTS; i++) {
    const y = 1 - (i / (POINTS - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }
  const edges: [number, number][] = [];
  for (let i = 0; i < POINTS; i++) {
    for (let j = i + 1; j < POINTS; j++) {
      const dx = pts[i][0] - pts[j][0];
      const dy = pts[i][1] - pts[j][1];
      const dz = pts[i][2] - pts[j][2];
      // Keep a sparse subset of neighbours so the mesh reads as interconnected geometry, not a solid ball.
      if (dx * dx + dy * dy + dz * dz < LINK * LINK && (i * 7 + j) % 3 === 0) edges.push([i, j]);
    }
  }
  return { pts, edges };
}

/** Built once per page load: about 88k distance checks, well under a millisecond. */
const { pts, edges } = buildSphere();

/**
 * Animated abstract particle sphere with interconnected edges, slowly rotating on a tilted axis, with an orbit ring.
 * Rendered on canvas; still for reduced motion.
 */
export function ParticleSphereArt({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useCanvasLoop(canvasRef, ({ ctx, width, height, time }) => {
    const cx = width * 0.5;
    const cy = height * 0.4;
    const R = Math.min(width, height) * 0.3;
    const a = time * 0.12 + 0.6;
    const tilt = 0.42;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);

    const proj = pts.map(([x, y, z]) => {
      const x1 = x * ca + z * sa;
      const z1 = -x * sa + z * ca;
      const y2 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      const s = 1 / (1.9 - z2 * 0.55);
      return { x: cx + x1 * R * s * 1.4, y: cy + y2 * R * s * 1.4, z: z2 };
    });

    // Soft core glow.
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
    glow.addColorStop(0, "rgba(112,187,165,0.22)");
    glow.addColorStop(1, "rgba(112,187,165,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Orbit ring.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.35);
    ctx.strokeStyle = "rgba(163,163,163,0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.75, R * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    const oa = time * 0.35;
    ctx.fillStyle = "#70BBA5";
    ctx.beginPath();
    ctx.arc(Math.cos(oa) * R * 1.75, Math.sin(oa) * R * 0.42, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.lineWidth = 0.6;
    for (const [i, j] of edges) {
      const p = proj[i];
      const q = proj[j];
      const depth = (p.z + q.z) / 2;
      ctx.strokeStyle = `rgba(112,187,165,${0.06 + (depth + 1) * 0.16})`;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    for (const p of proj) {
      const t = (p.z + 1) / 2;
      ctx.fillStyle = t > 0.82 ? `rgba(240,250,246,${0.5 + t * 0.5})` : `rgba(112,187,165,${0.2 + t * 0.7})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 0.6 + t * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return (
    <div aria-hidden className={`absolute inset-0 ${className}`}>
      <canvas ref={canvasRef} className="size-full" />
    </div>
  );
}

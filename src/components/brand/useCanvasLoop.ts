"use client";

import { useEffect, useRef, type RefObject } from "react";

export interface FrameInfo {
  ctx: CanvasRenderingContext2D;
  /** CSS pixel size of the canvas. */
  width: number;
  height: number;
  /** Seconds since the loop started (frozen at 0 for reduced motion). */
  time: number;
  /** True when this is the single static frame drawn for reduced motion / small screens. */
  still: boolean;
}

interface Options {
  /** Draw one static frame instead of animating. Evaluated on mount and when the query changes. */
  stillQuery?: string;
  /** Upper bound on device pixel ratio, to keep fill-rate sane on high-density screens. */
  maxDpr?: number;
  /** Change this to force a redraw (e.g. when data used by `draw` has loaded and the frame is still). */
  version?: unknown;
  /** Change this to request one more frame without restarting the loop (e.g. a prop used by a still frame changed). */
  redraw?: unknown;
}

/**
 * Drives a 2D canvas: sizes it to its box at device resolution, runs `draw` on requestAnimationFrame only while the
 * canvas is on screen and the tab is visible, and draws a single still frame when motion is reduced (or when
 * `stillQuery` matches). `draw` is read from a ref, so it may close over fresh props without restarting the loop.
 */
export function useCanvasLoop(canvasRef: RefObject<HTMLCanvasElement | null>, draw: (f: FrameInfo) => void, { stillQuery, maxDpr = 2, version, redraw }: Options = {}) {
  const drawRef = useRef(draw);
  const kickRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    drawRef.current = draw;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stillMql = stillQuery ? window.matchMedia(stillQuery) : null;
    const isStill = () => reduceMql.matches || !!stillMql?.matches;

    let width = 0;
    let height = 0;
    let raf = 0;
    let onScreen = false;
    let start = performance.now();
    let elapsedBeforePause = 0;

    const frame = (now: number) => {
      raf = 0;
      if (!width || !height) return;
      const still = isStill();
      const time = still ? 0 : elapsedBeforePause + (now - start) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const dpr = canvas.width / width;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawRef.current({ ctx, width, height, time, still });
      if (!still && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    kickRef.current = kick;

    const pause = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      elapsedBeforePause += (performance.now() - start) / 1000;
    };
    const resume = () => {
      start = performance.now();
      kick();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      kick();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      const was = onScreen;
      onScreen = entry.isIntersecting;
      if (onScreen && !was) resume();
      else if (!onScreen && was) pause();
    });
    io.observe(canvas);

    const onVisibility = () => (document.hidden ? pause() : resume());
    document.addEventListener("visibilitychange", onVisibility);
    const onQuery = () => kick();
    reduceMql.addEventListener("change", onQuery);
    stillMql?.addEventListener("change", onQuery);

    return () => {
      kickRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMql.removeEventListener("change", onQuery);
      stillMql?.removeEventListener("change", onQuery);
    };
  }, [canvasRef, stillQuery, maxDpr, version]);

  useEffect(() => {
    kickRef.current?.();
  }, [redraw]);
}

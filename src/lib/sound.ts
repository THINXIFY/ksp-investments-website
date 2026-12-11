"use client";

import { useCallback } from "react";

/**
 * A UI sound: synthesised with the Web Audio API, so there is no audio file to download and nothing for the
 * Content-Security-Policy to allow. `play` schedules the sound on the shared context at the given volume (0–1).
 */
export interface SoundAsset {
  play: (ctx: AudioContext, volume: number) => void;
}

let shared: AudioContext | null = null;

/** One lazily created context for the whole site. Browsers only allow audio after a user gesture, e.g. a click. */
function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  shared ??= new Ctor();
  if (shared.state === "suspended") void shared.resume();
  return shared;
}

/** Plays a sound; never throws (a sound must not break navigation). */
export function playSound(sound: SoundAsset, volume = 1): void {
  try {
    const ctx = audioContext();
    if (ctx) sound.play(ctx, Math.min(1, Math.max(0, volume)));
  } catch {
    /* audio unavailable: stay silent */
  }
}

/** `const play = useSound(navigateSound); … onClick={() => play()}` */
export function useSound(sound: SoundAsset, { volume = 1 }: { volume?: number } = {}) {
  return useCallback(() => playSound(sound, volume), [sound, volume]);
}

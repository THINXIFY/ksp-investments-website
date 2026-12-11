import type { SoundAsset } from "@/lib/sound";

/**
 * "Navigate": a soft, short glass tick (about 0.12 s). Two sine partials glide gently upwards through a low-pass
 * filter with a fast attack and a smooth exponential release, so it reads as refined rather than a click or beep.
 */
export const navigateSound: SoundAsset = {
  play(ctx, volume) {
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.09 * volume + 0.0001, t + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(3200, t);
    filter.Q.value = 0.7;
    filter.connect(out).connect(ctx.destination);

    for (const [from, to, level] of [
      [740, 988, 1],
      [1480, 1976, 0.22],
    ] as const) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(to, t + 0.06);
      g.gain.value = level;
      osc.connect(g).connect(filter);
      osc.start(t);
      osc.stop(t + 0.15);
    }
  },
};

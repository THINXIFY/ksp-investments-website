const FLUTES = 14;

/** The composition behind the glass: a jade sphere and a tall arch on deep forest, drifting slowly. */
function Scene() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_10%,#0f5a52_0%,#003b37_42%,#0b1a19_100%)]">
      <div className="brand-drift-y absolute left-[38%] top-[16%] aspect-square w-[46%] rounded-full bg-[radial-gradient(circle_at_32%_28%,#e8f6f0_0%,#9fd6c4_14%,#70bba5_32%,#1d6b5f_62%,#003b37_100%)] shadow-[0_0_80px_10px_rgba(112,187,165,0.25)] transition-transform duration-[1.6s] ease-out-expo group-hover:scale-[1.05]" />
      <div className="absolute bottom-[-8%] left-[12%] h-[78%] w-[34%] rounded-t-full border border-[#70bba5]/40 bg-gradient-to-b from-[#70bba5]/25 to-transparent" />
      <div className="brand-drift-x absolute left-[-10%] top-[58%] h-[3px] w-[120%] rotate-[-8deg] bg-gradient-to-r from-transparent via-[#dff3ec]/70 to-transparent blur-[1px]" />
    </div>
  );
}

/**
 * Sculptural emerald fluted-glass artwork. The scene is rendered once per flute and each copy is magnified around
 * its own flute's centre, which is what a ribbed glass panel does to whatever sits behind it. A highlight/shadow
 * pair on each flute gives the glass its relief. Purely decorative.
 */
export function FlutedGlassArt({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden ${className}`}>
      {Array.from({ length: FLUTES }, (_, i) => (
        <div key={i} className="absolute inset-y-0 overflow-hidden" style={{ left: `${(i * 100) / FLUTES}%`, width: `${100 / FLUTES + 0.05}%` }}>
          {/* Copy of the full scene, aligned to the panel, then magnified about this flute's centre. */}
          <div className="absolute inset-y-0" style={{ left: `${-i * 100}%`, width: `${FLUTES * 100}%`, transform: "scaleX(1.32)", transformOrigin: `${((i + 0.5) * 100) / FLUTES}% 50%` }}>
            <Scene />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.28)_0%,rgba(255,255,255,0.10)_22%,rgba(255,255,255,0.02)_48%,rgba(0,0,0,0.18)_86%,rgba(0,0,0,0.35)_100%)]" />
        </div>
      ))}
      {/* Glass sheen and grain. */}
      <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(255,255,255,0.10),transparent_35%,transparent_65%,rgba(0,0,0,0.35))]" />
    </div>
  );
}

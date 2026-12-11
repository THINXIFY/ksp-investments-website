/**
 * Porcelain / silver-green surface with overlapping brushed-metal forms over a fine-line pattern. SVG only; the
 * forms shift slightly when the parent `group` is hovered. Purely decorative.
 */
export function MetallicFormsArt({ className = "" }: { className?: string }) {
  const lines = Array.from({ length: 34 }, (_, i) => i);
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden bg-[linear-gradient(160deg,#fbfbfb_0%,#eef2f0_45%,#dfe7e3_100%)] ${className}`}>
      <svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="mf-silver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.35" stopColor="#d9dedc" />
            <stop offset="0.55" stopColor="#a3a3a3" />
            <stop offset="0.75" stopColor="#e9eeec" />
            <stop offset="1" stopColor="#b9c4c0" />
          </linearGradient>
          <linearGradient id="mf-sage" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#334340" />
            <stop offset="0.4" stopColor="#70bba5" />
            <stop offset="0.62" stopColor="#d8efe7" />
            <stop offset="1" stopColor="#5f8c80" />
          </linearGradient>
          <linearGradient id="mf-ring" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#a3a3a3" />
            <stop offset="0.5" stopColor="#ffffff" />
            <stop offset="1" stopColor="#8a9792" />
          </linearGradient>
          <pattern id="mf-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#334340" strokeOpacity="0.16" strokeWidth="0.6" />
          </pattern>
        </defs>

        {/* Fine concentric line field. */}
        <g fill="none" stroke="#334340" strokeOpacity="0.14" strokeWidth="0.6">
          {lines.map((i) => (
            <circle key={i} cx="330" cy="80" r={20 + i * 12} />
          ))}
        </g>

        <g className="transition-transform duration-[1.2s] ease-out-expo group-hover:-translate-x-2 group-hover:translate-y-1">
          <circle cx="150" cy="190" r="112" fill="url(#mf-silver)" />
          <circle cx="150" cy="190" r="112" fill="url(#mf-hatch)" />
        </g>
        <g className="transition-transform duration-[1.2s] ease-out-expo group-hover:translate-x-3 group-hover:-translate-y-1.5">
          <rect x="190" y="70" width="96" height="300" rx="48" transform="rotate(28 238 220)" fill="url(#mf-sage)" opacity="0.92" />
        </g>
        <g className="transition-transform duration-[1.2s] ease-out-expo group-hover:translate-x-1 group-hover:translate-y-2">
          <circle cx="262" cy="262" r="58" fill="none" stroke="url(#mf-ring)" strokeWidth="14" />
          <circle cx="262" cy="262" r="58" fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1" />
        </g>
      </svg>
      {/* Lower fade so the copy sits on a calm surface. */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#eef2f0] via-[#eef2f0]/85 to-transparent" />
    </div>
  );
}

/** Vinyle, trame et motifs imprimés de l'affiche. */
export function PosterArt() {
  return (
    <div aria-hidden className="poster-art">
      <svg width="0" height="0" className="absolute">
        <defs>
          <g id="arr-disc">
            <circle r="199" fill="#160d25" />
            {Array.from({ length: 28 }, (_, i) => (
              <circle key={i} r={73 + 4.4 * i} fill="none" stroke="#493661" strokeWidth={i % 6 ? 0.9 : 2} />
            ))}
            <path d="M0 0 -72 -180A194 194 0 0 1 -14 -194ZM0 0 72 180A194 194 0 0 1 14 194Z" fill="#ae90ec" opacity=".18" />
            <circle r="67" fill="#ad84ff" /><circle r="56" fill="#d7ff69" /><circle r="10" fill="#160d25" />
          </g>
          <pattern id="arr-dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle r="2.3" cx="5" cy="5" fill="#35156d" /></pattern>
        </defs>
      </svg>
      {["left", "right"].map(side => (
        <svg key={side} className={`record record-${side}`} viewBox="-200 -200 400 400"><use href="#arr-disc" /></svg>
      ))}
      <svg viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <path fill="url(#arr-dots)" opacity=".47" d="M0 0H620L0 472ZM1400 900H755L1400 306Z"/>
        <path fill="none" stroke="#cbadff" strokeWidth="5" d="M-10 635Q380 200 240 439T372 299M1180 38Q1000 400 1260 227T1160 414" />
      </svg>
      <div className="fx-grain size-full" />
    </div>
  );
}

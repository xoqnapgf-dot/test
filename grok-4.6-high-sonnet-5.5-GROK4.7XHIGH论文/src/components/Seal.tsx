export function Seal({ size = 84, className = "" }: { size?: number; className?: string }) {
  const font = "NotoSerifSC-Sub, 'Songti SC', 'STSong', serif";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="《判断与认同》印"
    >
      <defs>
        <filter id="seal-rough" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.8" />
        </filter>
      </defs>
      <g filter="url(#seal-rough)" transform="rotate(-3 50 50)">
        <rect x="6" y="6" width="88" height="88" rx="4" fill="#b33a2e" />
        <rect x="11.5" y="11.5" width="77" height="77" fill="none" stroke="#f6f1e6" strokeWidth="1.5" opacity="0.8" />
        {[
          ["判", 31, 45],
          ["断", 69, 45],
          ["认", 31, 82],
          ["同", 69, 82],
        ].map(([c, x, y]) => (
          <text
            key={c as string}
            x={x as number}
            y={y as number}
            textAnchor="middle"
            fontSize="33"
            fontWeight="700"
            fill="#f6f1e6"
            style={{ fontFamily: font }}
          >
            {c}
          </text>
        ))}
      </g>
    </svg>
  );
}

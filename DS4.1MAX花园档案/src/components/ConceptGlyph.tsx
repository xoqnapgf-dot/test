import type { ConceptVisual } from "../data/archive";

type ConceptGlyphProps = {
  visual: ConceptVisual;
  large?: boolean;
};

export function ConceptGlyph({ visual, large = false }: ConceptGlyphProps) {
  if (visual === "ladder") {
    return (
      <div className={`glyph glyph--ladder ${large ? "is-large" : ""}`} aria-hidden="true">
        <svg viewBox="0 0 320 200" className="cg-ladder">
          <defs>
            <linearGradient id="ladderGold" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#8e7548" stopOpacity="0.16" />
              <stop offset="0.55" stopColor="#c9ab73" stopOpacity="0.9" />
              <stop offset="1" stopColor="#f3e4c0" stopOpacity="0.25" />
            </linearGradient>
          </defs>
          {Array.from({ length: 14 }).map((_, index) => {
            const y = 184 - index * 11.5;
            const width = 55 + index * 14;
            return (
              <line
                key={index}
                x1={300 - width}
                y1={y}
                x2={300 - index * 2.2}
                y2={y}
                stroke="url(#ladderGold)"
                strokeWidth={index === 13 ? 1.6 : 0.7}
                opacity={0.28 + index * 0.044}
                className={index === 12 ? "cg-lift" : undefined}
              />
            );
          })}
          <path
            d="M50 176 C 100 155, 90 125, 152 112 S 230 82, 272 34"
            fill="none"
            stroke="rgba(201,171,115,.42)"
            strokeWidth="0.8"
            strokeDasharray="2 5"
          />
          <circle cx="272" cy="34" r="2.5" fill="#e6d2a6" />
          <text x="30" y="180" fill="rgba(219,214,197,.55)" style={{ fontFamily: "var(--mono)", fontSize: 6, letterSpacing: 1 }}>
            ℵ₀
          </text>
          <text x="170" y="109" fill="rgba(219,214,197,.42)" style={{ fontFamily: "var(--mono)", fontSize: 6, letterSpacing: 1 }}>
            ω / β
          </text>
          <text x="256" y="26" fill="#c9ab73" style={{ fontFamily: "var(--mono)", fontSize: 6, letterSpacing: 1 }}>
            ℵ₁?
          </text>
          <text x="16" y="28" fill="rgba(201,171,115,.32)" style={{ fontFamily: "var(--serif)", fontSize: 22, fontStyle: "italic" }}>
            ∞
          </text>
        </svg>
      </div>
    );
  }

  if (visual === "diagonal") {
    const rows = ["0.5282828", "0.2838382", "0.2838838", "0.3828282", "0.4382828", "0.5926366", "0.4727161"];
    return (
      <div className={`glyph glyph--diagonal ${large ? "is-large" : ""}`} aria-hidden="true">
        <svg viewBox="0 0 320 200" className="cg-diagonal">
          <text x="24" y="21" fill="rgba(233,228,214,.28)" style={{ fontFamily: "var(--mono)", fontSize: 5.5, letterSpacing: 1.4 }}>
            REAL / (0,1)
          </text>
          <text x="273" y="21" fill="rgba(233,228,214,.28)" style={{ fontFamily: "var(--mono)", fontSize: 5.5, letterSpacing: 1.4 }}>
            DIAG.
          </text>
          {rows.map((row, rowIndex) => {
            const y = 38 + rowIndex * 19;
            return (
              <g key={row}>
                <text x="18" y={y} fill="rgba(233,228,214,.22)" style={{ fontFamily: "var(--mono)", fontSize: 6 }}>
                  {`r${rowIndex + 1}`}
                </text>
                <text x="49" y={y} fill="rgba(233,228,214,.55)" style={{ fontFamily: "var(--mono)", fontSize: 8.5, letterSpacing: 2.1 }}>
                  {row}
                </text>
                {row.split("").map((digit, digitIndex) => {
                  const isDiagonal = digitIndex === rowIndex + 1;
                  if (!isDiagonal) return null;
                  return (
                    <g key={digitIndex}>
                      <rect x={46 + digitIndex * 10.6} y={y - 11} width="10" height="15" fill="rgba(201,171,115,.16)" />
                      <text x={47.7 + digitIndex * 10.6} y={y} fill="#e6d2a6" style={{ fontFamily: "var(--mono)", fontSize: 8.5 }}>
                        {digit}
                      </text>
                      <line x1={46 + digitIndex * 10.6} y1={y + 2} x2={56 + digitIndex * 10.6} y2={y + 2} stroke="rgba(201,171,115,.7)" strokeWidth="0.7" />
                    </g>
                  );
                })}
              </g>
            );
          })}
          <line x1="190" y1="196" x2="304" y2="196" stroke="rgba(233,228,214,.14)" strokeWidth="0.6" />
          <text x="190" y="187" fill="#c9ab73" style={{ fontFamily: "var(--mono)", fontSize: 6, letterSpacing: 1.3 }}>
            NEW: 0.6949972…
          </text>
        </svg>
      </div>
    );
  }

  if (visual === "wall") {
    return (
      <div className={`glyph glyph--wall ${large ? "is-large" : ""}`} aria-hidden="true">
        <svg viewBox="0 0 320 200" className="cg-wall">
          {Array.from({ length: 16 }).map((_, index) => {
            const height = 25 + ((index * 37) % 105);
            return (
              <rect
                key={index}
                x={16 + index * 18.5}
                y={172 - height}
                width="9"
                height={height}
                fill="rgba(233,228,214,.05)"
                stroke="rgba(233,228,214,.17)"
                strokeWidth="0.5"
              />
            );
          })}
          <line x1="10" y1="66" x2="310" y2="66" stroke="#8fa5b8" strokeWidth="1" />
          <line x1="10" y1="61" x2="310" y2="61" stroke="rgba(143,165,184,.23)" strokeWidth="0.6" strokeDasharray="2 4" />
          <text x="12" y="50" fill="#aabdcb" style={{ fontFamily: "var(--mono)", fontSize: 6, letterSpacing: 1.4 }}>
            INACCESSIBLE / 不可由下而上抵达
          </text>
          <text x="238" y="90" fill="rgba(233,228,214,.33)" style={{ fontFamily: "var(--mono)", fontSize: 5.5 }}>
            ZFC ≠ EXISTENCE
          </text>
          <path d="M261 168 C 250 138, 260 110, 250 74" fill="none" stroke="rgba(201,171,115,.45)" strokeWidth="0.7" strokeDasharray="2 4" />
          <circle cx="250" cy="70" r="2" fill="#c9ab73" />
        </svg>
      </div>
    );
  }

  if (visual === "mirror") {
    return (
      <div className={`glyph glyph--mirror ${large ? "is-large" : ""}`} aria-hidden="true">
        <div className="cg-mirror">
          <div className="cg-mirror-side">
            <span>V</span>
            <small>SPACE OF SETS</small>
          </div>
          <div className="cg-mirror-axis">
            <i />
            <em>∩</em>
            <i />
          </div>
          <div className="cg-mirror-side is-mirror">
            <span>V</span>
            <small>ANTI-SPACE</small>
          </div>
        </div>
        <span className="cg-mirror-label">MIRRORED AT ONE LOGICAL SYNTAX POINT</span>
      </div>
    );
  }

  if (visual === "cube") {
    return (
      <div className={`glyph glyph--cube ${large ? "is-large" : ""}`} aria-hidden="true">
        <div className="cg-cube-stage">
          <div className="cg-cube">
            <span className="face front" />
            <span className="face back" />
            <span className="face right" />
            <span className="face left" />
            <span className="face top" />
            <span className="face bottom" />
          </div>
          <div className="cg-cube-shadow" />
        </div>
        <span className="cg-cube-caption">A WEAPONIZED ERROR</span>
      </div>
    );
  }

  return (
    <div className={`glyph glyph--bloom ${large ? "is-large" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 320 200" className="cg-bloom">
        <g className="cg-bloom-rotate">
          {Array.from({ length: 18 }).map((_, index) => {
            const angle = (360 / 18) * index;
            return (
              <ellipse
                key={index}
                cx="160"
                cy="100"
                rx="8"
                ry="57"
                fill="none"
                stroke="rgba(201,171,115,.23)"
                strokeWidth="0.55"
                transform={`rotate(${angle} 160 100)`}
              />
            );
          })}
          {[18, 31, 47, 66, 83].map((radius) => (
            <circle
              key={radius}
              cx="160"
              cy="100"
              r={radius}
              fill="none"
              stroke="rgba(201,171,115,.3)"
              strokeWidth="0.5"
              strokeDasharray={radius % 2 ? "1 4" : undefined}
            />
          ))}
        </g>
        <circle cx="160" cy="100" r="4.5" fill="#e6d2a6" />
        <circle cx="160" cy="100" r="15" fill="none" stroke="rgba(230,210,166,.32)" strokeDasharray="1 4" />
        <text x="160" y="188" textAnchor="middle" fill="rgba(233,228,214,.28)" style={{ fontFamily: "var(--mono)", fontSize: 6, letterSpacing: 2 }}>
          FINAL FERTILITY / ∞
        </text>
      </svg>
    </div>
  );
}

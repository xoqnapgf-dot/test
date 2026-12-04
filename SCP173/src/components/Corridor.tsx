import { memo } from "react";

const L = 0,
  R = 1600,
  T = 0,
  B = 900;
const FL = 660,
  FR = 940,
  FT = 372,
  FB = 566;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const K = 3.4;
const persp = (d: number) => (1 - 1 / (1 + K * d)) / (1 - 1 / (1 + K));

/** 某一深度处的走廊截面矩形 */
function rectAt(u: number) {
  return {
    l: lerp(L, FL, u),
    r: lerp(R, FR, u),
    t: lerp(T, FT, u),
    b: lerp(B, FB, u),
  };
}

const DEPTHS = Array.from({ length: 10 }, (_, i) => persp(i / 9));

/**
 * 程序化生成的单点透视混凝土走廊。
 * 所有接缝、灯具、墙板均由深度函数计算得出。
 */
function CorridorBase({ lights = 1 }: { lights?: number }) {
  const segs = DEPTHS.map(rectAt);

  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="cWallL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0a0a09" />
          <stop offset="60%" stopColor="#201e19" />
          <stop offset="100%" stopColor="#2b2823" />
        </linearGradient>
        <linearGradient id="cWallR" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#080807" />
          <stop offset="60%" stopColor="#1b1915" />
          <stop offset="100%" stopColor="#262420" />
        </linearGradient>
        <linearGradient id="cFloor" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#060605" />
          <stop offset="70%" stopColor="#181713" />
          <stop offset="100%" stopColor="#22201b" />
        </linearGradient>
        <linearGradient id="cCeil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050504" />
          <stop offset="100%" stopColor="#1a1915" />
        </linearGradient>
        <radialGradient id="cLamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ffe6bd" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffbe74" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cDoor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141310" />
          <stop offset="100%" stopColor="#090908" />
        </linearGradient>
        <filter id="cTex" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="4" seed="9" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.5 0 0 0 0 0.48 0 0 0 0 0.44 0 0 0 0.26 0" />
        </filter>
        <filter id="cGlow"><feGaussianBlur stdDeviation="26" /></filter>
        <filter id="cGlowS"><feGaussianBlur stdDeviation="8" /></filter>
      </defs>

      {/* 四面 */}
      <polygon points={`${L},${T} ${FL},${FT} ${FL},${FB} ${L},${B}`} fill="url(#cWallL)" />
      <polygon points={`${R},${T} ${FR},${FT} ${FR},${FB} ${R},${B}`} fill="url(#cWallR)" />
      <polygon points={`${L},${T} ${FL},${FT} ${FR},${FT} ${R},${T}`} fill="url(#cCeil)" />
      <polygon points={`${L},${B} ${FL},${FB} ${FR},${FB} ${R},${B}`} fill="url(#cFloor)" />

      {/* 尽头的门 */}
      <rect x={FL} y={FT} width={FR - FL} height={FB - FT} fill="url(#cDoor)" />
      <rect x={FL + 18} y={FT + 14} width={FR - FL - 36} height={FB - FT - 28} fill="none" stroke="#3a372f" strokeWidth="2" opacity="0.8" />
      <rect x={FL + 46} y={FT + 34} width={FR - FL - 92} height="34" fill="#0a0a09" stroke="#2b2925" />
      <rect x={FL + 52} y={FT + 40} width={FR - FL - 104} height="22" fill="#7fa8c9" opacity="0.06" />
      <circle cx={FR - 34} cy={(FT + FB) / 2} r="5" fill="#8d1f14" opacity="0.7">
        <animate attributeName="opacity" values="0.7;0.15;0.7" dur="3.4s" repeatCount="indefinite" />
      </circle>

      {/* 墙面纵向接缝 */}
      <g stroke="#000" strokeOpacity="0.5" strokeWidth="1.6">
        {segs.map((s, i) => (
          <g key={i}>
            <line x1={s.l} y1={s.t} x2={s.l} y2={s.b} />
            <line x1={s.r} y1={s.t} x2={s.r} y2={s.b} />
          </g>
        ))}
      </g>
      <g stroke="#fff" strokeOpacity="0.05" strokeWidth="1">
        {segs.map((s, i) => (
          <g key={i}>
            <line x1={s.l + 2} y1={s.t} x2={s.l + 2} y2={s.b} />
            <line x1={s.r - 2} y1={s.t} x2={s.r - 2} y2={s.b} />
          </g>
        ))}
      </g>

      {/* 地面 / 天花板横缝 */}
      <g stroke="#000" strokeOpacity="0.45" strokeWidth="1.6">
        {segs.map((s, i) => (
          <g key={i}>
            <line x1={s.l} y1={s.b} x2={s.r} y2={s.b} />
            <line x1={s.l} y1={s.t} x2={s.r} y2={s.t} />
          </g>
        ))}
      </g>

      {/* 墙面水平腰线（透视汇聚） */}
      <g stroke="#000" strokeOpacity="0.35" strokeWidth="2">
        <line x1={L} y1={B * 0.32} x2={FL} y2={lerp(B * 0.32, FT + (FB - FT) * 0.3, 1)} />
        <line x1={R} y1={B * 0.32} x2={FR} y2={lerp(B * 0.32, FT + (FB - FT) * 0.3, 1)} />
      </g>

      {/* 顶灯 */}
      <g opacity={lights}>
        {segs.slice(0, 6).map((s, i) => {
          const s2 = segs[i + 1];
          if (!s2) return null;
          const c1 = (s.l + s.r) / 2;
          const c2 = (s2.l + s2.r) / 2;
          const w1 = (s.r - s.l) * 0.085;
          const w2 = (s2.r - s2.l) * 0.085;
          const op = 0.9 - i * 0.07;
          return (
            <g key={i}>
              <polygon
                points={`${c1 - w1},${s.t} ${c1 + w1},${s.t} ${c2 + w2},${s2.t} ${c2 - w2},${s2.t}`}
                fill="#ffe9c6"
                opacity={op}
                style={{ animation: `softFlicker ${2.4 + i * 0.7}s ${-i * 0.9}s infinite ease-in-out` }}
              />
              <ellipse
                cx={(c1 + c2) / 2}
                cy={(s.t + s2.t) / 2 + 10}
                rx={(w1 + w2) * 1.9}
                ry={(w1 + w2) * 0.8}
                fill="url(#cLamp)"
                opacity={op * 0.55}
                filter="url(#cGlowS)"
              />
            </g>
          );
        })}
      </g>

      {/* 地面反射光带 */}
      <g opacity={lights * 0.5}>
        {segs.slice(0, 6).map((s, i) => {
          const s2 = segs[i + 1];
          if (!s2) return null;
          const c1 = (s.l + s.r) / 2;
          const c2 = (s2.l + s2.r) / 2;
          const w1 = (s.r - s.l) * 0.13;
          const w2 = (s2.r - s2.l) * 0.13;
          return (
            <polygon
              key={i}
              points={`${c1 - w1},${s.b} ${c1 + w1},${s.b} ${c2 + w2},${s2.b} ${c2 - w2},${s2.b}`}
              fill="#ffd9a3"
              opacity={0.1 - i * 0.012}
              filter="url(#cGlow)"
            />
          );
        })}
      </g>

      {/* 墙上的管线与标识 */}
      <g opacity="0.55">
        <polyline points={`${L},${B * 0.2} ${FL},${FT + 40}`} stroke="#2f2c26" strokeWidth="9" fill="none" />
        <polyline points={`${L},${B * 0.2} ${FL},${FT + 40}`} stroke="#4a463c" strokeWidth="2" fill="none" />
        <polyline points={`${R},${B * 0.22} ${FR},${FT + 46}`} stroke="#2a2822" strokeWidth="7" fill="none" />
      </g>
      <g opacity="0.6">
        <polygon points="120,300 300,352 300,430 120,398" fill="#171612" stroke="#000" />
        <text x="150" y="382" fill="#8d1f14" fontFamily="monospace" fontSize="38" opacity="0.85" transform="skewY(16)">
          231
        </text>
      </g>

      {/* 材质噪声 */}
      <rect width="1600" height="900" filter="url(#cTex)" style={{ mixBlendMode: "overlay" }} opacity="0.7" />
      {/* 纵深压暗 */}
      <radialGradient id="cVig" cx="0.5" cy="0.52" r="0.62">
        <stop offset="40%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.85" />
      </radialGradient>
      <rect width="1600" height="900" fill="url(#cVig)" />
    </svg>
  );
}

export const Corridor = memo(CorridorBase);

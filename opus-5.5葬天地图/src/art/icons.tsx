import { C } from "./prims";
import { rng } from "./gen";

const G = { fill: "none", stroke: C.gold, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** 殿阁 */
export function Palace({ x, y, s = 1, col = C.gold }: { x: number; y: number; s?: number; col?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} pointerEvents="none">
      <path d="M-58 0H58M-50 0V-6H50V0" {...G} stroke={col} strokeWidth="1.6" />
      <path d="M-40 -6V-34M40 -6V-34M-20 -6V-34M20 -6V-34M0 -6V-34" {...G} stroke={col} strokeWidth="1.3" />
      <path d="M-62 -34Q-44 -36 -36 -46H36Q44 -36 62 -34Q40 -40 0 -40Q-40 -40 -62 -34Z" fill={C.ink} stroke={col} strokeWidth="1.6" />
      <path d="M-30 -46V-58H30V-46M-44 -58Q-30 -60 -24 -70H24Q30 -60 44 -58Q24 -63 0 -63Q-24 -63 -44 -58Z" fill={C.ink} stroke={col} strokeWidth="1.5" />
      <path d="M0 -70V-82M-4 -78H4" {...G} stroke={col} strokeWidth="1.4" />
      <path d="M-36 -42H36M-24 -66H24" {...G} stroke={col} strokeWidth="0.7" opacity="0.6" />
    </g>
  );
}

/** 宝塔（小图标） */
export function Pagoda({ x, y, s = 1, tiers = 9, col = C.goldHi }: { x: number; y: number; s?: number; tiers?: number; col?: string }) {
  const parts = [];
  let yy = 0;
  for (let i = 0; i < tiers; i++) {
    const w = 26 - i * (16 / tiers);
    const h = 9;
    parts.push(
      <g key={i}>
        <path d={`M${-w * 0.7} ${yy}V${yy - h * 0.6}H${w * 0.7}V${yy}`} fill={C.ink} stroke={col} strokeWidth="1" />
        <path d={`M${-w - 4} ${yy - h * 0.6}Q${-w * 0.6} ${yy - h * 0.7} ${-w * 0.5} ${yy - h}H${w * 0.5}Q${w * 0.6} ${yy - h * 0.7} ${w + 4} ${yy - h * 0.6}Z`} fill={C.ink} stroke={col} strokeWidth="1.1" />
      </g>
    );
    yy -= h;
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} pointerEvents="none">
      <path d="M-34 0H34" stroke={col} strokeWidth="1.5" />
      {parts}
      <path d={`M0 ${yy}V${yy - 18}M-3 ${yy - 6}H3M-2 ${yy - 11}H2`} stroke={col} strokeWidth="1.2" />
    </g>
  );
}

/** 屋舍 */
export function House({ x, y, s = 1, col = C.gold, fillOp = 0.85 }: { x: number; y: number; s?: number; col?: string; fillOp?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} pointerEvents="none">
      <path d="M-16 0V-14H16V0Z" fill={C.ink} fillOpacity={fillOp} stroke={col} strokeWidth="1.2" />
      <path d="M-22 -13Q-12 -15 -8 -24H8Q12 -15 22 -13Q12 -17 0 -17Q-12 -17 -22 -13Z" fill={C.ink} stroke={col} strokeWidth="1.3" />
      <path d="M-4 0V-8H4V0M8 -10H12V-6H8Z" fill="none" stroke={col} strokeWidth="0.9" />
    </g>
  );
}

/** 树 */
export function Tree({ x, y, s = 1, seed = 1 }: { x: number; y: number; s?: number; seed?: number }) {
  const R = rng(seed);
  const h = 18 + R() * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} pointerEvents="none">
      <path d={`M0 0V${-h}`} stroke={C.goldMid} strokeWidth="1.2" />
      <path d={`M-9 ${-h * 0.35}L0 ${-h * 0.62}L9 ${-h * 0.35}M-7 ${-h * 0.6}L0 ${-h * 0.85}L7 ${-h * 0.6}M-5 ${-h * 0.82}L0 ${-h - 4}L5 ${-h * 0.82}`} fill="none" stroke={C.jadeHi} strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  );
}

/** 轮回之螺 */
export function Spiral({ x, y, r = 50, turns = 4, col = C.gold }: { x: number; y: number; r?: number; turns?: number; col?: string }) {
  let d = "";
  const N = turns * 60;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = t * turns * Math.PI * 2, rr = r * t;
    d += (i ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr * 0.62).toFixed(1);
  }
  return (
    <g pointerEvents="none">
      <path d={d} fill="none" stroke={col} strokeWidth="1.4" className="spin-dash" strokeDasharray="5 5" />
      <circle cx={x} cy={y} r={4} fill={C.goldHi} />
    </g>
  );
}

/** 决斗台（阵纹圆坛） */
export function Arena({ x, y, r = 60 }: { x: number; y: number; r?: number }) {
  const rays = Array.from({ length: 16 }, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <ellipse rx={r * 1.5} ry={r * 0.62} fill="url(#g-glow)" />
      <ellipse rx={r} ry={r * 0.42} fill={C.ink} fillOpacity="0.7" stroke={C.goldHi} strokeWidth="1.8" />
      <ellipse rx={r * 0.78} ry={r * 0.32} fill="none" stroke={C.gold} strokeWidth="1" strokeDasharray="3 4" className="spin-dash" />
      <ellipse rx={r * 0.5} ry={r * 0.2} fill="none" stroke={C.gold} strokeWidth="1" />
      {rays.map((i) => {
        const a = (i / 16) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * r * 0.5} y1={Math.sin(a) * r * 0.2} x2={Math.cos(a) * r * 0.78} y2={Math.sin(a) * r * 0.32} stroke={C.goldMid} strokeWidth="0.8" />;
      })}
      <path d={`M${-r} 0V${r * 0.2}Q0 ${r * 0.72} ${r} ${r * 0.2}V0`} fill="none" stroke={C.gold} strokeWidth="1.3" />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
        const px = Math.cos(a) * r * 1.35, py = Math.sin(a) * r * 0.6 - 10;
        return (
          <g key={i}>
            <line x1={px} y1={py} x2={0} y2={-r * 1.1} stroke={C.goldDim} strokeWidth="0.7" strokeDasharray="2 4" />
            <path d={`M${px} ${py + 8}L${px + 5} ${py}L${px} ${py - 8}L${px - 5} ${py}Z`} fill={C.ink} stroke={C.goldHi} strokeWidth="1.1" />
          </g>
        );
      })}
    </g>
  );
}

/** 遗迹：断柱与坑 */
export function Ruins({ x, y, s = 1, seed = 4, col = C.cinHi }: { x: number; y: number; s?: number; seed?: number; col?: string }) {
  const R = rng(seed);
  const cols = Array.from({ length: 5 }, (_, i) => ({ dx: (i - 2) * 16 + R() * 6, h: 10 + R() * 26 }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} pointerEvents="none">
      <ellipse cx={0} cy={6} rx={56} ry={12} fill="none" stroke={col} strokeWidth="1" strokeDasharray="4 3" opacity="0.8" />
      {cols.map((c, i) => (
        <path key={i} d={`M${c.dx - 4} 4V${-c.h}L${c.dx - 1} ${-c.h - 4}L${c.dx + 2} ${-c.h + 1}L${c.dx + 4} ${-c.h - 2}V4`} fill={C.ink} stroke={col} strokeWidth="1.2" strokeLinejoin="round" />
      ))}
      <path d="M-40 10l8 -4l6 5M26 9l9 -5l6 6" fill="none" stroke={col} strokeWidth="1" />
    </g>
  );
}

/** 封印阵 */
export function SealSigil({ x, y, r = 70 }: { x: number; y: number; r?: number }) {
  const pts = Array.from({ length: 8 }, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <circle r={r * 1.6} fill="url(#g-glow-cin)" />
      <circle r={r} fill="none" stroke={C.cinHi} strokeWidth="2" />
      <circle r={r * 0.86} fill="none" stroke={C.cinHi} strokeWidth="0.8" strokeDasharray="2 5" className="spin-dash" />
      <path d={Array.from({ length: 8 }, (_, i) => { const a = (i * 3 * Math.PI) / 4 - Math.PI / 2; return `${i ? "L" : "M"}${(Math.cos(a) * r * 0.86).toFixed(1)} ${(Math.sin(a) * r * 0.86).toFixed(1)}`; }).join("") + "Z"} fill="none" stroke={C.cin} strokeWidth="1.4" />
      {pts.map((i) => {
        const a = (i / 8) * Math.PI * 2;
        const px = Math.cos(a) * (r + 22), py = Math.sin(a) * (r + 22);
        return <rect key={i} x={px - 5} y={py - 11} width={10} height={22} fill={C.ink} stroke={C.cinHi} strokeWidth="1" transform={`rotate(${(a * 180) / Math.PI + 90} ${px} ${py})`} />;
      })}
      <text y={12} fontSize={r * 0.5} textAnchor="middle" fill={C.cinHi} className="f-brush">封</text>
    </g>
  );
}

/** 王座 · 殇 */
export function Throne({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} pointerEvents="none">
      <circle cy={-40} r={70} fill="url(#g-glow-cin)" />
      <path d="M-40 0H40L34 -10H-34Z" fill={C.ink} stroke={C.cinHi} strokeWidth="1.4" />
      <path d="M-26 -10V-62Q-26 -78 -14 -84L0 -96L14 -84Q26 -78 26 -62V-10" fill={C.ink} stroke={C.cinHi} strokeWidth="1.6" />
      <path d="M-34 -10V-34H-26M34 -10V-34H26" fill="none" stroke={C.cinHi} strokeWidth="1.4" />
      <path d="M-14 -24H14M-14 -40H14M0 -24V-70" stroke={C.cin} strokeWidth="1" />
      <text y={-48} fontSize="22" textAnchor="middle" fill={C.cinHi} className="f-brush" stroke={C.ink} strokeWidth="3" paintOrder="stroke">殇</text>
    </g>
  );
}

/** 一方世界（小球） */
export function World({ x, y, r, kind = 0, seed = 1 }: { x: number; y: number; r: number; kind?: number; seed?: number }) {
  const R = rng(seed);
  if (kind === 1) {
    // 破碎
    const segs = 5 + Math.floor(R() * 3);
    const arr = [];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2 + R() * 0.3, a1 = a0 + (Math.PI * 2) / segs - 0.35;
      const off = 2 + R() * r * 0.25;
      const am = (a0 + a1) / 2, ox = Math.cos(am) * off, oy = Math.sin(am) * off;
      arr.push(
        <path key={i} d={`M${x + ox} ${y + oy}L${x + ox + Math.cos(a0) * r} ${y + oy + Math.sin(a0) * r}A${r} ${r} 0 0 1 ${x + ox + Math.cos(a1) * r} ${y + oy + Math.sin(a1) * r}Z`} fill={C.cinDim} fillOpacity="0.5" stroke={C.cinHi} strokeWidth="0.9" />
      );
    }
    return <g pointerEvents="none">{arr}</g>;
  }
  if (kind === 2) {
    // 辉煌
    return (
      <g pointerEvents="none">
        <circle cx={x} cy={y} r={r * 2.6} fill="url(#g-glow)" />
        <circle cx={x} cy={y} r={r} fill={C.ink} stroke={C.goldHi} strokeWidth="1.3" />
        <ellipse cx={x} cy={y} rx={r * 1.8} ry={r * 0.5} fill="none" stroke={C.gold} strokeWidth="0.8" transform={`rotate(${-20 + R() * 40} ${x} ${y})`} />
        <circle cx={x} cy={y} r={r * 0.55} fill="url(#hatch-gold)" />
      </g>
    );
  }
  return (
    <g pointerEvents="none">
      <circle cx={x} cy={y} r={r} fill={C.azure} fillOpacity="0.25" stroke={C.gold} strokeWidth={r > 8 ? 1.1 : 0.8} />
      {r > 6 && <path d={`M${x - r * 0.7} ${y + r * 0.1}Q${x} ${y - r * 0.35} ${x + r * 0.7} ${y + r * 0.1}`} fill="none" stroke={C.goldMid} strokeWidth="0.7" />}
    </g>
  );
}

/** 符箓 */
export function Talisman({ x, y, s = 1, glyph = "符", col = C.goldHi, paper = C.cin }: { x: number; y: number; s?: number; glyph?: string; col?: string; paper?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} pointerEvents="none">
      <rect x={-16} y={-40} width={32} height={80} rx={2} fill={paper} fillOpacity="0.85" stroke={col} strokeWidth="1.2" />
      <rect x={-12} y={-36} width={24} height={72} fill="none" stroke={col} strokeWidth="0.6" opacity="0.7" />
      <text y={-8} fontSize="20" textAnchor="middle" fill={C.moon} className="f-brush">{glyph}</text>
      <path d="M0 6V30M-7 14H7M-5 22L5 26" stroke={C.moon} strokeWidth="1.1" opacity="0.8" />
    </g>
  );
}

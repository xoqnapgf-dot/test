import React from "react";
import { cloudScroll, starField } from "./gen";

/* ═════════ 色谱 · 泥金磁青 ═════════ */
export const C = {
  ink: "#081230",
  ink2: "#0d1a42",
  ink3: "#15265a",
  gold: "#d8b46a",
  goldHi: "#f3dc9f",
  goldMid: "#b8954f",
  goldDim: "#7d6638",
  goldGhost: "#4a4330",
  azure: "#3d6db5",
  azureHi: "#7fa6dc",
  jade: "#3f9184",
  jadeHi: "#7cc6b5",
  cin: "#c9432f",
  cinHi: "#ec7a5f",
  cinDim: "#5a1d17",
  moon: "#ece4cf",
  silk: "#cbbf9f",
  violet: "#6a55a0",
  violetHi: "#a894d8",
  dark: "#2a0d14",
  darkHi: "#8a3a2c",
};

export type Tone = "gold" | "jade" | "azure" | "dark" | "violet" | "cin";
const TONE: Record<Tone, { wash: string; op: number; edge: string; hatch: string }> = {
  gold: { wash: C.gold, op: 0.1, edge: C.gold, hatch: "url(#hatch-gold)" },
  jade: { wash: C.jade, op: 0.2, edge: C.gold, hatch: "url(#hatch-jade)" },
  azure: { wash: C.azure, op: 0.22, edge: C.gold, hatch: "url(#hatch-azure)" },
  dark: { wash: "#3a0e14", op: 0.75, edge: C.cinHi, hatch: "url(#hatch-cin)" },
  violet: { wash: C.violet, op: 0.28, edge: C.violetHi, hatch: "url(#hatch-violet)" },
  cin: { wash: C.cin, op: 0.16, edge: C.cinHi, hatch: "url(#hatch-cin)" },
};

/* ═════════ 上下文 ═════════ */
export interface PlateCtx {
  dive: (id: string) => void;
  spot: (e: React.MouseEvent | React.PointerEvent, n: string, d: string) => void;
  talisman: boolean;
}

/* ═════════ 全局 defs（根 svg 中渲染一次） ═════════ */
export function GlobalDefs() {
  const hatch = (id: string, col: string, op: number, gap = 7, rot = 45, w = 0.8) => (
    <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${rot})`}>
      <line x1="0" y1="0" x2="0" y2={gap} stroke={col} strokeWidth={w} opacity={op} />
    </pattern>
  );
  return (
    <defs>
      {hatch("hatch-gold", C.gold, 0.32)}
      {hatch("hatch-jade", C.jadeHi, 0.3)}
      {hatch("hatch-azure", C.azureHi, 0.3)}
      {hatch("hatch-cin", C.cinHi, 0.32)}
      {hatch("hatch-violet", C.violetHi, 0.32)}
      {hatch("hatch-fine", C.gold, 0.22, 4, -35, 0.6)}
      {hatch("hatch-cross", C.goldDim, 0.4, 9, 20, 0.7)}
      <pattern id="seigaiha" width="28" height="15" patternUnits="userSpaceOnUse">
        <path d="M0 15a14 14 0 0 1 28 0M-14 7.5a14 14 0 0 1 28 0M14 7.5a14 14 0 0 1 28 0" fill="none" stroke={C.gold} strokeWidth="0.8" opacity="0.35" />
        <path d="M5 15a9 9 0 0 1 18 0" fill="none" stroke={C.gold} strokeWidth="0.6" opacity="0.22" />
      </pattern>
      <pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="5" r="0.8" fill={C.gold} opacity="0.35" />
      </pattern>
      <radialGradient id="g-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor={C.goldHi} stopOpacity="0.55" />
        <stop offset="0.45" stopColor={C.gold} stopOpacity="0.16" />
        <stop offset="1" stopColor={C.gold} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="g-glow-cin" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor={C.cinHi} stopOpacity="0.55" />
        <stop offset="1" stopColor={C.cin} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="g-glow-jade" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor={C.jadeHi} stopOpacity="0.4" />
        <stop offset="1" stopColor={C.jade} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="g-glow-violet" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor={C.violetHi} stopOpacity="0.45" />
        <stop offset="1" stopColor={C.violet} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="g-void" cx="50%" cy="50%" r="50%">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#02040d" stopOpacity="0.85" />
      </radialGradient>
      <radialGradient id="g-erode" cx="50%" cy="50%" r="50%">
        <stop offset="0.5" stopColor="#1a0608" stopOpacity="0" />
        <stop offset="0.72" stopColor="#24070a" stopOpacity="0.5" />
        <stop offset="0.86" stopColor="#12040a" stopOpacity="0.35" />
        <stop offset="1" stopColor="#12040a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="g-gold-v" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.goldHi} />
        <stop offset="1" stopColor={C.goldMid} />
      </linearGradient>
      <linearGradient id="g-river" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={C.azureHi} stopOpacity="0.2" />
        <stop offset="0.5" stopColor={C.azureHi} stopOpacity="0.8" />
        <stop offset="1" stopColor={C.azureHi} stopOpacity="0.3" />
      </linearGradient>
      {/* 揭幕遮罩用：柔边圆 */}
      <radialGradient id="g-reveal" cx="50%" cy="50%" r="50%">
        <stop offset="0.72" stopColor="#fff" stopOpacity="1" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <filter id="f-soft" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
  );
}

/* ═════════ 文字 ═════════ */
interface TxtProps {
  x: number; y: number; children: React.ReactNode; size?: number; fill?: string;
  anchor?: "start" | "middle" | "end"; ls?: number; brush?: boolean; weight?: number;
  cls?: string; halo?: number; op?: number; italic?: boolean; vertical?: boolean;
}
export function Txt({ x, y, children, size: size0 = 16, fill = C.silk, anchor = "middle", ls = 0, brush, weight, cls, halo, op, vertical }: TxtProps) {
  // 小字放大：保证全图适配时仍可辨读
  const size = size0 < 26 ? size0 * (1.42 - (size0 / 26) * 0.32) : size0;
  return (
    <text
      x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor}
      letterSpacing={ls || undefined}
      className={`${brush ? "f-brush" : "f-serif"} ${cls ?? ""}`}
      fontWeight={weight}
      stroke={C.ink} strokeWidth={halo ?? Math.max(2, size * 0.16)} strokeLinejoin="round"
      paintOrder="stroke" opacity={op}
      style={vertical ? { writingMode: "vertical-rl" as const } : undefined}
    >
      {children}
    </text>
  );
}

/** 地名大字 + 小注 */
export function Title({ x, y, name, sub, size = 64, fill = C.goldHi, subFill = C.silk, cls }: { x: number; y: number; name: string; sub?: string; size?: number; fill?: string; subFill?: string; cls?: string }) {
  return (
    <g className={`ttl ${cls ?? ""}`} pointerEvents="none">
      <Txt x={x} y={y} size={size} fill={fill} brush ls={size * 0.18}>{name}</Txt>
      {sub && (
        <>
          <line x1={x - size * 1.4} x2={x - size * 0.25 - sub.length * size * 0.11} y1={y + size * 0.5} y2={y + size * 0.5} stroke={C.goldDim} strokeWidth="1" />
          <line x1={x + size * 0.25 + sub.length * size * 0.11} x2={x + size * 1.4} y1={y + size * 0.5} y2={y + size * 0.5} stroke={C.goldDim} strokeWidth="1" />
          <Txt x={x} y={y + size * 0.5 + Math.max(15, size * 0.27) * 0.4} size={Math.max(15, size * 0.27)} fill={subFill} ls={2}>{sub}</Txt>
        </>
      )}
    </g>
  );
}

/* ═════════ 疆域 ═════════ */
export function Land({ d, tone = "gold", hatch = true, sw = 2.2, inner = true, glow }: { d: string; tone?: Tone; hatch?: boolean; sw?: number; inner?: boolean; glow?: boolean }) {
  const t = TONE[tone];
  return (
    <g>
      {glow && <path d={d} fill="none" stroke={t.edge} strokeWidth={sw * 9} opacity="0.07" />}
      <path d={d} fill={t.wash} fillOpacity={t.op} />
      {hatch && <path d={d} fill={t.hatch} />}
      <path d={d} fill="none" stroke={t.edge} strokeWidth={sw * 4} opacity="0.12" />
      <path d={d} fill="none" stroke={t.edge} strokeWidth={sw} strokeLinejoin="round" />
      {inner && <path d={d} fill="none" stroke={t.edge} strokeWidth={sw * 0.45} strokeDasharray="2 6" opacity="0.7" transform="" style={{ vectorEffect: "none" }} />}
    </g>
  );
}

/* ═════════ 可深入之域 ═════════ */
export function Region({ id, d, ctx, children, label }: { id: string; d: string; ctx: PlateCtx; children?: React.ReactNode; label?: string }) {
  return (
    <g
      className="region" data-region={id} role="button" aria-label={label ? `深入${label}` : undefined}
      onClick={(e) => { e.stopPropagation(); ctx.dive(id); }}
    >
      {children}
      <path d={d} className="rg-hi" fill="none" />
      <path d={d} className="rg-hit" fill="transparent" />
    </g>
  );
}

/* ═════════ 注记 ═════════ */
export function Spot({
  x, y, name, note, side = "r", len = 46, ctx, size = 19, col = C.moon, mark = "dia", fine,
}: {
  x: number; y: number; name: string; note?: string; side?: "r" | "l" | "t" | "b"; len?: number; ctx: PlateCtx;
  size?: number; col?: string; mark?: "dia" | "dot" | "ring" | "none"; fine?: boolean;
}) {
  const dx = side === "r" ? 1 : side === "l" ? -1 : 0;
  const dy = side === "b" ? 1 : side === "t" ? -1 : 0;
  const ex = x + dx * len, ey = y + dy * len * 0.7;
  const anchor = side === "r" ? "start" : side === "l" ? "end" : "middle";
  const tx = ex + dx * 8;
  const ty = side === "t" ? ey - 8 - (note ? size * 0.9 : 0) : side === "b" ? ey + size + 2 : ey + size * 0.34;
  return (
    <g className={`spot ${fine ? "fine" : ""}`} onClick={(e) => { e.stopPropagation(); ctx.spot(e, name, note ?? ""); }}>
      <circle cx={x} cy={y} r={size * 1.4} fill="transparent" />
      {mark !== "none" && <line x1={x} y1={y} x2={ex} y2={ey} stroke={C.goldMid} strokeWidth="1" />}
      {mark === "dia" && <path d={`M${x} ${y - 6}L${x + 6} ${y}L${x} ${y + 6}L${x - 6} ${y}Z`} fill={C.ink} stroke={C.goldHi} strokeWidth="1.6" />}
      {mark === "dot" && <circle cx={x} cy={y} r="4.5" fill={C.goldHi} stroke={C.ink} strokeWidth="2" />}
      {mark === "ring" && (<><circle cx={x} cy={y} r="7" fill="none" stroke={C.cinHi} strokeWidth="1.6" /><circle cx={x} cy={y} r="2.6" fill={C.cinHi} /></>)}
      <Txt x={tx} y={ty} size={size} fill={col} anchor={anchor} ls={1.5} weight={600}>{name}</Txt>
      {note && <Txt x={tx} y={ty + size * 0.98} size={Math.max(13, size * 0.68)} fill={C.silk} anchor={anchor} op={0.85}>{note}</Txt>}
      <rect className="spot-hit" x={anchor === "start" ? tx - 4 : anchor === "end" ? tx - name.length * size - 4 : tx - name.length * size * 0.55} y={ty - size} width={name.length * size * 1.1 + 8} height={size * 1.3} fill="transparent" />
    </g>
  );
}

/* ═════════ 印 ═════════ */
export function Seal({ x, y, text, s = 30, col = C.cin }: { x: number; y: number; text: string; s?: number; col?: string }) {
  const chars = text.split("");
  const n = chars.length;
  const h = s * (n > 2 ? 1.6 : n > 1 ? 1.5 : 1);
  return (
    <g pointerEvents="none" transform={`translate(${x} ${y})`}>
      <rect x={-s / 2} y={-h / 2} width={s} height={h} rx={2} fill={col} opacity="0.92" />
      <rect x={-s / 2 + 2.5} y={-h / 2 + 2.5} width={s - 5} height={h - 5} rx={1} fill="none" stroke={C.moon} strokeOpacity="0.55" strokeWidth="1" />
      {chars.map((c, i) => (
        <text key={i} x={0} y={-h / 2 + (h / n) * (i + 0.5) + s * 0.2} fontSize={n > 1 ? s * 0.52 : s * 0.62} textAnchor="middle" fill={C.moon} className="f-brush">{c}</text>
      ))}
    </g>
  );
}

/* ═════════ 云 ═════════ */
export function Clouds({ items, op = 0.75 }: { items: [number, number, number, boolean?][]; op?: number }) {
  return (
    <g pointerEvents="none" opacity={op}>
      {items.map(([x, y, s, fl], i) => (
        <path key={i} d={cloudScroll(x, y, s, fl)} fill={C.ink} fillOpacity="0.55" stroke={C.gold} strokeWidth={1.3} strokeLinejoin="round" />
      ))}
    </g>
  );
}

/* ═════════ 星 ═════════ */
export function Stars({ x, y, w, h, n, seed, col = C.goldHi, twinkle = true }: { x: number; y: number; w: number; h: number; n: number; seed: number; col?: string; twinkle?: boolean }) {
  const s = React.useMemo(() => starField(x, y, w, h, n, seed), [x, y, w, h, n, seed]);
  return (
    <g pointerEvents="none">
      {s.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={col} opacity={p.o} className={twinkle && i % 7 === 0 ? `tw tw${i % 3}` : undefined} />
      ))}
    </g>
  );
}

/* ═════════ 罗盘 ═════════ */
export function Compass({ x, y, r = 46 }: { x: number; y: number; r?: number }) {
  const ticks = Array.from({ length: 24 }, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none" opacity="0.8">
      <circle r={r} fill="none" stroke={C.goldMid} strokeWidth="1" />
      <circle r={r * 0.82} fill="none" stroke={C.goldDim} strokeWidth="0.8" strokeDasharray="1 3" />
      {ticks.map((i) => {
        const a = (i / 24) * Math.PI * 2;
        const l = i % 6 === 0 ? 0.62 : 0.88;
        return <line key={i} x1={Math.cos(a) * r * l} y1={Math.sin(a) * r * l} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke={C.goldMid} strokeWidth={i % 6 === 0 ? 1.4 : 0.7} />;
      })}
      <path d={`M0 ${-r * 0.75}L${r * 0.12} 0L0 ${r * 0.75}L${-r * 0.12} 0Z`} fill={C.gold} opacity="0.8" />
      <path d={`M${-r * 0.75} 0L0 ${r * 0.12}L${r * 0.75} 0L0 ${-r * 0.12}Z`} fill="none" stroke={C.gold} strokeWidth="1" />
      {["北", "东", "南", "西"].map((c, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 2;
        return <text key={c} x={Math.cos(a) * (r + 13)} y={Math.sin(a) * (r + 13) + 5} fontSize="13" textAnchor="middle" fill={C.gold} className="f-serif">{c}</text>;
      })}
    </g>
  );
}

/** 图框（经折式双线 + 角花） */
export function Frame({ W, H, pad = 18 }: { W: number; H: number; pad?: number }) {
  const c = 26;
  const corner = (x: number, y: number, sx: number, sy: number, k: number) => (
    <path key={k} d={`M${x} ${y + sy * c}V${y}H${x + sx * c}M${x + sx * 7} ${y + sy * 7}h${sx * 10}v${sy * 10}h${-sx * 10}Z`} fill="none" stroke={C.gold} strokeWidth="1.3" />
  );
  return (
    <g pointerEvents="none" opacity="0.65">
      <rect x={pad} y={pad} width={W - pad * 2} height={H - pad * 2} fill="none" stroke={C.goldDim} strokeWidth="1" />
      <rect x={pad + 6} y={pad + 6} width={W - pad * 2 - 12} height={H - pad * 2 - 12} fill="none" stroke={C.goldGhost} strokeWidth="0.8" />
      {corner(pad - 4, pad - 4, 1, 1, 1)}
      {corner(W - pad + 4, pad - 4, -1, 1, 2)}
      {corner(pad - 4, H - pad + 4, 1, -1, 3)}
      {corner(W - pad + 4, H - pad + 4, -1, -1, 4)}
    </g>
  );
}

/** 方向指引（通往同级界域） */
export function Portal({ x, y, label, to, ctx, dir = "r" }: { x: number; y: number; label: string; to: string; ctx: PlateCtx; dir?: "l" | "r" | "u" | "d" }) {
  const arrow = { l: "←", r: "→", u: "↑", d: "↓" }[dir];
  const text = dir === "l" || dir === "u" ? `${arrow} ${label}` : `${label} ${arrow}`;
  const w = label.length * 22 + 54;
  return (
    <g className="portal" onClick={(e) => { e.stopPropagation(); ctx.dive(to); }} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-19} width={w} height={36} rx={18} fill={C.ink} fillOpacity="0.7" stroke={C.goldMid} strokeWidth="1" />
      <text x={0} y={6} fontSize="18" fill={C.gold} textAnchor="middle" className="f-serif" letterSpacing="2">{text}</text>
    </g>
  );
}

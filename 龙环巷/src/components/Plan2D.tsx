import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import rough from "roughjs";
import type { Options } from "roughjs/bin/core";
import {
  HOUSE,
  isHorizontal,
  roomArea,
  type FloorData,
  type Furniture,
  type Opening,
  type Room,
  type Vec2,
  type Wall,
} from "@/data/house";

export type PlanMode = "sketch" | "clean";

export interface Plan2DProps {
  floor: FloorData;
  mode: PlanMode;
  hovered?: string | null;
  onHover?: (id: string | null) => void;
  selected?: string | null;
  onSelect?: (id: string | null) => void;
  showInferred?: boolean;
  /** 手稿模式：逐笔绘制动画 */
  animate?: boolean;
  /** 手稿模式：渲染笔记本页眉（Date / Page / 标题 / 页边注） */
  page?: boolean;
  interactive?: boolean;
  className?: string;
}

/* ---------- 常量 ---------- */
const S = 40; // px / m
const VB_CLEAN = { x: -2.4, y: -1.7, w: 13.9, h: 15.9 }; // m
const VB_SKETCH = { x: -2.4, y: -2.5, w: 13.9, h: 16.7 }; // m（页眉需要更多留白）
const VB = VB_CLEAN;
const INK = "#1c1a17";
const INK2 = "#4a453e";
const PAPER = "#f7f3ea";
const BLUE = "#5b6b7a";
const SEAL = "#c8452c";
const GHOST = "#a79f92";

const P = (v: number) => v * S;
const polyStr = (poly: Vec2[]) => poly.map(([x, y]) => `${x},${y}`).join(" ");

const normAngle = (a: number) => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;

/* ------------------------------------------------------------------ */
/* 文字（px 坐标，避免缩放组内的最小字号问题）                              */
/* ------------------------------------------------------------------ */
function Text({
  x,
  y,
  text,
  size = 13,
  vertical,
  fill = INK,
  font = "var(--font-sans)",
  anchor = "middle",
  weight = 400,
  opacity = 1,
  letterSpacing,
  rotate,
  animate,
  delay = 0,
  italic,
}: {
  x: number;
  y: number;
  text: string;
  size?: number;
  vertical?: boolean;
  fill?: string;
  font?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  opacity?: number;
  letterSpacing?: number;
  rotate?: number;
  animate?: boolean;
  delay?: number;
  italic?: boolean;
}) {
  const lines = vertical ? text.replace(/\n/g, "").split("") : text.split("\n");
  const lh = size * (vertical ? 1.05 : 1.25);
  const y0 = y - ((lines.length - 1) * lh) / 2;
  const common = {
    x,
    y: y0,
    fontSize: size,
    textAnchor: anchor,
    dominantBaseline: "central" as const,
    fill,
    style: { fontFamily: font, fontWeight: weight, letterSpacing, fontStyle: italic ? "italic" : undefined, pointerEvents: "none" as const },
    transform: rotate ? `rotate(${rotate} ${x} ${y})` : undefined,
  };
  const content = lines.map((l, i) => (
    <tspan key={i} x={x} y={y0 + i * lh}>
      {l}
    </tspan>
  ));
  if (animate) {
    return (
      <motion.text {...common} initial={{ opacity: 0 }} animate={{ opacity }} transition={{ duration: 0.6, delay }}>
        {content}
      </motion.text>
    );
  }
  return (
    <text {...common} opacity={opacity}>
      {content}
    </text>
  );
}

/* ------------------------------------------------------------------ */
/* 精绘：门窗符号                                                       */
/* ------------------------------------------------------------------ */
function OpeningSymbol({ wall, o }: { wall: Wall; o: Opening }) {
  const horiz = isHorizontal(wall);
  const fixed = horiz ? wall.from[1] : wall.from[0];
  const t = wall.t;
  const pt = (v: number): Vec2 => (horiz ? [v, fixed] : [fixed, v]);
  const [ax, ay] = pt(o.start);
  const [bx, by] = pt(o.end);
  const L = o.end - o.start;
  const cut = <line x1={ax} y1={ay} x2={bx} y2={by} stroke={PAPER} strokeWidth={t + 0.02} strokeLinecap="butt" />;
  const jambs = (
    <>
      <line x1={ax - (horiz ? 0 : t / 2)} y1={ay - (horiz ? t / 2 : 0)} x2={ax + (horiz ? 0 : t / 2)} y2={ay + (horiz ? t / 2 : 0)} stroke={INK} strokeWidth={0.03} />
      <line x1={bx - (horiz ? 0 : t / 2)} y1={by - (horiz ? t / 2 : 0)} x2={bx + (horiz ? 0 : t / 2)} y2={by + (horiz ? t / 2 : 0)} stroke={INK} strokeWidth={0.03} />
    </>
  );

  if (o.kind === "window") {
    const off = t / 2;
    return (
      <g>
        {cut}
        {horiz ? (
          <>
            <line x1={ax} y1={ay - off} x2={bx} y2={by - off} stroke={INK} strokeWidth={0.025} />
            <line x1={ax} y1={ay + off} x2={bx} y2={by + off} stroke={INK} strokeWidth={0.025} />
            <line x1={ax} y1={ay} x2={bx} y2={by} stroke={BLUE} strokeWidth={0.03} />
          </>
        ) : (
          <>
            <line x1={ax - off} y1={ay} x2={bx - off} y2={by} stroke={INK} strokeWidth={0.025} />
            <line x1={ax + off} y1={ay} x2={bx + off} y2={by} stroke={INK} strokeWidth={0.025} />
            <line x1={ax} y1={ay} x2={bx} y2={by} stroke={BLUE} strokeWidth={0.03} />
          </>
        )}
        {jambs}
      </g>
    );
  }

  // 门：铰链 + 门扇 + 开启弧线
  const swing = o.swing ?? 1;
  const leafAngle = horiz ? (swing > 0 ? Math.PI / 2 : -Math.PI / 2) : swing > 0 ? 0 : Math.PI;
  const leaves: { hinge: Vec2; wallAngle: number; len: number }[] = [];
  if (o.kind === "double") {
    leaves.push({ hinge: [ax, ay], wallAngle: horiz ? 0 : Math.PI / 2, len: L / 2 });
    leaves.push({ hinge: [bx, by], wallAngle: horiz ? Math.PI : -Math.PI / 2, len: L / 2 });
  } else {
    leaves.push({ hinge: [ax, ay], wallAngle: horiz ? 0 : Math.PI / 2, len: L });
  }
  const isGlass = o.kind === "glass";
  return (
    <g>
      {cut}
      {isGlass && <line x1={ax} y1={ay} x2={bx} y2={by} stroke={BLUE} strokeWidth={0.03} strokeDasharray="0.12 0.08" />}
      {leaves.map((lf, i) => {
        const [hx, hy] = lf.hinge;
        const tip: Vec2 = [hx + Math.cos(leafAngle) * lf.len, hy + Math.sin(leafAngle) * lf.len];
        const diff = normAngle(lf.wallAngle - leafAngle);
        const pts: string[] = [];
        for (let k = 0; k <= 14; k++) {
          const a = leafAngle + (diff * k) / 14;
          pts.push(`${hx + Math.cos(a) * lf.len},${hy + Math.sin(a) * lf.len}`);
        }
        return (
          <g key={i}>
            <polyline points={pts.join(" ")} fill="none" stroke={INK2} strokeWidth={0.015} strokeDasharray={isGlass ? "0.05 0.05" : undefined} />
            <line x1={hx} y1={hy} x2={tip[0]} y2={tip[1]} stroke={INK} strokeWidth={isGlass ? 0.03 : 0.045} strokeLinecap="round" />
          </g>
        );
      })}
      {jambs}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* 精绘：家具图例（局部坐标，中心为原点，正面 +y）                         */
/* ------------------------------------------------------------------ */
function Symbol({ f, ghost }: { f: Furniture; ghost: boolean }) {
  const { w, d, kind } = f;
  const st = ghost ? GHOST : INK;
  const sw = ghost ? 0.02 : 0.028;
  const fill = ghost ? "rgba(255,255,255,0.45)" : "#fcfaf5";
  const dash = ghost ? "0.1 0.07" : undefined;
  const base = { stroke: st, strokeWidth: sw, strokeDasharray: dash, fill };
  const thin = { stroke: st, strokeWidth: sw * 0.6, fill: "none" as const, strokeDasharray: dash };
  const hw = w / 2;
  const hd = d / 2;

  switch (kind) {
    case "sofa": {
      const n = Math.max(2, Math.round(w / 0.8));
      const innerW = w - 0.4;
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.08} {...base} />
          <rect x={-hw + 0.2} y={-hd + 0.24} width={innerW} height={d - 0.3} rx={0.04} {...thin} />
          {Array.from({ length: n - 1 }, (_, i) => {
            const x = -hw + 0.2 + (innerW * (i + 1)) / n;
            return <line key={i} x1={x} y1={-hd + 0.24} x2={x} y2={hd - 0.06} {...thin} />;
          })}
          <line x1={-hw} y1={-hd + 0.24} x2={hw} y2={-hd + 0.24} {...thin} />
        </g>
      );
    }
    case "table":
    case "coffee":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.04} {...base} />
          <rect x={-hw + 0.08} y={-hd + 0.08} width={w - 0.16} height={d - 0.16} rx={0.02} {...thin} />
        </g>
      );
    case "chair":
      return (
        <g>
          <circle r={0.2} {...base} />
          <path d="M -0.2 0 A 0.2 0.2 0 0 1 0.2 0" fill="none" stroke={st} strokeWidth={0.06} strokeLinecap="round" />
        </g>
      );
    case "desk":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.02} {...base} />
          <rect x={-0.3} y={-hd + 0.1} width={0.6} height={0.05} {...thin} />
          <line x1={0} y1={-hd + 0.15} x2={0} y2={-hd + 0.24} {...thin} />
          <rect x={-0.22} y={hd - 0.3} width={0.44} height={0.14} rx={0.01} {...thin} />
        </g>
      );
    case "tv":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.02} {...base} />
          <line x1={-w * 0.42} y1={hd - 0.1} x2={w * 0.42} y2={hd - 0.1} stroke={st} strokeWidth={0.07} />
        </g>
      );
    case "rug":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} fill="rgba(200,69,44,0.05)" stroke={SEAL} strokeWidth={0.035} strokeDasharray="0.22 0.14" />
          <rect x={-hw + 0.25} y={-hd + 0.25} width={w - 0.5} height={d - 0.5} fill="none" stroke={SEAL} strokeWidth={0.015} strokeDasharray="0.08 0.08" opacity={0.7} />
        </g>
      );
    case "stairs": {
      const n = 15;
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} {...base} />
          {Array.from({ length: n - 1 }, (_, i) => {
            const y = -hd + ((i + 1) * d) / n;
            return <line key={i} x1={-hw} y1={y} x2={hw} y2={y} {...thin} />;
          })}
          <line x1={0} y1={-hd + 0.25} x2={0} y2={hd - 0.35} stroke={st} strokeWidth={0.025} />
          <path d={`M -0.12 ${hd - 0.55} L 0 ${hd - 0.3} L 0.12 ${hd - 0.55}`} fill="none" stroke={st} strokeWidth={0.025} />
        </g>
      );
    }
    case "hatch":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} {...base} />
          <line x1={-hw} y1={-hd} x2={hw} y2={hd} {...thin} />
          <line x1={hw} y1={-hd} x2={-hw} y2={hd} {...thin} />
          <circle r={0.07} fill="none" stroke={st} strokeWidth={0.03} />
        </g>
      );
    case "bed":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.04} {...base} />
          <rect x={-hw + 0.1} y={-hd + 0.1} width={hw - 0.16} height={0.4} rx={0.05} {...thin} />
          <rect x={0.06} y={-hd + 0.1} width={hw - 0.16} height={0.4} rx={0.05} {...thin} />
          <line x1={-hw} y1={-hd + 0.7} x2={hw} y2={-hd + 0.7} {...thin} />
          <path d={`M ${-hw} ${-hd + 0.7} Q ${-hw + 0.2} ${-hd + 0.85} ${-hw + 0.4} ${-hd + 0.7}`} {...thin} />
        </g>
      );
    case "plant":
      return (
        <g>
          <circle r={hw} {...base} />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={0} cy={-hw * 0.45} rx={hw * 0.28} ry={hw * 0.5} transform={`rotate(${a})`} {...thin} />
          ))}
        </g>
      );
    case "counter":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} {...base} />
          <rect x={-hw + 0.3} y={-hd + 0.1} width={0.55} height={d - 0.2} rx={0.06} {...thin} />
          <circle cx={-hw + 0.575} cy={0} r={0.035} {...thin} />
          {[[-0.16, -0.14], [0.16, -0.14], [-0.16, 0.14], [0.16, 0.14]].map(([cx, cy], i) => (
            <circle key={i} cx={hw - 0.55 + cx} cy={cy} r={0.09} {...thin} />
          ))}
        </g>
      );
    case "fridge":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} {...base} />
          <line x1={-hw + 0.08} y1={hd - 0.12} x2={hw - 0.08} y2={hd - 0.12} {...thin} />
        </g>
      );
    case "toilet":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={0.2} rx={0.03} {...base} />
          <ellipse cx={0} cy={hd - 0.24} rx={hw - 0.04} ry={0.22} {...base} />
        </g>
      );
    case "sink":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.04} {...base} />
          <ellipse cx={0} cy={0.02} rx={hw - 0.1} ry={hd - 0.12} {...thin} />
        </g>
      );
    case "bathtub":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} rx={0.1} {...base} />
          <rect x={-hw + 0.08} y={-hd + 0.12} width={w - 0.16} height={d - 0.2} rx={0.18} {...thin} />
          <circle cx={0} cy={-hd + 0.35} r={0.04} {...thin} />
        </g>
      );
    case "shower":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} {...base} />
          <circle r={0.05} {...thin} />
          <line x1={-hw} y1={-hd} x2={hw} y2={hd} {...thin} />
          <line x1={hw} y1={-hd} x2={-hw} y2={hd} {...thin} />
        </g>
      );
    case "bookshelf":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} {...base} />
          {Array.from({ length: 8 }, (_, i) => {
            const x = -hw + ((i + 1) * w) / 9;
            return <line key={i} x1={x} y1={-hd} x2={x} y2={hd} {...thin} />;
          })}
        </g>
      );
    case "wardrobe":
      return (
        <g>
          <rect x={-hw} y={-hd} width={w} height={d} {...base} />
          <line x1={-hw} y1={0} x2={hw} y2={0} {...thin} strokeDasharray="0.06 0.05" />
          <line x1={0} y1={-hd} x2={0} y2={hd} {...thin} />
        </g>
      );
    default:
      return <rect x={-hw} y={-hd} width={w} height={d} {...base} />;
  }
}

/* ------------------------------------------------------------------ */
/* 尺寸标注                                                            */
/* ------------------------------------------------------------------ */
function Dimension({ a, b, offset, label }: { a: Vec2; b: Vec2; offset: number; label: string }) {
  const horiz = a[1] === b[1];
  const [x1, y1] = a;
  const [x2, y2] = b;
  const ox = horiz ? 0 : offset;
  const oy = horiz ? offset : 0;
  const tick = 0.12;
  return (
    <g stroke={BLUE} strokeWidth={0.018} fill="none">
      <line x1={x1} y1={y1} x2={x1 + ox} y2={y1 + oy} strokeDasharray="0.06 0.06" opacity={0.7} />
      <line x1={x2} y1={y2} x2={x2 + ox} y2={y2 + oy} strokeDasharray="0.06 0.06" opacity={0.7} />
      <line x1={x1 + ox} y1={y1 + oy} x2={x2 + ox} y2={y2 + oy} />
      {horiz ? (
        <>
          <line x1={x1 - tick / 2} y1={y1 + oy + tick / 2} x2={x1 + tick / 2} y2={y1 + oy - tick / 2} strokeWidth={0.03} />
          <line x1={x2 - tick / 2} y1={y2 + oy + tick / 2} x2={x2 + tick / 2} y2={y2 + oy - tick / 2} strokeWidth={0.03} />
        </>
      ) : (
        <>
          <line x1={x1 + ox - tick / 2} y1={y1 + tick / 2} x2={x1 + ox + tick / 2} y2={y1 - tick / 2} strokeWidth={0.03} />
          <line x1={x2 + ox - tick / 2} y1={y2 + tick / 2} x2={x2 + ox + tick / 2} y2={y2 - tick / 2} strokeWidth={0.03} />
        </>
      )}
      <title>{label}</title>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* 手稿模式：rough 笔画生成                                              */
/* ------------------------------------------------------------------ */
interface Stroke {
  d: string;
  sw: number;
  dash?: string;
  order: number;
}

function buildSketch(floor: FloorData): Stroke[] {
  const gen = rough.generator();
  const strokes: Stroke[] = [];
  let seed = 11;
  let order = 0;
  const opt = (extra: Partial<Options> = {}): Options => ({
    roughness: 1.5,
    bowing: 1.6,
    stroke: INK,
    strokeWidth: 2.2,
    seed: seed++,
    disableMultiStroke: false,
    ...extra,
  });
  const push = (paths: { d: string; strokeWidth: number }[], dash?: string) => {
    for (const p of paths) strokes.push({ d: p.d, sw: p.strokeWidth, dash, order });
    order++;
  };
  const rect = (x: number, y: number, w: number, h: number, extra: Partial<Options> = {}, dash?: string) =>
    push(gen.toPaths(gen.rectangle(P(x), P(y), P(w), P(h), opt(extra))), dash);
  const poly = (pts: Vec2[], extra: Partial<Options> = {}) =>
    push(gen.toPaths(gen.polygon(pts.map(([x, y]) => [P(x), P(y)] as [number, number]), opt(extra))));
  const circle = (x: number, y: number, dia: number, extra: Partial<Options> = {}) =>
    push(gen.toPaths(gen.circle(P(x), P(y), P(dia), opt(extra))));

  // 外轮廓
  poly(floor.outline, { strokeWidth: 2.6, roughness: 1.8 });
  // 有名字的房间（手稿里画成一个个方框）
  for (const r of floor.rooms) {
    if (!r.sketchName) continue;
    if (r.poly.length === 4) {
      const xs = r.poly.map((p) => p[0]);
      const ys = r.poly.map((p) => p[1]);
      rect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    } else poly(r.poly);
  }
  // 门窗：窗为外凸小方框，大门为墙边方框
  const cx = HOUSE.width / 2;
  const cy = HOUSE.depth / 2;
  for (const w of floor.walls) {
    if (!w.exterior) continue;
    const horiz = isHorizontal(w);
    const fixed = horiz ? w.from[1] : w.from[0];
    const out = horiz ? (fixed < cy ? -1 : 1) : fixed < cx ? -1 : 1;
    for (const o of w.openings ?? []) {
      const L = o.end - o.start;
      if (o.kind === "window") {
        const depth = 0.32;
        if (horiz) rect(o.start, out < 0 ? fixed - depth : fixed, L, depth, { roughness: 1.2, strokeWidth: 2 });
        else rect(out < 0 ? fixed - depth : fixed, o.start, depth, L, { roughness: 1.2, strokeWidth: 2 });
      } else if (o.kind === "double") {
        const depth = 0.5;
        if (horiz) rect(o.start, out < 0 ? fixed : fixed - depth, L, depth, { roughness: 1.2 });
        else rect(out < 0 ? fixed : fixed - depth, o.start, depth, L, { roughness: 1.2 });
      }
    }
  }
  // 家具（仅手稿绘制过的）
  for (const f of floor.furniture) {
    if (f.inferred) continue;
    const swap = ((f.rot ?? 0) % 180 + 180) % 180 === 90;
    const bw = swap ? f.d : f.w;
    const bd = swap ? f.w : f.d;
    if (f.kind === "chair") circle(f.x, f.y, 0.5, { roughness: 1.1, strokeWidth: 2 });
    else if (f.kind === "rug") rect(f.x - bw / 2, f.y - bd / 2, bw, bd, { roughness: 0.9, bowing: 0.6, strokeWidth: 1.9, strokeLineDash: [9, 8], disableMultiStroke: true }, "9 8");
    else rect(f.x - bw / 2, f.y - bd / 2, bw, bd, { roughness: 1.3 });
  }
  return strokes;
}

/* ------------------------------------------------------------------ */
/* 主组件                                                              */
/* ------------------------------------------------------------------ */
function Plan2DInner({
  floor,
  mode,
  hovered = null,
  onHover,
  selected = null,
  onSelect,
  showInferred = true,
  animate = false,
  page = false,
  interactive = true,
  className,
}: Plan2DProps) {
  const sketch = useMemo(() => (mode === "sketch" ? buildSketch(floor) : []), [floor, mode]);
  const totalOrders = sketch.length ? sketch[sketch.length - 1].order + 1 : 1;
  const stagger = 3.2 / totalOrders;
  const textDelay = animate ? 3.4 : 0;

  const roomLabelFont = mode === "sketch" ? "var(--font-hand)" : "var(--font-serif)";
  const vb = mode === "sketch" ? VB_SKETCH : VB_CLEAN;
  const top = P(vb.y);
  const ruleY0 = top + 28; // 页眉下划线，也是第一条横线

  return (
    <svg
      viewBox={`${P(vb.x)} ${P(vb.y)} ${P(vb.w)} ${P(vb.h)}`}
      className={className}
      style={{ width: "100%", height: "auto", display: "block" }}
      onMouseLeave={() => onHover?.(null)}
    >
      <defs>
        <filter id={`shadow-${floor.id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="0.12" stdDeviation="0.18" floodColor="#1c1a17" floodOpacity="0.16" />
        </filter>
        <pattern id={`hatch-${floor.id}`} width="0.16" height="0.16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="0.16" stroke={BLUE} strokeWidth="0.02" opacity="0.5" />
        </pattern>
      </defs>

      {/* ---------------- 手稿模式：横线纸 ---------------- */}
      {mode === "sketch" && (
        <g>
          {Array.from({ length: 26 }, (_, i) => {
            const y = ruleY0 + i * 28;
            return <line key={i} x1={P(vb.x)} y1={y} x2={P(vb.x + vb.w)} y2={y} stroke={i === 0 ? "rgba(110,130,165,0.55)" : "rgba(110,130,165,0.28)"} strokeWidth={0.8} />;
          })}
          {page && (
            <>
              <Text
                x={floor.index === 2 ? P(vb.x + vb.w) - 14 : P(vb.x) + 14}
                y={top + 14}
                text={`Date. ${HOUSE.date}      Page. ${floor.page}`}
                size={12.5}
                font="var(--font-mono)"
                anchor={floor.index === 2 ? "end" : "start"}
                fill="#6a7686"
                letterSpacing={0.5}
              />
              <Text x={P(4.5)} y={P(-1.35)} text={floor.sketchTitle} size={27} font="var(--font-hand)" fill={INK} animate={animate} delay={0.1} />
              <Text
                x={floor.index === 2 ? P(vb.x) + 12 : P(vb.x + vb.w) - 12}
                y={top + 12}
                text={floor.margin}
                size={17}
                font="var(--font-hand)"
                anchor={floor.index === 2 ? "start" : "end"}
                fill={INK2}
                animate={animate}
                delay={textDelay + 0.6}
              />
            </>
          )}
        </g>
      )}

      {/* ---------------- 精绘模式：米制缩放组 ---------------- */}
      {mode === "clean" && (
        <g transform={`scale(${S})`}>
          {/* 网格 */}
          <g stroke={BLUE} strokeWidth={0.008} opacity={0.35}>
            {Array.from({ length: Math.ceil(VB.w) + 1 }, (_, i) => {
              const x = Math.floor(VB.x) + i;
              return <line key={`gx${i}`} x1={x} y1={VB.y} x2={x} y2={VB.y + VB.h} />;
            })}
            {Array.from({ length: Math.ceil(VB.h) + 1 }, (_, i) => {
              const y = Math.floor(VB.y) + i;
              return <line key={`gy${i}`} x1={VB.x} y1={y} x2={VB.x + VB.w} y2={y} />;
            })}
          </g>

          {/* 楼板阴影与底色 */}
          <polygon points={polyStr(floor.outline)} fill="#efe8db" filter={`url(#shadow-${floor.id})`} />
          {floor.extraSlabs?.map((s, i) => (
            <polygon key={i} points={polyStr(s)} fill="#e8e2d3" filter={`url(#shadow-${floor.id})`} />
          ))}

          {/* 房间底色 */}
          {floor.rooms.map((r) => (
            <polygon key={r.id} points={polyStr(r.poly)} fill={r.color} opacity={r.zone ? 0.7 : 0.95} />
          ))}
          {floor.holes?.map((h, i) => (
            <polygon key={i} points={polyStr(h)} fill={`url(#hatch-${floor.id})`} stroke={BLUE} strokeWidth={0.02} />
          ))}
          {floor.extraSlabs?.map((s, i) => (
            <polygon key={`t${i}`} points={polyStr(s)} fill={`url(#hatch-${floor.id})`} opacity={0.6} />
          ))}

          {/* 悬停/选中高亮 */}
          {floor.rooms.map((r) => {
            const on = hovered === r.id || selected === r.id;
            return (
              <polygon
                key={`h${r.id}`}
                points={polyStr(r.poly)}
                fill={on ? "rgba(200,69,44,0.16)" : "transparent"}
                stroke={on ? SEAL : "transparent"}
                strokeWidth={0.05}
                strokeLinejoin="round"
                style={{ transition: "fill .25s, stroke .25s" }}
              />
            );
          })}

          {/* 家具（先地毯） */}
          {floor.furniture
            .filter((f) => f.kind === "rug")
            .map((f) => (
              <g key={f.id} transform={`translate(${f.x} ${f.y}) rotate(${f.rot ?? 0})`}>
                <Symbol f={f} ghost={false} />
              </g>
            ))}
          {floor.furniture
            .filter((f) => f.kind !== "rug" && (showInferred || !f.inferred))
            .map((f) => (
              <g key={f.id} transform={`translate(${f.x} ${f.y}) rotate(${f.rot ?? 0})`} opacity={f.inferred ? 0.85 : 1}>
                <Symbol f={f} ghost={!!f.inferred} />
              </g>
            ))}

          {/* 墙体 */}
          {floor.walls.map((w, i) => (
            <line
              key={i}
              x1={w.from[0]}
              y1={w.from[1]}
              x2={w.to[0]}
              y2={w.to[1]}
              stroke={w.railing ? BLUE : INK}
              strokeWidth={w.railing ? 0.05 : w.t}
              strokeLinecap={w.railing ? "butt" : "square"}
              strokeDasharray={w.railing ? "0.12 0.08" : undefined}
            />
          ))}
          {/* 门窗 */}
          {floor.walls.map((w, i) => (w.openings ?? []).map((o, j) => <OpeningSymbol key={`${i}-${j}`} wall={w} o={o} />))}

          {/* 尺寸 */}
          <Dimension a={[0, 0]} b={[HOUSE.width, 0]} offset={-0.85} label="9.00" />
          <Dimension a={[HOUSE.width, 0]} b={[HOUSE.width, HOUSE.depth]} offset={0.85} label="12.60" />

          {/* 指北针 */}
          <g transform={`translate(${VB.x + VB.w - 1.1} ${VB.y + 1.2})`}>
            <circle r={0.42} fill="none" stroke={INK} strokeWidth={0.02} />
            <path d="M 0 -0.36 L 0.14 0.12 L 0 0.02 L -0.14 0.12 Z" fill={SEAL} />
            <path d="M 0 0.02 L 0.14 0.12 L 0 0.36 L -0.14 0.12 Z" fill="none" stroke={INK} strokeWidth={0.015} />
          </g>
          {/* 比例尺 */}
          <g transform={`translate(0 ${HOUSE.depth + 1.05})`} stroke={INK} strokeWidth={0.02}>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={i} y={-0.08} width={1} height={0.16} fill={i % 2 === 0 ? INK : "none"} />
            ))}
          </g>
        </g>
      )}

      {/* ---------------- 手稿模式：rough 笔画 ---------------- */}
      {mode === "sketch" && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={INK}>
          {sketch.map((s, i) =>
            animate ? (
              <motion.path
                key={i}
                d={s.d}
                strokeWidth={s.sw}
                strokeDasharray={s.dash}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ pathLength: { duration: 0.55, delay: 0.3 + s.order * stagger, ease: "easeInOut" }, opacity: { duration: 0.01, delay: 0.3 + s.order * stagger } }}
              />
            ) : (
              <path key={i} d={s.d} strokeWidth={s.sw} strokeDasharray={s.dash} />
            )
          )}
          {/* 悬停高亮（柔和） */}
          {floor.rooms.map((r) => {
            const on = hovered === r.id || selected === r.id;
            return (
              <polygon
                key={`h${r.id}`}
                points={r.poly.map(([x, y]) => `${P(x)},${P(y)}`).join(" ")}
                fill={on ? "rgba(200,69,44,0.10)" : "transparent"}
                stroke="none"
                style={{ transition: "fill .25s" }}
              />
            );
          })}
        </g>
      )}

      {/* ---------------- 文字层（px） ---------------- */}
      <g>
        {mode === "clean" && (
          <>
            <Text x={P(4.5)} y={P(-0.85) - 9} text="9.00 m" size={10} font="var(--font-mono)" fill={BLUE} />
            <Text x={P(HOUSE.width + 0.85) + 9} y={P(HOUSE.depth / 2)} text="12.60 m" size={10} font="var(--font-mono)" fill={BLUE} rotate={-90} />
            <Text x={P(0)} y={P(HOUSE.depth + 1.05) + 14} text="0" size={9} font="var(--font-mono)" fill={INK2} />
            <Text x={P(2)} y={P(HOUSE.depth + 1.05) + 14} text="2" size={9} font="var(--font-mono)" fill={INK2} />
            <Text x={P(4)} y={P(HOUSE.depth + 1.05) + 14} text="4 m" size={9} font="var(--font-mono)" fill={INK2} />
            <Text x={P(VB.x + VB.w - 1.1)} y={P(VB.y + 1.2) - 24} text="N" size={10} font="var(--font-serif)" weight={700} />
            <Text
              x={P(HOUSE.width)}
              y={P(HOUSE.depth + 1.05) + 14}
              text={`${HOUSE.nameEn.toUpperCase()} · ${floor.short} PLAN · SCALE 1:100 · ${HOUSE.date}`}
              size={8.5}
              font="var(--font-mono)"
              fill={BLUE}
              anchor="end"
              letterSpacing={1}
            />
          </>
        )}

        {/* 房间名 */}
        {floor.rooms.map((r) => {
          const name = mode === "sketch" ? r.sketchName : r.name;
          if (!name) return null;
          const [lx, ly] = r.label;
          const on = hovered === r.id || selected === r.id;
          if (mode === "sketch") {
            return <Text key={r.id} x={P(lx)} y={P(ly)} text={name} size={r.vertical ? 21 : 23} vertical={r.vertical} font="var(--font-hand)" fill={INK} animate={animate} delay={textDelay} />;
          }
          const area = roomArea(r);
          return (
            <g key={r.id}>
              <Text
                x={P(lx)}
                y={P(ly) - (r.vertical ? 0 : 7)}
                text={name}
                size={r.zone ? 11.5 : 13}
                vertical={r.vertical}
                font={roomLabelFont}
                weight={600}
                fill={on ? SEAL : r.zone ? INK2 : INK}
                letterSpacing={r.zone ? 2 : 1}
              />
              {!r.vertical && <Text x={P(lx)} y={P(ly) + 9} text={`${area.toFixed(1)} m²`} size={8.5} font="var(--font-mono)" fill={on ? SEAL : "#7d766b"} />}
            </g>
          );
        })}

        {/* 家具标注（手稿有字的） */}
        {floor.furniture
          .filter((f) => f.label && !f.inferred)
          .map((f) => {
            const swap = ((f.rot ?? 0) % 180 + 180) % 180 === 90;
            const bw = swap ? f.d : f.w;
            const bd = swap ? f.w : f.d;
            const vertical = f.label!.length > 1 && bd > bw * 1.6 && !f.label!.includes("\n");
            if (mode === "sketch") {
              if (f.kind === "rug") return null;
              return <Text key={f.id} x={P(f.x)} y={P(f.y)} text={f.label!} size={f.label!.length > 2 ? 18 : 22} vertical={vertical} font="var(--font-hand)" fill={INK} animate={animate} delay={textDelay + 0.2} />;
            }
            if (f.kind === "rug") {
              return <Text key={f.id} x={P(f.x - bw / 2) + 8} y={P(f.y - bd / 2) + 12} text="地毯范围" size={8.5} anchor="start" fill={SEAL} letterSpacing={1.5} />;
            }
            const size = f.kind === "chair" ? 0 : f.label!.length > 2 ? 8 : 9;
            if (!size) return null;
            return <Text key={f.id} x={P(f.x)} y={P(f.y) + (f.kind === "sofa" ? 3 : 0)} text={f.label!.replace("\n", "")} size={size} vertical={vertical && f.kind === "stairs"} fill={INK2} letterSpacing={1} />;
          })}

        {/* 手稿旁注 */}
        {mode === "sketch" &&
          floor.annotations.map((a) => (
            <Text
              key={a.id}
              x={P(a.x)}
              y={P(a.y)}
              text={a.text}
              size={a.font === "latin" ? P(a.size ?? 0.5) : P(a.size ?? 0.5)}
              font={a.font === "latin" ? "var(--font-latin-hand)" : "var(--font-hand)"}
              fill={INK}
              vertical={a.vertical}
              animate={animate}
              delay={textDelay + 0.4}
              rotate={a.rot}
            />
          ))}
      </g>

      {/* ---------------- 交互热区 ---------------- */}
      {interactive && (
        <g transform={`scale(${S})`}>
          {[...floor.rooms].sort((a, b) => Number(!!a.zone) - Number(!!b.zone)).reverse().map((r) => (
            <polygon
              key={`hit${r.id}`}
              points={polyStr(r.poly)}
              fill="transparent"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => onHover?.(r.id)}
              onMouseMove={() => hovered !== r.id && onHover?.(r.id)}
              onClick={() => onSelect?.(selected === r.id ? null : r.id)}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

export const Plan2D = memo(Plan2DInner);
export default Plan2D;

/** 供外部布局参考的宽高比 */
export const PLAN_ASPECT = VB.w / VB.h;
export function roomById(floor: FloorData, id: string | null | undefined): Room | undefined {
  return id ? floor.rooms.find((r) => r.id === id) : undefined;
}

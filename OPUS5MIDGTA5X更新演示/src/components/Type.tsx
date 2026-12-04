import { useMemo } from "react";

// ---------------------------------------------------------------------------
// Headline type is drawn as SVG so we get crisp outlines, gradient fills and
// per-glyph choreography. Each glyph is measured on a canvas and then forced to
// an exact width with textLength, which means the composition never reflows no
// matter which font from the stack is actually installed.
// ---------------------------------------------------------------------------

const FONT_STACK =
  '"Impact","Haettenschweiler","Anton","Arial Narrow","Franklin Gothic Heavy","Oswald",system-ui,sans-serif';

/** how far a glyph may be stretched/condensed to hit the target width */
const MIN_K = 0.7;
const MAX_K = 1.5;

let mctx: CanvasRenderingContext2D | null = null;
function measureChars(text: string, size: number): number[] {
  if (!mctx) {
    const c = document.createElement("canvas");
    mctx = c.getContext("2d");
  }
  if (!mctx) return text.split("").map(() => size * 0.5);
  mctx.font = `700 ${size}px ${FONT_STACK}`;
  return text.split("").map((ch) => Math.max(mctx!.measureText(ch).width, 1));
}

export type GlyphFX = (
  i: number,
  n: number
) => {
  dx?: number;
  dy?: number;
  rot?: number;
  sx?: number;
  sy?: number;
  skew?: number;
  opacity?: number;
};

export type KineticWordProps = {
  text: string;
  /** left edge (or centre if align="center") */
  x: number;
  /** baseline */
  y: number;
  /** exact total advance width in stage units */
  width: number;
  size: number;
  align?: "left" | "center" | "right";
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  tracking?: number; // extra space per glyph, in natural units
  opacity?: number;
  skew?: number; // italic lean for the whole word
  fx?: GlyphFX;
  shadow?: string;
  shadowOffset?: [number, number];
};

export function KineticWord({
  text,
  x,
  y,
  width,
  size,
  align = "left",
  fill = "#fff",
  stroke,
  strokeWidth = 0,
  tracking = 0,
  opacity = 1,
  skew = 0,
  fx,
  shadow,
  shadowOffset = [10, 12],
}: KineticWordProps) {
  const layout = useMemo(() => {
    const chars = text.split("");
    const nat = measureChars(text, size);
    const gaps = chars.map(() => tracking * size * 0.01);
    const total = nat.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0);
    const k = Math.max(MIN_K, Math.min(MAX_K, width / total));
    let cursor = 0;
    const glyphs = chars.map((ch, i) => {
      const w = nat[i] * k;
      const cx = cursor + w / 2;
      cursor += w + gaps[i] * k;
      return { ch, cx, w };
    });
    return { glyphs, eff: cursor };
  }, [text, size, width, tracking]);

  const { glyphs, eff } = layout;
  const originX = align === "left" ? x : align === "center" ? x - eff / 2 : x - eff;
  const n = glyphs.length;

  return (
    <g opacity={opacity} style={{ mixBlendMode: "normal" }}>
      {glyphs.map((g, i) => {
        if (g.ch === " ") return null;
        const f = fx ? fx(i, n) : {};
        const tr = [
          `translate(${originX + g.cx + (f.dx ?? 0)} ${y + (f.dy ?? 0)})`,
          f.rot ? `rotate(${f.rot})` : "",
          f.sx !== undefined || f.sy !== undefined
            ? `scale(${f.sx ?? 1} ${f.sy ?? 1})`
            : "",
          skew || f.skew ? `skewX(${(skew ?? 0) + (f.skew ?? 0)})` : "",
        ]
          .filter(Boolean)
          .join(" ");
        const common = {
          x: 0,
          y: 0,
          textAnchor: "middle" as const,
          textLength: g.w,
          lengthAdjust: "spacingAndGlyphs" as const,
          fontSize: size,
          fontFamily: FONT_STACK,
          fontWeight: 700,
        };
        return (
          <g key={i} transform={tr} opacity={f.opacity ?? 1}>
            {shadow && (
              <text
                {...common}
                transform={`translate(${shadowOffset[0]} ${shadowOffset[1]})`}
                fill={shadow}
              >
                {g.ch}
              </text>
            )}
            {stroke && strokeWidth > 0 && (
              <text
                {...common}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {g.ch}
              </text>
            )}
            <text {...common} fill={fill}>
              {g.ch}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** full-stage svg layer */
export function SvgLayer({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 1920 1080"
      className={`absolute inset-0 h-full w-full ${className}`}
      style={style}
      preserveAspectRatio="xMidYMid meet"
    >
      {children}
    </svg>
  );
}

/** gradients + filters shared by every shot (ids are document-scoped) */
export function SvgDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <linearGradient id="gSun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff0b8" />
          <stop offset="34%" stopColor="#ffc531" />
          <stop offset="68%" stopColor="#ff4d8d" />
          <stop offset="100%" stopColor="#b12bff" />
        </linearGradient>
        <linearGradient id="gIce" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#d8f7ff" />
          <stop offset="100%" stopColor="#19e3ff" />
        </linearGradient>
        <linearGradient id="gHot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff2d84" />
          <stop offset="100%" stopColor="#ff8a1e" />
        </linearGradient>
        <linearGradient id="gSteel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="46%" stopColor="#b9c6d6" />
          <stop offset="52%" stopColor="#5d6b7d" />
          <stop offset="100%" stopColor="#eaf2ff" />
        </linearGradient>
      </defs>
    </svg>
  );
}

import type { CSSProperties, ReactNode } from "react";
import { clamp, eo3, eo5, seg, stamp as stampEase } from "../engine/core";

/** 毛笔落字：每个字自上而下被“写出”（遮罩揭示 + 墨晕由糊转清） */
export function Brush({ text, t, at, per = 0.09, dur = 0.55, vertical = false, className = "", style, charStyle, out, outDur = 0.6 }: {
  text: string; t: number; at: number; per?: number; dur?: number; vertical?: boolean; className?: string; style?: CSSProperties;
  charStyle?: (i: number) => CSSProperties; out?: number; outDur?: number;
}) {
  const chars = [...text];
  return (
    <span className={className} style={{ display: "inline-flex", flexDirection: vertical ? "column" : "row", alignItems: "center", ...style }}>
      {chars.map((ch, i) => {
        const p = seg(t, at + i * per, at + i * per + dur);
        const q = out !== undefined ? seg(t, out + i * per * 0.5, out + i * per * 0.5 + outDur) : 0;
        const e = eo3(p);
        // 退场：字被墨“洗散”——上移、拉散、模糊，伴随遮罩收起
        const clip = p === 1 && q === 0 ? undefined : vertical ? `inset(${q * 100}% 0 ${(1 - e) * 100}% 0)` : `inset(0 ${(1 - e) * 100}% 0 ${q * 100}%)`;
        const blur = (1 - e) * 6 + q * 8;
        return (
          <span key={i} style={{
            display: "inline-block", clipPath: clip, WebkitClipPath: clip,
            filter: blur > .01 ? `blur(${blur}px)` : undefined,
            transform: p === 1 && q === 0 ? undefined : `translateY(${q * -18}px) scale(${1.08 - e * 0.08 + q * 0.12})`,
            opacity: p > 0 ? 1 - q * 0.9 : 0,
            whiteSpace: "pre",
            ...(charStyle ? charStyle(i) : {}),
          }}>{ch}</span>
        );
      })}
    </span>
  );
}

/** 卷帘揭示（遮罩擦入 / 擦出）——用于卡片、图片等整体 */
export function Wipe({ t, at, dur = 0.9, dir = "right", out, outDur = 0.7, children, style, className }: {
  t: number; at: number; dur?: number; dir?: "right" | "left" | "down" | "up"; out?: number; outDur?: number; children: ReactNode; style?: CSSProperties; className?: string;
}) {
  const p = eo5(seg(t, at, at + dur));
  const q = out !== undefined ? eo3(seg(t, out, out + outDur)) : 0;
  const a = (1 - p) * 100, b = q * 100;
  const clip = p === 1 && q === 0 ? undefined : dir === "right" ? `inset(0 ${a}% 0 ${b}%)` : dir === "left" ? `inset(0 ${b}% 0 ${a}%)` : dir === "down" ? `inset(${b}% 0 ${a}% 0)` : `inset(${a}% 0 ${b}% 0)`;
  if (p <= 0 || q >= 1) return null;
  return <div className={className} style={{ clipPath: clip, WebkitClipPath: clip, ...style }}>{children}</div>;
}

/** SVG 描线（pathLength 归一化） */
export function drawProps(t: number, at: number, dur: number, ease = eo3) {
  const p = ease(seg(t, at, at + dur));
  return { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p, style: { opacity: p > 0 ? 1 : 0 } } as const;
}

/** 朱印：砸落 + 回弹 + 印泥晕开 */
export function Seal({ t, at, text, size = 120, vertical = true, round = false, style, dur = 0.5 }: {
  t: number; at: number; text: string; size?: number; vertical?: boolean; round?: boolean; style?: CSSProperties; dur?: number;
}) {
  const p = seg(t, at, at + dur);
  if (p <= 0) return null;
  const s = stampEase(p);
  const scale = p < 0.55 ? 1.9 - s * 0.9 : s;
  const chars = [...text];
  const cols = vertical && chars.length === 4 ? 2 : 1;
  return (
    <div className="seal" style={{
      width: size, height: size, transform: `scale(${scale}) rotate(${-4 + p * 2}deg)`,
      borderRadius: round ? "50%" : 8, border: `${Math.max(3, size * 0.045)}px solid #c0402e`,
      boxShadow: p > 0.55 ? `0 0 ${40 * (1 - p) + 6}px rgba(192,64,46,${0.5 * (1 - p) + 0.12})` : "none",
      display: "grid", placeItems: "center", color: "#d8513a", background: "rgba(192,64,46,.10)",
      filter: p < 0.55 ? `blur(${(1 - s) * 3}px)` : undefined,
      ...style,
    }}>
      {cols === 1 && chars.length > 1 && vertical ? (
        <div className="f-song" style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: (size * 0.78) / chars.length, lineHeight: 1.0, fontWeight: 900 }}>
          {chars.map((c, i) => <span key={i}>{c}</span>)}
        </div>
      ) : (
      <div className="f-song" style={{
        display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoFlow: cols === 2 ? "column" : "row",
        gridTemplateRows: cols === 2 ? "1fr 1fr" : undefined, direction: cols === 2 ? "rtl" : undefined,
        fontSize: cols === 2 ? size * 0.36 : chars.length > 1 && vertical ? size * 0.7 / chars.length : size * 0.62,
        lineHeight: 1.02, fontWeight: 900, textAlign: "center", writingMode: vertical && cols === 1 && chars.length > 1 ? "vertical-rl" : undefined,
      }}>
        {chars.map((c, i) => <span key={i}>{c}</span>)}
      </div>
      )}
    </div>
  );
}

/** 场景外壳：入场由镜头推进（缩放），退场遮罩被墨潮卷走 */
export function SceneShell({ t, start, end, children, enter = 1.2, exit = 1.0, style }: {
  t: number; start: number; end: number; children: ReactNode; enter?: number; exit?: number; style?: CSSProperties;
}) {
  if (t < start - 0.05 || t > end + exit) return null;
  const pi = eo5(seg(t, start, start + enter));
  const po = seg(t, end - 0.15, end + exit);
  const eoq = eo3(po);
  const clip = po > 0 ? `polygon(${eoq * 120 - 20}% 0, 100% 0, 100% 100%, ${eoq * 120 - 45}% 100%)` : undefined;
  return (
    <div style={{
      position: "absolute", inset: 0,
      transform: pi === 1 && eoq === 0 ? undefined : `scale(${1.04 - pi * 0.04 + eoq * 0.03})`,
      clipPath: clip, WebkitClipPath: clip, filter: po > 0 ? `blur(${eoq * 3}px)` : undefined,
      ...style,
    }}>{children}</div>
  );
}

export const Label = ({ children, style, className = "" }: { children: ReactNode; style?: CSSProperties; className?: string }) => (
  <div className={`f-kai ${className}`} style={{ position: "absolute", ...style }}>{children}</div>
);

export const pct = (x: number) => `${clamp(x) * 100}%`;

import type { CSSProperties } from 'react';
import { clamp, easeOut } from '../engine/anim';
import type { Line } from '../engine/timeline';

const cache = new Map<number, number[]>();
/** global time each character of the line is spoken */
export function charTimes(line: Line): number[] {
  const hit = cache.get(line.idx); if (hit) return hit;
  const text = line.text; const res: number[] = new Array(text.length).fill(-1);
  let pos = 0;
  for (const w of line.words) {
    const at = text.indexOf(w.w, pos);
    if (at < 0) continue;
    for (let k = 0; k < w.w.length; k++) res[at + k] = line.start + w.t + (w.d * k) / w.w.length;
    pos = at + w.w.length;
  }
  let last = line.start;
  for (let i = 0; i < res.length; i++) { if (res[i] < 0) res[i] = last; else last = res[i]; }
  cache.set(line.idx, res); return res;
}

/** text that inks in exactly as it is spoken */
export function Spoken({ line, t, className, style, hi, hiColor = '#c23b22', lead = 0.05 }: { line: Line; t: number; className?: string; style?: CSSProperties; hi?: string[]; hiColor?: string; lead?: number }) {
  const ct = charTimes(line); const text = line.text;
  const hiMask = new Array(text.length).fill(false);
  hi?.forEach((h) => { let i = text.indexOf(h); while (i >= 0) { for (let k = 0; k < h.length; k++) hiMask[i + k] = true; i = text.indexOf(h, i + 1); } });
  return (
    <span className={className} style={style}>
      {[...text].map((ch, i) => {
        const k = easeOut(clamp((t - ct[i] + lead) / 0.35));
        return <span key={i} style={{ display: 'inline-block', opacity: 0.12 + 0.88 * k, color: hiMask[i] ? hiColor : undefined, filter: `blur(${(1 - k) * 3}px)`, transform: `translateY(${(1 - k) * 6}px)` }}>{ch}</span>;
      })}
    </span>
  );
}

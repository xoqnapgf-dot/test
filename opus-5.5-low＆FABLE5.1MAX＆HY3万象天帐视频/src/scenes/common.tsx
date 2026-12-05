import type { CSSProperties, ReactNode } from 'react';
import { clamp, easeOut, easeInOut, seg, lerp } from '../engine/anim';
import type { Scene } from '../engine/timeline';

export interface SP { t: number; s: Scene }

export const C = { ink: '#0b0a08', gold: '#d8b46a', goldHi: '#f3dc9c', red: '#c23b22', redDeep: '#8e2414', bone: '#e9dfc6', ash: '#8a8173', dim: '#5b544a' };

/** brush-reveal text: wipes in along writing direction with blur & ink bleed */
export function Reveal({ p, children, dir = 'x', style, className }: { p: number; children: ReactNode; dir?: 'x' | 'y'; style?: CSSProperties; className?: string }) {
  const e = easeOut(clamp(p));
  const clip = dir === 'x' ? `inset(-20% ${100 - e * 120}% -20% -5%)` : `inset(-5% -20% ${100 - e * 120}% -20%)`;
  return (
    <div className={className} style={{ ...style, clipPath: clip, WebkitClipPath: clip, filter: `blur(${(1 - e) * 6}px)`, opacity: clamp(e * 3) }}>{children}</div>
  );
}

/** per-character stagger for headlines */
export function Chars({ text, p, stagger = 0.08, className, style, from = 26, charClass, charStyle }: { text: string; p: number; stagger?: number; className?: string; style?: CSSProperties; from?: number; charClass?: string; charStyle?: (i: number) => CSSProperties }) {
  const n = text.length;
  return (
    <span className={className} style={style}>
      {[...text].map((ch, i) => {
        const span = 1 - stagger * (n - 1);
        const k = easeOut(clamp((p - i * stagger) / Math.max(0.2, span)));
        return <span key={i} className={charClass} style={{ display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * from}px) scale(${0.9 + 0.1 * k})`, filter: charClass ? undefined : `blur(${(1 - k) * 8}px)`, ...(charStyle ? charStyle(i) : null) }}>{ch}</span>;
      })}
    </span>
  );
}

export function Seal({ text, size = 90, p = 1, style, square = true }: { text: string; size?: number; p?: number; style?: CSSProperties; square?: boolean }) {
  const k = clamp(p);
  const sc = k <= 0 ? 0 : 1 + (1 - easeOut(seg(k, 0, 1))) * 0.9;
  const chars = [...text];
  const fs = size / (chars.length > 2 ? 2.6 : chars.length === 2 ? 2.3 : 1.6);
  return (
    <div className="seal" style={{ width: size, height: size, borderRadius: square ? size * 0.08 : '50%', transform: `scale(${sc}) rotate(${-4 + (1 - k) * 10}deg)`, opacity: k > 0 ? Math.min(1, k * 4) : 0, ...style }}>
      <div style={{ writingMode: 'vertical-rl', fontSize: fs, lineHeight: 1.05, height: chars.length > 2 ? fs * 2.15 : undefined, letterSpacing: 0 }}>{text}</div>
    </div>
  );
}

export function Kicker({ s, t, num, title, en }: SP & { num: string; title: string; en: string }) {
  const lt = t - s.start;
  const k = easeOut(seg(lt, 0.3, 1.6));
  const out = 1 - seg(t, s.end - 1.0, s.end - 0.2);
  return (
    <div className="absolute left-[90px] top-[70px] flex items-center gap-5" style={{ opacity: k * out, transform: `translateX(${(1 - k) * -30}px)` }}>
      <div className="font-brush text-[46px] leading-none glow-pulse" style={{ color: C.red }}>{num}</div>
      <div className="relative h-[46px] w-px overflow-hidden" style={{ background: 'rgba(216,180,106,.25)', transform: `scaleY(${k})` }}>
        <div className="ki-sweep absolute inset-0" style={{ background: C.gold }} />
      </div>
      <div>
        <div className="font-song tracking-[0.5em] text-[30px]" style={{ color: C.bone }}>{title}</div>
        <div className="font-mono text-[13px] tracking-[0.45em] mt-1" style={{ color: C.gold, opacity: 0.7 }}>{en}</div>
      </div>
    </div>
  );
}

/** scene-level in/out opacity */
export function sceneAlpha(t: number, s: Scene, fin = 0.9, fout = 0.9) {
  return Math.min(easeOut(seg(t, s.start, s.start + fin)), 1 - seg(t, s.end - fout, s.end));
}

/** 红勾 — the grey clerks' vermilion check stroke, drawn as a brush path */
export function Hook({ p, style, size = 150 }: { p: number; style?: CSSProperties; size?: number }) {
  const k = easeOut(clamp(p));
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 200 124" style={{ overflow: 'visible', opacity: k > 0 ? 0.9 : 0, ...style }}>
      <path d="M10 62 C 34 54, 56 96, 76 116 C 104 84, 136 36, 192 8" fill="none" stroke={C.red} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} style={{ filter: 'drop-shadow(0 0 6px rgba(194,59,34,.6))' }} />
      <path d="M10 62 C 34 54, 56 96, 76 116 C 104 84, 136 36, 192 8" fill="none" stroke="#f3c7b4" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
    </svg>
  );
}

/** procedural pagoda silhouette: one per capital (floors vary with the capital number) */
export function Tower({ n, dashed = false, color = C.gold, width = 100 }: { n: number; dashed?: boolean; color?: string; width?: number }) {
  const floors = 3 + (n % 4) + (n === 7 ? 3 : 0);
  const h = 22;
  const total = floors * h + 30;
  return (
    <svg width={width} height={(width * total) / 110} viewBox={`0 0 110 ${total}`} style={{ overflow: 'visible' }}>
      {Array.from({ length: floors }).map((_, i) => {
        const y = total - 10 - (i + 1) * h; const w = 72 - i * (36 / floors); const rw = w + 20;
        return (
          <g key={i}>
            <rect x={55 - w / 2} y={y + 8} width={w} height={h - 8} fill="rgba(216,180,106,.08)" stroke={color} strokeWidth="1.1" strokeDasharray={dashed ? '3 3' : undefined} />
            <path d={`M${55 - rw / 2} ${y + 9} Q55 ${y - 2} ${55 + rw / 2} ${y + 9} L${55 + rw / 2 - 6} ${y + 4} Q55 ${y - 4} ${55 - rw / 2 + 6} ${y + 4} Z`} fill={dashed ? 'none' : 'rgba(216,180,106,.16)'} stroke={color} strokeWidth="1.1" strokeDasharray={dashed ? '3 3' : undefined} />
            {i === Math.floor(floors / 2) && !dashed && <rect x="51" y={y + 11} width="8" height="7" fill={C.red} opacity=".85" />}
          </g>
        );
      })}
      <line x1="55" y1="4" x2="55" y2={total - 10 - floors * h + 2} stroke={color} strokeWidth="1.2" />
      <circle cx="55" cy="4" r="2.6" fill={dashed ? 'none' : color} stroke={color} />
      <line x1="10" y1={total - 10} x2="100" y2={total - 10} stroke={color} strokeWidth="1.3" />
    </svg>
  );
}

/** abacus — beads re-settle as the four pillars are spoken */
const STATES = ['000000000', '004300000', '004362000', '001962000', '000000952'];
export function Abacus({ t, cues, style }: { t: number; cues: number[]; style?: CSSProperties }) {
  let si = 0; cues.forEach((c, i) => { if (t >= c) si = i + 1; });
  const e = si === 0 ? 1 : easeInOut(seg(t, cues[si - 1], cues[si - 1] + 0.5));
  const cur = STATES[si], prev = STATES[Math.max(0, si - 1)];
  const W = 420, H = 180, pad = 16, beam = 66, rods = 9;
  const pos = (d: number) => { const up = d >= 5 ? 1 : 0, lo = d % 5; return { up, lo }; };
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={style}>
      <rect x="2" y="2" width={W - 4} height={H - 4} rx="6" fill="rgba(20,16,12,.7)" stroke={C.gold} strokeOpacity=".6" strokeWidth="2" />
      <line x1="2" y1={beam} x2={W - 2} y2={beam} stroke={C.gold} strokeOpacity=".7" strokeWidth="4" />
      {Array.from({ length: rods }).map((_, r) => {
        const x = pad + 24 + r * ((W - pad * 2 - 48) / (rods - 1));
        const a = pos(+prev[r]), b = pos(+cur[r]);
        const upY = lerp(a.up ? beam - 13 : pad + 12, b.up ? beam - 13 : pad + 12, e);
        return (
          <g key={r}>
            <line x1={x} y1={8} x2={x} y2={H - 8} stroke={C.ash} strokeOpacity=".6" />
            <ellipse cx={x} cy={upY} rx="15" ry="9" fill="#5b3a1e" stroke={C.gold} strokeWidth="1" />
            {[0, 1, 2, 3].map((k) => {
              const ya = k < a.lo ? beam + 14 + k * 21 : H - 18 - (3 - k) * 21;
              const yb = k < b.lo ? beam + 14 + k * 21 : H - 18 - (3 - k) * 21;
              return <ellipse key={k} cx={x} cy={lerp(ya, yb, e)} rx="15" ry="9" fill={k < b.lo ? '#8e2414' : '#5b3a1e'} stroke={C.gold} strokeWidth="1" />;
            })}
          </g>
        );
      })}
      <text x={W - 14} y={H - 10} textAnchor="end" fontSize="12" fill={C.ash} className="font-song" letterSpacing="3">灰吏 · 算</text>
    </svg>
  );
}

/** ink-bleed SVG filter, applied via .ink class */
export function InkDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <filter id="inkbleed" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="mist"><feGaussianBlur stdDeviation="18" /></filter>
    </svg>
  );
}

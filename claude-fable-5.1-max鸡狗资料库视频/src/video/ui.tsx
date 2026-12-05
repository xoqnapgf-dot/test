import type { CSSProperties, ReactNode } from 'react';
import { clamp01, easeOutCubic, easeOutExpo } from './timeline';

/** 1u = 适配后 16:9 画幅宽度的 1%（CSS 变量 --u） */
export const u = (n: number) => `calc(var(--u) * ${n})`;

/* ---------- 进出场：全部带可见过程（擦除 / 生长 / 位移），不用纯淡入 ---------- */
export type WipeDir = 'left' | 'right' | 'up' | 'down' | 'center' | 'centerY';
export function wipeClip(p: number, dir: WipeDir = 'left') {
  const r = (1 - clamp01(p)) * 100;
  switch (dir) {
    case 'left': return `inset(0 ${r}% 0 0)`;
    case 'right': return `inset(0 0 0 ${r}%)`;
    case 'up': return `inset(${r}% 0 0 0)`;
    case 'down': return `inset(0 0 ${r}% 0)`;
    case 'center': return `inset(0 ${r / 2}% 0 ${r / 2}%)`;
    case 'centerY': return `inset(${r / 2}% 0 ${r / 2}% 0)`;
  }
}
export function Wipe({ p, dir = 'left', style, className, children, shift = 0 }: { p: number; dir?: WipeDir; style?: CSSProperties; className?: string; children: ReactNode; shift?: number }) {
  const e = easeOutExpo(clamp01(p));
  const dx = dir === 'left' ? -shift : dir === 'right' ? shift : 0;
  const dy = dir === 'up' ? shift : dir === 'down' ? -shift : 0;
  return (
    <div className={className} style={{ clipPath: wipeClip(e, dir), WebkitClipPath: wipeClip(e, dir), transform: shift ? `translate(${dx * (1 - e)}%, ${dy * (1 - e)}%)` : undefined, ...style }}>
      {children}
    </div>
  );
}

/** 从遮罩容器内向上滑出的一行文字 */
export function SlideUp({ p, children, style, className }: { p: number; children: ReactNode; style?: CSSProperties; className?: string }) {
  const e = easeOutCubic(clamp01(p));
  return (
    <div className={className} style={{ overflow: 'hidden', ...style }}>
      <div style={{ transform: `translateY(${(1 - e) * 110}%)` }}>{children}</div>
    </div>
  );
}

/** 打字机 */
export function Type({ text, p, cursor = true, blinkT = 0 }: { text: string; p: number; cursor?: boolean; blinkT?: number }) {
  const n = Math.round(clamp01(p) * text.length);
  const on = Math.floor(blinkT * 2.4) % 2 === 0 || p < 1;
  return (
    <span>
      {text.slice(0, n)}
      {cursor && <span className="cursor" style={{ opacity: on ? 1 : 0 }} />}
    </span>
  );
}

/** 滚动数字（里程表） */
export function Odometer({ value, p, decimals = 0, suffix }: { value: number; p: number; decimals?: number; suffix?: string }) {
  const scale = Math.pow(10, decimals);
  const target = Math.round(value * scale);
  const cur = Math.round(target * easeOutExpo(clamp01(p)));
  const str = (cur / scale).toFixed(decimals);
  const tStr = (target / scale).toFixed(decimals);
  // 位数对齐到最终值
  const padded = str.padStart(tStr.length, '0');
  return (
    <span className="odo">
      {padded.split('').map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i} className="odo-sep">{ch}</span>;
        const d = parseInt(ch, 10);
        // 前导零在未滚动到时隐藏
        const lead = padded.slice(0, i + 1).replace(/[^\d]/g, '').replace(/^0+/, '').length === 0 && tStr.replace(/^0+/, '').length < tStr.length - i;
        return (
          <span key={i} className="odo-col" style={{ opacity: lead ? 0 : 1 }}>
            <span className="odo-strip" style={{ transform: `translateY(${-d * 10}%)` }}>
              {Array.from({ length: 10 }, (_, k) => <span key={k}>{k}</span>)}
            </span>
          </span>
        );
      })}
      {suffix && <span className="odo-suffix">{suffix}</span>}
    </span>
  );
}

/* ---------- 图标 ---------- */
export const LockIcon = ({ size = 14, color = '#d4a017' }: { size?: number | string; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
    <path d="M8 11V7.5a4 4 0 018 0V11" />
    <rect x="5" y="11" width="14" height="9" rx="2" fill={color} />
  </svg>
);
export const FolderIcon = ({ size = 14, color = 'currentColor' }: { size?: number | string; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
    <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
  </svg>
);
export const FileIcon = ({ size = 14, color = 'currentColor' }: { size?: number | string; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
    <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 16.5h4" />
  </svg>
);
export const SearchIcon = ({ size = 14 }: { size?: number | string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ flex: 'none' }}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
);
export const SunIcon = ({ size = 14 }: { size?: number | string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
export const MoonIcon = ({ size = 14 }: { size?: number | string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" /></svg>
);
export const MenuIcon = ({ size = 14 }: { size?: number | string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SECTIONS, type Mark } from '../content/annotations';
import { TITLE, pad2 } from '../content/text';
import { Route } from './figures1';

const SHORT_TITLE = TITLE.replace(/^《|》$/g, '');

/* ───────── 顶栏 ───────── */
export function TopBar({
  progress, ticks, active, mode, pure, size, tocOpen, onToc, onPure, onSize,
}: {
  progress: number; ticks: number[]; active: number; mode: 'hero' | 'light' | 'dark'; pure: boolean; size: 's' | 'm' | 'l'; tocOpen: boolean;
  onToc: () => void; onPure: () => void; onSize: () => void;
}) {
  const s = SECTIONS[active];
  return (
    <header className={`bar ui mode-${mode} ${tocOpen ? 'toc-open' : ''}`}>
      <div className="bar-in">
        <a className="bar-title" href="#top" title="回到题目">
          {SHORT_TITLE}
        </a>
        <span className="bar-sec ed" aria-live="polite">
          {s && (
            <>
              <b>{s.num}</b>
              {s.name}
            </>
          )}
        </span>
        <nav className="bar-tools" aria-label="阅读工具">
          <button className="btn-line" onClick={onToc} aria-expanded={tocOpen} aria-controls="toc">
            目录
          </button>
          <button className="btn-line" onClick={onSize} aria-label={`字号：${{ s: '小', m: '中', l: '大' }[size]}，点击切换`}>
            字号<span className="size-dots" data-s={size}><i /><i /><i /></span>
          </button>
          <button className="btn-line pure-btn" onClick={onPure} aria-pressed={pure}>
            <span className="long">{pure ? '显示注解' : '仅读原文'}</span>
            <span className="short">{pure ? '注解' : '原文'}</span>
          </button>
        </nav>
      </div>
      <div className="bar-progress" aria-hidden>
        <span className="fill" style={{ transform: `scaleX(${progress})` }} />
        {ticks.map((t, i) => (
          <span key={i} className={`tick ${progress >= t ? 'past' : ''}`} style={{ left: `${t * 100}%` }} />
        ))}
      </div>
    </header>
  );
}

/* ───────── 目录面板 ───────── */
export function TocPanel({ open, active, onPick, onClose }: { open: boolean; active: number; onPick: (id: string) => void; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  return (
    <>
      <div className={`toc-scrim ${open ? 'open' : ''}`} onClick={onClose} aria-hidden />
      <div id="toc" className={`toc ui ${open ? 'open' : ''}`} role="dialog" aria-label="论证路线与目录" aria-hidden={!open}>
        <div className="toc-in">
          <div className="toc-head">
            <span>论证路线</span>
            <span className="toc-note">章节名与分段为排版者所加，取自原文用词</span>
          </div>
          {open && <Route active={active} onPick={onPick} />}
        </div>
      </div>
    </>
  );
}

/* ───────── 交叉引用卡片 ───────── */
export interface XState {
  m: Extract<Mark, { k: 'xref' }>;
  rect: DOMRect;
  from: number;
}
export function XrefPop({ x, onClose, onJump }: { x: XState | null; onClose: () => void; onJump: (to: string, from: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; up: boolean } | null>(null);
  useLayoutEffect(() => {
    if (!x) return setPos(null);
    const w = Math.min(340, window.innerWidth - 24);
    const h = ref.current?.offsetHeight ?? 170;
    const below = x.rect.bottom + 12;
    const up = below + h > window.innerHeight - 12 && x.rect.top - 12 - h > 60;
    const left = Math.max(12, Math.min(window.innerWidth - w - 12, x.rect.left + x.rect.width / 2 - w / 2));
    setPos({ left, top: up ? x.rect.top - 12 - h : below, up });
  }, [x]);
  useEffect(() => {
    if (!x) return;
    const close = () => onClose();
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const down = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as HTMLElement).closest?.('.m-xref')) onClose();
    };
    const t = setTimeout(() => window.addEventListener('scroll', close, { passive: true }), 120);
    window.addEventListener('keydown', k);
    window.addEventListener('pointerdown', down);
    return () => {
      clearTimeout(t);
      window.removeEventListener('scroll', close);
      window.removeEventListener('keydown', k);
      window.removeEventListener('pointerdown', down);
    };
  }, [x, onClose]);
  if (!x) return null;
  const target = x.m.to === 'title' ? '题目' : '¶' + x.m.to.slice(1);
  return (
    <div
      ref={ref}
      className={`xpop ui ${pos ? 'show' : ''} ${pos?.up ? 'up' : ''}`}
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? 0, width: Math.min(340, window.innerWidth - 24) }}
      role="dialog"
      aria-label={`交叉引用：${target}`}
    >
      <div className="xpop-head">
        <span className="xpop-rel">{x.m.rel}</span>
        <span className="mono">
          ¶{pad2(x.from)} → {target}
        </span>
      </div>
      <p className="xpop-ex">……{x.m.ex}……</p>
      <button className="xpop-go" onClick={() => onJump(x.m.to, x.from)} autoFocus>
        跳到{target}阅读
        <svg viewBox="0 0 16 10" aria-hidden>
          <path d="M1 5h13M10 1l4 4-4 4" />
        </svg>
      </button>
    </div>
  );
}

/* ───────── 返回按钮 & 提示 ───────── */
export function BackPill({ from, onBack, onDismiss }: { from: number | null; onBack: () => void; onDismiss: () => void }) {
  return (
    <div className={`backpill ui ${from ? 'show' : ''}`} aria-hidden={!from}>
      <button onClick={onBack} tabIndex={from ? 0 : -1}>
        <svg viewBox="0 0 16 12" aria-hidden>
          <path d="M6 1.5 1.5 6 6 10.5M2 6h12.5" />
        </svg>
        回到 ¶{from ? pad2(from) : ''}
      </button>
      <button className="x" onClick={onDismiss} aria-label="关闭" tabIndex={from ? 0 : -1}>
        ×
      </button>
    </div>
  );
}

export function Toast({ msg }: { msg: string | null }) {
  return (
    <div className={`toast ui ${msg ? 'show' : ''}`} role="status">
      {msg}
    </div>
  );
}

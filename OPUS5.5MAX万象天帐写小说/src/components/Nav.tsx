import { useEffect, useRef } from 'react';

export type NavSection = { id: string; label: string; sub?: string; no?: string };
export type ChapterMark = { id: string; no: string; label: string; pos: number };

type Props = {
  sections: NavSection[];
  marks: ChapterMark[];
  progress: number;
  active: string;
  open: boolean;
  setOpen: (v: boolean) => void;
  theme: 'paper' | 'night';
  setTheme: (t: 'paper' | 'night') => void;
  fs: number;
  setFs: (n: number) => void;
  onCover: boolean;
};

const NUM = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

export function levelText(p: number) {
  const cun = Math.round(Math.max(0, Math.min(1, p)) * 100);
  const chi = Math.floor(cun / 10);
  const c = cun % 10;
  if (cun === 0) return '〇尺';
  if (cun === 100) return '十尺';
  return `${chi ? NUM[chi] + '尺' : ''}${c ? NUM[c] + '寸' : chi ? '' : '〇'}`;
}

function jump(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  el.focus({ preventScroll: true });
}

export function Nav(p: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const activeSec = p.sections.find((s) => s.id === p.active);

  useEffect(() => {
    if (!p.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') p.setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const first = panelRef.current?.querySelector<HTMLElement>('button, a');
    first?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [p.open]);

  const go = (id: string) => {
    p.setOpen(false);
    window.setTimeout(() => jump(id), 30);
  };

  const pct = Math.max(0, Math.min(1, p.progress)) * 100;

  return (
    <>
      {/* —— 窄屏顶栏 —— */}
      <header className={`topbar${p.onCover ? ' on-cover' : ''}`}>
        <span className="tb-where">
          {activeSec?.no ? <b>{activeSec.no}</b> : null}
          {activeSec?.label ?? '经手'}
        </span>
        <span className="tb-level" aria-hidden="true">水 {levelText(p.progress)}</span>
        <button
          ref={btnRef}
          className="tb-btn"
          aria-haspopup="dialog"
          aria-expanded={p.open}
          onClick={() => p.setOpen(true)}
        >
          簿目
        </button>
        <span className="tb-water" style={{ width: pct + '%' }} aria-hidden="true" />
        <span className="tb-red" aria-hidden="true" />
      </header>

      {/* —— 宽屏水尺 —— */}
      <nav className={`gauge${p.onCover ? ' on-cover' : ''}`} aria-label="水尺 · 读到哪里">
        <button className="g-menu" aria-haspopup="dialog" aria-expanded={p.open} onClick={() => p.setOpen(true)}>
          簿目
        </button>
        <div className="g-track">
          <div className="g-ebony" aria-hidden="true">
            {NUM.slice(1).map((n, i) => (
              <span key={n} className="g-num" style={{ bottom: `${(i + 1) * 10}%` }}>
                {n}
              </span>
            ))}
            {[50, 60, 70].map((b) => (
              <span key={b} className="g-red" style={{ bottom: b + '%' }} />
            ))}
            <span className="g-carve" style={{ bottom: '63%' }} title="六尺三寸 · 桥" />
          </div>
          <div className="g-water" style={{ height: pct + '%' }} aria-hidden="true">
            <span className="g-wave" />
          </div>
          <span className="g-tick" style={{ bottom: pct + '%' }} aria-hidden="true" />
          {p.marks.map((m) => (
            <button
              key={m.id}
              className={`g-mark${p.active === m.id ? ' is-active' : ''}`}
              style={{ bottom: `${m.pos * 100}%` }}
              onClick={() => jump(m.id)}
              aria-label={`${m.no} · ${m.label}`}
            >
              <i>{m.no}</i>
              {m.label}
            </button>
          ))}
          <span className="g-qiao" style={{ bottom: '63%' }} aria-hidden="true">桥</span>
        </div>
        <span className="g-readout">水　{levelText(p.progress)}</span>
      </nav>

      {/* —— 簿目 —— */}
      <div className={`panel-wrap${p.open ? ' is-open' : ''}`} aria-hidden={!p.open}>
        <div className="panel-back" onClick={() => p.setOpen(false)} />
        <div className="panel" role="dialog" aria-modal="true" aria-label="簿目与读法" ref={panelRef}>
          <div className="panel-head">
            <span className="panel-title">簿目</span>
            <span className="panel-level">今读至　水{levelText(p.progress)}</span>
            <button className="panel-close" onClick={() => p.setOpen(false)} aria-label="收起簿目">
              收
            </button>
          </div>
          <ol className="panel-list">
            {p.sections.map((s) => (
              <li key={s.id}>
                <button className={p.active === s.id ? 'is-active' : ''} onClick={() => go(s.id)} tabIndex={p.open ? 0 : -1}>
                  <span className="pl-no">{s.no ?? '·'}</span>
                  <span className="pl-label">{s.label}</span>
                  {s.sub ? <span className="pl-sub">{s.sub}</span> : null}
                </button>
              </li>
            ))}
          </ol>
          <div className="panel-set">
            <div className="ps-row">
              <span className="ps-k">字号</span>
              <div className="ps-seg" role="group" aria-label="字号">
                {[
                  { v: 0, l: '小' },
                  { v: 1, l: '中' },
                  { v: 2, l: '大' }
                ].map((o) => (
                  <button key={o.v} aria-pressed={p.fs === o.v} onClick={() => p.setFs(o.v)} tabIndex={p.open ? 0 : -1}>
                    {o.l}
                  </button>
                ))}
              </div>
            </div>
            <div className="ps-row">
              <span className="ps-k">底色</span>
              <div className="ps-seg" role="group" aria-label="底色">
                <button aria-pressed={p.theme === 'paper'} onClick={() => p.setTheme('paper')} tabIndex={p.open ? 0 : -1}>
                  纸
                </button>
                <button aria-pressed={p.theme === 'night'} onClick={() => p.setTheme('night')} tabIndex={p.open ? 0 : -1}>
                  夜
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

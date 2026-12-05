import { useEffect } from 'react';
import type { Section } from '../content/sections';

interface Props { sections: Section[]; activeId: string; onJump: (id: string) => void }

export function currentLabel(s: Section) {
  return s.verdict ? `${s.verdict.act}是${s.verdict.crime}` : s.title;
}

function TagItem({ s, active, onJump }: { s: Section; active: boolean; onJump: (id: string) => void }) {
  return (
    <button className={'tag' + (active ? ' active' : '')} onClick={() => onJump(s.id)} aria-current={active ? 'true' : undefined}>
      <span className="n">{s.num}</span>
      <span className="body">
        <span className="main">
          {s.verdict ? <>{s.verdict.act}是<b>{s.verdict.crime}</b></> : s.title}
        </span>
        {s.verdict ? <span className="sub">{s.title}</span> : null}
      </span>
    </button>
  );
}

export default function TagRail({ sections, activeId, onJump }: Props) {
  return (
    <nav className="rail" aria-label="目录">
      <div className="rail-title">目录 · 标签牌</div>
      <ul className="rail-list">
        {sections.map((s) => (
          <li key={s.id}><TagItem s={s} active={s.id === activeId} onJump={onJump} /></li>
        ))}
      </ul>
    </nav>
  );
}

export function MobileToc({ sections, activeId, onJump, open, setOpen }: Props & { open: boolean; setOpen: (v: boolean) => void }) {
  const current = sections.find((s) => s.id === activeId) ?? sections[0];
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, setOpen]);
  return (
    <>
      <button className="fab" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
        <span className="dot" />
        <span className="cur">{currentLabel(current)}</span>
        <span className="lbl">目录</span>
      </button>
      {open ? (
        <div className="overlay" onClick={() => setOpen(false)} role="presentation">
          <div className="overlay-panel" role="dialog" aria-modal="true" aria-label="目录" onClick={(e) => e.stopPropagation()}>
            <div className="overlay-head">
              <span className="kicker">目录 · 标签牌</span>
              <button className="overlay-close" onClick={() => setOpen(false)} aria-label="关闭目录">✕</button>
            </div>
            <ul className="rail-list">
              {sections.map((s) => (
                <li key={s.id}><TagItem s={s} active={s.id === activeId} onJump={onJump} /></li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { blocks } from '../data/book';
import { sectionOfBlock } from '../content/structure';
import { Search, X, CornerDownLeft, ArrowRight } from './Icons';

/* Full-text index over the original source, built once. */
const INDEX = blocks.map((b, i) => ({
  i,
  t: b.seg.map((s) => s.t).join('').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(),
  isHead: b.s.startsWith('Heading') || b.s === 'Title' || b.s === 'Subtitle',
})).filter((x) => x.t.length > 1);

const SUGGESTIONS = ['个体主权', '互不侵犯', '契约互助', 'UBG', '声誉', '自我所有权', '矫正', '自愿'];

function snippet(t: string, term: string) {
  const low = t.toLowerCase();
  const i = low.indexOf(term.toLowerCase());
  const start = Math.max(0, i - 34);
  const text = (start > 0 ? '…' : '') + t.slice(start, i + term.length + 76) + (i + term.length + 76 < t.length ? '…' : '');
  return { text, offset: start > 0 ? i - start + 1 : i };
}

function Marked({ text, at, len }: { text: string; at: number; len: number }) {
  if (at < 0 || at + len > text.length) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="search-mark">{text.slice(at, at + len)}</mark>
      {text.slice(at + len)}
    </>
  );
}

export function SearchOverlay({ open, onClose, onJump }: { open: boolean; onClose: () => void; onJump: (i: number) => void }) {
  const [q, setQ] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      return;
    }
    const t = window.setTimeout(() => inputRef.current?.focus(), 160);
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = '';
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    };
  }, [open]);

  useEffect(() => { setCursor(0); }, [q]);

  const terms = useMemo(() => q.trim().toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const results = useMemo(() => {
    if (!terms.length) return [];
    const out: { i: number; t: string; snip: string; at: number }[] = [];
    for (const x of INDEX) {
      const low = x.t.toLowerCase();
      if (!terms.every((t) => low.includes(t))) continue;
      const { text, offset } = snippet(x.t, terms[0]);
      out.push({ i: x.i, t: x.t, snip: text, at: offset });
      if (out.length >= 80) break;
    }
    return out;
  }, [terms]);

  const pick = (i: number) => { onClose(); window.setTimeout(() => onJump(i), 120); };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault();
      setCursor((c) => {
        const n = Math.min(results.length - 1, c + 1);
        listRef.current?.querySelector<HTMLElement>(`[data-r="${n}"]`)?.scrollIntoView({ block: 'nearest' });
        return n;
      });
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault();
      setCursor((c) => {
        const n = Math.max(0, c - 1);
        listRef.current?.querySelector<HTMLElement>(`[data-r="${n}"]`)?.scrollIntoView({ block: 'nearest' });
        return n;
      });
    } else if (e.key === 'Enter' && results.length) {
      e.preventDefault();
      pick(results[Math.min(cursor, results.length - 1)].i);
    }
  };

  return (
    <div className={`fixed inset-0 z-[80] transition-opacity duration-300 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={!open} inert={!open}>
      <div className="drawer-mask absolute inset-0" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="全文检索"
        className={`absolute left-1/2 top-[8vh] flex max-h-[78vh] w-[min(46rem,92vw)] -translate-x-1/2 flex-col border bg-panel transition-all duration-300 ${open ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'}`}
        style={{ borderColor: 'var(--plate-ring)', boxShadow: '0 40px 100px -30px rgba(0,0,0,.6)' }}
      >
        <div className="flex items-center gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--line)' }}>
          <Search size={18} className="flex-none text-gold" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="检索原文…… 例如「个体主权」「声誉」「矫正」"
            aria-label="检索原文"
            className="w-full bg-transparent font-serif text-[0.95rem] outline-none placeholder:text-faint"
            style={{ color: 'var(--ink)' }}
          />
          {q && (
            <button onClick={() => { setQ(''); inputRef.current?.focus(); }} className="tool-btn !h-7 !min-w-7" aria-label="清空检索">
              <X size={14} />
            </button>
          )}
          <button onClick={onClose} className="tool-btn !h-7 !min-w-7" aria-label="关闭检索"><X size={16} /></button>
        </div>

        <div className="flex items-center justify-between border-b px-4 py-2 font-sans text-[0.68rem] tracking-[0.16em] text-faint" style={{ borderColor: 'var(--line)' }}>
          <span>{terms.length ? `在原文中找到 ${results.length}${results.length >= 80 ? '+' : ''} 处` : '原著全文 · 逐段检索'}</span>
          <span className="hidden items-center gap-2 sm:flex">
            <span className="kbd">↑</span><span className="kbd">↓</span> 选择
            <span className="kbd">↵</span> 跳转
            <span className="kbd">esc</span> 关闭
          </span>
        </div>

        <div ref={listRef} className="min-h-[12rem] flex-1 overflow-y-auto">
          {!terms.length && (
            <div className="px-5 py-6">
              <div className="font-sans text-[0.72rem] font-bold tracking-[0.26em] text-faint">试试这些概念</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="chip transition-all hover:border-gold hover:text-gold" onClick={() => { setQ(s); inputRef.current?.focus(); }}>{s}</button>
                ))}
              </div>
              <p className="mt-5 font-serif text-[0.85rem] leading-relaxed text-mute">
                检索范围覆盖《安康 · 最终答案》全文 859 个原始段落，包括公理、推论、论证与所有批判章节。
              </p>
            </div>
          )}
          {terms.length > 0 && results.length === 0 && (
            <div className="px-5 py-10 text-center">
              <div className="font-serif text-[1rem] font-bold">尚无匹配</div>
              <p className="mt-2 font-sans text-[0.78rem] text-mute">试试更短的关键词，或分别检索多个词（以空格分隔）。</p>
            </div>
          )}
          {results.map((r, n) => {
            const sec = sectionOfBlock(r.i);
            return (
              <button
                key={r.i}
                data-r={n}
                onClick={() => pick(r.i)}
                onMouseEnter={() => setCursor(n)}
                className={`search-row block w-full border-b px-4 py-3 text-left transition-colors ${n === cursor ? 'search-row-on' : ''}`}
                style={{ borderColor: 'var(--line2)' }}
              >
                <div className="flex items-center gap-2 font-mono text-[0.62rem] tracking-[0.16em] text-gold">
                  <span>{sec ? sec.no : '—'}</span>
                  <span className="text-faint">·</span>
                  <span className="truncate text-faint">{sec ? sec.title : '正文'}</span>
                  <ArrowRight size={11} className="ml-auto flex-none opacity-50" />
                </div>
                <div className="mt-1 font-serif text-[0.86rem] leading-relaxed" style={{ color: 'var(--ink)' }}>
                  <Marked text={r.snip} at={r.at} len={terms[0].length} />
                </div>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 border-t px-4 py-2.5 font-sans text-[0.66rem] tracking-[0.14em] text-faint" style={{ borderColor: 'var(--line)' }}>
          <CornerDownLeft size={12} className="text-gold" /> 点击结果将跳转至原文并高亮该段
        </div>
      </div>
    </div>
  );
}

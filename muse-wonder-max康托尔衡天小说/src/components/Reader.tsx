import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft, ChevronRight, List, X, Minus, Plus,
  NotebookPen, Eye, EyeOff, Feather,
} from 'lucide-react';
import { CHAPTERS } from '../novel';
import type { Chapter } from '../novel';

interface Props {
  chapterIdx: number;
  setChapter: (i: number) => void;
  fontIdx: number;
  setFontIdx: (n: number) => void;
  showNotes: boolean;
  setShowNotes: (b: boolean) => void;
}

function SpecialBlock({ kind, text }: { kind: 'artifact' | 'log' | 'letter'; text: string }) {
  if (kind === 'artifact') {
    return (
      <figure className="para-artifact my-7 px-5 py-4 sm:px-7 sm:py-5 rounded-sm">
        <figcaption className="text-[11px] tracking-[0.3em] mb-2" style={{ color: 'var(--ink3)' }}>
          文稿原文 · 英
        </figcaption>
        <p className="font-latin leading-relaxed" style={{ fontSize: '0.94em' }}>{text}</p>
      </figure>
    );
  }
  if (kind === 'log') {
    return (
      <div className="para-log my-8 px-5 py-4 sm:px-6 rounded-sm">
        <div className="text-[11px] tracking-[0.3em] mb-1.5 flex items-center gap-2" style={{ color: 'var(--accent)' }}>
          <Feather size={12} /> 世界线模拟记录
        </div>
        <p className="leading-loose" style={{ fontSize: '0.92em', color: 'var(--ink2)' }}>{text}</p>
      </div>
    );
  }
  return (
    <div className="para-letter my-7 px-5 py-4 sm:px-7 sm:py-5 rounded-sm">
      <div className="text-[11px] tracking-[0.3em] mb-2" style={{ color: 'var(--ink3)' }}>书信（模拟拟作）</div>
      <p className="leading-loose" style={{ fontSize: '0.96em' }}>{text}</p>
    </div>
  );
}

export default function Reader({ chapterIdx, setChapter, fontIdx, setFontIdx, showNotes, setShowNotes }: Props) {
  const chapter: Chapter = CHAPTERS[chapterIdx];
  const [tocOpen, setTocOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);

  const fontSize = 16.5 + fontIdx * 1.6;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setScrollPct(0);
  }, [chapterIdx]);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setScrollPct(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && chapterIdx < CHAPTERS.length - 1) setChapter(chapterIdx + 1);
      if (e.key === 'ArrowLeft' && chapterIdx > 0) setChapter(chapterIdx - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chapterIdx, setChapter]);

  const margByAfter = useMemo(() => {
    const map = new Map<number, NonNullable<Chapter['marginalia']>>();
    (chapter.marginalia ?? []).forEach((m) => {
      const arr = map.get(m.after) ?? [];
      arr.push(m);
      map.set(m.after, arr);
    });
    return map;
  }, [chapter]);

  let firstProseSeen = false;

  return (
    <div className="relative" ref={topRef}>
      {/* 阅读进度 */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-40" style={{ background: 'var(--line)' }}>
        <div className="progress-line h-full transition-[width] duration-150" style={{ width: `${scrollPct * 100}%` }} />
      </div>

      {/* 工具条 */}
      <div className="no-print sticky top-3 z-30 flex justify-center px-3">
        <div
          className="flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 py-1.5 shadow-lg backdrop-blur"
          style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}
        >
          <button
            onClick={() => setChapter(Math.max(0, chapterIdx - 1))}
            disabled={chapterIdx === 0}
            className="p-2 rounded-full disabled:opacity-30 hover:bg-black/5 transition"
            aria-label="上一章"
          >
            <ChevronLeft size={17} />
          </button>
          <button
            onClick={() => setTocOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] hover:bg-black/5 transition whitespace-nowrap"
          >
            <List size={15} />
            <span className="hidden sm:inline">{chapter.no} · {chapter.title}</span>
            <span className="sm:hidden">{chapter.no}</span>
          </button>
          <button
            onClick={() => setChapter(Math.min(CHAPTERS.length - 1, chapterIdx + 1))}
            disabled={chapterIdx === CHAPTERS.length - 1}
            className="p-2 rounded-full disabled:opacity-30 hover:bg-black/5 transition"
            aria-label="下一章"
          >
            <ChevronRight size={17} />
          </button>
          <span className="w-px h-5 mx-0.5" style={{ background: 'var(--line)' }} />
          <button
            onClick={() => setFontIdx(Math.max(0, fontIdx - 1))}
            className="p-2 rounded-full disabled:opacity-30 hover:bg-black/5 transition"
            disabled={fontIdx === 0}
            aria-label="减小字号"
          >
            <Minus size={15} />
          </button>
          <span className="text-[11px] w-6 text-center font-latin" style={{ color: 'var(--ink3)' }}>A{fontIdx + 1}</span>
          <button
            onClick={() => setFontIdx(Math.min(3, fontIdx + 1))}
            className="p-2 rounded-full disabled:opacity-30 hover:bg-black/5 transition"
            disabled={fontIdx === 3}
            aria-label="增大字号"
          >
            <Plus size={15} />
          </button>
          <span className="w-px h-5 mx-0.5" style={{ background: 'var(--line)' }} />
          <button
            onClick={() => setShowNotes(!showNotes)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[12px] hover:bg-black/5 transition"
            aria-label="批注开关"
          >
            {showNotes ? <Eye size={15} /> : <EyeOff size={15} />}
            <span className="hidden sm:inline">批注</span>
          </button>
        </div>
      </div>

      <article className="max-w-[720px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-8 fade-in" key={chapter.id}>
        {/* 章题 */}
        <header className="text-center mb-10">
          <div className="text-[12px] tracking-[0.5em] mb-3" style={{ color: 'var(--accent)' }}>{chapter.no}</div>
          <h1 className="text-3xl sm:text-[42px] font-bold leading-tight tracking-wide">{chapter.title}</h1>
          <div className="mt-4 text-[13px] tracking-[0.2em]" style={{ color: 'var(--ink2)' }}>{chapter.date}</div>
          <div className="mt-6 flex items-center justify-center gap-3" style={{ color: 'var(--line2)' }}>
            <span className="h-px w-16 sm:w-24" style={{ background: 'var(--line2)' }} />
            <span className="font-latin text-sm">ℵ</span>
            <span className="h-px w-16 sm:w-24" style={{ background: 'var(--line2)' }} />
          </div>
        </header>

        {chapter.image && (
          <figure className="mb-10 rise">
            <div className="overflow-hidden rounded-sm shadow-xl" style={{ border: '1px solid var(--line2)' }}>
              <img src={chapter.image} alt={chapter.imageCaption ?? ''} className="w-full sepia-img" loading="lazy" />
            </div>
            {chapter.imageCaption && (
              <figcaption className="mt-2.5 text-center text-[12px] tracking-widest" style={{ color: 'var(--ink3)' }}>
                {chapter.imageCaption}
              </figcaption>
            )}
          </figure>
        )}

        {chapter.epigraph && (
          <blockquote className="mb-10 text-center">
            <p className="font-latin italic text-[17px] sm:text-lg" style={{ color: 'var(--ink2)' }}>“{chapter.epigraph.text}”</p>
            <cite className="not-italic block mt-2 text-[12px] tracking-widest" style={{ color: 'var(--ink3)' }}>{chapter.epigraph.from}</cite>
          </blockquote>
        )}

        {/* 正文 */}
        <div className="prose-chapter" style={{ fontSize, lineHeight: 1.95 }}>
          {chapter.paras.map((raw, i) => {
            const notes = showNotes ? margByAfter.get(i) : undefined;
            let block: React.ReactNode;
            if (raw.startsWith('> ')) {
              block = <SpecialBlock kind="artifact" text={raw.slice(2)} />;
            } else if (raw.startsWith('§ ')) {
              block = <SpecialBlock kind="log" text={raw.slice(2)} />;
            } else if (raw.startsWith('✉ ')) {
              block = <SpecialBlock kind="letter" text={raw.slice(2)} />;
            } else {
              const isFirst = !firstProseSeen;
              firstProseSeen = true;
              block = (
                <p className={`para mb-[1.1em] ${isFirst ? 'para-first dropcap' : ''}`}>{raw}</p>
              );
            }
            return (
              <div key={i}>
                {block}
                {notes?.map((m, j) => (
                  <aside key={j} className="marginalia my-6 ml-1 sm:ml-6 px-4 py-3 rounded-r-sm rise">
                    <div className="flex items-center gap-2 text-[11px] tracking-[0.25em] mb-1.5" style={{ color: 'var(--accent)' }}>
                      <NotebookPen size={12} /> 页边批注 · 康托尔（模拟拟作）
                    </div>
                    <p className="font-latin italic leading-relaxed" style={{ fontSize: '0.93em' }}>{m.de}</p>
                    <p className="mt-1 leading-relaxed" style={{ fontSize: '0.88em', color: 'var(--ink2)' }}>{m.zh}</p>
                  </aside>
                ))}
              </div>
            );
          })}
        </div>

        {/* 章末导航 */}
        <nav className="no-print mt-16 grid grid-cols-2 gap-3 sm:gap-4">
          {chapterIdx > 0 ? (
            <button
              onClick={() => setChapter(chapterIdx - 1)}
              className="text-left px-5 py-4 rounded-sm transition hover:-translate-y-0.5"
              style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}
            >
              <div className="text-[11px] tracking-[0.3em] mb-1 flex items-center gap-1" style={{ color: 'var(--ink3)' }}>
                <ChevronLeft size={12} /> 上一章
              </div>
              <div className="font-bold">{CHAPTERS[chapterIdx - 1].no} · {CHAPTERS[chapterIdx - 1].title}</div>
            </button>
          ) : <span />}
          {chapterIdx < CHAPTERS.length - 1 ? (
            <button
              onClick={() => setChapter(chapterIdx + 1)}
              className="text-right px-5 py-4 rounded-sm transition hover:-translate-y-0.5"
              style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}
            >
              <div className="text-[11px] tracking-[0.3em] mb-1 flex items-center gap-1 justify-end" style={{ color: 'var(--ink3)' }}>
                下一章 <ChevronRight size={12} />
              </div>
              <div className="font-bold">{CHAPTERS[chapterIdx + 1].no} · {CHAPTERS[chapterIdx + 1].title}</div>
            </button>
          ) : (
            <div className="text-right px-5 py-4 rounded-sm" style={{ background: 'var(--accent-soft)', border: '1px dashed var(--line2)' }}>
              <div className="text-[11px] tracking-[0.3em] mb-1" style={{ color: 'var(--ink3)' }}>全文完</div>
              <div className="font-bold" style={{ color: 'var(--accent)' }}>分歧度归零 · 模拟结束</div>
            </div>
          )}
        </nav>
      </article>

      {/* 目录抽屉 */}
      {tocOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setTocOpen(false)} />
          <div className="relative w-[320px] max-w-[86vw] h-full overflow-y-auto nice-scroll shadow-2xl fade-in" style={{ background: 'var(--panel)' }}>
            <div className="sticky top-0 px-5 py-4 flex items-center justify-between" style={{ background: 'var(--panel)', borderBottom: '1px solid var(--line)' }}>
              <div>
                <div className="font-bold tracking-widest">目录</div>
                <div className="text-[11px]" style={{ color: 'var(--ink3)' }}>全十三章 · 点击跳转</div>
              </div>
              <button onClick={() => setTocOpen(false)} className="p-2 rounded-full hover:bg-black/5" aria-label="关闭目录">
                <X size={18} />
              </button>
            </div>
            <ul className="py-2">
              {CHAPTERS.map((c, i) => (
                <li key={c.id}>
                  <button
                    onClick={() => { setChapter(i); setTocOpen(false); }}
                    className="w-full text-left px-5 py-3 transition hover:bg-black/5"
                    style={i === chapterIdx ? { background: 'var(--accent-soft)' } : undefined}
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="text-[11px] tracking-[0.2em] shrink-0" style={{ color: i === chapterIdx ? 'var(--accent)' : 'var(--ink3)' }}>{c.no}</span>
                      <span className="min-w-0">
                        <span className="block font-bold truncate" style={{ color: i === chapterIdx ? 'var(--accent)' : undefined }}>{c.title}</span>
                        <span className="block text-[12px] mt-0.5 truncate" style={{ color: 'var(--ink3)' }}>{c.date}</span>
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
            <div className="px-5 py-4 text-[12px] leading-relaxed" style={{ color: 'var(--ink3)', borderTop: '1px solid var(--line)' }}>
              阅读中可使用键盘 ← → 翻章。批注与书信均为模拟拟作，史实与虚构的分野见「档案 · 史实与虚构」。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

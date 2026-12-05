import { useEffect } from 'react';
import { chapters } from '../content/structure';
import { scrollToId, FS_LABELS, type Theme } from '../hooks';
import { Sun, Moon, Menu, X, Minus, Plus, Type, BookOpen, Search, Eye, EyeOff, Hash } from './Icons';

interface Props {
  theme: Theme;
  onTheme: (o?: { x: number; y: number }) => void;
  fsIdx: number;
  onInc: () => void;
  onDec: () => void;
  progress: number;
  activeChapter: string;
  activeLabel: string;
  tocOpen: boolean;
  setTocOpen: (v: boolean) => void;
  onSearch: () => void;
  focus: boolean;
  onFocus: () => void;
}

export function Toolbar({
  theme, onTheme, fsIdx, onInc, onDec, progress, activeChapter, activeLabel,
  tocOpen, setTocOpen, onSearch, focus, onFocus,
}: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setTocOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setTocOpen]);

  const showLabel = activeChapter !== 'cover' && activeChapter !== 'atlas' && !!activeLabel;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="progress-rail h-[2.5px] w-full">
        <div className="progress-fill h-full" style={{ width: `${progress * 100}%`, transition: 'width 0.15s linear' }} />
      </div>
      <div className="toolbar-shell">
        <div className="mx-auto flex h-14 max-w-[88rem] items-center gap-2 px-3 sm:px-5">
          <button className="flex flex-none items-center gap-2.5" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="回到卷首">
            <span className="seal-stamp h-8 w-8 text-[0.95rem]">安</span>
            <span className="hidden flex-col items-start leading-none sm:flex">
              <span className="font-serif text-[1.02rem] font-black tracking-[0.22em]">安康</span>
              <span className="mt-0.5 font-sans text-[0.6rem] tracking-[0.3em] text-faint">最终答案 · FINAL ANSWER</span>
            </span>
          </button>

          <nav className="ml-3 hidden items-center gap-0.5 min-[1400px]:gap-1 lg:flex" aria-label="章节速览">
            <button className={`tool-btn whitespace-nowrap ${activeChapter === 'cover' ? 'active' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>卷首</button>
            {chapters.map((c) => (
              <button key={c.id} className={`tool-btn whitespace-nowrap ${activeChapter === c.id ? 'active' : ''}`} onClick={() => scrollToId(c.id)}>
                {c.no.replace(/^0/, '')} · {c.short}
              </button>
            ))}
            <button className={`tool-btn whitespace-nowrap ${activeChapter === 'finale' ? 'active' : ''}`} onClick={() => scrollToId('finale')}>终章</button>
          </nav>

          {showLabel && (
            <div className="ml-3 hidden min-w-0 items-center gap-2 min-[1400px]:flex">
              <span className="h-4 w-px" style={{ background: 'var(--line)' }} />
              <span className="truncate font-sans text-[0.72rem] tracking-[0.1em] text-faint" style={{ maxWidth: '16rem' }}>{activeLabel}</span>
              <span className="font-mono text-[0.62rem] tabular text-gold">{Math.round(progress * 100)}%</span>
            </div>
          )}

          <div className="ml-auto flex flex-none items-center gap-1.5">
            <button className="tool-btn border border-line" onClick={onSearch} aria-label="全文检索（快捷键 /）" title="全文检索 · /">
              <Search size={15} /><span className="hidden md:inline">检索</span>
            </button>
            <button className={`tool-btn border border-line ${focus ? 'active' : ''}`} onClick={onFocus} aria-pressed={focus}
              aria-label={focus ? '退出专注模式' : '进入专注模式'} title="专注模式 · F">
              {focus ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
            <div className="flex items-center border border-line bg-bg2/60 px-1 py-0.5" role="group" aria-label="字号调节">
              <button className="tool-btn !h-7 !min-w-7" onClick={onDec} disabled={fsIdx === 0} aria-label="减小字号" style={{ opacity: fsIdx === 0 ? 0.35 : 1 }}><Minus size={13} /></button>
              <span className="hidden items-center gap-1 px-1 font-sans text-[0.68rem] font-semibold tracking-[0.1em] text-mute md:flex">
                <Type size={12} /> {FS_LABELS[fsIdx]}
              </span>
              <button className="tool-btn !h-7 !min-w-7" onClick={onInc} disabled={fsIdx === 5} aria-label="增大字号" style={{ opacity: fsIdx === 5 ? 0.35 : 1 }}><Plus size={13} /></button>
            </div>
            <button data-theme-toggle className="tool-btn border border-line" onClick={(e) => onTheme(e.detail === 0 ? undefined : { x: e.clientX, y: e.clientY })} aria-label={theme === 'dark' ? '切换到白昼模式（快捷键 T）' : '切换到夜航模式（快捷键 T）'} title="昼夜切换 · T">
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span className="hidden sm:inline">{theme === 'dark' ? '白昼' : '夜航'}</span>
            </button>
            <button className="tool-btn border border-line" onClick={() => setTocOpen(!tocOpen)} aria-label="打开目录" aria-expanded={tocOpen}>
              {tocOpen ? <X size={16} /> : <Menu size={16} />}
              <span className="hidden sm:inline">目录</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export function TocDrawer({ open, onClose, active }: { open: boolean; onClose: () => void; active: string }) {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open && document.activeElement instanceof HTMLElement) document.activeElement.blur();
    return () => {
      document.body.style.overflow = '';
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    };
  }, [open]);

  const go = (id: string) => { onClose(); setTimeout(() => scrollToId(id), 60); };

  return (
    <div className={`fixed inset-0 z-[60] transition-opacity duration-300 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={!open} inert={!open}>
      <div className="drawer-mask absolute inset-0" onClick={onClose} />
      <aside className={`absolute right-0 top-0 flex h-full w-[21rem] max-w-[88vw] flex-col border-l border-line bg-panel shadow-2xl transition-transform duration-400 ${open ? 'translate-x-0' : 'translate-x-full'}`} style={{ transitionTimingFunction: 'cubic-bezier(0.22,1,0.36,1)' }}>
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <BookOpen size={18} className="text-gold" />
          <span className="font-serif text-lg font-black tracking-[0.2em]">全书目录</span>
          <button className="tool-btn ml-auto" onClick={onClose} aria-label="关闭目录"><X size={17} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <button className={`toc-link ${active === 'cover' ? 'on' : ''}`} onClick={() => { onClose(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span className="font-mono text-[0.66rem] text-gold">00</span> 卷首 · 致读者
          </button>
          <button className={`toc-link ${active === 'atlas' ? 'on' : ''}`} onClick={() => go('atlas')}>
            <span className="font-mono text-[0.66rem] text-gold">✦</span> 全书导览 · 逻辑星图
          </button>
          {chapters.map((c) => (
            <div key={c.id} className="mt-3">
              <button className={`toc-link font-bold ${active === c.id ? 'on' : ''}`} onClick={() => go(c.id)}>
                <span className="font-mono text-[0.66rem] text-gold">{c.no}</span>
                <span className="font-serif">{c.cn} · {c.title}</span>
              </button>
              <div className="ml-3 border-l border-line pl-2">
                {c.sections.filter((s) => s.no !== '引').map((s) => (
                  <button key={s.id} className={`toc-link ${active === s.id ? 'on' : ''}`} onClick={() => go(s.id)}>
                    <span className="font-mono text-[0.64rem] text-faint">{s.no}</span>
                    <span>{s.title.length > 16 ? s.title.slice(0, 16) + '…' : s.title}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button className={`toc-link mt-3 ${active === 'index' ? 'on' : ''}`} onClick={() => go('index')}>
            <span className="font-mono text-[0.66rem] text-gold"><Hash size={11} /></span> 概念索引 · 词频星丛
          </button>
          <button className={`toc-link ${active === 'finale' ? 'on' : ''}`} onClick={() => go('finale')}>
            <span className="font-mono text-[0.66rem] text-gold">∎</span> 最终宣言 · 版权页
          </button>
        </div>
        <div className="border-t border-line px-5 py-3 font-sans text-[0.68rem] leading-relaxed tracking-[0.1em] text-faint">
          原文全载 · 昼夜双景 · 六级字号<br />
          <span className="inline-flex items-center gap-1.5"><span className="kbd">/</span> 检索 <span className="kbd">F</span> 专注 <span className="kbd">T</span> 换景</span>
        </div>
      </aside>
    </div>
  );
}

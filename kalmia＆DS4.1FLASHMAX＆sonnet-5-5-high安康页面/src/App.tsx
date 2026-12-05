import { useCallback, useMemo, useState } from 'react';
import { chapters, allSections } from './content/structure';
import {
  useTheme, useFontSize, useProgress, useRevealObserver, useScrollSpy,
  useSavePosition, useFocusMode, useShortcuts, jumpToBlock, usePointerLight,
} from './hooks';
import { Ambient } from './components/Ambient';
import { Toolbar, TocDrawer } from './components/Toolbar';
import { Cover } from './components/Cover';
import { Atlas } from './components/Atlas';
import { ChapterShell } from './components/ChapterShell';
import { Interlude } from './components/Interlude';
import { Concordance } from './components/Concordance';
import { Finale } from './components/Finale';
import { SearchOverlay } from './components/SearchOverlay';
import { Lantern } from './components/Lantern';
import { SideRail } from './components/SideRail';
import { ArrowUp } from './components/Icons';

export default function App() {
  const { theme, toggle } = useTheme();
  const { idx, inc, dec } = useFontSize();
  const progress = useProgress();
  const { focus, toggleFocus } = useFocusMode();
  useRevealObserver();
  usePointerLight();
  const [tocOpen, setTocOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const spyIds = useMemo(
    () => ['cover', 'atlas', ...chapters.flatMap((c) => [c.id, ...c.sections.map((s) => s.id)]), 'index', 'finale'],
    [],
  );
  const active = useScrollSpy(spyIds);
  useSavePosition(active);

  const activeChapter = useMemo(() => {
    if (['cover', 'atlas', 'index', 'finale'].includes(active)) return active;
    for (const c of chapters) {
      if (active === c.id || c.sections.some((s) => s.id === active)) return c.id;
    }
    return 'cover';
  }, [active]);

  const activeLabel = useMemo(() => {
    if (active === 'cover') return '卷首 · 致读者';
    if (active === 'atlas') return '全书导览 · 逻辑星图';
    if (active === 'index') return '概念索引 · 词频星丛';
    if (active === 'finale') return '最终宣言 · 版权页';
    const c = chapters.find((x) => x.id === active);
    if (c) return `${c.cn} · ${c.title}`;
    const s = allSections.find((x) => x.id === active);
    return s ? `${s.no} · ${s.title}` : '';
  }, [active]);

  const openSearch = useCallback(() => { setTocOpen(false); setSearchOpen(true); }, []);

  useShortcuts({
    search: openSearch,
    focus: toggleFocus,
    theme: toggle,
    inc,
    dec,
    escape: () => { setSearchOpen(false); setTocOpen(false); },
  });

  const onJump = useCallback((i: number) => { jumpToBlock(i); }, []);

  return (
    <div className="grain relative min-h-screen">
      <Ambient theme={theme} />
      <Lantern />
      <div className="blueprint-bg pointer-events-none fixed inset-0 z-0" aria-hidden />

      <Toolbar
        theme={theme}
        onTheme={toggle}
        fsIdx={idx}
        onInc={inc}
        onDec={dec}
        progress={progress}
        activeChapter={activeChapter}
        activeLabel={activeLabel}
        tocOpen={tocOpen}
        setTocOpen={(v) => { if (v) setSearchOpen(false); setTocOpen(v); }}
        onSearch={openSearch}
        focus={focus}
        onFocus={toggleFocus}
      />
      <SideRail active={active} order={spyIds} visible={active !== 'cover' && !focus} />
      <TocDrawer open={tocOpen} onClose={() => setTocOpen(false)} active={active} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} onJump={onJump} />

      <main className="relative z-10">
        <Cover theme={theme} onSearch={openSearch} />
        <Atlas />
        {chapters.map((c, i) => (
          <div key={c.id}>
            <ChapterShell ch={c} next={chapters[i + 1]} />
            <Interlude ch={c} next={chapters[i + 1]} />
          </div>
        ))}
        <Concordance />
        <Finale />
      </main>

      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="回到顶部"
        className="fixed bottom-6 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border bg-panel text-gold transition-all duration-500 hover:scale-110"
        style={{
          borderColor: 'var(--plate-ring)',
          boxShadow: 'var(--shadow)',
          opacity: progress > 0.04 ? 1 : 0,
          transform: progress > 0.04 ? 'none' : 'translateY(16px)',
          pointerEvents: progress > 0.04 ? 'auto' : 'none',
        }}
      >
        <ArrowUp size={18} />
      </button>
    </div>
  );
}

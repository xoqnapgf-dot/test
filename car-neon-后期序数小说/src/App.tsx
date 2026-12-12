import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { APPENDIX_SECTIONS, AppendixView } from './components/AppendixView';
import { NovelView } from './components/NovelView';
import { FontScale, SpineNav, ThemeMode, Volume } from './components/SpineNav';
import { NOVEL_CHAPTERS } from './data/novel';

function safeGetStorage<T extends string>(key: string, fallback: T, allowed: readonly T[]): T {
  try {
    const v = window.localStorage.getItem(key) as T | null;
    if (v && allowed.includes(v)) return v;
  } catch {
    // Ignore storage restriction inside file:// or sandboxed iframes
  }
  return fallback;
}

function safeSetStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage restriction inside file:// or sandboxed iframes
  }
}

function initialVolumeFromHash(): Volume {
  try {
    const h = window.location.hash.replace(/^#/, '');
    if (h === 'appendix' || h.startsWith('app-') || h.startsWith('m-')) {
      return 'appendix';
    }
  } catch {
    // Ignore
  }
  return 'novel';
}

export function App() {
  const [volume, setVolume] = useState<Volume>(initialVolumeFromHash);
  const [theme, setTheme] = useState<ThemeMode>(() =>
    safeGetStorage('diye-theme', 'day', ['day', 'lamp'] as const)
  );
  const [fontScale, setFontScale] = useState<FontScale>(() =>
    safeGetStorage('diye-font', 'md', ['sm', 'md', 'lg'] as const)
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [activeId, setActiveId] = useState<string>(() =>
    initialVolumeFromHash() === 'appendix' ? APPENDIX_SECTIONS[0].id : NOVEL_CHAPTERS[0].id
  );
  const [highlightedParagraph, setHighlightedParagraph] = useState<string | null>(null);
  const [appendixReturnY, setAppendixReturnY] = useState<number | null>(null);

  const highlightTimerRef = useRef<number | null>(null);
  const novelSavedYRef = useRef<number>(0);
  const pendingScrollRef = useRef<{ type: 'top'; y: number } | { type: 'el'; id: string; block: ScrollLogicalPosition } | null>(null);

  // Sync theme, volume, and font scale attributes to <html> for seamless canvas background
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.volume = volume;
    root.dataset.theme = theme;
    root.dataset.font = fontScale;
    document.title = volume === 'novel' ? '底页 — 南廊账局退档抄手记事' : '底页 · 数理校勘别册';
  }, [volume, theme, fontScale]);

  const handleChangeTheme = useCallback((next: ThemeMode) => {
    setTheme(next);
    safeSetStorage('diye-theme', next);
  }, []);

  const handleChangeFontScale = useCallback((next: FontScale) => {
    setFontScale(next);
    safeSetStorage('diye-font', next);
  }, []);

  // Scroll spy & ratio calculation (rAF-throttled; never hides content)
  useEffect(() => {
    const ids =
      volume === 'novel'
        ? NOVEL_CHAPTERS.map((c) => c.id)
        : APPENDIX_SECTIONS.map((s) => s.id);

    let raf = 0;
    const measure = () => {
      raf = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      setScrollRatio(Math.min(1, Math.max(0, y / maxScroll)));

      const threshold = window.innerWidth < 1024 ? 110 : 140;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = id;
        } else {
          break;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [volume]);

  // Honor initial deep hash on load (e.g. #ch-4 or #app-diagrams)
  useEffect(() => {
    const h = window.location.hash.replace(/^#/, '');
    if (!h) return;
    const id = window.requestAnimationFrame(() => {
      const target = document.getElementById(h);
      if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Sync browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash.replace(/^#/, '');
      if (!h) return;
      const targetVol: Volume =
        h === 'appendix' || h.startsWith('app-') || h.startsWith('m-') ? 'appendix' : 'novel';
      setVolume(targetVol);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(h);
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Cleanup highlight timer
  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  // Execute pending scroll synchronously right after React commits the switched volume DOM
  useLayoutEffect(() => {
    const pending = pendingScrollRef.current;
    if (!pending) return;
    pendingScrollRef.current = null;
    if (pending.type === 'top') {
      window.scrollTo({ top: pending.y, left: 0, behavior: 'auto' });
    } else {
      const el = document.getElementById(pending.id);
      if (el) el.scrollIntoView({ behavior: 'auto', block: pending.block });
    }
  }, [volume, highlightedParagraph]);

  const handleSelectVolume = useCallback(
    (next: Volume) => {
      if (next === volume) {
        setDrawerOpen(false);
        return;
      }
      if (volume === 'novel') {
        novelSavedYRef.current = window.scrollY;
      }
      pendingScrollRef.current = { type: 'top', y: next === 'novel' ? novelSavedYRef.current : 0 };
      setAppendixReturnY(null);
      setHighlightedParagraph(null);
      setVolume(next);
      setDrawerOpen(false);
    },
    [volume]
  );

  const handleJumpNovelChapter = useCallback(
    (chapterId: string) => {
      setDrawerOpen(false);
      setAppendixReturnY(null);
      if (volume !== 'novel') {
        pendingScrollRef.current = { type: 'el', id: chapterId, block: 'start' };
        setVolume('novel');
      } else {
        const el = document.getElementById(chapterId);
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    },
    [volume]
  );

  const handleJumpAppendixSection = useCallback(
    (sectionId: string) => {
      setDrawerOpen(false);
      if (volume === 'novel') {
        novelSavedYRef.current = window.scrollY;
        pendingScrollRef.current = { type: 'el', id: sectionId, block: 'start' };
        setVolume('appendix');
      } else {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    },
    [volume]
  );

  const handleJumpToNovelParagraph = useCallback(
    (_chapterId: string, paragraphId: string) => {
      setAppendixReturnY(window.scrollY);
      pendingScrollRef.current = { type: 'el', id: paragraphId, block: 'center' };
      setVolume('novel');
      setHighlightedParagraph(paragraphId);
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedParagraph(null);
      }, 6500);
    },
    []
  );

  const handleReturnToAppendix = useCallback(() => {
    const saved = appendixReturnY ?? 0;
    pendingScrollRef.current = { type: 'top', y: saved };
    setAppendixReturnY(null);
    setHighlightedParagraph(null);
    setVolume('appendix');
  }, [appendixReturnY]);

  const handleOpenAppendixFromNovel = useCallback(() => {
    novelSavedYRef.current = window.scrollY;
    pendingScrollRef.current = { type: 'top', y: 0 };
    setAppendixReturnY(null);
    setVolume('appendix');
  }, []);

  const handleScrollTop = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  return (
    <div className={`book-frame is-${volume}`}>
      <SpineNav
        volume={volume}
        activeId={activeId}
        scrollRatio={scrollRatio}
        drawerOpen={drawerOpen}
        theme={theme}
        fontScale={fontScale}
        onToggleDrawer={setDrawerOpen}
        onSelectVolume={handleSelectVolume}
        onJumpNovelChapter={handleJumpNovelChapter}
        onJumpAppendixSection={handleJumpAppendixSection}
        onScrollTop={handleScrollTop}
        onChangeTheme={handleChangeTheme}
        onChangeFontScale={handleChangeFontScale}
      />

      <main className="book-main">
        {volume === 'novel' ? (
          <NovelView
            highlightedParagraph={highlightedParagraph}
            canReturnToAppendix={appendixReturnY !== null}
            onReturnToAppendix={handleReturnToAppendix}
            onOpenAppendix={handleOpenAppendixFromNovel}
          />
        ) : (
          <AppendixView
            onJumpToNovelParagraph={handleJumpToNovelParagraph}
            onReturnToNovel={() => handleSelectVolume('novel')}
          />
        )}
      </main>
    </div>
  );
}

export default App;

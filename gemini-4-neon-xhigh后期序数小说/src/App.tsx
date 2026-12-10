import { useEffect, useState, useCallback } from 'react';
import { NovelView } from './components/NovelView';
import { AppendixView } from './components/AppendixView';
import {
  StairNav,
  ViewMode,
  FontSizeKey,
  PaperToneKey,
} from './components/StairNav';

const FONT_SIZE_MAP: Record<FontSizeKey, string> = {
  sm: 'text-[17px] sm:text-[17.5px]',
  md: 'text-[18.5px] sm:text-[19.5px]',
  lg: 'text-[20.5px] sm:text-[21.5px]',
};

export function App() {
  const [view, setView] = useState<ViewMode>(() => {
    if (typeof window !== 'undefined') {
      const h = window.location.hash.replace('#', '');
      if (h === 'appendix' || h.startsWith('app-') || h.startsWith('fig-')) {
        return 'appendix';
      }
    }
    return 'novel';
  });

  const [activeSectionId, setActiveSectionId] = useState<string>(
    view === 'novel' ? 'sec-1' : 'app-collapse'
  );
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<FontSizeKey>('sm');
  const [paperTone, setPaperTone] = useState<PaperToneKey>('rice');
  const [highlightedParaId, setHighlightedParaId] = useState<string | null>(null);

  // Sync paper tone attribute on root element
  useEffect(() => {
    document.documentElement.setAttribute('data-paper', paperTone);
  }, [paperTone]);

  // Track which section is currently in view (works reliably on reload, jump, and inside iframe)
  useEffect(() => {
    const updateActive = () => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>('[data-nav-section]')
      );
      if (nodes.length === 0) return;

      const threshold = window.innerHeight * 0.3;
      let current = nodes[0].getAttribute('data-nav-section') || '';
      for (const el of nodes) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = el.getAttribute('data-nav-section') || current;
        }
      }
      setActiveSectionId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, [view]);

  // Handle initial hash jump cleanly on load/refresh
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash && hash !== 'appendix') {
      requestAnimationFrame(() => {
        const target = document.getElementById(hash);
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
      });
    }
  }, []);

  const handleSwitchView = useCallback((nextView: ViewMode) => {
    setView(nextView);
    setActiveSectionId(nextView === 'novel' ? 'sec-1' : 'app-collapse');
    try {
      window.history.replaceState(
        null,
        '',
        nextView === 'appendix' ? '#appendix' : '#sec-1'
      );
    } catch {
      // Ignore in sandboxed iframe/file:// contexts where history API may be restricted
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpSection = useCallback(
    (targetView: ViewMode, sectionId: string) => {
      const scrollToTarget = () => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setActiveSectionId(sectionId);
          try {
            window.history.replaceState(null, '', `#${sectionId}`);
          } catch {
            // Safe fallback
          }
        }
      };

      if (view !== targetView) {
        setView(targetView);
        setActiveSectionId(sectionId);
        requestAnimationFrame(() => {
          requestAnimationFrame(scrollToTarget);
        });
      } else {
        scrollToTarget();
      }
    },
    [view]
  );

  const handleJumpToNovelPara = useCallback((paragraphId: string) => {
    setView('novel');
    setHighlightedParaId(paragraphId);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(paragraphId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
    window.setTimeout(() => {
      setHighlightedParaId((cur) => (cur === paragraphId ? null : cur));
    }, 3600);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--paper-bg)] text-[var(--ink-primary)] transition-colors duration-200 selection:bg-[var(--accent-wall)]/20">
      {/* Unified Sticky Folio Running-Header + Outer-Margin Stair-Ruler + Drawer */}
      <StairNav
        view={view}
        activeSectionId={activeSectionId}
        drawerOpen={drawerOpen}
        setDrawerOpen={setDrawerOpen}
        onSwitchView={handleSwitchView}
        onJumpSection={handleJumpSection}
        fontSize={fontSize}
        setFontSize={setFontSize}
        paperTone={paperTone}
        setPaperTone={setPaperTone}
      />

      {/* Main Content */}
      <main>
        {view === 'novel' ? (
          <NovelView
            fontSizeClass={FONT_SIZE_MAP[fontSize]}
            onOpenAppendix={() => handleSwitchView('appendix')}
            highlightedParaId={highlightedParaId}
          />
        ) : (
          <AppendixView
            onJumpToNovel={handleJumpToNovelPara}
            onReturnToNovel={() => handleSwitchView('novel')}
          />
        )}
      </main>
    </div>
  );
}

export default App;

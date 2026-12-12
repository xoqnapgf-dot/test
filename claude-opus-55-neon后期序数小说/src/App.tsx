import { useCallback, useEffect, useState } from 'react';
import { Novel } from './Novel';
import { Appendix, APP_SECTIONS } from './Appendix';
import { chapters, CN } from './story';

type View = 'novel' | 'appendix';
type Theme = 'paper' | 'night';
type Size = 'normal' | 'large';

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(key: string, val: string) {
  try {
    localStorage.setItem(key, val);
  } catch {
    // 忽略 file:// 或沙盒 iframe 中的存储限制
  }
}

function viewFromHash(): View {
  const h = decodeURIComponent(location.hash || '');
  return h.startsWith('#a-') || h === '#appendix' ? 'appendix' : 'novel';
}

function scrollToHash() {
  const h = decodeURIComponent(location.hash || '').slice(1);
  if (!h) return;
  if (h === 'top' || h === 'appendix') {
    window.scrollTo(0, 0);
    return;
  }
  const el = document.getElementById(h);
  if (el) el.scrollIntoView({ block: 'start' });
}

/** 追踪当前阅读章节、章内进度及整页进度 */
function useProgress(view: View) {
  const [pos, setPos] = useState<{ view: View; idx: number; frac: number; total: number }>({
    view,
    idx: -1,
    frac: 0,
    total: 0,
  });
  useEffect(() => {
    let raf = 0;
    const ids = view === 'novel' ? chapters.map((c) => c.id) : APP_SECTIONS.map((s) => s.id);
    const measure = () => {
      raf = 0;
      const y = window.scrollY + Math.min(window.innerHeight * 0.28, 220);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const total = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      let idx = -1;
      let frac = 0;
      for (let i = 0; i < ids.length; i++) {
        const el = document.getElementById(ids[i]);
        if (!el) continue;
        const top = el.offsetTop;
        const h = el.offsetHeight;
        if (y >= top) {
          idx = i;
          frac = Math.min(1, Math.max(0, (y - top) / Math.max(1, h)));
        }
      }
      setPos({ view, idx, frac, total });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [view]);
  return pos.view === view ? pos : { view, idx: -1, frac: 0, total: 0 };
}

function Prefs({
  theme,
  size,
  onTheme,
  onSize,
}: {
  theme: Theme;
  size: Size;
  onTheme: () => void;
  onSize: () => void;
}) {
  return (
    <div className="prefs" aria-label="阅读设置">
      <button onClick={onSize} aria-pressed={size === 'large'} title="切换字号">
        {size === 'large' ? '标准字' : '大字'}
      </button>
      <span aria-hidden>·</span>
      <button onClick={onTheme} aria-pressed={theme === 'night'} title="切换纸色">
        {theme === 'night' ? '暖纸' : '暗纸'}
      </button>
    </div>
  );
}

function RoadNav({
  view,
  pos,
  go,
  onPick,
  prefs,
}: {
  view: View;
  pos: { idx: number; frac: number };
  go: (h: string) => void;
  onPick?: () => void;
  prefs: React.ReactNode;
}) {
  const pick = (h: string) => {
    go(h);
    onPick?.();
  };
  if (view === 'appendix') {
    return (
      <nav className="roadnav app" aria-label="附录目录">
        <button className="rn-home" onClick={() => pick('#top')}>
          ← 回到正文
        </button>
        <ol>
          {APP_SECTIONS.map((s, i) => {
            const here = i === pos.idx;
            return (
              <li key={s.id} className={here ? 'here' : ''}>
                <button onClick={() => pick(`#${s.id}`)} aria-current={here ? 'true' : undefined}>
                  {s.label}
                </button>
              </li>
            );
          })}
        </ol>
        {prefs}
      </nav>
    );
  }
  return (
    <nav className="roadnav" aria-label="目录">
      <button className="rn-home" onClick={() => pick('#top')} title="往回跳：几步就到家">
        家
      </button>
      <ol>
        {chapters.map((c, i) => {
          const state = i < pos.idx ? 'past' : i === pos.idx ? 'here' : 'ahead';
          return (
            <li key={c.id} className={state}>
              <button onClick={() => pick(`#${c.id}`)} aria-current={state === 'here' ? 'true' : undefined}>
                <span className="rn-gate" />
                <span className="rn-num">{CN[i]}</span>
                <span className="rn-title">{c.title}</span>
              </button>
              {state === 'here' && (
                <span className="rn-walker" style={{ top: `${pos.frac * 100}%` }} aria-hidden />
              )}
            </li>
          );
        })}
      </ol>
      <button className="rn-app" onClick={() => pick('#appendix')}>
        附录
      </button>
      {prefs}
    </nav>
  );
}

export default function App() {
  const [view, setView] = useState<View>(viewFromHash);
  const [sheet, setSheet] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => (safeGet('wqj-theme') === 'night' ? 'night' : 'paper'));
  const [size, setSize] = useState<Size>(() => (safeGet('wqj-size') === 'large' ? 'large' : 'normal'));
  const pos = useProgress(view);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    safeSet('wqj-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.size = size;
    safeSet('wqj-size', size);
  }, [size]);

  useEffect(() => {
    const onHash = () => {
      const v = viewFromHash();
      setView(v);
      setSheet(false);
      requestAnimationFrame(() => requestAnimationFrame(scrollToHash));
    };
    window.addEventListener('hashchange', onHash);
    // 首次带锚点打开（含中段刷新）
    if (location.hash) {
      requestAnimationFrame(() => requestAnimationFrame(scrollToHash));
    }
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheet(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [sheet]);

  const go = useCallback((h: string) => {
    if (location.hash === h) {
      const v = viewFromHash();
      setView(v);
      requestAnimationFrame(() => requestAnimationFrame(scrollToHash));
    } else {
      location.hash = h;
    }
  }, []);

  useEffect(() => {
    document.title = view === 'appendix' ? '附录 · 往前寄' : '往前寄';
  }, [view]);

  const currentLabel =
    view === 'novel'
      ? pos.idx >= 0 && chapters[pos.idx]
        ? `${CN[pos.idx]} · ${chapters[pos.idx].title}`
        : '往前寄'
      : pos.idx >= 0 && APP_SECTIONS[pos.idx]
        ? `附录 · ${APP_SECTIONS[pos.idx].label}`
        : '附录';

  const prefsNode = (
    <Prefs
      theme={theme}
      size={size}
      onTheme={() => setTheme((t) => (t === 'paper' ? 'night' : 'paper'))}
      onSize={() => setSize((s) => (s === 'normal' ? 'large' : 'normal'))}
    />
  );

  return (
    <div className={`app view-${view}`}>
      {/* 窄屏书眉栏：始终可见、一步打开目录、绝不遮挡正文 */}
      <header className="topbar">
        <span className="tb-where">{currentLabel}</span>
        <div className="tb-actions">
          <button onClick={() => setSheet(true)} aria-haspopup="dialog" aria-expanded={sheet}>
            目录
          </button>
          <button className="tb-switch" onClick={() => go(view === 'novel' ? '#appendix' : '#top')}>
            {view === 'novel' ? '附录' : '正文'}
          </button>
        </div>
        <span className="tb-progress" style={{ transform: `scaleX(${pos.total})` }} aria-hidden />
      </header>

      {/* 宽屏左侧路形导航 */}
      <aside className="rail">
        <RoadNav view={view} pos={pos} go={go} prefs={prefsNode} />
      </aside>

      <main className="main">
        {view === 'novel' ? (
          <Novel onAppendix={() => go('#appendix')} onGo={go} />
        ) : (
          <Appendix onBack={() => go('#top')} onGo={go} />
        )}
      </main>

      {sheet && (
        <div className="sheet-wrap" onClick={() => setSheet(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="目录">
            <div className="sheet-bar">
              <span>{view === 'appendix' ? '附录目录' : '往前寄 · 目录'}</span>
              <button onClick={() => setSheet(false)} aria-label="关闭目录">
                关上
              </button>
            </div>
            <RoadNav view={view} pos={pos} go={go} onPick={() => setSheet(false)} prefs={prefsNode} />
          </div>
        </div>
      )}
    </div>
  );
}

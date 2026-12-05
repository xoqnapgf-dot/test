import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun, BookOpen, Layers, GitBranch, Users, Scale, Home } from 'lucide-react';
import Cover from './components/Cover';
import Reader from './components/Reader';
import Ladder from './components/Ladder';
import Timeline from './components/Timeline';
import Archive from './components/Archive';

type View = 'cover' | 'read' | 'ladder' | 'timeline' | 'people' | 'facts';

const NAV: { id: View; label: string; icon: React.ElementType }[] = [
  { id: 'cover', label: '封面', icon: Home },
  { id: 'read', label: '正文', icon: BookOpen },
  { id: 'ladder', label: '量级长廊', icon: Layers },
  { id: 'timeline', label: '双时间线', icon: GitBranch },
  { id: 'people', label: '人物', icon: Users },
  { id: 'facts', label: '考据', icon: Scale },
];

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<View>('cover');
  const [chapter, setChapterState] = useState<number>(() => load('misdelivery:chapter', 0));
  const [fontIdx, setFontIdx] = useState<number>(() => load('misdelivery:font', 1));
  const [night, setNight] = useState<boolean>(() => load('misdelivery:night', false));
  const [showNotes, setShowNotes] = useState<boolean>(() => load('misdelivery:notes', true));

  useEffect(() => { try { localStorage.setItem('misdelivery:chapter', JSON.stringify(chapter)); } catch { /* ignore */ } }, [chapter]);
  useEffect(() => { try { localStorage.setItem('misdelivery:font', JSON.stringify(fontIdx)); } catch { /* ignore */ } }, [fontIdx]);
  useEffect(() => { try { localStorage.setItem('misdelivery:night', JSON.stringify(night)); } catch { /* ignore */ } }, [night]);
  useEffect(() => { try { localStorage.setItem('misdelivery:notes', JSON.stringify(showNotes)); } catch { /* ignore */ } }, [showNotes]);

  const go = useCallback((v: View) => {
    setView(v);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const setChapter = useCallback((i: number) => setChapterState(i), []);

  const readChapter = useCallback((i: number) => {
    setChapterState(i);
    go('read');
  }, [go]);

  return (
    <div className={`${night ? 'theme-night' : ''} min-h-screen paper-tex transition-colors duration-500`} style={{ background: 'var(--bg)', color: 'var(--ink)' }}>
      {/* 顶栏 */}
      <header className="no-print sticky top-0 z-40 backdrop-blur-md" style={{ background: 'color-mix(in srgb, var(--bg) 82%, transparent)', borderBottom: '1px solid var(--line)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-[58px] flex items-center gap-3">
          <button onClick={() => go('cover')} className="flex items-center gap-2.5 shrink-0 group">
            <span className="seal inline-flex items-center justify-center w-8 h-8 rounded-[3px] font-hand text-[15px] pt-0.5">衡天</span>
            <span className="text-left leading-tight hidden xs:block sm:block">
              <span className="block font-black tracking-[0.2em] text-[14px]">绝对无限的误投</span>
              <span className="block text-[9.5px] tracking-[0.3em]" style={{ color: 'var(--ink3)' }}>1900 · 康托尔收到一份文本</span>
            </span>
          </button>

          <nav className="ml-auto flex items-center gap-0.5 sm:gap-1 overflow-x-auto nice-scroll">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-full text-[12.5px] sm:text-[13px] tracking-widest whitespace-nowrap transition"
                style={
                  view === n.id
                    ? { background: 'var(--accent)', color: '#f8efdb' }
                    : { color: 'var(--ink2)' }
                }
              >
                <n.icon size={14} />
                <span className="hidden md:inline">{n.label}</span>
              </button>
            ))}
            <button
              onClick={() => setNight(!night)}
              className="ml-1 p-2 rounded-full transition hover:bg-black/5 shrink-0"
              aria-label={night ? '切换到日间纸面' : '切换到夜间模式'}
              style={{ color: 'var(--ink2)' }}
            >
              {night ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </nav>
        </div>
      </header>

      <main>
        {view === 'cover' && (
          <Cover
            savedChapter={chapter}
            onStart={() => go('read')}
            onReadChapter={readChapter}
            onNav={(v) => go(v as View)}
          />
        )}
        {view === 'read' && (
          <Reader
            chapterIdx={chapter}
            setChapter={setChapter}
            fontIdx={fontIdx}
            setFontIdx={setFontIdx}
            showNotes={showNotes}
            setShowNotes={setShowNotes}
          />
        )}
        {view === 'ladder' && <Ladder />}
        {view === 'timeline' && <Timeline />}
        {view === 'people' && <Archive key="people" initial="people" />}
        {view === 'facts' && <Archive key="facts" initial="facts" />}
      </main>

      <footer className="no-print" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center gap-4 justify-between text-[12px] tracking-[0.2em]" style={{ color: 'var(--ink3)' }}>
          <span className="font-latin">ℵ₀ — the first step after the finite has run out.</span>
          <span>《绝对无限的误投》· 世界线模拟 · 史实与虚构分开存档</span>
          <button onClick={() => go('facts')} className="underline underline-offset-4 hover:opacity-80">考据与声明</button>
        </div>
      </footer>
    </div>
  );
}

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  Compass,
  Copy,
  Download,
  Eye,
  FileText,
  Hash,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  MANUSCRIPT_PARAGRAPHS,
  MANUSCRIPT_SECTIONS,
  TOTAL_MANUSCRIPT_CHARS,
  TOTAL_MANUSCRIPT_PARAS,
  type ManuscriptParagraph,
} from './data/manuscriptData';
import { HERO_ART } from './data/editorial';
import { PROPOSITIONS } from './data/infographicData';
import { HeroArtwork, SmartArtwork } from './components/SmartArtwork';
import { ProceduralAstrolabeCanvas } from './components/ProceduralAstrolabeCanvas';
import { ChapterLogicSvgDiagram } from './components/LogicVisualDiagrams';
import {
  PreambleInfographic,
  Prop1Infographic,
  Prop2Infographic,
  Prop3Infographic,
  Prop4Infographic,
  Prop5Infographic,
  Prop6Infographic,
} from './components/InfographicModules';
import { Reveal, prefersReducedMotion } from './components/ui';

type ThemeMode = 'dark' | 'light';
type ReadingMode = 'curated' | 'pure_verbatim' | 'atlas';

const FS_MIN = 0.85;
const FS_MAX = 1.5;
const FS_STEP = 0.08;
const FONT_PRESETS = [
  { label: '紧凑', value: 0.88 },
  { label: '标准', value: 1.0 },
  { label: '舒适', value: 1.12 },
  { label: '大字', value: 1.25 },
  { label: '特大', value: 1.4 },
];

const MODES: { id: ReadingMode; label: string; short: string; icon: React.ElementType; desc: string }[] = [
  { id: 'curated', label: '图文精读', short: '精读', icon: Sparkles, desc: '原文 + 图版 + 一图读懂 + 交互梳理 + 编者批注' },
  { id: 'pure_verbatim', label: '纯净原文', short: '原文', icon: FileText, desc: '只显示原文的全部 47 段，没有任何编者内容' },
  { id: 'atlas', label: '图谱速览', short: '图谱', icon: Compass, desc: '不含正文，只看各章提要、图版与交互梳理' },
];

const readPref = <T,>(key: string, fallback: T, valid: (v: unknown) => boolean): T => {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    const v = JSON.parse(raw) as unknown;
    return valid(v) ? (v as T) : fallback;
  } catch {
    return fallback;
  }
};
const writePref = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable (private mode / file://) */
  }
};

const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};

const pad2 = (n: number) => String(n).padStart(2, '0');
const chipFor = (t: 'foundation' | 'refuted' | 'dialectical') =>
  t === 'refuted' ? 'chip-seal' : t === 'dialectical' ? 'chip-blue' : 'chip-gold';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
  );
  const [fontScale, setFontScale] = useState<number>(() =>
    readPref('xll-fs', 1, (v) => typeof v === 'number' && v >= FS_MIN && v <= FS_MAX)
  );
  const [readingMode, setReadingMode] = useState<ReadingMode>(() =>
    readPref<ReadingMode>('xll-mode', 'curated', (v) => v === 'curated' || v === 'pure_verbatim' || v === 'atlas')
  );
  const [showNotes, setShowNotes] = useState<boolean>(() => readPref('xll-notes', true, (v) => typeof v === 'boolean'));
  const [showParaNo, setShowParaNo] = useState<boolean>(() => readPref('xll-pno', true, (v) => typeof v === 'boolean'));
  const [activeSectionId, setActiveSectionId] = useState('preamble');
  const [query, setQuery] = useState('');
  const [navOpen, setNavOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copied, setCopied] = useState<{ idx: number; ok: boolean } | null>(null);
  const [progress, setProgress] = useState(0);

  /* ---------- persistence + theme side effects ---------- */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b0d13' : '#f4eddd');
    try {
      localStorage.setItem('xll-theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);
  useEffect(() => writePref('xll-fs', fontScale), [fontScale]);
  useEffect(() => writePref('xll-mode', readingMode), [readingMode]);
  useEffect(() => writePref('xll-notes', showNotes), [showNotes]);
  useEffect(() => writePref('xll-pno', showParaNo), [showParaNo]);

  /* ---------- scroll progress + scroll spy (rAF throttled) ---------- */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
      for (let i = MANUSCRIPT_SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(`section-${MANUSCRIPT_SECTIONS[i].id}`);
        if (el && el.getBoundingClientRect().top <= 200) {
          setActiveSectionId(MANUSCRIPT_SECTIONS[i].id);
          break;
        }
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [readingMode]);

  /* ---------- actions ---------- */
  const adjustFont = (delta: number) =>
    setFontScale((p) => Math.min(FS_MAX, Math.max(FS_MIN, Math.round((p + delta) * 100) / 100)));

  const toggleTheme = (e?: React.MouseEvent) => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.setAttribute('data-theme', next);
      setTheme(next);
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || prefersReducedMotion()) {
      apply();
      return;
    }
    const x = e?.clientX ?? window.innerWidth - 40;
    const y = e?.clientY ?? 28;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const t = doc.startViewTransition(() => flushSync(apply));
    t.ready
      .then(() =>
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
        )
      )
      .catch(() => undefined);
  };

  const scrollToEl = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, []);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      setNavOpen(false);
      setActiveSectionId(sectionId);
      scrollToEl(`section-${sectionId}`);
    },
    [scrollToEl]
  );

  const goToPara = (index: number) => {
    setNavOpen(false);
    if (readingMode === 'atlas') setReadingMode('curated');
    window.setTimeout(() => scrollToEl(`para-${index}`), 80);
  };

  const copyPara = async (p: ManuscriptParagraph) => {
    const ok = await copyText(p.text);
    setCopied({ idx: p.index, ok });
    window.setTimeout(() => setCopied(null), 1800);
  };

  /* ---------- search ---------- */
  const q = query.trim();
  const results = useMemo(() => (q ? MANUSCRIPT_PARAGRAPHS.filter((p) => p.text.includes(q)) : []), [q]);

  const hl = (text: string): React.ReactNode => {
    if (!q || !text.includes(q)) return text;
    const parts = text.split(q);
    return parts.map((part, i) => (
      <React.Fragment key={i}>
        {part}
        {i < parts.length - 1 && <mark className="hit">{q}</mark>}
      </React.Fragment>
    ));
  };

  const renderLab = (id: string) => {
    switch (id) {
      case 'preamble': return <PreambleInfographic onJumpToSection={scrollToSection} />;
      case 'prop-1': return <Prop1Infographic />;
      case 'prop-2': return <Prop2Infographic />;
      case 'prop-3': return <Prop3Infographic />;
      case 'prop-4': return <Prop4Infographic />;
      case 'prop-5': return <Prop5Infographic />;
      case 'prop-6': return <Prop6Infographic />;
      default: return null;
    }
  };

  const baseStyle = { fontSize: `${(fontScale * 16).toFixed(2)}px` };
  const mode = MODES.find((m) => m.id === readingMode) ?? MODES[0];
  const heroSrc = theme === 'dark' ? HERO_ART.dark : HERO_ART.light;

  /* ======================================================================= */
  return (
    <div className="min-h-screen w-full overflow-x-clip text-[var(--text-primary)]">
      {/* reading progress */}
      <div className="no-print fixed left-0 right-0 top-0 z-50 h-[3px] bg-[var(--border-subtle)]" aria-hidden="true">
        <div className="h-full bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-seal)] to-[var(--accent-secondary)]" style={{ width: `${progress}%` }} />
      </div>

      {/* ===================== header ===================== */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-strong)] bg-[var(--bg-glass)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setNavOpen((v) => !v)}
              aria-expanded={navOpen}
              aria-label="章节目录"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] lg:hidden"
            >
              {navOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <a href="#top" className="flex min-w-0 items-center gap-2.5">
              <span className="seal-mini hidden sm:inline-flex">判</span>
              <span className="min-w-0">
                <span className="block truncate font-serif text-[15px] font-bold leading-tight sm:text-[17px]">《“学历论”批判》</span>
                <span className="hidden truncate text-[11px] text-[var(--text-muted)] sm:block">全文一字未改 · 图文交互版</span>
              </span>
            </a>
          </div>

          <div className="hidden items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1 xl:flex" role="tablist" aria-label="阅读模式">
            {MODES.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={readingMode === m.id}
                  onClick={() => setReadingMode(m.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    readingMode === m.id ? 'bg-[var(--accent-primary)] text-[var(--bg-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {m.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 sm:flex" role="group" aria-label="字号">
              <button type="button" onClick={() => adjustFont(-FS_STEP)} disabled={fontScale <= FS_MIN} aria-label="缩小字号" title="缩小字号" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35">
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[2.9rem] px-1 text-center font-mono text-xs font-bold text-[var(--accent-primary)]">{Math.round(fontScale * 100)}%</span>
              <button type="button" onClick={() => adjustFont(FS_STEP)} disabled={fontScale >= FS_MAX} aria-label="放大字号" title="放大字号" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35">
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              aria-expanded={settingsOpen}
              title="版式设置"
              className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition ${
                settingsOpen ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden md:inline">版式</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? '切换到亮色' : '切换到暗色'}
              title={theme === 'dark' ? '切换到亮色：宣纸与朱砂' : '切换到暗色：曜石与鎏金'}
              className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 text-xs font-bold transition hover:border-[var(--accent-primary)] sm:px-3"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />}
              <span className="hidden sm:inline">{theme === 'dark' ? '宣纸亮色' : '曜石暗色'}</span>
            </button>
          </div>
        </div>

        {settingsOpen && (
          <div className="max-h-[70vh] overflow-y-auto border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-4">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3 md:grid-cols-3">
              <div className="card">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span>字号</span>
                  <span className="font-mono text-[var(--accent-primary)]">{Math.round(fontScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={Math.round(FS_MIN * 100)}
                  max={Math.round(FS_MAX * 100)}
                  step={1}
                  value={Math.round(fontScale * 100)}
                  onChange={(e) => setFontScale(Number(e.target.value) / 100)}
                  aria-label="字号滑块"
                  className="w-full cursor-pointer accent-[var(--accent-primary)]"
                />
                <div className="mt-2 grid grid-cols-5 gap-1.5">
                  {FONT_PRESETS.map((p) => (
                    <button key={p.label} type="button" onClick={() => setFontScale(p.value)} className={`tab-btn !px-1 !py-1.5 !text-xs ${Math.abs(fontScale - p.value) < 0.03 ? 'is-active' : ''}`}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="card">
                <div className="mb-2 text-xs font-bold">阅读模式</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {MODES.map((m) => (
                    <button key={m.id} type="button" onClick={() => setReadingMode(m.id)} className={`tab-btn !px-1 !py-1.5 !text-xs ${readingMode === m.id ? 'is-active' : ''}`}>
                      {m.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">{mode.desc}</p>
              </div>
              <div className="card">
                <div className="mb-2 text-xs font-bold">辅助显示</div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setShowNotes((v) => !v)} aria-pressed={showNotes} className={`tab-btn inline-flex items-center gap-1.5 !text-xs ${showNotes ? 'is-active' : ''}`}>
                    <Eye className="h-3.5 w-3.5" /> 编者批注：{showNotes ? '开' : '关'}
                  </button>
                  <button type="button" onClick={() => setShowParaNo((v) => !v)} aria-pressed={showParaNo} className={`tab-btn inline-flex items-center gap-1.5 !text-xs ${showParaNo ? 'is-active' : ''}`}>
                    <Hash className="h-3.5 w-3.5" /> 段落编号：{showParaNo ? '开' : '关'}
                  </button>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">偏好会保存在本机浏览器中。</p>
              </div>
            </div>
          </div>
        )}

        {navOpen && (
          <div className="max-h-[72vh] overflow-y-auto border-t border-[var(--border-strong)] bg-[var(--bg-secondary)] px-4 py-4 lg:hidden">
            <div className="kicker mb-3">章节目录</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {MANUSCRIPT_SECTIONS.map((s) => (
                <button key={s.id} type="button" onClick={() => scrollToSection(s.id)} className={`card flex cursor-pointer items-start justify-between gap-2 !p-3 text-left ${activeSectionId === s.id ? '!border-[var(--accent-primary)]' : ''}`}>
                  <span className="min-w-0">
                    <span className="kicker block">{s.num}</span>
                    <span className="mt-0.5 block font-serif text-sm font-bold leading-snug">{s.title}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">P{s.paraRange[0] + 1}–{s.paraRange[1] + 1}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* ===================== hero ===================== */}
      <section id="top" className="relative overflow-hidden border-b border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--bg-secondary)_70%,transparent)]">
        <ProceduralAstrolabeCanvas theme={theme} />
        <div style={baseStyle} className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="hero-rise inline-flex flex-wrap items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]/85 px-3.5 py-1.5 text-[0.76em] backdrop-blur">
                <ShieldCheck className="h-[1.1em] w-[1.1em] text-[var(--accent-seal)]" />
                <span className="font-mono font-bold tracking-wider text-[var(--accent-seal)]">LOGIC · FACT</span>
                <span className="text-[var(--text-muted)]">|</span>
                <span className="text-[var(--text-secondary)]">{theme === 'dark' ? '曜石与鎏金' : '宣纸与朱砂'}</span>
              </div>

              <div className="hero-rise flex items-start gap-4" style={{ '--d': '.08s' } as React.CSSProperties}>
                <h1 className="font-serif text-[2.15em] font-bold leading-[1.16] tracking-tight sm:text-[3.1em] lg:text-[3.6em]">
                  《“<span className="ink-underline">学历论</span>”批判》
                </h1>
                <span className="seal-stamp mt-1 hidden sm:inline-flex" aria-hidden="true"><span>判</span></span>
              </div>

              <p className="hero-rise max-w-2xl text-[1.02em] leading-[1.95] text-[var(--text-secondary)] sm:text-[1.1em]" style={{ '--d': '.18s' } as React.CSSProperties}>
                一篇只在逻辑与事实上检验“学历论”的长文。这一页收入它的全文，且<strong className="text-[var(--text-primary)]">一字未改</strong>；另配图版、“一图读懂”与可以点开的梳理；图和批注都是编者所加，与原文分开标注。
              </p>

              <div className="hero-rise grid grid-cols-2 gap-3 sm:grid-cols-4" style={{ '--d': '.28s' } as React.CSSProperties}>
                {[
                  { k: '原文', v: `${TOTAL_MANUSCRIPT_PARAS} 段`, s: `${TOTAL_MANUSCRIPT_CHARS.toLocaleString('en-US')} 字，可逐段核对` },
                  { k: '原文的判断', v: '6 点观点', s: '4 点不成立 · 2 点成立' },
                  { k: '图版', v: '9 幅', s: 'AI 生成，附图例' },
                  { k: '交互梳理', v: '7 组', s: '手机上也不横向滑动' },
                ].map((s) => (
                  <div key={s.k} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/85 p-3 backdrop-blur">
                    <div className="text-[0.74em] text-[var(--text-muted)]">{s.k}</div>
                    <div className="mt-0.5 font-serif text-[1.35em] font-bold text-[var(--accent-primary)]">{s.v}</div>
                    <div className="mt-0.5 text-[0.74em] leading-snug text-[var(--text-secondary)]">{s.s}</div>
                  </div>
                ))}
              </div>

              <div className="hero-rise flex flex-wrap items-center gap-3" style={{ '--d': '.38s' } as React.CSSProperties}>
                <button type="button" onClick={() => scrollToSection('preamble')} className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-[0.92em] font-bold text-[var(--bg-primary)] shadow-lg transition hover:brightness-110">
                  <BookOpen className="h-[1.1em] w-[1.1em]" /> 开始阅读
                </button>
                <button
                  type="button"
                  onClick={() => setReadingMode(readingMode === 'pure_verbatim' ? 'curated' : 'pure_verbatim')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-[0.92em] font-bold transition hover:border-[var(--accent-primary)]"
                >
                  <FileText className="h-[1.1em] w-[1.1em] text-[var(--accent-primary)]" />
                  {readingMode === 'pure_verbatim' ? '回到图文精读' : '只看纯净原文'}
                </button>
                <a href="./docs/xuelilun.docx" download="《“学历论”批判》.docx" className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-[0.82em] font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]">
                  <Download className="h-[1.1em] w-[1.1em] text-[var(--accent-primary)]" /> 下载原文 .docx
                </a>
              </div>
            </div>

            <div className="hero-rise mx-auto w-full max-w-[19rem] sm:max-w-[22rem] lg:col-span-5 lg:ml-auto lg:max-w-[26rem]" style={{ '--d': '.3s' } as React.CSSProperties}>
              <HeroArtwork src={heroSrc} ratio={HERO_ART.ratio} caption="卷首图：公权力背书的高塔立于规则迷宫之上，塔顶的星盘却指向塔外更大的星空。" />
            </div>
          </div>

          <button type="button" onClick={() => scrollToSection('preamble')} aria-label="向下阅读" className="scroll-cue no-print mx-auto mt-8 hidden cursor-pointer items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent-primary)] sm:flex">
            <ArrowUp className="h-5 w-5 rotate-180" />
          </button>
        </div>
      </section>

      {/* ===================== main ===================== */}
      <main style={baseStyle} className="mx-auto max-w-7xl px-3 py-8 sm:px-6 lg:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="no-print space-y-5 lg:col-span-3">
            <div className="space-y-5 lg:sticky lg:top-20">
              <div className="panel !p-4">
                <label htmlFor="verbatim-search" className="kicker mb-2 block">原文检索</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    id="verbatim-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜索原文，如：素质、自学"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-8 text-[0.86em] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  {query && (
                    <button type="button" onClick={() => setQuery('')} aria-label="清空" className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {['法定权威', '智商测试', '素质', '道德', '自学', '优越感', '论证'].map((kw) => (
                    <button key={kw} type="button" onClick={() => setQuery(query === kw ? '' : kw)} className={`chip cursor-pointer ${query === kw ? 'chip-gold' : 'chip-plain'}`}>
                      {kw}
                    </button>
                  ))}
                </div>
                {q && (
                  <div className="mt-3 max-h-60 space-y-1.5 overflow-y-auto border-t border-[var(--border-subtle)] pt-2.5">
                    <div className="text-[0.76em] font-bold text-[var(--accent-primary)]">匹配 {results.length} 个段落</div>
                    {results.map((p) => (
                      <a key={p.index} href={`#para-${p.index}`} onClick={(e) => { e.preventDefault(); goToPara(p.index); }} className="block rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[0.76em] leading-relaxed text-[var(--text-secondary)] hover:border-[var(--accent-primary)]">
                        <b className="font-mono text-[var(--accent-primary)]">P{pad2(p.index + 1)}</b> <span className="line-clamp-2">{p.text}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <nav aria-label="章节导航" className="panel hidden !p-4 lg:block">
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                  <span className="kicker whitespace-nowrap">章节</span>
                  <span className="whitespace-nowrap font-mono text-[0.72em] text-[var(--text-muted)]">{TOTAL_MANUSCRIPT_PARAS} 段原文</span>
                </div>
                <ul className="space-y-1">
                  {MANUSCRIPT_SECTIONS.map((s) => {
                    const on = activeSectionId === s.id;
                    return (
                      <li key={s.id}>
                        <button type="button" aria-current={on ? 'true' : undefined} onClick={() => scrollToSection(s.id)} className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition ${on ? 'border-[var(--accent-primary)] bg-[var(--bg-elevated)]' : 'border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]/60'}`}>
                          <span className="flex min-w-0 items-center gap-2">
                            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${on ? 'bg-[var(--accent-primary)]' : 'bg-[var(--text-muted)]/40'}`} />
                            <span className="min-w-0">
                              <span className="block font-mono text-[0.72em] font-bold text-[var(--accent-primary)]">{s.num}</span>
                              <span className="line-clamp-1 block font-serif text-[0.84em] font-bold">{s.title.replace(/^.*：/, '')}</span>
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-[0.7em] text-[var(--text-muted)]">P{s.paraRange[0] + 1}–{s.paraRange[1] + 1}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </aside>

          <div className="min-w-0 space-y-10 lg:col-span-9">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)]/80 px-4 py-3 text-[0.82em]">
              <p className="min-w-0 text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">{mode.label}</strong>
                <span className="mx-1.5 text-[var(--text-muted)]">·</span>
                {mode.desc}
              </p>
              <div className="flex gap-1.5">
                {MODES.map((m) => (
                  <button key={m.id} type="button" onClick={() => setReadingMode(m.id)} className={`tab-btn !min-h-0 !px-2.5 !py-1 !text-[0.9em] ${readingMode === m.id ? 'is-active' : ''}`}>
                    {m.short}
                  </button>
                ))}
              </div>
            </div>

            {MANUSCRIPT_SECTIONS.map((section, secIdx) => {
              const paras = MANUSCRIPT_PARAGRAPHS.slice(section.paraRange[0], section.paraRange[1] + 1);
              const headingPara = paras[0]?.isHeading ? paras[0] : null;
              const bodyParas = headingPara ? paras.slice(1) : paras;
              const prev = MANUSCRIPT_SECTIONS[secIdx - 1];
              const next = MANUSCRIPT_SECTIONS[secIdx + 1];
              const pure = readingMode === 'pure_verbatim';
              const showBody = readingMode !== 'atlas';

              return (
                <article key={section.id} id={`section-${section.id}`} className="chapter space-y-6">
                  <header className="relative space-y-3 border-b border-[var(--border-strong)] pb-5">
                    <span className="chapter-numeral" aria-hidden="true">{section.numeral}</span>
                    <div className="relative flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 font-mono text-[0.74em] font-bold text-[var(--bg-primary)]">{section.num}</span>
                      <span className="kicker">{section.code}</span>
                      {!pure && <span className={`chip ${chipFor(section.verdictType)}`}>{section.verdictBadge}</span>}
                    </div>
                    {headingPara ? (
                      <h2 id={`para-${headingPara.index}`} data-para={headingPara.index} className="relative font-serif text-[1.4em] font-bold leading-snug sm:text-[1.7em]" style={{ scrollMarginTop: '6rem' }}>
                        {hl(headingPara.text)}
                      </h2>
                    ) : (
                      <h2 className="relative font-serif text-[1.4em] font-bold leading-snug sm:text-[1.7em]">{section.title}</h2>
                    )}
                    {!pure && (
                      <>
                        <p className="relative text-[0.92em] leading-relaxed text-[var(--text-secondary)]">{section.subtitle}</p>
                        <div className="relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-[0.86em] leading-[1.85] text-[var(--text-secondary)]">
                          <span className="kicker mb-1 block">本章提要（编者概括）</span>
                          {section.summary}
                        </div>
                      </>
                    )}
                  </header>

                  {!pure && (
                    <Reveal>
                      <SmartArtwork art={section.art} />
                    </Reveal>
                  )}
                  {!pure && (
                    <Reveal>
                      <ChapterLogicSvgDiagram sectionId={section.id} />
                    </Reveal>
                  )}

                  {showBody && (
                    <div className="space-y-1.5">
                      {bodyParas.map((para) => {
                        const isList = para.propositionNumber !== undefined;
                        const prop = isList ? PROPOSITIONS[(para.propositionNumber ?? 1) - 1] : null;
                        const isCopied = copied?.idx === para.index;
                        return (
                          <div key={para.index} id={`para-${para.index}`} className="para-row">
                            <div className="para-gutter">
                              {showParaNo && <span className="pno">P{pad2(para.index + 1)}</span>}
                              <span>{para.charCount}字</span>
                              <button type="button" onClick={() => copyPara(para)} className="copy-btn no-print" title="复制本段原文" aria-label={`复制第 ${para.index + 1} 段原文`}>
                                {isCopied ? (
                                  copied?.ok ? <><Check className="h-3 w-3 text-emerald-500" /><span className="text-emerald-500">已复制</span></> : <span className="text-[var(--accent-seal)]">复制失败</span>
                                ) : (
                                  <><Copy className="h-3 w-3" /><span>复制</span></>
                                )}
                              </button>
                            </div>
                            <div className="min-w-0">
                              <p data-para={para.index} className={`para-text ${isList ? '!text-left !text-[1.1em] font-bold' : ''}`}>
                                {hl(para.text)}
                              </p>
                              {isList && prop && !pure && (
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span className={`chip ${prop.verdict === 'refuted' ? 'chip-seal' : 'chip-blue'}`}>原文判断：{prop.chip}</span>
                                  <button type="button" onClick={() => scrollToSection(prop.sectionId)} className="btn-ghost no-print">
                                    读第 {prop.num} 点的检验 <ArrowRight className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                              {readingMode === 'curated' && showNotes && para.annotation && (
                                <div className="editor-note">
                                  <span className="chip chip-seal mb-1">编者批注 · {para.annotation.tag}</span>{' '}
                                  <strong className="font-serif text-[var(--accent-primary)]">{para.annotation.title}</strong>
                                  <p className="mt-0.5 text-[var(--text-secondary)]">{para.annotation.note}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {!pure && <Reveal>{renderLab(section.id)}</Reveal>}

                  <nav aria-label="上一章 / 下一章" className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-[0.84em]">
                    {prev ? (
                      <button type="button" onClick={() => scrollToSection(prev.id)} className="btn-ghost">
                        <ArrowLeft className="h-3.5 w-3.5" /> {prev.num}
                      </button>
                    ) : <span />}
                    {next ? (
                      <button type="button" onClick={() => scrollToSection(next.id)} className="btn-ghost">
                        {next.num} <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })} className="btn-ghost">
                        回到卷首 <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </nav>
                </article>
              );
            })}
          </div>
        </div>
      </main>

      {/* ===================== footer ===================== */}
      <footer style={baseStyle} className="mt-6 border-t border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--bg-secondary)_85%,transparent)] pb-28 pt-10 lg:pb-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 md:grid-cols-3">
          <div className="text-[0.84em] leading-relaxed text-[var(--text-secondary)]">
            <div className="font-serif text-[1.15em] font-bold text-[var(--text-primary)]">关于这一页</div>
            <p className="mt-2">
              正文是《“学历论”批判》的全部 {TOTAL_MANUSCRIPT_PARAS} 个自然段（{TOTAL_MANUSCRIPT_CHARS.toLocaleString('en-US')} 字），未作任何增删改。
              章节提要、编者批注、“一图读懂”、交互梳理、图例与案例概述，均为编者依原文整理，不属于原文；带引号并标“原文”的文字取自原文。
            </p>
          </div>
          <div className="text-[0.84em] leading-relaxed text-[var(--text-secondary)]">
            <div className="font-serif text-[1.15em] font-bold text-[var(--text-primary)]">制作说明</div>
            <ul className="mt-2 space-y-1.5">
              <li>插图为 AI 生成的原创图版，并非任何现实场景或人物的记录。</li>
              <li>刻度与曲线是对原文定性描述的示意，不是统计数据。</li>
              <li>字体：Noto Serif SC（SIL Open Font License 1.1）。</li>
            </ul>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={toggleTheme} className="btn-ghost">
                {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                切换到{theme === 'dark' ? '亮色' : '暗色'}
              </button>
              <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })} className="btn-ghost">
                <ArrowUp className="h-3.5 w-3.5" /> 回到卷首
              </button>
            </div>
            <p className="font-mono text-[11px] text-[var(--text-muted)]">{TOTAL_MANUSCRIPT_PARAS} PARAGRAPHS · {TOTAL_MANUSCRIPT_CHARS.toLocaleString('en-US')} CHARACTERS</p>
          </div>
        </div>
      </footer>

      {/* one-thumb dock (mobile / tablet) */}
      <div className="dock no-print fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-glass)] px-2.5 py-1.5 shadow-2xl backdrop-blur-xl lg:hidden">
        <button type="button" onClick={() => setNavOpen((v) => !v)} className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-bold">
          <Menu className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" /> 目录
        </button>
        <span className="h-3.5 w-px shrink-0 bg-[var(--border-subtle)]" />
        <button type="button" onClick={() => adjustFont(-FS_STEP)} disabled={fontScale <= FS_MIN} aria-label="缩小字号" className="shrink-0 cursor-pointer rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs font-bold disabled:opacity-40">A-</button>
        <span className="min-w-[2.6rem] shrink-0 text-center font-mono text-[11px] font-bold text-[var(--accent-primary)]">{Math.round(fontScale * 100)}%</span>
        <button type="button" onClick={() => adjustFont(FS_STEP)} disabled={fontScale >= FS_MAX} aria-label="放大字号" className="shrink-0 cursor-pointer rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs font-bold disabled:opacity-40">A+</button>
        <span className="h-3.5 w-px shrink-0 bg-[var(--border-subtle)]" />
        <button type="button" onClick={toggleTheme} aria-label="切换亮暗主题" className="shrink-0 cursor-pointer rounded-full bg-[var(--bg-elevated)] p-1.5 text-[var(--accent-primary)]">
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}

export default App;

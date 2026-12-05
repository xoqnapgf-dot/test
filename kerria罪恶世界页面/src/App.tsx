import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Archive, ArrowDown, ArrowUp, ArrowUpRight, BookOpen, Bookmark, Check, ChevronRight, Clock3, Download, Eye, FileCheck2, Fingerprint, Info, Leaf, MapPin, Maximize2, Menu, Minus, Moon, Pause, Play, Plus, Quote, RotateCcw, Scale, Search, ShieldCheck, Sun, Type, X } from 'lucide-react';
import { images, licenses, originalMarkdown, paragraphs, sections, settingLinks, source, text } from './content';
import { readStored, writeStored } from './utils/storage';
import { OriginalText, Subheading } from './components/OriginalText';
import { ArchiveSeal, DuckDrawing, Rain } from './components/ArchiveArt';
import { Modal } from './components/Modal';
import { SearchArchive } from './components/SearchArchive';
import { SceneMap } from './components/SceneMap';
import { MachineStudy } from './components/MachineStudy';
import { Chronology } from './components/Chronology';

type Theme = 'dark' | 'light';
type ImageKey = keyof typeof images;
type SavedPosition = { id: string; y: number };
const range = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, i) => start + i);

function SectionHeading({ id, number, index, english }: { id: string; number: string; index: number; english: string }) {
  return <div className="section-heading" data-section={id}>
    <span className="section-number" aria-hidden="true">{number}</span>
    <div className="section-heading-copy"><p className="micro-label">{english}</p><h2 id={paragraphs[index].id} data-original={index} tabIndex={-1}>{text(index)}</h2></div>
    <span className="original-badge"><FileCheck2 size={13} />原文</span>
  </div>;
}

function SidebarContent({ active, progress, bookmarked, onBookmark, onNavigate, onSearch, onAbout, onResume, savedPosition }: {
  active: string; progress: number; bookmarked: boolean; onBookmark: () => void; onNavigate: (id: string) => void; onSearch: () => void; onAbout: () => void; onResume: () => void; savedPosition: SavedPosition | null;
}) {
  const activeSection = settingLinks.some(link => link.id === active) ? 'setting' : active;
  return <div className="sidebar-inner">
    <a className="sidebar-brand" href="#overview" onClick={event => { event.preventDefault(); onNavigate('overview'); }} aria-label="罪恶世界，回到档案概览">
      <span className="brand-icon"><BookOpen size={23} strokeWidth={1.35} /></span>
      <span><strong>罪恶世界</strong><small>THE WORLD OF SIN</small></span>
    </a>
    <div className="volume-card"><span className="volume-label">VOLUME <b>01</b></span><p>第一卷 · 第八瓶水</p><span className="volume-status"><span className="status-dot" />重制版 · 定稿档案</span></div>
    <div className="sidebar-section-label"><span>阅读目录</span><span>CONTENTS</span></div>
    <nav className="chapter-nav" aria-label="档案章节">
      {sections.map((section, i) => <div key={section.id}>
        <a href={`#${section.id}`} className={`chapter-link ${activeSection === section.id ? 'active' : ''}`} aria-current={activeSection === section.id ? 'location' : undefined} onClick={event => { event.preventDefault(); onNavigate(section.id); }}>
          <span className="chapter-number">{i === 0 ? <Archive size={15} /> : section.number}</span><span>{section.title}</span>{activeSection === section.id && <span className="nav-active-dot" />}
        </a>
        {section.id === 'setting' && <div className="subsection-nav">{settingLinks.map(link => <a key={link.id} href={`#${link.id}`} className={active === link.id ? 'active' : ''} onClick={event => { event.preventDefault(); onNavigate(link.id); }}><span />{link.title}</a>)}</div>}
      </div>)}
    </nav>
    <button className="sidebar-search" onClick={onSearch}><Search size={15} /><span>检索档案</span><kbd>⌘ K</kbd></button>
    {savedPosition && savedPosition.y > 300 && <button className="resume-button" onClick={onResume}><Clock3 size={13} />继续上次阅读<ArrowUpRight size={13} /></button>}
    <div className="sidebar-bottom">
      <div className="sidebar-art"><DuckDrawing className="sidebar-duck" /><span>戴草帽的鸭子<small>一个被留下的意象</small></span></div>
      <div className="reading-progress-label"><span>阅读进度</span><span>{String(progress).padStart(2, '0')}<small> %</small></span></div>
      <div className="reading-progress-track" role="progressbar" aria-label="档案阅读进度" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress}%` }} /></div>
      <button className={`bookmark-button ${bookmarked ? 'saved' : ''}`} onClick={onBookmark} aria-pressed={bookmarked}><Bookmark size={15} fill={bookmarked ? 'currentColor' : 'none'} /><span>{bookmarked ? '已收藏此卷' : '收藏此卷'}</span>{bookmarked && <Check size={13} />}</button>
      <button className="sidebar-about" onClick={onAbout}><ShieldCheck size={13} /><span>原文完整保留 · 离线可读</span><Info size={12} /></button>
    </div>
  </div>;
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => readStored<Theme>('theme', 'dark') === 'light' ? 'light' : 'dark');
  const [fontScale, setFontScale] = useState(() => { const value = readStored<number>('font-scale', 1); return typeof value === 'number' && Number.isFinite(value) ? Math.min(1.4, Math.max(0.85, value)) : 1; });
  const [motion, setMotion] = useState(() => { const value = readStored<boolean>('motion', !window.matchMedia('(prefers-reduced-motion: reduce)').matches); return typeof value === 'boolean' ? value : true; });
  const [bookmarked, setBookmarked] = useState(() => readStored<boolean>('bookmarked', false) === true);
  const [savedPosition] = useState<SavedPosition | null>(() => { const value = readStored<SavedPosition | null>('position', null); return value && typeof value.id === 'string' && Number.isFinite(value.y) && value.y > 0 && [...sections, ...settingLinks].some(item => item.id === value.id) ? value : null; });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState<ImageKey | null>(null);
  const [active, setActive] = useState('overview');
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState('');
  const [downloaded, setDownloaded] = useState(false);
  const [highlighted, setHighlighted] = useState('');
  const settingsRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    writeStored('theme', theme);
  }, [theme]);
  useEffect(() => { writeStored('font-scale', fontScale); }, [fontScale]);
  useEffect(() => { document.documentElement.dataset.motion = motion ? 'on' : 'off'; writeStored('motion', motion); }, [motion]);
  useEffect(() => {
    let frame = 0;
    let cancelled = false;
    let saveTimer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next = max > 0 ? Math.min(100, Math.max(0, Math.round(window.scrollY / max * 100))) : 100;
      setProgress(next);
      let current = 'overview';
      for (const item of [...sections, ...settingLinks]) {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top <= 190) current = item.id;
      }
      setActive(current);
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => writeStored('position', { id: current, y: window.scrollY }), 650);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.fonts.ready.then(() => { if (!cancelled) update(); });
    update();
    return () => { cancelled = true; window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); clearTimeout(saveTimer); };
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setDrawerOpen(false); setAboutOpen(false); setImageOpen(null); setSettingsOpen(false); setSearchOpen(value => !value); }
      if (event.key === 'Escape') { setSettingsOpen(false); setDrawerOpen(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (!settingsOpen) return;
    const outside = (event: PointerEvent) => { if (!settingsRef.current?.contains(event.target as Node)) setSettingsOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [settingsOpen]);
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); if (highlightTimer.current) clearTimeout(highlightTimer.current); }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3300);
  }, []);
  const navigate = useCallback((id: string) => {
    setSearchOpen(false); setDrawerOpen(false); setSettingsOpen(false);
    window.setTimeout(() => {
      const element = document.getElementById(id);
      if (!element) return;
      element.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
      element.focus({ preventScroll: true });
      if (id.startsWith('original-')) {
        setHighlighted(id);
        if (highlightTimer.current) clearTimeout(highlightTimer.current);
        highlightTimer.current = setTimeout(() => setHighlighted(''), 3000);
      }
    }, 60);
  }, [motion]);
  const toggleBookmark = () => {
    const next = !bookmarked;
    setBookmarked(next);
    const stored = writeStored('bookmarked', next);
    notify(next ? (stored ? '已收藏此卷，下次打开仍会保留' : '已在本次会话收藏；浏览器未允许本地存储') : '已取消收藏');
  };
  const downloadOriginal = () => {
    const blob = new Blob(['\uFEFF', originalMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = '罪恶世界_卷首与前两部分_原文.md';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    setDownloaded(true); notify('原文 Markdown 已准备下载');
  };
  const changeFont = (delta: number) => setFontScale(value => Math.min(1.4, Math.max(0.85, Math.round((value + delta) * 100) / 100)));
  const openSearch = () => { setDrawerOpen(false); setSettingsOpen(false); setSearchOpen(true); };
  const openAbout = () => { setDrawerOpen(false); setAboutOpen(true); };
  const resumeReading = () => {
    if (!savedPosition) return;
    setDrawerOpen(false);
    window.setTimeout(() => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: Math.min(savedPosition.y, max), behavior: motion ? 'smooth' : 'auto' });
    }, 60);
  };
  const sidebarProps = { active, progress, bookmarked, onBookmark: toggleBookmark, onNavigate: navigate, onSearch: openSearch, onAbout: openAbout, onResume: resumeReading, savedPosition };
  const themeOptions = <div className="theme-options" role="group" aria-label="界面主题"><button className={theme === 'dark' ? 'selected' : ''} aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}><Moon size={15} />雨夜暗色</button><button className={theme === 'light' ? 'selected' : ''} aria-pressed={theme === 'light'} onClick={() => setTheme('light')}><Sun size={15} />纸本亮色</button></div>;

  return <div className="app-shell" style={{ '--reader-scale': fontScale } as CSSProperties}>
    <a className="skip-link" href="#preface">跳到原文</a>
    <aside className="desktop-sidebar"><SidebarContent {...sidebarProps} /></aside>
    <div className="main-shell">
      <header className="topbar">
        <div className="topbar-left flex items-center gap-3">
          <button className="mobile-menu quiet-button" onClick={() => setDrawerOpen(true)} aria-label="打开阅读目录"><Menu size={20} /><span>目录</span></button>
          <a className="mobile-wordmark" href="#overview" onClick={event => { event.preventDefault(); navigate('overview'); }}>罪恶世界</a>
          <div className="breadcrumb flex items-center gap-3"><BookOpen size={15} /><span>创作设定档案</span><ChevronRight size={12} /><span className="breadcrumb-current">第一卷</span></div>
        </div>
        <div className="header-actions flex items-center">
          <button className="quiet-button theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title={theme === 'dark' ? '切换为纸本亮色' : '切换为雨夜暗色'} aria-label={theme === 'dark' ? '切换为亮色主题' : '切换为暗色主题'}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}<span>{theme === 'dark' ? '亮色' : '暗色'}</span></button>
          <div className="settings-wrap" ref={settingsRef}>
            <button className={`quiet-button ${settingsOpen ? 'is-open' : ''}`} aria-expanded={settingsOpen} aria-controls="reader-settings" onClick={() => setSettingsOpen(value => !value)}><Type size={18} /><span>字号</span></button>
            {settingsOpen && <div className="settings-panel" id="reader-settings" role="group" aria-label="阅读设置">
              <div className="flex items-center justify-between"><h3>让阅读更适合你</h3><button className="icon-button" onClick={() => setSettingsOpen(false)} aria-label="关闭阅读设置"><X size={16} /></button></div>
              <p className="settings-label">界面主题</p>{themeOptions}
              <div className="settings-label flex items-center justify-between"><span>正文字号</span><button className="reset-button" onClick={() => setFontScale(1)}><RotateCcw size={12} />重置</button></div>
              <div className="font-controls"><button onClick={() => changeFont(-0.1)} disabled={fontScale <= 0.85} aria-label="缩小正文字号"><Minus size={16} /><span>A</span></button><output aria-live="polite">{Math.round(fontScale * 100)}<small>%</small></output><button onClick={() => changeFont(0.1)} disabled={fontScale >= 1.4} aria-label="放大正文字号"><span>A</span><Plus size={16} /></button></div>
              <p className="settings-hint">字号仅作用于原文，可放大至 140%。</p>
              <button className="motion-toggle" role="switch" aria-checked={motion} onClick={() => setMotion(value => !value)}><span>{motion ? <Play size={14} /> : <Pause size={14} />}环境动态</span><span className={`switch-track ${motion ? 'on' : ''}`}><i /></span></button>
              <p className="settings-hint">雨丝与微光。关闭后保持静态阅读。</p>
            </div>}
          </div>
          <span className="header-divider" />
          <button className="quiet-button header-search" onClick={openSearch}><Search size={17} /><span>检索</span><kbd>⌘ K</kbd></button>
        </div>
        <div className="top-progress" style={{ width: `${progress}%` }} />
      </header>

      <main id="main-content">
        <section className="hero" id="overview" tabIndex={-1} aria-label="罪恶世界，第一卷第八瓶水">
          <img className="hero-image" src={images.hero.src} alt={images.hero.alt} fetchPriority="high" />
          <div className="hero-shade" /><div className="hero-light" />{motion && <Rain />}
          <div className="hero-archive-id"><span className="status-dot" /><span>ARCHIVE NO. 001</span><i /><span>FINAL DRAFT</span></div>
          <div className="hero-content">
            <div className="hero-eyebrow"><span />重制版创作设定 · 定稿档案</div>
            <h1 className="hero-title"><span>罪恶</span><span className="title-second">世界<ArchiveSeal /></span></h1>
            <div className="hero-volume"><span>第一卷</span><i />第八瓶水</div>
            <blockquote className="hero-quote"><p>天使与恶魔之间，<br />只有一步之遥。</p><cite>——旧稿《罪恶世界》序言</cite></blockquote>
            <div className="hero-actions flex items-center gap-5"><a className="primary-button" href="#preface" onClick={event => { event.preventDefault(); navigate('preface'); }}>翻开档案<ArrowDown size={17} /></a><span className="hero-scope">卷首 · 前两部分</span></div>
          </div>
          <button className="hero-location" onClick={() => setImageOpen('hero')}><span className="location-marker"><MapPin size={17} /></span><span>蕴德中学<small>操场东北角</small></span><ArrowUpRight size={14} /></button>
          <div className="hero-bottom"><span className="hero-date">2016.05.13 <i /> FRIDAY</span><button onClick={() => setImageOpen('hero')}><Maximize2 size={13} />查看场景</button></div>
          <span className="hero-corner corner-tl" /><span className="hero-corner corner-br" />
        </section>

        <div className="archive-ribbon">
          <div className="ribbon-story flex items-start gap-4"><Fingerprint size={29} strokeWidth={1.2} /><div><span className="micro-label">故事的起点</span><p>一台自动售货机，一个人只买了一瓶水，却掉出来八瓶。</p></div></div>
          <button className="ribbon-scope" onClick={openAbout}><span className="ribbon-number">02</span><span>正式章节<small>卷首另录 · 原文完整保留</small></span><Info size={15} /></button>
        </div>

        <div className="reading-area">
          <section className="document-section preface-section" id="preface" tabIndex={-1}>
            <SectionHeading id="preface" number="00" index={0} english="BEFORE THE STORY" />
            <OriginalText index={1} className="lead-paragraph" />
            <div className="retained-block"><Subheading index={2} english="WHAT REMAINS" /><div className="retained-list">{range(3, 9).map((index, i) => <div className="retained-item" key={index}><span className="item-index">{String(i + 1).padStart(2, '0')}</span><OriginalText index={index} /></div>)}</div></div>
            <div className="changed-block"><Subheading index={10} english="A NEW DIRECTION" /><div className="changed-list">{range(11, 15).map((index, i) => <article className="changed-item" key={index}><span className="change-marker"><ArrowUpRight size={17} /><small>{String(i + 1).padStart(2, '0')}</small></span><OriginalText index={index} /></article>)}</div></div>
            <div className="summary-block"><Quote className="summary-quote-icon" size={37} strokeWidth={1} /><div><h3 id={paragraphs[16].id} data-original={16} tabIndex={-1}>{text(16)}</h3><OriginalText index={17} /></div><span className="summary-decoration" aria-hidden="true">01</span></div>
          </section>

          <div className="section-divider"><span /><Leaf size={17} strokeWidth={1.2} /><span /></div>

          <section className="document-section tone-section" id="tone" tabIndex={-1}>
            <SectionHeading id="tone" number="01" index={18} english="TONE & INTENTION" />
            <div className="tone-rows">{range(19, 21).map((index, i) => <article className="tone-row" key={index}><span className="tone-index">0{i + 1}</span><OriginalText index={index} emphasize /><span className="tone-endmark" aria-hidden="true" /></article>)}</div>
            <div className="theme-composition">
              <article className="age-theme"><div className="age-display" aria-hidden="true"><span className="micro-label">THE LINE</span><strong>14</strong><span className="age-unit">岁<span>一条生日划出的线</span></span><div className="age-ticks">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</div></div><OriginalText index={22} /></article>
              <article className="seeing-theme"><div className="seeing-display" aria-hidden="true"><Eye size={34} strokeWidth={1} /><strong>看见</strong><span className="micro-label">TO SEE</span></div><OriginalText index={23} /></article>
            </div>
          </section>

          <div className="section-divider"><span /><Leaf size={17} strokeWidth={1.2} /><span /></div>

          <section className="document-section setting-section" id="setting" tabIndex={-1}>
            <SectionHeading id="setting" number="02" index={24} english="PLACE & TIME" />
            <div className="setting-subsection" id="city" tabIndex={-1}>
              <Subheading index={25} english="A CITY DIVIDED" />
              <div className="location-intro">
                <button className="location-image" onClick={() => setImageOpen('school')} aria-label="放大查看江城校园场景"><img src={images.school.src} alt={images.school.alt} /><span className="location-image-shade" /><span className="image-index">FIELD NOTE / 02</span><span className="location-image-caption"><span>渡州 · 城南老城区<small>五月，香樟开花。</small></span><Maximize2 size={17} /></span></button>
                <div className="location-copy"><OriginalText index={26} emphasize /><OriginalText index={27} emphasize /></div>
              </div>
              <div className="school-schedule"><Clock3 size={19} /><span className="schedule-label">夏季作息</span><OriginalText index={28} /><span className="schedule-time">14:00</span></div>
              <SceneMap onExplore={() => setImageOpen('school')} />
            </div>

            <div className="setting-subsection" id="machine" tabIndex={-1}>
              <Subheading index={29} english="THE QUIET MECHANISM" />
              <MachineStudy />
            </div>

            <div className="setting-subsection" id="time" tabIndex={-1}>
              <Subheading index={33} english="TWENTY DAYS, TWO ERAS" />
              <Chronology />
            </div>

            <div className="setting-subsection background-section" id="background" tabIndex={-1}>
              <Subheading index={36} english="BACKGROUND & CONTEXT" />
              <p className="context-note"><Info size={14} />以下为原稿创作背景资料，保留原文表述。</p>
              <div className="legal-feature"><div className="legal-symbol"><Scale size={30} strokeWidth={1.2} /><span>2016</span><small>刑法第十七条</small></div><OriginalText index={37} /></div>
              <div className="legal-flow">{range(38, 41).map((index, i) => <article key={index}><span className="legal-index">{String(i + 2).padStart(2, '0')}</span><OriginalText index={index} /></article>)}</div>
              <div className="medical-note"><button onClick={() => setImageOpen('still')} aria-label="查看矿泉水瓶静物意象"><img src={images.still.src} alt={images.still.alt} /><span><Maximize2 size={14} />物件意象 / 03</span></button><div><span className="micro-label">MEDICAL CONTEXT · 原文</span><OriginalText index={42} /></div></div>
              <div className="background-notes">{range(43, 45).map((index, i) => <article key={index}><span className="legal-index">{String(i + 7).padStart(2, '0')}</span><OriginalText index={index} /></article>)}</div>
            </div>
          </section>

          <div className="end-of-archive"><span className="end-line" /><span className="end-seal"><FileCheck2 size={18} /></span><span className="end-line" /><p>卷首与前两部分 · 至此完整收录</p></div>
        </div>

        <footer className="archive-footer">
          <div className="footer-quote"><span className="micro-label">THE WORDS REMAIN</span><p>天使与恶魔之间，<br />只有一步之遥。</p><cite>{source.attribution}</cite></div>
          <DuckDrawing className="footer-duck" />
          <div className="footer-bottom"><div><span className="footer-brand">罪恶世界</span><span>第一卷 · 第八瓶水</span><small>创作设定与分章梗概（定稿版）</small></div><div className="footer-actions"><button className="outline-button" onClick={downloadOriginal}>{downloaded ? <Check size={15} /> : <Download size={15} />}{downloaded ? '原文已准备下载' : '下载原文 MD'}</button><button className="quiet-button" onClick={() => navigate('overview')}>回到卷首<ArrowUp size={15} /></button></div></div>
          <div className="footer-colophon"><button onClick={openAbout}>版本与来源 <ArrowUpRight size={11} /></button><span>文字依原稿 · 插画为场景意象</span><span>THE WORLD OF SIN / VOL. 01</span></div>
        </footer>
      </main>
    </div>

    {drawerOpen && <Modal title="阅读目录" eyebrow="THE WORLD OF SIN" onClose={() => setDrawerOpen(false)} className="nav-modal"><SidebarContent {...sidebarProps} /></Modal>}
    {searchOpen && <SearchArchive onClose={() => setSearchOpen(false)} onNavigate={navigate} />}
    {imageOpen && <Modal title={images[imageOpen].title} eyebrow={`SCENE STUDY / ${images[imageOpen].index}`} onClose={() => setImageOpen(null)} className="image-modal"><img className="modal-artwork" src={images[imageOpen].src} alt={images[imageOpen].alt} /><div className="image-modal-caption"><span className="micro-label">场景意象 · 非官方剧照</span><p>{images[imageOpen].caption}</p></div></Modal>}
    {aboutOpen && <Modal title="关于这份档案" eyebrow="COLOPHON / VERSION & SOURCE" onClose={() => setAboutOpen(false)} className="about-modal">
      <div className="about-intro"><BookOpen size={28} strokeWidth={1.2} /><div><h3>罪恶世界 · 第一卷</h3><p>第八瓶水 / 重制版创作设定与分章梗概（定稿版）</p></div></div>
      <dl className="source-details"><div><dt>原稿文件</dt><dd>{source.sourceName}</dd></div><div><dt>呈现范围</dt><dd>卷首、一「定位与基调」、二「舞台与时间」。不含后续人物、谜底与分章梗概。</dd></div><div><dt>原文完整性</dt><dd>46 个段落，2,827 字。逐字提取，另存 Markdown；仅添加排版与场景示意。</dd></div><div><dt>离线能力</dt><dd>字体、插画、脚本与样式内嵌于构建后的 HTML。搜索、字号、主题、书签与原文下载无需联网。</dd></div></dl>
      <div className="about-caution"><Info size={17} /><p>本案为虚构故事。场景插画与地图仅辅助阅读；法律、医学背景沿用定稿表述，不应作为现实案件判断或医疗操作依据。</p></div>
      <button className="primary-button about-download" onClick={downloadOriginal}>{downloaded ? <Check size={16} /> : <Download size={16} />}{downloaded ? '原文已准备下载' : '下载完整原文 Markdown'}</button>
      <details className="credits-details"><summary>制作与字体许可</summary><p>场景插画为本页生成式创作。字体使用 Noto Serif SC、Noto Sans SC 与 Cormorant Garamond，遵循 SIL Open Font License；图标使用 Lucide（ISC）。许可全文已内嵌，离线可读。</p><p>阅读方法参考：Table-VideoSOP 的稳定阅读窗口与视觉叙事、The Book of Shaders 的克制微动态。未复制参考案例的画风、模板或素材。</p><details className="license-details"><summary>查看许可全文</summary><pre>{licenses}</pre></details></details>
    </Modal>}
    <div className={`toast ${toast ? 'visible' : ''}`} role="status" aria-live="polite">{toast && <><Check size={16} /><span>{toast}</span></>}</div>
    {highlighted && <style>{`#${highlighted} { animation: paragraph-highlight 3s ease-out; }`}</style>}
  </div>;
}

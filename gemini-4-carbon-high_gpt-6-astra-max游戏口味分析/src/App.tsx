import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Menu, Search } from 'lucide-react';
import { CHAPTERS, DIMENSIONS, correlation } from './data/portraitData';
import { BrandMark } from './components/PortraitUI';
import { PortraitChapter, ExceptionsChapter, OpennessChapter, AfterglowChapter, NextChapter } from './components/PortraitChapters';
import { TasteMap } from './components/TasteMap';
import { ReadingOverlay } from './components/ReadingOverlay';
import { ReviewDetail, ReviewLibrary } from './components/ReviewLibrary';

type Overlay = 'chapters' | 'library' | 'method' | 'game' | null;

function readPreference<T,>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}

export function App() {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [game, setGame] = useState(52);
  const [fromLibrary, setFromLibrary] = useState(false);
  const [active, setActive] = useState('top');
  const [largeText, setLargeText] = useState(() => readPreference('portrait-large-text', false));
  const [reduced, setReduced] = useState(() => readPreference('portrait-reduced-motion', false));
  const [saved, setSaved] = useState<string[]>(() => {
    const value = readPreference<unknown>('portrait-saved-games', []);
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  });
  const [toast, setToast] = useState('');
  const progressRef = useRef<HTMLDivElement>(null);
  const libraryScroll = useRef(0);

  useEffect(() => {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.dataset.reading = largeText ? 'large' : 'normal';
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
    try { localStorage.setItem('portrait-large-text', JSON.stringify(largeText)); localStorage.setItem('portrait-reduced-motion', JSON.stringify(reduced)); }
    catch { /* Preferences still work when browser storage is disabled. */ }
  }, [largeText, reduced]);

  const jump = useCallback((id: string, immediate = false) => {
    const element = document.getElementById(id);
    if (!element) return;
    setOverlay(null);
    const reducedMotion = reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      const top = element.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, top), behavior: immediate || reducedMotion ? 'instant' : 'smooth' });
      try { history.replaceState(null, '', `#${id}`); } catch { /* Sandboxed embeds may disallow history changes. */ }
    });
  }, [reduced]);

  useEffect(() => {
    const legacy: Record<string, string> = { 'act-hero': 'top', 'act-engine': 'portrait', 'act-constellation': 'taste', 'act-rebel': 'exceptions', 'act-forensics': 'afterglow', 'act-soul': 'afterglow', 'act-vault': 'next' };
    let live = true;
    const restoreHash = () => {
      const hash = location.hash.slice(1);
      const element = document.getElementById(legacy[hash] || hash);
      if (hash && live && element) requestAnimationFrame(() => {
        window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + scrollY - 76), behavior: 'instant' });
      });
    };
    document.fonts.ready.then(restoreHash);
    window.addEventListener('hashchange', restoreHash);
    return () => { live = false; window.removeEventListener('hashchange', restoreHash); };
  }, []);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      let id = 'top';
      for (const chapter of CHAPTERS) {
        if ((document.getElementById(chapter.id)?.getBoundingClientRect().top ?? Infinity) <= innerHeight * .34) id = chapter.id;
      }
      setActive((previous) => previous === id ? previous : id);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    schedule();
    return () => { observer.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 2300);
    return () => clearTimeout(timeout);
  }, [toast]);

  const selectGame = useCallback((id: number) => { setFromLibrary(false); setGame(id); setOverlay('game'); }, []);
  const selectFromLibrary = (id: number) => { libraryScroll.current = document.querySelector('.reading-overlay')?.scrollTop || 0; setFromLibrary(true); setGame(id); setOverlay('game'); document.querySelector('.reading-overlay')?.scrollTo({ top: 0, behavior: 'instant' }); };
  const backToLibrary = () => { setOverlay('library'); requestAnimationFrame(() => { document.querySelector('.reading-overlay')?.scrollTo({ top: libraryScroll.current, behavior: 'instant' }); document.querySelector<HTMLButtonElement>(`[data-review-id="${game}"]`)?.focus({ preventScroll: true }); }); };
  const turnReview = (id: number) => { setGame(id); document.querySelector('.reading-overlay')?.scrollTo({ top: 0, behavior: 'instant' }); };
  const save = (id: string) => {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem('portrait-saved-games', JSON.stringify(next)); setToast(next.includes(id) ? '已记下，留给下一次冒险。' : '已从待玩清单移除。'); }
    catch { setToast('已暂存；当前浏览器未开放本地存储。'); }
  };

  return (
    <>
      <a className="skip-link" href="#portrait">跳到正文</a>
      <header className="site-header">
        <div className="header-inner"><a className="brand" href="#top" onClick={(event) => { event.preventDefault(); jump('top'); }} aria-label="好玩之外，回到开篇"><BrandMark /><span>好玩之外<small>A PLAYER'S PORTRAIT</small></span></a>
          <nav className="desktop-nav" aria-label="主导航">{[CHAPTERS[0], CHAPTERS[1], CHAPTERS[2], CHAPTERS[5]].map((chapter) => <a href={`#${chapter.id}`} key={chapter.id} className={active === chapter.id ? 'active' : ''} aria-current={active === chapter.id ? 'location' : undefined} onClick={(event) => { event.preventDefault(); jump(chapter.id); }}>{chapter.title}</a>)}</nav>
          <div className="header-actions"><button className="search-toggle" onClick={() => setOverlay('library')} aria-label="搜索 86 款原评"><Search size={18} /><span>原评</span></button><span className="header-divider" /><button className="menu-toggle" onClick={() => setOverlay('chapters')} aria-label="打开全部章节与阅读设置"><Menu size={19} /><span>{CHAPTERS.find((chapter) => chapter.id === active)?.title || '目录'}</span></button></div>
        </div><div className="reading-progress" ref={progressRef} />
      </header>
      <main>
        <section id="top" className="hero">
          <img className="hero-landscape" src="./images/a-world-worth-staying.jpg" alt="" width="1920" height="1080" fetchPriority="high" />
          <div className="hero-wash" aria-hidden="true" />
          <div className="hero-content container"><p className="hero-eyebrow"><span />一份写给你的游戏品味肖像</p><h1>好玩<span>之外</span></h1><h2>有些世界，<br />值得你一再停留。</h2><p className="hero-description">读完你的 86 篇游戏评价，聊聊那些让你心动、<br className="desktop-break" />让你离开，也让你成为你的瞬间。</p><a className="primary-link" href="#portrait" onClick={(event) => { event.preventDefault(); jump('portrait'); }}>翻开这份肖像 <ArrowDown size={17} /></a></div>
        </section>
        <PortraitChapter onSelect={selectGame} />
        <TasteMap onSelect={selectGame} onMethod={() => setOverlay('method')} />
        <ExceptionsChapter onSelect={selectGame} />
        <OpennessChapter onSelect={selectGame} />
        <AfterglowChapter onSelect={selectGame} />
        <NextChapter onSelect={selectGame} saved={saved} onSave={save} />
        <section className="closing-section"><div className="container closing-inner"><div><p className="eyebrow">写到这里，还没有结束</p><h2>喜欢什么，<br />你永远有自己的答案。</h2><p>这份肖像只是一次认真阅读。<br />下一款游戏，也许就会让某一条判断重新改写。</p><button className="primary-link" onClick={() => setOverlay('library')}>回到你的 86 篇原评 <ArrowRight size={17} /></button></div><div className="closing-monogram" aria-hidden="true"><BrandMark /><span>好玩之外</span><small>FOR THE WORLDS<br />THAT STAY WITH YOU.</small></div></div></section>
      </main>
      <footer className="site-footer container"><span>为一个真实的玩家，而写。</span><div><button onClick={() => setOverlay('method')}>创作与分析说明 <ArrowUpRight size={14} /></button><button onClick={() => jump('top')}>回到开篇 <ArrowUp size={14} /></button></div><small>原评完整保留 · 本地可读</small></footer>
      {overlay && <ReadingOverlay title={overlay === 'chapters' ? '从这里，去你想读的地方' : overlay === 'library' ? '原评阅览室' : overlay === 'game' ? '阅读你的原评' : '关于这份肖像'} onClose={() => setOverlay(null)} wide={overlay !== 'chapters'}>
        {overlay === 'chapters' && <div className="chapter-directory"><p className="eyebrow">好玩之外 · 阅读目录</p><h2 className="overlay-title">按你的节奏，<br />慢慢翻。</h2><nav aria-label="全部章节">{CHAPTERS.map((chapter) => <button key={chapter.id} onClick={() => jump(chapter.id)} className={active === chapter.id ? 'active' : ''}><span>{chapter.number}</span><div><strong>{chapter.title}</strong><small>{chapter.note}</small></div>{active === chapter.id ? <i>正在读</i> : <ArrowUpRight size={18} />}</button>)}</nav><div className="reading-settings"><p>让阅读更舒服一点</p><label><span>大字阅读<small>正文使用更宽松的字号</small></span><input type="checkbox" checked={largeText} onChange={(event) => setLargeText(event.target.checked)} /></label><label><span>简化动效<small>保留内容，减少画面变化</small></span><input type="checkbox" checked={reduced} onChange={(event) => setReduced(event.target.checked)} /></label></div><button className="text-link directory-library" onClick={() => setOverlay('library')}>搜索全部 86 篇原评 <Search size={17} /></button></div>}
        {(overlay === 'library' || (overlay === 'game' && fromLibrary)) && <div hidden={overlay !== 'library'}><ReviewLibrary onSelect={selectFromLibrary} /></div>}
        {overlay === 'game' && <ReviewDetail id={game} onSelect={turnReview} onBack={fromLibrary ? backToLibrary : undefined} />}
        {overlay === 'method' && <div className="method-content"><p className="eyebrow">让结论有来处，也有边界</p><h2 className="overlay-title">这份肖像，怎样写成。</h2><section><h3>先读完，再解释</h3><p>分析基于你提供的《个人游戏评价库》全部 86 条记录。综合评分、四维评分、文字评语与补充说明一起阅读；原始记录并不等同于全部游玩历史，也不是随机抽样。</p></section><section><h3>数字只描述这份记录</h3><p>均分是综合评分的算术平均。相关系数使用 Pearson r，逐个维度剔除“未评价”值，不补零、不猜分。</p><div className="method-table">{DIMENSIONS.map((dimension) => { const result = correlation(dimension.key); return <div key={dimension.key}><span>{dimension.label}</span><strong>{result.value.toFixed(3)}</strong><small>{result.count} 款</small></div>; })}</div><p>原库说明部分子维度根据回忆补全，因此相关性可能包含重构评分的影响。它不是因果关系、人格测验，也不能换算成偏好权重。高画面均分同样不足以证明“画面差的游戏一定不会入库”。</p></section><section><h3>推断到哪里，就停在哪里</h3><p>正文中的“你更在意什么”属于依据多个条目提出的解释。我们保留反例，不推算你的年龄、职业、具体电脑型号或现实中的完整人格。设备表现均是你当时的自述，不冒充本网站进行过的硬件测试。</p><p>《看门狗》中那句座右铭按你的评价呈现。中文纪念报道确有相近标题，但这里不把它确认为纳什本人的直接引语。</p></section><section><h3>推荐不是概率预测</h3><p>六款推荐的年份、开发商沿用已记录的来源核对结果；匹配理由属于编辑判断，同时列出可能不合适之处。没有百分比匹配率、没有未经实测的帧率承诺，也不据此保证你一定喜欢。</p></section><section><h3>视觉与离线阅读</h3><p>采用暖纸色、墨色与赭红，以及为本页生成的两幅无字风景插画；它们是意象插画，不是游戏截图。思源宋体与思源黑体使用真实字重和按用字生成的子集，字体已内联，无需联网。</p><p>全部原评、图表计算和交互均在本地运行。收藏与阅读设置只尝试存储在当前浏览器，不收集或发送你的数据。</p></section></div>}
      </ReadingOverlay>}
      <div className={`save-toast ${toast ? 'visible' : ''}`} role="status">{toast}</div>
    </>
  );
}

export default App;
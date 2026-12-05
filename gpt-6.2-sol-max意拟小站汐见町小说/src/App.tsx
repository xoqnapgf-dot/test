import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { chapters, defaults, downloadText, loadSettings, minutes, saveSettings, sizes, title, type ReadingMark, type Settings } from './reader';
import { placeMark, useReading } from './useReading';

type IconName = 'list' | 'tune' | 'down' | 'up' | 'chevron' | 'close' | 'download' | 'sun' | 'moon' | 'minus' | 'plus';
type Panel = 'contents' | 'settings';
type Jump = (event: MouseEvent<HTMLAnchorElement>, id: string, mark?: ReadingMark) => void;

const paths: Record<IconName, string> = {
  list: 'M9 5h11M9 12h11M9 19h11M4 5h.1M4 12h.1M4 19h.1',
  tune: 'M3 6h7m4 0h7M3 12h12m4 0h2M3 18h3m4 0h11M10 4v4m5 2v4m-9 2v4',
  down: 'M12 4v15m-5-5 5 5 5-5',
  up: 'M12 20V5m-5 5 5-5 5 5',
  chevron: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12M6 18 18 6',
  download: 'M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  moon: 'M20.4 15.3A8.8 8.8 0 0 1 8.7 3.6a8.8 8.8 0 1 0 11.7 11.7Z',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
};

function Icon({ name }: { name: IconName }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function TideMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M7 25h8v-5h7v-5h7v-5h5M6 30c4 0 6-2 10-2s6 2 10 2 5-2 8-2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 34h26" stroke="currentColor" strokeWidth=".65" opacity=".55" />
    </svg>
  );
}

const stops = [...chapters, { id: 'ending', title: '卷末', number: '07', label: '卷末' }];
const plates: Record<number, { src: string; alt: string }> = {
  2: { src: './images/tidal-steps.jpg', alt: '雨水在深绿的潮面打出细圈，湿透的缆绳伏在石阶上。' },
  5: { src: './images/bookshop-window.jpg', alt: '旧书倒扣在柜台上晾干，开着的木窗外露出一角海湾。' },
};

function ChapterList({ current, jump }: { current: number; jump: Jump }) {
  return (
    <ol className="chapter-list">
      {stops.map((stop, index) => (
        <li key={stop.id} data-current={current === index || undefined}>
          <a href={`#${stop.id}`} aria-current={current === index ? 'location' : undefined} onClick={event => jump(event, stop.id)}>
            <span className="stop-number">{stop.number}</span>
            <span>{stop.title}</span>
            <span className="stop-arrow"><Icon name="chevron" /></span>
          </a>
        </li>
      ))}
    </ol>
  );
}

const Manuscript = memo(function Manuscript() {
  return (
    <div className="manuscript" id="manuscript">
      <article aria-label="小说正文">
        {chapters.map((chapter, index) => (
          <section className="chapter" id={chapter.id} tabIndex={-1} key={chapter.id} aria-labelledby={`${chapter.id}-title`}>
            <header className="chapter-heading">
              <div className="chapter-folio" aria-hidden="true"><span>{chapter.number}</span><i /></div>
              <div>
                <p className="chapter-label">{chapter.label}</p>
                <h2 id={`${chapter.id}-title`}>{chapter.title}</h2>
              </div>
            </header>
            {plates[index] && (
              <figure className={`plate plate-${index}`}><img src={plates[index].src} alt={plates[index].alt} width="1279" height="853" loading="lazy" decoding="async" /></figure>
            )}
            <div className="chapter-copy">
              {chapter.paragraphs.map((paragraph, i) => <p key={i} data-paragraph={i}>{paragraph}</p>)}
            </div>
          </section>
        ))}
      </article>
      <section className="finis" id="ending" tabIndex={-1} aria-label="卷末">
        <div className="finis-mark" aria-hidden="true"><i /><TideMark /><i /></div>
        <p>完</p>
      </section>
    </div>
  );
});

function ReaderSettings({ settings, change }: { settings: Settings; change: (value: Settings) => void }) {
  return (
    <div className="settings-content">
      <div className="setting-row">
        <h3 id="size-label">正文字号</h3>
        <div className="size-stepper" role="group" aria-labelledby="size-label">
          <button type="button" aria-label="缩小字号" disabled={settings.size === 0} onClick={() => change({ ...settings, size: settings.size - 1 })}><Icon name="minus" /></button>
          <output aria-live="polite">{sizes[settings.size]} <span>px</span></output>
          <button type="button" aria-label="放大字号" disabled={settings.size === sizes.length - 1} onClick={() => change({ ...settings, size: settings.size + 1 })}><Icon name="plus" /></button>
        </div>
      </div>
      <div className="setting-row">
        <h3 id="spacing-label">行距</h3>
        <div className="setting-choices" role="group" aria-labelledby="spacing-label">
          <button type="button" aria-pressed={settings.spacing === 'close'} onClick={() => change({ ...settings, spacing: 'close' })}>紧凑</button>
          <button type="button" aria-pressed={settings.spacing === 'open'} onClick={() => change({ ...settings, spacing: 'open' })}>舒展</button>
        </div>
      </div>
      <div className="setting-row">
        <h3 id="tone-label">纸面</h3>
        <div className="setting-choices" role="group" aria-labelledby="tone-label">
          <button type="button" aria-pressed={settings.tone === 'paper'} onClick={() => change({ ...settings, tone: 'paper' })}><Icon name="sun" />纸页</button>
          <button type="button" aria-pressed={settings.tone === 'night'} onClick={() => change({ ...settings, tone: 'night' })}><Icon name="moon" />夜读</button>
        </div>
      </div>
      <div className="setting-preview">
        <p className="eyebrow">正文预览</p>
        <p className="sample">{chapters[0].paragraphs[0]}</p>
      </div>
      <button type="button" className="text-control" onClick={() => change(defaults)}>恢复默认</button>
    </div>
  );
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [panel, setPanel] = useState<Panel | null>(null);
  const { position, resume, latest } = useReading();
  const dialog = useRef<HTMLDialogElement>(null);
  const pendingMark = useRef<ReadingMark | 'ending' | null>(null);

  useLayoutEffect(() => {
    saveSettings(settings);
    if (pendingMark.current) {
      if (pendingMark.current === 'ending') document.getElementById('ending')?.scrollIntoView({ block: 'start', behavior: 'instant' });
      else placeMark(pendingMark.current);
      pendingMark.current = null;
    }
  }, [settings]);

  useLayoutEffect(() => {
    if (!panel || !dialog.current || dialog.current.open) return;
    const gutter = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--overlay-gutter', `${gutter}px`);
    document.documentElement.dataset.overlay = 'true';
    dialog.current.showModal();
  }, [panel]);

  useEffect(() => {
    let ignore = false;
    const followHash = () => {
      const id = window.location.hash.slice(1);
      if (id === 'cover') window.scrollTo({ top: 0, behavior: 'instant' });
      else if (stops.some(stop => stop.id === id)) document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    if (window.location.hash) {
      const reloaded = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload';
      const saved = latest.current;
      document.fonts.ready.then(() => {
        if (ignore) return;
        if (reloaded && saved && /^#chapter-[1-6]$/.test(window.location.hash)) placeMark(saved);
        else followHash();
      });
    }
    window.addEventListener('hashchange', followHash);
    return () => { ignore = true; window.removeEventListener('hashchange', followHash); };
  }, [latest]);

  const finishClose = () => {
    delete document.documentElement.dataset.overlay;
    document.documentElement.style.removeProperty('--overlay-gutter');
    setPanel(null);
  };

  const dismissBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target !== event.currentTarget) return;
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) event.currentTarget.close();
  };

  const changeSettings = (next: Settings) => {
    if (settings.size === next.size && settings.spacing === next.spacing && settings.tone === next.tone) return;
    if (position.index >= 0 && (settings.size !== next.size || settings.spacing !== next.spacing)) {
      pendingMark.current = position.index === chapters.length ? 'ending' : latest.current;
    }
    setSettings(next);
  };

  const jump: Jump = (event, id, mark) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    if (dialog.current?.open) {
      dialog.current.close();
      finishClose();
    }
    try { if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`); } catch { /* Scroll still works in restricted file viewers. */ }
    target.focus({ preventScroll: true });
    if (mark) return placeMark(mark);
    const near = Math.abs(target.getBoundingClientRect().top - (id === 'cover' ? 0 : 100)) < 850;
    const behavior = near && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant';
    if (id === 'cover') window.scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ block: 'start', behavior });
  };

  const active = stops[position.index];
  const continueId = resume ? chapters[resume.chapter].id : chapters[0].id;
  const style = {
    '--read-size': `${sizes[settings.size]}px`,
    '--read-leading': settings.spacing === 'open' ? '2.08' : '1.74',
    '--read-progress': position.progress / 100,
  } as CSSProperties;

  return (
    <div className="book" data-tone={settings.tone} style={style}>
      <a className="skip-link" href="#chapter-1" onClick={event => jump(event, chapters[0].id)}>跳到小说正文</a>
      <header className="masthead" id="masthead" data-paper={position.onPaper}>
        <div className="spread mast-inner">
          <a className="mast-brand" href="#cover" onClick={event => jump(event, 'cover')} aria-label="回到封面">
            <TideMark className="mast-logo" />
            <span className={`mast-town${position.onPaper && active ? ' hide-on-mobile' : ''}`}>汐见町</span>
            {position.onPaper && active && <span className="mast-mobile-page">{active.title}</span>}
            <span className="mast-latin">PIERTEIA</span>
          </a>
          <div className="mast-position" aria-hidden="true">{active && position.onPaper ? <><span>{active.number}</span><i />{active.title}</> : null}</div>
          <div className="mast-actions" aria-label="阅读工具">
            <button type="button" onClick={() => setPanel('contents')} aria-haspopup="dialog"><Icon name="list" /><span>目录</span></button>
            <button type="button" onClick={() => setPanel('settings')} aria-label="阅读设置" aria-haspopup="dialog"><Icon name="tune" /><span className="wide-only">阅读</span><span>设置</span></button>
          </div>
        </div>
        <div className="mast-progress" role="progressbar" aria-label="全文阅读进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={position.progress}><div /></div>
      </header>

      <main id="main-content">
        <section className="hero" id="cover" tabIndex={-1} aria-labelledby="story-title">
          <picture className="hero-media">
            <source media="(max-width: 650px)" srcSet="./images/shiomi-mobile.jpg" />
            <img src="./images/shiomi-harbor.jpg" width="1672" height="941" alt="梅雨时节的汐见町。木屋沿湾而建，零星灯火照着通往渡船的旧石阶。" fetchPriority="high" />
          </picture>
          <div className="hero-toner" aria-hidden="true" />
          <div className="spread hero-inner">
            <div className="hero-copy">
              <p className="hero-kicker eyebrow"><i aria-hidden="true" />意拟小站同人短篇</p>
              <h1 id="story-title" aria-label={title}><span>潮到</span><span>第七阶</span></h1>
              <p className="hero-deck">渡船翻覆的第九天，<br />阿枝来还一本没有带回来的书。</p>
              <div className="hero-actions">
                <a className="read-cta" href={`#${continueId}`} onClick={event => jump(event, continueId, resume ?? undefined)}>{resume ? '继续阅读' : '开始阅读'}<Icon name="down" /></a>
                {resume && <a className="restart-link" href="#chapter-1" onClick={event => jump(event, 'chapter-1')}>从头读</a>}
              </div>
            </div>
          </div>
        </section>

        <div className="paper">
          <div className="spread edition-strip">
            <p><span>新历 540 年</span><i aria-hidden="true" />示安 · 汐见町</p>
            <p><span>全六章</span><i aria-hidden="true" />约 {minutes} 分钟</p>
          </div>

          <div className="spread reading-grid">
            <aside className="margin-index">
              <nav className="rail" aria-label="章节索引">
                <div className="rail-heading"><span className="eyebrow">潮尺</span><TideMark /></div>
                <ChapterList current={position.index} jump={jump} />
                <p className="rail-progress"><span>阅读进度</span><span>{position.progress}%</span></p>
              </nav>
            </aside>
            <Manuscript />
          </div>
        </div>
      </main>

      <footer className="colophon">
        <div className="spread colophon-inner">
          <div>
            <p className="eyebrow">卷末札记</p>
            <p className="colophon-title">{title}</p>
          </div>
          <div className="colophon-copy">
            <p>水无月澪和汐见町来自「意拟小站」。渡船、借书簿和矶谷母女是本篇虚构，渡口的规矩也只写这一处。</p>
            <div className="colophon-actions">
              <button type="button" onClick={downloadText}><Icon name="download" />下载全文</button>
              <a href="#cover" onClick={event => jump(event, 'cover')}><Icon name="up" />回到封面</a>
            </div>
          </div>
        </div>
      </footer>

      <dialog className="reader-dialog" ref={dialog} aria-labelledby="panel-title" onClose={finishClose} onClick={dismissBackdrop}>
        {panel && (
          <div className="drawer-content">
            <header className="drawer-header">
              <div><p className="eyebrow">{title}</p><h2 id="panel-title">{panel === 'contents' ? '目录' : '阅读设置'}</h2></div>
              <button type="button" className="drawer-close" aria-label="关闭弹层" autoFocus onClick={() => dialog.current?.close()}><Icon name="close" /></button>
            </header>
            {panel === 'contents' ? (
              <nav className="drawer-index" aria-label="跳转章节">
                <ChapterList current={position.index} jump={jump} />
                <p className="drawer-progress">{active ? <>当前：{active.label}{active.label === active.title ? '' : ` · ${active.title}`}</> : '当前：封面'}<span>{position.progress}%</span></p>
              </nav>
            ) : <ReaderSettings settings={settings} change={changeSettings} />}
          </div>
        )}
      </dialog>
    </div>
  );
}

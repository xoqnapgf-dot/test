import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CHAPTERS,
  COLOPHON,
  EPIGRAPH,
  EPIGRAPH_BY,
  MINOR,
  PERSONAE,
  PRIMER,
  SERIES,
  TITLE,
  type Block,
  type Chapter
} from './story';
import { BigStroke, Doc, renderTokens } from './components/Doc';
import { Figure } from './components/Figure';
import { Nav, type ChapterMark, type NavSection } from './components/Nav';

const FORMULA = ['旧管', '新收', '开除', '实在'];
const OPS = ['＋', '－', '＝'];

const RANGE: Record<string, string> = {
  jiuguan: '腊月初八 — 廿六',
  xinshou: '廿六夜 — 廿七',
  kaichu: '廿八 — 廿九夜',
  shizai: '除夜 — 新账初一'
};

function readPref<T extends string>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k);
    return (v as T) || fallback;
  } catch {
    return fallback;
  }
}
function writePref(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* file:// 下可能不可写，忽略 */
  }
}

function BlockView({ b, i }: { b: Block; i: number }) {
  switch (b.t) {
    case 'p':
      return <p className={b.beat ? 'beat' : undefined}>{b.x}</p>;
    case 'doc':
      return <Doc kind={b.kind} title={b.title} rows={b.rows} aside={b.aside} final={b.final} />;
    case 'recon':
      return (
        <ol className="recon" aria-label="据三簿拼出的那一夜">
          <li className="recon-head">
            <span>拼账</span>
            <em>只拼有凭的</em>
          </li>
          {b.items.map((it, k) => (
            <li key={k} className="recon-item">
              <span className="recon-time">{it.time}</span>
              <span className="recon-text">{it.text}</span>
              <span className={`recon-src src-${it.src === '闸簿' ? 'sluice' : it.src === '坊簿' ? 'shop' : 'gauge'}`}>{it.src}</span>
            </li>
          ))}
        </ol>
      );
    case 'fig':
      return <Figure />;
    case 'stroke':
      return <BigStroke />;
    case 'plate':
      return (
        <figure className="plate">
          <img src={b.img} alt={b.alt} width={b.w} height={b.h} loading="lazy" decoding="async" />
          <figcaption>
            <span className="plate-mark">景</span>
            {b.cap}
          </figcaption>
        </figure>
      );
    case 'break':
      return (
        <div className="sep" aria-hidden="true" data-k={i}>
          <i />
          <i />
          <i />
        </div>
      );
    case 'day':
      return (
        <div className="day" role="note" aria-label={`时间：${b.d}`}>
          <span>{b.d}</span>
        </div>
      );
    default:
      return null;
  }
}

function ChapterView({ ch, idx }: { ch: Chapter; idx: number }) {
  return (
    <section className="chapter" id={ch.id} tabIndex={-1} aria-labelledby={`${ch.id}-h`}>
      <header className="ch-head">
        <div className="ch-pillar" aria-hidden="true">
          <span className="ch-no">{ch.no}</span>
          <span className="ch-name">{ch.pillar}</span>
        </div>
        <div className="ch-meta">
          <h2 id={`${ch.id}-h`}>
            <span className="ch-h-no">{ch.no}</span>
            {ch.pillar}
          </h2>
          <p className="ch-gloss">{ch.gloss}</p>
          <p className="ch-formula" aria-label="四柱：旧管加新收减开除等于实在">
            {FORMULA.map((f, k) => (
              <span key={f}>
                <span className={k === idx ? 'is-cur' : k < idx ? 'is-done' : ''}>{f}</span>
                {k < 3 ? <span className="op">{OPS[k]}</span> : null}
              </span>
            ))}
          </p>
          <p className="ch-range">{RANGE[ch.id]}</p>
        </div>
      </header>
      <div className="prose">
        {ch.blocks.map((b, i) => (
          <BlockView key={i} b={b} i={i} />
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [theme, setThemeS] = useState<'paper' | 'night'>(() => {
    const sys = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'paper';
    return readPref('jingshou-theme', sys as 'paper' | 'night');
  });
  const [fs, setFsS] = useState<number>(() => Number(readPref('jingshou-fs', '1')) || 1);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState('juanshou');
  const [marks, setMarks] = useState<ChapterMark[]>([]);
  const [onCover, setOnCover] = useState(true);
  const storyRef = useRef<HTMLDivElement>(null);

  const setTheme = useCallback((t: 'paper' | 'night') => {
    setThemeS(t);
    writePref('jingshou-theme', t);
  }, []);
  const setFs = useCallback((n: number) => {
    setFsS(n);
    writePref('jingshou-fs', String(n));
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.fs = String(fs);
  }, [theme, fs]);

  const sections: NavSection[] = useMemo(
    () => [
      { id: 'juanshou', label: '卷首', sub: TITLE },
      { id: 'minglu', label: '名录', sub: '经手的人' },
      { id: 'fanli', label: '凡例', sub: '初读须知' },
      ...CHAPTERS.map((c) => ({ id: c.id, label: c.pillar, no: c.no, sub: RANGE[c.id] })),
      { id: 'zhangmo', label: '账末', sub: '出处与字' }
    ],
    []
  );

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const story = storyRef.current;
      if (!story) return;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const top = story.getBoundingClientRect().top + y;
      const height = story.offsetHeight;
      const end = top + height - vh * 0.6;
      const p = (y + vh * 0.35 - top) / Math.max(1, end - top + vh * 0.35);
      setProgress(Math.max(0, Math.min(1, p)));
      setOnCover(y < vh * 0.72);
      const ms: ChapterMark[] = CHAPTERS.map((c) => {
        const el = document.getElementById(c.id);
        const t = el ? el.getBoundingClientRect().top + y : top;
        const pos = (t + vh * 0.35 - top) / Math.max(1, end - top + vh * 0.35);
        return { id: c.id, no: c.no, label: c.pillar, pos: Math.max(0, Math.min(1, pos)) };
      });
      setMarks((old) =>
        old.length === ms.length && old.every((o, k) => Math.abs(o.pos - ms[k].pos) < 0.002) ? old : ms
      );
      let cur = sections[0].id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= vh * 0.36) cur = s.id;
      }
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const ro = new ResizeObserver(onScroll);
    if (storyRef.current) ro.observe(storyRef.current);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [sections, fs]);

  return (
    <div className="app">
      <a className="skip" href="#jiuguan">
        跳到正文
      </a>
      <Nav
        sections={sections}
        marks={marks}
        progress={progress}
        active={active}
        open={open}
        setOpen={setOpen}
        theme={theme}
        setTheme={setTheme}
        fs={fs}
        setFs={setFs}
        onCover={onCover}
      />

      {/* —— 卷首 —— */}
      <section className="cover" id="juanshou" tabIndex={-1} aria-label="卷首">
        <img className="cover-img" src="./images/pier-fog.jpg" alt="" width={1600} height={1067} />
        <div className="cover-veil" />
        <div className="cover-inner">
          <p className="cover-series">{SERIES}</p>
          <div className="cover-titlegroup">
            <h1 className="cover-title">{TITLE}</h1>
            <div className="cover-seal" aria-hidden="true">
              <span>外</span>
              <span>篇</span>
            </div>
          </div>
          <div className="cover-epi">
            <p className="epi-text">{EPIGRAPH}</p>
            <p className="epi-by">{EPIGRAPH_BY}</p>
          </div>
        </div>
        <div className="cover-foot">
          <span>四柱四章 · 正文约九千五百字</span>
          <a href="#minglu" className="cover-down">
            往下读
          </a>
        </div>
      </section>

      <main>
        {/* —— 名录 —— */}
        <section className="front" id="minglu" tabIndex={-1} aria-labelledby="minglu-h">
          <h2 className="front-h" id="minglu-h">
            <span>名录</span>
            <em>经手的人</em>
          </h2>
          <ul className="personae">
            {PERSONAE.map((p) => (
              <li key={p.role} className={`persona${p.blank ? ' is-blank' : ''}`}>
                <div className="persona-img">
                  {p.img ? (
                    <img src={p.img} alt={`${p.name}画像`} loading="lazy" decoding="async" width={900} height={675} />
                  ) : (
                    <div className="persona-void" aria-hidden="true" />
                  )}
                </div>
                <div className="persona-txt">
                  <p className="persona-name">{p.blank ? renderTokens(p.name, 'pn') : p.name}</p>
                  <p className="persona-role">{p.role}</p>
                  <p className="persona-line">{p.line}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="minor">{MINOR}</p>
        </section>

        {/* —— 凡例 —— */}
        <section className="front" id="fanli" tabIndex={-1} aria-labelledby="fanli-h">
          <h2 className="front-h" id="fanli-h">
            <span>凡例</span>
            <em>初读须知</em>
          </h2>
          <dl className="primer">
            {PRIMER.map((r) => (
              <div key={r.k} className="primer-row">
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* —— 正文 —— */}
        <div className="story" ref={storyRef}>
          {CHAPTERS.map((ch, i) => (
            <ChapterView key={ch.id} ch={ch} idx={i} />
          ))}
          <p className="fin" aria-label="完">
            <span>完</span>
          </p>
        </div>

        {/* —— 账末 —— */}
        <section className="back" id="zhangmo" tabIndex={-1} aria-labelledby="zhangmo-h">
          <h2 className="front-h" id="zhangmo-h">
            <span>账末</span>
            <em>出处与字</em>
          </h2>
          <dl className="colo">
            <div>
              <dt>世界</dt>
              <dd>
                《{COLOPHON.source}》（{COLOPHON.sourceUrl}）。{COLOPHON.note}
              </dd>
            </div>
            <div>
              <dt>图</dt>
              <dd>许留白、戚措娘、白问津三幅画像与澜京城景，取自原站人物志与地志；水尺埠雾夜、五月十七夜、三更一点、新账清晨四幅场景为本篇另绘（AI 生成），只作意象，不作凭据。</dd>
            </div>
            <div>
              <dt>字</dt>
              <dd>正文：朱雀仿宋；题签：思源宋体（Noto Serif SC）；簿中手书：马善政楷书。三种字体均依 SIL Open Font License 1.1，按本篇用字裁成子集，内嵌于页中。</dd>
            </div>
            <div>
              <dt>读法</dt>
              <dd>右侧（窄屏为顶栏）是一根水尺：水位即读到的位置，十尺读完；五、六、七尺描朱，六尺三寸刻一「桥」字。点「簿目」可跳章、调字号与底色。</dd>
            </div>
          </dl>
          <p className="colo-end">旧记不抹，更正另添。</p>
        </section>
      </main>
    </div>
  );
}

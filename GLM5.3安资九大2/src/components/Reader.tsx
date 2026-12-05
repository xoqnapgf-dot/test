import { useEffect, useState } from 'react';
import { SECTIONS, TITLE_ITEMS, REFS, type Section } from '../content/sections';
import { parseBlocks, renderInline } from './Prose';
import TagRail, { MobileToc } from './TagRail';
import FigureSwitch from './FigureSwitch';

const HAN = /[\u4e00-\u9fff]/g;
const CHAR_COUNT = SECTIONS.reduce((n, s) => n + (s.raw.match(HAN)?.length ?? 0), 0);
const READ_MIN = Math.max(1, Math.round(CHAR_COUNT / 400));

function Hero() {
  return (
    <header className="hero">
      <div className="kicker">核验报告 · 九句判词</div>
      <div className="hero-grid">
        <div>
          <h1 className="verdicts">
            {TITLE_ITEMS.map((t) => (
              <span className="v" key={t.act}>
                <span>{t.act}</span><span className="is">是</span><span className="crime">{t.crime}</span>
              </span>
            ))}
          </h1>
          <p className="standfirst">
            把刑法定义里的那个限定词划掉，这九句话同时成立。这份报告把它们逐句核一遍：事实从哪来，话是谁说的，哪一句其实最诚实。
          </p>
          <div className="meta">
            <span>{SECTIONS.length} 节</span>
            <span>约 {CHAR_COUNT.toLocaleString('zh-CN')} 字</span>
            <span>阅读约 {READ_MIN} 分钟</span>
          </div>
        </div>
        <div className="hero-plate">
          <img src="./images/hero-collar.jpg" alt="铜版画：一只带铜牌的铁项圈，放在泛黄的纸面上，铜牌是空白的" />
          <div className="plate-label">罗马 · 四世纪 · 铁环与铜牌</div>
        </div>
      </div>
    </header>
  );
}

function SectionBlock({ sec }: { sec: Section }) {
  const blocks = parseBlocks(sec.raw);
  return (
    <section id={sec.id} className="section">
      <div className="column">
        <div className="section-head">
          <div className="plate-num" aria-hidden="true">{sec.num}</div>
          <div>
            {sec.verdict ? <p className="section-kicker">{sec.verdict.act}是<b>{sec.verdict.crime}</b></p> : <p className="section-kicker">第 {sec.num} 节</p>}
            <h2>{sec.title}</h2>
          </div>
        </div>
        <div className="prose">
          {blocks.map((b, i) => (
            <div key={i}>
              {b.kind === 'q' ? <blockquote><p>{renderInline(b.text)}</p></blockquote> : <p>{renderInline(b.text)}</p>}
              {sec.figures.filter((f) => f.after === i).map((f) => (
                <FigureSwitch key={f.figure} id={f.figure} wide={f.wide} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Refs() {
  return (
    <section id="refs" className="refs">
      <div className="column">
        <h3>参考来源</h3>
        <p style={{ fontSize: '0.95rem', color: 'var(--ink-2)', marginBottom: '1.2rem' }}>只列正文里真正用到的。每条都可以点开。</p>
        <ol>
          {REFS.map((r) => (
            <li key={r.id}>
              {r.text}
              <a className="src" href={r.url} target="_blank" rel="noopener noreferrer">{r.url}</a>
            </li>
          ))}
        </ol>
        <p className="foot" style={{ marginTop: '2.5rem' }}>正文里的引文均据上列来源译出；标为“示意”的配图为铜版画风格的再创作，不是史料图像。</p>
      </div>
    </section>
  );
}

export default function Reader() {
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      const probe = window.scrollY + window.innerHeight * 0.28;
      let cur = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.offsetTop <= probe) cur = s.id;
      }
      if (max > 0 && window.scrollY >= max - 2) cur = SECTIONS[SECTIONS.length - 1].id;
      setActiveId(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    measure();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setOpen(false);
    history.replaceState(null, '', '#' + id);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 等浮层卸载后再定位：长距离直接跳转，短距离平滑滚动
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 20);
      const far = Math.abs(top - window.scrollY) > window.innerHeight * 2;
      window.scrollTo({ top, behavior: reduce || far ? 'auto' : 'smooth' });
    }));
  };

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      const el = document.getElementById(id);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    }
  }, []);

  return (
    <>
      <div className="progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      <div className="page">
        <Hero />
        <div className="with-rail">
          <TagRail sections={SECTIONS} activeId={activeId} onJump={jump} />
          <main>
            {SECTIONS.map((s) => <SectionBlock key={s.id} sec={s} />)}
            <Refs />
          </main>
        </div>
      </div>
      <MobileToc sections={SECTIONS} activeId={activeId} onJump={jump} open={open} setOpen={setOpen} />
    </>
  );
}

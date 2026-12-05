import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SECTIONS, type Mark } from './content/annotations';
import { P, PARAS, TITLE, AUTHOR } from './content/text';
import { Defs, Fig, ReaderCtx, type ReaderApi } from './components/kit';
import { Block, Hero, Opener, Slogan } from './components/Reader';
import { FigBoundary, FigGates, FigGraft, FigRun, Route } from './components/figures1';
import { FigCollapse, FigCritique, FigFork, FigHand, FigLoss, FigRestore } from './components/figures2';
import { BackPill, Toast, TocPanel, TopBar, XrefPop, type XState } from './components/Chrome';

type Size = 's' | 'm' | 'l';
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function App() {
  const [pure, setPure] = useState(false);
  const [size, setSize] = useState<Size>('m');
  const [tocOpen, setTocOpen] = useState(false);
  const [x, setX] = useState<XState | null>(null);
  const [back, setBack] = useState<{ from: number; y: number } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [sc, setSc] = useState({ progress: 0, active: 0, mode: 'hero' as 'hero' | 'light' | 'dark', ticks: [] as number[] });
  const toastT = useRef<number>(0);
  const backT = useRef<number>(0);

  /* 自检：原文结构 */
  useEffect(() => {
    if (PARAS.length !== 23) console.error('[原文段落数异常]', PARAS.length);
    if (P(1).text !== P(20).text) console.error('[首句与重申句不一致]');
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('pure', pure);
  }, [pure]);
  useEffect(() => {
    document.documentElement.dataset.size = size;
  }, [size]);

  /* 滚动：进度、当前章节、顶栏模式 */
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const y = window.scrollY;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const bar = parseFloat(getComputedStyle(doc).getPropertyValue('--bar')) || 52;
      const secs = SECTIONS.map((s) => document.getElementById(s.id));
      let active = 0;
      secs.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top + y <= y + bar + 120) active = i;
      });
      const hero = document.getElementById('top');
      const closing = document.getElementById('s5');
      let mode: 'hero' | 'light' | 'dark' = 'light';
      if (hero && hero.getBoundingClientRect().bottom > bar) mode = 'hero';
      else if (closing && closing.getBoundingClientRect().top <= bar) mode = 'dark';
      const ticks = secs.slice(1).map((el) => (el ? Math.min(1, (el.getBoundingClientRect().top + y) / max) : 0));
      setSc((prev) => {
        const progress = Math.min(1, y / max);
        if (prev.active === active && prev.mode === mode && Math.abs(prev.progress - progress) < 0.0015 && prev.ticks.join() === ticks.map((t) => t.toFixed(4)).map(Number).join()) return prev;
        return { progress, active, mode, ticks: ticks.map((t) => Number(t.toFixed(4))) };
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    const ro = new ResizeObserver(on);
    ro.observe(document.body);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    clearTimeout(toastT.current);
    toastT.current = window.setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const jump = useCallback((to: string, from?: number) => {
    const el = document.getElementById(to === 'title' ? 'top' : to);
    if (!el) return;
    setX(null);
    setTocOpen(false);
    if (from != null) {
      setBack({ from, y: window.scrollY });
      clearTimeout(backT.current);
      backT.current = window.setTimeout(() => setBack(null), 16000);
    }
    const isPara = /^p\d+$/.test(to);
    const tall = el.offsetHeight > window.innerHeight * 0.6;
    el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: isPara && !tall ? 'center' : 'start' });
    if (isPara) {
      history.replaceState(null, '', '#' + to);
      el.classList.remove('flash');
      window.setTimeout(() => {
        el.classList.add('flash');
        window.setTimeout(() => el.classList.remove('flash'), 1900);
      }, 420);
    }
  }, []);

  const openXref = useCallback((m: Extract<Mark, { k: 'xref' }>, el: HTMLElement, from: number) => {
    const rects = el.getClientRects();
    const rect = rects.length ? rects[0] : el.getBoundingClientRect();
    setX({ m, rect, from });
  }, []);

  const api: ReaderApi = useMemo(() => ({ jump, openXref, toast }), [jump, openXref, toast]);

  /* 打开带锚点的链接 */
  useEffect(() => {
    const h = location.hash.slice(1);
    if (!h) return;
    const go = () => {
      const el = document.getElementById(h);
      if (el) el.scrollIntoView({ block: 'center' });
    };
    if (document.fonts?.ready) document.fonts.ready.then(() => setTimeout(go, 60));
    else setTimeout(go, 200);
  }, []);

  const pick = useCallback((id: string) => jump(id), [jump]);

  return (
    <ReaderCtx.Provider value={api}>
      <Defs />
      <TopBar
        progress={sc.progress}
        ticks={sc.ticks}
        active={sc.active}
        mode={sc.mode}
        pure={pure}
        size={size}
        tocOpen={tocOpen}
        onToc={() => setTocOpen((v) => !v)}
        onPure={() => {
          setPure((v) => !v);
          setX(null);
        }}
        onSize={() => setSize((s) => (s === 'm' ? 'l' : s === 'l' ? 's' : 'm'))}
      />
      <TocPanel open={tocOpen} active={sc.active} onPick={pick} onClose={() => setTocOpen(false)} />

      <main>
        <Hero onToc={() => setTocOpen(true)} />

        {/* 序 */}
        <section id="s0" className="section s0 grain" aria-label="序 · 命题">
          <div className="frame wide">
            <Block
              paras={[2]}
              leadFirst
              aside={
                <Fig no={0} title="论证之环" caption={<>首句与第二十段一字不差，论证从命题出发，又回到命题。点击任一节可跳转。</>}>
                  <Route onPick={pick} />
                </Fig>
              }
            />
          </div>
        </section>

        {/* 一 */}
        <section id="s1" className="section grain" aria-label="一 · 自然状态">
          <div className="frame wide">
            <Opener s={SECTIONS[1]} emblem="rough" layer="第一层" />
            <Block paras={[3, 4, 5]} aside={<FigBoundary />} />
            <Block paras={[6, 7]} aside={<FigRun />} />
          </div>
        </section>

        {/* 二 */}
        <section id="s2" className="section grain ground-grid encroach" aria-label="二 · 后自由时代">
          <div className="frame wide">
            <Opener s={SECTIONS[2]} emblem="ruled" layer="第二层" />
            <Block paras={[8, 9, 10, 11]} aside={<FigGates />} />
            <Block paras={[12]} aside={<FigGraft />} />
          </div>
        </section>

        {/* 三 */}
        <section id="s3" className="section s3 ground-grid dense" aria-label="三 · 交出自由的历史">
          <div className="frame wide">
            <Opener s={SECTIONS[3]} emblem="descend" layer="第三层" />
            <Block paras={[13, 14, 15]} />
            <div className="plate-grid ed">
              <div className="plate">
                <FigLoss />
              </div>
            </div>
          </div>
        </section>

        {/* 四 */}
        <section id="s4" className="section grain ground-grid" aria-label="四 · 底层框架">
          <div className="frame wide">
            <Opener s={SECTIONS[4]} emblem="opposed" layer="第四层" />
            <Block paras={[16]} aside={<FigFork />} />
            <Block paras={[17, 18]} aside={<FigCollapse />} />
            <Block paras={[19]} aside={<FigCritique />} />
          </div>
        </section>

        {/* 结 */}
        <section id="s5" className="section closing" aria-label="结 · 恢复">
          <div className="frame wide">
            <Opener s={SECTIONS[5]} emblem="return" layer="收束" />
            <div className="echo-grid">
              <Slogan n={20} echo />
            </div>
            <Block paras={[21, 22]} aside={<FigRestore />} />
            <Block paras={[23]} aside={<FigHand />} />
            <div className="endmark-wrap ed">
              <svg className="endmark" viewBox="0 0 20 20" aria-hidden>
                <rect x="4" y="4" width="12" height="12" fill="var(--ochre)" filter="url(#f-rough)" />
              </svg>
            </div>
          </div>
        </section>

        <footer className="colophon">
          <div className="frame wide colophon-grid">
            <div>
              <h3>关于这一页</h3>
              <dl>
                <dt>原文</dt>
                <dd>
                  {TITLE}，署名“{AUTHOR.replace(/—/g, '')}”，原文件题为“适之选集·{TITLE}”。正文 {PARAS.length} 段，按原文分段、逐字排印，未作任何增删或改写。
                </dd>
                <dt>排版者所加</dt>
                <dd>
                  题下导语、章节名（序、一至四、结）、页边段码与段落性质（如“厘清”“譬喻”“驳论”）、赭色标记、交叉引用、图 00 至图 10 及其说明。这些都属于叠加在原文之上的“构念层”，顶栏“仅读原文”可以一键撤去。
                </dd>
                <dt>图形语汇</dt>
                <dd>
                  <span className="legend">
                    <svg viewBox="0 0 34 10" aria-hidden>
                      <path d="M1 5 C 10 3, 22 7, 33 5" stroke="#d47a55" strokeWidth="2.6" fill="none" filter="url(#f-rough)" />
                    </svg>
                    粗粝的赭线：物理实在
                  </span>
                  <span className="legend">
                    <svg viewBox="0 0 34 10" aria-hidden>
                      <line x1="1" y1="5" x2="33" y2="5" stroke="#98abb8" strokeWidth="1" />
                    </svg>
                    细直的灰蓝线：后天构念
                  </span>
                </dd>
                <dt>字体</dt>
                <dd>思源宋体 Noto Serif SC（正文）、思源黑体 Noto Sans SC（注解层）、IBM Plex Mono（段码），均为 SIL Open Font License，已按页面用字子集化并内嵌。</dd>
                <dt>图像</dt>
                <dd>洞壁手印为 AI 生成图像，用作“身体即边界”的视觉母题，并非真实考古照片。</dd>
              </dl>
            </div>
          </div>
        </footer>
      </main>

      <XrefPop x={x} onClose={() => setX(null)} onJump={(to, from) => jump(to, from)} />
      <BackPill
        from={back?.from ?? null}
        onBack={() => {
          if (!back) return;
          window.scrollTo({ top: back.y, behavior: reduced() ? 'auto' : 'smooth' });
          setBack(null);
        }}
        onDismiss={() => setBack(null)}
      />
      <Toast msg={toastMsg} />
    </ReaderCtx.Provider>
  );
}

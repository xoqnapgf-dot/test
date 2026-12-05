import { useEffect, useMemo, useRef, useState } from 'react';
import { blocks } from '../data/book';
import { allSections } from '../content/structure';
import { scrollToId, clearLastPos, readLastPos, type Theme } from '../hooks';
import { BookOpen, Compass, ArrowDown, User, Shield, Handshake, AlertTriangle, Clock, Search, X, ArrowRight, Bookmark, Hash } from './Icons';

function plain(idx: number) {
  return blocks[idx].seg.map((s) => s.t).join('').trim();
}

/* vertical typography: rotate full-width punctuation so it reads naturally */
const VPUNCT = /[，。、；：？！“”‘’（）《》]/;
function vNodes(text: string) {
  return Array.from(text).map((ch, i) =>
    VPUNCT.test(ch)
      ? <span key={i} className="vpunct">{ch}</span>
      : <span key={i} className="vchar">{ch}</span>,
  );
}

const PRINCIPLES = [
  { id: 's1-1', no: '1.1', t: '个体主权', icon: <User size={14} /> },
  { id: 's1-2', no: '1.2', t: '互不侵犯', icon: <Shield size={14} /> },
  { id: 's1-3', no: '1.3', t: '契约互助', icon: <Handshake size={14} /> },
];

const TOTAL_CHARS = blocks.reduce((sum, b) => sum + b.seg.reduce((a, s) => a + s.t.replace(/\*\*/g, '').length, 0), 0);
const MINUTES = Math.round(TOTAL_CHARS / 400 / 5) * 5;
const HOURS = (MINUTES / 60).toFixed(1);

export function Cover({ theme, onSearch }: { theme: Theme; onSearch: () => void }) {
  const warnings = [2, 3, 4, 5].map(plain);
  const heroRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const on = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        el.style.transform = `translate3d(${(-nx * 22).toFixed(1)}px, ${(-ny * 14).toFixed(1)}px, 0)`;
      });
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => { window.removeEventListener('pointermove', on); cancelAnimationFrame(raf); };
  }, []);
  const [saved, setSaved] = useState(() => readLastPos());
  const savedSec = useMemo(() => (saved ? allSections.find((s) => s.id === saved.id) ?? null : null), [saved]);

  const resume = () => {
    if (!saved) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.max(0, Math.min(saved.y, max - 40)), behavior: 'instant' as ScrollBehavior });
  };
  const drop = () => { clearLastPos(); setSaved(null); };

  return (
    <section id="cover" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <div ref={heroRef} className="hero-parallax absolute -inset-6">
          <img src="./images/hero-night.jpg" alt="" className="hero-kb absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms]" style={{ opacity: theme === 'dark' ? 1 : 0 }} />
          <img src="./images/hero-day.jpg" alt="" className="hero-kb absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms]" style={{ opacity: theme === 'light' ? 1 : 0 }} />
        </div>
        <div className="chapter-veil absolute inset-0" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[88rem] flex-1 items-center gap-9 px-5 pb-20 pt-24 sm:px-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14 lg:pb-24">
        <div className="relative">
          <svg className="anim-spin-slow pointer-events-none absolute -left-24 -top-24 h-[26rem] w-[26rem] opacity-[0.14]" viewBox="0 0 200 200" aria-hidden>
            <circle cx="100" cy="100" r="96" fill="none" stroke="var(--gold)" strokeWidth="0.6" />
            <circle cx="100" cy="100" r="78" fill="none" stroke="var(--gold)" strokeWidth="0.4" strokeDasharray="1 5" />
            {Array.from({ length: 36 }).map((_, i) => {
              const a = (i * 10 * Math.PI) / 180;
              return <line key={i} x1={100 + 90 * Math.cos(a)} y1={100 + 90 * Math.sin(a)} x2={100 + 96 * Math.cos(a)} y2={100 + 96 * Math.sin(a)} stroke="var(--gold)" strokeWidth="0.7" />;
            })}
          </svg>

          <div className="rv relative">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10" style={{ background: 'var(--gold)' }} />
              <span className="font-mono text-[0.62rem] tracking-[0.3em] text-gold sm:text-[0.66rem] sm:tracking-[0.4em]">AXIOMATIC · SOCIAL ENGINEERING</span>
            </div>
            <div className="flex items-end gap-5">
              <h1 className="font-serif text-[clamp(4.6rem,15vw,9.8rem)] font-black leading-[0.95] tracking-[0.06em]">安康</h1>
              <span className="seal-stamp anim-breathe mb-4 h-14 w-14 text-2xl sm:h-16 sm:w-16">安</span>
            </div>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2">
              <span className="font-serif text-2xl font-bold tracking-[0.5em] sm:text-3xl">最终答案</span>
              <span className="cover-meta font-mono text-[0.68rem] tracking-[0.34em]">THE FINAL ANSWER · 终极版</span>
            </div>
            <p className="mt-6 max-w-xl font-serif text-lg font-bold leading-relaxed sm:text-xl">
              <span className="gold-shimmer">{plain(6)}</span>
            </p>

            <div className="cover-meta mt-6 flex flex-wrap gap-x-5 gap-y-2 font-sans text-[0.74rem] tracking-[0.12em]">
              <span className="inline-flex items-center gap-1.5"><Hash size={12} className="text-gold" /> {TOTAL_CHARS.toLocaleString('zh-CN')} 字原文</span>
              <span className="inline-flex items-center gap-1.5"><Clock size={12} className="text-gold" /> 约 {HOURS} 小时读完</span>
              <span className="inline-flex items-center gap-1.5"><BookOpen size={12} className="text-gold" /> 四章 · 三原则 · 两阶段</span>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {PRINCIPLES.map((p) => (
                <button key={p.id} onClick={() => scrollToId(p.id)}
                  className="group flex items-center gap-2 border border-line bg-panel/70 px-4 py-2 backdrop-blur-sm transition-all hover:border-gold">
                  <span className="text-gold">{p.icon}</span>
                  <span className="font-mono text-[0.64rem] text-faint">{p.no}</span>
                  <span className="font-sans text-[0.82rem] font-bold tracking-[0.14em]">{p.t}</span>
                </button>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button className="btn-solid" onClick={() => scrollToId('ch1')}><BookOpen size={16} /> 开始阅读</button>
              <button className="btn-ghost" onClick={onSearch}><Search size={16} /> 全文检索</button>
              <button className="btn-ghost" onClick={() => scrollToId('atlas')}><Compass size={16} /> 全书导览</button>
            </div>

            {saved && (
              <div className="resume-card">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full border" style={{ borderColor: 'var(--plate-ring)', color: 'var(--gold)' }}>
                  <Bookmark size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-sans text-[0.62rem] font-bold tracking-[0.28em] text-faint">上次阅读 · 进度 {Math.round(saved.p * 100)}%</div>
                  <div className="mt-0.5 truncate font-serif text-[0.9rem] font-bold">
                    {savedSec ? `${savedSec.no} ${savedSec.title}` : '正文段落'}
                  </div>
                </div>
                <button className="btn-ghost !px-3 !py-1.5" onClick={resume}>继续阅读 <ArrowRight size={13} /></button>
                <button className="tool-btn !h-7 !min-w-7" onClick={drop} aria-label="清除阅读记录"><X size={13} /></button>
              </div>
            )}
          </div>
        </div>

        <div className="rv rv-d2 relative hidden lg:block">
          <div className="relative border border-line bg-panel/72 p-7 backdrop-blur-md" style={{ boxShadow: 'var(--shadow)' }}>
            <span className="absolute -left-px -top-px h-4 w-4 border-l-2 border-t-2" style={{ borderColor: 'var(--seal)' }} />
            <span className="absolute -bottom-px -right-px h-4 w-4 border-b-2 border-r-2" style={{ borderColor: 'var(--seal)' }} />
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-sans text-[0.72rem] font-bold tracking-[0.26em] text-sealhi">
                <AlertTriangle size={14} /> 卷首题记 · 致读者
              </span>
              <span className="font-mono text-[0.58rem] tracking-[0.2em] text-faint">READER BEWARE</span>
            </div>
            <div className="v-text mx-auto h-[360px] font-serif text-[0.98rem] font-semibold leading-[2.1]" style={{ maxWidth: '100%' }}>
              {warnings.map((w, i) => (
                <p key={i} style={{ marginLeft: i === 0 ? 0 : '1.15em', color: i === 0 ? 'var(--sealhi)' : undefined }}>{vNodes(w)}</p>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between px-1 font-mono text-[0.58rem] tracking-[0.2em] text-faint">
            <span>ANKANG · FINAL ANSWER</span>
            <span>EDITION 01</span>
          </div>
        </div>

        <div className="rv rv-d2 relative border border-line bg-panel/78 p-6 backdrop-blur-md lg:hidden" style={{ boxShadow: 'var(--shadow)' }}>
          <div className="mb-4 flex items-center gap-2 font-sans text-[0.72rem] font-bold tracking-[0.3em] text-sealhi">
            <AlertTriangle size={14} /> 卷首题记 · 致读者
          </div>
          <div className="space-y-3 font-serif text-[0.95rem] font-medium leading-[1.95]">
            {warnings.map((w, i) => (
              <p key={i} style={{ color: i === 0 ? 'var(--sealhi)' : undefined }}>{w}</p>
            ))}
          </div>
        </div>
      </div>

      <button onClick={() => scrollToId('atlas')} className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 text-mute transition-colors hover:text-gold" aria-label="向下滚动">
        <span className="font-sans text-[0.66rem] tracking-[0.4em]">思想远征 · 由此启程</span>
        <ArrowDown size={17} className="anim-cue" />
      </button>
    </section>
  );
}

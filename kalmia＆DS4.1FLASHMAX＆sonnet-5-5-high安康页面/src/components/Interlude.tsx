import { blocks } from '../data/book';
import type { Chapter } from '../content/structure';
import { scrollToId } from '../hooks';
import { Gavel, Layers, Clock, ArrowRight, BookOpen, Hash } from './Icons';

function Ornament() {
  return (
    <svg viewBox="0 0 640 26" className="h-6 w-full" aria-hidden preserveAspectRatio="none">
      <line x1="0" y1="13" x2="252" y2="13" stroke="var(--plate-ring)" strokeWidth="1" />
      <line x1="388" y1="13" x2="640" y2="13" stroke="var(--plate-ring)" strokeWidth="1" />
      <path d="M320 3 L330 13 L320 23 L310 13 Z" fill="none" stroke="var(--gold)" strokeWidth="1.2" />
      <circle cx="320" cy="13" r="2" fill="var(--gold)" />
      <circle cx="270" cy="13" r="1.6" fill="var(--gold)" opacity="0.7" />
      <circle cx="370" cy="13" r="1.6" fill="var(--gold)" opacity="0.7" />
      <path d="M282 13h12M346 13h12" stroke="var(--gold)" strokeWidth="1" opacity="0.55" />
    </svg>
  );
}

export function chapterArchive(ch: Chapter, next?: Chapter) {
  const from = ch.head + 1;
  const to = (next ? next.head : 859) - 1;
  let chars = 0, axioms = 0, corollaries = 0, argumentsN = 0, parts = 0;
  for (let i = from; i <= to; i++) {
    const b = blocks[i];
    if (!b) continue;
    const t = b.seg.map((s) => s.t).join('');
    chars += t.length;
    if (b.s === 'Heading4') {
      if (/^公理/.test(t)) axioms++;
      else if (/^推论/.test(t)) corollaries++;
      else if (/^论证/.test(t)) argumentsN++;
    }
    if (b.s === 'Heading3') parts++;
  }
  return { chars, axioms, corollaries, argumentsN, parts, minutes: Math.max(1, Math.round(chars / 400)) };
}

const ROMAN = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'];

export function Interlude({ ch, next }: { ch: Chapter; next?: Chapter }) {
  const a = chapterArchive(ch, next);
  const stats = [
    { icon: <Layers size={15} />, n: String(a.parts), t: '论述部分' },
    { icon: <Gavel size={15} />, n: String(a.axioms), t: '公理' },
    { icon: <Hash size={15} />, n: String(a.corollaries + a.argumentsN), t: '推论与论证' },
    { icon: <Clock size={15} />, n: `${a.minutes}`, t: '分钟原文' },
  ];
  return (
    <section className="interlude relative overflow-hidden" aria-label={`${ch.cn}章节档案`}>
      <div className="interlude-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute -right-6 -top-10 select-none font-disp text-[13rem] font-bold leading-none sm:text-[18rem]" aria-hidden
        style={{ color: 'var(--gold)', opacity: 0.05 }}>{ch.no}</div>

      <div className="relative mx-auto max-w-[88rem] px-5 py-14 sm:px-8 sm:py-16">
        <div className="rv mb-7"><Ornament /></div>
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="rv">
            <div className="flex items-center gap-3 font-mono text-[0.64rem] tracking-[0.36em] text-gold">
              <span>CHAPTER DOSSIER</span>
              <span className="h-px w-10" style={{ background: 'var(--gold)' }} />
              <span className="text-faint">{ch.cn} · 档案</span>
            </div>
            <h3 className="mt-3 font-serif text-2xl font-black leading-snug tracking-[0.04em] sm:text-[1.9rem]">
              {ch.title}
            </h3>
            <p className="mt-3 max-w-xl font-sans text-[0.84rem] leading-relaxed text-mute">
              本章共 {ch.sections.filter((s) => s.no !== '引').length} 节、约 {a.chars.toLocaleString('zh-CN')} 字原文。
              以下为可跳转的节点，以及面向终局的下一步。
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {ch.sections.filter((s) => s.no !== '引').map((s, i) => (
                <button key={s.id} onClick={() => scrollToId(s.id)}
                  className="chip transition-all hover:border-gold hover:text-gold">
                  <span className="font-mono text-[0.62rem] text-gold">{s.no}</span>
                  {s.title.length > 11 ? s.title.slice(0, 11) + '…' : s.title}
                  <span className="text-faint">{ROMAN[i] ?? ''}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rv rv-d1">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {stats.map((s, i) => (
                <div key={i} className="stat-tile">
                  <span className="text-gold">{s.icon}</span>
                  <span className="mt-2 block font-disp text-[1.65rem] font-bold leading-none tabular">{s.n}</span>
                  <span className="mt-1.5 block font-sans text-[0.64rem] tracking-[0.14em] text-faint">{s.t}</span>
                </div>
              ))}
            </div>
            {next ? (
              <button onClick={() => scrollToId(next.id)} className="next-chapter group">
                <span className="flex items-center gap-2 font-mono text-[0.6rem] tracking-[0.3em] text-faint">
                  <BookOpen size={13} className="text-gold" /> NEXT · {next.cn}
                </span>
                <span className="mt-1.5 flex items-center gap-2 font-serif text-[1rem] font-extrabold tracking-[0.06em] transition-colors group-hover:text-gold">
                  {next.title}
                  <ArrowRight size={15} className="text-gold transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            ) : (
              <button onClick={() => scrollToId('finale')} className="next-chapter group">
                <span className="flex items-center gap-2 font-mono text-[0.6rem] tracking-[0.3em] text-faint">
                  <BookOpen size={13} className="text-gold" /> FINALE
                </span>
                <span className="mt-1.5 flex items-center gap-2 font-serif text-[1rem] font-extrabold tracking-[0.06em] transition-colors group-hover:text-gold">
                  最终宣言 · 版权页
                  <ArrowRight size={15} className="text-gold transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

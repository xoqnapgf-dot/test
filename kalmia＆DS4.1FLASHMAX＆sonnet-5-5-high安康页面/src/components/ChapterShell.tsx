import type { Chapter, Section } from '../content/structure';
import { blocks } from '../data/book';
import { INSCRIPTION, PULLS } from '../content/structure';
import { Prose } from './Prose';
import { SigilPlate, Divider, SIGIL_FOR } from './Sigils';
import { chapterArchive } from './Interlude';
import { scrollToId } from '../hooks';
import { Clock, BookOpen, ChevronRight } from './Icons';

function Plate({ img, cap, no }: { img: string; cap: string; no: string }) {
  return (
    <figure className="plate rv rv-d1">
      <div className="plate-inner aspect-[4/3]">
        <img src={img} alt={cap} loading="lazy" />
      </div>
      <figcaption className="plate-cap">
        <span>{cap}</span>
        <span className="no">{no}</span>
      </figcaption>
    </figure>
  );
}

/* first plain paragraph in a section becomes the drop-cap paragraph */
function firstParagraph(sec: Section): number {
  for (let i = sec.from; i <= sec.to; i++) {
    const b = blocks[i];
    if (!b) continue;
    if (b.s !== 'Normal' || b.n) continue;
    if (INSCRIPTION.has(i) || PULLS.has(i)) continue;
    const t = b.seg.map((s) => s.t).join('').trim();
    if (t.length < 60) continue;
    if (t.startsWith('•')) continue;
    if (/^[一二三四五六七八九十百“"‘'「（(\d•·]/.test(t)) continue;
    return i;
  }
  return -1;
}

function SectionShell({ sec }: { sec: Section }) {
  const isIntro = sec.no === '引';
  const dropcap = isIntro ? -1 : firstParagraph(sec);
  return (
    <section id={sec.id} className="relative mx-auto max-w-[46rem] px-5 sm:px-0">
      {isIntro ? (
        <div className="rv mb-8 mt-2 flex items-center gap-3" data-idx={sec.head}>
          <span className="seal-stamp h-7 w-7 text-[0.7rem]">引</span>
          <span className="font-serif text-lg font-extrabold tracking-[0.3em]">{sec.title}</span>
          <span className="h-px flex-1" style={{ background: 'var(--line)' }} />
        </div>
      ) : (
        <header className="relative mb-12 mt-4" data-idx={sec.head}>
          <div className={sec.plate || SIGIL_FOR[sec.id] ? 'grid items-center gap-8 md:grid-cols-1 lg:grid-cols-[1fr_255px]' : ''}>
            <div className="rv relative">
              <div className="pointer-events-none absolute -left-2 -top-10 select-none font-disp text-[6rem] font-bold leading-none sm:-top-14 sm:text-[8rem]" aria-hidden style={{ color: 'var(--gold)', opacity: 0.07 }}>
                {sec.no}
              </div>
              <div className="relative flex items-baseline gap-4">
                <span className="font-disp text-5xl font-bold leading-none text-gold sm:text-6xl" style={{ opacity: 0.9 }}>{sec.no}</span>
                <span className="mb-1 h-px w-10 self-end" style={{ background: 'var(--gold)' }} />
              </div>
              <h2 className="relative mt-3 font-serif text-[1.7rem] font-black leading-snug tracking-[0.03em] sm:text-[2.1rem]">{sec.title}</h2>
              {sec.sub && <p className="mt-2 font-sans text-[0.8rem] font-semibold tracking-[0.3em] text-mute">{sec.sub}</p>}
            </div>
            {sec.plate ? <Plate {...sec.plate} /> : <SigilPlate id={sec.id} />}
          </div>
          <div className="rv mt-8 h-px w-full" style={{ background: 'linear-gradient(90deg,var(--plate-ring),transparent)' }} />
        </header>
      )}
      <Prose from={sec.from} to={sec.to} features={sec.features} dropcap={dropcap} />
    </section>
  );
}

export function ChapterShell({ ch, next }: { ch: Chapter; next?: Chapter }) {
  const archive = chapterArchive(ch, next);
  return (
    <div className="relative">
      <section id={ch.id} className="relative mb-16 overflow-hidden" data-idx={ch.head}>
        <div className="absolute inset-0" aria-hidden>
          <img src={ch.img} alt="" className="chapter-art h-full w-full object-cover" loading="lazy" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, var(--bg) 0%, transparent 22%, transparent 60%, var(--bg) 100%)', opacity: 0.92 }} />
          <div className="absolute inset-0" style={{ background: 'color-mix(in srgb, var(--bg) var(--chapter-tint), transparent)' }} />
        </div>
        <div className="pointer-events-none absolute -right-4 top-10 select-none font-disp text-[13rem] font-bold leading-none sm:text-[20rem]" aria-hidden style={{ color: 'var(--gold)', opacity: 0.055 }}>
          {ch.no}
        </div>
        <div className="relative z-10 mx-auto flex min-h-[56vh] max-w-[88rem] flex-col justify-center px-5 py-24 sm:px-8">
          <div className="rv flex items-center gap-4">
            <span className="font-disp text-[5rem] font-bold leading-none text-gold sm:text-[7rem]" style={{ opacity: 0.92 }}>{ch.no}</span>
            <span className="hidden flex-col gap-1 sm:flex">
              <span className="font-mono text-[0.64rem] tracking-[0.42em] text-gold">{ch.latin}</span>
              <span className="h-px w-24" style={{ background: 'var(--gold)' }} />
              <span className="font-mono text-[0.6rem] tracking-[0.3em] text-faint">ANKANG · FINAL ANSWER</span>
            </span>
          </div>
          <h2 className="rv rv-d1 mt-4 font-serif text-4xl font-black tracking-[0.06em] sm:text-5xl lg:text-6xl">
            {ch.cn}<span className="mx-3 text-gold">·</span>{ch.title}
          </h2>
          <p className="rv rv-d2 mt-5 max-w-2xl font-serif text-[1.02rem] font-medium leading-[1.95] text-mute">{ch.epigraph}</p>
          <div className="rv rv-d3 mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-[0.7rem] tracking-[0.18em] text-faint">
            <span className="inline-flex items-center gap-1.5"><BookOpen size={13} className="text-gold" /> {ch.sections.filter((s) => s.no !== '引').length} 节</span>
            <span className="inline-flex items-center gap-1.5"><Clock size={13} className="text-gold" /> 约 {archive.minutes} 分钟</span>
            <span className="seal-stamp h-7 w-7 text-[0.66rem]">{ch.cn.slice(1, 2)}</span>
            <span>原文全载 · 未删改</span>
          </div>
          <div className="rv rv-d3 mt-5 flex flex-wrap gap-2">
            {ch.sections.filter((s) => s.no !== '引').map((s) => (
              <button key={s.id} onClick={() => scrollToId(s.id)}
                className="chip transition-all hover:border-gold hover:text-gold">
                <span className="font-mono text-[0.62rem] text-gold">{s.no}</span>
                {s.title.length > 10 ? s.title.slice(0, 10) + '…' : s.title}
              </button>
            ))}
            {next && (
              <button onClick={() => scrollToId(next.id)} className="chip transition-all hover:border-gold hover:text-gold">
                下一章 <ChevronRight size={11} />
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="pb-24">
        {ch.sections.map((s, i) => (
          <div key={s.id}>
            {i > 0 && <div className="my-16 sm:my-20"><Divider /></div>}
            <SectionShell sec={s} />
          </div>
        ))}
      </div>
    </div>
  );
}

import { chapters } from '../content/structure';
import { scrollToId, useCountUp } from '../hooks';
import { User, Shield, Handshake, Hourglass, Network, Sparkles, ArrowRight, ChevronRight } from './Icons';

const ROUTE = [
  { id: 's1-1', code: '1.1', t: '个体主权', ch: '第一章 · 公理', icon: <User size={17} /> },
  { id: 's1-2', code: '1.2', t: '互不侵犯', ch: '第一章 · 公理', icon: <Shield size={17} /> },
  { id: 's1-3', code: '1.3', t: '契约互助', ch: '第一章 · 公理', icon: <Handshake size={17} /> },
  { id: 's2-1', code: '2.1', t: '清算信托', ch: '第二章 · 过渡', icon: <Hourglass size={17} /> },
  { id: 's3-2', code: '3.x', t: '自愿联合体', ch: '第三章 · 终局', icon: <Network size={17} /> },
  { id: 's4-3', code: '4.x', t: '历史必然', ch: '第四章 · 证明', icon: <Sparkles size={17} /> },
];

const STATS = [
  { n: 4, t: '章 · 完整推演' },
  { n: 3, t: '大核心原则' },
  { n: 2, t: '个发展阶段' },
  { n: 1, t: '个必然终点' },
];

function StatNum({ n }: { n: number }) {
  const { ref, v } = useCountUp(n, 900);
  return <span ref={ref} className="font-disp text-4xl font-bold text-gold tabular sm:text-5xl">{String(v).padStart(2, '0')}</span>;
}

export function Atlas() {
  return (
    <section id="atlas" className="relative mx-auto max-w-[88rem] px-5 py-24 sm:px-8">
      <div className="rv mb-4 flex items-center gap-3">
        <span className="font-mono text-[0.66rem] tracking-[0.4em] text-gold">THE ATLAS</span>
        <span className="h-px flex-1" style={{ background: 'var(--line)' }} />
      </div>
      <div className="rv mb-12 flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-2xl font-serif text-3xl font-black leading-snug tracking-[0.04em] sm:text-4xl lg:text-[2.75rem]">
          一条从公理到解放的<br className="sm:hidden" />逻辑航线
        </h2>
        <p className="max-w-md font-sans text-[0.86rem] leading-relaxed text-mute">
          全书以公理化方法写就：先确立三大核心原则，再推演过渡阶段的权力铁笼，继而描绘最终社会的精密构造，最后证明其历史必然性。点击任一节点，即可跃迁至对应章节。
        </p>
      </div>

      {/* stats */}
      <div className="rv mb-14 grid grid-cols-2 border border-line bg-panel sm:grid-cols-4" style={{ boxShadow: 'var(--shadow)' }}>
        {STATS.map((s, i) => (
          <div key={i} className="flex items-baseline gap-3 border-line px-6 py-5" style={{ borderRight: i < 3 ? '1px solid var(--line)' : 'none', borderBottom: i < 2 ? '1px solid var(--line)' : undefined }}>
            <StatNum n={s.n} />
            <span className="font-sans text-[0.74rem] tracking-[0.14em] text-mute">{s.t}</span>
          </div>
        ))}
      </div>

      {/* route map — horizontal on desktop, vertical rail on mobile */}
      <div className="rv relative mb-16">
        <div className="absolute left-[19px] top-2 h-[calc(100%-1rem)] w-px lg:left-0 lg:top-[27px] lg:h-px lg:w-full" style={{ background: 'linear-gradient(180deg,var(--gold),var(--seal))', opacity: 0.5 }} />
        <svg className="absolute left-0 top-[27px] hidden h-px w-full lg:block" aria-hidden>
          <line x1="0" y1="0" x2="100%" y2="0" stroke="var(--gold)" strokeWidth="1.4" className="flow-line" />
        </svg>
        <div className="grid gap-5 lg:grid-cols-6 lg:gap-3">
          {ROUTE.map((r, i) => (
            <button key={r.id} onClick={() => scrollToId(r.id)} className="group relative flex items-center gap-4 text-left lg:flex-col lg:items-center lg:gap-3 lg:text-center">
              <span className="relative z-10 flex h-10 w-10 flex-none items-center justify-center rounded-full border bg-panel text-gold transition-all group-hover:scale-110 lg:h-14 lg:w-14" style={{ borderColor: 'var(--plate-ring)', boxShadow: '0 0 0 4px var(--bg)' }}>
                {r.icon}
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full font-mono text-[0.5rem]" style={{ background: 'var(--seal)', color: '#f3e9d8' }}>{i + 1}</span>
              </span>
              <span>
                <span className="block font-mono text-[0.6rem] tracking-[0.2em] text-faint">{r.code} · {r.ch}</span>
                <span className="mt-0.5 block font-serif text-[1.02rem] font-extrabold tracking-[0.08em] transition-colors group-hover:text-gold">{r.t}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* chapter cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {chapters.map((c, i) => (
          <article key={c.id} className={`node-card rv ${i % 2 ? 'rv-d1' : ''} group cursor-pointer overflow-hidden`} onClick={() => scrollToId(c.id)}>
            <div className="flex">
              <div className="flex-1 p-6 sm:p-7">
                <div className="flex items-baseline gap-3">
                  <span className="font-disp text-4xl font-bold text-gold" style={{ opacity: 0.85 }}>{c.no}</span>
                  <span className="font-mono text-[0.6rem] tracking-[0.3em] text-faint">{c.latin}</span>
                </div>
                <h3 className="mt-2 font-serif text-xl font-black tracking-[0.04em] sm:text-2xl">{c.cn} · {c.title}</h3>
                <p className="mt-2.5 font-sans text-[0.8rem] leading-relaxed text-mute">{c.epigraph}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {c.sections.filter((s) => s.no !== '引').map((s) => (
                    <button key={s.id} onClick={(e) => { e.stopPropagation(); scrollToId(s.id); }}
                      className="chip transition-all hover:border-gold hover:text-gold">
                      {s.no} {s.title.length > 8 ? s.title.slice(0, 8) + '…' : s.title}
                    </button>
                  ))}
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 font-sans text-[0.74rem] font-bold tracking-[0.2em] text-gold opacity-80 transition-all group-hover:gap-3 group-hover:opacity-100">
                  进入本章 <ArrowRight size={14} />
                </span>
              </div>
              <div className="relative hidden w-32 flex-none sm:block lg:w-36">
                <img src={c.img} alt={`${c.cn}插图`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg,var(--panel),transparent 45%)' }} />
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="rv mt-10 flex justify-center">
        <button className="btn-ghost" onClick={() => scrollToId('ch1')}>从第一章开始 <ChevronRight size={15} /></button>
      </div>
    </section>
  );
}

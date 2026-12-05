import { blocks } from '../data/book';
import { scrollToId } from '../hooks';
import { ArrowUp, Compass, BookOpen, Sparkles } from './Icons';

export function Finale() {
  const manifesto = blocks[858].seg.map((s) => s.t).join('').trim();
  return (
    <section id="finale" className="relative overflow-hidden">
      {/* dawn band */}
      <div className="absolute inset-x-0 top-0 h-[420px]" aria-hidden>
        <img src="./images/ch4-dawn.jpg" alt="" className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,var(--bg) 0%,transparent 30%,transparent 55%,var(--bg) 100%)', opacity: 0.9 }} />
        <div className="absolute inset-0" style={{ background: 'color-mix(in srgb, var(--bg) 46%, transparent)' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-[76rem] px-5 pb-16 pt-40 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <figure className="plate rv mx-auto w-full max-w-sm">
            <div className="plate-inner aspect-square">
              <img src="./images/finale-hands.jpg" alt="摊开的手掌，锁链化作星光" loading="lazy" />
            </div>
            <figcaption className="plate-cap">
              <span>砸碎名为「强制」的锁链</span>
              <span className="no">PLATE VI</span>
            </figcaption>
          </figure>

          <div className="rv rv-d1">
            <div className="mb-4 flex items-center gap-3">
              <Sparkles size={16} className="text-gold" />
              <span className="font-mono text-[0.66rem] tracking-[0.4em] text-gold">THE MANIFESTO</span>
              <span className="h-px flex-1" style={{ background: 'var(--line)' }} />
            </div>
            <h2 className="font-serif text-3xl font-black tracking-[0.08em] sm:text-4xl">最终宣言</h2>
            <p className="mt-6 font-serif text-[1.12rem] font-semibold leading-[2.1] sm:text-[1.22rem]">
              {manifesto}
            </p>
            <div className="mt-8 flex items-center gap-3">
              <span className="seal-stamp stamp-anim h-11 w-11 text-lg">安康</span>
              <span className="font-sans text-[0.72rem] leading-relaxed tracking-[0.2em] text-faint">
                以理性为灯 · 以自愿为约<br />一个属于每一个个体的自由未来
              </span>
            </div>
          </div>
        </div>

        {/* colophon */}
        <div className="rv mt-20 border border-line bg-panel" style={{ boxShadow: 'var(--shadow)' }}>
          <div className="grid gap-0 md:grid-cols-[auto_1fr_auto]">
            <div className="flex items-center justify-center border-b border-line p-8 md:border-b-0 md:border-r" style={{ borderColor: 'var(--line)' }}>
              <img src="./images/bookplate.jpg" alt="安康藏书票" className="h-28 w-28 rounded-full object-cover" loading="lazy" style={{ boxShadow: '0 0 0 1px var(--plate-ring), 0 0 40px -8px var(--glow)' }} />
            </div>
            <div className="p-8">
              <div className="font-serif text-xl font-black tracking-[0.14em]">《安康 · 最终答案》<span className="ml-2 font-sans text-[0.7rem] font-semibold tracking-[0.2em] text-faint">终极版 · 原文全载</span></div>
              <dl className="mt-4 grid gap-x-8 gap-y-2 font-sans text-[0.8rem] text-mute sm:grid-cols-2">
                <div className="flex gap-2"><dt className="text-faint">体例</dt><dd>四章 · 三大原则 · 两个阶段 · 约七万六千字</dd></div>
                <div className="flex gap-2"><dt className="text-faint">呈现</dt><dd>逐段收录原著全文，未作删改；信息图为辅助导读</dd></div>
                <div className="flex gap-2"><dt className="text-faint">阅读</dt><dd>夜航 / 白昼双景 · 六级字号 · 全设备自适应</dd></div>
                <div className="flex gap-2"><dt className="text-faint">声明</dt><dd>本页为原著之阅读呈现，观点与论证归属原著者</dd></div>
              </dl>
            </div>
            <div className="flex flex-row items-center justify-center gap-3 border-t border-line p-8 md:flex-col md:border-l md:border-t-0" style={{ borderColor: 'var(--line)' }}>
              <button className="btn-ghost" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={15} /> 回到卷首</button>
              <button className="btn-ghost" onClick={() => scrollToId('atlas')}><Compass size={15} /> 全书导览</button>
            </div>
          </div>
        </div>

        <footer className="mt-12 flex flex-col items-center gap-3 pb-4 text-center">
          <div className="flex items-center gap-2 font-sans text-[0.7rem] tracking-[0.3em] text-faint">
            <BookOpen size={13} className="text-gold" /> 安康 · 最终答案 — 真相或许令人不适，但它终将解放我们
          </div>
          <span className="font-mono text-[0.6rem] tracking-[0.26em] text-faint" style={{ opacity: 0.7 }}>
            AXIOMS → NON-AGGRESSION → MUTUAL AID → VOLUNTARY UNION
          </span>
        </footer>
      </div>
    </section>
  );
}

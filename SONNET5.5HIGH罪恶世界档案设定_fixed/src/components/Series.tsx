import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SERIES } from "../data/world";
import { HAND } from "../data/hand";
import { Item, Rise, SectionHead, Stamp, TagChip } from "./ui";

export default function Series() {
  const [route, setRoute] = useState("B");
  const cur = SERIES.routes.find((r) => r.id === route)!;

  return (
    <section id="series" className="relative mx-auto max-w-[1280px] px-5 py-24 md:px-8 md:py-32">
      <SectionHead no="08" en="what comes next" title="续写" note={HAND.series} />

      {/* 已定事实 */}
      <div className="grid gap-10 lg:grid-cols-[360px_1fr]">
        <Rise>
          <div className="typed text-[11px] uppercase tracking-[0.34em] text-amber/80">fixed facts</div>
          <h3 className="mt-2 text-[28px] font-black tracking-[0.08em] text-paper md:text-[34px]">第二卷起点<br />已定事实</h3>
          <p className="mt-4 text-[14px] leading-[1.95] text-fog/75">2026年6月1日,周一。下面七条是下一卷落笔时已经站住的地面。</p>
        </Rise>
        <div className="paper relative rounded-sm px-6 py-7 md:px-9">
          <div className="absolute right-5 top-4 md:right-8"><Stamp className="text-base md:text-xl" ink>{HAND.stamp1}</Stamp></div>
          <ol className="mt-12 space-y-3.5 pr-0 md:mt-3 md:pr-24">
            {SERIES.fixed.map((f, i) => (
              <Rise key={f} delay={i * 0.04} y={10}>
                <li className="flex gap-4 border-b border-dashed border-black/20 pb-3 text-[14.5px] leading-[1.9] text-[#262a25]">
                  <span className="typed mt-0.5 text-[12px] font-bold text-blood">{String(i + 1).padStart(2, "0")}</span>
                  <Item s={f} />
                </li>
              </Rise>
            ))}
          </ol>
        </div>
      </div>

      {/* 悬案板 */}
      <div className="mt-28">
        <Rise>
          <div className="typed text-[11px] uppercase tracking-[0.34em] text-amber/80">open threads</div>
          <h3 className="mt-2 text-[28px] font-black tracking-[0.08em] text-paper md:text-[36px]">悬案与伏笔</h3>
          <p className="mt-3 max-w-[40em] text-[14px] leading-[1.9] text-fog/70">九根还没断的线。带“原”的是第一卷留下的;带“新”的是本档案补上的。</p>
        </Rise>
        <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {SERIES.open.map((o, i) => (
            <Rise key={o.id} delay={(i % 3) * 0.08} y={30}>
              <motion.div className="relative origin-top" style={{ rotate: [-1.2, 0.8, -0.5][i % 3] }} whileHover={{ rotate: [0, 2.4, -1.8, 0.8, 0], transition: { duration: 0.9 } }}>
                {/* 挂绳 */}
                <svg className="absolute -top-8 left-1/2 h-9 w-10 -translate-x-1/2 overflow-visible" viewBox="0 0 40 36" fill="none">
                  <path d="M20 36 C 20 20, 6 14, 4 0 M20 36 C 20 20, 34 14, 36 0" stroke="#d9cfb6" strokeWidth="1.5" />
                </svg>
                <div className="paper relative h-full rounded-[3px] px-5 pb-6 pt-8" style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}>
                  <span className="absolute left-1/2 top-3 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-night shadow-[inset_0_1px_3px_rgba(0,0,0,.8)]" />
                  <div className="flex items-center justify-between">
                    <span className="typed text-[11px] tracking-[0.3em] text-blood">THREAD {String(i + 1).padStart(2, "0")}</span>
                    <TagChip tag={o.tag} />
                  </div>
                  <h4 className="mt-2 text-[21px] font-black tracking-[0.08em] text-[#16181a]">{o.title}</h4>
                  <p className="mt-2.5 text-[13.5px] leading-[1.9] text-[#34372f]">{o.known}</p>
                  <p className="mt-3 border-t border-dashed border-black/25 pt-3 text-[14px] font-bold italic leading-[1.8] text-[#3b1612]">? {o.ask}</p>
                </div>
              </motion.div>
            </Rise>
          ))}
        </div>
      </div>

      {/* 三条路线 */}
      <div className="mt-28">
        <Rise>
          <div className="typed text-[11px] uppercase tracking-[0.34em] text-amber/80">routes · 建议,非定稿</div>
          <h3 className="mt-2 text-[28px] font-black tracking-[0.08em] text-paper md:text-[36px]">第二卷三条路线</h3>
          <p className="mt-3 max-w-[42em] text-[14px] leading-[1.9] text-fog/70">它们共同的底线:第一卷已经写定的事实不能被推翻——只能被重新理解。</p>
        </Rise>
        <div className="mt-10 grid gap-6 lg:grid-cols-[300px_1fr]">
          <div className="flex gap-3 lg:flex-col">
            {SERIES.routes.map((r) => (
              <button key={r.id} onClick={() => setRoute(r.id)} className={`relative flex flex-1 items-center gap-4 rounded-sm border px-4 py-4 text-left transition-colors ${route === r.id ? "border-amber text-paper" : "border-paper/15 text-fog/70 hover:border-paper/40"}`}>
                {route === r.id && <motion.span layoutId="routebg" className="absolute inset-0 bg-amber/10" />}
                <span className="typed relative text-[34px] font-bold leading-none text-amber">{r.id}</span>
                <span className="relative hidden sm:block">
                  <span className="block text-[15px] font-black tracking-[0.1em]">{r.name}</span>
                  <span className="typed block text-[11px] tracking-[0.2em] text-fog/60">{r.sub}</span>
                </span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={route} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.35 }} className="paper-dark rounded-sm p-6 md:p-9">
              <div className="flex items-baseline gap-4">
                <span className="typed text-[60px] font-bold leading-none text-blood" style={{ filter: "brightness(1.5)" }}>{cur.id}</span>
                <div>
                  <h4 className="text-[24px] font-black tracking-[0.1em] text-paper">{cur.name}</h4>
                  <div className="typed text-[11px] tracking-[0.3em] text-fog/60">{cur.sub}</div>
                </div>
              </div>
              <p className="mt-5 max-w-[42em] text-[15.5px] leading-[2.1] text-fog/90">{cur.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* 候补角色池 */}
      <div className="mt-28">
        <Rise>
          <div className="typed text-[11px] uppercase tracking-[0.34em] text-amber/80">casting pool · 未入正史</div>
          <h3 className="mt-2 text-[28px] font-black tracking-[0.08em] text-paper md:text-[36px]">候补角色池</h3>
        </Rise>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERIES.pool.map((p, i) => (
            <Rise key={p.name} delay={i * 0.07}>
              <div className="group relative h-full rounded-sm border border-dashed border-paper/25 p-5 transition-colors hover:border-amber/60 hover:bg-white/[0.03]">
                <div className="absolute -right-2 -top-3 opacity-80"><Stamp className="text-[12px]" rot={6}>{HAND.stamp5}</Stamp></div>
                <div className="text-[24px] font-black tracking-[0.12em] text-paper">{p.name}</div>
                <div className="typed mt-1 text-[11px] leading-relaxed tracking-[0.1em] text-amber/80">{p.role}</div>
                <p className="mt-3 text-[13.5px] leading-[1.9] text-fog/80">{p.text}</p>
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

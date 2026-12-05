import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { SANCTUMS, REALMS, CN_NUM, heavenAnchor, type RealmId } from "../data/heavens";
import { BaguaRing, CloudDivider, SealStamp, Taiji, VText } from "./Ornaments";

const ease = [0.22, 1, 0.36, 1] as const;

function useParallax() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  return { ref, y };
}

function Chips({ items, color, light }: { items: Array<[string, string]>; color: string; light?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {items.map(([k, v]) => (
        <span
          key={k}
          className="flex items-baseline gap-2 border px-3 py-1.5"
          style={{ borderColor: `${color}55`, background: light ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.25)" }}
        >
          <span className="text-[9px] tracking-[0.3em]" style={{ color: light ? "#6a7062" : "#a99a78" }}>{k}</span>
          <span className="font-serifcn text-[13px] tracking-wider" style={{ color: light ? "#2f3a35" : "#efe3c2" }}>{v}</span>
        </span>
      ))}
    </div>
  );
}

/* ── 太清 · 紫气东来（暗紫金，左图右文） ── */
function Taiqing() {
  const s = SANCTUMS[0];
  const r = REALMS[s.realm as RealmId];
  const { ref, y } = useParallax();
  return (
    <section ref={ref} id={heavenAnchor(33)} className="relative min-h-[100svh] overflow-hidden" aria-label="第三十三重 太清境大赤天">
      <motion.div className="absolute inset-0" style={{ y }}>
        <img src={r.image} alt="" loading="lazy" className="h-[120%] w-full object-cover" style={{ marginTop: "-5%" }} />
      </motion.div>
      <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(16,10,26,0.15) 0%, rgba(16,10,26,0.55) 55%, rgba(16,10,26,0.92) 100%), linear-gradient(180deg, #100a1a 0%, transparent 18%, transparent 80%, #100a1a 100%)" }} />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-center gap-10 px-6 py-24 md:flex-row md:items-center md:gap-16 md:px-14 xl:pr-52">
        <motion.div
          initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-15%" }} transition={{ duration: 0.9, ease }}
          className="flex items-center gap-5 md:order-2"
        >
          <div className="flex shrink-0 items-center gap-3">
            <VText text={`第${CN_NUM[32]}重`} gap="0.45em" className="font-serifcn text-xs text-[#c9a6f0]" />
            <span className="h-8 w-px bg-[#c9a6f055]" />
            <div className="flex flex-col items-center gap-3">
              <Taiji size={52} light="#e9dcf7" dark="#241536" />
              <SealStamp char="德" size={40} />
            </div>
          </div>
          <h3 className="font-brush text-[#f0e6fa]" style={{ fontSize: "clamp(3.2rem, 9vw, 5.6rem)", textShadow: "0 0 50px rgba(160,110,230,0.35)" }}>
            <VText text="太清仙境" gap="0.1em" />
          </h3>
          <VText text="大赤天" gap="0.5em" className="pt-2 font-serifcn text-sm text-[#c9a6f0]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }} transition={{ duration: 0.9, delay: 0.15, ease }}
          className="max-w-xl border border-[#c9a6f030] bg-[#0e0918]/75 p-6 shadow-[0_10px_44px_rgba(0,0,0,0.4)] backdrop-blur-[4px] md:order-1 md:p-8"
        >
          <p className="text-[11px] tracking-[0.5em] text-[#9d86c2]">三清之首降 · 教化之宗</p>
          <h4 className="mt-3 font-brush text-4xl text-[#e9dcf7] md:text-5xl">{s.deity}</h4>
          <p className="mt-1.5 font-serifcn text-sm tracking-[0.25em] text-[#b49fd6]">{s.deityAlt}</p>
          <div className="mt-6">
            <Chips items={[["境位", s.rank], ["所演", s.dong], ["垂经", s.jing], ["法象", s.symbol]]} color="#c9a6f0" />
          </div>
          <p className="mt-7 font-serifcn text-sm leading-loose tracking-wide text-[#d6c9e8] md:text-[15px]">{s.text}</p>
          <div className="mt-8 border-l-2 border-[#c9a6f088] pl-5">
            <p className="font-brush text-xl tracking-[0.12em] text-[#e9dcf7] md:text-2xl">{s.poem}</p>
            <p className="mt-2 text-[10px] tracking-[0.35em] text-[#9d86c2]">—— {s.poemSrc}</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ── 上清 · 七宝骞林（青玉亮境，居中对称） ── */
function Shangqing() {
  const s = SANCTUMS[1];
  const r = REALMS[s.realm as RealmId];
  const { ref, y } = useParallax();
  return (
    <section ref={ref} id={heavenAnchor(34)} className="relative min-h-[100svh] overflow-hidden bg-[#eef3ef]" aria-label="第三十四重 上清境禹余天">
      <motion.div className="absolute inset-0" style={{ y }}>
        <img src={r.image} alt="" loading="lazy" className="h-[120%] w-full object-cover" style={{ marginTop: "-5%" }} />
      </motion.div>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #100a1a 0%, rgba(238,243,239,0.72) 14%, rgba(238,243,239,0.55) 50%, rgba(238,243,239,0.85) 86%, #f2f0e6 100%)" }} />
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#3f7d6f]">
        <BaguaRing size={620} opacity={0.14} duration={140} />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center justify-center px-6 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }} transition={{ duration: 0.9, ease }}
          className="flex flex-col items-center"
        >
          <span className="text-xs tracking-[0.5em] text-[#4b8577]">第{CN_NUM[33]}重 · 禹余天</span>
          <CloudDivider color="#4b8577" className="mt-3 opacity-70" />
          <h3 className="mt-6 font-brush leading-none text-[#22423a]" style={{ fontSize: "clamp(3.4rem, 11vw, 6.5rem)", letterSpacing: "0.14em", textShadow: "0 2px 30px rgba(255,255,255,0.9)" }}>
            上清真境
          </h3>
          <div className="mt-5 flex items-center gap-4">
            <SealStamp char="灵" size={42} color="#2e6b5c" />
            <div className="text-left">
              <p className="font-brush text-3xl text-[#22423a]">{s.deity}</p>
              <p className="mt-0.5 font-serifcn text-xs tracking-[0.25em] text-[#4b8577]">{s.deityAlt}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }} transition={{ duration: 0.9, delay: 0.15, ease }}
          className="mt-8 flex flex-col items-center"
        >
          <Chips items={[["境位", s.rank], ["所演", s.dong], ["垂经", s.jing], ["法象", s.symbol]]} color="#3f7d6f" light />
          <p className="mt-7 max-w-xl font-serifcn text-sm leading-loose tracking-wide text-[#39514a] md:text-[15px]">{s.text}</p>
          <p className="mt-8 font-brush text-2xl tracking-[0.14em] text-[#22423a] md:text-3xl">「{s.poem}」</p>
          <p className="mt-2 text-[10px] tracking-[0.35em] text-[#4b8577]">—— {s.poemSrc}</p>
        </motion.div>
      </div>
    </section>
  );
}

/* ── 玉清 · 玄珠初凝（白金极简，环光构图） ── */
function Yuqing() {
  const s = SANCTUMS[2];
  const r = REALMS[s.realm as RealmId];
  const { ref, y } = useParallax();
  return (
    <section ref={ref} id={heavenAnchor(35)} className="relative min-h-[100svh] overflow-hidden bg-[#f2f0e6]" aria-label="第三十五重 玉清境清微天">
      <motion.div className="absolute inset-0" style={{ y }}>
        <img src={r.image} alt="" loading="lazy" className="h-[120%] w-full object-cover" style={{ marginTop: "-5%" }} />
      </motion.div>
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(248,246,238,0.25) 0%, rgba(244,241,230,0.7) 62%, #f4f0e4 100%)" }} />

      {/* 呼吸光环 */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-[38%] h-[46vmin] w-[46vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c8a24a44]"
        animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      />
      <motion.div
        className="pointer-events-none absolute left-1/2 top-[38%] h-[62vmin] w-[62vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#c8a24a33]"
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center justify-center px-6 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-15%" }} transition={{ duration: 1.1, ease }}
          className="flex flex-col items-center"
        >
          <span className="text-xs tracking-[0.55em] text-[#96793a]">第{CN_NUM[34]}重 · 清微天</span>
          <h3 className="mt-6 font-brush leading-none text-[#4a3a17]" style={{ fontSize: "clamp(3.6rem, 12vw, 7rem)", letterSpacing: "0.16em", textShadow: "0 2px 34px rgba(255,252,240,1)" }}>
            玉清圣境
          </h3>
          <p className="mt-5 font-brush text-3xl text-[#6b5322]">{s.deity}</p>
          <p className="mt-1 font-serifcn text-xs tracking-[0.3em] text-[#96793a]">{s.deityAlt}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }} transition={{ duration: 0.9, delay: 0.2, ease }}
          className="mt-8 flex flex-col items-center"
        >
          <Chips items={[["境位", s.rank], ["所演", s.dong], ["垂经", s.jing], ["法象", s.symbol]]} color="#b08d3e" light />
          <p className="mt-7 max-w-xl font-serifcn text-sm leading-loose tracking-wide text-[#5c4d2c] md:text-[15px]">{s.text}</p>
          <div className="mt-8 flex items-center gap-3">
            <span className="h-px w-12 bg-[#b08d3e66]" />
            <SealStamp char="元" size={40} color="#8a6a24" />
            <span className="h-px w-12 bg-[#b08d3e66]" />
          </div>
          <p className="mt-6 font-brush text-2xl tracking-[0.14em] text-[#4a3a17]">「{s.poem}」</p>
          <p className="mt-2 text-[10px] tracking-[0.35em] text-[#96793a]">—— {s.poemSrc}</p>
        </motion.div>
      </div>
    </section>
  );
}

export default function Sanctums() {
  return (
    <>
      <Taiqing />
      <Shangqing />
      <Yuqing />
    </>
  );
}
import { motion } from "framer-motion";
import { ArrowDown, Box, PenLine } from "lucide-react";
import { F1, FLOORS, HOUSE, floorStats } from "@/data/house";
import Plan2D from "./Plan2D";
import { Seal, Stat } from "./ui";

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] as const },
});

export function Hero() {
  const stats = FLOORS.map(floorStats);
  const windows = stats.reduce((n, s) => n + s.windows, 0);
  const chairs = stats.reduce((n, s) => n + s.chairs, 0);
  const sketched = stats.reduce((n, s) => n + s.sketched, 0);
  const totalArea = FLOORS.reduce((n, f) => n + f.area, 0);

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28">
      {/* 背景装饰：大字与细线 */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-10 right-[-6%] select-none font-serif text-[26vw] font-black leading-none text-ink/[0.035]">巷</div>
        <div className="absolute left-0 top-[52%] h-px w-full bg-gradient-to-r from-transparent via-line to-transparent" />
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        {/* ---------- 左：文案 ---------- */}
        <div className="relative z-10">
          <motion.div {...fade(0)} className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.28em] text-muted uppercase">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-seal" />
              Manuscript Restoration
            </span>
            <span className="text-line">/</span>
            <span>Date. {HOUSE.date}</span>
            <span className="text-line">/</span>
            <span>Page. {HOUSE.pages}</span>
          </motion.div>

          <motion.h1 {...fade(0.08)} className="mt-6 font-serif text-[15vw] font-black leading-[0.95] tracking-tight text-ink sm:text-7xl md:text-8xl">
            龙环巷
            <br />
            <span className="relative inline-block">
              107
              <span className="ml-3 text-[0.55em] font-semibold text-ink-2">号</span>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.1, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="absolute -bottom-1 left-0 h-[3px] w-full origin-left bg-seal/70"
              />
            </span>
          </motion.h1>

          <motion.p {...fade(0.16)} className="mt-8 max-w-xl font-serif text-xl leading-relaxed text-ink md:text-2xl">
            两页笔记本上的手绘户型，
            <span className="text-seal">逐线复原</span>。
          </motion.p>
          <motion.p {...fade(0.22)} className="mt-4 max-w-xl text-[15px] leading-[1.9] text-ink-2">
            一楼 113 m²，二楼 117 m²。厨房、卫生间、沙发、桌子与八把「○」椅子，还有那条用虚线圈出来的地毯——手稿里的每一笔，都被转译为可交互的二维图纸与可分层、可剖切、可旋转的三维模型。
          </motion.p>

          <motion.div {...fade(0.3)} className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#model"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper shadow-lift transition-transform hover:-translate-y-0.5"
            >
              <Box className="h-4 w-4" />
              进入三维模型
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </a>
            <a
              href="#plan"
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper/70 px-6 py-3 text-sm font-medium text-ink backdrop-blur transition-colors hover:border-ink/40"
            >
              <PenLine className="h-4 w-4" />
              查看图纸
            </a>
          </motion.div>

          <motion.div {...fade(0.4)} className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-line pt-8 sm:grid-cols-4">
            <Stat value={FLOORS.length} unit="层" label="FLOORS · 两页手稿" />
            <Stat value={totalArea} unit="m²" label="TOTAL · 113 + 117" />
            <Stat value={chairs} unit="把" label="CHAIRS · ○ = 椅子" />
            <Stat value={`${windows}/${sketched}`} label="窗 / 手稿家具件数" />
          </motion.div>
        </div>

        {/* ---------- 右：自动绘制的手稿页 ---------- */}
        <motion.div
          initial={{ opacity: 0, y: 40, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: -1.5 }}
          transition={{ duration: 1.2, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-[520px]"
        >
          <div className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-br from-seal/10 via-transparent to-blue/10 blur-2xl" />
          <div className="relative overflow-hidden rounded-[6px] bg-[#f7f3ea] shadow-lift ring-1 ring-ink/10">
            {/* 装订孔 */}
            <div className="absolute left-3 top-0 z-10 flex h-full flex-col justify-around py-10">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="h-3 w-3 rounded-full bg-paper-3 shadow-inner ring-1 ring-ink/10" />
              ))}
            </div>
            <div className="pl-6">
              <Plan2D floor={F1} mode="sketch" animate page interactive={false} />
            </div>
            {/* 卷边阴影 */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-ink/[0.06] via-transparent to-ink/[0.05]" />
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 1.6, rotate: 12 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            transition={{ duration: 0.5, delay: 4.4, type: "spring", stiffness: 260, damping: 16 }}
            className="absolute -right-4 -top-5 drop-shadow-md"
          >
            <Seal text="复原" size={72} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-line bg-paper px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] text-muted uppercase shadow-sm"
          >
            Page 30 · 一楼 · 逐笔复原
          </motion.div>
        </motion.div>
      </div>

      {/* 滚动提示 */}
      <motion.a
        href="#manuscript"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-muted uppercase md:flex"
      >
        Scroll
        <span className="block h-8 w-px animate-pulse bg-gradient-to-b from-muted to-transparent" />
      </motion.a>
    </section>
  );
}

export default Hero;

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUp, Footprints } from "lucide-react";
import { heavenAnchor } from "../data/heavens";
import { IMAGES } from "../data/images";
import { CloudDivider, SealStamp, VText } from "./Ornaments";

const ease = [0.22, 1, 0.36, 1] as const;

const TALLY = [
  ["欲界", "六天"], ["色界", "十八天"], ["无色界", "四天"],
  ["四梵", "四天"], ["三清", "三境"], ["大罗", "一巅"],
];

const SOURCES = [
  ["天名次第 · 界说", "《云笈七签 · 卷二十一 · 天地部》"],
  ["天帝 · 帝讳", "《元始无量度人上品妙经四注》《广博物志》"],
  ["炁程里数", "《太上灵宝诸天内音自然玉字》"],
  ["三清 · 大罗", "《云笈七签 · 三洞宗元》《道门经法相承次序》"],
];

export default function DaLuo() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section ref={ref} id={heavenAnchor(36)} className="relative overflow-hidden bg-[#f5efe2]" aria-label="第三十六重 大罗天">
      {/* 玉京画卷 */}
      <div className="relative flex min-h-[100svh] items-end justify-center overflow-hidden">
        <motion.div className="absolute inset-0" style={{ y }}>
          <img src={IMAGES.daluo} alt="" loading="lazy" className="h-[116%] w-full object-cover object-top" style={{ marginTop: "-4%" }} />
        </motion.div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #f2f0e6 0%, rgba(245,239,226,0.12) 22%, rgba(245,239,226,0.05) 55%, rgba(245,239,226,0.9) 88%, #f5efe2 100%)" }} />

        {/* 竖排大罗天 */}
        <motion.div
          initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }} transition={{ duration: 1.1, ease }}
          className="absolute right-[6%] top-[9%] z-10 flex items-center gap-4 md:right-[10%] md:top-[12%] xl:right-[18%]"
        >
          <div className="flex shrink-0 items-center gap-3">
            <VText text="第卅六重 · 无上之巅" gap="0.5em" className="font-serifcn text-xs text-[#8a6a24]" />
            <span className="h-8 w-px bg-[#8a6a2455]" />
            <SealStamp char="罗" size={42} color="#8a6a24" />
          </div>
          <h3
            className="font-brush text-[#4a3a17]"
            style={{ fontSize: "clamp(4rem, 13vw, 8rem)", textShadow: "0 2px 40px rgba(255,252,240,0.95)" }}
          >
            <VText text="大罗天" gap="0.12em" />
          </h3>
        </motion.div>

        {/* 度人经偈 */}
        <motion.div
          initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }} transition={{ duration: 1, delay: 0.2, ease }}
          className="relative z-10 mb-16 flex flex-col items-center px-6 text-center md:mb-20"
        >
          <CloudDivider color="#8a6a24" className="opacity-80" />
          <p className="mt-5 font-brush text-2xl leading-relaxed tracking-[0.18em] text-[#3c2f12] md:text-4xl" style={{ textShadow: "0 1px 26px rgba(255,252,240,1)" }}>
            三界之上 · 眇眇大罗
            <br />
            上无色根 · 云层峨峨
          </p>
          <p className="mt-4 font-serifcn text-sm tracking-[0.3em] text-[#6b5322]">唯有元始 · 浩劫之家</p>
          <p className="mt-2 text-[10px] tracking-[0.4em] text-[#96793a]">——《灵宝无量度人上品妙经》</p>
        </motion.div>
      </div>

      {/* 玄都玉京 · 释文 */}
      <div className="relative mx-auto max-w-3xl px-6 pb-10 pt-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.9, ease }}
        >
          <h4 className="font-brush text-3xl tracking-[0.2em] text-[#4a3a17] md:text-4xl">玄都玉京</h4>
          <p className="mx-auto mt-6 max-w-xl font-serifcn text-sm leading-loose tracking-wide text-[#5c4d2c] md:text-[15px]">
            大罗者，包罗诸天之义。玉京山在焉，七宝城阙，九色光明，彻照大罗众天之上；山下五色流泉，周回九曲。
            三清境在其下，三界二十八天更在其下——三万六千重云，到此一齐俯首。此为元始天尊所都，浩劫不坏之乡。
          </p>
        </motion.div>

        {/* 全程回望 */}
        <motion.div
          initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.9, delay: 0.1, ease }}
          className="mt-12"
        >
          <p className="text-[10px] tracking-[0.5em] text-[#96793a]">回望来路 · 三十六重</p>
          <div className="mt-5 flex flex-wrap items-stretch justify-center gap-2">
            {TALLY.map(([k, v], i) => (
              <motion.div
                key={k}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.08 * i, ease }}
                className="flex min-w-[86px] flex-col items-center border border-[#b08d3e44] bg-white/50 px-4 py-3"
              >
                <span className="font-brush text-xl text-[#4a3a17]">{k}</span>
                <span className="mt-1 text-[10px] tracking-[0.3em] text-[#8a6a24]">{v}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 归途 */}
        <motion.div
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group flex items-center gap-2 border border-[#8a6a24] bg-[#8a6a24] px-6 py-3 font-serifcn text-sm tracking-[0.3em] text-[#f7f0dc] transition-all duration-300 hover:bg-[#6b5322] hover:shadow-[0_6px_24px_rgba(138,106,36,0.4)]"
          >
            <ArrowUp size={15} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
            回到凡间
          </button>
          <button
            onClick={() => document.getElementById(heavenAnchor(1))?.scrollIntoView({ behavior: "smooth" })}
            className="flex items-center gap-2 border border-[#8a6a2466] px-6 py-3 font-serifcn text-sm tracking-[0.3em] text-[#6b5322] transition-colors duration-300 hover:bg-[#8a6a241a]"
          >
            <Footprints size={15} />
            再登一遍
          </button>
        </motion.div>
      </div>

      {/* 卷尾 · 出处 */}
      <div className="relative border-t border-[#b08d3e33] bg-[#efe7d4]">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <p className="text-center text-[10px] tracking-[0.5em] text-[#96793a]">卷尾 · 所据典籍</p>
          <div className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {SOURCES.map(([k, v]) => (
              <div key={k} className="border-l border-[#b08d3e55] pl-4">
                <div className="text-[10px] tracking-[0.35em] text-[#8a6a24]">{k}</div>
                <div className="mt-1 font-serifcn text-[13px] leading-relaxed text-[#4a3a17]">{v}</div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center font-serifcn text-xs leading-relaxed tracking-wider text-[#8a7448]">
            三十六天之说，肇于东晋《度人经》三十二天，唐末杜光庭益以三清、大罗而成今制。
            <br className="hidden sm:block" />
            各天赞语与释义为今人拟撰之观想文字，非道经原文；帝讳僻字或有异写，皆从通行。
          </p>
          <div className="mt-8 flex flex-col items-center gap-2">
            <SealStamp char="道" size={40} />
            <p className="text-[10px] tracking-[0.6em] text-[#96793a]">仰观诸天 · 俯察一心</p>
          </div>
        </div>
      </div>
    </section>
  );
}
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { gateAnchor } from "../data/heavens";
import { IMAGES } from "../data/images";
import { BaguaRing, CloudDivider, SealStamp, VText } from "./Ornaments";

const ease = [0.22, 1, 0.36, 1] as const;

export default function Intro() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const begin = () =>
    document.getElementById(gateAnchor("yujie"))?.scrollIntoView({ behavior: "smooth" });

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden" aria-label="开卷">
      {/* 天门画卷 */}
      <motion.div className="absolute inset-0" style={{ y: imgY }}>
        <img src={IMAGES.hero} alt="" className="h-[118%] w-full object-cover object-[50%_20%]" />
      </motion.div>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(10,9,12,0.55) 0%, rgba(10,9,12,0.18) 30%, rgba(10,9,12,0.3) 62%, #12090a 100%)" }} />

      {/* 八卦环隐于门后 */}
      <div className="pointer-events-none absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 text-[#e8cf8e]">
        <BaguaRing size={480} opacity={0.16} duration={160} />
      </div>

      <motion.div style={{ opacity: fade }} className="relative z-10 flex min-h-[100svh] flex-col items-center justify-between px-6 pb-10 pt-16 md:pt-20">
        {/* 顶题 */}
        <motion.div
          initial={{ opacity: 0, y: -18 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease }}
          className="flex flex-col items-center gap-2 text-center"
        >
          <p className="text-[10px] tracking-[0.7em] text-[#cdbf9e]">道 教 宇 宙 · 垂 直 朝 礼</p>
          <CloudDivider color="#cdbf9e" className="opacity-60" />
        </motion.div>

        {/* 主标题 · 竖排 */}
        <div className="flex items-start justify-center gap-5 md:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.9, ease }}
            className="flex flex-col items-center gap-4 pt-3"
          >
            <VText text="自欲界而至大罗" gap="0.5em" className="font-serifcn text-xs text-[#cdbf9e] md:text-sm" />
            <SealStamp char="天" size={48} />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 1.06, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.4, delay: 0.45, ease }}
            className="font-brush text-[#f2e7c9]"
            style={{
              fontSize: "clamp(3.2rem, min(15vw, 11.5vh), 7.4rem)",
              textShadow: "0 0 60px rgba(230,190,110,0.35), 0 2px 30px rgba(0,0,0,0.65)",
            }}
          >
            <VText text="三十六重天" gap="0.08em" />
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.1, ease }}
            className="hidden flex-col items-center gap-3 pt-3 md:flex"
          >
            <VText text="一重云一重天" gap="0.5em" className="font-serifcn text-sm text-[#cdbf9e]" />
            <span className="h-16 w-px bg-[#cdbf9e55]" />
          </motion.div>
        </div>

        {/* 下引 */}
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.4, ease }}
          className="flex flex-col items-center gap-5 text-center"
        >
          <p className="max-w-md font-serifcn text-[13px] leading-loose tracking-wider text-[#cdbf9e] md:text-sm">
            欲界六天，色界十八天，无色界四天，
            <br />
            四梵天、三清境，其上更有大罗包罗诸天。
            <br />
            <span className="text-[#9c8d68]">向下滚动，即是向上登天。</span>
          </p>
          <button
            onClick={begin}
            className="group relative flex items-center gap-3 border border-[#c8973f88] bg-[#12090a99] px-8 py-3.5 font-serifcn text-sm tracking-[0.45em] text-[#e8cf8e] backdrop-blur-sm transition-all duration-500 hover:border-[#e8cf8e] hover:bg-[#c8973f22] hover:shadow-[0_0_36px_rgba(200,151,63,0.35)]"
          >
            叩 门 而 入
            <ChevronDown size={15} className="transition-transform duration-500 group-hover:translate-y-1" />
          </button>
          <motion.div
            animate={{ opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="text-[9px] tracking-[0.5em] text-[#9c8d68]"
          >
            凡心一点 · 拾级三千
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}
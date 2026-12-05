import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { gateAnchor, type Realm } from "../data/heavens";
import { CloudDivider, SealStamp, VText } from "./Ornaments";

const GATE_NUM: Record<string, string> = {
  yujie: "壹", sejie: "貳", wuse: "叁", sifan: "肆",
};

/** 界门：每一界的全屏门阙 */
export default function RealmGate({ realm }: { realm: Realm }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const light = !!realm.light;
  const ink = light ? "#2c313a" : "#efe3c2";
  const dim = light ? "#5a6272" : "#b3a37e";

  return (
    <section
      ref={ref}
      id={gateAnchor(realm.id)}
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden"
      aria-label={`${realm.name}界门`}
    >
      {/* 背景画卷 */}
      <motion.div className="absolute inset-0" style={{ y }}>
        <img
          src={realm.image}
          alt=""
          loading="lazy"
          className="h-[124%] w-full object-cover"
          style={{ marginTop: "-6%" }}
        />
      </motion.div>
      <div
        className="absolute inset-0"
        style={{
          background: light
            ? `linear-gradient(180deg, rgba(228,231,234,0.55), rgba(228,231,234,0.15) 40%, rgba(228,231,234,0.7) 88%, ${realm.base})`
            : `linear-gradient(180deg, ${realm.base} 0%, rgba(8,6,5,0.35) 30%, rgba(8,6,5,0.25) 60%, ${realm.base} 96%)`,
        }}
      />

      {/* 巨字残影 */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center font-brush leading-none"
        style={{ fontSize: "min(58vw, 30rem)", color: light ? "rgba(60,70,90,0.06)" : "rgba(235,215,160,0.05)" }}
        aria-hidden
      >
        {realm.name[0]}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-10 px-6 py-24 md:flex-row md:items-center md:justify-center md:gap-20">
        {/* 竖排界名 */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20%" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-start gap-5"
        >
          <div className="flex flex-col items-center gap-4 pt-2">
            {GATE_NUM[realm.id] && (
              <span className="text-xs tracking-[0.4em]" style={{ color: dim }}>
                界之{GATE_NUM[realm.id]}
              </span>
            )}
            <SealStamp char={realm.name[0]} color={light ? "#41506b" : "#a5372b"} size={46} />
          </div>
          <h2
            className="font-brush"
            style={{
              fontSize: "clamp(4rem, 12vw, 7.5rem)",
              color: ink,
              textShadow: light ? "0 2px 24px rgba(255,255,255,0.8)" : "0 0 40px rgba(0,0,0,0.6)",
            }}
          >
            <VText text={realm.name} gap="0.12em" />
          </h2>
          <VText
            text={realm.sub}
            gap="0.5em"
            className="pt-3 font-serifcn text-sm"
            style={{ color: realm.accent }}
          />
        </motion.div>

        {/* 经文与界说 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20%" }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-md border p-6 backdrop-blur-[3px] md:p-7"
          style={{
            borderColor: light ? "rgba(70,85,110,0.16)" : "rgba(220,190,120,0.14)",
            background: light ? "rgba(255,255,255,0.38)" : "rgba(8,6,5,0.56)",
            boxShadow: light ? "0 10px 40px rgba(90,105,130,0.12)" : "0 10px 44px rgba(0,0,0,0.35)",
          }}
        >
          <div
            className="relative border-l-2 py-1 pl-5"
            style={{ borderColor: `${realm.accent}88` }}
          >
            <p className="font-serifcn text-lg leading-relaxed tracking-wider md:text-xl" style={{ color: ink }}>
              {realm.quote}
            </p>
            <p className="mt-2 text-[11px] tracking-[0.3em]" style={{ color: dim }}>
              —— {realm.quoteSrc}
            </p>
          </div>
          <p className="mt-6 font-serifcn text-sm leading-loose tracking-wide md:text-[15px]" style={{ color: light ? "#454c59" : "#cdbf9e" }}>
            {realm.intro}
          </p>
          <div className="mt-6 flex items-center gap-3">
            <span className="h-px w-10" style={{ background: `${realm.accent}66` }} />
            <span className="text-[11px] tracking-[0.35em]" style={{ color: realm.accent }}>
              {realm.span}
            </span>
          </div>
        </motion.div>
      </div>

      {/* 下行提示（继续登天） */}
      <motion.div
        className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      >
        <CloudDivider color={light ? "#7c8698" : "#b3a37e"} className="h-4 w-40 opacity-60" />
        <span className="text-[10px] tracking-[0.5em]" style={{ color: dim }}>
          更上一层
        </span>
        <ChevronDown size={14} style={{ color: dim }} />
      </motion.div>
    </section>
  );
}
import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { SYNOPSIS } from "../data/world";
import { HAND } from "../data/hand";
import { useCtx } from "../ctx";
import { IMG } from "../assets";
import { Develop, Item, Redact, Rise, SectionHead, Stamp, Typed } from "./ui";

const NUM = ["一", "二", "三", "四", "五", "六", "七", "八"];
const BOTTLE = "M20 4 H36 V20 Q46 30 46 46 V110 Q46 116 40 116 H16 Q10 116 10 110 V46 Q10 30 20 20Z";

function Bottles() {
  return (
    <div className="relative">
      <div className="flex items-end justify-between gap-1 md:gap-3">
        {NUM.map((n, i) => {
          const last = i === 7;
          return (
            <motion.div
              key={n}
              className="relative flex flex-1 flex-col items-center"
              initial="off"
              whileInView="on"
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ staggerChildren: 0.1 }}
            >
              <svg viewBox="0 0 56 122" className="w-full max-w-[64px] overflow-visible" style={last ? { filter: "drop-shadow(0 0 14px rgba(230,100,60,.75))" } : undefined}>
                <defs>
                  <clipPath id={`cp${i}`}><path d={BOTTLE} /></clipPath>
                  <linearGradient id={`wg${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={last ? "#ff9166" : "#bfe0f5"} stopOpacity=".85" />
                    <stop offset="1" stopColor={last ? "#b02a21" : "#6ea4c8"} stopOpacity=".9" />
                  </linearGradient>
                </defs>
                <motion.g variants={{ off: { opacity: 0, y: 10 }, on: { opacity: 1, y: 0 } }} transition={{ delay: i * 0.12, duration: 0.6 }}>
                  <path d={BOTTLE} fill="rgba(210,230,245,.07)" stroke={last ? "#ff9166" : "#aac8dc"} strokeWidth="2" />
                  <g clipPath={`url(#cp${i})`}>
                    <motion.rect x="8" y="44" width="40" height="76" fill={`url(#wg${i})`} style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }} variants={{ off: { scaleY: 0 }, on: { scaleY: 1 } }} transition={{ delay: 0.3 + i * 0.12, duration: 1.2, ease: "easeOut" }} />
                    <path d="M12 52 Q28 46 44 52" stroke="rgba(255,255,255,.55)" strokeWidth="1.4" fill="none" />
                    <path d="M16 60 V100" stroke="rgba(255,255,255,.25)" strokeWidth="3" strokeLinecap="round" />
                  </g>
                  <rect x="18" y="1" width="20" height="6" rx="2" fill={last ? "#ff9166" : "#c9d6de"} opacity=".85" />
                  <rect x="13" y="70" width="30" height="20" fill="rgba(15,19,23,.55)" />
                  <text x="28" y="84.5" textAnchor="middle" fontSize="12" fontWeight="900" fill={last ? "#ffd9a0" : "#d8d1c2"}>{n}</text>
                </motion.g>
              </svg>
            </motion.div>
          );
        })}
      </div>
      <div className="mx-auto mt-3 h-[3px] max-w-[900px] rounded bg-gradient-to-r from-transparent via-paper/20 to-transparent" />
      <div className="hand mt-3 text-center text-[28px] text-amber md:text-[34px]" style={{ textShadow: "0 0 20px rgba(230,120,60,.5)" }}>{HAND.eight}</div>
    </div>
  );
}

export default function Volume() {
  const { spoiler } = useCtx();
  const rail = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: rail, offset: ["start 65%", "end 70%"] });
  const grow = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <section id="volume" className="relative overflow-hidden border-y border-paper/5 bg-gradient-to-b from-night via-[#10100f] to-night py-24 md:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-[.2]" style={{ backgroundImage: `url(${IMG.eraser})`, backgroundSize: "cover", backgroundPosition: "50% 40%", maskImage: "linear-gradient(180deg,#000,transparent)", WebkitMaskImage: "linear-gradient(180deg,#000,transparent)" }} />
      <div className="relative mx-auto max-w-[1280px] px-5 md:px-8">
        <SectionHead no="06" en="volume one · the eighth bottle" title="第一卷" note={HAND.volume} />

        <Rise>
          <div className="mb-3 flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h3 className="text-[32px] font-black tracking-[0.2em] text-paper md:text-[48px]">第八瓶水</h3>
            <span className="typed text-[11px] uppercase tracking-[0.3em] text-fog/60">2016.05.13 — 2016.06.01 · 二十天 · 四部十七章</span>
          </div>
        </Rise>

        <div className="mt-12 rounded-sm border border-paper/10 bg-black/25 px-4 pb-8 pt-12 md:px-10">
          <Bottles />
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <Develop>
                <div className="paper relative rotate-[-0.8deg] rounded-sm px-6 py-8 md:px-8">
                  <div className="typed mb-3 text-[11px] uppercase tracking-[0.3em] text-black/50">logline · 一句话</div>
                  <p className="text-[18px] font-bold leading-[2] tracking-[0.04em] text-[#16181a] md:text-[20px]">
                    <Typed text={SYNOPSIS.oneLine} speed={22} />
                  </p>
                </div>
              </Develop>
              <div className="mt-8 space-y-4">
                {SYNOPSIS.paras.map((t) => (
                  <Rise key={t}><p className="text-[15px] leading-[2.05] text-fog/90">{t}</p></Rise>
                ))}
              </div>
            </div>
          </div>

          {/* 竖向时间线 */}
          <div className="lg:col-span-7" ref={rail}>
            <div className="relative pl-8 md:pl-12">
              <div className="absolute bottom-0 left-[9px] top-2 w-[2px] bg-paper/10 md:left-[15px]" />
              <motion.div className="absolute bottom-0 left-[9px] top-2 w-[2px] origin-top bg-gradient-to-b from-blood to-amber md:left-[15px]" style={{ scaleY: grow }} />
              <ul className="space-y-9">
                {SYNOPSIS.parts.map((p, i) => (
                  <Rise key={p.id} delay={0.03}>
                    <li className="relative">
                      <span className={`absolute -left-[31px] top-2 grid h-[20px] w-[20px] place-items-center rounded-full border-2 md:-left-[45px] md:h-[28px] md:w-[28px] ${i === 0 || i === 5 ? "border-amber bg-night" : "border-blood bg-night"}`}>
                        <span className={`h-[8px] w-[8px] rounded-full md:h-[10px] md:w-[10px] ${i === 0 || i === 5 ? "bg-amber" : "bg-blood"}`} />
                      </span>
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <span className="typed text-[12px] font-bold tracking-[0.3em] text-blood" style={{ filter: "brightness(1.5)" }}>{p.label}</span>
                        <h4 className="text-[22px] font-black tracking-[0.12em] text-paper md:text-[26px]">{p.title}</h4>
                        <span className="typed text-[11px] tracking-[0.15em] text-fog/55">{p.date}</span>
                      </div>
                      <p className="mt-2 max-w-[40em] text-[14.5px] leading-[2] text-fog/85">{p.text}</p>
                    </li>
                  </Rise>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 真相 */}
        <Rise className="mt-24">
          <div className="relative overflow-hidden rounded-sm border border-blood/40 bg-[#160b0a] px-6 py-10 md:px-12">
            <div className="absolute right-5 top-5 md:right-10 md:top-8"><Stamp className="text-xl md:text-3xl">{HAND.stamp4}</Stamp></div>
            <div className="typed text-[11px] uppercase tracking-[0.34em] text-blood" style={{ filter: "brightness(1.5)" }}>the truth · 全卷谜底</div>
            <p className="mt-4 max-w-[46em] pr-16 text-[16px] leading-[2.15] text-paper/95 md:text-[17px]">
              <Redact on={spoiler}>{SYNOPSIS.truth}</Redact>
            </p>
            {spoiler && <div className="hand mt-4 text-[22px] text-amber/90">{HAND.truth}</div>}
          </div>
        </Rise>

        {/* 终局状态 */}
        <div className="mt-20 grid gap-10 lg:grid-cols-[320px_1fr]">
          <Rise>
            <div className="typed text-[11px] uppercase tracking-[0.34em] text-amber/80">end state</div>
            <h3 className="mt-2 text-[26px] font-black tracking-[0.1em] text-paper md:text-[32px]">第一卷结束时</h3>
            <p className="mt-3 text-[13.5px] leading-[1.9] text-fog/70">续写的起点。每一条都已写定,可以被重新理解,不能被推翻。</p>
          </Rise>
          <ul className="space-y-3">
            {SYNOPSIS.endState.map((s, i) => (
              <Rise key={s} delay={i * 0.04} y={14}>
                <li className="flex gap-4 border-b border-paper/10 pb-3 text-[14.5px] leading-[1.9] text-fog/90">
                  <span className="typed mt-[3px] text-[11px] text-blood" style={{ filter: "brightness(1.5)" }}>{String(i + 1).padStart(2, "0")}</span>
                  <Item s={s} />
                </li>
              </Rise>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

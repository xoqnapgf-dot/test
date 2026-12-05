import { motion } from "framer-motion";
import { OVERVIEW, TRIO } from "../data/world";
import { TAG_NAME } from "../data/types";
import { byId } from "../data/characters";
import { HAND } from "../data/hand";
import { useCtx } from "../ctx";
import { Develop, Item, Portrait, Rise, SectionHead, Stamp, Tape, TagChip } from "./ui";

const ROT = [-3.2, 1.4, -1.6];

export default function Overview() {
  const { open } = useCtx();
  return (
    <section id="overview" className="relative mx-auto max-w-[1280px] px-5 py-24 md:px-8 md:py-32">
      <SectionHead no="01" en="case file / overview" title="总览" note={HAND.overview} />

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
        {/* 案卷封面 */}
        <Rise className="lg:col-span-7">
          <div className="relative pt-7">
            {/* 档案夹标签 */}
            <div className="manila absolute left-6 top-0 z-0 h-9 w-52 rounded-t-md px-4 pt-1.5 text-[13px] font-black tracking-[0.3em] text-[#3c3016]" style={{ clipPath: "polygon(0 100%, 4% 0, 92% 0, 100% 100%)" }}>
              <span className="ml-3">罪恶世界 · 系列</span>
            </div>
            <div className="manila relative z-[1] rounded-md rounded-tl-none p-3 md:p-4">
              <div className="paper relative -rotate-[0.5deg] rounded-sm px-6 py-8 md:px-10 md:py-10">
                <div className="absolute right-5 top-4 md:right-8 md:top-6">
                  <Stamp className="text-lg md:text-2xl">{HAND.stamp1}</Stamp>
                </div>
                <div className="typed text-[11px] uppercase tracking-[0.3em] text-black/50">FILE · VOL.1 · 《第八瓶水》</div>
                <p className="mt-4 max-w-[34em] text-[16px] leading-[1.95] text-[#262a25] md:text-[17px]">{OVERVIEW.intro}</p>

                <dl className="mt-7 space-y-0">
                  {OVERVIEW.facts.map((f, i) => (
                    <Rise key={f.k} delay={i * 0.04} y={10}>
                      <div className="grid grid-cols-[84px_1fr] gap-x-3 border-b border-dashed border-black/20 py-2.5 md:grid-cols-[104px_1fr]">
                        <dt className="text-[13px] font-black tracking-[0.2em] text-blood">{f.k}</dt>
                        <dd className="text-[14.5px] leading-[1.75] text-[#2b2f29] md:text-[15px]">
                          <Item s={`${f.tag ? `[${f.tag}] ` : ""}${f.v}`} />
                        </dd>
                      </div>
                    </Rise>
                  ))}
                </dl>

                <div className="mt-6 flex flex-wrap gap-2">
                  {OVERVIEW.motifs.map((m) => (
                    <span key={m} className="rounded-full border border-black/30 px-3 py-1 text-[12px] tracking-[0.14em] text-[#3a3d36]">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Rise>

        {/* 三人结构 */}
        <div className="lg:col-span-5">
          <Rise>
            <div className="typed mb-1 text-[11px] uppercase tracking-[0.34em] text-amber/80">structure · 眼睛 笔 脚</div>
            <h3 className="text-2xl font-black tracking-[0.1em] text-paper md:text-3xl">三人结构</h3>
            <p className="mt-3 max-w-[30em] text-[14.5px] leading-[1.9] text-fog/85">长大后的主角团,是一台车的三个部件。每个场景都可以问一句:这一幕里,谁在看,谁在记,谁在踩油门?</p>
          </Rise>

          <div className="mt-10 grid grid-cols-3 gap-3 md:gap-4">
            {TRIO.map((t, i) => {
              const c = byId(t.id);
              return (
                <Develop key={t.id} delay={i * 0.18}>
                  <motion.button
                    onClick={() => open(t.id)}
                    className="polaroid group block w-full text-left"
                    style={{ rotate: ROT[i], marginTop: i === 1 ? 26 : 0 }}
                    whileHover={{ y: -10, rotate: 0, scale: 1.04 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    aria-label={`打开 ${c.name} 的档案`}
                  >
                    <Tape className="-top-3 left-1/2 -translate-x-1/2" rot={i % 2 ? 3 : -3} />
                    <Portrait id={c.id} token={c.token} className="aspect-[3/4] w-full" />
                    <div className="px-0.5 pb-2.5 pt-2 text-center">
                      <div className="hand text-[22px] leading-none text-biro md:text-[26px]" style={{ fontFamily: "var(--font-serif)", fontWeight: 900, fontSize: "clamp(13px,1.6vw,17px)", color: "#1c1e1b" }}>
                        {t.name}
                      </div>
                      <div className="typed mt-0.5 text-[10px] tracking-[0.2em] text-black/50">{t.part} · {t.verb}</div>
                    </div>
                  </motion.button>
                </Develop>
              );
            })}
          </div>

          <ul className="mt-9 space-y-4">
            {TRIO.map((t) => (
              <Rise key={t.id}>
                <li className="flex gap-4 border-l-2 border-blood/60 pl-4">
                  <span className="shrink-0 text-xl font-black text-amber">{t.part}</span>
                  <p className="text-[14px] leading-[1.8] text-fog/90">
                    <b className="text-paper">{t.name}</b>:{t.note}
                  </p>
                </li>
              </Rise>
            ))}
          </ul>
          <div className="hand mt-6 rotate-1 text-right text-[24px] text-amber/90">{HAND.overviewNote}</div>
        </div>
      </div>

      {/* 标记说明 */}
      <Rise className="mt-20">
        <div className="paper-dark rounded-sm p-6 md:p-8">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-blood/70 to-transparent" />
            <span className="typed text-[11px] uppercase tracking-[0.34em] text-fog/70">legend · 来源标记</span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {(["原", "新", "待"] as const).map((t) => (
              <div key={t} className="flex items-start gap-3">
                <TagChip tag={t} className="mt-1 scale-125" />
                <div>
                  <div className="text-[15px] font-bold text-paper">{t === "原" ? "原稿定稿" : t === "新" ? "本档案补充" : "尚未决定"}</div>
                  <div className="mt-1 text-[13px] leading-[1.75] text-fog/80">{TAG_NAME[t]}。{t === "原" ? "续写不得违背。" : t === "新" ? "改后同步档案即可。" : "拍板后改成「新」或「原」。"}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Rise>

      {/* 母题跑马灯 */}
      <div className="relative mt-16 overflow-hidden border-y border-paper/10 py-4" aria-hidden>
        <div className="flex w-max whitespace-nowrap" style={{ animation: "marquee 48s linear infinite" }}>
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {[...OVERVIEW.motifs, "天使与恶魔之间,只有一步之遥", "龙环巷一〇七号"].map((m, i) => (
                <span key={i} className="flex items-center">
                  <span className="px-8 text-[15px] font-black tracking-[0.4em] text-paper/25">{m}</span>
                  <span className="text-blood/70">◆</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

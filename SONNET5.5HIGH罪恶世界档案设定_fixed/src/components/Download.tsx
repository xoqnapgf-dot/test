import { motion } from "framer-motion";
import { downloadDocx, DOCX_NAME } from "../assets";
import { HAND } from "../data/hand";
import { OVERVIEW } from "../data/world";
import { Develop, Rise, Stamp, Tape } from "./ui";

const TOC = ["零 使用说明与标记", "一 作品一页纸", "二 第一卷梗概", "三 世界与地点", "四 时间线", "五 人物档案(含刘庆舒)", "六 人物关系与称呼", "七 龙环巷107号", "八 续写基线", "九 速查", "十 核对记录与待定事项"];

export default function Download() {
  return (
    <section id="download" className="relative overflow-hidden border-t border-paper/5 bg-gradient-to-b from-night to-black py-24 md:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-amber/50 to-transparent" />
      <div className="mx-auto grid max-w-[1180px] items-center gap-14 px-5 md:px-8 lg:grid-cols-[380px_1fr] lg:gap-20">
        <Develop>
          <motion.div className="relative mx-auto w-[300px] md:w-[360px]" style={{ perspective: 1200 }} whileHover={{ rotateY: -9, rotateX: 4, y: -6 }} transition={{ type: "spring", stiffness: 160, damping: 18 }}>
            <Tape className="-top-3 left-1/2 -translate-x-1/2" rot={-2} />
            <div className="paper relative aspect-[1/1.414] rounded-[2px] px-8 pb-8 pt-12 shadow-[0_40px_80px_-20px_rgba(0,0,0,.95)]">
              <div className="typed text-[9px] uppercase tracking-[0.34em] text-black/50">sinful world · series bible</div>
              <div className="mt-9 text-[68px] font-black leading-[1] tracking-[0.1em] text-[#16181a]">罪恶<br />世界</div>
              <div className="mt-4 border-b-[3px] border-blood pb-3 text-[19px] font-bold tracking-[0.2em] text-blood">人设与基础设定档案</div>
              <div className="mt-4 text-[12px] leading-[1.8] tracking-[0.1em] text-black/60">第一卷《第八瓶水》梗概 · 龙环巷107号 · 续写底稿</div>
              <div className="absolute inset-x-8 bottom-8 text-[13px] italic leading-relaxed text-[#2a2c27]">“{OVERVIEW.quote}”</div>
              <div className="absolute right-5 top-5"><Stamp className="text-sm" rot={8}>{HAND.stamp1}</Stamp></div>
            </div>
          </motion.div>
        </Develop>

        <div>
          <Rise>
            <div className="hand -rotate-1 text-[34px] text-amber md:text-[42px]">{HAND.dl}</div>
            <h2 className="mt-2 text-[34px] font-black leading-[1.2] tracking-[0.08em] text-paper md:text-[52px]">人设档案 DOCX</h2>
            <p className="mt-5 max-w-[34em] text-[15px] leading-[2] text-fog/85">
              与本站同一份数据生成:世界、时间线、第一卷梗概、全部人物(含刘庆舒)、龙环巷107号、续写基线、速查与核对记录。{" "}
              <span className="text-fog/60">可在 Word / WPS 中直接打开,章节目录带链接。</span>
            </p>
          </Rise>
          <Rise delay={0.1}>
            <ul className="mt-7 grid gap-x-8 gap-y-1.5 text-[13.5px] text-fog/80 sm:grid-cols-2">
              {TOC.map((t) => (
                <li key={t} className="flex items-baseline gap-2"><span className="h-[5px] w-[5px] rotate-45 bg-blood" />{t}</li>
              ))}
            </ul>
          </Rise>
          <Rise delay={0.2}>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <button onClick={downloadDocx} className="group relative overflow-hidden rounded-sm bg-blood px-9 py-4 text-[15px] font-black tracking-[0.3em] text-paper shadow-[0_16px_40px_-10px_rgba(176,42,33,.9)] transition-transform hover:-translate-y-1">
                <span className="relative z-10 flex items-center gap-3">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 11l5 5 5-5M5 20h14" /></svg>
                  下载 DOCX
                </span>
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              </button>
              <span className="typed text-[11px] leading-relaxed tracking-[0.1em] text-fog/55">{DOCX_NAME}<br />DOCX · 约 61 KB · A4</span>
            </div>
          </Rise>
        </div>
      </div>

      <footer className="mx-auto mt-24 max-w-[1180px] px-5 md:px-8">
        <div className="hairline" />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-[12px] tracking-[0.2em] text-fog/45">
          <span>《罪恶世界》系列设定档案 · 渡州 · 龙环巷107号</span>
          <span className="typed">“天使与恶魔之间,只有一步之遥。”</span>
          <a href="#top" className="text-amber/80 hover:text-amber">回到封面 ↑</a>
        </div>
      </footer>
    </section>
  );
}

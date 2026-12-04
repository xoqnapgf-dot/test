import { motion } from "framer-motion";
import { HOUSE } from "@/data/house";
import { SectionHeader, Seal } from "./ui";

const MARGINALIA = [
  { page: 30, where: "页眉右上", text: "（其实并没有什么意义……）", tilt: -2 },
  { page: 31, where: "页眉左上", text: "（这个也是……）", tilt: 1.5 },
  { page: 30, where: "右侧页边", text: "虚线为地毯范围", tilt: -1 },
  { page: 30, where: "桌子下方", text: "□→☺ 椅子……", tilt: 2 },
];

const METHOD = [
  ["街名", "原稿第二字潦草如「王＋不」两笔，按字形与常理判读为「环」，即龙环巷 107 号。"],
  ["外轮廓", "手稿无尺寸。按 113 m² 与页面长宽比反推，外墙轮廓取 9.0 m × 12.6 m；二楼 117 m² 的差额由西侧凸出的阳台（约 2.8 m²）补足。"],
  ["房间位置", "以手稿方框在页面上的相对位置换算为米制坐标，保留「厨房在上、卫生间在下、房间在角」的原始关系。"],
  ["门窗", "所有 window 标注位置逐一对应；内门为手稿未绘，按动线常识补设。大门依手稿开在东墙北段，双扇。"],
  ["家具", "沙发、桌子、椅子（○）、TV、办公桌、茶几、地窖入口、楼梯为手稿所绘；床、橱柜、卫浴、书架等为推测补全，以半透明/虚线区分。"],
  ["楼梯", "两页楼梯均在东南角，复原为沿南墙向西上行的直跑楼梯，二楼对应位置留洞口并加护栏。"],
  ["涂鸦", "二楼东北角窗边的一团涂鸦无法辨认，暂作一盆植物处理，并标记为推测。"],
];

export function NotesSection() {
  return (
    <section id="notes" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader index="05" eyebrow="Marginalia · 原注" title="旁白 —— 写在页边的话" desc="手稿里除了图，还有几句顺手写下的注。它们和图一起被保留下来。" />

        {/* 便签 */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MARGINALIA.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: m.tilt }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ rotate: 0, y: -4 }}
              className="ruled relative flex min-h-[190px] flex-col justify-between rounded-sm p-5 shadow-paper ring-1 ring-ink/10"
            >
              <div className="absolute -top-2 left-1/2 h-4 w-16 -translate-x-1/2 rotate-[-3deg] bg-seal/25 backdrop-blur-[1px]" />
              <div className="font-mono text-[10px] tracking-[0.25em] text-muted uppercase">
                p.{m.page} · {m.where}
              </div>
              <div className="font-hand text-[26px] leading-snug text-ink">{m.text}</div>
            </motion.div>
          ))}
        </div>

        {/* 复原说明 */}
        <div className="mt-24 grid grid-cols-1 gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="font-mono text-[11px] tracking-[0.3em] text-muted uppercase">Method · 复原说明</div>
            <h3 className="mt-3 font-serif text-3xl font-semibold leading-tight">怎样从两页草图，<br />得到一栋可以走进去的房子</h3>
            <p className="mt-5 text-sm leading-[1.9] text-ink-2">
              复原的原则是「先忠实、再补全」：手稿画了什么，就在同样的位置放什么；手稿没画的，只在生活常识允许的范围内补，并且永远用另一种笔触标出来，让人一眼分辨哪些是原稿、哪些是推测。
            </p>
            <div className="mt-8 flex items-center gap-4">
              <Seal text="忠实补全" size={64} className="-rotate-6" />
              <div className="font-hand text-2xl leading-tight text-ink-2">
                画的人说没什么意义，
                <br />
                但认真画下来的东西，总归是有的。
              </div>
            </div>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {METHOD.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[3rem_1fr] gap-4 py-5">
                <span className="font-mono text-xs text-seal">0{i + 1}</span>
                <div>
                  <div className="font-serif text-base font-semibold">{t}</div>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* 页脚 */}
      <footer className="mt-28 border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="font-serif text-2xl font-semibold">{HOUSE.name}</div>
            <div className="mt-1 font-mono text-[11px] tracking-[0.25em] text-muted uppercase">
              {HOUSE.nameEn} · Manuscript Restoration
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] text-muted">
            <span>Date. {HOUSE.date}</span>
            <span>Page. {HOUSE.pages}</span>
            <span>1F 113 m² · 2F 117 m²</span>
            <span className="font-hand text-base text-ink-2">○ = 椅子……</span>
          </div>
        </div>
      </footer>
    </section>
  );
}

export default NotesSection;

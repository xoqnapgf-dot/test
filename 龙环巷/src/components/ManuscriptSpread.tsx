import { useState } from "react";
import { motion } from "framer-motion";
import { F1, F2, FLOORS, roomArea } from "@/data/house";
import Plan2D, { roomById } from "./Plan2D";
import { SectionHeader } from "./ui";

const GLOSSARY: { term: string; meaning: string; note?: string }[] = [
  { term: "厨房 / 卫生间 / 房间", meaning: "带墙体的实体房间", note: "手稿画成一个个方框" },
  { term: "沙发 · 桌子 · 茶几 · 办公桌", meaning: "手稿标注的家具", note: "位置按页面比例反推" },
  { term: "○", meaning: "椅子", note: "手稿自注：□→☺ 椅子……" },
  { term: "window", meaning: "外墙开窗", note: "外凸的小方块" },
  { term: "大门", meaning: "东墙双扇入户门" },
  { term: "虚线", meaning: "地毯范围", note: "从大门铺向沙发" },
  { term: "地窖入口", meaning: "东墙边的地面翻板" },
  { term: "楼梯", meaning: "东南角，两层上下对齐" },
  { term: "WC / 阳台 / TV / 办公室", meaning: "二楼新增元素", note: "阳台凸出于西墙外" },
];

export function ManuscriptSpread() {
  const [hover, setHover] = useState<{ f: "f1" | "f2"; id: string } | null>(null);

  const hoveredRoom = hover ? roomById(hover.f === "f1" ? F1 : F2, hover.id) : undefined;

  return (
    <section id="manuscript" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          index="01"
          eyebrow="Manuscript · 手稿"
          title="Date. 10.24 —— 两页原稿，数字化对照"
          desc="以 rough.js 复刻手稿的抖动笔触与横线纸底，保留每一处手写标注、箭头与页边碎语。把鼠标放到任意房间上，可以看到它在复原图中的名称与面积。"
        />

        {/* ------- 笔记本跨页 ------- */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-14"
        >
          {/* 桌面阴影 */}
          <div className="absolute inset-x-8 -bottom-6 h-16 rounded-[50%] bg-ink/20 blur-2xl" />
          <div className="relative rounded-[10px] bg-[#2b2622] p-2 shadow-lift md:p-3">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-0">
              {FLOORS.map((f, i) => (
                <div
                  key={f.id}
                  className={`relative bg-[#f7f3ea] ${i === 0 ? "md:rounded-l-[6px]" : "md:rounded-r-[6px]"}`}
                  onMouseLeave={() => setHover(null)}
                >
                  {/* 书脊阴影 */}
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-y-0 z-10 w-16 ${
                      i === 0 ? "right-0 bg-gradient-to-l from-ink/[0.14] to-transparent" : "left-0 bg-gradient-to-r from-ink/[0.16] to-transparent"
                    }`}
                  />
                  <Plan2D floor={f} mode="sketch" page hovered={hover?.f === f.id ? hover.id : null} onHover={(id) => setHover(id ? { f: f.id, id } : null)} />
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.3em] text-muted/70">— {f.page} —</div>
                </div>
              ))}
            </div>
          </div>

          {/* 悬停对照卡 */}
          <div className="pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2">
            <motion.div
              initial={false}
              animate={{ opacity: hoveredRoom ? 1 : 0, y: hoveredRoom ? 0 : -8, scale: hoveredRoom ? 1 : 0.96 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-3 rounded-full bg-ink px-4 py-2 text-paper shadow-xl ring-1 ring-white/10"
            >
              <span className="font-hand text-lg leading-none">{hoveredRoom?.sketchName || "（未标注区域）"}</span>
              <span className="text-paper/40">→</span>
              <span className="text-sm font-medium tracking-wide">{hoveredRoom?.name}</span>
              <span className="font-mono text-[11px] text-paper/60">{hoveredRoom ? `${roomArea(hoveredRoom).toFixed(1)} m²` : ""}</span>
              <span className="rounded-full bg-paper/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-paper/70">{hover?.f === "f1" ? "1F" : "2F"}</span>
            </motion.div>
          </div>
        </motion.div>

        {/* ------- 术语表 ------- */}
        <div className="mt-16 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-3">
          {GLOSSARY.map((g, i) => (
            <motion.div
              key={g.term}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              className="border-t border-line pt-4"
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-hand text-2xl text-ink">{g.term}</span>
                <span className="font-mono text-[10px] tracking-widest text-muted">0{i + 1}</span>
              </div>
              <div className="mt-1 text-sm font-medium text-ink-2">{g.meaning}</div>
              {g.note && <div className="mt-1 text-xs text-muted">{g.note}</div>}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ManuscriptSpread;

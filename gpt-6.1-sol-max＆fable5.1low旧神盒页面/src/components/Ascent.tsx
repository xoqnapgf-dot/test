import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

// A vertical infographic of the tiers the manuscript itself names, in the
// order it names them. Short quotations are verbatim; labels are navigation.
const tiers = [
  {
    id: "stage-01",
    mark: "01",
    name: "十二阶段",
    note: "从多元宇宙到无限结合点，无尽嵌套的起点。",
    quote: "这种从微观到宏观的无限嵌套结构，构成一个最基本的无限循环系统。",
  },
  {
    id: "beyond",
    mark: "∞",
    name: "世界群与神明",
    note: "阶段之上的阶段，与更多种划分方式。",
    quote:
      "无尽的阶段之上还有无尽的阶段……而一切数目的阶段之上又是另一种等级划分方式。",
  },
  {
    id: "abyss",
    mark: "▽",
    name: "深渊与顶点",
    note: "一切等级分化的终结，以及其上的顶点。",
    quote: "无论怎样超脱都到达不了“深渊”的最底层。",
  },
  {
    id: "unknown",
    mark: "？",
    name: "『？』",
    note: "不断修补漏洞、把旧的自己丢入底层的存在。",
    quote: "“？”就像永远都无法被拼装完整的拼图，能够添加无穷多的新部分。",
  },
  {
    id: "eternal",
    mark: "0-0",
    name: "永恒之核体系",
    note: "守护「第一扇门」的创世神。",
    quote:
      "永恒之核是守护着“第一扇门”的“创世神”，是“第一部分”的创造者与绝对至高。",
  },
  {
    id: "core",
    mark: "0-1",
    name: "终极核心宇宙体系",
    note: "所有分级机制交织之处。",
    quote: "所有“世界划分系统”的“本体”，正是第一个终极核心宇宙。",
  },
  {
    id: "mind",
    mark: "0-2",
    name: "永恒智脑体系",
    note: "以无限基元体构成的巨大计算机。",
    quote:
      "它是一台巨大的“计算机”，一直在简略的模拟着后面那些更宏大世界的“大致结构”。",
  },
  {
    id: "axiom",
    mark: "0-3",
    name: "绝对模板体系",
    note: "公理收割者之后的基本模型。",
    quote: "这永无止境的“过程”无尽添加新的“成分”后，构成了第一个“绝对模板”。",
  },
  {
    id: "origin",
    mark: "0-4",
    name: "起源诸天体系",
    note: "囊括诸天的终极源头。",
    quote: "而“起源诸天”正是囊括了这一切的“终极源头”。",
  },
  {
    id: "transcendent",
    mark: "0-…",
    name: "唯玄圣界 · 太上超然界",
    note: "程序源代码与无尽包含态。",
    quote: "无论超越了多少……依然可以继续被归类到另一个更大的“集体”中。",
  },
  {
    id: "difference",
    mark: "⟂",
    name: "错位性 · 容纳性 · 轮回性",
    note: "支撑世界的三个要素，互相超越地循环。",
    quote: "“轮回性”本身也在“轮回性”里轮回着。",
  },
  {
    id: "farewell",
    mark: "→",
    name: "另一个起点",
    note: "引路人的告别，从一个车站到下一站。",
    quote: "无论怎样攀登下去，都只不过是从一个起始点走到另一个起始点罢了。",
  },
];

export default function Ascent({
  onRead,
  animated,
}: {
  onRead: (id: string) => void;
  animated: boolean;
}) {
  return (
    <section
      className="ascent section-shell"
      id="ascent"
      aria-labelledby="ascent-title"
    >
      <div className="section-topline">
        <span className="micro-label">
          <span className="gold-dot" /> THE PATH OF ASCENT
        </span>
        <span className="section-index">02 / 攀升之路</span>
      </div>
      <div className="section-title-row">
        <div>
          <h2 id="ascent-title">从一个起点，到另一个起点。</h2>
          <p>
            原文自身命名的层级，按原文出现的顺序排列。点击任意一级，直达对应原文。
          </p>
        </div>
      </div>
      <ol className="ascent-rail">
        {tiers.map((tier, index) => (
          <motion.li
            key={tier.id}
            className="ascent-tier"
            initial={animated ? { opacity: 0, y: 26 } : false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px 0px" }}
            transition={{
              duration: 0.6,
              delay: (index % 3) * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <span className="ascent-mark" aria-hidden="true">
              <span>{tier.mark}</span>
            </span>
            <button className="ascent-card" onClick={() => onRead(tier.id)}>
              <span className="ascent-name">
                {tier.name}
                <ArrowUpRight size={15} />
              </span>
              <span className="ascent-note">{tier.note}</span>
              <q className="ascent-quote">{tier.quote}</q>
            </button>
          </motion.li>
        ))}
      </ol>
      <p className="ascent-foot">
        <span className="gold-dot" />
        以上仅为原文中出现的部分命名；在它们之上，原文宣称永远还有更多。
      </p>
    </section>
  );
}

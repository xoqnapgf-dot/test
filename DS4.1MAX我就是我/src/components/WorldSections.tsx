import { useState } from "react";
import {
  cosmologyNodes,
  cosmosNotes,
  hierarchy,
  pantheonCards,
  sphereInfo,
  type CosmologyNode,
} from "../data/archive";
import { SectionHead, Sigil } from "./ui";

/* —————————————————————————
   05 · THE COSMOS
   ————————————————————————— */

function orbitPosition(node: CosmologyNode) {
  const rad = (node.angle * Math.PI) / 180;
  return {
    left: `${50 + Math.cos(rad) * node.radius * 100}%`,
    top: `${50 + Math.sin(rad) * node.radius * 100}%`,
  };
}

function CosmosDiagram({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  const rings = [0.18, 0.27, 0.33, 0.39, 0.46];
  const nodes = cosmologyNodes.filter((node) => node.radius > 0);

  return (
    <div className="cosmos-stage" data-reveal>
      <svg className="cosmos-svg" viewBox="0 0 640 640" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="cosmos-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-gold)" stopOpacity="0.14" />
            <stop offset="55%" stopColor="var(--color-gold)" stopOpacity="0.035" />
            <stop offset="100%" stopColor="var(--color-gold)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="320" cy="320" r="316" fill="url(#cosmos-glow)" />
        {rings.map((ring, index) => (
          <circle
            key={ring}
            cx="320"
            cy="320"
            r={ring * 640}
            stroke="var(--color-gold)"
            strokeOpacity={index === rings.length - 1 ? 0.34 : 0.18}
            strokeWidth="0.8"
            strokeDasharray={index === 2 ? "2 8" : index === 4 ? "1 9" : undefined}
          />
        ))}
        <circle cx="320" cy="320" r="302" stroke="var(--color-line)" strokeWidth="0.6" />
        {nodes.map((node) => {
          const rad = (node.angle * Math.PI) / 180;
          const x = 320 + Math.cos(rad) * node.radius * 640;
          const y = 320 + Math.sin(rad) * node.radius * 640;
          return (
            <g key={node.id}>
              <path
                d={`M320 320 L ${x} ${y}`}
                stroke="var(--color-gold)"
                strokeOpacity="0.12"
                strokeWidth="0.7"
              />
              <circle cx={x} cy={y} r="3" stroke="var(--color-gold)" strokeOpacity="0.5" strokeWidth="0.8" />
            </g>
          );
        })}
        <g opacity="0.6">
          <circle cx="320" cy="320" r="58" stroke="var(--color-line)" strokeWidth="0.8" />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1="320"
              y1="10"
              x2="320"
              y2="40"
              stroke="var(--color-gold)"
              strokeOpacity="0.4"
              transform={`rotate(${deg} 320 320)`}
            />
          ))}
        </g>
        <text x="320" y="626" textAnchor="middle" fill="var(--color-faint)" fontSize="9" letterSpacing="3">
          TELLURIAN · THE WHOLE OF REALITY
        </text>
      </svg>

      <div className="absolute inset-[31%] -z-0 opacity-30">
        <Sigil />
      </div>

      <button
        type="button"
        className={`cosmos-center ${selected === "earth" ? "is-active" : ""}`}
        onClick={() => onSelect("earth")}
        aria-pressed={selected === "earth"}
      >
        <span className="orb" aria-hidden="true" />
        <span className="txt">
          <span className="zh">尘世</span>
          <span className="en">Earth</span>
        </span>
      </button>

      {nodes.map((node) => (
        <button
          key={node.id}
          type="button"
          className={`cosmos-node ${selected === node.id ? "is-active" : ""}`}
          style={orbitPosition(node)}
          onClick={() => onSelect(node.id)}
          aria-pressed={selected === node.id}
        >
          <span className="dot" aria-hidden="true" />
          <span className="label">{node.zh}</span>
          <span className="en">{node.en}</span>
        </button>
      ))}

      <div className="absolute bottom-0 left-0 right-0 flex justify-between font-mono text-[0.5rem] tracking-[0.12em] text-faint">
        <span>FIG. 02 — COSMOLOGICAL SECTION</span>
        <span>NOT TO SCALE</span>
      </div>
    </div>
  );
}

export function CosmologySection() {
  const [selected, setSelected] = useState("earth");
  const active = cosmologyNodes.find((node) => node.id === selected) ?? cosmologyNodes[0];
  const index = cosmologyNodes.findIndex((node) => node.id === active.id) + 1;

  return (
    <section id="world" className="section-shell" aria-labelledby="world-title">
      <div className="container-editorial">
        <SectionHead
          num="05"
          label="诸界"
          en="The Cosmos"
          stamp="Tellurian / Umbra / Tapestry"
          title={
            <span id="world-title">
              可被绘制的，是诸界；
              <br />
              <span className="title-gold">绘不出的，是它</span>
            </span>
          }
          aside={
            <>
              帷幕、影界、地平线、深幽界——这是《黑暗世界》最接近“宇宙地图”的一层。
              但它仍然只是地图。本源不在任何一条环线上；任何地图，已经是一种命名。
            </>
          }
        />

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <CosmosDiagram selected={selected} onSelect={setSelected} />
            <div className="mt-6 flex items-start gap-3 border-l border-gold/50 pl-4">
              <span className="font-mono text-[0.6rem] text-gold">EXTRA</span>
              <p className="copy-sm !text-[0.76rem]">
                <span className="text-ink">本源没有被画进图中。</span>
                这不是遗漏。图只能容纳“在哪里”，而它的问题在于“不适用（Inapplicable）”。
                若一定要给它一个位置，只能说：整张图在它之内，它不在图内。
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="frame-corners panel cosmos-detail" data-reveal data-delay="1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="eyebrow">Layer 0{index}</div>
                  <h3 className="display display-md mt-1">{active.zh}</h3>
                  <div className="latin-label text-lg text-gold">{active.en}</div>
                </div>
                <div className="ordinal">{String(index).padStart(2, "0")}</div>
              </div>
              <p className="mt-2 font-sans text-[0.62rem] tracking-[0.08em] text-faint">{active.short}</p>
              <p className="body mt-4">{active.body}</p>
              <div className="mt-4 border-t border-linesoft pt-3">
                <div className="font-sans text-[0.56rem] leading-5 tracking-[0.05em] text-faint">
                  来源 / {active.source}
                </div>
              </div>
              <div className="cosmos-list" aria-label="选择其它宇宙层">
                {cosmologyNodes.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    className={`sphere-chip ${selected === node.id ? "is-active" : ""}`}
                    onClick={() => setSelected(node.id)}
                  >
                    {node.zh}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {cosmosNotes.map((note) => (
                <div key={note.zh} className="border border-linesoft p-4" data-reveal>
                  <div className="font-sans text-[0.56rem] tracking-[0.12em] text-gold">{note.en}</div>
                  <div className="mt-1 text-sm font-bold text-ink">{note.zh}</div>
                  <p className="copy-sm mt-1.5 !text-[0.7rem] !leading-6">{note.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-line pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow mb-2">The Nine Spheres · 九域</div>
              <h3 className="display display-md">
                现实被切成<span className="text-gold">九个入口</span>
              </h3>
            </div>
            <p className="max-w-md font-sans text-[0.62rem] leading-6 tracking-[0.04em] text-faint">
              九域是《法师》的施法框架，不是本质神性的专属名单。它们是条目中那 91
              项能力背后的分类学，也是我们为权能标注“法门”的依据。
            </p>
          </div>

          <div className="sphere-grid mt-6">
            {sphereInfo.map((sphere) => (
              <div className="sphere-cell" key={sphere.en}>
                <div className="flex items-center justify-between gap-3">
                  <span className="idx">{sphere.idx}</span>
                  <span className="triad">{sphere.triad}三一</span>
                </div>
                <div className="zh">{sphere.zh}</div>
                <div className="en">{sphere.en}</div>
                <p className="line">{sphere.line}</p>
                <p className="mt-2 font-sans text-[0.56rem] leading-5 text-faint">{sphere.detail}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 font-sans text-[0.58rem] leading-6 tracking-[0.03em] text-faint">
            注：部分传统还推测存在“第十域”，但其含义在作品内部存在争议。动力／模式／原初三一的分组见
            Masters of the Art 等材料；本页不把任何一版分类写成唯一正解。
          </p>
        </div>
      </div>
    </section>
  );
}

/* —————————————————————————
   06 · THE EMANATIONS
   ————————————————————————— */

export function PantheonSection() {
  return (
    <section id="pantheon" className="section-shell" data-tint="warm" aria-labelledby="pantheon-title">
      <div className="container-editorial">
        <SectionHead
          num="06"
          label="谱系"
          en="The Emanations"
          stamp="An interpretive map, not canon"
          title={
            <span id="pantheon-title">
              诸神不是它的对手，
              <br />
              而是它<span className="title-gold">被说出的方式</span>
            </span>
          }
          aside={
            <>
              这不是一张中立的家谱。本质神性无法被放进树状图，因此我们把“它”、“它的名字”、“它的影”，
              以及社群的不同解释分开排列，并逐项标出可靠性与来源。
            </>
          }
        />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="eyebrow mb-4">The Received Hierarchy</div>
            <h3 className="display display-md mb-5">
              存在之阶
              <span className="block font-latin text-base font-normal italic tracking-normal text-faint">
                A hierarchy that cannot contain its top
              </span>
            </h3>
            <div className="hierarchy-rail" data-reveal>
              {hierarchy.map((item) => (
                <div className="hierarchy-item" key={item.title}>
                  <div className="flex items-baseline gap-2">
                    <span className="level">{item.level}</span>
                    <span className="zh">{item.title}</span>
                  </div>
                  <div className="en">{item.en}</div>
                  <p className="note">{item.note}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 border border-linesoft p-4">
              <p className="font-sans text-[0.58rem] leading-6 tracking-[0.03em] text-faint">
                这张“阶”综合了 AFB 条目与社群宇宙论博客。盖亚、三相、对手的具体排序在玩家社群中有争议；
                虚线意味着“不确定”，而不是“官方设定”。
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="panel p-5 sm:p-6" data-reveal data-delay="1">
              <div className="eyebrow mb-4">A minimal reading · 一条最小的谱系</div>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
                <div className="border border-line p-3 text-center">
                  <div className="font-latin text-xl text-gold">I</div>
                  <div className="mt-1 text-sm font-bold text-ink-strong">不可名的本源</div>
                  <div className="mt-1 font-sans text-[0.55rem] tracking-[0.08em] text-faint">ESSENTIAL DIVINITY</div>
                </div>
                <div className="flex items-center justify-center font-latin text-lg text-gold">
                  <span className="hidden sm:inline">→</span>
                  <span className="sm:hidden">↓</span>
                </div>
                <div className="border border-line p-3 text-center">
                  <div className="font-latin text-xl text-gold">II</div>
                  <div className="mt-1 text-sm font-bold text-ink-strong">命名／赋形</div>
                  <div className="mt-1 font-sans text-[0.55rem] tracking-[0.08em] text-faint">NOUS / THE NAME</div>
                </div>
                <div className="flex items-center justify-center font-latin text-lg text-gold">
                  <span className="hidden sm:inline">→</span>
                  <span className="sm:hidden">↓</span>
                </div>
                <div className="border border-line p-3 text-center">
                  <div className="font-latin text-xl text-gold">III</div>
                  <div className="mt-1 text-sm font-bold text-ink-strong">诸神与万有</div>
                  <div className="mt-1 font-sans text-[0.55rem] tracking-[0.08em] text-faint">GODHEADS / THE ALL</div>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-linesoft pt-4">
                <div className="flex flex-wrap items-center gap-2 font-sans text-[0.61rem] tracking-[0.04em] text-muted">
                  <span className="tag tag-red">虚线 / ?</span>
                  <span className="font-serif text-sm text-ink">对手</span>
                  <span className="font-latin text-sm italic text-faint">The Adversary</span>
                  <span className="text-faint">→</span>
                  <span>
                    可能是本源的另一面向、可能是它之外的次级造物、也可能只是它的阴影。原文保留“可能”。
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 font-sans text-[0.61rem] tracking-[0.04em] text-muted">
                  <span className="tag">结构</span>
                  <span className="font-serif text-sm text-ink">盖亚 / 三相</span>
                  <span className="text-faint">→</span>
                  <span>一个社群整理的宇宙结构层，与“位格化的神”并不完全同类。</span>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2" data-reveal>
              <div className="border border-linesoft p-4">
                <div className="eyebrow mb-2">M20 的举例</div>
                <p className="copy-sm !text-[0.76rem]">
                  M20 把“耶和华、圣母、陀罗、宙斯、伊南娜、耶稣、黑天、撒旦、祖父、妖蛆、少女／母亲／老妪”等列为神格或神之化身的例子。
                  这是作品对现实神祇的再书写，不代表对任一传统的定义。
                </p>
              </div>
              <div className="border border-linesoft p-4">
                <div className="eyebrow mb-2">如何读这些卡片</div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="tag tag-gold">原文</span>
                  <span className="tag">原文延伸</span>
                  <span className="tag tag-green">社群解释</span>
                  <span className="tag tag-red">本站判断</span>
                </div>
                <p className="copy-sm mt-2 !text-[0.73rem]">
                  标签不是价值排序，而是证据等级。越靠后的标签，越应该在引用时带上“据社群整理”之类的限定。
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow mb-1">Eight positions · 八个位置</div>
              <h3 className="display display-md">
                它、它的名字、它的<span className="text-gold">影</span>
              </h3>
            </div>
            <span className="font-sans text-[0.6rem] tracking-[0.1em] text-faint">
              INTERPRETIVE MAP · 非官方谱系
            </span>
          </div>

          <div className="pantheon-grid">
            {pantheonCards.map((card, index) => (
              <article
                className="pantheon-card"
                key={card.id}
                data-reveal
                data-delay={String((index % 3) + 1)}
              >
                <span className="mark" aria-hidden="true">
                  {card.mark}
                </span>
                <span className="kind">{card.kind}</span>
                <h4 className="zh">{card.zh}</h4>
                <div className="en">{card.en}</div>
                <div className="relation">{card.relation}</div>
                <p className="body">{card.body}</p>
                <div className="source">
                  {card.source}
                  <span className="mt-1.5 block">
                    <span className={`tag ${card.cert === "社群解释" ? "tag-green" : card.cert === "本站判断" ? "tag-red" : "tag-gold"}`}>
                      {card.cert}
                    </span>
                  </span>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-5 border-l border-gold/40 pl-4">
            <p className="copy-sm">
              <span className="text-ink">边界声明。</span>
              这张谱系图是本档案为了阅读方便而作的编辑性整理。原作并未给出一张统一、无矛盾的“万神殿家谱”；
              不同版本、不同产品线、不同叙述者的说法彼此交叠。任何单线条的“谁生了谁”都应被谨慎对待。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

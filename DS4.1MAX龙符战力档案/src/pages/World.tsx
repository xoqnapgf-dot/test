import { useEffect, useState } from "react";
import {
  baseStrengthEvidence,
  creationPaths,
  grandWorldRanks,
  infiniteCases,
  worldLevels,
  worldPrinciples,
  type WorldLevel,
} from "../data/content";
import { cn } from "../utils/cn";
import { Icon } from "../components/Icon";
import {
  ArrowLink,
  ConfidenceBadge,
  Divider,
  JumpTag,
  Eyebrow,
  InfoNote,
  PageHeader,
  SectionHeading,
  Tag,
} from "../components/ui";
import { WorldChain } from "../components/visuals";
import { ArtifactEmblem } from "../components/loreArt";
import { CosmologyDiagram } from "../components/loreArt";
import { VisualFigure } from "../components/enhance";
import { matchesFilter, useEvidenceFilter } from "../lib/context";

function LevelDetail({ level }: { level: WorldLevel }) {
  return (
    <div className="surface relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-gold/[0.06]" />
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-gold/[0.09]" />
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-25" />
      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="micro-label !text-gold/80">{level.en}</span>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="numeral text-[34px] leading-none text-gold/55">{level.numeral}</span>
              <h3 className="display-title text-[27px] text-parchment">{level.name}</h3>
            </div>
          </div>
          <ConfidenceBadge value={level.confidence} />
        </div>

        <div className="mt-6 border-y border-line py-4">
          <p className="text-[10px] tracking-[0.12em] text-faint">与下层的距离</p>
          <p className={cn("mt-1.5 text-[17px] leading-[1.6]", level.isBreak ? "text-cinnabar-2" : "text-parchment")}>
            {level.relation}
          </p>
          {level.isBreak && (
            <p className="mt-2 inline-flex items-center gap-2 border border-cinnabar/30 bg-cinnabar/[0.07] px-2 py-1 text-[10px] text-cinnabar-2">
              <Icon name="alert" size={11} /> 此层不能通过倍数累加抵达
            </p>
          )}
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-[9px] tracking-[0.12em] text-faint">累计尺度</dt>
            <dd className="mt-1.5 text-[12.5px] leading-[1.8] text-parchment-2">{level.cumulative}</dd>
          </div>
          <div>
            <dt className="text-[9px] tracking-[0.12em] text-faint">造物条件</dt>
            <dd className="mt-1.5 text-[12.5px] leading-[1.8] text-parchment-2">{level.creation}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[9px] tracking-[0.12em] text-faint">章节 / 信源</dt>
            <dd className="mt-1.5 text-[12px] leading-[1.8] text-parchment-3">{level.chapter}</dd>
          </div>
        </dl>

        <div className="mt-5 border-t border-line pt-4">
          <div className="mb-1.5 flex items-center gap-2">
            <Icon name="book" size={12} className="text-gold/70" />
            <span className="text-[10px] tracking-[0.1em] text-gold/85">结构注记</span>
          </div>
          <p className="text-[12px] leading-[1.95] text-parchment-3">{level.note}</p>
        </div>
      </div>
    </div>
  );
}

export function WorldPage({ query }: { query: Record<string, string> }) {
  const { mode, setMode } = useEvidenceFilter();
  const initialLevel = worldLevels.some((level) => level.id === query.level) ? query.level : "dust";
  const [selectedId, setSelectedId] = useState(initialLevel);
  const selected = worldLevels.find((level) => level.id === selectedId) ?? worldLevels[0];

  useEffect(() => {
    if (query.level && worldLevels.some((level) => level.id === query.level)) {
      setSelectedId(query.level);
    }
  }, [query.level]);

  return (
    <div className="page-wrap pb-16">
      <PageHeader
        index="01"
        en="COSMOLOGY"
        title="世界结构"
        description="先钉住尺子，再谈战力。从微尘到天界，从可造世界到“真正无限”的候选，这一页只回答一个问题：这套世界的尺度，究竟哪里能够相乘，哪里必须停下。"
        meta={
          <>
            <JumpTag href="#/world?section=base" tone="gold">世界基础强度 ×1.0</JumpTag>
            <JumpTag href="#/world?section=ladder">微尘 → 中千 ×10⁶</JumpTag>
            <JumpTag href="#/world?section=ladder" tone="cinnabar">大千 = 断层</JumpTag>
            <JumpTag href="#/world?section=infinite" tone="slate">唯一真无限候选 · 存疑</JumpTag>
          </>
        }
        aside={
          <div className="grid w-full max-w-[300px] grid-cols-2 gap-2 md:w-[260px]">
            <div className="border border-line bg-ink-900/50 p-3.5">
              <p className="numeral text-[26px] leading-none text-gold-2">×1.0</p>
              <p className="mt-1.5 text-[9px] tracking-[0.06em] text-faint">凡俗层级 / 现实</p>
            </div>
            <div className="border border-line bg-ink-900/50 p-3.5">
              <p className="numeral text-[26px] leading-none text-parchment">10⁶</p>
              <p className="mt-1.5 text-[9px] tracking-[0.06em] text-faint">微尘 → 中千</p>
            </div>
            <div className="col-span-2 border border-cinnabar/25 bg-cinnabar/[0.045] p-3.5">
              <p className="text-[11px] leading-[1.7] text-parchment-3">
                <span className="text-cinnabar-2">注意：</span>中千 → 大千不是再乘 1,000。大千只能由混沌大爆炸自然产生。
              </p>
            </div>
          </div>
        }
      />

      {/* BASE STRENGTH */}
      <section id="base" className="scroll-mt-24 py-10 md:py-14">
        <SectionHeading
          index="01 / A"
          en="THE GROUND FLOOR"
          title="《龙符》的凡俗，先等同于现实"
          description="这是整份定级工作里最干净的一个结论。若这一层没有被玄幻化，后面的道境、不朽与世界倍率才可以直接套用现实材质数据库。"
        />

        <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="surface relative flex flex-col justify-between overflow-hidden p-6 md:p-8">
            <div className="absolute inset-0 grid-lines opacity-25" />
            <div className="relative">
              <Eyebrow noRule>BASE WORLD STRENGTH</Eyebrow>
              <div className="mt-5 flex items-end gap-3">
                <span className="numeral text-[72px] leading-[0.85] text-gold-2">×1.0</span>
                <span className="pb-1 text-[10px] leading-5 text-faint">现实世界基准<br />无需换算</span>
              </div>
              <h3 className="mt-5 text-[18px] leading-[1.6] text-parchment">凡境武者也仍遵循现实物理。</h3>
              <p className="mt-3 text-[12px] leading-[1.95] text-parchment-3">
                “缚鸡之力”不是谦辞，是原文对初窥门径阶段古尘沙的客观描述。常规兵刃要在第三变铜皮铁骨才被免疫，这反过来证明：兵刃与肉身在此之前都按现实规则运作。
              </p>
            </div>
            <div className="relative mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <ConfidenceBadge value="confirmed" />
              <Tag tone="slate">第2章 · 缚鸡之力</Tag>
              <Tag tone="slate">第2章 · 三十六变纲要</Tag>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {baseStrengthEvidence.map((item) => (
              <article key={item.title} className="surface-soft flex flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[12px] tracking-[0.04em] text-parchment">{item.title}</p>
                  <ConfidenceBadge value={item.tone} compact />
                </div>
                <p className="mt-1.5 text-[9px] tracking-[0.06em] text-gold/65">{item.chapter}</p>
                <p className="mt-3 flex-1 text-[11.5px] leading-[1.9] text-parchment-3">{item.text}</p>
              </article>
            ))}
          </div>
        </div>

        <InfoNote value="inferred" title="一致性检验，不是决定性证据" className="mt-4">
          凡境二重一掌击断碗口粗小树，按现实木材冲击断裂功估算约 101–1131 J，落在强人类到超人类区间附近。
          它只用于交叉核对，约束力弱于“公鸡抓伤”与“三变才刀枪不入”两个锚点；碗口直径取 8–12 cm，浮动约一个数量级。
        </InfoNote>
      </section>

      {/* LADDER */}
      <section id="ladder" className="border-t border-line py-10 md:py-14">
        <SectionHeading
          index="01 / B"
          en="THE LADDER"
          title="七级世界，三道断层"
          description="把世界结构想成楼梯会误导你：前三级之间可以严格乘以 1,000；到了大千、天元与天界，换成质变、自然产生与唯一性。点击任意层级，查看它的尺度关系与造物条件。"
          action={<ArrowLink href="#infinite">有限 / 无限判定 →</ArrowLink>}
        />

        <div className="surface mb-5 px-5 py-6 sm:px-7">
          <WorldChain />
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.04fr_0.96fr]">
          <div className="surface relative overflow-hidden p-5 sm:p-6">
            <div className="pointer-events-none absolute inset-0 grid-lines opacity-25" />
            <div className="relative mb-3 flex items-center justify-between">
              <span className="micro-label">COSMOLOGICAL SECTION</span>
              <span className="text-[9px] text-faint">点击圆环切换层级</span>
            </div>
            <div className="relative grid gap-4 sm:grid-cols-[minmax(0,1fr)_158px] sm:items-center">
              <CosmologyDiagram levels={worldLevels} selected={selected.id} onSelect={setSelectedId} />
              <div className="flex flex-col gap-1">
                {worldLevels.map((level) => {
                  const active = selected.id === level.id;
                  return (
                    <button
                      key={level.id}
                      onClick={() => setSelectedId(level.id)}
                      className={cn(
                        "group flex items-center gap-2 border px-2.5 py-2 text-left transition-all",
                        active ? "border-gold/45 bg-gold/[0.075]" : "border-transparent hover:border-line hover:bg-parchment/[0.02]"
                      )}
                    >
                      <span className={cn("numeral text-[9px]", active ? "text-gold" : "text-faint")}>{level.numeral}</span>
                      <span className={cn("min-w-0 flex-1 truncate text-[11px]", active ? "text-parchment" : "text-parchment-3")}>{level.name}</span>
                      {level.isBreak && <span className="h-1 w-1 shrink-0 rotate-45 bg-cinnabar" />}
                      {level.isTop && <span className="h-1 w-1 shrink-0 rounded-full bg-gold" />}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="relative mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-[8.5px] text-faint">
              <span className="flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-gold" />可乘倍率</span>
              <span className="flex items-center gap-1.5"><span className="h-1 w-1 rotate-45 bg-cinnabar" />断层 / 质变</span>
              <span className="ml-auto hidden sm:inline">截面非等比 · 不按真实体积绘制</span>
            </div>
          </div>
          <LevelDetail level={selected} />
        </div>
      </section>

      <section className="pb-2">
        <div className="grid gap-3 md:grid-cols-12">
          <VisualFigure
            src="images/star-map.jpg"
            alt="嵌套世界与星辰运行的古代星图概念图"
            index="MAP · 世界阶梯"
            aspect="aspect-[16/9] md:aspect-[16/8]"
            className="md:col-span-8"
            caption="世界不是一层平面：微尘、小千、中千可以乘；再往上，必须换一把尺。图像为原创概念图。"
          />
          <div className="md:col-span-4">
            <VisualFigure
              src="images/heavenly-court.jpg"
              alt="金门与星河之上的天界宫廷概念图"
              index="PLATE · 天界"
              aspect="aspect-[16/9] md:aspect-[16/9]"
              caption="天界是质变，不是体积更大的大千。"
            />
            <div className="mt-3 border border-gold/20 bg-gold/[0.035] px-3.5 py-3 text-[10px] leading-[1.8] text-parchment-3">
              <span className="text-gold-2">读图提示：</span>
              图像只表达层级意象，不按真实体积等比绘制，也不构成尺度数据。
            </div>
          </div>
        </div>
      </section>

      {/* INFINITE */}
      <section id="infinite" className="scroll-mt-24 border-t border-line py-10 md:py-14">
        <SectionHeading
          index="01 / C"
          en="FINITE OR INFINITE"
          title="“无尽”是名字，不是数学结论"
          description="在这个作品里，旁白、角色台词与形容词的证据力完全不同。判定真无限，至少要有静态总量定调，并接受过“比大小、分割、计数”这类只对有限对象成立的操作。"
          action={<Tag tone="cinnabar">唯一真无限候选 · 待定</Tag>}
        />

        <div className="surface mb-4 overflow-hidden p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <Eyebrow noRule>FINITUDE METER</Eyebrow>
              <h3 className="mt-1.5 text-[15px] text-parchment">有限 → 未坐实 → 真无限候选</h3>
            </div>
            <span className="text-[9px] text-faint">越靠右，证据要求越高</span>
          </div>
          <div className="mt-5 grid grid-cols-3 border border-line">
            {[
              { title: "已判有限", tone: "jade" as const, items: "天界 · 时空乱流 · 大千 · 天道 · 宇宙分级", count: "其余全部对象" },
              { title: "未坐实 / 矛盾", tone: "cinnabar" as const, items: "混沌 · 人间界", count: "2 个悬置项" },
              { title: "完成态真 ℵ₀", tone: "slate" as const, items: "尚无对象通过", count: "0 个" },
            ].map((col, i) => (
              <div key={col.title} className={cn("relative p-4", i < 2 && "border-r border-line")}>
                <div className={cn("mb-3 h-1 w-full", col.tone === "jade" ? "bg-jade/45" : col.tone === "cinnabar" ? "bg-cinnabar/55" : "bg-ink-600")} />
                <p className={cn("text-[11.5px]", col.tone === "cinnabar" ? "text-cinnabar-2" : "text-parchment-2")}>{col.title}</p>
                <p className="mt-1.5 text-[9.5px] leading-[1.75] text-parchment-3">{col.items}</p>
                <p className="mt-2 text-[8.5px] tracking-[0.05em] text-faint">{col.count}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-start gap-2">
            <Icon name="alert" size={12} className="mt-0.5 shrink-0 text-cinnabar/70" />
            <p className="text-[10px] leading-[1.8] text-faint">
              人间界不是“待补”，而是结构性矛盾：它被描述为吞下混沌，却又被反复与天界、古尘沙比大小。两种叙述无法同时成立。
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {infiniteCases.filter((item) => matchesFilter(item.status, mode)).map((item, index) => (
            <article
              key={item.id}
              className={cn(
                "surface relative flex flex-col p-5",
                item.status === "disputed" && "border-cinnabar/25",
                index === 2 && "xl:col-span-1"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="numeral text-[9px] tracking-[0.1em] text-gold/55">CASE 0{index + 1}</span>
                  <h3 className="mt-1.5 text-[16px] text-parchment">{item.name}</h3>
                </div>
                <ConfidenceBadge value={item.status} compact />
              </div>
              <p
                className={cn(
                  "mt-3 border-l pl-3 text-[12px] leading-[1.7]",
                  item.status === "disputed" ? "border-cinnabar/55 text-cinnabar-2" : "border-jade/45 text-jade-2"
                )}
              >
                {item.verdict}
              </p>
              <ul className="mt-4 flex-1 space-y-2">
                {item.evidence.map((line) => (
                  <li key={line} className="flex gap-2 text-[11.5px] leading-[1.8] text-parchment-3">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rotate-45 bg-gold/55" />
                    {line}
                  </li>
                ))}
              </ul>
              {item.caution && (
                <p className="mt-4 border-t border-line pt-3 text-[10.5px] leading-[1.8] text-faint">
                  <span className="text-cinnabar-2/90">保留意见 / </span>
                  {item.caution}
                </p>
              )}
            </article>
          ))}
          {infiniteCases.filter((item) => matchesFilter(item.status, mode)).length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 border border-dashed border-line bg-ink-900/30 p-5 text-center">
              <p className="text-[11.5px] leading-7 text-faint">当前证据视角下没有可显示的有限 / 无限判定案例。</p>
              <button type="button" onClick={() => setMode("all")} className="chip !border-gold/45 !text-gold-2">显示全部证据</button>
            </div>
          )}
          <article className="border border-dashed border-line bg-ink-900/30 p-5">
            <div className="flex items-center gap-2 text-gold/75">
              <Icon name="scale" size={14} />
              <span className="text-[10px] tracking-[0.1em]">判定顺序：先完成态，后过程性</span>
            </div>
            <p className="mt-3 text-[11.5px] leading-[1.95] text-parchment-3">
              先问“有没有静态总量”，再问“有没有被量化、分割、比大小”。如果文本只提供持续扩张与不断生成的过程性语言，那么能被支持的是
              <span className="text-parchment"> 不可计算扩张率</span>，而不是完成态 ℵ₀。
            </p>
            <p className="mt-3 text-[10.5px] leading-[1.8] text-faint">
              这正是古尘沙终局与混沌候选被放在同一把尺子上的原因。
            </p>
          </article>
        </div>

        <div className="mt-4 surface p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Eyebrow noRule>FOUR NAMED SIGNALS</Eyebrow>
              <h3 className="mt-1.5 text-[15px] text-parchment">判定“真无限”时，本站实际在用哪些信号</h3>
            </div>
            <Tag tone="slate">完整定义不在本站展开</Tag>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { index: "01", title: "完成态 vs 过程性", text: "真无限需要静态总量的宣告；只有“不断扩张、不断生成”的过程语言，只能支持不可计算扩张率。" },
              { index: "02", title: "邻近量化悖论", text: "若一个号称无限的上位对象，产出物数量却被写成具体有限区间，这个“无限”就存在内部张力。" },
              { index: "03", title: "实体化悖论", text: "被比大小、被分割、被化成碎片，都是只对有限对象成立的操作；出现它们，就不能按数学无限处理。" },
              { index: "04", title: "算术组合悖论", text: "若干个个体的数值相加，与更高阈值之间的实际差距远小于数字差距，说明这不是线性数量刻度。" },
            ].map((signal) => (
              <div key={signal.index} className="border border-line bg-ink-850/40 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="numeral text-[10px] text-gold/55">{signal.index}</span>
                  <span className="h-1 w-1 rounded-full bg-gold/60" />
                </div>
                <p className="mt-2 text-[11px] text-parchment-2">{signal.title}</p>
                <p className="mt-1.5 text-[10px] leading-[1.8] text-parchment-3">{signal.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 border-t border-line pt-3 text-[9.5px] leading-[1.8] text-faint">
            底本引用的是“3.10.3 五信号”这一方法条目。这里只陈列在《龙符》材料上形成实际案例的四类信号；完整定义属于另一套方法论文档，不在此处逐年补写。
          </p>
        </div>
      </section>

      {/* CREATION */}
      <section id="creation" className="border-t border-line py-10 md:py-14">
        <SectionHeading
          index="01 / D"
          en="WORLD-MAKING"
          title="世界是怎么被造出来的？"
          description="同一句“创造世界”，可能是自然爆炸、神器持续产出，也可能是数千年势力协作。先确认来源，再决定套用哪一条强度参照。"
        />

        <div className="grid gap-4 md:grid-cols-3">
          {creationPaths.map((path, pathIndex) => (
            <article key={path.index} className="surface corner-frame relative flex flex-col overflow-hidden p-5 sm:p-6">
              <span className="pointer-events-none absolute -bottom-8 -right-8 hidden w-[130px] sm:block">
                <ArtifactEmblem glyph={pathIndex === 0 ? "界" : pathIndex === 1 ? "桑" : "造"} variant={pathIndex === 0 ? "gate" : pathIndex === 1 ? "tree" : "dragon"} tone={pathIndex === 0 ? "cinnabar" : pathIndex === 1 ? "jade" : "gold"} watermark />
              </span>
              <div className="relative z-10 flex items-center justify-between">
                <span className="font-latin text-[42px] leading-none text-gold/30">{path.index}</span>
                <Tag tone="gold">{path.tag}</Tag>
              </div>
              <h3 className="relative z-10 mt-4 text-[16px] text-parchment">{path.title}</h3>
              <p className="relative z-10 mt-3 flex-1 text-[11.5px] leading-[1.9] text-parchment-3">{path.description}</p>
              <div className="relative z-10 mt-4 flex items-start gap-2 border-t border-line pt-3 text-[10px] leading-[1.7] text-faint">
                <Icon name="alert" size={11} className="mt-0.5 shrink-0 text-cinnabar/70" />
                {path.limit}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14px] text-parchment">大千世界内部，还有第二层级别</h3>
              <ConfidenceBadge value="supplement" compact />
            </div>
            <p className="mt-2 text-[10.5px] leading-[1.8] text-faint">
              以下层级来自公开摘录，底本的主判定链并未逐项量化。它们说明“大千”不是均质平面，但不直接改变主阶梯。
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="lore-table min-w-[420px]">
                <thead>
                  <tr>
                    <th>层级</th>
                    <th>代表</th>
                    <th>结构注释</th>
                  </tr>
                </thead>
                <tbody>
                  {grandWorldRanks.map((rank) => (
                    <tr key={rank.tier}>
                      <td className="whitespace-nowrap !text-parchment-2">{rank.tier}</td>
                      <td>{rank.examples}</td>
                      <td>{rank.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-1">
            {worldPrinciples.map((principle, index) => (
              <div key={principle.title} className="flex gap-4 border border-line bg-ink-900/40 p-4">
                <span className="numeral shrink-0 pt-0.5 text-[10px] text-gold/60">0{index + 1}</span>
                <div>
                  <p className="text-[12.5px] text-parchment">{principle.title}</p>
                  <p className="mt-1.5 text-[11px] leading-[1.8] text-parchment-3">{principle.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <InfoNote title="待补第 1 条：微尘世界的底部尺寸" className="mt-4">
          目前只知道部分微尘世界内“有许多星球”“浩瀚星空”。这允许恒星系级到星系级的跨度，但对一条以微尘为基本单位的倍数链来说，起点仍然太宽。
          在拿到更硬的尺度锚点之前，任何把整条世界阶梯换算成绝对光年或焦耳的做法，都只能算推测。
        </InfoNote>
      </section>

      <Divider label="世界之上，是修行者" className="my-2" />
      <section className="mt-8 flex flex-col items-start justify-between gap-5 border border-gold/20 bg-ink-900/60 p-6 sm:flex-row sm:items-center sm:p-7">
        <div>
          <Eyebrow>NEXT · CULTIVATION</Eyebrow>
          <h2 className="mt-2 display-title text-[23px] text-parchment">世界有断层，修行也有分水岭。</h2>
          <p className="mt-2 max-w-lg text-[11.5px] leading-[1.9] text-parchment-3">
            从凡境四重到三十六变，再到天尊、天元、天道与不朽十层。下一章，我们把所有编号一次展开。
          </p>
        </div>
        <a href="#/cultivation" className="btn-primary shrink-0">
          展开修行体系 <Icon name="arrow-right" size={14} />
        </a>
      </section>
    </div>
  );
}

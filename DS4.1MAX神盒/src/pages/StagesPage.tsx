import { useMemo, useState } from "react";
import { PageMasthead } from "../components/Chrome";
import { ArrowRight, ArrowUpRight, ChevronRight, Layers, Route } from "../components/Icons";
import { SectionIntro } from "../components/Ornaments";
import { sourceStats } from "../data/archive";
import { stageGroups, stages, getGroup, type StageGroupId } from "../data/stages";

const groupImages: Record<StageGroupId, string> = {
  cosmos: "#0c110d",
  number: "#0d100c",
  strata: "#0b0f10",
  formless: "#100d0d",
};

export function StagesPage() {
  const [filter, setFilter] = useState<StageGroupId | "all">("all");
  const visibleStages = useMemo(
    () => (filter === "all" ? stages : stages.filter((stage) => stage.group === filter)),
    [filter]
  );

  return (
    <div className="page-enter">
      <PageMasthead
        kicker="THE TWELVE STAGES / 十二阶段"
        index="INDEX I — XII"
        title={
          <>
            十二层，
            <br />
            与层之上的层。
          </>
        }
        description={
          <>
            这是原文为自己选择的路标，而不是世界的最终分级。每一阶段都以一种新的方式扩张“无限”：
            从宇宙的嵌套，到数学的运算，再到语言、想象与叙事本身。阶段可以计数，阶段之外不能。
          </>
        }
        meta={
          <div className="grid grid-cols-2 gap-6 border border-[var(--line)] px-5 py-5 sm:px-6 lg:min-w-[290px]">
            <div>
              <p className="eyebrow">SPAN</p>
              <p className="font-serif-cn mt-2 text-[1.5rem] text-[var(--paper)]">I — XII</p>
            </div>
            <div>
              <p className="eyebrow">SOURCE</p>
              <p className="font-serif-cn mt-2 text-[0.95rem] text-[var(--paper)]">{sourceStats.chars.toLocaleString("zh-CN")} 字</p>
            </div>
            <div>
              <p className="eyebrow">GROUPS</p>
              <p className="font-serif-cn mt-2 text-[0.95rem] text-[var(--paper)]">4 卷 · 12 阶</p>
            </div>
            <div>
              <p className="eyebrow">STATUS</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-[0.64rem] text-[var(--jade)]">
                <span className="h-1 w-1 rounded-full bg-[var(--jade)]" />
                全数收录
              </p>
            </div>
          </div>
        }
      >
        <div className="mt-8 flex flex-wrap gap-2">
          <button
            type="button"
            className="chip"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            全部阶段
            <span className="text-[0.6rem] opacity-60">12</span>
          </button>
          {stageGroups.map((group) => (
            <button
              key={group.id}
              type="button"
              className="chip"
              aria-pressed={filter === group.id}
              onClick={() => setFilter(group.id)}
            >
              <span className="h-1 w-1 rounded-full" style={{ backgroundColor: group.color }} />
              {group.label}
              <span className="text-[0.6rem] opacity-60">{group.range}</span>
            </button>
          ))}
        </div>
      </PageMasthead>

      <main>
        <section className="border-b border-[var(--line)] py-12 sm:py-16">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:gap-20">
              <div>
                <span className="eyebrow">HOW TO READ / 阅读方法</span>
                <h2 className="font-serif-cn mt-4 text-[1.45rem] leading-[1.75] text-[var(--paper)]">
                  把“更大”当作动词，
                  <br />
                  而不是形容词。
                </h2>
              </div>
              <div className="grid gap-6 sm:grid-cols-3">
                {[
                  ["A", "阅读摘要", "先了解这一阶新增了什么结构，不必一开始就记住所有术语。"],
                  ["B", "回到原文", "每页都可展开本阶段全文，或跳到原典库查看完整上下文。"],
                  ["C", "留意转折", "原文章节末尾常会取消章节开头建立的高度，转折处往往最关键。"],
                ].map(([no, title, text]) => (
                  <div key={no}>
                    <span className="font-serif-cn text-[0.62rem] text-[var(--jade)]">{no}</span>
                    <h3 className="font-serif-cn mt-2 text-[0.92rem] text-[var(--paper)]">{title}</h3>
                    <p className="mt-2 text-[0.71rem] leading-[1.85] text-[var(--muted)]">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visibleStages.map((stage, index) => {
                const group = getGroup(stage.group);
                return (
                  <a
                    key={stage.id}
                    href={`#/stages/${stage.id}`}
                    className="group relative flex min-h-[310px] flex-col justify-between overflow-hidden border border-[var(--line)] p-6 transition-colors duration-500 hover:border-[rgba(167,188,172,0.42)] sm:p-7"
                    style={{
                      background: `linear-gradient(155deg, ${groupImages[stage.group]} 0%, #090d0a 70%)`,
                    }}
                  >
                    <div
                      className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border opacity-0 transition-all duration-700 group-hover:scale-110 group-hover:opacity-100"
                      style={{ borderColor: group.color }}
                    />
                    <div
                      className="pointer-events-none absolute right-6 top-6 h-px w-16 origin-right transition-transform duration-500 group-hover:scale-x-75"
                      style={{ backgroundColor: group.color, opacity: 0.35 }}
                    />
                    <div className="relative flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-serif-cn text-[1.8rem] leading-none text-[rgba(233,230,219,0.2)] transition-colors duration-300 group-hover:text-[rgba(233,230,219,0.36)]">
                          {stage.index}
                        </span>
                        <span className="h-8 w-px bg-[var(--line)]" />
                        <div>
                          <p className="text-[0.52rem] tracking-[0.16em] text-[var(--muted-2)]">{group.en}</p>
                          <p className="mt-1 text-[0.63rem]" style={{ color: group.color }}>
                            {stage.scale}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-[var(--muted-2)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--paper)]"
                      />
                    </div>

                    <div className="relative mt-10">
                      <h2 className="font-serif-cn text-[1.55rem] tracking-[0.02em] text-[var(--paper)]">{stage.title}</h2>
                      <p className="mt-1.5 text-[0.54rem] tracking-[0.19em] text-[var(--muted-2)]">{stage.en}</p>
                      <p className="mt-4 font-serif-cn text-[0.78rem] leading-[1.9] text-[var(--muted)]">{stage.summary}</p>
                    </div>

                    <div className="relative mt-7 flex items-end justify-between gap-4 border-t border-[var(--line)] pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {stage.keywords.slice(0, 2).map((keyword) => (
                          <span key={keyword} className="text-[0.59rem] text-[var(--muted-2)]">
                            #{keyword}
                          </span>
                        ))}
                      </div>
                      <span className="flex items-center gap-1.5 text-[0.6rem] tracking-[0.06em] text-[var(--muted-2)]">
                        阶段 {String(index + 1).padStart(2, "0")}
                        <ChevronRight size={11} />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>

            {visibleStages.length === 0 && (
              <div className="border border-[var(--line)] px-6 py-20 text-center">
                <p className="font-serif-cn text-[1.2rem] text-[var(--paper)]">这个分类暂时没有条目</p>
                <button type="button" className="chip mt-5" onClick={() => setFilter("all")}>
                  查看全部阶段
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="border-y border-[var(--line)] bg-[rgba(255,255,255,0.014)] py-16 sm:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="XIII"
              eyebrow="BEYOND THE TWELVE / 阶段之外"
              title="第十二阶段不是终点。"
              description="原文在十二阶段之后继续写道：十三、十四……以及无尽的阶段之上，又是另一种等级划分。后来出现世界群、神明、深渊、全能法则和“？”，再往后是整部第二部分的终卷。"
              action={
                <a href="#/archive" className="btn-ghost">
                  进入原典库
                  <Layers size={14} />
                </a>
              }
            />
            <div className="mt-12 grid gap-px bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
              {[
                { no: "XIII", title: "阶段之上", text: "更高级别的第一阶段、第二阶段……无限种等级划分方式的堆叠。" },
                { no: "XIV", title: "世界群与神明", text: "十二阶段总和只属最低世界群；其上是主宰者、神明与位阶。" },
                { no: "XV", title: "深渊与法则", text: "等级分化的终结仍非最高；全能法则规定上下层绝对不可达。" },
                { no: "XVI", title: "问号与终卷", text: "“？”不断制造自我超越的假象；第二部分继续追问世界尽头。" },
              ].map((item) => (
                <a key={item.no} href="#/archive" className="group bg-[#090d0a] p-6 transition-colors hover:bg-[#0d120e]">
                  <div className="flex items-center justify-between">
                    <span className="font-serif-cn text-[0.65rem] text-[var(--jade)]">{item.no}</span>
                    <ArrowUpRight size={12} className="text-[var(--muted-2)] transition-colors group-hover:text-[var(--paper)]" />
                  </div>
                  <h3 className="font-serif-cn mt-5 text-[1.03rem] text-[var(--paper)]">{item.title}</h3>
                  <p className="mt-2 text-[0.7rem] leading-[1.85] text-[var(--muted)]">{item.text}</p>
                </a>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#/stages/1" className="inline-flex items-center gap-2 text-[0.74rem] text-[var(--paper)]">
                从第一阶段开始阅读
                <ArrowRight size={14} />
              </a>
              <span className="h-3 w-px bg-[var(--line)]" />
              <a href="#/notes" className="inline-flex items-center gap-2 text-[0.74rem] text-[var(--muted)] hover:text-[var(--paper)]">
                查看十二阶段的编排说明
                <Route size={14} />
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

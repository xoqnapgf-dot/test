import { useState } from "react";
import heroImage from "../assets/hero-box.jpg";
import strataImage from "../assets/strata.jpg";
import descentImage from "../assets/descent.jpg";
import atlasImage from "../assets/atlas.jpg";
import { sourceStats } from "../data/archive";
import { stageGroups, stages, getGroup, type Stage } from "../data/stages";
import { getTerm } from "../data/glossary";
import {
  ArrowRight,
  ArrowUpRight,
  Book,
  ChevronRight,
  Compass,
  Layers,
  QuoteMark,
  Route,
  StarMark,
} from "../components/Icons";
import { DataStat, NestedSeal, OrnamentRule, QuoteBlock, SectionIntro } from "../components/Ornaments";

const routes = [
  {
    index: "A",
    icon: Layers,
    title: "从阶梯开始",
    en: "CLIMB THE STAGES",
    text: "按照文本自身的顺序，从大爆炸走上十二个阶段。每一阶都附有摘要、原文关键词与编者按。",
    meta: "12 STAGES · 约 25 分钟",
    href: "#/stages",
  },
  {
    index: "B",
    icon: Compass,
    title: "从概念开始",
    en: "ENTER THE ATLAS",
    text: "不按顺序读，而是沿着无限盒子、天花板、错位性与容纳性之间的关系，自行选择一条路径。",
    meta: "30+ TERMS · 可交互",
    href: "#/atlas",
  },
  {
    index: "C",
    icon: Book,
    title: "直接走入原典",
    en: "READ THE ARCHIVE",
    text: "不经过任何概述。打开收录全文的原典库，按章节阅读、检索词句，并自行判断编者的阐释是否成立。",
    meta: "FULL TEXT · 可检索",
    href: "#/archive",
  },
];

const premiseCards = [
  {
    no: "I",
    label: "它不是论文",
    text: "原文明确拒绝学术阅读，并自称为“抽象世界观延伸层次的目录和基本介绍”。数学名词在这里被当作虚构层级使用，不应视作严格命题。",
  },
  {
    no: "II",
    label: "它不是普通故事",
    text: "没有主角，也没有传统剧情。它真正的主角是“层层递进”这一动作本身；引路人是唯一贯穿始终的声音。",
  },
  {
    no: "III",
    label: "它也不提供结论",
    text: "每一次看似抵达顶点，原文都会立即指出顶点之外仍有结构。阅读它的方式，不是找到答案，而是观察“答案如何失效”。",
  },
];

const previewTerms = ["infinite-box", "infinite-order-box", "infinite-confluence", "dislocation"];

const featuredTermIds = ["infinite-box", "ceiling", "question", "dislocation"];

function HeroAnnotations() {
  return (
    <>
      <div className="pointer-events-none absolute right-[7%] top-[23%] hidden items-center gap-3 lg:flex">
        <span className="h-px w-14 bg-[var(--line-strong)]" />
        <span className="text-[0.55rem] tracking-[0.22em] text-[var(--muted)]">THE BOX / 盒</span>
      </div>
      <div className="pointer-events-none absolute right-[5%] top-[34%] hidden flex-col items-start gap-2 lg:flex">
        <span className="h-10 w-px bg-gradient-to-b from-transparent via-[var(--line-strong)] to-transparent" />
        <span className="text-[0.55rem] tracking-[0.2em] text-[var(--muted-2)]">NO EXTERIOR / 无外部</span>
      </div>
      <div className="pointer-events-none absolute right-[7%] top-[61%] hidden items-center gap-3 xl:flex">
        <span className="font-serif-cn text-[0.58rem] tracking-[0.28em] text-[var(--muted-2)]">图版 01 · 神盒</span>
        <span className="h-px w-10 bg-[var(--line)]" />
      </div>
    </>
  );
}

function StagePreview({ stage, onNavigate }: { stage: Stage; onNavigate: () => void }) {
  const group = getGroup(stage.group);
  return (
    <div className="relative flex h-full min-h-[390px] flex-col justify-between overflow-hidden p-6 sm:p-8">
      <img src={strataImage} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-35" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#080b09] via-[rgba(8,11,9,0.72)] to-[rgba(8,11,9,0.45)]" />
      <div className="relative flex items-start justify-between">
        <span className="text-[0.58rem] tracking-[0.18em] text-[var(--muted)]">{group.en}</span>
        <span className="font-serif-cn text-[2.8rem] leading-none text-[rgba(233,230,219,0.16)]">{stage.index}</span>
      </div>
      <div className="relative">
        <p className="eyebrow" style={{ color: group.color }}>
          {stage.scale}
        </p>
        <h3 className="font-serif-cn mt-3 text-[1.9rem] tracking-[0.02em] text-[var(--paper)]">{stage.title}</h3>
        <p className="mt-4 font-serif-cn text-[0.82rem] leading-[1.9] text-[var(--muted)]">{stage.summary}</p>
        <div className="mt-6 flex flex-wrap gap-1.5">
          {stage.keywords.slice(0, 3).map((keyword) => (
            <span key={keyword} className="border border-[var(--line)] px-2 py-1 text-[0.6rem] text-[var(--muted)]">
              {keyword}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={onNavigate}
          className="mt-7 inline-flex items-center gap-2 text-[0.7rem] tracking-[0.08em] text-[var(--paper)] transition-colors hover:text-[var(--jade-bright)]"
        >
          阅读这一阶段
          <ArrowUpRight size={13} />
        </button>
      </div>
    </div>
  );
}

export function HomePage() {
  const [activeStage, setActiveStage] = useState<Stage>(stages[0]);
  const terms = previewTerms.map((id) => getTerm(id)).filter(Boolean);
  const featuredTerms = featuredTermIds.map((id) => getTerm(id)).filter(Boolean);

  return (
    <div className="page-enter">
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="布满同心圆刻线的黑色巨盒，漂浮在虚空中"
            className="h-full w-full object-cover object-[71%_center] opacity-85"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#080b09_0%,rgba(8,11,9,0.93)_30%,rgba(8,11,9,0.7)_54%,rgba(8,11,9,0.18)_78%,rgba(8,11,9,0.4)_100%)] max-lg:bg-[linear-gradient(180deg,rgba(8,11,9,0.82)_0%,rgba(8,11,9,0.7)_40%,rgba(8,11,9,0.94)_78%,#080b09_100%)]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#080b09]/80 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#080b09] to-transparent" />
        </div>
        <HeroAnnotations />

        <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1440px] flex-col justify-between px-5 pb-7 pt-28 sm:px-8 sm:pt-32 lg:px-12 lg:pt-36">
          <div className="grid flex-1 gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-center">
            <div className="reveal max-w-[780px]">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <StarMark size={18} className="text-[var(--jade)]" />
                <span className="eyebrow">ARCHIVE 001 · A COSMOGONY WITHOUT A CEILING</span>
                <span className="hidden h-3 w-px bg-[var(--line-strong)] sm:block" />
                <span className="hidden text-[0.62rem] tracking-[0.14em] text-[var(--muted)] sm:block">ZH / 中文阅读版</span>
              </div>

              <h1 className="display mt-8 text-[clamp(4.1rem,11.2vw,9.4rem)] text-[var(--paper)] sm:mt-10">
                <span className="block">旧神盒</span>
                <span className="mt-[-0.06em] flex items-start gap-4">
                  世界
                  <span className="mt-[0.34em] hidden items-center gap-2 sm:flex">
                    <span className="h-px w-12 bg-[var(--line-strong)] sm:w-20" />
                    <span className="font-serif-cn whitespace-nowrap text-[0.6rem] font-normal leading-[1.9] tracking-[0.25em] text-[var(--muted)]">
                      永
                      <br />
                      无
                      <br />
                      止
                      <br />
                      境
                    </span>
                  </span>
                </span>
              </h1>

              <p className="mt-7 max-w-[36em] font-serif-cn text-[clamp(0.95rem,1.5vw,1.16rem)] leading-[1.95] tracking-[0.02em] text-[#c9c7bc]">
                如果把“永无止境”写成一部设定，它会是什么样？
                <br className="hidden sm:block" />
                这里收录一份关于无限、嵌套、超越与不可抵达的妄想，并为它建立阅读的坐标。
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10">
                <a href="#/stages" className="btn-primary group">
                  开始翻阅十二阶段
                  <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <a href="#/notes" className="btn-ghost">
                  先读阅读说明
                  <Compass size={15} />
                </a>
              </div>

              <div className="mt-11 grid max-w-[510px] grid-cols-3 gap-4 border-t border-[var(--line)] pt-5 sm:mt-14">
                <DataStat value={sourceStats.chars.toLocaleString("zh-CN")} label="原典非空白字符" />
                <DataStat value="12" unit="阶段" label="自大爆炸至无限结合点" />
                <DataStat value={String(sourceStats.sections)} unit="章" label="原典全文分段收录" />
              </div>
            </div>

            <div className="hidden self-end pb-24 lg:block">
              <div className="ml-auto w-fit border border-[var(--line)] bg-[rgba(8,11,9,0.35)] p-4 backdrop-blur-sm">
                <p className="text-[0.54rem] leading-relaxed tracking-[0.18em] text-[var(--muted-2)]">SHELF MARK</p>
                <div className="my-3 h-px w-full bg-[var(--line)]" />
                <p className="font-serif-cn text-[0.72rem] leading-[2] tracking-[0.16em] text-[var(--muted)]">
                  原典全文 / 十二阶段
                  <br />
                  概念谱系 / 阅读批注
                </p>
                <p className="mt-3 text-[0.52rem] leading-relaxed tracking-[0.14em] text-[var(--muted-2)]">
                  THE TEXT IS NOT A LADDER.
                  <br />
                  IT IS THE ACT OF CLIMBING.
                </p>
              </div>
            </div>
          </div>

          <div className="relative mt-12 border-t border-[var(--line)] pt-5 sm:mt-16">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex max-w-[53rem] items-start gap-4">
                <QuoteMark size={29} className="mt-0.5 shrink-0 text-[var(--jade)]/70" />
                <div>
                  <p className="font-serif-cn text-[0.88rem] leading-[1.95] tracking-[0.02em] text-[#cfccc1] sm:text-[0.96rem]">
                    如果这个世界存在唯一的主题，那就必然是永无止境。在这永恒延伸的道路面前，一切“终点”都必将被旅行者抛在脑后。
                  </p>
                  <p className="mt-2 text-[0.6rem] tracking-[0.1em] text-[var(--muted-2)]">—— 引路人（致全体读者）</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => document.getElementById("premise")?.scrollIntoView({ behavior: "smooth" })}
                className="group flex shrink-0 items-center gap-3 text-[0.6rem] tracking-[0.16em] text-[var(--muted)] transition-colors hover:text-[var(--paper)]"
              >
                向下进入
                <span className="flex h-9 w-5 items-start justify-center rounded-full border border-[var(--line-strong)] p-1">
                  <span className="h-1.5 w-px animate-bounce bg-[var(--jade)]" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <main>
        <section id="premise" className="relative border-t border-[var(--line)] py-20 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="00"
              eyebrow="BEFORE READING / 阅读前提"
              title={
                <>
                  先放下
                  <span className="text-[var(--muted)]">“最高”</span>
                  的想象。
                </>
              }
              description={
                <p>
                  这不是一篇可以用“谁更强”读完的文本。原文把数学、哲学、宗教、叙事与语言都变成台阶，
                  只为反复演示同一件事：任何终点，都仍然是下一段路的起点。
                </p>
              }
              action={
                <a href="#/notes" className="link-underline inline-flex items-center gap-2 text-[0.74rem] text-[var(--paper)]">
                  阅读编辑说明与边界
                  <ArrowUpRight size={13} />
                </a>
              }
            />

            <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
              <div>
                <div className="grid gap-8 sm:grid-cols-[1.15fr_1fr] sm:gap-12">
                  <div>
                    <p className="font-serif-cn text-[clamp(1.4rem,2.5vw,2.05rem)] leading-[1.7] tracking-[0.02em] text-[var(--paper)]">
                      这是一份目录：
                      <br />
                      <span className="text-[var(--muted)]">记录人类语言如何试图描绘“写不完”的东西。</span>
                    </p>
                    <div className="mt-7 space-y-4 text-[0.84rem] leading-[1.95] text-[var(--muted)]">
                      <p>
                        原文以一个极简的邀请开始：若想进入这里，先丢弃“至高”与“最大”的理念。随后，它用十二个阶段、无数术语与几乎不肯停笔的否定句，把这句邀请变成了一场持续五万余字的攀登。
                      </p>
                      <p>
                        本档案不替它寻找最终答案。我们做的是另一种工作：把这份文本拆成可读的章节，标出反复出现的关键概念，翻译它的英文篇名，并把原文的每一次“又更高一层”保留在它该在的位置。
                      </p>
                    </div>
                  </div>
                  <div className="relative border border-[var(--line)] bg-[rgba(255,255,255,0.018)] p-5 sm:p-7">
                    <div className="absolute -left-px top-8 h-16 w-px bg-[var(--jade)]/60" />
                    <div className="flex items-center justify-between">
                      <span className="eyebrow">THE FIRST PRINCIPLE</span>
                      <span className="font-serif-cn text-[0.68rem] text-[var(--muted-2)]">卷一</span>
                    </div>
                    <p className="font-serif-cn mt-8 text-[1.1rem] leading-[1.9] text-[#d6d3c7]">
                      “这里不是真正的语言，而是用他们来代表某些更高级别的事物。”
                    </p>
                    <p className="mt-6 h-px w-full bg-[var(--line)]" />
                    <p className="mt-6 text-[0.72rem] leading-[1.9] text-[var(--muted)]">
                      原文对自身语言的提醒，也构成了本网站的编辑原则：所有概念摘要都只是入口，不能代替原文。
                    </p>
                    <div className="mt-8 flex items-center justify-between">
                      <span className="text-[0.55rem] tracking-[0.16em] text-[var(--muted-2)]">SOURCE / 原文</span>
                      <a href="#/archive/stage-11" className="text-[var(--muted)] hover:text-[var(--paper)]" aria-label="查看第十一阶段原文">
                        <ArrowUpRight size={15} />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-12 grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-3">
                  {premiseCards.map((card) => (
                    <div key={card.no} className="bg-[#090d0a] p-6 transition-colors duration-300 hover:bg-[#0d120e]">
                      <div className="flex items-center justify-between">
                        <span className="font-serif-cn text-[0.66rem] tracking-[0.18em] text-[var(--jade)]">{card.no}</span>
                        <span className="h-1 w-1 rounded-full bg-[var(--line-strong)]" />
                      </div>
                      <h3 className="font-serif-cn mt-7 text-[1.12rem] tracking-[0.02em] text-[var(--paper)]">{card.label}</h3>
                      <p className="mt-3 text-[0.76rem] leading-[1.9] text-[var(--muted)]">{card.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative flex flex-col justify-between border border-[var(--line)] bg-[#0a0e0b] p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">FIGURE 01 / 嵌套</span>
                  <span className="text-[0.55rem] text-[var(--muted-2)]">PLATE — I</span>
                </div>
                <NestedSeal className="mx-auto my-8 max-w-[310px]" />
                <div>
                  <p className="font-serif-cn text-[0.95rem] leading-[1.9] text-[#d3d0c4]">
                    从最小的维度向内看，仍是一个完整世界；向外看，也永远没有最外层。
                  </p>
                  <p className="mt-3 text-[0.7rem] leading-[1.85] text-[var(--muted-2)]">
                    图示为编辑绘制，概括“无限盒子”式的包含关系，并非原文插图。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-[var(--line)] bg-[rgba(255,255,255,0.014)] py-20 sm:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="01"
              eyebrow="THREE ENTRANCES / 阅读路径"
              title="你从哪一层进入？"
              description="同一份文本，可以按高度、按关系，或按原始字句进入。三种路径彼此互通，随时可以折返。"
            />
            <div className="mt-12 grid gap-4 lg:grid-cols-3">
              {routes.map((route) => {
                const Icon = route.icon;
                return (
                  <a key={route.index} href={route.href} className="panel panel-hover group flex flex-col p-6 sm:p-7 lg:p-8">
                    <div className="flex items-start justify-between">
                      <span className="flex h-11 w-11 items-center justify-center border border-[var(--line)] text-[var(--jade)]">
                        <Icon size={19} />
                      </span>
                      <span className="font-serif-cn text-[0.7rem] text-[var(--muted-2)]">{route.index}</span>
                    </div>
                    <div className="mt-9 flex-1">
                      <p className="text-[0.55rem] tracking-[0.2em] text-[var(--muted-2)]">{route.en}</p>
                      <h3 className="font-serif-cn mt-2 text-[1.35rem] tracking-[0.02em] text-[var(--paper)]">{route.title}</h3>
                      <p className="mt-3 text-[0.78rem] leading-[1.9] text-[var(--muted)]">{route.text}</p>
                    </div>
                    <div className="mt-9 flex items-center justify-between border-t border-[var(--line)] pt-4">
                      <span className="text-[0.6rem] tracking-[0.07em] text-[var(--muted-2)]">{route.meta}</span>
                      <ArrowRight size={15} className="text-[var(--muted-2)] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[var(--paper)]" />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-t border-[var(--line)] py-20 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="02"
              eyebrow="THE TWELVE STAGES / 十二阶段"
              title="一条没有顶点的阶梯"
              description="从宇宙到无限结合点，十二个阶段只是原文自己选择的路标。悬停或点击任意一层，右侧会展开它的摘要与原文引句。"
              action={
                <a href="#/stages" className="btn-ghost">
                  阅览全部阶段
                  <ArrowUpRight size={14} />
                </a>
              }
            />

            <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-12">
              <div className="border-t border-[var(--line)]">
                {stages.map((stage) => {
                  const group = getGroup(stage.group);
                  const active = stage.id === activeStage.id;
                  return (
                    <a
                      key={stage.id}
                      href={`#/stages/${stage.id}`}
                      onMouseEnter={() => setActiveStage(stage)}
                      onFocus={() => setActiveStage(stage)}
                      className={`group grid grid-cols-[2.4rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-[var(--line)] py-4 transition-colors sm:grid-cols-[3rem_minmax(0,1fr)_10rem_auto] sm:gap-5 sm:py-[1.15rem] ${
                        active ? "bg-white/[0.028]" : "hover:bg-white/[0.02]"
                      }`}
                    >
                      <span
                        className={`font-serif-cn pl-2 text-[0.75rem] transition-colors ${
                          active ? "text-[var(--jade-bright)]" : "text-[var(--muted-2)]"
                        }`}
                      >
                        {stage.index}
                      </span>
                      <span>
                        <span className={`font-serif-cn block text-[1.01rem] tracking-[0.02em] transition-colors ${active ? "text-[var(--paper)]" : "text-[#bbb9af]"}`}>
                          {stage.title}
                        </span>
                        <span className="mt-1 block text-[0.6rem] tracking-[0.05em] text-[var(--muted-2)] sm:hidden">{stage.scale}</span>
                      </span>
                      <span className="hidden text-[0.66rem] tracking-[0.04em] text-[var(--muted-2)] sm:block">{stage.scale}</span>
                      <span className="flex items-center gap-3">
                        <span
                          className={`hidden h-1 w-1 rounded-full transition-opacity sm:block ${active ? "opacity-100" : "opacity-0"}`}
                          style={{ backgroundColor: group.color }}
                        />
                        <ChevronRight
                          size={14}
                          className={`mr-2 transition-transform duration-300 ${
                            active ? "translate-x-0.5 text-[var(--paper)]" : "text-[var(--muted-2)]"
                          }`}
                        />
                      </span>
                    </a>
                  );
                })}
              </div>
              <div className="hidden lg:sticky lg:top-28 lg:block">
                <StagePreview stage={activeStage} onNavigate={() => (window.location.hash = `#/stages/${activeStage.id}`)} />
                <div className="mt-3 flex items-center justify-between px-1">
                  <span className="text-[0.55rem] tracking-[0.16em] text-[var(--muted-2)]">STAGE PREVIEW</span>
                  <span className="text-[0.55rem] tracking-[0.08em] text-[var(--muted-2)]">悬停以切换</span>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--line)] pt-6">
              {stageGroups.map((group) => (
                <div key={group.id} className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full" style={{ backgroundColor: group.color }} />
                  <span className="text-[0.64rem] text-[var(--muted)]">{group.label}</span>
                  <span className="text-[0.56rem] tracking-[0.1em] text-[var(--muted-2)]">{group.range}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden border-y border-[var(--line)] py-20 sm:py-28 lg:py-32">
          <div className="absolute inset-0">
            <img src={descentImage} alt="" aria-hidden className="h-full w-full object-cover opacity-25" />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#080b09_4%,rgba(8,11,9,0.82)_48%,rgba(8,11,9,0.6)_100%)]" />
          </div>
          <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-24">
              <div>
                <span className="eyebrow">FROM THE SOURCE / 原典摘录</span>
                <div className="mt-7">
                  <QuoteBlock
                    quote="我们穷其一生都是在探索它最底层的强度，用尽自己的能力去不断地、模糊地‘描绘出’比这个底层更强的底层。"
                    source="第二部分 · 引路人的告别"
                    size="lg"
                  />
                </div>
                <p className="mt-8 max-w-[34em] text-[0.82rem] leading-[1.95] text-[var(--muted)]">
                  原文在结尾并没有给出一个“世界有多大”的数字。相反，它让引路人承认失败：没有尽头，也没有一次真正的离开。
                  这句话与开头“抛弃至高与最大”的邀请，在结构上完成了闭合——但闭合的只是一段旅程，不是世界。
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#/archive/containment-recursion" className="btn-primary">
                    阅读这段原文
                    <ArrowUpRight size={14} />
                  </a>
                  <a href="#/archive" className="btn-ghost">
                    进入原典库
                    <Book size={14} />
                  </a>
                </div>
              </div>
              <div className="lg:pt-14">
                <div className="border border-[var(--line)] bg-[rgba(10,14,11,0.62)] p-6 backdrop-blur-md sm:p-8">
                  <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
                    <span className="eyebrow">VERIFIED INDEX</span>
                    <span className="text-[0.55rem] tracking-[0.14em] text-[var(--jade)]">已收录全文</span>
                  </div>
                  <dl className="mt-5 divide-y divide-[var(--line)]">
                    <div className="flex items-baseline justify-between gap-5 py-3">
                      <dt className="text-[0.7rem] text-[var(--muted)]">来源文件</dt>
                      <dd className="font-serif-cn text-right text-[0.78rem] text-[var(--paper)]">旧神盒世界.txt</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-5 py-3">
                      <dt className="text-[0.7rem] text-[var(--muted)]">原始字符（含空白）</dt>
                      <dd className="font-serif-cn text-[0.82rem] text-[var(--paper)]">{sourceStats.rawChars.toLocaleString("zh-CN")}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-5 py-3">
                      <dt className="text-[0.7rem] text-[var(--muted)]">非空白字符</dt>
                      <dd className="font-serif-cn text-[0.82rem] text-[var(--paper)]">{sourceStats.chars.toLocaleString("zh-CN")}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-5 py-3">
                      <dt className="text-[0.7rem] text-[var(--muted)]">切分章节</dt>
                      <dd className="font-serif-cn text-[0.82rem] text-[var(--paper)]">{sourceStats.sections} 章</dd>
                    </div>
                  </dl>
                  <p className="mt-5 text-[0.66rem] leading-[1.85] text-[var(--muted-2)]">
                    原典文本完整存储于本站文件内，不依赖在线镜像。上面显示的是按现有文件计算得到的字符数；
                    段落的视觉分行与摘要不会改动原文用字。
                  </p>
                </div>
                <div className="mt-4 flex items-start gap-3 border border-[var(--line)] px-4 py-3.5">
                  <StarMark size={16} className="mt-0.5 shrink-0 text-[var(--brass)]" />
                  <p className="text-[0.66rem] leading-[1.8] text-[var(--muted)]">
                    阅读提示：原文在部分位置使用了自造术语与不完全的数学类比。我们保留原样，并在编注中标明“这是文本的用法”，而不是为它背书。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[var(--line)] py-20 sm:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="03"
              eyebrow="THE CONCEPT ATLAS / 概念谱系"
              title="把“无穷”画成一张地图"
              description="从盒中之盒到太上超然界，术语并非孤立定义。它们彼此包含、割裂、错位，又在不同层面中以“更强版本”重演。"
              action={
                <a href="#/atlas" className="link-underline inline-flex items-center gap-2 text-[0.74rem] text-[var(--paper)]">
                  打开完整谱系
                  <ArrowUpRight size={13} />
                </a>
              }
            />
            <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:items-center">
              <div className="border border-[var(--line)] bg-[#0a0e0b] p-4 sm:p-6">
                <div className="relative min-h-[330px] overflow-hidden border border-[var(--line)] sm:min-h-[420px]">
                  <img src={atlasImage} alt="抽象宇宙谱系图版" className="absolute inset-0 h-full w-full object-cover opacity-70" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,11,9,0.45)_80%)]" />
                  <div className="absolute left-4 top-4 flex items-center gap-2 bg-[rgba(8,11,9,0.55)] px-2 py-1 backdrop-blur">
                    <span className="h-1 w-1 rounded-full bg-[var(--jade)]" />
                    <span className="text-[0.52rem] tracking-[0.16em] text-[var(--muted)]">FIGURE 02 / CONCEPTUAL PLATE</span>
                  </div>
                  <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2 sm:inset-x-6">
                    {["盒子", "循环", "错位", "容纳"].map((keyword, index) => (
                      <span
                        key={keyword}
                        className={`border px-2.5 py-1.5 text-[0.62rem] backdrop-blur ${
                          index === 0
                            ? "border-[var(--jade)]/50 bg-[rgba(8,11,9,0.55)] text-[var(--jade-bright)]"
                            : "border-[var(--line)] bg-[rgba(8,11,9,0.5)] text-[var(--muted)]"
                        }`}
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="text-[0.56rem] tracking-[0.14em] text-[var(--muted-2)]">PLATE GENERATED FOR THIS EDITION</span>
                  <span className="font-serif-cn text-[0.62rem] text-[var(--muted-2)]">非原典插图</span>
                </div>
              </div>

              <div>
                <div className="grid gap-px bg-[var(--line)] sm:grid-cols-2">
                  {featuredTerms.map((term) =>
                    term ? (
                      <a key={term.id} href="#/atlas" className="group flex flex-col bg-[#090d0a] p-5 transition-colors hover:bg-[#0e120f]">
                        <span className="text-[0.54rem] tracking-[0.18em] text-[var(--muted-2)]">{term.en}</span>
                        <h3 className="font-serif-cn mt-2 flex items-center gap-2 text-[1.22rem] text-[var(--paper)]">
                          {term.name}
                          <ArrowUpRight size={12} className="opacity-0 transition-opacity group-hover:opacity-100" />
                        </h3>
                        <p className="mt-2 text-[0.7rem] leading-[1.8] text-[var(--muted)]">{term.short}</p>
                      </a>
                    ) : null
                  )}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {terms.map((term) =>
                    term ? (
                      <a key={term.id} href="#/atlas" className="chip">
                        {term.name}
                      </a>
                    ) : null
                  )}
                  <a href="#/atlas" className="text-[0.68rem] tracking-[0.06em] text-[var(--muted)] hover:text-[var(--paper)]">
                    + 更多 30 个概念
                  </a>
                </div>
                <p className="mt-6 border-l border-[var(--line-strong)] pl-4 text-[0.72rem] leading-[1.9] text-[var(--muted-2)]">
                  “谱系”不是原文自带的分级。把术语放进关系图，是本档案为了方便阅读所作的再编排；每个条目都标注了它在原文中的出处。
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
              <div>
                <span className="eyebrow">READING NOTES / 编注</span>
                <h2 className="display mt-6 text-[clamp(2rem,4.2vw,3.4rem)] text-[var(--paper)]">
                  无限不是答案，
                  <br />
                  <span className="text-[var(--muted)]">而是一种写法。</span>
                </h2>
                <div className="mt-8 space-y-5 text-[0.82rem] leading-[1.95] text-[var(--muted)]">
                  <p>
                    原文反复使用“无限”“无尽”“无数”，但它的修辞重心并不在这些词的字面大小，而在“每一次抵达都被下一次否定”的动作。
                    这正是它最值得保留的东西：不是某个最终层级表，而是一种对封闭叙事的持续拆解。
                  </p>
                  <p>
                    因此，本档案把每一条编者按都写成可被质疑的阅读笔记。我们尽量区分三件事：
                    原文说了什么、编者如何概括、以及我们无法从原文中证明什么。
                  </p>
                </div>
                <a href="#/notes" className="btn-ghost mt-8">
                  查看阅读原则与翻译说明
                  <Route size={15} />
                </a>
              </div>
              <div className="space-y-px bg-[var(--line)]">
                {[
                  ["01", "层级 vs. 数量", "原文常以“更高一层”取消下层用“更多”取得的全部进展。若只比较数量，会错过这个结构。"],
                  ["02", "第一人称的失败", "引路人是叙述者，也是失败者。结尾的告别让“无法写完”成为文本自身的一部分。"],
                  ["03", "翻译的边界", "英文标题与摘要均为本档案编辑翻译；涉及自造术语时保留中文原名，不强行给出唯一英文对应。"],
                ].map(([no, title, text]) => (
                  <div key={no} className="bg-[#090d0a] p-6 sm:p-7">
                    <div className="flex items-start gap-5">
                      <span className="font-serif-cn mt-1 text-[0.64rem] text-[var(--jade)]">{no}</span>
                      <div>
                        <h3 className="font-serif-cn text-[1.03rem] text-[var(--paper)]">{title}</h3>
                        <p className="mt-2 text-[0.74rem] leading-[1.85] text-[var(--muted)]">{text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-20 sm:mt-28">
              <OrnamentRule symbol="✦" />
              <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-[1fr_auto] lg:items-end">
                <div>
                  <p className="eyebrow">BEGIN ANYWHERE</p>
                  <p className="font-serif-cn mt-4 max-w-[26em] text-[clamp(1.5rem,3.2vw,2.4rem)] leading-[1.55] text-[var(--paper)]">
                    你可以从任何一个方向，继续你的旅程。
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a href="#/archive" className="btn-primary">
                    打开原典
                    <Book size={15} />
                  </a>
                  <a href="#/stages/1" className="btn-ghost">
                    从第一阶段开始
                    <ArrowRight size={15} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

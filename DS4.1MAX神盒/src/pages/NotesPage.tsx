import { useMemo } from "react";
import { PageMasthead } from "../components/Chrome";
import { ArrowUpRight, Book, Check, Compass, Info, StarMark } from "../components/Icons";
import { OrnamentRule, SectionIntro } from "../components/Ornaments";
import {
  archiveSections,
  countOccurrences,
  getArchiveSection,
  sourceStats,
  sourceText,
} from "../data/archive";
import { stages } from "../data/stages";
import { terms } from "../data/glossary";

const translationRows = [
  ["旧神盒世界", "The Old God-Box World", "沿用原题的字面结构。旧“旧”是原文标题的一部分，不表示“上一个版本”。"],
  ["无限盒子", "Infinite Box", "指可无限重启的包含关系，不是实体容器。"],
  ["无限阶盒子", "Infinite-Order Box", "“阶”译作 order，表示包含无限种无限盒子的更高结构。"],
  ["连环宇宙", "Chain Universe", "保留“连环”的循环、链式含义，不译作 multiverse。"],
  ["世界集合体", "World-Aggregate", "强调由无数世界叠加、聚合而成的整体。"],
  ["无限结合点", "Infinite Confluence", "confluence 取“汇流、交汇”，呼应“结合点”与“一切汇聚”之意。"],
  ["第一位面", "First Plane", "plane 与原文“位面”对应；不采用 dimension，以免与维度混淆。"],
  ["天花板", "The Ceiling", "保留建筑隐喻。原文用“天花板”指由至高组成的群体，而非单一存在。"],
  ["错位性", "Dislocatedness", "不译为 difference。原文要表达的是不可类比的结构断裂，而非普通差异。"],
  ["容纳性", "Containment", "下层容纳远比自身庞大的结构这一能力。"],
  ["轮回性", "Recursivity", "不用 reincarnation。这里的轮回是不同层级结构彼此重演的循环，不是灵魂转世。"],
  ["永恒之核", "The Eternal Core", "直译，并与“终极核心宇宙 / 永恒智脑”等后续体系区分。"],
];

const readingSteps = [
  {
    no: "01",
    title: "先读卷首，不跳摘要",
    text: "原文开头的“看前须知”自我限定了文体：不是论文，也不是小说。了解这一点，才不会把后文的数学名词当作可检验的定理，或把造物主叙事当成角色故事。",
  },
  {
    no: "02",
    title: "把“阶段”当路标，而非答案",
    text: "十二阶段有先后，却不断被后文否定。尤其第十一、十二阶段，叙事、语言与逻辑本身被纳入世界生成机制；到阶段之外，原文还会继续增加层级。",
  },
  {
    no: "03",
    title: "关注三种句子",
    text: "第一类是“包含”，它制造尺度；第二类是“永远无法抵达”，它切断比较；第三类是“以上内容也只是……”，它取消此前刚刚建立的顶点。三种句式的循环，比任何单个强度数字都更能说明文本的运作方式。",
  },
  {
    no: "04",
    title: "别急着排序",
    text: "原文中许多概念只有局部顺序，并没有完整、无矛盾的全局排名。比如“无限结合点”与“永恒之核体系”分属不同段落脉络，是否存在单一强度关系，原文并未给出可核验的统一尺度。",
  },
  {
    no: "05",
    title: "必要时只读结尾",
    text: "若时间有限，可直接阅读“引路人的告别”。它几乎浓缩了全文的态度：没有真正终点，所有超越神盒世界的无穷过程也被重新算作神盒世界的一部分。",
  },
  {
    no: "06",
    title: "分清原文与编注",
    text: "本站在原典库保留了可下载全文。浏览器里的阶段摘要、术语释义、英文题目、关系图与“编者按”，都是本档案的阅读工具，不是原作者的权威注解。",
  },
];

const threads = [
  {
    id: "structure",
    no: "A",
    title: "结构之线",
    subtitle: "盒子 → 循环 → 位面",
    text: "从独立宇宙到无限盒子，从连环宇宙到世界集合体，再到位面与天花板。阅读重点是：哪一个包含关系被保留，哪一个被原文宣布为“不可达”。",
    terms: ["无限盒子", "连环宇宙", "世界集合体", "无限结合点"],
    href: "#/atlas",
  },
  {
    id: "limit",
    no: "B",
    title: "边界之线",
    subtitle: "顶点 → 取消顶点",
    text: "永恒之核、深渊、天花板、问号，都是原文竖起的“最高”。观察它们如何出现、又被如何降格，就能看见“永远还有更多”的修辞机制。",
    terms: ["永恒之核", "深渊", "天花板", "？"],
    href: "#/atlas",
  },
  {
    id: "parttwo",
    no: "C",
    title: "第二部分之线",
    subtitle: "错位 → 容纳 → 轮回",
    text: "终卷之后，单纯“更高”已经不够。错位性切断可比性，容纳性又让底层可以装下高层；轮回性则在更高层面重演这两者。",
    terms: ["错位性", "容纳性", "轮回性", "太上超然界"],
    href: "#/atlas",
  },
];

const methodChecks = [
  {
    state: "已核对",
    title: "原文加载与存储",
    text: "通过 GitHub raw 地址取得原始 txt，随后存入站内并作为构建资源引入；原典库、检索和下载使用同一份源文本。",
  },
  {
    state: "已计算",
    title: "字符与章节统计",
    text: "字符数、各阶段长度、关键词频次均由当前收录文件在页面内计算，不使用外部数据库，也不手填估计值。",
  },
  {
    state: "已标注",
    title: "编辑加工的边界",
    text: "英文标题、摘要、关系图、分组与阶段命名均为本档案再编辑；术语“？/『？』”的不同引号形式在原典中保留。",
  },
  {
    state: "未核验",
    title: "作者意图与外部来源",
    text: "没有作者访谈或独立文献可以确认这些设定的创作过程；本站不声称解释作者，也不评价原文内容在数学上是否成立。",
  },
  {
    state: "未全译",
    title: "英译范围",
    text: "本网站为中文阅读版。英文只用于副标题与阶段摘要，并非全文英译；自造术语的英文对应不具唯一性。",
  },
  {
    state: "留意",
    title: "原文自身的边界",
    text: "原文件没有目录和规范分段，长段落中还夹有重复表达与省略号。我们保留原样，不擅自补齐，也不把编辑换行当作原文段首。",
  },
];

const keywordList = ["无限", "无尽", "超越", "一切", "无法", "概念", "循环", "永远"];

export function NotesPage() {
  const coverage = archiveSections.reduce((sum, section) => sum + section.text.replace(/\s/g, "").length, 0);
  const keywords = keywordList.map((keyword) => ({ keyword, count: countOccurrences(keyword) }));
  const maxCount = Math.max(...keywords.map((item) => item.count));
  const stageLengths = stages.map((stage) => {
    const section = getArchiveSection(`stage-${stage.id}`);
    return { id: stage.id, title: stage.title, length: section?.chars ?? 0 };
  });
  const maxStageLength = Math.max(...stageLengths.map((item) => item.length));
  const finaleChars = archiveSections
    .filter((section) => section.group === "第二部分 · 终卷")
    .reduce((sum, section) => sum + section.chars, 0);
  const finaleShare = Math.round((finaleChars / sourceStats.chars) * 100);
  const exactCounts = useMemo(() => {
    const all = sourceText.length;
    return {
      raw: all,
      nonWhitespace: sourceStats.chars,
      coverage,
      coverageMatches: coverage === sourceStats.chars,
    };
  }, [coverage]);

  return (
    <div className="page-enter">
      <PageMasthead
        kicker="READER'S NOTES / 阅读说明"
        index="EDITORIAL DOSSIER · OBW-001"
        title={
          <>
            在无限面前，
            <br />
            先把话说清楚。
          </>
        }
        description={
          <>
            本页说明这份阅读档案如何处理原文、为何这样编排，以及哪些内容属于编者的理解。
            我们尽量让“原文说过什么”与“我们如何读它”可以分开检验；但这不是学术校勘，也不是对原作的唯一解释。
          </>
        }
        meta={
          <div className="border border-[var(--line)] px-5 py-5 lg:min-w-[285px]">
            <p className="eyebrow">EDITORIAL POSITION</p>
            <p className="font-serif-cn mt-4 text-[0.94rem] leading-[1.9] text-[var(--paper)]">
              忠实收录原文，
              <br />
              克制地添加解释。
            </p>
            <div className="mt-4 h-px w-full bg-[var(--line)]" />
            <p className="mt-4 text-[0.62rem] leading-[1.85] text-[var(--muted-2)]">
              未获授权改写原作；所有引句逐字保留。
              <br />
              页面设计与注释为本档案的阅读尝试。
            </p>
          </div>
        }
      />

      <main>
        <section className="border-b border-[var(--line)] py-14 sm:py-18">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
              <div>
                <span className="eyebrow">THE BRIEF / 一句话说明</span>
                <h2 className="font-serif-cn mt-5 text-[clamp(1.65rem,3.2vw,2.45rem)] leading-[1.65] text-[var(--paper)]">
                  这不是一个“终极战力表”。
                  <br />
                  <span className="text-[var(--muted)]">
                    它是一场不断取消终点线的写作。
                  </span>
                </h2>
                <p className="mt-6 max-w-[35em] text-[0.83rem] leading-[2] text-[var(--muted)]">
                  原文一方面承诺给出“抽象世界观延伸层次”，一方面又在每个层次之上补上更强的结构。
                  它用无限、数学、神明和叙事共同制造一种“无力感”：描写永远无法完成。
                  因此，任何一张简洁的层级表都会立刻背叛原文的意图。本档案提供的是地图，不是终点。
                </p>
              </div>
              <div className="border border-[var(--line)]">
                <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3.5">
                  <span className="eyebrow">INDEX CARD / 档案卡</span>
                  <span className="text-[0.55rem] tracking-[0.12em] text-[var(--jade)]">LOCAL COPY</span>
                </div>
                <dl className="grid grid-cols-2 gap-px bg-[var(--line)] sm:grid-cols-3">
                  {[
                    ["原始字符", exactCounts.raw.toLocaleString("zh-CN"), "含空白"],
                    ["非空白字符", exactCounts.nonWhitespace.toLocaleString("zh-CN"), "含标点"],
                    ["章节", `${sourceStats.sections}`, "按结构切分"],
                    ["十二阶段", "12", "完整收录"],
                    ["概念条目", `${terms.length}`, "编辑整理"],
                    ["语言", "中文", "英文为副标题"],
                  ].map(([label, value, hint]) => (
                    <div key={label} className="bg-[#090d0a] px-4 py-4">
                      <dt className="text-[0.58rem] text-[var(--muted-2)]">{label}</dt>
                      <dd className="font-serif-cn mt-1.5 text-[1.05rem] text-[var(--paper)]">{value}</dd>
                      <p className="mt-1 text-[0.52rem] text-[var(--muted-2)]">{hint}</p>
                    </div>
                  ))}
                </dl>
                <div className="px-5 py-4">
                  <div className="flex items-start gap-2.5">
                    <Info size={14} className="mt-0.5 shrink-0 text-[var(--brass)]" />
                    <p className="text-[0.68rem] leading-[1.85] text-[var(--muted)]">
                      章节切分与原文统计均在页面加载时由同一文本计算。
                      完整性核验：{exactCounts.coverageMatches ? "各章节非空白字符总和与全文一致。" : "当前分段与全文存在差异，请以原典库全文为准。"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="01"
              eyebrow="HOW TO READ / 阅读建议"
              title="六件读前可以知道的事"
              description="这不是规定，只是一些能减少误解的提示。你可以从任何一步开始，也可以完全不采纳。"
            />
            <div className="mt-12 grid gap-px bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
              {readingSteps.map((step) => (
                <div key={step.no} className="bg-[#090d0a] p-6 transition-colors duration-300 hover:bg-[#0d120e] sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-serif-cn text-[0.65rem] text-[var(--jade)]">{step.no}</span>
                    <span className="h-1 w-1 rounded-full bg-[var(--line-strong)]" />
                  </div>
                  <h3 className="font-serif-cn mt-7 text-[1.06rem] text-[var(--paper)]">{step.title}</h3>
                  <p className="mt-3 text-[0.75rem] leading-[1.95] text-[var(--muted)]">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--line)] bg-[rgba(255,255,255,0.014)] py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="02"
              eyebrow="TEXTUAL PATTERNS / 文本结构"
              title="重复，是这部文本的引擎。"
              description="我们统计了高频词、阶段篇幅与终卷占比。统计只描述文本表面，不证明设定的真实性；但它能解释一种阅读感受：越往后，叙事越依靠“无限、超越、一切”的自我推翻来运转。"
            />
            <div className="mt-12 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div className="border border-[var(--line)] bg-[#090d0a] p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">FREQUENCY / 全文词频</p>
                  <span className="text-[0.55rem] text-[var(--muted-2)]">逐字匹配</span>
                </div>
                <div className="mt-7 space-y-4">
                  {keywords.map((item) => (
                    <div key={item.keyword} className="grid grid-cols-[3.2rem_1fr_2.6rem] items-center gap-3">
                      <span className="font-serif-cn text-[0.78rem] text-[var(--muted)]">{item.keyword}</span>
                      <span className="h-[3px] w-full bg-[rgba(233,230,219,0.07)]">
                        <span
                          className="block h-full bg-[var(--jade)]/70"
                          style={{ width: `${Math.max(3, (item.count / maxCount) * 100)}%` }}
                        />
                      </span>
                      <span className="text-right text-[0.62rem] tabular-nums text-[var(--muted-2)]">{item.count}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-7 border-t border-[var(--line)] pt-4 text-[0.61rem] leading-[1.85] text-[var(--muted-2)]">
                  “无限 / 无尽”常同时作为形容词与名词使用，且原文不断强调不同位置的“无限”并不等义。上表只记录出现次数，不将它们视为同义词。
                </p>
              </div>

              <div className="space-y-5">
                <div className="border border-[var(--line)] bg-[#090d0a] p-6 sm:p-7">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="eyebrow">PART II / 终卷篇幅</p>
                      <p className="font-serif-cn mt-4 text-[2.4rem] leading-none text-[var(--paper)]">
                        {finaleShare}%<span className="ml-2 text-[0.7rem] tracking-normal text-[var(--muted)]">of source</span>
                      </p>
                    </div>
                    <p className="max-w-[14em] text-right text-[0.65rem] leading-[1.8] text-[var(--muted-2)]">
                      第二部分终卷在原文篇幅中占据的比例，远高于任何一个阶段。
                    </p>
                  </div>
                  <div className="mt-5 flex h-2 w-full overflow-hidden bg-[rgba(233,230,219,0.06)]">
                    <div className="h-full bg-[var(--jade)]/70" style={{ width: `${100 - finaleShare}%` }} />
                    <div className="h-full bg-[var(--brass)]/70" style={{ width: `${finaleShare}%` }} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[0.57rem] text-[var(--muted-2)]">
                    <span>卷首 + 十二阶段 + 阶段之外</span>
                    <span>第二部分 · 终卷</span>
                  </div>
                </div>

                <div className="border border-[var(--line)] bg-[#090d0a] p-6 sm:p-7">
                  <p className="eyebrow">STAGE LENGTHS / 各阶段字符数</p>
                  <div className="mt-5 flex h-[120px] items-end gap-1.5 sm:gap-2">
                    {stageLengths.map((item) => (
                      <div key={item.id} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                        <span className="text-[0.48rem] tabular-nums text-[var(--muted-2)] opacity-0 transition-opacity group-hover:opacity-100">
                          {item.length}
                        </span>
                        <span
                          className="w-full bg-[var(--muted)]/35 transition-colors duration-300 group-hover:bg-[var(--jade)]/60"
                          style={{ height: `${Math.max(5, (item.length / maxStageLength) * 100)}%` }}
                          title={`${item.title}：${item.length} 字符`}
                        />
                        <span className="text-[0.48rem] text-[var(--muted-2)]">{item.id}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[0.61rem] leading-[1.85] text-[var(--muted-2)]">
                    长度不等于“规模”，但能显示原文的书写重心：第十二阶段及之后的体系说明远比前几阶段密集。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="03"
              eyebrow="THREE THREADS / 三条阅读线"
              title="从三个问题重新进入"
              description="如果你不想按阶段顺序阅读，可以带着这三个问题进入谱系。它们是阅读工具，不是原文自带的分类。"
            />
            <div className="mt-12 grid gap-4 lg:grid-cols-3">
              {threads.map((thread) => (
                <a key={thread.id} href={thread.href} className="panel panel-hover group flex flex-col p-6 sm:p-7">
                  <div className="flex items-start justify-between">
                    <span className="font-serif-cn flex h-10 w-10 items-center justify-center border border-[var(--line)] text-[0.8rem] text-[var(--jade)]">
                      {thread.no}
                    </span>
                    <ArrowUpRight size={14} className="text-[var(--muted-2)] transition-colors group-hover:text-[var(--paper)]" />
                  </div>
                  <h3 className="font-serif-cn mt-8 text-[1.3rem] text-[var(--paper)]">{thread.title}</h3>
                  <p className="mt-1 text-[0.58rem] tracking-[0.12em] text-[var(--muted-2)]">{thread.subtitle}</p>
                  <p className="mt-4 flex-1 text-[0.76rem] leading-[1.95] text-[var(--muted)]">{thread.text}</p>
                  <div className="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--line)] pt-4">
                    {thread.terms.map((term) => (
                      <span key={term} className="text-[0.58rem] text-[var(--muted-2)]">#{term}</span>
                    ))}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--line)] bg-[rgba(255,255,255,0.014)] py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="04"
              eyebrow="NOTES ON TRANSLATION / 翻译说明"
              title="英文是阅读辅助，不是替代。"
              description="原文的术语系统高度自造，许多词在同一文本中也会换义。因此我们不追求“唯一正确”的英译，只在页面需要时给出一种工作译名，并尽量保留中文原词。"
            />
            <div className="mt-10 overflow-x-auto border border-[var(--line)] scrollbar-thin">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--line)] bg-[rgba(255,255,255,0.025)]">
                    <th className="px-4 py-3 text-[0.56rem] font-normal tracking-[0.13em] text-[var(--muted-2)] sm:px-5">中文</th>
                    <th className="px-4 py-3 text-[0.56rem] font-normal tracking-[0.13em] text-[var(--muted-2)] sm:px-5">工作译名</th>
                    <th className="px-4 py-3 text-[0.56rem] font-normal tracking-[0.13em] text-[var(--muted-2)] sm:px-5">说明</th>
                  </tr>
                </thead>
                <tbody>
                  {translationRows.map(([cn, en, note]) => (
                    <tr key={cn} className="border-b border-[var(--line)] last:border-b-0">
                      <td className="whitespace-nowrap px-4 py-3.5 font-serif-cn text-[0.82rem] text-[var(--paper)] sm:px-5">{cn}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[0.69rem] tracking-[0.03em] text-[var(--muted)] sm:px-5">{en}</td>
                      <td className="px-4 py-3.5 text-[0.7rem] leading-[1.75] text-[var(--muted)] sm:px-5">{note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 max-w-[64em] text-[0.63rem] leading-[1.85] text-[var(--muted-2)]">
              上述译名仅用于本网站的导航与阅读。原文没有经作者认可的英文版；任何译名都不构成对术语含义的封闭定义。
            </p>
          </div>
        </section>

        <section className="py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="05"
              eyebrow="METHOD & LIMITS / 方法与边界"
              title="我们做了什么，没有做什么。"
              description="一份阅读档案的可信度，不只来自它陈列了多少内容，也来自它敢不敢说明边界。以下记录截至本版本的实际处理方式。"
            />
            <div className="mt-12 grid gap-px bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
              {methodChecks.map((check) => {
                const positive = check.state === "已核对" || check.state === "已计算" || check.state === "已标注";
                return (
                  <div key={check.title} className="bg-[#090d0a] p-6">
                    <span className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[0.54rem] ${positive ? "border-[var(--jade)]/35 text-[var(--jade)]" : "border-[var(--brass)]/30 text-[var(--brass)]"}`}>
                      {positive ? <Check size={10} /> : <Info size={10} />}
                      {check.state}
                    </span>
                    <h3 className="font-serif-cn mt-4 text-[0.98rem] text-[var(--paper)]">{check.title}</h3>
                    <p className="mt-2.5 text-[0.72rem] leading-[1.9] text-[var(--muted)]">{check.text}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 grid gap-8 border border-[var(--line)] p-6 sm:p-8 lg:grid-cols-[1fr_1fr] lg:p-10">
              <div>
                <span className="eyebrow">SOURCE / 原始链接</span>
                <h3 className="font-serif-cn mt-4 text-[1.35rem] text-[var(--paper)]">原文从 GitHub 获取</h3>
                <p className="mt-3 max-w-[38em] text-[0.75rem] leading-[1.95] text-[var(--muted)]">
                  本档案的文本来源为仓库 <span className="text-[var(--paper)]">zhishixuebao2026 / testonly</span> 中的
                  <span className="text-[var(--paper)]">《旧神盒世界.txt》</span>。我们在构建前取得原始文件，并把它作为站内资源使用；
                  页面运行不依赖 remote fetch。原始链接仅用于核对与溯源。
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href="https://github.com/zhishixuebao2026/testonly/blob/main/%E6%97%A7%E7%A5%9E%E7%9B%92%E4%B8%96%E7%95%8C.txt"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn-ghost"
                  >
                    查看 GitHub 原文
                    <ArrowUpRight size={13} />
                  </a>
                  <a href="#/archive/preface" className="btn-primary">
                    站内阅读全文
                    <Book size={13} />
                  </a>
                </div>
              </div>
              <div className="border-t border-[var(--line)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <span className="eyebrow">CITATION / 引用建议</span>
                <p className="font-serif-cn mt-4 text-[0.86rem] leading-[2] text-[var(--muted)]">
                  引用原文时，建议注明原始文件与具体段落标题，例如：
                  <span className="mt-2 block border-l border-[var(--line-strong)] pl-3 text-[var(--paper)]">
                    “原文：〈第三阶段〉，《旧神盒世界》，zhishixuebao2026/testonly。”
                  </span>
                  引用本站解释时，请标明“旧神盒世界阅读档案”的编者摘要，并区分它与原文。
                </p>
                <div className="mt-5 flex items-start gap-2.5">
                  <StarMark size={15} className="mt-0.5 shrink-0 text-[var(--brass)]" />
                  <p className="text-[0.64rem] leading-[1.85] text-[var(--muted-2)]">
                    本站使用为本次阅读版生成的视觉图版、本地子集字体与原典文本；不含需要联网才能显示的远程素材。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-16 sm:pb-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <OrnamentRule symbol="✦" />
            <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--line)] text-[var(--jade)]">
                  <Compass size={18} />
                </span>
                <div>
                  <p className="font-serif-cn text-[1.18rem] text-[var(--paper)]">认识边界之后，再进入世界。</p>
                  <p className="mt-1 text-[0.7rem] leading-[1.8] text-[var(--muted)]">阅读说明结束。你可以回到封面，或以任意路径进入原典。</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href="#/" className="btn-ghost">返回封面</a>
                <a href="#/archive/preface" className="btn-primary">
                  开始读原文
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

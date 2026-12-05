import { useState } from "react";
import {
  citationRules,
  contradictionLog,
  methodApplications,
  openQuestions,
  site,
  sourceLinks,
  sourceTiers,
} from "../data/content";
import { cn } from "../utils/cn";
import { PageTabs } from "../components/enhance";
import { settleTabChange, syncPageTab } from "../lib/navigation";
import { Icon } from "../components/Icon";
import {
  ArrowLink,
  ConfidenceBadge,
  Divider,
  Eyebrow,
  InfoNote,
  JumpTag,
  PageHeader,
  SectionHeading,
  Tag,
} from "../components/ui";

type SourceTab = "tiers" | "method" | "contradictions" | "questions" | "links";

const tabs: { id: SourceTab; label: string; en: string; count?: string }[] = [
  { id: "tiers", label: "信源与规则", en: "SOURCES", count: "05" },
  { id: "method", label: "方法论记录", en: "METHOD", count: "06" },
  { id: "contradictions", label: "异文与矛盾", en: "DISPUTES", count: "05" },
  { id: "questions", label: "待补清单", en: "OPEN QUESTIONS", count: "08" },
  { id: "links", label: "外部信源", en: "LINKS", count: "07" },
];

const contentMapping = [
  { source: "文档说明", site: "信源分级、引用规则", href: "#/sources" },
  { source: "一 · 世界基础强度", site: "世界结构 · 凡俗等同现实", href: "#/world?section=base" },
  { source: "二 · 世界结构阶梯", site: "世界结构 · 七级阶梯与有限 / 无限", href: "#/world?section=ladder" },
  { source: "三 · 修行境界体系", site: "修行体系 · 四重、三十六变、不朽十层", href: "#/cultivation" },
  { source: "四 · 法宝神兵与造界", site: "法宝神器 · 图鉴与量级锚点", href: "#/artifacts" },
  { source: "五 · 已量化数据点", site: "战力判定 · 数据表", href: "#/power" },
  { source: "六 · 角色档案与成长曲线", site: "人物图谱 · 终局评级", href: "#/characters" },
  { source: "七 · 已证伪数据", site: "战力判定 · 证伪档案", href: "#/power" },
  { source: "八 · 方法论应用", site: "考据说明 · 方法论记录", href: "#/sources?tab=method" },
  { source: "九 · 待补清单", site: "考据说明 · 待补清单", href: "#/sources?tab=questions" },
];

export function SourcesPage({ query }: { query: Record<string, string> }) {
  const initialTab: SourceTab = query.tab && tabs.some((tab) => tab.id === query.tab) ? (query.tab as SourceTab) : "tiers";
  const [tab, setTab] = useState<SourceTab>(initialTab);
  const [copied, setCopied] = useState(false);
  const changeTab = (next: SourceTab) => {
    setTab(next);
    settleTabChange();
    syncPageTab("sources", "tab", next);
  };

  const copyCitation = async () => {
    const text = `龙符·天宪考：《龙符》世界观与战力考据库（2026）。底本：《龙符》世界观与战力综合分析，${site.sourceDoc.repo}。`;
    const fallback = () => {
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(area);
        return ok;
      } catch {
        return false;
      }
    };
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } else {
        setCopied(fallback());
      }
    } catch {
      setCopied(fallback());
    }
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="pb-16">
      <div className="page-wrap">
        <PageHeader
          art="images/star-map.jpg"
          seal="考"
          index="07"
          en="METHOD & SOURCES"
          title="考据说明"
          description="一座设定档案的可信度，不取决于它写得多满，而取决于它是否知道自己哪里不确定。这里是信源分级、引用规则、异文、待补清单与外部资料的入口。"
          meta={
            <>
              <JumpTag href="#/sources?tab=tiers" tone="jade">5 级信源</JumpTag>
              <JumpTag href="#/sources?tab=method">方法论应用</JumpTag>
              <JumpTag href="#/sources?tab=contradictions" tone="cinnabar">5 处未决异文</JumpTag>
              <JumpTag href="#/sources?tab=questions" tone="slate">8 项待补</JumpTag>
            </>
          }
          aside={
            <div className="w-full max-w-[280px] border border-gold/20 bg-ink-900/55 p-4">
              <div className="flex items-center justify-between">
                <span className="micro-label">EDITION</span>
                <span className="numeral text-[10px] text-gold/65">2026</span>
              </div>
              <p className="mt-3 font-display text-[22px] text-parchment">独立考据版</p>
              <p className="mt-1.5 text-[10px] leading-[1.8] text-parchment-3">
                非官方同人研究，不代表作者与平台。
              </p>
              <div className="mt-3 border-t border-line pt-3 text-[9px] leading-[1.8] text-faint">
                底本 · {site.sourceDoc.title}
                <br />
                补充 · 公开百科 / 书评 / 章节摘录
              </div>
            </div>
          }
        />
      </div>

      <div className="sticky top-[58px] z-20 border-y border-line bg-ink-950/94 backdrop-blur-xl md:top-[64px]">
        <PageTabs
          items={tabs.map((item) => ({ id: item.id, label: item.label, en: item.en, count: item.count }))}
          active={tab}
          onChange={(id) => changeTab(id as SourceTab)}
        />
      </div>

      <div className="page-wrap">
        {tab === "tiers" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="07 / A"
                en="SOURCE HIERARCHY"
                title="先给资料排座次，再给结论定级"
                description="原文片段最高，官方百科次之，贴吧检索片段再降一级。网友表格只用作反面案例，不因其“看起来精细”而提高可信度。"
                action={<ArrowLink href="#/sources?tab=links">查看外部信源 →</ArrowLink>}
              />
              <div className="surface mb-4 overflow-hidden p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <Eyebrow noRule>HOW A VERDICT IS BUILT</Eyebrow>
                    <h3 className="mt-1.5 text-[15px] text-parchment">一条结论要走过的五步</h3>
                  </div>
                  <span className="text-[9px] text-faint">从材料到标注，不能跳步</span>
                </div>
                <div className="mt-4 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-5">
                  {[
                    { n: "01", t: "收集", d: "原文片段、官方百科、公开书评" },
                    { n: "02", t: "分级", d: "标出信源强弱与二手程度" },
                    { n: "03", t: "交叉", d: "独立来源互证，不孤证定案" },
                    { n: "04", t: "判定", d: "可量化则量化，不可则定性" },
                    { n: "05", t: "保留", d: "确认度、异文与待补一起留下" },
                  ].map((step, i) => (
                    <div key={step.n} className="relative bg-ink-900/80 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="numeral text-[10px] text-gold/60">{step.n}</span>
                        {i < 4 && <span className="hidden text-[9px] text-gold/30 sm:block">→</span>}
                      </div>
                      <p className="mt-1.5 text-[11.5px] text-parchment">{step.t}</p>
                      <p className="mt-1 text-[9px] leading-[1.7] text-faint">{step.d}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden border border-line bg-ink-900/35">
                <div className="overflow-x-auto">
                  <table className="lore-table min-w-[680px]">
                    <thead>
                      <tr>
                        <th>可信度</th>
                        <th>信源类型</th>
                        <th>使用方式</th>
                        <th>限制</th>
                        <th>本站标记</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sourceTiers.map((tier) => (
                        <tr key={tier.name}>
                          <td className="whitespace-nowrap !text-gold/85">{tier.tier}</td>
                          <td className="whitespace-nowrap !text-parchment-2">{tier.name}</td>
                          <td>{tier.use}</td>
                          <td>{tier.limit}</td>
                          <td><ConfidenceBadge value={tier.confidence} compact /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="surface p-5">
                  <div className="flex items-center gap-2">
                    <Icon name="book" size={13} className="text-gold/70" />
                    <h3 className="text-[13px] text-parchment">引用规则</h3>
                  </div>
                  <ol className="mt-3 space-y-2.5">
                    {citationRules.map((rule, index) => (
                      <li key={rule} className="flex gap-2.5 text-[10.5px] leading-[1.85] text-parchment-3">
                        <span className="numeral shrink-0 text-[9px] text-gold/55">0{index + 1}</span>
                        {rule}
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="surface p-5">
                  <div className="flex items-center gap-2">
                    <Icon name="seal" size={13} className="text-gold/70" />
                    <h3 className="text-[13px] text-parchment">与两套方法论文档的关系</h3>
                  </div>
                  <p className="mt-3 text-[10.5px] leading-[1.9] text-parchment-3">
                    底本原本是《战力量级体系》与《材质与破坏能量数据库》在《龙符》上的应用记录。本站不重新定义 0.2、0.11、3.10.3 等规则，
                    只呈现它们在本作材料上的应用方式。规则编号保留，完整定义不在本站展开。
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["0.2 虚词默认", "0.11 掌控等价", "0.15 有限资源", "3.10.3 五信号", "3.10.4 序数"].map((rule) => (
                      <Tag key={rule} tone="slate">{rule}</Tag>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <InfoNote title="本站做了什么">
                  通读底本全文，按其结构重建世界、修行、法宝、人物、战力与考据六个板块；用百度百科、纵横百科、公开书评与海外章节引文补充作品背景。
                  对补充信息单独标记，不并入核心判定。页面中的图像为原创生成的概念插画，仅用于氛围呈现。
                </InfoNote>
                <InfoNote value="disputed" title="本站没有做什么">
                  没有获得小说全文并逐章复核；没有对每一处章节摘录做原文比对；没有把二手人物结局当作定论；没有验证读者整理的每一个境界数值。
                  因此，“公开资料补充”只能用于理解故事，不足以独立支撑战力结论。
                </InfoNote>
              </div>
            </section>

            <section className="py-2">
              <div className="surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                  <Eyebrow noRule>ITERATION LOG · V1.2</Eyebrow>
                  <h3 className="mt-1.5 text-[15px] text-parchment">这一轮加了什么</h3>
                  <p className="mt-2 max-w-2xl text-[10.5px] leading-[1.9] text-parchment-3">
                    新增“灵物志”13 条、法宝对比篮、世界观圆环图、量级尺、三十六变选择轮、人物关系星图、关联条目跳转与复制链接；补齐了首页的馆藏人物与四馆入口。
                    页内跳转、分区 URL、字体、弹窗与对比篮定位重新核过一遍。所有新增内容仍遵守同一条规则：公开资料不进主判定，推测量级始终带保留标签。
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <div className="border border-line px-3 py-2 text-center">
                    <p className="numeral text-[20px] leading-none text-gold-2">13</p>
                    <p className="mt-1 text-[8px] text-faint">灵物</p>
                  </div>
                  <div className="border border-line px-3 py-2 text-center">
                    <p className="numeral text-[20px] leading-none text-jade-2">4</p>
                    <p className="mt-1 text-[8px] text-faint">交互图解</p>
                  </div>
                  <div className="border border-line px-3 py-2 text-center">
                    <p className="numeral text-[20px] leading-none text-cinnabar-2">0</p>
                    <p className="mt-1 text-[8px] text-faint">控制台报错</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="border-t border-line py-10 md:py-14">
              <SectionHeading
                index="07 / B"
                en="CONTENT MAP"
                title="底本目录 → 本站页面"
                description="完整映射，确保原始文档的九个主章节没有在视觉化过程中被丢掉。"
              />
              <div className="grid gap-2 sm:grid-cols-2">
                {contentMapping.map((item) => (
                  <a key={item.source} href={item.href} className="group flex items-center justify-between gap-3 border border-line bg-ink-900/35 px-4 py-3 transition-colors hover:border-gold/35">
                    <span className="text-[10.5px] text-parchment-3">
                      <span className="text-gold/65">{item.source}</span>
                      <span className="mx-2 text-faint">→</span>
                      {item.site}
                    </span>
                    <Icon name="arrow-up-right" size={12} className="shrink-0 text-faint transition-colors group-hover:text-gold" />
                  </a>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === "method" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="07 / C"
                en="METHODS APPLIED"
                title="判定不是第六感，是同一套工具反复使用"
                description="以下规则来自底本引用的方法论文档。这里只记录它们在《龙符》上的具体用法：哪条证据被采信，哪条被降级，为什么。"
                action={<ConfidenceBadge value="confirmed" compact />}
              />
              <div className="grid gap-2.5 md:grid-cols-2">
                {methodApplications.map((method) => (
                  <article key={method.code} className="surface p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="border border-gold/35 px-2 py-1 font-latin text-[11px] text-gold-2">{method.code}</span>
                        <h3 className="text-[12.5px] text-parchment">{method.name}</h3>
                      </div>
                      <Icon name="scale" size={14} className="shrink-0 text-gold/45" />
                    </div>
                    <p className="mt-3 text-[11px] leading-[1.9] text-parchment-3">{method.usage}</p>
                  </article>
                ))}
              </div>

              <div className="mt-5 surface p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Eyebrow noRule>READING DISCIPLINE</Eyebrow>
                    <h3 className="mt-1.5 text-[15px] text-parchment">四个直接的判定示例</h3>
                  </div>
                  <Tag tone="cinnabar">保留可反驳性</Tag>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    ["旁白 > 角色台词", "混沌“真正无限”来自旁白定调，证据力高于楼拜月祭祀演讲中的“人心无限”。", "confirmed"],
                    ["实体化悖论", "天界被比大小、被化为碎片，因此“无尽”不能按数学无限处理。", "confirmed"],
                    ["机制检验", "龙符有清楚来源，但“超脱”系列缺乏机制，所以强度留白。", "disputed"],
                    ["可数计数", "1001 尊主角是一个具体总数，不是递推结构，更不是指数塔。", "confirmed"],
                  ].map(([title, text, conf]) => (
                    <div key={title} className="border border-line bg-ink-850/35 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] text-parchment">{title}</p>
                        <ConfidenceBadge value={conf as "confirmed" | "disputed"} compact />
                      </div>
                      <p className="mt-2 text-[10.5px] leading-[1.8] text-parchment-3">{text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === "contradictions" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="07 / D"
                en="TEXTUAL DISPUTES"
                title="五处异文与矛盾"
                description="对不上的材料不抹平。以下每一条都保留各方说法、可能解释与当前状态。没有足够证据时，本站选择并列，而不是替作者收束。"
                action={<Tag tone="cinnabar">不强行统一</Tag>}
              />
              <div className="space-y-3">
                {contradictionLog.map((entry, index) => (
                  <details key={entry.title} open={index === 0} className="group border border-line bg-ink-900/40">
                    <summary className="flex items-start justify-between gap-3 p-4 sm:p-5">
                      <div className="flex gap-3.5">
                        <span className="numeral mt-0.5 shrink-0 text-[18px] leading-none text-cinnabar/50">{String(index + 1).padStart(2, "0")}</span>
                        <div>
                          <h3 className="text-[12.5px] leading-6 text-parchment">{entry.title}</h3>
                          <p className="mt-1 text-[9px] tracking-[0.04em] text-cinnabar-2/75">{entry.status}</p>
                        </div>
                      </div>
                      <Icon name="chevron-down" size={14} className="details-chevron mt-1 shrink-0 text-faint transition-transform" />
                    </summary>
                    <div className="border-t border-line px-4 pb-5 sm:px-5">
                      <div className="mt-4">
                        <p className="micro-label">EVIDENCE</p>
                        <p className="mt-1.5 text-[11px] leading-[1.9] text-parchment-3">{entry.evidence}</p>
                      </div>
                      <div className="mt-3">
                        <p className="micro-label">POSSIBLE EXPLANATIONS</p>
                        <ul className="mt-2 space-y-1.5">
                          {entry.options.map((option) => (
                            <li key={option} className="flex gap-2 text-[10.5px] leading-[1.85] text-parchment-3">
                              <span className="mt-[7px] h-1 w-1 shrink-0 rotate-45 border border-gold/45" />
                              {option}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="mt-3 text-[9.5px] text-faint">当前处理 · {entry.status}</p>
                    </div>
                  </details>
                ))}
              </div>
              <InfoNote value="disputed" title="一处特别重要的异文" className="mt-4">
                底本称古尘沙首创并修成非有无不朽；公开资料却称昊玄先修成此境并缔造心灵网络，随后被古尘沙抹除。
                两种叙述不能同时按字面成立。在拿到可核对的原文之前，本站并列保留，两处都保留，不把任何一方当作最终答案。
              </InfoNote>
            </section>
          </div>
        )}

        {tab === "questions" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="07 / E"
                en="OPEN QUESTIONS"
                title="待补清单：八块尚未钉住的拼图"
                description="这不是“以后有空再说”的列表，而是会直接改变结论强度的缺口。缺少底部尺寸，整条世界阶梯的绝对值就悬空；缺少成长战绩，角色曲线就不能插值。"
                action={<Tag tone="gold">优先级不等于可忽略</Tag>}
              />
              <div className="grid gap-2.5 md:grid-cols-2">
                {openQuestions.map((question) => (
                  <article key={question.index} className="flex gap-4 border border-line bg-ink-900/35 p-4 transition-colors hover:border-gold/30 sm:p-5">
                    <span className="numeral shrink-0 text-[22px] leading-none text-gold/30">{question.index}</span>
                    <div>
                      <h3 className="text-[12px] leading-6 text-parchment">{question.title}</h3>
                      <p className="mt-1.5 text-[10.5px] leading-[1.85] text-parchment-3">{question.text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="border border-line bg-ink-900/35 p-4">
                  <p className="text-[10px] text-gold/75">需要什么材料</p>
                  <p className="mt-1.5 text-[10.5px] leading-[1.8] text-parchment-3">更完整的正文、可核章节号、原文片段或作者设定集。</p>
                </div>
                <div className="border border-line bg-ink-900/35 p-4">
                  <p className="text-[10px] text-gold/75">补齐后会怎样</p>
                  <p className="mt-1.5 text-[10.5px] leading-[1.8] text-parchment-3">可能改变世界阶梯的绝对值与个别角色的定位，但不一定会改变“不可计算扩张率”的核心判断。</p>
                </div>
                <div className="border border-line bg-ink-900/35 p-4">
                  <p className="text-[10px] text-gold/75">本站态度</p>
                  <p className="mt-1.5 text-[10.5px] leading-[1.8] text-parchment-3">在补齐前保持空缺，不用更大的形容词掩盖资料不足。</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === "links" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="07 / F"
                en="EXTERNAL SOURCES"
                title="外部信源"
                description="以下链接用于考据与补充，不在运行时加载任何站外资源。所有图片、字体与样式均已本地化；外部网页只作为文字信源与延伸阅读。"
                action={<ConfidenceBadge value="supplement" compact />}
              />
              <div className="grid gap-2.5">
                {sourceLinks.map((link, index) => (
                  <a
                    key={link.title}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid gap-3 border border-line bg-ink-900/35 p-4 transition-colors hover:border-gold/35 sm:grid-cols-[32px_1.2fr_0.7fr_1.3fr_16px] sm:items-center sm:gap-4"
                  >
                    <span className="numeral text-[10px] text-gold/45">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="text-[12px] text-parchment transition-colors group-hover:text-gold-2">{link.title}</p>
                      <p className="mt-1 text-[9px] text-faint">{link.publisher} · {link.type}</p>
                    </div>
                    <span className="w-fit border border-line px-2 py-1 text-[9px] text-parchment-3">{link.type}</span>
                    <p className="text-[10px] leading-[1.75] text-faint">用途 · {link.used}</p>
                    <Icon name="arrow-up-right" size={13} className="text-faint transition-colors group-hover:text-gold" />
                  </a>
                ))}
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                <div className="surface p-5">
                  <Eyebrow noRule>SUPPLEMENTED FROM PUBLIC SOURCES</Eyebrow>
                  <h3 className="mt-1.5 text-[14px] text-parchment">公开检索补全了什么</h3>
                  <ul className="mt-3 space-y-2">
                    {[
                      "作品档案：作者、平台、连载区间、章节与字数的公开统计（各平台不一，已注明）。",
                      "人物补遗 12 位：把无龙内阁、永界与旧天庭的参与者补入图谱，单独标记为“资料补充”。",
                      "法宝补遗：天帝宝座、天界日月、苍生之愿球体、无龙葫芦等的公开描述，不并入底本主判定。",
                      "剧情梗概：从祭天符诏到人间界与多元宇宙的故事阶段，用于理解设定所依附的情节。",
                      "异文记录：昊玄与非有无不朽、古踏仙终局、古新剑吞噬冒牌古踏仙等，均并列保留。",
                      "灵物补遗：从纵横百科整理 13 条丹药、异水与天材地宝，作为“破境资源”而非战力主链。",
                    ].map((line, index) => (
                      <li key={line} className="flex gap-2.5 text-[10.5px] leading-[1.85] text-parchment-3">
                        <span className="numeral shrink-0 text-[9px] text-gold/55">0{index + 1}</span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="surface p-5">
                  <Eyebrow noRule>ASSETS & SELF-CHECK</Eyebrow>
                  <h3 className="mt-1.5 text-[14px] text-parchment">素材与自检记录</h3>
                  <div className="mt-3 space-y-2.5 text-[10.5px] leading-[1.85] text-parchment-3">
                    <p>
                      <span className="text-gold/85">图像 · </span>
                      10 张原创生成的概念插画，存放在 <code className="font-latin text-gold-2/90">images/</code>，全部使用相对路径本地引用；不作为官方设定或事实证据。
                    </p>
                    <p>
                      <span className="text-gold/85">字体 · </span>
                      思源宋体、马善政毛笔楷书与 Cormorant Garamond 均已做字形子集化，本地随样式打包，不依赖字体 CDN。
                    </p>
                    <p>
                      <span className="text-gold/85">已检查 · </span>
                      8 个页面在 320 / 375 / 390 / 768 / 1024 / 1280 / 1440 / 1920 宽度下无横向溢出；导航、分区标签、证据筛选、搜索、人物 / 法宝弹窗、复制链接、随机档案、画廊灯箱、关系星图节点、法宝对比篮与 SVG 图例均已实际点击验证；字体与图片全部本地加载，无 404，浏览器控制台无报错。
                    </p>
                    <p>
                      <span className="text-cinnabar-2/90">未检查 · </span>
                      未取得小说全文逐章比对；未验证所有二手人物结局；没有音频，因此不涉及配音或配乐验收。
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-3 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="surface p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <Eyebrow noRule>HOW TO CITE</Eyebrow>
                      <h3 className="mt-1.5 text-[14px] text-parchment">引用本站</h3>
                    </div>
                    <button onClick={copyCitation} className={cn("chip", copied && "!border-jade/45 !text-jade-2")}>
                      <Icon name={copied ? "check" : "copy"} size={11} />
                      {copied ? "已复制" : "复制"}
                    </button>
                  </div>
                  <p className="mt-3 border border-line bg-ink-850/40 p-3 text-[10px] leading-[1.85] text-parchment-3">
                    龙符·天宪考：《龙符》世界观与战力考据库（2026）。底本：《龙符》世界观与战力综合分析，{site.sourceDoc.repo}。
                  </p>
                  <p className="mt-2 text-[9px] leading-[1.75] text-faint">
                    若引用具体判断，请一并注明其确认度与底本章节号。不要丢弃“存疑”标记。
                  </p>
                </div>
                <div className="border border-line bg-ink-900/35 p-5">
                  <p className="text-[10px] tracking-[0.1em] text-gold/75">版权与免责声明</p>
                  <p className="mt-2 text-[10px] leading-[1.85] text-faint">
                    本站为非官方同人研究，不代表梦入神机、纵横中文网及任何衍生作品官方。《龙符》及相关名称、设定版权归原作者与权利方所有。
                    本站不提供小说全文，不售卖任何内容，不复制长段原文。
                  </p>
                  <p className="mt-2 text-[10px] leading-[1.85] text-faint">
                    页面插画为原创生成的概念图，仅作氛围表达，不代表官方视觉设定；如与官方设定冲突，以官方为准。
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        <Divider label="回到开始，带着证据再读一遍" className="my-2" />
        <section className="relative mt-8 overflow-hidden border border-gold/20 bg-ink-900">
          <img src="images/world-ladder.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/40" />
          <div className="relative z-10 flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <Eyebrow>RETURN TO THE THESIS</Eyebrow>
              <h2 className="mt-2 display-title text-[24px] text-parchment">先读结论，再看证据。</h2>
              <p className="mt-2 max-w-lg text-[11.5px] leading-[1.9] text-parchment-3">
                世界 ×1.0、微尘到中千 ×10⁶、大千断层、混沌未坐实、古尘沙不可计算扩张率。五个结论，仍然等你去拆。
              </p>
            </div>
            <a href="#/" className="btn-primary shrink-0">
              回到天宪总览 <Icon name="arrow-right" size={14} />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

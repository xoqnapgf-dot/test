import { useEffect, useMemo, useState } from "react";
import { factions, glossary, site, timeline } from "../data/content";
import { cn } from "../utils/cn";
import { settleTabChange, syncPageTab } from "../lib/navigation";
import { ImageBanner, PageTabs, VisualFigure } from "../components/enhance";
import { CharacterSigil } from "../components/visuals";
import { Icon } from "../components/Icon";
import {
  ConfidenceBadge,
  Divider,
  Eyebrow,
  InfoNote,
  JumpTag,
  PageHeader,
  SectionHeading,
  Tag,
} from "../components/ui";

type ChronicleTab = "timeline" | "factions" | "glossary" | "novel";

const tabs: { id: ChronicleTab; label: string; en: string; count: string }[] = [
  { id: "timeline", label: "剧情年表", en: "CHRONICLE", count: "11" },
  { id: "factions", label: "势力网络", en: "FACTIONS", count: "10" },
  { id: "glossary", label: "术语辞典", en: "GLOSSARY", count: "24" },
  { id: "novel", label: "作品档案", en: "THE NOVEL", count: "01" },
];

const glossaryCategories = ["全部", "世界", "体系", "法宝", "功法", "资质", "机制", "方法"];

const powerFlow = [
  { name: "大永王朝", sub: "人间秩序", glyph: "永" },
  { name: "靖仙司", sub: "仙道治理", glyph: "靖" },
  { name: "无龙内阁", sub: "异数班底", glyph: "无" },
  { name: "永界", sub: "新世界", glyph: "永" },
  { name: "人间界", sub: "多界融合", glyph: "人" },
];

export function ChroniclePage({ query }: { query: Record<string, string> }) {
  const initialTab: ChronicleTab = query.term ? "glossary" : query.faction ? "factions" : query.tab && tabs.some((t) => t.id === query.tab) ? (query.tab as ChronicleTab) : "timeline";
  const [tab, setTab] = useState<ChronicleTab>(initialTab);
  const [termQuery, setTermQuery] = useState(query.term ?? "");
  const [termCategory, setTermCategory] = useState("全部");

  const changeTab = (next: ChronicleTab) => {
    setTab(next);
    settleTabChange();
    syncPageTab("chronicle", "tab", next);
  };

  useEffect(() => {
    if (!query.faction) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`faction-${query.faction}`);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 132;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        el.classList.add("!border-gold/60", "bg-gold/[0.05]");
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query.faction]);

  const filteredTerms = useMemo(() => {
    const q = termQuery.trim();
    return glossary.filter((entry) => {
      if (termCategory !== "全部" && entry.category !== termCategory) return false;
      if (q && !`${entry.term} ${entry.def} ${entry.category}`.includes(q)) return false;
      return true;
    });
  }, [termCategory, termQuery]);

  return (
    <div className="pb-16">
      <div className="page-wrap">
        <PageHeader
          art="images/heavenly-court.jpg"
          seal="势"
          index="06"
          en="CHRONICLE & FACTIONS"
          title="剧情 · 势力"
          description="从大永王朝的一场夺嫡，到无龙内阁、永界与人间界。剧情梗概多数来自公开百科与书评，已单独标注；术语与结构判定来自底本。两条线不混写。"
          meta={
            <>
              <JumpTag href="#/chronicle?tab=novel" tone="gold">东方玄幻</JumpTag>
              <JumpTag href="#/chronicle?tab=timeline">{site.novel.chapters} · 剧情年表</JumpTag>
              <JumpTag href="#/chronicle?tab=factions" tone="jade">势力网络</JumpTag>
              <JumpTag href="#/chronicle?tab=glossary" tone="slate">术语辞典</JumpTag>
            </>
          }
          aside={
            <div className="w-full max-w-[290px] border border-line bg-ink-900/50 p-4">
              <p className="micro-label">THE NOVEL</p>
              <div className="mt-3 flex items-end gap-3">
                <span className="font-display text-[36px] leading-none text-parchment">龙符</span>
                <span className="pb-1 text-[10px] text-gold/70">梦入神机</span>
              </div>
              <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-[10px] leading-[1.8] text-parchment-3">
                <p className="flex justify-between gap-3"><span className="text-faint">连载</span><span>2015.12.31 — 2018.01.25</span></p>
                <p className="flex justify-between gap-3"><span className="text-faint">平台</span><span>纵横中文网</span></p>
                <p className="flex justify-between gap-3"><span className="text-faint">字数</span><span>约 359 万字</span></p>
                <p className="flex justify-between gap-3"><span className="text-faint">衍生</span><span>漫画《王道天下》</span></p>
              </div>
            </div>
          }
        />
      </div>

      <div className="sticky top-[58px] z-20 border-y border-line bg-ink-950/94 backdrop-blur-xl md:top-[64px]">
        <PageTabs
          items={tabs.map((item) => ({ id: item.id, label: item.label, en: item.en, count: item.count }))}
          active={tab}
          onChange={(id) => changeTab(id as ChronicleTab)}
        />
      </div>

      <div className="page-wrap">
        {tab === "timeline" && (
          <div className="pt-6">
            <ImageBanner
              src="images/heavenly-court.jpg"
              alt="星河之上的天界宫廷概念图"
              eyebrow="FROM THE THRONE ROOM TO THE HUMAN REALM"
              title="一个王朝的宫墙，最终容不下“众生”这两个字。"
              description="《龙符》的故事从大永王朝开始，却不断把尺度抬高：江湖、仙道、天界、多元宇宙。真正不变的问题是——谁有资格替众生制定规则？"
            >
              <Tag tone="gold">大永王朝</Tag>
              <Tag>无龙内阁</Tag>
              <Tag tone="jade">永界 / 人间界</Tag>
            </ImageBanner>
          </div>
        )}
        {tab === "timeline" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="06 / A"
                en="STORY ARC"
                title="从宗学课堂，到多元宇宙"
                description="年表按叙事阶段拆分，不按现实连载时间。部分节点同时给到底本与公开资料标记；蓝色条目是故事梗概，不代表战力判定，也不保证逐章精确。"
                action={<ConfidenceBadge value="supplement" compact />}
              />
              <div className="relative">
                <span className="absolute bottom-6 left-[15px] top-6 w-px bg-gradient-to-b from-gold/20 via-gold/35 to-cinnabar/30 md:left-[83px]" />
                <div className="space-y-3">
                  {timeline.map((event, index) => (
                    <article key={event.title} className="relative flex gap-4 md:gap-6">
                      <div className="relative z-10 hidden w-[68px] shrink-0 flex-col items-end pt-1 md:flex">
                        <span className="text-[9px] tracking-[0.1em] text-gold/70">{event.era}</span>
                        <span className="numeral mt-1 text-[9px] text-faint">{String(index + 1).padStart(2, "0")}</span>
                      </div>
                      <span className="relative z-10 mt-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-ink-900 md:ml-[-15px]">
                        <span className={cn("h-1.5 w-1.5 rounded-full", event.confidence === "confirmed" ? "bg-gold" : "bg-[#8d99a8]")} />
                      </span>
                      <div className="min-w-0 flex-1 border border-line bg-ink-900/35 p-4 transition-colors hover:border-gold/30 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-[9px] tracking-[0.08em] text-gold/65 md:hidden">{event.era}</span>
                            <h3 className="text-[13.5px] text-parchment">{event.title}</h3>
                            <ConfidenceBadge value={event.confidence} compact />
                          </div>
                          <span className="text-[8.5px] text-faint">{event.source}</span>
                        </div>
                        <p className="mt-2 text-[11.5px] leading-[1.9] text-parchment-3">{event.text}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
              <div className="mt-5">
                <VisualFigure
                  src="images/human-realm.jpg"
                  alt="命运长河流经无数世界的概念插画"
                  index="CLOSING PLATE · 命运长河"
                  aspect="aspect-[16/9] md:aspect-[21/8]"
                  caption="后期叙事把神界、天界、地界与永界汇入人间界。尺度看似无限扩张，真正被反复追问的却仍是：谁在替众生安排奇遇与命运？"
                />
                <div className="mt-2 flex flex-col items-start justify-between gap-1 border border-line bg-ink-900/35 px-3.5 py-2.5 text-[9px] text-faint sm:flex-row sm:items-center">
                  <span>原创概念图 · 不代表官方设定。图像不参与世界尺度换算。</span>
                  <a href="#/sources" className="text-gold/70 hover:text-gold-2">素材与信源说明 →</a>
                </div>
              </div>

              <InfoNote value="disputed" title="年表不是战力表" className="mt-5">
                剧情越往后，概括的二手性越强。尤其天帝、古踏仙、古新剑的终局细节，各来源存在明显差异；底本只确认“天帝与古踏仙止步永不朽”。
                阅读年表时，请把“发生了什么”与“这能证明多强”分开。
              </InfoNote>
            </section>
          </div>
        )}

        {tab === "factions" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="06 / B"
                en="POWER NETWORK"
                title="势力网络"
                description="从人间王朝到天界秩序，势力的关系不是简单的正邪，而是“谁制定规则、谁被规则治理”。卡片为背景补遗，命名与归属以底本及公开条目为准。"
                action={<ConfidenceBadge value="supplement" compact />}
              />

              <div className="surface mb-5 overflow-hidden p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="micro-label">主线：治理与造界</span>
                  <span className="text-[8.5px] text-faint">由左至右 · 非线性继承</span>
                </div>
                <div className="scroll-x flex min-w-0 items-center gap-1.5 pb-1">
                  {powerFlow.map((node, index) => (
                    <div key={`${node.name}-${index}`} className="flex shrink-0 items-center gap-1.5">
                      <div className="flex min-w-[96px] flex-col items-center border border-line bg-ink-850/55 px-3 py-3 text-center sm:min-w-[112px]">
                        <span className="font-display text-[20px] text-gold/75">{node.glyph}</span>
                        <span className="mt-1 text-[10px] text-parchment-2">{node.name}</span>
                        <span className="mt-0.5 text-[8px] text-faint">{node.sub}</span>
                      </div>
                      {index < powerFlow.length - 1 && <Icon name="chevron-right" size={12} className="text-gold/35" />}
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
                  <span className="micro-label shrink-0 !text-cinnabar/70">外部张力</span>
                  <div className="flex flex-wrap gap-1.5">
                    {["天庭 · 天帝", "天道秩序", "旧世界意志", "太古七十二玄门", "蛮族 / 魔族 / 妖族"].map((item) => (
                      <span key={item} className="border border-cinnabar/20 bg-cinnabar/[0.035] px-2 py-1 text-[9px] text-parchment-3">{item}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-2">
                {factions.map((faction, index) => (
                  <article id={`faction-${faction.name}`} key={faction.name} className="group surface-soft relative flex scroll-mt-32 gap-4 overflow-hidden p-4 transition-colors hover:border-gold/35 sm:p-5">
                    <span className="absolute -right-2 -top-4 select-none font-display text-[65px] leading-none text-parchment/[0.03]">{faction.glyph}</span>
                    <div className="relative z-10 h-11 w-11 shrink-0">
                      <CharacterSigil glyph={faction.glyph} tone={index % 4 === 0 ? "gold" : index % 4 === 1 ? "jade" : index % 4 === 2 ? "cinnabar" : "slate"} size={44} />
                    </div>
                    <div className="relative z-10 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[13px] text-parchment">{faction.name}</h3>
                        <Tag tone="slate">{faction.tier}</Tag>
                      </div>
                      <p className="mt-0.5 font-latin text-[8px] tracking-[0.14em] text-faint">{faction.en}</p>
                      <p className="mt-2 text-[10.5px] leading-[1.85] text-parchment-3">{faction.note}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === "glossary" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="06 / C"
                en="GLOSSARY"
                title="术语辞典"
                description="同一个词在不同来源里可能有不同口径。这里优先采用底本定义；公开资料的补充口径会在条目中明确写出。可以直接搜索“真无限”“无龙心法”“不朽”等关键词。"
                action={
                  <div className="relative">
                    <Icon name="search" size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
                    <input
                      value={termQuery}
                      onChange={(event) => setTermQuery(event.target.value)}
                      placeholder="搜索术语"
                      className="h-8 w-[150px] border border-line bg-ink-850/70 pl-8 pr-2 text-[11px] text-parchment outline-none placeholder:text-faint focus:border-gold/40"
                      aria-label="搜索术语"
                    />
                  </div>
                }
              />
              <div className="scroll-x mb-4 flex gap-1.5">
                {glossaryCategories.map((category) => {
                  const count = category === "全部" ? glossary.length : glossary.filter((entry) => entry.category === category).length;
                  return (
                    <button
                      key={category}
                      onClick={() => setTermCategory(category)}
                      className={cn("chip shrink-0 px-3", termCategory === category && "!border-gold/55 !bg-gold/10 !text-parchment")}
                    >
                      {category}
                      <span className="numeral text-[9px] text-gold/55">{count}</span>
                    </button>
                  );
                })}
              </div>
              {filteredTerms.length === 0 ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 border border-dashed border-line">
                  <Icon name="book" size={22} className="text-gold/40" />
                  <p className="text-[12.5px] text-parchment-3">没有找到“{termQuery}”</p>
                  <button onClick={() => { setTermQuery(""); setTermCategory("全部"); }} className="chip">清空筛选</button>
                </div>
              ) : (
                <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                  {filteredTerms.map((entry) => (
                    <article
                      key={entry.term}
                      className={cn(
                        "border border-line bg-ink-900/35 p-4 transition-colors hover:border-gold/30",
                        termQuery && entry.term.includes(termQuery) && "border-gold/45 bg-gold/[0.035]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[12.5px] text-parchment">{entry.term}</h3>
                        <span className="text-[8.5px] tracking-[0.08em] text-gold/60">{entry.category}</span>
                      </div>
                      <p className="mt-2 text-[10.5px] leading-[1.9] text-parchment-3">{entry.def}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {tab === "novel" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="06 / D"
                en="THE NOVEL"
                title="作品档案"
                description="《龙符》是梦入神机的第八部长篇，也是一次从“人人成龙”的理想出发，最后把问题推到“谁来定义众生”的写作。以下信息来自公开资料，平台字数统计存在差异。"
                action={<ConfidenceBadge value="supplement" />}
              />
              <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="relative overflow-hidden border border-gold/20 bg-ink-900">
                  <img src="images/talisman.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/75 to-ink-950/20" />
                  <div className="relative z-10 flex min-h-[380px] flex-col justify-between p-6 sm:p-8">
                    <div className="flex items-start justify-between">
                      <span className="border border-gold/30 bg-ink-950/50 px-2 py-1 text-[8.5px] tracking-[0.16em] text-gold-2">WORK NO. 08</span>
                      <span className="font-display text-[23px] text-cinnabar/75">符</span>
                    </div>
                    <div>
                      <p className="text-[9px] tracking-[0.16em] text-gold/70">MENG RU SHEN JI</p>
                      <h2 className="mt-2 font-display text-[54px] leading-none text-parchment sm:text-[66px]">龙符</h2>
                      <p className="mt-4 max-w-sm text-[11.5px] leading-[1.95] text-parchment-3">
                        苍茫大地，未来变革，混乱之中，龙蛇并起，谁是真龙，谁又是蟒蛇？或是天地众生，皆可成龙？
                      </p>
                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {site.novel.themes.map((theme) => (
                          <span key={theme} className="border border-line bg-ink-950/35 px-2 py-1 text-[9px] text-parchment-3">{theme}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="surface p-5">
                    <div className="flex items-center justify-between">
                      <Eyebrow noRule>PUBLICATION FACTS</Eyebrow>
                      <span className="text-[8.5px] text-faint">公开资料整理</span>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3">
                      {[
                        ["作者", site.novel.author],
                        ["本名", site.novel.authorRealName],
                        ["类型", site.novel.genre],
                        ["平台", site.novel.platform],
                        ["连载", site.novel.serialized],
                        ["章节", site.novel.chapters],
                        ["字数", site.novel.words],
                        ["衍生", site.novel.adaptation],
                      ].map(([label, value]) => (
                        <div key={label} className="border-b border-line/70 pb-2">
                          <dt className="text-[8.5px] text-faint">{label}</dt>
                          <dd className="mt-1 text-[10.5px] text-parchment-3">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 text-[9px] leading-[1.75] text-faint">
                      各平台字数统计不一（可见 348.5 / 354 / 358.84 / 359.6 万等），章节号也有 1149 / 1153 的差异。本站不强行统一成一个精确数。
                    </p>
                  </div>
                  <div className="surface p-5">
                    <Eyebrow noRule>STORY IN ONE PARAGRAPH</Eyebrow>
                    <p className="mt-2 text-[11.5px] leading-[1.95] text-parchment-3">{site.novel.premise}</p>
                  </div>
                  <div className="border border-line bg-ink-900/35 p-4">
                    <p className="text-[10.5px] leading-[1.85] text-parchment-3">
                      <span className="text-gold/85">本站阅读顺序：</span>
                      世界结构 → 修行体系 → 法宝神器 → 人物图谱 → 战力判定 → 剧情势力 → 考据说明。
                      先建立尺子，再看角色，最后才看流传结论；这样不容易被“无限”“超脱”“最强”带走。
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {[
                  { number: "01", title: "从夺嫡开始", text: "大永王朝、十九皇子、祭天符诏与天子封神术，构成前半段最传统的王朝逆袭叙事。" },
                  { number: "02", title: "转向文明实验", text: "靖仙司、苍生之愿球体、无龙内阁与无龙心法，把个人修行变成组织与制度的设计。" },
                  { number: "03", title: "抬升为规则之争", text: "龙符、永界、人间界与多元宇宙，将矛盾推到“谁替众生定义不朽”的层级。" },
                ].map((item) => (
                  <div key={item.number} className="border border-line bg-ink-900/35 p-4">
                    <span className="numeral text-[10px] text-gold/50">{item.number}</span>
                    <p className="mt-1.5 text-[11.5px] text-parchment">{item.title}</p>
                    <p className="mt-1.5 text-[10.5px] leading-[1.8] text-parchment-3">{item.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        <Divider label="故事看完，回到方法论" className="my-2" />
        <section className="mt-8 flex flex-col items-start justify-between gap-5 border border-gold/20 bg-ink-900/60 p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <Eyebrow>NEXT · METHOD</Eyebrow>
            <h2 className="mt-2 display-title text-[23px] text-parchment">每个“已确认”，都该能被追溯。</h2>
            <p className="mt-2 max-w-lg text-[11.5px] leading-[1.9] text-parchment-3">
              信源分级、引用规则、方法论应用记录、五处未决异文与八项待补清单。最后一页，是整座档案的地基。
            </p>
          </div>
          <a href="#/sources" className="btn-primary shrink-0">
            阅读考据说明 <Icon name="arrow-right" size={14} />
          </a>
        </section>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  celestialGrades,
  celestialTechnique,
  daoSetMeta,
  daoStages,
  immortalExtensions,
  immortalLayers,
  mortalRealms,
  nonBeingSubstages,
  numericalTraps,
  qualifications,
  supplementalTechniques,
  techniqueGrades,
  transformationConflict,
  type DaoSet,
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
import { filterModeLabel, matchesFilter, useEvidenceFilter } from "../lib/context";
import { settleTabChange, syncPageTab } from "../lib/navigation";
import { ImageBanner, PageTabs, ScopeNote } from "../components/enhance";
import { VariationWheel } from "../components/loreArt";

type TabKey = "overview" | "dao" | "immortal" | "systems";

const tabs: { id: TabKey; label: string; en: string; count: string }[] = [
  { id: "overview", label: "境界总览", en: "OVERVIEW", count: "4" },
  { id: "dao", label: "道境三十六变", en: "THIRTY-SIX", count: "36" },
  { id: "immortal", label: "不朽十层", en: "AMARANTH", count: "10+" },
  { id: "systems", label: "天道 · 资质 · 功法", en: "SYSTEMS", count: "3" },
];

const setOrder: DaoSet[] = ["shape", "soul", "immortal", "creation"];

export function CultivationPage({ query }: { query: Record<string, string> }) {
  const initialTab: TabKey =
    query.stage ? "dao" : query.layer ? "immortal" : query.tab && tabs.some((tab) => tab.id === query.tab) ? (query.tab as TabKey) : "overview";
  const [tab, setTab] = useState<TabKey>(initialTab);
  const [stageSet, setStageSet] = useState<DaoSet | "all">("all");
  const [stageQuery, setStageQuery] = useState("");
  const [focusStage, setFocusStage] = useState(18);
  const { mode, setMode } = useEvidenceFilter();

  const filteredStages = useMemo(() => {
    const q = stageQuery.trim();
    return daoStages.filter((stage) => {
      const inSet = stageSet === "all" || stage.set === stageSet;
      if (!inSet) return false;
      if (!q) return true;
      return `${stage.num} ${stage.name} ${stage.effect} ${stage.note ?? ""} ${stage.anchor ?? ""}`.includes(q);
    }).filter((stage) => matchesFilter(stage.confidence, mode));
  }, [mode, stageQuery, stageSet]);

  const milestoneStages = daoStages.filter((stage) => stage.milestone && matchesFilter(stage.confidence, mode));
  const visibleLayers = immortalLayers.filter((layer) => matchesFilter(layer.confidence, mode));
  const visibleMortalRealms = mortalRealms.filter((realm) => matchesFilter(realm.confidence, mode));

  useEffect(() => {
    const target = query.stage ? `stage-${query.stage}` : query.layer ?? null;
    if (!target) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(target);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 132;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        el.classList.add("ring-1", "ring-gold/60");
        window.setTimeout(() => el.classList.remove("ring-1", "ring-gold/60"), 2400);
      }
    }, 260);
    return () => window.clearTimeout(timer);
  }, [query.layer, query.stage]);

  const changeTab = (next: TabKey) => {
    setTab(next);
    settleTabChange();
    syncPageTab("cultivation", "tab", next);
  };

  return (
    <div className="pb-16">
      <div className="page-wrap">
        <PageHeader
          art="images/ascension.jpg"
          seal="修"
          index="02"
          en="CULTIVATION"
          title="修行体系"
          description="凡境四重是门槛，道境三十六变是主干，天境五重与不朽十层是横向刻度。这里不省略任何一个编号，也不把“层”当成统一的线性倍率。"
          meta={
            <>
              <JumpTag href="#/cultivation?tab=overview" tone="gold">凡境 4 重</JumpTag>
              <JumpTag href="#/cultivation?tab=dao">道境 36 变</JumpTag>
              <JumpTag href="#/cultivation?tab=immortal" tone="jade">不朽 10 层 + 序数扩展</JumpTag>
              <JumpTag href="#/cultivation?tab=systems" tone="slate">天境 5 重</JumpTag>
            </>
          }
          aside={
            <div className="flex w-full max-w-[300px] flex-wrap gap-2">
              {[
                { value: "4", label: "凡境重数" },
                { value: "36", label: "道境变化" },
                { value: "4", label: "九变质变段" },
                { value: "10", label: "不朽层次" },
              ].map((stat) => (
                <div key={stat.label} className="min-w-[calc(50%-4px)] flex-1 border border-line bg-ink-900/50 px-3.5 py-3">
                  <p className="numeral text-[24px] leading-none text-gold-2">{stat.value}</p>
                  <p className="mt-1.5 text-[9px] text-faint">{stat.label}</p>
                </div>
              ))}
            </div>
          }
        />
      </div>

      {tab === "overview" && (
        <div className="page-wrap pt-6">
          <ImageBanner
            src="images/ascension.jpg"
            alt="修行者登上天阶的原创概念插画"
            eyebrow="FROM MORTAL TO THE ORDER OF HEAVEN"
            title="境界不是奖励，是一层一层换掉的限制。"
            description="凡境换的是体能，道境换的是肉身与元神，天境换的是世界本身。所谓“变强”，在这本书里始终伴随着“变成另一种存在”。"
            className="min-h-0"
          >
            <Tag tone="gold">凡境 4 重</Tag>
            <Tag>道境 36 变</Tag>
            <Tag tone="jade">不朽 10 层</Tag>
          </ImageBanner>
        </div>
      )}

      <div className="sticky top-[58px] z-20 border-y border-line bg-ink-950/94 backdrop-blur-xl md:top-[64px]">
        <PageTabs
          items={tabs.map((item) => ({ id: item.id, label: item.label, en: item.en, count: item.count }))}
          active={tab}
          onChange={(id) => changeTab(id as TabKey)}
          right={
            <>
              <span className="text-[9px] text-faint">证据视角</span>
              <span className={cn("h-1 w-1 rounded-full", mode === "disputed" ? "bg-cinnabar" : mode === "confirmed" ? "bg-jade" : mode === "supplement" ? "bg-[#8d99a8]" : "bg-gold")} />
              <span className="text-[9px] text-parchment-3/80">{mode === "all" ? "全部" : mode === "confirmed" ? "仅已确认" : mode === "inferred" ? "仅推测" : mode === "disputed" ? "仅存疑" : "仅补充"}</span>
            </>
          }
        />
      </div>

      <div className="page-wrap">
        {tab === "overview" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="02 / A"
                en="MORTAL TO DAO"
                title="从武夫到宗师，仍然只是凡人"
                description="凡境四重没有先天罡气，做的仍是体能与气血的加法。真正的第一次质变发生在道境：第三变刀枪不入，第六变炼气成罡，第九变琉璃玉身。"
                action={<ArrowLink href="#/cultivation?tab=dao">直接看三十六变 →</ArrowLink>}
              />

              {mode !== "all" && <ScopeNote className="mb-4">当前证据视角为「{filterModeLabel[mode]}」。下方卡片与 36 变、不朽层级的列表会同步过滤；叙述段落保持原样。</ScopeNote>}
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {visibleMortalRealms.map((realm, index) => (
                  <article key={realm.name} className="surface relative overflow-hidden p-5">
                    <span className="absolute -right-2 -top-4 select-none font-display text-[64px] leading-none text-parchment/[0.035]">{realm.level}</span>
                    <div className="flex items-center justify-between">
                      <span className="numeral text-[9px] tracking-[0.12em] text-gold/60">MORTAL · 0{index + 1}</span>
                      <ConfidenceBadge value={realm.confidence} compact />
                    </div>
                    <p className="mt-4 text-[10px] text-gold/70">{realm.level} · {realm.title}</p>
                    <h3 className="mt-1.5 display-title text-[21px] text-parchment">{realm.name}</h3>
                    <p className="mt-3 text-[11.5px] leading-[1.85] text-parchment-3">{realm.note}</p>
                    <p className="mt-4 border-t border-line pt-3 text-[10px] text-faint">焦耳锚点 · {realm.energy}</p>
                  </article>
                ))}
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="surface p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[15px] text-parchment">四九之数 · 每九变一次质变</h3>
                    <Tag tone="gold">第182章原文明确</Tag>
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {setOrder.map((set) => {
                      const meta = daoSetMeta[set];
                      const stages = daoStages.filter((stage) => stage.set === set);
                      return (
                        <div key={set} className="border border-line bg-ink-850/40 p-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] text-gold/85">{meta.label}</p>
                            <span className="numeral text-[9px] text-faint">{meta.range}</span>
                          </div>
                          <p className="mt-2 text-[10.5px] leading-[1.8] text-parchment-3">{meta.description}</p>
                          <p className="mt-2 text-[9px] text-faint">{stages.length} 个变化 · {stages[0].name} → {stages[stages.length - 1].name}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="surface p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15px] text-parchment">五个必须记住的节点</h3>
                    <Icon name="spark" size={14} className="text-gold/60" />
                  </div>
                  <div className="mt-4 space-y-3">
                    {milestoneStages.map((stage) => (
                      <div key={stage.num} className="flex items-start gap-3">
                        <span className="numeral flex h-6 w-6 shrink-0 items-center justify-center border border-gold/25 text-[9px] text-gold-2">{stage.num}</span>
                        <div>
                          <p className="text-[11.5px] text-parchment">{stage.name}</p>
                          <p className="mt-0.5 text-[10px] leading-[1.7] text-faint">{stage.effect}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="border-t border-line py-10 md:py-14">
              <SectionHeading
                index="02 / B"
                en="TWO TRAPS"
                title="两个都叫“层”，算法必须分开"
                description="《龙符》最常见的数据误用，是把所有带数字的东西都当成倍率。寿命刻度是生命形态阈值，劲力层数才更接近线性可加。"
              />
              <div className="grid gap-3 md:grid-cols-2">
                {numericalTraps.map((trap) => (
                  <article key={trap.index} className="surface flex gap-4 p-5 sm:p-6">
                    <span className="numeral text-[30px] leading-none text-gold/25">{trap.index}</span>
                    <div>
                      <h3 className="text-[14.5px] leading-6 text-parchment">{trap.title}</h3>
                      <p className="mt-2 text-[11.5px] leading-[1.9] text-parchment-3">{trap.text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <InfoNote value="inferred" title="天元“亿元之力”的正确读法" className="mt-4">
                一亿元仍是天元。这不是在说天元无限，而是在说天元的数量区间极宽；只要没有跨入天界质变，无论堆到多少元，都还在同一个大层级里。
                因此，不能把“亿元”当作天界门槛，也不能用数量堆叠自动推导质变。
              </InfoNote>
            </section>
          </div>
        )}

        {tab === "dao" && (
          <div className="fade-in">
            <section className="py-10 md:py-12">
              <SectionHeading
                index="02 / C"
                en="THIRTY-SIX TRANSFORMATIONS"
                title="道境三十六变 · 全录"
                description="按四九之数分四段，每九变一次大突破。点击筛选查看不同阶段；数值锚点是底本依据现实材质数据库所做的对照，不是原文给出的焦耳数。"
                action={
                  <div className="relative">
                    <Icon name="search" size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
                    <input
                      value={stageQuery}
                      onChange={(event) => setStageQuery(event.target.value)}
                      placeholder="搜索变化 / 能力"
                      className="h-8 w-[170px] border border-line bg-ink-850/70 pl-8 pr-2 text-[11px] text-parchment outline-none transition-colors placeholder:text-faint focus:border-gold/40"
                      aria-label="搜索三十六变"
                    />
                  </div>
                }
              />

              <div className="mb-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="surface relative overflow-hidden p-4 sm:p-5">
                  <div className="pointer-events-none absolute inset-0 grid-lines opacity-20" />
                  <div className="relative mb-1 flex items-center justify-between">
                    <span className="micro-label">THIRTY-SIX TRANSFORMATIONS</span>
                    <span className="text-[9px] text-faint">点击任一变</span>
                  </div>
                  <VariationWheel
                    stages={daoStages}
                    active={focusStage}
                    onSelect={(num) => {
                      setFocusStage(num);
                      setStageSet("all");
                      setStageQuery("");
                      window.setTimeout(() => {
                        document.getElementById(`stage-${num}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }, 120);
                    }}
                  />
                </div>
                <div className="surface relative flex flex-col p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="micro-label !text-gold/75">{daoSetMeta[daoStages[focusStage - 1].set].en}</span>
                      <div className="mt-2 flex items-baseline gap-3">
                        <span className="numeral text-[36px] leading-none text-gold/45">{String(focusStage).padStart(2, "0")}</span>
                        <h3 className="display-title text-[26px] text-parchment">{daoStages[focusStage - 1].name}</h3>
                      </div>
                    </div>
                    <ConfidenceBadge value={daoStages[focusStage - 1].confidence} compact />
                  </div>
                  <p className="mt-4 text-[12px] leading-[1.95] text-parchment-3">{daoStages[focusStage - 1].effect}</p>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <div className="border border-line bg-ink-850/45 p-3">
                      <p className="text-[8.5px] tracking-[0.08em] text-faint">所属段位</p>
                      <p className="mt-1 text-[10.5px] text-parchment-2">{daoSetMeta[daoStages[focusStage - 1].set].label}</p>
                    </div>
                    <div className="border border-line bg-ink-850/45 p-3">
                      <p className="text-[8.5px] tracking-[0.08em] text-faint">能量 / 章节锚点</p>
                      <p className="mt-1 text-[10.5px] text-parchment-2">{daoStages[focusStage - 1].anchor ?? daoStages[focusStage - 1].chapter ?? "底本未给出量化锚点"}</p>
                    </div>
                  </div>
                  {daoStages[focusStage - 1].note && (
                    <p className="mt-3 text-[10px] leading-[1.8] text-cinnabar-2/80">保留 / {daoStages[focusStage - 1].note}</p>
                  )}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {[3, 6, 9, 18, 20, 30, 36].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setFocusStage(num)}
                          className={cn("chip !min-h-[24px] px-2 !text-[9.5px]", focusStage === num && "!border-gold/55 !bg-gold/10 !text-gold-2")}
                        >
                          {num}变
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => { setFocusStage(daoStages[focusStage % 36].num); }}
                      className="inline-flex items-center gap-1.5 text-[10px] text-gold/80 transition-colors hover:text-gold-2"
                    >
                      下一变 <Icon name="arrow-right" size={11} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="scroll-x mb-4 flex gap-1.5">
                {[
                  { id: "all" as const, label: "全部", count: 36 },
                  ...setOrder.map((set) => ({
                    id: set,
                    label: daoSetMeta[set].label.split(" · ")[1],
                    count: daoStages.filter((stage) => stage.set === set).length,
                  })),
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setStageSet(item.id as DaoSet | "all")}
                    className={cn("chip shrink-0 px-3", stageSet === item.id && "!border-gold/55 !bg-gold/10 !text-parchment")}
                  >
                    {item.label}
                    <span className="numeral text-[9px] text-gold/60">{item.count}</span>
                  </button>
                ))}
                <span className="ml-auto hidden shrink-0 items-center gap-1.5 self-center text-[9px] text-faint sm:flex">
                  <span className="h-1 w-1 rounded-full bg-gold" /> 节点变化带重点标记
                </span>
              </div>

              {filteredStages.length === 0 ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 border border-dashed border-line text-center">
                  <Icon name="search" size={20} className="text-gold/45" />
                  <p className="text-[12.5px] text-parchment-3">没有匹配的变数。</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button onClick={() => { setStageQuery(""); setStageSet("all"); }} className="chip">清空筛选</button>
                    {mode !== "all" && <button onClick={() => setMode("all")} className="chip !border-gold/45 !text-gold-2">显示全部证据</button>}
                  </div>
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredStages.map((stage) => (
                    <article
                      key={stage.num}
                      id={`stage-${stage.num}`}
                      className={cn(
                        "scroll-mt-32",
                        "group relative flex flex-col border p-4 transition-colors",
                        stage.milestone
                          ? "border-gold/25 bg-gradient-to-br from-gold/[0.055] to-ink-900/40 hover:border-gold/50"
                          : "border-line bg-ink-900/35 hover:border-gold/30"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-baseline gap-2.5">
                          <span className={cn("numeral text-[22px] leading-none", stage.milestone ? "text-gold-2" : "text-parchment/80")}>
                            {String(stage.num).padStart(2, "0")}
                          </span>
                          <h3 className="text-[14px] text-parchment">{stage.name}</h3>
                        </div>
                        <ConfidenceBadge value={stage.confidence} compact />
                      </div>
                      <p className="mt-3 flex-1 text-[11px] leading-[1.85] text-parchment-3">{stage.effect}</p>
                      {(stage.anchor || stage.chapter || stage.note) && (
                        <div className="mt-3 space-y-1.5 border-t border-line/80 pt-2.5">
                          {stage.anchor && <p className="text-[9.5px] text-gold/75">锚点 · {stage.anchor}</p>}
                          {stage.chapter && <p className="text-[9px] text-faint">{stage.chapter}</p>}
                          {stage.note && <p className="text-[9.5px] leading-[1.7] text-faint">{stage.note}</p>}
                        </div>
                      )}
                      {stage.milestone && (
                        <span className="absolute right-3 top-3 h-1.5 w-1.5 rotate-45 bg-cinnabar/85" aria-hidden="true" />
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="pb-10 md:pb-14">
              <InfoNote value="disputed" title={transformationConflict.title}>
                {transformationConflict.text}
              </InfoNote>
              <div className="mt-4 flex flex-col items-start justify-between gap-3 border border-line bg-ink-900/35 px-4 py-3.5 text-[10.5px] text-parchment-3 sm:flex-row sm:items-center">
                <span>境界标签必须绑定时间点：鲁鲁哈从十三变被一路追写到十七变，古尘沙的阶段跨度也存在材料缺口。</span>
                <ArrowLink href="#/characters" className="shrink-0">看人物坐标 →</ArrowLink>
              </div>
            </section>
          </div>
        )}

        {tab === "immortal" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="02 / D"
                en="THE AMARANTH SCALE"
                title="不朽十层，是横向尺不是楼层"
                description="它横向比较不同修行体系：凡境与三十六变都落在虚不朽；天尊与天寿在微不朽；天界境、天道境分别对应真不朽与永不朽。不要把“十层”误读成十个连续的能量倍数。"
                action={<Tag tone="jade">虚 → 微 → 小 → 中 → 大 → 常 → 真 → 永 → 无 → 非有无</Tag>}
              />

              <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="relative">
                  <span className="absolute bottom-6 left-[21px] top-6 w-px bg-gradient-to-b from-jade/40 via-gold/30 to-cinnabar/40" />
                  <div className="relative space-y-1.5">
                    {visibleLayers.map((layer) => (
                      <article
                        key={layer.id}
                        id={layer.id}
                        className={cn(
                          "scroll-mt-32",
                          "relative flex gap-4 border p-4 transition-colors sm:p-5",
                          layer.special
                            ? "border-gold/22 bg-gradient-to-r from-gold/[0.05] to-transparent hover:border-gold/40"
                            : "border-line bg-ink-900/35 hover:border-gold/25"
                        )}
                      >
                        <span
                          className={cn(
                            "relative z-10 flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-full border bg-ink-900",
                            layer.special ? "border-gold/45 text-gold-2" : "border-jade/30 text-jade-2"
                          )}
                        >
                          <span className="numeral text-[13px] leading-none">{immortalLayers.indexOf(layer) + 1}</span>
                          <span className="mt-0.5 text-[7px] tracking-[0.04em] text-faint">层</span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <h3 className={cn("text-[15px]", layer.special ? "text-parchment" : "text-parchment-2")}>{layer.name}</h3>
                            <span className="font-latin text-[8px] tracking-[0.15em] text-faint">{layer.en}</span>
                            <Tag tone={layer.special ? "gold" : "jade"}>{layer.realm}</Tag>
                          </div>
                          <p className="mt-2 text-[11.5px] leading-[1.9] text-parchment-3">{layer.description}</p>
                          {layer.note && (
                            <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-[1.75] text-cinnabar-2/85">
                              <Icon name="alert" size={10} className="mt-0.5 shrink-0" /> {layer.note}
                            </p>
                          )}
                        </div>
                      </article>
                    ))}
                    {visibleLayers.length === 0 && (
                      <div className="border border-dashed border-line px-4 py-10 text-center text-[11px] leading-7 text-faint">
                        <p>当前证据视角下没有不朽层级条目。</p>
                        <button type="button" onClick={() => setMode("all")} className="chip mt-2 !border-gold/45 !text-gold-2">显示全部证据</button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 lg:sticky lg:top-[132px] lg:self-start">
                  <div className="surface p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <Eyebrow noRule>TENTH LAYER</Eyebrow>
                      <ConfidenceBadge value="confirmed" compact />
                    </div>
                    <h3 className="mt-2 text-[18px] leading-7 text-parchment">非有无不朽 · 七个内部阶段</h3>
                    <p className="mt-2 text-[10.5px] leading-[1.8] text-faint">原文明确列出（第1092章）。七阶不是七个新大境界，而是第十层内部的路径。</p>
                    <div className="mt-4 flex flex-col gap-1">
                      {nonBeingSubstages.map((stage, index) => (
                        <div key={stage} className="flex items-center gap-3">
                          <span className="numeral w-4 text-[9px] text-cinnabar/70">0{index + 1}</span>
                          <span className="h-px w-4 bg-gold/30" />
                          <span className="border border-line px-2.5 py-1 text-[11px] text-parchment-2">{stage}</span>
                          {index < nonBeingSubstages.length - 1 && <span className="text-[9px] text-faint">↓</span>}
                        </div>
                      ))}
                    </div>
                  </div>

                  {immortalExtensions.map((item) => (
                    <div key={item.index} className="border border-line bg-ink-900/40 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-gold/85">{item.index}</span>
                        <span className="text-[11px] text-parchment">{item.name}</span>
                      </div>
                      <p className="mt-2 text-[10.5px] leading-[1.8] text-parchment-3">{item.description}</p>
                    </div>
                  ))}
                  <InfoNote value="disputed" title="“永远无敌”不是第十一层">
                    它明确超越古尘沙自己创立的整套编号体系，所以不能用“第几层”去定位。它的量级判断见战力页：不可计算扩张率，未坐实完成态真 ℵ₀。
                  </InfoNote>
                </div>
              </div>
            </section>

            <section className="border-t border-line py-10 md:py-14">
              <SectionHeading
                index="02 / E"
                en="HEAVENLY GRADES"
                title="天道境内部：七档基线，持续加码"
                description="百科给出的七档是稳定基线；第1068、1104、1147章是在基线之上不断追加更高档位，而不是三套互相矛盾的体系。"
                action={<ConfidenceBadge value="confirmed" />}
              />
              <div className="surface p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
                  {celestialGrades.base.map((grade, index) => (
                    <div key={grade} className="group relative overflow-hidden border border-line bg-ink-850/50 px-2 py-3 text-center">
                      <div className="absolute inset-x-0 bottom-0 bg-gold/[0.055]" style={{ height: `${((index + 1) / 7) * 100}%` }} />
                      <span className="relative z-10 block text-[10px] tracking-[0.04em] text-parchment-2">{grade}</span>
                      <span className="numeral relative z-10 mt-1 block text-[8px] text-gold/55">G{index + 1}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 grid gap-2 md:grid-cols-3">
                  {celestialGrades.expansions.map((expansion, index) => (
                    <div key={expansion.chapter} className="border border-line bg-ink-900/45 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gold/75">{expansion.chapter}</span>
                        <span className="numeral text-[9px] text-faint">扩展 0{index + 1}</span>
                      </div>
                      <p className="mt-2 text-[10.5px] leading-[1.8] text-parchment-3">{expansion.add}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 border-t border-line pt-3 text-[11px] leading-[1.85] text-parchment-3">{celestialGrades.conclusion}</p>
              </div>
            </section>
          </div>
        )}

        {tab === "systems" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="02 / F"
                en="TALENT LADDER"
                title="资质，是一张封顶表"
                description="上等资质封顶道境五变，天才封顶十八变，盖世奇才封顶二十七变。到了异数，封顶失效：它不只决定修炼速度，更决定能否跨入天尊。"
                action={<Tag tone="cinnabar">异数 · 天尊的硬门槛</Tag>}
              />
              <div className="surface p-5 sm:p-6">
                <div className="relative">
                  <span className="absolute bottom-3 left-[9px] top-3 w-px bg-gradient-to-b from-jade/20 via-gold/40 to-cinnabar/45" />
                  <div className="space-y-2">
                    {qualifications.map((qualification, index) => (
                      <div key={qualification.name} className="flex items-start gap-4">
                        <span
                          className={cn(
                            "relative z-10 mt-1 h-[19px] w-[19px] shrink-0 rounded-full border bg-ink-900",
                            index >= 7 ? "border-cinnabar/55" : index >= 4 ? "border-gold/50" : "border-line"
                          )}
                        >
                          <span
                            className="absolute inset-1 rounded-full"
                            style={{ backgroundColor: index >= 7 ? "rgba(198,86,65,0.55)" : index >= 4 ? "rgba(201,169,106,0.5)" : "rgba(130,165,142,0.28)" }}
                          />
                        </span>
                        <div className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line/70 pb-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <p className={cn("text-[12.5px]", index >= 7 ? "text-gold-2" : "text-parchment-2")}>{qualification.name}</p>
                            {qualification.note && <p className="text-[10px] text-faint">{qualification.note}</p>}
                          </div>
                          <p className="text-[10.5px] text-parchment-3">{qualification.cap}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <InfoNote className="mt-4">
                即使把“努力”写到极限，普通资质也无法自然到达天尊。天尊的前置条件是参悟“异数”，而不仅是积累能量。这是把资质系统与不朽二层直接扣在一起的关键设定。
              </InfoNote>
            </section>

            <section className="border-t border-line py-10 md:py-14">
              <SectionHeading
                index="02 / G"
                en="ARTS & TECHNIQUES"
                title="六品功法，与一部超纲的“天子封神术”"
                description="凡、珍、王、帝、仙、天六品。珍品可助宗师，王品可助道境；但古尘沙只修成天子封神术第一式的皮毛，就已经破入凡境四重。"
              />
              <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                  {techniqueGrades.map((grade, index) => (
                    <div key={grade.name} className="border border-line bg-ink-900/40 p-3.5">
                      <div className="flex items-center justify-between">
                        <p className="display-title text-[18px] text-parchment">{grade.name}</p>
                        <span className="numeral text-[9px] text-gold/45">0{index + 1}</span>
                      </div>
                      <p className="mt-1.5 text-[10px] leading-[1.7] text-faint">{grade.note}</p>
                    </div>
                  ))}
                </div>

                <div className="surface p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Eyebrow noRule>THE IMPERIAL ART</Eyebrow>
                      <h3 className="mt-1.5 display-title text-[24px] text-parchment">{celestialTechnique.name}</h3>
                    </div>
                    <Tag tone="gold">超常规王品 / 帝品</Tag>
                  </div>
                  <p className="mt-3 text-[11.5px] leading-[1.9] text-parchment-3">{celestialTechnique.summary}</p>
                  <div className="mt-4 space-y-2">
                    {celestialTechnique.realms.map((realm, index) => (
                      <div key={realm.name} className="flex gap-3 border-t border-line pt-2.5">
                        <span className="numeral pt-0.5 text-[10px] text-gold/55">0{index + 1}</span>
                        <div>
                          <div className="flex flex-wrap items-baseline gap-2">
                            <p className="text-[12px] text-parchment">{realm.name}</p>
                            <span className="text-[9px] text-gold/70">{realm.count}</span>
                          </div>
                          <p className="mt-1 text-[10.5px] leading-[1.8] text-parchment-3">{realm.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 border-t border-line pt-3 text-[10px] leading-[1.8] text-faint">{celestialTechnique.origin}</p>
                </div>
              </div>
            </section>

            <section className="pb-10 md:pb-14">
              <SectionHeading
                index="02 / H"
                en="SUPPLEMENTARY ARTS"
                title="底本之外：功法补遗"
                description="以下功法来自公开百科与书评，用于补足故事背景，不参与底本的核心倍率判定。无龙心法、苍生补天术等，是理解古尘沙圣道与楼拜月共治关系的关键。"
                action={<ConfidenceBadge value="supplement" />}
              />
              <div className="grid gap-2 md:grid-cols-2">
                {supplementalTechniques.map((technique) => (
                  <div key={technique.name} className="flex gap-3 border border-line bg-ink-900/35 p-4">
                    <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rotate-45 border border-gold/40" />
                    <div>
                      <p className="text-[12px] text-parchment">{technique.name}</p>
                      <p className="mt-1 text-[10.5px] leading-[1.8] text-parchment-3">{technique.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        <Divider label="境界之上，是法宝与执掌者" className="my-2" />
        <section className="mt-8 flex flex-col items-start justify-between gap-5 border border-gold/20 bg-ink-900/60 p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <Eyebrow>NEXT · RELICS</Eyebrow>
            <h2 className="mt-2 display-title text-[23px] text-parchment">神器有量级，龙符没有。</h2>
            <p className="mt-2 max-w-lg text-[11.5px] leading-[1.9] text-parchment-3">
              三大神器与无尽三十六宝都被明确归入天元级；主角的龙符反而只有“超脱”系列定性描述。下一页，进入法宝图鉴。
            </p>
          </div>
          <a href="#/artifacts" className="btn-primary shrink-0">
            展开法宝图鉴 <Icon name="arrow-right" size={14} />
          </a>
        </section>
      </div>
    </div>
  );
}

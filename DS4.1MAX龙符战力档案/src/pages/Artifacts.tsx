import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { artifacts, relics, type Artifact, type Relic, type RelicKind } from "../data/content";
import { matchesFilter, useEvidenceFilter } from "../lib/context";
import { setFocusParam, settleTabChange, syncPageTab } from "../lib/navigation";
import { cn } from "../utils/cn";
import { DetailModal } from "../components/DetailModal";
import { ImageBanner, PageTabs } from "../components/enhance";
import { Icon } from "../components/Icon";
import { ArtifactEmblem, OrnamentRule, type EmblemVariant } from "../components/loreArt";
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

type ArtTab = "catalog" | "relics" | "scale";
const artTabs: { id: ArtTab; label: string; en: string; count: string }[] = [
  { id: "catalog", label: "法宝图鉴", en: "CATALOGUE", count: "12" },
  { id: "relics", label: "灵物志", en: "MATERIA", count: "13" },
  { id: "scale", label: "量级锚点", en: "RATING AXIS", count: "04" },
];

const emblemMap: Record<string, { variant: EmblemVariant; tone: "gold" | "jade" | "cinnabar" | "slate" }> = {
  "dragon-talisman": { variant: "dragon", tone: "cinnabar" },
  "sacrifice-edict": { variant: "edict", tone: "jade" },
  "primordial-gate": { variant: "gate", tone: "gold" },
  "primordial-tree": { variant: "tree", tone: "jade" },
  "endless-treasures": { variant: "endless", tone: "gold" },
  "heavenly-throne": { variant: "throne", tone: "gold" },
  "imperial-presence": { variant: "edict", tone: "cinnabar" },
  "burial-coffin": { variant: "generic", tone: "slate" },
};

const categories = ["全部", "无上至宝", "三大神器", "无尽之宝", "世界级法宝", "先天灵宝"] as const;
type Category = (typeof categories)[number];

const relicKinds: Array<"全部" | RelicKind> = ["全部", "丹药", "天材地宝", "异水"];

const artifactRelated: Record<string, { label: string; href: string }[]> = {
  "dragon-talisman": [
    { label: "古尘沙 · 档案", href: "#/characters?focus=guchensha" },
    { label: "终局裁定", href: "#/power?section=steps" },
    { label: "无龙心法", href: "#/chronicle?tab=glossary&term=%E6%97%A0%E9%BE%99%E5%BF%83%E6%B3%95" },
  ],
  "sacrifice-edict": [
    { label: "古尘沙 · 档案", href: "#/characters?focus=guchensha" },
    { label: "天子封神术", href: "#/cultivation?tab=systems" },
  ],
  "primordial-gate": [
    { label: "古尘沙 · 档案", href: "#/characters?focus=guchensha" },
    { label: "圣人层级", href: "#/cultivation?tab=dao" },
  ],
  "primordial-tree": [
    { label: "造界三路径", href: "#/world?section=creation" },
    { label: "大千世界层级", href: "#/world?section=ladder" },
  ],
  "endless-treasures": [
    { label: "闻洪 · 无尽之鼎", href: "#/characters?focus=wenhong" },
    { label: "天帝 · 档案", href: "#/characters?focus=tiandi" },
    { label: "天元级锚点", href: "#/artifacts?tab=scale" },
  ],
  "heavenly-throne": [
    { label: "天帝 · 档案", href: "#/characters?focus=tiandi" },
    { label: "天道 · 档案", href: "#/characters?focus=tiandao" },
  ],
};

const endlessNames = ["剑", "刀", "鼎", "石", "旗", "心", "伞", "针", "丹", "书", "树", "宫", "笔", "铠", "河", "眼", "火", "镜"];

const ratingRows = [
  {
    label: "天界级（补记）",
    tone: "gold" as const,
    items: ["天帝宝座"],
    note: "公开资料称其层级远在三大神器之上；底本没有给它量级，因此不并入天元级统一定级。",
  },
  {
    label: "天元级",
    tone: "jade" as const,
    items: ["祭天符诏", "洪荒龙门", "鸿蒙树", "无尽三十六宝（36 件）"],
    note: "全书法宝体系唯一一组统一定级。三神器与三十六宝都在此层。",
  },
  {
    label: "至尊大千（补记）",
    tone: "slate" as const,
    items: ["天界日月", "如朕亲临"],
    note: "公开资料称更高，但与主阶梯的接口尚不明确，暂不并入天元或天界。",
  },
  {
    label: "未评级",
    tone: "cinnabar" as const,
    items: ["龙符", "无龙葫芦", "葬世之棺", "先天灵宝群"],
    note: "“未评级”不是“弱”。龙符的强度被明确拒绝判定；其余是缺量级资料。",
  },
];

function emblemFor(id: string) {
  return emblemMap[id] ?? { variant: "generic" as EmblemVariant, tone: id === "dragon-talisman" ? ("cinnabar" as const) : ("gold" as const) };
}

function ArtifactCard({
  artifact,
  onOpen,
  onToggle,
  selected,
  compareCount,
}: {
  artifact: Artifact;
  onOpen: (item: Artifact) => void;
  onToggle: (id: string) => void;
  selected: boolean;
  compareCount: number;
}) {
  const atLimit = compareCount >= 3 && !selected;
  const emblem = emblemFor(artifact.id);
  return (
    <article
      className={cn(
        "surface-soft group relative flex flex-col overflow-hidden p-4 transition-all hover:-translate-y-0.5 hover:border-gold/40 sm:p-5",
        artifact.id === "dragon-talisman" && "border-gold/30",
        selected && "!border-gold/55 bg-gold/[0.03]"
      )}
    >
      <span className="pointer-events-none absolute -bottom-7 -right-7 hidden w-[128px] sm:block">
        <ArtifactEmblem glyph={artifact.glyph} variant={emblem.variant} tone={emblem.tone} watermark />
      </span>

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
          <ArtifactEmblem glyph={artifact.glyph} variant={emblem.variant} tone={emblem.tone} />
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <ConfidenceBadge value={artifact.confidence} compact />
          <span className="text-[9px] text-faint">{artifact.category}</span>
        </div>
      </div>

      <button type="button" onClick={() => onOpen(artifact)} className="relative z-10 mt-3 flex flex-1 flex-col text-left">
        <h3 className="text-[15px] text-parchment transition-colors group-hover:text-gold-2">{artifact.name}</h3>
        <p className="mt-1 font-latin text-[8px] tracking-[0.18em] text-faint">{artifact.en}</p>
        <p className="mt-3 flex-1 text-[11px] leading-[1.85] text-parchment-3">{artifact.origin}</p>
        <span className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[9.5px] text-gold/80">
          <span className="truncate pr-2">{artifact.rating}</span>
          <Icon name="arrow-up-right" size={12} className="shrink-0 text-faint transition-colors group-hover:text-gold" />
        </span>
      </button>

      <div className="card-actions relative z-10 mt-2.5 flex items-center gap-1.5">
        <button type="button" onClick={() => onOpen(artifact)} className="chip flex-1 justify-center !min-h-[32px] !text-[10px]">
          展开档案
        </button>
        <button
          type="button"
          onClick={() => onToggle(artifact.id)}
          aria-pressed={selected}
          disabled={atLimit}
          title={atLimit ? "对比篮最多放 3 件，请先移出一件" : undefined}
          className={cn(
            "chip flex-1 justify-center !min-h-[32px] !text-[10px]",
            selected && "!border-gold/55 !bg-gold/10 !text-gold-2",
            atLimit && "opacity-45"
          )}
        >
          <Icon name={selected ? "check" : "layers"} size={10} />
          {selected ? "已加入对比" : atLimit ? "对比已满" : "加入对比"}
        </button>
      </div>
    </article>
  );
}

function RelicCard({ relic }: { relic: Relic }) {
  const tone = relic.kind === "丹药" ? "gold" : relic.kind === "天材地宝" ? "jade" : "slate";
  return (
    <article className="surface-soft group relative flex flex-col overflow-hidden p-4 transition-all hover:-translate-y-0.5 hover:border-gold/40 sm:p-5">
      <span className="pointer-events-none absolute -bottom-8 -right-8 hidden w-[120px] sm:block">
        <ArtifactEmblem glyph={relic.glyph} variant="generic" tone={tone} watermark />
      </span>
      <div className="relative z-10 flex items-start gap-3">
        <div className="h-11 w-11 shrink-0">
          <ArtifactEmblem glyph={relic.glyph} variant="generic" tone={tone} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[14px] text-parchment">{relic.name}</h3>
            <Tag tone={relic.kind === "丹药" ? "gold" : relic.kind === "天材地宝" ? "jade" : "slate"}>{relic.kind}</Tag>
          </div>
          <p className="mt-1 font-latin text-[8px] tracking-[0.14em] text-faint">{relic.en}</p>
        </div>
        <ConfidenceBadge value={relic.confidence} compact />
      </div>
      <p className="relative z-10 mt-3 text-[11px] leading-[1.85] text-parchment-3">{relic.effect}</p>
      <div className="relative z-10 mt-3 space-y-2 border-t border-line pt-2.5">
        <p className="flex gap-2 text-[10px] leading-[1.75] text-parchment-3">
          <span className="shrink-0 text-gold/70">用法</span>
          <span className="min-w-0">{relic.use}</span>
        </p>
        <p className="flex gap-2 text-[10px] leading-[1.75] text-faint">
          <span className="shrink-0 text-cinnabar/70">限度</span>
          <span className="min-w-0">{relic.limit}</span>
        </p>
      </div>
      <p className="relative z-10 mt-2.5 border-t border-line pt-2 text-[8.5px] tracking-[0.03em] text-faint/80">{relic.source}</p>
    </article>
  );
}

function CompareTable({ items }: { items: Artifact[] }) {
  const rows: { label: string; render: (item: Artifact) => React.ReactNode }[] = [
    { label: "类别", render: (a) => a.category },
    { label: "量级", render: (a) => <span className="text-gold-2">{a.rating}</span> },
    { label: "确认度", render: (a) => <ConfidenceBadge value={a.confidence} compact /> },
    { label: "来源", render: (a) => a.source },
    { label: "能力条目", render: (a) => `${a.abilities.length} 条` },
    { label: "机制摘要", render: (a) => a.analysis },
  ];
  return (
    <div className="overflow-x-auto">
      <table className="lore-table min-w-[560px]">
        <thead>
          <tr>
            <th className="w-[92px]">字段</th>
            {items.map((item) => (
              <th key={item.id} className="!text-parchment">{item.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td className="whitespace-nowrap !text-faint">{row.label}</td>
              {items.map((item) => (
                <td key={item.id} className="min-w-[160px]">{row.render(item)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ArtifactsPage({ query }: { query: Record<string, string> }) {
  const focused = artifacts.find((artifact) => artifact.id === query.focus) ?? null;
  const initialTab: ArtTab = query.tab === "relics" || query.tab === "scale" ? query.tab : "catalog";
  const [tab, setTab] = useState<ArtTab>(initialTab);
  const [selected, setSelected] = useState<Artifact | null>(focused);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [category, setCategory] = useState<Category>("全部");
  const [relicKind, setRelicKind] = useState<"全部" | RelicKind>("全部");
  const [search, setSearch] = useState("");
  const { mode, setMode } = useEvidenceFilter();

  useEffect(() => {
    if (!query.focus) return;
    const artifact = artifacts.find((item) => item.id === query.focus);
    if (artifact) setSelected(artifact);
  }, [query.focus]);

  const list = useMemo(() => {
    const q = search.trim();
    return artifacts.filter((artifact) => {
      if (category !== "全部" && artifact.category !== category) return false;
      if (!matchesFilter(artifact.confidence, mode)) return false;
      if (q && !`${artifact.name} ${artifact.rating} ${artifact.origin} ${artifact.abilities.join(" ")} ${artifact.analysis}`.includes(q)) return false;
      return true;
    });
  }, [category, mode, search]);

  const relicList = useMemo(
    () => relics.filter((relic) => (relicKind === "全部" ? true : relic.kind === relicKind) && matchesFilter(relic.confidence, mode)),
    [mode, relicKind]
  );

  const compareItems = compareIds.map((id) => artifacts.find((a) => a.id === id)).filter(Boolean) as Artifact[];
  const talisman = artifacts[0];

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : prev.length >= 3 ? [...prev.slice(1), id] : [...prev, id]));
  };

  const changeTab = (next: ArtTab) => {
    setTab(next);
    settleTabChange();
    syncPageTab("artifacts", "tab", next);
  };

  const openArtifact = (artifact: Artifact) => {
    setSelected(artifact);
    setFocusParam("artifacts", artifact.id);
  };
  const closeArtifact = () => {
    setSelected(null);
    setFocusParam("artifacts", null, { tab });
  };

  return (
    <div className={cn("pb-16", compareIds.length > 0 && "pb-40")}>
      <div className="page-wrap">
        <PageHeader
          art="images/treasures.jpg"
          seal="宝"
          index="03"
          en="RELICS & ARTIFACTS"
          title="法宝 · 灵物"
          description="法宝不是背包装备，而是世界结构的物质对应面。三大神器与无尽三十六宝提供了全书最清晰的一处统一定级；最著名的龙符，却偏偏没有量级。现在再加入丹药与天材地宝的辅助档案。"
          meta={
            <>
              <JumpTag href="#/artifacts?focus=dragon-talisman" tone="cinnabar">龙符 · 强度不予判定</JumpTag>
              <JumpTag href="#/artifacts?focus=endless-treasures" tone="gold">无尽三十六宝 · 天元级</JumpTag>
              <JumpTag href="#/artifacts?tab=relics" tone="jade">灵物志 · 13 条</JumpTag>
              <JumpTag href="#/artifacts?tab=scale" tone="slate">量级锚点</JumpTag>
            </>
          }
          aside={
            <div className="w-full max-w-[280px] border border-line bg-ink-900/55 p-4">
              <p className="micro-label">RELICS AT A GLANCE</p>
              <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden border border-line bg-line">
                {[
                  ["12", "法宝条目"],
                  ["13", "灵物条目"],
                  ["39", "天元级物件"],
                  ["04", "量级档位"],
                ].map(([value, label]) => (
                  <div key={label} className="bg-ink-900/80 px-3 py-2.5">
                    <p className="numeral text-[20px] leading-none text-gold-2">{value}</p>
                    <p className="mt-1 text-[8.5px] text-faint">{label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-[8.5px] leading-[1.7] text-faint">“39” = 三神器 3 件 + 无尽三十六宝 36 件；不含补记与未评级条目。</p>
            </div>
          }
        />
      </div>

      <div className="sticky top-[58px] z-20 border-y border-line bg-ink-950/94 backdrop-blur-xl md:top-[64px]">
        <PageTabs
          items={artTabs.map((item) => ({ id: item.id, label: item.label, en: item.en, count: item.count }))}
          active={tab}
          onChange={(id) => changeTab(id as ArtTab)}
          right={
            compareIds.length > 0 ? (
              <button type="button" onClick={() => setCompareOpen(true)} className="chip !border-gold/45 !text-gold-2">
                <Icon name="layers" size={11} /> 对比篮 · {compareIds.length}
              </button>
            ) : (
              <span className="text-[9px] text-faint">最多选择 3 件法宝并排阅读</span>
            )
          }
        />
      </div>

      <div className="page-wrap">
        {tab === "catalog" && (
          <div className="fade-in">
            <div className="pt-6">
              <ImageBanner
                src="images/treasures.jpg"
                alt="三十六件无尽之宝围绕古老匣子悬浮的概念图"
                eyebrow="THIRTY-SIX ENDLESS TREASURES"
                title="唯一一组被统一定级的法宝群。"
                description="无尽三十六宝，每一件都是天元级。集齐可开启天界之门；门内坐拥天帝大位。图像为原创概念图，不代表官方设定。"
              >
                <Tag tone="gold">36 件 · 全部天元级</Tag>
                <Tag tone="jade">组合效果触及天界门槛</Tag>
                <Tag tone="slate">原创概念图</Tag>
              </ImageBanner>
            </div>

            <section className="py-10 md:py-14">
              <div className="grid overflow-hidden border border-gold/25 bg-ink-900 lg:grid-cols-[0.86fr_1.14fr]">
                <div className="relative min-h-[300px] overflow-hidden sm:min-h-[380px] lg:min-h-[450px]">
                  <img src={talisman.image} alt="古代龙符的金石质感概念图" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-ink-950/20 lg:bg-gradient-to-r lg:from-transparent lg:to-ink-900/85" />
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <span className="border border-gold/30 bg-ink-950/60 px-2 py-1 text-[8.5px] tracking-[0.16em] text-gold-2 backdrop-blur-sm">FEATURED RELIC</span>
                    <span className="font-latin text-[9px] tracking-[0.2em] text-parchment/60">NO. 001</span>
                  </div>
                  <div className="absolute bottom-4 left-4 border border-cinnabar/40 bg-ink-950/65 px-2.5 py-1.5 text-[9px] tracking-[0.1em] text-cinnabar-2 backdrop-blur-sm">
                    未评级 · 不可因主角放宽
                  </div>
                </div>
                <div className="relative flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                  <div className="pointer-events-none absolute -right-3 -top-6 hidden w-44 opacity-60 sm:block">
                    <ArtifactEmblem glyph="符" variant="dragon" tone="cinnabar" watermark />
                  </div>
                  <div className="relative">
                    <Eyebrow>THE NAMESAKE</Eyebrow>
                    <div className="mt-2 flex flex-wrap items-end gap-3">
                      <h2 className="display-title text-[36px] leading-none text-parchment sm:text-[44px]">龙符</h2>
                      <span className="pb-1 font-latin text-[10px] tracking-[0.22em] text-gold/70">DRAGON TALISMAN</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <ConfidenceBadge value="disputed" />
                      <Tag tone="cinnabar">实际量级：不予判定</Tag>
                      <Tag>存在性：已确认</Tag>
                    </div>
                    <p className="mt-5 max-w-xl text-[12.5px] leading-[1.95] text-parchment-3">{talisman.origin}</p>
                    <p className="mt-3 max-w-xl text-[12.5px] leading-[1.95] text-parchment-3">{talisman.analysis}</p>
                    <div className="mt-5 grid gap-2 sm:grid-cols-2">
                      {talisman.abilities.slice(0, 2).map((ability) => (
                        <div key={ability} className="flex gap-2 border border-line/70 bg-ink-850/45 p-2.5 text-[10px] leading-[1.7] text-parchment-3">
                          <span className="mt-[6px] h-1 w-1 shrink-0 rotate-45 bg-gold/60" />
                          {ability}
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <button onClick={() => openArtifact(talisman)} className="btn-primary">
                        展开龙符档案 <Icon name="arrow-up-right" size={13} />
                      </button>
                      <button
                        onClick={() => toggleCompare(talisman.id)}
                        disabled={compareIds.length >= 3 && !compareIds.includes(talisman.id)}
                        className="text-[11px] text-gold/80 transition-colors hover:text-gold-2 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {compareIds.includes(talisman.id) ? "已加入对比" : compareIds.length >= 3 ? "对比已满" : "加入对比"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <InfoNote value="disputed" title="强度留白，不是判定遗漏" className="mt-4">
                “超脱万物、大道、未来、命运、因果、宿命、时空、众生、我心”都是定性堆叠，没有给出可操作边界。按虚词默认降级的原则，不能把它们自动翻译成“超越一切层级”。
                另一方面，龙符的来源与制造机制是清楚的，因此也不应反向贬低为无效法宝。
              </InfoNote>
            </section>

            <section className="border-t border-line py-10 md:py-14">
              <SectionHeading
                index="03 / A"
                en="THE CATALOGUE"
                title="法宝图鉴"
                description="按类别筛选，或直接搜索。带等级标注的条目会随顶部的“证据视角”过滤；补充资料以灰蓝标签区分。勾选“加入对比”，可以并排查看两到三件法宝的可核字段。"
                action={
                  <div className="relative">
                    <Icon name="search" size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="搜索法宝"
                      className="h-8 w-[150px] border border-line bg-ink-850/70 pl-8 pr-2 text-[11px] text-parchment outline-none placeholder:text-faint focus:border-gold/40"
                      aria-label="搜索法宝"
                    />
                  </div>
                }
              />
              <div className="scroll-x mb-4 flex items-center gap-1.5">
                {categories.map((item) => {
                  const count = item === "全部" ? artifacts.length : artifacts.filter((artifact) => artifact.category === item).length;
                  return (
                    <button
                      key={item}
                      onClick={() => setCategory(item)}
                      className={cn("chip shrink-0 px-3", category === item && "!border-gold/60 !bg-gold/10 !text-parchment")}
                    >
                      {item}
                      <span className="numeral text-[9px] text-gold/55">{count}</span>
                    </button>
                  );
                })}
                <span className="numeral ml-auto shrink-0 text-[9px] text-faint">显示 {list.length} / {artifacts.length}</span>
                <span className="hidden shrink-0 items-center gap-1.5 text-[9px] text-faint sm:flex">
                  <Icon name="layers" size={10} /> 可多选对比
                </span>
              </div>

              {list.length === 0 ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 border border-dashed border-line text-center">
                  <Icon name="seal" size={22} className="text-gold/40" />
                  <p className="text-[12.5px] text-parchment-3">当前筛选没有法宝。</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button onClick={() => { setCategory("全部"); setSearch(""); }} className="chip">清空关键词与类别</button>
                    {mode !== "all" && <button onClick={() => setMode("all")} className="chip !border-gold/45 !text-gold-2">显示全部证据</button>}
                  </div>
                  {mode !== "all" && <p className="text-[10px] text-faint">当前证据视角限制了显示范围。法宝大多标为已确认或补充，切回“全部证据”即可看到完整目录。</p>}
                </div>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                  {list.map((artifact) => (
                    <ArtifactCard
                      key={artifact.id}
                      artifact={artifact}
                      onOpen={openArtifact}
                      onToggle={toggleCompare}
                      selected={compareIds.includes(artifact.id)}
                      compareCount={compareIds.length}
                    />
                  ))}
                </div>
              )}

              <div className="mt-8 grid gap-4 lg:grid-cols-2">
                <div className="surface p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <Eyebrow noRule>THE THIRTY-SIX</Eyebrow>
                      <h3 className="mt-1.5 text-[16px] text-parchment">无尽之宝 · 已知名录</h3>
                    </div>
                    <ConfidenceBadge value="confirmed" compact />
                  </div>
                  <p className="mt-2 text-[10.5px] leading-[1.8] text-faint">百科明确“无尽之宝每一个都是天元级”。以下为公开条目中出现的部分名称，并非完整 36 件清单。</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {endlessNames.map((name) => (
                      <span key={name} className="inline-flex items-center gap-1 border border-line bg-ink-850/40 px-2 py-1 text-[10px] text-parchment-3">
                        无尽之{name}
                      </span>
                    ))}
                    <span className="inline-flex items-center border border-dashed border-line px-2 py-1 text-[10px] text-faint">其余未在底本逐件列出</span>
                  </div>
                  <div className="mt-4 border-t border-line pt-3 text-[10.5px] leading-[1.8] text-parchment-3">
                    集齐 36 件可开启“天界之门”，门内坐拥天帝大位。这是法宝体系与天元→天界质变节点的直接接口。
                  </div>
                </div>

                <div className="surface p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <Eyebrow noRule>THE THREE</Eyebrow>
                      <h3 className="mt-1.5 text-[16px] text-parchment">三大神器 · 量级交叉</h3>
                    </div>
                    <Tag tone="gold">天元级</Tag>
                  </div>
                  <div className="mt-4 space-y-2">
                    {["祭天符诏", "洪荒龙门", "鸿蒙树"].map((name) => {
                      const artifact = artifacts.find((item) => item.name === name);
                      if (!artifact) return null;
                      const emblem = emblemFor(artifact.id);
                      return (
                        <button key={name} onClick={() => openArtifact(artifact)} className="group flex w-full items-center gap-3 border border-line/70 bg-ink-850/30 p-2.5 text-left transition-colors hover:border-gold/40">
                          <span className="h-9 w-9 shrink-0">
                            <ArtifactEmblem glyph={artifact.glyph} variant={emblem.variant} tone={emblem.tone} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[12px] text-parchment">{name}</span>
                            <span className="mt-0.5 block truncate text-[9.5px] text-faint">{artifact.analysis}</span>
                          </span>
                          <Icon name="arrow-up-right" size={12} className="shrink-0 text-faint transition-colors group-hover:text-gold" />
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-[10px] leading-[1.8] text-faint">鸿蒙树被称为三神器中最强；洪荒龙门由五个大千世界拱卫；祭天符诏是古尘沙的起点。</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === "relics" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="03 / B"
                en="MATERIA MEDICA"
                title="灵物志：丹药、异水与天材地宝"
                description="底本主判定几乎不收录丹药，因为它们服务于“破境”，而不是直接比较战力。以下条目来自纵横百科，用来补全资源体系；等级一律标为公开资料补充，不进入主链。"
                action={<ConfidenceBadge value="supplement" />}
              />

              <div className="mb-4 grid gap-3 md:grid-cols-3">
                {[
                  { title: "破境资源", text: "洗髓丹、天露、道德丹、脱胎丹，主要改变修行速度或突破门槛。", tone: "gold" as const },
                  { title: "资质改写", text: "养龙丹→天才，造龙丹→盖世奇才，圣龙丹→天生圣人。仍不等于异数或变数。", tone: "jade" as const },
                  { title: "代价与限度", text: "化龙液有烧毁法宝之弊；龙津丹会令普通人爆体。没有一种“无代价飞升”。", tone: "cinnabar" as const },
                ].map((card) => (
                  <div key={card.title} className="surface p-4">
                    <div className="flex items-center gap-2">
                      <span className={cn("h-1.5 w-1.5 rotate-45", card.tone === "cinnabar" ? "bg-cinnabar" : card.tone === "jade" ? "bg-jade" : "bg-gold")} />
                      <p className="text-[11.5px] text-parchment">{card.title}</p>
                    </div>
                    <p className="mt-2 text-[10px] leading-[1.8] text-parchment-3">{card.text}</p>
                  </div>
                ))}
              </div>

              <div className="mb-4 flex flex-wrap items-center gap-1.5">
                {relicKinds.map((kind) => {
                  const count = kind === "全部" ? relics.length : relics.filter((relic) => relic.kind === kind).length;
                  return (
                    <button
                      key={kind}
                      onClick={() => setRelicKind(kind)}
                      className={cn("chip px-3", relicKind === kind && "!border-gold/60 !bg-gold/10 !text-parchment")}
                    >
                      {kind}
                      <span className="numeral text-[9px] text-gold/55">{count}</span>
                    </button>
                  );
                })}
                <span className="numeral ml-auto text-[9px] text-faint">显示 {relicList.length} / {relics.length} 条</span>
              </div>

              {relicList.length === 0 ? (
                <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 border border-dashed border-line text-center">
                  <Icon name="spark" size={20} className="text-gold/40" />
                  <p className="text-[12px] text-parchment-3">当前筛选没有灵物条目。</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button onClick={() => setRelicKind("全部")} className="chip">清空类别</button>
                    {mode !== "all" && <button onClick={() => setMode("all")} className="chip !border-gold/45 !text-gold-2">显示全部证据</button>}
                  </div>
                  {mode !== "all" && <p className="text-[10px] text-faint">灵物条目全部来自公开资料补充，请把证据视角切到“资料补充”或“全部”。</p>}
                </div>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                  {relicList.map((relic) => (
                    <RelicCard key={relic.id} relic={relic} />
                  ))}
                </div>
              )}

              <OrnamentRule label="A PILL CANNOT REWRITE EVERY CEILING" className="my-6" />
              <div className="grid gap-3 md:grid-cols-2">
                <div className="surface p-5">
                  <Eyebrow noRule>CEILINGS</Eyebrow>
                  <h3 className="mt-1.5 text-[14px] text-parchment">丹药能提升资质，但改不了这几件事</h3>
                  <div className="mt-3 space-y-2">
                    {[
                      "天尊必须先参悟异数，丹药无法替代这一步。",
                      "圣龙丹的终点是天生圣人，不是异数、也不是变数。",
                      "境界标签仍要绑定时间点；吃药破境不等于立刻越过下一个分水岭。",
                    ].map((line, i) => (
                      <p key={line} className="flex gap-2 text-[10.5px] leading-[1.85] text-parchment-3">
                        <span className="numeral shrink-0 text-[9px] text-gold/55">0{i + 1}</span>{line}
                      </p>
                    ))}
                  </div>
                </div>
                <InfoNote value="disputed" title="底本为什么几乎不收丹药">
                  丹药条目多为官方平台的概括性整理，缺少逐章原文和明确的战力换算。它们能解释剧情里的资源流动，却很难独立支撑“某境界等于多少能量”的判断。
                  因此本站把它们放在辅助档案，而不是主量级表。
                </InfoNote>
              </div>
            </section>
          </div>
        )}

        {tab === "scale" && (
          <div className="fade-in">
            <section className="py-10 md:py-14">
              <SectionHeading
                index="03 / C"
                en="RATING AXIS"
                title="量级锚点：谁被量过，谁没有被量过"
                description="这张轴只整理材料中确实出现的量级标签，不做额外外推。龙符与天帝宝座不在同一行，正说明“名字响”与“有定级”是两件事。"
                action={<ConfidenceBadge value="supplement" compact />}
              />
              <div className="space-y-2">
                {ratingRows.map((row) => (
                  <div key={row.label} className="grid gap-3 border border-line bg-ink-900/40 p-4 sm:grid-cols-[148px_1fr_1fr] sm:items-center">
                    <div className="flex items-center gap-2">
                      <span className={cn("h-1.5 w-1.5 rotate-45", row.tone === "cinnabar" ? "bg-cinnabar" : row.tone === "gold" ? "bg-gold" : row.tone === "jade" ? "bg-jade" : "bg-[#8d99a8]")} />
                      <span className={cn("text-[11px]", row.tone === "cinnabar" ? "text-cinnabar-2" : "text-parchment-2")}>{row.label}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {row.items.map((item) => (
                        <span key={item} className="border border-line px-2 py-1 text-[10px] text-parchment-3">{item}</span>
                      ))}
                    </div>
                    <p className="text-[10px] leading-[1.75] text-faint">{row.note}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="surface p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <Eyebrow noRule>ANCHOR CLUSTERS</Eyebrow>
                      <h3 className="mt-1.5 text-[16px] text-parchment">法宝锚点分布</h3>
                    </div>
                    <Tag tone="gold">4 档</Tag>
                  </div>
                  <div className="mt-4 space-y-3">
                    {[
                      { name: "天元级", count: 39, tone: "jade" as const, ids: ["sacrifice-edict", "primordial-gate", "primordial-tree", "endless-treasures"], note: "3 神器 + 36 无尽之宝" },
                      { name: "未评级", count: 4, tone: "cinnabar" as const, ids: ["dragon-talisman", "dragon-gourd", "burial-coffin", "primordial-relics"], note: "龙符是“拒绝判定”，其余是缺资料" },
                      { name: "补记档", count: 3, tone: "gold" as const, ids: ["heavenly-throne", "sun-moon", "imperial-presence"], note: "来自公开资料，未逐章核验" },
                    ].map((lane) => (
                      <div key={lane.name} className="flex flex-wrap items-center gap-3 border border-line bg-ink-850/40 p-3">
                        <div className="flex items-center gap-2 sm:w-[92px]">
                          <span className={cn("h-1.5 w-1.5 rotate-45", lane.tone === "cinnabar" ? "bg-cinnabar" : lane.tone === "jade" ? "bg-jade" : "bg-gold")} />
                          <span className="text-[11px] text-parchment">{lane.name}</span>
                          <span className="numeral text-[9px] text-gold/60">{lane.count}</span>
                        </div>
                        <div className="flex flex-1 flex-wrap gap-1.5">
                          {lane.ids.map((id) => {
                            const artifact = artifacts.find((item) => item.id === id);
                            if (!artifact) return null;
                            const em = emblemFor(id);
                            return (
                              <button key={id} type="button" onClick={() => openArtifact(artifact)} className="group flex items-center gap-1.5 border border-line px-1.5 py-1 text-[9.5px] text-parchment-3 transition-colors hover:border-gold/40 hover:text-parchment">
                                <span className="h-4 w-4 shrink-0"><ArtifactEmblem glyph={artifact.glyph} variant={em.variant} tone={em.tone} /></span>
                                {artifact.name}
                              </button>
                            );
                          })}
                        </div>
                        <p className="w-full text-[8.5px] text-faint sm:w-[160px]">{lane.note}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="surface p-5 sm:p-6">
                  <Eyebrow noRule>WHAT UNRATED MEANS</Eyebrow>
                  <h3 className="mt-1.5 text-[16px] text-parchment">“未评级”是三种不同的状态</h3>
                  <div className="mt-3 space-y-2.5">
                    {[
                      ["资料缺失", "数十件先天灵宝、太古奇珍没有量级归类，无法排入阶梯。"],
                      ["拒绝判定", "龙符的“超脱”系列只有定性描述，按统一标准不给量级。"],
                      ["接口不明", "天界日月、如朕亲临在公开资料中更高，但与主阶梯对不齐。"],
                    ].map(([title, text], i) => (
                      <div key={title} className="flex gap-3 border-b border-line/70 pb-2.5 last:border-0 last:pb-0">
                        <span className="numeral shrink-0 text-[9px] text-gold/55">0{i + 1}</span>
                        <div>
                          <p className="text-[11px] text-parchment-2">{title}</p>
                          <p className="mt-1 text-[10px] leading-[1.8] text-parchment-3">{text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <InfoNote className="mt-4">没有量级不等于弱；它只表示现有材料不允许把它放进一个可比的坐标。</InfoNote>
                </div>
              </div>
            </section>
          </div>
        )}

        <Divider label="法宝的尽头，是执掌法宝的人" className="my-2" />
        <section className="mt-8 flex flex-col items-start justify-between gap-5 border border-gold/20 bg-ink-900/60 p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <Eyebrow>NEXT · PERSONAE</Eyebrow>
            <h2 className="mt-2 display-title text-[23px] text-parchment">把境界、战绩与时间点放在一起。</h2>
            <p className="mt-2 max-w-lg text-[11.5px] leading-[1.9] text-parchment-3">
              同一个楼拜月，登场时是道境一变；同一个鲁鲁哈，标注从十三变追写到十七变。人物页只给可核坐标，不给想当然的排名。
            </p>
          </div>
          <a href="#/characters" className="btn-primary shrink-0">
            进入人物图谱 <Icon name="arrow-right" size={14} />
          </a>
        </section>
      </div>

      {compareIds.length > 0 && createPortal(
        <div role="region" aria-live="polite" aria-label="法宝对比篮" className="compare-tray fixed inset-x-3 bottom-20 z-[85] md:bottom-4 md:left-[300px] md:right-24 lg:left-[312px]">
          <div className="mx-auto flex max-w-[900px] flex-wrap items-center gap-2 border border-gold/35 bg-ink-900/95 p-2.5 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl">
            <span className="hidden items-center gap-1.5 pl-1 text-[9px] tracking-[0.1em] text-gold/80 sm:flex">
              <Icon name="layers" size={11} /> 对比篮
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
              {compareItems.map((item) => (
                <button key={item.id} type="button" onClick={() => toggleCompare(item.id)} className="chip chip-cinnabar !min-h-[30px] !text-[9.5px]">
                  {item.name} <Icon name="close" size={9} />
                </button>
              ))}
              {compareItems.length < 2 && <span className="self-center text-[9.5px] text-faint" aria-live="polite">再选一件即可并排对照</span>}
              {compareItems.length === 3 && <span className="self-center text-[9px] text-gold/60" aria-live="polite">最多 3 件 · 请先移出再添加</span>}
            </div>
            <button type="button" onClick={() => setCompareIds([])} className="chip !text-[9.5px]">清空</button>
            <button type="button" disabled={compareItems.length < 2} title={compareItems.length < 2 ? "至少选择两件法宝" : "并排对照"} onClick={() => setCompareOpen(true)} className="btn-primary !min-h-[30px] !px-3 !text-[10.5px]">
              开始对照 <Icon name="arrow-right" size={11} />
            </button>
          </div>
        </div>,
        document.body
      )}

      <DetailModal
        open={Boolean(selected)}
        onClose={closeArtifact}
        eyebrow={selected ? `${selected.category} · ${selected.en}` : ""}
        title={selected?.name ?? ""}
        subtitle={selected ? <><ConfidenceBadge value={selected.confidence} /><Tag tone="gold">{selected.rating}</Tag></> : null}
      >
        {selected && (
          <div>
            <div className="relative mb-5 overflow-hidden border border-line">
              {selected.image ? (
                <div className="relative h-[190px] sm:h-[240px]">
                  <img src={selected.image} alt={`${selected.name} 概念图`} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/20 to-transparent" />
                </div>
              ) : (
                <div className="relative flex h-[160px] items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(201,169,106,0.14),rgba(8,11,9,0.95))] sm:h-[190px]">
                  <div className="h-[132px] w-[132px]">
                    <ArtifactEmblem glyph={selected.glyph} variant={emblemFor(selected.id).variant} tone={emblemFor(selected.id).tone} />
                  </div>
                </div>
              )}
              <div className="absolute left-3 top-3">
                <Tag tone="gold">{selected.category}</Tag>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-[1fr_1.35fr]">
              <div>
                <p className="micro-label">ORIGIN</p>
                <p className="mt-2 text-[12px] leading-[1.95] text-parchment-3">{selected.origin}</p>
                <div className="mt-4 border-t border-line pt-3">
                  <p className="micro-label">SOURCE</p>
                  <p className="mt-2 text-[10.5px] leading-[1.8] text-faint">{selected.source}</p>
                </div>
                {(artifactRelated[selected.id] ?? []).length > 0 && (
                  <div className="mt-4 border-t border-line pt-3">
                    <p className="micro-label">RELATED ENTRIES</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(artifactRelated[selected.id] ?? []).map((link) => (
                        <a key={link.href} href={link.href} className="chip !min-h-[25px] !text-[9.5px] hover:!border-gold/45 hover:!text-parchment">
                          {link.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                <button type="button" onClick={() => toggleCompare(selected.id)} className="chip mt-4 !text-[10px]">
                  <Icon name="layers" size={10} /> {compareIds.includes(selected.id) ? "已加入对比篮" : "加入对比篮"}
                </button>
              </div>
              <div>
                <p className="micro-label">CAPABILITIES</p>
                <ul className="mt-2 space-y-2">
                  {selected.abilities.map((ability) => (
                    <li key={ability} className="flex gap-2 text-[11.5px] leading-[1.85] text-parchment-3">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rotate-45 bg-gold/55" />
                      {ability}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <p className="micro-label">ANALYSIS</p>
              <p className="mt-2 text-[12px] leading-[1.95] text-parchment-3">{selected.analysis}</p>
            </div>
            {selected.caution && (
              <InfoNote value="disputed" className="mt-4">{selected.caution}</InfoNote>
            )}
          </div>
        )}
        footer={
          selected ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[9px] text-faint">对比篮 · {compareIds.length}/3</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => toggleCompare(selected.id)} className="chip !text-[9.5px]">{compareIds.includes(selected.id) ? "移出对比" : "加入对比"}</button>
                <button type="button" onClick={() => { setSelected(null); setFocusParam("artifacts", null, { tab }); window.setTimeout(() => setCompareOpen(true), 60); }} disabled={compareItems.length < 2} className="chip !text-[9.5px]">查看对比</button>
              </div>
            </div>
          ) : undefined
        }
      </DetailModal>

      <DetailModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        eyebrow="COMPARISON DESK"
        title="法宝并排对照"
        subtitle={<span className="text-[10px] text-faint">只并排可核字段 · 不输出强弱结论</span>}
        footer={
          <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] text-faint">已选 {compareItems.length} / 3</span>
            <button type="button" onClick={() => { setCompareIds([]); setCompareOpen(false); }} className="chip !text-[9.5px]">清空对比篮</button>
          </div>
        }
      >
        <CompareTable items={compareItems} />
        <InfoNote className="mt-4">
          对照表不把“能力条数”当作强度指标。能力多只说明描述更长；真正的量级要看明确锚点、机制与可核战绩。
        </InfoNote>
      </DetailModal>
    </div>
  );
}

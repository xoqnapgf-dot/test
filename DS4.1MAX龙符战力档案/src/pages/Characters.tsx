import { useMemo, useState } from "react";
import { characters, relationEdges, relationNodes, type Character } from "../data/content";
import { matchesFilter, useEvidenceFilter } from "../lib/context";
import { cn } from "../utils/cn";
import { settleTabChange, setFocusParam } from "../lib/navigation";
import { PageTabs, VisualFigure } from "../components/enhance";
import { DetailModal } from "../components/DetailModal";
import { CharacterSigil } from "../components/visuals";
import { RelationConstellation } from "../components/loreArt";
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

type GroupTab = "core" | "supplement" | "relations" | "compare";

const characterRelated: Record<string, { label: string; href: string }[]> = {
  guchensha: [
    { label: "龙符", href: "#/artifacts?focus=dragon-talisman" },
    { label: "祭天符诏", href: "#/artifacts?focus=sacrifice-edict" },
    { label: "终局裁定", href: "#/power?section=steps" },
  ],
  loubaiyue: [
    { label: "人物坐标对照", href: "#/characters?tab=compare" },
    { label: "关系星图", href: "#/characters?tab=relations" },
  ],
  gutaxian: [
    { label: "天帝", href: "#/characters?focus=tiandi" },
    { label: "永不朽层级", href: "#/cultivation?tab=immortal" },
  ],
  tiandi: [
    { label: "天帝宝座", href: "#/artifacts?focus=heavenly-throne" },
    { label: "无尽三十六宝", href: "#/artifacts?focus=endless-treasures" },
    { label: "天道", href: "#/characters?focus=tiandao" },
  ],
  tiandao: [
    { label: "天道七档", href: "#/cultivation?tab=immortal" },
    { label: "有限 / 无限判定", href: "#/world?section=infinite" },
  ],
  wenhong: [{ label: "无尽三十六宝", href: "#/artifacts?focus=endless-treasures" }],
};
const groupTabs: { id: GroupTab; label: string; en: string }[] = [
  { id: "core", label: "核心档案", en: "PRIMARY" },
  { id: "supplement", label: "人物补遗", en: "SUPPLEMENT" },
  { id: "relations", label: "关系星图", en: "CONSTELLATION" },
  { id: "compare", label: "坐标对照", en: "COMPARE" },
];

const accentClasses: Record<Character["accent"], { seal: "gold" | "jade" | "cinnabar"; text: string; line: string }> = {
  gold: { seal: "gold", text: "text-gold-2", line: "bg-gold" },
  jade: { seal: "jade", text: "text-jade-2", line: "bg-jade" },
  cinnabar: { seal: "cinnabar", text: "text-cinnabar-2", line: "bg-cinnabar" },
  slate: { seal: "gold", text: "text-parchment-3", line: "bg-[#8d99a8]" },
};

function CharacterCard({ character, onOpen, featured }: { character: Character; onOpen: (c: Character) => void; featured?: boolean }) {
  return (
    <button
      onClick={() => onOpen(character)}
      className={cn(
        "group surface-soft relative flex flex-col overflow-hidden p-4 text-left transition-all hover:-translate-y-0.5 hover:border-gold/40 sm:p-5",
        featured && "sm:col-span-2 xl:col-span-2"
      )}
    >
      {featured && character.image && (
        <>
          <img src={character.image} alt="" className="absolute inset-y-0 right-0 hidden h-full w-[46%] object-cover object-top opacity-60 transition-transform duration-700 group-hover:scale-[1.03] sm:block" loading="lazy" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-ink-900 via-ink-900/80 to-ink-900/5 sm:block" />
        </>
      )}
      <span className="pointer-events-none absolute -bottom-8 -right-8 hidden sm:block">
        <CharacterSigil glyph={character.glyph} tone={character.accent} size={132} watermark />
      </span>
      <div className="relative z-10 flex w-full items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CharacterSigil glyph={character.glyph} tone={character.accent} size={34} />
          <div>
            <span className="numeral block text-[9px] tracking-[0.1em] text-faint">{character.source.startsWith("底本") ? "CORE DOSSIER" : "EXTENDED"}</span>
            <span className={cn("mt-0.5 block font-latin text-[8px] tracking-[0.14em]", accentClasses[character.accent].text)}>{character.en.split(" ")[0]}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <ConfidenceBadge value={character.confidence} compact />
          <span className="text-[8.5px] text-faint">{character.group === "core" ? "底本档案" : "公开补遗"}</span>
        </div>
      </div>
      <div className={cn("relative z-10 mt-4", featured && "sm:max-w-[54%]")}>
        <h3 className="display-title text-[20px] leading-7 text-parchment">{character.name}</h3>
        <p className="mt-1 text-[9.5px] leading-[1.6] text-gold/75">{character.alias}</p>
        <p className="mt-2 text-[11.5px] leading-[1.75] text-parchment-3">{character.realm}</p>
        <p className="mt-1 text-[10.5px] leading-[1.7] text-faint">{character.role}</p>
        <p className={cn("mt-3 text-[10.5px] leading-[1.85] text-parchment-3/90", featured ? "line-clamp-4" : "line-clamp-3")}>{character.description}</p>
      </div>
      <div className="relative z-10 mt-auto flex w-full items-center justify-between gap-2 border-t border-line pt-3 sm:mt-4">
        <span className={cn("truncate text-[9px]", character.confidence === "disputed" ? "text-cinnabar-2/80" : "text-faint")}>
          {character.keyPoint.length > 36 ? `${character.keyPoint.slice(0, 36)}…` : character.keyPoint}
        </span>
        <Icon name="arrow-up-right" size={12} className="shrink-0 text-faint transition-colors group-hover:text-gold" />
      </div>
    </button>
  );
}

function ComparePanel() {
  const [leftId, setLeftId] = useState("guchensha");
  const [rightId, setRightId] = useState("loubaiyue");
  const left = characters.find((c) => c.id === leftId) ?? characters[0];
  const right = characters.find((c) => c.id === rightId) ?? characters[1];

  const renderSelect = (value: string, onChange: (id: string) => void, label: string) => (
    <label className="block">
      <span className="micro-label">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 h-9 w-full appearance-none border border-line bg-ink-850 px-3 text-[11.5px] text-parchment outline-none focus:border-gold/45"
      >
        {characters.map((character) => (
          <option key={character.id} value={character.id}>
            {character.name} · {character.group === "core" ? "底本" : "补遗"}
          </option>
        ))}
      </select>
    </label>
  );

  const panel = (character: Character) => (
    <div className="border border-line bg-ink-850/45 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className={cn("font-display text-[27px] leading-none", accentClasses[character.accent].text)}>{character.glyph}</span>
          <div>
            <p className="text-[15px] text-parchment">{character.name}</p>
            <p className="mt-0.5 text-[8.5px] text-faint">{character.alias}</p>
          </div>
        </div>
        <ConfidenceBadge value={character.confidence} compact />
      </div>
      <dl className="mt-4 space-y-2.5">
        {[
          ["境界", character.realm],
          ["资质", character.qualification],
          ["阵营", character.faction],
          ["定位", character.role],
          ["关键判断", character.keyPoint],
          ["信源", character.source],
        ].map(([label, value]) => (
          <div key={label} className="grid grid-cols-[52px_1fr] gap-2 border-b border-line/70 pb-2 last:border-0">
            <dt className="text-[9px] leading-[1.7] text-faint">{label}</dt>
            <dd className="text-[10.5px] leading-[1.8] text-parchment-3">{value}</dd>
          </div>
        ))}
      </dl>
      {character.caution && <p className="mt-3 text-[9.5px] leading-[1.75] text-cinnabar-2/85">保留意见 / {character.caution}</p>}
    </div>
  );

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
        <div className="surface p-5 sm:p-6">
          <Eyebrow noRule>COMPARISON DESK</Eyebrow>
          <h3 className="mt-2 display-title text-[22px] text-parchment">把两个人放在同一把标尺旁，而不是脑内开打。</h3>
          <p className="mt-3 text-[11.5px] leading-[1.9] text-parchment-3">
            本工具只并排可核坐标：境界、资质、阵营、关键判断与信源。它不会输出胜负概率，也不会擅自把不同体系的“五变”“天元”换算成倍率。
          </p>
          <div className="mt-5 space-y-3">
            {renderSelect(leftId, setLeftId, "左侧人物")}
            <div className="flex justify-center">
              <button
                onClick={() => { setLeftId(rightId); setRightId(leftId); }}
                className="flex h-7 w-7 items-center justify-center border border-line text-muted transition-colors hover:border-gold/40 hover:text-parchment"
                aria-label="交换两侧人物"
              >
                <Icon name="layers" size={13} />
              </button>
            </div>
            {renderSelect(rightId, setRightId, "右侧人物")}
          </div>
          <InfoNote className="mt-5" title="对照原则">
            “可比较”不等于“可换算”。同叫“层”或“变”，在不同体系里未必是同一件事；请同时看时间点与材料缺口。
          </InfoNote>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {panel(left)}
          {panel(right)}
        </div>
      </div>
      <div className="mt-4 border border-line bg-ink-900/35 p-4 text-[10.5px] leading-[1.85] text-parchment-3">
        <span className="text-gold/85">判读提示：</span>
        若一方只有“永无止境”等定性描述，另一方有明确章节与可数战绩，应优先采信后者。若双方信源等级相同但结论冲突，本站并列保守，不裁决出“想当然的赢家”。
      </div>
    </div>
  );
}

export function CharactersPage({ query }: { query: Record<string, string> }) {
  const focused = characters.find((character) => character.id === query.focus) ?? null;
  const [selected, setSelected] = useState<Character | null>(focused);
  const initialTab: GroupTab =
    query.tab === "compare" || query.tab === "relations" || query.tab === "supplement" || query.tab === "core"
      ? query.tab
      : focused?.group === "supplement"
        ? "supplement"
        : "core";
  const [tab, setTab] = useState<GroupTab>(initialTab);
  const [search, setSearch] = useState("");
  const [relActive, setRelActive] = useState("guchensha");
  const { mode, setMode } = useEvidenceFilter();

  const changeTab = (next: GroupTab) => {
    setTab(next);
    settleTabChange();
    setFocusParam("characters", null, { tab: next });
  };

  const openCharacter = (character: Character) => {
    setSelected(character);
    setFocusParam("characters", character.id, { tab });
  };

  const closeCharacter = () => {
    setSelected(null);
    setFocusParam("characters", null, { tab });
  };

  const list = useMemo(() => {
    const q = search.trim();
    return characters.filter((character) => {
      if (tab === "compare") return false;
      if (character.group !== tab) return false;
      if (!matchesFilter(character.confidence, mode)) return false;
      if (q && !`${character.name} ${character.alias} ${character.realm} ${character.description} ${character.faction}`.includes(q)) return false;
      return true;
    });
  }, [mode, search, tab]);

  const counts = {
    core: characters.filter((c) => c.group === "core").length,
    supplement: characters.filter((c) => c.group === "supplement").length,
  };

  return (
    <div className="pb-16">
      <div className="page-wrap">
        <PageHeader
          art="images/loubaiyue.jpg"
          seal="人"
          index="04"
          en="PERSONAE"
          title="人物图谱"
          description="人物不是静态的等级卡。境界会随时间上行，战绩需要绑定对手与章节，同源、父子、盟友都不自动等于同一战力。这里先给坐标，再给判断。"
          meta={
            <>
              <JumpTag href="#/characters?tab=core" tone="gold">底本档案 10</JumpTag>
              <JumpTag href="#/characters?tab=supplement" tone="slate">公开补遗 12</JumpTag>
              <JumpTag href="#/characters?focus=guchensha" tone="cinnabar">古尘沙 · 永远无敌</JumpTag>
              <JumpTag href="#/characters?tab=compare">人物坐标对照台</JumpTag>
            </>
          }
          aside={
            <div className="relative w-[190px] overflow-hidden border border-gold/25 sm:w-[230px]">
              <img src="images/sovereign.jpg" alt="古尘沙背影的原创概念图" className="h-[240px] w-full object-cover sm:h-[280px]" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5">
                <p className="font-display text-[21px] text-parchment">古尘沙</p>
                <p className="mt-1 text-[8.5px] tracking-[0.12em] text-gold/80">终局 · 永远无敌</p>
                <p className="mt-1.5 text-[9px] leading-[1.6] text-parchment-3">量级：不可计算扩张率</p>
              </div>
            </div>
          }
        />
      </div>

      <div className="sticky top-[58px] z-20 border-y border-line bg-ink-950/94 backdrop-blur-xl md:top-[64px]">
        <PageTabs
          items={groupTabs.map((item) => ({
            id: item.id,
            label: item.label,
            en: item.en,
            count: item.id === "core" ? String(counts.core) : item.id === "supplement" ? String(counts.supplement) : item.id === "relations" ? "MAP" : "A/B",
          }))}
          active={tab}
          onChange={(id) => changeTab(id as GroupTab)}
          right={
            tab === "core" || tab === "supplement" ? (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Icon name="search" size={12} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="搜索人物"
                    className="h-8 w-[150px] border border-line bg-ink-850/70 pl-7 pr-2 text-[10.5px] text-parchment outline-none placeholder:text-faint focus:border-gold/40"
                    aria-label="搜索人物"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => openCharacter(characters[Math.floor(Math.random() * characters.length)])}
                  className="flex h-8 items-center gap-1.5 border border-line px-2.5 text-[9.5px] text-muted transition-colors hover:border-gold/40 hover:text-parchment"
                  title="随机打开一份人物档案"
                >
                  <Icon name="spark" size={11} /> 随机
                </button>
              </div>
            ) : undefined
          }
        />
      </div>

      <div className="page-wrap pt-8 md:pt-10">
        {tab === "relations" && (
          <div className="fade-in">
            <SectionHeading
              index="04 / C"
              en="RELATION CONSTELLATION"
              title="关系星图"
              description="把父子、共修、对立与法宝关联放到同一张图上。它帮助理解叙事结构，但不构成战力排序：关系越近，不代表境界越接近。"
              action={<JumpTag href="#/characters?tab=compare">并排对照 →</JumpTag>}
            />
            <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
              <div className="surface p-3 sm:p-5">
                <RelationConstellation
                  nodes={relationNodes}
                  edges={relationEdges}
                  activeId={relActive}
                  onSelect={setRelActive}
                  onOpen={(node) => {
                    if (node.kind === "artifact") {
                      window.location.hash = node.href.slice(1);
                      return;
                    }
                    const character = characters.find((c) => c.id === node.id);
                    if (character) openCharacter(character);
                  }}
                />
              </div>
              <div className="space-y-3">
                <div className="surface p-5">
                  <Eyebrow noRule>READING THE MAP</Eyebrow>
                  <h3 className="mt-1.5 text-[14px] text-parchment">三条读图原则</h3>
                  <div className="mt-3 space-y-3">
                    {[
                      ["关系 ≠ 战力", "父子、同源、盟友都是叙事关系。古华沙与天帝同源，却分别被标为天元与永不朽。"],
                      ["法宝是节点", "祭天符诏、洪荒龙门、无尽三十六宝都直接改变了人物的路径，不只是装备。"],
                      ["虚线是残缺", "底本没有完整交代的关系不补画；悬空的位置留给待补清单。"],
                    ].map(([title, text], i) => (
                      <div key={title} className="flex gap-3 border-b border-line/70 pb-3 last:border-0 last:pb-0">
                        <span className="numeral shrink-0 text-[10px] text-gold/50">0{i + 1}</span>
                        <div>
                          <p className="text-[11px] text-parchment-2">{title}</p>
                          <p className="mt-1 text-[10px] leading-[1.8] text-parchment-3">{text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="surface p-5">
                  <Eyebrow noRule>FOCUSED NODE</Eyebrow>
                  <div className="mt-2 flex items-center gap-3">
                    {(() => {
                      const node = relationNodes.find((n) => n.id === relActive) ?? relationNodes[0];
                      const character = characters.find((c) => c.id === node.id);
                      return (
                        <>
                          <CharacterSigil glyph={node.label.slice(0, 1)} tone={character?.accent ?? "slate"} size={44} />
                          <div className="min-w-0">
                            <p className="text-[13px] text-parchment">{node.label}</p>
                            <p className="mt-0.5 text-[9.5px] text-faint">{node.sub}</p>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                  <a href={relationNodes.find((n) => n.id === relActive)?.href ?? "#/characters"} className="btn-ghost mt-4 w-full !min-h-[36px] !text-[11px]">
                    打开对应档案 <Icon name="arrow-up-right" size={12} />
                  </a>
                  <p className="mt-2 text-[9px] leading-[1.7] text-faint">法宝节点将跳转到法宝图鉴，人物节点打开人物档案。</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "compare" && (
          <div className="fade-in">
            <SectionHeading
              index="04 / D"
              en="SIDE BY SIDE"
              title="坐标对照台"
              description="从已有条目中任选两人，并排阅读可核信息。本站不提供臆测胜率，也不把没有交过手的人强行排成一条战力线。"
              action={<Tag tone="cinnabar">不输出胜负预测</Tag>}
            />
            <ComparePanel />
          </div>
        )}

        {(tab === "core" || tab === "supplement") && (
          <div className="fade-in">
            <SectionHeading
              index={tab === "core" ? "04 / A" : "04 / B"}
              en={tab === "core" ? "PRIMARY DOSSIERS" : "SECONDARY DOSSIERS"}
              title={tab === "core" ? "底本核心档案" : "底本之外的人物补遗"}
              description={
                tab === "core"
                  ? "只收录底本直接用于战力判定的角色。点开卡片可阅读完整描述、关键判断与保留意见。"
                  : "来自纵横百科、百度百科、公开书评与章节摘录。它们补全故事关系，但不自动进入底本的战力主链。"
              }
              action={<ConfidenceBadge value={tab === "core" ? "confirmed" : "supplement"} />}
            />
            {list.length === 0 ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 border border-dashed border-line text-center">
                <Icon name="compass" size={22} className="text-gold/40" />
                <p className="text-[12.5px] text-parchment-3">当前筛选没有人物。</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button onClick={() => setSearch("")} className="chip">清空搜索</button>
                  {mode !== "all" && <button onClick={() => setMode("all")} className="chip !border-gold/45 !text-gold-2">显示全部证据</button>}
                </div>
                {mode !== "all" && <p className="text-[10px] text-faint">当前证据视角限制了显示范围；人物条目多为已确认或公开补充。</p>}
              </div>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((character) => (
                  <CharacterCard
                    key={character.id}
                    character={character}
                    onOpen={openCharacter}
                    featured={character.id === "guchensha"}
                  />
                ))}
              </div>
            )}

            {tab === "core" && (
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                <VisualFigure
                  src="images/sovereign.jpg"
                  alt="古尘沙独立于天门之前的原创概念图"
                  index="FIGURE · 古尘沙"
                  aspect="aspect-[16/10]"
                  caption="古尘沙：从“缚鸡之力”的十九皇子，到定义整套不朽体系的人。"
                >
                  <div className="absolute inset-x-0 top-0 flex justify-between p-3">
                    <span className="border border-gold/30 bg-ink-950/50 px-2 py-1 text-[8px] tracking-[0.12em] text-gold-2">主角档案</span>
                    <a href="#/characters?focus=guchensha" className="border border-gold/25 bg-ink-950/55 px-2 py-1 text-[8px] text-parchment-2 backdrop-blur-sm transition-colors hover:border-gold/60">展开 →</a>
                  </div>
                </VisualFigure>
                <VisualFigure
                  src="images/loubaiyue.jpg"
                  alt="月下楼拜月的原创概念图"
                  index="FIGURE · 楼拜月"
                  aspect="aspect-[16/10]"
                  caption="楼拜月：永界的执掌者，百科排序中的第四高手。"
                >
                  <div className="absolute inset-x-0 top-0 flex justify-between p-3">
                    <span className="border border-cinnabar/30 bg-ink-950/50 px-2 py-1 text-[8px] tracking-[0.12em] text-cinnabar-2">核心同盟</span>
                    <a href="#/characters?focus=loubaiyue" className="border border-cinnabar/25 bg-ink-950/55 px-2 py-1 text-[8px] text-parchment-2 backdrop-blur-sm transition-colors hover:border-cinnabar/60">展开 →</a>
                  </div>
                </VisualFigure>
              </div>
            )}

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {[
                { title: "先看时间点", text: "鲁鲁哈在剧情中从十三变被追写到十七变；他的“十三变”不能拿来代表终局。" },
                { title: "再看材料缺口", text: "古尘沙从协同战二变到单杀十四变，中间过程没有完整战绩，不能凭空插值。" },
                { title: "最后看信源", text: "人物结局的二手梗概常有版本差异。蓝色“补充”标签不进核心排序。" },
              ].map((item) => (
                <div key={item.title} className="border border-line bg-ink-900/35 p-4">
                  <p className="text-[11.5px] text-parchment">{item.title}</p>
                  <p className="mt-1.5 text-[10.5px] leading-[1.8] text-parchment-3">{item.text}</p>
                </div>
              ))}
            </div>

            {tab === "core" && (
              <div className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="surface p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <Eyebrow noRule>GROWTH ANCHORS</Eyebrow>
                    <Tag tone="gold">按时间点读</Tag>
                  </div>
                  <h3 className="mt-2 text-[16px] text-parchment">古尘沙的早期坐标</h3>
                  <div className="relative mt-4">
                    <span className="absolute bottom-2 left-[9px] top-2 w-px bg-line" />
                    {[
                      ["凡人", "被公鸡抓伤，需匕首反杀"],
                      ["凡境二重", "献祭巨狼，一掌断碗口粗树"],
                      ["凡境四重", "日月炼皮毛，四牛之力封顶"],
                      ["道境入门", "三式合一 + 楼拜月协同，击退二变"],
                      ["道境中段", "单杀十四变雷武煞（过程缺失）"],
                    ].map(([realm, node], index) => (
                      <div key={realm} className="relative flex gap-4 pb-3 last:pb-0">
                        <span className="relative z-10 mt-1 h-[19px] w-[19px] shrink-0 rounded-full border border-gold/35 bg-ink-900">
                          <span className="absolute inset-1 rounded-full bg-gold/30" />
                        </span>
                        <div className="flex flex-1 flex-wrap items-baseline justify-between gap-2 border-b border-line/70 pb-2">
                          <p className="text-[11.5px] text-parchment">{realm}</p>
                          <p className="text-[10px] text-faint">{node}</p>
                        </div>
                        {index === 4 && <span className="absolute -top-1 right-0 text-[8px] tracking-[0.08em] text-cinnabar/70">缺口之后</span>}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="surface p-5 sm:p-6">
                  <Eyebrow noRule>RELATION NOTES</Eyebrow>
                  <h3 className="mt-2 text-[16px] text-parchment">关系不是战力等式</h3>
                  <div className="mt-4 space-y-3">
                    {[
                      ["父子", "古踏仙与古尘沙：血脉与旧秩序的对立。古踏仙止步永不朽。"],
                      ["共治", "楼拜月掌管永界，是古尘沙路线的执行者与第四高手候选。"],
                      ["同源", "古华沙与天帝：来源相连，不代表同境界；一个天元，一个永不朽。"],
                      ["子辈", "古刑剑为天尊，原掌刑天王；王位可被替换，不等于绝对值。"],
                    ].map(([tag, text]) => (
                      <div key={tag} className="border-l border-gold/25 pl-3">
                        <span className="text-[9px] tracking-[0.1em] text-gold/75">{tag}</span>
                        <p className="mt-1 text-[10.5px] leading-[1.8] text-parchment-3">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <Divider label="人物之后，是裁定" className="my-10" />
        <section className="flex flex-col items-start justify-between gap-5 border border-gold/20 bg-ink-900/60 p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <Eyebrow>NEXT · VERDICT</Eyebrow>
            <h2 className="mt-2 display-title text-[23px] text-parchment">先拆掉不可靠的表格，再谈主角有多强。</h2>
            <p className="mt-2 max-w-lg text-[11.5px] leading-[1.9] text-parchment-3">
              量化数据点、终局五步、被证伪的“无限盒子”，以及版本修正记录。下一页只做一件事：把判定过程完整摊开。
            </p>
          </div>
          <a href="#/power" className="btn-primary shrink-0">
            进入战力判定 <Icon name="arrow-right" size={14} />
          </a>
        </section>
      </div>

      <DetailModal
        open={Boolean(selected)}
        onClose={closeCharacter}
        eyebrow={selected?.group === "core" ? "PRIMARY DOSSIER" : "SUPPLEMENTARY DOSSIER"}
        title={selected?.name ?? ""}
        subtitle={
          selected ? (
            <>
              <ConfidenceBadge value={selected.confidence} />
              <Tag tone="gold">{selected.realm}</Tag>
              <Tag tone="slate">{selected.faction}</Tag>
            </>
          ) : null
        }
        footer={
          selected ? (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => openCharacter(characters[(characters.findIndex((c) => c.id === selected.id) - 1 + characters.length) % characters.length])}
                className="group inline-flex min-w-0 flex-1 items-center gap-2 text-left text-[10.5px] text-parchment-3 transition-colors hover:text-gold-2"
              >
                <Icon name="chevron-right" size={12} className="shrink-0 rotate-180 text-gold/55" />
                <span className="min-w-0 truncate">上一位 · {characters[(characters.findIndex((c) => c.id === selected.id) - 1 + characters.length) % characters.length].name}</span>
              </button>
              <button type="button" onClick={closeCharacter} className="shrink-0 border border-line px-2 py-1 text-[9.5px] text-faint transition-colors hover:border-gold/40 hover:text-parchment-2">
                全部人物
              </button>
              <button
                type="button"
                onClick={() => openCharacter(characters[(characters.findIndex((c) => c.id === selected.id) + 1) % characters.length])}
                className="group inline-flex min-w-0 flex-1 items-center justify-end gap-2 text-right text-[10.5px] text-parchment-3 transition-colors hover:text-gold-2"
              >
                <span className="min-w-0 truncate">下一位 · {characters[(characters.findIndex((c) => c.id === selected.id) + 1) % characters.length].name}</span>
                <Icon name="chevron-right" size={12} className="shrink-0 text-gold/55" />
              </button>
            </div>
          ) : undefined
        }
      >
        {selected && (
          <div>
            <div className="flex items-center gap-4 border-b border-line pb-4">
              <CharacterSigil glyph={selected.glyph} tone={selected.accent} size={58} />
              <div className="min-w-0 flex-1">
                <p className="micro-label !text-gold/70">{selected.en}</p>
                <p className="mt-1 text-[11.5px] leading-[1.8] text-parchment-3">{selected.alias}</p>
                <p className="mt-1 text-[9px] tracking-[0.04em] text-faint">{selected.group === "core" ? "底本直接用于战力判定的角色" : "底本之外，来自公开资料的补遗"}</p>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden border border-line bg-line sm:grid-cols-4">
              {[
                ["境界", selected.realm],
                ["资质", selected.qualification],
                ["定位", selected.role],
                ["归属", selected.faction],
              ].map(([label, value]) => (
                <div key={label} className="bg-ink-900/85 p-3">
                  <dt className="text-[8.5px] tracking-[0.08em] text-faint">{label}</dt>
                  <dd className="mt-1 text-[10.5px] leading-[1.7] text-parchment-3">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <p className="micro-label">DOSSIER</p>
              <p className="mt-2 text-[12.5px] leading-[2] text-parchment-3">{selected.description}</p>
            </div>

            <div className="mt-4 border border-gold/15 bg-gold/[0.035] p-4">
              <div className="flex items-center gap-2">
                <Icon name="scale" size={12} className="text-gold/75" />
                <span className="text-[10px] tracking-[0.1em] text-gold/85">关键判断</span>
              </div>
              <p className="mt-2 text-[11.5px] leading-[1.9] text-parchment-2">{selected.keyPoint}</p>
            </div>

            {selected.caution && <InfoNote value="disputed" className="mt-4">{selected.caution}</InfoNote>}

            <div className="mt-4 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[9.5px] leading-[1.8] text-faint">信源 · {selected.source}</p>
              {(characterRelated[selected.id] ?? []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(characterRelated[selected.id] ?? []).map((link) => (
                    <a key={link.href} href={link.href} className="chip !min-h-[25px] !text-[9px] hover:!border-gold/45 hover:!text-parchment">
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}

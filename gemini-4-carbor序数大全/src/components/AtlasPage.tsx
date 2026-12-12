import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUp,
  BookMarked,
  ChevronDown,
  ChevronUp,
  Compass,
  Feather,
  ListOrdered,
  Rows3,
  Scale,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  ALL_ORDINALS,
  EPISTEMIC_META,
  EpistemicStatus,
  OrdinalEntry,
  OrderRelation,
  RELATION_META,
  ZONE_LABEL,
} from "../data/ordinalsData";
import { MathTex, RichMath } from "./MathTex";
import { OrdinalComparator } from "./OrdinalComparator";
import { OrdinalSpiralCanvas } from "./OrdinalSpiralCanvas";

interface AtlasPageProps {
  theme: "paper" | "ink";
  compareLeftId: string;
  compareRightId: string;
  comparatorOpen: boolean;
  onSetCompareLeft: (id: string) => void;
  onSetCompareRight: (id: string) => void;
  onToggleComparator: (open?: boolean) => void;
  onPinToCompare: (ord: OrdinalEntry) => void;
  onOpenOrdinal: (ord: OrdinalEntry) => void;
  onGoFoundations: (chapterId?: string) => void;
}

type StatusFilter = "all" | "special" | EpistemicStatus;
type ReadingLens = "dual" | "story" | "strict";

const LANDMARKS = ALL_ORDINALS.filter((o) => Boolean(o.landmarkTex));

const SPECTRUM_BANDS = [
  {
    id: "band-arith",
    label: "算术与维布伦",
    range: "#01–#26",
    span: 26,
    targetId: "omega",
    gradient: "linear-gradient(90deg, #3b5978, #2d6a6a)",
  },
  {
    id: "band-ocf",
    label: "坍缩与证明论 (< ω₁ᶜᴷ)",
    range: "#27–#49",
    span: 23,
    targetId: "bho",
    gradient: "linear-gradient(90deg, #0e7474, #9a5114)",
  },
  {
    id: "band-nonrec",
    label: "非递归容许 / 稳定",
    range: "#50–#62",
    span: 13,
    targetId: "church-kleene",
    gradient: "linear-gradient(90deg, #9f1239, #be123c)",
  },
  {
    id: "band-meta",
    label: "模型 → ω₁",
    range: "#63–#67",
    span: 5,
    targetId: "sigma-n-stable",
    gradient: "linear-gradient(90deg, #5b43c2, #4338ca)",
  },
];

function displayRelSymbol(rel: OrderRelation | undefined, desc: boolean): string {
  const r = rel ?? "<";
  if (!desc) return RELATION_META[r].tex;
  switch (r) {
    case "<":
      return ">";
    case "<<":
      return "\\gg";
    case "<=":
      return "\\ge";
    case "<?":
      return "\\overset{?}{>}";
    case "conj<":
      return ">_{\\mathrm{conj}}";
  }
}

function relBadgeColors(rel: OrderRelation | undefined) {
  const tone = RELATION_META[rel ?? "<"].badgeTone;
  if (tone === "leap") {
    return {
      bg: "var(--frontier-badge-bg)",
      ink: "var(--frontier-ink)",
      border: "var(--frontier-border)",
      style: "solid" as const,
    };
  }
  if (tone === "warn") {
    return {
      bg: "var(--ambiguous-badge-bg)",
      ink: "var(--ambiguous-ink)",
      border: "var(--ambiguous-border)",
      style: "dashed" as const,
    };
  }
  if (tone === "conj") {
    return {
      bg: "var(--conjectural-badge-bg)",
      ink: "var(--conjectural-ink)",
      border: "var(--conjectural-border)",
      style: "double" as const,
    };
  }
  return {
    bg: "var(--bg-paper)",
    ink: "var(--ink-secondary)",
    border: "var(--rule-strong)",
    style: "solid" as const,
  };
}

function horizonToneVars(tone: "teal" | "rose" | "amber" | "indigo") {
  switch (tone) {
    case "teal":
      return { ink: "var(--frontier-ink)", border: "var(--frontier-border)", bg: "var(--frontier-bg)" };
    case "rose":
      return { ink: "var(--conjectural-ink)", border: "var(--conjectural-border)", bg: "var(--conjectural-bg)" };
    case "amber":
      return { ink: "var(--ambiguous-ink)", border: "var(--ambiguous-border)", bg: "var(--ambiguous-bg)" };
    case "indigo":
      return { ink: "var(--independent-ink)", border: "var(--independent-border)", bg: "var(--independent-bg)" };
  }
}

export const AtlasPage: React.FC<AtlasPageProps> = ({
  theme,
  compareLeftId,
  compareRightId,
  comparatorOpen,
  onSetCompareLeft,
  onSetCompareRight,
  onToggleComparator,
  onPinToCompare,
  onOpenOrdinal,
  onGoFoundations,
}) => {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [viewMode, setViewMode] = useState<"ladder" | "compact">("ladder");
  const [readingLens, setReadingLens] = useState<ReadingLens>("dual");
  const [descending, setDescending] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [activeRank, setActiveRank] = useState(1);
  const [showFloatingNav, setShowFloatingNav] = useState(false);
  const [mobileJumpOpen, setMobileJumpOpen] = useState(false);

  const totalCount = ALL_ORDINALS.length;

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: totalCount,
      special: 0,
      canonical: 0,
      frontier: 0,
      ambiguous: 0,
      conjectural: 0,
      independent: 0,
    };
    for (const o of ALL_ORDINALS) {
      counts[o.status]++;
      if (o.status !== "canonical") counts.special++;
    }
    return counts;
  }, [totalCount]);

  const orderedList = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = ALL_ORDINALS.filter((o) => {
      if (statusFilter === "special" && o.status === "canonical") return false;
      if (
        statusFilter !== "all" &&
        statusFilter !== "special" &&
        o.status !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        String(o.rank),
        `#${o.rank}`,
        `#${String(o.rank).padStart(2, "0")}`,
        o.tierTag,
        ZONE_LABEL[o.zone].name,
        o.nameZh,
        o.nameEn,
        o.imagery.epithet,
        o.imagery.metaphor,
        o.tex,
        ...(o.altTex ?? []),
        ...o.searchAliases,
        o.summary,
        o.theoryEquivalent,
        o.computabilityClass,
        o.relNote ?? "",
        o.statusNote?.heading ?? "",
        ...o.references.map((r) => `${r.authors} ${r.year} ${r.venue}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
    return descending ? [...list].reverse() : list;
  }, [query, statusFilter, descending]);

  const isFiltered = query.trim() !== "" || statusFilter !== "all";

  // Live ScrollSpy to illuminate current rank on the left minimap rail
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-ordinal-rank]")
    );
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const r = Number((visible[0].target as HTMLElement).dataset.ordinalRank);
          if (!Number.isNaN(r)) setActiveRank(r);
        }
      },
      { rootMargin: "-140px 0px -65% 0px", threshold: 0 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [orderedList, viewMode, readingLens]);

  useEffect(() => {
    const onScroll = () => setShowFloatingNav(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const jumpToOrdinal = (id: string) => {
    setQuery("");
    setStatusFilter("all");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(`ord-${id}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
  };

  const minimapPct = ((activeRank - 1) / (totalCount - 1)) * 100;
  const activeOrdinal = ALL_ORDINALS[activeRank - 1] ?? ALL_ORDINALS[0];

  return (
    <div>
      {/* Tight, authoritative masthead banner so the unified #01→#67 ladder starts quickly */}
      <section
        className="atlas-hero-grid border-b relative"
        style={{ borderColor: "var(--rule)" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              theme === "ink"
                ? "radial-gradient(circle at 18% 25%, rgba(15,17,22,0.18), rgba(15,17,22,0.9) 76%)"
                : "radial-gradient(circle at 18% 25%, rgba(247,244,236,0.22), rgba(247,244,236,0.93) 76%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-8 space-y-3.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-code">
                <span
                  className="px-2.5 py-0.5 rounded-sm tracking-wider uppercase font-semibold"
                  style={{
                    backgroundColor: "var(--accent-primary)",
                    color: "var(--accent-primary-text)",
                  }}
                >
                  SINGLE RANKED CHAIN · #01 → #{totalCount}
                </span>
                <span style={{ color: "var(--ink-muted)" }}>
                  康托尔第二数类 <MathTex tex="Z(\aleph_0) = [\omega, \omega_1)" /> 及终点 <MathTex tex="\omega_1" />
                </span>
              </div>

              <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight leading-[1.16]">
                从 <MathTex tex="\omega" /> 到 <MathTex tex="\omega_1" /> 序数复杂度总排位
              </h1>

              <p
                className="text-[14.5px] leading-7 max-w-3xl"
                style={{ color: "var(--ink-secondary)" }}
              >
                所有经典、前沿研究、歧义争议、猜想未解与模型依赖条目已全部
                <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  并入同一条连续排位主链
                </strong>
                ，严格按序数结构复杂度从{" "}
                <strong className="font-semibold font-mono-code" style={{ color: "var(--ink-primary)" }}>
                  #01 <MathTex tex="\omega" />
                </strong>
                （口语“小欧姆”）一路贯通至{" "}
                <strong className="font-semibold font-mono-code" style={{ color: "var(--ink-primary)" }}>
                  #{totalCount} <MathTex tex="\omega_1" />
                </strong>
                （“欧姆₁”）。相邻两级之间直接标出严格序符号{" "}
                <MathTex tex="<,\; \ll,\; \le,\; \overset{?}{<},\; <_{\mathrm{conj}}" />{" "}
                与跃迁缘由；前 {totalCount - 1} 级基数恒为{" "}
                <MathTex tex="\aleph_0" />，仅第 #{totalCount} 级首次跃至不可数{" "}
                <MathTex tex="\aleph_1" />。
              </p>

              {/* Proportional clickable 4-zone elevation spectrum bar */}
              <div className="pt-1 max-w-2xl">
                <div className="flex h-2.5 w-full rounded-full overflow-hidden gap-[2px]">
                  {SPECTRUM_BANDS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => jumpToOrdinal(b.targetId)}
                      style={{ flexGrow: b.span, background: b.gradient }}
                      className="h-full cursor-pointer transition-opacity hover:opacity-80"
                      title={`点击跳转：${b.range} ${b.label}`}
                      aria-label={`跳转至 ${b.range} ${b.label}`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mt-2 text-[11px] font-mono-code tabular-rank">
                  {SPECTRUM_BANDS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => jumpToOrdinal(b.targetId)}
                      className="text-left cursor-pointer transition-opacity hover:opacity-100 opacity-85 truncate"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      <strong className="mr-1" style={{ color: "var(--ink-primary)" }}>
                        {b.range}
                      </strong>
                      <span className="font-sans" style={{ color: "var(--ink-muted)" }}>
                        {b.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => onToggleComparator(!comparatorOpen)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-4 py-2 rounded-md cursor-pointer transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--accent-primary)",
                    color: "var(--accent-primary-text)",
                  }}
                >
                  <Scale className="w-4 h-4" />
                  <span>{comparatorOpen ? "收起两两比大小" : "两两排位比大小"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode(viewMode === "ladder" ? "compact" : "ladder")}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3.5 py-2 rounded-md cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg-paper)",
                    border: "1px solid var(--rule-strong)",
                    color: "var(--ink-primary)",
                  }}
                >
                  <ListOrdered className="w-4 h-4" />
                  <span>{viewMode === "ladder" ? "切至单行速览链（一眼看全榜）" : "切回详尽天梯视图"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onGoFoundations("ch-1")}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3.5 py-2 rounded-md cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg-subtle)",
                    border: "1px solid var(--rule)",
                    color: "var(--ink-secondary)",
                  }}
                >
                  <BookMarked className="w-4 h-4" />
                  <span>核心定义与概念（8 章）</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="w-full max-w-[310px]">
                <OrdinalSpiralCanvas theme={theme} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Unified Sticky Control Bar (Search + View + Sort + Inline Epistemic Overlay Key) */}
      <div
        className="sticky top-[57px] z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            theme === "ink" ? "rgba(15,17,22,0.92)" : "rgba(247,244,236,0.94)",
          borderColor: "var(--rule)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--ink-muted)" }}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜排位、记号、学者或意象（如 #44、Arai、EBO、TREE、β₀、核桃壳、织布机）"
                className="w-full pl-9 pr-8 py-1.5 rounded-md text-xs sm:text-sm outline-none"
                style={{
                  backgroundColor: "var(--bg-paper)",
                  border: "1px solid var(--rule-strong)",
                  color: "var(--ink-primary)",
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: "var(--ink-muted)" }}
                  aria-label="清空搜索"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort direction toggle */}
            <button
              type="button"
              onClick={() => setDescending((d) => !d)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer shrink-0"
              style={{
                backgroundColor: "var(--bg-paper)",
                border: "1px solid var(--rule-strong)",
                color: "var(--ink-primary)",
              }}
              title="切换升序或降序排位"
            >
              <ArrowDownUp className="w-3.5 h-3.5" />
              <span className="font-mono-code">
                {descending ? "ω₁ → ω" : "ω → ω₁"}
              </span>
            </button>

            {/* Comparator button */}
            <button
              type="button"
              onClick={() => onToggleComparator(!comparatorOpen)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer shrink-0"
              style={{
                backgroundColor: comparatorOpen
                  ? "var(--frontier-badge-bg)"
                  : "var(--bg-paper)",
                border: `1px solid ${
                  comparatorOpen ? "var(--frontier-border)" : "var(--rule-strong)"
                }`,
                color: comparatorOpen ? "var(--frontier-ink)" : "var(--ink-primary)",
              }}
            >
              <Scale className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">比大小</span>
            </button>

            {/* 3-mode Reading Lens: Dual / Story Imagery / Strict Academic */}
            {viewMode === "ladder" && (
              <div
                className="inline-flex rounded-md overflow-hidden border shrink-0"
                style={{ borderColor: "var(--brass-border)" }}
                role="group"
                aria-label="阅读视角切换"
              >
                {(
                  [
                    { id: "dual", label: "双轨", title: "学术定义 + 文学具象意象（推荐）" },
                    { id: "story", label: "意象", title: "通俗漫游优先：突出文学譬喻与比喻边界" },
                    { id: "strict", label: "学术", title: "纯学术精简：隐藏文学意象边注" },
                  ] as Array<{ id: ReadingLens; label: string; title: string }>
                ).map((item) => {
                  const active = readingLens === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setReadingLens(item.id)}
                      title={item.title}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active ? "var(--brass-chip-bg)" : "var(--bg-paper)",
                        color: active ? "var(--brass-ink)" : "var(--ink-muted)",
                      }}
                    >
                      {item.id === "story" && <Feather className="w-3 h-3" />}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* View mode toggle: Ladder vs Compact Rank Chain */}
            <div
              className="inline-flex rounded-md overflow-hidden border shrink-0"
              style={{ borderColor: "var(--rule-strong)" }}
            >
              <button
                type="button"
                onClick={() => setViewMode("ladder")}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor:
                    viewMode === "ladder" ? "var(--accent-primary)" : "var(--bg-paper)",
                  color:
                    viewMode === "ladder"
                      ? "var(--accent-primary-text)"
                      : "var(--ink-secondary)",
                }}
              >
                <Rows3 className="w-3.5 h-3.5" />
                <span>天梯</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("compact")}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor:
                    viewMode === "compact" ? "var(--accent-primary)" : "var(--bg-paper)",
                  color:
                    viewMode === "compact"
                      ? "var(--accent-primary-text)"
                      : "var(--ink-secondary)",
                }}
              >
                <ListOrdered className="w-3.5 h-3.5" />
                <span>速览链</span>
              </button>
            </div>
          </div>

          {/* Sleek single-row inline epistemic badge legend (overlay markers, NOT buckets) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-[11px]">
            <span
              className="font-mono-code shrink-0 mr-1"
              style={{ color: "var(--ink-muted)" }}
            >
              标注样式：
            </span>
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className="shrink-0 px-2 py-0.5 rounded-sm cursor-pointer font-medium transition-colors"
              style={{
                backgroundColor:
                  statusFilter === "all" ? "var(--accent-primary)" : "var(--bg-paper)",
                color:
                  statusFilter === "all"
                    ? "var(--accent-primary-text)"
                    : "var(--ink-secondary)",
                border: "1px solid var(--rule-strong)",
              }}
            >
              全榜 {statusCounts.all}
            </button>
            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === "special" ? "all" : "special"))
              }
              className="shrink-0 px-2 py-0.5 rounded-sm cursor-pointer font-medium transition-colors"
              style={{
                backgroundColor:
                  statusFilter === "special" ? "var(--accent-primary)" : "var(--bg-subtle)",
                color:
                  statusFilter === "special"
                    ? "var(--accent-primary-text)"
                    : "var(--ink-primary)",
                border: "1px dashed var(--rule-strong)",
              }}
              title="仅高亮查看前沿、歧义、未解与模型依赖条目（仍保持真实排位编号 #）"
            >
              仅看特殊标注 {statusCounts.special}
            </button>
            {(
              ["frontier", "ambiguous", "conjectural", "independent", "canonical"] as EpistemicStatus[]
            ).map((st) => {
              const m = EPISTEMIC_META[st];
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(active ? "all" : st)}
                  className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-sm cursor-pointer font-mono-code transition-transform"
                  style={{
                    backgroundColor: active ? m.borderVar : m.badgeBgVar,
                    color: active ? "#ffffff" : m.inkVar,
                    border: `1px ${st === "ambiguous" ? "dashed" : "solid"} ${m.borderVar}`,
                    borderLeftWidth: st === "conjectural" ? "4px" : "3px",
                    borderLeftStyle:
                      st === "conjectural" ? "double" : st === "ambiguous" ? "dashed" : "solid",
                  }}
                  title={m.description}
                >
                  <span>{m.glyph}</span>
                  <span>{m.label}</span>
                  <span className="opacity-80">{statusCounts[st]}</span>
                </button>
              );
            })}

            {isFiltered && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                }}
                className="shrink-0 ml-auto px-2 py-0.5 rounded-sm cursor-pointer underline"
                style={{ color: "var(--ink-muted)" }}
              >
                清空筛选 (显示 {orderedList.length}/{totalCount})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content: Live Proportional Rank Rail + ONE Unbroken Complexity Chain */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {comparatorOpen && (
          <OrdinalComparator
            leftId={compareLeftId}
            rightId={compareRightId}
            onChangeLeft={onSetCompareLeft}
            onChangeRight={onSetCompareRight}
            onClose={() => onToggleComparator(false)}
            onInspect={onOpenOrdinal}
          />
        )}

        <div className="flex gap-6 lg:gap-8 items-start">
          {/* Desktop Continuous Rank Minimap with live ScrollSpy */}
          <aside className="hidden lg:flex flex-col w-52 shrink-0 sticky top-[148px] max-h-[calc(100vh-166px)]">
            <div
              className="rounded-lg p-3 mb-3 flex items-center justify-between gap-2"
              style={{
                backgroundColor: "var(--bg-paper)",
                border: "1px solid var(--rule)",
              }}
            >
              <div className="min-w-0">
                <div className="text-[10px] font-mono-code uppercase" style={{ color: "var(--ink-muted)" }}>
                  当前排位
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">
                  {activeOrdinal.nameZh}
                </div>
              </div>
              <span
                className="font-mono-code text-xs font-bold px-2 py-1 rounded shrink-0"
                style={{
                  backgroundColor: ZONE_LABEL[activeOrdinal.zone].color,
                  color: "#ffffff",
                }}
              >
                #{String(activeRank).padStart(2, "0")}
              </span>
            </div>

            <div className="overflow-y-auto pr-1 flex-1">
              <div className="relative pl-4 py-0.5">
                {/* Continuous vertical backbone bar */}
                <div
                  className="absolute left-[6px] top-2 bottom-2 w-[2px] rounded-full"
                  style={{ backgroundColor: "var(--rule)" }}
                />
                {/* Live filled spectral altitude indicator */}
                <div
                  className="spine-spectrum absolute left-[5.5px] top-2 w-[3px] rounded-full transition-all duration-150"
                  style={{
                    height: `calc(${minimapPct}% * 0.96)`,
                  }}
                />
                <ul className="space-y-0.5">
                  {LANDMARKS.map((lm, i) => {
                    const nextLm = LANDMARKS[i + 1];
                    const isNear =
                      activeRank >= lm.rank &&
                      (!nextLm || activeRank < nextLm.rank);
                    const zoneColor = ZONE_LABEL[lm.zone].color;
                    return (
                      <li key={lm.id} className="relative">
                        {lm.horizonBefore && (
                          <div
                            className="my-1.5 border-t border-dashed -ml-4 pl-4 pt-1 text-[9.5px] font-mono-code tracking-tight"
                            style={{
                              borderColor: horizonToneVars(lm.horizonBefore.tone).border,
                              color: horizonToneVars(lm.horizonBefore.tone).ink,
                            }}
                          >
                            {lm.horizonBefore.code}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => jumpToOrdinal(lm.id)}
                          className="w-full flex items-center gap-2 py-1 px-1.5 rounded text-left text-[11px] cursor-pointer transition-colors"
                          style={{
                            backgroundColor: isNear ? "var(--bg-paper)" : "transparent",
                            color: isNear ? "var(--ink-primary)" : "var(--ink-muted)",
                            boxShadow: isNear ? "inset 0 0 0 1px var(--rule-strong)" : undefined,
                            fontWeight: isNear ? 600 : 400,
                          }}
                        >
                          <span
                            className="absolute -left-[13px] w-2 h-2 rounded-full transition-transform"
                            style={{
                              backgroundColor: isNear ? zoneColor : "var(--rule-strong)",
                              transform: isNear ? "scale(1.35)" : "scale(0.9)",
                            }}
                          />
                          <span className="font-mono-code text-[10px] w-5 shrink-0 opacity-75">
                            {String(lm.rank).padStart(2, "0")}
                          </span>
                          <span className="truncate">
                            <MathTex tex={lm.landmarkTex!} className="text-[11px]" />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div
              className="mt-3 pt-2.5 border-t text-[10.5px] leading-4 space-y-1 font-mono-code"
              style={{ borderColor: "var(--rule)", color: "var(--ink-muted)" }}
            >
              <div>&lt; 严格递增 · ≪ 实质跃迁</div>
              <div>≤ 依赖公理 · ≶? / &lt;* 待定</div>
            </div>
          </aside>

          {/* Main Single Unbroken Ordered Sequence */}
          <div className="flex-1 min-w-0">
            {isFiltered && (
              <div
                className="mb-4 px-3.5 py-2 rounded-md text-xs flex flex-wrap items-center justify-between gap-2"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  border: "1px solid var(--rule)",
                  color: "var(--ink-secondary)",
                }}
              >
                <span>
                  筛选结果共 <strong>{orderedList.length}</strong> 条（所有条目仍保留其在完整{" "}
                  <span className="font-mono-code">{totalCount}</span> 级主链中的<strong>真实绝对排位 #号</strong>）。
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setStatusFilter("all");
                  }}
                  className="font-medium underline cursor-pointer"
                  style={{ color: "var(--ink-primary)" }}
                >
                  显示全部 {totalCount} 级
                </button>
              </div>
            )}

            {orderedList.length === 0 ? (
              <div
                className="rounded-xl p-12 text-center"
                style={{
                  backgroundColor: "var(--bg-paper)",
                  border: "1px dashed var(--rule-strong)",
                }}
              >
                <p className="font-serif-editorial text-lg font-semibold">
                  未找到匹配的序数条目
                </p>
                <p className="text-sm mt-1.5" style={{ color: "var(--ink-muted)" }}>
                  可尝试搜索 <code className="font-mono-code">ε₀</code>、
                  <code className="font-mono-code">TREE</code>、
                  <code className="font-mono-code">EBO</code>、
                  <code className="font-mono-code">Arai</code>、
                  <code className="font-mono-code">β₀</code> 或直接输入排位号如{" "}
                  <code className="font-mono-code">#50</code>。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setStatusFilter("all");
                  }}
                  className="mt-4 text-xs px-4 py-2 rounded-md font-medium cursor-pointer"
                  style={{
                    backgroundColor: "var(--accent-primary)",
                    color: "var(--accent-primary-text)",
                  }}
                >
                  恢复完整 {totalCount} 级总排位
                </button>
              </div>
            ) : viewMode === "compact" ? (
              /* ==================== ULTRA-CLEAR COMPACT RANK CHAIN ==================== */
              <div
                className="rounded-xl overflow-hidden border"
                style={{
                  backgroundColor: "var(--bg-paper)",
                  borderColor: "var(--rule-strong)",
                }}
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr
                        className="border-b font-mono-code text-[10.5px] uppercase tracking-wider"
                        style={{
                          backgroundColor: "var(--bg-subtle)",
                          borderColor: "var(--rule-strong)",
                          color: "var(--ink-muted)",
                        }}
                      >
                        <th className="py-2.5 pl-3 pr-2 w-12">排位</th>
                        <th className="py-2.5 px-1 w-9 text-center">序</th>
                        <th className="py-2.5 px-2.5 min-w-[155px]">序数记号</th>
                        <th className="py-2.5 px-2.5 min-w-[175px]">中文名称 · 结构带</th>
                        <th className="py-2.5 px-2 w-[78px]">标注</th>
                        <th className="py-2.5 px-2 w-[68px]">基数</th>
                        <th className="py-2.5 px-2.5 min-w-[205px]">等价理论 / 关键特征</th>
                        <th className="py-2.5 px-2 w-10 text-center" title="加入两两比大小">
                          对比
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderedList.map((ord, idx) => {
                        const m = EPISTEMIC_META[ord.status];
                        const isSpecial = ord.status !== "canonical";
                        const zoneColor = ZONE_LABEL[ord.zone].color;
                        const prevOrd = idx > 0 ? orderedList[idx - 1] : null;
                        const linkSource = descending ? ord : prevOrd;
                        const isContiguous =
                          prevOrd && Math.abs(ord.rank - prevOrd.rank) === 1;
                        const showHorizon = !descending && ord.horizonBefore;
                        const showHorizonDesc =
                          descending && prevOrd?.horizonBefore;
                        const hz = showHorizon || showHorizonDesc;
                        const pinned =
                          ord.id === compareLeftId || ord.id === compareRightId;

                        return (
                          <React.Fragment key={ord.id}>
                            {hz && (
                              <tr>
                                <td
                                  colSpan={8}
                                  className="px-3.5 py-1.5 text-[11px] font-mono-code border-y"
                                  style={{
                                    backgroundColor: horizonToneVars(hz.tone).bg,
                                    borderColor: horizonToneVars(hz.tone).border,
                                    color: horizonToneVars(hz.tone).ink,
                                  }}
                                >
                                  <strong className="mr-2">══ {hz.code}</strong>
                                  <span className="font-sans opacity-90">{hz.label}</span>
                                </td>
                              </tr>
                            )}
                            <tr
                              id={`ord-${ord.id}`}
                              data-ordinal-rank={ord.rank}
                              onClick={() => onOpenOrdinal(ord)}
                              className="row-hoverable border-b cursor-pointer scroll-mt-40"
                              style={{
                                borderColor: "var(--rule)",
                                backgroundColor: isSpecial ? m.badgeBgVar : "var(--bg-paper)",
                                borderLeft: isSpecial
                                  ? `4px ${ord.status === "ambiguous" ? "dashed" : ord.status === "conjectural" ? "double" : "solid"} ${m.borderVar}`
                                  : `4px solid ${zoneColor}`,
                              }}
                            >
                              <td className="py-2 pl-2.5 pr-1 font-mono-code font-bold text-[11.5px]" style={{ color: zoneColor }}>
                                {String(ord.rank).padStart(2, "0")}
                                <span className="font-normal opacity-45 text-[10px]">
                                  /{totalCount}
                                </span>
                              </td>
                              <td
                                className="py-2 px-1 text-center font-mono-code text-[11px]"
                                style={{
                                  color:
                                    idx === 0
                                      ? "var(--ink-muted)"
                                      : isContiguous
                                      ? relBadgeColors(linkSource?.relToNext).ink
                                      : "var(--ink-muted)",
                                }}
                                title={
                                  idx === 0
                                    ? descending
                                      ? "排位终点"
                                      : "排位起点"
                                    : isContiguous
                                    ? linkSource?.relNote
                                    : `中间跳过 ${Math.abs(ord.rank - prevOrd!.rank) - 1} 级`
                                }
                              >
                                {idx === 0 ? (
                                  descending ? "⊤" : "⊥"
                                ) : isContiguous ? (
                                  <MathTex
                                    tex={displayRelSymbol(linkSource?.relToNext, descending)}
                                  />
                                ) : (
                                  "⋮"
                                )}
                              </td>
                              <td className="py-2 px-2.5 font-medium">
                                <MathTex tex={ord.tex} />
                              </td>
                              <td className="py-2 px-2.5">
                                <div className="flex flex-wrap items-baseline gap-x-1.5">
                                  <span className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                                    {ord.nameZh}
                                  </span>
                                  <span
                                    className="font-serif-editorial text-[11px]"
                                    style={{ color: "var(--brass-ink)" }}
                                  >
                                    「{ord.imagery.epithet}」
                                  </span>
                                </div>
                                <span
                                  className="text-[10px]"
                                  style={{ color: "var(--ink-muted)" }}
                                >
                                  {ord.tierTag}
                                </span>
                              </td>
                              <td className="py-2 px-2">
                                {isSpecial ? (
                                  <span
                                    className="inline-flex items-center gap-0.5 text-[10px] font-mono-code px-1.5 py-0.5 rounded-sm whitespace-nowrap"
                                    style={{
                                      color: m.inkVar,
                                      backgroundColor: "var(--bg-paper)",
                                      border: `1px ${ord.status === "ambiguous" ? "dashed" : "solid"} ${m.borderVar}`,
                                    }}
                                  >
                                    {m.glyph} {m.shortLabel}
                                  </span>
                                ) : (
                                  <span className="text-[10.5px] font-mono-code opacity-50" style={{ color: "var(--ink-muted)" }}>
                                    ■ 经典
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-2 whitespace-nowrap">
                                <MathTex tex={ord.cardinalityTex} className="text-[11px]" />
                              </td>
                              <td
                                className="py-2 px-2.5 text-[11.5px] leading-4 max-w-[280px] truncate"
                                style={{ color: "var(--ink-secondary)" }}
                              >
                                <RichMath text={ord.theoryEquivalent} />
                              </td>
                              <td
                                className="py-2 px-2 text-center"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onPinToCompare(ord);
                                }}
                              >
                                <button
                                  type="button"
                                  className="p-1 rounded cursor-pointer"
                                  style={{
                                    backgroundColor: pinned
                                      ? "var(--accent-primary)"
                                      : "var(--bg-subtle)",
                                    color: pinned
                                      ? "var(--accent-primary-text)"
                                      : "var(--ink-muted)",
                                  }}
                                  title="选入两两比大小"
                                >
                                  <Scale className="w-3 h-3" />
                                </button>
                              </td>
                            </tr>
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* ==================== FLAGSHIP SINGLE CONTINUOUS RANKED LADDER ==================== */
              <div className="relative">
                {orderedList.map((ord, idx) => {
                  const m = EPISTEMIC_META[ord.status];
                  const isSpecial = ord.status !== "canonical";
                  const isExpanded = !!expandedIds[ord.id];
                  const zoneColor = ZONE_LABEL[ord.zone].color;
                  const nextOrd = idx < orderedList.length - 1 ? orderedList[idx + 1] : null;
                  const isContiguousNext =
                    nextOrd && Math.abs(nextOrd.rank - ord.rank) === 1;
                  const connectorSource = descending ? nextOrd : ord;
                  const relStyle = relBadgeColors(connectorSource?.relToNext);
                  const pinnedTag =
                    ord.id === compareLeftId
                      ? "A"
                      : ord.id === compareRightId
                      ? "B"
                      : null;

                  // Render horizon hairline strictly between its actual boundary ranks
                  const hzAbove = !descending ? ord.horizonBefore : undefined;
                  const hzBelow =
                    descending && ord.horizonBefore && idx < orderedList.length - 1
                      ? ord.horizonBefore
                      : undefined;

                  return (
                    <React.Fragment key={ord.id}>
                      {/* Sleek inline structural horizon hairline (never breaks rank numbering!) */}
                      {hzAbove && (
                        <div
                          className="relative flex items-center gap-3 my-3.5 py-2.5 px-4 rounded-lg border-y"
                          style={{
                            backgroundColor: horizonToneVars(hzAbove.tone).bg,
                            borderColor: horizonToneVars(hzAbove.tone).border,
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                              <span
                                className="text-[11px] font-mono-code font-bold tracking-wider uppercase"
                                style={{ color: horizonToneVars(hzAbove.tone).ink }}
                              >
                                ══ {hzAbove.code}
                              </span>
                              <span
                                className="text-xs font-medium"
                                style={{ color: "var(--ink-primary)" }}
                              >
                                {hzAbove.label}
                              </span>
                            </div>
                          </div>
                          <div className="hidden md:block shrink-0 text-xs opacity-90">
                            <MathTex tex={hzAbove.tex} />
                          </div>
                        </div>
                      )}

                      {/* Ranked Rung Row: Left Continuous Coordinate Node + Sleek Card */}
                      <div
                        id={`ord-${ord.id}`}
                        data-ordinal-rank={ord.rank}
                        className="relative flex items-stretch gap-3 sm:gap-4 scroll-mt-40"
                      >
                        {/* Left Continuous Rank Axis Column */}
                        <div className="w-10 sm:w-12 shrink-0 relative flex flex-col items-center">
                          {/* Top stem connecting to previous rung */}
                          {idx > 0 && (
                            <div
                              className="w-[2px] h-4 shrink-0"
                              style={{ backgroundColor: "var(--rule-strong)" }}
                            />
                          )}
                          {/* Prominent monotonic rank medallion */}
                          <div
                            className={`tabular-rank w-10 h-10 sm:w-11 sm:h-11 rounded-full flex flex-col items-center justify-center shrink-0 font-mono-code leading-none shadow-sm ${
                              idx === 0 ? "mt-3" : ""
                            }`}
                            style={{
                              backgroundColor: isSpecial ? m.borderVar : "var(--bg-paper)",
                              color: isSpecial ? "#ffffff" : "var(--ink-primary)",
                              border: `2px ${
                                ord.status === "ambiguous" ? "dashed" : "solid"
                              } ${isSpecial ? m.borderVar : zoneColor}`,
                            }}
                            title={`总排位第 ${ord.rank} / ${totalCount} 级 · ${ord.tierTag}`}
                          >
                            <span className="text-[13px] sm:text-sm font-bold tracking-tighter">
                              {String(ord.rank).padStart(2, "0")}
                            </span>
                            <span className="text-[8.5px] opacity-70 mt-[1px]">
                              /{totalCount}
                            </span>
                          </div>
                          {/* Bottom stem continuing down to the relation connector */}
                          {idx < orderedList.length - 1 && (
                            <div
                              className="w-[2px] flex-1 min-h-[12px]"
                              style={{ backgroundColor: "var(--rule-strong)" }}
                            />
                          )}
                        </div>

                        {/* Compact, High-Density Scholarly Ordinal Card */}
                        <article
                          className={`${m.plateClass} plate-hover flex-1 min-w-0 rounded-lg px-4 py-3.5 sm:px-5 sm:py-4`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2.5">
                            <div className="min-w-0 flex-1">
                              {/* Formula + Title + Poetic Epithet on single focal baseline */}
                              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                <div className="text-lg sm:text-[21px] font-medium overflow-x-auto max-w-full">
                                  <MathTex tex={ord.tex} />
                                </div>
                                <h3 className="font-serif-editorial text-[16.5px] sm:text-[18px] font-bold leading-snug">
                                  {ord.nameZh}
                                </h3>
                                {readingLens !== "strict" && (
                                  <span
                                    className="font-serif-editorial text-[12.5px] font-medium"
                                    style={{ color: "var(--brass-ink)" }}
                                  >
                                    · {ord.imagery.epithet}
                                  </span>
                                )}
                              </div>

                              {/* Unified micro-metadata strip */}
                              <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[11px]">
                                <span
                                  className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded-sm font-medium"
                                  style={{
                                    backgroundColor: "var(--bg-subtle)",
                                    color: "var(--ink-secondary)",
                                  }}
                                >
                                  <span
                                    className="w-1.5 h-1.5 rounded-full"
                                    style={{ backgroundColor: zoneColor }}
                                  />
                                  {ord.tierTag}
                                </span>

                                {isSpecial && (
                                  <span
                                    className="inline-flex items-center gap-1 font-mono-code font-semibold px-1.5 py-[1px] rounded-sm"
                                    style={{
                                      backgroundColor: m.badgeBgVar,
                                      color: m.inkVar,
                                      border: `1px ${
                                        ord.status === "ambiguous" ? "dashed" : "solid"
                                      } ${m.borderVar}`,
                                    }}
                                  >
                                    {m.glyph} {m.label}
                                  </span>
                                )}

                                <span className="hidden sm:inline" style={{ color: "var(--ink-muted)" }}>
                                  {ord.nameEn}
                                </span>
                              </div>
                            </div>

                            {/* Right utility corner: Cardinality + cf + Compare button */}
                            <div className="shrink-0 flex items-center gap-1.5">
                              <div
                                className="px-2 py-1 rounded text-[11px] flex items-center gap-2"
                                style={{
                                  backgroundColor: "var(--bg-paper)",
                                  border: "1px solid var(--rule)",
                                }}
                                title="基数 |α| 与共尾度 cf(α)"
                              >
                                <span>
                                  <span className="font-mono-code text-[10px] opacity-65 mr-0.5">|·|=</span>
                                  <MathTex tex={ord.cardinalityTex} className="text-[11px]" />
                                </span>
                                <span className="hidden sm:inline opacity-30">|</span>
                                <span className="hidden sm:inline">
                                  <span className="font-mono-code text-[10px] opacity-65 mr-0.5">cf=</span>
                                  <MathTex tex={ord.cofinalityTex} className="text-[11px]" />
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => onPinToCompare(ord)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono-code cursor-pointer transition-colors"
                                style={{
                                  backgroundColor: pinnedTag
                                    ? "var(--accent-primary)"
                                    : "var(--bg-subtle)",
                                  color: pinnedTag
                                    ? "var(--accent-primary-text)"
                                    : "var(--ink-muted)",
                                  border: `1px solid ${
                                    pinnedTag ? "var(--accent-primary)" : "var(--rule)"
                                  }`,
                                }}
                                title="将该序数放入「两两比大小」对比槽"
                              >
                                <Scale className="w-3 h-3" />
                                {pinnedTag && <span className="font-bold">{pinnedTag}</span>}
                              </button>
                            </div>
                          </div>

                          {/* Literary & Concrete Marginalia Strip (visible in 'dual' & featured in 'story') */}
                          {readingLens === "story" ? (
                            <div className="marginalia-quote mt-3 pl-3.5 pr-2 py-2.5 space-y-1.5">
                              <p
                                className="font-serif-editorial text-[14.5px] leading-[1.8]"
                                style={{ color: "var(--ink-primary)" }}
                              >
                                <RichMath text={ord.imagery.metaphor} />
                              </p>
                              <div
                                className="flex items-start gap-1.5 text-[11.5px] leading-5"
                                style={{ color: "var(--brass-ink)" }}
                              >
                                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                <span>
                                  <strong>比喻边界：</strong>
                                  <RichMath text={ord.imagery.rigorBoundary} />
                                </span>
                              </div>
                            </div>
                          ) : readingLens === "dual" ? (
                            <div className="marginalia-quote mt-2.5 pl-3 pr-2 py-1.5">
                              <p
                                className="font-serif-editorial text-[13px] leading-[1.7]"
                                style={{ color: "var(--ink-primary)" }}
                              >
                                <span
                                  className="inline-flex items-center gap-1 font-sans text-[10.5px] font-semibold mr-2 align-[1px]"
                                  style={{ color: "var(--brass-ink)" }}
                                >
                                  <Feather className="w-3 h-3" />
                                  意象
                                </span>
                                <RichMath text={ord.imagery.metaphor} />
                              </p>
                            </div>
                          ) : null}

                          {/* Academic summary */}
                          <p
                            className={`leading-6 mt-2.5 ${
                              readingLens === "story" ? "text-[12.5px]" : "text-[13.5px]"
                            }`}
                            style={{
                              color:
                                readingLens === "story"
                                  ? "var(--ink-muted)"
                                  : "var(--ink-secondary)",
                            }}
                          >
                            <RichMath text={ord.summary} />
                          </p>

                          {/* Crisp two-column inline anchor row (compact in 'dual' & 'strict') */}
                          {readingLens !== "story" && (
                            <div
                              className="mt-2.5 pt-2.5 border-t grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-1.5 text-xs leading-5"
                              style={{ borderColor: "var(--rule)" }}
                            >
                              <div className="min-w-0">
                                <span className="font-mono-code text-[10.5px] mr-1.5" style={{ color: "var(--ink-muted)" }}>
                                  刻画：
                                </span>
                                <span style={{ color: "var(--ink-primary)" }}>
                                  <RichMath text={ord.fundamentalSeqOrClosure} />
                                </span>
                              </div>
                              <div className="min-w-0">
                                <span className="font-mono-code text-[10.5px] mr-1.5" style={{ color: "var(--ink-muted)" }}>
                                  对应：
                                </span>
                                <span style={{ color: "var(--ink-primary)" }}>
                                  <RichMath text={ord.theoryEquivalent} />
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Inline highlighted status strip for frontier / disputed / conjectural / independent */}
                          {ord.statusNote && (
                            <div
                              className="mt-2.5 rounded px-3 py-1.5 text-[11.5px] leading-5"
                              style={{
                                backgroundColor: "var(--bg-paper)",
                                border: `1px ${
                                  ord.status === "ambiguous" ? "dashed" : "solid"
                                } ${m.borderVar}`,
                              }}
                            >
                              <strong className="mr-1.5" style={{ color: m.inkVar }}>
                                {m.glyph} {ord.statusNote.heading}：
                              </strong>
                              <span style={{ color: "var(--ink-secondary)" }}>
                                <RichMath text={ord.statusNote.verdict ?? ord.statusNote.body} />
                              </span>
                            </div>
                          )}

                          {/* Expandable deeper formal section */}
                          {isExpanded && (
                            <div
                              className="animate-reveal mt-3 pt-3 border-t space-y-2.5 text-[13px] leading-6"
                              style={{ borderColor: "var(--rule)" }}
                            >
                              {readingLens === "dual" && (
                                <div
                                  className="text-xs leading-5 flex items-start gap-1.5"
                                  style={{ color: "var(--brass-ink)" }}
                                >
                                  <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                  <span>
                                    <strong>比喻边界：</strong>
                                    <RichMath text={ord.imagery.rigorBoundary} />
                                  </span>
                                </div>
                              )}
                              <div>
                                <div className="text-[11.5px] font-bold mb-0.5" style={{ color: "var(--ink-primary)" }}>
                                  严格定义与构造
                                </div>
                                <div style={{ color: "var(--ink-secondary)" }}>
                                  <RichMath text={ord.formalDefinition} />
                                </div>
                              </div>
                              <div>
                                <div className="text-[11.5px] font-bold mb-0.5" style={{ color: "var(--ink-primary)" }}>
                                  复杂度跃迁与特征
                                </div>
                                <div style={{ color: "var(--ink-secondary)" }}>
                                  <RichMath text={ord.complexityLeap} />{" "}
                                  <span className="opacity-80">
                                    （<RichMath text={ord.growthOrModelProperty} />）
                                  </span>
                                </div>
                              </div>
                              {ord.statusNote && (
                                <div>
                                  <div className="text-[11.5px] font-bold mb-0.5" style={{ color: m.inkVar }}>
                                    前沿 / 争议详述
                                  </div>
                                  <div style={{ color: "var(--ink-secondary)" }}>
                                    <RichMath text={ord.statusNote.body} />
                                  </div>
                                </div>
                              )}
                              {ord.crossNotations.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {ord.crossNotations.map((cn) => (
                                    <span
                                      key={cn.system}
                                      className="text-[11px] px-2 py-0.5 rounded"
                                      style={{
                                        backgroundColor: "var(--bg-subtle)",
                                        border: "1px solid var(--rule)",
                                      }}
                                    >
                                      <span style={{ color: "var(--ink-muted)" }}>{cn.system}：</span>
                                      <MathTex tex={cn.tex} />
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Slim footer actions */}
                          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11.5px]">
                            <span className="font-mono-code text-[10.5px] truncate" style={{ color: "var(--ink-muted)" }}>
                              <RichMath text={ord.computabilityClass} />
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleExpand(ord.id)}
                                className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded cursor-pointer"
                                style={{
                                  backgroundColor: "var(--bg-subtle)",
                                  color: "var(--ink-secondary)",
                                  border: "1px solid var(--rule)",
                                }}
                              >
                                {isExpanded ? (
                                  <>
                                    收起 <ChevronUp className="w-3 h-3" />
                                  </>
                                ) : (
                                  <>
                                    展开定义 <ChevronDown className="w-3 h-3" />
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenOrdinal(ord)}
                                className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded font-medium cursor-pointer hover:opacity-90"
                                style={{
                                  backgroundColor: "var(--accent-primary)",
                                  color: "var(--accent-primary-text)",
                                }}
                              >
                                卷宗与文献
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </article>
                      </div>

                      {/* EXPLICIT ORDER CONNECTOR (<, ≪, ≤, ≶?, <*) right along the spine! */}
                      {nextOrd && (
                        <div className="flex items-center gap-3 sm:gap-4 h-9">
                          <div className="w-10 sm:w-12 shrink-0 h-full relative flex items-center justify-center">
                            <div
                              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px]"
                              style={{ backgroundColor: "var(--rule-strong)" }}
                            />
                            {isContiguousNext ? (
                              <span
                                className="relative z-10 inline-flex items-center justify-center min-w-[30px] h-[22px] px-1.5 rounded-full text-[11px] font-bold"
                                style={{
                                  backgroundColor: relStyle.bg,
                                  color: relStyle.ink,
                                  border: `1.5px ${relStyle.style} ${relStyle.border}`,
                                }}
                                title={RELATION_META[connectorSource?.relToNext ?? "<"].title}
                              >
                                <MathTex
                                  tex={displayRelSymbol(connectorSource?.relToNext, descending)}
                                  className="text-[11px]"
                                />
                              </span>
                            ) : (
                              <span
                                className="relative z-10 inline-flex items-center justify-center w-6 h-5 rounded-full text-[11px] font-mono-code"
                                style={{
                                  backgroundColor: "var(--bg-canvas)",
                                  color: "var(--ink-muted)",
                                  border: "1px dashed var(--rule-strong)",
                                }}
                              >
                                ⋮
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] truncate flex-1" style={{ color: isContiguousNext ? relStyle.ink : "var(--ink-muted)" }}>
                            {isContiguousNext ? (
                              <span className="opacity-90">
                                {connectorSource?.relNote}
                              </span>
                            ) : (
                              <span className="font-mono-code">
                                省略中间 {Math.abs(nextOrd.rank - ord.rank) - 1} 级（{descending ? ">" : "<"}）
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {hzBelow && (
                        <div
                          className="relative flex items-center gap-3 my-3 py-2 px-4 rounded-lg border-y"
                          style={{
                            backgroundColor: horizonToneVars(hzBelow.tone).bg,
                            borderColor: horizonToneVars(hzBelow.tone).border,
                          }}
                        >
                          <span
                            className="text-[11px] font-mono-code font-bold tracking-wider uppercase shrink-0"
                            style={{ color: horizonToneVars(hzBelow.tone).ink }}
                          >
                            ══ {hzBelow.code}
                          </span>
                          <span className="text-xs truncate" style={{ color: "var(--ink-secondary)" }}>
                            {hzBelow.label}
                          </span>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            {/* Closing epilogue */}
            <div
              className="mt-10 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border"
              style={{
                backgroundColor: "var(--bg-paper)",
                borderColor: "var(--rule-strong)",
              }}
            >
              <div>
                <div className="text-[11px] font-mono-code uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                  COMPANION VOLUME · 第二分卷
                </div>
                <h3 className="font-serif-editorial text-lg sm:text-xl font-bold mt-0.5">
                  前往「核心定义与概念」专页：8 章系统课 + 交互实验台
                </h3>
                <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--ink-secondary)" }}>
                  含符号防混表、六大 OCF 记法对照矩阵、康托尔范式实时算术与基本列下降引擎、
                  <MathTex tex="\Pi_1" />-收集推出 <MathTex tex="\Sigma_1" />-分离短证及大基数对偶表。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onGoFoundations("ch-1")}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-primary-text)",
                }}
              >
                进入核心概念页
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Scroll Rank Pill (mobile/tablet landmark jumper + desktop back-to-top) */}
      {showFloatingNav && (
        <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
          {mobileJumpOpen && (
            <div
              className="animate-reveal lg:hidden w-64 max-h-72 overflow-y-auto rounded-xl p-3 border shadow-xl"
              style={{
                backgroundColor: "var(--bg-paper)",
                borderColor: "var(--rule-strong)",
              }}
            >
              <div className="flex items-center justify-between text-[11px] font-mono-code mb-2 pb-1 border-b" style={{ color: "var(--ink-muted)", borderColor: "var(--rule)" }}>
                <span>快速跳至关键地标</span>
                <button
                  type="button"
                  onClick={() => setMobileJumpOpen(false)}
                  className="cursor-pointer"
                  aria-label="关闭地标弹窗"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {LANDMARKS.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => {
                      setMobileJumpOpen(false);
                      jumpToOrdinal(lm.id);
                    }}
                    className="flex items-center gap-1.5 px-2 py-1 rounded text-[11px] text-left cursor-pointer"
                    style={{
                      backgroundColor:
                        lm.rank === activeRank ? "var(--accent-primary)" : "var(--bg-subtle)",
                      color:
                        lm.rank === activeRank
                          ? "var(--accent-primary-text)"
                          : "var(--ink-secondary)",
                    }}
                  >
                    <span className="font-mono-code text-[10px] opacity-75">
                      {String(lm.rank).padStart(2, "0")}
                    </span>
                    <MathTex tex={lm.landmarkTex!} className="text-[10.5px] truncate" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMobileJumpOpen((o) => !o)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium shadow-lg cursor-pointer backdrop-blur-md"
              style={{
                backgroundColor: "var(--bg-elevated)",
                border: "1px solid var(--rule-strong)",
                color: "var(--ink-primary)",
              }}
            >
              <Compass className="w-3.5 h-3.5" style={{ color: ZONE_LABEL[activeOrdinal.zone].color }} />
              <span className="font-mono-code font-bold tabular-rank">
                #{String(activeRank).padStart(2, "0")}/{totalCount}
              </span>
              <span className="max-w-[96px] truncate text-[11.5px]" style={{ color: "var(--ink-secondary)" }}>
                {activeOrdinal.nameZh}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full shadow-lg cursor-pointer transition-transform hover:-translate-y-0.5"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-primary-text)",
              }}
              title="回到顶部 (#01 ω)"
              aria-label="回到页面顶部"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

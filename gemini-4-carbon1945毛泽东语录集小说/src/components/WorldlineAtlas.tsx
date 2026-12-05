import React, { useMemo, useState } from "react";
import { BookOpen, AlertTriangle, Users, GitBranch } from "lucide-react";
import {
  WORLDLINE_NODES,
  CHARACTER_FATES,
  DivergenceDomain,
} from "../data/worldlineData";

interface WorldlineAtlasProps {
  initialSubTab?: "timeline" | "characters";
  onJumpToChapter: (chapterId: string) => void;
  onOpenYulu: (entryId: number) => void;
}

const DOMAIN_OPTIONS: { id: DivergenceDomain; label: string }[] = [
  { id: "all", label: "全部分岔节点 (12)" },
  { id: "land", label: "土地与产权" },
  { id: "economy", label: "财税与市场" },
  { id: "law", label: "法理与思想" },
  { id: "tech", label: "科技与地缘" },
];

export const WorldlineAtlas: React.FC<WorldlineAtlasProps> = ({
  initialSubTab = "timeline",
  onJumpToChapter,
  onOpenYulu,
}) => {
  const [subTab, setSubTab] = useState<"timeline" | "characters">(initialSubTab);
  const [domain, setDomain] = useState<DivergenceDomain>("all");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("n1953");

  const filteredNodes = useMemo(() => {
    if (domain === "all") return WORLDLINE_NODES;
    return WORLDLINE_NODES.filter((n) => n.domain === domain);
  }, [domain]);

  const activeNode =
    WORLDLINE_NODES.find((n) => n.id === selectedNodeId) ?? WORLDLINE_NODES[0];

  // SVG coordinates for the interactive worldline bifurcation chart
  const chartPoints = useMemo(() => {
    const padLeft = 52;
    const padRight = 36;
    const w = 920;
    const baseY = 186; // OTL baseline
    const topY = 34; // Max divergence height
    const span = w - padLeft - padRight;

    return WORLDLINE_NODES.map((node, i) => {
      const x = padLeft + (span * i) / (WORLDLINE_NODES.length - 1);
      const y = baseY - node.delta * (baseY - topY);
      return { node, x, y, baseY };
    });
  }, []);

  const smoothCurvePath = useMemo(() => {
    if (chartPoints.length === 0) return "";
    let d = `M ${chartPoints[0].x} ${chartPoints[0].y}`;
    for (let i = 0; i < chartPoints.length - 1; i++) {
      const p0 = chartPoints[i];
      const p1 = chartPoints[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [chartPoints]);

  const areaFillPath = useMemo(() => {
    if (chartPoints.length === 0) return "";
    const first = chartPoints[0];
    const last = chartPoints[chartPoints.length - 1];
    return `${smoothCurvePath} L ${last.x} ${last.baseY} L ${first.x} ${first.baseY} Z`;
  }, [chartPoints, smoothCurvePath]);

  const handleSelectChartNode = (id: string) => {
    setSelectedNodeId(id);
    setDomain("all");
    const el = document.getElementById(`wl-card-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14 lg:px-12">
      {/* Header */}
      <header
        className="mb-8 border-b pb-7"
        style={{ borderColor: "var(--rule-strong)" }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="cinnabar-seal font-ui-sans px-2.5 py-1 text-[11px] font-semibold">
            丙戌别史考
          </span>
          <span
            className="font-ui-sans text-xs tracking-wider"
            style={{ color: "var(--ink-muted)" }}
          >
            非收束世界线推演档案 · 1945.11 — 1984.12
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className="font-serif-book text-3xl font-bold tracking-[0.06em] sm:text-4xl"
              style={{ color: "var(--ink-primary)" }}
            >
              丙戌世界线分岔谱与人物异同录
            </h1>
            <p
              className="mt-2.5 max-w-2xl font-serif-book text-[15.5px] leading-[1.85]"
              style={{ color: "var(--ink-secondary)" }}
            >
              推演一条拒绝强行收束的历史支流：每一项制度改辙皆有其真实财政约束、地缘反弹与民间摩擦，亦在三十九年间重塑了十二位历史人物的终局。
            </p>
          </div>

          {/* Sub-tab switch */}
          <div
            className="inline-flex shrink-0 rounded-sm border p-1 self-start sm:self-auto"
            style={{
              borderColor: "var(--rule-strong)",
              backgroundColor: "var(--bg-card)",
            }}
          >
            <button
              type="button"
              onClick={() => setSubTab("timeline")}
              className="font-ui-sans inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor:
                  subTab === "timeline" ? "var(--vermilion)" : "transparent",
                color:
                  subTab === "timeline" ? "#faf6ee" : "var(--ink-secondary)",
              }}
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>十二分岔节点</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab("characters")}
              className="font-ui-sans inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor:
                  subTab === "characters" ? "var(--vermilion)" : "transparent",
                color:
                  subTab === "characters" ? "#faf6ee" : "var(--ink-secondary)",
              }}
            >
              <Users className="h-3.5 w-3.5" />
              <span>人物异同录 (12)</span>
            </button>
          </div>
        </div>
      </header>

      {subTab === "timeline" ? (
        <>
          {/* Interactive SVG Bifurcation Curve */}
          <div
            className="mb-8 rounded-sm border p-4 sm:p-6"
            style={{
              borderColor: "var(--rule-strong)",
              backgroundColor: "var(--bg-card)",
              boxShadow: "var(--shadow-soft)",
            }}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-ui-sans text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span
                  className="inline-flex items-center gap-1.5 font-semibold"
                  style={{ color: "var(--vermilion)" }}
                >
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: "var(--vermilion)" }}
                  />
                  丙戌秘本世界线 (B-1945)
                </span>
                <span
                  className="inline-flex items-center gap-1.5"
                  style={{ color: "var(--ink-muted)" }}
                >
                  <span
                    className="inline-block h-0.5 w-4"
                    style={{ backgroundColor: "var(--ink-muted)" }}
                  />
                  原初史线基准 (OTL)
                </span>
              </div>
              <span
                className="font-archive-mono text-[11px]"
                style={{ color: "var(--ink-secondary)" }}
              >
                当前选中：{activeNode.year}《{activeNode.title}》 · 偏离度 Δ=
                {activeNode.delta.toFixed(2)}
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 920 228"
                className="w-full min-w-[640px] h-auto select-none"
                role="img"
                aria-label="1945至1984年丙戌世界线偏离度曲线图"
              >
                <defs>
                  <linearGradient id="bifurcationFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--vermilion)"
                      stopOpacity="0.2"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--vermilion)"
                      stopOpacity="0.02"
                    />
                  </linearGradient>
                </defs>

                {/* Horizontal reference grid lines */}
                {[0.25, 0.5, 0.75, 1].map((ratio) => {
                  const gy = 186 - ratio * (186 - 34);
                  return (
                    <g key={ratio}>
                      <line
                        x1="52"
                        y1={gy}
                        x2="884"
                        y2={gy}
                        stroke="var(--rule-subtle)"
                        strokeDasharray="3 4"
                        strokeWidth="1"
                      />
                      <text
                        x="10"
                        y={gy + 4}
                        fontSize="10"
                        fill="var(--ink-muted)"
                        fontFamily="monospace"
                      >
                        Δ{ratio.toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                {/* OTL baseline */}
                <line
                  x1="52"
                  y1="186"
                  x2="884"
                  y2="186"
                  stroke="var(--ink-muted)"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <text
                  x="10"
                  y="190"
                  fontSize="10"
                  fill="var(--ink-muted)"
                  fontFamily="monospace"
                >
                  OTL
                </text>

                {/* Divergence fill & curve */}
                <path d={areaFillPath} fill="url(#bifurcationFill)" />
                <path
                  d={smoothCurvePath}
                  fill="none"
                  stroke="var(--vermilion)"
                  strokeWidth="2.6"
                />

                {/* Interactive nodes */}
                {chartPoints.map(({ node, x, y, baseY }, idx) => {
                  const selected = node.id === activeNode.id;
                  const axisLabels = [
                    "1945冬",
                    "48年初",
                    "48年秋",
                    "1951",
                    "1953",
                    "1954",
                    "1957",
                    "1958",
                    "1960",
                    "1962",
                    "1975",
                    "1984",
                  ];
                  const shortYear = axisLabels[idx] ?? node.year.slice(0, 4);
                  return (
                    <g
                      key={node.id}
                      onClick={() => handleSelectChartNode(node.id)}
                      className="cursor-pointer"
                    >
                      <line
                        x1={x}
                        y1={y}
                        x2={x}
                        y2={baseY}
                        stroke={
                          selected ? "var(--vermilion)" : "var(--rule-strong)"
                        }
                        strokeWidth={selected ? "1.5" : "1"}
                        strokeDasharray={selected ? "none" : "2 3"}
                      />
                      {selected && (
                        <circle
                          cx={x}
                          cy={y}
                          r="11"
                          fill="var(--vermilion)"
                          opacity="0.18"
                        />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={selected ? "5.5" : "4"}
                        fill={selected ? "var(--vermilion)" : "var(--bg-card)"}
                        stroke="var(--vermilion)"
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y={y - 11}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={selected ? "700" : "500"}
                        fill={
                          selected ? "var(--vermilion)" : "var(--ink-secondary)"
                        }
                        fontFamily="monospace"
                      >
                        {node.delta.toFixed(2)}
                      </text>
                      <text
                        x={x}
                        y="208"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={selected ? "700" : "400"}
                        fill={
                          selected ? "var(--ink-primary)" : "var(--ink-muted)"
                        }
                        fontFamily="monospace"
                      >
                        {shortYear}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <div
              className="mt-1.5 text-center font-ui-sans text-[11px] sm:hidden"
              style={{ color: "var(--ink-muted)" }}
            >
              ← 左右滑动曲线图可总览 1945—1984 全部十二处节点 →
            </div>
          </div>

          {/* Domain filter pills */}
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {DOMAIN_OPTIONS.map((opt) => {
              const active = domain === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDomain(opt.id)}
                  className="font-ui-sans cursor-pointer rounded-sm border px-3 py-1.5 text-xs transition-colors"
                  style={{
                    borderColor: active
                      ? "var(--ink-primary)"
                      : "var(--rule-strong)",
                    backgroundColor: active
                      ? "var(--ink-primary)"
                      : "var(--bg-card)",
                    color: active ? "var(--bg-page)" : "var(--ink-secondary)",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Node comparison cards */}
          <div className="space-y-5">
            {filteredNodes.map((node) => {
              const isHighlighted = node.id === activeNode.id;
              return (
                <article
                  key={node.id}
                  id={`wl-card-${node.id}`}
                  onClick={() => setSelectedNodeId(node.id)}
                  className="rounded-sm border p-5 sm:p-6 transition-all"
                  style={{
                    borderColor: isHighlighted
                      ? "var(--vermilion)"
                      : "var(--rule-subtle)",
                    backgroundColor: "var(--bg-card)",
                  }}
                >
                  {/* Card top bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--rule-subtle)" }}>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className="font-archive-mono rounded-sm px-2.5 py-0.5 text-xs font-bold"
                        style={{
                          backgroundColor: "var(--vermilion)",
                          color: "#faf6ee",
                        }}
                      >
                        {node.year}
                      </span>
                      <span
                        className="font-ui-sans rounded-sm border px-2 py-0.5 text-[11px]"
                        style={{
                          borderColor: "var(--rule-strong)",
                          color: "var(--ink-secondary)",
                        }}
                      >
                        {node.domainLabel}
                      </span>
                      <span
                        className="font-ui-sans text-xs"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        {node.place}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className="font-archive-mono text-xs"
                        style={{ color: "var(--vermilion)" }}
                      >
                        Δ {node.delta.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onJumpToChapter(node.chapterId);
                        }}
                        className="font-ui-sans inline-flex cursor-pointer items-center gap-1 text-xs font-medium hover:underline"
                        style={{ color: "var(--prussian)" }}
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>读{node.chapterLabel}</span>
                      </button>
                    </div>
                  </div>

                  <h3
                    className="mt-3.5 font-serif-book text-xl font-bold"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {node.title}
                  </h3>

                  {/* OTL vs Alt two-column comparison */}
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div
                      className="rounded-sm border p-4"
                      style={{
                        borderColor: "var(--rule-subtle)",
                        backgroundColor: "var(--bg-elevated)",
                      }}
                    >
                      <div
                        className="mb-1.5 font-ui-sans text-[11px] font-semibold tracking-wider"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        原初史线 (OTL)
                      </div>
                      <p
                        className="font-serif-book text-[14.5px] leading-[1.85] text-justify"
                        style={{ color: "var(--ink-secondary)" }}
                      >
                        {node.otlSummary}
                      </p>
                    </div>

                    <div
                      className="rounded-sm border-l-[3px] p-4"
                      style={{
                        borderLeftColor: "var(--vermilion)",
                        backgroundColor: "var(--vermilion-soft)",
                      }}
                    >
                      <div
                        className="mb-1.5 font-ui-sans text-[11px] font-semibold tracking-wider"
                        style={{ color: "var(--vermilion)" }}
                      >
                        丙戌秘本线 (B-1945)
                      </div>
                      <p
                        className="font-serif-book text-[14.5px] leading-[1.85] text-justify"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        {node.altSummary}
                      </p>
                    </div>
                  </div>

                  {/* Real-world friction & cost */}
                  <div
                    className="mt-3.5 flex items-start gap-2.5 rounded-sm px-3.5 py-2.5"
                    style={{ backgroundColor: "var(--amber-soft)" }}
                  >
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: "var(--amber-ink)" }}
                    />
                    <p
                      className="font-ui-sans text-xs leading-relaxed"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      <strong style={{ color: "var(--amber-ink)" }}>
                        现实约束与摩擦代价：
                      </strong>
                      {node.friction}
                    </p>
                  </div>

                  {/* Triggered entries */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className="font-ui-sans text-[11px]"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      关联原典：
                    </span>
                    {node.yuluIds.map((yid) => (
                      <button
                        key={yid}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenYulu(yid);
                        }}
                        className="font-ui-sans cursor-pointer rounded-sm border px-2 py-0.5 text-[11px] transition-colors hover:opacity-80"
                        style={{
                          borderColor: "var(--rule-strong)",
                          color: "var(--ink-secondary)",
                          backgroundColor: "var(--bg-elevated)",
                        }}
                      >
                        第{yid}条
                      </button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        /* Character Fates Grid */
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {CHARACTER_FATES.map((person) => (
            <article
              key={person.id}
              className="flex flex-col justify-between rounded-sm border p-5 sm:p-6"
              style={{
                borderColor: "var(--rule-strong)",
                backgroundColor: "var(--bg-card)",
              }}
            >
              <div>
                <div
                  className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3"
                  style={{ borderColor: "var(--rule-subtle)" }}
                >
                  <div>
                    <h3
                      className="font-serif-book text-xl font-bold"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      {person.name}
                    </h3>
                    <div
                      className="mt-0.5 font-ui-sans text-xs"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      {person.courtesyAndYears}
                    </div>
                  </div>
                  <span
                    className="font-ui-sans rounded-sm px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      backgroundColor: "var(--vermilion-soft)",
                      color: "var(--vermilion)",
                    }}
                  >
                    {person.roleTag}
                  </span>
                </div>

                {/* Quote */}
                <blockquote
                  className="mt-3.5 font-brush-note text-[16px] leading-[1.75]"
                  style={{ color: "var(--ink-primary)" }}
                >
                  {person.signatureLine}
                </blockquote>

                {/* OTL vs Alt */}
                <div className="mt-4 space-y-2.5">
                  <div
                    className="rounded-sm p-3 text-xs leading-relaxed font-ui-sans"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      color: "var(--ink-secondary)",
                    }}
                  >
                    <span
                      className="font-semibold"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      【原初史线】
                    </span>
                    {person.otlFate}
                  </div>
                  <div
                    className="rounded-sm border-l-2 p-3 text-xs leading-relaxed font-ui-sans"
                    style={{
                      borderLeftColor: "var(--prussian)",
                      backgroundColor: "var(--prussian-soft)",
                      color: "var(--ink-body)",
                    }}
                  >
                    <span
                      className="font-semibold"
                      style={{ color: "var(--prussian)" }}
                    >
                      【丙戌别史】
                    </span>
                    {person.altFate}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onJumpToChapter(person.chapterId)}
                  className="font-ui-sans inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium hover:underline"
                  style={{ color: "var(--vermilion)" }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>出场：{person.chapterLabel}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

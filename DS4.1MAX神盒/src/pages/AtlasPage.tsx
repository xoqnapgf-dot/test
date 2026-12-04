import { useEffect, useMemo, useRef, useState } from "react";
import { PageMasthead } from "../components/Chrome";
import { ArrowUpRight, Close, Compass, Minus, Plus, Rotate, Search } from "../components/Icons";
import { SectionIntro } from "../components/Ornaments";
import { atlasTerms, getTerm, termCategories, terms, type LoreTerm, type TermCategory } from "../data/glossary";

const orbitRadius: Record<1 | 2 | 3, number> = { 1: 16, 2: 27.5, 3: 38 };

function pointFor(term: LoreTerm) {
  const angle = ((term.angle ?? 0) * Math.PI) / 180;
  const radius = orbitRadius[term.orbit ?? 1];
  return {
    x: 50 + Math.cos(angle) * radius,
    y: 50 + Math.sin(angle) * radius,
  };
}

function CategoryDot({ category, size = 5 }: { category: TermCategory; size?: number }) {
  const meta = termCategories.find((item) => item.id === category);
  return <span className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, backgroundColor: meta?.color }} />;
}

export function AtlasPage({ initialSelected }: { initialSelected?: string }) {
  const [category, setCategory] = useState<TermCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(initialSelected && getTerm(initialSelected) ? initialSelected : "infinite-box");
  const [zoom, setZoom] = useState(1);
  const [showLinks, setShowLinks] = useState(true);
  const mapRef = useRef<HTMLDivElement>(null);
  const [activeList, setActiveList] = useState<TermCategory | "all">("all");

  const selected = getTerm(selectedId) ?? terms[0];
  const selectedCategory = termCategories.find((item) => item.id === selected.category)!;

  const filteredMapTerms = useMemo(() => {
    return atlasTerms.filter((term) => (category === "all" ? true : term.category === category));
  }, [category]);

  const listTerms = useMemo(() => {
    const haystack = query.trim().toLowerCase();
    return terms.filter((term) => {
      const inCategory = activeList === "all" || term.category === activeList;
      const inSearch =
        haystack === "" ||
        `${term.name} ${term.en} ${term.short} ${term.body} ${term.source}`.toLowerCase().includes(haystack);
      return inCategory && inSearch;
    });
  }, [activeList, query]);

  const selectTerm = (term: LoreTerm) => {
    setSelectedId(term.id);
    window.history.replaceState(null, "", `#/atlas/${term.id}`);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setZoom(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const selectedPoint = pointFor(selected);
  const sameCategory = atlasTerms.filter(
    (term) => term.category === selected.category && term.id !== selected.id
  );

  return (
    <div className="page-enter">
      <PageMasthead
        kicker="THE CONCEPT ATLAS / 概念谱系"
        index={`${terms.length} TERMS · ${termCategories.length} AXES`}
        title={
          <>
            一张不断
            <br />
            失效的地图。
          </>
        }
        description={
          <>
            “无限盒子”“天花板”“错位性”“容纳性”——这些词在原文里不是孤立的定义，而是一组不断互相拆解的机关。
            本页把它们放进可点击的坐标系中；连线的依据是编者的阅读与出处对照，而不是原文附带的示意图。
          </>
        }
        meta={
          <div className="flex flex-col gap-5 border border-[var(--line)] px-5 py-5 lg:min-w-[280px]">
            <div className="flex items-center justify-between gap-6">
              <span className="eyebrow">NODES</span>
              <span className="font-serif-cn text-[1.4rem] text-[var(--paper)]">{terms.length}</span>
            </div>
            <div className="h-px w-full bg-[var(--line)]" />
            <div className="grid grid-cols-2 gap-3">
              {termCategories.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <CategoryDot category={item.id} />
                  <span className="text-[0.63rem] text-[var(--muted)]">{item.label}</span>
                </div>
              ))}
            </div>
            <p className="text-[0.6rem] leading-[1.8] text-[var(--muted-2)]">
              点击星图节点查看释义、原文引句与出处。所有引句均可跳转到原典库上下文。
            </p>
          </div>
        }
      />

      <main>
        <section className="py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="mb-6 flex flex-col gap-5 border-b border-[var(--line)] pb-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="按类别筛选概念">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={category === "all"}
                  onClick={() => setCategory("all")}
                >
                  全部
                  <span className="text-[0.6rem] opacity-60">{atlasTerms.length}</span>
                </button>
                {termCategories.map((item) => {
                  const count = atlasTerms.filter((term) => term.category === item.id).length;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="chip"
                      aria-pressed={category === item.id}
                      onClick={() => setCategory(item.id)}
                    >
                      <CategoryDot category={item.id} />
                      {item.label}
                      <span className="text-[0.6rem] opacity-60">{count}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className={`chip ${showLinks ? "is-active" : ""}`}
                  aria-pressed={showLinks}
                  onClick={() => setShowLinks((value) => !value)}
                >
                  关系连线
                </button>
                <div className="flex items-center border border-[var(--line)]">
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center text-[var(--muted)] transition-colors hover:text-[var(--paper)] disabled:opacity-30"
                    onClick={() => setZoom((value) => Math.max(0.82, Number((value - 0.1).toFixed(2))))}
                    disabled={zoom <= 0.82}
                    aria-label="缩小星图"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="w-10 text-center text-[0.58rem] tabular-nums text-[var(--muted-2)]">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    className="flex h-8 w-8 items-center justify-center text-[var(--muted)] transition-colors hover:text-[var(--paper)] disabled:opacity-30"
                    onClick={() => setZoom((value) => Math.min(1.26, Number((value + 0.1).toFixed(2))))}
                    disabled={zoom >= 1.26}
                    aria-label="放大星图"
                  >
                    <Plus size={13} />
                  </button>
                </div>
                <button
                  type="button"
                  className="flex h-8 items-center gap-2 border border-[var(--line)] px-2.5 text-[0.62rem] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--paper)]"
                  onClick={() => {
                    setZoom(1);
                    setCategory("all");
                    setSelectedId("infinite-box");
                    window.history.replaceState(null, "", "#/atlas/infinite-box");
                  }}
                >
                  <Rotate size={12} />
                  复位
                </button>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">
              <div
                ref={mapRef}
                className="atlas-stage relative min-h-[540px] border border-[var(--line)] sm:min-h-[650px] lg:min-h-[720px]"
              >
                <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[0.53rem] tracking-[0.2em] text-[var(--muted-2)]">ORBITAL SCHEMA / NOT TO SCALE</p>
                    <p className="mt-1 text-[0.55rem] text-[var(--muted-2)]">概念坐标图 · 非实际比例</p>
                  </div>
                  <div className="hidden items-center gap-3 sm:flex">
                    {termCategories.map((item) => (
                      <span key={item.id} className="flex items-center gap-1.5 text-[0.53rem] text-[var(--muted)]">
                        <CategoryDot category={item.id} size={4} />
                        {item.en}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  className="absolute inset-0 flex items-center justify-center p-6 transition-transform duration-500 sm:p-10"
                  style={{ transform: `scale(${zoom})` }}
                >
                  <div className="relative aspect-square w-full max-w-[660px]">
                    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                      <defs>
                        <radialGradient id="atlas-core" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#c2d4c5" stopOpacity="0.14" />
                          <stop offset="100%" stopColor="#c2d4c5" stopOpacity="0" />
                        </radialGradient>
                      </defs>
                      <circle cx="50" cy="50" r="46" fill="url(#atlas-core)" />
                      {[16, 27.5, 38].map((radius, index) => (
                        <g key={radius}>
                          <circle
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="none"
                            stroke="#e9e6db"
                            strokeOpacity={index === 1 ? 0.22 : 0.14}
                            strokeWidth="0.16"
                            strokeDasharray={index === 2 ? "0.6 1.6" : undefined}
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r={radius + 0.9}
                            fill="none"
                            stroke="#a7bcac"
                            strokeOpacity="0.08"
                            strokeWidth="0.1"
                            strokeDasharray="0.2 2"
                          />
                        </g>
                      ))}
                      <line x1="50" y1="4" x2="50" y2="96" stroke="#e9e6db" strokeOpacity="0.1" strokeWidth="0.1" strokeDasharray="0.5 1.8" />
                      <line x1="4" y1="50" x2="96" y2="50" stroke="#e9e6db" strokeOpacity="0.1" strokeWidth="0.1" strokeDasharray="0.5 1.8" />
                      <circle cx="50" cy="50" r="2.6" fill="none" stroke="#a7bcac" strokeOpacity="0.55" strokeWidth="0.18" />
                      <circle cx="50" cy="50" r="0.7" fill="#c2d4c5" fillOpacity="0.8" />

                      {showLinks &&
                        filteredMapTerms
                          .filter((term) => term.id !== selected.id && term.category === selected.category)
                          .map((term) => {
                            const point = pointFor(term);
                            return (
                              <line
                                key={term.id}
                                x1={selectedPoint.x}
                                y1={selectedPoint.y}
                                x2={point.x}
                                y2={point.y}
                                stroke={selectedCategory.color}
                                strokeOpacity="0.24"
                                strokeWidth="0.16"
                                strokeDasharray="0.5 1.2"
                              />
                            );
                          })}

                      {[16, 27.5, 38].map((radius) => {
                        const x = 50 + radius * Math.cos(-Math.PI / 2.65);
                        const y = 50 + radius * Math.sin(-Math.PI / 2.65);
                        return (
                          <text key={radius} x={x + 1.3} y={y - 0.9} fill="#74796f" fontSize="1.35" letterSpacing="0.3">
                            {radius === 16 ? "I" : radius === 27.5 ? "II" : "III"}
                          </text>
                        );
                      })}
                    </svg>

                    {filteredMapTerms.map((term) => {
                      const point = pointFor(term);
                      const isActive = term.id === selected.id;
                      const isRelated = term.category === selected.category;
                      return (
                        <button
                          key={term.id}
                          type="button"
                          onClick={() => selectTerm(term)}
                          className="atlas-node group flex flex-col items-center gap-1"
                          data-active={isActive}
                          style={{
                            left: `${point.x}%`,
                            top: `${point.y}%`,
                            opacity: showLinks && !isRelated && !isActive ? 0.55 : 1,
                          }}
                          aria-pressed={isActive}
                          aria-label={`查看概念：${term.name}`}
                        >
                          <span className="relative flex h-3 w-3 items-center justify-center">
                            <span
                              className={`absolute rounded-full transition-all duration-300 ${isActive ? "h-2.5 w-2.5" : "h-1.5 w-1.5 group-hover:h-2.5 group-hover:w-2.5"}`}
                              style={{ backgroundColor: isActive ? termCategories.find((item) => item.id === term.category)?.color : "#0a0e0b", border: `1px solid ${termCategories.find((item) => item.id === term.category)?.color}` }}
                            />
                            {isActive && (
                              <span
                                className="breathe absolute h-5 w-5 rounded-full border"
                                style={{ borderColor: termCategories.find((item) => item.id === term.category)?.color, opacity: 0.45 }}
                              />
                            )}
                          </span>
                          <span
                            className="atlas-node-label whitespace-nowrap border px-1.5 py-1 text-[0.55rem] leading-none sm:text-[0.61rem]"
                            style={{
                              borderColor: isActive ? termCategories.find((item) => item.id === term.category)?.color : "rgba(233,230,219,0.12)",
                              backgroundColor: isActive ? "rgba(20,28,21,0.9)" : "rgba(8,11,9,0.72)",
                              color: isActive ? "#f3f0e5" : "#b9b9af",
                            }}
                          >
                            {term.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex flex-wrap items-end justify-between gap-3">
                  <p className="text-[0.52rem] leading-[1.7] tracking-[0.06em] text-[var(--muted-2)]">
                    星图环轨为阅读辅助 · 节点位置不代表原文中的强度排序
                  </p>
                  <span className="hidden text-[0.52rem] tracking-[0.12em] text-[var(--muted-2)] sm:block">
                    {filteredMapTerms.length} / {atlasTerms.length} NODES
                  </span>
                </div>
              </div>

              <aside className="lg:sticky lg:top-24 lg:self-start">
                <div className="border border-[var(--line)] bg-[#0b100c]">
                  <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3.5">
                    <span className="flex items-center gap-2 text-[0.56rem] tracking-[0.14em] text-[var(--muted-2)]">
                      <CategoryDot category={selected.category} />
                      {selectedCategory.en}
                    </span>
                    <span className="text-[0.56rem] tabular-nums text-[var(--muted-2)]">
                      {String(terms.findIndex((term) => term.id === selected.id) + 1).padStart(2, "0")} / {terms.length}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h2 className="font-serif-cn text-[1.7rem] tracking-[0.02em] text-[var(--paper)]">{selected.name}</h2>
                    <p className="mt-1.5 text-[0.57rem] tracking-[0.18em] text-[var(--muted-2)]">{selected.en}</p>
                    <p className="font-serif-cn mt-5 border-l border-[var(--line-strong)] pl-3.5 text-[0.84rem] leading-[1.9] text-[#d2cfc3]">
                      {selected.body}
                    </p>
                    <div className="mt-5 border border-[var(--line)] bg-[rgba(255,255,255,0.02)] p-4">
                      <p className="font-serif-cn text-[0.78rem] leading-[1.9] text-[var(--muted)]">「{selected.quote}」</p>
                      <a
                        href={`#/archive/${selected.sourceId}`}
                        className="mt-3 flex items-center justify-between border-t border-[var(--line)] pt-3 text-[0.6rem] text-[var(--muted-2)] hover:text-[var(--paper)]"
                      >
                        <span>{selected.source}</span>
                        <ArrowUpRight size={12} />
                      </a>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <a href={`#/archive/${selected.sourceId}`} className="btn-primary min-h-0 flex-1 px-3 py-2.5 text-[0.68rem]">
                        阅读原文
                        <ArrowUpRight size={12} />
                      </a>
                      <button
                        type="button"
                        className="btn-ghost min-h-0 px-3 py-2.5 text-[0.68rem]"
                        onClick={() => {
                          const currentIndex = atlasTerms.findIndex((term) => term.id === selected.id);
                          const next = atlasTerms[(currentIndex + 1) % atlasTerms.length];
                          selectTerm(next);
                        }}
                      >
                        下一节点
                      </button>
                    </div>
                  </div>
                  {sameCategory.length > 0 && (
                    <div className="border-t border-[var(--line)] px-5 py-4">
                      <p className="text-[0.54rem] tracking-[0.14em] text-[var(--muted-2)]">同轴概念</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {sameCategory.map((term) => (
                          <button key={term.id} type="button" className="chip !min-h-0 !px-2 !py-1 !text-[0.6rem]" onClick={() => selectTerm(term)}>
                            {term.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="border-t border-[var(--line)] px-5 py-3">
                    <p className="flex items-center gap-2 text-[0.6rem] text-[var(--muted-2)]">
                      <Compass size={12} />
                      节点位置为阅读编排，不是原文的强制度量。
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className="border-t border-[var(--line)] py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <SectionIntro
              index="INDEX"
              eyebrow="GLOSSARY INDEX / 条目索引"
              title="所有概念，回到原文。"
              description={
                <p>
                  星图收录的是适合可视化的节点；这里收录完整条目。每个词都附有编辑释义、原文引句和章节出处。
                  释义是本档案的阅读概括，遇到术语冲突时，请以原典上下文为准。
                </p>
              }
            />
            <div className="mt-10 flex flex-col gap-4 border-y border-[var(--line)] py-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                <button type="button" className="chip" aria-pressed={activeList === "all"} onClick={() => setActiveList("all")}>
                  全部条目 <span className="opacity-60">{terms.length}</span>
                </button>
                {termCategories.map((item) => (
                  <button key={item.id} type="button" className="chip" aria-pressed={activeList === item.id} onClick={() => setActiveList(item.id)}>
                    <CategoryDot category={item.id} />
                    {item.label}
                  </button>
                ))}
              </div>
              <label className="relative flex w-full items-center lg:max-w-[290px]">
                <Search size={14} className="absolute left-3.5 text-[var(--muted-2)]" />
                <span className="sr-only">检索术语</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="检索概念、英文名或出处"
                  className="input pl-9"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="清除检索"
                    onClick={() => setQuery("")}
                    className="absolute right-3 text-[var(--muted-2)] hover:text-[var(--paper)]"
                  >
                    <Close size={13} />
                  </button>
                )}
              </label>
            </div>

            <div className="mt-2">
              {listTerms.length > 0 ? (
                listTerms.map((term) => (
                  <details key={term.id} className="group border-b border-[var(--line)]">
                    <summary className="flex items-center justify-between gap-4 py-4 transition-colors hover:bg-white/[0.015]">
                      <div className="flex min-w-0 items-baseline gap-3 sm:gap-5">
                        <span className="w-9 shrink-0 text-[0.6rem] tabular-nums text-[var(--muted-2)]">
                          {String(terms.findIndex((item) => item.id === term.id) + 1).padStart(2, "0")}
                        </span>
                        <span className="shrink-0">
                          <span className="font-serif-cn block text-[0.99rem] text-[var(--paper)]">{term.name}</span>
                          <span className="mt-0.5 block text-[0.51rem] tracking-[0.15em] text-[var(--muted-2)]">{term.en}</span>
                        </span>
                        <span className="hidden truncate font-serif-cn text-[0.73rem] text-[var(--muted)] md:block">{term.short}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-4">
                        <span className="hidden items-center gap-1.5 text-[0.58rem] text-[var(--muted-2)] sm:flex">
                          <CategoryDot category={term.category} size={4} />
                          {termCategories.find((item) => item.id === term.category)?.label}
                        </span>
                        <span className="flex h-6 w-6 items-center justify-center border border-[var(--line)] text-[var(--muted-2)] transition-transform duration-300 group-open:rotate-45">
                          <Plus size={11} />
                        </span>
                      </div>
                    </summary>
                    <div className="grid gap-5 px-3 pb-7 pt-1 sm:px-14 md:grid-cols-[1fr_1fr]">
                      <div className="font-serif-cn text-[0.82rem] leading-[1.9] text-[var(--muted)]">{term.body}</div>
                      <div>
                        <blockquote className="font-serif-cn border-l border-[var(--jade)]/40 pl-4 text-[0.8rem] leading-[1.9] text-[var(--muted)]">
                          「{term.quote}」
                        </blockquote>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <a href={`#/archive/${term.sourceId}`} className="text-[0.65rem] text-[var(--paper)] hover:underline">
                            {term.source} ↗
                          </a>
                          <button
                            type="button"
                            className="text-[0.65rem] text-[var(--muted-2)] hover:text-[var(--paper)]"
                            onClick={() => {
                              selectTerm(term);
                              document.querySelector(".atlas-stage")?.scrollIntoView({ behavior: "smooth", block: "center" });
                            }}
                          >
                            在星图中查看
                          </button>
                        </div>
                      </div>
                    </div>
                  </details>
                ))
              ) : (
                <div className="py-16 text-center">
                  <p className="font-serif-cn text-[1.05rem] text-[var(--paper)]">没有匹配的条目</p>
                  <p className="mt-2 text-[0.72rem] text-[var(--muted)]">试试更短的词，或切换到“全部条目”。</p>
                </div>
              )}
            </div>

            <div className="mt-12 grid gap-6 border border-[var(--line)] bg-[rgba(255,255,255,0.018)] p-6 sm:grid-cols-[auto_1fr] sm:p-8">
              <span className="flex h-10 w-10 items-center justify-center border border-[var(--line)] text-[var(--brass)]">
                <Compass size={17} />
              </span>
              <div>
                <p className="eyebrow">ON INTERPRETATION / 关于这张图</p>
                <p className="mt-3 max-w-[56em] text-[0.76rem] leading-[1.95] text-[var(--muted)]">
                  原文并没有提供“概念关系图”。这里的轴向、连线和分组是为阅读便利所作的编辑加工；我们避免把任一条目写成原文没有的断言。
                  引句均逐字取自原文件，出处可在原典库对应章节核对。若图表与原文有冲突，原文优先。
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

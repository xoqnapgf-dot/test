import { useEffect, useMemo, useRef, useState } from "react";
import type { Ability, AbilityTab, Sphere } from "../data/abilities";
import {
  abilityTabs,
  innateAbilities,
  magickAbilities,
  resistances,
  spheres,
  totalAbilities,
} from "../data/abilities";
import { ArrowIcon, ChevronIcon, SearchIcon, SectionHead } from "./ui";

type TabKey = "all" | AbilityTab;

const allAbilities: Ability[] = [...innateAbilities, ...magickAbilities, ...resistances];

const quickTerms = ["空间", "时间", "死亡", "心灵", "创造", "虚空", "命运"];

function tabInfo(key: TabKey) {
  if (key === "all") return { label: "全部索引", en: "Complete Index", items: allAbilities };
  return abilityTabs.find((tab) => tab.key === key) ?? abilityTabs[0];
}

function prefixOf(id: string) {
  if (id.startsWith("in")) return "I";
  if (id.startsWith("mg")) return "M";
  return "R";
}

function sourceOf(id: string) {
  if (id.startsWith("in")) return "Innate Abilities / 先天权能";
  if (id.startsWith("mg")) return "Magick / 九域法门";
  return "Resistances / 抗性索引";
}

export function PowersSection() {
  const [tab, setTab] = useState<TabKey>("innate");
  const [query, setQuery] = useState("");
  const [sphere, setSphere] = useState<Sphere | "全部">("全部");
  const [openId, setOpenId] = useState<string | null>("in-01");
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash;
      if (!hash.startsWith("#ability-")) return;
      const id = hash.replace("#ability-", "");
      const found = allAbilities.find((item) => item.id === id);
      if (!found) return;
      const owner = abilityTabs.find((entry) => entry.items.some((item) => item.id === id));
      if (owner) setTab(owner.key);
      setQuery("");
      setSphere("全部");
      setOpenId(id);
      window.setTimeout(() => {
        const row = document.getElementById(id);
        if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 120);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const current = tabInfo(tab);
  const isMagickContext = tab === "all" || tab === "magick";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return current.items.filter((item) => {
      if (isMagickContext && sphere !== "全部" && tab === "magick" && item.group !== sphere) return false;
      if (!q) return true;
      return `${item.name} ${item.en} ${item.desc} ${item.group ?? ""}`.toLowerCase().includes(q);
    });
  }, [current.items, isMagickContext, query, sphere, tab]);

  const selectTab = (next: TabKey) => {
    setTab(next);
    setSphere("全部");
    setOpenId(null);
    if (listRef.current) listRef.current.scrollTop = 0;
  };

  const toggleRow = (item: Ability) => {
    const next = openId === item.id ? null : item.id;
    setOpenId(next);
    if (next) {
      history.replaceState(null, "", `#ability-${item.id}`);
    } else {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  const noteCount = allAbilities.filter((item) => item.note).length;

  return (
    <section id="powers" className="section-shell" data-tint="deep" aria-labelledby="powers-title">
      <div className="container-editorial">
        <SectionHead
          num="04"
          label="权能"
          en="The Powers"
          stamp={`原条目 ${totalAbilities} 个可检索项`}
          title={
            <span id="powers-title">
              原条目列出的
              <span className="title-gold">不是神话，而是语法</span>
            </span>
          }
          aside={
            <>
              先天 36 项、魔法 91 项、抗性 75 项。它们大多沿用《法师》九域的“大法师能做什么”写法，
              被整合进了一个至高存在的档案。逐条读完，你会看见一套分级语法的沉积层。
            </>
          }
        />

        <div className="power-stat-row" data-reveal>
          {[
            { key: "all", n: String(totalAbilities), zh: "全部可检索项", en: "Total entries", note: "去重后的整理口径" },
            { key: "innate", n: String(innateAbilities.length), zh: "先天权能", en: "Innate abilities", note: "条目的第一标签页" },
            { key: "magick", n: String(magickAbilities.length), zh: "九域法门", en: "Magick entries", note: "原文另有 and many more" },
          ].map((stat) => (
            <button
              key={stat.key}
              type="button"
              className={`power-stat text-left transition-colors ${
                tab === stat.key ? "bg-gold/[0.045]" : "hover:bg-gold/[0.025]"
              }`}
              onClick={() => selectTab(stat.key as TabKey)}
              aria-pressed={tab === stat.key}
            >
              <div className="n">{stat.n}</div>
              <div className="k">{stat.zh}</div>
              <div className="en">{stat.en}</div>
              <div className="mt-1 font-sans text-[0.58rem] text-faint">{stat.note}</div>
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28" data-reveal>
              <div className="eyebrow mb-3">Index notes · 索引说明</div>
              <h3 className="display display-md">
                先读它的
                <span className="text-gold">权能</span>，
                <br />
                再读它的沉默。
              </h3>
              <p className="body-copy mt-4">
                条目把“本质神性”与《法师》九域的大师级效果合并展示。因此，大量描述的主语仍是
                “the mage”（法师），而不是本存在。我们照录其内容，并在“校勘”里标明这一层转译关系。
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3 border-b border-linesoft pb-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  <p className="copy-sm !text-[0.78rem]">
                    <span className="text-ink">原文 · Original</span>
                    <br />
                    有来源说明的条目，按原文意译。
                  </p>
                </div>
                <div className="flex items-start gap-3 border-b border-linesoft pb-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full border border-gold" />
                  <p className="copy-sm !text-[0.78rem]">
                    <span className="text-ink">补注 · Editorial</span>
                    <br />
                    原文只列名称、未给说明的 {noteCount} 项，按名称与作品语境补注，并明确标出。
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rotate-45 border border-gold" />
                  <p className="copy-sm !text-[0.78rem]">
                    <span className="text-ink">保留 · Preserved</span>
                    <br />
                    原文重复的“口袋现实”、结尾的“and many more”，都原样保留，不擅自补齐或删去。
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="tag">先天 {innateAbilities.length}</span>
                <span className="tag">法门 {magickAbilities.length}</span>
                <span className="tag">抗性 {resistances.length}</span>
              </div>

              <div className="panel mt-6 p-4">
                <div className="eyebrow mb-2">快速检索</div>
                <div className="flex flex-wrap gap-1.5">
                  {quickTerms.map((term) => (
                    <button
                      key={term}
                      type="button"
                      className="sphere-chip"
                      onClick={() => {
                        if (tab === "all") selectTab("magick");
                        setQuery(term);
                      }}
                    >
                      {term}
                    </button>
                  ))}
                </div>
                <p className="mt-3 font-sans text-[0.56rem] leading-5 text-faint">
                  也可直接按 ⌘K（Windows：Ctrl K）进入全站检索。
                </p>
              </div>

              <a href="#erratum" className="link-arrow mt-6">
                查看能力表的来源问题 <ArrowIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </aside>

          <div className="lg:col-span-8">
            <div className="powers-shell" data-reveal data-delay="1">
              <div className="power-toolbar">
                <div className="power-tabs" role="tablist" aria-label="权能分类">
                  {(
                    [
                      { key: "all", label: "全部", count: allAbilities.length },
                      ...abilityTabs.map((item) => ({ key: item.key, label: item.label, count: item.items.length })),
                    ] as { key: TabKey; label: string; count: number }[]
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      aria-selected={tab === item.key}
                      aria-controls="ability-list"
                      className={`power-tab ${tab === item.key ? "is-active" : ""}`}
                      onClick={() => selectTab(item.key)}
                    >
                      {item.label} <span className="n">{item.count}</span>
                    </button>
                  ))}
                </div>

                <label className="power-search">
                  <SearchIcon className="h-3.5 w-3.5 shrink-0 text-gold" />
                  <span className="sr-only">检索权能</span>
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="检索中文、英文或描述…"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="font-mono text-[0.58rem] text-faint hover:text-gold"
                      aria-label="清除检索"
                    >
                      CLR
                    </button>
                  ) : null}
                </label>
              </div>

              {tab === "magick" || (tab === "all" && query.trim()) ? (
                <div className="power-filter-row" aria-label="按条目分组筛除">
                  <span className="mr-1 font-sans text-[0.58rem] tracking-[0.1em] text-faint">分组</span>
                  {spheres.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`sphere-chip ${sphere === item ? "is-active" : ""}`}
                      onClick={() => {
                        if (tab === "all") selectTab("magick");
                        setSphere(sphere === item ? "全部" : item);
                      }}
                    >
                      {item}
                    </button>
                  ))}
                  <span className="power-count">
                    {String(filtered.length).padStart(3, "0")} / {String(current.items.length).padStart(3, "0")}
                  </span>
                </div>
              ) : (
                <div className="power-filter-row">
                  <span className="legend-row">
                    <span>
                      <span className="legend-dot" />
                      有原文说明
                    </span>
                    <span>
                      <span className="legend-dot !bg-transparent !border !border-gold" />
                      本站补注
                    </span>
                    <span className="text-faint">点击任意条目展开全文</span>
                  </span>
                  <span className="power-count">
                    {String(filtered.length).padStart(3, "0")} / {String(current.items.length).padStart(3, "0")}
                  </span>
                </div>
              )}

              <div
                className="power-list hide-scrollbar"
                id="ability-list"
                ref={listRef}
                role="tabpanel"
                aria-label={`${current.label} 列表`}
              >
                {filtered.length === 0 ? (
                  <div className="power-empty">
                    当前分区没有匹配“{query}”的条目。
                    <br />
                    可尝试更短的词，或切换到“全部”分区。
                  </div>
                ) : (
                  filtered.map((item, index) => {
                    const isOpen = openId === item.id;
                    const showGroup = item.id.startsWith("mg");
                    return (
                      <div
                        key={item.id}
                        id={item.id}
                        className={`power-row ${isOpen ? "is-open" : ""}`}
                        style={{ scrollMarginTop: "7rem" }}
                      >
                        <button
                          type="button"
                          className="power-row-head"
                          onClick={() => toggleRow(item)}
                          aria-expanded={isOpen}
                          aria-controls={`panel-${item.id}`}
                        >
                          <span className="power-idx">
                            {prefixOf(item.id)}-{String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="power-main">
                            <span className="power-name">
                              <span className="zh">{item.name}</span>
                              <span className="en">{item.en}</span>
                            </span>
                          </span>
                          <span className="power-row-right">
                            {item.note ? <span className="tag tag-gold">补注</span> : null}
                            {showGroup && item.group ? <span className="tag">{item.group}</span> : null}
                            <ChevronIcon className="power-chevron" />
                          </span>
                        </button>
                        {isOpen ? (
                          <div className="power-body" id={`panel-${item.id}`}>
                            <p className="power-desc">{item.desc}</p>
                            {item.note ? (
                              <div className="power-note">
                                <span className="text-gold">※</span>
                                <span>{item.note}</span>
                              </div>
                            ) : null}
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                              <span className="font-sans text-[0.56rem] tracking-[0.08em] text-faint">
                                来源分类 / {sourceOf(item.id)}
                              </span>
                              <button
                                type="button"
                                className="font-sans text-[0.56rem] tracking-[0.08em] text-gold hover:text-gold2"
                                onClick={() => toggleRow(item)}
                              >
                                收起
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-linesoft px-4 py-3">
                <span className="font-mono text-[0.56rem] tracking-[0.06em] text-faint">
                  SHOWING {filtered.length} / {current.items.length} · SORT: SOURCE ORDER
                </span>
                <span className="font-sans text-[0.55rem] tracking-[0.08em] text-faint">
                  {tab === "resistance"
                    ? "抗性仅列名称；最后一项附原文说明"
                    : "列表顺序即原条目顺序，未按强弱重排"}
                </span>
              </div>
            </div>

            <p className="mt-4 font-sans text-[0.58rem] leading-6 tracking-[0.03em] text-faint" data-reveal>
              方法论：以上中文描述优先贴近原 wikitext 的字面意思；明显残缺处（PDF 断字、广告插入）以线上原文修复。
              “类型 1/3/5”等编号是分级社群的功率分类术语，不是作品内的规则编号。翻译非官方。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

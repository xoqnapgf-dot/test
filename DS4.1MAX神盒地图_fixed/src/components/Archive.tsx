import { useDeferredValue, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import {
  categories,
  entries,
  images,
  type Category,
  type WorldEntry,
} from "../data/world";
import { Glyph, Reveal, SectionHeading, variantForCategory } from "./Primitives";

type Filter = Category | "全部";

export function Archive({ onOpenEntry }: { onOpenEntry: (entry: WorldEntry) => void }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("全部");
  const deferredQuery = useDeferredValue(query);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    entries.forEach((entry) => map.set(entry.category, (map.get(entry.category) ?? 0) + 1));
    return map;
  }, []);

  const results = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return entries
      .filter((entry) => (filter === "全部" ? true : entry.category === filter))
      .filter((entry) => {
        if (!q) return true;
        return [
          entry.name,
          entry.latin,
          entry.summary,
          entry.chapter,
          entry.category,
          entry.quote,
          entry.tags.join(" "),
          ...entry.editorial,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => a.order - b.order);
  }, [filter, deferredQuery]);

  const clear = () => {
    setQuery("");
    setFilter("全部");
  };

  return (
    <section className="section archive" id="archive" aria-labelledby="archive-title">
      <div className="container-wide">
        <Reveal>
          <div className="archive-head">
            <SectionHeading
              eyebrow="THE ARCHIVE · 概念档案"
              title={
                <>
                  <span id="archive-title">
                    三十七件
                    <br />
                    <span className="gold-text">留下来的东西</span>
                  </span>
                </>
              }
              english="QUOTES, STRUCTURES, AND OPEN QUESTIONS"
              intro={
                <p>
                  这里不是全篇文本的复制，而是一部可检索的展签目录：十二个阶段、越过第一扇门后的体系、三重要素、几个终末概念，以及那个不断把新的自己写成底层的「？」。
                  每条记录都附有逐字摘要原文与明确的编者按。
                </p>
              }
            />
            <div className="archive-count" aria-label={`共 ${entries.length} 条记录`}>
              <strong>{String(entries.length).padStart(2, "0")}</strong>
              <span>
                RECORDS
                <br />
                全部可检索
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="archive-controls">
            <div className="search-box">
              <Search size={14} className="search-icon" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索名称、阶段、要素或原文关键词……"
                aria-label="搜索概念档案"
              />
              {query && (
                <button type="button" className="clear-search" onClick={() => setQuery("")} aria-label="清空搜索">
                  <X size={13} />
                </button>
              )}
            </div>
            <div className="archive-filters" role="group" aria-label="按类别筛选">
              {categories.map((category) => (
                <button
                  key={category.key}
                  type="button"
                  className="chip"
                  aria-pressed={filter === category.key}
                  onClick={() => setFilter(category.key)}
                >
                  {category.label}
                  <span className="ml-1.5 font-latin text-[8.5px] opacity-60">
                    {category.key === "全部" ? entries.length : counts.get(category.key) ?? 0}
                  </span>
                </button>
              ))}
            </div>
            {(query || filter !== "全部") && (
              <button type="button" className="btn btn-ghost !min-h-9 !px-2" onClick={clear}>
                重置 <X size={12} />
              </button>
            )}
          </div>
        </Reveal>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-1 text-[9.5px] tracking-[0.12em] text-[rgba(151,173,161,0.48)]">
          <span>
            显示 {results.length} / {entries.length} 条 · 按原文叙述顺序排列
          </span>
          <span>引文逐字核对 · 释义为编者按</span>
        </div>

        {results.length === 0 ? (
          <Reveal>
            <div className="archive-empty">
              <Glyph variant="scribe" className="mx-auto mb-5 h-10 w-10 text-[rgba(200,169,110,0.45)]" />
              <p>
                档案里没有找到「{query || "这个条件"}」。
                <br />
                试试「错位性」「无限盒子」「永恒之核」或「引路人」。
              </p>
              <button type="button" className="btn mt-6 !min-h-9" onClick={clear}>
                清空条件
              </button>
            </div>
          </Reveal>
        ) : (
          <div className="archive-grid">
            {results.map((entry, index) => (
              <Reveal key={entry.id} delay={Math.min(index * 32, 220)}>
                <article
                  className="archive-card h-full w-full"
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpenEntry(entry)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onOpenEntry(entry);
                    }
                  }}
                  aria-label={`打开档案：${entry.name}`}
                >
                  <span className="archive-card-cover" aria-hidden="true">
                    <img src={images[entry.cover ?? "void"]} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="archive-card-top">
                    <span className="archive-card-id">A—{String(entry.order).padStart(2, "0")}</span>
                    <span className="archive-card-cat">
                      {entry.category} / {entry.chapter}
                    </span>
                  </span>
                  <Glyph
                    variant={entry.map?.glyph ?? variantForCategory(entry.category)}
                    className="archive-glyph"
                  />
                  <h3>{entry.name}</h3>
                  <span className="latin">{entry.latin}</span>
                  <p>{entry.summary}</p>
                  <span className="archive-card-foot">
                    <span>{entry.tags.slice(0, 2).join(" · ")}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </span>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal>
          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[rgba(208,191,157,0.12)] pt-5 sm:flex-row sm:items-center">
            <p className="m-0 max-w-[720px] text-[10px] leading-[1.9] text-[rgba(146,168,156,0.5)]">
              部分条目（如「终极核心宇宙」「第一位面」「语言全文本组合」「深渊」）没有出现在上方层图中。层图只选取 22 个代表节点，档案则保留更完整的阅读入口。
            </p>
            <button
              type="button"
              className="btn !min-h-9 shrink-0 !px-4"
              onClick={() => {
                const target = entries.find((entry) => entry.id === "q01");
                if (target) onOpenEntry(target);
              }}
            >
              直接跳到「？」 <ArrowUpRight size={12} />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

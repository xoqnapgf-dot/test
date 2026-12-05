import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, CornerDownLeft, Search, X } from "lucide-react";
import {
  characters,
  concepts,
  locations,
  searchIndex,
  type EntityKind,
} from "../data/archive";
import { useArchive } from "../lib/archive-context";
import { useLockBody } from "../lib/hooks";

const typeLabels: Record<EntityKind | "section", string> = {
  character: "人物卷宗",
  location: "坐标档案",
  concept: "概念标本",
  section: "档案章节",
};

function haystackFor(id: string, kind: string) {
  if (kind === "character") {
    const item = characters.find((c) => c.id === id);
    if (!item) return "";
    return [
      item.name,
      item.en,
      item.epithet,
      item.role,
      item.summary,
      item.tags.join(" "),
      item.searchTerms.join(" "),
      item.quotes.map((q) => `${q.text} ${q.source}`).join(" "),
      item.facts.map((f) => `${f.label} ${f.value}`).join(" "),
    ].join(" ");
  }
  if (kind === "location") {
    const item = locations.find((l) => l.id === id);
    if (!item) return "";
    return [
      item.name,
      item.en,
      item.category,
      item.summary,
      item.caveat,
      item.quotes.map((q) => `${q.text} ${q.source}`).join(" "),
      item.facts.map((f) => `${f.label} ${f.value}`).join(" "),
    ].join(" ");
  }
  if (kind === "concept") {
    const item = concepts.find((c) => c.id === id);
    if (!item) return "";
    return [
      item.name,
      item.en,
      item.category,
      item.summary,
      item.realityCheck,
      item.quotes.map((q) => `${q.text} ${q.source}`).join(" "),
      item.facts.map((f) => `${f.label} ${f.value}`).join(" "),
    ].join(" ");
  }
  return "";
}

const suggestions = ["莫哲", "对角线", "超验矩", "非树", "白盒子", "花园"];

export function Palette() {
  const {
    paletteOpen,
    closePalette,
    openDossier,
    openLocation,
    openConcept,
    goSection,
  } = useArchive();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useLockBody(paletteOpen);

  useEffect(() => {
    if (!paletteOpen) return;
    setQuery("");
    setActive(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [paletteOpen]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const enriched = searchIndex.map((record) => ({
      record,
      haystack: `${record.title} ${record.subtitle} ${record.meta} ${haystackFor(
        record.id,
        record.kind
      )}`.toLowerCase(),
    }));
    if (!normalized) return enriched.slice(0, 11);
    const scored = enriched
      .map((item) => {
        const title = item.record.title.toLowerCase();
        const subtitle = item.record.subtitle.toLowerCase();
        const meta = item.record.meta.toLowerCase();
        let score = 0;
        if (title === normalized) score += 120;
        if (title.startsWith(normalized)) score += 60;
        if (title.includes(normalized)) score += 34;
        if (subtitle.includes(normalized)) score += 16;
        if (meta.includes(normalized)) score += 10;
        if (item.haystack.includes(normalized)) score += 4;
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);
    return scored.slice(0, 11).map((entry) => entry.item);
  }, [query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!paletteOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePalette();
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((current) => Math.min(current + 1, results.length - 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((current) => Math.max(current - 1, 0));
      }
      if (event.key === "Enter" && results[active]) {
        event.preventDefault();
        choose(results[active].record.kind, results[active].record.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // choose is stable through the closure of the current render
  });

  if (!paletteOpen) return null;

  function choose(kind: string, id: string) {
    closePalette();
    if (kind === "character") openDossier(id);
    else if (kind === "location") openLocation(id);
    else if (kind === "concept") openConcept(id);
    else goSection(id);
  }

  return (
    <div
      className="palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="检索花园档案"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePalette();
      }}
    >
      <div className="palette">
        <div className="palette-input-wrap">
          <Search size={18} strokeWidth={1.35} aria-hidden="true" />
          <input
            ref={inputRef}
            className="palette-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="检索名字、坐标、概念或原典页码…"
            aria-label="检索关键词"
            autoComplete="off"
            spellCheck={false}
          />
          <button className="palette-close" onClick={closePalette} aria-label="关闭检索">
            <X size={16} strokeWidth={1.4} />
          </button>
        </div>

        <div className="palette-meta-row">
          <span>{query ? `“${query}” 的检索结果` : "全部档案索引"}</span>
          <span>{String(results.length).padStart(2, "0")} MATCHES</span>
        </div>

        <div className="palette-results" role="listbox" aria-label="检索结果">
          {results.length === 0 && (
            <div className="palette-empty">
              <span className="mono">NO RECORD FOUND / 无匹配卷宗</span>
              <p>档案科没有找到该词条。试试更短的关键词，或从以下入口继续。</p>
              <div className="palette-suggestions">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => setQuery(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {results.map(({ record }, index) => (
            <button
              key={`${record.kind}-${record.id}`}
              className={`palette-item ${active === index ? "is-active" : ""}`}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(record.kind, record.id)}
              role="option"
              aria-selected={active === index}
            >
              <span
                className="palette-index"
                style={{ color: record.accent }}
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="palette-main">
                <strong>{record.title}</strong>
                <span>{record.subtitle}</span>
              </span>
              <span className="palette-item-meta">
                <em>{typeLabels[record.kind]}</em>
                <span>{record.meta}</span>
              </span>
              <ArrowUpRight
                className="palette-arrow"
                size={14}
                strokeWidth={1.3}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        {!query && (
          <div className="palette-quick">
            <span className="mono">SUGGESTED</span>
            {suggestions.slice(0, 5).map((s) => (
              <button key={s} onClick={() => setQuery(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="palette-foot">
          <span>
            <CornerDownLeft size={11} aria-hidden="true" /> 打开
          </span>
          <span>↑↓ 选择</span>
          <span>ESC 关闭</span>
          <span className="palette-foot-brand">THE GARDEN DOSSIER</span>
        </div>
      </div>
    </div>
  );
}

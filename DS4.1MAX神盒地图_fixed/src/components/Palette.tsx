import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search, X } from "lucide-react";
import { entries, type WorldEntry } from "../data/world";
import { variantForCategory, Glyph } from "./Primitives";

export function CommandPalette({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (entry: WorldEntry) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 12);
    return entries.filter((entry) => {
      const hay = [
        entry.name,
        entry.latin,
        entry.summary,
        entry.category,
        entry.chapter,
        entry.tags.join(" "),
        entry.quote,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((index) => Math.min(index + 1, Math.max(results.length - 1, 0)));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((index) => Math.max(index - 1, 0));
      }
      if (event.key === "Enter" && results[active]) {
        event.preventDefault();
        onSelect(results[active]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, active, onClose, onSelect]);

  useEffect(() => {
    if (!open) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center bg-[rgba(2,6,5,0.78)] px-3 pt-[10vh] backdrop-blur-md sm:px-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="概念索引"
        className="w-full max-w-[720px] border border-[rgba(200,169,110,0.34)] bg-[linear-gradient(160deg,rgba(13,28,23,0.99),rgba(4,10,8,0.99))] shadow-[0_40px_140px_rgba(0,0,0,0.62)]"
      >
        <div className="flex items-center gap-3 border-b border-[rgba(208,191,157,0.14)] px-4 py-3">
          <Search size={16} className="shrink-0 text-[rgba(200,169,110,0.7)]" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索概念、阶段、要素或原文关键词……"
            aria-label="搜索全部档案条目"
            className="h-9 w-full min-w-0 border-0 bg-transparent text-[13px] tracking-[0.04em] text-[#eee8da] outline-none placeholder:text-[rgba(157,176,165,0.44)]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭索引"
            className="grid h-8 w-8 shrink-0 place-items-center border border-transparent text-[rgba(210,202,186,0.55)] transition hover:border-[rgba(200,169,110,0.3)] hover:text-[#ecdcb4]"
          >
            <X size={15} />
          </button>
        </div>
        <div className="flex items-center justify-between px-4 py-2.5 text-[9px] tracking-[0.14em] text-[rgba(157,177,166,0.5)]">
          <span>{query ? `${results.length} 条匹配` : "全部条目 · 最近编入"}</span>
          <span className="hidden sm:inline">↑ ↓ 选择 · ENTER 打开</span>
        </div>
        <div ref={listRef} className="max-h-[54vh] overflow-y-auto overscroll-contain">
          {results.length === 0 && (
            <div className="px-5 py-12 text-center text-[12px] leading-7 text-[rgba(172,190,179,0.6)]">
              没有在档案中找到这个关键词。
              <br />
              试试「错位性」「无限盒子」或「永恒之核」。
            </div>
          )}
          {results.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              data-index={index}
              onMouseEnter={() => setActive(index)}
              onClick={() => onSelect(entry)}
              className={`flex w-full items-center gap-3 border-b border-[rgba(208,191,157,0.07)] px-4 py-3 text-left transition-colors ${
                active === index ? "bg-[rgba(200,169,110,0.09)]" : "hover:bg-[rgba(200,169,110,0.045)]"
              }`}
            >
              <Glyph
                variant={variantForCategory(entry.category)}
                className="h-7 w-7 shrink-0 text-[rgba(200,169,110,0.65)]"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-serif-sc text-[13.5px] tracking-[0.04em] text-[rgba(239,233,220,0.9)]">
                  {entry.name}
                </span>
                <span className="mt-0.5 block truncate text-[9px] tracking-[0.1em] text-[rgba(157,178,166,0.5)]">
                  {String(entry.order).padStart(2, "0")} · {entry.category} · {entry.latin}
                </span>
              </span>
              {active === index ? (
                <CornerDownLeft size={13} className="shrink-0 text-[rgba(200,169,110,0.7)]" />
              ) : (
                <span className="shrink-0 font-latin text-[9px] tracking-[0.12em] text-[rgba(200,169,110,0.38)]">
                  A—{String(entry.order).padStart(2, "0")}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(208,191,157,0.12)] px-4 py-3 text-[9px] tracking-[0.1em] text-[rgba(150,171,159,0.5)]">
          <span>仅检索本档案 · 摘录已逐字核对原文</span>
          <span>ESC 关闭 · ⌘K / Ctrl K 唤起</span>
        </div>
      </div>
    </div>
  );
}

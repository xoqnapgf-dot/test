import { useEffect, useMemo, useRef, useState } from "react";
import { searchIndex } from "../data/content";
import { cn } from "../utils/cn";
import { Icon } from "./Icon";

const quickSuggestions = ["终局评级", "龙符", "三十六变", "真无限", "楼拜月", "无尽三十六宝", "灵物", "关系星图"];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const all = useMemo(() => searchIndex(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return all.filter((item) => item.type === "页面").slice(0, 8);
    }
    const terms = q.split(/\s+/).filter(Boolean);
    return all
      .map((item) => {
        const haystack = `${item.title} ${item.subtitle} ${item.keywords} ${item.type}`.toLowerCase();
        const title = item.title.toLowerCase();
        const score = terms.reduce((acc, term) => {
          if (title.includes(term)) return acc + 6;
          if (haystack.includes(term)) return acc + 3;
          /* Chinese keyword phrases are often written without spaces.
             Fall back to full character coverage so "终局评级" still finds
             an entry whose keywords contain 终局 and 评级 separately. */
          const chars = Array.from(new Set(term));
          if (term.length >= 2) {
            const covered = chars.filter((ch) => haystack.includes(ch)).length;
            if (covered === chars.length) return acc + 1.5;
            if (covered / chars.length >= 0.75) return acc + 0.5;
          }
          return acc;
        }, 0);
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 28)
      .map((entry) => entry.item);
  }, [all, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 60);
      document.body.style.overflow = "hidden";
      return () => {
        window.clearTimeout(t);
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((prev) => Math.min(prev + 1, results.length - 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((prev) => Math.max(prev - 1, 0));
      }
      if (event.key === "Enter" && results[active]) {
        event.preventDefault();
        window.location.hash = results[active].href.slice(1);
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [active, onClose, open, results]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[8vh] md:pt-[12vh]" role="dialog" aria-modal="true" aria-label="全站搜索">
      <button className="absolute inset-0 cursor-default bg-ink-950/85 backdrop-blur-md" onClick={onClose} aria-label="关闭搜索" />
      <div className="fade-in relative w-full max-w-[680px] border border-gold/25 bg-ink-900 shadow-[0_40px_140px_-20px_rgba(0,0,0,0.95)]">
        <div className="pointer-events-none absolute -left-px -top-px h-4 w-4 border-l border-t border-gold/60" />
        <div className="pointer-events-none absolute -bottom-px -right-px h-4 w-4 border-b border-r border-gold/60" />
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5 md:px-5">
          <Icon name="search" size={18} className="shrink-0 text-gold" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            placeholder="搜索人物、境界、法宝、术语…"
            className="min-w-0 flex-1 bg-transparent text-[14px] text-parchment outline-none placeholder:text-faint"
            aria-label="搜索关键词"
          />
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center border border-line text-muted transition-colors hover:border-gold/40 hover:text-parchment" aria-label="关闭">
            <Icon name="close" size={14} />
          </button>
        </div>

        {!query && (
          <div className="border-b border-line px-4 py-3 md:px-5">
            <p className="mb-2 text-[10px] tracking-[0.15em] text-faint">建议检索</p>
            <div className="flex flex-wrap gap-1.5">
              {quickSuggestions.map((s) => (
                <button key={s} onClick={() => setQuery(s)} className="chip">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={listRef} className="max-h-[48vh] overflow-y-auto overscroll-contain py-2">
          {results.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
              <Icon name="compass" size={22} className="text-gold/40" />
              <p className="text-[13px] text-parchment-3">没有找到“{query}”</p>
              <p className="text-[11px] text-faint">试试更短的关键词，或直接浏览左侧栏目。</p>
            </div>
          ) : (
            results.map((item, index) => (
              <a
                key={`${item.type}-${item.title}-${index}`}
                href={item.href}
                data-index={index}
                onMouseEnter={() => setActive(index)}
                onClick={onClose}
                className={cn(
                  "mx-2 flex items-center gap-3 px-3 py-2.5 transition-colors",
                  active === index ? "bg-gold/[0.09]" : "hover:bg-gold/[0.05]"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-9 shrink-0 items-center justify-center border text-[9px] tracking-[0.08em]",
                    active === index ? "border-gold/45 text-gold-2" : "border-line text-muted"
                  )}
                >
                  {item.type}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] text-parchment">{item.title}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-faint">{item.subtitle}</span>
                </span>
                <Icon name="arrow-up-right" size={13} className={cn("shrink-0", active === index ? "text-gold" : "text-faint")} />
              </a>
            ))
          )}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-2.5 md:px-5">
          <p className="text-[10px] text-faint">结果包含底本判定与公开资料补充</p>
          <div className="flex items-center gap-3 text-[9.5px] text-faint">
            <span className="flex items-center gap-1"><kbd className="border border-line px-1 py-0.5">↑</kbd><kbd className="border border-line px-1 py-0.5">↓</kbd> 移动</span>
            <span className="flex items-center gap-1"><kbd className="border border-line px-1 py-0.5">↵</kbd> 打开</span>
            <span className="flex items-center gap-1"><kbd className="border border-line px-1 py-0.5">esc</kbd> 关闭</span>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import { searchArchive, sourceStats, type LoreMatch } from "../data/archive";
import { ArrowRight, ArrowUpRight, Close, Search } from "./Icons";

const suggestions = ["无限", "永恒之核", "错位性", "容纳性", "天花板", "轮回性", "？"];

function MatchSnippet({ text, query }: { text: string; query: string }) {
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (query.trim() === "" || index < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-[rgba(187,169,138,0.2)] px-0.5 text-[var(--paper)]">{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  );
}

export function SearchDialog({
  open,
  onClose,
  onOpenArchive,
}: {
  open: boolean;
  onClose: () => void;
  onOpenArchive: (query: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo<LoreMatch[]>(() => (open ? searchArchive(query, 8) : []), [open, query]);
  const total = results.reduce((sum, result) => sum + result.count, 0);

  useEffect(() => {
    if (!open) return;
    setActive(0);
    const timeout = window.setTimeout(() => inputRef.current?.focus(), 30);
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((value) => Math.min(Math.max(results.length - 1, 0), value + 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((value) => Math.max(0, value - 1));
      }
      if (event.key === "Enter" && query.trim() !== "") {
        const target = results[active];
        if (target) {
          window.location.hash = `#/archive/${target.section.id}`;
          onClose();
        } else {
          onOpenArchive(query);
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose, results, active, query, onOpenArchive]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[8vh] sm:pt-[12vh]" role="dialog" aria-modal="true" aria-label="全文检索">
      <button
        type="button"
        aria-label="关闭检索"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[rgba(4,6,5,0.82)] backdrop-blur-md"
      />
      <div className="relative z-10 w-full max-w-[69rem] border border-[var(--line-strong)] bg-[#0d110e] shadow-[0_40px_120px_rgba(0,0,0,0.65)]">
        <div className="flex items-center gap-4 border-b border-[var(--line)] px-5 py-5 sm:px-7">
          <Search size={18} className="shrink-0 text-[var(--jade)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="在所有原典段落中检索：无限、盒子、神明……"
            className="min-w-0 flex-1 bg-transparent font-serif-cn text-[1.05rem] text-[var(--paper)] outline-none placeholder:text-[var(--muted-2)] sm:text-[1.18rem]"
            aria-label="检索关键词"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--line)] text-[var(--muted)] hover:text-[var(--paper)]"
            aria-label="关闭检索"
          >
            <Close size={15} />
          </button>
        </div>

        <div className="grid lg:grid-cols-[1fr_19rem]">
          <div className="max-h-[57vh] overflow-y-auto scrollbar-thin px-5 py-5 sm:px-7">
            {query.trim() === "" ? (
              <div>
                <p className="eyebrow mb-4">SUGGESTED QUERIES</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((item) => (
                    <button key={item} type="button" className="chip" onClick={() => setQuery(item)}>
                      {item}
                    </button>
                  ))}
                </div>
                <div className="mt-9 border-t border-[var(--line)] pt-5">
                  <p className="text-[0.72rem] leading-[1.9] text-[var(--muted)]">
                    检索范围覆盖已收录的全部原典段落，包括卷首、十二阶段、全能法则、问号，以及第二部分的终卷。
                    结果按照出现次数排序，点击可直接跳转到对应章节。
                  </p>
                </div>
              </div>
            ) : results.length > 0 ? (
              <div>
                <p className="mb-3 text-[0.67rem] tracking-[0.09em] text-[var(--muted-2)]">
                  {results.length} 个章节中有摘录 · 共 {total} 处匹配
                </p>
                <ul className="divide-y divide-[var(--line)]">
                  {results.map((result, index) => (
                    <li key={result.section.id}>
                      <a
                        href={`#/archive/${result.section.id}`}
                        onClick={onClose}
                        onMouseEnter={() => setActive(index)}
                        className={`group block py-4 transition-colors ${
                          index === active ? "bg-white/[0.03]" : ""
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-4">
                          <div className="flex items-baseline gap-3">
                            <span className="w-6 shrink-0 text-[0.6rem] text-[var(--muted-2)]">
                              {result.section.label}
                            </span>
                            <span className="font-serif-cn text-[0.98rem] text-[var(--paper)] group-hover:text-[var(--jade-bright)]">
                              {result.section.title}
                            </span>
                          </div>
                          <span className="ml-auto shrink-0 text-[0.6rem] text-[var(--muted-2)]">
                            {result.count} 处
                          </span>
                        </div>
                        <p className="mt-2 pl-9 font-serif-cn text-[0.78rem] leading-[1.8] text-[var(--muted)]">
                          <MatchSnippet text={result.snippet} query={query} />
                        </p>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="font-serif-cn text-[1.15rem] text-[var(--paper)]">没有找到这个词语</p>
                <p className="mt-3 text-[0.76rem] leading-relaxed text-[var(--muted)]">
                  原文使用了很多“……”与自造术语。可以换一个更短的词，或试试下方建议。
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {suggestions.slice(0, 5).map((item) => (
                    <button key={item} type="button" className="chip" onClick={() => setQuery(item)}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="hidden border-l border-[var(--line)] px-6 py-6 lg:block">
            <p className="eyebrow">THE ARCHIVE</p>
            <dl className="mt-6 space-y-5">
              <div className="border-b border-[var(--line)] pb-4">
                <dt className="text-[0.62rem] text-[var(--muted-2)]">原文非空白字符</dt>
                <dd className="mt-1 font-serif-cn text-[1.5rem] text-[var(--paper)]">
                  {sourceStats.chars.toLocaleString("zh-CN")}
                </dd>
              </div>
              <div className="border-b border-[var(--line)] pb-4">
                <dt className="text-[0.62rem] text-[var(--muted-2)]">收录段落</dt>
                <dd className="mt-1 font-serif-cn text-[1.5rem] text-[var(--paper)]">
                  {sourceStats.sections} <span className="text-[0.8rem] text-[var(--muted)]">章</span>
                </dd>
              </div>
              <div className="border-b border-[var(--line)] pb-4">
                <dt className="text-[0.62rem] text-[var(--muted-2)]">阶段</dt>
                <dd className="mt-1 font-serif-cn text-[1.5rem] text-[var(--paper)]">
                  12 <span className="text-[0.8rem] text-[var(--muted)]">阶段</span>
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => {
                if (query.trim()) {
                  onOpenArchive(query);
                  onClose();
                }
              }}
              disabled={!query.trim() || results.length === 0}
              className="mt-7 flex w-full items-center justify-between border border-[var(--line-strong)] px-3 py-3 text-left text-[0.72rem] text-[var(--paper)] transition-colors hover:border-[var(--jade)] disabled:opacity-35"
            >
              在原文库中继续检索
              <ArrowRight size={14} />
            </button>
            <p className="mt-5 text-[0.63rem] leading-[1.8] text-[var(--muted-2)]">
              ESC 关闭 · ↑↓ 选择 · ENTER 打开
            </p>
          </aside>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--line)] px-5 py-3.5 sm:px-7">
          <span className="text-[0.58rem] tracking-[0.12em] text-[var(--muted-2)]">
            FULL-TEXT INDEX / 本地收录，不依赖在线检索
          </span>
          <a
            href="#/archive"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-[0.64rem] text-[var(--muted)] hover:text-[var(--paper)]"
          >
            打开原典库
            <ArrowUpRight size={11} />
          </a>
        </div>
      </div>
    </div>
  );
}

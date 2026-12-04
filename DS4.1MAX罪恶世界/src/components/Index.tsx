import { motion } from "framer-motion";
import { useMemo } from "react";
import { book, chapters, CASE_NO, ARCHIVE_UNIT, totalPages, totalChars, estimateMinutes, partEvidence } from "../lib/book";
import type { State } from "../lib/store";
import Photo from "./Photo";

interface Props {
  state: State;
  onRead: (chapter: number, para?: number) => void;
  onClose: () => void;
  onRemoveBookmark: (createdAt: number) => void;
}

const partColors = ["#8a5a2b", "#1f4e79", "#7a1f1f", "#3f5f2a", "#4b3a6b"];

export default function Index({ state, onRead, onClose, onRemoveBookmark }: Props) {
  const finished = new Set(state.finished);
  const progress = useMemo(() => {
    const done = chapters.filter((c) => finished.has(c.index)).reduce((a, c) => a + c.chars, 0);
    const current = state.lastChapter != null && !finished.has(state.lastChapter)
      ? Math.round(((state.scroll[state.lastChapter] ?? 0) / Math.max(1, chapters[state.lastChapter].paragraphs.length)) * chapters[state.lastChapter].chars)
      : 0;
    return Math.min(100, Math.round(((done + current) / totalChars) * 100));
  }, [state.finished, state.lastChapter, state.scroll]);

  const last = state.lastChapter != null ? chapters[state.lastChapter] : null;

  return (
    <div className="relative z-10 min-h-screen w-full px-3 py-8 sm:py-14 flex flex-col items-center">
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -0.6 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative w-full max-w-[880px]"
      >
        {/* part tabs (desktop right edge) */}
        <div className="absolute -right-[34px] top-[12%] hidden md:flex flex-col gap-3 z-0">
          {book.parts.map((p, i) => (
            <a
              key={p.id}
              href={`#${p.id}`}
              className="w-[34px] py-3 rounded-r-[4px] text-[11px] text-white/90 tracking-[0.25em] [writing-mode:vertical-rl] text-center shadow-[2px_2px_6px_rgba(0,0,0,0.4)] hover:translate-x-[2px] transition-transform"
              style={{ background: partColors[i] }}
            >
              {p.label}
            </a>
          ))}
        </div>

        <div className="paper holes relative rounded-[3px] px-6 py-8 sm:px-14 sm:py-12 md:pl-20">
          <div className="paper-under rotate-[0.5deg]" />
          <div className="tape -top-[12px] left-1/2 -translate-x-1/2 -rotate-[1.5deg]" />

          {/* header */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="typewriter text-[10px] sm:text-[11px] text-[color:var(--ink-faint)] tracking-[0.3em]">
                {ARCHIVE_UNIT} · CASE FILE
              </div>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-[0.35em]">案卷目录</h1>
              <div className="hand mt-2 text-[color:var(--ink-soft)] text-sm sm:text-base">
                《{book.title}》{book.volume}　{book.genre}
              </div>
            </div>
            <button onClick={onClose} className="btn-paper rounded-sm px-4 py-2 text-xs tracking-[0.3em] shrink-0">
              合上卷宗
            </button>
          </div>

          {/* meta table */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 border border-[color:var(--ink)]/50 text-[12px] sm:text-[13px]">
            {[
              ["档案编号", CASE_NO],
              ["页数", `${totalPages} 页 / ${chapters.length} 章`],
              ["字数", `约 ${Math.round(totalChars / 1000) / 10} 万字`],
              ["调阅进度", `${progress}%`],
            ].map(([k, v]) => (
              <div key={k} className="border-[color:var(--ink)]/30 border-b sm:border-b-0 sm:border-r last:border-r-0 [&:nth-child(2n)]:border-l sm:[&:nth-child(2n)]:border-l-0 px-3 py-2">
                <div className="typewriter text-[10px] text-[color:var(--ink-faint)] tracking-widest">{k}</div>
                <div className="hand-mono mt-0.5">{v}</div>
              </div>
            ))}
          </div>

          {/* progress bar as a ruler */}
          <div className="mt-4 relative h-[10px] border border-[color:var(--ink)]/40 bg-[rgba(0,0,0,0.04)]">
            <motion.div
              className="h-full bg-[color:var(--red)]/70"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
            />
            <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_calc(10%-1px),rgba(0,0,0,0.35)_calc(10%-1px)_10%)]" />
          </div>

          {/* continue */}
          {last && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              onClick={() => onRead(last.index, state.scroll[last.index] ?? 0)}
              className="group mt-6 w-full text-left border border-dashed border-[color:var(--red)]/60 bg-[color:var(--red)]/[0.05] px-4 py-3 rounded-[2px] hover:bg-[color:var(--red)]/[0.09] transition-colors"
            >
              <div className="typewriter text-[10px] text-[color:var(--red)] tracking-[0.3em]">RESUME · 上次调阅至</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-bold tracking-wider">{last.label}　{last.title}</span>
                <span className="hand text-sm text-[color:var(--ink-soft)] group-hover:translate-x-1 transition-transform">继续阅读 →</span>
              </div>
            </motion.button>
          )}

          {/* parts */}
          <div className="mt-8 space-y-9">
            {book.parts.map((part, pi) => {
              const ev = partEvidence[pi];
              return (
                <section key={part.id} id={part.id} className="scroll-mt-24">
                  <div className="flex items-end gap-3 border-b-2 border-[color:var(--ink)]/70 pb-1.5">
                    <span
                      className="inline-block px-2 py-0.5 text-[11px] text-white tracking-[0.25em]"
                      style={{ background: partColors[pi] }}
                    >
                      {part.label}
                    </span>
                    <span className="text-xl sm:text-2xl font-bold tracking-[0.3em]">{part.title}</span>
                    <span className="typewriter ml-auto text-[10px] text-[color:var(--ink-faint)]">
                      PART {["0", "I", "II", "III", "IV"][pi]}
                    </span>
                  </div>
                  <div className="md:flex md:gap-6">
                    <ul className="flex-1 mt-2 divide-y divide-dotted divide-[color:var(--ink)]/25">
                      {part.chapters.map((c) => {
                        const fc = chapters.find((x) => x.id === c.id)!;
                        const done = finished.has(fc.index);
                        const current = state.lastChapter === fc.index;
                        return (
                          <li key={c.id}>
                            <button
                              onClick={() => onRead(fc.index, state.scroll[fc.index] ?? 0)}
                              className="group w-full flex items-baseline gap-3 py-2.5 text-left hover:bg-[rgba(0,0,0,0.035)] px-1 -mx-1 rounded-[2px] transition-colors"
                            >
                              <span className="hand-mono w-[4.5em] shrink-0 text-[color:var(--ink-soft)] text-sm sm:text-base">{c.label}</span>
                              <span className="text-base sm:text-lg tracking-[0.08em] font-bold group-hover:text-[color:var(--red)] transition-colors">
                                {c.title || "——"}
                              </span>
                              <span className="flex-1 border-b border-dotted border-[color:var(--ink)]/40 translate-y-[-4px] mx-1 min-w-[12px]" />
                              <span className="hand text-xs text-[color:var(--ink-faint)] hidden sm:inline">约 {estimateMinutes(fc.chars)} 分钟</span>
                              <span className="typewriter text-xs text-[color:var(--ink-soft)] w-[3.2em] text-right">
                                {String(fc.pageStart).padStart(3, "0")}
                              </span>
                              <span className="w-[3.2em] shrink-0 text-right">
                                {done ? (
                                  <span className="stamp !border-[1.5px] !text-[10px] !px-1 !py-0 rotate-[-8deg]">已阅</span>
                                ) : current ? (
                                  <span className="inline-block h-2 w-2 rounded-full bg-[color:var(--red)] animate-[blink_1.6s_infinite]" />
                                ) : null}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    {ev && (
                      <div className="hidden md:block w-[200px] shrink-0 mt-4">
                        <Photo src={ev.src} caption={ev.caption} tag={ev.tag} rotate={pi % 2 ? 2.2 : -2.5} size="sm" />
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          {/* bookmarks */}
          {state.bookmarks.length > 0 && (
            <section className="mt-12">
              <div className="flex items-end gap-3 border-b-2 border-[color:var(--ink)]/70 pb-1.5">
                <span className="text-xl font-bold tracking-[0.3em]">夹页书签</span>
                <span className="typewriter ml-auto text-[10px] text-[color:var(--ink-faint)]">BOOKMARKS · {state.bookmarks.length}</span>
              </div>
              <ul className="mt-3 space-y-3">
                {state.bookmarks.map((b) => {
                  const c = chapters[b.chapter];
                  return (
                    <li key={b.createdAt} className="relative pl-5 border-l-[3px] border-[color:var(--red)]/70">
                      <button onClick={() => onRead(b.chapter, b.para)} className="text-left w-full group">
                        <div className="typewriter text-[10px] text-[color:var(--ink-faint)] tracking-widest">
                          {c.label} · {c.title} · P.{c.pageStart + Math.floor((b.para / c.paragraphs.length) * c.pageCount)}
                        </div>
                        <div className="hand mt-0.5 text-sm text-[color:var(--ink-soft)] line-clamp-2 group-hover:text-[color:var(--ink)]">
                          {b.excerpt}
                        </div>
                      </button>
                      <button
                        onClick={() => onRemoveBookmark(b.createdAt)}
                        className="absolute right-0 top-0 text-[11px] text-[color:var(--ink-faint)] hover:text-[color:var(--red)] px-1"
                        aria-label="删除书签"
                      >
                        ✕
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <div className="mt-12 flex items-end justify-between">
            <div className="typewriter text-[10px] text-[color:var(--ink-faint)] leading-relaxed">
              <div>FILED 2026.05.13 — CLOSED 2026.06.01</div>
              <div>INDEX SHEET · 001 / {String(totalPages).padStart(3, "0")}</div>
            </div>
            <div className="hand text-sm text-[color:var(--ink-soft)]">经办：洪亦贤　复核：傅天勤</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

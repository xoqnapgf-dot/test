import React, { useEffect, useMemo, useState } from "react";
import { Search, Eye, EyeOff, BookOpen, X } from "lucide-react";
import {
  YULU_ENTRIES,
  YULU_THEMES,
  MAO_ANNOTATIONS,
  PenKind,
} from "../data/yuluAnnotations";

interface AnnotatedCodexProps {
  focusedEntryId: number | null;
  onClearFocus: () => void;
  onJumpToChapter: (chapterId: string) => void;
}

type FilterMode = "all" | "annotated" | PenKind;

const TOTAL_ANNOTATED = Object.keys(MAO_ANNOTATIONS).length;

export const AnnotatedCodex: React.FC<AnnotatedCodexProps> = ({
  focusedEntryId,
  onClearFocus,
  onJumpToChapter,
}) => {
  const [themeId, setThemeId] = useState<string>("all");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [query, setQuery] = useState<string>("");
  const [showMarginalia, setShowMarginalia] = useState<boolean>(true);
  const [showIndexGrid, setShowIndexGrid] = useState<boolean>(false);

  useEffect(() => {
    if (focusedEntryId === null) return;
    setThemeId("all");
    setFilterMode("all");
    setQuery("");
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`codex-entry-${focusedEntryId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focusedEntryId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return YULU_ENTRIES.filter((entry) => {
      if (themeId !== "all" && entry.themeId !== themeId) return false;
      if (filterMode === "annotated" && !entry.annotation) return false;
      if (
        (filterMode === "red" ||
          filterMode === "blue" ||
          filterMode === "dual" ||
          filterMode === "ink") &&
        entry.annotation?.pen !== filterMode
      ) {
        return false;
      }
      if (!q) return true;
      if (String(entry.id) === q || `第${entry.id}条`.includes(q)) return true;
      if (entry.text.toLowerCase().includes(q)) return true;
      if (entry.annotation?.text.toLowerCase().includes(q)) return true;
      if (entry.annotation?.datePlace.toLowerCase().includes(q)) return true;
      return false;
    });
  }, [themeId, filterMode, query]);

  const penFilterOptions: { id: FilterMode; label: string }[] = [
    { id: "all", label: "全部原典 (99)" },
    { id: "annotated", label: `附毛氏批注 (${TOTAL_ANNOTATED})` },
    { id: "red", label: "朱圈激赏 / 警醒" },
    { id: "dual", label: "朱蓝交锋" },
    { id: "blue", label: "蓝杠痛驳" },
    { id: "ink", label: "晚年墨批" },
  ];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14 lg:px-12">
      {/* Header */}
      <header
        className="mb-8 border-b pb-7"
        style={{ borderColor: "var(--rule-strong)" }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="cinnabar-seal font-ui-sans px-2.5 py-1 text-[11px] font-semibold">
            文津街善本库
          </span>
          <span
            className="font-ui-sans text-xs tracking-wider"
            style={{ color: "var(--ink-muted)" }}
          >
            一九四五柳树店竹纸孤本 · 一九五七双色套印《丙戌异本》底本
          </span>
        </div>

        <h1
          className="mt-4 font-serif-book text-3xl font-bold tracking-[0.06em] sm:text-4xl"
          style={{ color: "var(--ink-primary)" }}
        >
          《语录集》九十九条全文及毛氏批注录
        </h1>

        <p
          className="mt-3 max-w-3xl font-serif-book text-[15.5px] leading-[1.9]"
          style={{ color: "var(--ink-secondary)" }}
        >
          本卷一字不删收录《语录集》全部九十九条原文（计二万三千零二十三字），并于页侧并列小说世界线中毛泽东自民国三十四年冬柳树店初阅、杨家沟土改、癸巳议粮、丁酉青岛夜雨至丙辰立春绝笔间留下的三十四则红蓝铅笔及毛笔批语。可随时隐去批语，单读原册。
        </p>
      </header>

      {/* Search & Controls */}
      <div
        className="mb-8 space-y-4 rounded-sm border p-4 sm:p-5"
        style={{
          borderColor: "var(--rule-subtle)",
          backgroundColor: "var(--bg-card)",
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search box */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--ink-muted)" }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (focusedEntryId !== null) onClearFocus();
              }}
              placeholder="检索条号或关键词（如：64、红色资本家、硅片、风险池、纸老虎）"
              className="font-ui-sans w-full rounded-sm border py-2 pl-9 pr-8 text-xs sm:text-sm outline-none transition-colors"
              style={{
                borderColor: "var(--rule-strong)",
                backgroundColor: "var(--bg-elevated)",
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
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Toggle marginalia */}
          <button
            type="button"
            onClick={() => setShowMarginalia((v) => !v)}
            className="font-ui-sans inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors shrink-0"
            style={{
              borderColor: showMarginalia
                ? "var(--vermilion-border)"
                : "var(--rule-strong)",
              backgroundColor: showMarginalia
                ? "var(--vermilion-soft)"
                : "var(--bg-elevated)",
              color: showMarginalia
                ? "var(--vermilion)"
                : "var(--ink-secondary)",
            }}
          >
            {showMarginalia ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>当前：朱蓝批注合刊本</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>当前：一九四五白文原册</span>
              </>
            )}
          </button>
        </div>

        {/* Pen mode filter */}
        <div className="flex flex-wrap items-center gap-2">
          {penFilterOptions.map((opt) => {
            const active = filterMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setFilterMode(opt.id);
                  if (focusedEntryId !== null) onClearFocus();
                }}
                className="font-ui-sans cursor-pointer rounded-sm border px-3 py-1 text-xs transition-colors"
                style={{
                  borderColor: active
                    ? "var(--vermilion)"
                    : "var(--rule-subtle)",
                  backgroundColor: active
                    ? "var(--vermilion)"
                    : "var(--bg-elevated)",
                  color: active ? "#faf6ee" : "var(--ink-secondary)",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Volume filter */}
        <div
          className="flex flex-wrap items-center gap-1.5 border-t pt-3"
          style={{ borderColor: "var(--rule-subtle)" }}
        >
          <button
            type="button"
            onClick={() => setThemeId("all")}
            className="font-ui-sans cursor-pointer rounded-sm px-2.5 py-1 text-xs transition-colors"
            style={{
              backgroundColor:
                themeId === "all" ? "var(--bg-inset)" : "transparent",
              color:
                themeId === "all"
                  ? "var(--ink-primary)"
                  : "var(--ink-muted)",
              fontWeight: themeId === "all" ? 600 : 400,
            }}
          >
            全七卷
          </button>
          {YULU_THEMES.map((g) => {
            const active = themeId === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setThemeId(g.id)}
                className="font-ui-sans cursor-pointer rounded-sm px-2.5 py-1 text-xs transition-colors"
                style={{
                  backgroundColor: active ? "var(--bg-inset)" : "transparent",
                  color: active ? "var(--ink-primary)" : "var(--ink-muted)",
                  fontWeight: active ? 600 : 400,
                }}
              >
                {g.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count & Quick 1-99 Matrix Toggle */}
      <div
        className="mb-4 flex flex-wrap items-center justify-between gap-2 font-ui-sans text-xs"
        style={{ color: "var(--ink-muted)" }}
      >
        <span>
          共检出 {filtered.length} 条原典
          {showMarginalia ? `（含红蓝及毛笔批注 ${filtered.filter((e) => e.annotation).length} 则）` : ""}
        </span>
        <div className="flex items-center gap-3">
          {focusedEntryId !== null && (
            <button
              type="button"
              onClick={onClearFocus}
              className="cursor-pointer underline"
              style={{ color: "var(--vermilion)" }}
            >
              取消第 {focusedEntryId} 条高亮
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowIndexGrid((v) => !v)}
            className="cursor-pointer rounded-sm border px-2.5 py-1 transition-colors hover:opacity-85"
            style={{
              borderColor: "var(--rule-strong)",
              backgroundColor: "var(--bg-card)",
              color: "var(--ink-primary)",
            }}
          >
            {showIndexGrid ? "收起速检号牌" : "展开 1—99 条速检号牌"}
          </button>
        </div>
      </div>

      {showIndexGrid && (
        <div
          className="mb-6 rounded-sm border p-4"
          style={{
            borderColor: "var(--rule-strong)",
            backgroundColor: "var(--bg-card)",
          }}
        >
          <div
            className="mb-2.5 flex items-center justify-between font-ui-sans text-[11px]"
            style={{ color: "var(--ink-muted)" }}
          >
            <span>点击任意条号直达原文（朱底者附有毛氏批语）：</span>
            <span>NO.01 — NO.99</span>
          </div>
          <div className="grid grid-cols-9 gap-1.5 sm:grid-cols-11 md:grid-cols-[repeat(18,minmax(0,1fr))]">
            {YULU_ENTRIES.map((e) => {
              const hasAnn = Boolean(e.annotation);
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    setThemeId("all");
                    setFilterMode("all");
                    setQuery("");
                    window.setTimeout(() => {
                      const el = document.getElementById(`codex-entry-${e.id}`);
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                    }, 40);
                  }}
                  className="font-archive-mono cursor-pointer rounded-sm border py-1 text-center text-[11px] transition-opacity hover:opacity-80"
                  style={{
                    borderColor: hasAnn
                      ? "var(--vermilion-border)"
                      : "var(--rule-subtle)",
                    backgroundColor: hasAnn
                      ? "var(--vermilion-soft)"
                      : "var(--bg-elevated)",
                    color: hasAnn ? "var(--vermilion)" : "var(--ink-secondary)",
                    fontWeight: hasAnn ? 700 : 400,
                  }}
                  title={hasAnn ? `第 ${e.id} 条（附毛氏${e.annotation?.penLabel}）` : `第 ${e.id} 条`}
                >
                  {e.id}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Entries list */}
      {filtered.length === 0 ? (
        <div
          className="rounded-sm border p-12 text-center font-serif-book text-base"
          style={{
            borderColor: "var(--rule-subtle)",
            backgroundColor: "var(--bg-card)",
            color: "var(--ink-muted)",
          }}
        >
          未检出相符条目，请更换关键词或重置筛选条件。
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((entry) => {
            const ann = showMarginalia ? entry.annotation : undefined;
            const isFocused = focusedEntryId === entry.id;
            const penStyle =
              ann?.pen === "blue"
                ? {
                    border: "var(--prussian)",
                    bg: "var(--prussian-soft)",
                    text: "var(--prussian)",
                  }
                : ann?.pen === "ink"
                ? {
                    border: "var(--ink-primary)",
                    bg: "var(--bg-inset)",
                    text: "var(--ink-primary)",
                  }
                : {
                    border: "var(--vermilion)",
                    bg: "var(--vermilion-soft)",
                    text: "var(--vermilion)",
                  };

            return (
              <article
                key={entry.id}
                id={`codex-entry-${entry.id}`}
                className="rounded-sm border p-5 sm:p-6 transition-shadow"
                style={{
                  borderColor: isFocused
                    ? "var(--vermilion)"
                    : "var(--rule-subtle)",
                  backgroundColor: "var(--bg-card)",
                  boxShadow: isFocused
                    ? "0 0 0 2px var(--vermilion-border)"
                    : "none",
                }}
              >
                <div
                  className={
                    ann
                      ? "grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7"
                      : ""
                  }
                >
                  {/* Original text column */}
                  <div className={ann ? "lg:col-span-7" : ""}>
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="font-archive-mono text-xs font-bold px-2 py-0.5 rounded-sm"
                          style={{
                            backgroundColor: "var(--bg-inset)",
                            color: "var(--ink-primary)",
                          }}
                        >
                          NO.{String(entry.id).padStart(2, "0")}
                        </span>
                        <span
                          className="font-ui-sans text-xs"
                          style={{ color: "var(--ink-muted)" }}
                        >
                          {entry.themeLabel}
                        </span>
                      </div>
                      <span
                        className="font-ui-sans text-[11px]"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        {entry.text.length} 字
                      </span>
                    </div>

                    <p
                      className="font-serif-book text-[15.5px] leading-[1.95] text-justify"
                      style={{ color: "var(--ink-body)" }}
                    >
                      {entry.text}
                    </p>
                  </div>

                  {/* Mao's marginalia column */}
                  {ann && (
                    <div
                      className={`lg:col-span-5 flex flex-col justify-between rounded-sm p-4 sm:p-5 ${
                        ann.pen === "dual" ? "dual-pen-rule pl-5" : "border-l-[3px]"
                      }`}
                      style={{
                        borderLeftColor:
                          ann.pen === "dual" ? undefined : penStyle.border,
                        backgroundColor: penStyle.bg,
                      }}
                    >
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span
                            className="font-ui-sans text-xs font-semibold tracking-wider"
                            style={{ color: penStyle.text }}
                          >
                            {ann.markSymbol} {ann.penLabel}
                          </span>
                        </div>
                        <p
                          className="font-brush-note text-[16.5px] leading-[1.85]"
                          style={{ color: "var(--ink-primary)" }}
                        >
                          {ann.text}
                        </p>
                      </div>

                      <div
                        className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 font-ui-sans text-[11px]"
                        style={{
                          borderColor: "var(--rule-subtle)",
                          color: "var(--ink-muted)",
                        }}
                      >
                        <span>{ann.datePlace}</span>
                        <button
                          type="button"
                          onClick={() => onJumpToChapter(ann.relatedChapterId)}
                          className="inline-flex cursor-pointer items-center gap-1 font-medium hover:underline"
                          style={{ color: penStyle.text }}
                        >
                          <BookOpen className="h-3 w-3" />
                          <span>{ann.relatedChapterLabel.split(" · ")[0]}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

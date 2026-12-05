import React, { useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Layers,
  FileText,
  MapPin,
  Clock,
} from "lucide-react";
import {
  NOVEL_CHAPTERS,
  CHAPTER_CHAR_COUNTS,
  NovelChapter,
  BlockType,
} from "../data/chapters";
import { YULU_MAP } from "../data/yuluAnnotations";

export type FontScale = "sm" | "md" | "lg" | "xl";
export type LineDensity = "normal" | "relaxed";

interface NovelReaderProps {
  activeChapterId: string;
  onSelectChapter: (chapterId: string, scrollToReader?: boolean) => void;
  continuousMode: boolean;
  onToggleContinuous: () => void;
  tocOpen: boolean;
  onToggleToc: () => void;
  showCites: boolean;
  fontScale: FontScale;
  lineDensity: LineDensity;
  onOpenYulu: (entryId: number) => void;
}

const FONT_SIZE_MAP: Record<FontScale, string> = {
  sm: "16px",
  md: "18px",
  lg: "20px",
  xl: "22px",
};

const LINE_HEIGHT_MAP: Record<LineDensity, string> = {
  normal: "1.9",
  relaxed: "2.15",
};

function renderParagraphWithCites(
  text: string,
  showCites: boolean,
  onOpenYulu: (id: number) => void
): React.ReactNode {
  const parts = text.split(/(\[\[#\d+\]\])/g);
  if (parts.length === 1) return text;

  return parts.map((part, idx) => {
    const m = part.match(/^\[\[#(\d+)\]\]$/);
    if (!m) return <React.Fragment key={idx}>{part}</React.Fragment>;
    if (!showCites) return null;
    const id = Number(m[1]);
    return (
      <button
        key={idx}
        type="button"
        onClick={() => onOpenYulu(id)}
        className="yulu-cite-chip"
        title={`点击查阅《语录集》第 ${id} 条原文与批语`}
      >
        第{id}条
      </button>
    );
  });
}

const DocBadgeLabel: Record<
  Extract<BlockType, { kind: "document" }>["docType"],
  string
> = {
  telegram: "历史电文 · 档案抄件",
  charter: "民间公契 · 规约存底",
  press: "报刊争鸣 · 原件剪存",
  chronicle: "岁末史乘 · 年鉴撮录",
};

const ChapterArticle: React.FC<{
  chapter: NovelChapter;
  showCites: boolean;
  fontScale: FontScale;
  lineDensity: LineDensity;
  onOpenYulu: (id: number) => void;
}> = ({ chapter, showCites, fontScale, lineDensity, onOpenYulu }) => {
  const charCount = CHAPTER_CHAR_COUNTS[chapter.id] ?? 0;
  const bodyStyle: React.CSSProperties = {
    fontSize: FONT_SIZE_MAP[fontScale],
    lineHeight: LINE_HEIGHT_MAP[lineDensity],
    color: "var(--ink-body)",
  };

  return (
    <article
      id={`chapter-${chapter.id}`}
      className="scroll-mt-20 pb-14 border-b last:border-b-0"
      style={{ borderColor: "var(--rule-subtle)" }}
    >
      {/* Chapter meta overline */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-ui-sans text-xs tracking-wider">
          <span className="cinnabar-seal px-2.5 py-1 font-semibold">
            {chapter.numeral}
          </span>
          <span
            className="inline-flex items-center gap-1"
            style={{ color: "var(--ink-muted)" }}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" />
            {chapter.timespan}
          </span>
          <span
            className="hidden sm:inline"
            style={{ color: "var(--rule-strong)" }}
          >
            ·
          </span>
          <span
            className="inline-flex items-center gap-1"
            style={{ color: "var(--ink-muted)" }}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {chapter.location}
          </span>
        </div>

        <h2
          className="mt-4 font-serif-book text-3xl font-bold tracking-[0.06em] sm:text-4xl"
          style={{ color: "var(--ink-primary)" }}
        >
          {chapter.title}
        </h2>

        <p
          className="mt-2.5 font-serif-book text-[15px] leading-relaxed sm:text-[16px]"
          style={{ color: "var(--ink-secondary)" }}
        >
          {chapter.subtitle}
        </p>

        <div
          className="mt-3 font-ui-sans text-xs"
          style={{ color: "var(--ink-muted)" }}
        >
          本章 {charCount.toLocaleString()} 字 · 约需 {Math.max(5, Math.round(charCount / 480))} 分钟
        </div>

        {/* Chapter woodcut/ink plate */}
        <figure
          className="mt-6 overflow-hidden rounded-sm border p-1.5 sm:p-2"
          style={{
            borderColor: "var(--rule-strong)",
            backgroundColor: "var(--bg-card)",
            boxShadow: "var(--shadow-soft)",
          }}
        >
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#1a1612]">
            <img
              src={chapter.image}
              alt={chapter.imageCaption}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.015]"
            />
          </div>
          <figcaption
            className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2.5 pb-1 font-ui-sans text-xs"
            style={{ color: "var(--ink-muted)" }}
          >
            <span>{chapter.imageCaption}</span>
            <span className="font-archive-mono text-[11px] opacity-75">
              PLATE 0{chapter.index}
            </span>
          </figcaption>
        </figure>

        {/* Chapter epigraph from 语录集 */}
        <blockquote
          className="mt-7 border-l-2 py-1 pl-4 sm:pl-5"
          style={{ borderLeftColor: "var(--rule-strong)" }}
        >
          <p
            className="font-serif-book text-[14.5px] leading-[1.85] italic sm:text-[15px]"
            style={{ color: "var(--ink-secondary)" }}
          >
            “{chapter.epigraph}”
          </p>
          <footer
            className="mt-1.5 font-ui-sans text-xs"
            style={{ color: "var(--ink-muted)" }}
          >
            —— {chapter.epigraphSource}
          </footer>
        </blockquote>
      </header>

      {/* Chapter prose & archival insets */}
      <div className="space-y-5">
        {chapter.blocks.map((block, bIdx) => {
          if (block.kind === "section") {
            return (
              <div
                key={bIdx}
                className="pt-7 pb-3 flex items-center gap-4 select-none"
              >
                <span
                  className="font-serif-book text-sm font-bold tracking-[0.2em]"
                  style={{ color: "var(--vermilion)" }}
                >
                  {block.num}
                </span>
                {block.title && (
                  <h3
                    className="font-serif-book text-lg font-bold tracking-[0.08em] sm:text-xl"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {block.title}
                  </h3>
                )}
                <div
                  className="h-px flex-1"
                  style={{ backgroundColor: "var(--rule-subtle)" }}
                />
              </div>
            );
          }

          if (block.kind === "p") {
            const isEnding = block.text === "（全文完）";
            if (isEnding) {
              return (
                <div
                  key={bIdx}
                  className="pt-8 pb-2 text-center font-serif-book text-base tracking-[0.35em]"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {block.text}
                </div>
              );
            }
            return (
              <p
                key={bIdx}
                className="novel-paragraph font-serif-book"
                style={bodyStyle}
              >
                {renderParagraphWithCites(block.text, showCites, onOpenYulu)}
              </p>
            );
          }

          if (block.kind === "marginalia") {
            const isInk = block.pen === "ink";
            const isBlue = block.pen === "blue";
            const accentColor = isInk
              ? "var(--ink-primary)"
              : isBlue
              ? "var(--prussian)"
              : "var(--vermilion)";
            const bgTint = isInk
              ? "var(--bg-inset)"
              : isBlue
              ? "var(--prussian-soft)"
              : "var(--vermilion-soft)";

            return (
              <div
                key={bIdx}
                className="my-7 rounded-sm border p-5 sm:p-6"
                style={{
                  borderColor: "var(--rule-strong)",
                  backgroundColor: "var(--bg-card)",
                }}
              >
                {block.quote && (
                  <div
                    className="mb-4 border-b pb-4"
                    style={{ borderColor: "var(--rule-subtle)" }}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2 font-ui-sans text-xs">
                      <span style={{ color: "var(--ink-muted)" }}>
                        竹纸原册铅字{block.yuluRef ? ` · 第 ${block.yuluRef} 条` : ""}
                      </span>
                      {block.yuluRef && (
                        <button
                          type="button"
                          onClick={() => onOpenYulu(block.yuluRef!)}
                          className="cursor-pointer font-medium hover:underline"
                          style={{ color: "var(--vermilion)" }}
                        >
                          检阅全文 →
                        </button>
                      )}
                    </div>
                    <p
                      className="font-serif-book text-[15px] leading-[1.9] text-justify"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      {block.quote}
                    </p>
                  </div>
                )}

                <div
                  className="rounded-sm border-l-[3px] px-4 py-3.5"
                  style={{
                    borderLeftColor: accentColor,
                    backgroundColor: bgTint,
                  }}
                >
                  <p
                    className="font-brush-note text-[17.5px] leading-[1.85] sm:text-[18.5px]"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {block.note}
                  </p>
                  <div
                    className="mt-2.5 text-right font-ui-sans text-xs tracking-wide"
                    style={{ color: accentColor }}
                  >
                    —— {block.stamp}
                  </div>
                </div>
              </div>
            );
          }

          if (block.kind === "document") {
            return (
              <div
                key={bIdx}
                className={`my-8 book-double-border rounded-sm p-5 sm:p-7 ${
                  block.docType === "telegram" ? "telegram-grid" : ""
                }`}
                style={{ backgroundColor: "var(--bg-card)" }}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b pb-2.5" style={{ borderColor: "var(--rule-strong)" }}>
                  <span
                    className="font-ui-sans text-[11px] font-semibold tracking-[0.16em]"
                    style={{ color: "var(--vermilion)" }}
                  >
                    {DocBadgeLabel[block.docType]}
                  </span>
                  <span
                    className="font-ui-sans text-[11px]"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {block.meta}
                  </span>
                </div>

                <h4
                  className="mb-4 font-serif-book text-base font-bold tracking-wide sm:text-lg"
                  style={{ color: "var(--ink-primary)" }}
                >
                  {block.header}
                </h4>

                <div className="space-y-3">
                  {block.body.map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className="font-serif-book text-[15px] leading-[1.9] text-justify sm:text-[15.5px]"
                      style={{ color: "var(--ink-body)" }}
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {block.footer && (
                  <div
                    className="mt-4 border-t pt-2.5 text-right font-ui-sans text-xs"
                    style={{
                      borderColor: "var(--rule-subtle)",
                      color: "var(--ink-muted)",
                    }}
                  >
                    {block.footer}
                  </div>
                )}
              </div>
            );
          }

          return null;
        })}
      </div>

      {/* Chapter referenced entries footer bar */}
      <footer
        className="mt-10 rounded-sm border p-4 sm:p-5"
        style={{
          borderColor: "var(--rule-subtle)",
          backgroundColor: "var(--bg-card)",
        }}
      >
        <div
          className="mb-2.5 flex items-center gap-2 font-ui-sans text-xs font-medium"
          style={{ color: "var(--ink-secondary)" }}
        >
          <ScrollText
            className="h-3.5 w-3.5"
            style={{ color: "var(--vermilion)" }}
          />
          <span>本章牵动之《语录集》关键条款（点击对照原文与毛氏批语）：</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {chapter.keyYuluIds.map((yid) => {
            const entry = YULU_MAP.get(yid);
            const hasNote = Boolean(entry?.annotation);
            return (
              <button
                key={yid}
                type="button"
                onClick={() => onOpenYulu(yid)}
                className="font-ui-sans inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs transition-colors hover:opacity-85"
                style={{
                  borderColor: hasNote
                    ? "var(--vermilion-border)"
                    : "var(--rule-strong)",
                  backgroundColor: hasNote
                    ? "var(--vermilion-soft)"
                    : "var(--bg-elevated)",
                  color: hasNote ? "var(--vermilion)" : "var(--ink-secondary)",
                }}
              >
                <span>第 {yid} 条</span>
                {hasNote && (
                  <span className="text-[10px] opacity-80">
                    {entry?.annotation?.markSymbol}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </footer>
    </article>
  );
};

export const NovelReader: React.FC<NovelReaderProps> = ({
  activeChapterId,
  onSelectChapter,
  continuousMode,
  onToggleContinuous,
  tocOpen,
  onToggleToc,
  showCites,
  fontScale,
  lineDensity,
  onOpenYulu,
}) => {
  const activeIndex = useMemo(() => {
    const idx = NOVEL_CHAPTERS.findIndex((c) => c.id === activeChapterId);
    return idx >= 0 ? idx : 0;
  }, [activeChapterId]);

  const currentChapter = NOVEL_CHAPTERS[activeIndex];
  const prevChapter = activeIndex > 0 ? NOVEL_CHAPTERS[activeIndex - 1] : null;
  const nextChapter =
    activeIndex < NOVEL_CHAPTERS.length - 1
      ? NOVEL_CHAPTERS[activeIndex + 1]
      : null;

  return (
    <div
      id="reader-anchor"
      className="mx-auto w-full max-w-6xl scroll-mt-16 px-4 py-8 sm:px-8 sm:py-12 lg:px-12"
    >
      {/* Top reader utility bar */}
      <div
        className="mb-8 flex items-center justify-between gap-2 border-b pb-3.5"
        style={{ borderColor: "var(--rule-subtle)" }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleToc}
            className="font-ui-sans hidden lg:inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs transition-colors hover:opacity-80"
            style={{
              borderColor: "var(--rule-strong)",
              backgroundColor: "var(--bg-card)",
              color: "var(--ink-secondary)",
            }}
          >
            {tocOpen ? (
              <>
                <PanelLeftClose className="h-3.5 w-3.5" />
                <span>收起目录</span>
              </>
            ) : (
              <>
                <PanelLeftOpen className="h-3.5 w-3.5" />
                <span>展开目录</span>
              </>
            )}
          </button>

          <span
            className="hidden lg:inline font-ui-sans text-xs"
            style={{ color: "var(--ink-muted)" }}
          >
            {continuousMode
              ? "当前：全书七章通卷连读"
              : `当前卷次：${currentChapter.index} / ${NOVEL_CHAPTERS.length} · 《${currentChapter.title}》`}
          </span>

          {/* Mobile/tablet quick chapter selector */}
          <label className="lg:hidden flex min-w-0 flex-1 items-center">
            <span className="sr-only">选择章节</span>
            <select
              value={activeChapterId}
              onChange={(e) => onSelectChapter(e.target.value, true)}
              className="font-ui-sans w-full max-w-[215px] truncate rounded-sm border px-2.5 py-1.5 text-xs font-medium outline-none"
              style={{
                borderColor: "var(--rule-strong)",
                backgroundColor: "var(--bg-card)",
                color: "var(--ink-primary)",
              }}
            >
              {NOVEL_CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.numeral} · {ch.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={onToggleContinuous}
          className="font-ui-sans inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm border px-3 py-1.5 text-xs transition-colors hover:opacity-85"
          style={{
            borderColor: continuousMode
              ? "var(--vermilion)"
              : "var(--rule-strong)",
            backgroundColor: continuousMode
              ? "var(--vermilion-soft)"
              : "var(--bg-card)",
            color: continuousMode
              ? "var(--vermilion)"
              : "var(--ink-secondary)",
          }}
        >
          {continuousMode ? (
            <>
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">切换分章精读</span>
              <span className="sm:hidden">分章读</span>
            </>
          ) : (
            <>
              <Layers className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">全书七章通卷连读</span>
              <span className="sm:hidden">通卷读</span>
            </>
          )}
        </button>
      </div>

      {/* Main layout: optional sticky TOC sidebar + balanced reading column */}
      <div className="flex items-start gap-10 xl:gap-14">
        {tocOpen && (
          <aside className="hidden lg:block w-64 shrink-0 sticky top-20">
            <div
              className="rounded-sm border p-4"
              style={{
                borderColor: "var(--rule-subtle)",
                backgroundColor: "var(--bg-card)",
              }}
            >
              <div
                className="mb-3 flex items-center justify-between border-b pb-2.5 font-ui-sans text-xs font-semibold tracking-[0.15em]"
                style={{
                  borderColor: "var(--rule-subtle)",
                  color: "var(--ink-secondary)",
                }}
              >
                <span>全书目次</span>
                <span className="font-normal opacity-75">凡七章</span>
              </div>

              <nav aria-label="小说章节目录" className="space-y-1">
                {NOVEL_CHAPTERS.map((ch) => {
                  const isActive = ch.id === activeChapterId;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => onSelectChapter(ch.id, true)}
                      className="w-full cursor-pointer rounded-sm px-3 py-2.5 text-left transition-colors"
                      style={{
                        backgroundColor: isActive
                          ? "var(--vermilion-soft)"
                          : "transparent",
                        borderLeft: isActive
                          ? "2.5px solid var(--vermilion)"
                          : "2.5px solid transparent",
                      }}
                    >
                      <div className="flex items-center justify-between font-ui-sans text-[11px]">
                        <span
                          className="font-semibold"
                          style={{
                            color: isActive
                              ? "var(--vermilion)"
                              : "var(--ink-muted)",
                          }}
                        >
                          {ch.numeral}
                        </span>
                        <span style={{ color: "var(--ink-muted)" }}>
                          {ch.timespan.slice(0, 4)}
                        </span>
                      </div>
                      <div
                        className="mt-0.5 font-serif-book text-[14.5px] font-bold"
                        style={{
                          color: isActive
                            ? "var(--ink-primary)"
                            : "var(--ink-secondary)",
                        }}
                      >
                        {ch.title}
                      </div>
                    </button>
                  );
                })}
              </nav>

              <p
                className="mt-4 border-t pt-3 font-ui-sans text-[11px] leading-relaxed"
                style={{
                  borderColor: "var(--rule-subtle)",
                  color: "var(--ink-muted)",
                }}
              >
                注：点击文中朱色「第X条」笺标，可即时调阅柳树店《语录集》对应原文及毛氏批注；亦可在顶栏「版式」中隐去笺标纯净阅读。
              </p>
            </div>
          </aside>
        )}

        {/* Balanced reading measure */}
        <div className="min-w-0 flex-1">
          <div className="mx-auto max-w-[44rem]">
            {continuousMode ? (
              <div className="space-y-16">
                {NOVEL_CHAPTERS.map((ch) => (
                  <ChapterArticle
                    key={ch.id}
                    chapter={ch}
                    showCites={showCites}
                    fontScale={fontScale}
                    lineDensity={lineDensity}
                    onOpenYulu={onOpenYulu}
                  />
                ))}
              </div>
            ) : (
              <>
                <ChapterArticle
                  key={currentChapter.id}
                  chapter={currentChapter}
                  showCites={showCites}
                  fontScale={fontScale}
                  lineDensity={lineDensity}
                  onOpenYulu={onOpenYulu}
                />

                {/* Prev / Next Chapter cards */}
                <nav
                  aria-label="上下章切换"
                  className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  {prevChapter ? (
                    <button
                      type="button"
                      onClick={() => onSelectChapter(prevChapter.id, true)}
                      className="group flex cursor-pointer flex-col justify-between rounded-sm border p-4 text-left transition-all hover:opacity-90"
                      style={{
                        borderColor: "var(--rule-strong)",
                        backgroundColor: "var(--bg-card)",
                      }}
                    >
                      <span
                        className="font-ui-sans inline-flex items-center gap-1 text-xs"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        <ChevronLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                        上一章 · {prevChapter.numeral}
                      </span>
                      <span
                        className="mt-2 font-serif-book text-lg font-bold"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        {prevChapter.title}
                      </span>
                      <span
                        className="mt-1 font-ui-sans text-xs line-clamp-1"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        {prevChapter.timespan}
                      </span>
                    </button>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {nextChapter ? (
                    <button
                      type="button"
                      onClick={() => onSelectChapter(nextChapter.id, true)}
                      className="group flex cursor-pointer flex-col justify-between rounded-sm border p-4 text-right transition-all hover:opacity-90"
                      style={{
                        borderColor: "var(--vermilion-border)",
                        backgroundColor: "var(--vermilion-soft)",
                      }}
                    >
                      <span
                        className="font-ui-sans inline-flex items-center justify-end gap-1 text-xs font-medium"
                        style={{ color: "var(--vermilion)" }}
                      >
                        下一章 · {nextChapter.numeral}
                        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                      <span
                        className="mt-2 font-serif-book text-lg font-bold"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        {nextChapter.title}
                      </span>
                      <span
                        className="mt-1 font-ui-sans text-xs line-clamp-1"
                        style={{ color: "var(--ink-secondary)" }}
                      >
                        {nextChapter.timespan}
                      </span>
                    </button>
                  ) : (
                    <div
                      className="flex flex-col justify-center rounded-sm border p-4 text-right"
                      style={{
                        borderColor: "var(--rule-subtle)",
                        backgroundColor: "var(--bg-card)",
                      }}
                    >
                      <span
                        className="font-ui-sans text-xs"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        已至卷末 · 丙戌至甲子凡三十九载
                      </span>
                      <span
                        className="mt-1.5 font-serif-book text-base font-bold"
                        style={{ color: "var(--ink-primary)" }}
                      >
                        可续览《秘本批注》与《世界线分岔谱》
                      </span>
                    </div>
                  )}
                </nav>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

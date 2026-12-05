import React, { useEffect } from "react";
import { X, ChevronLeft, ChevronRight, BookOpen, ScrollText } from "lucide-react";
import { YULU_MAP } from "../data/yuluAnnotations";

interface YuluDrawerProps {
  entryId: number | null;
  onClose: () => void;
  onSelectEntry: (id: number) => void;
  onOpenInCodex: (id: number) => void;
  onJumpToChapter: (chapterId: string) => void;
}

export const YuluDrawer: React.FC<YuluDrawerProps> = ({
  entryId,
  onClose,
  onSelectEntry,
  onOpenInCodex,
  onJumpToChapter,
}) => {
  useEffect(() => {
    if (entryId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && entryId > 1) onSelectEntry(entryId - 1);
      if (e.key === "ArrowRight" && entryId < 99) onSelectEntry(entryId + 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [entryId, onClose, onSelectEntry]);

  if (entryId === null) return null;
  const entry = YULU_MAP.get(entryId);
  if (!entry) return null;

  const ann = entry.annotation;
  const penAccent =
    ann?.pen === "blue"
      ? {
          border: "var(--prussian)",
          bg: "var(--prussian-soft)",
          color: "var(--prussian)",
        }
      : ann?.pen === "ink"
      ? {
          border: "var(--ink-primary)",
          bg: "var(--bg-inset)",
          color: "var(--ink-primary)",
        }
      : {
          border: "var(--vermilion)",
          bg: "var(--vermilion-soft)",
          color: "var(--vermilion)",
        };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`《语录集》第${entry.id}条原典与批注`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <aside
        className="relative z-10 flex h-full w-full max-w-xl flex-col border-l paper-surface animate-gentle-in"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--rule-strong)",
          boxShadow: "var(--shadow-drawer)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4 sm:px-7"
          style={{ borderColor: "var(--rule-subtle)" }}
        >
          <div className="flex items-center gap-3">
            <span className="cinnabar-seal font-ui-sans px-2 py-1 text-[11px] font-semibold">
              柳树店原册
            </span>
            <div>
              <div
                className="font-serif-book text-lg font-bold"
                style={{ color: "var(--ink-primary)" }}
              >
                《语录集》第 {entry.id} 条
              </div>
              <div
                className="font-ui-sans text-xs"
                style={{ color: "var(--ink-muted)" }}
              >
                归卷：{entry.themeLabel} · 共九十九条完整收录
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border transition-colors hover:opacity-80"
            style={{
              borderColor: "var(--rule-subtle)",
              color: "var(--ink-secondary)",
              backgroundColor: "var(--bg-card)",
            }}
            aria-label="关闭原典抽屉"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {/* Original bamboo-paper text */}
          <div
            className="rounded-sm border p-5 sm:p-6"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--rule-strong)",
            }}
          >
            <div
              className="mb-3 flex items-center justify-between border-b pb-2 font-ui-sans text-xs"
              style={{
                borderColor: "var(--rule-subtle)",
                color: "var(--ink-muted)",
              }}
            >
              <span>竹纸铅印本原文 · NO. {String(entry.id).padStart(2, "0")}</span>
              <span>{entry.text.length} 字</span>
            </div>
            <p
              className="font-serif-book text-[16px] leading-[1.95] text-justify"
              style={{ color: "var(--ink-body)" }}
            >
              {entry.text}
            </p>
          </div>

          {/* Mao's Marginalia if present */}
          {ann ? (
            <div
              className="mt-6 rounded-sm border-l-[3px] p-5"
              style={{
                borderLeftColor: penAccent.border,
                backgroundColor: penAccent.bg,
              }}
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span
                  className="font-ui-sans inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider"
                  style={{ color: penAccent.color }}
                >
                  <span>{ann.markSymbol}</span>
                  <span>毛氏{ann.penLabel}</span>
                </span>
                <span
                  className="font-ui-sans text-[11px]"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {ann.datePlace}
                </span>
              </div>
              <p
                className="font-brush-note text-[17px] leading-[1.85]"
                style={{ color: "var(--ink-primary)" }}
              >
                {ann.text}
              </p>
              <div className="mt-4 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onJumpToChapter(ann.relatedChapterId);
                    onClose();
                  }}
                  className="font-ui-sans inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
                  style={{ color: penAccent.color }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>见小说正文 · {ann.relatedChapterLabel}</span>
                </button>
              </div>
            </div>
          ) : (
            <div
              className="mt-5 rounded-sm border border-dashed px-4 py-3.5 font-ui-sans text-xs leading-relaxed"
              style={{
                borderColor: "var(--rule-strong)",
                color: "var(--ink-muted)",
              }}
            >
              此条原册页边未留长段文字眉批，仅存翻阅铅笔点画痕迹；一九五七年春随《丙戌异本·九十九条》一字未删公开印行。
            </div>
          )}
        </div>

        {/* Footer navigation */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3.5 sm:px-7"
          style={{
            borderColor: "var(--rule-subtle)",
            backgroundColor: "var(--bg-card)",
          }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={entry.id <= 1}
              onClick={() => onSelectEntry(entry.id - 1)}
              className="font-ui-sans inline-flex cursor-pointer items-center gap-1 rounded-sm border px-3 py-1.5 text-xs transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
              style={{
                borderColor: "var(--rule-strong)",
                color: "var(--ink-primary)",
              }}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>上一条</span>
            </button>
            <button
              type="button"
              disabled={entry.id >= 99}
              onClick={() => onSelectEntry(entry.id + 1)}
              className="font-ui-sans inline-flex cursor-pointer items-center gap-1 rounded-sm border px-3 py-1.5 text-xs transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
              style={{
                borderColor: "var(--rule-strong)",
                color: "var(--ink-primary)",
              }}
            >
              <span>下一条</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenInCodex(entry.id);
              onClose();
            }}
            className="font-ui-sans inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--vermilion)",
              color: "#faf6ee",
            }}
          >
            <ScrollText className="h-3.5 w-3.5" />
            <span>在九十九条全本中检阅</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

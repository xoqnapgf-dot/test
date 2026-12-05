import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ScrollText,
  GitBranch,
  SlidersHorizontal,
  ArrowUp,
  Sun,
  Sunset,
  Moon,
} from "lucide-react";
import { BookHero } from "./components/BookHero";
import { NovelReader, FontScale, LineDensity } from "./components/NovelReader";
import { AnnotatedCodex } from "./components/AnnotatedCodex";
import { WorldlineAtlas } from "./components/WorldlineAtlas";
import { YuluDrawer } from "./components/YuluDrawer";
import { NOVEL_CHAPTERS, TOTAL_NOVEL_CHARS } from "./data/chapters";
import { safeGetStorage, safeSetStorage } from "./utils/storage";

type ActiveView = "novel" | "codex" | "worldline";
type PaperTheme = "malan" | "bamboo" | "lamp";

export function App() {
  const [view, setView] = useState<ActiveView>("novel");
  const [paper, setPaper] = useState<PaperTheme>(() => {
    const saved = safeGetStorage("qyz_paper");
    return saved === "bamboo" || saved === "lamp" ? saved : "malan";
  });
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    const saved = safeGetStorage("qyz_font");
    return saved === "sm" || saved === "lg" || saved === "xl" ? saved : "md";
  });
  const [lineDensity, setLineDensity] = useState<LineDensity>(() => {
    const saved = safeGetStorage("qyz_line");
    return saved === "normal" ? "normal" : "relaxed";
  });
  const [showCites, setShowCites] = useState<boolean>(() => {
    return safeGetStorage("qyz_cites") !== "0";
  });
  const [activeChapterId, setActiveChapterId] = useState<string>(() => {
    const saved = safeGetStorage("qyz_chapter");
    return NOVEL_CHAPTERS.some((c) => c.id === saved) ? saved! : "ch1";
  });
  const [continuousMode, setContinuousMode] = useState<boolean>(false);
  const [tocOpen, setTocOpen] = useState<boolean>(true);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  // Slide-over drawer state for inline 语录集 citations
  const [drawerEntryId, setDrawerEntryId] = useState<number | null>(null);
  // Focused entry when jumping to full 99-entry Codex
  const [codexFocusId, setCodexFocusId] = useState<number | null>(null);

  // Scroll progress & back-to-top
  const [progress, setProgress] = useState<number>(0);
  const [showBackTop, setShowBackTop] = useState<boolean>(false);
  const settingsRef = useRef<HTMLDivElement | null>(null);

  // Apply paper theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-paper", paper);
    safeSetStorage("qyz_paper", paper);
  }, [paper]);

  useEffect(() => {
    safeSetStorage("qyz_font", fontScale);
  }, [fontScale]);

  useEffect(() => {
    safeSetStorage("qyz_line", lineDensity);
  }, [lineDensity]);

  useEffect(() => {
    safeSetStorage("qyz_cites", showCites ? "1" : "0");
  }, [showCites]);

  useEffect(() => {
    safeSetStorage("qyz_chapter", activeChapterId);
  }, [activeChapterId]);

  // Close settings popover on outside click or Escape
  useEffect(() => {
    if (!settingsOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(e.target as Node)
      ) {
        setSettingsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSettingsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [settingsOpen]);

  // Smooth RAF-throttled reading progress listener
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const pct =
          docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        setProgress(pct);
        setShowBackTop(scrollTop > 1200);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [view, activeChapterId, continuousMode]);

  const scrollToReader = useCallback((chapterId?: string) => {
    window.requestAnimationFrame(() => {
      if (chapterId) {
        const chEl = document.getElementById(`chapter-${chapterId}`);
        if (chEl) {
          chEl.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
      }
      const anchor = document.getElementById("reader-anchor");
      if (anchor) {
        anchor.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }, []);

  const handleSelectChapter = useCallback(
    (chapterId: string, shouldScroll = true) => {
      setActiveChapterId(chapterId);
      setView("novel");
      if (shouldScroll) {
        if (continuousMode) {
          scrollToReader(chapterId);
        } else {
          window.requestAnimationFrame(() => {
            const anchor = document.getElementById("reader-anchor");
            if (anchor) {
              const y =
                anchor.getBoundingClientRect().top + window.scrollY - 56;
              window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
            }
          });
        }
      }
    },
    [continuousMode, scrollToReader]
  );

  const handleJumpToChapterFromOutside = useCallback((chapterId: string) => {
    setContinuousMode(false);
    setActiveChapterId(chapterId);
    setView("novel");
    window.requestAnimationFrame(() => {
      const anchor = document.getElementById("reader-anchor");
      if (anchor) {
        const y = anchor.getBoundingClientRect().top + window.scrollY - 56;
        window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    });
  }, []);

  const handleOpenInCodex = useCallback((entryId: number) => {
    setCodexFocusId(entryId);
    setView("codex");
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const switchView = useCallback((next: ActiveView) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const savedChapterIndex = Math.max(
    0,
    NOVEL_CHAPTERS.findIndex((c) => c.id === activeChapterId)
  );

  const navItems: { id: ActiveView; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    {
      id: "novel",
      label: "小说正文",
      shortLabel: "正文",
      icon: <BookOpen className="h-3.5 w-3.5" />,
    },
    {
      id: "codex",
      label: "秘本批注",
      shortLabel: "秘本",
      icon: <ScrollText className="h-3.5 w-3.5" />,
    },
    {
      id: "worldline",
      label: "世界线谱",
      shortLabel: "推演",
      icon: <GitBranch className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col paper-surface"
      style={{ backgroundColor: "var(--bg-page)", color: "var(--ink-body)" }}
    >
      {/* Sticky editorial header */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor: "var(--bg-nav)",
          borderColor: "var(--rule-subtle)",
        }}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-8 lg:px-12">
          {/* Book masthead */}
          <button
            type="button"
            onClick={() => {
              setView("novel");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex cursor-pointer items-center gap-2.5 shrink-0 text-left"
          >
            <span className="cinnabar-seal font-ui-sans px-1.5 py-0.5 text-[10px] font-bold">
              丙戌
            </span>
            <span
              className="font-serif-book text-lg font-bold tracking-[0.1em]"
              style={{ color: "var(--ink-primary)" }}
            >
              墙与砖
            </span>
            <span
              className="hidden md:inline font-ui-sans text-xs"
              style={{ color: "var(--ink-muted)" }}
            >
              · 1945—1984
            </span>
          </button>

          {/* Primary navigation + Typography popover */}
          <div className="flex items-center gap-1 sm:gap-2">
            <nav aria-label="主栏目导航" className="flex items-center gap-0.5 sm:gap-1">
              {navItems.map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchView(item.id)}
                    className="font-ui-sans inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs sm:px-3 sm:text-[13px] transition-colors"
                    style={{
                      backgroundColor: active
                        ? "var(--vermilion-soft)"
                        : "transparent",
                      color: active
                        ? "var(--vermilion)"
                        : "var(--ink-secondary)",
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <span className="hidden sm:inline-flex">{item.icon}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="sm:hidden">{item.shortLabel}</span>
                  </button>
                );
              })}
            </nav>

            <div
              className="mx-0.5 h-4 w-px sm:mx-1"
              style={{ backgroundColor: "var(--rule-subtle)" }}
            />

            {/* Typography & paper theme popover */}
            <div ref={settingsRef} className="relative">
              <button
                type="button"
                onClick={() => setSettingsOpen((v) => !v)}
                className="font-ui-sans inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs transition-colors"
                style={{
                  borderColor: settingsOpen
                    ? "var(--vermilion)"
                    : "var(--rule-strong)",
                  backgroundColor: "var(--bg-card)",
                  color: "var(--ink-primary)",
                }}
                aria-expanded={settingsOpen}
                aria-label="阅读版式与纸张设置"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">版式</span>
              </button>

              {settingsOpen && (
                <div
                  className="absolute right-0 mt-2 w-72 rounded-sm border p-4 z-50 animate-gentle-in"
                  style={{
                    borderColor: "var(--rule-strong)",
                    backgroundColor: "var(--bg-elevated)",
                    boxShadow: "var(--shadow-soft)",
                  }}
                >
                  {/* Paper theme */}
                  <div className="mb-4">
                    <div
                      className="mb-2 font-ui-sans text-[11px] font-semibold tracking-wider"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      纸色与灯火
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: "malan",
                            label: "马兰昼",
                            swatch: "#f4efe4",
                            text: "#1c1814",
                            icon: <Sun className="h-3 w-3" />,
                          },
                          {
                            id: "bamboo",
                            label: "竹宣昏",
                            swatch: "#eadfc8",
                            text: "#211a12",
                            icon: <Sunset className="h-3 w-3" />,
                          },
                          {
                            id: "lamp",
                            label: "油灯夜",
                            swatch: "#1b1713",
                            text: "#ede3d1",
                            icon: <Moon className="h-3 w-3" />,
                          },
                        ] as const
                      ).map((opt) => {
                        const active = paper === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPaper(opt.id)}
                            className="font-ui-sans flex cursor-pointer items-center justify-center gap-1 rounded-sm border py-2 text-xs font-medium transition-all"
                            style={{
                              backgroundColor: opt.swatch,
                              color: opt.text,
                              borderColor: active
                                ? "var(--vermilion)"
                                : "var(--rule-strong)",
                              boxShadow: active
                                ? "0 0 0 1.5px var(--vermilion)"
                                : "none",
                            }}
                          >
                            {opt.icon}
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Font size */}
                  <div className="mb-4">
                    <div
                      className="mb-2 font-ui-sans text-[11px] font-semibold tracking-wider"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      正文字号
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(
                        [
                          { id: "sm", label: "小" },
                          { id: "md", label: "适" },
                          { id: "lg", label: "朗" },
                          { id: "xl", label: "宏" },
                        ] as const
                      ).map((sz) => {
                        const active = fontScale === sz.id;
                        return (
                          <button
                            key={sz.id}
                            type="button"
                            onClick={() => setFontScale(sz.id)}
                            className="font-serif-book cursor-pointer rounded-sm border py-1.5 text-xs font-bold transition-colors"
                            style={{
                              borderColor: active
                                ? "var(--vermilion)"
                                : "var(--rule-subtle)",
                              backgroundColor: active
                                ? "var(--vermilion)"
                                : "var(--bg-card)",
                              color: active ? "#faf6ee" : "var(--ink-primary)",
                            }}
                          >
                            {sz.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Line spacing & Citation chips */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div
                        className="mb-1.5 font-ui-sans text-[11px] font-semibold tracking-wider"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        行距
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {(
                          [
                            { id: "normal", label: "适中" },
                            { id: "relaxed", label: "疏朗" },
                          ] as const
                        ).map((ld) => {
                          const active = lineDensity === ld.id;
                          return (
                            <button
                              key={ld.id}
                              type="button"
                              onClick={() => setLineDensity(ld.id)}
                              className="font-ui-sans cursor-pointer rounded-sm border py-1 text-[11px]"
                              style={{
                                borderColor: active
                                  ? "var(--vermilion)"
                                  : "var(--rule-subtle)",
                                backgroundColor: active
                                  ? "var(--vermilion-soft)"
                                  : "var(--bg-card)",
                                color: active
                                  ? "var(--vermilion)"
                                  : "var(--ink-secondary)",
                              }}
                            >
                              {ld.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div
                        className="mb-1.5 font-ui-sans text-[11px] font-semibold tracking-wider"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        文中笺标
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {[
                          { val: true, label: "显示" },
                          { val: false, label: "纯净" },
                        ].map((opt) => {
                          const active = showCites === opt.val;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => setShowCites(opt.val)}
                              className="font-ui-sans cursor-pointer rounded-sm border py-1 text-[11px]"
                              style={{
                                borderColor: active
                                  ? "var(--vermilion)"
                                  : "var(--rule-subtle)",
                                backgroundColor: active
                                  ? "var(--vermilion-soft)"
                                  : "var(--bg-card)",
                                color: active
                                  ? "var(--vermilion)"
                                  : "var(--ink-secondary)",
                              }}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hairline cinnabar reading progress bar */}
        <div
          className="h-[2px] w-full"
          style={{ backgroundColor: "transparent" }}
        >
          <div
            className="h-full transition-[width] duration-100 ease-out"
            style={{
              width: `${progress}%`,
              backgroundColor: "var(--vermilion)",
            }}
          />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {view === "novel" && (
          <>
            <BookHero
              savedChapterIndex={savedChapterIndex}
              onStartReading={() => scrollToReader()}
              onOpenCodex={() => switchView("codex")}
              onOpenWorldline={() => switchView("worldline")}
            />
            <NovelReader
              activeChapterId={activeChapterId}
              onSelectChapter={handleSelectChapter}
              continuousMode={continuousMode}
              onToggleContinuous={() => setContinuousMode((v) => !v)}
              tocOpen={tocOpen}
              onToggleToc={() => setTocOpen((v) => !v)}
              showCites={showCites}
              fontScale={fontScale}
              lineDensity={lineDensity}
              onOpenYulu={(id) => setDrawerEntryId(id)}
            />
          </>
        )}

        {view === "codex" && (
          <AnnotatedCodex
            focusedEntryId={codexFocusId}
            onClearFocus={() => setCodexFocusId(null)}
            onJumpToChapter={handleJumpToChapterFromOutside}
          />
        )}

        {view === "worldline" && (
          <WorldlineAtlas
            onJumpToChapter={handleJumpToChapterFromOutside}
            onOpenYulu={(id) => setDrawerEntryId(id)}
          />
        )}
      </main>

      {/* Literary book colophon footer */}
      <footer
        className="mt-12 border-t"
        style={{
          borderColor: "var(--rule-subtle)",
          backgroundColor: "var(--bg-card)",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="font-serif-book text-base font-bold tracking-[0.08em]"
                style={{ color: "var(--ink-primary)" }}
              >
                《墙与砖 —— 丙戌柳树店秘本与另一种时间》
              </span>
            </div>
            <p
              className="mt-1.5 font-ui-sans text-xs leading-relaxed"
              style={{ color: "var(--ink-muted)" }}
            >
              架空历史推演中篇小说 · 正文七章 {TOTAL_NOVEL_CHARS.toLocaleString()} 字 · 附《语录集》九十九条完整原文及毛氏批语三十四则
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-ui-sans text-xs">
            <button
              type="button"
              onClick={() => {
                setView("novel");
                scrollToReader();
              }}
              className="cursor-pointer hover:underline"
              style={{ color: "var(--ink-secondary)" }}
            >
              小说正文
            </button>
            <span style={{ color: "var(--rule-strong)" }}>·</span>
            <button
              type="button"
              onClick={() => switchView("codex")}
              className="cursor-pointer hover:underline"
              style={{ color: "var(--ink-secondary)" }}
            >
              九十九条批注全本
            </button>
            <span style={{ color: "var(--rule-strong)" }}>·</span>
            <button
              type="button"
              onClick={() => switchView("worldline")}
              className="cursor-pointer hover:underline"
              style={{ color: "var(--ink-secondary)" }}
            >
              丙戌世界线分岔谱
            </button>
          </div>
        </div>
      </footer>

      {/* Floating back-to-top button */}
      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-4 right-3.5 sm:bottom-6 sm:right-6 z-30 flex h-9 w-9 sm:h-10 sm:w-10 cursor-pointer items-center justify-center rounded-sm border opacity-85 hover:opacity-100 transition-all hover:-translate-y-0.5"
          style={{
            borderColor: "var(--rule-strong)",
            backgroundColor: "var(--bg-elevated)",
            color: "var(--ink-primary)",
            boxShadow: "var(--shadow-soft)",
          }}
          aria-label="回到卷首"
          title="回到卷首"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Slide-over original text & marginalia drawer */}
      <YuluDrawer
        entryId={drawerEntryId}
        onClose={() => setDrawerEntryId(null)}
        onSelectEntry={(id) => setDrawerEntryId(id)}
        onOpenInCodex={handleOpenInCodex}
        onJumpToChapter={handleJumpToChapterFromOutside}
      />
    </div>
  );
}

export default App;

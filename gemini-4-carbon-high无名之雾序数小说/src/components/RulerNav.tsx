import React, { useEffect, useState } from "react";
import { FishtailMark } from "./BookOrnaments";
import { ReadingMode, useReading } from "./ReadingHelpers";

export interface ChapterMeta {
  id: string;
  mark: string;
  title: string;
  subtitle: string;
  /** True once past the Church-Kleene mist boundary on the physical ruler. */
  inMist?: boolean;
  /** True when the section itself renders on a dark pine-soot rubbing surface. */
  isDark?: boolean;
}

export const CHAPTERS: ChapterMeta[] = [
  { id: "prologue", mark: "序", title: "旧拓", subtitle: "自吻碑前的停步" },
  { id: "ch1", mark: "一", title: "换墨", subtitle: "青金墨与不跳步的回音" },
  { id: "ch2", mark: "二", title: "自吞之盘", subtitle: "外环追上自己的圆心" },
  { id: "ch3", mark: "三", title: "长匣万枝", subtitle: "多环、枯枝与万槽碑" },
  { id: "ch4", mark: "四", title: "借云投影", subtitle: "天外悬钟与折影漏斗", isDark: true },
  { id: "ch5", mark: "五", title: "群钟借山", subtitle: "列钟倒灌，礁石未飞" },
  { id: "ch6", mark: "六", title: "白雾伪梯", subtitle: "有字路标的尽头", inMist: true },
  { id: "epilogue", mark: "跋", title: "崖是一道坡", subtitle: "竹筐、落叶与门楣", inMist: true },
  { id: "appendix", mark: "录", title: "考工总刻", subtitle: "全卷对照与一字一义", inMist: true },
];

const MODE_OPTIONS: { value: ReadingMode; label: string; desc: string }[] = [
  { value: "plain", label: "素卷", desc: "纯白话故事，公式收匣" },
  { value: "glossed", label: "夹注", desc: "随文附简明名签与记号" },
  { value: "full", label: "全尺", desc: "展开各折严格定义与反例" },
];

export const RulerNav: React.FC = () => {
  const { mode, setMode, largeText, setLargeText } = useReading();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("prologue");
  const [darkHeader, setDarkHeader] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const updateScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0);

      const probeY = Math.min(window.innerHeight * 0.32, 260);
      let current = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = ch.id;
        }
      }
      setActiveId(current);

      const heroEl = document.getElementById("hero");
      const ch4El = document.getElementById("ch4");
      const inHero = heroEl ? heroEl.getBoundingClientRect().bottom > 58 : false;
      const inCh4 = ch4El
        ? ch4El.getBoundingClientRect().top <= 60 && ch4El.getBoundingClientRect().bottom > 58
        : false;
      setDarkHeader(inHero || inCh4);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const jumpTo = (id: string) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.location.protocol !== "file:") {
        window.history.replaceState(null, "", `#${id}`);
      }
    }
  };

  const activeChapter = CHAPTERS.find((c) => c.id === activeId) ?? CHAPTERS[0];

  return (
    <>
      {/* Slim adaptive woodblock book-header bar */}
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b backdrop-blur-md transition-colors duration-300 ${
          darkHeader
            ? "border-[#463c30]/90 bg-[#181613]/88 text-[#f1e9da]"
            : "border-[#cabfa9]/90 bg-[#f4efe4]/92 text-[#1d1b17]"
        }`}
      >
        <div className="mx-auto flex h-13 max-w-[78rem] items-center justify-between gap-2 px-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => jumpTo("hero")}
            className="flex min-w-0 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left text-inherit"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center border border-[#c8a362]/70 bg-[#a63826] text-[0.75rem] font-bold text-[#faf6ed]"
            >
              雾
            </span>
            <span className="truncate text-[0.95rem] font-bold tracking-[0.14em]">
              无名之雾
            </span>
            <span
              className={`hidden truncate text-[0.8rem] tracking-[0.06em] md:inline ${
                darkHeader ? "text-[#b8ae9c]" : "text-[#635b4e]"
              }`}
            >
              · {activeChapter.mark}「{activeChapter.title}」
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Three-mode reading switch styled as woodblock slip tabs */}
            <div
              role="group"
              aria-label="阅读注记深度"
              className={`flex items-center border p-0.5 text-[0.78rem] transition-colors duration-300 sm:text-[0.8rem] ${
                darkHeader
                  ? "border-[#4c4032] bg-[#12100d]/85"
                  : "border-[#c4b69d] bg-[#e9e0ce]/95"
              }`}
            >
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMode(opt.value)}
                    className={`cursor-pointer border-0 px-2 py-1 leading-none transition-colors sm:px-2.5 ${
                      active
                        ? "bg-[#a63826] font-bold text-[#faf6ed]"
                        : darkHeader
                          ? "bg-transparent text-[#cfc7b7] hover:text-white"
                          : "bg-transparent text-[#4b453b] hover:text-[#1d1b17]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Open ruler contents drawer */}
            <button
              type="button"
              aria-expanded={drawerOpen}
              aria-controls="ruler-drawer"
              onClick={() => setDrawerOpen(true)}
              className={`flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-[0.8rem] leading-none tracking-[0.08em] transition-colors sm:px-3 ${
                darkHeader
                  ? "border-[#5a4c39] bg-[#211e1a]/70 text-[#f1e9da] hover:border-[#c8a362]"
                  : "border-[#baa98c] bg-[#faf6ed]/80 text-[#1d1b17] hover:border-[#876429]"
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M2 3H12M2 7H9.5M2 11H11"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="square"
                />
              </svg>
              <span>尺目</span>
            </button>
          </div>
        </div>

        {/* Hairline brass reading rule along bottom of top bar; fades past 78% like the mist */}
        <div className="h-[2px] w-full bg-transparent">
          <div
            className="h-full transition-[width] duration-150 ease-out"
            style={{
              width: `${(progress * 100).toFixed(2)}%`,
              background:
                "linear-gradient(90deg, #876429 0%, #a63826 72%, rgba(166,56,38,0.25) 100%)",
            }}
          />
        </div>
      </header>

      {/* Signature Desktop Right-Edge Vernier Monument Ruler */}
      <nav
        aria-label="游标碑尺快速跳转"
        className="fixed top-1/2 right-2.5 z-30 hidden -translate-y-1/2 xl:flex xl:flex-col xl:items-center"
      >
        <div
          className={`relative flex flex-col items-end py-3 ${
            darkHeader ? "text-[#b8ae9c]" : "text-[#635b4e]"
          }`}
        >
          {/* Solid engraved line stopping at the white mist */}
          <div
            aria-hidden="true"
            className="absolute top-4 right-[9px] w-[1px]"
            style={{
              height: "62%",
              backgroundColor: darkHeader ? "rgba(200,163,98,0.48)" : "rgba(135,100,41,0.48)",
            }}
          />
          {/* Dotted vanishing mist extension */}
          <div
            aria-hidden="true"
            className="absolute right-[9px] bottom-4 w-[1px]"
            style={{
              height: "30%",
              backgroundImage: darkHeader
                ? "repeating-linear-gradient(to bottom, rgba(200,163,98,0.42) 0 2px, transparent 2px 6px)"
                : "repeating-linear-gradient(to bottom, rgba(92,85,73,0.4) 0 2px, transparent 2px 6px)",
              maskImage: "linear-gradient(to bottom, black 20%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 20%, transparent 100%)",
            }}
          />

          {CHAPTERS.map((ch) => {
            const isActive = ch.id === activeId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpTo(ch.id)}
                title={`${ch.mark} · ${ch.title} — ${ch.subtitle}`}
                aria-current={isActive ? "location" : undefined}
                className="group relative my-[7px] flex cursor-pointer items-center gap-2 border-0 bg-transparent py-0.5 pr-0 pl-2"
              >
                <span
                  className={`pointer-events-none whitespace-nowrap border px-2 py-0.5 text-[0.76rem] tracking-[0.06em] transition-opacity ${
                    isActive
                      ? darkHeader
                        ? "border-[#5c4d35] bg-[#26211b]/95 font-bold text-[#f4ede0] opacity-100"
                        : "border-[#c6b79c] bg-[#ebe2cf]/95 font-bold text-[#1d1b17] opacity-100"
                      : darkHeader
                        ? "border-[#463c30] bg-[#1f1c18]/92 text-[#d4ccb9] opacity-0 group-hover:opacity-100"
                        : "border-[#d1c5ae] bg-[#f4efe4]/95 text-[#3e3930] opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {ch.mark}·{ch.title}
                </span>
                <span className="flex h-[18px] w-[18px] items-center justify-center">
                  {isActive ? (
                    <span
                      className="block h-2.5 w-2.5 rotate-45 border border-[#faf6ed] bg-[#a63826]"
                      style={{ boxShadow: "0 0 0 1px #876429" }}
                    />
                  ) : ch.inMist ? (
                    <span
                      className={`block h-1.5 w-1.5 rounded-full border ${
                        darkHeader
                          ? "border-[#b8ae9c]/65 bg-transparent"
                          : "border-[#6e6658]/65 bg-transparent"
                      }`}
                    />
                  ) : (
                    <span
                      className={`block h-[1.5px] w-2.5 transition-all group-hover:w-3.5 ${
                        darkHeader ? "bg-[#c8a362]/80" : "bg-[#876429]/80"
                      }`}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Slide-over Archive Contents Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#14120f]/60 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            id="ruler-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="刻碑尺目与阅读调节"
            className="flex h-full w-full max-w-[23rem] flex-col border-l-2 border-[#967843] bg-[#f4efe4] text-[#1d1b17] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#cfc3ac] bg-[#ebe3d1] px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[0.76rem] font-bold tracking-[0.22em] text-[#7a5820]">
                    刻碑尺目
                  </span>
                  <FishtailMark className="text-[#a89470]" />
                </div>
                <p className="mt-0.5 text-[1.08rem] font-bold tracking-[0.1em]">无名之雾</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="cursor-pointer border border-[#b9ab92] bg-[#faf6ed] px-3 py-1.5 text-[0.82rem] text-[#3a362e] hover:border-[#876429] hover:text-[#1d1b17]"
              >
                合卷
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-3.5">
              <p className="mb-2 text-[0.78rem] font-bold tracking-[0.14em] text-[#6d6456]">
                实刻段 · 仍有有字路标
              </p>
              <ol className="m-0 list-none space-y-0.5 border-l border-[#b4a487] p-0 pl-3.5">
                {CHAPTERS.filter((c) => !c.inMist).map((ch) => {
                  const isActive = ch.id === activeId;
                  return (
                    <li key={ch.id} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute top-2.5 -left-[18.5px] block h-2 w-2 rotate-45 ${
                          isActive ? "bg-[#a63826]" : "bg-[#b4a487]"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => jumpTo(ch.id)}
                        className={`w-full cursor-pointer border-0 px-2.5 py-1.5 text-left transition-colors ${
                          isActive
                            ? "bg-[#e5dcc8] text-[#1d1b17]"
                            : "bg-transparent text-[#3a362e] hover:bg-[#ece4d3]"
                        }`}
                      >
                        <span className="flex items-baseline gap-2">
                          <span className="text-[0.82rem] font-bold text-[#922e1e]">
                            {ch.mark}
                          </span>
                          <span className="text-[0.94rem] font-bold tracking-[0.04em]">
                            {ch.title}
                          </span>
                        </span>
                        <span className="block pl-5 text-[0.79rem] text-[#635b4e]">
                          {ch.subtitle}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <p className="mt-3.5 mb-2 text-[0.78rem] font-bold tracking-[0.14em] text-[#496269]">
                雾线处 · 刻刀止步
              </p>
              <ol className="m-0 list-none space-y-0.5 border-l border-dashed border-[#81959b] p-0 pl-3.5">
                {CHAPTERS.filter((c) => c.inMist).map((ch) => {
                  const isActive = ch.id === activeId;
                  return (
                    <li key={ch.id} className="relative">
                      <span
                        aria-hidden="true"
                        className={`absolute top-2.5 -left-[18px] block h-2 w-2 rounded-full border ${
                          isActive
                            ? "border-[#a63826] bg-[#a63826]"
                            : "border-[#768a90] bg-[#f4efe4]"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => jumpTo(ch.id)}
                        className={`w-full cursor-pointer border-0 px-2.5 py-1.5 text-left transition-colors ${
                          isActive
                            ? "bg-[#e1e8e6] text-[#1d1b17]"
                            : "bg-transparent text-[#3a362e] hover:bg-[#e8eeec]"
                        }`}
                      >
                        <span className="flex items-baseline gap-2">
                          <span className="text-[0.82rem] font-bold text-[#285360]">
                            {ch.mark}
                          </span>
                          <span className="text-[0.94rem] font-bold tracking-[0.04em]">
                            {ch.title}
                          </span>
                        </span>
                        <span className="block pl-5 text-[0.79rem] text-[#5c6562]">
                          {ch.subtitle}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="space-y-3 border-t border-[#cfc3ac] bg-[#ebe3d1] px-5 py-3.5">
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <span className="text-[0.8rem] font-bold text-[#494339]">注记深度</span>
                  <span className="text-[0.78rem] text-[#665e51]">
                    {MODE_OPTIONS.find((m) => m.value === mode)?.desc}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 border border-[#c2b49b] bg-[#faf6ed] p-0.5 text-[0.82rem]">
                  {MODE_OPTIONS.map((opt) => {
                    const active = mode === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setMode(opt.value)}
                        className={`cursor-pointer border-0 py-1.5 transition-colors ${
                          active
                            ? "bg-[#a63826] font-bold text-[#faf6ed]"
                            : "bg-transparent text-[#4b453b] hover:text-[#1d1b17]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[0.82rem] font-bold text-[#494339]">正文字幅</span>
                <div className="flex border border-[#c2b49b] bg-[#faf6ed] p-0.5 text-[0.8rem]">
                  <button
                    type="button"
                    aria-pressed={!largeText}
                    onClick={() => setLargeText(false)}
                    className={`cursor-pointer border-0 px-3 py-1 ${
                      !largeText ? "bg-[#285360] font-bold text-[#faf6ed]" : "bg-transparent text-[#4b453b]"
                    }`}
                  >
                    标准
                  </button>
                  <button
                    type="button"
                    aria-pressed={largeText}
                    onClick={() => setLargeText(true)}
                    className={`cursor-pointer border-0 px-3 py-1 ${
                      largeText ? "bg-[#285360] font-bold text-[#faf6ed]" : "bg-transparent text-[#4b453b]"
                    }`}
                  >
                    舒朗大字
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

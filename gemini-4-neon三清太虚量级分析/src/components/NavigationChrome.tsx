import { useEffect } from "react";
import { NAV_SECTIONS, type ReadingMode } from "../data/cosmologyData";
import { CloseIcon, ScrollMenuIcon } from "./Icons";

interface NavChromeProps {
  activeId: string;
  progress: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  mode: ReadingMode;
  setMode: (mode: ReadingMode) => void;
  calmMode: boolean;
  setCalmMode: (calm: boolean) => void;
}

const MODE_LABELS: { id: ReadingMode; label: string; desc: string }[] = [
  { id: "plain", label: "素读", desc: "收敛高阶符号" },
  { id: "balanced", label: "全评", desc: "图文公式均衡" },
  { id: "formal", label: "硬核", desc: "展开定理细节" },
];

export function NavigationChrome({
  activeId,
  progress,
  drawerOpen,
  setDrawerOpen,
  mode,
  setMode,
  calmMode,
  setCalmMode,
}: NavChromeProps) {
  const currentSec = NAV_SECTIONS.find((s) => s.id === activeId) ?? NAV_SECTIONS[0];

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, setDrawerOpen]);

  const jumpTo = (id: string) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: calmMode ? "auto" : "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <>
      {/* 顶部极简「玉简卷眉」固定条（高 52px，不挡正文） */}
      <header className="fixed top-0 left-0 right-0 z-40 h-[52px] bg-[#f3efe4]/94 backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-5 flex items-center justify-between gap-2">
          {/* 左：经目按钮 + 当前章节指示 */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[var(--rule-strong)] bg-[var(--paper-soft)] hover:border-[var(--ink)] text-[var(--ink)] font-ui text-xs font-semibold cursor-pointer shrink-0 transition-colors"
              aria-label="打开全卷经目目录"
              aria-expanded={drawerOpen}
            >
              <ScrollMenuIcon size={15} />
              <span>经目</span>
            </button>
            <a
              href="#sec-hero"
              className="hidden sm:inline font-editorial font-bold text-sm text-[var(--ink)] hover:text-[var(--cinnabar)] transition-colors shrink-0"
            >
              三清境 · 鉴评录
            </a>
            <span className="hidden sm:inline text-[var(--rule-strong)]" aria-hidden="true">
              /
            </span>
            <span className="font-ui text-xs text-[var(--ink-secondary)] truncate">
              <strong style={{ color: currentSec.accent }}>{currentSec.num}</strong>{" "}
              {currentSec.shortTitle}
            </span>
          </div>

          {/* 右：阅览深度模式 + 静观开关 */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="flex border border-[var(--rule-strong)] bg-[var(--paper-soft)]"
              role="group"
              aria-label="阅览深度切换"
            >
              {MODE_LABELS.map((m) => {
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    title={m.desc}
                    aria-pressed={active}
                    className={`px-2 sm:px-2.5 py-1 font-ui text-xs cursor-pointer transition-colors border-r last:border-r-0 border-[var(--rule)] ${
                      active
                        ? "bg-[var(--ink)] text-[#faf7f0] font-semibold"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--paper)]"
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setCalmMode(!calmMode)}
              aria-pressed={calmMode}
              title={calmMode ? "当前：静观模式（已关闭动效）" : "切换为静观模式（关闭动效）"}
              className={`hidden md:inline-flex items-center px-2.5 py-1 font-ui text-xs border cursor-pointer transition-colors ${
                calmMode
                  ? "bg-[var(--zizai-soft)] border-[var(--zizai)] text-[var(--zizai)] font-semibold"
                  : "bg-[var(--paper-soft)] border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:border-[var(--ink)]"
              }`}
            >
              {calmMode ? "静观·开" : "动效"}
            </button>
          </div>
        </div>

        {/* 顶部极细滚动进度丝线 */}
        <div
          className="absolute bottom-0 left-0 h-[2px] transition-all duration-150"
          style={{
            width: `${Math.round(progress * 100)}%`,
            background: "linear-gradient(90deg, #27586c 0%, #1b6052 50%, #9e2d22 100%)",
          }}
          aria-hidden="true"
        />
      </header>

      {/* 桌面超大屏右侧「天阶引路尺」（仅在 >= 1440px 显示，绝不挤压或遮挡 1280px 以下内容！） */}
      <nav
        aria-label="右侧天阶引路尺"
        className="hidden 2xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-1.5"
      >
        <div className="font-ui text-xs text-[var(--ink-muted)] mb-1 pr-1 tracking-widest">
          天阶
        </div>
        {NAV_SECTIONS.map((sec) => {
          const isAct = sec.id === activeId;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => jumpTo(sec.id)}
              className="group flex items-center gap-2 py-0.5 cursor-pointer"
              aria-current={isAct ? "location" : undefined}
            >
              <span
                className={`font-ui text-xs transition-all px-1.5 py-0.5 ${
                  isAct
                    ? "bg-[var(--ink)] text-[#faf7f0] font-semibold"
                    : "text-[var(--ink-muted)] opacity-75 group-hover:opacity-100 group-hover:text-[var(--ink)]"
                }`}
              >
                {sec.shortTitle}
              </span>
              <span
                className="block transition-all"
                style={{
                  width: isAct ? "18px" : "8px",
                  height: isAct ? "3px" : "1.5px",
                  backgroundColor: isAct ? sec.accent : "var(--rule-strong)",
                }}
              />
            </button>
          );
        })}
      </nav>

      {/* 经目抽屉目录（全宽响应式，一键直达任意一节） */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="全卷经目导航"
        >
          <div
            className="fixed inset-0 bg-[#14171a]/55"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-[300px] sm:w-[340px] max-w-[88vw] h-full bg-[var(--paper-soft)] border-r border-[var(--rule-strong)] shadow-2xl flex flex-col">
            <div className="px-5 py-4 border-b border-[var(--rule)] flex items-center justify-between">
              <div>
                <div className="font-ui text-xs tracking-[0.2em] text-[var(--cinnabar)] font-semibold">
                  全卷经目
                </div>
                <div className="font-editorial font-bold text-lg mt-0.5">
                  三清境 · 鉴评录
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="关闭目录"
                className="p-1.5 border border-[var(--rule)] bg-[var(--paper)] hover:border-[var(--ink)] cursor-pointer"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
              {NAV_SECTIONS.map((sec) => {
                const isAct = sec.id === activeId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpTo(sec.id)}
                    className={`w-full text-left px-3 py-1.5 border transition-colors cursor-pointer flex items-start gap-2.5 ${
                      isAct
                        ? "bg-[var(--ink)] text-[#faf7f0] border-[var(--ink)]"
                        : "bg-transparent border-transparent hover:bg-[var(--paper)] hover:border-[var(--rule)] text-[var(--ink)]"
                    }`}
                  >
                    <span
                      className="font-ui text-xs font-semibold shrink-0 w-12 pt-0.5"
                      style={{ color: isAct ? "#e3c37f" : sec.accent }}
                    >
                      {sec.num}
                    </span>
                    <div className="min-w-0">
                      <div className="font-editorial font-bold text-sm leading-snug">
                        {sec.title}
                      </div>
                      <div
                        className={`font-ui text-xs mt-0.5 ${
                          isAct ? "text-[#cfc9bc]" : "text-[var(--ink-muted)]"
                        }`}
                      >
                        {sec.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 抽屉底部：静观开关（方便手机端触达） */}
            <div className="px-4 py-3 border-t border-[var(--rule)] bg-[var(--paper)] flex items-center justify-between gap-2">
              <span className="font-ui text-xs text-[var(--ink-secondary)]">
                阅读进度：{Math.round(progress * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setCalmMode(!calmMode)}
                className={`px-2.5 py-1 font-ui text-xs border cursor-pointer ${
                  calmMode
                    ? "bg-[var(--zizai)] text-[#faf7f0] border-[var(--zizai)] font-semibold"
                    : "bg-[var(--paper-soft)] text-[var(--ink-secondary)] border-[var(--rule-strong)]"
                }`}
              >
                {calmMode ? "静观模式：已开" : "开启静观模式"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** 宋画立轴高清放大灯箱 */
export function ImageLightbox({
  image,
  onClose,
}: {
  image: { src: string; title: string; caption: string } | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!image) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#121619]/88 flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={image.title}
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl max-h-[92vh] bg-[var(--paper-soft)] border border-[var(--rule-strong)] p-3 sm:p-4 flex flex-col items-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between gap-3 pb-2.5 mb-2.5 border-b border-[var(--rule)]">
          <div>
            <div className="font-editorial font-bold text-base text-[var(--ink)]">
              {image.title}
            </div>
            <div className="font-ui text-xs text-[var(--ink-muted)]">{image.caption}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭大图"
            className="p-1.5 border border-[var(--rule-strong)] bg-[var(--paper)] hover:border-[var(--ink)] cursor-pointer shrink-0"
          >
            <CloseIcon size={16} />
          </button>
        </div>
        <img
          src={image.src}
          alt={image.title}
          className="max-h-[75vh] w-auto object-contain border border-[var(--rule)]"
        />
      </div>
    </div>
  );
}

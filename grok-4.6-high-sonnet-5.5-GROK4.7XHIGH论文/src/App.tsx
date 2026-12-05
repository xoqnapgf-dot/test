import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Article } from "./components/Article";
import { Cover } from "./components/Cover";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { TOC } from "./components/TOC";
import { TopBar } from "./components/TopBar";
import { toc } from "./content/paper";

type Theme = "light" | "dark";

export default function App() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light",
  );
  const [fontScale, setFontScale] = useState(1);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("abstract");
  const [showBar, setShowBar] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const reader = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-app", "1");
    return () => document.documentElement.removeAttribute("data-app");
  }, []);

  /* 主题 */
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("jji-theme", theme);
    } catch {
      /* 隐私模式下忽略 */
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#12100c" : "#e7dfcf");
  }, [theme]);

  /* 字号：缩放根字号，所有 rem 随之缩放 */
  useEffect(() => {
    document.documentElement.style.fontSize = `${16 * fontScale}px`;
  }, [fontScale]);

  /* 滚动：进度、顶栏、目录高亮 */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      setShowBar(y > vh * 0.72);
      setShowTop(y > vh * 1.6);

      const el = reader.current;
      if (el) {
        const top = el.offsetTop;
        const span = el.offsetHeight - vh * 0.6;
        setProgress(span > 0 ? Math.max(0, Math.min(1, (y - top + vh * 0.2) / span)) : 0);
      }

      let cur = toc[0].id;
      for (const t of toc) {
        const n = document.getElementById(t.id);
        if (n && n.getBoundingClientRect().top < 150) cur = t.id;
      }
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* 带 # 锚点进入时定位 */
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.replace("#", ""));
    if (!id) return;
    const t = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    }, 120);
    return () => window.clearTimeout(t);
  }, []);

  /* 目录遮罩：Esc 关闭、锁定滚动 */
  useEffect(() => {
    if (!tocOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTocOpen(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [tocOpen]);

  const jump = useCallback((id: string) => {
    setTocOpen(false);
    window.setTimeout(
      () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }),
      30,
    );
  }, []);

  const currentLabel = toc.find((t) => t.id === active)?.label.replace(/　/g, " ") ?? "";

  return (
    <ErrorBoundary>
    <div className="relative">
      <Cover onStart={() => jump("abstract")} />

      <TopBar
        show={showBar}
        progress={progress}
        current={currentLabel}
        theme={theme}
        onTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        onFont={(d) =>
          setFontScale((s) =>
            d === "reset" ? 1 : Math.min(1.2, Math.max(0.88, +(s + d * 0.06).toFixed(2))),
          )
        }
        onToc={() => setTocOpen(true)}
      />

      {tocOpen && (
        <div
          className="no-print fixed inset-0 z-[60] overflow-y-auto bg-[color-mix(in_srgb,var(--paper)_96%,transparent)] px-8 py-16 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="目录"
        >
          <button
            type="button"
            className="sans mb-8 border-0 bg-transparent text-[12px] tracking-[0.28em] text-[var(--ink-faint)]"
            onClick={() => setTocOpen(false)}
          >
            关闭 ✕
          </button>
          <TOC active={active} onJump={jump} />
        </div>
      )}

      <div
        ref={reader}
        className="mx-auto grid max-w-[1180px] grid-cols-1 gap-0 lg:grid-cols-[210px_minmax(0,1fr)]"
      >
        <aside className="no-print hidden lg:block">
          <div className="sticky top-24 px-6 py-10">
            <TOC active={active} onJump={jump} />
          </div>
        </aside>

        <main className="px-2 pb-16 pt-4 sm:px-6 lg:pr-10">
          <div className="journal-sheet px-5 py-10 sm:px-12 sm:py-14 lg:px-16">
            <Article />
          </div>
        </main>
      </div>

      <button
        type="button"
        aria-label="回到顶部"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`no-print tool-btn fixed bottom-5 right-5 z-40 h-10 w-10 rounded-full bg-[var(--paper)] shadow-lg transition-all duration-300 ${
          showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
    </div>
    </ErrorBoundary>
  );
}

import { useCallback, useEffect, useState } from "react";
import { BookOpen, Compass, Moon, Sun } from "lucide-react";
import { AtlasPage } from "./components/AtlasPage";
import { FoundationsPage } from "./components/FoundationsPage";
import { OrdinalDrawer } from "./components/OrdinalDrawer";
import { ALL_ORDINALS, OrdinalEntry } from "./data/ordinalsData";

type ActivePage = "atlas" | "foundations";
type ThemeMode = "paper" | "ink";

export function App() {
  const [page, setPage] = useState<ActivePage>("atlas");
  const [selectedOrdinal, setSelectedOrdinal] = useState<OrdinalEntry | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [comparatorOpen, setComparatorOpen] = useState(false);
  const [compareLeftId, setCompareLeftId] = useState("ebo");
  const [compareRightId, setCompareRightId] = useState("kpi");
  const [nextCompareSlot, setNextCompareSlot] = useState<"left" | "right">("left");
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem("ordinal-atlas-theme");
      return saved === "ink" ? "ink" : "paper";
    } catch {
      return "paper";
    }
  });

  useEffect(() => {
    if (theme === "ink") {
      document.documentElement.setAttribute("data-theme", "ink");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try {
      localStorage.setItem("ordinal-atlas-theme", theme);
    } catch {
      // ignore storage errors in restricted iframes
    }
  }, [theme]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [page]);

  const switchPage = useCallback((next: ActivePage, targetAnchor?: string) => {
    setPage(next);
    if (targetAnchor) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const el = document.getElementById(targetAnchor);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleInspectById = useCallback((id: string) => {
    const found = ALL_ORDINALS.find((o) => o.id === id);
    if (found) setSelectedOrdinal(found);
  }, []);

  const handlePinToCompare = useCallback(
    (ord: OrdinalEntry) => {
      if (nextCompareSlot === "left") {
        setCompareLeftId(ord.id);
        setNextCompareSlot("right");
      } else {
        setCompareRightId(ord.id);
        setNextCompareSlot("left");
      }
      setComparatorOpen(true);
      setSelectedOrdinal(null);
      if (page !== "atlas") {
        setPage("atlas");
      }
      requestAnimationFrame(() => {
        window.scrollTo({ top: 340, behavior: "smooth" });
      });
    },
    [nextCompareSlot, page]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Persistent Archival Masthead */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            theme === "ink" ? "rgba(15,17,22,0.92)" : "rgba(255,253,248,0.92)",
          borderColor: "var(--rule)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          {/* Brand Emblem */}
          <button
            type="button"
            onClick={() => switchPage("atlas")}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle
                cx="14"
                cy="14"
                r="12.5"
                stroke="var(--accent-primary)"
                strokeWidth="1.2"
              />
              <circle
                cx="14"
                cy="14"
                r="8.2"
                stroke="var(--rule-strong)"
                strokeWidth="1"
                strokeDasharray="2.5 2"
              />
              <path
                d="M14 1.5V6M22.8 5.2L19.8 8.2M26.5 14H22.5M22.8 22.8L20.5 20.5M14 26.5V23.5M6.2 21.8L8.2 19.8"
                stroke="var(--accent-primary)"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <circle cx="14" cy="1.8" r="2" fill="var(--frontier-border)" />
              <circle cx="14" cy="14" r="2.2" fill="var(--accent-primary)" />
            </svg>
            <div className="leading-none">
              <div className="font-serif-editorial text-[15px] sm:text-base font-bold tracking-tight">
                第二数类星图
              </div>
              <div
                className="text-[10px] font-mono-code tracking-widest mt-0.5 hidden sm:block"
                style={{ color: "var(--ink-muted)" }}
              >
                ATLAS OF [ω, ω₁]
              </div>
            </div>
          </button>

          {/* Two Primary Page Navigation Tabs */}
          <nav
            className="inline-flex items-center p-1 rounded-lg border"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--rule)",
            }}
            aria-label="主导航"
          >
            <button
              type="button"
              onClick={() => switchPage("atlas")}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor:
                  page === "atlas" ? "var(--bg-paper)" : "transparent",
                color:
                  page === "atlas" ? "var(--ink-primary)" : "var(--ink-muted)",
                boxShadow:
                  page === "atlas" ? "0 1px 2px rgba(0,0,0,0.08)" : undefined,
              }}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>总排位天梯</span>
              <span className="hidden md:inline font-mono-code text-[11px] opacity-70">
                #01–#{ALL_ORDINALS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => switchPage("foundations")}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor:
                  page === "foundations" ? "var(--bg-paper)" : "transparent",
                color:
                  page === "foundations"
                    ? "var(--ink-primary)"
                    : "var(--ink-muted)",
                boxShadow:
                  page === "foundations"
                    ? "0 1px 2px rgba(0,0,0,0.08)"
                    : undefined,
              }}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>核心定义与概念</span>
              <span className="hidden md:inline font-mono-code text-[11px] opacity-70">
                8 章
              </span>
            </button>
          </nav>

          {/* Theme Switcher */}
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "paper" ? "ink" : "paper"))}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer shrink-0 transition-colors"
            style={{
              backgroundColor: "var(--bg-subtle)",
              border: "1px solid var(--rule)",
              color: "var(--ink-secondary)",
            }}
            aria-label="切换纸面或暗墨主题"
            title={theme === "paper" ? "切换为天文暗墨模式" : "切换为典籍羊皮纸模式"}
          >
            {theme === "paper" ? (
              <>
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">暗墨</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">纸面</span>
              </>
            )}
          </button>
        </div>

        {/* Hairline spectral scroll depth gauge */}
        <div className="h-[2.5px] w-full" style={{ backgroundColor: "transparent" }}>
          <div
            className="h-full transition-[width] duration-75"
            style={{
              width: `${scrollProgress * 100}%`,
              background:
                "linear-gradient(90deg, #3b5978 0%, #0e7474 42%, #b88c3a 66%, #9f1239 82%, #5b43c2 100%)",
            }}
          />
        </div>
      </header>

      {/* Main Page View */}
      <main className="flex-1">
        {page === "atlas" ? (
          <AtlasPage
            theme={theme}
            compareLeftId={compareLeftId}
            compareRightId={compareRightId}
            comparatorOpen={comparatorOpen}
            onSetCompareLeft={setCompareLeftId}
            onSetCompareRight={setCompareRightId}
            onToggleComparator={(open) =>
              setComparatorOpen((prev) => (open === undefined ? !prev : open))
            }
            onPinToCompare={handlePinToCompare}
            onOpenOrdinal={(ord) => setSelectedOrdinal(ord)}
            onGoFoundations={(chapterId) => switchPage("foundations", chapterId)}
          />
        ) : (
          <FoundationsPage
            onInspectOrdinalById={handleInspectById}
            onBackToAtlas={() => switchPage("atlas")}
          />
        )}
      </main>

      {/* Archival Colophon Footer */}
      <footer
        className="border-t py-7 mt-8"
        style={{
          backgroundColor: "var(--bg-subtle)",
          borderColor: "var(--rule)",
          color: "var(--ink-muted)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs leading-6">
          <div>
            <strong className="font-serif-editorial font-semibold" style={{ color: "var(--ink-secondary)" }}>
              第二数类星图 · Atlas of Cantor&apos;s Second Number Class
            </strong>
            <span className="mx-2">·</span>
            <span>严格覆盖 ω 至 ω₁ 单一连续 {ALL_ORDINALS.length} 级总排位与 8 章必修概念（含 2020–2025 前沿文献核注）</span>
          </div>
          <div className="font-mono-code text-[11px]">
            公式渲染：KaTeX · 算术引擎：Exact CNF (&lt; ε₀)
          </div>
        </div>
      </footer>

      {/* Shared Monograph Detail Drawer (accessible from BOTH pages!) */}
      <OrdinalDrawer
        ordinal={selectedOrdinal}
        allOrdinals={ALL_ORDINALS}
        onClose={() => setSelectedOrdinal(null)}
        onSelect={(ord) => setSelectedOrdinal(ord)}
        onPinToCompare={handlePinToCompare}
      />
    </div>
  );
}

export default App;

import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, X, Sun, Moon, Copy, Search, Check, CornerDownLeft, FileText, Printer } from "lucide-react";
import { CHAPTERS, DOC_META as D } from "./data/chapters";
import Registry from "./chapters/Registry";
import Custody from "./chapters/Custody";
import ObjectObs from "./chapters/ObjectObs";
import Behaviour from "./chapters/Behaviour";
import Provenance from "./chapters/Provenance";
import Methods from "./chapters/Methods";
import Event from "./chapters/Event";
import Statements from "./chapters/Statements";
import Decision from "./chapters/Decision";
import Glossary from "./chapters/Glossary";

type Theme = "dark" | "light";
const GROUPS = ["登记与保管", "观测与记录", "判断与控制"] as const;

function readHash(): string {
  const h = window.location.hash.replace(/^#\/?/, "");
  return CHAPTERS.some((c) => c.id === h) ? h : "registry";
}

export default function App() {
  const [chapter, setChapter] = useState<string>(() => (typeof window === "undefined" ? "registry" : readHash()));
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return JSON.parse(localStorage.getItem("ims0944.theme") ?? '"dark"') === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [drawer, setDrawer] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [visited, setVisited] = useState<string[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem("ims0944.visited") ?? "[]");
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  });
  const mainRef = useRef<HTMLElement>(null);

  /* ---------- 主题 ---------- */
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("ims0944.theme", JSON.stringify(theme)); } catch { /* 忽略 */ }
  }, [theme]);

  /* ---------- 已读标记 ---------- */
  useEffect(() => {
    setVisited((v) => {
      if (v.includes(chapter)) return v;
      const nv = [...v, chapter];
      try { localStorage.setItem("ims0944.visited", JSON.stringify(nv)); } catch { /* 忽略 */ }
      return nv;
    });
  }, [chapter]);

  /* ---------- 哈希路由 ---------- */
  useEffect(() => {
    const onHash = () => setChapter(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* ---------- 阅读进度 ---------- */
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [chapter]);

  /* ---------- 滚动显现 ---------- */
  useEffect(() => {
    const root = mainRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-anim]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    els.forEach((el) => {
      el.classList.add("anim");
      io.observe(el);
    });
    return () => io.disconnect();
  }, [chapter]);

  const nav = useCallback((id: string) => {
    window.location.hash = `/${id}`;
    setChapter(id);
    setDrawer(false);
    setPalette(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  /* ---------- 键盘：翻章 + 快速跳转 ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuery("");
        setActiveIdx(0);
        setPalette((p) => !p);
        return;
      }
      if (e.key === "Escape") { setPalette(false); setDrawer(false); return; }
      if (palette || e.target instanceof HTMLInputElement) return;
      const idx = CHAPTERS.findIndex((c) => c.id === chapter);
      if (e.key === "ArrowRight" && idx < CHAPTERS.length - 1) nav(CHAPTERS[idx + 1].id);
      if (e.key === "ArrowLeft" && idx > 0) nav(CHAPTERS[idx - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chapter, nav, palette]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const fireBlackout = useCallback(() => {
    setBlackout(true);
    window.setTimeout(() => setBlackout(false), 4650);
  }, []);

  const idx = CHAPTERS.findIndex((c) => c.id === chapter);
  const meta = CHAPTERS[idx];
  const prev = idx > 0 ? CHAPTERS[idx - 1] : null;
  const next = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

  const copyCitation = async () => {
    const text = `${D.id} / ${meta.title} / v${D.version}`;
    try {
      await navigator.clipboard.writeText(text);
      setToast(`已复制标准引用：${text}`);
    } catch {
      setToast(`剪贴板不可用，请手动复制：${text}`);
    }
  };

  /* ---------- 快速跳转数据 ---------- */
  const q = query.trim().toLowerCase();
  const results = q
    ? CHAPTERS.filter((c) =>
        `${c.num} ${c.short} ${c.title} ${c.en} ${c.keywords} ${c.id}`.toLowerCase().includes(q)
      )
    : CHAPTERS;

  const onPaletteKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx((i) => Math.min(results.length - 1, i + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx((i) => Math.max(0, i - 1)); }
    if (e.key === "Enter" && results[activeIdx]) nav(results[activeIdx].id);
  };

  const body = (() => {
    switch (chapter) {
      case "custody": return <Custody />;
      case "object": return <ObjectObs />;
      case "behaviour": return <Behaviour onBlackout={fireBlackout} />;
      case "provenance": return <Provenance />;
      case "methods": return <Methods />;
      case "event": return <Event />;
      case "statements": return <Statements />;
      case "decision": return <Decision />;
      case "glossary": return <Glossary onNav={nav} />;
      default: return <Registry onNav={nav} />;
    }
  })();

  const sidebarInner = (
    <div className="flex h-full flex-col">
      <button onClick={() => nav("registry")} className="group px-5 pb-4 pt-6 text-left">
        <div className="flex items-center gap-3">
          <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden className="shrink-0">
            <circle cx="20" cy="20" r="18" fill="none" stroke="var(--accent)" strokeWidth="1.2" opacity="0.85" />
            <circle cx="20" cy="20" r="13.5" fill="none" stroke="var(--accent)" strokeWidth="0.6" strokeDasharray="2 3" opacity="0.6" />
            <path d="M13 27 Q19 20 27 12.5 M15.5 24.5 L12.8 23.6 M18 22 L14.8 20.7 M20.6 19.4 L17.6 18 M23.2 16.8 L20.5 15.3" fill="none" stroke="var(--text)" strokeWidth="1.25" strokeLinecap="round" />
          </svg>
          <div>
            <div className="text-[21px] font-extrabold leading-none tracking-[0.06em] text-[var(--text)]">
              IMS<span className="text-[var(--accent)]">.</span>
            </div>
            <div className="microlabel mt-1.5 text-[8.5px]! tracking-[0.2em]!">超自然现象监察研究所</div>
          </div>
        </div>
        <div className="mono mt-4 border-t border-[var(--border)] pt-3 text-[9px] leading-[1.8] tracking-[0.18em] text-[var(--subtle)]">
          项目记录 · {D.id}<br />
          <span className="text-[var(--muted)]">{D.formalName}</span>
        </div>
      </button>

      {/* 快速跳转入口 */}
      <button
        onClick={() => { setQuery(""); setActiveIdx(0); setPalette(true); }}
        className="mx-3 mb-2 flex items-center gap-2.5 rounded-[4px] border border-[var(--border)] bg-[var(--panel)] px-3 py-2 text-[var(--subtle)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
      >
        <Search size={12} />
        <span className="text-[11px]">检索章节…</span>
        <kbd className="key ml-auto">Ctrl K</kbd>
      </button>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="记录章节">
        {GROUPS.map((grp) => (
          <div key={grp} className="mt-3 first:mt-1">
            <div className="microlabel px-2 pb-2 text-[8.5px]!">{grp}</div>
            {CHAPTERS.filter((c) => c.group === grp).map((c) => {
              const act = c.id === chapter;
              const seen = visited.includes(c.id) && !act;
              return (
                <button
                  key={c.id}
                  onClick={() => nav(c.id)}
                  aria-current={act ? "page" : undefined}
                  className={`mb-0.5 flex w-full items-center gap-3 rounded-[3px] px-2.5 py-[9px] text-left text-[12.5px] transition-colors ${
                    act ? "bg-[var(--accent-bg)] text-[var(--accent)]" : "text-[var(--muted)] hover:bg-[var(--panel2)] hover:text-[var(--text)]"
                  }`}
                >
                  <span className={`mono text-[9.5px] tracking-[0.15em] ${act ? "text-[var(--accent)]" : "text-[var(--subtle)]"}`}>{c.num}</span>
                  <span className="truncate">{c.short}</span>
                  <span className="ml-auto flex items-center gap-1.5">
                    {c.access === "L3" && <span className="mono text-[8px] tracking-[0.1em] text-[var(--danger)]">L3</span>}
                    {act && <span className="h-1 w-1 rounded-full bg-[var(--accent)] pulse-dot" />}
                    {seen && <Check size={10} className="text-[var(--subtle)]" aria-label="已读" />}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-[var(--border)] px-5 py-4">
        <div className="microlabel mb-2 text-[8.5px]!">记录状态</div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
          <span className="text-[var(--subtle)]">风险</span><span className="mono text-[var(--accent)]">{D.risk.code} {D.risk.name}</span>
          <span className="text-[var(--subtle)]">证据</span><span className="text-[var(--text)]">{D.evidence}</span>
          <span className="text-[var(--subtle)]">工作</span><span className="text-[var(--text)]">{D.work} · 监测</span>
          <span className="text-[var(--subtle)]">访问</span><span className="text-[var(--text)]">{D.access}</span>
        </div>
        <div className="mono mt-3 text-[8.5px] leading-[1.8] tracking-[0.08em] text-[var(--subtle)]">
          访问须同时满足级别、任务关系与有效期限。
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <div className="grain-layer" aria-hidden />
      <div className="progress-bar no-print" style={{ width: `${progress}%` }} aria-hidden />

      {blackout && (
        <div className="blackout-overlay" role="alert">
          <div className="blackout-inner px-6">
            <div className="mono text-[11px] tracking-[0.4em]">◼ 保管失效演示 ◼</div>
            <div className="mt-5 text-[30px] font-extrabold tracking-[0.2em] sm:text-[44px]">环境照度低于阈值</div>
            <div className="mono mt-4 text-[12px] tracking-[0.25em]">白色介质前沿推进中 · 请勿直视 · 闭眼无效（§05.1）</div>
            <div className="mono mt-8 inline-block border border-[#141105] px-5 py-2 text-[11px] tracking-[0.3em]">「黎明方案」已触发 · 照明恢复中…</div>
          </div>
        </div>
      )}

      {/* ---------- 快速跳转 ---------- */}
      {palette && (
        <div className="palette" onClick={() => setPalette(false)}>
          <div className="palette-box" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="检索章节">
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
              <Search size={15} className="shrink-0 text-[var(--accent)]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActiveIdx(0); }}
                onKeyDown={onPaletteKey}
                placeholder="检索章节、关键词（如「护目镜」「保险柜」「阿登」）…"
                className="w-full bg-transparent text-[14px] text-[var(--text)] outline-none placeholder:text-[var(--subtle)]"
                aria-label="检索关键词"
              />
              <kbd className="key shrink-0">ESC</kbd>
            </div>
            <div className="overflow-y-auto py-2">
              {results.length === 0 && (
                <div className="px-5 py-8 text-center text-[12px] text-[var(--subtle)]">
                  无匹配章节。尝试「照度」「访谈」「移交」或章节编号。
                </div>
              )}
              {results.map((c, i) => (
                <button
                  key={c.id}
                  className={`palette-item ${i === activeIdx ? "active" : ""}`}
                  onMouseEnter={() => setActiveIdx(i)}
                  onClick={() => nav(c.id)}
                >
                  <FileText size={13} className={i === activeIdx ? "text-[var(--accent)]" : "text-[var(--subtle)]"} />
                  <span className="mono text-[10px] tracking-[0.15em] text-[var(--accent)]">§{c.num}</span>
                  <span className="min-w-0 flex-1 truncate">{c.title}</span>
                  {c.access === "L3" && <span className="mono text-[8.5px] text-[var(--danger)]">L3</span>}
                  {visited.includes(c.id) && <Check size={11} className="text-[var(--subtle)]" />}
                  {i === activeIdx && <CornerDownLeft size={12} className="text-[var(--subtle)]" />}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 border-t border-[var(--border)] px-4 py-2.5">
              <span className="mono text-[8.5px] tracking-[0.15em] text-[var(--subtle)]">↑↓ 选择</span>
              <span className="mono text-[8.5px] tracking-[0.15em] text-[var(--subtle)]">↵ 前往</span>
              <span className="mono ml-auto text-[8.5px] tracking-[0.15em] text-[var(--subtle)]">
                已读 {visited.length} / {CHAPTERS.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2.5 rounded-[4px] border border-[var(--accent-border)] bg-[var(--panel)] px-4 py-2.5 text-[12px] text-[var(--text)] shadow-xl">
          <Check size={13} className="text-[var(--accent)]" />{toast}
        </div>
      )}

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm" onClick={() => setDrawer(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-[var(--border)] bg-[var(--bg2)]">
            <button onClick={() => setDrawer(false)} className="absolute right-3 top-3 z-10 rounded p-2 text-[var(--muted)] hover:text-[var(--text)]" aria-label="关闭目录">
              <X size={16} />
            </button>
            {sidebarInner}
          </aside>
        </div>
      )}

      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 border-r border-[var(--border)] bg-[var(--bg2)] lg:block">{sidebarInner}</aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] backdrop-blur-md">
            <div className="hazard-strip thin" />
            <div className="flex h-[54px] items-center gap-3 px-4 sm:px-8">
              <button onClick={() => setDrawer(true)} className="rounded p-1.5 text-[var(--muted)] hover:text-[var(--text)] lg:hidden" aria-label="打开目录">
                <Menu size={18} />
              </button>
              <nav className="mono hidden items-center gap-2.5 text-[10px] tracking-[0.18em] text-[var(--subtle)] sm:flex" aria-label="当前位置">
                <span>项目记录</span><span className="opacity-50">/</span>
                <span>{D.id}</span><span className="opacity-50">/</span>
                <span className="text-[var(--accent)]">§{meta.num} {meta.short}</span>
              </nav>
              <span className="mono text-[10px] tracking-[0.15em] text-[var(--accent)] sm:hidden">{D.id} · §{meta.num}</span>

              <div className="ml-auto flex items-center gap-2.5">
                <span className={`chip px-2.5! py-1! text-[9px]! ${meta.access === "L3" ? "chip-danger" : ""}`}>{meta.access} {meta.access === "L3" ? "受限" : "专项"}</span>
                <span className="hidden md:inline-flex"><span className="chip chip-accent px-2.5! py-1! text-[9px]!">{D.risk.code} {D.risk.name}</span></span>
                <button
                  onClick={() => { setQuery(""); setActiveIdx(0); setPalette(true); }}
                  className="flex h-[28px] w-[28px] items-center justify-center rounded-[3px] border border-[var(--border2)] text-[var(--muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)] md:hidden"
                  aria-label="检索章节"
                >
                  <Search size={13} />
                </button>
                <button
                  onClick={copyCitation}
                  className="hidden h-[28px] items-center gap-1.5 rounded-[3px] border border-[var(--border2)] px-2.5 text-[var(--muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)] md:flex"
                  title="复制标准引用（编号 / 章节 / 版本）"
                >
                  <Copy size={12} />
                  <span className="mono text-[9px] tracking-[0.15em]">引用</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="hidden h-[28px] items-center gap-1.5 rounded-[3px] border border-[var(--border2)] px-2.5 text-[var(--muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)] sm:flex"
                  title="打印 / 导出当前章节 PDF"
                >
                  <Printer size={12} />
                  <span className="mono hidden text-[9px] tracking-[0.15em] lg:inline">打印</span>
                </button>
                <button
                  onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
                  className="flex h-[28px] items-center gap-2 rounded-[3px] border border-[var(--border2)] px-2.5 text-[var(--muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                  title={theme === "dark" ? "切换至高照度阅读" : "切换至低照度阅读"}
                >
                  {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
                  <span className="mono hidden text-[9px] tracking-[0.15em] sm:inline">{theme === "dark" ? "高照度" : "低照度"}</span>
                </button>
              </div>
            </div>
          </header>

          <main ref={mainRef} key={chapter} className="chapter-enter mx-auto w-full max-w-[880px] px-6 pb-16 pt-8 sm:px-10 lg:px-14">
            {body}
            <nav className="no-print mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="前后章节">
              {prev ? (
                <button onClick={() => nav(prev.id)} className="group rounded-[4px] border border-[var(--border)] bg-[var(--panel)] px-5 py-4 text-left transition-all hover:border-[var(--accent-border)] hover:bg-[var(--panel2)]">
                  <div className="microlabel mb-1.5">← 上一节 · §{prev.num}</div>
                  <div className="text-[13.5px] font-medium text-[var(--body)] group-hover:text-[var(--accent)]">{prev.title}</div>
                </button>
              ) : <span className="hidden sm:block" />}
              {next && (
                <button onClick={() => nav(next.id)} className="group rounded-[4px] border border-[var(--border)] bg-[var(--panel)] px-5 py-4 text-right transition-all hover:border-[var(--accent-border)] hover:bg-[var(--panel2)]">
                  <div className="microlabel mb-1.5">下一节 · §{next.num} →</div>
                  <div className="text-[13.5px] font-medium text-[var(--body)] group-hover:text-[var(--accent)]">{next.title}</div>
                </button>
              )}
            </nav>
            <div className="mono mt-6 flex items-center justify-center gap-3 text-[9px] tracking-[0.2em] text-[var(--subtle)]">
              <span><kbd className="key">←</kbd> <kbd className="key">→</kbd> 翻章</span>
              <span className="opacity-40">·</span>
              <span><kbd className="key">Ctrl K</kbd> 检索</span>
            </div>
          </main>

          <footer className="border-t border-[var(--border)] px-6 py-6 sm:px-10">
            <div className="mx-auto flex max-w-[880px] flex-wrap items-center gap-x-6 gap-y-2">
              <span className="mono text-[9px] tracking-[0.2em] text-[var(--subtle)]">{D.id} · v{D.version} · {D.facility.split(" ")[0]}</span>
              <span className="mono hidden text-[9px] tracking-[0.15em] text-[var(--subtle)] md:inline">上位规范 {D.handbook}</span>
              <span className="mono ml-auto text-[9px] tracking-[0.2em] text-[var(--accent)]">灯还亮着 · 一切如常</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { cn } from "./utils/cn";
import { anchorInfo } from "./lib/data";
import { clearBack, goBack, jumpTo, useBack, useSpy } from "./lib/nav";
import { ChapterOpen, Hero } from "./components/Hero";
import { Content } from "./components/Section";
import { Rail, Sheet } from "./components/Toc";
import { TopBar } from "./components/TopBar";

/* 悬停在交叉引用上：不离开原处就能看到被引命题的名目与陈述 */
function RefPop() {
  const [st, setSt] = useState<{ id: string; x: number; y: number; up: boolean } | null>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let t = 0;
    const find = (e: Event) => (e.target as Element | null)?.closest?.("a.ref") as HTMLElement | null;
    const over = (e: MouseEvent) => {
      const a = find(e);
      if (!a || !a.dataset.to) return;
      window.clearTimeout(t);
      const r = a.getBoundingClientRect();
      const up = r.bottom > window.innerHeight - 250;
      const half = Math.min(207, window.innerWidth / 2 - 8);
      setSt({ id: a.dataset.to, x: Math.min(Math.max(r.left + r.width / 2, half + 8), window.innerWidth - half - 8), y: up ? r.top : r.bottom, up });
    };
    const out = (e: MouseEvent) => {
      if (find(e)) t = window.setTimeout(() => setSt(null), 90);
    };
    const hide = () => setSt(null);
    document.addEventListener("mouseover", over);
    document.addEventListener("mouseout", out);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      document.removeEventListener("mouseover", over);
      document.removeEventListener("mouseout", out);
      window.removeEventListener("scroll", hide);
    };
  }, []);
  const info = st && anchorInfo(st.id);
  if (!st || !info) return null;
  return (
    <div className={cn("refpop", st.up && "up")} style={{ left: st.x, top: st.y }} role="tooltip">
      <div className="rp-k">{info.k}</div>
      <div className="rp-t">{info.t}</div>
      {info.d && <p className="rp-d">{info.d}</p>}
    </div>
  );
}

function BackChip() {
  const b = useBack();
  if (b === null) return null;
  return (
    <div className="back">
      <button onClick={goBack}>返回原处</button>
      <button onClick={clearBack} aria-label="不再提示返回">
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M1 1 9 9M9 1 1 9" stroke="currentColor" strokeWidth="1.4" fill="none" />
        </svg>
      </button>
    </div>
  );
}

export default function App() {
  const spy = useSpy();
  const [toc, setToc] = useState(false);
  const close = useCallback(() => setToc(false), []);

  useEffect(() => {
    /* 所有站内跳转走同一处：正文里的引用会记下原位置，便于返回 */
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.("a[data-to]") as HTMLElement | null;
      const to = a?.dataset.to;
      if (!a || !to) return;
      e.preventDefault();
      const remember = a.classList.contains("ref") || !!a.closest(".defplate, .fig");
      setToc(false);
      window.setTimeout(() => jumpTo(to, remember), 30);
    };
    document.addEventListener("click", onClick);
    let id = "";
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      /* 忽略 */
    }
    const t = id ? window.setTimeout(() => jumpTo(id), 120) : 0;
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(t);
    };
  }, []);

  return (
    <div className="app">
      <TopBar spy={spy} onToc={() => setToc(true)} />
      <Hero />
      <ChapterOpen />
      <div className="shell">
        <Rail spy={spy} />
        <main className="main">
          <Content />
        </main>
      </div>
      <footer className="colophon">
        <div className="colophon-in">
          <div>
            <b>安康 · 最终答案</b>
            本页收录第一章“核心原则”全文（1.1 至 1.3），文字悉依原稿，未作增删；第二至第四章不在本页。
          </div>
          <div>
            用字：思源宋体、IBM Plex Sans SC、霞鹜文楷、朱雀仿宋、Bodoni Moda、IBM Plex Mono，均为 SIL OFL 授权，按本页用字取子集后内嵌。
            <br />
            <a href="#top" data-to="top">
              回到卷首
            </a>
          </div>
        </div>
      </footer>
      {toc && <Sheet spy={spy} onClose={close} />}
      <RefPop />
      <BackChip />
    </div>
  );
}

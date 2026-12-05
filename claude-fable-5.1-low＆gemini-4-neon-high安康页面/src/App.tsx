import { useCallback, useEffect, useRef, useState } from "react";
import { principles, root, type Node } from "./content/model";
import { Hero } from "./components/Hero";
import { Principle, jump, navigateToId } from "./components/Section";
import { Drawer, Rail, TopBar, useActive } from "./components/Nav";
import { IndexModal } from "./components/IndexModal";
import { RefPopover, type PreviewState } from "./components/RefPopover";

export default function App() {
  const active = useActive();
  const [toc, setToc] = useState(false);
  const [idxOpen, setIdxOpen] = useState(false);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [backY, setBackY] = useState<number | null>(null);
  const hideTimer = useRef<number | null>(null);

  const closeToc = useCallback(() => setToc(false), []);
  const closeIdx = useCallback(() => setIdxOpen(false), []);

  useEffect(() => {
    const flash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove("flash");
      void el.offsetWidth;
      el.classList.add("flash");
    };

    const onJumpEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ fromY: number; id: string }>).detail;
      if (detail && detail.id !== "chapter") {
        setBackY(detail.fromY);
      } else {
        setBackY(null);
      }
    };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a.xref") as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("data-ref");
      if (!id) return;
      e.preventDefault();
      setPreview(null);
      navigateToId(id);
    };

    const onMouseOver = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a.xref") as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("data-ref");
      if (!id) return;
      if (hideTimer.current) { window.clearTimeout(hideTimer.current); hideTimer.current = null; }
      const rect = a.getBoundingClientRect();
      setPreview({ id, x: rect.left + rect.width / 2, y: rect.bottom });
    };

    const onMouseOut = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a.xref");
      if (!a) return;
      const to = e.relatedTarget as HTMLElement | null;
      if (to?.closest?.(".ref-pop")) return;
      hideTimer.current = window.setTimeout(() => setPreview(null), 220);
    };

    const onScrollDismiss = () => setPreview(null);

    document.addEventListener("click", onClick);
    document.addEventListener("mouseover", onMouseOver);
    document.addEventListener("mouseout", onMouseOut);
    window.addEventListener("scroll", onScrollDismiss, { passive: true });
    window.addEventListener("ankang:jump", onJumpEvent);
    window.addEventListener("hashchange", flash);

    if (location.hash) {
      const t = setTimeout(() => {
        const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        el?.scrollIntoView({ block: "start" });
        flash();
      }, 80);
      return () => {
        clearTimeout(t);
        document.removeEventListener("click", onClick);
        document.removeEventListener("mouseover", onMouseOver);
        document.removeEventListener("mouseout", onMouseOut);
        window.removeEventListener("scroll", onScrollDismiss);
        window.removeEventListener("ankang:jump", onJumpEvent);
        window.removeEventListener("hashchange", flash);
      };
    }

    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("scroll", onScrollDismiss);
      window.removeEventListener("ankang:jump", onJumpEvent);
      window.removeEventListener("hashchange", flash);
    };
  }, []);

  const returnBack = () => {
    if (backY === null) return;
    const y = backY;
    setBackY(null);
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  const others = root.children.filter((c): c is Node => "id" in c && c.level !== 2);

  return (
    <div className="page">
      <TopBar active={active} onToc={() => setToc(true)} onIndex={() => setIdxOpen(true)} />
      <Rail active={active} />
      <Drawer active={active} open={toc} onClose={closeToc} />
      <IndexModal open={idxOpen} onClose={closeIdx} />
      <RefPopover preview={preview} onJump={navigateToId} onClose={() => setPreview(null)} />

      <main>
        <Hero />
        {principles.map((p) => <Principle key={p.id} node={p} />)}
        {others.length > 0 && null}

        <footer className="ending">
          <div className="col col-wide">
            <div className="k">第一章 · 完</div>
            <div className="t">核心原则</div>
            <p>
              本页按原文收录《安康——最终答案》第一章全文（{principles.map((p) => `${p.code} ${p.restHtml.replace(/<[^>]+>/g, "")}`).join("、")}）；第二章及其后未收录。
            </p>
            <p>
              <a href="#chapter" onClick={jump("chapter")}>回到开头</a>
              {" · "}
              {principles.map((p, i) => (
                <span key={p.id}>{i > 0 && " · "}<a href={"#" + p.id} onClick={jump(p.id)}>{p.code}</a></span>
              ))}
            </p>
          </div>
        </footer>
      </main>

      <div className="fabs">
        {backY !== null && (
          <button className="fab-pill" onClick={returnBack} aria-label="返回上一阅读位置">
            ← 返回原处
          </button>
        )}
        <button className={"fab" + (active.progress < 0.04 ? " hide" : "")} onClick={jump("chapter")} aria-label="返回顶部">↑</button>
      </div>
    </div>
  );
}

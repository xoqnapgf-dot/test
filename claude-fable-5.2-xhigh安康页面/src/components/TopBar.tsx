import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { noDot, partLabel, props, sections } from "../lib/data";
import { useZoom, type Spy } from "../lib/nav";

export function TopBar({ spy, onToc }: { spy: Spy; onToc: () => void }) {
  const [z, setZ] = useZoom();
  const segs = useRef<(HTMLElement | null)[]>([]);
  const wraps = useRef<(HTMLElement | null)[]>([]);

  /* 进度条分三段，各段长度按该节实际篇幅；直接写样式，不经 React 重绘 */
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id));
    let raf = 0;
    const size = () =>
      els.forEach((el, k) => {
        const wrap = wraps.current[k];
        if (el && wrap) wrap.style.flexGrow = String(Math.max(1, Math.round(el.offsetHeight)));
      });
    const run = () => {
      raf = 0;
      const th = Math.min(window.innerHeight * 0.32, 280);
      els.forEach((el, k) => {
        const bar = segs.current[k];
        if (!el || !bar) return;
        const r = el.getBoundingClientRect();
        const f = Math.max(0, Math.min(1, (th - r.top) / Math.max(1, r.height)));
        bar.style.width = (f * 100).toFixed(2) + "%";
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    const onResize = () => {
      size();
      on();
    };
    size();
    run();
    const t = window.setTimeout(onResize, 600);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const sec = sections.find((s) => s.id === spy.sec);
  let unit: ReactNode = null;
  if (sec) {
    const part = sec.parts.find((p) => p.id === spy.part);
    if (spy.unit.startsWith("p-") && props[spy.unit.slice(2)]) {
      const p = props[spy.unit.slice(2)];
      unit = (
        <>
          {p.label && <span className="loc-lab">{p.label}</span>}
          <em>{p.no}</em>
          {noDot(p.head)}
        </>
      );
    } else {
      const u = part?.units.find((x) => x.id === spy.unit);
      unit = u?.head ? noDot(u.head) : part && part.full ? partLabel(part) + (part.pre ? " · " + part.main : "") : null;
    }
  }

  return (
    <header className={cn("topbar", spy.top && "at-top")}>
      <a className="seal" href="#top" data-to="top" aria-label="回到卷首">
        安康
      </a>
      <div className="loc" aria-live="off">
        {sec && (
          <span className="loc-sec">
            <em>{sec.no}</em>
            <b>{sec.title}</b>
          </span>
        )}
        {unit && <span className="loc-unit">{unit}</span>}
      </div>
      <div className="tools">
        <div className="zoom" role="group" aria-label="正文字号">
          {["小", "中", "大"].map((name, k) => (
            <button key={name} aria-pressed={z === k} aria-label={"字号：" + name} title={"字号：" + name} onClick={() => setZ(k === 1 && window.innerWidth < 760 ? (z + 1) % 3 : k)}>
              字
            </button>
          ))}
        </div>
        <button className="tb-btn toc-btn" onClick={onToc}>
          目录
        </button>
      </div>
      <div className="prog" aria-hidden="true">
        {sections.map((s, k) => (
          <span
            key={s.id}
            className="prog-seg"
            ref={(el) => {
              wraps.current[k] = el;
            }}
          >
            <i
              ref={(el) => {
                segs.current[k] = el;
              }}
            />
          </span>
        ))}
      </div>
    </header>
  );
}

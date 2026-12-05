import { useEffect, useState } from "react";
import { allNodes, principles, type Node } from "../content/model";
import { jump } from "./Section";

export interface Active { principle?: Node; part?: Node; prop?: Node; progress: number }

function NavTree({ active, onJump }: { active: Active; onJump?: () => void }) {
  return (
    <nav aria-label="目录">
      {principles.map((p) => {
        const parts = p.children.filter((c): c is Node => "id" in c && (c.kind === "part" || c.kind === "conclusion"));
        return (
          <div className="pr" key={p.id}>
            <a className={"pr-h" + (active.principle?.id === p.id ? " on" : "")} href={"#" + p.id} onClick={(e) => { jump(p.id)(e); onJump?.(); }}>
              <span className="code">{p.code}</span>
              <span>{p.restHtml.replace(/<[^>]+>/g, "")}</span>
            </a>
            {parts.map((pt) => {
              const m = pt.text.match(/^(第[一二三四五六七八九十]+部分|最终结论)[：:]?\s*(.*)$/);
              const props = pt.children.filter((c): c is Node => "id" in c && !!c.code);
              const on = active.part?.id === pt.id;
              return (
                <div key={pt.id}>
                  <a className={"pt" + (on ? " on" : "")} href={"#" + pt.id} onClick={(e) => { jump(pt.id)(e); onJump?.(); }}>
                    {m ? `${m[1]} · ${m[2].split(/——|：/)[0]}` : pt.text}
                  </a>
                  {on && props.length > 0 && (
                    <div className="props">
                      {props.map((n) => (
                        <a key={n.id} href={"#" + n.id} title={n.text} className={(n.kind === "axiom" ? "ax" : "") + (active.prop?.id === n.id ? " on" : "")} onClick={(e) => { jump(n.id)(e); onJump?.(); }}>
                          {n.code}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

export function Rail({ active }: { active: Active }) {
  const pct = Math.round(active.progress * 100);
  return (
    <aside className="rail">
      <NavTree active={active} />
      <div className="foot">
        <div className="rail-prog">
          <span>阅读进度</span>
          <span className="code">{pct}%</span>
        </div>
        实心标签为公理，虚线为推论，细框为论证。正文中出现的「公理 1.1.4」等编号均可悬停预览或点击跳转。
      </div>
    </aside>
  );
}

export function Drawer({ active, open, onClose }: { active: Active; open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className="drawer-bg" onClick={onClose} />
      <div className="drawer" role="dialog" aria-label="目录">
        <div className="head">
          <span>目录</span>
          <button className="ibtn" onClick={onClose}>关闭</button>
        </div>
        <NavTree active={active} onJump={onClose} />
      </div>
    </>
  );
}

export function TopBar({ active, onToc, onIndex }: { active: Active; onToc: () => void; onIndex: () => void }) {
  const partLabel = active.part ? active.part.text.match(/^(第[一二三四五六七八九十]+部分|最终结论)/)?.[1] ?? active.part.text : "";
  return (
    <div className="bar">
      <a href="#chapter" className="brand" onClick={jump("chapter")}>安康</a>
      <div className="crumb">
        {active.principle ? (
          <>
            <span className="sep">/</span>
            <span className="now"><span className="code" style={{ color: "var(--cinnabar)" }}>{active.principle.code}</span> {active.principle.restHtml.replace(/<[^>]+>/g, "")}</span>
            {partLabel && <><span className="sep crumb-part">/</span><span className="crumb-part">{partLabel}</span></>}
            {active.prop?.code && <><span className="sep">/</span><span className="code crumb-prop">{active.prop.kindLabel ?? ""} {active.prop.code}</span></>}
          </>
        ) : (
          <><span className="sep">/</span><span>第一章 · 核心原则</span></>
        )}
      </div>
      <div className="bar-actions">
        <button className="ibtn" onClick={onIndex}>公理索引</button>
        <button className="ibtn toc-btn" onClick={onToc}><span className="dot" />目录</button>
      </div>
      <div className="progress" style={{ width: `${active.progress * 100}%` }} />
    </div>
  );
}

/** scroll spy over [data-spy] sections */
export function useActive(): Active {
  const [a, setA] = useState<Active>({ progress: 0 });
  useEffect(() => {
    let raf = 0;
    const byId = new Map(allNodes.map((n) => [n.id, n]));
    const compute = () => {
      raf = 0;
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-spy]"));
      const y = window.scrollY + 90;
      let principle: Node | undefined, part: Node | undefined, prop: Node | undefined;
      for (const el of els) {
        if (el.offsetTop > y) break;
        const n = byId.get(el.id);
        if (!n) continue;
        const lv = el.dataset.level;
        if (lv === "2") { principle = n; part = undefined; prop = undefined; }
        else if (lv === "3") { part = n; prop = undefined; }
        else if (lv === "4") prop = n;
      }
      const doc = document.documentElement;
      const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, doc.scrollHeight - window.innerHeight)));
      setA((prev) => (prev.principle === principle && prev.part === part && prev.prop === prop && Math.abs(prev.progress - progress) < 0.002 ? prev : { principle, part, prop, progress }));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(compute); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    compute();
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return a;
}

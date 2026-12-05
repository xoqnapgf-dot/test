import { useEffect, useRef } from "react";
import { cn } from "../utils/cn";
import { noDot, partLabel, sections, unitAnchor, type Sec } from "../lib/data";
import type { Spy } from "../lib/nav";
import { Glyph } from "./bits";

function Entries({ s, cur }: { s: Sec; cur?: string }) {
  return (
    <>
      {s.parts.map((p) => (
        <div key={p.id}>
          {p.full && (
            <a className={cn("ix-ph", p.dark && "dark")} href={"#" + p.id} data-to={p.id}>
              <span>{partLabel(p)}</span>
              {p.pre && <b>{p.main}</b>}
            </a>
          )}
          {p.units
            .filter((u) => u.kind !== "loose")
            .map((u) => {
              const id = unitAnchor(u);
              return (
                <a key={id} className={cn("ix-it", u.pk ?? "hd", cur === id && "on")} href={"#" + id} data-to={id} aria-current={cur === id ? "location" : undefined}>
                  <Glyph k={u.pk ?? "head"} />
                  <span className="no">{u.no}</span>
                  <span className="tt">{noDot(u.head ?? "")}</span>
                </a>
              );
            })}
        </div>
      ))}
    </>
  );
}

/* 三栏总索引：章首与窄屏目录页共用 */
export function Index({ cur }: { cur?: string }) {
  return (
    <div className="ix">
      {sections.map((s) => (
        <nav key={s.id} aria-label={s.no + " " + s.title}>
          <a className="ix-sec-h" href={"#" + s.id} data-to={s.id}>
            <em>{s.no}</em>
            <b>{s.title}</b>
          </a>
          <Entries s={s} cur={cur} />
        </nav>
      ))}
    </div>
  );
}

/* 宽屏侧栏：只展开当前一节 */
export function Rail({ spy }: { spy: Spy }) {
  const active = spy.sec || sections[0].id;
  const ref = useRef<HTMLElement>(null);
  /* 视口较矮时侧栏自身可滚：让当前项始终留在可见范围 */
  useEffect(() => {
    const r = ref.current;
    const on = r?.querySelector<HTMLElement>(".ix-it.on");
    if (!r || !on) return;
    const a = on.offsetTop;
    const b = a + on.offsetHeight;
    if (a < r.scrollTop + 8) r.scrollTop = a - 24;
    else if (b > r.scrollTop + r.clientHeight - 8) r.scrollTop = b - r.clientHeight + 24;
  }, [spy.unit, active]);
  return (
    <nav className="rail" aria-label="本章目录" ref={ref}>
      {sections.map((s) => (
        <div key={s.id} className={cn("rail-sec", active === s.id && "on")}>
          <a className="rail-sec-h" href={"#" + s.id} data-to={s.id}>
            <em>{s.no}</em>
            <b>{s.title}</b>
          </a>
          {active === s.id && (
            <div className="rail-body">
              <Entries s={s} cur={spy.unit} />
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}

export function Sheet({ spy, onClose }: { spy: Spy; onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="目录">
      <div className="sheet-top">
        <span>第一章 目录</span>
        <button className="tb-btn" onClick={onClose}>
          关闭
        </button>
      </div>
      <Index cur={spy.unit} />
    </div>
  );
}

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "../utils/cn";
import { props, sections, stations } from "../lib/data";
import { Glyph } from "./bits";

/* 推导路线图：自左至右是命题的次序；弧线只画文中明确写出的引用 */
const GAP = [0, 0.8, 2.8];
const BASE = 150;
const H = 236;

function Shape({ k }: { k: string }) {
  switch (k) {
    case "axiom":
      return <rect x="-4.6" y="-4.6" width="9.2" height="9.2" fill="var(--zhu)" />;
    case "coro":
      return <path d="M0-5.8 5.8 0 0 5.8-5.8 0Z" fill="var(--paper)" stroke="var(--zhu)" strokeWidth="1.7" />;
    case "arg":
      return <circle r="4.3" fill="var(--ink)" />;
    case "thesis":
      return <circle r="3.8" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.7" />;
    case "refute":
      return (
        <>
          <circle r="6.4" fill="var(--paper)" />
          <path d="M-4-4 4 4M4-4-4 4" stroke="var(--ink)" strokeWidth="1.8" fill="none" />
        </>
      );
    default:
      return <path d="M0-4.5V4.5" stroke="var(--ink-2)" strokeWidth="1.5" />;
  }
}

export function RouteMap() {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [hot, setHot] = useState<string | null>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.round(el.clientWidth)));
    ro.observe(el);
    setW(Math.round(el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const lay = useMemo(() => {
    if (w < 320) return null;
    let total = 0;
    stations.forEach((s, k) => {
      if (k) total += 1 + GAP[s.gap];
    });
    const pad = 10;
    const u = (w - pad * 2) / total;
    let x = pad;
    const xs: Record<string, number> = {};
    stations.forEach((s, k) => {
      if (k) x += u * (1 + GAP[s.gap]);
      xs[s.id] = x;
    });
    const arcs = Object.values(props).flatMap((p) => p.cites.map((c) => ({ a: "p-" + c, b: "p-" + p.no })));
    const bars: [number, number][] = [];
    sections.forEach((s) => {
      const dark = stations.filter((t) => t.sec === s.no && t.dark);
      if (dark.length) bars.push([xs[dark[0].id], xs[dark[dark.length - 1].id]]);
    });
    return { u, xs, arcs, bars };
  }, [w]);

  const linked = useMemo(() => {
    if (!hot || !lay) return null;
    const set = new Set([hot]);
    lay.arcs.forEach((e) => {
      if (e.a === hot) set.add(e.b);
      if (e.b === hot) set.add(e.a);
    });
    return set;
  }, [hot, lay]);

  const hs = hot ? stations.find((s) => s.id === hot) : null;
  const nProp = stations.filter((s) => s.no).length;
  const nHead = stations.length - nProp;

  return (
    <div className="rm" ref={box}>
      <div className="rm-cap" aria-live="polite">
        {hs ? (
          <span>
            <em>
              {hs.label || (hs.no ? "" : "小节")}
              {hs.no && <i>{hs.no}</i>}
            </em>
            <b>{hs.title}</b>
          </span>
        ) : (
          <span>
            {nProp} 个编号命题、{nHead} 处未编号小节，自左至右即推导与阅读的次序。指向任一站看它的名目，点按前往。
          </span>
        )}
      </div>
      {lay && (
        <svg height={H} viewBox={`0 0 ${w} ${H}`} role="group" aria-label="第一章推导路线图">
          {sections.map((s, si) => {
            const ids = stations.filter((t) => t.sec === s.no);
            const x1 = lay.xs[ids[0].id];
            const x2 = lay.xs[ids[ids.length - 1].id];
            const next = sections[si + 1] ? lay.xs[stations.filter((t) => t.sec === sections[si + 1].no)[0].id] : 0;
            return (
              <g key={s.no}>
                <line x1={x1} x2={x2} y1={BASE} y2={BASE} stroke="var(--ink)" strokeWidth="1" />
                {next > 0 && (
                  <path d={`M${x2 + 12} ${BASE}H${next - 12}M${next - 18} ${BASE - 5}l6 5-6 5`} fill="none" stroke="var(--ink)" strokeWidth="1" strokeDasharray="none" />
                )}
                <text className="rm-sno" x={x1 - 5} y={BASE + 76}>
                  {s.no}
                </text>
                <text className="rm-stt" x={x1 + 38} y={BASE + 74}>
                  {s.title}
                </text>
              </g>
            );
          })}
          {lay.bars.map(([a, b], k) => (
            <rect key={k} x={a - 7} y={BASE + 34} width={b - a + 14} height="3" fill="var(--ink)" />
          ))}
          {lay.arcs.map((e) => {
            const x1 = lay.xs[e.a];
            const x2 = lay.xs[e.b];
            const h = Math.min(118, 16 + (x2 - x1) * 0.5);
            const y = BASE - 10;
            return (
              <path
                key={e.a + e.b}
                className={cn("rm-arc", linked && (hot === e.a || hot === e.b ? "on" : "dim"))}
                d={`M${x1} ${y}C${x1} ${y - h * 1.3},${x2} ${y - h * 1.3},${x2} ${y}`}
              />
            );
          })}
          {stations.map((s, k) => {
            const x = lay.xs[s.id];
            /* 站距过窄时，两位数编号只标本节末位，免得挤作一团 */
            const num = s.no ? Number(s.no.split(".")[2]) : 0;
            const lastOfSec = !stations.slice(k + 1).some((t) => t.sec === s.sec && t.no);
            const showNo = !!s.no && (lay.u >= 17 || num < 10 || lastOfSec);
            return (
              <a
                key={s.id}
                href={"#" + s.id}
                data-to={s.id}
                className={cn("rm-st", hot === s.id && "on", linked && !linked.has(s.id) && "dim")}
                onMouseEnter={() => setHot(s.id)}
                onMouseLeave={() => setHot(null)}
                onFocus={() => setHot(s.id)}
                onBlur={() => setHot(null)}
                aria-label={(s.label ? s.label + " " : "") + (s.no ? s.no + " " : "") + s.title}
              >
                <rect className="hit" x={x - lay.u / 2} y={BASE - 26} width={lay.u} height="58" />
                <g transform={`translate(${x} ${BASE})`}>
                  <g className="shape">
                    <Shape k={s.pk} />
                  </g>
                </g>
                {showNo && (
                  <text className="rm-n" x={x} y={BASE + 24}>
                    {num}
                  </text>
                )}
              </a>
            );
          })}
        </svg>
      )}
      <div className="rm-legend">
        <span>
          <Glyph k="axiom" />
          公理
        </span>
        <span>
          <Glyph k="coro" />
          推论
        </span>
        <span>
          <Glyph k="arg" />
          论证
        </span>
        <span>
          <Glyph k="refute" />
          驳论
        </span>
        <span>
          <Glyph k="thesis" />
          未标类型的编号论点
        </span>
        <span>
          <Glyph k="head" />
          未编号小节
        </span>
        <span>
          <i className="bar" />
          批判部分
        </span>
        <span>
          <i className="arc" />
          文中明确写出的引用
        </span>
      </div>
    </div>
  );
}

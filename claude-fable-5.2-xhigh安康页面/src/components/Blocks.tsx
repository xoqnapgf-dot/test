import { Fragment, type CSSProperties, type ReactNode } from "react";
import { cn } from "../utils/cn";
import type { Block, Run } from "../lib/data";
import { Figure } from "./Figures";
import { Picto } from "./bits";

/* 引号、原稿中的 “->”、算式与游离的 Markdown 反引号：只换排法，不动文字 */
const RE = /([“”‘’])|(->)|(-10 \+ 6 \+ 6 = \+2)|(`)/g;
export function rich(t: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let n = 0;
  let m: RegExpExecArray | null;
  RE.lastIndex = 0;
  while ((m = RE.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index));
    if (m[1]) out.push(<span className="q" key={n++}>{m[1]}</span>);
    else if (m[2]) out.push(<span className="arr" key={n++}>{m[2]}</span>);
    else if (m[3]) out.push(<span className="fm" key={n++}>{m[3]}</span>);
    else out.push(<span className="md" key={n++}>{m[4]}</span>);
    last = m.index + m[0].length;
  }
  if (last < t.length) out.push(t.slice(last));
  return out;
}

export function Inline({ runs }: { runs?: Run[] }) {
  if (!runs) return null;
  return (
    <>
      {runs.map((r, k) => {
        const [f, t, to] = r;
        if (f === "r")
          return (
            <a key={k} className="ref" href={"#" + to} data-to={to}>
              {rich(t)}
            </a>
          );
        if (f.includes("b")) return <strong key={k}>{rich(t)}</strong>;
        if (f.includes("i")) return <em key={k}>{rich(t)}</em>;
        return <Fragment key={k}>{rich(t)}</Fragment>;
      })}
    </>
  );
}

const Lead = ({ t }: { t?: string }) => (t ? <b className="ld">{rich(t)}</b> : null);

/* 连续列表项按最浅一级归零，缩进最多三级 */
function depths(bs: Block[]): number[] {
  const out = new Array<number>(bs.length).fill(0);
  let k = 0;
  while (k < bs.length) {
    if (bs[k].t !== "li") {
      k++;
      continue;
    }
    let j = k;
    let min = 99;
    while (j < bs.length && bs[j].t === "li") {
      min = Math.min(min, bs[j].lv ?? 0);
      j++;
    }
    for (let m = k; m < j; m++) out[m] = Math.min((bs[m].lv ?? 0) - min, 3);
    k = j;
  }
  return out;
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  const d = depths(blocks);
  return (
    <>
      {blocks.map((b, k) => (
        <Fragment key={b.i + "-" + k}>
          <BlockView b={b} d={d[k]} />
          {b.fig && <Figure name={b.fig} />}
        </Fragment>
      ))}
    </>
  );
}

function BlockView({ b, d }: { b: Block; d: number }) {
  const id = "b-" + b.i;
  switch (b.t) {
    case "g":
      return <Group b={b} />;
    case "h5": {
      const short = (b.r ?? []).map((r) => r[1]).join("").length <= 6;
      return (
        <h5 className={cn("h5", short && "lab")} id={id} data-mk={b.mk}>
          <Inline runs={b.r} />
        </h5>
      );
    }
    case "h6":
      return (
        <h6 className="h6" id={id} data-mk={b.mk}>
          <Inline runs={b.r} />
        </h6>
      );
    case "p":
      if (b.c === "defplate") return <DefPlate b={b} />;
      if (b.c === "term")
        return (
          <p className="p term" id={id}>
            <b className="term-h">{rich(b.ld ?? "")}</b>
            <Inline runs={b.r} />
          </p>
        );
      return (
        <p className={cn("p", b.c)} id={id}>
          <Lead t={b.ld} />
          <Inline runs={b.r} />
        </p>
      );
    default:
      if (b.c === "term")
        return (
          <p className="p term" id={id}>
            <b className="term-h">{rich(b.ld ?? "")}</b>
            <Inline runs={b.r} />
          </p>
        );
      return (
        <div className={cn("li", b.c)} id={id} role="listitem" data-d={d} style={{ "--d": d } as CSSProperties}>
          <span className="mk" data-mk={b.mk} aria-hidden="true" />
          <div className="li-b">
            <Lead t={b.ld} />
            <Inline runs={b.r} />
          </div>
        </div>
      );
  }
}

function Group({ b }: { b: Block }) {
  const kids = b.b ?? [];
  switch (b.c) {
    case "gate":
      return <Gate kids={kids} />;
    case "fork":
      return (
        <div className="g g-fork wide">
          {kids.map((k, i) => {
            const t = k.r?.[0]?.[1] ?? "";
            const c = t.indexOf("，") + 1;
            return (
              <p key={k.i} className={cn("fork-cell", i ? "no" : "yes")} id={"b-" + k.i}>
                <b className="fork-h">{t.slice(0, c)}</b>
                {rich(t.slice(c))}
                <Inline runs={k.r?.slice(1)} />
              </p>
            );
          })}
        </div>
      );
    case "modes":
      return (
        <div className="g g-modes wide">
          {kids.map((k, i) => (
            <div className="mode" key={k.i} id={"b-" + k.i}>
              <Picto name={i ? "peace" : "war"} />
              <p className="p">
                <Lead t={k.ld} />
                <Inline runs={k.r} />
              </p>
            </div>
          ))}
        </div>
      );
    case "pair":
      return (
        <div className="g g-pair wide" id={"g-" + b.i}>
          {kids.map((k, i) => (
            <div className="pair-cell" key={i}>
              <Blocks blocks={k.t === "g" ? (k.b ?? []) : [k]} />
            </div>
          ))}
        </div>
      );
    default:
      return (
        <div className={"g g-" + b.c} id={"g-" + b.i} role={b.c === "steps" || b.c === "tools" ? "list" : undefined}>
          <Blocks blocks={kids} />
        </div>
      );
  }
}

/* 三关：五块 = 判定关（问题 / 判定 / 是 / 否）；四块 = 案例走查（问题 / 分析 / 判定） */
function Gate({ kids }: { kids: Block[] }) {
  const [h, ...rest] = kids;
  if (rest.length === 4) {
    const [q, j, yes, no] = rest;
    return (
      <div className="gate">
        <h6 className="gate-h" id={"b-" + h.i}>
          <Inline runs={h.r} />
        </h6>
        <p className="gate-q">
          <Lead t={q.ld} />
          <Inline runs={q.r} />
        </p>
        <div className="gate-j">
          <span className="gate-jl">
            {j.ld}
            <Inline runs={j.r} />
          </span>
          <div className="br yes">
            <b className="br-k">{yes.ld}</b>
            <Inline runs={yes.r} />
          </div>
          <div className="br no">
            <b className="br-k">{no.ld}</b>
            <Inline runs={no.r} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="gate run">
      <h6 className="gate-h" id={"b-" + h.i}>
        <Inline runs={h.r} />
      </h6>
      {rest.map((r) => (
        <p key={r.i} className={cn("run-row", r.ld?.startsWith("判定") && "verdict")}>
          <Lead t={r.ld} />
          <Inline runs={r.r} />
        </p>
      ))}
    </div>
  );
}

/* 互不侵犯原则的最终定义：四个要素可点，跳到各自的界定 */
const TERMS: [string, string][] = [
  ["首先", "b-336"],
  ["物理性暴力、欺诈", "b-355"],
  ["直接、可信的威胁", "b-367"],
  ["正当拥有的财产", "b-369"],
];
function DefPlate({ b }: { b: Block }) {
  let rest = (b.r ?? []).map((r) => r[1]).join("");
  const parts: ReactNode[] = [];
  TERMS.forEach(([term, to]) => {
    const at = rest.indexOf(term);
    if (at < 0) return;
    parts.push(rest.slice(0, at));
    parts.push(
      <a key={to} href={"#" + to} data-to={to}>
        {term}
      </a>,
    );
    rest = rest.slice(at + term.length);
  });
  parts.push(rest);
  return (
    <div className="defplate wide" id={"b-" + b.i}>
      <div className="dp-k">{b.ld}</div>
      <p className="dp-t">{parts}</p>
      <div className="dp-n">划线的四处要素，逐一界定于下，可点按前往</div>
    </div>
  );
}

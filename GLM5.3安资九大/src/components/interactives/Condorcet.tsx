import { useState } from "react";

type Opt = "road" | "hosp" | "tax";
const NAME: Record<Opt, string> = { road: "修路", hosp: "修医院", tax: "减税" };
const VOTERS: { who: string; prefs: Opt[] }[] = [
  { who: "甲", prefs: ["road", "hosp", "tax"] },
  { who: "乙", prefs: ["hosp", "tax", "road"] },
  { who: "丙", prefs: ["tax", "road", "hosp"] },
];
const PAIRS: [Opt, Opt][] = [
  ["road", "hosp"],
  ["hosp", "tax"],
  ["tax", "road"],
];
const NODE: { k: Opt; x: number; y: number }[] = [
  { k: "road", x: 62, y: 44 },
  { k: "hosp", x: 358, y: 44 },
  { k: "tax", x: 210, y: 124 },
];

function decide(a: Opt, b: Opt) {
  const pickA = VOTERS.filter((v) => v.prefs.indexOf(a) < v.prefs.indexOf(b));
  const pickB = VOTERS.filter((v) => v.prefs.indexOf(a) > v.prefs.indexOf(b));
  const winner = pickA.length > pickB.length ? a : b;
  return { pickA, pickB, winner };
}

export function Condorcet() {
  const [active, setActive] = useState(0);
  const [a, b] = PAIRS[active];
  const { pickA, pickB, winner } = decide(a, b);
  const R = 30;

  return (
    <div>
      <div className="matchups" role="group" aria-label="选择两两对决">
        {PAIRS.map(([x, y], i) => (
          <button key={i} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
            {NAME[x]} 对 {NAME[y]}
          </button>
        ))}
      </div>
      <div className="voters">
        {VOTERS.map((v) => {
          const pick = v.prefs.indexOf(a) < v.prefs.indexOf(b) ? a : b;
          return (
            <div key={v.who} className="voter">
              <div className="who">{v.who}</div>
              <div className="pref">
                {v.prefs.map((p, i) => (
                  <span key={p}>
                    <b className={(p === a || p === b) && p === pick ? "pick" : ""}>{NAME[p]}</b>
                    {i < 2 ? <span className="sep"> &gt; </span> : null}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="match-result" aria-live="polite">
        {NAME[a]} 对 {NAME[b]}：{pickA.map((v) => v.who).join("、")}选{NAME[a]}，{pickB.map((v) => v.who).join("、")}选{NAME[b]}——
        <b>{NAME[winner]}胜</b>（{Math.max(pickA.length, pickB.length)}:{Math.min(pickA.length, pickB.length)}）。
      </p>
      <div className="cycle">
        <svg viewBox="0 0 420 164" role="img" aria-label="多数偏好成一个环：路胜医院，医院胜减税，减税胜路">
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="var(--stamp)" />
            </marker>
          </defs>
          {/* 环上的箭头：多数偏好的方向 */}
          <line x1={NODE[0].x + R + 4} y1={NODE[0].y} x2={NODE[1].x - R - 6} y2={NODE[1].y} stroke="var(--stamp)" strokeWidth={2} markerEnd="url(#arr)" />
          <line x1={NODE[1].x - 20} y1={NODE[1].y + R - 6} x2={NODE[2].x + 34} y2={NODE[2].y - R + 2} stroke="var(--stamp)" strokeWidth={2} markerEnd="url(#arr)" />
          <line x1={NODE[2].x - 34} y1={NODE[2].y - R + 2} x2={NODE[0].x + 20} y2={NODE[0].y + R - 6} stroke="var(--stamp)" strokeWidth={2} markerEnd="url(#arr)" />
          {NODE.map((n) => (
            <g key={n.k}>
              <circle cx={n.x} cy={n.y} r={R} fill="var(--paper)" stroke={n.k === a || n.k === b ? "var(--stamp)" : "var(--ink-3)"} strokeWidth={n.k === winner ? 3 : 1.5} />
              <text x={n.x} y={n.y + 5} textAnchor="middle">
                {NAME[n.k]}
              </text>
            </g>
          ))}
          <text x={210} y={24} textAnchor="middle" className="hot">
            多数偏好
          </text>
        </svg>
      </div>
      <p className="attachment-note">三场都是 2:1，每一场都是多数；合起来是一个环。谁最后赢了，取决于先比哪一场。</p>
    </div>
  );
}

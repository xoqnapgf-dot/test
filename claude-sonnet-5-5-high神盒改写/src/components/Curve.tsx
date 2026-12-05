import { useState } from "react";
import { units, unitNo, unitName, tagLabel } from "../content";
import { volumes } from "../content/front";

const W = 1000;
const H = 300;
const L = 24;
const R = 24;
const T = 54;
const B = 36;

const tagColor: Record<string, string> = {
  hook: "#35535f",
  payoff: "#a8281f",
  reversal: "#1c1e1b",
  loss: "#6b4a2b",
  reveal: "#4c6b4a",
  rest: "#9a9488",
};

function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export function Curve() {
  const [hover, setHover] = useState<number | null>(null);
  const n = units.length;
  const x = (i: number) => L + (i * (W - L - R)) / (n - 1);
  const y = (t: number) => H - B - (t / 10) * (H - T - B);
  const pts: [number, number][] = units.map((u, i) => [x(i), y(u.tension)]);

  // 卷的底色带
  const bands = volumes.map((v) => {
    const idx = units.map((u, i) => (u.vol === v.n ? i : -1)).filter((i) => i >= 0);
    const a = x(idx[0]) - (W - L - R) / (n - 1) / 2;
    const b = x(idx[idx.length - 1]) + (W - L - R) / (n - 1) / 2;
    return { v, a: Math.max(a, 0), b: Math.min(b, W) };
  });

  const h = hover !== null ? units[hover] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="各章张力曲线，按卷分段">
        {bands.map(({ v, a, b }, i) => (
          <g key={v.n}>
            <rect x={a} y={0} width={b - a} height={H} fill={i % 2 ? "rgba(28,30,27,0.035)" : "transparent"} />
            <text x={(a + b) / 2} y={22} textAnchor="middle" fontSize="23" fill="var(--color-ink)" fontWeight="600">
              卷{["一", "二", "三", "四", "五", "六"][v.n - 1]}
            </text>
            <text x={(a + b) / 2} y={44} textAnchor="middle" fontSize="19" fill="var(--color-mute)">
              {v.name}
            </text>
          </g>
        ))}
        {[0, 5, 10].map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--color-rule)" strokeWidth="1" strokeDasharray={t === 0 ? "" : "3 5"} />
            <text x={L} y={y(t) - 6} fontSize="20" fill="var(--color-mute)" fontFamily="var(--font-mono)">
              {t}
            </text>
          </g>
        ))}
        <path d={smooth(pts)} fill="none" stroke="var(--color-ink)" strokeWidth="2.4" strokeLinejoin="round" />
        {units.map((u, i) => {
          const primary = u.tags[0];
          const active = hover === i;
          return (
            <g
              key={u.id}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              role="link"
              aria-label={`${unitNo(u)} ${unitName(u)}，张力 ${u.tension}`}
              onClick={() => document.getElementById(`u-${u.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
              onKeyDown={(e) => {
                if (e.key === "Enter") document.getElementById(`u-${u.id}`)?.scrollIntoView({ behavior: "smooth" });
              }}
              style={{ cursor: "pointer", outline: "none" }}
            >
              <circle cx={pts[i][0]} cy={pts[i][1]} r="18" fill="transparent" />
              {u.kind === "int" ? (
                <rect x={pts[i][0] - 6} y={pts[i][1] - 6} width="12" height="12" fill="var(--color-paper)" stroke={tagColor[primary]} strokeWidth="2.4" />
              ) : (
                <circle cx={pts[i][0]} cy={pts[i][1]} r={active ? 9 : 6.5} fill={tagColor[primary]} stroke="var(--color-paper)" strokeWidth="2" />
              )}
            </g>
          );
        })}
        {[0, 9, 19, 29, 38].map((i) => (
          <text key={i} x={pts[i][0]} y={H - 10} textAnchor="middle" fontSize="20" fill="var(--color-mute)" fontFamily="var(--font-mono)">
            {units[i].kind === "ch" ? parseInt(units[i].id, 10) : units[i].id}
          </text>
        ))}
      </svg>
      <div className="min-h-[3.2rem] mt-1 text-sm text-mute">
        {h ? (
          <p>
            <span className="font-mono text-tide">{unitNo(h)}</span> · <span className="text-ink font-medium">{unitName(h)}</span> · 张力{" "}
            <span className="font-mono">{h.tension}</span> · {h.tags.map((t) => tagLabel[t]).join(" / ")}
          </p>
        ) : (
          <p>把鼠标放在圆点上（或用键盘 Tab）查看这一章；点击跳到细纲。方块是间章。</p>
        )}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-mute mt-1">
        {Object.entries(tagLabel).map(([k, v]) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: tagColor[k] }} />
            {v}（章的主要性质）
          </li>
        ))}
      </ul>
    </div>
  );
}

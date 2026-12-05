import { useState } from "react";

type Pt = {
  id: string;
  x: number;
  y: number;
  label: string;
  sub: string;
  kind: "sun" | "yomi" | "sand" | "village" | "shrine" | "city";
  anchor?: "start" | "end" | "middle";
  dy?: number;
};

const pts: Pt[] = [
  { id: "hinomisaki", x: 58, y: 168, label: "日御碕 · 日沉宫", sub: "守夜之宫 · 岛根半岛西端", kind: "sun", anchor: "start", dy: -16 },
  { id: "fumishima", x: 36, y: 186, label: "经岛", sub: "日沉宫原址 · 8/7 夕日神事", kind: "sun", anchor: "start", dy: 26 },
  { id: "sagiura", x: 150, y: 112, label: "鹭浦 / 鹈峠", sub: "铜山渔村 · 故事舞台", kind: "village", anchor: "middle", dy: -16 },
  { id: "inome", x: 268, y: 92, label: "猪目洞窟", sub: "《风土记》黄泉之坂·黄泉之穴", kind: "yomi", anchor: "middle", dy: -16 },
  { id: "inasa", x: 96, y: 252, label: "稻佐之滨", sub: "国让 · 神迎 · 换沙", kind: "sand", anchor: "start", dy: 24 },
  { id: "taisha", x: 168, y: 228, label: "出云大社", sub: "神座朝西（天日隅宫）", kind: "shrine", anchor: "start", dy: -14 },
  { id: "nagahama", x: 80, y: 330, label: "薗之长滨", sub: "三身之绳落地处 · 长滨神社", kind: "sand", anchor: "start", dy: 20 },
  { id: "matsue", x: 715, y: 212, label: "松江", sub: "主角从这里出发", kind: "city", anchor: "middle", dy: -14 },
  { id: "yomotsu", x: 905, y: 268, label: "黄泉比良坂", sub: "《古事记》伊赋夜坂 · 东出云町揖屋", kind: "yomi", anchor: "end", dy: 26 },
];

const color: Record<Pt["kind"], string> = {
  sun: "#e8b35a",
  yomi: "#9b7fb8",
  sand: "#e9dcc5",
  village: "#d9783f",
  shrine: "#b86a6f",
  city: "#8e8798",
};

export default function MythMap() {
  const [active, setActive] = useState<string | null>("sagiura");
  const a = pts.find((p) => p.id === active);

  return (
    <div className="card relative overflow-hidden rounded-2xl p-4 md:p-6">
      <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: "radial-gradient(60% 50% at 10% 55%, rgba(217,120,63,.25), transparent 70%)" }} />
      <div className="overflow-x-auto [scrollbar-width:thin]"><svg viewBox="0 0 1000 400" className="h-auto w-full min-w-[640px] select-none" role="img" aria-label="岛根半岛示意图：日御碕至黄泉比良坂">
        <defs>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1c1830" />
            <stop offset="1" stopColor="#0f1322" />
          </linearGradient>
          <linearGradient id="land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2b2238" />
            <stop offset="1" stopColor="#1c1826" />
          </linearGradient>
          <radialGradient id="sunG">
            <stop offset="0" stopColor="#ffe9b8" stopOpacity="0.9" />
            <stop offset="0.4" stopColor="#e8b35a" stopOpacity="0.5" />
            <stop offset="1" stopColor="#e8b35a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1000" height="400" fill="url(#sea)" />

        {/* 太阳的路径：东→西 */}
        <path d="M 980 40 C 700 -10, 300 -10, 20 60" fill="none" stroke="#e8b35a" strokeOpacity="0.25" strokeDasharray="3 7" />
        <circle r="26" fill="url(#sunG)">
          <animateMotion dur="18s" repeatCount="indefinite" path="M 980 40 C 700 -10, 300 -10, 20 60" />
        </circle>
        <circle r="5" fill="#ffe9b8">
          <animateMotion dur="18s" repeatCount="indefinite" path="M 980 40 C 700 -10, 300 -10, 20 60" />
        </circle>
        <text x="500" y="26" textAnchor="middle" fill="#e8b35a" fillOpacity="0.55" fontSize="11" letterSpacing="4">日の道 · 自东向西</text>

        {/* 岛根半岛（示意） */}
        <path
          d="M 30 175 C 40 140, 90 112, 150 108 C 210 100, 240 86, 290 88 C 380 90, 520 96, 650 112 C 760 124, 880 150, 985 180 L 985 215 C 900 205, 800 210, 720 236 C 640 262, 560 252, 480 244 C 380 236, 300 262, 230 250 C 190 243, 130 262, 104 262 C 72 250, 40 220, 30 175 Z"
          fill="url(#land)"
          stroke="#e9dcc5"
          strokeOpacity="0.25"
        />
        {/* 宍道湖 / 中海 */}
        <ellipse cx="560" cy="268" rx="120" ry="26" fill="#121a2c" stroke="#e9dcc5" strokeOpacity="0.15" />
        <text x="560" y="272" textAnchor="middle" fill="#8e8798" fontSize="11" letterSpacing="3">宍道湖</text>
        <ellipse cx="830" cy="232" rx="70" ry="18" fill="#121a2c" stroke="#e9dcc5" strokeOpacity="0.15" />
        <text x="830" y="236" textAnchor="middle" fill="#8e8798" fontSize="10" letterSpacing="3">中海</text>
        {/* 出云平野 / 本土 */}
        <path d="M 70 262 C 110 300, 150 330, 160 400 L 1000 400 L 1000 215 C 900 215, 820 250, 760 262 C 700 276, 640 300, 560 300 C 470 300, 420 268, 360 268 C 280 270, 200 262, 70 262 Z" fill="#1a1622" stroke="#e9dcc5" strokeOpacity="0.12" />
        {/* 薗之长滨 海岸线 */}
        <path d="M 96 256 C 84 290, 76 330, 70 380" fill="none" stroke="#e9dcc5" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="2 5" />

        {/* 西 / 东 标注 */}
        <text x="14" y="390" fill="#e8b35a" fillOpacity="0.6" fontSize="12" letterSpacing="4">西 · 日沉</text>
        <text x="986" y="390" textAnchor="end" fill="#9b7fb8" fillOpacity="0.8" fontSize="12" letterSpacing="4">东 · 黄泉坂</text>

        {/* 连线：鹭浦 ↔ 两端 */}
        <path d="M 58 168 Q 100 120 150 112 Q 210 96 268 92" fill="none" stroke="#d9783f" strokeOpacity={active === "sagiura" ? 0.7 : 0.2} strokeWidth="1.5" strokeDasharray="4 4" />

        {pts.map((p) => {
          const isA = p.id === active;
          const c = color[p.kind];
          return (
            <g
              key={p.id}
              className="cursor-pointer"
              onMouseEnter={() => setActive(p.id)}
              onClick={() => setActive(p.id)}
              onFocus={() => setActive(p.id)}
              tabIndex={0}
              role="button"
              aria-label={`${p.label}：${p.sub}`}
            >
              <circle cx={p.x} cy={p.y} r={isA ? 16 : 10} fill={c} fillOpacity={isA ? 0.22 : 0.1} />
              <circle cx={p.x} cy={p.y} r={isA ? 5 : 3.5} fill={c} />
              {isA && (
                <circle cx={p.x} cy={p.y} r="8" fill="none" stroke={c} strokeOpacity="0.7">
                  <animate attributeName="r" from="6" to="24" dur="1.8s" repeatCount="indefinite" />
                  <animate attributeName="stroke-opacity" from="0.7" to="0" dur="1.8s" repeatCount="indefinite" />
                </circle>
              )}
              <text
                x={p.x + (p.anchor === "end" ? -10 : p.anchor === "start" ? 10 : 0)}
                y={p.y + (p.dy ?? -14)}
                textAnchor={p.anchor ?? "middle"}
                fill={isA ? "#fff" : "#e9dcc5"}
                fillOpacity={isA ? 1 : 0.85}
                fontSize={isA ? 14 : 12.5}
                fontWeight={isA ? 600 : 400}
                letterSpacing="1"
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg></div>

      <div className="mt-4 flex flex-col gap-2 border-t border-sand/10 pt-4 md:flex-row md:items-center md:justify-between">
        <div className="min-h-[3rem]">
          {a && (
            <p className="text-sm leading-7 text-ash">
              <span className="mr-2 inline-block h-2 w-2 rounded-full align-middle" style={{ background: color[a.kind] }} />
              <span className="font-semibold text-sand">{a.label}</span>
              <span className="mx-2 text-fog">—</span>
              {a.sub}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] tracking-wider text-fog">
          {(
            [
              ["sun", "日 · 守夜"],
              ["yomi", "黄泉之门"],
              ["sand", "沙 · 绳"],
              ["village", "故事舞台"],
              ["shrine", "大社"],
            ] as const
          ).map(([k, t]) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <i className="inline-block h-2 w-2 rounded-full" style={{ background: color[k] }} />
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

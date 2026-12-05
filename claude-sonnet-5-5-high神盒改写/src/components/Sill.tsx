// 窗台上的石头：每付出一个概念，就有一块石头落回父亲的被角，徐姐把它放上窗台。
const stones = [
  { w: "回", ch: "3", x: 96, ry: 15 },
  { w: "数", ch: "6", x: 208, ry: 13 },
  { w: "久", ch: "8", x: 320, ry: 16 },
  { w: "你", ch: "11", x: 432, ry: 14 },
  { w: "名", ch: "14", x: 544, ry: 15 },
  { w: "不够", ch: "16", x: 656, ry: 13 },
];

export function Sill() {
  return (
    <svg viewBox="0 0 760 150" className="w-full h-auto" role="img" aria-label="窗台上依次出现六块石头：回、数、久、你、名、不够">
      <line x1="20" x2="740" y1="86" y2="86" stroke="var(--color-ink)" strokeWidth="3" />
      <line x1="20" x2="740" y1="92" y2="92" stroke="var(--color-rule)" strokeWidth="1" />
      {stones.map((s, i) => (
        <g key={s.w}>
          <text x={s.x} y="30" textAnchor="middle" fontSize="15" fontFamily="var(--font-mono)" fill="var(--color-mute)">
            第 {s.ch} 章
          </text>
          <ellipse cx={s.x} cy={86 - s.ry + 1} rx={s.ry + 14 + (i % 2) * 3} ry={s.ry} fill="#2c2f2b" />
          <ellipse cx={s.x - 6} cy={86 - s.ry - 3} rx="7" ry="3" fill="rgba(255,255,255,0.12)" />
          <text x={s.x} y="124" textAnchor="middle" fontSize="22" fill="var(--color-ink)" fontWeight="600">
            {s.w}
          </text>
        </g>
      ))}
      <text x="20" y="144" fontSize="14" fill="var(--color-red)" fontFamily="var(--font-hand)">
        零点在窗台
      </text>
    </svg>
  );
}

// 水准路线图：从基点 BM 出发，一路读数向上，再沿另一条线回到起点。
// 开着的是闭合差，合上的是结局。
interface Props {
  closed?: boolean;
  className?: string;
}

export function Loop({ closed = false, className = "" }: Props) {
  const up: [number, number][] = [];
  for (let i = 0; i < 13; i++) {
    up.push([46 + i * 44, 176 - i * 11 - (i % 2) * 7]);
  }
  const top = up[up.length - 1];
  const gap = closed ? 0 : 40;
  const down: [number, number][] = [];
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    down.push([top[0] - i * 44, top[1] + (176 - gap - top[1]) * t + Math.sin(i * 1.7) * 3 * (1 - t)]);
  }
  down[12] = [46, 176 - gap];
  const d1 = up.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  const d2 = down.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  return (
    <svg
      viewBox="0 0 640 230"
      role="img"
      aria-label={closed ? "闭合差为零的水准路线" : "没有闭合的水准路线，起点处留着一个差"}
      className={className}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1="20" x2="620" y1={36 + i * 38} y2={36 + i * 38} stroke="var(--color-rule)" strokeWidth="0.6" />
      ))}
      <path d={d1} fill="none" stroke="var(--color-ink)" strokeWidth="1.6" className="loop-draw" pathLength={1} />
      <path
        d={d2}
        fill="none"
        stroke="var(--color-tide)"
        strokeWidth="1.4"
        strokeDasharray="5 4"
        className="loop-draw loop-draw-2"
        pathLength={1}
      />
      {up.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={i === 0 ? 4.4 : 2.6} fill={i === 0 ? "var(--color-ink)" : "var(--color-paper)"} stroke="var(--color-ink)" strokeWidth="1.2" />
      ))}
      <text x="46" y="206" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="18" fill="var(--color-ink)">
        BM
      </text>
      {!closed && (
        <g className="loop-gap">
          <line x1="30" x2="30" y1="176" y2={176 - gap} stroke="var(--color-red)" strokeWidth="2" />
          <line x1="24" x2="36" y1="176" y2="176" stroke="var(--color-red)" strokeWidth="1.4" />
          <line x1="24" x2="36" y1={176 - gap} y2={176 - gap} stroke="var(--color-red)" strokeWidth="1.4" />
          <text x="62" y={176 - gap / 2 + 4} fontFamily="var(--font-mono)" fontSize="20" fill="var(--color-red)">
            Δ ≠ 0
          </text>
        </g>
      )}
      {closed && (
        <text x="62" y="160" fontFamily="var(--font-mono)" fontSize="20" fill="var(--color-red)">
          Δ = 0.0000
        </text>
      )}
    </svg>
  );
}

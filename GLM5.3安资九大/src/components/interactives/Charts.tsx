import { useWidth } from "../../lib/hooks";

const YEARS: [number, number][] = [
  [1964, 112386],
  [1965, 230991],
  [1966, 382010],
  [1967, 228263],
  [1968, 296406],
  [1969, 283586],
  [1970, 162746],
  [1971, 94092],
  [1972, 49514],
  [1973, 646],
];

export function DraftByYear() {
  const [ref, W] = useWidth<HTMLDivElement>(300);
  const H = 200;
  const padL = 6;
  const padR = 6;
  const padT = 26;
  const padB = 28;
  const max = 400000;
  const bw = (W - padL - padR) / YEARS.length;
  const wan = (n: number) => (n / 10000).toFixed(1).replace(/\.0$/, "") + "万";
  const showAll = W >= 470;
  return (
    <div ref={ref}>
      <svg className="chart" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="越南战争各年征召人数">
        <line className="axis" x1={padL} x2={W - padR} y1={H - padB} y2={H - padB} />
        {YEARS.map(([y, n], i) => {
          const h = (H - padT - padB) * (n / max);
          const x = padL + i * bw;
          const hot = y === 1966;
          return (
            <g key={y}>
              <title>
                {y} 年：{n.toLocaleString("en-US")} 人
              </title>
              <rect className={`bar ${hot ? "hot" : ""}`} x={x + 4} y={H - padB - h} width={Math.max(4, bw - 8)} height={h} rx={2} />
              {(showAll || hot || y === 1973) && (
                <text x={x + bw / 2} y={H - padB - h - 6} textAnchor="middle" className={hot ? "hot" : ""}>
                  {wan(n)}
                </text>
              )}
              <text x={x + bw / 2} y={H - padB + 16} textAnchor="middle">
                {String(y).slice(2)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="attachment-note">每年被征入伍的人数（横轴是年份后两位）。1966 年的峰值 382,010 人；1973 年只剩 646 人。</p>
    </div>
  );
}

const ROWS: [string, number, boolean][] = [
  ["新加坡", 195, false],
  ["日本", 193, false],
  ["法国", 192, false],
  ["德国", 192, false],
  ["西班牙", 192, false],
  ["意大利", 192, false],
  ["阿富汗", 26, true],
  ["叙利亚", 27, true],
  ["伊拉克", 31, true],
];

export function Passport() {
  const [ref, W] = useWidth<HTMLDivElement>(300);
  const rowH = 26;
  const gap = 18;
  const H = ROWS.length * rowH + gap + 8;
  const labelW = W < 380 ? 58 : 76;
  const max = 200;
  const barW = W - labelW - 44;
  let yy = 8;
  return (
    <div ref={ref}>
      <svg className="chart" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="2025 年亨利护照指数：免签目的地数量">
        {ROWS.map(([name, v, low], i) => {
          const y = yy;
          yy += rowH + (i === 5 ? gap : 0);
          return (
            <g key={name}>
              <text x={labelW - 8} y={y + 15} textAnchor="end">
                {name}
              </text>
              <rect className={`bar ${low ? "hot" : ""}`} x={labelW} y={y + 4} width={(barW * v) / max} height={14} rx={2} />
              <text x={labelW + (barW * v) / max + 6} y={y + 15} className={low ? "hot" : ""}>
                {v}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="attachment-note">2025 年亨利护照指数，共 227 个目的地，中间名次略。第一名和最后一名差 169 个目的地。</p>
    </div>
  );
}

export function Medallion() {
  const rows: [string, string, string, boolean][] = [
    ["1937", "$10", "一枚牌照的初始价格；上限 13,585 枚", false],
    ["2013", "$1,300,000", "拍卖会上的成交价；上限 13,587 枚", true],
    ["2024", "< $250,000", "网约车不占牌照；要价，贷款还在", false],
  ];
  return (
    <ol className="tags">
      {rows.map(([yr, pr, ds, hot]) => (
        <li key={yr} className="tag">
          <span className="yr">{yr}</span>
          <span className={`pr ${hot ? "hot" : ""}`}>{pr}</span>
          <span className="ds">{ds}</span>
        </li>
      ))}
    </ol>
  );
}

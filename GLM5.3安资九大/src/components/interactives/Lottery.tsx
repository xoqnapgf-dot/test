import { useState } from "react";
import data from "../../data/draft1970.json";
import { useWidth } from "../../lib/hooks";

const NUMS = data as Record<string, number>;
const DIM = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // 抽签含 2 月 29 日
const PAD = (n: number) => String(n).padStart(2, "0");

const MONTH_AVG = (() => {
  const sums = Array(12).fill(0);
  const cnt = Array(12).fill(0);
  for (const [k, v] of Object.entries(NUMS)) {
    const m = parseInt(k.slice(0, 2), 10) - 1;
    sums[m] += v;
    cnt[m] += 1;
  }
  return sums.map((s, i) => s / cnt[i]);
})();

export function Lottery() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [day, setDay] = useState(Math.min(today.getDate(), DIM[today.getMonth()]));
  const [ref, W] = useWidth<HTMLDivElement>(300);

  const days = DIM[month - 1];
  const effDay = Math.min(day, days);
  const key = `${PAD(month)}-${PAD(effDay)}`;
  const num = NUMS[key] ?? 0;
  const called = num > 0 && num <= 195;

  const H = 210;
  const padL = 8;
  const padR = 8;
  const padT = 24;
  const padB = 30;
  const bw = (W - padL - padR) / 12;
  const maxV = 366;
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / maxV);
  const roomy = W >= 520;

  return (
    <div>
      <div className="fields">
        <div className="field">
          <label htmlFor="lot-m">出生月</label>
          <select id="lot-m" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1} 月
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="lot-d">出生日</label>
          <select id="lot-d" value={effDay} onChange={(e) => setDay(Number(e.target.value))}>
            {Array.from({ length: days }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1} 日
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className="big-num" aria-live="polite">
            {String(num).padStart(3, "0")}
          </span>
          <span className={`verdict ${called ? "" : "safe"}`}>{called ? "1970 年会被征召" : "1970 年没轮到"}</span>
        </div>
      </div>
      <div ref={ref}>
        <svg className="chart" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="1969 年抽签各月平均号码">
          <line className="axis" x1={padL} x2={W - padR} y1={H - padB} y2={H - padB} />
          {MONTH_AVG.map((v, i) => {
            const hot = i + 1 === month;
            const showVal = roomy || hot || i === 0 || i === 11;
            return (
              <g key={i}>
                <title>
                  {i + 1} 月：平均 {v.toFixed(1)} 号
                </title>
                <rect className={`bar ${hot ? "hot" : ""}`} x={padL + i * bw + 3} y={y(v)} width={Math.max(4, bw - 6)} height={H - padB - y(v)} rx={2} />
                {showVal && (
                  <text x={padL + i * bw + bw / 2} y={y(v) - 6} textAnchor="middle" className={hot ? "hot" : ""}>
                    {v.toFixed(0)}
                  </text>
                )}
                <text x={padL + i * bw + bw / 2} y={H - padB + 17} textAnchor="middle" className={hot ? "hot" : ""}>
                  {roomy ? `${i + 1}月` : i + 1}
                </text>
              </g>
            );
          })}
          <line className="rule" x1={padL} x2={W - padR} y1={y(195)} y2={y(195)} />
          <rect x={W - padR - 30} y={y(195) - 15} width={30} height={13} fill="var(--paper-2)" />
          <text x={W - padR} y={y(195) - 5} textAnchor="end">
            195
          </text>
        </svg>
      </div>
      <p className="attachment-note">
        横轴是月份。柱子是各月出生者的平均号码，越低越先被征；红柱是你选的月份。虚线是 195——1970 年实际征召到的最后一号。12 月的均值 121.5，1 月 201.2：胶囊按月份装罐，没有摇匀。
      </p>
    </div>
  );
}

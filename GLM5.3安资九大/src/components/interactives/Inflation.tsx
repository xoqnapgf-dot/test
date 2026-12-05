import { useState } from "react";

export function Inflation() {
  const [rate, setRate] = useState(2);
  const [years, setYears] = useState(35);
  const value = 100 / Math.pow(1 + rate / 100, years);
  const half = rate > 0 ? Math.log(2) / Math.log(1 + rate / 100) : Infinity;
  const remaining = Math.round(value);

  return (
    <div>
      <div className="ranges">
        <label className="range">
          <span className="ticks">
            <span>通胀率</span>
            <output>{rate.toFixed(1)}%</output>
          </span>
          <input type="range" min={0} max={20} step={0.5} value={rate} onChange={(e) => setRate(Number(e.target.value))} aria-label="通胀率" />
          <span className="ticks">
            <span>0</span>
            <span className={rate === 2 ? "hot" : ""} style={{ color: rate === 2 ? "var(--stamp)" : undefined, fontFamily: "var(--font-mono)", fontSize: 12 }}>
              2% 大多数央行的目标
            </span>
            <span>20%</span>
          </span>
        </label>
        <label className="range">
          <span className="ticks">
            <span>年数</span>
            <output>{years} 年</output>
          </span>
          <input type="range" min={1} max={50} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} aria-label="年数" />
          <span className="ticks">
            <span>1</span>
            <span>35 年</span>
            <span>50</span>
          </span>
        </label>
      </div>
      <div className="result-row">
        <span className="lbl">100 元的购买力</span>
        <span className="big-num">{value.toFixed(1)} 元</span>
        <span className="lbl">减半需要 {Number.isFinite(half) ? half.toFixed(0) : "—"} 年</span>
      </div>
      <div className="coins" aria-hidden="true">
        {Array.from({ length: 100 }, (_, i) => (
          <span key={i} className={`coin ${i < remaining ? "" : "lost"}`} />
        ))}
      </div>
      <p className="attachment-note">一百个方块是一百块钱，深色是还剩下的购买力。2%、35 年，剩一半。</p>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { CPI_START, CPI_END, cpiAt } from '../../data/cpi';

const BASE_YEAR = 1913;
const BASE = cpiAt(BASE_YEAR); // 9.9

function xOf(year: number) { return ((year - CPI_START) / (CPI_END - CPI_START)) * 100; }
function ppOf(year: number) { return (100 * BASE) / cpiAt(year); }
function yOf(pp: number) { return 100 - pp; }

const X_TICKS = [1913, 1940, 1970, 2000, 2025];
const Y_TICKS = [100, 50, 0];

export default function DollarSlider() {
  const [year, setYear] = useState(CPI_END);
  const paths = useMemo(() => {
    let line = '';
    let active = '';
    for (let y = CPI_START; y <= CPI_END; y++) {
      const cmd = `${y === CPI_START ? 'M' : 'L'}${xOf(y).toFixed(3)},${yOf(ppOf(y)).toFixed(3)} `;
      line += cmd;
      if (y <= year) active += cmd;
    }
    const areaPath = `${active}L${xOf(Math.min(year, CPI_END)).toFixed(3)},100 L0,100 Z`;
    return { line, active, areaPath };
  }, [year]);

  const pp = ppOf(year);
  const cost = (100 * cpiAt(year)) / BASE;
  const yoy = year > CPI_START ? (cpiAt(year) / cpiAt(year - 1) - 1) * 100 : 0;
  const pct = xOf(year);
  const fmt = (v: number) => v.toLocaleString('zh-CN', { maximumFractionDigits: v < 10 ? 2 : 0 });

  return (
    <figure className="plate interactive wide">
      <div className="plate-head">
        <span className="ttl">1913 年的 100 美元，后来怎么样了</span>
        <span className="hint">拖动年份 · 美国城市消费者物价指数</span>
      </div>
      <div className="dollar-top">
        <div className="readout">
          <div className="lbl">攥在手里不动的 100 美元（1913）</div>
          <div className="val">{year === BASE_YEAR ? '100.00' : fmt(pp)}<small>美元 · {year} 年的购买力</small></div>
        </div>
        <div className="readout">
          <div className="lbl">1913 年值 100 美元的东西</div>
          <div className="val">{fmt(cost)}<small>美元 · {year} 年要花的钱</small></div>
        </div>
      </div>
      <div className="chart-wrap" style={{ paddingLeft: '2.4rem', paddingRight: '0.4rem' }}>
        <div className="chart">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={paths.line} fill="none" stroke="rgba(33,28,23,0.22)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path d={paths.areaPath} fill="rgba(163,122,44,0.18)" />
            <path d={paths.active} fill="none" stroke="#a37a2c" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            <line x1={pct} x2={pct} y1="0" y2="100" stroke="#9b2d22" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeDasharray="4 3" />
            <circle cx={pct} cy={yOf(pp)} r="1.4" fill="#9b2d22" vectorEffect="non-scaling-stroke" />
          </svg>
          {X_TICKS.map((t) => <span key={t} className="xl" style={{ left: `${xOf(t)}%` }}>{t}</span>)}
          {Y_TICKS.map((t) => <span key={t} className="yl" style={{ top: `${yOf(t)}%` }}>{t}</span>)}
        </div>
      </div>
      <input
        className="range" type="range" min={CPI_START} max={CPI_END} step={1} value={year}
        onChange={(e) => setYear(Number(e.target.value))}
        style={{ ['--pct' as string]: `${pct}%` }}
        aria-label="选择年份"
      />
      <div className="range-ticks"><span>1913</span><span>1950</span><span>1980</span><span>2025</span></div>
      <figcaption className="plate-note">
        {yoy < -0.5
          ? <>这一年物价下跌了 {Math.abs(yoy).toFixed(1)}%——通缩。被偷的是欠债的人，他们的债一分没少，收入却缩了水。</>
          : null}
        <div style={{ marginTop: '0.4rem' }}>数据：美国劳工统计局 CPI-U 年均值（1982–84 = 100），经明尼阿波利斯联储整理。购买力 = 100 × 9.9 ÷ 当年指数。1929–1933 年物价连续下跌，曲线上翘的那一段就是。</div>
      </figcaption>
    </figure>
  );
}

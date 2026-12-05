import { useMemo, useState } from "react";
import { Lightbulb, Zap, Thermometer, DollarSign, Gauge } from "lucide-react";

/** 与 §01 记录自洽：80,000 lx 对应 216 个灯位、总输入约 1.12 MW、散热约 1.2 MW */
const LUX_PER_LAMP = 750;      // 单个灯位对 9m 半径腔室中心的有效照度贡献
const FIXTURE_KW = 5.2;        // 单个灯位总输入（含驱动、线路与就地整流）
const HEAT_FACTOR = 1.07;      // 含冷冻水循环泵组与配电损耗
const PRICE = 0.11;            // USD / kWh

const MARKS = [80000, 90000, 100000, 120000, 150000];

export default function LightingBudget() {
  const [target, setTarget] = useState(80000);

  const calc = useMemo(() => {
    const lamps = Math.ceil(target / LUX_PER_LAMP);
    // 双重覆盖（每处 ≥ 2 个独立光源）→ 约 2 倍灯位，另加 N+2 冗余
    const installed = lamps * 2 + 2;
    const kw = (installed * FIXTURE_KW);
    const heatKw = kw * HEAT_FACTOR;
    const yearly = kw * 8760 * PRICE;
    return { lamps, installed, kw, heatKw, yearly };
  }, [target]);

  const maxLamps = Math.ceil(150000 / LUX_PER_LAMP) * 2 + 2;
  const ratio = calc.installed / maxLamps;

  return (
    <div className="my-6 overflow-hidden rounded-[4px] border border-[var(--border2)] bg-[var(--panel)]">
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border)] px-4 py-2.5">
        <Gauge size={13} className="text-[var(--accent)]" />
        <span className="microlabel text-[var(--muted)]!">工程设计推演 · 照明预算</span>
        <span className="mono ml-auto text-[9.5px] tracking-[0.15em] text-[var(--subtle)]">模型 v2.2 · 估算</span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="lux-target" className="microlabel">中心照度设定</label>
          <span className="mono text-[22px] leading-none text-[var(--accent)]">
            {target.toLocaleString()} <span className="text-[10px] text-[var(--subtle)]">lx</span>
          </span>
        </div>
        <input
          id="lux-target"
          type="range"
          className="lux-slider mt-3"
          min={80000}
          max={150000}
          step={5000}
          value={target}
          onChange={(e) => setTarget(Number(e.target.value))}
          aria-label="目标中心照度"
        />
        <div className="mt-2 flex justify-between">
          {MARKS.map((m) => (
            <button
              key={m}
              onClick={() => setTarget(m)}
              className={`mono text-[8.5px] tracking-[0.08em] transition-colors ${target === m ? "text-[var(--accent)]" : "text-[var(--subtle)] hover:text-[var(--muted)]"}`}
            >
              {m / 1000}k
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-[3px] border border-[var(--border)] bg-[var(--border)] sm:grid-cols-4">
          {[
            { icon: Lightbulb, k: "装灯数量（含冗余）", v: `${calc.installed}`, u: "盏" },
            { icon: Zap, k: "电功率", v: `${(calc.kw / 1000).toFixed(2)}`, u: "MW" },
            { icon: Thermometer, k: "散热负荷", v: `${(calc.heatKw / 1000).toFixed(2)}`, u: "MW" },
            { icon: DollarSign, k: "年度电费（估）", v: `${(calc.yearly / 1e6).toFixed(2)}`, u: "M USD" },
          ].map((c) => (
            <div key={c.k} className="bg-[var(--panel2)] px-3 py-3.5">
              <div className="mb-1 flex items-center gap-1.5 text-[var(--subtle)]">
                <c.icon size={10} />
                <span className="mono text-[8.5px] tracking-[0.08em]">{c.k}</span>
              </div>
              <div className="mono text-[19px] leading-none text-[var(--text)]">
                {c.v}<span className="ml-1 text-[9px] text-[var(--subtle)]">{c.u}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 量级对比条 */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="microlabel !text-[8.5px]">相对照明负荷</span>
            <span className="mono text-[9px] tracking-[0.1em] text-[var(--subtle)]">
              最低下限 80k → 上限 150k
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[#fff4cf] transition-all duration-300"
              style={{ width: `${Math.max(8, ratio * 100)}%`, boxShadow: "0 0 12px rgba(230,185,79,.5)" }}
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            <span className="mono text-[9px] text-[var(--subtle)]">基准亮度贡献 ≈ {LUX_PER_LAMP.toLocaleString()} lx / 盏</span>
            <span className="mono text-[9px] text-[var(--subtle)]">双重覆盖 ×2</span>
            <span className="mono text-[9px] text-[var(--subtle)]">冗余 N+2</span>
          </div>
        </div>

        <div className="mt-4 rounded-[3px] border border-[var(--border)] bg-[var(--bg2)] px-3.5 py-2.5">
          <p className="m-0 text-[11.5px] leading-[1.85] text-[var(--muted)]">
            {target === 80000
              ? "当前为《手册》下限。任何进一步下调都必须先由研究与安全负责人联签，并说明缩小保护余量的依据。"
              : "高于下限的设定会增加热负荷与年电费，但不改变风险等级——风险由保管构型与人员规程控制，而非亮度数值本身。"}
          </p>
        </div>
      </div>
    </div>
  );
}

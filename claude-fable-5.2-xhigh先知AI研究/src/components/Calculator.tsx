import { useId, useState } from "react";
import { arch, derive, epochUtil, int, p3, sci, usd } from "../lib/model";
import { cn } from "../utils/cn";

interface F {
  nActT: number;
  tokensT: number;
  gw: number;
  utilPct: number;
  capexB: number;
  life: number;
  elec: number;
  exp: number;
}

const U = Number((epochUtil * 100).toFixed(2));
const presets: { name: string; v: F }[] = [
  { name: "乐观", v: { nActT: 1, tokensT: 400, gw: 1, utilPct: U, capexB: 47.3, life: 4, elec: 0.1, exp: 2 } },
  { name: "中性", v: { nActT: Number((arch.nAct / 1e12).toFixed(3)), tokensT: 1000, gw: 2, utilPct: U, capexB: 47.3, life: 4, elec: 0.1, exp: 3 } },
  { name: "悲观", v: { nActT: 10, tokensT: 3000, gw: 10, utilPct: U, capexB: 47.3, life: 4, elec: 0.1, exp: 5 } },
];

const fields: { k: keyof F; label: string; unit: string; step: number; min: number }[] = [
  { k: "nActT", label: "激活参数", unit: "T", step: 0.1, min: 0.001 },
  { k: "tokensT", label: "训练 tokens", unit: "T", step: 50, min: 1 },
  { k: "gw", label: "园区功率", unit: "GW", step: 0.5, min: 0.01 },
  { k: "utilPct", label: "利用率（对 FP8 标称）", unit: "%", step: 1, min: 1 },
  { k: "capexB", label: "全栈资本开支", unit: "$B/GW", step: 1, min: 1 },
  { k: "life", label: "折旧年限", unit: "年", step: 0.5, min: 0.5 },
  { k: "elec", label: "电价", unit: "$/kWh", step: 0.01, min: 0 },
  { k: "exp", label: "实验倍数", unit: "×", step: 0.5, min: 1 },
];

function Field({ label, unit, value, step, min, onChange }: { label: string; unit: string; value: number; step: number; min: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-[0.78rem] leading-[1.5] text-muted">
        {label}
      </label>
      <div className="mt-1 flex items-center rounded-md border border-line bg-paper focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : ""}
          step={step}
          min={min}
          onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
          className="num min-h-11 w-full min-w-0 bg-transparent px-3 text-[1rem] text-ink outline-none"
        />
        <span className="pr-3 text-[0.75rem] whitespace-nowrap text-muted">{unit}</span>
      </div>
    </div>
  );
}

export function Calculator() {
  const [f, setF] = useState<F>(presets[1].v);
  const ok = fields.every(({ k, min }) => Number.isFinite(f[k]) && f[k] >= min);
  const r = ok
    ? derive({ nAct: f.nActT * 1e12, tokens: f.tokensT * 1e12, gw: f.gw, util: f.utilPct / 100, capexPerGW: f.capexB, lifeYears: f.life, elec: f.elec, expMult: f.exp })
    : null;
  const out: [string, string][] = r
    ? [
        ["训练算力", `${sci(r.flop)} FLOP`],
        ["相对 GPT-6 Astra", `${p3(r.xAstra)}×`],
        ["Rubin GPU 数", int(r.gpus)],
        ["训练时长（100% 可用）", `${p3(r.days)} 天`],
        ["硬件摊销", usd(r.hw)],
        ["电费", `${usd(r.power)}（${int(r.gwh)} GWh）`],
        ["最终训练成本", usd(r.run)],
        ["含实验的算力成本", usd(r.run * f.exp)],
        ["预测 ECI", `${r.eci.toFixed(1)}（${r.eciLo.toFixed(0)}–${r.eciHi.toFixed(0)}）`],
      ]
    : [];
  return (
    <div className="my-5 max-w-[56rem] rounded-md border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="载入预设">
        <span className="mr-1 text-[0.8rem] text-muted">载入预设</span>
        {presets.map((p) => {
          const on = fields.every(({ k }) => f[k] === p.v[k]);
          return (
            <button
              key={p.name}
              type="button"
              aria-pressed={on}
              onClick={() => setF(p.v)}
              className={cn(
                "min-h-11 rounded-md border px-4 text-[0.88rem] transition-colors",
                on ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink hover:border-ink active:bg-line",
              )}
            >
              {p.name}
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-2 items-end gap-x-3 gap-y-3 md:grid-cols-4">
        {fields.map((fd) => (
          <Field key={fd.k} label={fd.label} unit={fd.unit} step={fd.step} min={fd.min} value={f[fd.k]} onChange={(v) => setF((s) => ({ ...s, [fd.k]: v }))} />
        ))}
      </div>
      <div className="mt-5 border-t border-line pt-4" aria-live="polite">
        {r ? (
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {out.map(([l, v]) => (
              <div key={l} className="flex items-baseline justify-between gap-3 border-b border-line/60 pb-2">
                <dt className="text-[0.82rem] text-muted">{l}</dt>
                <dd className="num text-right text-[0.95rem] font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-[0.9rem] text-accent">有输入为空或低于下限，请填入正数后查看结果。</p>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react'
import { B, T, calculate, fmt, money, results, scenarios, sci } from '../research/model'
import { Icon } from './Icons'

const fields = [
  { key: 'active', label: '激活参数', unit: 'B', min: 1, max: 10000, step: 1 },
  { key: 'tokens', label: '训练位置', unit: 'T tokens', min: 0.01, max: 1000, step: 0.01 },
  { key: 'mfu', label: '运行利用率 MFU', unit: '%', min: 1, max: 100, step: 1 },
  { key: 'uptime', label: '集群可用率', unit: '%', min: 1, max: 100, step: 1 },
  { key: 'gpus', label: '并行 H100 数量', unit: '张', min: 1, max: 1000000, step: 1 },
  { key: 'price', label: '租用单价', unit: '$ / 卡时', min: 0.01, max: 100, step: 0.01 },
]
function preset(i: number): Record<string, string> {
  const s = scenarios[i]
  return { active: `${s.activeB}`, tokens: `${Number((results[i].tokens / T).toFixed(9))}`, mfu: `${s.mfu * 100}`, uptime: `${s.uptime * 100}`, gpus: `${s.gpus}`, price: `${s.price}` }
}
export function Calculator() {
  const [scenario, setScenario] = useState(1)
  const [values, setValues] = useState(preset(1))
  const change = (i: number) => { setScenario(i); setValues(preset(i)) }
  const invalid = fields.some(f => values[f.key].trim() === '' || !Number.isFinite(+values[f.key]) || +values[f.key] < f.min || +values[f.key] > f.max) || !Number.isInteger(+values.gpus) || +values.active > scenarios[scenario].totalB
  const r = invalid ? null : calculate({ ...scenarios[scenario], activeB: +values.active, mfu: +values.mfu / 100, uptime: +values.uptime / 100, gpus: +values.gpus, price: +values.price }, +values.tokens * T)
  const minCards = Math.ceil(scenarios[scenario].totalB * 16 / (80 * 0.9))
  return <div className="calculator"><p className="modal-description">替换输入，实时重算资源与预算。试算不会改写报告中的基准值。</p>
    <div className="scenario-switch" aria-label="选择情景预设">{scenarios.map((s, i) => <button key={s.id} aria-pressed={scenario === i} className={scenario === i ? 'selected' : ''} onClick={() => change(i)}>{s.name}情景</button>)}</div>
    <div className="calc-fields">{fields.map(f => <label key={f.key}><span>{f.label}</span><div className="input-unit"><input aria-label={f.label} type="number" value={values[f.key]} min={f.min} max={f.max} step={f.step} onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))}/><small>{f.unit}</small></div></label>)}</div>
    <div className="calc-results" aria-live="polite">{r ? <><div className="calc-output-heading"><span className="evidence-dot estimate"/>工程推演 <span className="mono">ESTIMATE</span></div><dl>
      <div><dt>预训练计算量</dt><dd>{sci(r.flop)} <small>FLOP</small></dd></div><div><dt>预训练卡时</dt><dd>{fmt(r.hours / 1e6, 3)}M <small>GPU-h</small></dd></div>
      <div><dt>运行时长 / 项目周期</dt><dd>{fmt(r.days, 1)} 天 / {r.weeks} 周</dd></div><div><dt>预训练租金</dt><dd>{money(r.rent)}</dd></div>
      <div className="calc-total"><dt>项目总预算</dt><dd>{money(r.total)}</dd></div></dl>
      <p className="calc-formula mono">F = 6 × {fmt(r.s.activeB * B / B, 0)}B × {fmt(r.tokens / T)}T<br/>H = F / (989T × {fmt(r.s.mfu)} × {fmt(r.s.uptime)} × 3,600)</p></> : <p className="validation-message">请填写有效数字；利用率应在 1% 至 100%，卡数须为正整数，激活参数不能大于总参数。</p>}</div>
    {r && +values.gpus < minCards && <p className="validation-message">显存约束未满足：按 16 字节/参数的分片训练状态、90% 可用显存，至少需要 {minCards} 张卡。上述数字仅为算术外推，不是可运行配置。</p>}
    <div className="calc-footer"><span>其余假设沿用所选情景，电费不重复计入。</span><button className="text-button" onClick={() => change(scenario)}><Icon name="reset" size={14}/>恢复预设</button></div>
  </div>
}
export const ACCESS_DATE = '2026-11-18'
export const B = 1e9
export const T = 1e12
export const HW = { peak: 989e12, bandwidth: 3.35e12, memory: 80e9 }
export const fmt = (x: number, digits = 2) => x.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits })
export const money = (x: number) => `$${fmt(x / 1e6, 2)}M`
export const size = (bytes: number) => bytes >= T ? `${fmt(bytes / T)} TB` : `${fmt(bytes / B, 1)} GB`
const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹'
export const sci = (x: number) => {
  const [m, e] = x.toExponential(2).split('e')
  return `${m} × 10${String(Number(e)).split('').map(c => c === '-' ? '⁻' : superscripts[Number(c)]).join('')}`
}

export const corpus = [
  { name: '语言与学科教材', source: 'PressBooks + LibreTexts', derivation: '(0.9B + 5.4B) ÷ 6 轮', slots: (0.9 + 5.4) * B / 6, textual: true, refs: [16] },
  { name: '经典文学', source: 'Project Gutenberg', derivation: 'Common Pile 表 7，单轮 5.0B', slots: 5 * B, textual: true, refs: [16] },
  { name: '精选网文', source: '3,534 部中文互动小说', derivation: '0.25B × 80% 保留率', slots: 0.25 * B * 0.8, textual: true, refs: [17] },
  { name: '图像', source: 'COYO-700M', derivation: '747M 对 × 20% 可用 × 729 位置', slots: 747e6 * 0.2 * 729, textual: false, refs: [18, 21] },
  { name: '网络视频', source: 'FineVideo 目录', derivation: '3,425 h × 3,600 × 1 fps × 196 × 50%', slots: 3425 * 3600 * 196 * 0.5, textual: false, refs: [51, 21, 47] },
  { name: '影视拆帧', source: 'MovieNet 目录', derivation: '1,100 部 × 2 h × 3,600 × 1 fps × 196 × 50%', slots: 1100 * 2 * 3600 * 196 * 0.5, textual: false, refs: [20, 21] },
  { name: '动画拆帧', source: '待取得的项目配额', derivation: '1,000 集 × 24 min × 60 × 1 fps × 196 × 50%', slots: 1000 * 24 * 60 * 196 * 0.5, textual: false, refs: [21, 47] },
]
export const specialtyText = corpus.filter(c => c.textual).reduce((a, c) => a + c.slots, 0)
export const specialty = corpus.reduce((a, c) => a + c.slots * (c.textual ? 0.8 : 1), 0)

export const scenarios = [
  { id: 'low', name: '乐观', totalB: 235, activeB: 22, keep: 0.5, epochs: 1, mfu: 0.47, uptime: 0.95, price: 3.99, gpus: 2048, phase: [8, 3, 4, 4, 3], staff: 36, salary: 320000, extras: [0.05, 0.10, 0.20, 0.05], cleanH: 12000, labels: 100000, labelPrice: 3, pue: 1.12, itKW: 0.85, kwhPrice: 0.06, storageTB: 500, storageRate: 10, trials: 2000, trialPrice: 100, quality: 0.90 },
  { id: 'base', name: '中性', totalB: 1000, activeB: 32, keep: 0.8, epochs: 2, mfu: 0.36, uptime: 0.90, price: 4.59, gpus: 4096, phase: [12, 4, 6, 8, 4], staff: 80, salary: 400000, extras: [0.10, 0.25, 0.50, 0.10], cleanH: 48000, labels: 500000, labelPrice: 4, pue: 1.2, itKW: 1.0, kwhPrice: 0.10, storageTB: 1000, storageRate: 20, trials: 5000, trialPrice: 200, quality: 0.95 },
  { id: 'high', name: '悲观', totalB: 2800, activeB: 104, keep: 1, epochs: 3, mfu: 0.25, uptime: 0.80, price: 5.54, gpus: 8192, phase: [20, 8, 10, 14, 8], staff: 140, salary: 500000, extras: [0.25, 0.50, 1, 0.20], cleanH: 120000, labels: 1500000, labelPrice: 6, pue: 1.35, itKW: 1.12, kwhPrice: 0.15, storageTB: 2000, storageRate: 30, trials: 10000, trialPrice: 300, quality: 0.98 },
]
export type Scenario = typeof scenarios[number]
export function calculate(s: Scenario, tokenOverride?: number) {
  const unique = 15 * T * s.keep + specialty
  const tokens = tokenOverride ?? unique * s.epochs
  const flop = 6 * s.activeB * B * tokens
  const throughput = HW.peak * s.mfu * s.uptime
  const hours = flop / (throughput * 3600)
  const days = hours / s.gpus / 24
  const preWeeks = Math.ceil(days / 7)
  const weeks = s.phase.reduce((a, b) => a + b, preWeeks)
  const rent = hours * s.price
  const extraRent = s.extras.map(x => rent * x)
  const allHours = hours * (1 + s.extras.reduce((a, b) => a + b, 0)) + s.cleanH
  const energy = allHours * s.itKW * s.pue
  const electricity = energy * s.kwhPrice
  const data = s.cleanH * s.price + s.labels * s.labelPrice
  const labor = s.staff * s.salary * weeks / 52
  const storage = s.storageTB * s.storageRate * weeks * 12 / 52
  const lab = s.trials * s.trialPrice
  const total = rent + extraRent.reduce((a, b) => a + b, 0) + data + labor + storage + lab
  return { s, unique, tokens, flop, throughput, hours, days, preWeeks, weeks, rent, extraRent, allHours, energy, electricity, data, labor, storage, lab, total, mmlu: 81.1 * s.quality, gpqa: 75.1 * s.quality }
}
export const results = scenarios.map(s => calculate(s))
export const base = results[1]
export const params = (n: number) => n >= 1000 ? `${fmt(n / 1000, 1)}T` : `${n}B`
export const coreRows: string[][] = [
  ['总参数量', ...scenarios.map(s => params(s.totalB))],
  ['每 token 激活参数', ...scenarios.map(s => params(s.activeB))],
  ['训练 tokens', ...results.map(r => `${fmt(r.tokens / T)}T`)],
  ['预训练计算量 / FLOP', ...results.map(r => sci(r.flop))],
  ['预训练 H100 卡时', ...results.map(r => `${fmt(r.hours / 1e6, 3)}M`)],
  ['并行 GPU 数', ...scenarios.map(s => `${fmt(s.gpus, 0)} 张`)],
  ['预训练用时', ...results.map(r => `${fmt(r.days, 1)} 天`)],
  ['完整项目周期', ...results.map(r => `${r.weeks} 周`)],
  ['预训练租金', ...results.map(r => money(r.rent))],
  ['项目总预算', ...results.map(r => money(r.total))],
  ['权重 / FP16', ...scenarios.map(s => size(s.totalB * B * 2))],
  ['权重 / FP8', ...scenarios.map(s => size(s.totalB * B))],
  ['权重 / INT4', ...scenarios.map(s => size(s.totalB * B * 0.5))],
  ['MMLU-Pro / 条件预测', ...results.map(r => `${fmt(r.mmlu, 1)}%`)],
  ['GPQA-Diamond / 条件预测', ...results.map(r => `${fmt(r.gpqa, 1)}%`)],
]
export const budgetRows: string[][] = [
  ['主预训练租金', ...results.map(r => money(r.rent))],
  ...['长上下文扩展', '后训练与采样', '试验与失败重跑', '闭环推理与验证'].map((name, i) => [name, ...results.map(r => money(r.extraRent[i]))]),
  ['数据清洗与标注', ...results.map(r => money(r.data))],
  ['研发人力', ...results.map(r => money(r.labor))],
  ['存储', ...results.map(r => money(r.storage))],
  ['仿真与仪器工单', ...results.map(r => money(r.lab))],
  ['总计 / 未税美元', ...results.map(r => money(r.total))],
  ['电费折算 / 已含租金', ...results.map(r => money(r.electricity))],
]

// A counterfactual standard-GQA model, not a claim about Kimi's MLA cache.
export function fullAttention(n: number) {
  const layers = 64, width = 8192, kvHeads = 8, headDim = 128
  const kv = 2 * layers * kvHeads * headDim * n * 2
  const attention = 2 * layers * width * n * (n + 1)
  const projections = 2 * 32 * B * n
  const prefill = (attention + projections) / (512 * HW.peak * 0.30)
  // At batch one, PP64 stages run sequentially; only TP8 bandwidth adds.
  const decode = (64 * B + kv) / (8 * HW.bandwidth * 0.50) + 0.010
  return { kv, attention, projections, prefill, decode, scores: n * n * 64 * 2, tps: 1 / decode }
}
export const long = fullAttention(1e8)
export function shortDecode(totalB: number, activeB: number, bytes: number, cards: number) {
  const quantOverhead = bytes < 1 ? 1.05 : 1
  if (totalB * B * bytes * quantOverhead > cards * HW.memory * 0.90) return '不可装载'
  const efficiency = (cards === 1 ? 0.55 : 0.45) * (bytes < 1 ? 0.70 : 1)
  const time = activeB * B * bytes * quantOverhead / (cards * HW.bandwidth * efficiency) + (cards === 1 ? 0.002 : 0.010)
  return fmt(1 / time, 1)
}
export const decodeRows = [[32, 32], [235, 22], [1000, 32]].map(([total, active]) => [
  total === active ? '32B 稠密' : `${params(total)} / ${active}B MoE`,
  ...[[2, 1], [0.5, 1], [2, 8], [0.5, 8]].map(([bytes, cards]) => shortDecode(total, active, bytes, cards)),
])
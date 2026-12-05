// 全站唯一的计算模型：所有表格与重算器都调用这里的公式。
// 每个常数的出处见页面「假设清单」。

export const K = {
  grok4Flop: 5e26, // Epoch 对 Grok 4 的训练算力估计
  grok4H100h: 2.46e8, // Epoch：2.46 亿 H100-hours
  h100Fp8: 1.979e15, // H100 SXM FP8 标称 FLOP/s
  rubinFp8: 17.5e15, // Rubin VR200 FP8 标称 FLOP/s
  racksPerGW: 3557, // Bernstein：每 GW 机架数
  gpusPerRack: 72,
  capexPerGW: 47.3, // $B / GW（全栈）
  astraFlop: 9.4e26, // Epoch 对 GPT-6 Astra 的估计
  astraEci: 169,
  eciPerYear: 14,
  rubinGB: 288,
  rubinBw: 22e12, // bytes/s
};

export const gpusPerGW = K.racksPerGW * K.gpusPerRack; // 256,104
// Epoch 隐含利用率：5e26 / 2.46e8 h / 3600 / 1.979e15 ≈ 28.5%
export const epochUtil = K.grok4Flop / K.grok4H100h / 3600 / K.h100Fp8;
export const ratioH100 = K.rubinFp8 / K.h100Fp8; // 8.84 H100e / Rubin
export const flopPerH100h = K.grok4Flop / K.grok4H100h; // 2.03e18

const OOM_COMPUTE = Math.log10(5);
export const eciPerOom = K.eciPerYear / (OOM_COMPUTE + Math.log10(3)); // 11.9
const eciPerOomLo = K.eciPerYear / (OOM_COMPUTE + 1); // 算法进步 10×/年 → 8.2
const eciPerOomHi = 17 / (OOM_COMPUTE + Math.log10(3)); // 斜率取 CI 上沿 17/年 → 14.5

export interface Inputs {
  nAct: number; // 激活参数
  tokens: number; // 训练 tokens
  gw: number; // 园区功率（GW，含制冷）
  util: number; // 相对 FP8 标称峰值的利用率
  capexPerGW: number; // $B
  lifeYears: number;
  elec: number; // $/kWh
  expMult: number; // 实验倍数（含最终训练）
}

export function derive(i: Inputs) {
  const flop = 6 * i.nAct * i.tokens;
  const rubinH = flop / (K.rubinFp8 * i.util * 3600);
  const h100H = flop / (K.h100Fp8 * i.util * 3600);
  const gpus = i.gw * gpusPerGW;
  const hours = rubinH / gpus;
  const days = hours / 24;
  const capexPerGpu = (i.capexPerGW * 1e9) / gpusPerGW;
  const hwPerH = capexPerGpu / (i.lifeYears * 8760 * 0.9);
  const hw = rubinH * hwPerH;
  const gwh = i.gw * hours;
  const power = gwh * 1e6 * i.elec;
  const run = hw + power;
  const xAstra = flop / K.astraFlop;
  const oom = Math.log10(xAstra);
  const eci = K.astraEci + eciPerOom * oom;
  const a = K.astraEci + eciPerOomLo * oom;
  const b = K.astraEci + eciPerOomHi * oom;
  return {
    flop,
    rubinH,
    h100H,
    gpus,
    hours,
    days,
    weeks85: days / 0.85 / 7,
    capexPerGpu,
    hwPerH,
    hw,
    gwh,
    power,
    run,
    xAstra,
    eci,
    eciLo: Math.min(a, b),
    eciHi: Math.max(a, b),
    monthsAhead: ((eci - K.astraEci) / K.eciPerYear) * 12,
    h100e: gpus * ratioH100,
    capex: i.gw * i.capexPerGW * 1e9,
  };
}

// 中性档「初始体」的逐层配置
export const arch = (() => {
  const d = 32768;
  const L = 128;
  const E = 192;
  const k = 16;
  const dff = 16384;
  const V = 262144;
  const dkv = 4096;
  const attn = 4 * d * d * L;
  const expert = 2 * d * dff;
  const actFfn = k * expert * L;
  const totFfn = E * expert * L;
  const emb = V * d;
  return { d, L, E, k, dff, V, dkv, attn, expert, actFfn, totFfn, emb, nAct: attn + actFfn + emb, nTot: attn + totFfn + 2 * emb };
})();

const base = { util: epochUtil, capexPerGW: K.capexPerGW, lifeYears: 4, elec: 0.1 };

export interface Tier extends Inputs {
  key: "opt" | "mid" | "pess";
  name: string;
  nTot: number;
  data: number; // $B
  label: number;
  loop: number;
  staff: number;
}

export const tiers: Tier[] = [
  { key: "opt", name: "乐观", nAct: 1e12, nTot: 1e13, tokens: 4e14, gw: 1, expMult: 2, data: 0.15, label: 0.5, loop: 0.3, staff: 1.6, ...base },
  { key: "mid", name: "中性（初始体）", nAct: arch.nAct, nTot: arch.nTot, tokens: 1e15, gw: 2, expMult: 3, data: 0.4, label: 1.5, loop: 0.7, staff: 3.75, ...base },
  { key: "pess", name: "悲观", nAct: 1e13, nTot: 1e14, tokens: 3e15, gw: 10, expMult: 5, data: 1, label: 4, loop: 1.5, staff: 10.5, ...base },
];

export function program(t: Tier) {
  const r = derive(t);
  const exp = (t.expMult - 1) * r.run;
  const ext = 0.13 * r.run; // 长上下文扩展 3% + 后训练 10%
  const other = (t.data + t.label + t.loop + t.staff) * 1e9;
  return { ...r, exp, ext, total: r.run + exp + ext + other };
}

export const mid = tiers[1];
export const midR = program(mid);

// 推理侧假设
export const INF = {
  eta: 0.6, // 显存带宽利用率
  hop: 50e-6, // 每次跨卡同步
  syncPerLayer: 2,
  flopPerGpu: 50e15 * 0.4, // Rubin FP4 推理 50 PFLOPS × 40%
  costPerRubinH: midR.hwPerH + (1e6 / gpusPerGW) * 0.1,
};

export const tSync = arch.L * INF.syncPerLayer * INF.hop;

export function decode(bytesPerTok: number, G: number, kv = 0) {
  const tMem = (bytesPerTok + kv) / (INF.eta * G * K.rubinBw);
  return { G, tMem, tok: 1 / (tMem + tSync), bwOnly: 1 / tMem };
}

export const gpusFor = (bytes: number) => Math.ceil(bytes / (K.rubinGB * 1e9));

// 100M 上下文
export const ctx = (() => {
  const n = 1e8;
  const { L, d, dkv, nAct } = arch;
  const kv16 = 2 * L * n * dkv * 2;
  const kvNoGqa = 2 * L * n * d * 2;
  const gKV = gpusFor(kv16);
  const attn = 2 * n * n * d * L;
  const lin = 2 * nAct * n;
  const full = attn + lin;
  const fullGpuH = full / INF.flopPerGpu / 3600;
  const w = 4096;
  const sparseTok = 16 * 4096 + w;
  const sparseKV = sparseTok * 2 * L * dkv * 2;
  const sparse = 2 * n * w * d * L + lin;
  const sparseGpuH = sparse / INF.flopPerGpu / 3600;
  const s = { L: 64, d: 8192, dkv: 1024 };
  const sKv16 = 2 * s.L * n * s.dkv * 2;
  const sKvNoGqa = 2 * s.L * n * s.d * 2;
  const sAttn = 2 * n * n * s.d * s.L;
  const sGpuH = sAttn / INF.flopPerGpu / 3600;
  const decFull = decode(nAct * 0.5, gKV, kv16);
  const decSparse = decode(nAct * 0.5, 72, sparseKV);
  return {
    n,
    kv16,
    kvNoGqa,
    gKV,
    attn,
    lin,
    full,
    fullGpuH,
    fullCost: fullGpuH * INF.costPerRubinH,
    sparseTok,
    sparseKV,
    sparse,
    sparseGpuH,
    sparseCost: sparseGpuH * INF.costPerRubinH,
    s,
    sKv16,
    sKvNoGqa,
    sAttn,
    sGpuH,
    sG: gpusFor(sKv16),
    decFull,
    decSparse,
    fullCostPerMTok: ((gKV * INF.costPerRubinH) / (decFull.tok * 3600)) * 1e6,
  };
})();

// —— 格式化 ——
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
const sup = (n: number) => String(n).split("").map((c) => SUP[c] ?? c).join("");

export function sci(x: number, sig = 3): string {
  if (!isFinite(x) || x <= 0) return "—";
  let e = Math.floor(Math.log10(x));
  let m = (x / 10 ** e).toPrecision(sig);
  if (Number(m) >= 10) {
    e += 1;
    m = (1).toPrecision(sig);
  }
  return `${m}×10${sup(e)}`;
}

export function p3(v: number): string {
  if (!isFinite(v)) return "—";
  if (Math.abs(v) >= 1000) return Math.round(v).toLocaleString("en-US");
  return String(Number(v.toPrecision(3)));
}

export function usd(x: number): string {
  if (!isFinite(x)) return "—";
  const a = Math.abs(x);
  if (a >= 1e9) return `$${p3(x / 1e9)}B`;
  if (a >= 1e6) return `$${p3(x / 1e6)}M`;
  return `$${Math.round(x).toLocaleString("en-US")}`;
}

export const tb = (bytes: number) => `${p3(bytes / 1e12)} TB`;
export const int = (x: number) => (isFinite(x) ? Math.round(x).toLocaleString("en-US") : "—");

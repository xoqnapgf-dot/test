import raw from "../data/usage.json";
import { FAMS, FAM_BY_KEY, type Fam } from "../data/prices";

export type Row = {
  req: string;
  up: string;
  p: string;
  rq: number;
  ok: number;
  t: number;
  c: number;
  gc: number;
  o: number;
  fam: string | null;
  cu: number;
};
export type Day = {
  date: string;
  dow: number;
  weekend: number;
  requests: number;
  ok: number;
  tokens: number;
  cache: number;
  cacheInput: number;
  gwCost: number;
  unpriced: number;
  fam: Record<string, number>;
  prov: Record<string, number>;
};
export type Account = {
  provider: string;
  name: string;
  requests: number;
  ok: number;
  inp: number;
  out: number;
  tokens: number;
  cache: number;
  avgMs: number;
  avgFirstMs: number | null;
  gwCost: number;
  first: string;
  last: string;
};
export type Provider = {
  provider: string;
  requests: number;
  ok: number;
  tokens: number;
  cache: number;
  gwCost: number;
  avgMs: number;
  inp: number;
  out: number;
};

export const DATA = raw as unknown as {
  meta: { exportedAt: string; from_: string; to: string; activeDays: number; source: string };
  totals: {
    requests: number;
    ok: number;
    tokens: number;
    inp: number;
    out: number;
    cache: number;
    gwCost: number;
    unpricedDaily: number;
  };
  dailyTotals: { requests: number; ok: number; tokens: number; cache: number; cacheInput: number; gwCost: number };
  internalTotals: { requests: number; tokens: number; gwCost: number };
  days: Day[];
  rows: Row[];
  providers: Provider[];
  accounts: Account[];
  clients: {
    client: string;
    label: string;
    requests: number;
    ok: number;
    tokens: number;
    cache: number;
    gwCost: number;
    first: string;
    last: string;
    prompt: number;
    completion: number;
    cacheRead: number;
  }[];
  status: { code: string; requests: number; avgMs: number; first: string; last: string }[];
  quota: { provider: string; id: string; remaining: number; unit: string; plan: string; status: string; updated: string; err: string | null }[];
  logs: { t0: string; levels: string[]; cats: string[]; msgs: string[]; rows: [number, number, number, number][] };
};

export type Scenario = {
  /** 工作日里落在 DeepSeek 峰时的 token 占比（0–1） */
  peak: number;
  /** trae 通道缓存：estimate = 按同模型其它通道命中率估计；reported = 按上报（全部未命中） */
  trae: "estimate" | "reported";
  /** 计入官方限时折扣（Hy4 / Hy4 Flash 50%） */
  promo: boolean;
  /** 实际支出 USD */
  paid: number;
};

export const DEFAULT_SCENARIO: Scenario = { peak: 7 / 24, trae: "estimate", promo: false, paid: 0 };

export type FamResult = {
  fam: Fam;
  tokens: number;
  miss: number;
  hit: number;
  out: number;
  cost: number;
  costMiss: number;
  costHit: number;
  costOut: number;
  /** 综合单价 $/M token */
  blended: number;
  /** 当前口径下的有效单价 */
  eff: { in: number; hit: number; out: number };
  /** 推估了缓存的 token（trae 通道） */
  estimatedHit: number;
};

export type Result = {
  fams: FamResult[];
  byFam: Record<string, FamResult>;
  total: number;
  miss: number;
  hit: number;
  out: number;
  noCache: number;
  pricedTokens: number;
  unpricedTokens: number;
  daily: number[];
  dailyFam: Record<string, number>[];
  provCost: Record<string, number>;
  provFam: Record<string, Record<string, number>>;
  rowCost: number[];
  rowMiss: number[];
  rowHit: number[];
};

// ---------- 静态预处理 ----------
const rows = DATA.rows;
const days = DATA.days;

/** 各计价族在 "缓存有上报" 的通道上的命中率（命中 / 输入） */
const hitRate: Record<string, number> = (() => {
  const a: Record<string, [number, number]> = {};
  for (const r of rows) {
    if (!r.fam || r.cu || r.t === 0) continue;
    (a[r.fam] ||= [0, 0]);
    a[r.fam][0] += r.c;
    a[r.fam][1] += r.t - r.o;
  }
  const out: Record<string, number> = {};
  for (const k in a) out[k] = a[k][1] ? a[k][0] / a[k][1] : 0;
  return out;
})();
export const HIT_RATE = hitRate;

/** 日权重：各计价族 token 在 22 天里的分布（和为 1） */
const famDayW: Record<string, number[]> = (() => {
  const out: Record<string, number[]> = {};
  for (const f of FAMS) {
    const arr = days.map((d) => d.fam[f.key] || 0);
    const s = arr.reduce((x, y) => x + y, 0);
    out[f.key] = s ? arr.map((v) => v / s) : arr.map(() => 0);
  }
  return out;
})();

const compCache = new Map<string, Result>();

export function compute(sc: Scenario): Result {
  const key = `${sc.peak.toFixed(4)}|${sc.trae}|${sc.promo ? 1 : 0}`;
  const hit0 = compCache.get(key);
  if (hit0) return hit0;

  // 1) 行级 miss/hit/out
  const rowMiss = new Array(rows.length).fill(0);
  const rowHit = new Array(rows.length).fill(0);
  const rowCost = new Array(rows.length).fill(0);
  const acc: Record<string, { miss: number; hit: number; out: number; tokens: number; est: number }> = {};
  let unpricedTokens = 0;
  rows.forEach((r, i) => {
    if (!r.fam) {
      unpricedTokens += r.t;
      return;
    }
    const inp = r.t - r.o;
    let h = r.c;
    let est = 0;
    if (r.cu && sc.trae === "estimate") {
      h = Math.min(inp, Math.round(inp * (hitRate[r.fam] ?? 0.8)));
      est = h;
    }
    rowHit[i] = h;
    rowMiss[i] = inp - h;
    const a = (acc[r.fam] ||= { miss: 0, hit: 0, out: 0, tokens: 0, est: 0 });
    a.miss += inp - h;
    a.hit += h;
    a.out += r.o;
    a.tokens += r.t;
    a.est += est;
  });

  // 2) 族级费率（DeepSeek 按日类型分峰/闲）
  const rate = (f: Fam, q: number) => {
    if (!f.off) return f.rate;
    return {
      in: q * f.rate.in + (1 - q) * f.off.in,
      hit: q * f.rate.hit + (1 - q) * f.off.hit,
      out: q * f.rate.out + (1 - q) * f.off.out,
    };
  };
  const promoK = (f: Fam) => (sc.promo && f.promo ? f.promo.factor : 1);

  const daily = new Array(days.length).fill(0);
  const dailyFam: Record<string, number>[] = days.map(() => ({}));
  const byFam: Record<string, FamResult> = {};
  const fams: FamResult[] = [];
  for (const f of FAMS) {
    const a = acc[f.key];
    if (!a) continue;
    const w = famDayW[f.key];
    let cMiss = 0,
      cHit = 0,
      cOut = 0;
    days.forEach((d, di) => {
      const q = d.weekend ? 0 : sc.peak;
      const r = rate(f, q);
      const k = promoK(f) * w[di];
      const m = (a.miss * r.in * k) / 1e6;
      const h = (a.hit * r.hit * k) / 1e6;
      const o = (a.out * r.out * k) / 1e6;
      cMiss += m;
      cHit += h;
      cOut += o;
      daily[di] += m + h + o;
      dailyFam[di][f.key] = m + h + o;
    });
    const cost = cMiss + cHit + cOut;
    // 有效单价：用总额反推
    const eff = {
      in: a.miss ? (cMiss / a.miss) * 1e6 : f.rate.in,
      hit: a.hit ? (cHit / a.hit) * 1e6 : f.rate.hit,
      out: a.out ? (cOut / a.out) * 1e6 : f.rate.out,
    };
    const fr: FamResult = {
      fam: f,
      tokens: a.tokens,
      miss: a.miss,
      hit: a.hit,
      out: a.out,
      cost,
      costMiss: cMiss,
      costHit: cHit,
      costOut: cOut,
      blended: a.tokens ? (cost / a.tokens) * 1e6 : 0,
      eff,
      estimatedHit: a.est,
    };
    byFam[f.key] = fr;
    fams.push(fr);
  }
  fams.sort((x, y) => y.cost - x.cost);

  // 3) 行级费用、渠道分摊
  const provCost: Record<string, number> = {};
  const provFam: Record<string, Record<string, number>> = {};
  rows.forEach((r, i) => {
    if (!r.fam) return;
    const fr = byFam[r.fam];
    const w = (rowMiss[i] * fr.eff.in + rowHit[i] * fr.eff.hit + r.o * fr.eff.out) / 1e6;
    rowCost[i] = w;
    provCost[r.p] = (provCost[r.p] || 0) + w;
    const pf = (provFam[r.p] ||= {});
    pf[r.fam] = (pf[r.fam] || 0) + w;
  });

  let total = 0,
    miss = 0,
    hit = 0,
    out = 0,
    noCache = 0,
    pricedTokens = 0;
  for (const fr of fams) {
    total += fr.cost;
    miss += fr.miss;
    hit += fr.hit;
    out += fr.out;
    pricedTokens += fr.tokens;
    noCache += ((fr.miss + fr.hit) * fr.eff.in + fr.out * fr.eff.out) / 1e6;
  }

  const res: Result = {
    fams,
    byFam,
    total,
    miss,
    hit,
    out,
    noCache,
    pricedTokens,
    unpricedTokens,
    daily,
    dailyFam,
    provCost,
    provFam,
    rowCost,
    rowMiss,
    rowHit,
  };
  compCache.set(key, res);
  return res;
}

/** 区间：DeepSeek 全闲时 / 全峰时（trae 口径与当前一致） */
export function range(sc: Scenario) {
  const lo = compute({ ...sc, peak: 0 }).total;
  const hi = compute({ ...sc, peak: 1 }).total;
  const worst = compute({ ...sc, peak: 1, trae: "reported", promo: false }).total;
  return { lo, hi, worst };
}

/** 参照系：同一份 token 结构（命中/未命中/输出），按另一个模型的官方价 */
export function reprice(res: Result, f: Fam) {
  return (res.miss * f.rate.in + res.hit * f.rate.hit + res.out * f.rate.out) / 1e6;
}

export const famOf = (k: string | null): Fam | null => (k ? FAM_BY_KEY[k] ?? null : null);

export const PROVIDER_ORDER = DATA.providers.slice().sort((a, b) => b.tokens - a.tokens);

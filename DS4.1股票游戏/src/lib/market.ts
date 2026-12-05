import type {
  Account,
  Bar,
  Clock,
  CostBreakdown,
  DailyBar,
  MarketStock,
  Quote,
  StockProfile,
  Trade,
} from "../lib/types";

export const TOTAL_DAYS = 5200;
export const START_DAY_INDEX = 260;
export const MINUTES_PER_SESSION = 240;
export const BASE_SEED = 0x9e3779b9;
export const SESSION_NAMES = ["周一", "周二", "周三", "周四", "周五"];

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gauss(rng: () => number): number {
  const u = Math.max(rng(), 1e-9);
  const v = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function round2(v: number) {
  return Math.round(v * 100) / 100;
}

export function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

/** 游戏内日期：从 2026 年 3 月 2 日（周一）开始，跳过周末 */
export function gameDate(dayIndex: number): Date {
  const offset = dayIndex - START_DAY_INDEX;
  const base = new Date(2026, 2, 2);
  const weeks = Math.floor(offset / 5);
  const day = ((offset % 5) + 5) % 5;
  const d = new Date(base);
  d.setDate(base.getDate() + weeks * 7 + day);
  return d;
}

export function dateLabel(dayIndex: number) {
  const d = gameDate(dayIndex);
  return `${d.getFullYear()}年${String(d.getMonth() + 1).padStart(2, "0")}月${String(d.getDate()).padStart(2, "0")}日`;
}

export function shortDate(dayIndex: number) {
  const d = gameDate(dayIndex);
  return `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
}

export function weekdayLabel(dayIndex: number) {
  const d = gameDate(dayIndex);
  return "周" + "日一二三四五六"[d.getDay()];
}

/** 分钟索引 → 交易时钟（跳过午间休市） */
export function marketClock(minute: number): string {
  const m = clamp(minute, 0, MINUTES_PER_SESSION);
  let total: number;
  if (m <= 120) total = 9 * 60 + 30 + m;
  else total = 13 * 60 + (m - 120);
  const h = Math.floor(total / 60);
  const mm = total % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function sessionPhase(minute: number) {
  if (minute < 120) return { label: "上午交易", en: "MORNING" };
  if (minute < 121) return { label: "午间休市", en: "LUNCH" };
  if (minute < 237) return { label: "下午交易", en: "AFTERNOON" };
  return { label: "收盘集合竞价", en: "CLOSE" };
}

export function minutesUntilClose(minute: number) {
  return Math.max(0, MINUTES_PER_SESSION - minute);
}

function limitPctFor(profile: StockProfile) {
  return profile.board === "主板" ? 0.1 : 0.2;
}

function generateDaily(profile: StockProfile): DailyBar[] {
  const rng = mulberry32(hashString(profile.code) ^ BASE_SEED);
  const raw: number[] = [profile.price * 0.62];
  const anchor = START_DAY_INDEX - 1;
  for (let i = 1; i < TOTAL_DAYS; i++) {
    const cycle = Math.sin((i / 47) * Math.PI * 2 + (hashString(profile.sector) % 100) / 10) * 0.0009;
    const drift = 0.00042 + cycle;
    const shock = gauss(rng) * profile.vol * 0.86;
    const ret = clamp(drift + shock, -profile.vol * 3.1, profile.vol * 3.1);
    raw.push(raw[i - 1] * (1 + ret));
  }
  const scale = profile.price / raw[anchor];
  const lp = profile.board === "主板" ? 0.1 : 0.2;
  const bars: DailyBar[] = [];
  let prev = raw[0] * scale;
  for (let i = 0; i < TOTAL_DAYS; i++) {
    // 收盘价严格遵守当日涨跌停，并与下一交易日 prevClose 严格衔接
    const target = clamp(raw[i] * scale, prev * (1 - lp), prev * (1 + lp));
    const open = i === 0 ? target : prev * (1 + clamp(gauss(rng) * profile.vol * 0.22, -lp * 0.55, lp * 0.55));
    const hi = Math.min(prev * (1 + lp), Math.max(open, target) * (1 + Math.abs(gauss(rng)) * profile.vol * 0.38));
    const lo = Math.max(prev * (1 - lp), Math.min(open, target) * (1 - Math.abs(gauss(rng)) * profile.vol * 0.38));
    const move = Math.abs(target / prev - 1);
    const vol = profile.baseVolume * (0.52 + rng() * 0.9 + move * 22);
    bars.push({
      t: i,
      o: round2(open),
      h: round2(hi),
      l: round2(lo),
      c: round2(target),
      v: Math.round(vol),
      date: dateLabel(START_DAY_INDEX + i - anchor),
    });
    prev = round2(target);
  }
  return bars;
}

function generateIntraday(profile: StockProfile, daily: DailyBar[], dayIndex: number): Bar[] {
  const lp = limitPctFor(profile);
  const prevClose = daily[dayIndex - 1].c;
  const limitUp = round2(prevClose * (1 + lp));
  const limitDown = round2(prevClose * (1 - lp));
  const rng = mulberry32(hashString(profile.code + "-min-" + dayIndex));
  // 目标收盘价来自日线序列，保证跨日价格连续（无凭空跳空）
  const target = clamp(daily[dayIndex].c, limitDown, limitUp);
  const sectorRng = mulberry32(hashString(profile.sector + "-day-" + dayIndex));
  const sectorBias = (sectorRng() - 0.48) * 0.0015;
  const gap = gauss(rng) * profile.vol * 0.18 + sectorBias * 0.9;
  const open = round2(clamp(prevClose * (1 + gap), limitDown, limitUp));
  const bias = (rng() - 0.5) * 0.000045 + sectorBias * 0.05;
  const uShape = (i: number) => 0.68 + Math.abs(i - 120) / 190;

  // 先构造带日内噪声的原始路径
  const rawPath: number[] = [open];
  for (let i = 1; i < MINUTES_PER_SESSION; i++) {
    const shock = gauss(rng) * profile.vol * 0.075 * uShape(i);
    const next = rawPath[i - 1] * (1 + bias + shock);
    rawPath.push(next);
  }
  // 布朗桥收束：权重逐步增强，让最后一分钟精确落在日线收盘价
  const end = rawPath[rawPath.length - 1] || open;
  const adjust = target / end;
  const path = rawPath.map((p, i) => {
    const lambda = Math.pow(i / (MINUTES_PER_SESSION - 1), 0.88);
    return round2(clamp(p * Math.pow(adjust, lambda), limitDown, limitUp));
  });
  path[0] = open;
  path[path.length - 1] = target;

  const bars: Bar[] = [];
  let last = open;
  for (let i = 0; i < MINUTES_PER_SESSION; i++) {
    const close = path[i];
    const o = i === 0 ? open : last;
    const wiggle = Math.abs(gauss(rng)) * profile.vol * 0.014;
    const h = round2(clamp(Math.max(o, close) * (1 + wiggle), limitDown, limitUp));
    const l = round2(clamp(Math.min(o, close) * (1 - wiggle), limitDown, limitUp));
    const v = Math.round(
      (profile.baseVolume / MINUTES_PER_SESSION) *
        (0.45 + rng() * 1.15) *
        (Math.abs(close / o - 1) > 0.0025 ? 2.2 : 1) *
        (i < 18 || i > 228 ? 1.9 : i >= 115 && i < 125 ? 1.25 : 1)
    );
    bars.push({ t: i, o: round2(o), h, l, c: close, v });
    last = close;
  }
  return bars;
}

export function createMarketStock(profile: StockProfile, dayIndex: number): MarketStock {
  const daily = generateDaily(profile);
  const prevClose = daily[dayIndex - 1].c;
  const limitPct = limitPctFor(profile);
  return {
    profile,
    daily,
    intraday: generateIntraday(profile, daily, dayIndex),
    prevClose,
    limitPct,
    limitUp: round2(prevClose * (1 + limitPct)),
    limitDown: round2(prevClose * (1 - limitPct)),
    sessionBase: daily[START_DAY_INDEX - 1]?.c ?? daily[0].c,
  };
}

export function quoteStock(stock: MarketStock, minute: number): Quote {
  const revealed = stock.intraday.slice(0, clamp(minute, 0, MINUTES_PER_SESSION));
  const current = revealed.length ? revealed[revealed.length - 1].c : stock.prevClose;
  const open = revealed.length ? revealed[0].o : stock.prevClose;
  const high = revealed.length ? Math.max(...revealed.map((b) => b.h)) : stock.prevClose;
  const low = revealed.length ? Math.min(...revealed.map((b) => b.l)) : stock.prevClose;
  const volume = revealed.reduce((s, b) => s + b.v, 0);
  const change = round2(current - stock.prevClose);
  const changePct = round2((change / stock.prevClose) * 100);
  const lastDays = stock.daily.slice(-40).map((d) => d.c);
  const intradaySpark = revealed.length
    ? revealed.filter((_, i) => i % 4 === 0).map((b) => b.c)
    : [stock.prevClose, current];
  const profile = stock.profile;
  return {
    code: profile.code,
    name: profile.name,
    sector: profile.sector,
    board: profile.board,
    price: current,
    prevClose: stock.prevClose,
    open,
    high,
    low,
    change,
    changePct,
    volume,
    amount: revealed.reduce((s, b) => s + b.v * b.c, 0),
    limitUp: stock.limitUp,
    limitDown: stock.limitDown,
    turnover: round2((volume / (profile.shares * 100000000)) * 100),
    amplitude: round2(((high - low) / stock.prevClose) * 100),
    spark: intradaySpark.length > 2 ? intradaySpark : lastDays.concat([stock.prevClose, current]),
    pe: round2((profile.pe * current) / profile.price),
    pb: round2((profile.pb * current) / profile.price),
    dividend: round2((profile.dividend * profile.price) / current),
    risk: profile.risk,
    beta: profile.beta,
    limitPct: stock.limitPct,
    sessionBase: stock.sessionBase,
    profile,
    atLimitUp: current >= stock.limitUp - 0.001,
    atLimitDown: current <= stock.limitDown + 0.001,
  };
}

export function createQuotes(stocks: MarketStock[], minute: number): Quote[] {
  return stocks.map((s) => quoteStock(s, minute));
}

export function aggregateIndex(quotes: Quote[], dayIndex: number) {
  const avg = quotes.reduce((s, q) => s + q.changePct, 0) / (quotes.length || 1);
  const cumulative =
    quotes.reduce((s, q) => s + q.price / (q.sessionBase || q.price), 0) / (quotes.length || 1);
  const level = 3200 * cumulative;
  const sectors = ["消费", "科技", "新能源", "医药", "金融", "制造", "传媒"];
  return {
    level: round2(level),
    changePct: round2(avg),
    sectors: sectors.map((sector) => {
      const list = quotes.filter((q) => q.sector === sector);
      return {
        name: sector,
        changePct: round2(list.reduce((s, q) => s + q.changePct, 0) / (list.length || 1)),
        count: list.length,
      };
    }),
    up: quotes.filter((q) => q.changePct > 0).length,
    down: quotes.filter((q) => q.changePct < 0).length,
    flat: quotes.filter((q) => q.changePct === 0).length,
    dayIndex,
  };
}

/** A 股交易成本：佣金双边，最低 5 元；过户费双边 0.001%；印花税卖出 0.05% */
export function calcFees(amount: number, side: "buy" | "sell"): CostBreakdown {
  const commission = Math.max(5, amount * 0.00025);
  const transfer = amount * 0.00001;
  const stamp = side === "sell" ? amount * 0.0005 : 0;
  const totalFees = commission + transfer + stamp;
  return {
    amount: round2(amount),
    commission: round2(commission),
    transfer: round2(transfer),
    stamp: round2(stamp),
    totalFees: round2(totalFees),
    net: round2(side === "buy" ? amount + totalFees : amount - totalFees),
  };
}

export function portfolioValue(account: Account, quotes: Quote[]): number {
  const map = new Map(quotes.map((q) => [q.code, q]));
  return Object.values(account.holdings).reduce((sum, h) => sum + h.qty, 0) > 0
    ? Object.entries(account.holdings).reduce((sum, [code, h]) => {
        const q = map.get(code);
        return sum + h.qty * (q ? q.price : h.lastPrice);
      }, 0)
    : 0;
}

export function makeTrade(partial: Partial<Trade>): Trade {
  return {
    id: Math.random().toString(36).slice(2, 10),
    code: "",
    name: "",
    side: "buy",
    qty: 0,
    price: 0,
    amount: 0,
    fee: 0,
    stamp: 0,
    transfer: 0,
    session: 1,
    minute: 0,
    date: "",
    reason: "价值判断",
    ...partial,
  };
}

export function makeClock(session: number): Clock {
  return {
    dayIndex: START_DAY_INDEX + session - 1,
    minute: 0,
    running: true,
    speed: 1,
    session,
  };
}

export function fmt(n: number, digits = 2): string {
  if (!isFinite(n)) return "—";
  return n.toLocaleString("zh-CN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function fmtMoney(n: number, digits = 2): string {
  return "¥" + fmt(n, digits);
}

export function fmtSigned(n: number, digits = 2): string {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  return sign + fmt(Math.abs(n), digits);
}

export function fmtPct(n: number, digits = 2): string {
  return fmtSigned(n, digits) + "%";
}

export function fmtVolume(v: number): string {
  if (v >= 100000000) return fmt(v / 100000000, 2) + "亿";
  if (v >= 10000) return fmt(v / 10000, 1) + "万";
  return fmt(v, 0);
}

export function fmtAmount(v: number): string {
  if (v >= 100000000) return fmt(v / 100000000, 2) + "亿";
  if (v >= 10000) return fmt(v / 10000, 1) + "万";
  return fmt(v, 0);
}

export function toneClass(n: number): string {
  if (n > 0.0001) return "text-up";
  if (n < -0.0001) return "text-down";
  return "text-flat";
}

export function toneBg(n: number): string {
  if (n > 0.0001) return "bg-up-soft text-up";
  if (n < -0.0001) return "bg-down-soft text-down";
  return "bg-paper-2 text-flat";
}

export function trendClass(n: number): string {
  if (n > 0.0001) return "text-up";
  if (n < -0.0001) return "text-down";
  return "text-flat";
}

export interface SeriesPoint {
  t: number;
  v: number;
}

export function sma(values: number[], period: number): (number | null)[] {
  return values.map((_, i) => {
    if (i < period - 1) return null;
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) sum += values[j];
    return sum / period;
  });
}

export function rsi(closes: number[], period = 14): number {
  if (closes.length < period + 1) return 50;
  let gains = 0;
  let losses = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    if (d >= 0) gains += d;
    else losses -= d;
  }
  if (losses === 0) return 100;
  const rs = gains / period / (losses / period);
  return round2(100 - 100 / (1 + rs));
}

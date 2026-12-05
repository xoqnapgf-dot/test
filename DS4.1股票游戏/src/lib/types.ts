export type Sector = "消费" | "科技" | "新能源" | "医药" | "金融" | "制造" | "传媒";

export type Board = "主板" | "创业板" | "科创板";

export type RiskLevel = "稳健" | "均衡" | "进取";

export interface StockProfile {
  code: string;
  name: string;
  sector: Sector;
  board: Board;
  tagline: string;
  desc: string;
  price: number;
  pe: number;
  pb: number;
  dividend: number;
  roe: number;
  shares: number;
  beta: number;
  vol: number;
  baseVolume: number;
  risk: 1 | 2 | 3 | 4;
  themes: string[];
  focus: string[];
  financials: { year: string; revenue: number; profit: number; roe: number }[];
  seal: string;
}

export interface Bar {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

export interface DailyBar extends Bar {
  date: string;
}

export interface MarketStock {
  profile: StockProfile;
  daily: DailyBar[];
  intraday: Bar[];
  prevClose: number;
  limitPct: number;
  limitUp: number;
  limitDown: number;
  sessionBase: number;
}

export interface MarketBundle {
  dayIndex: number;
  stocks: MarketStock[];
}

export interface Quote {
  code: string;
  name: string;
  sector: Sector;
  board: Board;
  price: number;
  prevClose: number;
  open: number;
  high: number;
  low: number;
  change: number;
  changePct: number;
  volume: number;
  amount: number;
  limitUp: number;
  limitDown: number;
  turnover: number;
  amplitude: number;
  spark: number[];
  pe: number;
  pb: number;
  dividend: number;
  risk: 1 | 2 | 3 | 4;
  beta: number;
  limitPct: number;
  sessionBase: number;
  profile: StockProfile;
  atLimitUp: boolean;
  atLimitDown: boolean;
}

export interface Holding {
  qty: number;
  cost: number;
  sellable: number;
  firstDay: number;
  realized: number;
  lastPrice: number;
}

export type OrderSide = "buy" | "sell";
export type OrderType = "market" | "limit";

export interface PendingOrder {
  id: string;
  code: string;
  name: string;
  side: OrderSide;
  qty: number;
  limit: number;
  placedSession: number;
  createdAt: string;
  reason: string;
}

export interface Trade {
  id: string;
  code: string;
  name: string;
  side: OrderSide;
  qty: number;
  price: number;
  amount: number;
  fee: number;
  stamp: number;
  transfer: number;
  session: number;
  minute: number;
  date: string;
  reason: string;
  realized?: number;
  pending?: boolean;
}

export interface NavPoint {
  session: number;
  nav: number;
  index: number;
  label: string;
}

export interface Alert {
  id: string;
  code: string;
  name: string;
  direction: "above" | "below";
  target: number;
  createdAt: string;
  triggered: boolean;
  read: boolean;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  kind: "info" | "success" | "warning" | "fill";
  minute: number;
  read: boolean;
}

export interface Account {
  started: boolean;
  name: string;
  risk: RiskLevel;
  capital0: number;
  cash: number;
  session: number;
  holdings: Record<string, Holding>;
  orders: PendingOrder[];
  trades: Trade[];
  watchlist: string[];
  alerts: Alert[];
  notifications: Notification[];
  readNews: string[];
  lessons: string[];
  awarded: string[];
  xp: number;
  navHistory: NavPoint[];
  feesPaid: number;
  viewed: string[];
  createdAt: string;
}

export interface Clock {
  dayIndex: number;
  minute: number;
  running: boolean;
  speed: number;
  session: number;
}

export interface NewsItem {
  id: string;
  title: string;
  body: string;
  source: string;
  minute: number;
  category: "宏观" | "产业" | "公司" | "策略";
  sentiment: "利好" | "中性" | "风险";
  sectors: Sector[];
  codes: string[];
  important?: boolean;
}

export interface Lesson {
  id: string;
  index: string;
  title: string;
  kicker: string;
  readTime: number;
  summary: string;
  sections: { heading: string; body: string }[];
  takeaways: string[];
  quiz: { q: string; options: string[]; answer: number; explain: string }[];
}

export interface CostBreakdown {
  amount: number;
  commission: number;
  transfer: number;
  stamp: number;
  totalFees: number;
  net: number;
}

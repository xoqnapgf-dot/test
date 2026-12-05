import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { STOCK_PROFILES } from "./data/stocks";
import type {
  Account,
  Alert,
  Clock,
  CostBreakdown,
  Holding,
  MarketBundle,
  NavPoint,
  OrderSide,
  OrderType,
  PendingOrder,
  Quote,
  RiskLevel,
  Trade,
} from "./lib/types";
import {
  aggregateIndex,
  calcFees,
  clamp,
  createMarketStock,
  createQuotes,
  dateLabel,
  fmt,
  fmtMoney,
  gameDate,
  marketClock,
  MINUTES_PER_SESSION,
  round2,
  shortDate,
  START_DAY_INDEX,
} from "./lib/market";

const STORAGE_KEY = "cangwu-paper-market-v1";

export interface ToastMsg {
  id: string;
  message: string;
  kind: "success" | "info" | "warning" | "error";
}

export interface PositionView {
  code: string;
  name: string;
  sector: string;
  qty: number;
  sellable: number;
  cost: number;
  price: number;
  marketValue: number;
  costValue: number;
  pnl: number;
  pnlPct: number;
  dayPnl: number;
  weight: number;
  quote: Quote;
  firstDay: number;
}

export interface PortfolioView {
  nav: number;
  marketValue: number;
  cash: number;
  cashRatio: number;
  dayPnl: number;
  dayPct: number;
  totalPnl: number;
  totalPct: number;
  benchmarkPct: number;
  excessPct: number;
  positions: PositionView[];
  sectorExposure: { sector: string; weight: number; value: number }[];
  realized: number;
  winRate: number;
  riskScore: number;
  warnings: { level: "high" | "mid" | "low"; text: string }[];
  maxWeight: number;
  reservedCash: number;
  availableCash: number;
  pendingCount: number;
}

interface GameContextValue {
  account: Account;
  clock: Clock;
  market: MarketBundle;
  quotes: Quote[];
  quoteMap: Record<string, Quote>;
  index: ReturnType<typeof aggregateIndex>;
  clockLabel: string;
  date: string;
  dateShort: string;
  weekday: string;
  portfolio: PortfolioView;
  toasts: ToastMsg[];
  start: (name: string, risk: RiskLevel, capital: number) => void;
  reset: () => void;
  play: () => void;
  pause: () => void;
  setSpeed: (n: number) => void;
  skipToClose: () => void;
  placeOrder: (input: {
    code: string;
    side: OrderSide;
    qty: number;
    type: OrderType;
    limit?: number;
    reason: string;
  }) => { ok: boolean; message: string };
  cancelOrder: (id: string) => void;
  toggleWatch: (code: string) => void;
  markNews: (id: string) => void;
  markNotificationsRead: () => void;
  addAlert: (code: string, direction: "above" | "below", target: number) => void;
  removeAlert: (id: string) => void;
  completeLesson: (id: string) => void;
  addView: (code: string) => void;
  pushToast: (message: string, kind?: ToastMsg["kind"]) => void;
  clearToast: (id: string) => void;
  estimate: (side: OrderSide, qty: number, price: number) => CostBreakdown;
}

const GameContext = createContext<GameContextValue | null>(null);

function makeDefaultAccount(): Account {
  return {
    started: false,
    name: "",
    risk: "均衡",
    capital0: 1000000,
    cash: 1000000,
    session: 1,
    holdings: {},
    orders: [],
    trades: [],
    watchlist: ["790958", "798236", "793926", "791958"],
    alerts: [],
    notifications: [],
    readNews: [],
    lessons: [],
    awarded: [],
    xp: 0,
    navHistory: [{ session: 0, nav: 1000000, index: 3200, label: "起始" }],
    feesPaid: 0,
    viewed: [],
    createdAt: new Date().toISOString(),
  };
}

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function loadSaved(): { account: Account; clock: Partial<Clock> } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.account) return null;
    const base = makeDefaultAccount();
    const account: Account = { ...base, ...parsed.account };
    if (!Array.isArray(account.navHistory) || account.navHistory.length === 0) {
      account.navHistory = base.navHistory;
    }
    const session = clamp(Number(parsed.clock?.session ?? account.session ?? 1), 1, 900);
    account.session = session;
    return { account, clock: { ...parsed.clock, session } };
  } catch {
    return null;
  }
}

const ACHIEVEMENTS: { id: string; title: string; body: string }[] = [
  { id: "a-first", title: "第一笔交易", body: "你迈出了把判断变成行动的第一步。" },
  { id: "a-lesson", title: "价值学徒", body: "完成了一堂投资课程。" },
  { id: "a-spread", title: "三足鼎立", body: "组合覆盖三个以上行业。" },
  { id: "a-read", title: "情报猎手", body: "阅读了 6 条市场情报。" },
  { id: "a-calm", title: "稳健舵手", body: "风险健康度达到 78 分以上。" },
  { id: "a-alpha", title: "超额收益", body: "组合收益跑赢同期指数。" },
  { id: "a-patient", title: "耐心持有", body: "同一持仓跨越三个交易日。" },
];

export function GameProvider({ children }: { children: React.ReactNode }) {
  const saved = useRef(loadSaved()).current;
  const [account, setAccount] = useState<Account>(saved?.account ?? makeDefaultAccount());
  const [clock, setClock] = useState<Clock>(() => {
    const session = saved?.clock?.session ?? saved?.account.session ?? 1;
    return {
      dayIndex: START_DAY_INDEX + session - 1,
      session,
      minute: clamp(Number(saved?.clock?.minute ?? 0), 0, MINUTES_PER_SESSION - 1),
      running: saved?.clock?.running ?? true,
      speed: saved?.clock?.speed ?? 1,
    };
  });
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const accountRef = useRef(account);
  const quoteRef = useRef<Quote[]>([]);
  const settlingRef = useRef(false);
  const toastsTimers = useRef<Record<string, number>>({});

  accountRef.current = account;

  const market = useMemo<MarketBundle>(
    () => ({
      dayIndex: clock.dayIndex,
      stocks: STOCK_PROFILES.map((p) => createMarketStock(p, clock.dayIndex)),
    }),
    [clock.dayIndex]
  );

  const quotes = useMemo(() => createQuotes(market.stocks, clock.minute), [market, clock.minute]);
  quoteRef.current = quotes;
  const quoteMap = useMemo(() => Object.fromEntries(quotes.map((q) => [q.code, q])), [quotes]);
  const index = useMemo(() => aggregateIndex(quotes, clock.dayIndex), [quotes, clock.dayIndex]);

  const pushToast = useCallback((message: string, kind: ToastMsg["kind"] = "info") => {
    const id = uid();
    setToasts((prev) => [...prev.slice(-3), { id, message, kind }]);
    toastsTimers.current[id] = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      delete toastsTimers.current[id];
    }, 3800);
  }, []);

  const clearToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (toastsTimers.current[id]) {
      window.clearTimeout(toastsTimers.current[id]);
      delete toastsTimers.current[id];
    }
  }, []);

  const notify = useCallback(
    (prev: Account, title: string, body: string, kind: "info" | "success" | "warning" | "fill"): Account => {
      return {
        ...prev,
        notifications: [
          {
            id: uid(),
            title,
            body,
            kind,
            minute: clock.minute,
            read: false,
          },
          ...prev.notifications,
        ].slice(0, 40),
      };
    },
    [clock.minute]
  );

  // 时间推进：每 1 秒推进 4 个模拟分钟（1×）
  useEffect(() => {
    if (!clock.running || !account.started) return;
    const timer = window.setInterval(() => {
      setClock((prev) => {
        if (!prev.running) return prev;
        const step = 4 * prev.speed;
        return { ...prev, minute: Math.min(MINUTES_PER_SESSION, prev.minute + step) };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [clock.running, clock.speed, account.started]);

  // 收盘结算
  useEffect(() => {
    if (clock.minute < MINUTES_PER_SESSION || settlingRef.current || !account.started) return;
    settlingRef.current = true;
    const closingQuotes = createQuotes(market.stocks, MINUTES_PER_SESSION);
    const idx = aggregateIndex(closingQuotes, clock.dayIndex);
    const closeMap = new Map(closingQuotes.map((q) => [q.code, q]));
    setAccount((prev) => {
      const marketValue = Object.entries(prev.holdings).reduce(
        (s, [code, h]) => s + h.qty * (closeMap.get(code)?.price ?? h.lastPrice),
        0
      );
      const nav = prev.cash + marketValue;
      const dayPoint: NavPoint = {
        session: prev.session,
        nav: round2(nav),
        index: idx.level,
        label: shortDate(clock.dayIndex),
      };
      const holdings: Record<string, Holding> = {};
      for (const [code, h] of Object.entries(prev.holdings)) {
        const price = closeMap.get(code)?.price ?? h.lastPrice;
        holdings[code] = { ...h, sellable: h.qty, lastPrice: price };
      }
      let next: Account = {
        ...prev,
        holdings,
        navHistory: [...prev.navHistory, dayPoint].slice(-120),
        orders: [],
        session: prev.session + 1,
      };
      if (prev.orders.length > 0) {
        next = notify(
          next,
          "委托已失效",
          `第 ${prev.session} 个交易日收盘，${prev.orders.length} 笔未成交委托已按规则撤单。`,
          "warning"
        );
      }
      const sorted = [...closingQuotes].sort((a, b) => b.changePct - a.changePct);
      const top = sorted[0];
      const holdingsDelta = marketValue - Object.entries(prev.holdings).reduce((sum, [, h]) => sum + h.qty * h.lastPrice, 0);
      next = notify(
        next,
        "收盘复盘已归档",
        `今日 ${idx.up} 涨 ${idx.down} 跌，${top ? `${top.name} +${fmt(top.changePct)}% 领涨` : ""}。${prev.holdings && Object.keys(prev.holdings).length ? `你的持仓市值变化 ${holdingsDelta >= 0 ? "+" : "−"}${fmtMoney(Math.abs(holdingsDelta))}，` : "你今日空仓，"}新交易日已开始。`,
        "fill"
      );
      return next;
    });
    setClock((prev) => ({
      ...prev,
      dayIndex: prev.dayIndex + 1,
      minute: 8,
      session: prev.session + 1,
    }));
    pushToast(`收盘结算完成 · 第 ${accountRef.current.session} 个交易日已记入净值`, "success");
    // 允许下一交易日继续推进
    window.setTimeout(() => {
      settlingRef.current = false;
    }, 80);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock.minute]);

  // 限价委托撮合
  useEffect(() => {
    if (!account.orders.length || !account.started) return;
    let changed = false;
    let next = account;
    const filledIds = new Set<string>();
    const filledLabels: string[] = [];
    for (const order of account.orders) {
      const q = quoteMap[order.code];
      if (!q) continue;
      const crosses = order.side === "buy" ? q.price <= order.limit : q.price >= order.limit;
      if (!crosses) continue;
      const fill = fillOrder(next, order.code, order.side, order.qty, q.price, order.reason, clock, false);
      if (fill.ok) {
        next = fill.account;
        filledIds.add(order.id);
        filledLabels.push(`${order.name} ${order.side === "buy" ? "买入" : "卖出"} ${order.qty} 股`);
        changed = true;
      }
    }
    if (changed) {
      next = { ...next, orders: next.orders.filter((o) => !filledIds.has(o.id)) };
      setAccount(next);
      pushToast(
        filledLabels.length > 1
          ? `限价委托成交 ${filledLabels.length} 笔 · ${filledLabels[0]} 等`
          : `限价委托成交 · ${filledLabels[0]}`,
        "success"
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock.minute, account.orders.length]);

  // 价格提醒
  useEffect(() => {
    if (!account.alerts.some((a) => !a.triggered) || !account.started) return;
    const triggered: Alert[] = [];
    for (const alert of account.alerts) {
      if (alert.triggered) continue;
      const q = quoteMap[alert.code];
      if (!q) continue;
      if ((alert.direction === "above" && q.price >= alert.target) || (alert.direction === "below" && q.price <= alert.target)) {
        triggered.push(alert);
      }
    }
    if (!triggered.length) return;
    setAccount((prev) => {
      const ids = new Set(triggered.map((t) => t.id));
      let next: Account = {
        ...prev,
        alerts: prev.alerts.map((a) => (ids.has(a.id) ? { ...a, triggered: true, read: false } : a)),
      };
      for (const t of triggered) {
        const q = quoteMap[t.code];
        next = {
          ...next,
          notifications: [
            {
              id: uid(),
              title: `${t.name} 触及提醒价`,
              body: `${t.direction === "above" ? "向上突破" : "向下跌破"} ¥${fmt(t.target)}，现价 ¥${fmt(q?.price ?? t.target)}。`,
              kind: "warning" as const,
              minute: clock.minute,
              read: false,
            },
            ...next.notifications,
          ].slice(0, 40),
        };
      }
      return next;
    });
    triggered.forEach((t) => pushToast(`价格提醒 · ${t.name} 已触及 ¥${fmt(t.target)}`, "info"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock.minute]);

  // 成就
  useEffect(() => {
    if (!account.started) return;
    const positions = Object.entries(account.holdings).filter(([, h]) => h.qty > 0);
    const valuation = positions.reduce((s, [code, h]) => s + h.qty * (quoteMap[code]?.price ?? h.lastPrice), 0);
    const nav = account.cash + valuation;
    const sectors = new Set(positions.map(([code]) => quoteMap[code]?.sector).filter(Boolean));
    const idxBase = account.navHistory[0]?.index ?? 3200;
    const excess = ((nav / account.capital0 - 1) * 100) - ((index.level / idxBase - 1) * 100);
    const conditions: Record<string, boolean> = {
      "a-first": account.trades.some((t) => t.side === "buy"),
      "a-lesson": account.lessons.length > 0,
      "a-spread": sectors.size >= 3,
      "a-read": account.readNews.length >= 6,
      "a-calm": positions.length > 0 && account.cash / Math.max(nav, 1) >= 0.1 && positions.length >= 3,
      "a-alpha": account.navHistory.length >= 2 && excess > 0,
      "a-patient": positions.some(([, h]) => account.session - h.firstDay >= 3 && h.qty > 0),
    };

    const newly = ACHIEVEMENTS.filter((a) => conditions[a.id] && !account.awarded.includes(a.id));
    if (!newly.length) return;
    setAccount((prev) => {
      let next: Account = {
        ...prev,
        awarded: [...prev.awarded, ...newly.map((n) => n.id)],
        xp: prev.xp + newly.length * 25,
      };
      for (const a of newly) next = notify(next, `新成就 · ${a.title}`, a.body, "success");
      return next;
    });
    newly.forEach((a) => pushToast(`成就解锁 · ${a.title}`, "success"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account.trades.length, account.holdings, account.lessons.length, account.readNews.length, account.session]);

  // 本地持久化
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            account,
            clock: {
              session: clock.session,
              minute: clock.minute,
              running: clock.running,
              speed: clock.speed,
            },
          })
        );
      } catch {
        /* 忽略存储异常，游戏仍可运行 */
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, [account, clock.session, clock.minute, clock.running, clock.speed]);

  const start = useCallback(
    (name: string, risk: RiskLevel, capital: number) => {
      const resetClock: Clock = {
        dayIndex: START_DAY_INDEX,
        session: 1,
        minute: 24,
        running: true,
        speed: 1,
      };
      setClock(resetClock);
      setAccount((prev) => ({
        ...makeDefaultAccount(),
        started: true,
        name: name.trim() || "未署名投资者",
        risk,
        capital0: capital,
        cash: capital,
        xp: 10,
        watchlist: prev.watchlist,
        notifications: [
          {
            id: uid(),
            title: "账户已开立",
            body: `初始资金 ${fmtMoney(capital, 0)}。所有行情与公司均为模拟数据，祝你在波动中保持清醒。`,
            kind: "info",
            minute: 0,
            read: false,
          },
        ],
        navHistory: [{ session: 0, nav: capital, index: 3200, label: "起始" }],
        createdAt: new Date().toISOString(),
      }));
      pushToast(`账户已开立 · ${risk}型 · 初始资金 ${fmtMoney(capital, 0)}`, "success");
    },
    [pushToast]
  );

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* noop */
    }
    setAccount(makeDefaultAccount());
    setClock({
      dayIndex: START_DAY_INDEX,
      session: 1,
      minute: 24,
      running: true,
      speed: 1,
    });
    pushToast("模拟账户已重置", "info");
  }, [pushToast]);

  const play = useCallback(() => setClock((c) => ({ ...c, running: true })), []);
  const pause = useCallback(() => setClock((c) => ({ ...c, running: false })), []);
  const setSpeed = useCallback((n: number) => setClock((c) => ({ ...c, speed: n })), []);
  const skipToClose = useCallback(() => {
    setClock((c) => ({ ...c, minute: MINUTES_PER_SESSION, running: false }));
  }, []);

  const toggleWatch = useCallback((code: string) => {
    setAccount((prev) => {
      const has = prev.watchlist.includes(code);
      return { ...prev, watchlist: has ? prev.watchlist.filter((c) => c !== code) : [...prev.watchlist, code] };
    });
  }, []);

  const markNews = useCallback((id: string) => {
    setAccount((prev) => {
      if (prev.readNews.includes(id)) return prev;
      return { ...prev, readNews: [...prev.readNews, id], xp: prev.xp + 4 };
    });
  }, []);

  const markNotificationsRead = useCallback(() => {
    setAccount((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      alerts: prev.alerts.map((a) => (a.triggered ? { ...a, read: true } : a)),
    }));
  }, []);

  const addAlert = useCallback(
    (code: string, direction: "above" | "below", target: number) => {
      const q = quoteMap[code];
      if (!q || !isFinite(target) || target <= 0) return;
      setAccount((prev) => ({
        ...prev,
        alerts: [
          {
            id: uid(),
            code,
            name: q.name,
            direction,
            target: round2(target),
            createdAt: new Date().toISOString(),
            triggered: false,
            read: false,
          },
          ...prev.alerts,
        ],
      }));
      pushToast(`提醒已设置 · ${q.name} ${direction === "above" ? "突破" : "跌破"} ¥${fmt(target)}`, "success");
    },
    [quoteMap, pushToast]
  );

  const removeAlert = useCallback((id: string) => {
    setAccount((prev) => ({ ...prev, alerts: prev.alerts.filter((a) => a.id !== id) }));
  }, []);

  const completeLesson = useCallback(
    (id: string) => {
      setAccount((prev) => {
        if (prev.lessons.includes(id)) return prev;
        return notify(
          { ...prev, lessons: [...prev.lessons, id], xp: prev.xp + 30 },
          "课程完成",
          "学习记录已归档。现在，用一次实践检验它。",
          "success"
        );
      });
      pushToast("课程完成 · 阅历 +30", "success");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pushToast]
  );

  const addView = useCallback((code: string) => {
    setAccount((prev) => {
      if (prev.viewed.includes(code)) return prev;
      return { ...prev, viewed: [...prev.viewed, code], xp: prev.xp + 2 };
    });
  }, []);

  const placeOrder = useCallback(
    (input: { code: string; side: OrderSide; qty: number; type: OrderType; limit?: number; reason: string }) => {
      const q = quoteRef.current.find((x) => x.code === input.code);
      if (!q) return { ok: false, message: "行情尚未就绪，请稍后重试" };
      if (!account.started) return { ok: false, message: "请先开立模拟账户" };
      if (!Number.isFinite(input.qty) || input.qty <= 0 || input.qty % 100 !== 0) {
        return { ok: false, message: "A 股买入数量须为 100 股的整数倍" };
      }
      if (input.side === "buy" && q.atLimitUp) return { ok: false, message: "该股票已封涨停，模拟盘暂无法买入" };
      if (input.side === "sell" && q.atLimitDown) return { ok: false, message: "该股票已封跌停，模拟盘暂无法卖出" };

      if (input.type === "market") {
        if (input.side === "buy") {
          const reserved = account.orders
            .filter((o) => o.side === "buy")
            .reduce((sum, o) => sum + o.qty * o.limit + calcFees(o.qty * o.limit, "buy").totalFees, 0);
          const need = calcFees(input.qty * q.price, "buy").net;
          if (need > account.cash - reserved) {
            return { ok: false, message: `可用资金不足：扣除挂单占用后仅剩 ${fmtMoney(Math.max(0, account.cash - reserved))}` };
          }
        }
        const fill = fillOrder(account, input.code, input.side, input.qty, q.price, input.reason, clock, true);
        if (!fill.ok) return { ok: false, message: fill.error ?? "委托失败" };
        setAccount(fill.account);
        pushToast(
          `${input.side === "buy" ? "买入" : "卖出"}成交 · ${q.name} ${input.qty} 股 @ ¥${fmt(q.price)}`,
          "success"
        );
        return { ok: true, message: "成交" };
      }

      const limit = Number(input.limit);
      if (!Number.isFinite(limit) || limit <= 0) return { ok: false, message: "请输入有效的限价" };
      if (limit > q.limitUp || limit < q.limitDown) {
        return { ok: false, message: `委托价需在今日 ${fmt(q.limitDown)} — ${fmt(q.limitUp)} 区间内` };
      }
      if (input.side === "buy") {
        const reserve = input.qty * limit + calcFees(input.qty * limit, "buy").totalFees;
        const alreadyReserved = account.orders
          .filter((o) => o.side === "buy")
          .reduce((sum, o) => sum + o.qty * o.limit + calcFees(o.qty * o.limit, "buy").totalFees, 0);
        if (reserve > account.cash - alreadyReserved) {
          return { ok: false, message: `按委托价估算需 ${fmtMoney(reserve)}（含费用），扣除挂单占用后可用资金不足` };
        }
      } else {
        const hold = account.holdings[input.code];
        const reservedSell = account.orders
          .filter((o) => o.side === "sell" && o.code === input.code)
          .reduce((sum, o) => sum + o.qty, 0);
        if (!hold || hold.sellable - reservedSell < input.qty) {
          return { ok: false, message: `T+1 限制：扣除挂单后仅可卖 ${Math.max(0, (hold?.sellable ?? 0) - reservedSell)} 股` };
        }
      }
      const marketable = input.side === "buy" ? q.price <= limit : q.price >= limit;
      if (marketable) {
        const fill = fillOrder(account, input.code, input.side, input.qty, q.price, input.reason, clock, true);
        if (!fill.ok) return { ok: false, message: fill.error ?? "委托失败" };
        setAccount(fill.account);
        pushToast(`限价委托即时成交 · ${q.name} ${input.qty} 股 @ ¥${fmt(q.price)}`, "success");
        return { ok: true, message: "即时成交" };
      }

      const order: PendingOrder = {
        id: uid(),
        code: q.code,
        name: q.name,
        side: input.side,
        qty: input.qty,
        limit: round2(limit),
        placedSession: clock.session,
        createdAt: marketClock(clock.minute),
        reason: input.reason,
      };
      setAccount((prev) => {
        let next = { ...prev, orders: [...prev.orders, order] };
        next = notify(
          next,
          "限价委托已提交",
          `${q.name} ${input.side === "buy" ? "买入" : "卖出"} ${input.qty} 股，委托价 ¥${fmt(limit)}，收盘前有效。`,
          "info"
        );
        return next;
      });
      pushToast(`限价委托已挂出 · ${q.name} @ ¥${fmt(limit)}`, "info");
      return { ok: true, message: "已挂单" };
    },
    [account, clock, notify, pushToast]
  );

  const cancelOrder = useCallback(
    (id: string) => {
      setAccount((prev) => {
        const order = prev.orders.find((o) => o.id === id);
        let next = { ...prev, orders: prev.orders.filter((o) => o.id !== id) };
        if (order) {
          next = notify(next, "委托已撤销", `${order.name} ${order.qty} 股限价委托已撤单。`, "info");
        }
        return next;
      });
      pushToast("委托已撤销", "info");
    },
    [notify, pushToast]
  );

  const estimate = useCallback((side: OrderSide, qty: number, price: number): CostBreakdown => {
    return calcFees(Math.max(0, qty) * Math.max(0, price), side);
  }, []);

  const portfolio = useMemo<PortfolioView>(() => {
    const positions: PositionView[] = Object.entries(account.holdings)
      .filter(([, h]) => h.qty > 0)
      .map(([code, h]) => {
        const q = quoteMap[code] ?? quotes[0];
        const price = q?.price ?? h.lastPrice;
        const marketValue = h.qty * price;
        const costValue = h.qty * h.cost;
        return {
          code,
          name: q?.name ?? code,
          sector: q?.sector ?? "其他",
          qty: h.qty,
          sellable: h.sellable,
          cost: h.cost,
          price,
          marketValue,
          costValue,
          pnl: marketValue - costValue,
          pnlPct: costValue ? ((marketValue - costValue) / costValue) * 100 : 0,
          dayPnl: (price - (q?.prevClose ?? price)) * h.qty,
          weight: 0,
          quote: q,
          firstDay: h.firstDay,
        };
      })
      .sort((a, b) => b.marketValue - a.marketValue);
    const marketValue = positions.reduce((s, p) => s + p.marketValue, 0);
    const nav = account.cash + marketValue;
    positions.forEach((p) => {
      p.weight = nav ? (p.marketValue / nav) * 100 : 0;
    });
    const lastNav = account.navHistory[account.navHistory.length - 1]?.nav ?? account.capital0;
    const idxBase = account.navHistory[0]?.index ?? 3200;
    const cashRatio = nav ? account.cash / nav : 1;
    const sectorMap = new Map<string, number>();
    positions.forEach((p) => sectorMap.set(p.sector, (sectorMap.get(p.sector) ?? 0) + p.marketValue));
    const sectorExposure = [...sectorMap.entries()]
      .map(([sector, value]) => ({ sector, value, weight: nav ? (value / nav) * 100 : 0 }))
      .sort((a, b) => b.weight - a.weight);
    const sells = account.trades.filter((t) => t.side === "sell" && !t.pending);
    const winRate = sells.length ? (sells.filter((t) => (t.realized ?? 0) > 0).length / sells.length) * 100 : 0;
    const realized = account.trades.reduce((s, t) => s + (t.realized ?? 0), 0);
    const maxWeight = positions.length ? Math.max(...positions.map((p) => p.weight)) : 0;
    const sectorMax = sectorExposure.length ? Math.max(...sectorExposure.map((s) => s.weight)) : 0;
    const beta =
      positions.reduce((s, p) => s + p.quote.beta * p.weight, 0) / (positions.reduce((s, p) => s + p.weight, 0) || 1);

    let score = 58;
    if (positions.length === 0) score = 62;
    score += positions.length >= 4 ? 15 : positions.length === 3 ? 12 : positions.length === 2 ? 6 : 0;
    score += new Set(positions.map((p) => p.sector)).size >= 3 ? 10 : new Set(positions.map((p) => p.sector)).size === 2 ? 4 : 0;
    score += cashRatio >= 0.1 && cashRatio <= 0.35 ? 10 : cashRatio > 0.65 ? 3 : cashRatio < 0.05 ? -8 : 5;
    score -= Math.max(0, maxWeight - 30) * 0.6;
    score -= Math.max(0, sectorMax - 45) * 0.22;
    score -= beta > 1.5 ? 6 : beta > 1.25 ? 3 : 0;
    score += account.lessons.length >= 2 ? 3 : 0;
    const riskScore = Math.round(clamp(score, 5, 98));

    const warnings: PortfolioView["warnings"] = [];
    if (!positions.length) {
      warnings.push({ level: "low", text: "组合尚未建立。先用小仓位开始，把判断变成可检验的记录。" });
    }
    if (maxWeight > 30) warnings.push({ level: "high", text: `第一大持仓占比 ${fmt(maxWeight, 1)}%，单票集中度偏高。` });
    else if (maxWeight > 22) warnings.push({ level: "mid", text: `第一大持仓占比 ${fmt(maxWeight, 1)}%，可考虑逐步分散。` });
    if (sectorMax > 50) warnings.push({ level: "high", text: `「${sectorExposure[0]?.sector}」行业占比 ${fmt(sectorMax, 1)}%，风险来源高度重叠。` });
    if (cashRatio < 0.05 && positions.length > 0) warnings.push({ level: "mid", text: "现金缓冲低于 5%，遇到回撤时缺少补仓与周转空间。" });
    if (cashRatio > 0.8 && account.session > 2) warnings.push({ level: "low", text: "现金占比超过 80%，资金效率偏低；若无明确判断，等待也是一种仓位。" });
    if (positions.length === 1) warnings.push({ level: "mid", text: "仅持有一只股票，个股风险无法被组合内部抵消。" });
    if (account.risk === "稳健" && beta > 1.25) warnings.push({ level: "high", text: "组合弹性与「稳健」风险偏好不匹配，建议降低高 Beta 暴露。" });
    if (beta > 1.4 && positions.length > 0) warnings.push({ level: "mid", text: `组合 Beta 约 ${fmt(beta, 2)}，整体波动高于市场。` });

    const reservedCash = account.orders
      .filter((o) => o.side === "buy")
      .reduce((sum, o) => sum + o.qty * o.limit + calcFees(o.qty * o.limit, "buy").totalFees, 0);
    const minCash = Math.max(0, account.cash - reservedCash);
    const pendingCount = account.orders.length;

    return {
      nav,
      marketValue,
      cash: account.cash,
      cashRatio,
      reservedCash,
      availableCash: minCash,
      pendingCount,
      dayPnl: nav - lastNav,
      dayPct: lastNav ? ((nav - lastNav) / lastNav) * 100 : 0,
      totalPnl: nav - account.capital0,
      totalPct: account.capital0 ? ((nav - account.capital0) / account.capital0) * 100 : 0,
      benchmarkPct: (index.level / idxBase - 1) * 100,
      excessPct: ((nav / account.capital0 - 1) * 100) - ((index.level / idxBase - 1) * 100),
      positions,
      sectorExposure,
      realized,
      winRate,
      riskScore,
      warnings,
      maxWeight,
    };
  }, [account, quoteMap, quotes, index]);

  const clockLabel = marketClock(clock.minute);
  const date = dateLabel(clock.dayIndex);
  const dateShort = shortDate(clock.dayIndex);
  const weekday = "周" + "日一二三四五六"[gameDate(clock.dayIndex).getDay()];

  const value: GameContextValue = {
    account,
    clock,
    market,
    quotes,
    quoteMap,
    index,
    clockLabel,
    date,
    dateShort,
    weekday,
    portfolio,
    toasts,
    start,
    reset,
    play,
    pause,
    setSpeed,
    skipToClose,
    placeOrder,
    cancelOrder,
    toggleWatch,
    markNews,
    markNotificationsRead,
    addAlert,
    removeAlert,
    completeLesson,
    addView,
    pushToast,
    clearToast,
    estimate,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}

interface FillResult {
  ok: boolean;
  error?: string;
  account: Account;
}

function fillOrder(
  base: Account,
  code: string,
  side: OrderSide,
  qty: number,
  price: number,
  reason: string,
  clock: Clock,
  removeMatchingPending: boolean
): FillResult {
  if (!Number.isFinite(qty) || qty <= 0 || qty % 100 !== 0) {
    return { ok: false, error: "委托数量须为 100 股的整数倍", account: base };
  }
  const amount = qty * price;
  const fees = calcFees(amount, side);
  const existing = base.holdings[code];
  let next: Account = { ...base };

  if (side === "buy") {
    if (base.cash < fees.net) {
      return { ok: false, error: `可用资金不足，需要 ${fmtMoney(fees.net)}（含费用）`, account: base };
    }
    const newQty = (existing?.qty ?? 0) + qty;
    const newCost = ((existing?.cost ?? 0) * (existing?.qty ?? 0) + amount + fees.totalFees) / newQty;
    next.holdings = {
      ...base.holdings,
      [code]: {
        qty: newQty,
        cost: round2(newCost),
        sellable: existing?.sellable ?? 0,
        firstDay: existing && existing.qty > 0 ? existing.firstDay : clock.session,
        realized: existing?.realized ?? 0,
        lastPrice: price,
      },
    };
    next.cash = round2(base.cash - fees.net);
    next.feesPaid = round2(base.feesPaid + fees.totalFees);
  } else {
    if (!existing || existing.qty <= 0) return { ok: false, error: "你没有可卖出的该股票持仓", account: base };
    if (qty > existing.sellable) {
      return {
        ok: false,
        error: `T+1 限制：当前可卖 ${existing.sellable} 股，今日新买入的股份需下一交易日才能卖出`,
        account: base,
      };
    }
    if (qty > existing.qty) return { ok: false, error: "卖出数量超过持仓", account: base };
    const realized = amount - existing.cost * qty - fees.totalFees;
    next.holdings = {
      ...base.holdings,
      [code]: {
        ...existing,
        qty: existing.qty - qty,
        sellable: existing.sellable - qty,
        realized: round2(existing.realized + realized),
        lastPrice: price,
      },
    };
    next.cash = round2(base.cash + fees.net);
    next.feesPaid = round2(base.feesPaid + fees.totalFees);
  }

  const trade: Trade = {
    id: uid(),
    code,
    name: STOCK_PROFILES.find((s) => s.code === code)?.name ?? code,
    side,
    qty,
    price: round2(price),
    amount: round2(amount),
    fee: round2(fees.commission + fees.transfer),
    stamp: fees.stamp,
    transfer: fees.transfer,
    session: clock.session,
    minute: clock.minute,
    date: shortDate(clock.dayIndex),
    reason,
    realized: side === "sell" ? round2(amount - (existing?.cost ?? 0) * qty - fees.totalFees) : undefined,
  };
  next.trades = [trade, ...base.trades].slice(0, 200);
  next.xp = base.xp + 3;

  if (removeMatchingPending) {
    next.orders = next.orders.filter(
      (o) => !(o.code === code && o.side === side && o.qty === qty && o.limit === price)
    );
  }
  return { ok: true, account: next };
}

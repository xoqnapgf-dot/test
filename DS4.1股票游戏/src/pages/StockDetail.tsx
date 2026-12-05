import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BellRing,
  ChevronRight,
  Clock3,
  Info,
  LineChart as LineChartIcon,
  Plus,
  ShieldCheck,
  Star,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { useGame } from "../store";
import { useUi } from "../ui";
import { CandleChart, IntradayChart } from "../components/charts";
import { RiskDots, SectionHead, Segmented, StockSeal } from "../components/ui";
import { NEWS } from "../data/content";
import { fmt, fmtAmount, fmtPct, fmtVolume, marketClock, rsi, sma, toneBg, toneClass } from "../lib/market";
import { cn } from "../utils/cn";

function depthRows(price: number, seed: number) {
  const step = Math.max(0.01, Math.round(price * 0.0009 * 100) / 100);
  const rows = Array.from({ length: 5 }, (_, i) => {
    const jitter = ((Math.sin(seed + i * 2.3) + 1) / 2) * 0.8 + 0.2;
    return {
      level: 5 - i,
      price: price + step * (5 - i),
      qty: Math.round((120 + jitter * 900) / 100) * 100,
    };
  });
  const bids = Array.from({ length: 5 }, (_, i) => {
    const jitter = ((Math.cos(seed + i * 1.7) + 1) / 2) * 0.8 + 0.2;
    return {
      level: i + 1,
      price: Math.max(0.01, price - step * (i + 1)),
      qty: Math.round((110 + jitter * 980) / 100) * 100,
    };
  });
  return { asks: rows, bids };
}

export function StockDetail() {
  const { code, navigate, openOrder } = useUi();
  const { quoteMap, market, clock, account, toggleWatch, addAlert, removeAlert, markNews } = useGame();
  const [tab, setTab] = useState<"intraday" | "daily">("intraday");
  const [alertDir, setAlertDir] = useState<"above" | "below">("above");
  const [alertPrice, setAlertPrice] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const quote = code ? quoteMap[code] : undefined;
  const stock = code ? market.stocks.find((s) => s.profile.code === code) : undefined;
  const watched = code ? account.watchlist.includes(code) : false;
  const { addView } = useGame();

  useEffect(() => {
    if (code && quote) addView(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  useEffect(() => {
    if (!quote) return;
    setAlertPrice(fmt(quote.price * 1.03));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const holding = code ? account.holdings[code] : undefined;
  const owned = holding && holding.qty > 0 ? holding : undefined;
  const relatedNews = useMemo(() => {
    if (!quote) return [];
    const direct = NEWS.filter((n) => n.codes.includes(quote.code));
    const sector = NEWS.filter((n) => n.sectors.includes(quote.sector) && !n.codes.includes(quote.code));
    return [...direct, ...sector].slice(0, 4);
  }, [quote]);
  const alerts = account.alerts.filter((a) => a.code === code);
  const depth = useMemo(
    () => (quote ? depthRows(quote.price, Math.floor(clock.minute / 11) + Number(quote.code.slice(-2))) : null),
    [quote, clock.minute]
  );

  if (!quote || !stock) {
    return (
      <div className="card flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="font-display text-3xl italic text-muted/50">Hmm, a missing page.</div>
        <h2 className="mt-2 font-cn-serif text-lg text-ink">没有找到这只股票</h2>
        <button onClick={() => navigate("market")} className="btn btn-primary btn-sm mt-4">
          <ArrowLeft size={13} /> 回到行情中心
        </button>
      </div>
    );
  }

  const profile = quote.profile;
  const day52 = stock.daily.slice(-250);
  const high52 = Math.max(...day52.map((d) => d.h));
  const low52 = Math.min(...day52.map((d) => d.l));
  const closes = stock.daily.slice(-60).map((d) => d.c);
  const ma5 = sma(closes, 5).slice(-1)[0];
  const ma20 = sma(closes, 20).slice(-1)[0];
  const rsiVal = rsi(closes);
  const techTone = rsiVal > 70 ? "偏热" : rsiVal < 30 ? "偏冷" : "中性";
  const positionPct = ((quote.price - low52) / (high52 - low52)) * 100;
  const maxFin = Math.max(...profile.financials.map((f) => f.revenue));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button onClick={() => navigate("market")} className="link-arrow">
          <ArrowLeft size={13} /> 行情中心
        </button>
        <div className="flex items-center gap-2 text-[9.5px] text-muted">
          <Clock3 size={11} /> {marketClock(clock.minute)} · 第 {account.session} 日
          <span className="hidden h-px w-6 bg-line sm:block" />
          <span className="hidden sm:inline">{quote.board} · 模拟证券</span>
        </div>
      </div>

      {/* Quote header */}
      <section className="card overflow-hidden">
        <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <StockSeal name={quote.name} sector={quote.sector} size={48} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-cn-serif text-[23px] leading-none text-ink">{quote.name}</h1>
                <span className="chip !py-0 !text-[9.5px]">{quote.board}</span>
                <span className="chip chip-gold !py-0 !text-[9.5px]">{quote.sector}</span>
                <RiskDots level={quote.risk} />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10.5px] text-muted">
                <span className="num">{quote.code}</span>
                <span className="text-line">/</span>
                <span>{profile.tagline}</span>
                <span className="text-line">/</span>
                <span className="num">PE {fmt(quote.pe, 1)} · PB {fmt(quote.pb, 2)}</span>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  onClick={() => toggleWatch(quote.code)}
                  className={cn("btn btn-sm !px-2.5", watched ? "border-gold/40 bg-gold/[.08] text-gold" : "btn-outline")}
                >
                  <Star size={12} fill={watched ? "currentColor" : "none"} /> {watched ? "已自选" : "加入自选"}
                </button>
                <button
                  onClick={() => setShowAlert((v) => !v)}
                  className={cn("btn btn-sm !px-2.5", showAlert ? "btn-primary" : "btn-outline")}
                >
                  <Bell size={12} /> 价格提醒
                  {alerts.length ? <span className="num ml-0.5 text-[9px] opacity-70">{alerts.length}</span> : null}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <div>
              <div className="flex items-baseline gap-2">
                <span className={cn("display-num text-[36px] leading-none", quote.changePct >= 0 ? "text-up" : "text-down")}>{fmt(quote.price)}</span>
                <span className={cn("num text-[13px] font-medium", toneClass(quote.changePct))}>
                  {quote.changePct >= 0 ? "+" : "−"}{fmt(Math.abs(quote.change))}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className={cn("rounded px-1.5 py-0.5 num text-[11px]", toneBg(quote.changePct))}>
                  {fmtPct(quote.changePct)}
                </span>
                <span className="text-[9.5px] text-muted num">昨收 {fmt(quote.prevClose)}</span>
                <span className="chip !py-0 !text-[9px]">T+1</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => openOrder(quote.code, "buy")} className="btn btn-buy !px-5 !py-2.5">
                <TrendingUp size={14} /> 买入
              </button>
              <button onClick={() => openOrder(quote.code, "sell")} disabled={!owned} className="btn btn-sell !px-5 !py-2.5">
                <TrendingDown size={14} /> 卖出
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 border-t border-line-soft bg-paper/30 sm:grid-cols-5 lg:grid-cols-9">
          {[
            { label: "今开", value: fmt(quote.open), tone: quote.open >= quote.prevClose ? "up" : "down" },
            { label: "最高", value: fmt(quote.high), tone: "up" },
            { label: "最低", value: fmt(quote.low), tone: "down" },
            { label: "成交量", value: fmtVolume(quote.volume) },
            { label: "成交额", value: fmtAmount(quote.amount) },
            { label: "换手率", value: `${fmt(quote.turnover)}%` },
            { label: "振幅", value: `${fmt(quote.amplitude)}%` },
            { label: "总市值", value: `${fmt(quote.price * quote.profile.shares, 0)}亿` },
            { label: "股息率", value: `${fmt(quote.dividend)}%` },
          ].map((m, i) => (
            <div key={m.label} className={cn("px-3 py-2.5", i < 8 && "border-r border-line-soft/70", i >= 5 && "border-t border-line-soft/70 lg:border-t-0")}>
              <div className="text-[8.5px] text-muted">{m.label}</div>
              <div className={cn("mt-0.5 num text-[11.5px]", m.tone === "up" ? "text-up" : m.tone === "down" ? "text-down" : "text-ink")}>{m.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* chart + trading rail */}
      <div className="grid gap-4 xl:grid-cols-[1.75fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-2 pt-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <LineChartIcon size={14} className="text-gold" />
              <span className="font-cn-serif text-[14px] text-ink">价格走势</span>
              <span className="chip !py-0 !text-[9px]">SIMULATED</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-2 text-[9px] text-muted sm:flex">
                <span className="h-1.5 w-3 rounded-full bg-gold" /> 均价
                <span className="h-px w-3 border-t border-dashed border-muted/60" /> 昨收
              </span>
              <Segmented
                value={tab}
                onChange={(v) => setTab(v as "intraday" | "daily")}
                options={[
                  { value: "intraday", label: "分时" },
                  { value: "daily", label: "日 K" },
                ]}
              />
            </div>
          </div>
          <div className="px-2 pb-2 sm:px-3">
            {tab === "intraday" ? (
              <IntradayChart stock={stock} minute={clock.minute} height={300} costLine={owned?.cost} quantity={owned?.qty} />
            ) : (
              <CandleChart daily={stock.daily} count={70} height={300} />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-4 py-2.5 text-[9.5px] text-muted">
            <div className="flex items-center gap-3">
              <span>52 周区间</span>
              <span className="num text-down">{fmt(low52)}</span>
              <div className="relative h-[3px] w-24 rounded-full bg-line-soft sm:w-36">
                <div className="h-full rounded-full bg-gradient-to-r from-down/50 to-up/60" />
                <span className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border border-card bg-pine" style={{ left: `${Math.max(0, Math.min(100, positionPct))}%` }} />
              </div>
              <span className="num text-up">{fmt(high52)}</span>
            </div>
            <span>现价位于区间 {fmt(Math.max(0, Math.min(100, positionPct)), 0)}% 分位</span>
          </div>
        </section>

        <div className="space-y-4">
          <section className="card p-4">
            <div className="flex items-center justify-between">
              <SectionHead kicker="Order book" title="五档盘口" />
              <span className="text-[8.5px] text-muted/70">模拟深度</span>
            </div>
            <div className="mt-2.5 space-y-[2px]">
              {depth?.asks.slice().reverse().map((row) => (
                <div key={`a${row.level}`} className="relative flex items-center justify-between px-1.5 py-[3.5px]">
                  <div className="absolute inset-y-[1px] right-0 rounded-sm bg-down/[.09]" style={{ width: `${Math.min(100, row.qty / 9)}%` }} />
                  <span className="relative num text-[9px] text-muted">卖 {row.level}</span>
                  <span className="relative num text-[11px] text-down">{fmt(row.price)}</span>
                  <span className="relative num w-[54px] text-right text-[10px] text-muted">{fmtVolume(row.qty)}</span>
                </div>
              ))}
              <div className="my-1 flex items-center justify-between border-y border-line-soft/80 bg-paper/40 px-1.5 py-1">
                <span className="text-[9px] text-muted">现价</span>
                <span className={cn("num text-[13px]", quote.changePct >= 0 ? "text-up" : "text-down")}>{fmt(quote.price)}</span>
                <span className="num w-[54px] text-right text-[9px] text-muted">买/卖</span>
              </div>
              {depth?.bids.map((row) => (
                <div key={`b${row.level}`} className="relative flex items-center justify-between px-1.5 py-[3.5px]">
                  <div className="absolute inset-y-[1px] right-0 rounded-sm bg-up/[.08]" style={{ width: `${Math.min(100, row.qty / 9)}%` }} />
                  <span className="relative num text-[9px] text-muted">买 {row.level}</span>
                  <span className="relative num text-[11px] text-up">{fmt(row.price)}</span>
                  <span className="relative num w-[54px] text-right text-[10px] text-muted">{fmtVolume(row.qty)}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[9px] text-muted/70">
              <span>内盘 {fmtVolume(quote.volume * 0.46)}</span>
              <span>外盘 {fmtVolume(quote.volume * 0.54)}</span>
            </div>
          </section>

          <section className="card p-4">
            <SectionHead kicker={owned ? "Your position" : "Start a position"} title={owned ? "你的持仓" : "建立观察仓"} />
            {owned ? (
              <div className="mt-2.5">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <div className="text-[9px] text-muted">持仓</div>
                    <div className="num text-[13px] text-ink">{owned.qty} 股</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-muted">成本</div>
                    <div className="num text-[13px] text-ink">{fmt(owned.cost)}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-muted">今日可卖</div>
                    <div className="num text-[13px] text-ink">{owned.sellable} 股</div>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between rounded-[8px] bg-paper/50 px-3 py-2">
                  <span className="text-[10px] text-muted">浮动盈亏</span>
                  <span className={cn("num text-[13px]", quote.price >= owned.cost ? "text-up" : "text-down")}>
                    {quote.price >= owned.cost ? "+" : "−"}{fmt(Math.abs((quote.price - owned.cost) * owned.qty))}
                    <span className="ml-1.5 text-[10px] opacity-70">{fmtPct(((quote.price - owned.cost) / owned.cost) * 100)}</span>
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <button onClick={() => openOrder(quote.code, "buy")} className="btn btn-outline btn-sm">继续买入</button>
                  <button onClick={() => openOrder(quote.code, "sell")} className="btn btn-outline btn-sm">卖出</button>
                </div>
                {owned.sellable === 0 ? (
                  <div className="mt-2 flex items-start gap-1.5 text-[9px] leading-relaxed text-gold">
                    <Info size={10} className="mt-0.5 flex-none" /> 今日买入的股份受 T+1 限制，下一交易日方可卖出。
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="mt-2">
                <p className="text-[10.5px] leading-relaxed text-muted">
                  100 股起投，当前约需 {fmtAmount(quote.price * 100)}。先问自己：如果买入后下跌 10%，我会怎么做？
                </p>
                <button onClick={() => openOrder(quote.code, "buy")} className="btn btn-primary mt-2.5 w-full btn-sm">
                  模拟买入 100 股 <ArrowRight size={12} />
                </button>
              </div>
            )}
          </section>

          {showAlert ? (
            <section className="card p-4 animate-scale-in">
              <div className="flex items-center justify-between">
                <SectionHead kicker="Price alert" title="到价提醒" />
                <button onClick={() => setShowAlert(false)} className="text-muted hover:text-ink" aria-label="收起提醒设置"><X size={14} /></button>
              </div>
              <div className="mt-2.5 grid grid-cols-[auto_1fr_auto] gap-1.5">
                <div className="flex items-center rounded-[7px] border border-line p-0.5">
                  <button
                    onClick={() => setAlertDir("above")}
                    className={cn("rounded-[5px] px-2 py-1 text-[10px]", alertDir === "above" ? "bg-up-soft text-up" : "text-muted")}
                  >
                    突破
                  </button>
                  <button
                    onClick={() => setAlertDir("below")}
                    className={cn("rounded-[5px] px-2 py-1 text-[10px]", alertDir === "below" ? "bg-down-soft text-down" : "text-muted")}
                  >
                    跌破
                  </button>
                </div>
                <input
                  value={alertPrice}
                  onChange={(e) => setAlertPrice(e.target.value)}
                  inputMode="decimal"
                  className="field !py-1.5 num !text-[12px]"
                  aria-label="提醒价格"
                />
                <button
                  onClick={() => {
                    const n = Number(alertPrice);
                    if (!isFinite(n) || n <= 0) return;
                    addAlert(quote.code, alertDir, n);
                    setShowAlert(false);
                  }}
                  className="btn btn-primary btn-sm !px-2.5"
                  aria-label="添加提醒"
                >
                  <Plus size={13} />
                </button>
              </div>
              <div className="mt-1.5 text-[9px] text-muted">触发后会在通知中心提示；每模拟分钟检查一次。</div>
            </section>
          ) : null}

          {alerts.length ? (
            <section className="card p-4">
              <SectionHead kicker="Active alerts" title="已设提醒" />
              <div className="mt-2 space-y-1">
                {alerts.map((a) => (
                  <div key={a.id} className="flex items-center gap-2 rounded-[7px] border border-line-soft px-2.5 py-1.5 text-[10.5px]">
                    <BellRing size={11} className={a.triggered ? "text-up" : "text-gold"} />
                    <span className="text-muted">{a.direction === "above" ? "突破" : "跌破"}</span>
                    <span className="num text-ink">¥{fmt(a.target)}</span>
                    <span className={cn("ml-auto num text-[9px]", a.triggered ? "text-up" : "text-muted")}>{a.triggered ? "已触发" : "监控中"}</span>
                    <button onClick={() => removeAlert(a.id)} className="text-muted hover:text-up" aria-label="删除提醒"><X size={11} /></button>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>

      {/* research + stats */}
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <section className="card p-4 sm:p-5">
          <SectionHead kicker="Company brief" title="公司研究" sub={`${quote.name} · ${profile.tagline}`} action={<span className="chip !text-[9px]"><ShieldCheck size={10} /> 虚构公司</span>} />
          <p className="mt-2.5 text-[11.5px] leading-[1.9] text-ink-2">{profile.desc}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[9px] border border-line/80 bg-paper/30 p-3">
              <div className="text-[9px] tracking-[0.14em] text-muted uppercase">Investment themes</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {profile.themes.map((t) => <span key={t} className="chip !py-0.5 !text-[9.5px]">{t}</span>)}
              </div>
            </div>
            <div className="rounded-[9px] border border-line/80 bg-paper/30 p-3">
              <div className="text-[9px] tracking-[0.14em] text-muted uppercase">What to watch</div>
              <ul className="mt-1.5 space-y-1">
                {profile.focus.map((f) => (
                  <li key={f} className="flex items-center gap-1.5 text-[10px] text-ink-2"><span className="h-1 w-1 rounded-full bg-gold" /> {f}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between">
              <div className="text-[9px] tracking-[0.14em] text-muted uppercase">Financial trend · 营收 / 净利 / ROE</div>
              <span className="text-[8.5px] text-muted/60">单位：亿元 · 模拟数据</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {profile.financials.map((f) => (
                <div key={f.year} className="rounded-[8px] border border-line/70 p-2.5">
                  <div className="flex items-baseline justify-between">
                    <span className="num text-[10px] text-muted">{f.year}</span>
                    <span className="num text-[9px] text-gold">ROE {f.roe}%</span>
                  </div>
                  <div className="mt-2 flex h-[54px] items-end gap-1.5">
                    <div className="flex-1 rounded-t-sm bg-pine/75" style={{ height: `${(f.revenue / maxFin) * 100}%` }} title={`营收 ${f.revenue}`} />
                    <div className="flex-1 rounded-t-sm bg-gold/70" style={{ height: `${(f.profit / maxFin) * 100}%` }} title={`净利 ${f.profit}`} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[8.5px] text-muted">
                    <span className="num">收 {f.revenue}</span>
                    <span className="num">利 {f.profit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="space-y-4">
          <section className="card p-4">
            <SectionHead kicker="Valuation & signals" title="估值与技术观察" />
            <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2">
              {[
                ["市盈率 PE", `${fmt(quote.pe, 1)}×`],
                ["市净率 PB", `${fmt(quote.pb, 2)}×`],
                ["ROE", `${profile.roe}%`],
                ["股息率", `${fmt(quote.dividend)}%`],
                ["52 周最高", fmt(high52)],
                ["52 周最低", fmt(low52)],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between border-b border-line-soft/60 pb-1.5 text-[10.5px]">
                  <span className="text-muted">{label}</span>
                  <span className="num text-ink">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-2.5 space-y-1.5 rounded-[8px] bg-paper/40 p-2.5">
              <div className="flex items-center justify-between text-[10px]"><span className="text-muted">RSI(14)</span><span className="num text-ink">{rsiVal} · {techTone}</span></div>
              <div className="flex items-center justify-between text-[10px]"><span className="text-muted">MA5 / MA20</span><span className="num text-ink">{fmt(ma5 ?? quote.price)} / {fmt(ma20 ?? quote.price)}</span></div>
              <div className="flex items-center justify-between text-[10px]"><span className="text-muted">今日振幅</span><span className="num text-ink">{fmt(quote.amplitude)}%</span></div>
              <div className="flex items-center justify-between text-[10px]"><span className="text-muted">距涨停 / 跌停</span><span className="num text-ink">{fmt(quote.limitUp)} / {fmt(quote.limitDown)}</span></div>
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-muted/75">
              技术指标只描述历史价格的统计特征，不能预测未来。模拟数据不支持任何真实交易决策。
            </p>
          </section>

          <section className="card p-4">
            <div className="flex items-center justify-between">
              <SectionHead kicker="Related wire" title="相关情报" />
              <button onClick={() => navigate("news")} className="link-arrow !text-[10px]">更多 <ArrowRight size={11} /></button>
            </div>
            <div className="mt-2 divide-y divide-line-soft/80">
              {relatedNews.length === 0 ? (
                <div className="py-5 text-center text-[10.5px] text-muted">暂无直接相关的模拟情报。</div>
              ) : (
                relatedNews.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      markNews(n.id);
                      navigate("news");
                    }}
                    className="flex w-full items-start gap-2 py-2 text-left group"
                  >
                    <span className={cn("mt-1.5 tag-dot flex-none", n.sentiment === "利好" ? "bg-up" : n.sentiment === "风险" ? "bg-gold" : "bg-muted")} />
                    <div className="min-w-0 flex-1">
                      <div className={cn("line-clamp-2 text-[10.5px] leading-relaxed", account.readNews.includes(n.id) ? "text-muted" : "text-ink group-hover:text-pine")}>{n.title}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[8.5px] text-muted/70">
                        {n.source} <span className="num">{marketClock(n.minute)}</span>
                      </div>
                    </div>
                    <ChevronRight size={11} className="mt-1 flex-none text-muted/40" />
                  </button>
                ))
              )}
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="flex items-center gap-2.5 p-3.5">
              <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-gold/10 text-gold"><BellRing size={14} /></div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-ink">保持关注，而不是频繁交易</div>
                <p className="mt-0.5 text-[9.5px] leading-relaxed text-muted">设置价格提醒，把盯盘的时间留给研究。</p>
              </div>
              <button onClick={() => setShowAlert(true)} className="btn btn-outline btn-sm flex-none">设置</button>
            </div>
            <div className="flex items-center gap-1.5 border-t border-line-soft px-3.5 py-2 text-[9px] text-muted">
              <Info size={10} className="flex-none text-gold" /> 本页行情、财务与新闻均为虚构内容。
            </div>
          </section>
        </div>
      </div>

      {/* mobile quick trade */}
      <div className="flex gap-2 xl:hidden">
        <button onClick={() => openOrder(quote.code, "buy")} className="btn btn-buy flex-1 !py-2.5">买入</button>
        <button onClick={() => openOrder(quote.code, "sell")} disabled={!owned} className="btn btn-sell flex-1 !py-2.5">卖出</button>
      </div>
      <div className="card flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-[10px] text-muted">
        <span className="flex items-center gap-1.5"><ShieldCheck size={12} className="text-jade" /> 100 股一手 · T+1 卖出</span>
        <span>主板 ±10% · 创业板/科创板 ±20%</span>
        <span>佣金 万 2.5（最低 5 元）· 印花税 0.05%</span>
        <span className="ml-auto flex items-center gap-1"><Info size={11} /> 虚构标的，不构成投资建议</span>
      </div>
      <span className="hidden">{fmtPct(quote.changePct)}{fmtAmount(quote.amount)}</span>
    </div>
  );
}

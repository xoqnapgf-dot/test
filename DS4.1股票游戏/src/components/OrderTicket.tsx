import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Check, ChevronDown, Clock3, Info, Minus, Plus } from "lucide-react";
import { useGame } from "../store";
import { useUi } from "../ui";
import { Modal, StockSeal, Change } from "./ui";
import { fmt, fmtMoney, marketClock } from "../lib/market";
import { REASONS } from "../data/stocks";
import type { OrderSide, OrderType } from "../lib/types";
import { cn } from "../utils/cn";

export function OrderTicket() {
  const { order, closeOrder } = useUi();
  const { quoteMap, account, placeOrder, estimate, clock, portfolio } = useGame();
  const quote = order ? quoteMap[order.code] : undefined;
  const [side, setSide] = useState<OrderSide>(order?.side ?? "buy");
  const [type, setType] = useState<OrderType>("market");
  const [qty, setQty] = useState(100);
  const [limit, setLimit] = useState("");
  const [reason, setReason] = useState<string>(REASONS[0]);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!order || !quote) return;
    setSide(order.side);
    setType("market");
    setQty(100);
    setLimit(fmt(quote.price));
    setError("");
    setDone(false);
    setReason(REASONS[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.code, order?.side]);

  const price = type === "limit" ? Number(limit) || 0 : quote?.price ?? 0;
  const holding = account.holdings[order?.code ?? ""];
  const reservedSell = account.orders
    .filter((o) => o.side === "sell" && o.code === (order?.code ?? ""))
    .reduce((sum, o) => sum + o.qty, 0);
  const maxSell = Math.max(0, (holding?.sellable ?? 0) - reservedSell);
  const maxBuy = useMemo(() => {
    if (!quote) return 0;
    return Math.max(0, Math.floor(portfolio.availableCash / (quote.price * 1.0005) / 100) * 100);
  }, [portfolio.availableCash, quote]);
  const maxQty = side === "buy" ? maxBuy : maxSell;
  const costs = estimate(side, qty, price);
  const insufficient = side === "buy" ? costs.net > portfolio.availableCash : qty > maxSell;
  const notEnoughCashForLot = side === "buy" && maxQty < 100;
  const noPosition = side === "sell" && maxSell < 100;

  if (!order || !quote) return null;

  const setPercent = (pct: number) => {
    const raw = Math.floor((maxQty * pct) / 100 / 100) * 100;
    setQty(Math.max(raw, raw >= 100 ? 100 : 0));
    setError("");
  };

  const adjust = (delta: number) => {
    setQty((q) => Math.max(0, Math.min(maxQty || 100000000, q + delta)));
    setError("");
  };

  const submit = () => {
    if (qty <= 0 || qty % 100 !== 0) {
      setError("请输入 100 股的整数倍");
      return;
    }
    const res = placeOrder({ code: order.code, side, qty, type, limit: type === "limit" ? Number(limit) : undefined, reason });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setDone(true);
    setError("");
    window.setTimeout(() => {
      closeOrder();
      setDone(false);
    }, 520);
  };

  return (
    <Modal
      open={Boolean(order)}
      onClose={closeOrder}
      title="模拟委托"
      subtitle={`第 ${account.session} 个交易日 · ${marketClock(clock.minute)}`}
      width="max-w-[660px]"
    >
      <div className="flex items-start justify-between gap-3 pb-4">
        <div className="flex items-center gap-3">
          <StockSeal name={quote.name} sector={quote.sector} size={42} />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-cn-serif text-[17px] text-ink">{quote.name}</h3>
              <span className="chip !py-0 !text-[9.5px]">{quote.board}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-muted num">
              {quote.code} · {quote.sector}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className={cn("display-num text-[24px] leading-none", quote.changePct >= 0 ? "text-up" : "text-down")}>{fmt(quote.price)}</div>
          <Change pct={quote.changePct} value={quote.change} className="mt-1 !text-[11px]" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => {
            setSide("buy");
            setQty(100);
            setError("");
          }}
          className={cn(
            "flex items-center justify-center gap-2 rounded-[10px] border py-2.5 text-[13px] font-medium transition-colors",
            side === "buy" ? "border-up bg-up text-[#fff8f3]" : "border-line bg-card text-ink-2 hover:border-up/40 hover:text-up"
          )}
        >
          <ArrowDownToLine size={15} /> 买入
        </button>
        <button
          onClick={() => {
            setSide("sell");
            setQty(maxSell >= 100 ? Math.min(maxSell, 100) : 0);
            setError("");
          }}
          className={cn(
            "flex items-center justify-center gap-2 rounded-[10px] border py-2.5 text-[13px] font-medium transition-colors",
            side === "sell" ? "border-down bg-down text-[#f5fbf7]" : "border-line bg-card text-ink-2 hover:border-down/40 hover:text-down"
          )}
        >
          <ArrowUpFromLine size={15} /> 卖出
        </button>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10.5px] text-muted tracking-wide">委托方式</span>
              <span className="text-[10px] text-muted/80">涨跌停 {fmt(quote.limitDown)} — {fmt(quote.limitUp)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(["market", "limit"] as OrderType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setType(t);
                    if (t === "limit") setLimit(fmt(quote.price));
                  }}
                  className={cn(
                    "rounded-[8px] border px-3 py-2 text-[12px] transition-colors",
                    type === t ? "border-pine/50 bg-pine/[.045] text-ink" : "border-line text-muted hover:text-ink"
                  )}
                >
                  {t === "market" ? "市价委托" : "限价委托"}
                </button>
              ))}
            </div>
          </div>

          {type === "limit" ? (
            <div>
              <label className="mb-1.5 block text-[10.5px] text-muted tracking-wide" htmlFor="limit-price">
                委托价格
              </label>
              <div className="relative">
                <input
                  id="limit-price"
                  inputMode="decimal"
                  value={limit}
                  onChange={(e) => {
                    setLimit(e.target.value);
                    setError("");
                  }}
                  className="field num !py-2.5 pr-10 !text-[14px]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted">CNY</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[10px] text-muted/80">
                <span>{side === "buy" ? "限价高于现价即时成交" : "限价低于现价即时成交"}，否则挂单至收盘</span>
                {[["现价", quote.price], ["涨停", quote.limitUp], ["跌停", quote.limitDown]].map(([label, value]) => (
                  <button
                    key={label as string}
                    onClick={() => setLimit(fmt(value as number))}
                    className="rounded border border-line px-1 py-0.5 text-[9px] text-ink-2 hover:bg-paper"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-[8px] border border-line/70 bg-paper/40 px-3 py-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted">参考成交价</span>
                <span className="num text-ink">¥{fmt(quote.price)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-muted">盘中剩余</span>
                <span className="num text-ink flex items-center gap-1">
                  <Clock3 size={11} /> {240 - clock.minute} 分钟
                </span>
              </div>
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10.5px] text-muted tracking-wide">委托数量</span>
              <span className="text-[10px] text-muted">
                {side === "buy" ? `最多可买 ${maxBuy} 股` : `可卖 ${maxSell} 股`}
              </span>
            </div>
            <div className="flex items-stretch overflow-hidden rounded-[9px] border border-line">
              <button onClick={() => adjust(-100)} className="w-10 flex-none border-r border-line text-ink-2 hover:bg-paper" aria-label="减少100股">
                <Minus size={14} className="mx-auto" />
              </button>
              <input
                value={qty || ""}
                inputMode="numeric"
                onChange={(e) => {
                  const v = parseInt(e.target.value.replace(/\D/g, ""), 10);
                  setQty(Number.isFinite(v) ? v : 0);
                  setError("");
                }}
                className="w-full bg-transparent py-2.5 text-center num text-[15px] outline-none"
                aria-label="委托数量"
              />
              <span className="flex items-center border-l border-line px-2.5 text-[10.5px] text-muted">股</span>
              <button onClick={() => adjust(100)} className="w-10 flex-none border-l border-line text-ink-2 hover:bg-paper" aria-label="增加100股">
                <Plus size={14} className="mx-auto" />
              </button>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[25, 50, 75, 100].map((p) => (
                <button
                  key={p}
                  onClick={() => setPercent(p)}
                  disabled={maxQty < 100}
                  className="rounded-[6px] border border-line/80 py-1 text-[10.5px] text-muted transition-colors hover:border-pine/40 hover:text-ink disabled:opacity-40"
                >
                  {p === 100 ? "全部" : `${p}%`}
                </button>
              ))}
            </div>
            {noPosition ? (
              <div className="mt-2 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-up">
                <AlertTriangle size={12} className="mt-0.5 flex-none" />
                T+1 限制：暂无今日可卖股份。今日买入的股票需下一交易日才能卖出。
              </div>
            ) : null}
          </div>

          <div>
            <label className="mb-1.5 block text-[10.5px] text-muted tracking-wide" htmlFor="reason-select">
              交易逻辑 <span className="text-muted/60">（记入复盘）</span>
            </label>
            <div className="relative">
              <select id="reason-select" value={reason} onChange={(e) => setReason(e.target.value)} className="field !py-2.5 appearance-none pr-8 text-[12px]">
                {REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted" />
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="rounded-[10px] border border-line bg-paper/40 p-3.5">
            <div className="text-[9.5px] tracking-[0.16em] text-muted uppercase">Order Summary</div>
            <div className="mt-2.5 space-y-2 text-[11.5px]">
              <Row label="委托金额" value={`¥${fmt(costs.amount)}`} />
              <Row label="佣金" value={`¥${fmt(costs.commission)}`} hint="万 2.5，最低 5 元" />
              <Row label="过户费" value={`¥${fmt(costs.transfer)}`} hint="0.001%" />
              <Row label={side === "buy" ? "印花税（买入免）" : "印花税"} value={`¥${fmt(costs.stamp)}`} hint={side === "buy" ? "—" : "0.05% 单边"} />
              <div className="hairline !my-2.5 !border-line" />
              <div className="flex items-center justify-between">
                <span className="text-ink">{side === "buy" ? "预计总支出" : "预计到账"}</span>
                <span className="display-num text-[16px] text-ink">{fmtMoney(costs.net)}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-[7px] bg-card px-2.5 py-2 text-[10.5px]">
              <span className="text-muted">{side === "buy" ? "可用资金" : "当前持仓"}</span>
              <span className="num text-ink">
                {side === "buy" ? fmtMoney(portfolio.availableCash) : `${holding?.qty ?? 0} 股`}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-[8px] border border-gold/20 bg-gold/[.055] p-2.5 text-[10px] leading-relaxed text-ink-2">
            <Info size={12} className="mt-0.5 flex-none text-gold" />
            {insufficient
              ? side === "buy"
                ? "可用资金不足。减少数量，或先卖出其他持仓。"
                : "可卖数量不足。A 股为 T+1，今日买入的股份明日可卖。"
              : side === "buy"
                ? "费用已计入持仓成本。买入后无法当日卖出，请为波动留出空间。"
                : "卖出所得资金当日可用，但取现需待交收。请确认这不是情绪化决策。"}
          </div>

          <div className="mt-auto hidden pt-3 sm:block">
            <div className="rounded-[7px] bg-paper/40 px-2.5 py-2 text-[9.5px] leading-relaxed text-muted">
              模拟成交，不产生真实资金变动 · 限价委托随交易日收盘失效
            </div>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 -mx-5 -mb-5 mt-4 border-t border-line-soft bg-card-solid/95 px-5 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        {error ? (
          <div className="mb-2 flex items-start gap-1.5 rounded-[8px] border border-up/25 bg-up-soft/70 p-2 text-[10.5px] text-up">
            <AlertTriangle size={12} className="mt-0.5 flex-none" /> {error}
          </div>
        ) : null}
        <div className="flex items-center gap-3">
          <div className="hidden min-w-0 sm:block">
            <div className="text-[8.5px] text-muted">预计{costs.net ? (side === "buy" ? "总支出" : "到账") : "金额"}</div>
            <div className="num text-[13px] text-ink">{fmtMoney(costs.net)}</div>
          </div>
          <button
            onClick={submit}
            disabled={qty <= 0 || insufficient || notEnoughCashForLot || done}
            className={cn("btn flex-1 !py-3 !text-[13px]", side === "buy" ? "btn-buy" : "btn-sell")}
          >
            {done ? (
              <>
                <Check size={15} /> 已提交
              </>
            ) : (
              <>{side === "buy" ? "确认买入" : "确认卖出"} · {qty || 0} 股 · {fmtMoney(costs.net)}</>
            )}
          </button>
        </div>
        <p className="mt-1.5 text-center text-[9px] text-muted/75">
          模拟成交 · 不产生真实资金变动 · 委托随交易日收盘失效
        </p>
      </div>
    </Modal>
  );
}

function Row({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="text-muted">
        {label}
        {hint ? <span className="ml-1 text-[9.5px] text-muted/60">{hint}</span> : null}
      </span>
      <span className="num text-ink-2">{value}</span>
    </div>
  );
}

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Download,
  FileText,
  Info,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { useGame } from "../store";
import { useUi } from "../ui";
import { Donut, NavChart } from "../components/charts";
import { EmptyState, ProgressRing, SectionHead, Segmented, StockSeal } from "../components/ui";
import { fmt, fmtMoney, fmtPct, marketClock } from "../lib/market";
import { cn } from "../utils/cn";

type Tab = "orders" | "trades" | "journal";

const SECTOR_COLORS: Record<string, string> = {
  消费: "#a9853f",
  科技: "#3f6f66",
  新能源: "#7c8a4a",
  医药: "#8b647a",
  金融: "#4f6757",
  制造: "#8b7c66",
  传媒: "#b4764f",
  现金: "#e3dbc8",
  其他: "#aeb3a8",
};

export function PortfolioPage() {
  const { account, portfolio, quotes, cancelOrder, index } = useGame();
  const { navigate, openOrder } = useUi();
  const [tab, setTab] = useState<Tab>("trades");
  const [downloadMsg, setDownloadMsg] = useState("");

  const orders = account.orders;
  const trades = account.trades;
  const segs = [
    ...portfolio.sectorExposure.map((s) => ({ label: s.sector, value: s.value, color: SECTOR_COLORS[s.sector] ?? "#8b8b78" })),
    ...(portfolio.cash > 0 ? [{ label: "现金", value: portfolio.cash, color: SECTOR_COLORS["现金"] }] : []),
  ];
  const weightedBeta = portfolio.positions.reduce((s, p) => s + p.quote.beta * p.marketValue, 0) / (portfolio.marketValue || 1);
  const turnover = account.trades.reduce((s, t) => s + t.amount, 0);

  const journal = useMemo(() => {
    const groups = new Map<number, typeof trades>();
    trades.forEach((t) => {
      const list = groups.get(t.session) ?? [];
      list.push(t);
      groups.set(t.session, list);
    });
    return [...groups.entries()].sort((a, b) => b[0] - a[0]).slice(0, 8);
  }, [trades]);

  const exportCsv = () => {
    const header = ["交易日", "时间", "代码", "公司", "方向", "数量", "价格", "成交额", "佣金及过户费", "印花税", "实现盈亏", "交易逻辑"];
    const rows = trades.map((t) => [
      `第${t.session}日`,
      marketClock(t.minute),
      t.code,
      t.name,
      t.side === "buy" ? "买入" : "卖出",
      String(t.qty),
      t.price.toFixed(2),
      t.amount.toFixed(2),
      t.fee.toFixed(2),
      t.stamp.toFixed(2),
      (t.realized ?? 0).toFixed(2),
      t.reason,
    ]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `苍梧交易流水-${account.name}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloadMsg("交易流水已导出");
    window.setTimeout(() => setDownloadMsg(""), 2500);
  };

  if (!portfolio.positions.length && !trades.length) {
    // still show the full page; empty states inside
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[9.5px] tracking-[0.22em] text-muted uppercase">
            <span className="h-px w-6 bg-line" /> Portfolio / 组合账本
          </div>
          <h1 className="mt-2 font-cn-serif text-[26px] leading-tight text-ink sm:text-[31px]">你的组合，是你全部判断的总和。</h1>
          <p className="mt-1.5 text-[11.5px] text-muted">第 {account.session} 个交易日 · 已支付交易费用 {fmtMoney(account.feesPaid)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip !py-1.5">
            <span className={cn("h-1.5 w-1.5 rounded-full", account.risk === "稳健" ? "bg-down" : account.risk === "进取" ? "bg-up" : "bg-gold")} />
            {account.risk}型
          </span>
          <button onClick={exportCsv} className="btn btn-outline btn-sm" disabled={!trades.length}>
            <Download size={12} /> 导出流水
          </button>
          <button onClick={() => navigate("market")} className="btn btn-primary btn-sm">
            <Plus size={12} /> 建立新仓
          </button>
        </div>
      </div>

      {downloadMsg ? (
        <div className="flex items-center gap-2 rounded-[8px] border border-down/25 bg-down-soft/50 px-3 py-2 text-[11px] text-down">
          <CheckCircle2 size={13} /> {downloadMsg}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="card p-4">
          <div className="flex items-center justify-between text-[9.5px] text-muted">
            <span>账户权益</span><Briefcase size={13} className="text-gold/70" />
          </div>
          <div className="mt-1.5 display-num text-[24px] leading-none text-ink">{fmtMoney(portfolio.nav, 0)}</div>
          <div className="mt-1.5 flex items-center gap-2 text-[9.5px] text-muted">
            <span>累计 <span className={cn("num", portfolio.totalPct >= 0 ? "text-up" : "text-down")}>{fmtPct(portfolio.totalPct)}</span></span>
            <span className="h-2.5 w-px bg-line" />
            <span>基准 <span className="num text-ink-2">{fmtPct(portfolio.benchmarkPct)}</span></span>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between text-[9.5px] text-muted">
            <span>今日盈亏</span><span className="num">{portfolio.dayPct >= 0 ? "+" : "−"}{fmt(Math.abs(portfolio.dayPct))}%</span>
          </div>
          <div className={cn("mt-1.5 display-num text-[24px] leading-none", portfolio.dayPnl > 0 ? "text-up" : portfolio.dayPnl < 0 ? "text-down" : "text-ink")}>
            {portfolio.dayPnl > 0 ? "+" : portfolio.dayPnl < 0 ? "−" : ""}{fmtMoney(Math.abs(portfolio.dayPnl), 0)}
          </div>
          <div className="mt-1.5 flex items-center gap-1 text-[9.5px] text-muted">
            {portfolio.dayPnl >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />} 对比上一交易日结算净值
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between text-[9.5px] text-muted">
            <span>浮动盈亏</span><span>未实现</span>
          </div>
          <div className={cn("mt-1.5 display-num text-[24px] leading-none", portfolio.positions.reduce((s, p) => s + p.pnl, 0) > 0 ? "text-up" : portfolio.positions.reduce((s, p) => s + p.pnl, 0) < 0 ? "text-down" : "text-ink")}>
            {portfolio.positions.reduce((s, p) => s + p.pnl, 0) > 0 ? "+" : portfolio.positions.reduce((s, p) => s + p.pnl, 0) < 0 ? "−" : ""}
            {fmtMoney(Math.abs(portfolio.positions.reduce((s, p) => s + p.pnl, 0)), 0)}
          </div>
          <div className="mt-1.5 text-[9.5px] text-muted">持仓成本 {fmtMoney(portfolio.positions.reduce((s, p) => s + p.costValue, 0), 0)}</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between text-[9.5px] text-muted">
            <span>已实现盈亏</span><span>胜率 {fmt(portfolio.winRate, 0)}%</span>
          </div>
          <div className={cn("mt-1.5 display-num text-[24px] leading-none", portfolio.realized > 0 ? "text-up" : portfolio.realized < 0 ? "text-down" : "text-ink")}>
            {portfolio.realized > 0 ? "+" : portfolio.realized < 0 ? "−" : ""}{fmtMoney(Math.abs(portfolio.realized), 0)}
          </div>
          <div className="mt-1.5 text-[9.5px] text-muted">含费用 · 卖出 {trades.filter((t) => t.side === "sell").length} 笔</div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        {/* holdings */}
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 pb-2 pt-4 sm:px-5">
            <SectionHead kicker="Holdings" title="持仓明细" sub={portfolio.positions.length ? `${portfolio.positions.length} 家公司 · 换手累计 ${fmtMoney(turnover, 0)}` : "还没有持仓"} />
            <button onClick={() => navigate("market")} className="link-arrow !text-[10px]">行情中心 <ArrowRight size={11} /></button>
          </div>
          {portfolio.positions.length === 0 ? (
            <EmptyState
              icon={<Briefcase size={26} strokeWidth={1.2} />}
              title="账户还是空的"
              body="没有持仓不是错误，但它意味着你还没有把判断写进市场。选择一家真正理解的公司，从 100 股开始。"
              action={<button onClick={() => navigate("market")} className="btn btn-primary btn-sm">去挑选公司 <ArrowRight size={12} /></button>}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead>
                  <tr className="border-y border-line-soft bg-paper/35 text-[9px] text-muted">
                    <th className="px-4 py-2 font-normal sm:px-5">公司</th>
                    <th className="px-2 py-2 text-right font-normal">现价 / 成本</th>
                    <th className="px-2 py-2 text-right font-normal">持仓 / 可卖</th>
                    <th className="px-2 py-2 text-right font-normal">市值</th>
                    <th className="px-2 py-2 text-right font-normal">浮动盈亏</th>
                    <th className="px-2 py-2 text-right font-normal">权重</th>
                    <th className="px-3 py-2 text-right font-normal sm:px-5">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.positions.map((p) => (
                    <tr key={p.code} className="table-row-hover cursor-pointer border-b border-line-soft/70 last:border-0" onClick={() => navigate(`stock/${p.code}`)}>
                      <td className="px-4 py-2.5 sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <StockSeal name={p.name} sector={p.sector} size={30} />
                          <div>
                            <div className="text-[11.5px] text-ink">{p.name}</div>
                            <div className="num text-[8.5px] text-muted">{p.code} · {p.sector}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <div className="num text-[11px] text-ink">{fmt(p.price)}</div>
                        <div className="num text-[8.5px] text-muted">成本 {fmt(p.cost)}</div>
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <div className="num text-[11px] text-ink">{p.qty}</div>
                        <div className="num text-[8.5px] text-gold">{p.sellable} 可卖</div>
                      </td>
                      <td className="px-2 py-2.5 text-right num text-[10.5px] text-ink-2">{fmtMoney(p.marketValue, 0)}</td>
                      <td className={cn("px-2 py-2.5 text-right", p.pnl >= 0 ? "text-up" : "text-down")}>
                        <div className="num text-[10.5px]">{p.pnl >= 0 ? "+" : "−"}{fmt(Math.abs(p.pnl), 0)}</div>
                        <div className="num text-[8.5px] opacity-75">{fmtPct(p.pnlPct)}</div>
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <div className="num text-[10px] text-ink-2">{fmt(p.weight, 1)}%</div>
                        <div className="ml-auto mt-1 h-[2px] w-10 rounded bg-line-soft"><div className="h-full rounded bg-gold/70" style={{ width: `${Math.min(100, p.weight * 3)}%` }} /></div>
                      </td>
                      <td className="px-3 py-2.5 text-right sm:px-5">
                        <div className="flex justify-end gap-1">
                          <button onClick={(e) => { e.stopPropagation(); openOrder(p.code, "buy"); }} className="rounded border border-line px-1.5 py-0.5 text-[8.5px] text-ink-2 hover:bg-paper">买</button>
                          <button onClick={(e) => { e.stopPropagation(); openOrder(p.code, "sell"); }} className="rounded border border-line px-1.5 py-0.5 text-[8.5px] text-ink-2 hover:bg-paper">卖</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* allocation */}
        <section className="card p-4">
          <SectionHead kicker="Allocation" title="资产配置" action={<span className="chip !py-0.5 !text-[9px]">{portfolio.positions.length ? `${portfolio.sectorExposure.length} 行业` : "全现金"}</span>} />
          <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row sm:items-center">
            <Donut
              segments={segs.length ? segs : [{ label: "现金", value: 1, color: SECTOR_COLORS["现金"] }]}
              size={148}
              stroke={16}
              center={<span className="display-num text-[18px] text-ink">{portfolio.nav ? fmt((portfolio.cash / portfolio.nav) * 100, 0) : 100}%</span>}
              sub={<span className="mt-0.5 text-[8.5px] tracking-[0.12em] text-muted">现金占比</span>}
            />
            <div className="w-full min-w-0 flex-1 space-y-1.5">
              {segs.length ? (
                segs.map((s) => (
                  <div key={s.label} className="flex items-center gap-2 text-[10px]">
                    <span className="h-2 w-2 flex-none rounded-[2px]" style={{ background: s.color }} />
                    <span className="text-ink-2">{s.label}</span>
                    <div className="h-[2px] flex-1 rounded bg-line-soft">
                      <div className="h-full rounded" style={{ width: `${Math.min(100, (s.value / (portfolio.nav || 1)) * 100)}%`, background: s.color }} />
                    </div>
                    <span className="num w-9 text-right text-muted">{fmt((s.value / (portfolio.nav || 1)) * 100, 1)}%</span>
                  </div>
                ))
              ) : (
                <div className="text-[10.5px] leading-relaxed text-muted">全部资产以现金形式持有。现金是零波动的期权，但长期闲置也会被通胀侵蚀。</div>
              )}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line-soft pt-3">
            <div>
              <div className="text-[9px] text-muted">可用现金{portfolio.reservedCash > 0 ? "（已扣挂单）" : ""}</div>
              <div className="num mt-0.5 text-[12px] text-ink">{fmtMoney(portfolio.availableCash, 0)}</div>
            </div>
            <div>
              <div className="text-[9px] text-muted">加权 Beta</div>
              <div className="num mt-0.5 text-[12px] text-ink">{portfolio.positions.length ? fmt(weightedBeta, 2) : "—"}</div>
            </div>
            <div>
              <div className="text-[9px] text-muted">冻结挂单</div>
              <div className="num mt-0.5 text-[12px] text-ink">{fmtMoney(portfolio.reservedCash, 0)}</div>
            </div>
            <div>
              <div className="text-[9px] text-muted">最大单票</div>
              <div className="num mt-0.5 text-[12px] text-ink">{fmt(portfolio.maxWeight, 1)}%</div>
            </div>
            <div>
              <div className="text-[9px] text-muted">账户状态</div>
              <div className="mt-0.5 text-[11px] text-ink">{portfolio.positions.length ? (portfolio.riskScore >= 75 ? "结构稳健" : portfolio.riskScore >= 55 ? "需要优化" : "等待改进") : "等待建立"}</div>
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        <section className="pine-card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <SectionHead kicker="Net asset value" title="净值与基准" className="[&_h2]:!text-[#f4eddd] [&_p]:!text-[#e8dfca]/50" />
            <div className="flex items-center gap-3 text-[9px] text-[#ece4d1]/55">
              <span className="flex items-center gap-1"><span className="h-1.5 w-3 rounded bg-gold-2" /> 我的净值</span>
              <span className="flex items-center gap-1"><span className="h-px w-3 border-t border-dashed border-white/40" /> 苍梧全指</span>
            </div>
          </div>
          <div className="mt-2">
            <NavChart points={account.navHistory} liveNav={portfolio.nav} liveIndex={index.level} capital={account.capital0} height={210} showBenchmark={false} />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[9.5px] text-[#e9dfcb]/55">
            <span>起始权益 {fmtMoney(account.capital0, 0)}</span>
            <span>当前 {fmtMoney(portfolio.nav, 0)} · {account.navHistory.length} 个结算点</span>
          </div>
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <SectionHead kicker="Risk review" title="组合诊断" />
            <button onClick={() => navigate("academy")} className="link-arrow !text-[10px]">学习风控 <ArrowRight size={11} /></button>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <ProgressRing value={portfolio.riskScore} size={86} stroke={6} color={portfolio.riskScore >= 75 ? "#2b6b50" : portfolio.riskScore >= 55 ? "#a9853f" : "#b44632"}>
              <span className="display-num text-[22px] text-ink">{portfolio.riskScore}</span>
              <span className="text-[8px] text-muted">健康度</span>
            </ProgressRing>
            <div className="min-w-0 flex-1">
              <div className="font-cn-serif text-[13px] text-ink">
                {portfolio.riskScore >= 75 ? "结构相对稳健" : portfolio.riskScore >= 55 ? "有改进空间" : "分散度需要加强"}
              </div>
              <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
                {portfolio.positions.length === 0
                  ? "尚未持仓。首次建仓时，可把单票规模控制在 20% 以内。"
                  : "评分综合了持仓数量、行业分散、现金缓冲、集中度与组合 Beta，仅作练习参考。"}
              </p>
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            {portfolio.warnings.slice(0, 3).map((w, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-start gap-2 rounded-[7px] border px-2.5 py-2 text-[9.5px] leading-relaxed",
                  w.level === "high" ? "border-up/20 bg-up-soft/40 text-up" : w.level === "mid" ? "border-gold/25 bg-gold/[.055] text-ink-2" : "border-line bg-paper/40 text-muted"
                )}
              >
                {w.level === "high" ? <CircleAlert size={11} className="mt-0.5 flex-none" /> : <Info size={11} className="mt-0.5 flex-none" />}
                {w.text}
              </div>
            ))}
            {portfolio.warnings.length === 0 ? (
              <div className="flex items-center gap-2 rounded-[7px] border border-down/20 bg-down-soft/40 px-2.5 py-2 text-[9.5px] text-down">
                <ShieldCheck size={11} /> 当前没有明显的结构性风险提示。
              </div>
            ) : null}
          </div>
          <div className="mt-3 rounded-[8px] border border-line bg-paper/30 p-2.5">
            <div className="flex items-center gap-1.5 text-[9.5px] font-medium text-ink-2"><Sparkles size={11} className="text-gold" /> 一条可执行的建议</div>
            <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
              {portfolio.positions.length === 0
                ? "先用不超过 10% 的资金建立第一笔仓位，把注意力放在决策质量，而不是立刻赚钱。"
                : portfolio.maxWeight > 30
                  ? "第一重仓已超过 30%。若逻辑未变可继续持有，但新增资金应优先补充其他风险来源。"
                  : portfolio.cashRatio < 0.08
                    ? "现金缓冲低于 8%。留出一点选择权，能让你在更好的价格出现时仍有行动能力。"
                    : "当前结构无须立即调整。把下一次交易的理由写清楚，比频繁优化权重更重要。"}
            </p>
          </div>
        </section>
      </div>

      {/* activity tabs */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <FileText size={14} className="text-gold" />
            <h2 className="font-cn-serif text-[15px] text-ink">交易记录与复盘</h2>
          </div>
          <Segmented
            value={tab}
            onChange={(v) => setTab(v as Tab)}
            options={[
              { value: "orders" as Tab, label: `当日委托 ${orders.length ? `(${orders.length})` : ""}` },
              { value: "trades" as Tab, label: `成交流水 ${trades.length ? `(${trades.length})` : ""}` },
              { value: "journal" as Tab, label: "复盘笔记" },
            ]}
          />
        </div>

        {tab === "orders" ? (
          orders.length === 0 ? (
            <EmptyState icon={<Target size={24} strokeWidth={1.2} />} title="没有待成交委托" body="限价单未触及价格时会挂在这里，交易日收盘自动失效。市价单会即时成交。" action={<button onClick={() => navigate("market")} className="btn btn-outline btn-sm">去行情页下单</button>} />
          ) : (
            <div className="divide-y divide-line-soft/70">
              {orders.map((o) => {
                const q = quotes.find((x) => x.code === o.code);
                return (
                  <div key={o.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                    <StockSeal name={o.name} sector={q?.sector} size={30} />
                    <div className="min-w-[100px]">
                      <div className="flex items-center gap-1.5 text-[11.5px] text-ink">
                        {o.name}
                        <span className={cn("rounded px-1 py-0 text-[8.5px]", o.side === "buy" ? "bg-up-soft text-up" : "bg-down-soft text-down")}>{o.side === "buy" ? "买入" : "卖出"}</span>
                      </div>
                      <div className="num text-[9px] text-muted">{o.code} · {o.qty} 股</div>
                    </div>
                    <div className="text-[9.5px] text-muted">限价 <span className="num text-ink">{fmt(o.limit)}</span></div>
                    <div className="text-[9.5px] text-muted">现价 <span className={cn("num", q && q.price >= o.limit === (o.side === "buy") ? "text-ink" : "text-ink")}>{q ? fmt(q.price) : "—"}</span></div>
                    <div className="text-[9px] text-muted">委托于 {o.createdAt} · 第 {o.placedSession} 日</div>
                    <span className="ml-auto chip !py-0 !text-[9px]"><span className="live-dot !h-1 !w-1" /> 等待成交</span>
                    <button onClick={() => cancelOrder(o.id)} className="btn btn-ghost btn-sm !px-2 !text-[9.5px] text-muted"><X size={11} /> 撤单</button>
                  </div>
                );
              })}
            </div>
          )
        ) : null}

        {tab === "trades" ? (
          trades.length === 0 ? (
            <EmptyState icon={<FileText size={24} strokeWidth={1.2} />} title="还没有成交记录" body="每一笔交易都会留下时间、价格、费用与交易逻辑。它们才是你真正可以复盘的资产。" action={<button onClick={() => navigate("market")} className="btn btn-primary btn-sm">开始第一笔交易</button>} />
          ) : (
            <div className="overflow-x-auto">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-b border-line-soft px-4 py-2.5 text-[9.5px] text-muted sm:px-5">
                <span>累计成交 <span className="num text-ink">{trades.length}</span> 笔</span>
                <span>买入 <span className="num text-up">{trades.filter((t) => t.side === "buy").length}</span></span>
                <span>卖出 <span className="num text-down">{trades.filter((t) => t.side === "sell").length}</span></span>
                <span>累计费用 <span className="num text-ink">{fmtMoney(account.feesPaid)}</span></span>
                <span className="ml-auto hidden sm:block">仅保留最近 40 笔 · 可在设置中导出 CSV</span>
              </div>
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-line-soft bg-paper/35 text-[9px] text-muted">
                    <th className="px-4 py-2 font-normal sm:px-5">时间</th>
                    <th className="px-2 py-2 font-normal">公司</th>
                    <th className="px-2 py-2 font-normal">方向</th>
                    <th className="px-2 py-2 text-right font-normal">成交价</th>
                    <th className="px-2 py-2 text-right font-normal">数量</th>
                    <th className="px-2 py-2 text-right font-normal">金额</th>
                    <th className="px-2 py-2 text-right font-normal">费用</th>
                    <th className="px-2 py-2 text-right font-normal">实现盈亏</th>
                    <th className="px-3 py-2 font-normal sm:px-5">逻辑</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.slice(0, 40).map((t) => (
                    <tr key={t.id} className="table-row-hover border-b border-line-soft/60 last:border-0">
                      <td className="px-4 py-2 text-[9px] text-muted sm:px-5">第{t.session}日 <span className="num">{marketClock(t.minute)}</span></td>
                      <td className="px-2 py-2">
                        <button onClick={() => navigate(`stock/${t.code}`)} className="text-[10.5px] text-ink hover:underline">{t.name}</button>
                        <div className="num text-[8.5px] text-muted">{t.code}</div>
                      </td>
                      <td className="px-2 py-2">
                        <span className={cn("inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px]", t.side === "buy" ? "bg-up-soft text-up" : "bg-down-soft text-down")}>
                          {t.side === "buy" ? <ArrowUpRight size={9} /> : <ArrowDownRight size={9} />}{t.side === "buy" ? "买入" : "卖出"}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-right num text-[10.5px] text-ink">{fmt(t.price)}</td>
                      <td className="px-2 py-2 text-right num text-[10px] text-ink-2">{t.qty}</td>
                      <td className="px-2 py-2 text-right num text-[10px] text-ink-2">{fmtMoney(t.amount, 0)}</td>
                      <td className="px-2 py-2 text-right num text-[9.5px] text-muted">{fmt(t.fee + t.stamp)}</td>
                      <td className={cn("px-2 py-2 text-right num text-[10px]", (t.realized ?? 0) >= 0 ? "text-up" : "text-down")}>
                        {t.realized !== undefined ? `${t.realized >= 0 ? "+" : "−"}${fmt(Math.abs(t.realized), 0)}` : "—"}
                      </td>
                      <td className="px-3 py-2 sm:px-5"><span className="chip !py-0.5 !text-[8.5px]">{t.reason}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : null}

        {tab === "journal" ? (
          <div className="p-4 sm:p-5">
            {journal.length === 0 ? (
              <EmptyState icon={<Sparkles size={24} strokeWidth={1.2} />} title="复盘从第一笔交易开始" body="系统会自动按交易日归档你的成交、费用与实现盈亏，并生成复盘提示。" />
            ) : (
              <div className="space-y-4">
                {journal.map(([session, list]) => {
                  const buys = list.filter((t) => t.side === "buy");
                  const sells = list.filter((t) => t.side === "sell");
                  const fee = list.reduce((s, t) => s + t.fee + t.stamp, 0);
                  const realized = list.reduce((s, t) => s + (t.realized ?? 0), 0);
                  return (
                    <div key={session} className="rounded-[10px] border border-line/80">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-3.5 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pine font-display text-[11px] text-gold-2">{session}</span>
                          <div>
                            <div className="text-[10.5px] text-ink">第 {session} 个交易日 · 复盘</div>
                            <div className="text-[8.5px] text-muted">{list[0]?.date} · {list.length} 笔成交</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-[9px] text-muted">
                          <span>买入 <span className="num text-up">{buys.length}</span></span>
                          <span>卖出 <span className="num text-down">{sells.length}</span></span>
                          <span>费用 <span className="num text-ink">{fmtMoney(fee)}</span></span>
                          <span>实现 <span className={cn("num", realized >= 0 ? "text-up" : "text-down")}>{realized >= 0 ? "+" : "−"}{fmt(Math.abs(realized), 0)}</span></span>
                        </div>
                      </div>
                      <div className="grid gap-3 p-3.5 sm:grid-cols-[1fr_1fr]">
                        <div className="space-y-1.5">
                          {list.map((t) => (
                            <div key={t.id} className="flex items-center gap-2 text-[9.5px]">
                              <span className={cn("h-1 w-1 rounded-full", t.side === "buy" ? "bg-up" : "bg-down")} />
                              <span className="text-ink-2">{t.name}</span>
                              <span className="text-muted">{t.side === "buy" ? "买入" : "卖出"} {t.qty} 股 @ {fmt(t.price)}</span>
                              <span className="ml-auto chip !py-0 !text-[8px]">{t.reason}</span>
                            </div>
                          ))}
                        </div>
                        <div className="rounded-[7px] bg-paper/50 p-2.5 text-[9px] leading-relaxed text-muted">
                          <div className="mb-1 flex items-center gap-1 font-medium text-ink-2"><Target size={10} className="text-gold" /> 复盘提示</div>
                          这次操作是否符合你原本的计划？如果价格反向波动 10%，你的退出条件是什么？记下一条下次可以改进的地方。
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </section>

      <div className="flex items-center gap-2 rounded-[9px] border border-line bg-card/40 px-3.5 py-2.5 text-[9.5px] text-muted">
        <Info size={11} className="flex-none text-gold" />
        风险诊断与建议仅基于模拟账户结构，不构成投资建议。交易费用按当前模拟规则计算。
        <button onClick={() => navigate("academy")} className="ml-auto hidden items-center gap-1 text-ink-2 hover:text-pine sm:flex">了解风控原则 <ChevronRight size={11} /></button>
      </div>
      <span className="hidden">{fmt(portfolio.benchmarkPct)} {fmt(weightedBeta)}</span>
    </div>
  );
}

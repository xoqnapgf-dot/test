import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
} from "lucide-react";
import { useGame } from "../store";
import { useUi } from "../ui";
import { BreadthBar, NavChart } from "../components/charts";
import { EmptyState, ProgressRing, SectionHead, Sparkline, StockSeal } from "../components/ui";
import { LESSONS, NEWS } from "../data/content";
import { seasonStandings, SEASON_LENGTH } from "../data/season";
import { fmt, fmtMoney, fmtPct, marketClock, sessionPhase, toneClass } from "../lib/market";
import { cn } from "../utils/cn";

export function Dashboard() {
  const { account, portfolio, quotes, index, clock, dateShort, weekday, toggleWatch, markNews } = useGame();
  const { navigate, openOrder: openOrderPanel } = useUi();
  const [hidden, setHidden] = useState(false);

  const unreadNews = NEWS.filter((n) => !account.readNews.includes(n.id));
  const nextLesson = LESSONS.find((l) => !account.lessons.includes(l.id)) ?? LESSONS[LESSONS.length - 1];
  const standings = useMemo(() => seasonStandings(clock.session, portfolio.totalPct, portfolio.dayPct), [clock.session, portfolio.totalPct, portfolio.dayPct]);
  const player = standings.find((s) => s.isPlayer);
  const watchQuotes = account.watchlist.map((c) => quotes.find((q) => q.code === c)).filter(Boolean);
  const hiddenValue = "••••••";

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 6) return "夜深了";
    if (h < 11) return "早安";
    if (h < 14) return "午安";
    if (h < 18) return "下午好";
    return "晚上好";
  })();

  const missionDone = account.trades.length > 0;
  const sortedSectors = [...index.sectors].sort((a, b) => b.changePct - a.changePct);
  const strongest = sortedSectors[0];
  const weakest = sortedSectors[sortedSectors.length - 1];
  const spread = (strongest?.changePct ?? 0) - (weakest?.changePct ?? 0);
  const riskTone = portfolio.riskScore >= 75 ? "text-down" : portfolio.riskScore >= 55 ? "text-gold" : "text-up";

  return (
    <div className="space-y-5">
      {/* page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[9.5px] tracking-[0.22em] text-muted uppercase">
            <span className="live-dot !bg-jade" />
            <span>{dateShort} · {weekday} · {sessionPhase(clock.minute).label}</span>
            <span className="hidden h-px w-6 bg-line sm:block" />
            <span className="hidden sm:inline">第 {clock.session} 个交易日</span>
          </div>
          <h1 className="mt-2 font-cn-serif text-[26px] leading-tight tracking-tight text-ink sm:text-[32px]">
            {greeting}，{account.name}。
          </h1>
          <p className="mt-1.5 max-w-[560px] text-[11.5px] leading-relaxed text-muted">
            市场每天都会给出不同的答案。先写下你的判断，再让价格告诉你对错。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="chip !py-1.5 !text-[10.5px]">
            <span className={cn("h-1.5 w-1.5 rounded-full", clock.running ? "bg-jade" : "bg-gold")} />
            {clock.running ? "时间流动中" : "已暂停"} · {marketClock(clock.minute)}
          </div>
          <button onClick={() => navigate("market")} className="btn btn-outline btn-sm">
            行情中心 <ArrowUpRight size={13} />
          </button>
          <button onClick={() => navigate("portfolio")} className="btn btn-primary btn-sm">
            查看持仓 <ChevronRight size={13} />
          </button>
        </div>
      </div>

      {/* hero */}
      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <section className="pine-card flex min-h-[360px] flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[9.5px] tracking-[0.2em] text-[#e9dfcb]/55 uppercase">
                Total equity <span className="h-px w-5 bg-white/20" /> 账户权益
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-[20px] italic text-gold-2/75">¥</span>
                <span className={cn("display-num text-[34px] leading-none text-[#f8f2e4] sm:text-[43px]", hidden && "tracking-widest opacity-60")}>
                  {hidden ? hiddenValue : fmt(portfolio.nav, 2)}
                </span>
                <button
                  onClick={() => setHidden((v) => !v)}
                  className="mb-1 ml-1 rounded-full p-1.5 text-[#eee5d2]/35 transition-colors hover:bg-white/10 hover:text-[#eee5d2]/80"
                  aria-label={hidden ? "显示资产" : "隐藏资产"}
                >
                  {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] num",
                    portfolio.dayPct > 0 ? "bg-up/20 text-[#f0ad9d]" : portfolio.dayPct < 0 ? "bg-down/25 text-[#a8d3ba]" : "bg-white/10 text-[#e8dfca]"
                  )}
                >
                  今日 {portfolio.dayPnl > 0 ? "+" : portfolio.dayPnl < 0 ? "−" : ""}{hidden ? "•••" : fmtMoney(Math.abs(portfolio.dayPnl))}
                  <span className="opacity-70">({fmtPct(portfolio.dayPct)})</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[.04] px-2 py-1 text-[11px] text-[#e7ddc8]/65">
                  累计 <span className="num text-[#f2ead9]">{hidden ? "•••" : fmtPct(portfolio.totalPct)}</span>
                </span>
                <span className="hidden items-center gap-1 text-[10.5px] text-[#e7ddc8]/40 sm:inline-flex">
                  <ShieldCheck size={12} /> 风险健康度 <span className="num text-gold-2/90">{portfolio.riskScore}</span>
                </span>
              </div>
            </div>
            <div className="hidden text-right sm:block">
              <div className="flex items-center justify-end gap-2 text-[9.5px] tracking-[0.16em] text-[#e9dfcb]/40">
                <span className="h-1.5 w-4 rounded-full bg-gold-2/70" /> 本账户
                <span className="h-px w-4 border-t border-dashed border-white/30" /> 基准
              </div>
              <div className="mt-1 font-display text-[11px] italic text-[#eee5d2]/40">Since first bell</div>
            </div>
          </div>

          <div className="mt-2 flex-1">
            <NavChart points={account.navHistory} liveNav={portfolio.nav} liveIndex={index.level} capital={account.capital0} height={178} />
          </div>

          <div className="mt-2 grid grid-cols-2 gap-y-3 border-t border-white/10 pt-3 sm:grid-cols-4">
            <div className="border-r border-white/10 pr-3">
              <div className="text-[9px] text-[#e9dfcb]/40">可用资金{portfolio.reservedCash > 0 ? " · 挂单占用" : ""}</div>
              <div className="mt-1 display-num text-[16px] text-[#f2ecdd]">{fmtMoney(portfolio.availableCash, 0)}</div>
            </div>
            <div className="sm:border-r sm:border-white/10 pl-0 sm:pl-3">
              <div className="text-[9px] text-[#e9dfcb]/40">持仓市值</div>
              <div className="mt-1 display-num text-[16px] text-[#f2ecdd]">{fmtMoney(portfolio.marketValue, 0)}</div>
            </div>
            <div className="border-r border-white/10 pr-3 pl-0 sm:pl-3">
              <div className="text-[9px] text-[#e9dfcb]/40">同期基准</div>
              <div className="mt-1 display-num text-[16px] text-[#e5dbc4]">{fmtPct(portfolio.benchmarkPct)}</div>
            </div>
            <div className="pl-0 sm:pl-3">
              <div className="text-[9px] text-[#e9dfcb]/40">超额收益</div>
              <div className="mt-1 display-num text-[16px] text-gold-2">{fmtPct(portfolio.excessPct)}</div>
            </div>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 xl:grid-rows-[auto_1fr]">
          <section className="card p-4">
            <div className="flex items-center justify-between">
              <SectionHead kicker="Market pulse" title="市场脉搏" />
              <span className="chip !py-0.5 !text-[9.5px]">
                <span className="live-dot !h-1 !w-1" /> {sessionPhase(clock.minute).en}
              </span>
            </div>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <div className="num text-[10px] text-muted">苍梧全指</div>
                <div className="display-num text-[29px] leading-none text-ink mt-1">{fmt(index.level)}</div>
              </div>
              <div className={cn("rounded-md px-2 py-1 num text-[12px]", index.changePct > 0.0001 ? "bg-up-soft text-up" : index.changePct < -0.0001 ? "bg-down-soft text-down" : "bg-paper-2 text-flat")}>
                {fmtPct(index.changePct)}
              </div>
            </div>
            <div className="mt-3.5">
              <BreadthBar up={index.up} down={index.down} flat={index.flat} />
              <div className="mt-1.5 flex items-center justify-between text-[9.5px] text-muted">
                <span className="text-up">↑ 上涨 {index.up}</span>
                <span>平盘 {index.flat}</span>
                <span className="text-down">↓ 下跌 {index.down}</span>
              </div>
            </div>
            <div className="mt-3 space-y-1.5">
              {index.sectors.slice(0, 3).map((s) => (
                <div key={s.name} className="flex items-center gap-2 text-[10.5px]">
                  <span className="w-[52px] text-muted">{s.name}</span>
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-line-soft">
                    <div
                      className={cn("h-full rounded-full", s.changePct >= 0 ? "bg-up/70" : "bg-down/70")}
                      style={{ width: `${Math.min(100, Math.abs(s.changePct) * 22 + 8)}%`, marginLeft: s.changePct >= 0 ? 0 : "auto" }}
                    />
                  </div>
                  <span className={cn("num w-11 text-right", toneClass(s.changePct))}>{fmtPct(s.changePct)}</span>
                </div>
              ))}
            </div>
            <button onClick={() => navigate("market")} className="mt-3 flex w-full items-center justify-between rounded-[7px] border border-line/80 px-2.5 py-1.5 text-[10.5px] text-ink-2 transition-colors hover:border-pine/30 hover:bg-paper/50">
              查看全部行情 <ArrowRight size={12} />
            </button>
          </section>

          <section className="card grain-card flex flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <SectionHead kicker="Daily discipline" title="今日课题" />
              <span className="font-display text-[34px] leading-none text-line/80">{nextLesson.index}</span>
            </div>
            <div className="mt-3 flex-1">
              <div className="text-[9.5px] tracking-[0.16em] text-gold uppercase">{nextLesson.kicker}</div>
              <h3 className="mt-1 font-cn-serif text-[16px] leading-snug text-ink">{nextLesson.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-[10.5px] leading-relaxed text-muted">{nextLesson.summary}</p>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex flex-1 items-center gap-1">
                {LESSONS.map((l) => (
                  <span key={l.id} className={cn("h-[3px] flex-1 rounded-full", account.lessons.includes(l.id) ? "bg-gold" : "bg-line")} />
                ))}
              </div>
              <span className="num text-[9.5px] text-muted">{account.lessons.length}/6</span>
            </div>
            <div className="mt-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1 text-[9.5px] text-muted"><Sparkles size={11} className="text-gold" /> 完成 +30 阅历</span>
              <button onClick={() => navigate("academy")} className="link-arrow !text-[10.5px]">
                开始学习 <ArrowRight size={12} />
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* market brief */}
      <section className="relative overflow-hidden rounded-[14px] border border-line bg-pine">
        <img
          src="images/banner-mist.jpg"
          alt="晨雾中的山峦，作为市场札记的背景"
          className="absolute inset-y-0 right-0 h-full w-full object-cover object-[center_55%] opacity-85 sm:w-[68%]"
          style={{ mixBlendMode: "normal" }}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a2a20] via-[#0b2c22]/88 to-[#0d3025]/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a2a20]/45 to-transparent" />
        <div className="relative flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-[9px] tracking-[0.22em] text-gold-2/80 uppercase">
              <span className="h-px w-5 bg-gold-2/50" /> Morning note · 今日札记
            </div>
            <p className="mt-2 max-w-[560px] font-cn-serif text-[14px] leading-[1.8] text-[#f6f0e2] sm:text-[15px]">
              {spread > 0.02
                ? `资金今日偏向「${strongest?.name}」，「${weakest?.name}」相对承压。`
                : "开盘不久，板块分化尚未形成。"}
              <span className="text-[#e7ddc8]/60">
                {spread > 0.02 ? " 潮汐不会解释自己，但会留下方向。" : " 先观察，再下注；耐心也是一种仓位。"}
              </span>
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[9.5px] text-[#e9dfca]/50">
              <span className="flex items-center gap-1"><span className="h-1 w-1 rounded-full bg-[#e78a74]" /> 最强 {strongest ? `${strongest.name} ${fmtPct(strongest.changePct)}` : "—"}</span>
              <span className="flex items-center gap-1"><span className="h-1 w-1 rounded-full bg-[#8ec5a7]" /> 最弱 {weakest ? `${weakest.name} ${fmtPct(weakest.changePct)}` : "—"}</span>
              <span>涨跌 {index.up} / {index.down}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:flex-col sm:items-end sm:gap-1.5">
            <button onClick={() => navigate("news")} className="rounded-full border border-white/15 bg-white/[.06] px-3 py-1.5 text-[10px] text-[#f1ead9] transition-colors hover:bg-white/12">
              读今日情报
            </button>
            <button onClick={() => navigate("academy")} className="text-[9.5px] text-[#e9dfca]/50 hover:text-gold-2">
              今日课题：{nextLesson.kicker} →
            </button>
          </div>
        </div>
      </section>

      {/* holdings + watchlist */}
      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-4 sm:px-5">
            <SectionHead kicker="Positions" title="当前持仓" sub={portfolio.positions.length ? `${portfolio.positions.length} 家公司 · 覆盖 ${portfolio.sectorExposure.length} 个行业` : "从一次小仓位开始，建立可被检验的判断"} />
            <div className="flex items-center gap-2">
              <button onClick={() => navigate("portfolio")} className="hidden items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[9.5px] text-muted hover:text-ink sm:flex">
                <Target size={11} className={riskTone} /> 诊断 <span className={cn("num", riskTone)}>{portfolio.riskScore}</span>
              </button>
              <button onClick={() => navigate("portfolio")} className="link-arrow !text-[10.5px]">
                全部 <ArrowRight size={12} />
              </button>
            </div>
          </div>
          {portfolio.positions.length === 0 ? (
            <div className="px-4 pb-4">
              <EmptyState
                icon={<Target size={26} strokeWidth={1.2} />}
                title="组合尚未建立"
                body="先选择一两家你真正理解的公司，用小仓位把观点写进账户。市场不奖励犹豫，也不奖励冲动。"
                action={<button onClick={() => navigate("market")} className="btn btn-primary btn-sm">去挑选第一家公司 <ArrowRight size={12} /></button>}
              />
              <div className="mt-1 border-t border-line-soft pt-3">
                <div className="mb-2 text-[9.5px] tracking-[0.16em] text-muted uppercase">Research starters · 研究样本</div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {["790958", "791928", "798236"].map((code) => {
                    const q = quotes.find((s) => s.code === code);
                    if (!q) return null;
                    return (
                      <div key={code} className="flex items-center gap-2 rounded-[8px] border border-line/80 bg-paper/30 px-2.5 py-2">
                        <StockSeal name={q.name} sector={q.sector} size={26} />
                        <div className="min-w-0 flex-1">
                          <button onClick={() => navigate(`stock/${q.code}`)} className="truncate text-[11px] text-ink hover:underline">{q.name}</button>
                          <div className={cn("num text-[9.5px]", q.changePct >= 0 ? "text-up" : "text-down")}>{fmt(q.price)} · {fmtPct(q.changePct)}</div>
                        </div>
                        <button onClick={() => openOrderPanel(q.code, "buy")} className="rounded border border-line px-1.5 py-0.5 text-[9px] text-ink-2 hover:bg-card">买入</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead>
                  <tr className="border-y border-line-soft bg-paper/35 text-[9.5px] tracking-[0.08em] text-muted">
                    <th className="px-4 py-2 font-normal sm:px-5">公司 / 代码</th>
                    <th className="px-2 py-2 text-right font-normal">现价</th>
                    <th className="px-2 py-2 text-right font-normal">今日</th>
                    <th className="px-2 py-2 text-right font-normal">市值</th>
                    <th className="px-2 py-2 text-right font-normal">浮动盈亏</th>
                    <th className="px-2 py-2 text-right font-normal">仓位</th>
                    <th className="px-3 py-2 text-right font-normal sm:px-5">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.positions.map((p) => (
                    <tr
                      key={p.code}
                      className="table-row-hover group cursor-pointer border-b border-line-soft/70 last:border-0"
                      onClick={() => navigate(`stock/${p.code}`)}
                    >
                      <td className="px-4 py-2.5 sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <StockSeal name={p.name} sector={p.sector} size={30} />
                          <div>
                            <div className="text-[12px] text-ink leading-tight">{p.name}</div>
                            <div className="num text-[9px] text-muted">{p.code} · {p.qty}股</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 text-right num text-[11.5px] text-ink">{fmt(p.price)}</td>
                      <td className={cn("px-2 py-2.5 text-right num text-[11px]", p.dayPnl >= 0 ? "text-up" : "text-down")}>
                        {fmtPct(((p.price - p.quote.prevClose) / p.quote.prevClose) * 100)}
                      </td>
                      <td className="px-2 py-2.5 text-right num text-[11px] text-ink-2">{fmtMoney(p.marketValue, 0)}</td>
                      <td className={cn("px-2 py-2.5 text-right", p.pnl >= 0 ? "text-up" : "text-down")}>
                        <div className="num text-[11px]">{p.pnl >= 0 ? "+" : "−"}{fmt(Math.abs(p.pnl), 0)}</div>
                        <div className="num text-[9px] opacity-70">{fmtPct(p.pnlPct)}</div>
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <div className="ml-auto w-[54px]">
                          <div className="num text-[10px] text-ink-2">{fmt(p.weight, 1)}%</div>
                          <div className="mt-1 h-[2px] w-full rounded bg-line-soft">
                            <div className="h-full rounded bg-gold/70" style={{ width: `${Math.min(100, p.weight * 3)}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right sm:px-5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openOrderPanel(p.code, "buy");
                          }}
                          className="rounded-[5px] border border-line px-2 py-1 text-[9.5px] text-ink-2 opacity-0 transition-opacity hover:bg-paper group-hover:opacity-100"
                        >
                          加仓
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex items-center justify-between border-t border-line-soft px-4 py-2.5 text-[10px] text-muted sm:px-5">
                <span>可用 {fmtMoney(portfolio.cash, 0)} · 仓位 {fmt(100 - portfolio.cashRatio * 100, 1)}%</span>
                <button onClick={() => navigate("portfolio")} className="link-arrow !text-[10px]">组合诊断 <ArrowRight size={11} /></button>
              </div>
            </div>
          )}
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <SectionHead kicker="Watchlist" title="自选清单" />
            <button onClick={() => navigate("market")} className="text-muted hover:text-ink" aria-label="管理自选">
              <Star size={14} />
            </button>
          </div>
          <div className="mt-3 divide-y divide-line-soft/80">
            {watchQuotes.length === 0 ? (
              <EmptyState title="还没有自选" body="在行情页点亮星标，把值得跟踪的公司放在这里。" />
            ) : (
              watchQuotes.slice(0, 5).map((q) => (
                <div key={q!.code} className="group flex items-center gap-2 py-2.5">
                  <button onClick={() => navigate(`stock/${q!.code}`)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                    <StockSeal name={q!.name} sector={q!.sector} size={28} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11.5px] text-ink leading-tight">{q!.name}</div>
                      <div className="num text-[9px] text-muted">{q!.code}</div>
                    </div>
                    <Sparkline data={q!.spark} width={46} height={20} positive={q!.changePct >= 0} fill={false} />
                    <div className="w-[54px] text-right">
                      <div className="num text-[11px] text-ink">{fmt(q!.price)}</div>
                      <div className={cn("num text-[9px]", q!.changePct >= 0 ? "text-up" : "text-down")}>{fmtPct(q!.changePct)}</div>
                    </div>
                  </button>
                  <button
                    onClick={() => toggleWatch(q!.code)}
                    className="text-gold/80 transition-opacity hover:text-up"
                    aria-label={`移出自选 ${q!.name}`}
                  >
                    <Star size={11} fill="currentColor" />
                  </button>
                </div>
              ))
            )}
          </div>
          <div className="mt-2 flex items-center justify-between rounded-[7px] bg-paper/50 px-2.5 py-2">
            <span className="text-[9.5px] text-muted">自选今日平均</span>
            <span className="num text-[10.5px] text-ink">
              {watchQuotes.length ? fmtPct(watchQuotes.reduce((s, q) => s + (q?.changePct ?? 0), 0) / watchQuotes.length) : "—"}
            </span>
          </div>
          <button onClick={() => navigate("market")} className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-[7px] border border-dashed border-line py-1.5 text-[10px] text-muted hover:border-pine/30 hover:text-ink">
            管理自选清单 <ArrowRight size={11} />
          </button>
        </section>
      </div>

      {/* bottom cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.05fr_1.35fr_1fr]">
        <section className="card p-4">
          <SectionHead kicker="Sector heat" title="板块温度" action={<span className="text-[9px] text-muted">按今日涨跌</span>} />
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {index.sectors.map((s) => {
              const intensity = Math.min(0.24, 0.05 + Math.abs(s.changePct) / 45);
              return (
                <button
                  key={s.name}
                  onClick={() => navigate("market")}
                  className="rounded-[8px] border px-2.5 py-2 text-left transition-transform hover:-translate-y-0.5"
                  style={{
                    background: s.changePct >= 0 ? `rgba(180,70,50,${intensity})` : `rgba(43,107,80,${intensity})`,
                    borderColor: s.changePct >= 0 ? "rgba(180,70,50,.16)" : "rgba(43,107,80,.16)",
                  }}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-[10.5px] text-ink-2">{s.name}</span>
                    <span className={cn("num text-[11px]", toneClass(s.changePct))}>{fmtPct(s.changePct)}</span>
                  </div>
                  <div className="mt-0.5 text-[8.5px] text-muted">{s.count} 家公司</div>
                </button>
              );
            })}
            <button onClick={() => navigate("market")} className="flex items-center justify-center gap-1 rounded-[8px] border border-dashed border-line text-[10px] text-muted hover:text-ink">
              全部行情 <ArrowRight size={11} />
            </button>
          </div>
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <SectionHead kicker="Intelligence" title="情报速递" />
            <button onClick={() => navigate("news")} className="link-arrow !text-[10px]">
              全部 {NEWS.length} 条 <ArrowRight size={12} />
            </button>
          </div>
          <div className="mt-2.5 divide-y divide-line-soft/80">
            {unreadNews.length === 0 ? (
              <div className="py-6 text-center text-[11px] text-muted">今日情报已全部读完，去写一段复盘吧。</div>
            ) : (
              unreadNews.slice(0, 3).map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    markNews(n.id);
                    navigate("news");
                  }}
                  className="group flex w-full items-start gap-2.5 py-2.5 text-left"
                >
                  <span className="mt-0.5 flex flex-none items-center gap-1">
                    <span className={cn("tag-dot", n.sentiment === "利好" ? "bg-up" : n.sentiment === "风险" ? "bg-gold" : "bg-muted")} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-2 text-[11px] leading-relaxed text-ink transition-colors group-hover:text-pine">{n.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[8.5px] text-muted/80">
                      <span>{n.source}</span>
                      <span className="num">{marketClock(n.minute)}</span>
                      {n.important ? <span className="text-gold">重点</span> : null}
                    </div>
                  </div>
                  <ChevronRight size={12} className="mt-1 flex-none text-muted/40" />
                </button>
              ))
            )}
          </div>
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <SectionHead kicker={`Season 01 · ${Math.max(0, SEASON_LENGTH - clock.session)} 日`} title="模拟赛排行" />
            <Trophy size={15} className="text-gold" />
          </div>
          <div className="mt-2.5 space-y-1">
            {standings.slice(0, 3).map((s) => (
              <div key={s.id} className="flex items-center gap-2 py-1.5">
                <span className={cn("w-4 font-display text-[13px]", s.rank === 1 ? "text-gold" : "text-muted/60")}>{s.rank}</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-paper-2 font-cn-serif text-[10px] text-ink-2">{s.alias.slice(0, 1)}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[10.5px] text-ink">{s.alias}</div>
                  <div className="text-[8.5px] text-muted">{s.style} · {s.isPlayer ? `${portfolio.positions.length} 只持仓` : s.holdings[0]}</div>
                </div>
                <Sparkline data={s.spark} width={34} height={16} positive={s.ret >= 0} fill={false} />
                <span className={cn("num w-[48px] text-right text-[10.5px]", s.ret >= 0 ? "text-up" : "text-down")}>{fmtPct(s.ret)}</span>
              </div>
            ))}
            {player ? (
              <div className="mt-1 flex items-center gap-2 rounded-[7px] border border-gold/25 bg-gold/[.06] px-2 py-1.5">
                <span className="w-4 font-display text-[13px] text-gold">{player.rank}</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pine font-cn-serif text-[10px] text-gold-2">{account.name.slice(0, 1)}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[10.5px] text-ink">你 · {account.name}</div>
                  <div className="text-[8.5px] text-muted">共 {standings.length} 位参赛者</div>
                </div>
                <span className={cn("num text-[11px]", portfolio.totalPct >= 0 ? "text-up" : "text-down")}>{fmtPct(portfolio.totalPct)}</span>
              </div>
            ) : null}
          </div>
          <button onClick={() => navigate("tournament")} className="mt-2 flex w-full items-center justify-between rounded-[7px] border border-line/80 px-2.5 py-1.5 text-[10.5px] text-ink-2 hover:bg-paper/60">
            查看完整榜单 <ArrowRight size={12} />
          </button>
        </section>
      </div>

      {/* mission strip */}
      <section className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <ProgressRing value={missionDone ? 100 : 18} size={42} stroke={4} color={missionDone ? "#2b6b50" : "#a9853f"}>
            <span className="num text-[9.5px] text-ink">{missionDone ? "✓" : "18%"}</span>
          </ProgressRing>
          <div>
            <div className="flex items-center gap-2 text-[11.5px] text-ink">
              <BookOpen size={13} className="text-gold" /> 今日修炼 · 第一笔交易
            </div>
            <p className="mt-0.5 text-[10px] text-muted">
              {missionDone ? `已完成首笔交易，账户中留下可复盘的记录。` : "选择一个你有把握的研究样本，用 100 股开始你的第一次模拟交易。"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {account.trades.length === 0 ? (
            <button onClick={() => {
              markNews("n2");
              openOrderPanel("790958", "buy");
            }} className="btn btn-outline btn-sm">
              <Sparkles size={12} className="text-gold" /> 以研究样本开始
            </button>
          ) : (
            <button onClick={() => navigate("portfolio")} className="btn btn-outline btn-sm">查看复盘记录 <ArrowRight size={12} /></button>
          )}
          <span className="text-[9.5px] text-muted">今日情报已读 {account.readNews.length}/{NEWS.length}</span>
        </div>
      </section>
    </div>
  );
}

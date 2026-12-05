import { useMemo, useState } from "react";
import { ArrowDownUp, ChevronDown, LayoutGrid, List, Search, SlidersHorizontal, Star, TrendingDown, TrendingUp } from "lucide-react";
import { useGame } from "../store";
import { useUi } from "../ui";
import { Change, RiskDots, Segmented, Sparkline, StockSeal } from "../components/ui";
import { SECTORS } from "../data/stocks";
import { fmt, fmtAmount, fmtPct, fmtVolume, toneBg, toneClass } from "../lib/market";
import { cn } from "../utils/cn";

type SortKey = "pctDesc" | "pctAsc" | "amount" | "turnover" | "price";
type ViewMode = "list" | "cards";

export function MarketPage() {
  const { quotes, index, account, toggleWatch } = useGame();
  const { navigate, openOrder } = useUi();
  const [sector, setSector] = useState<string>("全部");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("pctDesc");
  const [view, setView] = useState<ViewMode>("list");
  const [board, setBoard] = useState("全部");
  const [onlyWatch, setOnlyWatch] = useState(false);

  const stats = useMemo(() => {
    const amount = quotes.reduce((s, q) => s + q.amount, 0);
    const avg = quotes.reduce((s, q) => s + q.changePct, 0) / (quotes.length || 1);
    return { amount, avg };
  }, [quotes]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return quotes
      .filter((s) => sector === "全部" || s.sector === sector)
      .filter((s) => board === "全部" || s.board === board)
      .filter((s) => !onlyWatch || account.watchlist.includes(s.code))
      .filter((s) => !term || `${s.name}${s.code}${s.sector}${s.profile.themes.join("")}`.toLowerCase().includes(term))
      .sort((a, b) => {
        if (sort === "pctDesc") return b.changePct - a.changePct;
        if (sort === "pctAsc") return a.changePct - b.changePct;
        if (sort === "amount") return b.amount - a.amount;
        if (sort === "turnover") return b.turnover - a.turnover;
        return b.price - a.price;
      });
  }, [quotes, sector, q, sort, board, onlyWatch, account.watchlist]);

  const gainers = [...quotes].sort((a, b) => b.changePct - a.changePct).slice(0, 2);
  const losers = [...quotes].sort((a, b) => a.changePct - b.changePct).slice(0, 2);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[9.5px] tracking-[0.22em] text-muted uppercase">
            <span className="live-dot !bg-jade" /> Market / 15 家虚构公司
          </div>
          <h1 className="mt-2 font-cn-serif text-[26px] leading-tight text-ink sm:text-[31px]">市场正在想什么？</h1>
          <p className="mt-1.5 max-w-[560px] text-[11.5px] leading-relaxed text-muted">
            价格是集体判断的临时结果。先观察结构，再决定是否下注。
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="chip !py-1.5">
            <span className="text-muted">全指</span>
            <span className="num text-ink">{fmt(index.level)}</span>
            <span className={cn("num", toneClass(index.changePct))}>{fmtPct(index.changePct)}</span>
          </div>
          <div className="chip !py-1.5">
            <span className="text-muted">成交额</span>
            <span className="num text-ink">{fmtAmount(stats.amount)}</span>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="card p-3.5">
          <div className="text-[9.5px] text-muted tracking-wide">上涨 / 下跌</div>
          <div className="mt-1.5 flex items-end gap-2">
            <span className="display-num text-[24px] text-up leading-none">{index.up}</span>
            <span className="mb-0.5 text-muted/50">/</span>
            <span className="display-num text-[24px] text-down leading-none">{index.down}</span>
          </div>
          <div className="mt-1 text-[9px] text-muted">平盘 {index.flat} 家 · 涨跌比 {fmt(index.down ? index.up / index.down : index.up, 2)}</div>
        </div>
        <div className="card p-3.5">
          <div className="text-[9.5px] text-muted tracking-wide">平均涨跌幅</div>
          <div className={cn("mt-1.5 display-num text-[24px] leading-none", toneClass(stats.avg))}>{fmtPct(stats.avg)}</div>
          <div className="mt-1 flex items-center gap-1 text-[9px] text-muted">
            {stats.avg >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {stats.avg > 1 ? "风险偏好偏暖" : stats.avg < -1 ? "风险偏好偏冷" : "情绪中性"}
          </div>
        </div>
        <div className="card p-3.5">
          <div className="text-[9.5px] text-muted tracking-wide">领涨方向</div>
          <div className="mt-1.5 space-y-1">
            {gainers.map((g) => (
              <button key={g.code} onClick={() => navigate(`stock/${g.code}`)} className="flex w-full items-center justify-between text-[10.5px]">
                <span className="truncate text-ink-2">{g.name}</span>
                <span className="num text-up">{fmtPct(g.changePct)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="card p-3.5">
          <div className="text-[9.5px] text-muted tracking-wide">最弱方向</div>
          <div className="mt-1.5 space-y-1">
            {losers.map((g) => (
              <button key={g.code} onClick={() => navigate(`stock/${g.code}`)} className="flex w-full items-center justify-between text-[10.5px]">
                <span className="truncate text-ink-2">{g.name}</span>
                <span className={cn("num", g.changePct >= 0 ? "text-up" : "text-down")}>{fmtPct(g.changePct)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sector strip */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line-soft px-4 py-2.5">
          <div className="flex items-center gap-2 text-[10px] tracking-[0.16em] text-muted uppercase">
            <SlidersHorizontal size={12} /> Sector map / 板块
          </div>
          <span className="text-[9px] text-muted/70">颜色深浅代表涨跌幅</span>
        </div>
        <div className="scroll-x flex">
          {[{ name: "全部", changePct: stats.avg, count: quotes.length }, ...index.sectors].map((s) => {
            const active = sector === s.name;
            return (
              <button
                key={s.name}
                onClick={() => setSector(s.name)}
                className={cn(
                  "flex min-w-[94px] flex-1 flex-col gap-0.5 border-r border-line-soft px-3 py-2.5 text-left transition-colors last:border-0",
                  active ? "bg-pine !text-[#f4eedf]" : "hover:bg-paper/60"
                )}
                aria-pressed={active}
              >
                <span className={cn("text-[11px]", active ? "text-[#f4eedf]" : "text-ink-2")}>{s.name}</span>
                <span className={cn("num text-[11px]", active ? "text-gold-2" : toneClass(s.changePct))}>{fmtPct(s.changePct)}</span>
                <span className={cn("text-[8.5px]", active ? "text-white/40" : "text-muted")}>{s.count} 家</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="scroll-x flex items-center gap-1.5">
          {SECTORS.map((s) => (
            <button
              key={s}
              onClick={() => setSector(s)}
              className={cn(
                "flex-none rounded-full border px-3 py-1 text-[10.5px] transition-colors",
                sector === s ? "border-pine bg-pine text-[#f5efdf]" : "border-line bg-card/50 text-muted hover:text-ink"
              )}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setOnlyWatch((v) => !v)}
            className={cn(
              "flex h-8 flex-none items-center gap-1.5 rounded-full border px-2.5 text-[10.5px] transition-colors",
              onlyWatch ? "border-gold/40 bg-gold/[.09] text-gold" : "border-line bg-card/60 text-muted hover:text-ink"
            )}
            aria-pressed={onlyWatch}
          >
            <Star size={12} fill={onlyWatch ? "currentColor" : "none"} /> 自选
            <span className="num text-[9px] opacity-70">{account.watchlist.length}</span>
          </button>
          <div className="relative flex h-8 items-center gap-1.5 rounded-full border border-line bg-card/60 px-3">
            <Search size={13} className="text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="搜索公司 / 代码"
              className="w-[128px] bg-transparent text-[11px] text-ink outline-none placeholder:text-muted/70 sm:w-[150px]"
              aria-label="搜索行情"
            />
          </div>
          <div className="relative">
            <select
              value={board}
              onChange={(e) => setBoard(e.target.value)}
              className="h-8 appearance-none rounded-full border border-line bg-card/60 pl-3 pr-7 text-[10.5px] text-ink-2 outline-none"
              aria-label="板块筛选"
            >
              <option value="全部">全部板块</option>
              <option value="主板">主板</option>
              <option value="创业板">创业板</option>
              <option value="科创板">科创板</option>
            </select>
            <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted" />
          </div>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="h-8 appearance-none rounded-full border border-line bg-card/60 pl-3 pr-7 text-[10.5px] text-ink-2 outline-none"
              aria-label="排序方式"
            >
              <option value="pctDesc">涨幅优先</option>
              <option value="pctAsc">跌幅优先</option>
              <option value="amount">成交额</option>
              <option value="turnover">换手率</option>
              <option value="price">价格</option>
            </select>
            <ArrowDownUp size={11} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted" />
          </div>
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { value: "list" as ViewMode, label: "列表" },
              { value: "cards" as ViewMode, label: "卡片" },
            ]}
          />
          <span className="hidden text-[9.5px] text-muted sm:block">{list.length} 家</span>
        </div>
      </div>

      {view === "list" ? (
        <div className="card overflow-hidden">
          <div className="scroll-x">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-line bg-paper/35 text-[9.5px] text-muted">
                  <th className="px-4 py-2.5 font-normal">公司 / 代码</th>
                  <th className="px-2 py-2.5 text-right font-normal">现价</th>
                  <th className="px-2 py-2.5 text-right font-normal">涨跌幅</th>
                  <th className="px-2 py-2.5 text-center font-normal">分时</th>
                  <th className="px-2 py-2.5 text-right font-normal">最高 / 最低</th>
                  <th className="px-2 py-2.5 text-right font-normal">成交额</th>
                  <th className="px-2 py-2.5 text-right font-normal">换手</th>
                  <th className="px-2 py-2.5 text-right font-normal">PE</th>
                  <th className="px-2 py-2.5 text-center font-normal">风险</th>
                  <th className="px-4 py-2.5 text-right font-normal">操作</th>
                </tr>
              </thead>
              <tbody>
                {list.map((s) => {
                  const watched = account.watchlist.includes(s.code);
                  return (
                    <tr
                      key={s.code}
                      onClick={() => navigate(`stock/${s.code}`)}
                      className="table-row-hover group cursor-pointer border-b border-line-soft/70 last:border-0"
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <StockSeal name={s.name} sector={s.sector} size={31} />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[12px] text-ink">{s.name}</span>
                              {watched ? <Star size={9} fill="#a9853f" className="text-gold" /> : null}
                            </div>
                            <div className="num flex items-center gap-1.5 text-[9px] text-muted">
                              {s.code} <span className="text-line">|</span> {s.sector} · {s.board}
                              {account.holdings[s.code]?.qty ? <span className="rounded bg-pine/[.08] px-1 text-[8px] text-pine">持仓</span> : null}
                              {s.atLimitUp ? <span className="rounded bg-up-soft px-1 text-[8px] text-up">涨停</span> : s.atLimitDown ? <span className="rounded bg-down-soft px-1 text-[8px] text-down">跌停</span> : null}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className={cn("px-2 py-2.5 text-right num text-[12px]", s.changePct >= 0 ? "text-up" : "text-down")}>{fmt(s.price)}</td>
                      <td className="px-2 py-2.5 text-right">
                        <span
                          className={cn("inline-block rounded px-1.5 py-0.5 num text-[10.5px]", toneBg(s.changePct))}
                        >
                          {fmtPct(s.changePct)}
                        </span>
                      </td>
                      <td className="px-2 py-2.5">
                        <div className="flex justify-center">
                          <Sparkline data={s.spark} width={68} height={22} positive={s.changePct >= 0} fill={false} />
                        </div>
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <div className="num text-[10px] text-up">{fmt(s.high)}</div>
                        <div className="num text-[10px] text-down">{fmt(s.low)}</div>
                      </td>
                      <td className="px-2 py-2.5 text-right num text-[10.5px] text-ink-2">{fmtAmount(s.amount)}</td>
                      <td className="px-2 py-2.5 text-right num text-[10.5px] text-ink-2">{fmt(s.turnover)}%</td>
                      <td className="px-2 py-2.5 text-right num text-[10.5px] text-ink-2">{fmt(s.pe, 1)}</td>
                      <td className="px-2 py-2.5">
                        <div className="flex justify-center"><RiskDots level={s.risk} /></div>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWatch(s.code);
                            }}
                            className={cn("rounded p-1.5 transition-colors", watched ? "text-gold" : "text-muted/40 hover:text-gold")}
                            aria-label={watched ? "移出自选" : "加入自选"}
                          >
                            <Star size={13} fill={watched ? "currentColor" : "none"} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openOrder(s.code, "buy");
                            }}
                            className="rounded-[5px] border border-line px-2 py-1 text-[9.5px] text-ink-2 opacity-0 transition-all hover:border-pine/30 hover:bg-paper group-hover:opacity-100"
                          >
                            买入
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {list.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <div className="font-cn-serif text-[15px] text-ink-2">没有找到匹配的股票</div>
              <p className="mt-1 text-[11px] text-muted">{onlyWatch ? "自选清单里还没有匹配的公司。在行情表中点亮星标即可加入。" : "试试其他关键词，或切换板块筛选。"}</p>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-4 py-2.5 text-[9.5px] text-muted">
            <span>共 {list.length} 家虚构公司 · 行情由模拟引擎实时生成</span>
            <span className="flex items-center gap-2"><span className="tag-dot bg-up" /> 红涨 <span className="tag-dot bg-down" /> 绿跌 · A 股配色</span>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => {
            const watched = account.watchlist.includes(s.code);
            return (
              <article
                key={s.code}
                className="card group cursor-pointer p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                onClick={() => navigate(`stock/${s.code}`)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <StockSeal name={s.name} sector={s.sector} size={34} />
                    <div>
                      <div className="text-[13px] text-ink">{s.name}</div>
                      <div className="num text-[9.5px] text-muted">{s.code} · {s.board}</div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWatch(s.code);
                    }}
                    className={cn("rounded p-1", watched ? "text-gold" : "text-muted/40 hover:text-gold")}
                    aria-label={watched ? "移出自选" : "加入自选"}
                  >
                    <Star size={13} fill={watched ? "currentColor" : "none"} />
                  </button>
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <div className={cn("display-num text-[25px] leading-none", s.changePct >= 0 ? "text-up" : "text-down")}>{fmt(s.price)}</div>
                    <Change pct={s.changePct} value={s.change} className="mt-1 !text-[10px]" />
                  </div>
                  <Sparkline data={s.spark} width={96} height={36} positive={s.changePct >= 0} />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-line-soft pt-2.5 text-[9.5px]">
                  <div><span className="block text-muted">成交额</span><span className="num text-ink-2">{fmtAmount(s.amount)}</span></div>
                  <div><span className="block text-muted">换手率</span><span className="num text-ink-2">{fmt(s.turnover)}%</span></div>
                  <div><span className="block text-muted">市盈率</span><span className="num text-ink-2">{fmt(s.pe, 1)}</span></div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[9px] text-muted">
                    <RiskDots level={s.risk} /> {s.sector} · {s.profile.tagline}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openOrder(s.code, "buy");
                    }}
                    className="btn btn-outline btn-sm !py-1"
                  >
                    模拟买入
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-3 rounded-[10px] border border-line bg-card/40 px-4 py-3 text-[10px] leading-relaxed text-muted">
        <List size={14} className="flex-none text-gold" />
        <span>所有行情均为确定性模拟生成，用于练习决策流程。价格波动不代表任何真实公司的基本面变化。</span>
        <LayoutGrid size={14} className="ml-auto hidden flex-none text-line sm:block" />
        <span className="hidden text-[9px] sm:block">成交量 {fmtVolume(quotes.reduce((s, q) => s + q.volume, 0))} 股</span>
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { ArrowRight, BellRing, BookOpenCheck, CalendarDays, ChevronDown, ChevronUp, CircleAlert, Info, Layers, Trash2 } from "lucide-react";
import { useGame } from "../store";
import { useUi } from "../ui";
import { EmptyState, SectionHead, Sparkline } from "../components/ui";
import { CALENDAR, NEWS } from "../data/content";
import { fmtPct, shortDate } from "../lib/market";
import { cn } from "../utils/cn";

const CATEGORIES = ["全部", "宏观", "产业", "公司", "策略"] as const;
type Category = (typeof CATEGORIES)[number];

export function NewsPage() {
  const { account, markNews, removeAlert, quotes, clock, index, portfolio } = useGame();
  const { navigate } = useUi();
  const [cat, setCat] = useState<Category>("全部");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(NEWS[0].id);

  const holdingSectors = new Set<string>();
  const holdingCodes = new Set<string>();
  portfolio.positions.forEach((p) => {
    holdingSectors.add(p.sector);
    holdingCodes.add(p.code);
  });
  const mineCount = NEWS.filter((n) => n.codes.some((c) => holdingCodes.has(c)) || n.sectors.some((x) => holdingSectors.has(x))).length;

  const list = useMemo(() => {
    return NEWS.filter((n) => cat === "全部" || n.category === cat)
      .filter((n) => !onlyMine || n.codes.some((c) => holdingCodes.has(c)) || n.sectors.some((x) => holdingSectors.has(x)))
      .filter((n) => !onlyUnread || !account.readNews.includes(n.id))
      .slice()
      .sort((a, b) => Number(Boolean(b.important)) - Number(Boolean(a.important)) || b.minute - a.minute);
  }, [cat, onlyUnread, onlyMine, account.readNews, account.holdings]);

  const unread = NEWS.length - account.readNews.length;
  const alerts = account.alerts;
  const sentimentCounts = NEWS.reduce(
    (acc, n) => {
      acc[n.sentiment] += 1;
      return acc;
    },
    { 利好: 0, 中性: 0, 风险: 0 } as Record<string, number>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[9.5px] tracking-[0.22em] text-muted uppercase">
            <span className="live-dot !bg-gold" /> Intelligence wire / 情报流
          </div>
          <h1 className="mt-2 font-cn-serif text-[26px] leading-tight text-ink sm:text-[31px]">噪音很多，信号很少。</h1>
          <p className="mt-1.5 max-w-[560px] text-[11.5px] leading-relaxed text-muted">
            一条新闻的价值，不在于它让你立刻行动，而在于它是否改变你对概率的判断。
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="chip !py-1.5"><span className="text-muted">未读</span><span className="num text-ink">{unread}</span><span className="text-muted">/ {NEWS.length}</span></div>
          <button
            onClick={() => NEWS.forEach((n) => markNews(n.id))}
            className="btn btn-outline btn-sm"
            disabled={unread === 0}
          >
            <BookOpenCheck size={12} /> 全部已读
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="card p-3.5">
          <div className="text-[9.5px] text-muted">今日情报</div>
          <div className="mt-1 flex items-end gap-2"><span className="display-num text-[23px] leading-none text-ink">{NEWS.length}</span><span className="mb-0.5 text-[9.5px] text-muted">条 · 已读 {account.readNews.length} 条</span></div>
          <div className="mt-2 h-[3px] rounded-full bg-line-soft"><div className="h-full rounded-full bg-gold/80" style={{ width: `${(account.readNews.length / NEWS.length) * 100}%` }} /></div>
        </div>
        <div className="card p-3.5">
          <div className="text-[9.5px] text-muted">利好 / 风险</div>
          <div className="mt-1.5 flex items-end gap-3">
            <span className="display-num text-[23px] leading-none text-up">{sentimentCounts["利好"]}</span>
            <span className="text-[10px] text-muted mb-0.5">vs</span>
            <span className="display-num text-[23px] leading-none text-gold">{sentimentCounts["风险"]}</span>
          </div>
          <div className="mt-1.5 text-[9px] text-muted">情绪不代表方向，只代表措辞。</div>
        </div>
        <div className="card p-3.5">
          <div className="text-[9.5px] text-muted">重点情报</div>
          <div className="mt-1 flex items-end gap-2"><span className="display-num text-[23px] leading-none text-ink">{NEWS.filter((n) => n.important).length}</span><span className="mb-0.5 text-[9.5px] text-muted">条需优先阅读</span></div>
          <div className="mt-1.5 text-[9px] text-muted">宏观、行业与组合相关优先。</div>
        </div>
        <div className="card p-3.5">
          <div className="text-[9.5px] text-muted">市场温度</div>
          <div className={cn("mt-1 display-num text-[23px] leading-none", index.changePct >= 0 ? "text-up" : "text-down")}>{fmtPct(index.changePct)}</div>
          <div className="mt-1.5 flex items-center justify-between text-[9px] text-muted"><span>苍梧全指 {index.level.toFixed(2)}</span><Sparkline data={quotes.flatMap((q) => q.spark).slice(0, 40)} width={58} height={18} fill={false} /></div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-4 py-3">
            <div className="scroll-x flex items-center gap-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={cn(
                    "flex-none rounded-full px-2.5 py-1 text-[10px] transition-colors",
                    cat === c ? "bg-pine text-[#f4eedf]" : "text-muted hover:bg-paper hover:text-ink"
                  )}
                  aria-pressed={cat === c}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2.5">
              <label className="flex cursor-pointer items-center gap-1.5 text-[9.5px] text-muted">
                <input type="checkbox" checked={onlyUnread} onChange={(e) => setOnlyUnread(e.target.checked)} className="accent-[#0d2f25]" />
                仅看未读
              </label>
              <label className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-[9.5px] text-muted">
                <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} className="accent-[#0d2f25]" />
                与持仓相关 <span className="num text-gold">{mineCount}</span>
              </label>
            </div>
          </div>

          <div className="divide-y divide-line-soft/80">
            {list.length === 0 ? (
              <EmptyState icon={<Layers size={24} strokeWidth={1.2} />} title="这里暂时没有情报" body="切换分类，或关闭「仅看未读」，查看今日全部模拟情报。" />
            ) : (
              list.map((n, idx) => {
                const isOpen = expanded === n.id;
                const isRead = account.readNews.includes(n.id);
                return (
                  <article key={n.id} className={cn("transition-colors", isRead && !isOpen && "opacity-80")}>
                    <button
                      onClick={() => {
                        setExpanded(isOpen ? null : n.id);
                        if (!isRead) markNews(n.id);
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3.5 text-left sm:px-5"
                      aria-expanded={isOpen}
                    >
                      <span className="mt-1 hidden w-5 flex-none font-display text-[13px] italic text-muted/35 sm:block">{String(idx + 1).padStart(2, "0")}</span>
                      <span className={cn("mt-1.5 h-1.5 w-1.5 flex-none rounded-full", n.sentiment === "利好" ? "bg-up" : n.sentiment === "风险" ? "bg-gold" : "bg-muted")} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {n.important ? <span className="chip chip-gold !py-0 !text-[8px]">重点</span> : null}
                          <span className="text-[8.5px] text-muted">{n.category} · {n.source}</span>
                          {!isRead ? <span className="rounded bg-pine/8 px-1 py-0 text-[8px] text-pine">新</span> : null}
                        </div>
                        <h2 className={cn("mt-1 text-[12.5px] leading-relaxed", isRead ? "text-ink-2" : "text-ink")}>{n.title}</h2>
                        <div className={cn("mt-1 text-[10.5px] leading-relaxed text-muted transition-all", isOpen ? "" : "line-clamp-1")}>{n.body}</div>
                        {isOpen ? (
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            {n.sectors.map((s) => <span key={s} className="chip !py-0 !text-[8.5px]">{s}</span>)}
                            {n.codes.slice(0, 2).map((code) => {
                              const q = quotes.find((x) => x.code === code);
                              if (!q) return null;
                              return (
                                <button
                                  key={code}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`stock/${code}`);
                                  }}
                                  className="chip !py-0.5 !text-[8.5px] hover:border-pine/30 hover:text-ink"
                                >
                                  {q.name} <span className={cn("num", q.changePct >= 0 ? "text-up" : "text-down")}>{fmtPct(q.changePct)}</span>
                                </button>
                              );
                            })}
                            <span className="ml-auto text-[8.5px] text-muted/60">发布于 {shortDate(clock.dayIndex)}</span>
                          </div>
                        ) : null}
                      </div>
                      <span className="flex flex-none flex-col items-end gap-1">
                        <span className="text-[8.5px] text-muted/60">第{clock.session}日</span>
                        {isOpen ? <ChevronUp size={13} className="text-muted" /> : <ChevronDown size={13} className="text-muted" />}
                      </span>
                    </button>
                  </article>
                );
              })
            )}
          </div>
          <div className="flex items-center justify-between border-t border-line-soft px-4 py-2.5 text-[9px] text-muted">
            <span className="flex items-center gap-1.5"><Info size={10} className="text-gold" /> 全部情报为虚构创作，仅用于模拟练习</span>
            <span>共 {list.length} 条</span>
          </div>
        </section>

        <div className="space-y-4">
          <section className="card p-4">
            <div className="flex items-center justify-between">
              <SectionHead kicker="Macro calendar" title="宏观日历" />
              <CalendarDays size={15} className="text-gold" />
            </div>
            <div className="mt-2.5 space-y-1.5">
              {CALENDAR.map((c, i) => {
                const offset = c.dayOffset;
                const date = shortDate(clock.dayIndex + offset);
                return (
                  <div key={i} className="flex items-center gap-2.5 rounded-[7px] border border-line-soft/80 px-2.5 py-2">
                    <div className="w-[46px] flex-none text-center">
                      <div className="num text-[9px] text-muted">{date}</div>
                      <div className="num text-[10px] text-ink">{c.time}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[10.5px] text-ink">{c.title}</div>
                      <div className="text-[8.5px] text-muted">{c.region} · {c.expect}</div>
                    </div>
                    <span className="flex flex-none gap-[2px]">
                      {[1, 2, 3].map((s) => <span key={s} className={cn("h-2.5 w-[2px] rounded-sm", s <= c.star ? "bg-gold" : "bg-line")} />)}
                    </span>
                    {offset === 0 ? <span className="chip !py-0 !text-[8px] text-gold">今日</span> : null}
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-muted/75">日历为虚构示例，用来练习事件前的仓位检查。重要数据公布前，先想清楚最坏情况。</p>
          </section>

          <section className="card p-4">
            <div className="flex items-center justify-between">
              <SectionHead kicker="Your alerts" title="价格提醒" />
              <BellRing size={15} className="text-gold" />
            </div>
            <div className="mt-2.5">
              {alerts.length === 0 ? (
                <div className="rounded-[8px] border border-dashed border-line px-3 py-4 text-center">
                  <div className="text-[10.5px] text-muted">还没有价格提醒</div>
                  <button onClick={() => navigate("market")} className="link-arrow mt-1.5 justify-center !text-[10px]">去设置提醒 <ArrowRight size={11} /></button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {alerts.slice(0, 6).map((a) => {
                    const q = quotes.find((x) => x.code === a.code);
                    return (
                      <div key={a.id} className="flex items-center gap-2 rounded-[7px] border border-line-soft px-2.5 py-1.5">
                        <span className={cn("h-1.5 w-1.5 flex-none rounded-full", a.triggered ? "bg-up" : "bg-gold")} />
                        <button onClick={() => navigate(`stock/${a.code}`)} className="min-w-0 flex-1 text-left">
                          <div className="flex items-center gap-1 text-[10px] text-ink">
                            {a.name}
                            <span className={cn("text-[8px]", a.triggered ? "text-up" : "text-muted")}>{a.triggered ? "已触发" : a.direction === "above" ? "突破" : "跌破"}</span>
                          </div>
                          <div className="num text-[8.5px] text-muted">目标 {a.target.toFixed(2)} · 现价 {q ? q.price.toFixed(2) : "—"}</div>
                        </button>
                        <button onClick={() => removeAlert(a.id)} className="text-muted/50 hover:text-up" aria-label="删除提醒"><Trash2 size={11} /></button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="card p-4">
            <div className="flex items-center justify-between">
              <SectionHead kicker="Sector sentiment" title="板块情绪" />
              <span className="chip !py-0.5 !text-[8.5px]">{clock.session} 日</span>
            </div>
            <div className="mt-2.5 space-y-2">
              {index.sectors.map((s) => (
                <div key={s.name} className="flex items-center gap-2">
                  <span className="w-9 text-[10px] text-muted">{s.name}</span>
                  <div className="relative h-[4px] flex-1 rounded-full bg-line-soft">
                    <div className={cn("absolute top-0 h-full rounded-full", s.changePct >= 0 ? "bg-up/70" : "bg-down/70")} style={{ width: `${Math.min(100, Math.abs(s.changePct) * 18 + 6)}%`, left: s.changePct >= 0 ? "50%" : undefined, right: s.changePct < 0 ? "50%" : undefined }} />
                    <span className="absolute left-1/2 top-1/2 h-[7px] w-px -translate-y-1/2 bg-line" />
                  </div>
                  <span className={cn("num w-11 text-right text-[9.5px]", s.changePct >= 0 ? "text-up" : "text-down")}>{fmtPct(s.changePct)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-1.5 rounded-[7px] bg-paper/50 px-2.5 py-2 text-[9px] leading-relaxed text-muted">
              <CircleAlert size={11} className="flex-none text-gold" /> 情绪偏热时更需要检查仓位，而不是追加故事。
            </div>
          </section>

          <section className="pine-card p-4">
            <div className="font-display text-[10px] italic tracking-[0.16em] text-gold-2/70">Reading discipline</div>
            <p className="mt-2 font-cn-serif text-[15px] leading-relaxed text-[#f4eddd]">“先读事实，再读观点。最后，问它改变了什么。”</p>
            <div className="mt-2.5 flex items-center gap-2 border-t border-white/10 pt-2.5 text-[9px] text-[#eee5d2]/50">
              <BookOpenCheck size={12} className="text-gold-2" /> 情报阅读进度 {account.readNews.length}/{NEWS.length}
            </div>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-[9px] border border-line bg-card/40 px-3.5 py-2.5 text-[9.5px] text-muted">
        <span className="flex items-center gap-1"><Info size={11} className="text-gold" /> 新闻与日历均为虚构创作</span>
        <span>· 不构成对任何真实公司的评价</span>
        <span className="ml-auto hidden sm:block">标记已读可了解市场叙事，但别把叙事当作买入理由。</span>
      </div>
    </div>
  );
}

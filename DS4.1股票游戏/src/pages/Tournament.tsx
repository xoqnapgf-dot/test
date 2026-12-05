import { useMemo, useState } from "react";
import { ArrowRight, Award, ChevronRight, Crown, Flame, Info, Medal, ShieldCheck, Sparkles, Target, Trophy, Users } from "lucide-react";
import { useGame } from "../store";
import { useUi } from "../ui";
import { Sparkline } from "../components/ui";
import { seasonStandings, SEASON_LENGTH } from "../data/season";
import { fmt, fmtMoney, fmtPct } from "../lib/market";
import { cn } from "../utils/cn";

export function TournamentPage() {
  const { account, portfolio, clock, quotes } = useGame();
  const { navigate } = useUi();
  const standings = useMemo(() => seasonStandings(clock.session, portfolio.totalPct, portfolio.dayPct), [clock.session, portfolio.totalPct, portfolio.dayPct]);
  const player = standings.find((s) => s.isPlayer);
  const leader = standings[0];
  const [selectedId, setSelectedId] = useState<string>(standings[1]?.id ?? "c1");
  const selected = standings.find((s) => s.id === selectedId) ?? standings[0];
  const remaining = Math.max(0, SEASON_LENGTH - clock.session);
  const percentile = player ? Math.round(((standings.length - player.rank) / Math.max(1, standings.length - 1)) * 100) : 0;
  const seasonProgress = Math.min(100, (clock.session / SEASON_LENGTH) * 100);

  const holdingsToday = (names: string[]) => {
    const matched = names.map((n) => quotes.find((q) => q.name === n)).filter(Boolean);
    if (!matched.length) return null;
    return matched.reduce((s, q) => s + (q?.changePct ?? 0), 0) / matched.length;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[9.5px] tracking-[0.22em] text-muted uppercase">
            <Trophy size={12} className="text-gold" /> Season 01 / 模拟赛季
          </div>
          <h1 className="mt-2 font-cn-serif text-[26px] leading-tight text-ink sm:text-[31px]">在同一个市场里，比谁更少犯错。</h1>
          <p className="mt-1.5 max-w-[590px] text-[11.5px] leading-relaxed text-muted">
            九位采用不同策略的虚拟投资者，与你共享同一个市场。赛季按账户净值涨幅排名，不以单日输赢论英雄。
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="chip !py-1.5"><Users size={11} /> {standings.length} 位参赛者</div>
          <div className="chip chip-gold !py-1.5">剩余 {remaining} 个交易日</div>
        </div>
      </div>

      {/* hero */}
      <section className="pine-card relative overflow-hidden">
        <img src="images/banner-mist.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-[center_62%] opacity-40" style={{ mixBlendMode: "luminosity" }} loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b2b21]/95 via-[#0e3125]/90 to-[#123a2c]/55" />
        <div className="relative grid gap-5 p-5 sm:p-7 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-[9.5px] tracking-[0.2em] text-gold-2 uppercase">
              <span className="h-px w-7 bg-gold-2/60" /> The Cangwu Cup · 苍梧杯
            </div>
            <h2 className="mt-3 font-cn-serif text-[26px] leading-[1.35] text-[#f7f0e1] sm:text-[34px]">
              比收益更重要的，
              <br />
              是知道收益从哪里来。
            </h2>
            <p className="mt-3 max-w-[430px] font-display text-[16px] italic leading-snug text-[#e2d5b9]/70">
              Same market. Different minds. One honest scoreboard.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[9.5px] text-[#e9dfca]/55">
              <span className="flex items-center gap-1.5"><Users size={11} /> 10 位选手</span>
              <span className="flex items-center gap-1.5"><Target size={11} /> 起始 100 万模拟资金</span>
              <span className="flex items-center gap-1.5"><ShieldCheck size={11} /> 无杠杆 · 真实费用</span>
            </div>
            <div className="mt-4 max-w-[340px]">
              <div className="flex items-center justify-between text-[9px] text-[#e9dfca]/45">
                <span>赛季进度 · 第 {clock.session} 日</span>
                <span>{Math.round(seasonProgress)}%</span>
              </div>
              <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-white/12">
                <div className="h-full rounded-full bg-gradient-to-r from-gold/70 to-gold-2" style={{ width: `${seasonProgress}%` }} />
              </div>
            </div>
          </div>

          <div className="rounded-[12px] border border-white/12 bg-white/[.055] p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="text-[9px] tracking-[0.16em] text-[#e8dfca]/45 uppercase">Your season standing</div>
              {player && player.rank <= 3 ? <Crown size={14} className="text-gold-2" /> : <Trophy size={14} className="text-gold-2/60" />}
            </div>
            <div className="mt-3 flex items-end gap-3">
              <div className="flex items-baseline gap-1">
                <span className="font-display text-[15px] italic text-gold-2/70">No.</span>
                <span className="display-num text-[38px] leading-none text-[#f7f0e3]">{player?.rank ?? standings.length}</span>
              </div>
              <div className="mb-1 border-l border-white/15 pl-3">
                <div className="text-[9px] text-[#e8dfca]/45">赛季收益</div>
                <div className={cn("num text-[16px]", portfolio.totalPct >= 0 ? "text-[#f0a894]" : "text-[#9fd0b4]")}>{fmtPct(portfolio.totalPct)}</div>
              </div>
              <div className="mb-1">
                <div className="text-[9px] text-[#e8dfca]/45">净值</div>
                <div className="num text-[13px] text-[#f1ead9]">{fmtMoney(portfolio.nav, 0)}</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-[9px] text-[#e8dfca]/45">
              <div><span className="block">战胜</span><span className="num text-[12px] text-[#f2ebdb]">{percentile}%</span></div>
              <div><span className="block">最后结算</span><span className="num text-[12px] text-[#f2ebdb]">第 {clock.session} 日</span></div>
              <div><span className="block">资产</span><span className="num text-[12px] text-[#f2ebdb]">{portfolio.positions.length} 只持仓</span></div>
            </div>
            <button onClick={() => navigate("portfolio")} className="btn btn-gold mt-3 w-full !py-2 !text-[11px]">
              调整我的组合 <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="card p-3.5">
          <div className="text-[9px] text-muted">当前领跑</div>
          <div className="mt-1 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/15 font-cn-serif text-[10px] text-gold">{leader?.alias.slice(0, 1)}</span>
            <span className="text-[12px] text-ink">{leader?.alias}</span>
          </div>
          <div className="mt-1 num text-[11px] text-up">{fmtPct(leader?.ret ?? 0)}</div>
        </div>
        <div className="card p-3.5">
          <div className="text-[9px] text-muted">你的排名</div>
          <div className="mt-1 display-num text-[23px] leading-none text-ink">{player?.rank}<span className="ml-1 font-sans text-[10px] text-muted">/ {standings.length}</span></div>
          <div className="mt-1 text-[9px] text-muted">击败 {percentile}% 的参赛者</div>
        </div>
        <div className="card p-3.5">
          <div className="text-[9px] text-muted">与第一名差距</div>
          <div className="mt-1 num text-[18px] leading-none text-gold">{fmtPct((leader?.ret ?? 0) - (player?.ret ?? 0))}</div>
          <div className="mt-1 text-[9px] text-muted">收益率差距 · 不追排名追过程</div>
        </div>
        <div className="card p-3.5">
          <div className="text-[9px] text-muted">赛季剩余</div>
          <div className="mt-1 display-num text-[23px] leading-none text-ink">{remaining}<span className="ml-1 font-sans text-[10px] text-muted">日</span></div>
          <div className="mt-1 text-[9px] text-muted">{remaining > 0 ? "每个收盘结算净值" : "进入加时，成绩仍会记录"}</div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line-soft px-4 py-3">
            <div className="flex items-center gap-2">
              <Trophy size={14} className="text-gold" />
              <h2 className="font-cn-serif text-[14px] text-ink">赛季排行榜</h2>
              <span className="chip !py-0.5 !text-[8.5px]">按收益率</span>
            </div>
            <span className="text-[9px] text-muted">同步于第 {clock.session} 个交易日</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="border-b border-line-soft bg-paper/35 text-[9px] text-muted">
                  <th className="px-4 py-2 font-normal">排名</th>
                  <th className="px-2 py-2 font-normal">选手 / 策略</th>
                  <th className="px-2 py-2 font-normal">代表持仓</th>
                  <th className="px-2 py-2 text-center font-normal">16 日趋势</th>
                  <th className="px-2 py-2 text-right font-normal">今日</th>
                  <th className="px-4 py-2 text-right font-normal">赛季收益</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={cn(
                      "cursor-pointer border-b border-line-soft/70 transition-colors last:border-0",
                      s.isPlayer ? "bg-gold/[.06]" : "hover:bg-paper/50",
                      selectedId === s.id && !s.isPlayer && "bg-paper/60"
                    )}
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        {s.rank === 1 ? <Crown size={13} className="text-gold" /> : s.rank <= 3 ? <Medal size={12} className="text-gold/60" /> : (
                          <span className={cn("font-display text-[14px] italic", s.isPlayer ? "text-pine" : "text-muted/50")}>{String(s.rank).padStart(2, "0")}</span>
                        )}
                        {s.isPlayer ? <span className="chip !py-0 !text-[8px] chip-pine">你</span> : null}
                      </div>
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className={cn("flex h-7 w-7 flex-none items-center justify-center rounded-full font-cn-serif text-[11px]", s.isPlayer ? "bg-pine text-gold-2" : "bg-paper-2 text-ink-2")}>{s.alias.slice(0, 1)}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 text-[11px] text-ink">
                            {s.alias}
                            <span className="text-[8.5px] text-muted">{s.isPlayer ? account.name : s.name}</span>
                          </div>
                          <div className="text-[8.5px] text-muted">{s.style}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-2.5">
                      <div className="flex max-w-[180px] flex-wrap gap-1">
                        {s.isPlayer ? (
                          portfolio.positions.length ? portfolio.positions.slice(0, 3).map((p) => <span key={p.code} className="chip !py-0 !text-[8px]">{p.name}</span>) : <span className="text-[9px] text-muted">尚未建仓</span>
                        ) : (
                          s.holdings.slice(0, 2).map((h) => <span key={h} className="chip !py-0 !text-[8px]">{h}</span>)
                        )}
                      </div>
                    </td>
                    <td className="px-2 py-2.5"><div className="flex justify-center"><Sparkline data={s.spark} width={64} height={20} positive={s.ret >= 0} fill={false} /></div></td>
                    <td className={cn("px-2 py-2.5 text-right num text-[10px]", s.dayRet >= 0 ? "text-up" : "text-down")}>{fmtPct(s.dayRet)}</td>
                    <td className={cn("px-4 py-2.5 text-right num text-[11.5px] font-medium", s.ret >= 0 ? "text-up" : "text-down")}>{fmtPct(s.ret)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-2 border-t border-line-soft px-4 py-2.5 text-[9px] text-muted">
            <Info size={10} className="text-gold" /> 点击任意一行查看策略说明。虚拟选手收益为确定性模拟，不构成真实业绩。
          </div>
        </section>

        <div className="space-y-4">
          {selected ? (
            <section className="card p-4">
              <div className="flex items-center justify-between">
                <span className="text-[9px] tracking-[0.16em] text-muted uppercase">Strategy profile</span>
                <span className={cn("chip !py-0.5 !text-[9px]", selected.ret >= 0 ? "chip-up" : "chip-down")}>{fmtPct(selected.ret)}</span>
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                <span className={cn("flex h-10 w-10 items-center justify-center rounded-full font-cn-serif text-[16px]", selected.isPlayer ? "bg-pine text-gold-2" : "bg-paper-2 text-ink")}>{selected.alias.slice(0, 1)}</span>
                <div>
                  <div className="font-cn-serif text-[15px] text-ink">{selected.alias}{selected.isPlayer ? " · 你" : ""}</div>
                  <div className="text-[9.5px] text-muted">{selected.isPlayer ? "自定义策略" : selected.name} · {selected.style}</div>
                </div>
              </div>
              <p className="mt-2.5 text-[10.5px] leading-relaxed text-ink-2">
                {selected.isPlayer ? "这是你的真实模拟成绩。收益来自你的每一次买卖，费用与 T+1 已被真实计入。" : selected.desc}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <div className="rounded-[7px] bg-paper/45 px-2.5 py-2">
                  <div className="text-[8.5px] text-muted">今日表现</div>
                  <div className={cn("num mt-0.5 text-[11px]", selected.dayRet >= 0 ? "text-up" : "text-down")}>{fmtPct(selected.dayRet)}</div>
                </div>
                <div className="rounded-[7px] bg-paper/45 px-2.5 py-2">
                  <div className="text-[8.5px] text-muted">持仓今日均涨</div>
                  <div className="num mt-0.5 text-[11px] text-ink">
                    {selected.isPlayer
                      ? portfolio.positions.length ? fmtPct(portfolio.positions.reduce((s, p) => s + ((p.price - p.quote.prevClose) / p.quote.prevClose) * 100, 0) / portfolio.positions.length) : "—"
                      : holdingsToday(selected.holdings) !== null ? fmtPct(holdingsToday(selected.holdings) ?? 0) : "—"}
                  </div>
                </div>
              </div>
              <div className="mt-2.5">
                <div className="text-[8.5px] text-muted">代表持仓</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {(selected.isPlayer ? portfolio.positions.map((p) => p.name) : selected.holdings).map((h) => (
                    <button
                      key={h}
                      onClick={() => {
                        const q = quotes.find((x) => x.name === h);
                        if (q) navigate(`stock/${q.code}`);
                      }}
                      className="chip !py-0.5 !text-[8.5px] hover:border-pine/30"
                    >
                      {h}
                    </button>
                  ))}
                  {selected.isPlayer && !portfolio.positions.length ? <span className="text-[9px] text-muted">空仓也是仓位。</span> : null}
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5 rounded-[7px] bg-gold/[.06] px-2.5 py-1.5 text-[9px] leading-relaxed text-muted">
                <Flame size={11} className="flex-none text-gold" /> 策略没有优劣，只有与你的风险承受力是否匹配。
              </div>
            </section>
          ) : null}

          <section className="card p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-jade" />
              <h3 className="font-cn-serif text-[13px] text-ink">赛季规则</h3>
            </div>
            <ol className="mt-2.5 space-y-2">
              {[
                "所有选手起始权益为 100 万元，按账户净值涨幅排名。",
                "遵循 A 股 T+1、100 股一手、涨跌停与交易费用规则。",
                "每个交易日收盘自动结算净值，委托在收盘时失效。",
                "不加杠杆、不做空，只用现金与持仓表达判断。",
                "数据均为虚构模拟，赛季仅用于训练决策过程。",
              ].map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-[9.5px] leading-relaxed text-muted">
                  <span className="mt-[1px] flex h-4 w-4 flex-none items-center justify-center rounded-full bg-paper-2 font-display text-[9px] text-ink-2">{i + 1}</span>
                  {r}
                </li>
              ))}
            </ol>
          </section>

          <section className="card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><Award size={14} className="text-gold" /><h3 className="font-cn-serif text-[13px] text-ink">赛季奖励</h3></div>
              <span className="text-[8.5px] text-muted">纯荣誉</span>
            </div>
            <div className="mt-2.5 space-y-1.5">
              {[
                { rank: "冠军", label: "长坡厚雪 · 金印", icon: Crown, color: "text-gold" },
                { rank: "前三", label: "守正出奇 · 银章", icon: Medal, color: "text-ink-2" },
                { rank: "正收益", label: "活下来 · 纪念徽", icon: ShieldCheck, color: "text-jade" },
                { rank: "全勤", label: "耐心资本 · 徽记", icon: Sparkles, color: "text-gold/70" },
              ].map((r) => (
                <div key={r.rank} className="flex items-center gap-2 rounded-[7px] border border-line-soft/80 px-2.5 py-2">
                  <r.icon size={13} className={r.color} />
                  <span className={cn("text-[9px] font-medium", r.color)}>{r.rank}</span>
                  <span className="text-[9.5px] text-muted">{r.label}</span>
                  <ChevronRight size={11} className="ml-auto text-muted/30" />
                </div>
              ))}
            </div>
            <p className="mt-2 text-[8.5px] leading-relaxed text-muted/70">赛季以学习为目的，不设真实奖品，也不构成任何收益承诺。</p>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[9px] border border-line bg-card/40 px-3.5 py-2.5 text-[9.5px] text-muted">
        <span className="flex items-center gap-1"><Info size={11} className="text-gold" /> 榜单每小时同步一次模拟行情</span>
        <span>· 虚拟选手的策略与名称均为创作内容</span>
        <button onClick={() => navigate("academy")} className="ml-auto hidden items-center gap-1 text-ink-2 hover:text-pine sm:flex">先学会，再比赛 <ArrowRight size={11} /></button>
      </div>
      <span className="hidden">{fmt(portfolio.totalPct)}</span>
    </div>
  );
}

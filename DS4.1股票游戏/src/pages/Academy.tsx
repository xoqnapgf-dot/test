import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock3,
  GraduationCap,
  Lock,
  Quote,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { useGame } from "../store";
import { useUi } from "../ui";
import { ProgressRing, SectionHead } from "../components/ui";
import { LESSONS } from "../data/content";
import { cn } from "../utils/cn";

const ACHIEVEMENTS = [
  { id: "a-first", title: "第一笔交易", body: "把判断变成行动", icon: Target },
  { id: "a-lesson", title: "价值学徒", body: "完成一堂投资课", icon: BookOpen },
  { id: "a-spread", title: "三足鼎立", body: "覆盖三个行业", icon: ShieldCheck },
  { id: "a-read", title: "情报猎手", body: "阅读六条情报", icon: Sparkles },
  { id: "a-calm", title: "稳健舵手", body: "健康度 78+", icon: Award },
  { id: "a-alpha", title: "超额收益", body: "跑赢同期指数", icon: ArrowRight },
  { id: "a-patient", title: "耐心持有", body: "持仓跨越三日", icon: Clock3 },
];

const RISK_GUIDE = {
  稳健: { icon: ShieldCheck, text: "以控制回撤为先。单票不超过 15%，行业不超过 30%，保留 20% 以上现金，优先关注现金流与股息。", tone: "text-down", bg: "bg-down-soft/50 border-down/20" },
  均衡: { icon: Target, text: "在成长与防御之间平衡。单票不超过 20%，行业不超过 35%，保留 10%–20% 现金，接受适度波动。", tone: "text-gold", bg: "bg-gold/[.06] border-gold/25" },
  进取: { icon: Sparkles, text: "承受更大波动换取弹性。单票仍建议不超过 25%，避免全部仓位押注同一主题，并为每次交易写下退出条件。", tone: "text-up", bg: "bg-up-soft/40 border-up/20" },
};

export function AcademyPage() {
  const { account, quotes, portfolio, completeLesson } = useGame();
  const { navigate } = useUi();
  const firstUnfinished = LESSONS.find((l) => !account.lessons.includes(l.id)) ?? LESSONS[0];
  const [activeId, setActiveId] = useState(firstUnfinished.id);
  const [answers, setAnswers] = useState<Record<string, Record<number, number>>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const active = LESSONS.find((l) => l.id === activeId) ?? LESSONS[0];
  const lessonAnswers = answers[active.id] ?? {};
  const allAnswered = active.quiz.every((_, i) => lessonAnswers[i] !== undefined);
  const isSubmitted = submitted[active.id] ?? false;
  const score = active.quiz.filter((q, i) => lessonAnswers[i] === q.answer).length;
  const guide = RISK_GUIDE[account.risk];
  const GuideIcon = guide.icon;
  const level = Math.floor(account.xp / 80) + 1;
  const xpInLevel = account.xp % 80;

  const positions = portfolio.positions;
  const missions = useMemo(
    () => [
      { id: "m1", title: "完成第一笔交易", done: account.trades.some((t) => t.side === "buy"), xp: 30, cta: "去行情", go: "market" },
      { id: "m2", title: "自选清单达到 6 只", done: account.watchlist.length >= 6, xp: 20, cta: "管理自选", go: "market" },
      { id: "m3", title: "阅读 3 条市场情报", done: account.readNews.length >= 3, xp: 15, cta: "读情报", go: "news" },
      { id: "m4", title: "完成一堂投资课", done: account.lessons.length >= 1, xp: 35, cta: "继续学习", go: "academy" },
      { id: "m5", title: "持有 3 家不同公司", done: positions.length >= 3, xp: 40, cta: "看持仓", go: "portfolio" },
      { id: "m6", title: "完成一次卖出并复盘", done: account.trades.some((t) => t.side === "sell"), xp: 25, cta: "看成交流水", go: "portfolio" },
    ],
    [account.trades, account.watchlist, account.readNews, account.lessons, positions.length]
  );
  const doneMissions = missions.filter((m) => m.done).length;
  const awarded = new Set(account.awarded);
  const holder = positions.reduce((best, p) => (p.quote.beta > (best?.quote.beta ?? 0) ? p : best), positions[0]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[9.5px] tracking-[0.22em] text-muted uppercase">
            <GraduationCap size={12} /> Academy / 投资学堂
          </div>
          <h1 className="mt-2 font-cn-serif text-[26px] leading-tight text-ink sm:text-[31px]">把运气，变成可以被解释的东西。</h1>
          <p className="mt-1.5 max-w-[580px] text-[11.5px] leading-relaxed text-muted">
            六堂基础课，不求让你立刻赚钱，只帮你少犯那些代价昂贵的错误。
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="chip !py-1.5"><span className="text-muted">课时</span><span className="num text-ink">{account.lessons.length}/6</span></div>
          <div className="chip !py-1.5"><span className="text-muted">阅历</span><span className="num text-gold">{account.xp}</span></div>
        </div>
      </div>

      <div className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-4">
          <ProgressRing value={(account.lessons.length / LESSONS.length) * 100} size={62} stroke={5} color="#a9853f">
            <span className="display-num text-[16px] text-ink">{Math.round((account.lessons.length / LESSONS.length) * 100)}%</span>
          </ProgressRing>
          <div>
            <div className="font-cn-serif text-[15px] text-ink">学习进度 · Lv.{level}</div>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-[3px] w-[140px] overflow-hidden rounded-full bg-line-soft sm:w-[220px]">
                <div className="h-full rounded-full bg-gold/80 transition-all" style={{ width: `${(xpInLevel / 80) * 100}%` }} />
              </div>
              <span className="num text-[9.5px] text-muted">下一级还需 {80 - xpInLevel}</span>
            </div>
            <div className="mt-1 text-[9.5px] text-muted">已解锁 {awarded.size}/7 枚勋章 · 阅读与测验均可获得阅历</div>
          </div>
        </div>
        <div className={cn("flex items-start gap-2 rounded-[9px] border p-3 text-[10px] leading-relaxed sm:max-w-[380px]", guide.bg)}>
          <GuideIcon size={14} className={cn("mt-0.5 flex-none", guide.tone)} />
          <div>
            <div className={cn("font-medium", guide.tone)}>{account.risk}型 · 仓位原则</div>
            <p className="mt-0.5 text-muted">{guide.text}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[280px_1fr]">
        {/* lesson navigator */}
        <div className="space-y-3">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line-soft px-3.5 py-3">
              <span className="font-cn-serif text-[13px] text-ink">课程目录</span>
              <span className="text-[9px] text-muted">{account.lessons.length}/{LESSONS.length} 完成</span>
            </div>
            <div className="p-2">
              {LESSONS.map((l) => {
                const done = account.lessons.includes(l.id);
                const selected = l.id === active.id;
                return (
                  <button
                    key={l.id}
                    onClick={() => setActiveId(l.id)}
                    className={cn(
                      "mb-1 flex w-full items-start gap-2.5 rounded-[8px] border px-2.5 py-2.5 text-left transition-colors last:mb-0",
                      selected ? "border-pine/20 bg-pine/[.045]" : "border-transparent hover:bg-paper/60"
                    )}
                  >
                    <span className={cn("mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full font-display text-[11px]", done ? "bg-down/15 text-down" : selected ? "bg-pine text-gold-2" : "bg-paper-2 text-muted")}>
                      {done ? <Check size={12} strokeWidth={2.5} /> : l.index}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-[11.5px] leading-snug", selected ? "text-ink" : "text-ink-2")}>{l.title}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[8.5px] text-muted">
                        {l.kicker} · {l.readTime} 分钟
                        {done ? <span className="text-down">· 已完成</span> : null}
                      </span>
                    </span>
                    <ChevronRight size={12} className={cn("mt-1 flex-none", selected ? "text-pine" : "text-muted/30")} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="relative h-[86px] overflow-hidden bg-pine">
              <img src="images/banner-mist.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-[center_60%] opacity-70" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a2a20]/85 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center gap-2 text-[9px] tracking-[0.18em] text-[#eadfc9]/80 uppercase">
                <Quote size={11} className="text-gold-2" /> A note to self
              </div>
            </div>
            <div className="p-4">
            <div className="flex items-center gap-2 text-[10.5px] font-medium text-ink"><Quote size={13} className="text-gold" /> 今日提醒</div>
            <p className="mt-1.5 font-cn-serif text-[12.5px] leading-[1.9] text-ink-2">
              研究创造观点，纪律保护本金。没有退出条件的买入，只是一次情绪表达。
            </p>
            <div className="mt-2.5 flex items-center gap-1.5 border-t border-line-soft pt-2.5 text-[9px] text-muted">
              <ShieldCheck size={11} className="text-jade" /> 课程内容为通识教育，不构成投资建议
            </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-medium text-ink">你的组合快照</span>
              <span className="num text-[9px] text-muted">{positions.length} 只持仓</span>
            </div>
            <div className="mt-2 space-y-1.5 text-[9.5px]">
              <div className="flex items-center justify-between"><span className="text-muted">现金比例</span><span className="num text-ink">{portfolio.nav ? ((portfolio.cash / portfolio.nav) * 100).toFixed(1) : "100.0"}%</span></div>
              <div className="flex items-center justify-between"><span className="text-muted">风险健康度</span><span className={cn("num", portfolio.riskScore >= 75 ? "text-down" : portfolio.riskScore >= 55 ? "text-gold" : "text-up")}>{portfolio.riskScore}/98</span></div>
              <div className="flex items-center justify-between"><span className="text-muted">最大持仓</span><span className="num text-ink">{portfolio.maxWeight.toFixed(1)}%</span></div>
              <div className="flex items-center justify-between"><span className="text-muted">Beta 最高</span><span className="num text-ink">{holder ? `${holder.name} ${holder.quote.beta.toFixed(2)}` : "—"}</span></div>
            </div>
            <button onClick={() => navigate("portfolio")} className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-[7px] border border-line py-1.5 text-[9.5px] text-ink-2 hover:bg-paper/60">
              查看组合诊断 <ArrowRight size={11} />
            </button>
          </div>
        </div>

        {/* article */}
        <article className="card overflow-hidden">
          <div className="relative border-b border-line-soft px-5 pb-4 pt-5 sm:px-7">
            <div className="absolute right-5 top-4 font-display text-[54px] italic leading-none text-line/60 sm:text-[72px]">{active.index}</div>
            <div className="relative flex items-center gap-2 text-[9px] tracking-[0.2em] text-gold uppercase">
              <span className="h-px w-6 bg-gold/50" /> {active.kicker} · Lesson {active.index}
            </div>
            <h2 className="relative mt-2 max-w-[560px] font-cn-serif text-[22px] leading-snug text-ink sm:text-[26px]">{active.title}</h2>
            <div className="relative mt-2 flex flex-wrap items-center gap-3 text-[9.5px] text-muted">
              <span className="flex items-center gap-1"><Clock3 size={11} /> {active.readTime} 分钟阅读</span>
              <span className="flex items-center gap-1"><BookOpen size={11} /> {active.sections.length} 个知识点</span>
              <span className="flex items-center gap-1"><Target size={11} /> {active.quiz.length} 道随堂测验</span>
              {account.lessons.includes(active.id) ? <span className="chip !py-0 !text-[8.5px] text-down"><CheckCircle2 size={10} /> 已完成</span> : null}
            </div>
            <div className="relative mt-4 rounded-[9px] border-l-2 border-gold bg-paper/50 px-3.5 py-2.5">
              <p className="font-cn-serif text-[12px] leading-[1.9] text-ink-2">{active.summary}</p>
            </div>
          </div>

          <div className="px-5 py-4 sm:px-7">
            {active.sections.map((s, i) => (
              <section key={s.heading} className="mb-5 last:mb-0">
                <h3 className="flex items-center gap-2 font-cn-serif text-[14px] text-ink">
                  <span className="font-display text-[13px] italic text-gold">{String(i + 1).padStart(2, "0")}</span>
                  {s.heading}
                </h3>
                <p className="mt-1.5 text-[11.5px] leading-[2] text-ink-2">{s.body}</p>
              </section>
            ))}

            <div className="rounded-[10px] border border-gold/20 bg-gold/[.045] p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.08em] text-gold"><Sparkles size={12} /> 本课要点</div>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-1">
                {active.takeaways.map((t) => (
                  <li key={t} className="flex items-start gap-2 text-[10.5px] leading-relaxed text-ink-2">
                    <CheckCircle2 size={12} className="mt-0.5 flex-none text-gold" /> {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* quiz */}
            <div className="mt-5 rounded-[10px] border border-line bg-paper/30 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GraduationCap size={14} className="text-gold" />
                  <span className="font-cn-serif text-[13px] text-ink">随堂测验</span>
                </div>
                {isSubmitted ? (
                  <span className={cn("chip !py-0.5 !text-[9px]", score === active.quiz.length ? "chip-down" : "chip-gold")}>
                    {score}/{active.quiz.length} 正确
                  </span>
                ) : (
                  <span className="text-[9px] text-muted">选择所有题目后提交</span>
                )}
              </div>
              <div className="mt-3 space-y-4">
                {active.quiz.map((q, qi) => {
                  const picked = lessonAnswers[qi];
                  return (
                    <div key={qi}>
                      <div className="flex items-start gap-2 text-[11.5px] leading-relaxed text-ink">
                        <span className="font-display text-[12px] italic text-gold">{String(qi + 1).padStart(2, "0")}</span>
                        {q.q}
                      </div>
                      <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                        {q.options.map((opt, oi) => {
                          const selected = picked === oi;
                          const correct = isSubmitted && oi === q.answer;
                          const wrong = isSubmitted && selected && oi !== q.answer;
                          return (
                            <button
                              key={oi}
                              onClick={() => {
                                if (isSubmitted) return;
                                setAnswers((prev) => ({ ...prev, [active.id]: { ...(prev[active.id] ?? {}), [qi]: oi } }));
                              }}
                              disabled={isSubmitted}
                              className={cn(
                                "flex items-start gap-2 rounded-[7px] border px-2.5 py-2 text-left text-[10.5px] leading-snug transition-colors",
                                correct
                                  ? "border-down/40 bg-down-soft/60 text-down"
                                  : wrong
                                    ? "border-up/40 bg-up-soft/60 text-up"
                                    : selected
                                      ? "border-pine/40 bg-pine/[.045] text-ink"
                                      : "border-line bg-card/40 text-ink-2 hover:border-pine/25"
                              )}
                            >
                              <span className={cn("mt-0.5 flex h-3.5 w-3.5 flex-none items-center justify-center rounded-full border", correct ? "border-down bg-down text-white" : wrong ? "border-up bg-up text-white" : selected ? "border-pine bg-pine text-gold-2" : "border-line")}>
                                {correct ? <Check size={8} strokeWidth={3} /> : wrong ? <Check size={8} strokeWidth={3} /> : selected ? <span className="h-1 w-1 rounded-full bg-gold-2" /> : null}
                              </span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {isSubmitted ? (
                        <div className="mt-1.5 flex items-start gap-1.5 rounded-[6px] bg-card px-2.5 py-1.5 text-[9.5px] leading-relaxed text-muted">
                          <CheckCircle2 size={11} className="mt-0.5 flex-none text-gold" /> {q.explain}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[9px] text-muted">测验用于巩固，不计入收益。</span>
                {!isSubmitted ? (
                  <button
                    onClick={() => {
                      if (!allAnswered) return;
                      setSubmitted((prev) => ({ ...prev, [active.id]: true }));
                      completeLesson(active.id);
                    }}
                    disabled={!allAnswered}
                    className="btn btn-primary btn-sm"
                  >
                    提交答案 <ArrowRight size={12} />
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, [active.id]: {} }));
                        setSubmitted((prev) => ({ ...prev, [active.id]: false }));
                      }}
                      className="btn btn-outline btn-sm"
                    >
                      再试一次
                    </button>
                    <button onClick={() => navigate("market")} className="btn btn-primary btn-sm">
                      把知识用于实践 <ArrowRight size={12} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </article>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <section className="card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <SectionHead kicker="Trophy room" title="成就与勋章" />
            <span className="text-[9.5px] text-muted">{awarded.size}/{ACHIEVEMENTS.length} 已解锁</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ACHIEVEMENTS.map((a) => {
              const got = awarded.has(a.id);
              const Icon = got ? a.icon : Lock;
              return (
                <div key={a.id} className={cn("relative flex items-center gap-2 rounded-[9px] border px-2.5 py-2.5", got ? "border-gold/25 bg-gold/[.055]" : "border-line bg-paper/25 opacity-65")}>
                  <span className={cn("flex h-7 w-7 flex-none items-center justify-center rounded-full border", got ? "border-gold/30 bg-gold/15 text-gold" : "border-line bg-paper text-muted/60")}>
                    <Icon size={13} />
                  </span>
                  <div className="min-w-0">
                    <div className={cn("truncate text-[10px]", got ? "text-ink" : "text-muted")}>{a.title}</div>
                    <div className="truncate text-[8px] text-muted">{got ? a.body : "尚未解锁"}</div>
                  </div>
                  {got ? <CheckCircle2 size={10} className="ml-auto flex-none text-gold" /> : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className="card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <SectionHead kicker="Today's practice" title="今日修炼" sub="完成动作，阅历会自动入账" />
            <span className="chip !py-0.5 !text-[9px]">{doneMissions}/{missions.length}</span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {missions.map((m) => (
              <div key={m.id} className={cn("flex items-center gap-2.5 rounded-[7px] border px-2.5 py-2", m.done ? "border-down/15 bg-down-soft/30" : "border-line/80")}>
                {m.done ? <CheckCircle2 size={14} className="flex-none text-down" /> : <Circle size={14} className="flex-none text-line" />}
                <span className={cn("flex-1 text-[10.5px]", m.done ? "text-muted line-through" : "text-ink")}>{m.title}</span>
                <span className="num text-[8.5px] text-gold">+{m.xp}</span>
                {!m.done ? (
                  <button onClick={() => navigate(m.go)} className="flex items-center gap-0.5 text-[8.5px] text-muted hover:text-pine">
                    {m.cta} <ArrowRight size={9} />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      </div>
      <span className="hidden">{quotes.length}</span>
    </div>
  );
}

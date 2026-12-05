import { useState } from "react";
import { ArrowRight, Check, Feather, LineChart, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { useGame } from "../store";
import { START_CAPITAL_OPTIONS } from "../data/stocks";
import type { RiskLevel } from "../lib/types";
import { cn } from "../utils/cn";
import { fmtMoney } from "../lib/market";

const RISKS: { id: RiskLevel; title: string; en: string; body: string; cash: string; icon: typeof ShieldCheck }[] = [
  {
    id: "稳健",
    title: "稳健 · 守正",
    en: "Steady",
    body: "先控制回撤，再追求复利。偏好低估值、现金流稳定的公司。",
    cash: "建议现金 ≥ 25%",
    icon: ShieldCheck,
  },
  {
    id: "均衡",
    title: "均衡 · 取舍",
    en: "Balanced",
    body: "在成长与防御之间寻找平衡，接受适度波动，重视组合结构。",
    cash: "建议现金 10%–20%",
    icon: LineChart,
  },
  {
    id: "进取",
    title: "进取 · 逐浪",
    en: "Bold",
    body: "愿意承担更大波动，寻找高弹性机会，但必须写好退出条件。",
    cash: "保留 5% 以上现金",
    icon: Sparkles,
  },
];

export function Onboarding() {
  const { start } = useGame();
  const [name, setName] = useState("林见山");
  const [risk, setRisk] = useState<RiskLevel>("均衡");
  const [capital, setCapital] = useState(1000000);
  const [step, setStep] = useState(0);

  return (
    <div className="min-h-[100dvh] bg-paper lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      {/* Visual side */}
      <aside className="relative min-h-[300px] overflow-hidden bg-pine sm:min-h-[380px] lg:min-h-[100dvh]">
        <img
          src="images/hero-ink.jpg"
          alt="水墨山海，晨光与潮汐"
          className="absolute inset-0 h-full w-full object-cover object-[center_62%] opacity-80 hero-photo"
          style={{ mixBlendMode: "luminosity" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-pine/45 via-pine/60 to-pine/95" />
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_78%_28%,rgba(204,177,117,0.16),transparent_60%)]" />
        <div className="relative z-10 flex h-full min-h-[300px] flex-col justify-between p-6 sm:min-h-[380px] sm:p-9 lg:min-h-[100dvh] lg:p-12">
          <div className="flex items-center gap-3 text-[#f2ead7]">
            <span className="flex h-9 w-9 items-center justify-center rounded-[7px] border border-gold-2/60 font-cn-serif text-[19px] leading-none text-gold-2">
              苍
            </span>
            <div className="leading-none">
              <div className="font-cn-serif text-[17px] tracking-[0.18em]">苍梧</div>
              <div className="mt-1.5 font-display text-[10px] tracking-[0.26em] text-[#d8cba9]/70">CANGWU · PAPER MARKET</div>
            </div>
            <span className="ml-auto hidden rounded-full border border-white/15 px-3 py-1 text-[9.5px] tracking-[0.18em] text-[#efe6d0]/70 sm:block">
              EST. 2026
            </span>
          </div>

          <div className="my-6 max-w-[460px] sm:my-8 lg:my-0">
            <div className="mb-4 hidden items-center gap-2 text-[10px] tracking-[0.26em] text-gold-2/90 sm:mb-5 sm:flex">
              <span className="h-px w-8 bg-gold-2/50" /> 一场关于判断力的练习
            </div>
            <h1 className="font-cn-serif text-[30px] leading-[1.26] text-[#f6f0e2] sm:text-[44px]">
              在潮汐里，
              <br />
              练习自己的判断。
            </h1>
            <p className="mt-3 max-w-[390px] font-display text-[17px] italic leading-snug text-[#e5d8bd]/85 sm:mt-4 sm:text-[22px]">
              Trade with clarity, not with noise.
            </p>
            <div className="mt-3 inline-flex max-w-full items-start gap-2 rounded-[7px] border border-gold-2/20 bg-black/15 px-2.5 py-1.5 text-[9.5px] leading-relaxed text-[#efe6d0]/65">
              <LockKeyhole size={11} className="mt-0.5 flex-none text-gold-2/80" />
              全部公司与行情均为虚构 · 不接入真实市场 · 不涉及真实资金
            </div>
            <p className="mt-4 hidden max-w-[380px] text-[12px] leading-[1.9] text-[#e8e0cd]/65 sm:block">
              一个完整还原 A 股规则的模拟交易场：T+1、涨跌停、真实费率、限价委托与每日结算。
              不追逐短期刺激，只训练你如何形成、记录并复盘自己的判断。
            </p>
          </div>

          <div className="hidden gap-6 border-t border-white/10 pt-5 text-[#ece4d2] lg:flex">
            <div>
              <div className="display-num text-[25px] text-gold-2">15</div>
              <div className="mt-0.5 text-[9.5px] tracking-[0.16em] text-[#e1d8c4]/50">虚构标的 / STOCKS</div>
            </div>
            <div className="h-10 w-px self-center bg-white/10" />
            <div>
              <div className="display-num text-[25px] text-gold-2">6</div>
              <div className="mt-0.5 text-[9.5px] tracking-[0.16em] text-[#e1d8c4]/50">投资课程 / LESSONS</div>
            </div>
            <div className="h-10 w-px self-center bg-white/10" />
            <div>
              <div className="display-num text-[25px] text-gold-2">Δ</div>
              <div className="mt-0.5 text-[9.5px] tracking-[0.16em] text-[#e1d8c4]/50">真实规则 / RULES</div>
            </div>
            <div className="ml-auto self-center text-right font-cn-serif text-[11px] leading-relaxed text-[#e4dbc7]/45">
              知止而后有定
              <br />
              定而后能静
            </div>
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="relative flex min-h-[100dvh] flex-col bg-[#faf7ef]">
        <div className="flex items-center justify-between border-b border-line-soft px-6 py-4 sm:px-10">
          <span className="text-[10px] tracking-[0.22em] text-muted uppercase">Account Opening / 开户</span>
          <span className="flex items-center gap-1.5 text-[10.5px] text-muted">
            <LockKeyhole size={12} /> 仅存于本机浏览器
          </span>
        </div>

        <div className="flex flex-1 items-center px-6 py-8 sm:px-10 lg:px-14">
          <div className="mx-auto w-full max-w-[470px] animate-rise">
            {step === 0 ? (
              <>
                <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] text-gold">
                  <span className="h-px w-6 bg-gold/60" /> STEP 01 · 认识你
                </div>
                <h2 className="mt-3 font-cn-serif text-[27px] leading-snug text-ink">为你的模拟账户，定一个基调。</h2>
                <p className="mt-2 text-[12px] leading-relaxed text-muted">
                  没有标准答案。风险偏好只用于组合诊断，不会限制任何交易。
                </p>

                <div className="mt-7">
                  <label htmlFor="investor-name" className="mb-2 block text-[10.5px] tracking-[0.14em] text-ink-2">
                    你的称呼
                  </label>
                  <input
                    id="investor-name"
                    value={name}
                    maxLength={12}
                    onChange={(e) => setName(e.target.value)}
                    className="field !py-3 !text-[15px] !font-cn-serif tracking-wide"
                    placeholder="例如：林见山"
                  />
                </div>

                <div className="mt-6">
                  <div className="mb-2 text-[10.5px] tracking-[0.14em] text-ink-2">投资性格</div>
                  <div className="space-y-2">
                    {RISKS.map((r) => {
                      const Icon = r.icon;
                      const active = risk === r.id;
                      return (
                        <button
                          key={r.id}
                          onClick={() => setRisk(r.id)}
                          className={cn(
                            "group flex w-full items-start gap-3 rounded-[11px] border px-3.5 py-3 text-left transition-all",
                            active
                              ? "border-pine/40 bg-card-solid shadow-[0_8px_24px_-22px_rgba(13,47,37,.8)]"
                              : "border-line bg-card/40 hover:border-line hover:bg-card-solid"
                          )}
                          aria-pressed={active}
                        >
                          <span
                            className={cn(
                              "mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full border",
                              active ? "border-pine bg-pine text-gold-2" : "border-line text-muted"
                            )}
                          >
                            <Icon size={14} strokeWidth={1.7} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline gap-2">
                              <span className="font-cn-serif text-[13.5px] text-ink">{r.title}</span>
                              <span className="font-display text-[11px] italic text-muted/70">{r.en}</span>
                              {active ? <Check size={13} className="ml-auto text-pine" /> : null}
                            </span>
                            <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">{r.body}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2 text-[10.5px] text-muted/80">
                    {RISKS.find((r) => r.id === risk)?.cash} · 可在账户设置中调整
                  </div>
                </div>

                <button onClick={() => setStep(1)} className="btn btn-primary mt-7 w-full !py-3 !text-[13px]">
                  下一步 · 配置初始资金 <ArrowRight size={15} />
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setStep(0)} className="link-arrow mb-5">
                  ← 返回上一步
                </button>
                <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] text-gold">
                  <span className="h-px w-6 bg-gold/60" /> STEP 02 · 起点
                </div>
                <h2 className="mt-3 font-cn-serif text-[27px] leading-snug text-ink">选择你的第一笔本金。</h2>
                <p className="mt-2 text-[12px] leading-relaxed text-muted">
                  资金量会改变仓位管理的手感，但不会改变市场规则。之后可以随时重置。
                </p>

                <div className="mt-6 space-y-2">
                  {START_CAPITAL_OPTIONS.map((c) => {
                    const active = capital === c.value;
                    return (
                      <button
                        key={c.value}
                        onClick={() => setCapital(c.value)}
                        className={cn(
                          "flex w-full items-center justify-between gap-4 rounded-[11px] border px-4 py-3.5 text-left transition-all",
                          active ? "border-pine/40 bg-card-solid shadow-sm" : "border-line bg-card/40 hover:bg-card-solid"
                        )}
                        aria-pressed={active}
                      >
                        <span>
                          <span className="flex items-baseline gap-2">
                            <span className="display-num text-[24px] text-ink">{c.label}</span>
                            <span className="text-[11px] text-muted">人民币</span>
                            <span className={cn("chip !py-0.5 !text-[9.5px]", active ? "chip-pine" : "chip-gold")}>{c.risk}</span>
                          </span>
                          <span className="mt-1 block text-[11px] text-muted">{c.desc}</span>
                        </span>
                        <span
                          className={cn(
                            "flex h-4 w-4 flex-none items-center justify-center rounded-full border",
                            active ? "border-pine bg-pine text-[#f8f3e6]" : "border-line"
                          )}
                        >
                          {active ? <Check size={10} strokeWidth={3} /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-[11px] border border-line bg-paper/60 p-3.5">
                  <div className="flex items-center gap-2 text-[11px] font-medium text-ink-2">
                    <Feather size={13} className="text-gold" /> 开户摘要
                  </div>
                  <dl className="mt-2.5 grid grid-cols-2 gap-y-2 text-[11px]">
                    <dt className="text-muted">投资人</dt>
                    <dd className="text-right text-ink font-cn-serif">{name.trim() || "未署名投资者"}</dd>
                    <dt className="text-muted">风险基调</dt>
                    <dd className="text-right text-ink">{risk}型</dd>
                    <dt className="text-muted">初始权益</dt>
                    <dd className="text-right display-num text-[14px] text-ink">{fmtMoney(capital, 0)}</dd>
                    <dt className="text-muted">交易规则</dt>
                    <dd className="text-right text-ink">A 股模拟 · T+1</dd>
                  </dl>
                </div>

                <button
                  onClick={() => start(name, risk, capital)}
                  className="btn btn-primary mt-6 w-full !py-3.5 !text-[13px]"
                >
                  开立账户，进入交易台 <ArrowRight size={15} />
                </button>

                <p className="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-muted/80">
                  <ShieldCheck size={12} className="mt-0.5 flex-none text-jade" />
                  本产品为纯模拟投资游戏，不涉及真实资金。所有公司、代码、行情与财务数据均为虚构创作，不构成任何投资建议。
                </p>
              </>
            )}
          </div>
        </div>

        <div className="border-t border-line-soft px-6 py-3.5 text-[9.5px] tracking-[0.06em] text-muted/70 sm:px-10">
          苍梧模拟交易所 · 虚构行情 · 不涉及真实资金 · v1.5.0
        </div>
      </main>
    </div>
  );
}

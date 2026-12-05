import { useState } from "react";
import { AlertTriangle, CalendarDays, MapPinned, ShieldCheck, Users2 } from "lucide-react";
import { crew, locations, marketing, productionPhases } from "@/data/content";
import { risks } from "@/data/budget";
import { Reveal, SectionHeader } from "./ui";
import { cn } from "@/utils/cn";

type Tab = "plan" | "locations" | "crew" | "risk";

const tabs: { id: Tab; label: string; en: string }[] = [
  { id: "plan", label: "38个月排期", en: "SCHEDULE" },
  { id: "locations", label: "基地与返税", en: "LOCATIONS" },
  { id: "crew", label: "梦之队", en: "CREW" },
  { id: "risk", label: "风险登记", en: "RISKS" },
];

export function Production() {
  const [tab, setTab] = useState<Tab>("plan");

  return (
    <section id="production" className="section section-alt">
      <div className="shell">
        <Reveal>
          <SectionHeader
            index="06"
            kicker="THE PRODUCTION / 制作"
            title={
              <>
                <span className="line">38个月：</span>
                <span className="line">钱买时间，<em>不买魔法。</em></span>
              </>
            }
            lead={
              <>
                <p>
                  钱可以同时开四组摄影机、提前18个月建资产、锁定供应商产能；但它不能让9,240个镜头的艺术迭代低于18个月，也不能让演员不累、飓风不来。
                  这份排期把“加速”拆成可执行的并行工程，而不是一句“赶一赶”。
                </p>
                <p className="mt-3 mono text-[var(--gilt)]">248 SHOOT DAYS · 4 UNITS · 3 STATES · 7 STAGES</p>
              </>
            }
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="grid grid-cols-2 gap-x-5 gap-y-5 border-y border-[var(--line)] py-6 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ["38", "月 / 从绿灯到S2终集"],
              ["248", "拍摄日 / 含2个主机组"],
              ["62", "实体主要布景"],
              ["14", "实体生物/装置"],
              ["4", "国家/地区取景"],
              ["9,240", "视效镜头"],
            ].map(([value, label]) => (
              <div key={label}>
                <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">{value}</div>
                <div className="metric-label">{label}</div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {tabs.map((t) => (
              <button key={t.id} type="button" className={cn("pill", tab === t.id && "active")} onClick={() => setTab(t.id)}>
                {t.label} <span className="ml-1 opacity-50">{t.en}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-7" aria-live="polite">
          {tab === "plan" && (
            <div>
              <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                <Reveal className="lg:col-span-8">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <div className="mono text-[var(--red)]">FAST-TRACK SCHEDULE / 双季连拍</div>
                      <h3 className="mt-2 font-serif text-[1.5rem] font-semibold tracking-[-0.02em]">同步开发，错峰拍摄，统一视效管线。</h3>
                    </div>
                    <span className="tag tag-gold">STANDARD 48–54 MO → 38 MO</span>
                  </div>
                  <div className="gantt-wrap mt-4">
                    <div className="gantt">
                      <div className="gantt-head">
                        <span />
                        {[0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36].map((month) => (
                          <span key={month}>M{month}</span>
                        ))}
                      </div>
                      {productionPhases.map((phase) => {
                        const left = Math.min(100, (phase.start / 38) * 100);
                        const width = Math.min(100 - left, ((phase.end - phase.start) / 38) * 100);
                        return (
                          <div className="gantt-row" key={phase.name}>
                            <div className="gantt-label">{phase.name}</div>
                            <div className="gantt-track">
                              <div
                                className={cn("gantt-bar", phase.cls)}
                                style={{ marginLeft: `${left}%`, width: `${width}%` }}
                                title={`${phase.name} · M${phase.start}–M${phase.end}`}
                              >
                                {phase.name}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 mono text-[var(--muted)]">
                    <span className="flex items-center gap-2"><span className="h-2 w-4 border border-[rgba(199,167,110,.45)] bg-[rgba(199,167,110,.28)]" />开发/筹备</span>
                    <span className="flex items-center gap-2"><span className="h-2 w-4 border border-[rgba(196,75,51,.5)] bg-[rgba(196,75,51,.2)]" />主体拍摄/上线</span>
                    <span className="flex items-center gap-2"><span className="h-2 w-4 border border-[rgba(167,183,164,.4)] bg-[rgba(167,183,164,.14)]" />视效/后期</span>
                  </div>
                  <p className="mt-3 text-[10px] leading-[1.85] text-[var(--muted)]">
                    排期从权利与融资完成、正式绿灯起算。S1拍摄116天/24周，S2拍摄132天/27周；期间保留6个天气备用日与2周演员病假缓冲。上线时间为目标窗口，最终以平台排播与视效交付为准。
                  </p>
                </Reveal>

                <Reveal className="lg:col-span-4" delay={50}>
                  <div className="border border-[rgba(199,167,110,.3)] bg-[rgba(199,167,110,.045)] p-5">
                    <div className="mono text-[var(--gilt)]">THE SPEED PREMIUM / 加速溢价</div>
                    <p className="mt-3 text-[11px] leading-[1.95] text-[var(--bone-dim)]">
                      38个月比常规路线快10–16个月，但需要额外约 {`$62M`}：多机组、并行摄影棚、供应商预留产能、演员窗口锁定、后期加班与国际运输。预算中已计入，不另追加。
                    </p>
                    <ul className="mt-3 beat-list">
                      <li>4个拍摄单元同时运转：Main / Splinter / Underwater / VFX Plate。</li>
                      <li>灯光、摄影与美术在S1拍摄前完成S2布景的40%。</li>
                      <li>所有视效资产在主体拍摄前6个月锁定首版。</li>
                      <li>不做24小时连轴转：安全与工会规则优先，速度来自并行，不来自透支。</li>
                    </ul>
                  </div>
                  <div className="mt-4 border border-[var(--line)] p-5">
                    <div className="mono text-[var(--muted)]">RELEASE / 发行窗口</div>
                    <div className="mt-3 space-y-3">
                      <div className="flex items-baseline justify-between border-b border-[var(--line-soft)] pb-2">
                        <span className="font-serif text-[13px]">S1 全季上线</span>
                        <span className="font-mono text-[10px] text-[var(--gilt)]">M30</span>
                      </div>
                      <div className="flex items-baseline justify-between border-b border-[var(--line-soft)] pb-2">
                        <span className="font-serif text-[13px]">S2 全季上线</span>
                        <span className="font-mono text-[10px] text-[var(--gilt)]">M38</span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="font-serif text-[13px]">限定影院事件场</span>
                        <span className="font-mono text-[10px] text-[var(--gilt)]">S1E01 / S2E08</span>
                      </div>
                    </div>
                    <div className="mt-5 space-y-3">
                      {marketing.map((phase) => (
                        <div key={phase.phase}>
                          <div className="mono text-[var(--red)]">{phase.phase}</div>
                          <p className="mt-1 text-[10px] leading-[1.8] text-[var(--bone-dim)]">{phase.action}</p>
                          <p className="mt-1 text-[9px] leading-[1.7] text-[var(--muted)]">{phase.focus}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              </div>

              <Reveal delay={40}>
                <div className="mt-8 flex flex-col gap-4 border border-[rgba(167,183,164,.3)] bg-[rgba(167,183,164,.035)] p-5 sm:flex-row sm:items-center">
                  <ShieldCheck size={19} className="shrink-0 text-[var(--celadon)]" />
                  <p className="text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                    <span className="font-medium text-[var(--bone)]">不使用 AI 成片视频 / 不替代演员表演。</span>
                    正式制作中，AI 只用于剧本与预算分析、翻译、进度预测、概念探索、previz 草稿与素材检索；所有最终镜头由实拍、实体特效和经审片的视效艺术家完成。数字替身只用于安全特技、经同意的修补与不可实拍的水下镜头。
                  </p>
                </div>
              </Reveal>
            </div>
          )}

          {tab === "locations" && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {locations.map((loc, i) => (
                <Reveal key={loc.city} delay={i * 35}>
                  <article className="card card-pad h-full">
                    <div className="flex items-start gap-3">
                      <MapPinned size={15} className="mt-1 shrink-0 text-[var(--gilt)]" />
                      <div>
                        <div className="mono text-[var(--muted)]">{loc.role}</div>
                        <h3 className="mt-1.5 font-serif text-[17px] text-[var(--bone)]">{loc.city}</h3>
                      </div>
                    </div>
                    <p className="mt-3 text-[11px] leading-[1.9] text-[var(--bone-dim)]">{loc.use}</p>
                    <p className="mt-3 border-t border-[var(--line-soft)] pt-2.5 text-[10px] leading-[1.8] text-[var(--muted)]">
                      <span className="text-[var(--gilt)]">返税/激励：</span>{loc.incentive}
                    </p>
                  </article>
                </Reveal>
              ))}
              <Reveal className="md:col-span-2 lg:col-span-1" delay={120}>
                <div className="greenlight h-full p-5">
                  <div className="mono text-[var(--gilt)]">TAX INCENTIVE NOTE</div>
                  <div className="mt-3 font-display text-[2.8rem] leading-none">−$162M</div>
                  <div className="metric-label">基准返税 / 不计入制作现金流</div>
                  <p className="mt-3 text-[10px] leading-[1.9] text-[var(--bone-dim)]">
                    Georgia 的30%可转让抵免是主要来源，NY 30%抵免为第二来源；Florida无州级激励，因此不为返税牺牲真实性。合理区间$120M–$205M，按85–92折兑现。
                  </p>
                </div>
              </Reveal>
            </div>
          )}

          {tab === "crew" && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {crew.map((member, i) => (
                <Reveal key={member.role} delay={i * 28}>
                  <article className="card card-pad h-full">
                    <div className="mono text-[var(--red)]">{String(i + 1).padStart(2, "0")} / DEPT</div>
                    <div className="mono mt-2 text-[var(--muted)]">{member.role}</div>
                    <h3 className="mt-1.5 font-serif text-[18px] text-[var(--bone)]">{member.name}</h3>
                    <div className="latin text-[13px] italic text-[var(--gilt)]">{member.en}</div>
                    <p className="mt-3 border-t border-[var(--line-soft)] pt-2.5 text-[10px] leading-[1.9] text-[var(--bone-dim)]">{member.note}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          )}

          {tab === "risk" && (
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <AlertTriangle size={14} className="text-[var(--red)]" />
                <p className="text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                  风险不是“如果”，而是“什么时候”。所有高风险项均配置预算池、替代方案与负责人；下表为绿灯前必须签署的八项。
                </p>
              </div>
              <div className="border-t border-[var(--line)]">
                {risks.map((risk) => (
                  <div className="risk-row" key={risk.name}>
                    <div className="flex items-baseline gap-2">
                      <span className={cn("risk-level", risk.kind)}>● {risk.level}</span>
                      <span className="risk-name">{risk.name}</span>
                    </div>
                    <div className="mono text-[var(--muted)]">RESERVE / IN BUDGET</div>
                    <p className="risk-mit">{risk.mitigation}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <div className="border border-[var(--line)] p-4">
                  <CalendarDays size={14} className="text-[var(--gilt)]" />
                  <p className="mt-2 font-serif text-[14px]">天气备用</p>
                  <p className="mt-1 text-[10px] leading-[1.8] text-[var(--bone-dim)]">佛州外景避开6–10月飓风季；6个备用拍摄日，$8M气象保险。</p>
                </div>
                <div className="border border-[var(--line)] p-4">
                  <Users2 size={14} className="text-[var(--gilt)]" />
                  <p className="mt-2 font-serif text-[14px]">演员保障</p>
                  <p className="mt-1 text-[10px] leading-[1.8] text-[var(--bone-dim)]">双季窗口协议、替身排练、亲密协调员、心理支持与未成年演员工时合规。</p>
                </div>
                <div className="border border-[var(--line)] p-4">
                  <ShieldCheck size={14} className="text-[var(--gilt)]" />
                  <p className="mt-2 font-serif text-[14px]">内容合规</p>
                  <p className="mt-1 text-[10px] leading-[1.8] text-[var(--bone-dim)]">TV-MA/L16；宗教敏感度测试；中国大陆发行需另行剪审与补拍，不在本预算内。</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

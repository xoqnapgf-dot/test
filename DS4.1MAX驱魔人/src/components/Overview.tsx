import { ArrowUpRight, Check, Printer } from "lucide-react";
import { headline } from "@/data/budget";
import { Reveal, SectionHeader, ArrowLink, m, b } from "./ui";

export function Overview({ onSummary }: { onSummary: () => void }) {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="decision" className="section section-alt">
      <div className="shell">
        <Reveal>
          <SectionHeader
            index="01"
            kicker="THE DECISION / 决策摘要"
            title={
              <>
                <span className="line">先给结论：</span>
                <span className="line">这不是一部<em>“省钱也能拍”</em>的剧。</span>
              </>
            }
            lead={
              <>
                <p>
                  原著 13 章、152,653 字，十四起超自然事件，一条从墓园通向天堂与地狱的完整主线。
                  我们选择<strong className="font-medium text-[var(--bone)]">两季 16 集、双季连拍</strong>，不拍电影三部曲、不删案件、不用 AI 视频替代成片。
                </p>
                <p className="mt-3">
                  以此为约束，人类现行工业体系的上限是：
                  <span className="mono ml-1 text-[var(--gilt)]">$1.395B</span> 全口径，
                  38 个月交付，17 小时 00 分成片。
                </p>
              </>
            }
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <div className="greenlight h-full">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <div className="mono text-[var(--gilt)]">GREENLIGHT RECOMMENDATION</div>
                  <h3 className="mt-3 font-serif text-[clamp(1.5rem,3vw,2.2rem)] font-semibold leading-tight tracking-[-0.03em]">
                    双季连拍 · 人类天花板方案
                  </h3>
                  <p className="mt-2 text-[12px] leading-[1.9] text-[var(--bone-dim)]">
                    以“不删大情节”为前提，把每一分钱花在能被镜头看见的地方：演员、实景、实体生物、视效密度、时间。
                  </p>
                </div>
                <div className="stamp hidden shrink-0 sm:grid">
                  双季
                  <br />
                  连拍
                  <br />
                  2026
                </div>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[rgba(199,167,110,.22)] pt-6 sm:grid-cols-4">
                <div>
                  <div className="font-display text-[2.4rem] leading-none tracking-[-0.04em]">{b(headline.gross)}</div>
                  <div className="metric-label">全口径 / ALL-IN</div>
                </div>
                <div>
                  <div className="font-display text-[2.4rem] leading-none tracking-[-0.04em]">17<span className="text-[0.45em]">h</span>00</div>
                  <div className="metric-label">成片 / RUNTIME</div>
                </div>
                <div>
                  <div className="font-display text-[2.4rem] leading-none tracking-[-0.04em]">38<span className="text-[0.45em]">mo</span></div>
                  <div className="metric-label">周期 / FAST TRACK</div>
                </div>
                <div>
                  <div className="font-display text-[2.4rem] leading-none tracking-[-0.04em]">96.4<span className="text-[0.45em]">%</span></div>
                  <div className="metric-label">关键节点保留率</div>
                </div>
              </div>

              <dl className="mt-6 border-t border-[rgba(199,167,110,.22)] pt-3">
                <div className="kv-row">
                  <dt>制作成本 / 含10%应急金</dt>
                  <dd>{m(headline.production, 0)}</dd>
                </div>
                <div className="kv-row">
                  <dt>全球发行与宣发</dt>
                  <dd>{m(headline.marketing, 0)}</dd>
                </div>
                <div className="kv-row">
                  <dt>预估税费返还 / 独立现金流</dt>
                  <dd className="text-celadon">−{m(162, 0)}</dd>
                </div>
                <div className="kv-row">
                  <dt>净成本基准 / 不含返税波动</dt>
                  <dd>{m(headline.net, 0)}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <button type="button" className="btn btn-primary" onClick={() => go("budget")}>
                  拆开完整成本 <ArrowUpRight size={13} />
                </button>
                <button type="button" className="btn btn-ghost" onClick={onSummary}>
                  <Printer size={12} /> 打印摘要
                </button>
              </div>
              <p className="mono mt-4 text-[7px] leading-[1.9] text-[var(--muted)]">
                * 金额为2026年美元估算；返税未计入制作预算；演员/导演为未签约意向。详细假设见附录。
              </p>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={100}>
            <div className="flex h-full flex-col">
              <p className="quote-block text-[var(--bone)]">
                “他们以为自己在驱魔。
                <br />
                其实是在学着，如何
                <br />
                在无法证明的世界里，做个好人。”
              </p>
              <div className="mt-3 mono text-[var(--muted)]">THE THESIS — 本剧的真正类型不是恐怖</div>

              <div className="mt-8">
                {[
                  ["01", "故事资产", "一个极少见的组合：华语留学生视角、美国南方哥特、天使—恶魔神学、损友喜剧。四件事同时在一部剧里成立。"],
                  ["02", "观众入口", "恐怖提供“每周事件”，喜剧提供“追剧黏性”，天使/恶魔主线提供“季终必须看”。既有类型快感，也有二创空间。"],
                  ["03", "视觉壁垒", "9,240 个视效镜头不是炫技，而是把“不可见的信仰”变成可拍摄的物质：羽翼有重量，天堂有温度，恶魔有礼貌。"],
                  ["04", "成本判断", "把钱投在能看见的差异：实景教堂、实体镜手、水下棚、A-list表演。超过约$1.5B后边际收益骤降，因此不建议继续加码。"],
                ].map(([no, title, body]) => (
                  <div className="principle" key={no}>
                    <div className="no">{no}</div>
                    <div>
                      <div className="font-serif text-[15px] font-medium text-[var(--bone)]">{title}</div>
                      <p className="mt-1 text-[11px] leading-[1.9] text-[var(--bone-dim)]">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={140}>
          <div className="summary-grid mt-8">
            <div>
              <div className="mono text-[var(--muted)]">DIRECT PRODUCTION</div>
              <div className="metric-value mt-2">{m(headline.direct, 0)}</div>
              <p className="metric-note">17大科目；不含10%应急金、宣发与返税。</p>
            </div>
            <div>
              <div className="mono text-[var(--muted)]">PER EPISODE / ALL-IN</div>
              <div className="metric-value mt-2">${headline.perEpisodeAllIn.toFixed(1)}M</div>
              <p className="metric-note">制作全成本均摊；单集直接制作 ${headline.perEpisodeDirect.toFixed(1)}M。</p>
            </div>
            <div>
              <div className="mono text-[var(--muted)]">VFX / TOTAL SHOTS</div>
              <div className="metric-value mt-2">9,240</div>
              <p className="metric-note">全片约13,600个镜头，视效占68%；平均$30.3k/镜头。</p>
            </div>
            <div>
              <div className="mono text-[var(--muted)]">INCENTIVE / EST.</div>
              <div className="metric-value mt-2">−{m(162, 0)}</div>
              <p className="metric-note">基准估算，合理区间$120M–$205M；不计入制作现金流。</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={180}>
          <div className="mt-8 flex flex-col justify-between gap-5 border border-[var(--line)] bg-white/[0.015] px-5 py-5 sm:flex-row sm:items-center sm:px-7">
            <div className="flex gap-3">
              <Check size={15} className="mt-1 shrink-0 text-[var(--celadon)]" />
              <div>
                <div className="text-[13px] font-medium text-[var(--bone)]">AI 的使用边界已写进制作手册</div>
                <p className="mt-1 max-w-3xl text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                  成片零 AI 生成视频、零 AI 换脸、零 AI 配音；AI 只用于剧本分析、排期、概念探索、预演草稿、翻译与资料检索。所有最终画面由演员、实景、实体特效与视效艺术家完成。
                </p>
              </div>
            </div>
            <ArrowLink onClick={() => go("production")} className="shrink-0">
              查看制作规则
            </ArrowLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

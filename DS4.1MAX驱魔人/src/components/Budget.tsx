import { useState } from "react";
import { ArrowUpRight, Check, Copy, Layers, Printer } from "lucide-react";
import {
  ALL_IN_GROSS,
  ALL_IN_NET,
  BUDGET_CONTINGENCY,
  BUDGET_PRODUCTION,
  BUDGET_TOTAL_DIRECT,
  EPISODES,
  INCENTIVE_BASE,
  MARKETING,
  RUNTIME_MINUTES,
  VFX_SHOTS,
  benchmarks,
  budgetRows,
  headline,
  tiers,
  tierTotals,
  vfxOversight,
  vfxRows,
  vfxTotalFromRows,
  vendorSplit,
} from "@/data/budget";
import { episodes, episodeRuntimeSum, episodeVfxSum } from "@/data/episodes";
import { Reveal, SectionHeader, m, b, pct, usd } from "./ui";
import { cn } from "@/utils/cn";

type View = "overview" | "vfx" | "episodes" | "benchmarks";

const views: { id: View; label: string; en: string }[] = [
  { id: "overview", label: "总预算", en: "OVERVIEW" },
  { id: "vfx", label: "视效拆解", en: "VFX" },
  { id: "episodes", label: "分集成本", en: "EPISODES" },
  { id: "benchmarks", label: "行业对标", en: "BENCHMARKS" },
];

const groups = [
  { name: "视觉特效", pct: (280 / BUDGET_TOTAL_DIRECT) * 100, color: "#c44b33", value: 280 },
  { name: "演员", pct: (130 / BUDGET_TOTAL_DIRECT) * 100, color: "#c7a76e", value: 130 },
  { name: "实体奇观（搭建/特技/棚拍/虚拟）", pct: (297 / BUDGET_TOTAL_DIRECT) * 100, color: "#a7b7a4", value: 297 },
  { name: "主创与开发", pct: (92 / BUDGET_TOTAL_DIRECT) * 100, color: "#61766b", value: 92 },
  { name: "制作执行与保障", pct: (301 / BUDGET_TOTAL_DIRECT) * 100, color: "#464a40", value: 301 },
];

const biggestRows = [...budgetRows].sort((a, b) => b.s1 + b.s2 - (a.s1 + a.s2)).slice(0, 10);

export function Budget({ onSummary }: { onSummary: () => void }) {
  const [view, setView] = useState<View>("overview");
  const [tierId, setTierId] = useState("ceiling");
  const [copied, setCopied] = useState(false);
  const tier = tiers.find((t) => t.id === tierId)!;

  const copy = async () => {
    const text = [
      "《留美怪谈》影视化企划 · 预算摘要",
      `格式：2季 ${EPISODES} 集 / 成片 ${headline.runtime}`,
      `直接制作：${m(BUDGET_TOTAL_DIRECT, 0)}`,
      `10%应急金：${m(BUDGET_CONTINGENCY, 1)}`,
      `制作成本：${m(BUDGET_PRODUCTION, 1)}`,
      `全球宣发：${m(MARKETING, 0)}`,
      `全口径：${m(ALL_IN_GROSS, 1)} / ${b(ALL_IN_GROSS)}`,
      `返税基准：−${m(INCENTIVE_BASE, 0)}；净成本：${m(ALL_IN_NET, 1)}`,
      `单集全成本均摊：${m(ALL_IN_GROSS / EPISODES, 1)}`,
      `视效：${VFX_SHOTS.toLocaleString("en-US")} 镜头 / ${m(280, 0)}`,
      `周期：38个月（双季连拍加速）`,
      "注：2026美元估算；返税不计入制作现金流；演员/导演未签约。",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      onSummary();
    }
  };

  const donut = groups
    .map((g, i) => {
      const start = groups.slice(0, i).reduce((s, x) => s + x.pct, 0);
      return `${g.color} ${start.toFixed(2)}% ${(start + g.pct).toFixed(2)}%`;
    })
    .join(", ");

  return (
    <section id="budget" className="section section-ink3">
      <div className="shell">
        <Reveal>
          <SectionHeader
            index="05"
            kicker="THE MONEY / 成本模型"
            title={
              <>
                <span className="line">钱不是花在“贵”，</span>
                <span className="line">是花在<em>无法替代。</em></span>
              </>
            }
            lead={
              <>
                <p>
                  我们以 17 个科目拆解到单集、分钟和单个视效镜头。每一项都能回答同一个问题：如果削减它，观众会在哪个画面里察觉？
                  答案是：演员的脸、实景的湿度、羽翼的重量，和每一次剪辑的选择。
                </p>
                <p className="mt-3 mono text-[var(--gilt)]">ALL FIGURES IN 2026 USD · ESTIMATE, NOT A QUOTE</p>
              </>
            }
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 border-y border-[var(--line)] py-6 md:grid-cols-4 xl:grid-cols-6">
            <div>
              <div className="metric-value">{b(ALL_IN_GROSS)}</div>
              <div className="metric-label">全口径 / ALL-IN</div>
              <p className="metric-note">制作 + 宣发；未扣返税。</p>
            </div>
            <div>
              <div className="metric-value">{m(BUDGET_PRODUCTION, 0)}</div>
              <div className="metric-label">制作成本 / 含应急金</div>
              <p className="metric-note">直接制作 {m(BUDGET_TOTAL_DIRECT, 0)} + 10% 预备金。</p>
            </div>
            <div>
              <div className="metric-value">${headline.perEpisodeAllIn.toFixed(1)}M</div>
              <div className="metric-label">单集全成本均摊</div>
              <p className="metric-note">直接 {m(headline.perEpisodeDirect, 1)} / 集。</p>
            </div>
            <div>
              <div className="metric-value">${headline.perMinuteDirect.toFixed(3)}M</div>
              <div className="metric-label">每分钟直接制作</div>
              <p className="metric-note">全口径 ${headline.perMinuteAllIn.toFixed(3)}M / min。</p>
            </div>
            <div>
              <div className="metric-value">9,240</div>
              <div className="metric-label">视效镜头 / SHOTS</div>
              <p className="metric-note">{m(280, 0)}，$30.3k/镜头加权平均。</p>
            </div>
            <div>
              <div className="metric-value">−{m(INCENTIVE_BASE, 0)}</div>
              <div className="metric-label">返税基准 / 非预算</div>
              <p className="metric-note">净成本基准 {m(ALL_IN_NET, 0)}。</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-10">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="mono text-[var(--red)]">THREE EXECUTION TIERS</div>
                <h3 className="mt-2 font-serif text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold tracking-[-0.03em]">
                  同一条故事线，三种工业解法。
                </h3>
              </div>
              <span className="mono text-[var(--muted)]">点击方案，查看全成本对比</span>
            </div>
            <div className="grid gap-3 lg:grid-cols-3">
              {tiers.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setTierId(t.id)}
                  className={cn("tier-card", tierId === t.id && "on")}
                >
                  {"recommended" in t && t.recommended ? (
                    <span className="rec tag tag-gold">推荐</span>
                  ) : null}
                  <div className="mono text-[var(--muted)]">{t.en.toUpperCase()}</div>
                  <div className="mt-2 flex items-baseline justify-between gap-3">
                    <span className="font-serif text-[18px] font-medium text-[var(--bone)]">{t.name}</span>
                    <span className="font-display text-[1.75rem] leading-none text-[var(--gilt)]">{b(tierTotals(t).gross)}</span>
                  </div>
                  <p className="mt-3 text-[10px] leading-[1.8] text-[var(--bone-dim)]">{t.profile}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--line-soft)] pt-2.5 font-mono text-[8px] text-[var(--muted)]">
                    <span>DIRECT {m(t.direct)}</span>
                    <span>{t.vfxShots.toLocaleString("en-US")} VFX</span>
                    <span>{t.months} MO</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-col justify-between gap-4 border border-[rgba(199,167,110,.3)] bg-[rgba(199,167,110,.045)] px-4 py-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <span className="mono text-[var(--gilt)]">{tier.name} / 已选</span>
                <span className="font-mono text-[10px] text-[var(--bone-dim)]">全口径 {m(tierTotals(tier).gross, 1)}</span>
                <span className="font-mono text-[10px] text-[var(--bone-dim)]">净额 {m(tierTotals(tier).net, 1)}</span>
                <span className="font-mono text-[10px] text-[var(--bone-dim)]">单集 {m(tierTotals(tier).gross / EPISODES, 1)}</span>
              </div>
              <p className="max-w-2xl text-[10px] leading-[1.8] text-[var(--muted)]">{tier.tradeoff}</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={90}>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-3">
            <div className="pill-tabs">
              {views.map((v) => (
                <button key={v.id} type="button" className={cn("pill", view === v.id && "active")} onClick={() => setView(v.id)}>
                  {v.label} <span className="ml-1 opacity-50">{v.en}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={copy} className="btn btn-ghost !py-2.5">
                {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "已复制" : "复制摘要"}
              </button>
              <button type="button" onClick={onSummary} className="btn btn-ghost !py-2.5" aria-label="打印预算摘要">
                <Printer size={12} />
              </button>
            </div>
          </div>
        </Reveal>

        {view === "overview" && (
          <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:gap-10" aria-live="polite">
            <Reveal className="lg:col-span-5">
              <div className="card p-5 sm:p-6">
                <div className="mono text-[var(--muted)]">COST COMPOSITION / 直接制作 {m(BUDGET_TOTAL_DIRECT)}</div>
                <div className="mt-6 flex flex-col items-center gap-7 sm:flex-row lg:flex-col xl:flex-row">
                  <div className="donut" style={{ background: `conic-gradient(${donut})` }} aria-label="预算分组图">
                    <div className="donut-center">
                      <div className="font-display text-[2.1rem] leading-none text-[var(--bone)]">$1.10<span className="text-[0.5em]">B</span></div>
                      <div className="mono mt-1 text-[7px] text-[var(--muted)]">DIRECT PRODUCTION</div>
                    </div>
                  </div>
                  <div className="w-full min-w-0 flex-1">
                    {groups.map((g) => (
                      <div key={g.name} className="flex items-center justify-between gap-3 border-b border-[var(--line-soft)] py-2 last:border-0">
                        <span className="flex min-w-0 items-center text-[10px] text-[var(--bone-dim)]">
                          <span className="legend-dot shrink-0" style={{ background: g.color }} />
                          <span className="truncate">{g.name}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[9px] text-[var(--bone)]">{g.pct.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--line)] pt-4">
                  <div>
                    <div className="mono text-[var(--muted)]">CONTINGENCY / 10%</div>
                    <div className="mt-1 font-mono text-[12px] text-[var(--bone)]">{m(BUDGET_CONTINGENCY, 1)}</div>
                  </div>
                  <div>
                    <div className="mono text-[var(--muted)]">P&A / 两季</div>
                    <div className="mt-1 font-mono text-[12px] text-[var(--bone)]">{m(MARKETING, 0)}</div>
                  </div>
                </div>
              </div>
              <div className="mt-4 border border-[var(--line)] p-4">
                <div className="mono mb-2 text-[var(--gilt)]">MARGINAL RETURN / 边际收益</div>
                <p className="text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                  超过 {b(1500)} 后，继续加钱的边际画面收益快速下降。真正还能显著提升成片的是：锁定演员档期、提前建资产、把视效迭代时间从18个月拉到24个月。因此本企划在 {b(ALL_IN_GROSS)} 处停止加码，把剩余资源换成时间。
                </p>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-7" delay={50}>
              <div className="mb-3 flex items-center justify-between">
                <span className="mono text-[var(--muted)]">TOP COST LINES / 最大十项（两季合计）</span>
                <span className="mono text-[var(--muted)]">USD M</span>
              </div>
              <div className="budget-bars">
                {biggestRows.map((row) => {
                  const value = row.s1 + row.s2;
                  return (
                    <div className="budget-row" key={row.id} title={row.note}>
                      <div className="budget-name">{row.name}</div>
                      <div className="budget-track">
                        <div className="budget-fill" style={{ width: `${(value / 280) * 100}%` }} />
                      </div>
                      <div className="budget-val">{m(value)}</div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-[10px] leading-[1.8] text-[var(--muted)]">
                悬停每一项可查看用途；完整17科目见下表。视觉特效与演员并非“越大越好”，它们与实景搭建、拍摄天数之间存在替代关系。
              </p>
            </Reveal>
          </div>
        )}

        {view === "overview" && (
          <Reveal delay={60}>
            <div className="mt-10">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <div className="mono text-[var(--red)]">LINE-ITEM BUDGET / 17 CATEGORIES</div>
                  <h3 className="mt-2 font-serif text-[1.5rem] font-semibold tracking-[-0.02em]">每一笔钱，都有部门签名。</h3>
                </div>
                <span className="mono text-[var(--muted)]">不含 10% 应急金 / 不含宣发</span>
              </div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>科目</th>
                      <th className="num">S1</th>
                      <th className="num">S2</th>
                      <th className="num">合计</th>
                      <th className="num">占比</th>
                      <th>资金用途 / 为什么必须花</th>
                    </tr>
                  </thead>
                  <tbody>
                    {budgetRows.map((row) => {
                      const total = row.s1 + row.s2;
                      return (
                        <tr key={row.id}>
                          <td>
                            <div className="table-title">{row.name}</div>
                            <div className="mono mt-0.5 text-[7px] text-[var(--muted)]">{row.en}</div>
                          </td>
                          <td className="num">{m(row.s1)}</td>
                          <td className="num">{m(row.s2)}</td>
                          <td className="num text-[var(--bone)]">{m(total)}</td>
                          <td className="num">{pct((total / BUDGET_TOTAL_DIRECT) * 100)}</td>
                          <td className="max-w-[280px] text-[10px] leading-[1.7] text-[var(--muted)]">{row.note}</td>
                        </tr>
                      );
                    })}
                    <tr>
                      <td className="table-title">直接制作合计</td>
                      <td className="num">{m(500)}</td>
                      <td className="num">{m(600)}</td>
                      <td className="num text-[var(--gilt)]">{m(BUDGET_TOTAL_DIRECT)}</td>
                      <td className="num">100%</td>
                      <td className="text-[10px] text-[var(--muted)]">17科目均已完成方法论校验；未包含全球宣发与应急金。</td>
                    </tr>
                    <tr>
                      <td className="table-title">加10%应急预备金</td>
                      <td className="num">—</td>
                      <td className="num">—</td>
                      <td className="num text-[var(--gilt)]">{m(BUDGET_PRODUCTION)}</td>
                      <td className="num">—</td>
                      <td className="text-[10px] text-[var(--muted)]">行业与完片担保常见底线；并未实际支出，需在制片账户中冻结。</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>
        )}

        {view === "vfx" && (
          <div className="mt-7" aria-live="polite">
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
              <Reveal className="lg:col-span-7">
                <div className="mono text-[var(--red)]">9,240 SHOTS / $280M</div>
                <h3 className="mt-2 font-serif text-[clamp(1.4rem,2.6vw,2rem)] font-semibold tracking-[-0.03em]">
                  视效不是“后期加一点雾”。
                </h3>
                <div className="mt-4 table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>层级</th>
                        <th className="num">镜头数</th>
                        <th className="num">加权单价</th>
                        <th className="num">小计</th>
                        <th>典型镜头</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vfxRows.map((row) => (
                        <tr key={row.name}>
                          <td className="table-title">{row.name}</td>
                          <td className="num">{row.count.toLocaleString("en-US")}</td>
                          <td className="num">{usd(row.unit)}</td>
                          <td className="num text-[var(--bone)]">{m((row.count * row.unit) / 1_000_000, 1)}</td>
                          <td className="max-w-[280px] text-[10px] leading-[1.7] text-[var(--muted)]">{row.note}</td>
                        </tr>
                      ))}
                      <tr>
                        <td className="table-title">监制 / 资产 / R&D</td>
                        <td className="num">—</td>
                        <td className="num">—</td>
                        <td className="num text-[var(--bone)]">{m(vfxOversight, 2)}</td>
                        <td className="text-[10px] text-[var(--muted)]">统一资产规范、羽翼模拟研发、色彩管理与跨公司数据管线。</td>
                      </tr>
                      <tr>
                        <td className="table-title">合计</td>
                        <td className="num">{VFX_SHOTS.toLocaleString("en-US")}</td>
                        <td className="num">$30.3k</td>
                        <td className="num text-[var(--gilt)]">{m(280)}</td>
                        <td className="text-[10px] text-[var(--muted)]">约占全片总镜头的68%；实景锚点优先，数字镜头服务于真实感。</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-[10px] leading-[1.8] text-[var(--muted)]">
                  校验：分层镜头数 × 单价 = {m(vfxTotalFromRows, 2)}；加监制/资产/研发 {m(vfxOversight, 2)} = {m(vfxTotalFromRows + vfxOversight, 2)}。公开行业报价区间见附录；正式预算须以分镜与供应商投标为准。
                </p>
              </Reveal>

              <Reveal className="lg:col-span-5" delay={60}>
                <div className="border border-[var(--line)] bg-white/[0.012] p-5">
                  <div className="mono text-[var(--gilt)]">VENDOR ALLOCATION / 产能分工</div>
                  <p className="mt-2 text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                    7家主力公司 + 备用产能，不把所有蛋放在一个篮子里。每个镜头都有唯一生产编号与物理参考板。
                  </p>
                  <div className="mt-5 space-y-3">
                    {vendorSplit.map((v) => (
                      <div key={v.name}>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-[var(--bone-dim)]">{v.name}</span>
                          <span className="font-mono text-[var(--bone)]">{v.share}% <span className="text-[var(--muted)]">/ {m((280 * v.share) / 100, 1)}</span></span>
                        </div>
                        <div className="mt-1.5 h-1.5 bg-white/[0.05]">
                          <div className="h-full" style={{ width: `${v.share * 3.2}%`, background: v.color }} />
                        </div>
                        <div className="mt-1 text-[8px] leading-[1.6] text-[var(--muted)]">{v.work}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>

            <Reveal delay={40}>
              <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["天堂 / 九重天", "$46M", "12分钟 · 天座、坠落、天使群像；使用实体光阵 + 数字延展，拒绝“云海过场”。"],
                  ["东河 / 双生对决", "$38M", "9分钟 · 水下光壁、灵魂之焰、数字羽翼；演员真实潜水 + ILM 水体解算。"],
                  ["恶魔教堂 / 火与壁画", "$18M", "实体教堂 + 火焰/壁画数字延伸；每次火灾都有物理参考。"],
                  ["港口 / 黑色龙卷风", "$24M", "新奥尔良入海口、失踪的船与集装箱；实景+大尺度环境扩展。"],
                ].map(([title, cost, desc]) => (
                  <div className="card card-pad" key={title}>
                    <div className="mono text-[var(--muted)]">FLAGSHIP SEQUENCE</div>
                    <h4 className="mt-2 font-serif text-[16px] text-[var(--bone)]">{title}</h4>
                    <div className="mt-1 font-display text-[1.8rem] text-[var(--gilt)]">{cost}</div>
                    <p className="mt-2 text-[10px] leading-[1.8] text-[var(--bone-dim)]">{desc}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10px] leading-[1.8] text-[var(--muted)]">
                * 上述为“从总视效预算中切出的工作包”，非额外追加金额。
              </p>
            </Reveal>
          </div>
        )}

        {view === "episodes" && (
          <div className="mt-7" aria-live="polite">
            <Reveal>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <div className="mono text-[var(--red)]">COST PER EPISODE / 含税点未计</div>
                  <h3 className="mt-2 font-serif text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold tracking-[-0.03em]">每一集都是一部小电影。</h3>
                </div>
                <div className="flex gap-2">
                  <span className="tag tag-gold">S1 {m(500)}</span>
                  <span className="tag tag-gold">S2 {m(600)}</span>
                  <span className="tag">{EPISODES} EP</span>
                </div>
              </div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>集</th>
                      <th>标题</th>
                      <th>原著</th>
                      <th className="num">时长</th>
                      <th className="num">直接预算</th>
                      <th className="num">$ / 分钟</th>
                      <th className="num">视效镜头</th>
                      <th className="num">镜头 / 分钟</th>
                    </tr>
                  </thead>
                  <tbody>
                    {episodes.map((ep) => (
                      <tr key={ep.code}>
                        <td className="num text-[var(--red)]">{ep.code}</td>
                        <td>
                          <div className="table-title">{ep.title}</div>
                          <div className="table-sub">{ep.en}</div>
                        </td>
                        <td className="text-[10px]">{ep.source}</td>
                        <td className="num">{ep.runtime}′</td>
                        <td className="num text-[var(--bone)]">{m(ep.budget)}</td>
                        <td className="num">${((ep.budget / ep.runtime) * 1000).toFixed(0)}k</td>
                        <td className="num">{ep.vfx}</td>
                        <td className="num">{(ep.vfx / ep.runtime).toFixed(1)}</td>
                      </tr>
                    ))}
                    <tr>
                      <td className="table-title" colSpan={3}>两季合计 / 直接制作</td>
                      <td className="num text-[var(--gilt)]">{episodeRuntimeSum}′</td>
                      <td className="num text-[var(--gilt)]">{m(BUDGET_TOTAL_DIRECT)}</td>
                      <td className="num">${((BUDGET_TOTAL_DIRECT / RUNTIME_MINUTES) * 1000).toFixed(0)}k</td>
                      <td className="num text-[var(--gilt)]">{episodeVfxSum.toLocaleString("en-US")}</td>
                      <td className="num">9.1</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="border border-[var(--line)] p-4">
                  <div className="metric-label">单集最贵</div>
                  <div className="mt-1 font-serif text-[15px]">S2E04《天堂》</div>
                  <div className="mono mt-1 text-[var(--gilt)]">$88M / 780 VFX</div>
                </div>
                <div className="border border-[var(--line)] p-4">
                  <div className="metric-label">单集最低</div>
                  <div className="mt-1 font-serif text-[15px]">S1E01《初渡重洋》</div>
                  <div className="mono mt-1 text-[var(--gilt)]">$54M / 480 VFX</div>
                </div>
                <div className="border border-[var(--line)] p-4">
                  <div className="metric-label">平均镜头长度</div>
                  <div className="mt-1 font-serif text-[15px]">4.5 秒</div>
                  <div className="mono mt-1 text-[var(--gilt)]">约13,600个总镜头</div>
                </div>
                <div className="border border-[var(--line)] p-4">
                  <div className="metric-label">制作/集均</div>
                  <div className="mt-1 font-serif text-[15px]">${headline.perEpisodeDirect.toFixed(2)}M</div>
                  <div className="mono mt-1 text-[var(--gilt)]">含10%应急金 ${(BUDGET_PRODUCTION / EPISODES).toFixed(2)}M</div>
                </div>
              </div>
            </Reveal>
          </div>
        )}

        {view === "benchmarks" && (
          <div className="mt-7" aria-live="polite">
            <Reveal>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {benchmarks.map((bench) => (
                  <div className="card card-pad" key={bench.title}>
                    <div className="mono text-[var(--muted)]">PUBLIC BENCHMARK</div>
                    <h3 className="mt-2 font-serif text-[16px] text-[var(--bone)]">{bench.title}</h3>
                    <div className="mt-1 font-display text-[1.75rem] leading-none text-[var(--gilt)]">{bench.figure}</div>
                    <p className="mt-3 text-[10px] leading-[1.8] text-[var(--bone-dim)]">{bench.detail}</p>
                    <p className="mt-3 border-t border-[var(--line-soft)] pt-2 text-[10px] leading-[1.8] text-[var(--muted)]">{bench.relevance}</p>
                  </div>
                ))}

                <div className="card card-pad !border-[rgba(199,167,110,.42)] bg-[rgba(199,167,110,.05)]">
                  <div className="mono text-[var(--gilt)]">THIS PROJECT / 推荐方案</div>
                  <h3 className="mt-2 font-serif text-[16px] text-[var(--bone)]">《留美怪谈》两季</h3>
                  <div className="mt-1 font-display text-[1.75rem] leading-none text-[var(--bone)]">$1.10B / 1,020min</div>
                  <p className="mt-3 text-[10px] leading-[1.8] text-[var(--bone-dim)]">
                    直接制作$1.082M/分钟，与《沙丘2》同量级；但总时长为854分钟以上的多线叙事，视效镜头数为其4.3倍。
                  </p>
                  <p className="mt-3 border-t border-[var(--line-soft)] pt-2 text-[10px] leading-[1.8] text-[var(--muted)]">
                    单集$68.75M高于公开剧集纪录，但本项目的演员密度、实景数量与视效镜头数也远高于常规旗舰剧。
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-6 border border-[var(--line)] p-5 lg:grid-cols-2">
                <div>
                  <div className="mono text-[var(--gilt)]">WHAT EXTRA $100M BUYS</div>
                  <ul className="mt-3 beat-list">
                    <li>约1,200个英雄级镜头，或把全部视效迭代延长4–6个月。</li>
                    <li>多一位全球A-list主演与完整的安全/差旅体系。</li>
                    <li>再多一座可焚烧的实体教堂，或一套真实的港口水槽。</li>
                  </ul>
                </div>
                <div>
                  <div className="mono text-[var(--red)]">WHAT IT DOES NOT BUY</div>
                  <ul className="mt-3 beat-list">
                    <li>不能让观众多爱角色一分钟；那是剧本、表演和剪辑的工作。</li>
                    <li>不能把9,240个镜头的艺术判断外包给算力；越贵越需要人来决定“不做什么”。</li>
                    <li>不能消除档期、天气、宗教敏感和版权风险；这些只能靠准备与谈判。</li>
                  </ul>
                </div>
              </div>
              <div className="mt-4 flex flex-col justify-between gap-3 border border-[var(--line)] bg-white/[0.015] px-4 py-3 sm:flex-row sm:items-center">
                <span className="text-[10px] leading-[1.8] text-[var(--bone-dim)]">
                  完整数据、链接与未核实项，见页面底部「附录 / 方法论」。电影级旗舰与精品旗舰的数字为同一剧本下的降本方案，不减少剧情节点。
                </span>
                <button type="button" className="btn btn-ghost shrink-0 !py-2.5" onClick={onSummary}>
                  导出预算摘要 <ArrowUpRight size={12} />
                </button>
              </div>
            </Reveal>
          </div>
        )}

        <Reveal delay={40}>
          <div className="mt-8 flex items-start gap-3 border-l border-[var(--gilt)] bg-white/[0.018] px-4 py-3.5">
            <Layers size={13} className="mt-1 shrink-0 text-[var(--gilt)]" />
            <p className="text-[10px] leading-[1.9] text-[var(--bone-dim)]">
              <span className="text-[var(--bone)]">核算口径：</span>
              所有金额按 2026 年美元估算；制作成本不含全球宣发、长期融资利息与中国大陆合规补拍；返税为独立估算，未计入制作现金流。预算不是供应商报价，正式绿灯前须完成三方比价、完片担保尽调与税务核定。
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

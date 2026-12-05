import { useState } from "react";
import {
  disprovenClaims,
  finalVerdict,
  growthStages,
  metrics,
  scaleSteps,
  versionNotes,
} from "../data/content";
import { cn } from "../utils/cn";
import { matchesFilter, useEvidenceFilter } from "../lib/context";
import { ImageBanner } from "../components/enhance";
import { Icon } from "../components/Icon";
import {
  ArrowLink,
  ConfidenceBadge,
  Divider,
  Eyebrow,
  InfoNote,
  JumpTag,
  PageHeader,
  SectionHeading,
  Tag,
} from "../components/ui";
import { OrbitSeal, VerdictStamp } from "../components/visuals";
import { PowerScale } from "../components/loreArt";

function ExponentDesk() {
  const [domain, setDomain] = useState<"dust" | "yuan">("dust");
  const [exponent, setExponent] = useState(3);
  const value = Math.pow(10, exponent);

  return (
    <div className="surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Eyebrow noRule>CONVERSION DESK</Eyebrow>
          <h3 className="mt-1.5 text-[16px] text-parchment">只做已确认倍率的换算</h3>
        </div>
        <div className="flex border border-line p-0.5">
          <button
            onClick={() => { setDomain("dust"); setExponent(3); }}
            className={cn("px-2.5 py-1 text-[9.5px] transition-colors", domain === "dust" ? "bg-gold/12 text-gold-2" : "text-faint hover:text-parchment-3")}
          >
            微尘 → 中千
          </button>
          <button
            onClick={() => { setDomain("yuan"); setExponent(1); }}
            className={cn("px-2.5 py-1 text-[9.5px] transition-colors", domain === "yuan" ? "bg-gold/12 text-gold-2" : "text-faint hover:text-parchment-3")}
          >
            天元 → 上限
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {(domain === "dust"
          ? [
              { name: "微尘", power: "10⁰", active: exponent === 0 },
              { name: "小千", power: "10³", active: exponent === 3 },
              { name: "中千", power: "10⁶", active: exponent === 6 },
            ]
          : [
              { name: "一元", power: "10⁰", active: exponent === 0 },
              { name: "亿元", power: "10⁸", active: exponent >= 8 },
              { name: "天界", power: "质变", active: false },
            ]
        ).map((item) => (
          <div
            key={item.name}
            className={cn(
              "border px-2 py-2.5 text-center transition-colors",
              item.active ? "border-gold/50 bg-gold/[0.08]" : "border-line bg-ink-850/40"
            )}
          >
            <p className={cn("text-[11px]", item.active ? "text-parchment" : "text-parchment-3")}>{item.name}</p>
            <p className="mt-1 text-[9px] text-gold/65">{item.power}</p>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[10px] text-faint">指数 n</p>
          <p className="numeral text-[34px] leading-none text-gold-2">10<sup className="text-[15px]">{exponent}</sup></p>
        </div>
        <input
          type="range"
          min={0}
          max={domain === "dust" ? 6 : 8}
          value={exponent}
          onChange={(event) => setExponent(Number(event.target.value))}
          className="lore-range mt-4"
          aria-label="调整倍率指数"
        />
        <div className="mt-2 flex justify-between text-[8.5px] text-faint">
          <span>10⁰</span>
          <span>{domain === "dust" ? "10³ 小千" : "10⁸ 上限"}</span>
        </div>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        {domain === "dust" ? (
          <p className="text-[11.5px] leading-[1.9] text-parchment-3">
            当前换算 = <span className="text-parchment">{value.toLocaleString("en-US")}</span> 个微尘世界。
            {exponent === 0 && " 这是世界阶梯的基本单位。"}
            {exponent === 3 && " 恰好等于 1 个小千世界。"}
            {exponent === 6 && " 恰好等于 1 个中千世界；再往上是不可由数量推出的大千断层。"}
            {exponent > 0 && exponent < 6 && " 位于小千到中千的倍数区间内。"}
          </p>
        ) : (
          <p className="text-[11.5px] leading-[1.9] text-parchment-3">
            当前 = <span className="text-parchment">{10 ** exponent}</span> 元 = 同样数量的大千世界。
            {exponent >= 8 ? " 已达天元上限，但仍未跨入天界。" : " 仍在天元内部；天界不是再乘出来的。"}
          </p>
        )}
        <p className="mt-2 text-[9px] leading-[1.7] text-faint">本工具只在底本已确认的倍率区间内换算，不延伸到没有依据的层级。</p>
      </div>
    </div>
  );
}

export function PowerPage({ query: _query }: { query: Record<string, string> }) {
  const { mode, setMode } = useEvidenceFilter();
  const [scaleId, setScaleId] = useState("tianyuan");
  const activeScale = scaleSteps.find((step) => step.id === scaleId) ?? scaleSteps[0];
  const visibleMetrics = metrics.filter((metric) => matchesFilter(metric.confidence, mode));
  return (
    <div className="pb-16">
      <div className="page-wrap">
        <PageHeader
          art="images/human-realm.jpg"
          seal="判"
          index="05"
          en="POWER & VERDICT"
          title="战力判定"
          description="战力不是形容词比赛。这里把可量化数据点、主角成长曲线、终局五步推演，以及已经被证伪的“无限盒子”并列。结论不讨好任何人，包括主角。"
          meta={
            <>
              <JumpTag href="#/power?section=steps" tone="cinnabar">古尘沙：不可计算扩张率</JumpTag>
              <JumpTag href="#/power?section=steps">终局五步推演</JumpTag>
              <JumpTag href="#/power?section=metrics" tone="jade">11 个量化数据点</JumpTag>
              <JumpTag href="#/power?section=falsified" tone="slate">已证伪表格</JumpTag>
            </>
          }
          aside={
            <div className="w-full max-w-[300px]">
              <ExponentDesk />
            </div>
          }
        />
      </div>

      {/* VERDICT HERO */}
      <div className="page-wrap">
        <section className="py-10 md:py-14">
          <div className="relative grid overflow-hidden border border-cinnabar/25 bg-gradient-to-br from-[#1b1712]/90 via-ink-900 to-ink-900 p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:p-10">
            <div className="pointer-events-none absolute inset-0 grid-lines opacity-25" />
            <div className="relative z-10">
              <div className="flex flex-wrap items-center gap-2.5">
                <Eyebrow className="!text-cinnabar-2/85">FINAL VERDICT</Eyebrow>
                <ConfidenceBadge value="disputed" />
                <Tag tone="cinnabar">状态未必稳定</Tag>
              </div>
              <h2 className="mt-4 display-title text-[30px] leading-[1.3] text-parchment sm:text-[40px]">
                {finalVerdict.title}
              </h2>
              <p className="mt-2 text-[12px] leading-[1.8] text-cinnabar-2/90">{finalVerdict.subtitle}</p>
              <p className="mt-5 max-w-2xl text-[12.5px] leading-[1.95] text-parchment-3">{finalVerdict.summary}</p>
              <div className="mt-6 grid max-w-lg grid-cols-3 gap-2">
                {[
                  ["论外 / 真ℵ₀", "未触及"],
                  ["扩张率", "不可计算"],
                  ["反噬风险", "未解决"],
                ].map(([label, value]) => (
                  <div key={label} className="border border-line bg-ink-950/35 p-2.5">
                    <p className="text-[8.5px] tracking-[0.04em] text-faint">{label}</p>
                    <p className="mt-1 text-[11px] text-parchment-2">{value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#/power?section=steps" className="btn-primary">读终局五步 <Icon name="arrow-right" size={13} /></a>
                <a href="#/sources?tab=contradictions" className="btn-ghost">相关异文 <Icon name="alert" size={13} /></a>
              </div>
            </div>
            <div className="pointer-events-none relative hidden items-center justify-center lg:flex">
              <div className="absolute h-64 w-64 rounded-full bg-cinnabar/[0.05] blur-3xl" />
              <OrbitSeal className="w-[290px] opacity-60" />
              <div className="absolute">
                <VerdictStamp />
              </div>
            </div>
          </div>
          <InfoNote value="disputed" title="这不是“主角黑”" className="mt-4">
            如果这里对主角网开一面，前面逐条打掉“无龙心法产生无限能量”“无限盒子表”的工作就失去统一标准。
            古尘沙的强，恰恰要由他自己给出的定义方式反推：他仍在等待能击败自己的人。
          </InfoNote>
        </section>

        {/* SCALE */}
        <section id="scale" className="scroll-mt-24 border-t border-line py-10 md:py-14">
          <SectionHeading
            index="05 / 0"
            en="MAGNITUDE LADDER"
            title="量级尺：从凡人到“永远无敌”"
            description="把散落各处的境界放进同一条视觉轴上，只为看清哪里是数量累积、哪里是真正的质变。轴上的高度不代表倍率，任何两段之间都不能按像素换算。"
            action={<JumpTag href="#/power?section=metrics" tone="jade">看已量化数据 →</JumpTag>}
          />
          <div className="surface p-5 sm:p-6">
            <PowerScale steps={scaleSteps} activeId={scaleId} onSelect={setScaleId} />
            <div className="mt-5 grid gap-4 border-t border-line pt-4 md:grid-cols-[1fr_auto] md:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] text-parchment">{activeScale.label}</span>
                  <Tag tone={activeScale.confidence === "disputed" ? "cinnabar" : "gold"}>{activeScale.zone}</Tag>
                  <ConfidenceBadge value={activeScale.confidence} compact />
                </div>
                <p className="mt-2 max-w-2xl text-[11.5px] leading-[1.95] text-parchment-3">{activeScale.note}</p>
              </div>
              <div className="flex items-center gap-3 border border-line bg-ink-850/45 px-4 py-3">
                <span className="micro-label !text-[8px]">KEY MARKER</span>
                <span className="numeral text-[13px] text-gold-2">{activeScale.marker}</span>
              </div>
            </div>
          </div>
        </section>

        {/* FIVE STEPS */}
        <section id="steps" className="scroll-mt-24 border-t border-line py-10 md:py-14">
          <SectionHeading
            index="05 / A"
            en="FIVE REASONING STEPS"
            title="终局评级的五步推演"
            description="先排除什么，再确认什么，最后保留哪一条无法收束的风险。顺序不能颠倒，否则很容易把“文本很多”误当成“量级无限”。"
            action={<Tag tone="gold">底本 §6.1.1</Tag>}
          />
          <div className="grid gap-4 lg:grid-cols-[0.68fr_1.32fr] lg:items-start">
            <div className="surface sticky top-[96px] hidden p-5 lg:block">
              <div className="flex items-center justify-between">
                <Eyebrow noRule>VERDICT CARD</Eyebrow>
                <SealText />
              </div>
              <p className="mt-3 display-title text-[25px] leading-[1.5] text-parchment">广义无限区级</p>
              <p className="text-[14px] text-gold-2">不可计算扩张率</p>
              <div className="mt-4 flex items-center gap-3 border-y border-line py-3">
                <span className="numeral text-[38px] leading-none text-parchment">1001</span>
                <p className="text-[9.5px] leading-[1.7] text-faint">尊被炼化的主角<br />具体计数，不是无限</p>
              </div>
              <div className="mt-4 space-y-2">
                {finalVerdict.steps.map((step) => (
                  <a key={step.index} href={`#step-${step.index}`} className="group flex items-start gap-2.5 border-b border-line/70 pb-2 last:border-0">
                    <span className="numeral pt-0.5 text-[9px] text-gold/55">{step.index}</span>
                    <span className="text-[10.5px] leading-[1.7] text-parchment-3 transition-colors group-hover:text-parchment">{step.title}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {finalVerdict.steps.map((step) => (
                <article id={`step-${step.index}`} key={step.index} className="scroll-mt-28 border border-line bg-ink-900/40 p-5 transition-colors hover:border-gold/30 sm:p-6">
                  <div className="flex items-start gap-4">
                    <span className="numeral shrink-0 text-[26px] leading-none text-gold/35">{step.index}</span>
                    <div>
                      <h3 className="text-[14px] leading-6 text-parchment">{step.title}</h3>
                      <p className="mt-2 text-[11.5px] leading-[1.95] text-parchment-3">{step.text}</p>
                    </div>
                  </div>
                </article>
              ))}
              <div className="border border-cinnabar/25 bg-cinnabar/[0.04] p-4 text-[10.5px] leading-[1.85] text-parchment-3">
                <span className="text-cinnabar-2">保留风险：</span>
                古尘沙自陈“强行打破规律，必定要会被反噬”。第1147章那尊万亿寿命巨头已经完整演过一遍：脱离虚拟面板、力量无穷宣泄、彻底失控、化为灰烬。古尘沙这段目前只是预告，材料不足以判断他最终会收敛还是走向同类结局。
              </div>
            </div>
          </div>
        </section>

        {/* METRICS */}
        <section id="metrics" className="scroll-mt-24 border-t border-line py-10 md:py-14">
          <SectionHeading
            index="05 / B"
            en="QUANTIFIED DATA"
            title="可量化数据点一览"
            description="这不是一张完整战力表，而是一组零散但可靠的钉子。数据点之间有大片空白，不能把相邻两格自动连成一条平滑曲线。"
            action={<Tag tone="jade">共 11 条</Tag>}
          />
          <div className="mb-4 grid gap-2 sm:grid-cols-3">
            {[
              { label: "世界基础强度", value: "×1.0", note: "等同现实，直接套用", conf: "confirmed" as const },
              { label: "微尘 → 中千", value: "10⁶", note: "两级各乘 1,000", conf: "confirmed" as const },
              { label: "天元上限", value: "10⁸", note: "亿元之力仍属天元", conf: "confirmed" as const },
            ].map((item) => (
              <div key={item.label} className="border border-line bg-ink-900/40 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[10px] text-faint">{item.label}</p>
                  <ConfidenceBadge value={item.conf} compact />
                </div>
                <p className="mt-2 numeral text-[28px] leading-none text-gold-2">{item.value}</p>
                <p className="mt-2 text-[9.5px] text-faint">{item.note}</p>
              </div>
            ))}
          </div>
          <div className="surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="lore-table min-w-[720px]">
                <thead>
                  <tr>
                    <th>数据点</th>
                    <th>数值 / 区间</th>
                    <th>章节</th>
                    <th>确认度</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleMetrics.map((metric) => (
                    <tr key={metric.label}>
                      <td className="!text-parchment-2">{metric.label}</td>
                      <td className="numeral !text-parchment">{metric.value}</td>
                      <td className="whitespace-nowrap">{metric.chapter}</td>
                      <td>
                        <div className="flex flex-col gap-1">
                          <ConfidenceBadge value={metric.confidence} compact />
                          {metric.note && <span className="text-[9px] leading-[1.7] text-faint">{metric.note}</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {visibleMetrics.length === 0 && (
              <div className="border border-t-0 border-dashed border-line px-4 py-8 text-center text-[11px] leading-7 text-faint">
                <p>当前证据视角下没有量级数据。</p>
                <button type="button" onClick={() => setMode("all")} className="chip mt-2 !border-gold/45 !text-gold-2">显示全部证据</button>
              </div>
            )}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="flex gap-3 border border-line bg-ink-900/35 p-4">
              <Icon name="scale" size={16} className="mt-0.5 shrink-0 text-gold/65" />
              <p className="text-[10.5px] leading-[1.85] text-parchment-3">
                <span className="text-parchment">裂海霹雳子：</span>范围已确认是小半个县城（0.70–1.92 km²）；2.8×10¹³–7.25×10¹⁵ J 是爆炸 / 汽化两种读法下的推测值。
                原文自证“远达不到撼动空间”，因此把上限当作硬约束。
              </p>
            </div>
            <div className="flex gap-3 border border-line bg-ink-900/35 p-4">
              <Icon name="book" size={16} className="mt-0.5 shrink-0 text-gold/65" />
              <p className="text-[10.5px] leading-[1.85] text-parchment-3">
                <span className="text-parchment">“无数”控制组：</span>在1145–1149章抽取30条“无数”用例，0条构成有效证据。这说明作者把“无数”当修辞使用，
                不能逐字等同于无限总量。
              </p>
            </div>
          </div>
        </section>

        <section className="pb-10 md:pb-14">
          <ImageBanner
            src="images/star-map.jpg"
            alt="宇宙与嵌套世界星图的概念插画"
            eyebrow="MEASURE, THEN JUDGE"
            title="把“感觉很强”翻译成可核对的坐标。"
            description="世界基础强度 ×1.0、微尘到中千 ×10⁶、天元上限 10⁸、古尘沙不可计算扩张率。数字不够的地方，不补形容词。"
          >
            <Tag tone="gold">11 个量化数据点</Tag>
            <Tag tone="cinnabar">5 步终局推演</Tag>
            <Tag tone="jade">2 类已证伪表格</Tag>
          </ImageBanner>
        </section>

        {/* GROWTH */}
        <section id="growth" className="scroll-mt-24 border-t border-line py-10 md:py-14">
          <SectionHeading
            index="05 / C"
            en="GROWTH CURVE"
            title="古尘沙：一条有断口的成长曲线"
            description="每一段都绑定章节与状态。最需要注意的不是他最后多强，而是从“协同击退二变”到“单杀十四变”之间没有任何过程材料——这段空白不能靠插值填平。"
            action={<ConfidenceBadge value="confirmed" />}
          />
          <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="surface p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <span className="micro-label">STAGE BY STAGE</span>
                <span className="text-[9px] text-faint">非线性示意 · 不作为量级刻度</span>
              </div>
              <div className="relative mt-4">
                <span className="absolute bottom-3 left-[10px] top-3 w-px bg-gradient-to-b from-gold/50 via-gold/30 to-cinnabar/50" />
                {growthStages.map((stage, index) => (
                  <div key={`${stage.stage}-${stage.chapter}`} className="relative flex gap-4 pb-4 last:pb-0">
                    <span
                      className={cn(
                        "relative z-10 mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border bg-ink-900",
                        index >= 7 ? "border-cinnabar/55" : index === 6 ? "border-gold/65" : "border-gold/30"
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", index >= 7 ? "bg-cinnabar/75" : "bg-gold/60")} />
                    </span>
                    <div className="min-w-0 flex-1 border-b border-line/70 pb-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[9px] tracking-[0.1em] text-gold/60">{stage.stage}</span>
                          <p className="text-[12px] text-parchment">{stage.realm}</p>
                        </div>
                        <span className="text-[9px] text-faint">{stage.chapter}</span>
                      </div>
                      <p className="mt-1.5 text-[10.5px] leading-[1.8] text-parchment-3">{stage.node}</p>
                      {stage.caution && <p className="mt-1 text-[9px] leading-[1.7] text-cinnabar-2/75">保留 / {stage.caution}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="border border-cinnabar/25 bg-cinnabar/[0.045] p-5">
                <div className="flex items-center gap-2">
                  <Icon name="alert" size={14} className="text-cinnabar-2" />
                  <span className="text-[10px] tracking-[0.12em] text-cinnabar-2">最大的空洞</span>
                </div>
                <p className="mt-3 text-[11.5px] leading-[1.9] text-parchment-3">
                  从阶段三到阶段四，古尘沙从“需楼拜月协同才能击退道境二变”，跳到“单挑击杀道境十四变雷武煞”。
                  中间过程没有完整战斗描写，只有结果陈述。
                </p>
                <p className="mt-2 text-[10.5px] leading-[1.8] text-faint">
                  因此：不能凭空插入“连胜某几变”的过渡战绩；不能把二变到十四变的差距简化成一个倍率；也不能因为战绩亮眼就忽略境界标注。
                </p>
              </div>
              <div className="surface p-5">
                <Eyebrow noRule>SELF-CHECK</Eyebrow>
                <h3 className="mt-2 text-[14px] text-parchment">引用成长曲线时的三条底线</h3>
                <div className="mt-3 space-y-2.5">
                  {[
                    "先看对手时间点：鲁鲁哈的十三变不是他的终局。",
                    "再分会话与独战：协同击退与单杀不是一个难度。",
                    "最后看材料缺口：没有过程，就不能补写过程。",
                  ].map((line, index) => (
                    <p key={line} className="flex gap-2 text-[10.5px] leading-[1.8] text-parchment-3">
                      <span className="numeral text-[9px] text-gold/55">0{index + 1}</span>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FALSIFIED */}
        <section id="falsified" className="scroll-mt-24 border-t border-line py-10 md:py-14">
          <SectionHeading
            index="05 / D"
            en="FALSIFIED ARCHIVE"
            title="已证伪的流传数据"
            description="保留这些记录，不是批判来源，而是防止同一类错误被反复引用。下次遇到相似的“无限盒子”式表格，可以直接对照这一页。"
            action={<Tag tone="cinnabar">反面案例 · 存档</Tag>}
          />
          <div className="space-y-3">
            {disprovenClaims.map((claim) => (
              <details key={claim.title} className="group border border-cinnabar/20 bg-ink-900/40">
                <summary className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center border border-cinnabar/30 text-[9px] text-cinnabar-2">✕</span>
                    <div>
                      <p className="text-[13px] text-parchment">{claim.title}</p>
                      <p className="mt-0.5 text-[9px] text-faint">{claim.source} · {claim.status}</p>
                    </div>
                  </div>
                  <Icon name="chevron-down" size={14} className="details-chevron shrink-0 text-faint transition-transform" />
                </summary>
                <div className="border-t border-line px-4 pb-4 sm:px-5">
                  <div className="divide-y divide-line/70">
                    {claim.errors.map((error) => (
                      <div key={error.type} className="grid gap-1.5 py-3 sm:grid-cols-[100px_1fr] sm:gap-4">
                        <span className="text-[10px] tracking-[0.06em] text-cinnabar-2/85">{error.type}</span>
                        <p className="text-[11px] leading-[1.85] text-parchment-3">{error.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </details>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              ["不把计数当无限", "1001 是可数总数。指数塔需要原文明确运算，而不是读者补全。"],
              ["不把两套体系拼接", "世界嵌套与宇宙规模是两条独立链，不能接成同一条无限斜线。"],
              ["不把极值当基线", "天骄极值是极值，不能拿来代表整个境界的常态。"],
            ].map(([title, text], index) => (
              <div key={title} className="border border-line bg-ink-900/35 p-4">
                <span className="numeral text-[9px] text-gold/50">0{index + 1}</span>
                <p className="mt-1.5 text-[11.5px] text-parchment">{title}</p>
                <p className="mt-1 text-[10.5px] leading-[1.8] text-parchment-3">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* VERSION LOG */}
        <section className="border-t border-line py-10 md:py-14">
          <SectionHeading
            index="05 / E"
            en="REVISION LOG"
            title="修正日志：本底本改过什么"
            description="一份可信的考据不应假装从未出错。以下记录保留了判断被修正的过程，也保留了仍未解决的问题。"
            action={<ArrowLink href="#/sources?tab=contradictions">查看 5 处未决异文 →</ArrowLink>}
          />
          <div className="grid gap-3 md:grid-cols-3">
            {versionNotes.map((note) => (
              <article key={note.title} className="border border-line bg-ink-900/40 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] tracking-[0.1em] text-gold/75">{note.status}</span>
                  <Icon name="check" size={13} className="text-jade/75" />
                </div>
                <h3 className="mt-3 text-[12.5px] leading-6 text-parchment">{note.title}</h3>
                <p className="mt-2 text-[10.5px] leading-[1.85] text-parchment-3">{note.text}</p>
              </article>
            ))}
          </div>
          <div className="mt-4 border border-line bg-ink-900/35 p-4 text-[10.5px] leading-[1.85] text-parchment-3">
            <span className="text-gold/85">仍未解决：</span>
            天寿“花时间造中千”与天地玄门唯一案例直接冲突；人间界吞混沌又被比大小；非有无不朽的首创归属存在版本异文；
            微尘世界底部尺寸、龙符 / 永界 / 人间界的绝对规模仍空缺。这些问题不因主角终局评级完成而消失。
          </div>
        </section>

        <Divider label="裁定的下一站：剧情与势力" className="my-2" />
        <section className="mt-8 flex flex-col items-start justify-between gap-5 border border-gold/20 bg-ink-900/60 p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <Eyebrow>NEXT · CHRONICLE</Eyebrow>
            <h2 className="mt-2 display-title text-[23px] text-parchment">从大永王朝的宫墙，走到人间界。</h2>
            <p className="mt-2 max-w-lg text-[11.5px] leading-[1.9] text-parchment-3">
              把战力从抽象的“级”拉回故事：祭天符诏、靖仙司、龙剑岛、无龙内阁、永界与多元宇宙。下一章是剧情年表与势力网络。
            </p>
          </div>
          <a href="#/chronicle" className="btn-primary shrink-0">
            展开剧情与势力 <Icon name="arrow-right" size={14} />
          </a>
        </section>
      </div>
    </div>
  );
}

function SealText() {
  return <span className="font-display text-[18px] text-cinnabar/80">判</span>;
}

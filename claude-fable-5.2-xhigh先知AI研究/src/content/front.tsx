import { DataTable, P, Section, Tag, rich } from "../components/ui";
import { K, int, p3, program, sci, tb, tiers, usd } from "../lib/model";
import { sources } from "../lib/sources";
import { conflicts } from "./back";

export const SUMMARY =
  "力大砖飞只成立一半。你列的文字语料（图书约 13T、网文约 10T）不到公共文本存量 300T 的 8%，前沿模型早已吃过；只剩视频没吃完（220T–3,000T）。但消融显示加视频几乎不提升文本推理，堆数据买到约一年的趋势提前量，不是质变。中性档初始体：总参 27T、激活 2.76T、训练 1,000T、1.65×10²⁸ FLOP，2 GW 跑 75 天，成本约 243 亿美元，预测 ECI 约 184（现最高 174）。1 亿上下文：全注意力不可用（单用户占 729 张卡），稀疏记忆可行，那是模型内 RAG。闭环里工程可自动化，科研判断与防作弊不行；人格与指令管可靠性，不管能力上限。";

export function Hero() {
  const full = sources.filter((s) => s.r === "全文").length;
  const meta: [string, string][] = [
    ["39", "次检索"],
    [String(full), "篇直接抓取全文"],
    [String(sources.length), "条来源，逐条标注阅读方式"],
    [String(conflicts.length), "处冲突值，未取平均"],
  ];
  return (
    <header className="pt-8 pb-10 sm:pt-14 lg:pt-16">
      <p className="num text-[0.78rem] tracking-[0.14em] text-accent">研究备忘 · 检索与复核截至 2026 年 11 月</p>
      <h1 className="mt-4 font-serif text-[2.5rem] leading-[1.15] font-black tracking-tight sm:text-[3.6rem] lg:text-[4.2rem]">
        力大砖飞，
        <br className="sm:hidden" />
        能飞多远
      </h1>
      <p className="mt-5 max-w-[44rem] text-[1.06rem] leading-[1.95] text-muted">
        把人类写过的书、网文、图片和全部网络视频喂进一个模型，再给它 1 亿 token 的上下文和一套自迭代闭环：需要多少算力、多少钱、多大参数，从哪一步开始不划算。本页逐条回答 8 个问题，每个数字都带公式、假设与来源。
      </p>
      <dl className="mt-8 grid max-w-[46rem] grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-4">
        {meta.map(([n, l]) => (
          <div key={l} className="flex flex-col-reverse justify-end bg-surface px-4 py-3">
            <dt className="text-[0.78rem] leading-[1.5] text-muted">{l}</dt>
            <dd className="num text-[1.5rem] leading-tight font-medium">{n}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 max-w-[46rem] text-[0.88rem] leading-[1.9] text-muted">
        读法：方括号里的数字是来源编号，点击跳到参考资料。色标区分三种性质——
        <Tag k="事实" />
        已公开、可在来源中查到；
        <Tag k="推演" />
        由事实加公式推出；
        <Tag k="假设" />
        我自己取的值，可在页面下方的重算器里替换。单位：1T = 1 万亿 = 10¹²。
      </div>
    </header>
  );
}

export function Summary() {
  return (
    <Section id="summary" no="01" title="结论摘要">
      <p className="!my-3 max-w-[46rem] font-serif text-[1.08rem] leading-[2.05]">{SUMMARY}</p>
    </Section>
  );
}

export function Numbers() {
  const cols = tiers.map((t) => ({ t, r: program(t) }));
  type C = (typeof cols)[number];
  const row = (label: string, f: (c: C) => string) => [label, ...cols.map(f)];
  const rows = [
    row("总参数量", ({ t }) => `${p3(t.nTot / 1e12)}T`),
    row("激活参数量（占比）", ({ t }) => `${p3(t.nAct / 1e12)}T（${p3((t.nAct / t.nTot) * 100)}%）`),
    row("训练 tokens", ({ t }) => `${int(t.tokens / 1e12)}T`),
    row("训练算力", ({ r }) => `${sci(r.flop)} FLOP`),
    row("相对 GPT-6 Astra（9.4×10²⁶）", ({ r }) => `${p3(r.xAstra)}×`),
    row("H100 等效小时", ({ r }) => `${p3(r.h100H / 1e8)} 亿`),
    row("集群", ({ t, r }) => `${int(r.gpus)} 张 Rubin · ${t.gw} GW · ${p3(r.h100e / 1e4)} 万 H100e`),
    row("预训练时长", ({ r }) => `${p3(r.days)} 天（85% 可用率下 ${p3(r.weeks85)} 周）`),
    row("最终训练成本（硬件摊销 + 电）", ({ r }) => usd(r.run)),
    row("项目总成本（摊销口径）", ({ r }) => `**${usd(r.total)}**`),
    row("前期资本开支（若需新建机房）", ({ r }) => usd(r.capex)),
    row("权重体积 fp16 / fp8 / int4", ({ t }) => `${tb(t.nTot * 2)} / ${tb(t.nTot)} / ${tb(t.nTot * 0.5)}`),
    row("预测 ECI（今日最高 174）", ({ r }) => `**${r.eci.toFixed(0)}**（${r.eciLo.toFixed(0)}–${r.eciHi.toFixed(0)}）`),
    row("相当于前沿趋势提前（相对 Astra）", ({ r }) => `${p3(r.monthsAhead)} 个月`),
    ["解码速度（MoE · int4）", "未单独建模", "67–70 tokens/秒", "未单独建模"],
    ["1 亿上下文", "—", "稀疏记忆：可用；全注意力：单用户 729 张卡", "—"],
  ];
  return (
    <Section
      id="numbers"
      no="02"
      title="关键数字表"
      kicker="三档的分档轴是「把这批语料吃透需要多大规模」。表内所有数字由页面内同一组公式实时计算，公式与每个常数的出处见 Q2 与假设清单。"
    >
      <DataTable
        minW={760}
        label="三档核心估算"
        head={["", ...tiers.map((t) => t.name)]}
        rows={rows}
        caption={`{{推演}} 全表。算力锚点：Epoch 对 GPT-6 Astra 的估计 ${sci(K.astraFlop)} FLOP（区间 5×10²⁶–2×10²⁷）[[6,7,8,9]]；成本锚点：Rubin 全栈 $47.3B/GW [[34,35]]；ECI 锚点：Astra 169、Fable 5.2 174 [[19,20]]。`}
      />
      <P t="三句话读表：**乐观档只比已经发布的 GPT-6 Astra 大 2.55 倍**——也就是说，高效分词加重过滤之后，「全量语料」并不比前沿实验室正在做的事大多少。**中性档比 2028 年初预计最大的单体机房还大 22%**（453 万对 370 万 H100e [[1]]）。**悲观档需要 10 GW**，超过 Stargate 到 2029 年的全部规划 [[39]]。" />
    </Section>
  );
}

const anchors: { claim: string; status: string; body: string[] }[] = [
  {
    claim: "Epoch：前沿训练算力约 5×/年，单次训练成本约 3.5×/年（2020 起）",
    status: "已确认",
    body: [
      "Epoch 趋势页原文一致：算力 5×/年、成本 3.5×/年，均自 2020 年起 [[1]]。同页新增：ECI 前沿自推理模型出现（2024-09）以来每年 +14 分，AI 芯片总算力每年 2.5×。",
      "仍在流通的旧口径：成本 2.4×/年（Cottier 等 2024，2016 起，摊销硬件加能源）[[5,74]]；算力 4.27×/年（2018 起三因子分解）[[73]]、4.2×/年（2013 起）[[9]]。这是不同时间窗，不是同一数字的矛盾。",
    ],
  },
  {
    claim: "Grok 4：约 $490M（Epoch 中位数），约 2.46 亿 H100-hours",
    status: "有更新",
    body: [
      "数字本身已确认：$490M、2.46 亿 H100-hours、310 GWh [[2]]。",
      "两处过时。其一，它不再是最大训练：Epoch 现估 GPT-6 Astra 为 9.4×10²⁶ FLOP（区间 5×10²⁶–2×10²⁷，10 月由 1×10²⁷ 下修），约为 Grok 4（约 5×10²⁶）的 1.9 倍 [[6,7,8,9]]。其二，Epoch 当时用 $1.90–2.20/H100-hour；2026 年 11 月 H100 成交价 $3.25、挂牌中位 $4.14–4.54，12 个月上涨 52% [[30,31,32]]。按现价重估同样的 2.46 亿小时是 $8.0–10.2 亿 {{推演}}。",
    ],
  },
  {
    claim: "GPT-6：约 10T 总参数、约 1T 激活、约 15T 训练 tokens、开发投入超 $100 亿",
    status: "对不上",
    body: [
      "GPT-6 Astra 已于 2026-09-03 发布，API 上下文 1.05M [[10,11]]。OpenAI 未公布参数量，Epoch 数据库也没有它的参数量 [[7]]。",
      "传闻互相冲突：总参 5–6T（4–7 月）[[12,13]] 对 10T（8 月，爆料人 ChrisGPT）[[14]]；激活 230B 或 500–600B，没有找到「1T 激活」的出处；训练 tokens 传闻是「约 10T」，没有找到「15T」；成本有「超过 $2B」[[13]] 和「超过 $20B」[[12]] 两种，没有找到「$100 亿」。上下文传闻 1.5–2M，实际 1.05M。",
      "我的复算 {{推演}}：6 × 10¹² × 1.5×10¹³ = 9×10²⁵ FLOP，只有 Epoch 估值 9.4×10²⁶ 的十分之一。你给的配置与 Epoch 的算力估计不能同时为真，除非 token 遍数多 10 倍，或把强化学习与后训练算进去。{{未证实}} 本文不使用任何 GPT-6 参数传闻，只用 Epoch 的算力估计。",
    ],
  },
  {
    claim: "2026 年 7 月三大最强模型（GPT-5.6 / Claude Fable 5 / Gemini 4）开发成本合计约 $20–40 亿",
    status: "对不上",
    body: [
      "出处找到了，并读了全文 [[5]]，有三个问题。第一，原文写的是 **Gemini 3.5**，不是 Gemini 4；Gemini 4（Argon、Carbon）10–11 月才出现在榜单上 [[16,17]]，另一来源称 7 月 18 日时 Gemini 3.5 Pro 仍是传闻 [[75]]。",
      "第二，标题写「合计 $2–4B」，但文内表格是四项：GPT-5 基座 $1.5–3.0B、GPT-5.6 增量 $0.3–0.5B、Fable 5 $0.5–1.0B、Gemini 3.5 $0.5–1.2B，相加是 **$2.8–5.7B**，与标题不符。第三，它是单一博客的综合估计，自述「directional, not audited」。结论：只能当量级参考。",
    ],
  },
  {
    claim: "公共人类文本有效存量约 300T tokens（区间 100T–1,000T），预计 2026–2032（中位 2028）用尽",
    status: "已确认",
    body: [
      "两处二手转述一致指向 Villalobos 等（arXiv:2211.04325，2024-06 修订）：300T、90% 区间 100T–1,000T、2026–2032、算力最优训练约 2028、5× 过训练约 2027 [[3]]。原论文未直接打开。",
      "补充：Epoch 的 2030 分析把图像与视频算进来后，有效数据是 400T–20,000T tokens，对应 6×10²⁸–2×10³² FLOP 的训练 [[4]]。",
    ],
  },
  {
    claim: "长上下文：Ring Attention 显存线性化但计算仍 O(n²)；MSA 做到 100M；宣称上下文 ≠ 有效上下文",
    status: "已确认",
    body: [
      "Ring Attention（ICLR 2024）是精确注意力，上下文长度随设备数线性扩展，不减少计算量 [[26]]。MSA（arXiv:2603.23516）：100M tokens、16K→100M 退化小于 9%、2×A800 [[24]]。RULER、NoLiMa、Chroma 的 Context Rot 都显示远在标称长度之前就退化 [[27,28]]。",
      "补充：商用前沿模型的上下文仍是约 1M（GPT-6 全系 1.05M）[[10,11]]；HSA-UltraLong 做到 16M [[25]]；Llama 4 Scout 标称 10M [[29]]。",
    ],
  },
];

export function Anchors() {
  return (
    <Section id="anchors" no="03" title="锚点复核" kicker="你给的 6 组锚点，逐条用最新来源重验。3 组成立，1 组成立但已过时，2 组对不上。">
      <div className="my-5 grid max-w-[52rem] gap-3">
        {anchors.map((a) => (
          <article key={a.claim} className="rounded-md border border-line bg-surface px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
              <h3 className="!m-0 !max-w-[38rem] !text-[1rem]">{a.claim}</h3>
              <Tag k={a.status} />
            </div>
            <div className="mt-2 text-[0.92rem] leading-[1.85] [&>p]:!my-1.5">
              {a.body.map((b, i) => (
                <p key={i}>{rich(b)}</p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

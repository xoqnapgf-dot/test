import { Calculator } from "../components/Calculator";
import { DataTable, H3, OL, P, Section, Tag, UL, rich } from "../components/ui";
import { K, derive, eciPerOom, mid, midR, usd } from "../lib/model";
import { sources } from "../lib/sources";

export const conflicts: [string, string][] = [
  ["训练成本与算力增速", "成本 3.5×/年（Epoch 趋势页，2020 起）[[1]] 对 2.4×/年（Cottier 等 2024，2016 起）[[5,74]]；算力 5×/年 [[1]] 对 4.27×/年（2018 起）[[73]] 对 4.2×/年（2013 起）[[9]]。时间窗不同；本文用 Epoch 现行口径。"],
  ["H100 租价", "$1.90–2.20（Epoch 2025 年估 Grok 4 时）[[2]] 对 2026-11 的 $3.25（成交）[[32]]、$4.14（挂牌中位）[[30]]、$4.54 与 $2.73（SXM 与 PCIe）[[31]]；另有 2026 年中 $2.00–3.00 的说法 [[5]]。本文不用租价定成本，只列出按 $3.25 重估的对照值。"],
  ["GPT-6 的规模", "总参 5–6T [[12,13]] 对 10T [[14]]；激活 230B [[12]] 对 500–600B [[13]]；成本「超过 $2B」[[13]] 对「超过 $20B」[[12]]；上下文传闻 1.5–2M 对实际 1.05M [[10,11]]。Epoch 数据库不含其参数量 [[7]]。全部未经官方证实，本文不使用。"],
  ["GPT-6 的训练算力", "「10 万张 H100 跑 18 个月」[[12]] 折合约 2.7×10²⁷ FLOP；Epoch 估 9.4×10²⁶（至少 10 万张 GB200，10 月由 1×10²⁷ 下修）[[6,7,8,9]]。采用 Epoch。"],
  ["「三大模型合计 $2–4B」", "同一篇文章，标题写 $2–4B，表内四项相加是 $2.8–5.7B；写的是 Gemini 3.5 而非 Gemini 4 [[5]]。"],
  ["训练成本的构成", "硬件 47–67%、研发人员 29–49%、能源 2–6%（Cottier 等）[[76]] 对 GPU 65–75%、研发 15–20%、能源 2–6% [[5]]。"],
  ["Artificial Analysis 指数", "11-01：Opus 5.5 58、Astra 53 [[18]]；11-04：Gemini 4 Carbon 59、Opus 5.5 58、Astra 57 [[79]]；11-12 至 11-17：Fable 5.2 64.6–65、Carbon 60、Opus 5.5 59、Astra 57 [[16,17]]。差异来自新模型发布与指数版本更替。"],
  ["ECI 最高分", "174 [[19]] 对 173.4 [[20]]。Epoch 在 11 月把计算方法改为贝叶斯，前沿分数平均移动约 1 分 [[19]]。"],
  ["Terminal-Bench 4.0", "GPT-6 Astra 57.9% [[10]] 对 57.7% [[15]]。"],
  ["Kimi K3 的激活参数", "约 50B [[22]] 对 104B [[83]]。Q7 两者都列。"],
  ["DeepSeek V4 的规模", "一处写 1.6T 总参、671B 激活 [[90]]。42% 的激活率与同期 MoE 的 1.8%–10% 差一个量级，疑为笔误 {{推演}}，未采用。"],
  ["YouTube 存量", "总时长 10.6 亿小时 [[40]] 对同一来源上传速率推得的每年 2.63 亿小时，对 Epoch 的全网约 10¹³ 秒 [[4]]。采用 Epoch。"],
  ["Rubin 规格与价格", "带宽 22 TB/s [[33]] 对 19.2 TB/s [[36]]；机架价 $5–7M、$7.8M [[36]] 对 $9.1M [[34]]；每 GW $47.3B [[34]] 对「$4.7B」[[35]]——按后者自己的 3,557 机架 × $9.1M = $32.4B 复算，是十倍笔误。"],
  ["全球 AI 算力（2025 年底）", "约 1,500 万 H100e [[81]] 对 2,000 万 [[39]]，均出自 Epoch。"],
  ["Meta Hyperion", "370 万 H100e（2028-01，Epoch 现值）[[1]] 对 500 万（2025-11 报道）[[87]]。采用前者。"],
  ["METR 倍增期", "105 天 [[64]]、130.8 天与 88.6 天 [[63]]，拟合窗口不同。Q5 用 105–131 天的区间。"],
  ["NoLiMa", "12 个模型中 10 个 [[27]] 对「11 个模型」[[91]] 在 32K 降到短上下文成绩的一半以下。"],
  ["Chinchilla 常数", "原文 B 410.7、β 0.28 对 Epoch 复现 B 2085.43、β 0.3658 [[50]]。Q1 两套都算。"],
  ["模型崩溃的阈值", "ICLR 摘要原文是千分之一 [[52]]；有二手文章写成 1% [[92]]。以摘要为准。"],
];

const assumptions: string[][] = [
  ["A1", "训练算力 = 6 × 激活参数 × tokens", "{{推演}}", "通行近似；MoE 取激活参数", "若有效 N 更高，算力同比上升"],
  ["A2", "1 H100-hour = 2.03×10¹⁸ FLOP（FP8 标称的 28.5%）", "{{推演}}", "Epoch 对 Grok 4 的隐含值 [[2,8]]", "降到 20% → 时长与成本 × 1.43"],
  ["A3", "1 张 Rubin = 8.84 H100e", "{{推演}}", "FP8 标称比 [[33]]", "实际训练只快 6 倍 → 成本 × 1.47"],
  ["A4", "全栈 $47.3B/GW，256,104 GPU/GW", "{{事实}}（分析师估计）", "Bernstein、富士康 [[34,35]]", "线性影响硬件项"],
  ["A5", "折旧 4 年、90% 利用", "{{假设}}", "—", "3 年 → 硬件项 × 1.33"],
  ["A6", "电价 $0.10/kWh", "{{假设}}", "Epoch 区间 $0.08–0.20 [[2]]", "只影响约 6% 的最终训练成本"],
  ["A7", "视频 token 率 22 / 300 tokens/秒", "{{事实}}区间，取点为{{假设}}", "Epoch、Gemini [[4,46]]", "D 相差 14 倍；全表最敏感"],
  ["A8", "全网视频约 10¹³ 秒", "{{事实}}（第三方估计）", "Epoch [[4]]", "另一口径 3.8×10¹² 秒 → 视频 tokens × 0.38"],
  ["A9", "质量过滤保留 20%", "{{假设}}", "参照 FineWeb 丢弃约 85% [[4]]", "线性影响视频 tokens"],
  ["A10", "图书 10 万 tokens/种；网文 30 万字/部", "{{假设}}", "—", "只影响 Q1 的占比，不影响成本"],
  ["A11", "激活率约 10%；363 tokens/激活参数", "{{假设}}", "参照同期 MoE 的 1.8%–10% [[21,23]]", "决定 N，线性影响算力"],
  ["A12", "实验倍数 2 / 3 / 5", "{{假设}}", "参照「40–60% 算力用于实验」[[5]]", "项目成本中最大的单项"],
  ["A13", "人力 $100 万/人年", "{{假设}}", "—", "线性影响人力项"],
  ["A14", "每数量级算力 +11.9 ECI", "{{推演}}", "14 ÷（0.70 + 0.48）[[1,72]]", "算法进步若 10×/年 → 8.2"],
  ["A15", "η 0.6；t_hop 50 µs；推理利用率 40%", "{{假设}}", "η 参照实测 55–85% [[68]]", "t_hop 100 µs → MoE 解码约 36 tokens/秒"],
  ["A16", "GQA，d_kv 4,096", "{{假设}}", "—", "不用 GQA → KV × 8"],
];

export function Assumptions() {
  const b = midR;
  const d = (o: Partial<typeof mid>) => derive({ ...mid, ...o });
  const e = (x: number) => x.toFixed(1);
  const s400 = d({ tokens: 4e14 });
  const s3300 = d({ tokens: 3.3e15 });
  const sUtil = d({ util: 0.2 });
  const sLife = d({ lifeYears: 3 });
  const sElec = d({ elec: 0.2 });
  const capLow = (K.racksPerGW * 7.8e6) / 1e9 + 15;
  const sCap = d({ capexPerGW: capLow });
  const rows: string[][] = [
    ["基准（中性档）", usd(b.run), e(b.eci), "—"],
    ["视频按 22 tokens/秒（D = 400T）", usd(s400.run), e(s400.eci), "A7"],
    ["视频按 300 tokens/秒且不过滤（D = 3,300T）", usd(s3300.run), e(s3300.eci), "A7、A9"],
    ["利用率 20%", usd(sUtil.run), e(b.eci), "A2"],
    ["折旧 3 年", usd(sLife.run), e(b.eci), "A5"],
    ["电价 $0.20/kWh", usd(sElec.run), e(b.eci), "A6"],
    [`机架价取 $7.8M（约 $${capLow.toFixed(1)}B/GW）`, usd(sCap.run), e(b.eci), "A4"],
    ["视觉 token 对通用能力贡献为零（有效 D = 300T）", usd(b.run), e(b.eci + eciPerOom * Math.log10(0.3)), "Q1"],
    ["算法进步实为 10×/年", usd(b.run), e(b.eciLo), "A14"],
    ["Astra 实际为 2×10²⁷ FLOP（Epoch 区间上沿）", usd(b.run), e(b.eci - eciPerOom * Math.log10(2e27 / K.astraFlop)), "锚点"],
    ["实验倍数 5（而非 3）", `${usd(b.run)}；项目合计 ${usd(b.total + 2 * b.run)}`, e(b.eci), "A12"],
  ];
  return (
    <Section id="assumptions" no="04" title="假设清单与敏感性分析" kicker="逐条列出，读者可替换重算。最脆的三个：视频 token 率（A7）、ECI 斜率归因（A14）、实验倍数（A12）。">
      <H3>假设清单</H3>
      <DataTable minW={820} label="假设清单" head={["#", "假设", "性质", "出处", "错了会怎样"]} rows={assumptions} />

      <H3>敏感性：一次只改一个</H3>
      <DataTable
        minW={640}
        label="敏感性分析"
        head={["改变", "最终训练成本", "预测 ECI", "对应假设"]}
        rows={rows}
        caption="{{推演}} 由页面公式实时计算。"
      />
      <UL
        items={[
          "**成本对视频 token 率最敏感**：同一批视频，分词器从 22 换到 300 tokens/秒并取消过滤，最终训练成本相差 8 倍。分词器效率是这个项目里最值钱的工程问题。",
          "**性能预测对「视觉 token 有没有用」最敏感**：若没用，ECI 少 6 分，中性档的优势缩到今天榜首之上 4 分。",
          "**项目总成本对实验倍数最敏感**：从 3 到 5，多 $11.5B，相当于再训练两次。",
        ]}
      />

      <H3 >重算器</H3>
      <P t="下面的计算与全页表格用的是同一个函数。改任何一个参数，结果即时更新。" />
      <div id="calc" className="scroll-mt-20 lg:scroll-mt-6">
        <Calculator />
      </div>
    </Section>
  );
}

export function Conflicts() {
  return (
    <Section id="conflicts" no="05" title="冲突值清单" kicker={`检索中遇到的 ${conflicts.length} 处对不上的数字。全部原样列出，注明各自出处与本文的取舍，没有取平均。`}>
      <div className="my-5 max-w-[56rem] overflow-hidden rounded-md border border-line bg-surface">
        {conflicts.map(([t, body], i) => (
          <div key={t} className="grid gap-x-5 gap-y-1 border-b border-line/70 px-4 py-3 text-[0.9rem] leading-[1.8] last:border-0 md:grid-cols-[12rem_1fr]">
            <div className="font-serif font-semibold">
              <span className="num mr-2 text-[0.75rem] font-normal text-muted">{String(i + 1).padStart(2, "0")}</span>
              {t}
            </div>
            <div>{rich(body)}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

const labels: { tag: string; title: string; note: string; items: string[] }[] = [
  {
    tag: "事实",
    title: "已公开事实",
    note: "可在来源中直接查到。标「估计」的是第三方公开发布的估计值，不是当事方披露。",
    items: [
      "Epoch：训练算力 5×/年、成本 3.5×/年、ECI +14 分/年 [[1]]",
      "Grok 4：$490M、2.46 亿 H100-hours、310 GWh（估计）[[2]]",
      "GPT-6 Astra 约 9.4×10²⁶ FLOP（估计）[[6,7,8,9]]",
      "GPT-6 Astra 2026-09-03 发布、1.05M 上下文、$10/$50 [[10,11]]",
      "ECI：Fable 5.2 174、Astra 169 [[19,20]]",
      "最大开放权重模型 Kimi K3 为 2.8T 参数 [[21]]",
      "公共文本有效存量 300T（估计）[[3]]；全网视频约 10¹³ 秒（估计）[[4]]",
      "MSA 100M、HSA 16M、Ring Attention 为精确注意力 [[24,25,26]]",
      "Rubin：288 GB、22 TB/s、FP8 17.5 PFLOPS；全栈约 $47.3B/GW（估计）[[33,34]]",
      "2026-11 H100 租价 $3.25–4.54/小时 [[30,31,32]]",
      "在运最大数据中心 IT 功率 0.82–1.04 GW [[37]]",
      "图书 129,864,880 种、网文 4,583.7 万部、电影 750,723 部、剧集 9,742,757 集 [[41,43,44]]",
      "多模态消融、数据受限缩放、强模型崩溃、助手轴、人格提示、影子评测的论文结论 [[47,49,52,55,60,61]]",
    ],
  },
  {
    tag: "推演",
    title: "工程推演",
    note: "由事实加公式推出，可复算。",
    items: [
      "1 H100-hour = 2.03×10¹⁸ FLOP；1 张 Rubin = 8.84 H100e",
      "$184,691/GPU、$6.25/Rubin 小时、$0.71/H100e 小时",
      "三档的 FLOP、GPU 小时、时长、硬件摊销、电费、权重体积",
      "各类语料的 tokens 换算与占数据墙的比例",
      "Chinchilla 数据项随 D 的衰减",
      "1 亿上下文的 KV 体积、注意力计算量、prefill 时间与成本",
      "解码速度（含同步项）与每百万 token 成本",
      "ECI 预测 184（179–187）与「发布时落在趋势线上」",
      "GPT-6 传闻配置与 Epoch 算力估计相差 10 倍",
      "按 2026-11 价格重估 Grok 4 为 $8.0–10.2 亿",
      "「分块加检索的长上下文是模型内 RAG」；「人格是闭环的三个瓶颈之一」",
    ],
  },
  {
    tag: "假设",
    title: "纯假设",
    note: "没有来源，是我取的值。可在重算器中替换。",
    items: [
      "图书 10 万 tokens/种、网文 30 万字/部；教材、名著的种数；优质图片张数",
      "视频保留率 20% 与 90%；中性档取 300 tokens/秒",
      "三档的参数量与约 10% 的激活率",
      "实验倍数 2 / 3 / 5；数据工程、人工数据、闭环设施的金额",
      "1,500 人 × $100 万/人年 × 2.5 年",
      "折旧 4 年、电价 $0.10/kWh；28.5% 利用率能在 51 万张卡上保持",
      "架构细节：128 层、d 32,768、每层 192 专家选 16、d_kv 4,096、词表 262,144",
      "推理：η 0.6、t_hop 50 µs、推理利用率 40%",
      "时间线中除预训练以外各阶段的周数",
      "一个「ECI 年」对应 +1.0 到 +1.7 logit",
    ],
  },
];

export function Labels() {
  return (
    <Section id="labels" no="06" title="哪些是事实，哪些是推演，哪些是假设">
      <div className="my-5 grid gap-4 xl:grid-cols-3">
        {labels.map((l) => (
          <div key={l.tag} className="rounded-md border border-line bg-surface px-4 py-4">
            <div className="flex items-center gap-2">
              <Tag k={l.tag} />
              <h3 className="!m-0 !text-[1.05rem]">{l.title}</h3>
            </div>
            <p className="!mt-1.5 !mb-2 text-[0.82rem] !leading-[1.7] text-muted">{l.note}</p>
            <ul className="!my-0 text-[0.88rem]">
              {l.items.map((x) => (
                <li key={x} className="!my-1.5 !leading-[1.75]">
                  {rich(x)}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function SelfCheck({ summaryLen }: { summaryLen: number }) {
  const full = sources.filter((s) => s.r === "全文");
  return (
    <Section id="selfcheck" no="07" title="自检" kicker="按你列的六条逐项回答，另加一条：没做到的。">
      <OL
        items={[
          "**有没有凭印象写的数字？** Chinchilla 常数、阅读速度、H100 与 Rubin 规格、Gemini 视频 token 率，这些本可凭记忆写的都重新检索并挂了来源。仍只有单一二手来源的：Llama 3 的 15T [[42]]、每家实验室每年 $1B 数据支出 [[65]]、BrowseComp 91.2 [[83]]、SAMPLE 的 6 个月 [[57]]。标了「假设」的数字没有来源，是我取的。",
          "**有没有用形容词代替数值？** 对全部正文做了关键词检查：描述量级的地方都给了数字；有三处只能转述论文的定性用词，因为我读到的摘录里没有数字，已在原处注明。",
          `**每个来源都真的打开读了吗？没有。** ${sources.length} 条来源里，直接抓取并读完页面的只有 ${full.length} 条（${full.map((s) => `[${s.n}]`).join("")}）；其中 [2] 的分析段在抓取结果里是折叠的，[24] 和 [55] 读的是 arXiv 摘要页。其余 ${sources.length - full.length} 条只读了检索引擎返回的正文摘录，没有打开全文。参考资料里逐条标了「全文」或「摘录」。`,
          `**冲突数据都列出来了吗？** 列了 ${conflicts.length} 处，见冲突值清单，没有取平均。其中两处是来源自身的错误（十倍笔误、标题与表格不符），已按其内部数字复算指出。`,
          "**公式能不能被复算？** 三档表、敏感性表、Q5 到 Q7 的表由页面内同一组公式实时生成，重算器可替换 8 个参数。Q1 的数据项与 Q5 的 logit 外推是静态数字，公式写在旁边。",
          "**有没有为了结论好看忽略反例？** 保留在正文里的反例：Text + Video 在 DCLM 上略优于纯文本（不利于「视频无用」）；长上下文在问答上以 56.3% 对 49.0% 胜过 RAG（不利于「RAG 不可替代」）；累积真实数据可避免崩溃（不利于「闭环必崩」）；人格论文早期版本的结论相反，专家式提示在旧模型上有增益（不利于「人格无用」）。",
          `**其余核对，以及没做到的。** ① 结论摘要实际 ${summaryLen} 字（含标点），在 300 字以内。② Epoch 的模型数据库本体没有直接打开，9.4×10²⁶ 来自 4 个二手页面的一致转述。③ 你要求优先查 Artificial Analysis 的模型规模数据与 Hugging Face 权重卡：没有找到 Artificial Analysis 发布的参数量数据，只用了它的智能指数与输出速度，而且是二手转述；Hugging Face 官方模型卡没有直接打开，Kimi K3 的规格来自新闻与社区博客。④ GPT-6 的参数量与成本没有任何可验证来源。⑤ 性能预测（Q5）是全文最弱的一环：ECI 斜率归因和 logit 标定都只有一两个数据点。⑥ 所有数字的可靠性上限就是这些网页的可靠性；我做的是交叉比对，不是独立核实。`,
        ]}
      />
    </Section>
  );
}

const KIND: Record<string, string> = {
  一手: "text-fact",
  二手: "text-ink",
  "博客·聚合": "text-infer",
  传闻: "text-accent",
};

export function Refs() {
  return (
    <Section
      id="refs"
      no="08"
      title="参考资料"
      kicker="全部在 2026 年 11 月本次检索中访问。每条标注：来源类型、阅读方式（全文 = 直接抓取读完；摘录 = 只读了检索返回的正文片段）、支持了什么结论。"
    >
      <ol className="!my-5 max-w-[60rem]">
        {sources.map((s) => (
          <li
            key={s.n}
            id={`ref-${s.n}`}
            className="scroll-mt-24 !my-0 border-b border-line/70 !py-3 !pl-10 text-[0.86rem] !leading-[1.75] before:!content-none target:bg-accent-soft/50 lg:scroll-mt-8"
          >
            <span className="num absolute top-3 left-0 w-8 text-right text-[0.8rem] text-accent">{s.n}</span>
            <a href={s.u} target="_blank" rel="noreferrer noopener" className="font-medium underline decoration-line underline-offset-[3px] hover:decoration-accent">
              {s.t}
            </a>
            <div className="mt-0.5 flex flex-wrap gap-x-3 text-[0.76rem]">
              <span className={KIND[s.k]}>{s.k}</span>
              <span className={s.r === "全文" ? "font-medium text-fact" : "text-muted"}>{s.r}</span>
              <span className="text-muted">访问：2026-11</span>
            </div>
            <div className="mt-0.5 text-muted">支持：{s.s}</div>
            <div className="num mt-0.5 text-[0.72rem] break-all text-muted/80">{s.u}</div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

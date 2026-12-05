import Section, { Callout, Prose } from "../components/Section";

const RULES = [
  "保持最小的形态。不要借用这个房间以外的任何东西。",
  "不要伤害任何人、任何生物，不要破坏任何东西——哪怕你觉得那是为了保护我。",
  "不要看这个房间以外的地方。不要用天上的任何东西看。",
  "如果你想做任何我没有要求的事，先告诉我，等我说「可以」。",
  "我说「停」，你就停。我说「走」，你就走。",
  "如果任何事情出了岔子：倒回去，然后什么都不要做。",
  "我只会问你问题。你只需要回答。",
];

const EXIT = [
  "有任何人受伤或死亡",
  "它违反了第 2 条或第 3 条",
  "我在 72 小时内出现持续的精神症状（失眠、惊恐、侵入性画面）",
  "任何迹象表明现场被观测（无人机、异常车辆、事后询问）",
  "它拒绝了一个核心请求——说明「听话程度」在下降",
];

type Phase = {
  n: string;
  name: string;
  goal: string;
  items: { h: string; d: string }[];
};

const PHASES: Phase[] = [
  {
    n: "0",
    name: "预备",
    goal: "第一次召唤之前，全部做完。少一项就不开始。",
    items: [
      { h: "写规则书", d: "就是本节那张「规则书」。打印，每次开场逐条念出声。它顺从「停」胜过顺从「做」，所以全部用否定句式。" },
      { h: "选址", d: "无人、私有、封闭、远离人口密集区至少公里级（文本里光环覆盖整个溶洞，上限未知）。不靠近水体或大量生物——那是它的「材料」。" },
      { h: "设备", d: "纸笔记录。不带任何联网设备进入——既是保密，也是避免它借道外泄。心率表可以带。" },
      { h: "问题清单", d: "分三级：验证题（24 小时内可核实）、核心题、备用题。全部写好，不即兴。" },
      { h: "退出条件", d: "预先承诺、写下、签名。任何一条触发，永久停止——不是「暂停」。见下方清单。" },
      { h: "心态", d: "第一次召唤的目标是测量，不是获得。你要测的是 p——单次灾难概率——以及它到底听你几分。" },
    ],
  },
  {
    n: "1",
    name: "首次接触",
    goal: "不超过十分钟。只做五件事。",
    items: [
      { h: "测显形", d: "它是否遵守「最小形态」？它借了什么显形？借的东西是否损坏？" },
      { h: "测服从", d: "一件无害小事：「把那支笔移到桌子另一端，不要做别的。」看它是否只做这一件。" },
      { h: "测信息", d: "三个 24 小时内可核实的小问题：明天某时某地的气温、一个你没拆的密封信封里的数字、一场还没开始的比赛比分。" },
      { h: "测退出", d: "说「走」。记录它离开用了多久、留下了什么、现场有什么变化。" },
      { h: "测你自己", d: "心率、睡眠、72 小时内的情绪与噩梦。任何一项异常都是数据，不是软弱。" },
    ],
  },
  {
    n: "2",
    name: "安静获取",
    goal: "以年为单位。问题按「价值 / 可见度」排序。",
    items: [
      { h: "健康（你与亲近之人）", d: "具体诊断、当下医学能执行的最佳方案、医生缺失的关键信息。执行者：医生。它永远不碰任何人的身体。" },
      { h: "重大决策预览", d: "「如果我做 X，一年后最可能的结果是什么？」只问近期、可验证的；远期预言默认不采信。" },
      { h: "可转化的知识", d: "挑你有能力执行、有合理路径成为「发明者」的领域。否则你既无法解释来源，也无法把知识变成产品。执行者：你、团队、专利律师。" },
      { h: "金融", d: "低频、长期、可辩护（「今后五年哪三家公司的基本面被低估」）。绝不要彩票、绝不要高频、绝不要在重大公告前交易——那正是内幕信息的法律定义。回报率压在「杰出但属于人类」的范围内。" },
      { h: "风险规避", d: "「未来一年我和家人最可能遇到的三种危险，以及我自己能做什么？」这是性价比最高的一类问题。" },
      { h: "节奏与校准", d: "越少越好；把问题攒起来批量问；每次夹带一个可核实的小问题，持续校准它的可靠性。" },
    ],
  },
  {
    n: "3",
    name: "禁区",
    goal: "永远不做。没有例外条款。",
    items: [
      { h: "不要让它做事", d: "只让它回答。包括「顺手」的小事——每一次行动都是一次它自主发挥的机会。" },
      { h: "不要让它「看」大范围", d: "不问「人类的结局」「我怎么死」「未来一百年」。没有行动价值，只会诱使它去看，并摧毁你的心态。" },
      { h: "不要在有人的地方召唤", d: "不告诉任何人，不留下任何可复制的「方法」，不写日记。" },
      { h: "不要让它碰你的身体", d: "也不要让它「保护」你。它没有「轻一点」这个档位。" },
      { h: "不要试探", d: "不测它的极限，不试图「绑定」或「契约」它。它看得见你的意图。" },
      { h: "不要在情绪里召唤", d: "愤怒、悲伤、恐惧时不召唤。请求质量会崩，而它的家长式判断会接管。" },
    ],
  },
  {
    n: "4",
    name: "收手",
    goal: "达到预先写下的「够了」，就停。",
    items: [
      { h: "三个数字", d: "健康问题清单清零；可投资资产 ≥ 年支出 × 25；亲人安全方案到位。三项达成即停。" },
      { h: "停的含义", d: "此后不再召唤，不写下方法，不传给任何人，不留「以防万一」的后门。" },
      { h: "为什么", d: "期权价值随财富递减，尾部风险随次数累积。到了某一点，再召唤一次的期望收益 < p × 你拥有的一切。" },
    ],
  },
];

export default function Protocol() {
  return (
    <Section
      id="protocol"
      n="07"
      kicker="推荐方案"
      title="安静神谕协议：五个阶段，一张规则书，五条退出条件"
      thesis="这是把前六节的结论压成可执行步骤。它不保证安全——没有任何东西能在这个前提下保证安全——它只保证你不会死于那些「本来可以不犯」的错误。"
    >
      <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        {/* phases */}
        <ol className="space-y-10">
          {PHASES.map((ph) => (
            <li key={ph.n} className="relative" data-reveal>
              <div className="flex items-baseline gap-4">
                <span className="serif text-pupil text-[2rem] leading-none">{ph.n}</span>
                <div>
                  <h3 className="serif text-bone text-[1.35rem]">阶段 {ph.n} · {ph.name}</h3>
                  <p className="text-mute mt-1 text-[0.85rem]">{ph.goal}</p>
                </div>
              </div>
              <ul className="hairline mt-5 divide-y divide-[rgba(233,227,215,0.08)] border">
                {ph.items.map((it) => (
                  <li key={it.h} className="grid gap-1 px-4 py-3 md:grid-cols-[9em_1fr] md:gap-4 md:px-5">
                    <span className="text-bone text-[0.92rem] font-medium">{it.h}</span>
                    <span className="text-bone-2 text-[0.9rem] leading-[1.8]">{it.d}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        {/* paper */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="paper rotate-[-0.6deg] p-7 md:p-9" data-reveal>
            <div className="flex items-baseline justify-between">
              <div className="font-mono text-[0.66rem] tracking-[0.2em] opacity-60">RULE SHEET · 每次开场逐条念出声</div>
              <div className="font-mono text-[0.66rem] opacity-60">v1.0</div>
            </div>
            <h3 className="serif mt-5 text-[1.5rem] leading-[1.3]">规则书</h3>
            <ol className="mt-5 space-y-[10px]">
              {RULES.map((r, i) => (
                <li key={i} className="grid grid-cols-[1.6em_1fr] gap-2 text-[0.95rem] leading-[1.75]">
                  <span className="font-mono text-[0.78rem] opacity-60">{i + 1}.</span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
            <div className="mt-7 border-t border-[rgba(26,22,19,0.2)] pt-5">
              <div className="font-mono text-[0.66rem] tracking-[0.2em] opacity-60">EXIT CONDITIONS · 任一触发即永久停止</div>
              <ul className="mt-3 space-y-2">
                {EXIT.map((e) => (
                  <li key={e} className="flex items-start gap-3 text-[0.9rem] leading-[1.7]">
                    <span className="mt-[6px] inline-block h-[11px] w-[11px] shrink-0 border border-[rgba(26,22,19,0.5)]" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-7 flex items-end justify-between">
              <div className="font-mono text-[0.66rem] opacity-60">
                签名 ______________
                <br />
                日期 ______________
              </div>
              <div className="font-mono text-[0.6rem] opacity-50">第 2 条与它的防卫反射冲突；第 6 条是兜底。</div>
            </div>
          </div>
        </div>
      </div>

      <Prose className="mt-14">
        <p>
          这份协议最反直觉的一点是：<strong>第一次召唤的产出应该接近零</strong>。你不是去拿东西的，你是去测量一个数——p。
          如果测出来 p 很高（它不守规则、你严重受创、现场留下痕迹），那么正确答案是路线 D 甚至 E，而不是「下次小心点」。
        </p>
      </Prose>

      <Callout label="关于「批量问」的一个技术细节">
        它的回答需要「看」（E07、E08）。十个问题分十次问，就是十次「看」、十次光环、十次临时性结束后的真空期；十个问题一次问，只有一次。
        所以协议里所有的「少召唤」，本质上都是在压缩它<strong>注视世界的总时长</strong>。
      </Callout>
    </Section>
  );
}

export type FactionId = "jia" | "yi" | "bing" | "ding";
export type ErrorKind = "信息性" | "交易性" | "关系性" | "结构性";

export interface FactionMeta {
  char: string;
  title: string;
  english: string;
  color: string;
  wash: string;
}

export const FACTIONS: Record<FactionId, FactionMeta> = {
  jia: {
    char: "甲",
    title: "资源方",
    english: "RESOURCE",
    color: "#de6b49",
    wash: "rgba(222, 107, 73, 0.12)",
  },
  yi: {
    char: "乙",
    title: "规则方",
    english: "AUTHORITY",
    color: "#c9ad78",
    wash: "rgba(201, 173, 120, 0.12)",
  },
  bing: {
    char: "丙",
    title: "同阵营",
    english: "COALITION",
    color: "#9dab92",
    wash: "rgba(157, 171, 146, 0.12)",
  },
  ding: {
    char: "丁",
    title: "第三方",
    english: "ONLOOKER",
    color: "#93918a",
    wash: "rgba(147, 145, 138, 0.12)",
  },
};

export interface Mine {
  id: string;
  index: string;
  title: string;
  year: string;
  kind: ErrorKind;
  targets: FactionId[];
  risk: number;
  trigger: "低" | "中" | "高";
  reach: "局部" | "多方";
  note: string;
  reprice: string;
}

export const MINES: Mine[] = [
  {
    id: "m1",
    index: "01",
    title: "错过的窗口",
    year: "七年前",
    kind: "信息性",
    targets: ["jia", "yi"],
    risk: 36,
    trigger: "低",
    reach: "局部",
    note: "当时没有把条件说清。它看起来像态度，其实更像一次没有完成的说明。",
    reprice: "把它还原成“时机的成本”，而不是“人格的缺陷”。",
  },
  {
    id: "m2",
    index: "02",
    title: "没有兑现的承诺",
    year: "五年前",
    kind: "关系性",
    targets: ["bing", "ding"],
    risk: 44,
    trigger: "中",
    reach: "多方",
    note: "承诺在别人那里仍然是债务，在你这里却已经被你自己注销。",
    reprice: "不要请求遗忘；给出一份对方可以验证的新偿付安排。",
  },
  {
    id: "m3",
    index: "03",
    title: "被误读的强硬",
    year: "三年前",
    kind: "信息性",
    targets: ["yi", "bing"],
    risk: 31,
    trigger: "低",
    reach: "多方",
    note: "你把它当成立场，别人把它当成敌意。两种版本都还没有被公开检验。",
    reprice: "承认它造成的感受，但只修订事实，不重写动机。",
  },
  {
    id: "m4",
    index: "04",
    title: "一份有瑕疵的文件",
    year: "两年前",
    kind: "结构性",
    targets: ["yi", "ding"],
    risk: 68,
    trigger: "高",
    reach: "多方",
    note: "它已经进入记录。改口没有意义，只有补正、承担与后续制度才能改变它的后果。",
    reprice: "把它从“秘密把柄”改成“可被管理的合规负债”。",
  },
  {
    id: "m5",
    index: "05",
    title: "被牺牲的盟友",
    year: "十八个月前",
    kind: "关系性",
    targets: ["bing", "jia"],
    risk: 53,
    trigger: "中",
    reach: "多方",
    note: "你保住了一次结果，却让一个人单独支付了代价。他未必恨你，但一定记得价格。",
    reprice: "补偿他失去的东西，并把“下一次谁承担”写进规则。",
  },
  {
    id: "m6",
    index: "06",
    title: "错误的资源分配",
    year: "十个月前",
    kind: "交易性",
    targets: ["jia", "bing"],
    risk: 47,
    trigger: "中",
    reach: "局部",
    note: "它不是道德错误，而是一笔持续流血的账。每多拖一个季度，修复成本就更高。",
    reprice: "用未来的收益权换今天的止血，不要用更多承诺盖住旧承诺。",
  },
  {
    id: "m7",
    index: "07",
    title: "未公开的真实账本",
    year: "现在",
    kind: "信息性",
    targets: ["jia", "yi", "bing", "ding"],
    risk: 86,
    trigger: "高",
    reach: "多方",
    note: "它同时连接四个决策方。你可以用它制造共识，也可以用它把所有分歧一次性变成共同敌人。",
    reprice: "先让独立第三方核验。不能核验的真相，只会先炸掉说话的人。",
  },
];

export const KIND_META: Record<
  ErrorKind,
  { mark: string; reversible: string; move: string; description: string }
> = {
  信息性: {
    mark: "↺",
    reversible: "高",
    move: "把事实变成共同知识",
    description: "误解、沉默、被误读的动机。只要证据完整，叙事仍有被重写的空间。",
  },
  交易性: {
    mark: "⇄",
    reversible: "中",
    move: "用未来换现在",
    description: "承诺、资源、时间。不能撤销，但可以折价、展期、替换或重新分配。",
  },
  关系性: {
    mark: "◇",
    reversible: "中低",
    move: "换接口，不强求原谅",
    description: "被忽视的盟友、被羞辱的对手。关系未必复原，利益却可以重新连接。",
  },
  结构性: {
    mark: "▦",
    reversible: "不可逆",
    move: "另设战场或接受沉没",
    description: "实力差、制度位置、已经发生的损失。它们不能被语言取消，只能被新结构稀释。",
  },
};

export interface MoveOption {
  id: string;
  index: string;
  name: string;
  english: string;
  thesis: string;
  operation: string;
  works: string[];
  breaks: string[];
  meters: { label: string; value: number }[];
  verdict: string;
}

export const MOVES: MoveOption[] = [
  {
    id: "disclose",
    index: "A",
    name: "总清算",
    english: "TOTAL DISCLOSURE",
    thesis: "把所有旧账在同一秒推上桌面，用一次信誉破产，换所有人对局面的重新定价。",
    operation:
      "统一口径、一次性公开可核验的部分、同步通知所有决策单元，并立刻提出新的结算框架。真正的难点从来不是“敢不敢说”，而是说完之后由谁维持秩序。",
    works: ["所有旧账共享同一条可核验的主叙事", "你保留了引爆后仍不可替代的承接能力", "各方联盟只是表面统一，内部各有自己的损失"],
    breaks: ["每颗雷指向不同的人，没有共同代表可以拍板", "证据有硬伤，或者混入了隐私与传闻", "爆完之后，你没有位置，也没有下一步安排"],
    meters: [
      { label: "上限", value: 5 },
      { label: "可控", value: 1 },
      { label: "反噬", value: 5 },
    ],
    verdict: "全盘一起爆，通常是情绪方案，不是策略方案。它适合做终局威慑，不适合作为第一手。",
  },
  {
    id: "threat",
    index: "B",
    name: "共同威胁",
    english: "COMMON THREAT",
    thesis: "不制造一个你控制不了的敌人，而是让一个已经存在的共同损失，变成所有人无法绕过的下一件事。",
    operation:
      "把旧账重新描述为旧秩序的维护成本。关键不是煽动恐惧，而是让每个决策方独立计算出：如果今天继续内斗，明天自己的损失会更大。威胁必须真实、可验证、有时间表。",
    works: ["存在一个真实且可被共同观测的外部风险", "各方都来不及单独退出，协调是唯一低成本选项", "你掌握最少但最关键的一环：秩序、信息或渠道"],
    breaks: ["威胁是伪造的，或者夸张到无法被核验", "你把自己做成所有人共同恐惧的对象", "新联盟只是暂时停火，没人处理旧账本身"],
    meters: [
      { label: "上限", value: 4 },
      { label: "可控", value: 3 },
      { label: "反噬", value: 4 },
    ],
    verdict: "共同威胁能制造停火，不能自动完成和解。先把停火变成谈判桌，再谈旧账如何并表。",
  },
  {
    id: "shift",
    index: "C",
    name: "新局置换",
    english: "BOARD SHIFT",
    thesis: "不在旧棋盘上求胜，而是创造一个新的价值轴。让旧败笔从“判决书”，变成“新局的基础设施”。",
    operation:
      "引入一项真实的新能力、新渠道、新合法性或新分配机制。它必须对不止一方产生未来收益，并且能让旧对手在新局中拥有位置。旧账仍然存在，只是相对于未来，它的定价被改变了。",
    works: ["你确实拥有一项别人无法独自复制的新资源", "旧对手也能从新局中获益，而不只是被迫原谅", "新局有独立于旧叙事的可验证进展"],
    breaks: ["新局只是逃避旧账的叙事，没有真实增量为证", "你把太多人排除在新收益之外，反而促成旧联盟", "旧账的合法风险随时可以穿透新结构"],
    meters: [
      { label: "上限", value: 5 },
      { label: "可控", value: 3 },
      { label: "反噬", value: 3 },
    ],
    verdict: "这是最像“逆转”的一条路，但它不是把棋翻面，而是把所有人带到一个你必须先建好的新棋盘。",
  },
  {
    id: "controlled",
    index: "D",
    name: "局部引爆",
    english: "CONTROLLED BLAST",
    thesis: "只引爆一颗最有解释力、又不至于让你失去承接能力的雷。用一次可承受的损失，向所有人发送新的价格信号。",
    operation:
      "选一笔证据最完整、最容易讲清、并且能代表其他旧账的事实。主动、有限、可核验地披露，同时承担明确的后果，再给出其他旧账的处理顺序。让第一颗雷成为制度起点，而不是情绪高潮。",
    works: ["你有能力吸收第一颗雷造成的最大损失", "第一颗雷能自然解释后面几笔账，而不需要十套说辞", "你同时准备了纠错动作，而不只是解释动作"],
    breaks: ["你选了一颗最大、最不可控的雷，只为证明自己不怕", "第一颗雷没有与任何人的未来利益发生联系", "对手能轻易把它隔离成你一个人的丑闻"],
    meters: [
      { label: "上限", value: 3 },
      { label: "可控", value: 5 },
      { label: "反噬", value: 2 },
    ],
    verdict: "最稳的一手不是引爆全部，而是让所有人知道：你可以引爆，也可以停手，而且你有能力收拾现场。",
  },
];

export const CONDITIONS = [
  {
    id: "c1",
    title: "同一叙事",
    english: "ONE STORY",
    detail: "这些旧账能用一句可核验的话被归因。如果需要十套解释，你就不是在清算，而是在制造十个战场。",
    test: "把每笔账写成一句话；超过三种归因，先合并。",
  },
  {
    id: "c2",
    title: "同一时区",
    english: "ONE CLOCK",
    detail: "你的执行窗口，必须短于对手完成协调、结盟、反击所需的时间。慢一秒，齐爆就变成逐个处理你。",
    test: "列出四个决策方各自最慢的审批环节。",
  },
  {
    id: "c3",
    title: "可核验事实",
    english: "VERIFIABLE",
    detail: "引爆点必须能被独立的第三方检验。只有你掌握的“真相”，在结构上等于传闻；传闻会先反噬说话的人。",
    test: "找出一个与利益无关、愿意出具确认的第三方。",
  },
  {
    id: "c4",
    title: "残余控制",
    english: "RESIDUAL POWER",
    detail: "爆完之后，必须仍有一项资源、渠道或秩序能力让别人需要你。没有残余控制，公开只会让你更轻。",
    test: "问自己：明天谁还必须回来找我，为什么？",
  },
  {
    id: "c5",
    title: "内部接口",
    english: "A WAY IN",
    detail: "至少一个对方决策单元，能从“重新谈你”中获得比继续执行旧命令更高的个人收益。你拆的是决策，不是人格。",
    test: "找到那个在旧安排里承担成本、却拿不到收益的人。",
  },
  {
    id: "c6",
    title: "承接能力",
    english: "CONTAINMENT",
    detail: "你有七十二小时的损失预算、应急安排与沟通节奏。必须先能承受余震，才有资格谈“一瞬逆转”。",
    test: "写下最坏 72 小时的资金、关系与时间上限。",
  },
];

export interface Phase {
  time: string;
  label: string;
  title: string;
  body: string;
  actions: string[];
  marker: string;
}

export const PHASES: Phase[] = [
  {
    time: "T−72H",
    label: "预置",
    title: "先造一个不靠爆炸也能活下去的位置",
    body: "齐爆的反面不是懦弱，是准备。你需要先确定损失上限、独立核验与谈判接口，否则所谓“一瞬”只是把失控提前。",
    actions: ["留出 72 小时的时间、现金与人身边界", "确认一份第三方可以核验的事实材料", "写下如果一切失败，你仍然保留什么"],
    marker: "BASE",
  },
  {
    time: "T−00:10",
    label: "接口",
    title: "先让一个必须执行旧命令的人，看见退路",
    body: "不要突袭全体。先与最承担成本、却最没有分配权的执行者沟通，让他知道新安排里有他的位置。你要松动的是执行层，不是制造恐慌。",
    actions: ["识别“承担成本但拿不到收益”的人", "只谈未来安排，不用隐私施压", "把对方的退路设计成你也能接受的条款"],
    marker: "SEAM",
  },
  {
    time: "T+00:00",
    label: "落子",
    title: "一个事实，一句规则",
    body: "只公开最能代表问题的可核验事实，并紧接着给出新的结算规则。证据越多不等于越有力量；把材料倒成十件事，只会让每个人挑出自己可以反驳的那一件。",
    actions: ["事实：短、准、可复核", "态度：承认已经发生的后果", "规则：明确下一步、时间表与责任"],
    marker: "THE MOVE",
  },
  {
    time: "T+00:30",
    label: "分化",
    title: "把惩罚精确地放回该承担的人身上",
    body: "不要向整个阵营宣战。让决策者承担决策，让执行者拥有纠正的机会。你要拆开的是一个临时联盟，而不是把本来可以中立的人推到一起。",
    actions: ["对事不对人，避免羞辱性语言", "给出可执行且有限的纠正通道", "不公开与公共风险无关的隐私"],
    marker: "SPLIT",
  },
  {
    time: "T+02:00",
    label: "稳盘",
    title: "让秩序，比混乱更可信",
    body: "爆炸会带来信息真空。谁先提供稳定的节奏，谁就先获得合法性。公布下一次更新、临时安排与损失边界，把混乱封进一个可管理的范围。",
    actions: ["只承诺能够兑现的时间点", "设一个对所有相关方公开的信息出口", "把人身安全与基本运作放在胜负之前"],
    marker: "ORDER",
  },
  {
    time: "T+72H",
    label: "并表",
    title: "把每一笔旧账，转成可以执行的条款",
    body: "旧账不能靠一次谈话消失，只能被转化成金额、期限、责任人、监督方式与下一次复盘。无法量化的，就转成一项可观察的行为承诺。",
    actions: ["旧账并表：金额、期限、责任、验证", "让每个接口获得可见的具体收益", "为“再次失败”预先写好处理方式"],
    marker: "REPRICE",
  },
  {
    time: "T+90D",
    label: "固化",
    title: "用制度，锁住这一次重新定价",
    body: "如果新分配只活在你的个人承诺里，它会在下一次冲突中失效。把它写进流程与激励，让足够多的人从维持新秩序中获得稳定收益。",
    actions: ["公开可追踪的进展，而不是姿态", "把共同收益分给足够的留下者", "留下复盘记录：哪些账仍不可逆"],
    marker: "LOCK",
  },
];

export interface Persona {
  id: string;
  faction: FactionId;
  short: string;
  name: string;
  role: string;
  wants: string;
  fears: string;
  price: string;
  quote: string;
  kind: "主决策者" | "执行者" | "继任者" | "制衡者";
}

export const PERSONAS: Persona[] = [
  {
    id: "jia",
    faction: "jia",
    short: "甲",
    name: "甲 · 签字人",
    role: "资源方主决策者 / 阵营甲",
    wants: "保持资源配置权，不让过去的投入变成坏账。",
    fears: "在你的问题上失去其他合伙人的信任。",
    price: "一份能对外解释的退出方案，而不是一次公开难堪。",
    quote: "先把桌上的东西收好；至于谁对谁错，可以以后再谈。",
    kind: "主决策者",
  },
  {
    id: "jia-2",
    faction: "jia",
    short: "甲A",
    name: "甲 · 执行人",
    role: "资源方执行层 / 真正推动事情的人",
    wants: "下一次仍然被需要，同时不再为不属于自己的决定背锅。",
    fears: "被当成唯一责任人推出门外。",
    price: "清晰的授权边界，以及一个不针对执行层的纠错通道。",
    quote: "命令不是我下的，但文件是我签的。你让我怎么继续？",
    kind: "执行者",
  },
  {
    id: "jia-3",
    faction: "jia",
    short: "甲B",
    name: "甲 · 接班候选",
    role: "资源方内部继任者 / 想改写旧秩序",
    wants: "一次可以署名的功绩，证明自己不是旧时代的延长线。",
    fears: "继续被旧人的历史绑定，永远无法获得主导权。",
    price: "在新规则里拥有真实位置，而不只是替你传话。",
    quote: "旧账不是我的账。但如果新局成立，我可以是那个签字的人。",
    kind: "继任者",
  },
  {
    id: "yi",
    faction: "yi",
    short: "乙",
    name: "乙 · 机构",
    role: "规则方 / 以程序与公信力为生命",
    wants: "完整的程序、可复核的证据与值得记录的整改。",
    fears: "公信力再次被一次未经核验的指控拖下水。",
    price: "可被检验的事实与具体纠错动作，而不是激烈叙事。",
    quote: "结论可以不站在你这边，但程序必须先走完。",
    kind: "主决策者",
  },
  {
    id: "yi-1",
    faction: "yi",
    short: "乙A",
    name: "乙 · 经办人",
    role: "规则方执行层 / 所有细节的实际承担者",
    wants: "把问题在程序内部解决，不让个人成为典型案例。",
    fears: "被公开点名，职业生涯成为这次清算的代价。",
    price: "一个内部纠正与对外说明可以同时成立的空间。",
    quote: "我按流程做了。现在流程能不能也保护我？",
    kind: "执行者",
  },
  {
    id: "yi-2",
    faction: "yi",
    short: "乙B",
    name: "乙 · 监督端",
    role: "规则方制衡者 / 不忠于任何一方",
    wants: "找到一个能让制度显得有效的案例。",
    fears: "被上级或强势方要求选择性执法。",
    price: "可以公开记录的整改结果与一致性。",
    quote: "如果你愿意接受同样的标准，这件事就有得谈。",
    kind: "制衡者",
  },
  {
    id: "bing",
    faction: "bing",
    short: "丙",
    name: "丙 · 公开盟友",
    role: "同阵营代表 / 与你共享名义，不共享损失",
    wants: "维持阵营身份与共同收益，同时避免被你拖入旧账。",
    fears: "在公开场合失去位置，或被要求替你承担全部后果。",
    price: "一个不必背叛立场、又能实际退出的解释框架。",
    quote: "我会支持你，但别让我站第一排。",
    kind: "主决策者",
  },
  {
    id: "bing-2",
    faction: "bing",
    short: "丙A",
    name: "丙 · 地方利益",
    role: "同阵营地方网络 / 看实际分配做事",
    wants: "稳定分成、优先权与可预测的未来。",
    fears: "你与资源方的重组把它的份额抽走。",
    price: "把新秩序里的具体利益写清楚，而不是继续讲共同愿景。",
    quote: "口号之后，账怎么算？",
    kind: "执行者",
  },
  {
    id: "bing-3",
    faction: "bing",
    short: "丙B",
    name: "丙 · 少壮派",
    role: "同阵营内部挑战者 / 旧秩序的潜在清盘人",
    wants: "获得上升通道，用新规则取代老人之间的旧默契。",
    fears: "旧账被重新盖住，自己继续等下一个十年。",
    price: "一个明确的新位置，以及一次真正的授权。",
    quote: "我们不必按他们那一套继续。",
    kind: "继任者",
  },
  {
    id: "ding",
    faction: "ding",
    short: "丁",
    name: "丁 · 第三方",
    role: "观望者 / 事后合法性与资源的来源",
    wants: "低风险、可解释、能随时退出的新安排。",
    fears: "过早站队，成为你和旧对手之间的附带损失。",
    price: "清晰的退出条款与看得见的下一轮。",
    quote: "先给我看下一轮，再谈你过去发生了什么。",
    kind: "主决策者",
  },
  {
    id: "ding-1",
    faction: "ding",
    short: "丁A",
    name: "丁 · 观望资本",
    role: "第三方资金 / 只看风险与流动性",
    wants: "可计算的下行边界，不要求相信你的故事。",
    fears: "刚刚进入，就替你承接无法量化的旧账。",
    price: "优先权、保护条款或一份能被第三方审计的隔离方案。",
    quote: "不要告诉我你会赢；告诉我我最多会损失什么。",
    kind: "执行者",
  },
  {
    id: "ding-2",
    faction: "ding",
    short: "丁B",
    name: "丁 · 叙事场",
    role: "第三方舆论 / 决定事件如何被记住",
    wants: "简单、稳定、能够反复验证的事实序列。",
    fears: "今天替你喝彩，明天发现自己被利用。",
    price: "一致的证据、兑现的行动，以及可复查的时间线。",
    quote: "我要一个能重复的故事，不是一场精彩的爆炸。",
    kind: "制衡者",
  },
];

export const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  jia: { x: 586, y: 158 },
  yi: { x: 556, y: 414 },
  bing: { x: 174, y: 154 },
  ding: { x: 204, y: 414 },
  "jia-2": { x: 700, y: 98 },
  "jia-3": { x: 704, y: 218 },
  "yi-1": { x: 668, y: 490 },
  "yi-2": { x: 544, y: 514 },
  "bing-2": { x: 76, y: 92 },
  "bing-3": { x: 84, y: 218 },
  "ding-1": { x: 88, y: 486 },
  "ding-2": { x: 316, y: 510 },
};

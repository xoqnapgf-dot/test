export type Evidence = {
  id: string;
  quote: string;
  trait: string;
  implication: string;
  tag: `力量` | `服从` | `风险` | `可用`;
};

export const EVIDENCE: Evidence[] = [
  {
    id: `E01`,
    quote: `他们的脑袋不断的挣扎，看起来似乎想要解除这不同寻常的召唤，可是现在的局面已经是他们做不了主了。`,
    trait: `启动即失控`,
    implication: `召唤者 ≠ 控制者。你的控制权只存在于「按下按钮之前」——之后的一切由它和局面决定。`,
    tag: `风险`,
  },
  {
    id: `E02`,
    quote: `湖面上的飞蛾还有水中的盲鱼迅速聚聚成团，血肉之间迅速黏连。最终它们形成了一只六米多高的血肉模糊的触手。`,
    trait: `借现场生物质显形，持续增生`,
    implication: `显形会消耗、改造现场的生命。离人越近，可供它「取材」的就越可能是人。`,
    tag: `风险`,
  },
  {
    id: `E03`,
    quote: `如同一堵墙的实质的气息瞬间盖在了所有人的心房之上。「哒哒哒」牙齿碰撞声不断响起。`,
    trait: `在场即压迫（被动光环）`,
    implication: `没有「安全观摩」这回事。只要在场，普通人就是受害者；老练的信徒也只是「带着畏惧」。`,
    tag: `风险`,
  },
  {
    id: `E04`,
    quote: `仿佛感觉到自己的存在出现危险，巨大的触手微微一抖……几百号人在这瞬间悄无声息的撕裂成两般。`,
    trait: `反射性、无差别、无声的防卫杀伤`,
    implication: `它不需要「决定」杀人。威胁到它的媒介就等于触发。这是条件反射，不是命令，所以你拦不住。`,
    tag: `力量`,
  },
  {
    id: `E05`,
    quote: `「安娜，好久不见了，我真的好想你。」触手身上几十张嘴巴缓缓张来说到，语气中充满着对她的爱意。`,
    trait: `对特定人的强烈情感依附`,
    implication: `它的服从来源是感情，不是契约。感情可以让它顺从，也可以让它「为你好」。`,
    tag: `服从`,
  },
  {
    id: `E06`,
    quote: `「抱歉安娜，你不能回来，我看到了未来的碎片，如果你回来，你的下场会非常的凄惨，我不想你那样的结局。」`,
    trait: `家长式否决`,
    implication: `它会用自己对你福祉的判断覆盖你的直接指令——而且它掌握你没有的信息（未来）。`,
    tag: `服从`,
  },
  {
    id: `E07`,
    quote: `「抱歉，有点走神了，我在听。」……「稍微等我一会，我需要看到更多，才能详细的回答你这个问题。」`,
    trait: `有自己的好奇心与议程`,
    implication: `它随时会把注意力转向你没要求的东西。它「想弄明白」的冲动比你的问题优先。`,
    tag: `风险`,
  },
  {
    id: `E08`,
    quote: `空中巨大的月亮……变成了一颗有着黄色瞳孔的眼睛……地球上所有的知识在这一刻都被它看到并且彻底理解。……他们的理智开始迅速的减少，极度的恐慌开始笼罩了所有人的心头。`,
    trait: `注视即灾害；全知是它的工具，也是全人类的伤害源`,
    implication: `「问它问题」也不是免费的。它回答之前要「看」，而它的「看」会波及它视野里的所有人。`,
    tag: `力量`,
  },
  {
    id: `E09`,
    quote: `时间在这一刻停止，紧接着开始迅速倒叙……此时的时间回到了三分钟以前，没有任何人看到天上的巨大眼球。`,
    trait: `短程时间回溯，可抹除事件与记忆`,
    implication: `这是唯一的「撤销键」。但按键的是它，不是你——它是在安娜喊「冷静点」之后才按的。`,
    tag: `可用`,
  },
  {
    id: `E10`,
    quote: `那些把查尔斯召唤出来的白化孩童此时仿佛已经支撑不住，他们的身体正在逐渐开裂……整棵大树开始分崩离析，如同蜡烛般迅速融化。`,
    trait: `显形是临时的；媒介会被耗尽`,
    implication: `它会走，你会留下。代价落在媒介上。你的全部安全只在它在场的那几分钟里成立。`,
    tag: `风险`,
  },
  {
    id: `E11`,
    quote: `「原来地表的时间跟地海的时间是相反的，我现在的位置已是终焉，而你处于的时间正在过去……人类的结局已经注定了。」`,
    trait: `它站在时间终点看你`,
    implication: `它知道你的结局。你对它没有任何信息优势，没有「惊喜」，也不可能欺骗它。`,
    tag: `服从`,
  },
  {
    id: `E12`,
    quote: `本应该是液体的水面此刻却如同红地毯般，托着她缓缓前进。`,
    trait: `乐意为所爱之人做精细的小事`,
    implication: `小尺度、低可见度的物理操作是可用的，而且不需要你开口——这是最安全的那一类「听话」。`,
    tag: `可用`,
  },
];

export type Interaction = {
  said: string;
  response: string;
  result: string;
  type: string;
  ok: boolean | null;
};

export const INTERACTIONS: Interaction[] = [
  {
    said: `「我跟你说话呢！你听到没有！」`,
    response: `「抱歉，有点走神了，我在听。」`,
    result: `即时服从`,
    type: `注意力召回`,
    ok: true,
  },
  {
    said: `「我不管你现在在哪，现在马上把我送回去！」`,
    response: `「抱歉安娜，你不能回来……我不想你那样的结局。」`,
    result: `拒绝`,
    type: `与它对你福祉的判断冲突`,
    ok: false,
  },
  {
    said: `「冷静点！你想把地球都炸了吗？别忘了过去的你还在呢！」`,
    response: `时间立刻倒转三分钟，事件被抹除。`,
    result: `即时且彻底`,
    type: `制止 / 撤销（附带它在意的后果）`,
    ok: true,
  },
  {
    said: `（没有人要求）`,
    response: `劈山、撕裂数百人；抬头看月亮；把湖面铺成红毯。`,
    result: `自发行为`,
    type: `自主议程`,
    ok: null,
  },
];

export type LadderStep = {
  label: string;
  reliability: number;
  note: string;
};

export const LADDER: LadderStep[] = [
  { label: `制止 / 撤销`, reliability: 92, note: `「停」「冷静」「倒回去」。文本里唯一一次「立刻且彻底」的服从。` },
  { label: `注意力召回`, reliability: 85, note: `「听我说」。有效，但需要你主动，而且它会再次走神。` },
  { label: `为你做的小事`, reliability: 80, note: `铺红毯。它主动做；你要求了大概率也做。低可见度。` },
  { label: `回答问题`, reliability: 65, note: `文本无直接样本，但「我需要看到更多才能回答」说明它愿意答——代价是「看」。` },
  { label: `违背它判断的大请求`, reliability: 5, note: `「送我回去」。它拒绝，理由是「为你好」，并且它有你没有的信息。` },
];

export type Caste = {
  key: string;
  name: string;
  en: string;
  desc: string;
  control: string;
  here: boolean;
  target: boolean;
};

export const CASTES: Caste[] = [
  {
    key: `oracle`,
    name: `神谕`,
    en: `Oracle`,
    desc: `只回答问题，不行动。`,
    control: `最容易「装箱」；可用「难找但易验证」的问题持续校准它的可靠性。`,
    here: false,
    target: true,
  },
  {
    key: `genie`,
    name: `精灵`,
    en: `Genie`,
    desc: `执行一条高层命令，然后等待下一条。`,
    control: `需要理解你的意图，否则「曲解执行」；可要求先预览再执行。`,
    here: true,
    target: false,
  },
  {
    key: `sovereign`,
    name: `主权者`,
    en: `Sovereign`,
    desc: `自主地在世界中追求自己的长期目标。`,
    control: `大部分控制手段失效；「必须第一次就做对」。`,
    here: true,
    target: false,
  },
  {
    key: `tool`,
    name: `工具`,
    en: `Tool`,
    desc: `没有目标的系统。`,
    control: `不适用——它显然有目标、有感情、有好奇心。`,
    here: false,
    target: false,
  },
];

export type Channel = {
  title: string;
  fact: string;
  meaning: string;
  verified: boolean;
};

export const CHANNELS: Channel[] = [
  {
    title: `地震与次声台网`,
    fact: `全面禁核试条约组织（CTBTO）的国际监测系统规划 321 个台站 + 16 个实验室，分布于 89 国，约九成已运行。设计阈值为 1 千吨 TNT 当量，实际远低于此：2006 年朝鲜约 0.6 千吨的试验（相当于 4.1 级地震）被 22 个台站捕获，5 小时内完成定位。此外还有 150 余站的全球地震台网与各国国家台网。`,
    meaning: `一座山被劈开——哪怕切口本身「无声」，两半在重力下错动、坍塌就是地震源——数分钟到数小时内会被标定位置。`,
    verified: true,
  },
  {
    title: `商业与公共卫星`,
    fact: `Planet Labs 的 PlanetScope 星座（200 余颗）近乎每日以约 3–3.7 米分辨率覆盖全部陆地；SkySat 可对同一地点一天多次拍摄 50 厘米级影像；加上 Sentinel-2（10 米）、Landsat 等公共卫星，可随时回溯比对。`,
    meaning: `地貌改变在 24–72 小时内会被影像确认，并且能精确到「哪一天开始不一样的」。`,
    verified: true,
  },
  {
    title: `通信、支付与身份`,
    fact: `手机基站与定位记录、实名制、支付流水、车牌识别、公共监控——这些是任何一国执法机构的常规手段，足以回答「当时谁在那里」。`,
    meaning: `识别你通常不需要几天。文本里大主教掏出的那部手机，在现实里是你口袋里的那部。`,
    verified: true,
  },
  {
    title: `人`,
    fact: `幸存者、路人、无人机爱好者、社交媒体。文本中「几百号人」的目击者，在现实里会在几分钟内发出视频。`,
    meaning: `舆论先于机构到场，但机构的反应会因舆论而更快、更重。`,
    verified: true,
  },
  {
    title: `群体效应（如果它「看」了世界）`,
    fact: `文本中它看向月亮的三分钟里，「地球上的所有人类都抬头看向了天空」。这是一个全球同时发生、无法归因的集体恐慌事件。回溯抹除了那一次——但回溯是它的决定，不是机制保证。`,
    meaning: `一次没被抹除的「注视」，就是人类历史上最大的一次集体创伤事件，而起点在你。`,
    verified: false,
  },
];

export type TimelineItem = {
  t: string;
  title: string;
  desc: string;
};

export const TIMELINE: TimelineItem[] = [
  { t: `T + 0 – 15 分钟`, title: `目击与扩散`, desc: `报警、视频上传、本地群聊炸开。你还在现场，它可能还在。` },
  { t: `T + 1 – 6 小时`, title: `封控与标定`, desc: `地方警力 / 武警 / 军队封锁；地震事件被台网标定；媒体到达外围。` },
  { t: `T + 24 – 72 小时`, title: `升级为国家级事件`, desc: `卫星影像确认地貌改变；现场所有通信、支付、车辆记录被调取；专案组成立。` },
  { t: `T + 1 – 4 周`, title: `你被识别`, desc: `剩下三种剧本：控制（最可能——你是「战略资产」）、消除（如果他们判断无法控制）、谈判（如果他们判断你能反制）。` },
  { t: `之后`, title: `它不在场的每一天`, desc: `它在场时没人敢动你。它不在场时，你只是一个人。任何理性的对手都会等它走了再来。` },
];

export type Strategy = {
  key: string;
  name: string;
  tagline: string;
  scores: { gain: number; exposure: number; casualty: number; survival: number; reversible: number };
  ending: string;
  verdict: string;
  tone: `danger` | `warn` | `best` | `good` | `neutral`;
};

export const STRATEGIES: Strategy[] = [
  {
    key: `loud`,
    name: `高调 / 武力`,
    tagline: `威慑、统治、公开示范`,
    scores: { gain: 9, exposure: 10, casualty: 9, survival: 2, reversible: 1 },
    ending: `T+4 周内被控制或消除；或成为某个邪教的「神」——而邪教和你一样控制不了它。`,
    verdict: `短期收益最高，长期几乎必死。`,
    tone: `danger`,
  },
  {
    key: `guardian`,
    name: `守护者 / 依赖`,
    tagline: `让它常驻，替你处理威胁`,
    scores: { gain: 6, exposure: 8, casualty: 8, survival: 4, reversible: 2 },
    ending: `防卫反射会把敲门的警察撕成两半；长期暴露侵蚀你的理智；你从主人变成宠物。`,
    verdict: `把「它爱你」误当成「它听你」的典型结局。`,
    tone: `warn`,
  },
  {
    key: `oracle`,
    name: `安静神谕`,
    tagline: `只问不做，极少召唤，人类执行`,
    scores: { gain: 8, exposure: 3, casualty: 2, survival: 8, reversible: 7 },
    ending: `十年后你是一个「运气好得合理」的健康富人，没人知道为什么。`,
    verdict: `期望价值最高的路线——前提是你有纪律。`,
    tone: `best`,
  },
  {
    key: `once`,
    name: `一次性 / 封印`,
    tagline: `召唤一次，批量问完，永不再召`,
    scores: { gain: 6, exposure: 2, casualty: 1, survival: 9, reversible: 9 },
    ending: `放弃期权价值，换取最低的累积风险。如果单次灾难概率高于约 5%，这才是最优解。`,
    verdict: `适合「第一次测试结果不好」的情况。`,
    tone: `good`,
  },
  {
    key: `never`,
    name: `不召唤`,
    tagline: `基线`,
    scores: { gain: 0, exposure: 0, casualty: 0, survival: 7, reversible: 10 },
    ending: `一切照旧。你保留了一个你永远不会用的按钮。`,
    verdict: `比前两条都好。这本身就是结论的一部分。`,
    tone: `neutral`,
  },
];

export type Rewrite = {
  bad: string;
  why: string;
  good: string | null;
};

export const REWRITES: Rewrite[] = [
  {
    bad: `让我变得有钱。`,
    why: `行动请求 + 无范围。它会用它的方式「让你有钱」——文本里它的方式是劈山。`,
    good: `只回答，不要做任何事：未来 12 个月里，哪三家已上市公司会因为我现在不知道的原因被市场重新定价？理由是什么？`,
  },
  {
    bad: `保护我。`,
    why: `激活的是防卫反射。被「保护」的代价是任何靠近你的人。`,
    good: `只回答：未来一年里，我最可能遇到的三种危险是什么？我自己能做什么预防？`,
  },
  {
    bad: `治好我妈。`,
    why: `它亲自动手。它用飞蛾和盲鱼造身体——你不会喜欢它对「治好」的理解。`,
    good: `只回答：以现有医学，我母亲这个病最有效的方案是什么？她的医生目前缺的关键信息是什么？`,
  },
  {
    bad: `让我长生不老。`,
    why: `身体改造 + 绝对词。没有任何一种你愿意接受的字面执行方式。`,
    good: `只回答：以人类能执行的手段，最能延长我健康寿命的三件事是什么？不要碰我的身体。`,
  },
  {
    bad: `告诉我未来。`,
    why: `无范围的「看」。文本里它为了「看到更多」把月亮变成了眼睛。`,
    good: `只回答：如果我下个月签这份合同，一年后最可能的结果是什么？除此之外不要看别的。`,
  },
  {
    bad: `你到底是什么？`,
    why: `好奇心的风险。它可能选择「展示」而不是「解释」。`,
    good: `用我能承受的方式、用语言回答：你是什么？不要展示，不要让我看到任何东西。`,
  },
  {
    bad: `帮我报复他。`,
    why: `它没有「吓唬一下」这个档位。`,
    good: null,
  },
  {
    bad: `把那座山推平。`,
    why: `地质级动作 = 被探测 = 结束。见第三节。`,
    good: null,
  },
];

export type Source = {
  n: number;
  label: string;
  detail: string;
  url?: string;
  kind: `文本` | `研究` | `机构` | `法律` | `报道`;
};

export const SOURCES: Source[] = [
  {
    n: 1,
    label: `狐尾的笔《诡秘地海》第九百七十三章「树」及前后文`,
    detail: `番茄小说连载。本页所有引文均来自用户提供的阅读截图，逐字核对。作品基本设定（查尔斯·里德 / 高志明成神、安娜即其妻赵佳佳、基金会与地海的收容逻辑）另据公开书评与目录页交叉确认。`,
    url: `https://www.sohu.com/a/874610372_121698175`,
    kind: `文本`,
  },
  {
    n: 2,
    label: `Nick Bostrom, Superintelligence (2014), 第 10 章 Oracles, genies, sovereigns, tools`,
    detail: `四类「种姓」的定义与各自的控制难度：神谕最易装箱；精灵需理解意图、可预览；主权者多数控制手段失效、必须一次做对。`,
    url: `https://www.lesswrong.com/posts/yTy2Fp8Wm7m8rHHz5/superintelligence-15-oracles-genies-and-sovereigns`,
    kind: `研究`,
  },
  {
    n: 3,
    label: `CTBTO 关于朝鲜核试验探测的公开说明；Arms Control Association (2012) 议题简报；UCS 事实清单`,
    detail: `IMS 规划 321 站 + 16 实验室、89 国；2006 年 0.6 千吨试验被 22 站探测、5 小时内定位；某些区域可探测至 10 吨级。`,
    url: `https://www.ctbto.org/resources/for-the-media/press-releases/ctbtos-detection-north-korea`,
    kind: `机构`,
  },
  {
    n: 4,
    label: `Planet Labs 产品页；NASA CSDA 供应商说明`,
    detail: `PlanetScope 近乎每日覆盖全部陆地，约 3–3.7 米分辨率；SkySat 50 厘米、一天多次重访。`,
    url: `https://www.earthdata.nasa.gov/about/csda/vendor-planet`,
    kind: `机构`,
  },
  {
    n: 5,
    label: `Killingsworth, Kahneman & Mellers (2023). Income and emotional well-being: A conflict resolved. PNAS 120(10)`,
    detail: `33,391 名美国在职成年人的数据：只有最不快乐的约 20% 在约 10 万美元处出现平台；其余人群幸福感随收入对数继续上升。前作：Kahneman & Deaton (2010) 约 7.5 万美元平台；Killingsworth (2021) 无平台。`,
    url: `https://www.pnas.org/doi/10.1073/pnas.2208661120`,
    kind: `研究`,
  },
  {
    n: 6,
    label: `《中华人民共和国证券法》（2019 修订）第五十条、五十二条、五十三条；两高《关于办理内幕交易、泄露内幕信息刑事案件具体应用法律若干问题的解释》`,
    detail: `禁止对象同时包括「内幕信息的知情人」与「非法获取内幕信息的人」；司法解释把「交易明显异常且无正当理由或正当信息来源」作为认定要件之一。`,
    kind: `法律`,
  },
  {
    n: 7,
    label: `Nathaniel Rich, The Luckiest Woman on Earth, Harper's；AP / NBC 报道；Wikipedia 词条`,
    detail: `Joan Ginther 1993–2010 年四次中得得州彩票大奖共 2,040 万美元。彩票委员会从未立案，但统计学家、记者仍对其穷追不舍——反常本身就是暴露。`,
    url: `https://harpers.org/2016/01/the-luckiest-woman-on-earth/`,
    kind: `报道`,
  },
];

export const NAV = [
  { id: `define`, n: `01`, label: `定义它` },
  { id: `obey`, n: `02`, label: `听话几分` },
  { id: `world`, n: `03`, label: `世界的回应` },
  { id: `self`, n: `04`, label: `你会怎样` },
  { id: `utility`, n: `05`, label: `利益是什么` },
  { id: `strategy`, n: `06`, label: `策略比较` },
  { id: `protocol`, n: `07`, label: `神谕协议` },
  { id: `wish`, n: `08`, label: `怎么问` },
  { id: `ethics`, n: `09`, label: `底线` },
  { id: `end`, n: `10`, label: `结论与来源` },
];

export type Confidence = "confirmed" | "inferred" | "disputed" | "supplement";

export type PageKey =
  | "overview"
  | "world"
  | "cultivation"
  | "artifacts"
  | "characters"
  | "power"
  | "chronicle"
  | "sources";

export interface ConfidenceMeta {
  label: string;
  short: string;
  description: string;
  className: string;
  dot: string;
}

export const confidenceMeta: Record<Confidence, ConfidenceMeta> = {
  confirmed: {
    label: "已确认",
    short: "确认",
    description: "原文明确陈述，或多处独立信源互相印证。",
    className: "border-jade/35 bg-jade/8 text-jade-2",
    dot: "bg-jade",
  },
  inferred: {
    label: "合理推测",
    short: "推测",
    description: "有直接依据，但需要外推或估算才能得出。",
    className: "border-gold/30 bg-gold/8 text-gold-2",
    dot: "bg-gold",
  },
  disputed: {
    label: "存疑",
    short: "存疑",
    description: "证据不足、信源单一，或与其他材料存在张力。",
    className: "border-cinnabar/40 bg-cinnabar/9 text-cinnabar-2",
    dot: "bg-cinnabar",
  },
  supplement: {
    label: "资料补充",
    short: "补充",
    description: "来自底本之外的公开资料，用于补足背景，未逐章核验。",
    className: "border-[#8d99a8]/30 bg-[#8d99a8]/8 text-[#b7c2cf]",
    dot: "bg-[#8d99a8]",
  },
};

export const site = {
  brand: "龙符·天宪考",
  seal: "龍符",
  kicker: "世界观与战力考据库",
  title: "一符定天宪，万界问真龙。",
  description:
    "以梦入神机《龙符》为底本，拆解世界嵌套、修行层级、法宝谱系与主角终局。每一条判断都保留证据等级，也保留尚未解决的矛盾。",
  edition: "独立考据版 · 2026 · v1.2",
  novel: {
    title: "龙符",
    author: "梦入神机",
    authorRealName: "王钟",
    genre: "东方玄幻",
    platform: "纵横中文网",
    serialized: "2015.12.31 — 2018.01.25",
    chapters: "1153 章",
    words: "约 359 万字",
    adaptation: "漫画《龙符之王道天下》",
    premise:
      "无尽大陆，大永王朝。天符大帝古踏仙以“替天运转法则”定鼎天下，十九位皇子在夺嫡的阴影中彼此窥伺。最没有母族依靠的十九皇子古尘沙，在深宫装疯自保，却意外得到祭天符诏，习得天子封神术。从一部功法的逆袭开始，故事一路抬升到道境三十六变、诸天万界、不朽十层，最终指向一个关于“谁有资格制定规则”的问题。",
    themes: ["众生成龙", "补天与革天", "规则与反抗", "心灵自足"],
  },
  sourceDoc: {
    title: "《龙符》世界观与战力综合分析",
    repo: "zhishixuebao2026 / testonly",
    url: "https://github.com/zhishixuebao2026/testonly",
    note: "本站主体框架与逐项判定来自该文档；作品背景与人物补遗来自公开百科及书评，已在条目上标注。",
  },
};

export const navItems: {
  key: PageKey;
  href: string;
  index: string;
  label: string;
  en: string;
  description: string;
}[] = [
  { key: "overview", href: "#/", index: "00", label: "天宪总览", en: "OVERVIEW", description: "先读结论，再看证据" },
  { key: "world", href: "#/world", index: "01", label: "世界结构", en: "COSMOLOGY", description: "微尘到天界，有限与无限" },
  { key: "cultivation", href: "#/cultivation", index: "02", label: "修行体系", en: "CULTIVATION", description: "三十六变与不朽十层" },
  { key: "artifacts", href: "#/artifacts", index: "03", label: "法宝·灵物", en: "RELICS", description: "龙符、三神器、无尽之宝与灵物志" },
  { key: "characters", href: "#/characters", index: "04", label: "人物图谱", en: "PERSONAE", description: "境界、战绩与关系网络" },
  { key: "power", href: "#/power", index: "05", label: "战力判定", en: "VERDICT", description: "量化数据与终局五步" },
  { key: "chronicle", href: "#/chronicle", index: "06", label: "剧情·势力", en: "CHRONICLE", description: "从大永王朝到人间界" },
  { key: "sources", href: "#/sources", index: "07", label: "考据说明", en: "METHOD", description: "信源分级、异文与待补" },
];

/* ------------------------------------------------------------------ */
/* 世界结构                                                            */
/* ------------------------------------------------------------------ */

export interface WorldLevel {
  id: string;
  numeral: string;
  name: string;
  en: string;
  relation: string;
  cumulative: string;
  creation: string;
  confidence: Confidence;
  chapter: string;
  note: string;
  isBreak?: boolean;
  isTop?: boolean;
}

export const worldLevels: WorldLevel[] = [
  {
    id: "dust",
    numeral: "01",
    name: "微尘世界",
    en: "DUST WORLD",
    relation: "基本单位",
    cumulative: "1",
    creation: "神级强者（道境三十变·开辟洞天）可造",
    confidence: "confirmed",
    chapter: "世界阶梯总述",
    note: "底部锚点尚未钉住：已知有的微尘世界内“有许多星球”“浩瀚星空”，尺度可以横跨恒星系到星系，区间过宽。",
  },
  {
    id: "small",
    numeral: "02",
    name: "小千世界",
    en: "LESSER CHILIOCOSM",
    relation: "= 1,000 微尘世界",
    cumulative: "10³ 微尘",
    creation: "数位神级 + 无数弟子 + 数千年祭祀",
    confidence: "confirmed",
    chapter: "世界阶梯总述",
    note: "倍率链最干净的一格：小千与微尘之间是明确的千倍关系，不是模糊形容。",
  },
  {
    id: "middle",
    numeral: "03",
    name: "中千世界",
    en: "GREATER CHILIOCOSM",
    relation: "= 1,000 小千世界",
    cumulative: "10⁶ 微尘",
    creation: "天地大运集中 + 无数神级圣人 + 从洪荒至今",
    confidence: "confirmed",
    chapter: "第534章等",
    note: "全书目前唯一确认由势力造出的“真正中千世界”是天地玄门。天寿单人可造的表述与此冲突，见考据页。",
  },
  {
    id: "great",
    numeral: "04",
    name: "大千世界",
    en: "GREAT CHILIOCOSM",
    relation: "断层 · 非倍数关系",
    cumulative: "无法由 1,000 个中千推出",
    creation: "非人力可造，混沌大爆炸自然产生",
    confidence: "confirmed",
    chapter: "世界阶梯总述",
    note: "三大天尊联手也只能造中千、终生无法转化为大千。这道断层是设定，不是描写疏漏。",
    isBreak: true,
  },
  {
    id: "tianyuan",
    numeral: "05",
    name: "天元境界",
    en: "EMPYREAN PRIMACY",
    relation: "= 1 大千世界（一元之力）",
    cumulative: "1 元",
    creation: "天元生物本身即等于大千世界",
    confidence: "confirmed",
    chapter: "百科境界条目 / 底本 §3.2",
    note: "祭天符诏、洪荒龙门、鸿蒙树三大神器也被归入这一量级。天元以“元”为战力单位。",
  },
  {
    id: "tianyuan-cap",
    numeral: "06",
    name: "天元上限",
    en: "EMPYREAN LIMIT",
    relation: "= 亿元之力（10⁸ 大千世界）",
    cumulative: "10⁸ 大千",
    creation: "仍属天元，不构成质变",
    confidence: "confirmed",
    chapter: "第1087章",
    note: "数量堆到一亿个元，仍没有跨出天元。这里用“量”画出了天元的天花板。",
  },
  {
    id: "heaven",
    numeral: "07",
    name: "天界 · 无尽大陆",
    en: "THE ENDLESS CONTINENT",
    relation: "质变 · “再多的大千世界”也比不上",
    cumulative: "不可由大千数量堆出",
    creation: "全书仅此一个",
    confidence: "confirmed",
    chapter: "世界阶梯总述 / 第697章",
    note: "天界并非“更大的大千”，而是层级跃迁。它与真不朽、天界境构成另一重对应关系。",
    isTop: true,
  },
];

export const baseStrengthEvidence = [
  {
    title: "决定性锚点",
    chapter: "第2章",
    text: "尚未修炼道境功法的古尘沙被公鸡抓伤，皮肉被抓下一大块，需持匕首才能反杀，文中直言“缚鸡之力”。完全落在现实生理伤害范围内。",
    tone: "confirmed" as Confidence,
  },
  {
    title: "反证锚点",
    chapter: "第2章 · 三十六变纲要",
    text: "“刀枪不入”要到第三变铜皮铁骨才获得。若世界材质本身偏离现实，这一变就失去意义；它的存在反过来证明常人层级遵循现实物理。",
    tone: "confirmed" as Confidence,
  },
  {
    title: "辅助锚点",
    chapter: "百科条目",
    text: "洗髓丹服后腹痛如绞、大泻三日、极度虚弱，需参茸调养三月。调理周期符合现实中医认知，不构成世界强度偏离的证据。",
    tone: "confirmed" as Confidence,
  },
  {
    title: "一致性检验",
    chapter: "第3章",
    text: "凡境二重古尘沙一掌击断碗口粗小树；按现实木材冲击断裂功估算约 101–1131 J，落在强人类到超人类区间附近。仅作交叉核对，约束力弱于前两条。",
    tone: "inferred" as Confidence,
  },
];

export interface InfiniteCase {
  id: string;
  name: string;
  verdict: string;
  status: Confidence;
  evidence: string[];
  caution?: string;
}

export const infiniteCases: InfiniteCase[] = [
  {
    id: "heaven",
    name: "天界 · 无尽大陆",
    verdict: "超大可计算 · 有限",
    status: "confirmed",
    evidence: [
      "被拿来进行“比大小”，并被形容为可化为碎片",
      "“无尽”是名称与体感，不是叙事者给出的数学无限宣告",
      "天界与天界境、真不朽构成结构层级，可被纳入有限阶梯",
    ],
    caution: "空间上巨大到无法遍历，不等于无限。可遍历性的缺失只是观测限制。",
  },
  {
    id: "turbulence",
    name: "时空乱流",
    verdict: "有限",
    status: "confirmed",
    evidence: ["底本将其与天界并列判为有限", "未出现完成态无限的叙述者定调"],
  },
  {
    id: "chaos",
    name: "混沌",
    verdict: "唯一存活的真无限候选",
    status: "disputed",
    evidence: [
      "第861章由旁白主动划为“真正无限”，非角色台词，证据力最高",
      "未被“比大小、分割、计数”等只对有限对象成立的操作命中",
    ],
    caution:
      "但全部描写都是过程性语言：演化、渗透、推动扩张。没有任何静态总量的确认。证据只支持“不可计算扩张率”，不足以坐实完成态真 ℵ₀。",
  },
  {
    id: "human",
    name: "人间界",
    verdict: "结构性矛盾 · 暂不判定",
    status: "disputed",
    evidence: [
      "据称吞并了整个混沌",
      "自身又被反复与天界、古尘沙“比大小”，并被视为可分割的容器",
    ],
    caution:
      "一个被比大小、可分割的容器，声称吞下了唯一未被证伪的无限候选。材料本身无法给出答案，这不是“待补”，而是结构性冲突。",
  },
  {
    id: "rest",
    name: "大千 · 天道 · 宇宙分级",
    verdict: "超大可计算 · 有限",
    status: "confirmed",
    evidence: [
      "宇宙产出天道高手的数量被列为具体有限区间（第1104章）",
      "九千亿寿命与万亿寿命的数值差距，和实际战力差不成比例",
      "天道分档、宇宙分级都可被计数和排序",
    ],
  },
];

export const creationPaths = [
  {
    index: "A",
    title: "自然产生",
    tag: "大千世界",
    description: "混沌大爆炸自然产生，非人力所能锻造。这是唯一被明确划为“不可人造”的世界来源。",
    limit: "无法通过修炼与祭祀复制",
  },
  {
    index: "B",
    title: "神器持续产出",
    tag: "微尘 / 小千",
    description: "鸿蒙树不停凝结出各种世界，脱落后融入天道范围；像“海外诸侯向天道朝贡”的关系。",
    limit: "产出等级集中于微尘、小千级",
  },
  {
    index: "C",
    title: "个体 / 势力修炼产出",
    tag: "小千 / 中千",
    description: "小千需数位神级与数千年祭祀；中千需天地大运与无数圣人协作。目前唯一确认案例为天地玄门举族之力。",
    limit: "天寿“花时间造中千”的说法与唯一案例直接冲突",
  },
];

export const grandWorldRanks = [
  { tier: "普通大千", examples: "玄黄、中央、娑婆等", note: "衍生在时空乱流之中，本质未完全苏醒" },
  { tier: "高阶大千 / 天元级", examples: "祭天符诏、洪荒龙门、鸿蒙树", note: "三大神器所在层；仍属天元境基准" },
  { tier: "更高大千", examples: "灵界、仙界、日月", note: "公开摘录称其层级更高，底本未逐项评级" },
  { tier: "大千之巅", examples: "中土神州", note: "公开摘录称为更高一级，底本未直接量化" },
];

export const worldPrinciples = [
  {
    title: "强度密度优先于空间大小",
    text: "位面高低看的是单位强度、能量层级与法则层次，不是面积。上层位面完全可能在空间上更小。",
  },
  {
    title: "方向已确认，数值留空",
    text: "天界、天外天等更高位面“理论上强度更高”的方向性判断可以站住，但目前没有绝对空间尺度或能量密度数据。",
  },
  {
    title: "同名不同强",
    text: "同叫“天界”“中千世界”，只要内含的不朽层次不同，实际强度就不同。判定时必须回到构成，而不是只看名称。",
  },
];

/* ------------------------------------------------------------------ */
/* 修行体系                                                            */
/* ------------------------------------------------------------------ */

export const mortalRealms = [
  { level: "一重", name: "初窥门径", title: "武夫", note: "体能开始强化，尚无先天罡气。", energy: "普通人 → 强人类", confidence: "confirmed" as Confidence },
  { level: "二重", name: "登堂入室", title: "武士", note: "气血与力量继续增长；古尘沙在此阶段献祭巨狼破境。", energy: "强人类 → 超人类", confidence: "confirmed" as Confidence },
  { level: "三重", name: "出神入化", title: "大师", note: "凡境高手，但仍未脱离凡人身体限制。", energy: "强砖级（区间）", confidence: "confirmed" as Confidence },
  { level: "四重", name: "登峰造极", title: "宗师", note: "凡境封顶。古尘沙“四牛之力”，天露封顶“五牛”，不可再靠丹药突破。", energy: "超砖级（区间）", confidence: "confirmed" as Confidence },
];

export type DaoSet = "shape" | "soul" | "immortal" | "creation";

export const daoSetMeta: Record<DaoSet, { label: string; range: string; en: string; description: string }> = {
  shape: {
    label: "第一段 · 形骸筑基",
    range: "一变 — 九变",
    en: "I · FOUNDATION",
    description: "从辟谷、铜皮铁骨到琉璃玉身，先完成肉身与真气的第一轮质变。九变为第一分水岭。",
  },
  soul: {
    label: "第二段 · 神魂炼度",
    range: "十变 — 十八变",
    en: "II · SOUL",
    description: "心灵、元神与感知成为主战场；十八变大道金丹是第二分水岭。",
  },
  immortal: {
    label: "第三段 · 仙人法域",
    range: "十九变 — 廿七变",
    en: "III · IMMORTAL",
    description: "肉身可巨可微、能量化，开始触碰时间、空间与生死边界。二十变起称仙人。",
  },
  creation: {
    label: "第四段 · 造化神坛",
    range: "廿八变 — 三十六变",
    en: "IV · CREATION",
    description: "空间、混沌与世界创造登场。三十变为神级起点，三十六变须抽取天地，非无中生有。",
  },
};

export interface DaoStage {
  num: number;
  name: string;
  set: DaoSet;
  effect: string;
  confidence: Confidence;
  anchor?: string;
  chapter?: string;
  milestone?: boolean;
  note?: string;
}

export const daoStages: DaoStage[] = [
  { num: 1, name: "服气辟谷", set: "shape", effect: "以强大精神汲取天地灵气，不食人间烟火。", confidence: "confirmed", chapter: "第2章 · 纲要" },
  { num: 2, name: "九牛二虎", set: "shape", effect: "原文明确定义为九头牛加两头猛虎的力量，甚至更强。", confidence: "confirmed", note: "以动物力量作可比单位，而非精确焦耳数。" },
  { num: 3, name: "铜皮铁骨", set: "shape", effect: "皮肤坚强如铜铁，全身上下刀枪不入。", confidence: "confirmed", milestone: true, note: "常规兵刃免疫在此才获得，是世界基础强度＝现实的反证锚点。" },
  { num: 4, name: "吞金化石", set: "shape", effect: "五脏六腑强大如熔炉，吞服金石亦可熔化。", confidence: "confirmed", anchor: "超爆屋 → 弱爆楼", chapter: "底本 §3.1 · 焦耳锚点表" },
  { num: 5, name: "百窍聚灵", set: "shape", effect: "灵气充盈百窍，肉身开始脱胎换骨。", confidence: "confirmed" },
  { num: 6, name: "炼气成罡", set: "shape", effect: "先天罡气诞生，可于数百步外轰破岩石；原文多次强调六变前后是分水岭。", confidence: "confirmed", milestone: true },
  { num: 7, name: "离地腾空", set: "shape", effect: "真气环绕周身，可凭空托身短暂飞行，也能包裹他人。", confidence: "confirmed" },
  { num: 8, name: "三昧真火", set: "shape", effect: "内府真火由内而外，寸寸焚烧、熔炼己身。", confidence: "confirmed" },
  { num: 9, name: "琉璃玉身", set: "shape", effect: "真火炼体圆满，全身晶莹如琉璃，诸邪不侵，寿命三五百年。", confidence: "confirmed", milestone: true, anchor: "强楼 → 超楼（天骄极值街~弱城）", chapter: "第182章等 · 焦耳锚点表" },
  { num: 10, name: "一心千用", set: "soul", effect: "心灵可分千用，同时并行处理。", confidence: "confirmed" },
  { num: 11, name: "灵魂触须", set: "soul", effect: "感知延伸，可穿透遮蔽、窥见内部。", confidence: "confirmed" },
  { num: 12, name: "摄魂夺魄", set: "soul", effect: "念头衍生触须进入他人身体，压制思维、操纵其身。", confidence: "confirmed" },
  { num: 13, name: "吞魔食鬼", set: "soul", effect: "纯阳精神可化魔鬼，能从天地间吸取异种精魂壮大元神。", confidence: "confirmed" },
  { num: 14, name: "元神出窍", set: "soul", effect: "元神离开肉体，独立遨游。", confidence: "confirmed" },
  { num: 15, name: "天眼悬空", set: "soul", effect: "天眼高悬，侦察方圆数千里。", confidence: "confirmed" },
  { num: 16, name: "借尸还魂", set: "soul", effect: "以他身续命，每次施为后都会陷入虚弱。", confidence: "confirmed", anchor: "弱城 → 顶尖弱城", chapter: "底本 §3.1 · 焦耳锚点表" },
  { num: 17, name: "裂道分神", set: "soul", effect: "元神一分为三，各自独立；原文称一千个里仅一个能成。", confidence: "confirmed", milestone: true },
  { num: 18, name: "大道金丹", set: "soul", effect: "元神与先天罡气融合成丹，触摸大道，第二分水岭。", confidence: "confirmed", milestone: true, note: "公开百科补记“寿有千年”，底本未列此数值，标为补遗待核。" },
  { num: 19, name: "大小如意", set: "immortal", effect: "肉身可大如千百丈，小如尘埃，肉身极限大幅扩张。", confidence: "confirmed" },
  { num: 20, name: "聚散无常", set: "immortal", effect: "肉身能量化，聚散自如；从此变起称“仙人”。", confidence: "confirmed", milestone: true },
  { num: 21, name: "身化五行", set: "immortal", effect: "身化五行之属，遁化与变化进入法则层面。", confidence: "confirmed" },
  { num: 22, name: "法天象地", set: "immortal", effect: "以法力演化天地万物，身躯可化为剑、石、木、兽，难辨真假。", confidence: "confirmed" },
  { num: 23, name: "照见过去", set: "immortal", effect: "法力运转至极，突破现在时空封锁，窥见过去种种。", confidence: "confirmed" },
  { num: 24, name: "窥视未来", set: "immortal", effect: "对未来生出具象的感应与窥视。", confidence: "confirmed" },
  { num: 25, name: "不死之身", set: "immortal", effect: "肉身不坏的阶段性强横状态。", confidence: "confirmed", note: "仍属于道境内部能力描述，不能与不朽层级的“真不朽”混同。" },
  { num: 26, name: "万法归一", set: "immortal", effect: "万般法术收束归一，法域趋于统一。", confidence: "confirmed" },
  { num: 27, name: "两界无间", set: "immortal", effect: "空间穿梭，两界来去无间。", confidence: "confirmed" },
  { num: 28, name: "粉碎真空", set: "creation", effect: "粉碎并吸纳空间之力。", confidence: "confirmed" },
  { num: 29, name: "感悟混沌", set: "creation", effect: "精神接触混沌本源。", confidence: "confirmed" },
  { num: 30, name: "开辟洞天", set: "creation", effect: "神级起点，可在体内或虚空中缔造微尘世界。", confidence: "confirmed", milestone: true, anchor: "对应世界阶梯第一格", chapter: "世界阶梯总述" },
  { num: 31, name: "虚空造物", set: "creation", effect: "虚空造物，从无到有地组织物质与法则。", confidence: "confirmed" },
  { num: 32, name: "一念通天", set: "creation", effect: "一念通天，精神与天道层面直接相接。", confidence: "confirmed" },
  { num: 33, name: "真理圣心", set: "creation", effect: "圣人起点，掌握更高层的真理与法则。", confidence: "confirmed", milestone: true },
  { num: 34, name: "驾驭气数", set: "creation", effect: "驾驭气数，可起造小千世界。", confidence: "confirmed", anchor: "对应小千世界起造", chapter: "世界阶梯总述" },
  { num: 35, name: "微尘洪荒", set: "creation", effect: "掌中微尘，洪荒自生，世界尺度的创造力进一步展开。", confidence: "confirmed" },
  { num: 36, name: "他化自在", set: "creation", effect: "不能无中生有，必须抽取天地；所谓“他”，即天地与天道。", confidence: "confirmed", milestone: true, note: "力量来自外部资源池，机制清楚但资源有限性仍需追问。" },
];

export const transformationConflict = {
  title: "一处细节矛盾：未编号的能力",
  text: "第2章角色阅读古籍时的概括还提到“断肢再生”“滴血重生”等术语，但二者不在百科的三十六变正式编号列表中。可能是三十六变之外的辅助能力，也可能是角色阅读时的不完整摘录（原文该处以省略号收尾）。不构成对编号体系的否定。",
  status: "disputed" as Confidence,
};

export interface ImmortalLayer {
  id: string;
  index: string;
  name: string;
  en: string;
  realm: string;
  description: string;
  confidence: Confidence;
  note?: string;
  special?: boolean;
}

export const immortalLayers: ImmortalLayer[] = [
  { id: "layer-1", index: "一", name: "虚不朽", en: "FALSE AMARANTH", realm: "凡境 + 道境三十六变", description: "尚未练成真正的不朽之力，肉身死亡后仍可被复活。", confidence: "confirmed" },
  { id: "layer-2", index: "二", name: "微不朽", en: "MICRO AMARANTH", realm: "天尊 · 天寿", description: "有了微小真实的不朽味道，死后不可复活。天尊必须先参悟“异数”才可修成；天寿与天同寿。", confidence: "confirmed", note: "天寿“花时间可造中千世界”与天地玄门唯一案例冲突，详见考据页。" },
  { id: "layer-3", index: "三", name: "小不朽", en: "MINOR AMARANTH", realm: "一人之力", description: "一人之不朽，可促进天寿晋入天元。", confidence: "confirmed" },
  { id: "layer-4", index: "四", name: "中不朽", en: "MEDIAL AMARANTH", realm: "一家之力", description: "一家之不朽，只供自己与有限数人使用。", confidence: "confirmed" },
  { id: "layer-5", index: "五", name: "大不朽", en: "GREATER AMARANTH", realm: "一国之不朽", description: "可令很多人使用，影响一国之众。", confidence: "confirmed" },
  { id: "layer-6", index: "六", name: "常不朽", en: "CONSTANT AMARANTH", realm: "一元 / 一界", description: "可全维度使用，影响一界；底本写作“一元之力”，公开百科另作“一界不朽”，表述存在版本差异。", confidence: "confirmed" },
  { id: "layer-7", index: "七", name: "真不朽", en: "TRUE AMARANTH", realm: "天界境", description: "天元修士体内大千世界完全化为常不朽之力，是让大千蜕变为天界、跨入天界境的必要条件。", confidence: "confirmed", special: true },
  { id: "layer-8", index: "八", name: "永不朽", en: "ETERNAL AMARANTH", realm: "天道境", description: "又称天道之力。天界修士体内天界完全化为永不朽之力，才能诞生天道之力。天道与古踏仙都止步于此。", confidence: "confirmed", special: true },
  { id: "layer-9", index: "九", name: "无不朽", en: "NON-AMARANTH", realm: "超越天道", description: "至少能在文本层面随意改写天地规则、因果与命运。万亿寿命是生命形态阈值，不是线性倍率。", confidence: "confirmed", special: true },
  { id: "layer-10", index: "十", name: "非有无不朽", en: "NEITHER-BEING AMARANTH", realm: "古尘沙自创", description: "内部再分七阶：无 → 无有 → 非无 → 非有 → 非非无 → 非非有 → 非有无。", confidence: "confirmed", special: true },
];

export const nonBeingSubstages = ["无", "无有", "非无", "非有", "非非无", "非非有", "非有无"];

export const immortalExtensions = [
  { index: "十一层起", name: "后续专属编号", description: "百科将后续角色专属层级编号续到“第一千零一十层”。原文未见逐层命名，应按序数处理，不代表规模倍数。" },
  { index: "终局", name: "永远无敌", description: "古尘沙的终局状态，明确超越自己创立的整套不朽编号体系。" },
];

export const celestialGrades = {
  base: ["微型", "小型", "中型", "大型", "巨型", "超级巨型", "超级巨无霸"],
  expansions: [
    { chapter: "第1068章", add: "超级无量无尽" },
    { chapter: "第1104章", add: "超级无量无尽无穷无边" },
    { chapter: "第1147章", add: "超级无限无尽无边无际 → 不可思议宇宙 → 非有无宇宙" },
  ],
  conclusion:
    "这不是三个互相矛盾的版本，而是同一核心七档框架在剧情推进中不断追加更高档位。以百科七档为稳定基线；基线之上取出现时间最新的第1147章版本。",
};

export const qualifications = [
  { name: "愚夫", cap: "难以入门", note: "" },
  { name: "略有资质", cap: "—", note: "" },
  { name: "中等资质", cap: "—", note: "" },
  { name: "上等资质", cap: "道境五变", note: "" },
  { name: "天才", cap: "道境十八变 · 大道金丹", note: "" },
  { name: "盖世奇才", cap: "道境二十七变 · 等同五星之主", note: "" },
  { name: "天生圣人", cap: "圣人层级", note: "" },
  { name: "天命之子", cap: "天生圣人两倍资质", note: "唯一可用祭天符诏。" },
  { name: "异数", cap: "不受资质束缚，可修成天尊", note: "修成天尊前必须先参悟异数。" },
  { name: "变数", cap: "超越异数", note: "原文语气：宇宙生灭都未必出一个。" },
];

export const techniqueGrades = [
  { name: "凡品", note: "普通武学" },
  { name: "珍品", note: "可助修至宗师" },
  { name: "王品", note: "可助修至道境" },
  { name: "帝品", note: "底本未给出明确境界上限" },
  { name: "仙品", note: "底本未给出明确境界上限" },
  { name: "天品", note: "底本未给出明确境界上限" },
];

export const celestialTechnique = {
  name: "天子封神术",
  origin: "祭天符诏内记载的古今第一奇功",
  summary:
    "原文称其远胜龙王劲、斩雷劲之流。古尘沙只修成“日月炼”不足十分之一的皮毛，便已破入凡境四重宗师，可见其品级超出常规王品、帝品。",
  realms: [
    { name: "日月同辉", count: "共十式", note: "古尘沙已知修得第一式“日月炼”的皮毛（不足十分之一），衍生“日月龙鳞”。" },
    { name: "天地同寿", count: "第二境", note: "连上古天子“虚”本人都未能修成，另创“大罗虚空道”代替。" },
    { name: "众生同心", count: "第三境", note: "天子封神术的最高境，底本未展开具体招式。" },
  ],
};

export const supplementalTechniques = [
  { name: "无龙心法", note: "古尘沙推演的核心法门，主张激发心灵、自给自足、斩断因果命运，是龙符与永界体系的根。" },
  { name: "苍生补天术", note: "古尘沙圣道之一，愿为众生承受罪孽业报；与苍生革天术共同构成完整体系。" },
  { name: "苍生革天术", note: "楼拜月以大屠神法真谛演绎，与补天术相辅相成。" },
  { name: "人龙拳", note: "无龙内阁推广的修行拳法，把“人人成龙”的理念落到大众修行。" },
  { name: "万星飞仙术", note: "闻洪自创，可沟通仙界本源。" },
  { name: "素女经", note: "楼拜月所修帝品功法。" },
  { name: "大吞神法 / 大屠神法", note: "楼拜月主修，天符大帝一脉的吞噬与屠戮之法。" },
  { name: "大哉苍生普渡化人经", note: "公开百科称古尘沙融合佛道妖精髓所创，演化补天、革天二道。" },
];

export const numericalTraps = [
  {
    index: "01",
    title: "寿命刻度不是战力倍率",
    text: "九千亿寿命与万亿寿命只差 1.11 倍，但五人联手九千亿仍杀不死一尊万亿。原文明确：万亿寿命与万亿之下是不同的生命形态。这是形态阈值，不是线性数量刻度。",
  },
  {
    index: "02",
    title: "劲力层数可以是线性叠加",
    text: "黑煞蝙蝠与楼拜月对拼，“化解了十七层，只有最后一层无法化解”。层与层之间是边际可对抗关系。两者都叫“层”，却不能套同一套算法。",
  },
];

/* ------------------------------------------------------------------ */
/* 法宝                                                                */
/* ------------------------------------------------------------------ */

export interface Artifact {
  id: string;
  name: string;
  en: string;
  category: "无上至宝" | "三大神器" | "无尽之宝" | "世界级法宝" | "先天灵宝";
  rating: string;
  confidence: Confidence;
  source: string;
  origin: string;
  abilities: string[];
  analysis: string;
  image?: string;
  glyph: string;
  caution?: string;
}

export const artifacts: Artifact[] = [
  {
    id: "dragon-talisman",
    name: "龙符",
    en: "DRAGON TALISMAN",
    category: "无上至宝",
    rating: "存在已确认 · 强度不予判定",
    confidence: "disputed",
    source: "底本 §4.3 · 纵横百科",
    origin: "古尘沙以无龙心法，从神州四荒的巨大国运人心祭祀中提炼。",
    abilities: [
      "蕴含最深层次的不朽，本质上被描述为完全超越天道",
      "“超脱万物 / 大道 / 未来 / 命运 / 因果 / 宿命 / 时空 / 众生 / 我心”系列气息",
      "声称超越祭天符诏、鸿蒙树等三大神器的合并",
    ],
    analysis:
      "创造机制有明确说明（无龙心法 + 国运人心祭祀），通过机制检验；但“超脱”系列本身缺乏可操作化的界定。不能因为它是主角的核心法宝就放宽标准，故只确认存在与来源，不给量级。",
    image: "images/talisman.jpg",
    glyph: "符",
    caution: "底本等待清单第4条：龙符、永界、人间界的绝对规模全部空缺。",
  },
  {
    id: "sacrifice-edict",
    name: "祭天符诏",
    en: "EDICT OF HEAVEN",
    category: "三大神器",
    rating: "天元级",
    confidence: "confirmed",
    source: "底本 §4.1 · 百科",
    origin: "历代皇帝梦寐以求的天子身份凭证，内载天子封神术。",
    abilities: ["沟通天道、祭天修炼", "献祭生灵之力，换取神光资源与天道赏赐", "册封诸神", "隐匿、储物、隔绝感知，可演化为日月 / 天地 / 众生祭坛"],
    analysis:
      "归入天元境一层，与天元修士同一量级基准。它是古尘沙的起始机缘，也是“天子—天帝”合法性的象征物。符诏曾离他而去，落入武当空手中，未发挥真正力量。",
    glyph: "诏",
  },
  {
    id: "primordial-gate",
    name: "洪荒龙门",
    en: "PRIMORDIAL DRAGON GATE",
    category: "三大神器",
    rating: "天元级",
    confidence: "confirmed",
    source: "底本 §4.1 · 百科",
    origin: "亘古三大神器之一，内部孕育“圣龙之气”，被天道诅咒。",
    abilities: ["孕育圣龙之气", "由金木水火土五个大千世界拱卫", "是进入圣人层级的关口", "后被古尘沙吞噬"],
    analysis:
      "“五座大千世界拱卫”为它提供了比“天元级”标签更具体的物质规模下限。后来被古尘沙吞噬，这一事件本身也被用作其成长曲线上的大跨度跃升。",
    glyph: "门",
  },
  {
    id: "primordial-tree",
    name: "鸿蒙树",
    en: "PRIMORDIAL TREE",
    category: "三大神器",
    rating: "天元级 · 三神器最强",
    confidence: "confirmed",
    source: "底本 §4.1 · 百科",
    origin: "三大神器中力量最强；不停凝结世界，脱离后融入天道范围。",
    abilities: ["持续凝结微尘 / 小千级世界", "产出世界最终归入天道体系", "可产出先天灵宝", "结出鸿蒙果，服用可转化鸿蒙圣体"],
    analysis:
      "不是天道意志，而是天道之外的先天结构；以“海外诸侯向皇朝朝贡”的关系挂靠天道。它把“世界生产”从个体修炼中分离出来，形成独立的世界来源。",
    glyph: "桑",
  },
  {
    id: "endless-treasures",
    name: "无尽三十六宝",
    en: "THIRTY-SIX ENDLESS TREASURES",
    category: "无尽之宝",
    rating: "每一件都是天元级",
    confidence: "confirmed",
    source: "底本 §4.2 · 百科",
    origin: "全书法宝体系中唯一对整组法宝给出统一定级的群。",
    abilities: ["无尽之剑 / 刀 / 鼎 / 石 / 旗 / 心 / 伞 / 针 / 丹 / 书 / 树 / 宫 / 笔 / 铠 / 河 / 眼 / 火等", "集齐可开启天界之门", "门内坐拥天帝大位，执掌部分天道权柄"],
    analysis:
      "36 件全部天元级，是法宝等级最清晰的锚点。组合效果触及“天界之门”与天帝大位，与天元→天界的质变节点相互印证。无尽可能包括无尽之鼎（排名第三）、无尽天衣等。",
    glyph: "尽",
  },
  {
    id: "heavenly-throne",
    name: "天帝宝座",
    en: "THRONE OF HEAVEN",
    category: "世界级法宝",
    rating: "天界级（补记 · 底本未评级）",
    confidence: "supplement",
    source: "纵横百科 / 公开条目",
    origin: "天界的控制中枢，得之者被视为真正的天帝。",
    abilities: ["统御天界的中枢", "天子在其前亦为臣子", "公开资料称其层级远在三大神器之上"],
    analysis:
      "这条评级来自底本之外。底本只把三大神器与无尽三十六宝明确归入天元，没有给天帝宝座量级。因此这里保留“天界级”作为补充标签，不并入底本的主判定链。",
    glyph: "座",
  },
  {
    id: "sun-moon",
    name: "天界日月",
    en: "SUN & MOON OF HEAVEN",
    category: "世界级法宝",
    rating: "至尊大千世界级（补记）",
    confidence: "supplement",
    source: "纵横百科 / 公开条目",
    origin: "天界的日月，照耀无尽世界，是无尽世界意志的集中所在。",
    abilities: ["规模远非普通大千可比", "蕴含无尽能量", "被称为大千世界之中的至尊"],
    analysis:
      "公开资料把它与三大神器并列甚至更高。问题在于“至尊大千”仍是天元内的比较，还是已经跨入天界？材料没有把这一步说清，暂不升级为天界级。",
    glyph: "明",
  },
  {
    id: "imperial-presence",
    name: "如朕亲临",
    en: "IMPERIAL PRESENCE",
    category: "世界级法宝",
    rating: "超越天元（补记）",
    confidence: "supplement",
    source: "底本 §6.2 注 · 纵横百科",
    origin: "天符大帝留给靖仙司的金牌，以天道手段制成。",
    abilities: ["威能笼罩时空", "曾用于朝堂逼宫场面震慑全场", "公开资料称其超越天元、现已消失"],
    analysis:
      "楼拜月炼化天后本源与“如朕亲临”并改造，随后炼化孔雀变异本源，成为除古尘沙、天帝、神秘主上之外的第四高手。这里的量级标签主要来自公开资料。",
    glyph: "朕",
  },
  {
    id: "wish-sphere",
    name: "苍生之愿球体",
    en: "SPHERE OF THE LIVING WISH",
    category: "世界级法宝",
    rating: "中千世界级（补记）",
    confidence: "supplement",
    source: "公开书评 / 百科",
    origin: "古尘沙以众生愿力为核心造出的移动世界，后借资源晋升中千世界。",
    abilities: ["承载愿力与众生", "作为靖仙司核心基地", "由小千晋升中千"],
    analysis:
      "它把“世界创造”的第三条路径（势力修炼产出）具体化：不是天寿单人法力变现，而是愿力、资源与组织长期积累的结果。这条案例支持“中千极难复制”的判断。",
    glyph: "愿",
  },
  {
    id: "dragon-gourd",
    name: "无龙葫芦",
    en: "DRAGONLESS GOURD",
    category: "无上至宝",
    rating: "未评级（补记）",
    confidence: "supplement",
    source: "纵横百科 / 公开条目",
    origin: "以神州第一凶的身躯为基，融合二十多件无尽之宝、天帝之气、洪荒龙门与天地母树，以天道法凝练。",
    abilities: ["内含古尘沙用天道法创造的完美神州", "融合天帝之道", "兼具攻伐与造物属性"],
    analysis:
      "本质上是古尘沙“造界—炼宝”一体化的产物。融合二十多件天元级无尽之宝却仍未获得独立定量标签，正好说明“材料多”不等于“能直接推导出最终量级”。",
    glyph: "葫",
  },
  {
    id: "burial-coffin",
    name: "葬世之棺",
    en: "WORLD-BURYING COFFIN",
    category: "先天灵宝",
    rating: "未纳入量级",
    confidence: "supplement",
    source: "底本 — · 待补清单第7条",
    origin: "鸿蒙树所生先天灵宝，姜公望遗宝，内含先天混沌世界与不老泉。",
    abilities: ["内含先天混沌世界", "藏有七星奥义与不老泉", "诸葛牙炼化其中奥义，成为双七星之主"],
    analysis:
      "底本明确把它列入“无量级标注”的数十件先天灵宝之一，尚未能排入阶梯。这个“不评级”本身就是考据纪律的一部分。",
    glyph: "棺",
  },
  {
    id: "primordial-relics",
    name: "先天灵宝群",
    en: "PRIMORDIAL RELICS",
    category: "先天灵宝",
    rating: "普遍缺量级标注",
    confidence: "disputed",
    source: "底本待补清单第7条",
    origin: "葬世之棺、先天五行旗、无极天书、太乙珠、解脱弓、天地玄门等数十件。",
    abilities: ["多为鸿蒙树所生或开天遗物", "功能各异", "部分内含小 / 中千世界"],
    analysis:
      "底本指出：除三大神器与无尽三十六宝外，其余数十件法宝均缺乏量级归类，暂无法排入体系。此条是“待补”而非“弱”；没有量级不等于弱。",
    glyph: "灵",
  },
];

/* ------------------------------------------------------------------ */
/* 人物                                                                */
/* ------------------------------------------------------------------ */

export interface Character {
  id: string;
  name: string;
  alias: string;
  en: string;
  faction: string;
  realm: string;
  qualification: string;
  role: string;
  description: string;
  keyPoint: string;
  confidence: Confidence;
  source: string;
  glyph: string;
  accent: "gold" | "jade" | "cinnabar" | "slate";
  group: "core" | "supplement";
  image?: string;
  caution?: string;
}

export const characters: Character[] = [
  {
    id: "guchensha",
    name: "古尘沙",
    alias: "十九 · 尘沙 · 无龙内阁阁主",
    en: "GU CHENSHA",
    faction: "大永王朝 → 无龙内阁 → 永界 / 人间界",
    realm: "终局：永远无敌",
    qualification: "未明示 · 唯一可用祭天符诏（推断近天命之子）",
    role: "主角 · 规则制定者",
    description:
      "大永王朝第十九皇子，母亲是献朝公主。幼年在宫中装疯自保，得到祭天符诏后修习天子封神术。他继承天符大帝“人人成龙”的理想，又走得更远：从补天之道到革天之道，最终建立无龙内阁、推演无龙心法、凝聚永界与龙符。",
    keyPoint: "终局判定为广义无限区级 · 不可计算扩张率，未触及论外级，且状态本身存在文本自证的不稳定性。",
    confidence: "confirmed",
    source: "底本 §6.1 / §6.1.1",
    glyph: "尘",
    accent: "gold",
    group: "core",
    image: "images/sovereign.jpg",
    caution: "成长曲线从“需协同击退道境二变”到“单挑道境十四变”之间存在材料缺口，不能凭空插值。",
  },
  {
    id: "loubaiyue",
    name: "楼拜月",
    alias: "元国公之女 · 无龙内阁",
    en: "LOU BAIYUE",
    faction: "大永王朝 → 无龙内阁 → 永界",
    realm: "无不朽（据百科条目）",
    qualification: "异数（受天符帝血脉影响）",
    role: "共治者 · 第四高手",
    description:
      "朝廷重臣元国公楼冲霄的女儿，登场即展现超常规战力：道境一变可正面抗衡道境二变的黑煞蝙蝠。主修素女经、大吞神法与大屠神法，后与古尘沙共修苍生补天术 / 苍生革天术，掌管永界。",
    keyPoint: "百科称其为除古尘沙、天帝、“神秘主上”之外的第四高手；此排序的完整上下文仍待核。",
    confidence: "confirmed",
    source: "底本 §6.2 引百科",
    glyph: "月",
    accent: "cinnabar",
    group: "core",
  },
  {
    id: "gutaxian",
    name: "古踏仙",
    alias: "天符大帝 · 大永开国皇帝",
    en: "GU TAXIAN",
    faction: "大永王朝",
    realm: "永不朽（底本）",
    qualification: "异数",
    role: "父辈 · 旧秩序的化身",
    description:
      "明面上是大永开国皇帝，真实来历被百科描述为天道之外诞生的异类存在。其与天道纠缠，力量与天道齐平甚至占上风；表面上出现的往往只是他极小的一部分。",
    keyPoint: "底本明确：古踏仙与天道均止步永不朽，无法自然突破。公开资料补充他最终被旧世界意志控制、并由古新剑吞噬，属待核异文。",
    confidence: "confirmed",
    source: "底本 §3.2 / §6.4 · 百科补遗",
    glyph: "仙",
    accent: "slate",
    group: "core",
    caution: "“被古新剑吞噬”来自公开资料，未在底本中确认，不能当作已核实结局。",
  },
  {
    id: "tiandi",
    name: "天帝",
    alias: "天道之显现 / 分身",
    en: "THE HEAVENLY EMPEROR",
    faction: "天庭",
    realm: "永不朽（底本）",
    qualification: "天道同源",
    role: "天庭主宰 · 结构对手",
    description:
      "天道无形，却需要一个人格化的形象供众生敬畏、崇拜与祭祀，于是演化出天帝，坐镇最高虚空。他不是简单的反派，而是天道秩序的人格化投影。",
    keyPoint: "底本把他与天道、古踏仙一起锁定在永不朽上限。公开资料称其被炼成天帝丹、从众生记忆消退，属补充结局。",
    confidence: "confirmed",
    source: "底本 §6.4 · 百科补遗",
    glyph: "帝",
    accent: "gold",
    group: "core",
  },
  {
    id: "tiandao",
    name: "天道",
    alias: "无形主宰",
    en: "THE HEAVENLY DAO",
    faction: "天道体系",
    realm: "永不朽（天道之力）",
    qualification: "非众生",
    role: "规则本身",
    description:
      "没有形体，却主宰万物；通过天帝、命运、气数与劫难运作。它既是秩序的来源，也是古尘沙“革天”所要推翻的对象。",
    keyPoint: "原文明确天道内部再分七档：微型、小型、中型、大型、巨型、超级巨型、超级巨无霸。",
    confidence: "confirmed",
    source: "底本 §3.2 / §3.5",
    glyph: "道",
    accent: "jade",
    group: "core",
  },
  {
    id: "heisha-bat",
    name: "黑煞蝙蝠",
    alias: "道境二变 · 早期强敌",
    en: "BLACK-FROST BAT",
    faction: "敌方散修",
    realm: "道境二变",
    qualification: "未标注",
    role: "成长曲线锚点",
    description:
      "古尘沙早期遇到的强敌。古尘沙以巨灵神枪三式合一、损耗己身击退对方，但需楼拜月协同，独力仍不敌，且未能击杀。",
    keyPoint: "它的存在证明古尘沙早期战力上限：禁忌武功 + 协作者，仍无法杀死道境二变。",
    confidence: "confirmed",
    source: "底本 §6.3 · 第32章",
    glyph: "蝠",
    accent: "slate",
    group: "core",
  },
  {
    id: "luoxiu",
    name: "罗修",
    alias: "三极宗宗主",
    en: "LUO XIU",
    faction: "三极宗",
    realm: "道境十六变 · 借尸还魂",
    qualification: "未标注",
    role: "参照对手",
    description:
      "道境十六变的宗主级人物。古尘沙评价其在自己此前遇到的对手之上，但底本没有给出两人的直接交手结果。",
    keyPoint: "用于校准古尘沙在道境中段的相对位置，不能替代直接战绩。",
    confidence: "confirmed",
    source: "底本 §6.3 · 第182章",
    glyph: "罗",
    accent: "slate",
    group: "core",
  },
  {
    id: "lulua",
    name: "鲁鲁哈",
    alias: "吞魔食鬼 → 裂道分神",
    en: "LULUHA",
    faction: "敌方",
    realm: "道境十七变",
    qualification: "未标注",
    role: "参照对手",
    description:
      "起初被标为道境十三变 · 吞魔食鬼，后“强大数倍”，再揭示已达十七变 · 裂道分神。古尘沙自评不敌，需要三人围攻。",
    keyPoint: "同一角色在剧情中的标注层级随时间变化，提醒我们：境界标签必须绑定参战时间点。",
    confidence: "confirmed",
    source: "底本 §6.3 · 第182章",
    glyph: "鲁",
    accent: "slate",
    group: "core",
  },
  {
    id: "leiwusha",
    name: "雷兽王 · 雷武煞",
    alias: "道境十四变",
    en: "LEI WUSHA",
    faction: "蛮族一方",
    realm: "道境十四变",
    qualification: "未标注",
    role: "越级战绩",
    description:
      "明确被古尘沙单挑击杀。由于此前古尘沙在道境二变面前仍需协同，这一战是成长曲线上最尖锐的越级锚点，也是材料缺口的起点。",
    keyPoint: "战绩已确认，但对应的能量级、战斗过程与中间成长未被量化。",
    confidence: "confirmed",
    source: "底本 §6.3 · 第197章",
    glyph: "雷",
    accent: "cinnabar",
    group: "core",
  },
  {
    id: "gudanjian",
    name: "古弹剑",
    alias: "大皇子世子",
    en: "GU DANJIAN",
    faction: "大永皇室",
    realm: "未标注",
    qualification: "未标注",
    role: "实力伏笔",
    description:
      "未与古尘沙交手，但能“轻易化解”道境九变七皇子的攻击。这是伏笔式的实力展示，不能据此推断其具体境界。",
    keyPoint: "“能轻易化解”是行为证据，不是境界标签；在论战中应避免过度外推。",
    confidence: "confirmed",
    source: "底本 §6.3 · 第197章",
    glyph: "剑",
    accent: "gold",
    group: "core",
  },
  {
    id: "wenhong",
    name: "闻洪",
    alias: "无龙内阁副阁主 · 无尽之鼎转世",
    en: "WEN HONG",
    faction: "无龙内阁",
    realm: "无不朽（补记）",
    qualification: "异数",
    role: "副阁主 · 旧朝太师",
    description:
      "天符大帝旧友，资质异数，是无尽三十六宝中排名第三的无尽之鼎转世。将无尽之鼎交古尘沙炼化，了断因果，自创万星飞仙术。",
    keyPoint: "他的存在把“无尽三十六宝”与人物修行直接连接：法宝不只是装备，也可能是一个人的前世本体。",
    confidence: "supplement",
    source: "纵横百科 / 公开条目",
    glyph: "洪",
    accent: "jade",
    group: "supplement",
  },
  {
    id: "wusheng",
    name: "武圣",
    alias: "武家领袖 · 无龙内阁",
    en: "MARTIAL SAGE",
    faction: "武家 → 无龙内阁",
    realm: "无不朽（补记）",
    qualification: "异数",
    role: "武家归附者",
    description:
      "被日月之主古天沙的祭祀之力复活，后借巨石长城的力量突破，率武家投靠无龙内阁。公开资料将其列入内阁重要人物。",
    keyPoint: "“复活”发生在虚不朽层面完全合理：底本明确一层虚不朽仍可被复活。",
    confidence: "supplement",
    source: "纵横百科 / 公开条目",
    glyph: "武",
    accent: "gold",
    group: "supplement",
  },
  {
    id: "changweiyang",
    name: "常未央",
    alias: "宇宙玄门掌教 → 无龙内阁",
    en: "CHANG WEIYANG",
    faction: "宇宙玄门 → 无龙内阁",
    realm: "无不朽（补记）",
    qualification: "异数",
    role: "玄门归附者",
    description:
      "原宇宙玄门掌教。道境三十六变巅峰时曾与斗一羽在失落之地一战，被三大天尊暗算，为古尘沙所救，后投靠无龙内阁。",
    keyPoint: "她的经历提供了三十六变巅峰与天尊层级之间的缓冲样本，但具体战力跨度仍缺数据。",
    confidence: "supplement",
    source: "纵横百科 / 公开条目",
    glyph: "央",
    accent: "jade",
    group: "supplement",
  },
  {
    id: "douyiyu",
    name: "斗一羽",
    alias: "斗胜天尊之女 · 永界巨头",
    en: "DOU YIYU",
    faction: "无龙内阁 → 永界",
    realm: "深度未明确（补记）",
    qualification: "天生层级",
    role: "内阁要员 · 古刑剑之母",
    description:
      "三大天尊之一斗胜的女儿，后成为无龙内阁重要人物与永界巨头。与古尘沙育有一子古刑剑，但公开资料对二者的情感关系表述不一。",
    keyPoint: "她的具体修为层级在各来源中不一致，只保留“极深厚 / 永界巨头”的定性，不硬填一个境界。",
    confidence: "supplement",
    source: "纵横百科 / 公开书评",
    glyph: "羽",
    accent: "jade",
    group: "supplement",
    caution: "人物关系类信息最易被二手概括，且存在明显不同说法；本站不把其作为战力证据。",
  },
  {
    id: "guxingjian",
    name: "古刑剑",
    alias: "原掌刑天王",
    en: "GU XINGJIAN",
    faction: "无龙内阁 → 永界",
    realm: "天尊（补记）",
    qualification: "未标注",
    role: "子辈 · 王位继承者",
    description:
      "古尘沙与斗一羽之子，修为天尊，任原掌刑天王。后来天帝缔造出新的掌刑天王华永沙，他随之退出王位。",
    keyPoint: "“天尊 → 被替代”说明天王之位是制度性岗位，不等同于绝对战力排名。",
    confidence: "supplement",
    source: "纵横百科 / 公开条目",
    glyph: "刑",
    accent: "slate",
    group: "supplement",
  },
  {
    id: "guhuasha",
    name: "古华沙",
    alias: "大永四皇子",
    en: "GU HUASHA",
    faction: "大永王朝 → 无龙内阁",
    realm: "天元（补记）",
    qualification: "异数",
    role: "兄长 · 天帝同源者",
    description:
      "大永四皇子，资质异数，公开资料称其与天帝同出一源，是古踏仙把意念渗透天帝后分裂出的存在。后在权力斗争中被杀。",
    keyPoint: "“同源”不等于同境界：他被标为天元，而天帝在底本中为永不朽。血缘或本源关系不能直接换算战力。",
    confidence: "supplement",
    source: "纵横百科 / 公开条目",
    glyph: "华",
    accent: "slate",
    group: "supplement",
  },
  {
    id: "zhugeya",
    name: "诸葛牙",
    alias: "万星之主",
    en: "ZHUGE YA",
    faction: "无龙内阁",
    realm: "无不朽（补记）",
    qualification: "异数",
    role: "七星体系继承者",
    description:
      "原七星之主，得姜公望葬世之棺，炼化七星奥义成为双七星之主；后借晋门天王的宣誓突破天元，再在大祭中以无龙心法吞噬虚子宇与一百五十颗星辰本体，成为万星之主。",
    keyPoint: "他的成长路径证明“星辰 / 世界 / 法宝”三层资源可以串联，而非互相独立。",
    confidence: "supplement",
    source: "纵横百科 / 公开条目",
    glyph: "星",
    accent: "gold",
    group: "supplement",
  },
  {
    id: "fawuxian",
    name: "法无仙",
    alias: "法家最强天才 · 天生圣人",
    en: "FA WUXIAN",
    faction: "法家 → 地府",
    realm: "无不朽未成而亡（补记）",
    qualification: "天生圣人",
    role: "旧时代天骄",
    description:
      "法家弟子中耀眼的天才，性格高傲冷酷。公开资料称他曾吞噬地皇、搅动地府，在死亡刹那参悟无不朽却未能复生，烙印最终被赵江山窃取。",
    keyPoint: "“触到无不朽”与“真正成就不朽”是两回事；他的结局是境界叙事中典型的临界失败。",
    confidence: "supplement",
    source: "公开书评 / 百科 / 章节摘录",
    glyph: "法",
    accent: "cinnabar",
    group: "supplement",
    caution: "该角色的终局细节来自二手章节摘录，未逐章核对；不宜当作完整定论。",
  },
  {
    id: "haoxuan",
    name: "昊玄",
    alias: "非有无不朽网络创造者",
    en: "HAO XUAN",
    faction: "多元宇宙",
    realm: "非有无不朽（公开资料）",
    qualification: "从众生中诞生的异数",
    role: "终局挑战者",
    description:
      "公开资料称他从众生希望中诞生，修成非有无不朽、缔造心灵网络，向古尘沙发起挑战，最终被轻描淡写地抹除，化为虚拟光点融入世界。",
    keyPoint: "他与底本“古尘沙首创并修成非有无不朽”的表述形成直接异文，是本站最值得继续回原文核查的一处。",
    confidence: "supplement",
    source: "公开章节摘录 / 书评",
    glyph: "玄",
    accent: "cinnabar",
    group: "supplement",
    caution: "“谁第一个修成非有无不朽”存在来源冲突：底本 §3.2/§6.1 与公开资料对昊玄的描述不能同时按字面成立，暂并列保留。",
  },
  {
    id: "unknown-master",
    name: "神秘主上",
    alias: "第四高手排序中的未知项",
    en: "THE UNKNOWN SOVEREIGN",
    faction: "未知",
    realm: "未知（不低于无不朽）",
    qualification: "未知",
    role: "未解身份",
    description:
      "在百科“除古尘沙、天帝、神秘主上之外的第四高手”这句话里被顺带提及，却没有对应的人物条目、身份说明或战绩。",
    keyPoint: "他的存在只能证明顶层排序中还有一个未展开的位置，不能据此构建任何具体战力结论。",
    confidence: "disputed",
    source: "底本 §6.2 引百科",
    glyph: "？",
    accent: "slate",
    group: "supplement",
  },
  {
    id: "longyuyun",
    name: "龙雨云",
    alias: "龙心雨（异名）· 龙剑岛少主",
    en: "LONG YUYUN",
    faction: "龙剑岛 → 永朝 / 天运净土",
    realm: "道境（补记）",
    qualification: "上等资质",
    role: "早期盟友",
    description:
      "龙剑岛少主，主修吞龙飞星诀，持龙骨剑，身怀秘密，后被长皇子追拿。早期与古尘沙合作，是龙剑岛并入永朝体系的桥梁人物。",
    keyPoint: "公开资料中“龙心雨 / 龙雨云”两种写法并存，属于同名异写，需回原文核对。",
    confidence: "supplement",
    source: "漫画百科 / 公开条目",
    glyph: "雨",
    accent: "jade",
    group: "supplement",
    caution: "名字与部分改编设定可能只属于漫画版本，不能直接当作小说正文。",
  },
  {
    id: "guxinjian",
    name: "古新剑",
    alias: "吞噬冒牌古踏仙者",
    en: "GU XINJIAN",
    faction: "未明",
    realm: "接近万亿寿命（补记）",
    qualification: "未知",
    role: "结局线人物",
    description:
      "公开章节摘录称他杀死了冒牌的“古踏仙”并彻底吞噬对方，新旧结合，差点突破万亿寿命。",
    keyPoint: "若这条成立，则“古踏仙结局”并非单线；但它与底本只到永不朽的叙述并不冲突——被吞噬的可能是冒牌或部分化身。",
    confidence: "supplement",
    source: "章节摘录 / 百科",
    glyph: "新",
    accent: "slate",
    group: "supplement",
    caution: "信息来自第1143章附近的二手摘录，底本未收录，身份与战力均未核。",
  },
];

/* ------------------------------------------------------------------ */
/* 战力                                                                */
/* ------------------------------------------------------------------ */

export interface Metric {
  label: string;
  value: string;
  chapter: string;
  confidence: Confidence;
  note?: string;
}

export const metrics: Metric[] = [
  { label: "世界基础强度倍率", value: "×1.0（等同现实）", chapter: "第2章", confidence: "confirmed" },
  { label: "凡境二重断树能量", value: "101 – 1131 J", chapter: "第3章", confidence: "inferred" },
  { label: "龙剑岛 → 大威王朝距离", value: "0.37 – 0.61 AU（下界，非全径）", chapter: "第26章", confidence: "inferred" },
  { label: "微尘 → 小千 → 中千", value: "各级 ×1,000（累计 ×10⁶）", chapter: "未标注章节", confidence: "confirmed" },
  { label: "天元一元 → 亿元", value: "×10⁸，仍属天元、未质变", chapter: "第1087章", confidence: "confirmed" },
  { label: "宇宙规模 → 天道产出数量", value: "微型 1 个 → 超巨无霸数百万至数千万个（跨约 3.2×10⁶ 倍）", chapter: "第1104章", confidence: "confirmed" },
  { label: "裂海霹雳子摧毁范围", value: "小半个县城（0.70 – 1.92 km²）", chapter: "第60章", confidence: "confirmed", note: "范围为已确认，焦耳换算为推测。" },
  { label: "裂海霹雳子能量", value: "2.8×10¹³ – 7.25×10¹⁵ J", chapter: "第60章", confidence: "inferred", note: "爆炸 / 汽化两种读法；原文自证“远达不到撼动空间”作为硬上限。" },
  { label: "一千零一尊主角", value: "具体计数，非无限", chapter: "第1149章", confidence: "confirmed" },
  { label: "“无数”用例控制组抽样", value: "30 条抽样，0 条构成有效证据", chapter: "第1145–1149章", confidence: "confirmed" },
  { label: "天元上限", value: "亿元之力（10⁸ 大千世界）仍属天元", chapter: "第1087章", confidence: "confirmed" },
];

export const growthStages = [
  { stage: "起点", realm: "凡人 · 初窥门径", node: "获得祭天符诏，献祭大公鸡。", chapter: "第2章", confidence: "confirmed" as Confidence },
  { stage: "阶段一", realm: "凡境二重 · 登堂入室", node: "献祭巨狼破境，一掌击断碗口粗的小树。", chapter: "第3章", confidence: "confirmed" as Confidence },
  { stage: "阶段二", realm: "凡境四重 · 登峰造极（宗师）", node: "一夜习得日月炼皮毛破境，衍生日月龙鳞，防御比拟三变铜皮铁骨。", chapter: "第8 / 16章", confidence: "confirmed" as Confidence },
  { stage: "阶段二封顶", realm: "宗师体能极限", node: "四牛之力，天露封顶五牛；明确不可再靠丹药突破，必须转道境。", chapter: "第32章", confidence: "confirmed" as Confidence },
  { stage: "阶段三", realm: "道境入门附近", node: "巨灵神枪三式合一击退道境二变黑煞蝙蝠，需楼拜月协同，独力不敌。", chapter: "第32章", confidence: "confirmed" as Confidence },
  { stage: "阶段三进阶", realm: "道境（变数未明）", node: "裂海霹雳子近身自爆后生还，肉身可承受县城级冲击波边缘。", chapter: "第60章", confidence: "inferred" as Confidence, caution: "当时具体境界未直接标注。" },
  { stage: "阶段四 · 大跨度跃升", realm: "—", node: "单挑击杀道境十四变雷兽王雷武煞，斩三大蛮王。", chapter: "第197章", confidence: "confirmed" as Confidence, caution: "战绩确认，过程与对应能量级缺失。" },
  { stage: "后续", realm: "天道境 → 无不朽 → 非有无不朽", node: "超越古踏仙、天帝的永不朽上限；创造龙符、凝聚永界；修成非有无不朽。", chapter: "第900 / 1000 / 1149章前后", confidence: "confirmed" as Confidence },
  { stage: "终局", realm: "永远无敌", node: "炼化一千零一尊主角；表态期待下一个亿年或永远不会到来的对手。", chapter: "第1149章", confidence: "confirmed" as Confidence, caution: "状态描述确认，量级判断见终局评级。" },
];

export const finalVerdict = {
  title: "广义无限区级 · 不可计算扩张率",
  subtitle: "未触及论外级（真 ℵ₀），且状态本身存在文本自证的不稳定性。",
  summary:
    "这不是给主角网开一面。如果这里放宽标准，前面逐条打掉“无龙心法产生无限能量”“无限盒子表”的工作就失去统一尺度。古尘沙的强，必须由他自己的定义方式反推。",
  steps: [
    {
      index: "01",
      title: "排除静态无限与论外级",
      text: "“超脱万物 / 大道 / 命运”系列是定性堆叠，没有明确递进；“一千零一尊主角”是具体计数，不是无限。力量来自体系内部的人心祭祀与无龙心法，而体系内唯一真无限候选混沌都未坐实，理论上限仍受资源池约束。",
    },
    {
      index: "02",
      title: "归入动态“不可计算扩张率”",
      text: "终局通篇是过程性语言而非完成态宣告：每过亿年会出现挑战者；楼拜月问“总有一天会有主角击败你”；古尘沙答“也许下个亿年，也许永远不会来”。没有一处是“已经封顶”的口吻。",
    },
    {
      index: "03",
      title: "主角是逐尺度重复的相对结构",
      text: "村子有村子的主角，镇子未必；星球、星域各有其人。古尘沙承认自己只是“对整个多元宇宙来说”这一层的当前最强者，且“其他的主角”仍会为气数所感而出现。真正的完成态无限不存在“下一个”。",
    },
    {
      index: "04",
      title: "不稳定性警告",
      text: "古尘沙自陈“强行打破规律，必定要会被反噬”。这与第1147章万亿寿命巨头脱离虚拟面板后失控自毁是同一模板：打破约束机制 → 进入不受控膨胀。区别在于，1147章已经跑完整段案例，古尘沙只是预告。",
    },
    {
      index: "05",
      title: "辅助证据：放弃与退居",
      text: "周钦转述古尘沙“放弃了新世界，退居幕后，静观其变”。在两个世界之间做取舍，是资源分配式的战术行为；真正的完成态无限不需要这种选择。此条证据力较弱，只作辅助。",
    },
  ],
};

export const disprovenClaims = [
  {
    title: "汪吧“无限盒子”表",
    source: "贴吧网友整理",
    status: "已确认存在多处错误",
    errors: [
      { type: "计数误用", text: "“1001 个主角 = n↑↑n”，把原文单纯的计数硬套进指数塔运算，原文无此运算依据。" },
      { type: "术语未定义", text: "“无限盒子”不是数学概念，是未定义占位词，形容词叠加不构成证据。" },
      { type: "数值武断", text: "“n↑↑4”“n↑↑5”等具体指数无任何推导说明。" },
      { type: "结构嫁接", text: "把世界嵌套（微尘→小千→中千→大千）与宇宙规模（微型→超巨无霸，对应天道产出数量）两条独立体系强行接成一条链。" },
      { type: "正面矛盾", text: "与已确认的具体倍率（微尘×1000→小千、天元×10⁸封顶）直接冲突。" },
    ],
  },
  {
    title: "道境三十六变量级整理表",
    source: "贴吧网友整理",
    status: "基本可用，一处疑似转录错误",
    errors: [
      { type: "截断", text: "“出神入化”（三重）一行的上限“砖”，与相邻行“强砖 / 超砖”衔接不上，大概率是“超砖”被截断。" },
      { type: "误用", text: "天骄极值列（如九变对应“街~顶尖弱城”）是极端个例，不可当作该境界的常态基线。两套数据混用是最常见的误用方式。" },
    ],
  },
];

export const versionNotes = [
  {
    title: "天道七档：从“矛盾”改判为“追加”",
    status: "已修正",
    text: "以百科七档为核心基线，1068 / 1104 / 1147 章是在基线之上追加更高档位，而不是三套互斥体系。此前批次判定过严。",
  },
  {
    title: "天界真不朽 / 永不朽顺序",
    status: "已修正",
    text: "此前存疑的“天界真不朽之力 / 永不朽之力”两行相对顺序，已核实为读图误差；百科原文顺序本身无误。",
  },
  {
    title: "法宝体系整体补全",
    status: "已补入",
    text: "原稿完全缺失法宝与世界创造机制，本轮补入三大神器、无尽三十六宝、龙符与三种世界产生路径。",
  },
];

export const openQuestions = [
  { index: "01", title: "微尘世界的底部尺寸锚点", text: "整条世界阶梯倍数链的起点仍未钉住。仅知部分微尘世界内有许多星球与星空。" },
  { index: "02", title: "阶段三到阶段四之间的成长过程", text: "从“需协同击退道境二变”到“单挑道境十四变”之间的具体战绩缺失，是当前角色档案最大的空洞。" },
  { index: "03", title: "牛 / 虎之力与劲力层数的焦耳锚点", text: "目前只有相对关系：凡境四重封顶 4–5 牛，道境二变 9 牛 2 虎以上。绝对换算尚未做，非优先级。" },
  { index: "04", title: "龙符、永界、人间界的绝对规模", text: "方向性判定已确认（体系内顶级或存疑无限候选），具体数值全部空缺。" },
  { index: "05", title: "天道分档在古尘沙身上的具体锚点", text: "古尘沙跃升天道境时对应哪一档，原文未见明确标注。" },
  { index: "06", title: "天寿造中千 vs 天地玄门唯一案例", text: "两条信息直接冲突，三种解释都未证实，需要原文中天寿境实际造世界的情节。" },
  { index: "07", title: "三大神器、三十六宝之外的灵宝量级", text: "数十件先天灵宝、太古奇珍无量级归类，暂无法排入体系。" },
  { index: "08", title: "“被反噬”的弧线走向", text: "古尘沙自陈打破规律必被反噬；材料不足以判断是否兑现、如何兑现，不能当作结局预测。" },
];

/* ------------------------------------------------------------------ */
/* 剧情、势力、术语                                                    */
/* ------------------------------------------------------------------ */

export const timeline = [
  {
    era: "序章",
    title: "大永王朝 · 十九皇子",
    text: "天符大帝古踏仙以“替天运转法则”定鼎天下，灭献朝、统神州。献朝公主之子古尘沙在宫中装疯自保，被兄弟与下人一同轻视。",
    source: "底本 §6.1 · 百科梗概",
    confidence: "supplement" as Confidence,
  },
  {
    era: "起点",
    title: "祭天符诏 · 天子封神术",
    text: "古尘沙得到祭天符诏，借献祭获得力量，从公鸡、巨狼一路破境；祭天符诏内记载的古今第一奇功天子封神术成为他的核心底牌。",
    source: "底本 §6.1",
    confidence: "confirmed" as Confidence,
  },
  {
    era: "朝堂",
    title: "靖仙司与夺嫡棋局",
    text: "古尘沙与楼拜月、古华沙成立靖仙司，监管仙道、征税与取缔非法宗门；与龙剑岛合作，获得尘国公之位，逐步进入大永权力核心。",
    source: "百科 / 公开书评",
    confidence: "supplement" as Confidence,
  },
  {
    era: "扩张",
    title: "不周宫 · 魔灾 · 苍生之愿",
    text: "在埋骨之地与各方强敌交手，解决魔灾；获得天妖之书与葬世之棺等资源，苍生之愿球体晋升中千世界，靖仙司与宇宙玄门等势力结盟。",
    source: "公开书评 / 百科",
    confidence: "supplement" as Confidence,
  },
  {
    era: "抬升",
    title: "天界意志 · 神级",
    text: "战胜天界之伞中无尽世界的意志，夺取日月之主古天沙的本源；古尘沙成就神级，开始改造天下，镇压太古七十二玄门。",
    source: "公开书评",
    confidence: "supplement" as Confidence,
  },
  {
    era: "转折",
    title: "洪荒龙门 · 圣人",
    text: "古尘沙进入洪荒龙门成就圣人，推广人龙拳；随后吞噬洪荒龙门，创立无龙内阁。三大神器之一从此成为他成长曲线上的注脚。",
    source: "底本 §4.1 · 公开书评",
    confidence: "supplement" as Confidence,
  },
  {
    era: "新法",
    title: "无龙心法",
    text: "推演出无龙心法，以心灵自足、自主进化与斩断因果为旗帜。底本引百科：修成者便能真正独立存在，无生无灭、劫不加身。",
    source: "底本引百科 / 公开书评",
    confidence: "supplement" as Confidence,
  },
  {
    era: "立界",
    title: "龙符与永界",
    text: "古尘沙以无龙心法与国运人心祭祀凝聚龙符，聚集神州四荒改造成永界，并最终把永界交予楼拜月掌管。",
    source: "底本 §4.3 / §6.2 · 百科",
    confidence: "confirmed" as Confidence,
  },
  {
    era: "收束",
    title: "天帝与古踏仙的终局",
    text: "旧天道与古踏仙长期纠缠。公开资料称天帝被炼成天帝丹、由古华沙吸收；古踏仙被旧世界意志控制，最终由古新剑吞噬。底本只确认二者止步永不朽。",
    source: "百科 / 公开资料",
    confidence: "supplement" as Confidence,
  },
  {
    era: "融合",
    title: "人间界 · 命运长河",
    text: "神界、天界、地界与永界等被融入人间界。古尘沙推行无龙心法，缔造命运长河，用系统与奇遇调动众生，持续收集数据。",
    source: "公开书评",
    confidence: "supplement" as Confidence,
  },
  {
    era: "终局",
    title: "非有无不朽 · 永远无敌",
    text: "参悟无不朽与第十层非有无不朽，超越自己创立的编号体系；炼化一千零一尊主角，多元宇宙在亿年尺度上持续膨胀。",
    source: "底本 §6.1.1",
    confidence: "confirmed" as Confidence,
  },
];

export const factions = [
  { name: "大永王朝", en: "THE EVERLASTING DYNASTY", tier: "人间王朝", note: "无尽大陆神州正统，开国五百余年。天符大帝古踏仙治下达到鼎盛，十九皇子夺嫡是前半段主线。", glyph: "永" },
  { name: "靖仙司", en: "MINISTRY OF IMMORTAL AFFAIRS", tier: "王朝机构", note: "古尘沙、楼拜月与古华沙成立，负责仙道注册、征税、取缔非法宗门，是古尘沙进入权力核心的跳板。", glyph: "靖" },
  { name: "无龙内阁", en: "DRAGONLESS CABINET", tier: "跨界组织", note: "古尘沙的核心班底与治理机器，汇聚闻洪、武圣、常未央等异数，推行无龙心法与人龙拳。", glyph: "无" },
  { name: "龙剑岛", en: "DRAGON SWORD ISLE", tier: "海外势力", note: "龙家统治的海外大岛，长年与大永敌对；后经龙雨云一线并入永朝体系，成为龙剑州。", glyph: "龙" },
  { name: "天地玄门", en: "HEAVEN & EARTH SECT", tier: "太古玄门", note: "太古七十二玄门之一，曾居仙道之首；唯一确认造出“真正中千世界”的势力，内有先天灵宝级镇派之门。", glyph: "玄" },
  { name: "宇宙玄门", en: "COSMIC SECT", tier: "太古玄门", note: "自天地玄门分裂而出，掌教常未央。以宇宙雷池为根基开辟洞天，后投靠无龙内阁。", glyph: "宇" },
  { name: "三极宗", en: "THREE POLES SECT", tier: "道境宗门", note: "宗主罗修为道境十六变。作为旧仙道体系的一部分，充当古尘沙成长中段的参照物。", glyph: "极" },
  { name: "天庭", en: "THE HEAVENLY COURT", tier: "天界政权", note: "天帝坐镇最高虚空，是天道秩序的人格化政权；与人间界、无龙内阁长期博弈。", glyph: "天" },
  { name: "人间界", en: "THE HUMAN REALM", tier: "融合世界", note: "多界融合后的巨大容器，据称吞并混沌，却又被拿来与天界、古尘沙比大小，是底本最重要的结构性争议。", glyph: "人" },
  { name: "蛮族 · 魔族 · 妖族", en: "THE OUTER KIN", tier: "非人势力", note: "无尽大陆内外的古老族群与敌人。古尘沙在扩张期斩杀雷神、狼神、虎神，镇压蛮族、吞噬魔族。", glyph: "荒" },
];

export const glossary = [
  { term: "龙符", category: "法宝", def: "书名同名的无上至宝。古尘沙以无龙心法从国运人心祭祀中提炼，存在与来源已确认，实际强度不予判定。" },
  { term: "永界", category: "世界", def: "古尘沙聚集神州与四荒改造而成的世界，后交楼拜月掌管。绝对规模未量化。" },
  { term: "人间界", category: "世界", def: "神界、天界、地界、永界等融合后的巨大容器。既称吞并混沌，又反复被“比大小”，因此单列为存疑结构矛盾。" },
  { term: "无尽大陆", category: "世界", def: "即诸天传说中的天界，全书仅此一个。书中称其“无尽”，但被比大小、被化为碎片的描写否证了数学无限。" },
  { term: "混沌", category: "世界", def: "第861章旁白主动划为“真正无限”的唯一对象；但描写全是过程性语言，只支持不可计算扩张率。" },
  { term: "时空乱流", category: "世界", def: "底本判为有限；是神级以下强者难以横渡的危险区域，也是部分大千世界衍生之处。" },
  { term: "微尘世界", category: "世界", def: "世界阶梯的基本单位，道境三十变可开辟。内部可有许多星球与星空，底部尺寸仍未钉住。" },
  { term: "小千世界", category: "世界", def: "等于 1,000 个微尘世界。需数位神级、无数弟子与数千年祭祀共同造就。" },
  { term: "中千世界", category: "世界", def: "等于 1,000 个小千世界（即 10⁶ 微尘）。唯一确认案例为天地玄门举族之力。" },
  { term: "大千世界", category: "世界", def: "非人力可造，由混沌大爆炸自然产生。与中千之间是断层，不是 1,000 倍关系。" },
  { term: "一元 / 天元", category: "体系", def: "一个天元等于一个大千世界。天元修士以“元”为单位衡量法力，上限为亿元之力（10⁸ 大千）仍属天元。" },
  { term: "天界境", category: "体系", def: "天元修士体内大千世界蜕变为天界的层级，对应真不朽；可称“祖”，代表无上气数。" },
  { term: "天道境", category: "体系", def: "天界修士体内天界蜕变为天道，对应永不朽。内部含七档：微型到超级巨无霸。" },
  { term: "不朽十层", category: "体系", def: "古尘沙定义的横向等级：虚、微、小、中、大、常、真、永、无、非有无。第十一层起为后续角色专属编号，按序数处理。" },
  { term: "非有无不朽", category: "体系", def: "不朽第十层，古尘沙自创，内部七阶：无→无有→非无→非有→非非无→非非有→非有无。创始归属存在异文。" },
  { term: "异数", category: "资质", def: "不受常规资质束缚、可修成天尊的命格。天尊必须先参悟异数才可修成。" },
  { term: "变数", category: "资质", def: "超越异数，原文称“宇宙生灭都未必出一个”。" },
  { term: "无龙心法", category: "功法", def: "古尘沙推演出的核心里程碑，主张心灵自足、自我进化、斩断因果命运，是永界与龙符体系的根。" },
  { term: "苍生补天术 / 革天术", category: "功法", def: "古尘沙与楼拜月共同修炼的圣道体系：补天以承受众生罪报，革天以推翻旧天秩序，二者相辅相成。" },
  { term: "虚拟面板", category: "机制", def: "古尘沙用以强行量化无不朽层级的工具。第1147章有万亿寿命巨头脱离面板后失控自毁，成为“打破约束”的完整案例。" },
  { term: "命运长河", category: "机制", def: "古尘沙缔造的命运与奇遇分配系统，让众生在其规则内生长，也是他收集数据、推演无龙心法的试验场。" },
  { term: "一千零一尊主角", category: "机制", def: "终局时古尘沙已炼化的主角总数，是具体计数而不是无限。楼拜月问：何时会有一个主角真正击败他？" },
  { term: "真 ℵ₀", category: "方法", def: "本站在论战判定中使用的“完成态可数无限”标记。需要叙事者明确的静态无限定调，而非“很多、无尽、无数”等虚词。" },
  { term: "五信号 / 0.15 / 0.2", category: "方法", def: "底本引用的判定规则编号。本站只呈现它们在《龙符》材料上的用法；完整定义属于另一套方法论文档，不在本站展开。" },
];

/* ------------------------------------------------------------------ */
/* 考据说明                                                            */
/* ------------------------------------------------------------------ */

export const sourceTiers = [
  { tier: "最高", name: "正文原文片段", use: "计算与定级的首要依据", limit: "需能核对章节；片段不可替代完整上下文", confidence: "confirmed" as Confidence },
  { tier: "高", name: "官方百科 / 纵横百科", use: "搭建结构框架、补足条目", limit: "概括性整理，具体数值仍以正文为准", confidence: "confirmed" as Confidence },
  { tier: "中", name: "贴吧检索片段", use: "提供线索与章节号", limit: "缺完整上下文，不单独作为结论依据", confidence: "inferred" as Confidence },
  { tier: "低", name: "网友分析 / 数据表", use: "反面案例与误用模式存档", limit: "多数无法复现推导，部分已被证伪", confidence: "disputed" as Confidence },
  { tier: "补充", name: "公开书评 / 漫画百科", use: "剧情梗概、人物补遗与异文对照", limit: "非原文、非官方，平台统计亦有差异", confidence: "supplement" as Confidence },
];

export const citationRules = [
  "不大段复现原文，直接引用控制在十五字以内，仅在措辞本身构成证据时使用。",
  "跨度较长的情节一律转述概括；所有引用标注章节号，供回溯查证。",
  "底本之外的补充资料必须单独标记，不与“已确认”混排。",
];

export const methodApplications = [
  { code: "0.2", name: "虚词默认 + 场合分级", usage: "混沌“真无限”由旁白定调，证据力最高；楼拜月祭祀演讲中的“人心无限”属煽动性场合，默认降级。" },
  { code: "0.6", name: "能量与范围分开", usage: "摧毁范围不等于单位能量；裂海霹雳子的 km² 与焦耳必须分开标注。" },
  { code: "0.11", name: "掌控等价于毁灭", usage: "永界移交楼拜月，可视为一次支配权转移；但永界规模未量化，仍不能据此定级。" },
  { code: "3.10.3", name: "五信号检验", usage: "天界被比大小 / 化碎片（实体化悖论）、宇宙产出计数（邻近量化悖论）、九千亿与万亿合力（算术组合悖论）。" },
  { code: "3.10.4", name: "编号按序数处理", usage: "不朽十一层起到一千零一十层，不代表规模倍数，只是角色序列号。" },
  { code: "0.15", name: "有限资源 · 无限战力", usage: "龙符的“超脱系列”缺乏机制说明，因此存疑标注；古尘沙的力量来自体系内部资源池。" },
];

export const sourceLinks = [
  {
    title: "《龙符》世界观与战力综合分析",
    publisher: "GitHub · 底本",
    type: "研究底稿",
    url: site.sourceDoc.url,
    used: "全部核心判定、数据表、信源分级与待补清单",
  },
  {
    title: "龙符（梦入神机网络小说）",
    publisher: "百度百科",
    type: "百科条目",
    url: "https://baike.baidu.com/item/%E9%BE%99%E7%AC%A6",
    used: "作品梗概、主要角色、修行体系与法宝条目",
  },
  {
    title: "《龙符》纵横百科",
    publisher: "纵横中文网",
    type: "官方平台百科",
    url: "http://book.zongheng.com/baike/413.html",
    used: "法宝、丹药、世界创造路径、人物补遗",
  },
  {
    title: "古尘沙 · 百度百科",
    publisher: "百度百科",
    type: "角色条目",
    url: "https://baike.baidu.com/item/%E5%8F%A4%E5%B0%98%E6%B2%99",
    used: "角色经历、作品关系与圣道概括",
  },
  {
    title: "小说龙符里境界划分",
    publisher: "知乎专栏",
    type: "读者整理",
    url: "https://zhuanlan.zhihu.com/p/709741359",
    used: "公开资料中的境界表述对照，不作为唯一依据",
  },
  {
    title: "Dragon Talisman Feat and Source Thread",
    publisher: "SpaceBattles",
    type: "海外章节引文集",
    url: "https://forums.spacebattles.com/threads/dragon-talisman-%E9%BE%99%E7%AC%A6-feat-and-source-thread.965507/",
    used: "第1038、1147、1149章附近的英文语境引文，用于异文核对",
  },
  {
    title: "说说梦入神机的经典小说《龙符》",
    publisher: "搜狐",
    type: "作品书评",
    url: "https://www.sohu.com/a/712313329_121698175",
    used: "剧情阶段梗概、连载信息（字数统计与其他平台不一）",
  },
];

export const contradictionLog = [
  {
    title: "天寿造中千世界 vs 天地玄门唯一案例",
    evidence: "“天寿”条目称花时间可造中千世界；第534章却称中千需天地大运、无数神级圣人、洪荒至今，且目前只有天地玄门真正做到。",
    options: [
      "百科条目写的是理论上限，实际难度远超字面。",
      "天寿造出的“中千”与天地玄门的“真正中千”名同实异。",
      "连载过程中的设定前后不一致。",
    ],
    status: "存疑 · 直接矛盾，不擅自取舍",
  },
  {
    title: "未编号的“断肢再生 / 滴血重生”",
    evidence: "第2章角色读古籍时的概括提到这两项，但它们不在百科的三十六变正式编号名单中，原文该处还有省略号。",
    options: ["可能是三十六变之外的辅助能力。", "可能是角色阅读时的不完整摘录。"],
    status: "存疑 · 不影响整体编号体系",
  },
  {
    title: "人间界：吞混沌者反被比大小",
    evidence: "人间界据称吞并整个混沌；但它又被反复与天界、古尘沙比大小，被当作可分割的容器。",
    options: ["“吞并”是修辞，不是集合论意义的包含。", "混沌并非真无限，只是超大有限。", "文本内部的结构性悖论。"],
    status: "存疑 · 结构性矛盾，材料本身无解",
  },
  {
    title: "谁首创非有无不朽？",
    evidence: "底本 §3.2 / §6.1 称古尘沙自创并修成；公开资料却称昊玄先修成非有无不朽并缔造心灵网络，随后被古尘沙抹除。",
    options: ["底本与公开资料指向不同版本 / 章节。", "“首创”与“修成”的语义被不同概述混淆。", "公开摘录存在概括误差。"],
    status: "存疑 · 未回原文逐章核对，并列保留",
  },
  {
    title: "常不朽：一元还是“一界”？",
    evidence: "底本表写三至六层分别对应一人 / 一家 / 一国 / 一元之力；公开百科把常不朽描述为“全维度使用、影响一界”。",
    options: ["“一元之力”与“一界不朽”可能是不同维度的描述。", "百科版本差异或转述压缩。"],
    status: "版本差异 · 待核",
  },
];

export const siteStats = [
  { value: "×1.0", label: "世界基础强度", sub: "等同现实", tone: "gold" },
  { value: "10⁶", label: "微尘 → 中千", sub: "两级各 ×1,000", tone: "jade" },
  { value: "36", label: "道境变化", sub: "四九之数，九变一质变", tone: "gold" },
  { value: "10+", label: "不朽层级", sub: "第十层后仍有编号扩展", tone: "cinnabar" },
];

export function searchIndex() {
  return [
    ...navItems.map((n) => ({ type: "页面", title: n.label, subtitle: n.description, href: n.href, keywords: n.en })),
    ...characters.map((c) => ({ type: "人物", title: c.name, subtitle: `${c.realm} · ${c.role}`, href: `#/characters?focus=${c.id}`, keywords: `${c.alias} ${c.description}` })),
    ...artifacts.map((a) => ({ type: "法宝", title: a.name, subtitle: `${a.category} · ${a.rating}`, href: `#/artifacts?focus=${a.id}`, keywords: `${a.en} ${a.analysis}` })),
    ...relics.map((r) => ({ type: "灵物", title: r.name, subtitle: `${r.kind} · ${r.effect.slice(0, 28)}…`, href: `#/artifacts?tab=relics`, keywords: `${r.en} ${r.effect} ${r.use}` })),
    ...daoStages.map((d) => ({ type: "道境", title: `${d.num}变 · ${d.name}`, subtitle: d.effect, href: `#/cultivation?stage=${d.num}`, keywords: `${d.anchor ?? ""} ${d.note ?? ""}` })),
    ...immortalLayers.map((l) => ({ type: "不朽", title: `${l.index}层 · ${l.name}`, subtitle: l.realm, href: `#/cultivation?layer=${l.id}`, keywords: l.description })),
    ...glossary.map((g) => ({ type: "术语", title: g.term, subtitle: g.def, href: `#/chronicle?term=${encodeURIComponent(g.term)}`, keywords: g.category })),
    ...worldLevels.map((w) => ({ type: "世界", title: w.name, subtitle: w.relation, href: `#/world?level=${w.id}`, keywords: `${w.creation} ${w.note}` })),
    ...factions.map((f) => ({ type: "势力", title: f.name, subtitle: f.note, href: `#/chronicle?faction=${encodeURIComponent(f.name)}`, keywords: f.en })),
    { type: "分区", title: "道境三十六变 · 全录", subtitle: "36 个变化逐条展开，可选段位与关键词", href: "#/cultivation?tab=dao", keywords: "三十六变 道境 服气辟谷 琉璃玉身 开辟洞天" },
    { type: "分区", title: "不朽十层 · 横向尺", subtitle: "虚不朽到非有无不朽，含天道七档", href: "#/cultivation?tab=immortal", keywords: "不朽 虚不朽 永不朽 无不朽 非有无 天道" },
    { type: "分区", title: "资质与功法", subtitle: "封顶表、天子封神术与补遗功法", href: "#/cultivation?tab=systems", keywords: "资质 异数 变数 天子封神术 无龙心法" },
    { type: "分区", title: "人物关系星图", subtitle: "父子、共修、对立与法宝关联", href: "#/characters?tab=relations", keywords: "关系 星图 古尘沙 楼拜月 古踏仙 天帝 祭天符诏 洪荒龙门" },
    { type: "分区", title: "人物坐标对照台", subtitle: "并排查看可核字段，不输出胜负", href: "#/characters?tab=compare", keywords: "对比 对照 人物 坐标 排序" },
    { type: "分区", title: "灵物志 · 丹药与天材地宝", subtitle: "13 条公开资料补充的破境资源", href: "#/artifacts?tab=relics", keywords: "灵物 丹药 天露 琼浆 鸿蒙果 洗髓丹 龙丹 化龙液" },
    { type: "分区", title: "法宝量级锚点", subtitle: "天元级、补记档与未评级", href: "#/artifacts?tab=scale", keywords: "量级 定级 天元级 未评级 龙符" },
    { type: "分区", title: "有限与无限判定", subtitle: "混沌、人间界与完成态真无限", href: "#/world?section=infinite", keywords: "真无限 混沌 人间界 有限 五信号" },
    { type: "分区", title: "终局裁定 · 古尘沙", subtitle: "终局五步推演与不可计算扩张率", href: "#/power?section=steps", keywords: "终局 评级 永远无敌 非有无不朽 论外 真无限" },
    { type: "分区", title: "已量化数据点", subtitle: "世界倍率、焦耳锚点与计数", href: "#/power?section=metrics", keywords: "数据 焦耳 倍率 10⁶ 10⁸ 一千零一" },
    { type: "分区", title: "已证伪的流传数据", subtitle: "无限盒子表与三十六变量级表存档", href: "#/power?section=falsified", keywords: "证伪 无限盒子 贴吧 指数塔 误用" },
    { type: "分区", title: "异文与矛盾", subtitle: "五处未决异文，并列保留", href: "#/sources?tab=contradictions", keywords: "矛盾 异文 昊玄 天寿 中千 古踏仙" },
    { type: "分区", title: "待补清单", subtitle: "八块尚未钉住的拼图", href: "#/sources?tab=questions", keywords: "待补 缺口 材料 尺寸 焦耳" },
    { type: "工具", title: "法宝并排对照", subtitle: "最多三件，比较可核字段", href: "#/artifacts", keywords: "对比 并排 差异 法宝 对照篮" },
    { type: "工具", title: "倍率换算台", subtitle: "只在已确认倍率区间内换算", href: "#/power", keywords: "换算 倍率 微尘 小千 中千 天元 上标" },
    { type: "方法", title: "信源分级与引用规则", subtitle: "五级信源、四种确认度与引用边界", href: "#/sources?tab=tiers", keywords: "信源 分级 确认度 引用 规则" },
  ];
}


/* ------------------------------------------------------------------ */
/* 灵物 · 丹药与天材地宝（公开百科补遗）                                */
/* ------------------------------------------------------------------ */

export type RelicKind = "丹药" | "天材地宝" | "异水";

export interface Relic {
  id: string;
  name: string;
  en: string;
  kind: RelicKind;
  effect: string;
  use: string;
  limit: string;
  confidence: Confidence;
  source: string;
  glyph: string;
}

export const relics: Relic[] = [
  {
    id: "xisui",
    name: "洗髓丹",
    en: "MARROW-WASHING PILL",
    kind: "丹药",
    effect: "改善体质、洗涤骨髓。服后腹痛如绞、大泻三日，极其虚弱。",
    use: "需以参、茸等大补之药调养三月，体气才慢慢强壮。",
    limit: "恢复周期符合现实中医认知；底本用它佐证世界基础强度等同现实。",
    confidence: "supplement",
    source: "纵横百科 · 底本 §1 引用",
    glyph: "髓",
  },
  {
    id: "hulang",
    name: "虎狼丹",
    en: "TIGER-WOLF PILL",
    kind: "丹药",
    effect: "以五色土筑祭坛，杀虎狼祭天所得。服后可获九牛二虎之勇，媲美苦练二十年的武士。",
    use: "上古秘方，现世早已失传；除增强力量外无后遗症。",
    limit: "它把“性格懦弱之人”改变为虎狼之勇，属于心理与体质的双重改造。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "虎",
  },
  {
    id: "tianlu",
    name: "天露",
    en: "HEAVENLY DEW",
    kind: "异水",
    effect: "古天子以人血、蓍草燃灯、杀人魂祭祀所得。可加速修行、洗涤污秽、通经强脉、扩充穴窍。",
    use: "服后天露中和灵气，十天八天可到二变；勤修一年可三变，三年四变，五年五变。",
    limit: "效果极强，但原文的“几变”是修行速度，不等于战力直接跳级。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "露",
  },
  {
    id: "qiongjiang",
    name: "琼浆玉液",
    en: "JADE NECTAR",
    kind: "异水",
    effect: "以美玉提炼，分一天至九天九级。品质越高，内里“层天”越多。",
    use: "三天琼浆媲美天露；七层天以上只在神国中诞生。",
    limit: "常被当作纯资源描写；没有出现与具体战力焦耳挂钩的数据。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "浆",
  },
  {
    id: "hongmeng-fruit",
    name: "鸿蒙果",
    en: "PRIMORDIAL FRUIT",
    kind: "天材地宝",
    effect: "鸿蒙之气在鸿蒙树上凝结数万年才得一枚，服后转化为鸿蒙圣体。",
    use: "用于改变体质与生命形态，不是一次性消耗的战斗道具。",
    limit: "“圣体”没有在底本中给出可换算的量级，不能直接等同于某层不朽。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "果",
  },
  {
    id: "dragon-pills",
    name: "养龙丹 · 造龙丹 · 圣龙丹",
    en: "DRAGON PILLS",
    kind: "丹药",
    effect: "三阶丹药依次提升资质：养龙丹→天才，造龙丹→盖世奇才，圣龙丹→天生圣人。",
    use: "直接改写资质封顶表，是解释“为何有人能突破常规上限”的资源路径。",
    limit: "与异数、变数仍有本质差别：圣龙丹停在“天生圣人”，并不自动造就天尊。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "龙",
  },
  {
    id: "hualong",
    name: "化龙液",
    en: "DRAGON-TRANSFORMING ESSENCE",
    kind: "异水",
    effect: "无数洪荒异种凶兽血脉萃取，加上灵液神水与天材地宝熬制。蛮族以之兴旺。",
    use: "极难炼制，且越多炽烈之力越强，有烧毁法宝的弊端。",
    limit: "以血脉资源换取力量，伴随明显的器物反噬风险。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "化",
  },
  {
    id: "qisheng",
    name: "七圣炼心丹",
    en: "SEVEN SAGES' HEART PILL",
    kind: "丹药",
    effect: "人类七尊圣人在远古遗留，能开人心窍、增长精神、壮其魂魄。",
    use: "修成琉璃玉身之后，可大幅提高“真火炼脑”的成功率，冲击一心千用。",
    limit: "七圣已逝，丹药无法再炼，现存数量有限；它服务于境界突破而非直接战斗。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "圣",
  },
  {
    id: "daode",
    name: "道德丹",
    en: "PILL OF VIRTUE",
    kind: "丹药",
    effect: "以白虎、黑蛇、黄龟、青狐、赤鹰五凶兽之魂激发五行，祭祀上苍所得。",
    use: "凡境登峰造极、卡在武学障时服用，可踏入道境。",
    limit: "原文明确的作用是“破障”，不能反推凡境巅峰已经拥有道境战力。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "德",
  },
  {
    id: "baijie",
    name: "百劫金丹",
    en: "HUNDRED TRIBULATIONS PILL",
    kind: "丹药",
    effect: "采九天落雷之劫、金晶之华与千种灵药，道境强者数十年方能炼成一炉。",
    use: "须大火煎熬七天七夜取一丝金液；道境四变·吞金化石方可直接吞服。",
    limit: "“百劫”是炼制条件的数量，不是战力倍率。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "劫",
  },
  {
    id: "longjin",
    name: "龙津丹",
    en: "DRAGON-FORD PILL",
    kind: "丹药",
    effect: "龙剑岛祖先采集数百种灵药，在海岛地火深处以自身真气炼制数十年。",
    use: "普通人服下会爆体而亡；宗师需数月消化，再苦修三五年才彻底伐毛洗髓。",
    limit: "它是早期势力底蕴的象征，不等于“吃了就能跨入道境”。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "津",
  },
  {
    id: "zixue",
    name: "紫血回生丹",
    en: "PURPLE-BLOOD RESTORATION PILL",
    kind: "丹药",
    effect: "生残、补缺、肉白骨。重伤服下可瞬间恢复大量伤势与真元。",
    use: "高阶疗伤资源，常被用来解释强者在致命伤后继续战斗。",
    limit: "疗伤能力不等于不死；是否存在“丹药用尽的时刻”才是战绩判读的关键。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "血",
  },
  {
    id: "tuotai",
    name: "脱胎丹",
    en: "REBIRTH PILL",
    kind: "丹药",
    effect: "珍贵丹药，可助巅峰宗师踏入道境。",
    use: "与道德丹同属“破境资源”，但更集中在宗师到道境的门槛。",
    limit: "具体成功率、成本与副作用均未在底本量化。",
    confidence: "supplement",
    source: "纵横百科",
    glyph: "胎",
  },
];

/* ------------------------------------------------------------------ */
/* 视觉化数据：量级尺与人物关系星图                                     */
/* ------------------------------------------------------------------ */

export interface ScaleStep {
  id: string;
  label: string;
  short: string;
  zone: string;
  marker: string;
  note: string;
  confidence: Confidence;
  tone: "jade" | "gold" | "cinnabar" | "slate";
}

export const scaleSteps: ScaleStep[] = [
  { id: "mortal", label: "凡人 · 凡境四重", short: "凡境", zone: "现实材质", marker: "×1.0", note: "普通人到宗师仍是凡人层级；世界基础强度等同现实，可直接套用现实材质数据。", confidence: "confirmed", tone: "jade" },
  { id: "dao-early", label: "道境一变 — 九变", short: "一变—九变", zone: "肉身质变", marker: "三变 · 刀枪不入", note: "六变炼气成罡是本质飞跃，九变琉璃玉身出现三五百年寿命。", confidence: "confirmed", tone: "jade" },
  { id: "dao-mid", label: "道境十变 — 十八变", short: "十变—十八变", zone: "神魂与金丹", marker: "十八变 · 大道金丹", note: "心灵、元神、感知成为主战场；十八变是第二个分水岭。", confidence: "confirmed", tone: "jade" },
  { id: "dao-high", label: "道境十九变 — 廿七变", short: "十九变—廿七变", zone: "仙人法域", marker: "二十变 · 聚散无常", note: "肉身可巨可微、能量化，开始触碰时间、空间与生死边界。", confidence: "confirmed", tone: "gold" },
  { id: "dao-create", label: "道境廿八变 — 卅六变", short: "廿八变—卅六变", zone: "造化神坛", marker: "三十变 · 开辟洞天", note: "神级起点：可缔造微尘世界；三十六变须抽取天地，不是无中生有。", confidence: "confirmed", tone: "gold" },
  { id: "heaven-saint", label: "天尊 · 天寿", short: "天尊 / 天寿", zone: "微不朽", marker: "须参悟异数", note: "天尊必须参悟异数才可修成；天寿与天同寿，但“单人可造中千”与其他材料冲突。", confidence: "confirmed", tone: "gold" },
  { id: "tianyuan", label: "天元", short: "天元", zone: "1 元 = 1 大千", marker: "上限 10⁸ 元", note: "天元以“元”为单位；堆到一亿元仍是天元，不构成质变。", confidence: "confirmed", tone: "gold" },
  { id: "heaven-realm", label: "天界境", short: "天界", zone: "质变 · 真不朽", marker: "再多的大千也比不上", note: "天界不是更大的大千世界，而是层级跃迁；全书仅一个无尽大陆。", confidence: "confirmed", tone: "cinnabar" },
  { id: "dao-of-heaven", label: "天道境", short: "天道", zone: "永不朽", marker: "内部分七档", note: "微型到超级巨无霸，七档为稳定基线；后续章节在其上追加更高档。", confidence: "confirmed", tone: "cinnabar" },
  { id: "non-amaranth", label: "无不朽 · 非有无不朽", short: "不朽九 / 十层", zone: "古尘沙的命名", marker: "七个子阶段", note: "万亿寿命是生命形态阈值；非有无不朽内部再分七阶。", confidence: "confirmed", tone: "cinnabar" },
  { id: "final", label: "永远无敌", short: "终局", zone: "不可计算扩张率", marker: "1001 尊主角", note: "古尘沙炼化一千零一尊主角；强者仍会迎来“下一个”，不是完成态真无限。", confidence: "disputed", tone: "slate" },
];

export interface RelationNode {
  id: string;
  label: string;
  sub: string;
  kind: "center" | "character" | "artifact" | "order";
  x: number;
  y: number;
  href: string;
}

export const relationNodes: RelationNode[] = [
  { id: "guchensha", label: "古尘沙", sub: "主角 / 无龙内阁阁主", kind: "center", x: 50, y: 50, href: "#/characters?focus=guchensha" },
  { id: "loubaiyue", label: "楼拜月", sub: "共治者 · 永界执掌", kind: "character", x: 19, y: 27, href: "#/characters?focus=loubaiyue" },
  { id: "gutaxian", label: "古踏仙", sub: "天符大帝 · 父亲", kind: "character", x: 44, y: 13, href: "#/characters?focus=gutaxian" },
  { id: "tiandi", label: "天帝", sub: "天庭主宰", kind: "character", x: 78, y: 18, href: "#/characters?focus=tiandi" },
  { id: "tiandao", label: "天道", sub: "规则本身", kind: "order", x: 86, y: 43, href: "#/characters?focus=tiandao" },
  { id: "edict", label: "祭天符诏", sub: "起始机缘 · 天元级", kind: "artifact", x: 18, y: 68, href: "#/artifacts?focus=sacrifice-edict" },
  { id: "gate", label: "洪荒龙门", sub: "圣人转折 · 天元级", kind: "artifact", x: 68, y: 82, href: "#/artifacts?focus=primordial-gate" },
  { id: "endless", label: "无尽三十六宝", sub: "天界之门 · 天元级", kind: "artifact", x: 84, y: 70, href: "#/artifacts?focus=endless-treasures" },
];

export const relationEdges = [
  { from: "guchensha", to: "loubaiyue", label: "共修 · 托管永界", kind: "ally" },
  { from: "guchensha", to: "gutaxian", label: "父子 · 旧秩序对立", kind: "blood" },
  { from: "guchensha", to: "tiandi", label: "规则之争", kind: "rival" },
  { from: "guchensha", to: "tiandao", label: "补天 / 革天", kind: "rival" },
  { from: "guchensha", to: "edict", label: "获得 · 失去", kind: "relic" },
  { from: "guchensha", to: "gate", label: "吞噬", kind: "relic" },
  { from: "tiandi", to: "endless", label: "天帝大位", kind: "relic" },
  { from: "tiandi", to: "tiandao", label: "显现 / 分身", kind: "blood" },
];

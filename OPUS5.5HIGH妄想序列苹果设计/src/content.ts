// 全部设定内容整理自《妄想序列》旧版设定文与《万物序列》（知乎专栏，作者署名“万物云顶上的黎曼”）。
// 数学条目已与维基百科 / Googology Wiki 交叉核对；凡属原作虚构设定的条目均标注为“设定”。

export const SECTIONS = [
  { id: "origin", name: "原点", en: "ORIGIN", hud: "短命种 · 观测者" },
  { id: "record", name: "自叙", en: "RECORD", hud: "记录者" },
  { id: "realms", name: "境界", en: "REALMS", hud: "超凡者 → 第一存在" },
  { id: "ladder", name: "阶梯", en: "LADDER", hud: "描述数值" },
  { id: "rank", name: "位格", en: "RANK", hud: "体系位格" },
  { id: "math", name: "万物", en: "SEQUENCE", hud: "数学阶层" },
  { id: "visions", name: "异象", en: "VISIONS", hud: "高维异象" },
  { id: "shore", name: "彼岸", en: "SHORE", hud: "无法抵达的彼岸" },
] as const;

export const VERSE = ["一花一世界", "一草一天堂", "一叶一如来", "一沙一极乐", "一方一净土", "一笑一尘缘", "一念一清净"];

export type RealmSystem = {
  key: string;
  name: string;
  note: string;
  realms: { name: string; note?: string }[];
};

export const LUO_SYSTEM: RealmSystem = {
  key: "luo",
  name: "洛晨曦专用体系",
  note: "每个境界六级。时间窃取者修至“大时间漩涡级”之后，接续此体系。",
  realms: [
    { name: "超凡者", note: "十大分支体系的一至六级，皆对应超凡者一到六级。" },
    { name: "人间神" },
    { name: "天界神" },
    { name: "万界神" },
    { name: "神上神" },
    { name: "伟大存在" },
    { name: "禁忌存在", note: "自我掌控者·现实支配级：最弱六级，最强可至禁忌存在。" },
    { name: "第一存在" },
  ],
};

export const ETERNAL_SYSTEM: RealmSystem = {
  key: "eternal",
  name: "永恒者体系",
  note: "每个境界六级。诸分支第一层次不同，但殊途同归，终将走向基础永恒者、中级永恒者这条路。",
  realms: [
    { name: "短命种", note: "亦即正在阅读此页的我们。" },
    { name: "半步永恒者", note: "战力设定以“六级半步永恒者大圆满”为例展开——原本写给六级基础永恒者大圆满，后因故改动（原作第69章）。" },
    { name: "基础永恒者", note: "诸分支体系殊途同归之处。" },
    { name: "中级永恒者", note: "原文：其强大“无法侧面或正面描述”，“强大”一词亦不准确。" },
    { name: "高级永恒者" },
    { name: "超级永恒者" },
    { name: "最终永恒者" },
    { name: "绝对永恒者", note: "高位格体系。" },
  ],
};

export const BRANCHES: { name: string; tiers: string[] }[] = [
  { name: "西方异界骑士", tiers: ["正式骑士", "黑铁十字骑士", "青铜十字骑士", "白银十字骑士", "黄金十字骑士", "骑士王"] },
  { name: "异能者", tiers: ["D级", "C级", "B级", "A级", "S级", "神级"] },
  { name: "内力武道", tiers: ["炼体武者", "内力武者", "先天武者", "天人武者", "神话武者", "飞升武者"] },
  { name: "道士", tiers: ["一品道士", "二品道士", "三品道士", "四品道长", "五品道长", "六品半仙"] },
  { name: "古修真者", tiers: ["外功锻体", "引气入体", "炼精化气", "炼气化神", "炼神反虚", "炼虚合道"] },
  { name: "古炼气士", tiers: ["感气", "养气", "行气", "聚气", "凝气", "金性不灭"] },
  { name: "古修仙者", tiers: ["炼体", "炼神", "炼形", "炼性", "炼心", "长生"] },
  { name: "修真者", tiers: ["修外", "修内", "修心", "修自我", "修他人", "逍遥"] },
  { name: "修仙者", tiers: ["练气", "筑基", "金丹", "元婴", "分神", "大乘"] },
  { name: "修正者", tiers: ["明志", "玄妙", "无垢", "伐魔", "忘我", "成仙"] },
];

export const SELF_CONTROL: { name: string; level: string; detail: string }[] = [
  { name: "超级掌控", level: "< 一级", detail: "强于普通人，弱于一级；不计后果为一级。" },
  { name: "极限掌控", level: "≈ 一级", detail: "接近一级；不计后果强于一级，不到二级。" },
  { name: "超极限掌控", level: "一级", detail: "正式踏入一级。" },
  { name: "细胞级掌控", level: "二级", detail: "不计寿命爆发可达四级。" },
  { name: "基因级掌控", level: "三级", detail: "可修改基因，寿命理论无限；战力随修改后的基因略有不同。" },
  { name: "微观支配级掌控", level: "四级", detail: "不计后果为五级。" },
  { name: "能量支配级掌控", level: "五级", detail: "不计后果爆发接近六级。" },
  { name: "现实支配级", level: "六级 → 禁忌存在", detail: "最弱六级，最强禁忌存在；不计后果，能力至少无限制提升八千倍。" },
];

export const TIME_THIEF: { name: string; level: string }[] = [
  { name: "秒级", level: "一级超凡者" },
  { name: "寸级", level: "二级" },
  { name: "尺级", level: "三级" },
  { name: "丈级", level: "四级" },
  { name: "时间漩涡级", level: "五级" },
  { name: "大时间漩涡级", level: "六级" },
];

export const FODDER: { tier: string; index: string }[] = [
  { tier: "标准炮灰", index: "战力指数" },
  { tier: "一阶炮灰", index: "破坏指数" },
  { tier: "二阶炮灰", index: "极限指数" },
  { tier: "三阶炮灰", index: "超越指数" },
  { tier: "四阶炮灰", index: "无极指数" },
  { tier: "五阶炮灰", index: "太上指数" },
  { tier: "六阶炮灰", index: "终极指数" },
  { tier: "七阶炮灰", index: "天界指数" },
  { tier: "三十六阶炮灰", index: "n态n色海狸 · 两套变量" },
];

export const BREAKTHROUGH: { step: string; meaning: string }[] = [
  { step: "+0.0001", meaning: "一组 · 每提升一组，差距已非原本描述可及" },
  { step: "+0.001", meaning: "相当于一重天到二重天的等级内小突破" },
  { step: "+0.01", meaning: "相当于后期突破圆满" },
  { step: "+0.1", meaning: "相当于提升一级的大突破" },
  { step: "+1", meaning: "又是一次更大的突破……" },
];

export const SCALE_CHAIN = ["段", "级", "阶", "层", "塔", "域", "国", "界", "世", "天", "道"];

export const RANK_LINES = [
  "体系位格，是一切体系与设定的根本。",
  "位格高体系可无需在意位格低体系的设定与权能。",
  "对于高位格体系，只有高位格体系才能对付。",
  "一切低位格体系都毫无意义。",
];

export const SHANG_SHU: { name: string; exp: number }[] = [
  { name: "亿", exp: 8 },
  { name: "兆", exp: 16 },
  { name: "京", exp: 32 },
  { name: "垓", exp: 64 },
  { name: "秭", exp: 128 },
  { name: "穰", exp: 256 },
  { name: "沟", exp: 512 },
  { name: "涧", exp: 1024 },
  { name: "正", exp: 2048 },
  { name: "载", exp: 4096 },
];

export type MathItem = {
  name: string;
  sym: string;
  body: string;
  tag: "real" | "fiction" | "mixed";
  note?: string;
};

export const MATH_ITEMS: MathItem[] = [
  {
    name: "上数 · 载",
    sym: "10⁴⁰⁹⁶",
    body: "《数术记遗》：“上数者，数穷则变……亿亿曰兆，兆兆曰京。”后者为前者之平方，由亿 10⁸ 一路平方至载 10⁴⁰⁹⁶。",
    tag: "real",
  },
  {
    name: "阿僧祇 · 那由他 · 不可思议 · 无量",
    sym: "∞?",
    body: "源自佛典的大数名。原文沿“十、百、千”逐级列举至“千大数”。",
    tag: "real",
    note: "其具体数值随典籍与进位体系不同而差异很大，并无统一定值。",
  },
  { name: "古戈尔", sym: "10¹⁰⁰", body: "1 后面跟 100 个 0。", tag: "real" },
  { name: "古戈尔普勒克斯", sym: "10^(10¹⁰⁰)", body: "1 后面跟一古戈尔个 0——其位数本身已无法写尽。", tag: "real" },
  {
    name: "葛立恒数",
    sym: "G₆₄",
    body: "g₁ = 3↑↑↑↑3，gₙ = 3↑^(gₙ₋₁)3，取 g₆₄。原文：数字“看似已经到了人类能够想象的极限，但实际上小的可怜”。",
    tag: "real",
  },
  {
    name: "欧米伽",
    sym: "ω",
    body: "第一个无穷序数。原文强调：常说的 +∞ 与 ZF 中的 ω “是两回事，一个是数，另一个是序数”。",
    tag: "real",
  },
  {
    name: "伊普西隆零",
    sym: "ε₀ = ω^ω^ω^…",
    body: "ω 的无限层指数塔之极限；皮亚诺算术（PA）的证明论序数。",
    tag: "real",
  },
  {
    name: "费弗曼–舒特序数",
    sym: "Γ₀ = φ(1,0,0)",
    body: "二元 Veblen 函数无法从下方抵达的第一个序数；ATR₀ 的证明论序数。",
    tag: "real",
  },
  {
    name: "小 Veblen 序数",
    sym: "SVO = φ(1@ω)",
    body: "有限元 Veblen 函数的极限，等于 ψ(Ω^Ω^ω)。原文：“至此 Veblen 函数达到了有限元的极限。”",
    tag: "real",
  },
  {
    name: "大 Veblen 序数",
    sym: "LVO = φ(1@(1,0))",
    body: "扩展 Veblen 函数（序元）的极限，等于 ψ(Ω^Ω^Ω)。",
    tag: "real",
  },
  {
    name: "巴赫曼–霍华德序数",
    sym: "BHO = ψ(ε_{Ω+1})",
    body: "KP 集合论与 ID₁ 的证明论序数；Buchholz 记法下为 ψ₀(Ω₂)。原文：弱 Veblen 函数与 Veblen 函数的追平点。",
    tag: "real",
  },
  {
    name: "Buchholz 序数",
    sym: "BO = ψ₀(Ω_ω)",
    body: "Π¹₁-CA₀ 的证明论序数，序数折叠函数（OCF）之后的大递归序数。",
    tag: "real",
  },
  {
    name: "丘奇–克莱尼序数",
    sym: "ω₁ᶜᴷ",
    body: "全体递归序数的上确界，即最小的非递归序数。原文以“CK”作为西格玛函数海迅速抵达的一站。",
    tag: "real",
  },
  {
    name: "第一个不可数序数",
    sym: "Ω = ω₁",
    body: "在序数折叠函数中充当“被折叠”的巨大占位，以此造出 Ω 之下的大递归序数。",
    tag: "real",
    note: "核对：原文称 Ω 为“第一个非递归序数”。严格说最小非递归序数是 ω₁ᶜᴷ；Ω（=ω₁）是第一个不可数序数。",
  },
  {
    name: "不可达基数 · 格罗滕迪克宇宙",
    sym: "κ",
    body: "格罗滕迪克宇宙的存在等价于（强）不可达基数的存在——ZFC 无法证明它们存在。",
    tag: "real",
  },
  {
    name: "伯克利基数",
    sym: "δ",
    body: "超越选择公理框架的大基数：与 ZFC 不相容，只能在 ZF 中讨论。原文自此“突破构造，向大基数进发”。",
    tag: "real",
  },
  {
    name: "动力源 · 超限图灵机",
    sym: "T₀ → TTTT…",
    body: "以不停机的超限图灵机 T 运转、总结一切理论与基数，嵌套 TTTT…… 直至抵达“不可递归性 χ”。",
    tag: "mixed",
    note: "“无限时间图灵机”是真实的数学概念；T₀、χ 的用法为原作设定。",
  },
  {
    name: "尺",
    sym: "R{−κχ, κχ}",
    body: "以 Ruler 衡量尺度：R₀ 细分单位 0.1……R₃₉₉₉……直至细分单位为 0，甚至违反数学定律。",
    tag: "fiction",
  },
  {
    name: "星渊空间",
    sym: "⊙",
    body: "看似有边界，却永远无法抵达边缘：接近边界时你自身会开始缩小。你可以在一个茶缸里，发现完全不同的宇宙。",
    tag: "fiction",
  },
  {
    name: "海洛梅斯空间",
    sym: "∂",
    body: "有限大且有边界的城堡，越靠近城墙，你就变得越小。与星渊空间交叠拓扑，形成新的框架。",
    tag: "fiction",
  },
  {
    name: "超定义域",
    sym: "Ω-calc",
    body: "元界层最基础的单元。域内的 Ω 计算器无法理解自身所在之域；复杂度越过临界点即分裂为互相观察却无法理解的子域——“视角湮灭”。",
    tag: "fiction",
  },
  {
    name: "绝对无垠域",
    sym: "∅̸",
    body: "不存在于任何时间、空间、逻辑体系或存在形式之中的纯粹可能性的总和；其中栖居着“终极自察者”。",
    tag: "fiction",
  },
  {
    name: "Ωⁿ 戴森球群",
    sym: "Ωⁿ",
    body: "将之前的全文看作另一个宇宙的质点——即那个宇宙的 0。无限嵌套的戴森球不仅收集恒星能量，更捕获整个维度的信息熵。",
    tag: "fiction",
  },
  {
    name: "Σᵀ 超域",
    sym: "Σᵀ",
    body: "每一个点同时是所有数论悖论的解、所有拓扑矛盾的集合、所有物理定律崩溃的奇点。",
    tag: "fiction",
  },
  {
    name: "天兆 · 超·天象投射",
    sym: "☍",
    body: "至高存在把意念瞬间贯注到下层世界，将其本根撕裂成无数相互抵牾的可能性，再重新拼合——下一刻又被更崇高的天兆抹消。",
    tag: "fiction",
  },
];

export type Vision = {
  id: string;
  title: string;
  en: string;
  img: string;
  quote: string;
  source: string;
};

export const VISIONS: Vision[] = [
  {
    id: "luo",
    title: "洛晨曦",
    en: "Luo Chenxi",
    img: "luo-chenxi",
    quote:
      "当文明将数学与哲学推演到极致，洛晨曦的脚步随之浮现。——洛晨曦所在的层次比我们高级，《妄想序列》只是祂故意放给我们看的。",
    source: "《妄想序列》· 正文",
  },
  {
    id: "prism",
    title: "七重棱镜塔",
    en: "Septuple Prism Tower",
    img: "prism-tower",
    quote:
      "彩虹尽头悬浮着七重棱镜塔，每道棱面都在折射其他棱镜的光晕；露珠表面跃动着亿万道微型虹桥，每座桥都在孕育新的光谱。当最后一个可见光粒子被分解成意识流，真正的彩虹才刚刚开始它的第一次呼吸。",
    source: "《万物序列》· 2.2 更多的扩张方式",
  },
  {
    id: "abyss",
    title: "渊神",
    en: "Abyssal Gods",
    img: "abyss-god",
    quote:
      "初阶渊神从深渊裂缝升起时，背脊如山脉刺破海面。它们掌纹里蛰伏的「寰宇织网者的骨针」正滴落荧蓝血液，所过之处连光线都蜷缩成胎儿蜷曲的姿态。而渊神之王只需一次心跳，就能将所有初阶神祇的权柄压缩成泡沫。",
    source: "《万物序列》· 2.2 更多的扩张方式",
  },
  {
    id: "vine",
    title: "殇环 · 葡萄藤",
    en: "The Vine of Shang",
    img: "grape-vine",
    quote:
      "葡萄藤的根系早已穿透所有已知的载体与非载体概念，它们既不需要阳光也不需要土壤，仅凭殇环一次无意识的呼吸，就能让整个银河系变成一粒悬浮的露珠。而葡萄，不过是殇环最拙劣的玩具。",
    source: "《万物序列》· 2.2 更多的扩张方式",
  },
  {
    id: "abyss-space",
    title: "星渊空间",
    en: "Star-Abyss Space",
    img: "star-abyss",
    quote:
      "它看起来有边界，但无论你如何前进，都永远无法到达边缘。当你接近边界时，你自身会开始缩小。就像一个俄罗斯套娃——你可以在一个简单的茶缸里，发现一个完全不同的宇宙。",
    source: "《万物序列》· 第一部分",
  },
  {
    id: "dream",
    title: "梦境霁",
    en: "Clearing of Dreams",
    img: "dream-layers",
    quote:
      "第一层梦境霁 ＜＜＜ 第二层梦境霁 ＜＜＜ …… 第无限层梦境霁 ＜＜＜ …… 一切工具无法形容的“梦境霁”的梦境霁的梦境霁 ＜＜＜ 二阶梦境霁。其后是绝对梦境霁，再其后，是『终极梦境霁』。",
    source: "《万物序列》· 2.2 更多的扩张方式",
  },
  {
    id: "grey-mist",
    title: "灰雾态",
    en: "The Grey Haze",
    img: "grey-mist",
    quote:
      "这种「灰雾态」是活着的悖论。它像一锅煮沸的海水突然学会思考，将自身拆解成无数个彼此撕咬又融合的生态位。某个被卷入其中的深海章鱼突然长出鸟类的喙，而它的羽毛正在分泌强酸。崩溃的生态法则又会化作灰雾，反哺渊神的权柄。",
    source: "《万物序列》· 2.2 更多的扩张方式",
  },
  {
    id: "dyson",
    title: "Ωⁿ 戴森球群",
    en: "Ωⁿ Dyson Swarm",
    img: "dyson-spheres",
    quote:
      "如果将之前的全文看作另一个宇宙的质点，即为那个宇宙的 0，重新定义一切——便有了由无限戴森球嵌套而成的超维构造体，它们收集的不只是恒星的能量，而是整个维度的信息熵。",
    source: "《万物序列》· 第一部分",
  },
];

export const LADDER_STEPS = [
  { key: "intro", title: "六级半步永恒者大圆满", en: "THE BASELINE" },
  { key: "index", title: "指数 · 炮灰阶级", en: "INDICES" },
  { key: "compare", title: "先对比高阶指数", en: "LEXICOGRAPHIC" },
  { key: "origin", title: "原点", en: "THE ORIGIN" },
  { key: "realm", title: "境界", en: "REALMS" },
  { key: "shore", title: "彼岸", en: "FAR SHORE" },
  { key: "scale", title: "刻度", en: "GRADUATION" },
  { key: "values", title: "描述数值", en: "DESCRIPTORS" },
  { key: "tianwei", title: "天位 · 道位", en: "HEAVEN · DAO" },
  { key: "beyond", title: "……", en: "NOT YET" },
] as const;

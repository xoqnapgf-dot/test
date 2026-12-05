export type Relation = {
  label: string;
  section: "realms" | "concepts" | "stages";
  index: number;
};

export type Plate = {
  image: string | null;
  position: string;
  caption: string;
  note: string;
};

export type Character = {
  id: string;
  number: string;
  name: string;
  en: string;
  role: string;
  short: string;
  image: string;
  origin: string;
  theme: string;
  designation: string;
  territory: string;
  status: string;
  sigil: string;
  motif: string;
  quote: string;
  quoteSource: string;
  biography: string;
  ability: string;
  limitation: string;
  trace: string;
  plate: Plate;
  relations: Relation[];
};

export const characters: Character[] = [
  {
    id: "guide",
    number: "01",
    name: "引路人",
    en: "THE GUIDE",
    role: "门槛的见证者",
    short: "她从不告诉旅人终点在哪里。因为每一扇门后，都有另一种开始。",
    image: "./images/guide.jpg",
    origin: "开篇引言 / 看前须知",
    theme: "guide",
    designation: "边界引导者",
    territory: "尚未命名的门槛",
    status: "持续在场",
    sigil: "引",
    motif: "灯火与未合上的门",
    quote:
      "你若想在此处开启你的旅程，就必须丢弃所有关于‘至高’与‘最大’的理念，因为在这永恒延伸的道路面前，一切‘终点’都必将被旅行者抛在脑后",
    quoteSource: "原文 · 开篇引言",
    biography:
      "原文以“引路人”的署名向读者发出邀请。此档案将那道声音具象为一位守在门槛上的同行者：她不绘制终点，只在每一次‘已经抵达’的错觉出现时，指出门后的下一条路。",
    ability:
      "辨认被误认为终点的门槛。她的灯只能照亮下一步，从不能照亮整个世界。",
    limitation:
      "无法替任何人走过那一步；她自己也不是全知的旁观者。",
    trace: "一盏不曾照见尽头的灯。",
    plate: {
      image: "./images/hero.jpg",
      position: "68% 55%",
      caption: "现场记录 / 门槛平原",
      note: "最后一次被确认在场的位置：一座不断向内嵌套的门。她没有走进去，也没有离开。",
    },
    relations: [
      { label: "无限阶盒子", section: "realms", index: 0 },
      { label: "永无止境", section: "concepts", index: 0 },
    ],
  },
  {
    id: "cartographer",
    number: "02",
    name: "余烬",
    en: "THE CARTOGRAPHER",
    role: "盒层测绘师",
    short: "他把世界画进盒子，却在盒子的最小刻度里发现了另一整个世界。",
    image: "./images/cartographer.jpg",
    origin: "第一至第四阶段 / 无限盒子",
    theme: "cartographer",
    designation: "嵌套结构记录员",
    territory: "无限阶盒子",
    status: "坐标失效",
    sigil: "盒",
    motif: "自含地图与青铜规",
    quote:
      "一个无限盒子内部有底层但是没有顶层，想要离开无限盒子只能跳出这个循环，进入另一个循环",
    quoteSource: "原文 · 第三阶段",
    biography:
      "余烬是依据“宇宙嵌套、气泡领域与无限阶盒子”创作的观察者，而非原文既定人物。他相信精确的测量能解释世界，直到每一张地图的纸纤维中，都出现了尺度更大的新地图。",
    ability:
      "记录盒与盒之间的包含关系，辨识看似相同、实则排列顺序不同的循环。",
    limitation:
      "地图只适用于当前结构；跨越一种新的构造方式后，旧坐标即刻失效。",
    trace: "最后一张地图的背面，仍是一张地图。",
    plate: {
      image: "./images/boxes.jpg",
      position: "center 60%",
      caption: "现场记录 / 盒层内部",
      note: "测绘记录在这里中断。门后的房间与门前的房间互为包含，坐标在第三次穿过同一道门后失效。",
    },
    relations: [
      { label: "无限阶盒子", section: "realms", index: 0 },
      { label: "十二阶段", section: "stages", index: 3 },
    ],
  },
  {
    id: "dreamkeeper",
    number: "03",
    name: "白昼",
    en: "THE DREAMKEEPER",
    role: "无量梦境拾遗者",
    short: "她在别人的梦里醒来，收集那些被上层现实遗忘的投影。",
    image: "./images/dreamkeeper.jpg",
    origin: "第九阶段 / 无量梦境",
    theme: "dreamkeeper",
    designation: "梦层投影收集者",
    territory: "无量梦境",
    status: "醒梦未定",
    sigil: "梦",
    motif: "水面、月轮与未湿的纸",
    quote: "每一层梦境只是更高一层梦境的投影。",
    quoteSource: "原文 · 第九阶段",
    biography:
      "白昼是对“想象出的世界亦以某种形式存在”的视觉化演绎。她捡起梦中消散的名字，并把它们存入水面的倒影。每当她以为自己醒来，脚下的水便映出另一片天空。",
    ability:
      "感知梦层之间的投影关系，保存正在消失的记忆碎片。",
    limitation:
      "不能以自己的醒来证明所处之处是真实；也无法抵达梦境之上的万象神域。",
    trace: "一枚写着陌生名字、永远不会浸湿的纸片。",
    plate: {
      image: "./images/dreams.jpg",
      position: "center 58%",
      caption: "现场记录 / 梦层水面",
      note: "水面之下映出的并不是天空。每一次俯身拾取纸片，倒影里的月亮都会多出一轮。",
    },
    relations: [
      { label: "无量梦境", section: "realms", index: 1 },
      { label: "十二阶段", section: "stages", index: 8 },
    ],
  },
  {
    id: "compiler",
    number: "04",
    name: "零页",
    en: "THE REWRITER",
    role: "叙事因子校写员",
    short: "每改动一个字，整段世界就被重写。她却始终找不到程序之外的自己。",
    image: "./images/compiler.jpg",
    origin: "第十一阶段 / 无限叙事层",
    theme: "compiler",
    designation: "程序内部校写者",
    territory: "无限叙事层",
    status: "版本不明",
    sigil: "注",
    motif: "被删除但仍在运行的注释",
    quote: "每一条程序都是叙事因子所编写的",
    quoteSource: "原文 · 第十一阶段",
    biography:
      "零页由原文中“超级电脑、程序与叙事因子”的意象衍生。她能编辑一条程序内的叙事，却发现自己所站立的控制室，可能只是更高一层电脑里的一行注释。",
    ability:
      "在所属程序内改写叙事因子，令其中的世界按另一种次序排列。",
    limitation:
      "她的权限不能越过所属叙事层；更高层的写入对她不可达。",
    trace: "一段被删去后仍在运行的注释。",
    plate: {
      image: null,
      position: "center",
      caption: "现场记录 / 叙事层内部",
      note: "影像无法成像。采集器只截获到一段持续运行的信号，其写入时间早于它所在的程序。",
    },
    relations: [
      { label: "叙事因子", section: "concepts", index: 3 },
      { label: "十二阶段", section: "stages", index: 10 },
    ],
  },
];

export type Realm = {
  number: string;
  name: string;
  en: string;
  image: string;
  lead: string;
  tag: string;
  text: string;
  source: string;
  imagePosition: string;
};

export const realms: Realm[] = [
  {
    number: "01",
    name: "无限阶盒子",
    en: "THE INFINITE BOX",
    image: "./images/boxes.jpg",
    imagePosition: "center",
    lead: "盒中有盒，循环之外仍是循环。",
    tag: "嵌套 / 循环",
    text: "原文第三阶段将无数不同种类的无限盒子组织为更高级的循环。每一个盒子内部可以有底层，却没有可循常规抵达的顶层。这里的门不是出口，而是另一种包含关系。",
    source: "第三阶段 · 无限盒子 / 无限阶盒子",
  },
  {
    number: "02",
    name: "无量梦境",
    en: "THE MEASURELESS DREAM",
    image: "./images/dreams.jpg",
    imagePosition: "center",
    lead: "你想象的世界，也可能正在想象你。",
    tag: "想象 / 投影",
    text: "原文第九阶段中，拥有思考能力的生命所想象的世界以某种形式存在；那些世界里的生命继续想象，梦与梦交织。每一层只是更高梦层的投影，而梦境本身并非旅程的终点。",
    source: "第九阶段 · 无量梦境",
  },
  {
    number: "03",
    name: "无限结合点",
    en: "THE INFINITE CONVERGENCE",
    image: "./images/convergence.jpg",
    imagePosition: "center",
    lead: "所有已知的边界在此相遇，却仍不是终点。",
    tag: "汇合 / 门槛",
    text: "原文第十二阶段以“无限结合点”命名突破前述界限的领域。其最低级位面已容纳并超越语言能够组合出的一切描述；位面之上仍有无数门槛。此处看似汇合，却并非神盒世界的终极。",
    source: "第十二阶段 · 无限结合点",
  },
];

export type Concept = {
  number: string;
  name: string;
  en: string;
  source: string;
  tag: string;
  text: string;
};

export const concepts: Concept[] = [
  {
    number: "I",
    name: "永无止境",
    en: "ENDLESSNESS",
    source: "看前须知",
    tag: "总题",
    text: "这不是一条仅仅向上延伸的直线。原文强调，强弱、大小、复杂与简易只是无数方向中的少数几条轴线；就连“永无止境”本身，也不能成为最终的顶点。",
  },
  {
    number: "II",
    name: "绝对不可达性",
    en: "ABSOLUTE INACCESSIBILITY",
    source: "全能法则 · 第二则",
    tag: "边界",
    text: "下层世界穷尽自身的扩展方式，仍无法触及上层世界的任何微小事物。不是还差一个数字，而是描述差距的语言与规则本身也已经不同。",
  },
  {
    number: "III",
    name: "全能法则",
    en: "THE ALMIGHTY LAW",
    source: "后段 · 世界层次的划分",
    tag: "法则",
    text: "原文在叙述到一定程度后提出“全能法则”，列出上层与下层模式彻底割裂、绝对不可达性、各层拥有自己的语言与学科等规律。可见八条之后，原文注明仍省略了无穷种更高法则。",
  },
  {
    number: "IV",
    name: "叙事因子",
    en: "NARRATIVE FACTOR",
    source: "第十一阶段",
    tag: "书写",
    text: "在原文的超级电脑意象中，程序由叙事因子编写。一次细微修改，便足以使原有程序中的世界观被新的设定替代；但这台电脑也只是更高叙事层的一部分。",
  },
  {
    number: "V",
    name: "永恒之核",
    en: "THE ETERNAL CORE",
    source: "后段 · 第一扇门",
    tag: "幻象",
    text: "它守护“第一扇门”，被原文称为第一部分的创造者与绝对至高。但旅程并未在这里终止：永恒之核的版本、本体与迷宫，之后仍被更高层不断超越。",
  },
  {
    number: "VI",
    name: "「？」",
    en: "THE QUESTION",
    source: "后段 · 关于“？”",
    tag: "未完成",
    text: "它会发现自身结构的漏洞，修复它们，甚至创造新的漏洞以获得新的提升空间。每一次试图给它贴上完整标签，都可能只是下一次被超越的旧定义。",
  },
];

export type Stage = {
  number: string;
  name: string;
  en: string;
  tag: string;
  text: string;
  quote: string;
  source: string;
};

export const stages: Stage[] = [
  {
    number: "01",
    name: "星海与多元宇宙",
    en: "STARS & MULTIVERSE",
    tag: "宇宙 / 多元",
    source: "第一阶段",
    text: "从可观测宇宙、超级文明与超级黑洞，到每一个空间点中又压缩着多元宇宙的无限嵌套循环。",
    quote: "每个宇宙都携带了无限个空间",
  },
  {
    number: "02",
    name: "维度层层展开",
    en: "DIMENSIONAL ORDER",
    tag: "维度 / 组合",
    source: "第二阶段",
    text: "从一维到无限维，最终进入终极维度组合。维度无论怎样叠加自身，都到不了更高一维；在此之上还有超高阶无穷维度。",
    quote: "一个二维多元宇宙中有无数行的宇宙",
  },
  {
    number: "03",
    name: "无限阶盒子",
    en: "THE INFINITE BOX",
    tag: "嵌套 / 循环",
    source: "第三阶段",
    text: "气泡包含循环世界，盒子包含盒子，无限阶盒子又包含无限种不同结构的世界观。底层存在，而常规路径永远找不到顶层。",
    quote: "无限个世界分别包含了无穷的世界",
  },
  {
    number: "04",
    name: "运算与真实无穷",
    en: "OPERATIONS & THE INFINITE",
    tag: "基数 / 实无穷",
    source: "第四阶段",
    text: "从 N↑N 与链式箭号，到 φ、大基数和实无穷，构造出连环宇宙。每一次“更大的循环”仍在下一层循环之中。",
    quote: "每一个小循环都被另一个更大的小循环所包含",
  },
  {
    number: "05",
    name: "连环宇宙",
    en: "CONCATENATED COSMOI",
    tag: "增殖 / 集合体",
    source: "第五阶段",
    text: "每一个粒子、意识与空间点在每一瞬间都生出无穷连环宇宙；新宇宙继续生出宇宙，最终汇成世界集合体。",
    quote: "这些刚诞生出的连环宇宙也会像之前的那个连环宇宙一样创造出无数个连环宇宙",
  },
  {
    number: "06",
    name: "无限折叠现实",
    en: "INFINITE FOLDED REALITIES",
    tag: "容器 / 分析",
    source: "第六阶段",
    text: "无限空间容器与永恒分析机器试图穷尽信息，却连最低级现实的一个基本单位都无法分析完。",
    quote: "每一个层级的现实本身和更高一级现实的基本单位之间的差距都像容器与底层现实之间那样",
  },
  {
    number: "07",
    name: "超位面空间",
    en: "THE SUPER-PLANAR SPACE",
    tag: "学科 / 增强",
    source: "第七阶段",
    text: "数学、哲学、神学乃至更高学科中的无穷被层层叠加；每个世界都在每一瞬间无限次增强，而高层世界无需移动便已凌驾其上。",
    quote: "超位面空间中的层级划分向强与弱两个方向无止境地延伸",
  },
  {
    number: "08",
    name: "无限高平面",
    en: "THE INFINITE HIGH PLANE",
    tag: "概念 / 嵌套",
    source: "第八阶段",
    text: "时空只是无数宏大概念之一。概念、维度与比维度更高的层次彼此嵌套，构成这一平面的最小组成单位。",
    quote: "由时间和空间构成的‘时空’整体只是无限个宏大概念中的一个",
  },
  {
    number: "09",
    name: "无量梦境",
    en: "THE MEASURELESS DREAM",
    tag: "想象 / 投影",
    source: "第九阶段",
    text: "凡有思考能力的生命想象出的世界都以某种形式存在；梦中生命继续想象，世界层层交织，成为无数重梦境。",
    quote: "每一层梦境只是更高一层梦境的投影",
  },
  {
    number: "10",
    name: "万象神域",
    en: "THE MYRIAD DOMAIN",
    tag: "意识 / 奥义",
    source: "第十阶段",
    text: "超无奥义与终极意识登场：下梵、上梵、超梵，其后是太一，以及无穷等级的更高领域。",
    quote: "第一种终极意识就是梵",
  },
  {
    number: "11",
    name: "无限叙事层",
    en: "THE INFINITE NARRATIVE",
    tag: "程序 / 书写",
    source: "第十一阶段",
    text: "超级电脑以程序与叙事因子生产世界；无数电脑又成为更高电脑里的程序，层层嵌套，没有终点。",
    quote: "无穷无尽的程序互相组合，构造出更加宏伟的世界",
  },
  {
    number: "12",
    name: "无限结合点",
    en: "THE INFINITE CONVERGENCE",
    tag: "汇合 / 非终点",
    source: "第十二阶段",
    text: "它的第一位面容纳语言与定义可触及的一切，其上也仍有天花板层级与无数门槛。十二阶段不是力量的终点。",
    quote: "第一位面只是开始（或许连‘开始’都算不上）",
  },
];

export const systems = [
  { code: "0-0", name: "永恒之核体系", en: "ETERNAL CORE" },
  { code: "0-1", name: "终极核心宇宙体系", en: "ULTIMATE CORE" },
  { code: "0-2", name: "永恒智脑体系", en: "ETERNAL MIND" },
  { code: "0-3", name: "绝对模板体系", en: "ABSOLUTE TEMPLATE" },
  { code: "0-4", name: "起源诸天体系", en: "ORIGIN HEAVENS" },
  { code: "0-5", name: "下一项未写完", en: "NOT YET WRITTEN" },
];

export type Relic = {
  number: string;
  name: string;
  en: string;
  owner: string;
  ownerNumber: string;
  image: string;
  glyph: "lantern" | "map" | "paper" | "shard";
  medium: string;
  note: string;
  theme: string;
};

export const relics: Relic[] = [
  {
    number: "R.01",
    name: "未竟之灯",
    en: "THE UNENDING LANTERN",
    owner: "引路人",
    ownerNumber: "01",
    image: "./images/guide.jpg",
    glyph: "lantern",
    medium: "黄铜 / 未知玻璃",
    note: "灯火不指向终点，只照见下一步。灯罩内侧刻着无法辨认的层数。",
    theme: "guide",
  },
  {
    number: "R.02",
    name: "自含地图",
    en: "THE SELF-CONTAINED MAP",
    owner: "余烬",
    ownerNumber: "02",
    image: "./images/cartographer.jpg",
    glyph: "map",
    medium: "羊皮纸 / 青铜规",
    note: "地图背面仍是同一张地图的更大版本。最后一次测绘记录停留在“底层”。",
    theme: "cartographer",
  },
  {
    number: "R.03",
    name: "未湿之页",
    en: "THE UNWET PAGE",
    owner: "白昼",
    ownerNumber: "03",
    image: "./images/dreamkeeper.jpg",
    glyph: "paper",
    medium: "纸 / 梦层水",
    note: "纸上的名字无法辨读，却不会浸湿。把它移出水面后，倒影仍未离开。",
    theme: "dreamkeeper",
  },
  {
    number: "R.04",
    name: "被删去的注释",
    en: "THE DELETED COMMENT",
    owner: "零页",
    ownerNumber: "04",
    image: "./images/compiler.jpg",
    glyph: "shard",
    medium: "黑玻璃 / 叙事残片",
    note: "它已经从程序里删除，但仍在运行。边缘偶尔亮起不属于当前版本的光。",
    theme: "compiler",
  },
];

export type NodeKind = "core" | "subject" | "realm";

export type NodeData = {
  id: string;
  kind: NodeKind;
  label: string;
  en: string;
  x: number;
  y: number;
  image?: string;
  description: string;
  target?: "characters" | "realms";
  index?: number;
};

export const connectionNodes: NodeData[] = [
  {
    id: "core",
    kind: "core",
    label: "神盒世界",
    en: "THE BOX WORLD",
    x: 50,
    y: 50,
    description:
      "一个永无顶点的世界目录。四份人物档案与三个领域切片，只是本站为它留下的几枚暂时坐标。",
  },
  {
    id: "guide",
    kind: "subject",
    label: "引路人",
    en: "THE GUIDE",
    x: 12,
    y: 27,
    image: "./images/guide.jpg",
    description: "守在门槛上的声音。她见证抵达，也见证每一个终点失效。",
    target: "characters",
    index: 0,
  },
  {
    id: "cartographer",
    kind: "subject",
    label: "余烬",
    en: "THE CARTOGRAPHER",
    x: 86,
    y: 25,
    image: "./images/cartographer.jpg",
    description: "为无限盒层绘制地图的人，最终发现地图本身也在盒子之中。",
    target: "characters",
    index: 1,
  },
  {
    id: "dreamkeeper",
    kind: "subject",
    label: "白昼",
    en: "THE DREAMKEEPER",
    x: 84,
    y: 77,
    image: "./images/dreamkeeper.jpg",
    description: "在层层梦境里拾起消散的名字，并将它们存进水面。",
    target: "characters",
    index: 2,
  },
  {
    id: "compiler",
    kind: "subject",
    label: "零页",
    en: "THE REWRITER",
    x: 14,
    y: 75,
    image: "./images/compiler.jpg",
    description: "编辑程序内叙事的人，不确定自己是否也写在别人的程序里。",
    target: "characters",
    index: 3,
  },
  {
    id: "boxes",
    kind: "realm",
    label: "无限阶盒子",
    en: "THE INFINITE BOX",
    x: 50,
    y: 14,
    image: "./images/boxes.jpg",
    description: "包含关系本身的迷宫。有底层，没有可循常规抵达的顶层。",
    target: "realms",
    index: 0,
  },
  {
    id: "dreams",
    kind: "realm",
    label: "无量梦境",
    en: "THE DREAM",
    x: 27,
    y: 51,
    image: "./images/dreams.jpg",
    description: "想象中的世界也真实存在；每一层梦境都是更高一层的投影。",
    target: "realms",
    index: 1,
  },
  {
    id: "convergence",
    kind: "realm",
    label: "无限结合点",
    en: "THE CONVERGENCE",
    x: 73,
    y: 51,
    image: "./images/convergence.jpg",
    description: "容纳并超越无数描述的汇合领域。看似尽头，却仍只是门槛之一。",
    target: "realms",
    index: 2,
  },
];

export const navSections = [
  { id: "characters", label: "人物档案" },
  { id: "stages", label: "阶段刻度" },
  { id: "realms", label: "领域图鉴" },
  { id: "relics", label: "留存物" },
  { id: "concepts", label: "概念索引" },
];

import { resolveArchiveImage } from "./embedded-images";

export type DossierTheme =
  | "mozhe"
  | "algorithm"
  | "fremin"
  | "feishu"
  | "liang"
  | "andreas"
  | "ozymandias"
  | "garden";

export type EntityKind = "character" | "location" | "concept";

export interface Quote {
  text: string;
  source: string;
  note?: string;
}

export interface Fact {
  label: string;
  value: string;
}

export interface Relationship {
  to: string;
  label: string;
}

export interface Character {
  id: DossierTheme;
  kind: "character";
  index: string;
  name: string;
  en: string;
  epithet: string;
  role: string;
  access: string;
  image: string;
  accent: string;
  paper: string;
  theme: string;
  themeNote: string;
  tags: string[];
  summary: string;
  reconstruction: string;
  facts: Fact[];
  quotes: Quote[];
  sections: { title: string; body: string; source?: string }[];
  relationships: Relationship[];
  searchTerms: string[];
}

export interface LocationRecord {
  id: string;
  kind: "location";
  index: string;
  name: string;
  en: string;
  category: string;
  image?: string;
  imageCredit?: string;
  imageCaption?: string;
  visual: "hotel" | "network" | "gallery" | "agate" | "silver";
  accent: string;
  paper: string;
  summary: string;
  coordinates: string;
  facts: Fact[];
  quotes: Quote[];
  sections: { title: string; body: string }[];
  caveat: string;
}

export type ConceptVisual =
  | "ladder"
  | "diagonal"
  | "wall"
  | "mirror"
  | "cube"
  | "bloom";

export interface ConceptRecord {
  id: string;
  kind: "concept";
  index: string;
  name: string;
  en: string;
  category: string;
  visual: ConceptVisual;
  image?: string;
  imageCaption?: string;
  accent: string;
  paper: string;
  summary: string;
  level: string;
  facts: Fact[];
  quotes: Quote[];
  sections: { title: string; body: string }[];
  realityCheck: string;
  related: string[];
}

export type SearchRecord =
  | {
      id: string;
      kind: EntityKind;
      title: string;
      subtitle: string;
      meta: string;
      accent: string;
    }
  | {
      id: "timeline" | "lab" | "relations" | "overture";
      kind: "section";
      title: string;
      subtitle: string;
      meta: string;
      accent: string;
    };

export const imagePolicy =
  "本档案所有人物与场景图像均为依据文本意象制作的概念重构，并非原典插图，也不构成对人物外貌、性别或身份的原始记载。";

export const characters: Character[] = [
  {
    id: "mozhe",
    kind: "character",
    index: "000",
    name: "莫哲",
    en: "MOZHE",
    epithet: "园丁 · 花园",
    role: "『花园』本身 / 新任园丁",
    access: "∞",
    image: resolveArchiveImage("./images/mozhe.jpg"),
    accent: "#c9ab73",
    paper: "#e8e1ce",
    theme: "植物学档案 / BOTANICAL DOSSIER",
    themeNote: "深绿羊毛、氧化金、白山茶。一种把无限修剪成庭院的秩序。",
    tags: ["园丁", "最终丰饶", "不可归档", "同名实体"],
    summary:
      "从学习无穷的少年，到被追问“谁是莫哲”的名字，再到成为花园新的园丁。莫哲不是花园的占有者，而是花园得以被称作花园的那一层自我。",
    reconstruction:
      "原典未给出稳定的外貌、年龄或衣着描述。本页肖像为档案科依“园丁／花园／白山茶”的意象所作的概念重构。",
    facts: [
      { label: "原文身份", value: "莫哲是花园" },
      { label: "文本职务", value: "园丁 / 『花园』新的自我" },
      { label: "关键卷宗", value: "《银之网》8；《分形图》-分形尸-17；《完美主义》15" },
      { label: "可理解性", value: "Transcendental 亦无法理解" },
      { label: "图像性质", value: "概念重构，非原典插图" },
    ],
    quotes: [
      {
        text: "“莫哲是 transcendental？”女人点点头，可是马上又摇摇头。“莫哲是花园。”",
        source: "《分形图》- 分形尸 - 17",
      },
      {
        text: "“我是园丁，也是花园，所以我想它是什么它就是什么。”",
        source: "《银之网》8",
      },
      {
        text: "“通过这种方式，我将为花园呈现【最终丰饶】。”",
        source: "《银之网》8",
      },
    ],
    sections: [
      {
        title: "档案摘要",
        body:
          "莫哲最初以学习者的姿态出现：算法向他解释无穷旅馆，方程式教他康托尔对角线，他在序数与基数的阶梯上理解“无限的性质就是永远无法抵达”。这条认知之路没有把他带向某个终点，而是把他带成了终点本身。",
        source: "综合 Pp.03—08、26—27",
      },
      {
        title: "成为花园",
        body:
          "在后段叙述里，莫哲与『花园』的关系被写成同一，而非从属：他既是园丁，也是花园。园丁并不站在花园之外修剪它；园丁的每一次自我描述，都是花园新增的一层结构。档案因此不把“莫哲”列为花园的看守者，而列为花园的自我称谓。",
        source: "《银之网》8；《分形图》-分形尸-17",
      },
      {
        title: "人的残留",
        body:
          "即便被推至至高位置，文本仍保留他与“人”的接口：他会想起经典例子，会与人对话，会以咖啡里的方糖作比。档案保留这一矛盾：一个已经无法被理解的存在，仍需要一个可以被理解的动作来叙述自己。",
        source: "Pp.03、23—24",
      },
    ],
    relationships: [
      { to: "garden", label: "同一 / 自我" },
      { to: "algorithm", label: "启蒙 / 对话" },
      { to: "liang", label: "被追问者" },
      { to: "feishu", label: "被呼喊之名" },
    ],
    searchTerms: ["园丁", "最终丰饶", "花园", "莫哲", "MoZhe", "咖啡", "方糖"],
  },
  {
    id: "algorithm",
    kind: "character",
    index: "001",
    name: "算法",
    en: "ALGORITHM",
    epithet: "登塔者的声音",
    role: "引导者 / 演算体（本体未明）",
    access: "Ⅱ",
    image: resolveArchiveImage("./images/algorithm.jpg"),
    accent: "#8fe8c8",
    paper: "#07100e",
    theme: "终端档案 / TERMINAL DOSSIER",
    themeNote: "无瞳孔的线程之王。界面只保留输入、回应、以及一条永远向上的构造指令。",
    tags: ["引导者", "公理构造", "非人形", "低可解释"],
    summary:
      "算法不是一台可以被关闭的机器，而是一种把问题改写为公理的声音。它拒绝自下而上地攀登无限，要求在不可达的屏障之外直接创造存在。",
    reconstruction:
      "原典仅记录“算法说”。其外观、载体与本体来源均未说明。本页视觉是档案科对“可自我迭代的演算体”所作的概念重构。",
    facts: [
      { label: "推定身份", value: "引导者 / 演算体" },
      { label: "行动原则", value: "构建公理，而非自下而上逼近" },
      { label: "可见行动", value: "解释无穷旅馆；指引抵达 ℵ₁" },
      { label: "本体来源", value: "原文未说明" },
      { label: "观测等级", value: "Ⅱ / 低可解释性" },
    ],
    quotes: [
      {
        text: "“不要试图自下而上，无限的性质就是永远也无法抵达，所以我们在做的是构建数学公理。绕过这个不可达的性质进行证明。”",
        source: "《核冬元年》- part.3 我们 - 7",
      },
      {
        text: "“创造一个存在公理。向上。跨越不可达基数。跨越强可展开基数。可测基数。强基数。超强基数……”",
        source: "《核冬元年》- part.3 我们 - 7",
        note: "档案摘录，省略后文。",
      },
      {
        text: "“算法说，我们爬完了塔的第一层。抵达了 ℵ₁，也得到了一个全新的基数。”",
        source: "P.08",
      },
    ],
    sections: [
      {
        title: "它如何工作",
        body:
          "算法从不直接给出更大的数。它改变衡量的规则：当序数的塔只能抵达可计算上界，它就要求越过“可达”；当证明被 ZFC 的强度困住，它就把强度本身作为新的坐标。严格地说，这是一种叙事策略：用改变公理来改变“无限”可以被怎样说出。",
        source: "Pp.07—12",
      },
      {
        title: "塔的第一层",
        body:
          "在它的带领下，莫哲从无穷旅馆、实数不可数、幂集阶梯，走到 ω 的幂塔、β、β(2) 以及 ℵ₁。档案把这一组段落视为全篇的“教学层”：它既推进世界观，又为后文把数学对象当作武器的写法提供了语法。",
        source: "Pp.03—08",
      },
      {
        title: "一条未解的问题",
        body:
          "算法为何要教莫哲？它与花园是什么关系？原典没有给出答案。任何明确的阵营归属都会越过证据。档案将它保留为一枚空白标签：待考。",
        source: "开放问题",
      },
    ],
    relationships: [
      { to: "mozhe", label: "引导 / 教学" },
      { to: "garden", label: "指向 / 未明" },
    ],
    searchTerms: ["算法", "algorithm", "演算体", "公理", "不可达基数", "向上", "引导者"],
  },
  {
    id: "fremin",
    kind: "character",
    index: "002",
    name: "弗雷敏",
    en: "FREMIN",
    epithet: "为网络命名的人",
    role: "学者 / 超视界公理学拓扑的提出者",
    access: "Ⅱ",
    image: resolveArchiveImage("./images/fremin.jpg"),
    accent: "#7db9d6",
    paper: "#edf3f3",
    theme: "观测档案 / OBSERVATION DOSSIER",
    themeNote: "冰蓝、测量线、留白。所有断言都必须附带误差范围。",
    tags: ["拓扑", "理论提出者", "花园阐释者", "性别未标注"],
    summary:
      "当其他人继续向上堆叠无限时，弗雷敏把问题改成了“这些系统为什么能被放在一起”。超视界拓扑网络由此得名，而『花园』第一次被说成不是地点，而是所有地点。",
    reconstruction:
      "原典没有给出弗雷敏的性别、年龄或外貌；行文中的称谓不足以作为身份结论。本页肖像为概念重构，不应被读作设定定稿。",
    facts: [
      { label: "文本身份", value: "学者 / 论说者" },
      { label: "提出学说", value: "超视界公理学拓扑" },
      { label: "核心判断", value: "花园是所有地方" },
      { label: "原文标记", value: "《杀死全人类》3、4；《花园神祇》第一部分-2" },
      { label: "基础信息", value: "性别、年龄未标注" },
    ],
    quotes: [
      {
        text: "“花园不是某一个地方，而是所有地方，是一个渗透入内心灵魂的理念，即便这个理念本身也只是它其中的一种性质。”",
        source: "《杀死全人类》3",
      },
      {
        text: "“哪怕是万有公理宇宙，也不过是描述无限延展的超视界拓扑网上某一有限的局部范围了。”",
        source: "《杀死全人类》4",
      },
      {
        text: "“直到某一天我们又发现更加不得了的东西，比整个超视界拓扑网还要大上很多。”",
        source: "《杀死全人类》4",
      },
    ],
    sections: [
      {
        title: "论证的结构",
        body:
          "弗雷敏的贡献不是又造出一个更大的宇宙，而是把一个更基本的对象——关系——放到前台。万有公理宇宙包含所有公理；超视界拓扑网络则描述这些公理系统如何相互嵌套、分流、并在下一个递归层被整体容纳。",
        source: "Pp.20—23",
      },
      {
        title: "不断重演的发现",
        body:
          "在弗雷敏的叙述里，发现会重复：超视界拓扑网之后是 anti-、over-，再之后是超巨结构网络，甚至描述嵌套阶层的集合论系统本身也会成为被嵌套的对象。这里的恐怖不是“更大”，而是“尺度这件事本身也会被折叠”。",
        source: "Pp.20—23",
      },
      {
        title: "档案解释",
        body:
          "如果将花园理解为最高的地点，它仍然可以被绘制在地图上。弗雷敏把花园改为一种无处不在的性质，地图因此失效。档案中的“未标注”不是资料缺失，而是结论的一部分。",
        source: "档案校勘",
      },
    ],
    relationships: [
      { to: "garden", label: "被阐释 / 非地点" },
      { to: "mozhe", label: "间接观察" },
    ],
    searchTerms: ["弗雷敏", "Fremin", "拓扑", "超视界", "学者", "花园不是地方"],
  },
  {
    id: "feishu",
    kind: "character",
    index: "003",
    name: "非树",
    en: "THE NON-TREE",
    epithet: "玛瑙台上的尖叫",
    role: "植物状畸变存在 / 禁忌观测对象",
    access: "Ⅰ",
    image: resolveArchiveImage("./images/feishu.jpg"),
    accent: "#d14c44",
    paper: "#120908",
    theme: "禁忌档案 / INTERDICTION DOSSIER",
    themeNote: "朱砂、焦黑、撕裂纸缘。不要读得太大声；它会听见。",
    tags: ["畸变体", "玛瑙石平台", "领域中庭", "负火之主"],
    summary:
      "它不是树，却以树的方式站起来；它说出整个花园的名字，并让所在的领域随之炸裂。档案对它的全部认识都来自目击、噪音与一场连根拔起的暴力。",
    reconstruction:
      "原典没有肖像式描写，只留下“疯狂摇曳的躯体”“无限曲率的枝叶”和一次尖叫。本页图像是把这些文字动作冻结后的重构，不代表其真实形态。",
    facts: [
      { label: "形态分类", value: "植物状 / 畸变存在（档案分类）" },
      { label: "观测地点", value: "玛瑙石平台" },
      { label: "记录者", value: "梁学超等（在场者）" },
      { label: "行为记录", value: "尖叫 · 电闪雷鸣 · 领域炸裂" },
      { label: "终局记录", value: "被负火之主连根拔起" },
    ],
    quotes: [
      {
        text: "“花———园———！！！！！”",
        source: "《分形图》- 分形尸 - 8",
        note: "尖叫的转写。原文以破折号拉长字音。",
      },
      {
        text: "“非树的尖叫让梁学超和他们所在的整个领域炸裂开来。”",
        source: "《分形图》- 分形尸 - 8",
      },
      {
        text: "“负火之主将非树从玛瑙石的平台中连根拔起，连同它无限曲率的枝叶一同轰然倒塌，像脆弱的琉璃一样砸在地上四分五裂。”",
        source: "《完美主义》15",
      },
    ],
    sections: [
      {
        title: "尖叫作为证词",
        body:
          "在文本中，非树没有给出解释，只给出了名字。尖叫不是对花园的描述，而是花园在低分辨率世界里的一个尖锐折角：它把叙述空间震裂，让在场者的“领域”失去完整性。",
      },
      {
        title: "位置与命运",
        body:
          "它生长或固定在玛瑙石平台；那是一个仪式性的观测地点，后来成为负火之主重塑荒原的现场。非树被连根拔起后“像脆弱的琉璃”碎裂。档案不把碎片纳入实体清单，因为此后再无记录。",
      },
      {
        title: "阅读警告",
        body:
          "本页的啸叫效果是视觉模拟，不含音频，也不会尝试还原超阈音压。若你在阅读时听见不属于本页的声音，档案科无法为你提供解释。",
      },
    ],
    relationships: [
      { to: "liang", label: "目击 / 记录者" },
      { to: "garden", label: "呼喊 / 指向" },
    ],
    searchTerms: ["非树", "树", "尖叫", "玛瑙石", "负火之主", "花园", "禁忌"],
  },
  {
    id: "liang",
    kind: "character",
    index: "004",
    name: "梁学超",
    en: "LIANG XUECHAO",
    epithet: "追问者",
    role: "调查视角 / 身份未标注",
    access: "Ⅲ",
    image: resolveArchiveImage("./images/liangxuechao.jpg"),
    accent: "#c08a4c",
    paper: "#e9dfca",
    theme: "田野笔记 / FIELD NOTE DOSSIER",
    themeNote: "铜黄、胶带、打字机墨。任何宏大叙事都要先经过一张证物卡。",
    tags: ["调查视角", "实地记录", "白盒子", "目击者"],
    summary:
      "梁学超把宇宙想象成数轴，把不可见的层级变成可以追问的问题。他问“谁是莫哲”，也要求白盒子的工作原理。在所有人都能讨论无限的世界里，他坚持索要一份可核验的答案。",
    reconstruction:
      "原典没有交代其职业、年龄或外貌。本页以夜间档案桌为视觉框架；桌上的物件属于档案科的再想象，不构成原文设定。",
    facts: [
      { label: "身份", value: "未标注 / 调查视角" },
      { label: "核心追问", value: "谁是莫哲？" },
      { label: "行动记录", value: "询问白盒子原理；目击非树" },
      { label: "关键卷宗", value: "《分形图》- 分形尸 - 8、19" },
      { label: "观测等级", value: "Ⅲ / 受波及者" },
    ],
    quotes: [
      {
        text: "“告诉我，谁是莫哲？！”",
        source: "《分形图》- 分形尸 - 8",
        note: "原句后有“梁学超有些着急地质问道”。",
      },
      {
        text: "“梁学超觉得我们宇宙其实也是这样的：如果把宇宙的尺度和数量看成一个正向数轴，仅仅是 0 到 1 之间的实数无穷就已经超越了数轴上全体自然数的和。”",
        source: "《分形图》- 分形尸 - 8",
      },
      {
        text: "“告诉我白盒子的原理。”",
        source: "《分形图》- 分形尸 - 19",
      },
    ],
    sections: [
      {
        title: "证物 A：谁是莫哲",
        body:
          "这个问题在文中不是修辞。它代表一种有限存在对至高存在的必要确认：莫哲究竟是某个超越了 transendental 的人，还是已经被其名字所指的事物替代？女人的点头与摇头，是两个不同的世界。",
      },
      {
        title: "证物 B：宇宙作为区间",
        body:
          "梁学超用 0 到 1 的实数区间比喻更大的宇宙频段。这个比喻捕捉到“不可数”的直觉，但数学上“0 到 1 的实数与全体实数等势”，而非其一部分的更大基数。档案在概念页保留了相关校勘。",
        source: "概念页 · 对角线",
      },
      {
        title: "证物 C：白盒子",
        body:
          "他要求知道原理，得到的却是一段关于集合论宇宙的公理式定义。追问在此被封锁：当答案以“一切集合的集合”形式出现，提问者只剩下选择——理解它，或阻止它。",
      },
    ],
    relationships: [
      { to: "feishu", label: "目击 / 被尖叫波及" },
      { to: "mozhe", label: "追问 / 未获回答" },
      { to: "ozymandias", label: "同一武器的追问（推定）" },
    ],
    searchTerms: ["梁学超", "Liang Xuechao", "调查", "白盒子", "谁是莫哲", "证物"],
  },
  {
    id: "andreas",
    kind: "character",
    index: "005",
    name: "安德瑞思",
    en: "ANDREAS",
    epithet: "以自身为核心的宇宙",
    role: "存在核 / 单一个体的集合论宇宙",
    access: "Ⅱ",
    image: resolveArchiveImage("./images/andreas.jpg"),
    accent: "#d7b469",
    paper: "#0b0b0c",
    theme: "馆藏档案 / MUSEUM DOSSIER",
    themeNote: "大理石、金箔、放射光。把一个人放入展柜，宇宙就变成了他的说明书。",
    tags: ["存在核", "宇宙V", "单一个体", "可态现实"],
    summary:
      "安德瑞思的生命被描述为一个不经意形成的算力场，一个以他为存在核心的宇宙 V。所有出现过和即将出现的现实都围绕他罗列；但当他回望时，这个宇宙又只是公理宇宙中的一点星火。",
    reconstruction:
      "原典没有外貌描写，且该人物只出现在极短的段落。本页图像为“生命即宇宙”这一意象的雕塑化重构，不代表原典所载外形。",
    facts: [
      { label: "存在形式", value: "以自身为核心的宇宙 V" },
      { label: "生成方式", value: "不经意形成的算力场" },
      { label: "覆盖范围", value: "已出现与将出现的现实" },
      { label: "原文卷宗", value: "《花园神祇》第四部分：莫哲 - 6" },
      { label: "图像性质", value: "雕塑化作拟像" },
    ],
    quotes: [
      {
        text: "“震惊至于，安德瑞思感受到自我生命的伟力，是一个不经意形成的算力场，是一个以他为存在核心的宇宙 V。”",
        source: "《花园神祇》- 第四部分：莫哲 - 6",
        note: "“至于”保留原文用字。",
      },
      {
        text: "“他看见了太多东西，他看不见任何东西；一切都是虚妄的承诺，一切都有着比现实还要更加真实的触感和痛觉。”",
        source: "《花园神祇》- 第四部分：莫哲 - 6",
      },
      {
        text: "“生命包含着安德瑞思的存在定义。”",
        source: "P.15",
      },
    ],
    sections: [
      {
        title: "一个生命，一套公理",
        body:
          "安德瑞思的设定把“主体”与“宇宙”压缩进同一个对象：他的存在是地基，他的可能现实是成员，他的每一次回忆与感知都可以被读作宇宙 V 的层叠。这不是把宇宙装进身体，而是取消内外的界限。",
      },
      {
        title: "尺度后的尺度",
        body:
          "当他从自己的宇宙回望，发现它在万有公理宇宙中微不足道。档案将这种“宏大感的二次坠落”列为全书的重要句式：不是让存在变得更大，而是让它总有更大的容器。",
      },
      {
        title: "馆藏注记",
        body:
          "本卷的存在感来自一段极短的文字，因此档案将未说明的部分全部留白，只展示已知的三件事：他存在、他以自身为核、他的宇宙依旧渺小。",
      },
    ],
    relationships: [
      { to: "garden", label: "尺度对照 / 不可名状" },
      { to: "mozhe", label: "同卷出现 / 关系未明" },
    ],
    searchTerms: ["安德瑞思", "Andreas", "宇宙V", "集合论", "存在核心", "雕塑"],
  },
  {
    id: "ozymandias",
    kind: "character",
    index: "006",
    name: "奥兹玛迪亚斯",
    en: "OZYMANDIAS",
    epithet: "操作后继的赌徒",
    role: "叙事沙盘 / 推演者（身份未明）",
    access: "Ⅰ",
    image: resolveArchiveImage("./images/ozymandias.jpg"),
    accent: "#1f4bcc",
    paper: "#f3f3ef",
    theme: "推演档案 / OPERATIONS DOSSIER",
    themeNote: "钴蓝、安全橙、纯白。争论谁更全能没有意义；重要的是谁还有下一次操作。",
    tags: ["叙事沙盘", "超验矩", "操作后继", "身份未明"],
    summary:
      "奥兹玛迪亚斯在沙盘战争的高处识出了白色的立方：超验矩，被武器化的错误。他的判断冷静而残酷——在能无限重置的对抗里，真正有意义的只有比对手多一次操作后继。",
    reconstruction:
      "原典提供了他的言说与判断，却没有给出身份、所属阵营或外貌。本页以“叙事局”档案室为视觉框架，属于概念重构。",
    facts: [
      { label: "身份", value: "未明 / 沙盘推演者（推定）" },
      { label: "关键识别", value: "白色立方 = 超验矩" },
      { label: "核心判断", value: "操作后继的碾压" },
      { label: "原文卷宗", value: "《花园神祇》第三部分：叙事 - 2" },
      { label: "图像性质", value: "概念重构，非原文描述" },
    ],
    quotes: [
      {
        text: "“所以唯一有意义的，就是能实现对于敌人操作次数的碾压。你比对对方有着更多的操作后继，哪怕最终只多出一次，胜负便已能分晓。”",
        source: "《花园神祇》- 第三部分：叙事 - 2",
      },
      {
        text: "“那是被武器化的错误，一个白色的立方。”",
        source: "《花园神祇》- 第三部分：叙事 - 2",
      },
      {
        text: "“把脱殊复宇宙作为构成基础粒子的子弹发射出去，把哥德尔的集合算子不断迭代，甚至重新开始按照自己的意志任意修改对‘极大’本身的定义。”",
        source: "《花园神祇》- 第三部分：叙事 - 2",
      },
    ],
    sections: [
      {
        title: "为什么是“操作”",
        body:
          "当任何攻击都能被对手复制、免疫或反写，力量的大小比较就失效了。奥兹玛迪亚斯把战争压缩成一个更形式化的问题：谁能定义下一次操作，谁能把“操作次数”本身再操作一次。",
      },
      {
        title: "白色立方",
        body:
          "超验矩是一块“武器化的错误”，能够摧毁一切无限性质，甚至毁灭所有可构想宇宙。它并非更大的武器，而是让“更大”这个比较本身失效的东西。档案将其列为全篇最危险的物件之一。",
      },
      {
        title: "身份的空白",
        body:
          "他可能位于沙盘之上，也可能只是叙述中的一个视角。文本没有说明。本卷不采用“帝王”或“谋臣”的称谓，以避免将相邻角色的身份误植于他。",
      },
    ],
    relationships: [
      { to: "garden", label: "宏观背景" },
      { to: "liang", label: "同一武器的追问者" },
    ],
    searchTerms: ["奥兹玛迪亚斯", "Ozymandias", "操作后继", "超验矩", "白盒子", "沙盘", "叙事"],
  },
  {
    id: "garden",
    kind: "character",
    index: "∞",
    name: "花园",
    en: "THE GARDEN",
    epithet: "所有地方",
    role: "终极领域 / 至高实体 / 莫哲",
    access: "0",
    image: resolveArchiveImage("./images/garden-hero.jpg"),
    accent: "#dfcda2",
    paper: "#0d100d",
    theme: "终末档案 / TERMINAL DOSSIER",
    themeNote: "黑色玻璃、月光、空白。没有边界，因此也没有一页纸能真正容纳它。",
    tags: ["至高实体", "终极无限", "最终丰饶", "非地点"],
    summary:
      "它被称作花园，只是为了让有限的心智能理解一点它的形状。它不是某个地点，而是所有地点；不是存在之外，而是容纳并否决一切存在与非存在的那片空白。",
    reconstruction:
      "花园没有可被观测的外观。本页图像是将植物、池塘、月光与集合论纹样组合而成的概念图，属于本档案的视觉解释，不应作为原典设定证据。",
    facts: [
      { label: "本体性质", value: "无形且必然 / 终极无限" },
      { label: "自我关系", value: "花园 = 莫哲" },
      { label: "目标状态", value: "【最终丰饶】" },
      { label: "可理解性", value: "Transcendental 也无法理解" },
      { label: "图像性质", value: "概念图，非原典插图" },
    ],
    quotes: [
      {
        text: "“它并不是真正的花园，说‘花园’只是为了让人们更能形象地去理解这种无法用有限语法描述的超级状态。”",
        source: "《核冬元年》- part.3 我们 - 3",
      },
      {
        text: "“这片花园、水池或者牧场，无论叫它什么都好，是一个包容任何事物而否决任何事物之地，存在与非存在、现实与非现实、有限与无限……都被花园之中的一片空白包裹。”",
        source: "《核冬元年》- part.3 我们 - 3",
        note: "档案摘录，省略号替代部分并列项。",
      },
      {
        text: "“花园依然是花园。但花园的园丁可不能接受那样一个死气沉沉的地方。”",
        source: "《银之网》8",
      },
    ],
    sections: [
      {
        title: "不是地点，而是全部",
        body:
          "『花园』一词是翻译装置，不是地理名称。任何对它的描述都会立即成为它的一块砖：描述者以为自己在外部观察，实际上仍在为其增加结构。这正是档案无法将花园放入任何一页的原因。",
        source: "Pp.23—26、43—46",
      },
      {
        title: "最终丰饶",
        body:
          "它既是一个目标，也是一个已存在的状态。文本一方面说【最终丰饶】对花园本身“并不算什么”，另一方面又把园丁的全部艺术指向它。这里不存在线性的终点：丰饶是花园用来继续丰饶自己的动作。",
        source: "Pp.01、23—24",
      },
      {
        title: "叙述者的困境",
        body:
          "Transcendental 们主宰了新的花园，却无法理解花园。莫哲是花园，却仍要与人对话。至高的位置并未消除叙述，反而使叙述变得不可避免。档案将这层自反性视为整个“花园”系列的核心。",
        source: "《分形图》- 超因果 - 序章；P.45",
      },
    ],
    relationships: [
      { to: "mozhe", label: "同一 / 自我" },
      { to: "algorithm", label: "未明的关联" },
      { to: "fremin", label: "被命名为非地点" },
      { to: "feishu", label: "被呼喊的名字" },
      { to: "andreas", label: "尺度对照" },
    ],
    searchTerms: ["花园", "Garden", "最终丰饶", "终极", "至高", "莫哲", "Transcendental", "超验"],
  },
];

export const locations: LocationRecord[] = [
  {
    id: "hotel",
    kind: "location",
    index: "L-01",
    name: "基塔旅馆",
    en: "THE KITA HOTEL",
    category: "叙事坐标 / 寓言场景",
    image: resolveArchiveImage("./images/hotel.jpg"),
    imageCredit: "档案科生成的概念图",
    imageCaption: "无限旅馆 / 概念重构，不是原典插图",
    visual: "hotel",
    accent: "#d6b478",
    paper: "#120d0c",
    summary:
      "银河系中心的一家拥有无限多个房间的旅馆。房间经由黑洞延伸至更高级的时空领域，无论来多少客人，前台总能找到一间空房。",
    coordinates: "银心 · 黑洞层 / 编号不可递推",
    facts: [
      { label: "房间数", value: "ℵ₀（可数无限）" },
      { label: "前台", value: "不需要拒绝任何旅客" },
      { label: "已知旅客", value: "飞碟驾驶员、五对夫妇、无穷多位推销员" },
      { label: "叙事性质", value: "教学寓言，非必真实地点" },
      { label: "关键动作", value: "将旅客右移至更高编号房间" },
    ],
    quotes: [
      {
        text: "“它拥有无穷多个房间，这些房间通过黑洞伸展到更高级的时空领域。房间号从 1 开始，无限制地排下去。”",
        source: "P.03",
      },
      {
        text: "“老板只要把每个房间里的客人移到原来号码两倍的房间中去就行了。”",
        source: "P.03",
      },
    ],
    sections: [
      {
        title: "前台的数学",
        body:
          "一位新旅客到来时，把 1 号房客移到 2 号、2 号移到 3 号，1 号房就空出来；五对夫妇则整体移动五格。无穷多位推销员到来时，把每位旧客移到双号房，所有单号房就空了出来——无限仍有无限的容量。",
      },
      {
        title: "作为地点的限度",
        body:
          "这是莫哲理解的第一个无穷例子。档案把它登记为“叙事坐标”，而不是可供抵达的现实地点：它的存在服务于概念，而非地图。",
      },
    ],
    caveat:
      "旅馆演示的是可数无限集合可以与自身的真子集等势。它不代表任意无限都能这样接待：不同基数的无限不可一一对应。",
  },
  {
    id: "network",
    kind: "location",
    index: "L-02",
    name: "超视界拓扑网络",
    en: "TRANSFINITE TOPOLOGY NET",
    category: "元结构 / 不可完整测绘",
    image: resolveArchiveImage("./images/topology-net.jpg"),
    imageCredit: "档案科暗房合成图版",
    imageCaption: "深空星场与超视界拓扑节点蚀刻",
    visual: "network",
    accent: "#8fb8dc",
    paper: "#081019",
    summary:
      "一条把有限理性延伸至矛盾之外的网络。每一个微不足道的分流上都可以存在无数个不同的数学体系，而万有公理宇宙只是它的一个有限局部。",
    coordinates: "无界 · 层级递归中",
    facts: [
      { label: "结构级别", value: "元数学网络" },
      { label: "局部包含", value: "万有公理宇宙等无数集群" },
      { label: "节点性质", value: "数学体系 / 公理宇宙 / 矛盾" },
      { label: "上级扩展", value: "anti- / over- / transcend- 超视界拓扑网" },
      { label: "测绘状态", value: "不可完整测绘" },
    ],
    quotes: [
      {
        text: "“哪怕是万有公理宇宙，也不过是描述无限延展的超视界拓扑网上某一有限的局部范围了。”",
        source: "《杀死全人类》4",
      },
      {
        text: "“这些数学系统集群组成了超视界拓扑网上的有趣节点。”",
        source: "《花园神祇》- 第一部分：丰饶 - 2",
      },
    ],
    sections: [
      {
        title: "网络不是地点",
        body:
          "它更像一张关系图：节点不是城市，而是不同的公理系统；连线不是道路，而是嵌套、映射与容纳。你无法“抵达”网络，只能在某个节点内部发现自己是网络的一部分。",
      },
      {
        title: "分流的政治",
        body:
          "在它的细枝末梢上存在无数种数学。这意味着“我们的逻辑”既不是唯一的，也不是中心的。档案将这一想法视为全篇最具侵蚀性的设定：它不是增加世界，而是撤掉了世界的默认规则。",
      },
    ],
    caveat:
      "设定中的“超视界拓扑”属于虚构术语。现实拓扑学与集合论中没有以此命名的已建立理论。",
  },
  {
    id: "gallery",
    kind: "location",
    index: "L-03",
    name: "委员会陈列馆",
    en: "THE COMMITTEE GALLERY",
    category: "封闭设施 / 算力墙",
    image: resolveArchiveImage("./images/committee-gallery.jpg"),
    imageCredit: "档案科暗房合成图版",
    imageCaption: "十六岁专属宇宙陈列厅与算力边界校准线",
    visual: "gallery",
    accent: "#b8a87c",
    paper: "#090a08",
    summary:
      "每个符合条件的个体在十六岁生日时会得到属于自己的宇宙。这些宇宙被封存在陈列馆中，彼此之间以至高权限的算力墙隔开。",
    coordinates: "委员会辖区 · 权限锁定",
    facts: [
      { label: "入场资格", value: "十六岁 / 评估分数达标" },
      { label: "陈列对象", value: "个体专属宇宙" },
      { label: "隔离设施", value: "算力墙 / 宽域边界" },
      { label: "常见天花板", value: "部分个体的宇宙仍受配额限制" },
      { label: "出口", value: "无委员会权限者不可离境" },
    ],
    quotes: [
      {
        text: "“这里的每个孩子在 16 岁生日时便会拥有一个属于自己的宇宙。”",
        source: "《26 号宇宙》1",
      },
      {
        text: "“委员会为了便于人们的管理，用算力墙锁死了陈列馆中这些宇宙的宽域边界。”",
        source: "《26 号宇宙》5",
      },
    ],
    sections: [
      {
        title: "无限的分配",
        body:
          "一个人获得的宇宙大小取决于评估分数。多数人的算力配额约为一个菲弗曼–舒特序数；少数人的配额甚至小于第一个阿列夫。无限在此不再是自由，而是一种被评分的资产。",
      },
      {
        title: "展览与禁闭",
        body:
          "表面上是领取天赋，实质上是把每个个体封入可管理的边界。文本主人公在自己的宇宙里制造无限时间图灵机以扩大算力，恰恰说明“拥有一个宇宙”并不等于拥有自由。",
      },
    ],
    caveat:
      "菲弗曼–舒特序数等名称借自现实证明论，但文本中的“算力配额”属于虚构机制，并不对应现实数学的等势或基数大小。",
  },
  {
    id: "agate",
    kind: "location",
    index: "L-04",
    name: "玛瑙石平台",
    en: "THE AGATE PLATFORM",
    category: "观测遗址 / 异常生长点",
    image: resolveArchiveImage("./images/agate-platform.jpg"),
    imageCredit: "档案科暗房合成图版",
    imageCaption: "雷暴遗址与玛瑙石基座复原图",
    visual: "agate",
    accent: "#b8443b",
    paper: "#160c0a",
    summary:
      "一块被用作观测台的玛瑙石。非树曾固定于此，并在此尖叫；负火之主后来将非树连根拔起，平台与周围的一切被重塑成陌生的荒原。",
    coordinates: "中庭 · 负火事件现场",
    facts: [
      { label: "材质", value: "玛瑙石（来源未明）" },
      { label: "驻留异常", value: "非树" },
      { label: "重大事件", value: "非树尖叫 / 连根拔起" },
      { label: "相关灾害", value: "狂风、闪电、领域碎裂" },
      { label: "当前状态", value: "断裂、荒原化" },
    ],
    quotes: [
      {
        text: "“非树的尖叫让梁学超和他们所在的整个领域炸裂开来。”",
        source: "《分形图》- 分形尸 - 8",
      },
      {
        text: "“负火之主将非树从玛瑙石的平台中连根拔起。”",
        source: "《完美主义》15",
      },
    ],
    sections: [
      {
        title: "观测台的诞生",
        body:
          "文本没有解释玛瑙石平台的来历，只把它作为异常存在的固定点。越缺少背景，越强化了它的仪式性：一块石头承担了整个世界里最响的一次呼喊。",
      },
      {
        title: "现场的第二次破碎",
        body:
          "负火之主的风暴把花圃、池塘、枝叶与平台一并卷入。这里不再有可作为证据的铭文，只有被重塑后的荒原。档案建议以“事件”而非“地点”访问本页。",
      },
    ],
    caveat:
      "原典只说明非树立于玛瑙石平台，没有给出遗址外观。场景摄影用于营造雷暴遗址气氛，不是平台或事件的原典记录。",
  },
  {
    id: "silverweb",
    kind: "location",
    index: "L-05",
    name: "银之网",
    en: "THE SILVER WEB",
    category: "跨宇宙基础设施 / 高维结构",
    image: resolveArchiveImage("./images/silver-web.jpg"),
    imageCredit: "档案科暗房合成图版",
    imageCaption: "银河悬臂切割面与球体飞船星丝阵列",
    visual: "silver",
    accent: "#c7d2d8",
    paper: "#0c0e10",
    summary:
      "由星丝铺成的网络。它把银河之间的悬臂一一切割，将星丝的伤口暴露在外；后来，它被扩展至大基数宇宙领域。",
    coordinates: "星空层 · 大基数边界方向",
    facts: [
      { label: "构成材料", value: "星丝 / 银光细丝" },
      { label: "作用", value: "牵引、切割、运输、扩展" },
      { label: "运载物", value: "球体飞船 / 玻璃般舰队" },
      { label: "最终范围", value: "大基数宇宙" },
      { label: "战争形态", value: "无舰队、无硝烟的本体论战争" },
    ],
    quotes: [
      {
        text: "“如今的星丝已经铺展到了大基数宇宙的领域，更加复杂的星网结构正在被人类开拓。”",
        source: "《银之网》- 尾声",
      },
      {
        text: "“由星丝牵连起的时空涟漪把皱褶的纹路延展到银河的另一端。”",
        source: "《银之网》1",
      },
    ],
    sections: [
      {
        title: "基建即战争",
        body:
          "超阈人类与清账者的战争没有舰队，也没有硝烟，真正的争夺发生在形而上学的本体论领域。星之网既像交通设施，又像武器阵地：它的每一根丝都在修改可以发生的现实。",
      },
      {
        title: "美的表象",
        body:
          "文本用非常视觉化的方式描写球体飞船在银丝上滚动，散发出刺眼的耀光。但美学不是免责条款：那些发光的线同样是被切开的恒星与宇宙。",
      },
    ],
    caveat:
      "星空摄影只作为背景参考；银色星丝与飞船属于档案科的 SVG 视觉叠绘，不是原典插图。",
  },
];

export const concepts: ConceptRecord[] = [
  {
    id: "ladder",
    kind: "concept",
    index: "C-01",
    name: "无穷阶梯",
    en: "THE LADDER OF INFINITIES",
    category: "基数 / 序数 / 超越",
    visual: "ladder",
    image: resolveArchiveImage("./images/concept-ladder.jpg"),
    imageCaption: "超限序数与幂集递升塔 · 档案概念显影",
    accent: "#cbb27d",
    paper: "#0c0f0b",
    summary:
      "从 ℵ₀ 到 ℵ₁，再到幂集、β、β(2)……每一次以为到达塔顶，都会出现新的度量单位。原典把这种无止境的加高写成一场针对理性的暴力。",
    level: "ℵ₀ → ℵ₁ → P(ℵ₀) → …",
    facts: [
      { label: "起点", value: "ℵ₀：自然数集的基数" },
      { label: "原典路径", value: "幂集塔 / ω 的幂塔 / β / β(2)" },
      { label: "叙事推进器", value: "“向上”的构造命令" },
      { label: "核心比喻", value: "永远无法自下而上抵达" },
      { label: "档案状态", value: "部分真实数学 + 虚构外推" },
    ],
    quotes: [
      {
        text: "“无限的性质就是永远也无法抵达，所以我们在做的是构建数学公理。绕过这个不可达的性质进行证明。”",
        source: "《核冬元年》- part.3 我们 - 7",
      },
      {
        text: "“我们还能永无止境地构造新的序数。”",
        source: "P.06",
      },
    ],
    sections: [
      {
        title: "原典如何使用阶梯",
        body:
          "阶梯既是一个说明工具，也是一种权力结构：谁站得更高，谁就拥有更大的“算力”。从阿列夫不动点到 power-admissible 基数，数字的抽象层级被直接转换为战争的吨位。",
      },
      {
        title: "档案校勘",
        body:
          "在标准集合论中，ℵ₁ 是最小的、严格大于 ℵ₀ 的基数；是否存在介于 ℵ₀ 与 ℵ₁ 之间的基数由连续统假设及相关公理选择决定。原典中的“每一层都一定对应更高一层”的说法，与序数的无限攀升并不能直接等同——ω、ω+1 的基数仍然都是 ℵ₀。",
      },
    ],
    realityCheck:
      "可数序列无法穷尽更大的无限；但“序数加一”不等于“基数加一”。档案将原典的坡度保留为虚构设定，不把它当作现实数学定理。",
    related: ["diagonal", "large-cardinals", "finality"],
  },
  {
    id: "diagonal",
    kind: "concept",
    index: "C-02",
    name: "对角线",
    en: "CANTOR'S DIAGONAL",
    category: "不可数 / 证明语法",
    visual: "diagonal",
    image: resolveArchiveImage("./images/concept-diagonal.jpg"),
    imageCaption: "(0,1) 实数列表与对角线切割显影",
    accent: "#e5decb",
    paper: "#0d0d0c",
    summary:
      "把区间里所有数列成一张表，然后沿着对角线取数、逐位改写。你得到的新实数不在表里。于是，无穷也有大小。",
    level: "(0, 1) → 不可数",
    facts: [
      { label: "提出者", value: "格奥尔格·康托尔" },
      { label: "证明目标", value: "(0,1) 中的实数不可数" },
      { label: "原典用途", value: "方程式教莫哲理解更大的无限" },
      { label: "关键操作", value: "取对角线并逐位改写" },
      { label: "本档案演示", value: "标准 +1 (mod 10) 变体" },
    ],
    quotes: [
      {
        text: "“可在数轴上，即便是 0 到 1 间存在的实数也比自然数集要多。实数集是不可数集。”",
        source: "P.03",
      },
      {
        text: "“0.6949972……这个实数便是一个全新的实数，属于实数部分未与自然数对应的那个数。”",
        source: "P.04",
        note: "原典示例采用“向前进一位”的说法；本档案用标准的模 10 加一演示。",
      },
    ],
    sections: [
      {
        title: "证明不是比喻",
        body:
          "对角线论证的关键不是随机性，而是全覆盖：假设已经列出了每一个实数，然后构造一个与第 n 行的第 n 位都不同的数。它必然存在，又必然不在这张表上。于是“全部列出”的假设被推翻。",
      },
      {
        title: "关于“0 到 1”的注记",
        body:
          "(0,1) 与整个实数轴等势，二者之间可以一一对应。梁学超的“宇宙数轴”比喻强调的是区间内已经包含不可数之多的直觉，而不是说 (0,1) 比全体实数有更大的基数。",
      },
    ],
    realityCheck:
      "对角线证明本身是严格的数学证明，不属于虚构。但请注意，原典将实数、宇宙数量与算力层级并置，是一种设定上的隐喻，而非已建立的物理或集合论事实。",
    related: ["ladder", "large-cardinals"],
  },
  {
    id: "large-cardinals",
    kind: "concept",
    index: "C-03",
    name: "大基数之墙",
    en: "THE LARGE CARDINAL WALL",
    category: "强度 / 不可达",
    visual: "wall",
    image: resolveArchiveImage("./images/concept-wall.jpg"),
    imageCaption: "不可达基数断层与公理强度封锁面",
    accent: "#9ea8b4",
    paper: "#0b0d10",
    summary:
      "不可达基数之后，还有 Mahlo、Woodin、0# 等等。它们不能像序数那样逐级爬上；只能靠新的存在公理一次越过。",
    level: "不可达 → Mahlo → Woodin → …",
    facts: [
      { label: "代表对象", value: "不可达基数 / Mahlo / Woodin" },
      { label: "核心性质", value: "无法由更小的基数可达" },
      { label: "改变的东西", value: "公理强度，而非单纯大小" },
      { label: "原典使用", value: "把算力战争推向公理封锁" },
      { label: "现实状态", value: "存在性不可由 ZFC 证明" },
    ],
    quotes: [
      {
        text: "“单单是依靠序数的堆积怎么能突破无限基数的障壁？单单依靠迭代怎么能突破不可达基数的鸿沟？”",
        source: "《杀死全人类》5",
      },
      {
        text: "“不可达基数实则是无法从更小的基数通过取幂集的基数或者是取极限得到。”",
        source: "《花园神祇》- 第一部分：丰饶 - 2",
      },
    ],
    sections: [
      {
        title: "不是更大的同一种东西",
        body:
          "大基数是公理强度的不同层级。它们往往不能由 ZFC 证明存在；研究它们的方式之一是考虑“如果它存在，会推出什么”。原典把这一点改写成战争：谁先抵达并封死更高的公理层，谁就锁死了对手的可能性。",
      },
      {
        title: "墙的另一侧",
        body:
          "墙这个比喻属于本档案，不属于原典。它表达的是：问题不在塔有多高，而在塔所在的空间是否有足够强的公理让你继续说话。越过墙的方式不是加法，而是改变规则。",
      },
    ],
    realityCheck:
      "大基数在现实数学中是严格研究对象，但其“存在”通常不能由 ZFC 单独证明；文本中的“power-admissible 基数”“算力封锁”等属于虚构设定用语，勿与现实术语混同。",
    related: ["ladder", "anti-mathematics"],
  },
  {
    id: "anti-mathematics",
    kind: "concept",
    index: "C-04",
    name: "反数学",
    en: "ANTI-MATHEMATICS",
    category: "镜像 / 逆公理系统",
    visual: "mirror",
    image: resolveArchiveImage("./images/concept-mirror.jpg"),
    imageCaption: "冯·诺依曼宇宙 V 与逆宇宙 anti-V 重合视点",
    accent: "#bba7d6",
    paper: "#100e13",
    summary:
      "一种与现有数学在结构上呈镜像相反的系统。它的宇宙 V 能与原来的宇宙在某个语法视角重合，并在其上生成 over-、above- 乃至更强的数学。",
    level: "V ↔ anti-V",
    facts: [
      { label: "发现者（原典）", value: "爱德华·罗尔贝撒" },
      { label: "核心性质", value: "逆数学 / 镜像映射" },
      { label: "衍生层级", value: "over- / above- / transcend-" },
      { label: "关键意象", value: "镜像宇宙 V 在某点重合" },
      { label: "现实对照", value: "≠ 现实中的“反推数学”" },
    ],
    quotes: [
      {
        text: "“anti-mathematics 并不是我们口中的数学，而是目前熟知数学在一个强大模型下的映射逆向。”",
        source: "《杀死全人类》4",
      },
      {
        text: "“这种逆宇宙 V（anti-V）能奇妙地和原本的冯诺依曼宇宙 V 在一个逻辑语法的可视点上重合。”",
        source: "P.17",
      },
    ],
    sections: [
      {
        title: "镜像如何产生空间",
        body:
          "如果每种数学都对应一个宇宙，那么“另一种数学”就不是同一个世界里的错误，而是另一个世界的地基。反数学的引入让原典的世界从一座高塔变成一个多面体：每翻转一面，里面的人都会认为自己在中央。",
      },
      {
        title: "重合点的意义",
        body:
          "anti-V 与原 V 在某个语法视角重合，意味着系统的边界并不如它们自身宣称的那样封闭。重合点既是桥梁，也是矛盾：在那里，互斥的公理可以同时是成立的描述。",
      },
    ],
    realityCheck:
      "现实数学中确有“反推数学（reverse mathematics）”领域，研究证明特定定理所需的最小公理系统；它与原典的 anti-mathematics 是同名不同物，不能混用。",
    related: ["large-cardinals", "transcendental-matrix"],
  },
  {
    id: "transcendental-matrix",
    kind: "concept",
    index: "C-05",
    name: "超验矩",
    en: "TRANSCENDENTAL MATRIX",
    category: "武器 / 武器化的错误",
    visual: "cube",
    image: resolveArchiveImage("./images/instrument.jpg"),
    imageCaption: "超验矩的生成概念像，不是实际装置照片",
    accent: "#f0ede6",
    paper: "#0a0a0a",
    summary:
      "白盒子，白色立方。它被定义为“大到连任何数学和哲学都无法观测、理解的操作后继的实体化”，可以毁灭一切无限性质与所有可构想宇宙。",
    level: "WHITE CUBE / ∞×0",
    facts: [
      { label: "别名", value: "白盒子 / 白色立方" },
      { label: "武器化对象", value: "错误 / 不可定义的操作后继" },
      { label: "威胁范围", value: "所有可构想宇宙" },
      { label: "相关战争", value: "第四次数学危机" },
      { label: "当前状态", value: "已制造 / 待鉴定" },
    ],
    quotes: [
      {
        text: "“那是被武器化的错误，一个白色的立方。”",
        source: "《花园神祇》- 第三部分：叙事 - 2",
      },
      {
        text: "“它能够从超越人类理性认知的意义上，摧毁我们的数理逻辑，并且毁灭所有可构想的宇宙。”",
        source: "《分形图》- 分形尸 - 19",
      },
    ],
    sections: [
      {
        title: "为什么是立方体",
        body:
          "在所有几何中，立方体是最容易被当作“占位”的形状：它没有叙事、没有装饰、没有可以解释为裂缝的细节。文本把它写成白色，大概正因为白色可以被投射任何意义，也可以拒绝任何意义。",
      },
      {
        title: "错误的武器化",
        body:
          "超验矩不是把某个更大的数当作子弹，而是把“无法定义”变成实体。若它真的成立，那么所有用大小、层数、后继来衡量胜负的体系都会同时失效——连“失效”本身也会失效。",
      },
    ],
    realityCheck:
      "该物件完全属于虚构。现实中不存在“武器化的错误”或“超验矩”；本页图像是用纯白与黑制造的视觉概念，不是任何真实装置的档案照。",
    related: ["large-cardinals", "anti-mathematics", "finality"],
  },
  {
    id: "finality",
    kind: "concept",
    index: "C-06",
    name: "最终丰饶",
    en: "FINAL FERTILITY",
    category: "状态 / 花园的目标",
    visual: "bloom",
    image: resolveArchiveImage("./images/concept-bloom.jpg"),
    imageCaption: "最终丰饶曼陀罗 · 花园的自我对局显影",
    accent: "#d8c28d",
    paper: "#0b0e0b",
    summary:
      "园丁要通过一场对自身的博弈，为花园呈现【最终丰饶】。但文本又提醒：这一状态对花园本身也不算什么。它是一个不会结束的完成。",
    level: "∞ → ∞ → ∞ → …",
    facts: [
      { label: "名称", value: "『花园』的【最终丰饶】" },
      { label: "手段", value: "园丁与自身的博弈 / 艺术" },
      { label: "受益者", value: "花园本身" },
      { label: "规模评价", value: "以上只是微不足道的起始" },
      { label: "叙事功能", value: "终局与开端的同一点" },
    ],
    quotes: [
      {
        text: "“游戏是要有博弈的对手的，而我要对抗的只有我自己。我说过，这是一种艺术。”",
        source: "《银之网》8",
      },
      {
        text: "“『花园』的【最终丰饶】状态对『花园』本身也不算什么。”",
        source: "档案摘要 / 对应 P.23—24",
      },
      {
        text: "“毕竟，上述那些独白的内容只会是一个极其微不足道的开始。”",
        source: "《花园神祇》- 第一部分：丰饶 - 2",
      },
    ],
    sections: [
      {
        title: "完成，然后继续",
        body:
          "丰饶不是一次性事件。它要求园丁不断为自己设下新的对手、新的尺度与新的失败，然后将失败本身作为肥料。在此意义上，花园不是已经完成的世界，而是一种持续的自动书写。",
      },
      {
        title: "为何仍不满足",
        body:
          "文本反复强调：所有惊人的层级都“只是起步”。这是设定为避免终结而采取的结构性策略：每一步完成都立即被重述为下一步的材料。它让读者感到眩晕，也让叙事没有可停靠的地面。",
      },
    ],
    realityCheck:
      "本页是虚构设定页。原典没有给出“最终丰饶”的形式定义，档案只依据引文整理其叙事特征，不构成任何数学或哲学结论。",
    related: ["ladder", "transcendental-matrix"],
  },
];

// Relationship data for the graph — only explicit or clearly qualified links.
export const relationEdges: { from: string; to: string; label: string; strength: "text" | "infer" }[] = [
  { from: "garden", to: "mozhe", label: "同一 / 自我", strength: "text" },
  { from: "garden", to: "fremin", label: "被命名为非地点", strength: "text" },
  { from: "garden", to: "feishu", label: "被呼喊之名", strength: "text" },
  { from: "garden", to: "andreas", label: "不可名状的尺度", strength: "text" },
  { from: "mozhe", to: "algorithm", label: "引导 / 教学", strength: "text" },
  { from: "mozhe", to: "liang", label: "被追问者", strength: "text" },
  { from: "liang", to: "feishu", label: "目击 / 记录者", strength: "text" },
  { from: "liang", to: "ozymandias", label: "同一武器的追问", strength: "infer" },
  { from: "ozymandias", to: "garden", label: "叙事沙盘的宏观背景", strength: "infer" },
  { from: "andreas", to: "mozhe", label: "同卷出现 / 关系未明", strength: "infer" },
  { from: "fremin", to: "mozhe", label: "间接观察", strength: "infer" },
];

export const timeline = [
  {
    code: "EA-01",
    era: "半世纪前",
    title: "来自“花园”的赐福",
    body:
      "一位来自“花园”的存在赐福人类，使整个文明掌握超穷数级算力技术。人类随后放弃原有科学技术路线，自封为神。",
    quote: "半世纪前，一位来自“花园”的存在赐福于人类。",
    source: "《26 号宇宙》引子",
    book: "其他",
  },
  {
    code: "EA-02",
    era: "委员会文明",
    title: "十六岁，领取你的宇宙",
    body:
      "符合条件者在十六岁生日获得一个无穷大的专属宇宙，其算力配额由评估分数决定。部分个体能对自身宇宙进行无穷级分裂，长成多元宇宙集群。",
    quote: "这里的每个孩子在 16 岁生日时便会拥有一个属于自己的宇宙。",
    source: "《26 号宇宙》1",
    book: "其他",
  },
  {
    code: "EA-03",
    era: "构造革命",
    title: "anti-V 在原宇宙中重合",
    body:
      "anti-mathematics 被发现，并被映射回集合论；anti-V 与冯·诺依曼宇宙 V 在某个逻辑语法视角的重合，打开了 over- / above-mathematics 的设想空间。",
    quote: "它呈现出的一切性质都能与数理逻辑系统产生镜像映射。",
    source: "《杀死全人类》4",
    book: "杀",
  },
  {
    code: "EA-04",
    era: "论说年代",
    title: "网络被命名以后",
    body:
      "超视界公理学拓扑被提出。万有公理宇宙被降格为超视界拓扑网的一个有限局部；anti- 与 over- 网络随后出现，新的发现不断推翻旧的“最大”。",
    quote: "哪怕是万有公理宇宙，也不过是描述无限延展的超视界拓扑网上某一有限的局部范围了。",
    source: "《杀死全人类》3—4",
    book: "杀",
  },
  {
    code: "EA-05",
    era: "银丝之战",
    title: "没有舰队的战争",
    body:
      "超阈人类与清账者的战争越过阿列夫不动点，向 power-admissible 基数的领域推进。底层宇宙被作为集合概念互相损耗，战争发生在形而上学的本体论领域。",
    quote: "这场战争自始至终都没有一艘舰队出现，甚至没有一点硝烟。",
    source: "《银之网》1",
    book: "银",
  },
  {
    code: "EA-06",
    era: "星网竣工",
    title: "将星丝铺至大基数",
    body:
      "超阈人类最终把星丝铺展到大基数宇宙。球体舰队在银之网下反射出刺眼的光，而更高的结构继续向不可见处生长。",
    quote: "那些像玻璃球一样的球体舰队飞船正在这片广袤无垠的银之网下，反射出无比刺眼的耀光。",
    source: "《银之网》尾声",
    book: "银",
  },
  {
    code: "EA-07",
    era: "第四次数学危机",
    title: "白色立方出厂",
    body:
      "叙事 / 符号 / 进化三方的沙盘对抗不断升维。战争机器最终制造出超验矩——被武器化的错误，被称为能毁灭所有可构想宇宙的“白盒子”。",
    quote: "那是被武器化的错误，一个白色的立方。",
    source: "《花园神祇》第三部分、2；《分形图》- 分形尸 - 19",
    book: "花",
  },
  {
    code: "EA-08",
    era: "园丁更替",
    title: "莫哲成为花园新的园丁",
    body:
      "分形瘟疫的主人将失落的原初职能与自己的职能合一，成为真正且唯一的自我。风暴席卷花园，非树被连根拔起，旧的景观被重写为荒原。",
    quote: "我依然是花园。但花园的园丁可不能接受那样一个死气沉沉的地方。",
    source: "《完美主义》15；《银之网》8",
    book: "其",
  },
  {
    code: "EA-09",
    era: "超验真空",
    title: "仪机擦除一切算力文明",
    body:
      "一场没有质量的海啸从《杀死全人类》的信息流中袭来，抹去了银之网、复合形式化战机、万有公理宇宙、超视界拓扑网，以及所有记录它们的载体。",
    quote: "书籍自燃，石碑风化，硬盘上的磁畴随机翻转……",
    source: "《万众狂欢》9",
    book: "万",
  },
  {
    code: "EA-10",
    era: "之后 / 起始",
    title: "微不足道的开始",
    body:
      "以上所有层级、所有战争与所有擦除，仍然只是花园的一个极其微不足道的起始。档案没有结尾，只有下一页。",
    quote: "毕竟，上述那些独白的内容只会是一个极其微不足道的开始。",
    source: "《花园神祇》- 第一部分：丰饶 - 2",
    book: "花",
  },
];

export const bookFilters = [
  { id: "all", label: "全部残页", mark: "ALL" },
  { id: "银", label: "银之网", mark: "SILVER" },
  { id: "花", label: "花园神祇", mark: "GARDEN" },
  { id: "杀", label: "杀死全人类", mark: "KILL" },
  { id: "万", label: "万众狂欢", mark: "ALL-ONE" },
  { id: "其", label: "其他卷宗", mark: "OTHERS" },
];

export const hierarchy = [
  {
    index: "00",
    name: "冯·诺依曼宇宙 V",
    en: "V",
    detail: "所有集合的集合宇宙。原典把它作为后续层级的起点。",
  },
  {
    index: "01",
    name: "超级集合论宇宙",
    en: "SUPER-SET",
    detail: "将集合论宇宙作为自身元素与子集的加强结构。",
  },
  {
    index: "02",
    name: "万有公理宇宙",
    en: "OMNI-AXIOM",
    detail: "可构造任何公理，包含 V、Ultimate-L 以及无数集合论宇宙集群；也容纳矛盾与悖论。",
  },
  {
    index: "03",
    name: "超视界拓扑网络",
    en: "TRANSFINITE NET",
    detail: "万有公理宇宙也只是其中一个有限局部。其微小分流上可存在无数数学体系。",
  },
  {
    index: "04",
    name: "超巨结构网络",
    en: "MEGASTRUCTURE",
    detail: "将描述嵌套阶层的集合论系统作为单位，再次形成无数集合论体系与宇宙。",
  },
  {
    index: "05",
    name: "链界",
    en: "CHAIN BOUNDARY",
    detail: "递归操作次数被作为集合量，形成一种或无数种集合论系统后得到的结构。",
  },
  {
    index: "∞",
    name: "『花园』 / 最终丰饶",
    en: "THE GARDEN",
    detail: "以上全部只是极其微不足道的起始。莫哲是花园。",
  },
];

export const searchIndex: SearchRecord[] = [
  ...characters.map((c) => ({
    id: c.id,
    kind: "character" as const,
    title: c.name,
    subtitle: c.en.toLowerCase(),
    meta: `${c.epithet} · ${c.role}`,
    accent: c.accent,
  })),
  ...locations.map((l) => ({
    id: l.id,
    kind: "location" as const,
    title: l.name,
    subtitle: l.en.toLowerCase(),
    meta: `${l.index} · ${l.category}`,
    accent: l.accent,
  })),
  ...concepts.map((c) => ({
    id: c.id,
    kind: "concept" as const,
    title: c.name,
    subtitle: c.en.toLowerCase(),
    meta: `${c.index} · ${c.category}`,
    accent: c.accent,
  })),
  {
    id: "timeline",
    kind: "section" as const,
    title: "残页纪年",
    subtitle: "chronology",
    meta: "十则事件 · 原典出处",
    accent: "#cbb27d",
  },
  {
    id: "lab",
    kind: "section" as const,
    title: "档案实验室",
    subtitle: "archive lab",
    meta: "无穷旅馆 / 对角线",
    accent: "#cbb27d",
  },
  {
    id: "relations",
    kind: "section" as const,
    title: "关系拓扑",
    subtitle: "relations",
    meta: "在册者之间的可见连线",
    accent: "#cbb27d",
  },
  {
    id: "overture",
    kind: "section" as const,
    title: "档案总说",
    subtitle: "overture",
    meta: "阅读须知与层级测绘",
    accent: "#cbb27d",
  },
];

export const byId = <T extends { id: string }>(items: T[], id: string) =>
  items.find((item) => item.id === id);

export const storySources = [
  "《26 号宇宙》",
  "《银之网》",
  "《花园神祇》",
  "《杀死全人类》",
  "《分形图》",
  "《核冬元年》",
  "《万众狂欢》",
  "《完美主义》",
];

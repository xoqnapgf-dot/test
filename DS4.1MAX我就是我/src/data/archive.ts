export interface SectionMeta {
  id: string;
  nav: string;
  num: string;
  label: string;
  en: string;
}

export const sections: SectionMeta[] = [
  { id: "prologue", nav: "序章", num: "00", label: "序章", en: "PROLOGUE" },
  { id: "dossier", nav: "条目", num: "01", label: "条目", en: "THE DOSSIER" },
  { id: "names", nav: "名讳", num: "02", label: "名讳", en: "THE UNNAMEABLE" },
  { id: "creation", nav: "创世", num: "03", label: "创世", en: "THE WORD" },
  { id: "powers", nav: "权能", num: "04", label: "权能", en: "THE POWERS" },
  { id: "world", nav: "诸界", num: "05", label: "诸界", en: "THE COSMOS" },
  { id: "pantheon", nav: "谱系", num: "06", label: "谱系", en: "THE EMANATIONS" },
  { id: "scaling", nav: "分级", num: "07", label: "分级", en: "THE SCALE" },
  { id: "erratum", nav: "校勘", num: "08", label: "校勘", en: "FACT-CHECK" },
  { id: "sources", nav: "出处", num: "09", label: "出处", en: "THE SOURCES" },
];

export const site = {
  title: "不可名者档案",
  titleEn: "THE UNNAMEABLE ARCHIVE",
  subject: "I AM THAT I AM",
  subjectZh: "我是那我是",
  edition: "第一版 · 中文整理",
  description:
    "一份关于《World of Darkness》至高存在的 研究型中文档案：从 All Fiction Battles Wiki 的条目出发，逐条翻译、校勘并补全它的名讳、创世、权能、诸界与分级。",
  disclaimer:
    "本站讨论的是一套虚构作品及其同人分级体系中的概念。文中借用了现实宗教的名称与母题，仅为作品研究与翻译，不构成对任何信仰的断言、比较或评判。",
};

export const profile = {
  nameZh: "我是那我是",
  nameAlt: "我是自有永有的",
  epithet: "本质神性",
  epithetEn: "Essential Divinity",
  lead:
    "一个不能被命名的名称。一段不能被定义的“定义”。它并不只是诸神之中最强的那一位；按条目的说法，它是诸神之所以为神的源头。",
  background:
    "I AM THAT I AM（又称“本质神性”）是渗透万有的、不可定义的本质。它超越名称与定义；任何试图赋予它的身份，都只会立刻变成比它更低等的某种事物。在一切不可言说者之中，它居于顶点。它的一个面向——耶和华——是至高造物主；正是其话语，使“万有”从虚空垂死的寂静中被造出。",
  backgroundEn:
    "I AM THAT I AM (also referred to as Essential Divinity) is the indefinable essence that pervades Creation. It transcends names and definitions, with any identity trying to be assigned to it merely becoming something lesser than what it is supposed to be. Its aspect, Jehovah, is the Supreme Creator whose word caused The All to be created out of the dying silence of the Void.",
  origin: "World of Darkness",
  originNote: "经典《黑暗世界》 ·《法师：觉醒》",
  infobox: [
    ["名称", "无（None）"],
    ["别称", "I AM THAT I AM / 本质神性 / 大灵 / 绝对 / 太一 / 万有 / 神"],
    ["起源", "World of Darkness"],
    ["性别", "不适用"],
    ["年龄", "不适用"],
    ["物种", "包罗万有的本质"],
    ["所属", "整个造物"],
    ["阵营", "守序中立"],
    ["状态", "活跃"],
  ],
  stats: [
    ["分级", "Tier 0", "Meta-Ascendent"],
    ["维度性", "不适用", "Inapplicable"],
    ["攻击力", "元升维级", "Meta-Ascendent level"],
    ["速度", "不相关", "Irrelevant"],
    ["举力", "不相关", "Irrelevant"],
    ["耐久", "元升维级", "Meta-Ascendent level"],
    ["耐力", "无限", "Limitless"],
    ["范围", "元升维域", "Meta-Ascendental"],
    ["标准装备", "无", "None"],
    ["智力", "不适用", "Inapplicable"],
    ["弱点", "没有值得注意的弱点", "None notable"],
  ],
  review: {
    label: "优质条目",
    en: "This is a good article!",
    note: "原维基以专门模板标注：格式完备，可作为其它条目的写作范本。",
  },
  record: {
    wins: "—",
    losses: "—",
    inconclusive: "—",
    note: "原条目的“著名胜利／失败／未决”三栏均为空白。这不是资料缺页，而是页面本身的记录状态：该角色没有可归档的对战结果。",
  },
  license: "社区内容按 CC-BY-SA 授权；角色与设定版权归原权利人。",
};

export const quotes = [
  {
    id: "q1",
    en: "I AM, said the Voice, THAT I AM. It spoke not in English, nor Latin nor Hebrew nor Greek. Its logos was supreme – all words, songs and languages that would ever come to be. The Word rang from the Void and raced out from the Heavens, filling the Nothing with All.",
    zh: "“我是那我是。”声音说。\n它不以英语、拉丁语、希伯来语或希腊语言说。它的逻各斯至高无上——那是曾被说出、并将被说出的一切词语、歌与语言。\n道自虚空响起，自诸天奔涌而出，以“万有”填满了“无”。",
    source: "Order of Hermes",
    sourceZh: "赫尔墨斯骑士团",
    tag: "创世之语",
  },
  {
    id: "q2",
    en: "Thou art a part of me. I cannot deny thee now. For as there is pleasure, there must be pain; as there is joy, there must be anguish. Each thing that lives must die, each dead thing must arise again. For I am All, and no thing is outside me.",
    zh: "“你是我的一部分。如今我无法否认你。因为既然有欢愉，就必有痛苦；既然有喜悦，就必有悲恸。\n凡是活着的，都必死去；凡死去的，都必重新升起。因为我是万有，没有任何事物在我之外。”",
    source: "God",
    sourceZh: "神",
    tag: "万有之言",
  },
];

export const editorialLine = "凡是能被命名的，都已经不是它。";

export type NameType = "本源" | "名号" | "面向" | "机制" | "争议";

export interface NameEntry {
  id: string;
  zh: string;
  en: string;
  type: NameType;
  cert: "原文" | "补充" | "社群解释";
  teaser: string;
  body: string;
}

export const nameEntries: NameEntry[] = [
  {
    id: "essential",
    zh: "本质神性",
    en: "Essential Divinity",
    type: "本源",
    cert: "原文",
    teaser: "不可命名的核心；一切名号的来源。",
    body:
      "条目对它的正式说明。它不是一位“名叫 X 的神”，而是先于名称与身份的神性本身。任何试图把它固定为某个名字的动作，都会创造出一个低于它的对象。",
  },
  {
    id: "iam",
    zh: "我是那我是",
    en: "I AM THAT I AM",
    type: "名号",
    cert: "原文",
    teaser: "不是名字的名字；一句话，也是条目自身的标题。",
    body:
      "这句自我宣告在条目中既被用作名称，也被用作定义。它是“不可名”的自指：说出“我是”时，它没有给出任何可被把握的属性。现实中的语源可追溯至《出埃及记》3:14 的希伯来文 אֶהְיֶה אֲשֶׁר אֶהְיֶה（Ehyeh Asher Ehyeh），和合本译作“我是自有永有的”，亦有“我是我所是”“我将是我所将是”等译法。本站保留条目语境，不将现实经文的解释与虚构设定混同。",
  },
  {
    id: "greatspirit",
    zh: "大灵",
    en: "The Great Spirit",
    type: "名号",
    cert: "原文",
    teaser: "被万有仰望时，最接近众生的一种称呼。",
    body:
      "条目的别名之一。它是把不可名者翻译成可亲近之形象的一次尝试，因此属于“名号”，而非它的本体。",
  },
  {
    id: "absolute",
    zh: "绝对",
    en: "The Absolute",
    type: "名号",
    cert: "原文",
    teaser: "没有参照物，也就没有“相对”的位置。",
    body:
      "条目的别名之一。它描述的是不受他物限定、不可再被更大者包含的状态；但在分级体系中，它仍需要被“描述”，这正是悖论所在。",
  },
  {
    id: "theone",
    zh: "太一",
    en: "The One",
    type: "名号",
    cert: "原文",
    teaser: "万有归一的名字；也是“归一”这件事的名字。",
    body:
      "条目与《法师》相关材料中的常见称谓。它与“本质神性”并置，既能指本源，也能被某个传统用来指自己信仰中的至高者。",
  },
  {
    id: "theall",
    zh: "万有",
    en: "The All",
    type: "名号",
    cert: "原文",
    teaser: "“万有之外，没有任何事物。”",
    body:
      "条目的别名之一，也是引文的关键词。它的含义与“太初”（Tellurian，一切现实的总和）高度重叠，但条目没有系统地宣告二者等同；本站保留这一层未定的余地。",
  },
  {
    id: "god",
    zh: "神",
    en: "God",
    type: "名号",
    cert: "原文",
    teaser: "一个最寻常的词，落在最不可能被词所限定的东西上。",
    body:
      "条目把 God 列入别名，又将第二段引文的说话者标为 God。现实宗教中的“神”有无数互不相同、甚至互相排斥的定义；本站只在作品的分类语境中使用这个词，不作现实神学的论断。",
  },
  {
    id: "jehovah",
    zh: "耶和华",
    en: "Jehovah / YHVH",
    type: "面向",
    cert: "原文",
    teaser: "条目明确写出的一个“面向”：至高造物主。",
    body:
      "条目背景写道：“它的一个面向——耶和华——是至高造物主；其话语使万有被造。”因此在这个条目中，耶和华不是它的敌人，也不是另一个更高的存在，而是它被命名后的一个面向。需要留意：YHWH 的学界通行读法一般拟作 Yahweh；“Jehovah”是后世混合元音形成的读法之一，本站保留条目原文，不据此处理任何现实宗教问题。",
  },
  {
    id: "godhead",
    zh: "神格",
    en: "Godhead",
    type: "机制",
    cert: "补充",
    teaser: "为神性安上一张脸、一个性格、一个名字之后，所得的东西。",
    body:
      "《法师》M20 的说明（pp. 487–488）指出：神格是为本质神性赋予面容、人格与名字所得到的存在。它可能以化身的形式出现——一个人类能够与之发生关系的身份，如黑天、圣母、老人等。换言之，一切有名之神都是“它”的一个可被理解的界面，而不是它的全部。本站将其归为“机制”，因为它是解释源条目为何出现众多名号的关键。",
  },
  {
    id: "adversary",
    zh: "对手",
    en: "The Adversary",
    type: "争议",
    cert: "补充",
    teaser: "宇宙性的敌对方；可能是它的另一面，也可能只是它的影子。",
    body:
      "M20 将本质神性、神格与“对手”并列为上位存在的三组术语。对手是宇宙性的对抗者：有人视之为邪恶的敌神，有人视之为反叛的次级造物，也有人视之为本质神性的阴影。原文使用的是“可能”“或”一类措辞；本站不把任何一种解释写成定论。",
  },
  {
    id: "gaia",
    zh: "盖亚",
    en: "Gaia",
    type: "面向",
    cert: "社群解释",
    teaser: "创造的生命本质；在部分社群谱系中位于三相之上。",
    body:
      "这一位置主要来自社群对《狼人》与《法师》材料的整合，而非 AFB 条目的明确说明。确定的是：盖亚在《黑暗世界》中与创造、生命和三相的生成密切相关；不确定的是：她与本质神性之间是否可能被严格谱系化。本站把它放在“被命名者的延伸”，并标注来源等级。",
  },
  {
    id: "triat",
    zh: "三相",
    en: "The Triat",
    type: "面向",
    cert: "社群解释",
    teaser: "荒龙、织者、妖蛆：动力、秩序与衰败。",
    body:
      "三相分别是 Wyld（荒龙／野性，动力）、Weaver（织者／秩序，停滞）与 Wyrm（妖蛆／蛀虫，衰败）。在《法师》的形而上学三一论中，它们对应动力、停滞与熵。每一“相”都被描述为某一类精灵的总和。是否把整个三相视为本质神性的一个神格，社群有争论；条目并未给出正式的谱系表。",
  },
  {
    id: "nous",
    zh: "努斯",
    en: "Nous",
    type: "面向",
    cert: "社群解释",
    teaser: "赫尔墨斯创世神话中的神圣理智：神性通过它塑造万有。",
    body:
      "补全自《Order of Hermes》传统的创世叙述：神同时为男与女、统摄万物，其“努斯”（Nous，理智）从虚空的虚无中造出万有，并以“我是那我是”的道显明自身。条目所引的第一段长诗即属赫尔墨斯传统的语气。由于本站未能直接核读该传统书全文，这一条以“社群转述”标注。",
  },
];

export const creationStages = [
  {
    num: "I",
    title: "虚空",
    en: "The Void",
    kicker: "在一切“是”之前",
    body:
      "虚空不是一件黑色的东西，也不是与“有”相对的另一边。按条目的用法，它是万有被倒出之前的状态：一种垂死的寂静，一种连“无”都尚未被命名的沉默。",
    note: "注意：作品中的 Void／Deep Umbra／Abyss 并非处处同义；社群材料明确区分过创世前的虚空与后来用以分隔上界的深渊。本站不把三者强行合并。",
    source: "条目背景 · 创世引文",
  },
  {
    num: "II",
    title: "道",
    en: "The Word",
    kicker: "逻各斯，先于所有语言",
    body:
      "它不以英语、拉丁语、希伯来语或希腊语言说。它的逻各斯是至高的：所有过去与未来的词、歌与语言，都只是这一“道”的分支。赫尔墨斯传统将这一层写作神的努斯（Nous）——神圣理智——透过它，万有得以被构想与塑造。",
    note: "出处分层：引文属于 AFB 条目的 Order of Hermes 段落；“Nous”的解释来自社群对《Order of Hermes》传统书的转述，非条目正文直接写出。",
    source: "Order of Hermes 创世神话",
  },
  {
    num: "III",
    title: "万有",
    en: "The All",
    kicker: "以“一切”填满“无”",
    body:
      "它的一个面向以话语击碎虚空的空无，让万有倾泻而出。于是有了差别：有欢愉，也有痛苦；有生，也有死。但差别并没有在它之外发生——“我是万有，没有任何事物在我之外。”",
    note: "这正是条目最核心的张力：它既与受造物同在，又是受造物无法命名的那一位。",
    source: "条目背景 · God 引文",
  },
  {
    num: "IV",
    title: "命名",
    en: "The Naming",
    kicker: "名字落下之处，神格生成",
    body:
      "当众生试着用“耶和华”“盖亚”“佛”“圣母”去称呼那不可名者时，被造出的并不是本源本身，而是一个有面容、有边界的神格。命名不是亵渎，而是有限的意识与无限相遇时，唯一可能的方式。",
    note: "这一段综合 M20 pp. 487–488 的“本质神性／神格／对手”说明，并加入本站的编辑性叙述；不是条目原文。",
    source: "M20 · 神格机制",
  },
];

export interface CosmologyNode {
  id: string;
  zh: string;
  en: string;
  short: string;
  body: string;
  source: string;
  angle: number;
  radius: number;
  ring: number;
}

export const cosmologyNodes: CosmologyNode[] = [
  {
    id: "earth",
    zh: "尘世",
    en: "Earth",
    short: "沉睡者的世界",
    body:
      "普通人所经验、所相信的物质世界，也是织锦被共识收紧后最稳定的一层。对法师而言，它不是宇宙的全部，而是宇宙最狭窄的入口。",
    source: "AFB · World of Darkness；M20 世界观",
    angle: 0,
    radius: 0,
    ring: 0,
  },
  {
    id: "penumbra",
    zh: "影界",
    en: "Penumbra",
    short: "贴着现实的灵性倒影",
    body:
      "越过帷幕后，最先抵达的灵性层。它映照物质世界，却显现为现实“理应如此”的样子。重要建筑、老树与地貌在这里都有对应之物，但你看不见尘世本身。",
    source: "White Wolf Wiki · Umbra；Mage 宇宙论",
    angle: -90,
    radius: 0.18,
    ring: 1,
  },
  {
    id: "gauntlet",
    zh: "帷幕",
    en: "The Gauntlet",
    short: "两界之间会呼吸的皮膜",
    body:
      "分隔物质世界与灵性世界的屏障。它在原野或墓地较薄，在实验室与商场较厚；不是单一的一堵墙，而是隐约叠合的多重界线。幽灵称它为“裹布”，鬼人称之为“墙”。",
    source: "White Wolf Wiki · Umbra；M20",
    angle: -25,
    radius: 0.27,
    ring: 2,
  },
  {
    id: "near",
    zh: "近幽界",
    en: "The Near Umbra",
    short: "思想、精魂与死亡的近岸",
    body:
      "帷幕之外，地平线之内的幽界总称：高幽界（星界／心智层，概念在此有形）、中幽界、低幽界与近宇宙。它不是“死后的世界”这么简单，而是现实所有未被固定的可能性的近海。",
    source: "White Wolf Wiki · Umbra；Mage 宇宙论",
    angle: -150,
    radius: 0.33,
    ring: 3,
  },
  {
    id: "horizon",
    zh: "地平线",
    en: "The Horizon",
    short: "近界与深空的膜",
    body:
      "近幽界与深幽界之间的边界。不同于幕布，它更像一层无法轻易划开的薄膜；越过它，需要“锚头”一类的入口。原野尽头与太空的某些边界在这里有各自的对应。",
    source: "White Wolf Wiki · Umbra；Umbra: The Velvet Shadow",
    angle: 20,
    radius: 0.39,
    ring: 4,
  },
  {
    id: "shards",
    zh: "碎域",
    en: "Shard & Shade Realms",
    short: "九种纯粹法则的所在",
    body:
      "与太阳系诸行星及九域（Sphere）对应的极端领域。碎域由单一法则构成，几乎无法居住；靠近地平线的影域是其可被勉强进入的稀释版本。它们是理解宇宙分级时最具象、也最容易过拟合的一层。",
    source: "White Wolf Wiki · Umbra；M20",
    angle: 152,
    radius: 0.40,
    ring: 4,
  },
  {
    id: "deep",
    zh: "深幽界",
    en: "The Deep Umbra",
    short: "概念之外，星与星之间",
    body:
      "越过远方地平线后的无限深处。技术官僚称之为“深宇宙”，常人眼中只是外太空；但在灵性侧，那里充满与人类完全异质的造物、法则和力。人的心智对它的阴影与实质几乎没有影响力。",
    source: "Umbra: The Velvet Shadow；AFB 宇宙论博客",
    angle: -58,
    radius: 0.46,
    ring: 5,
  },
];

export const cosmosNotes = [
  {
    zh: "太初",
    en: "Tellurian",
    body:
      "一切现实的总和：物质的、灵性的，以及所有可能的变体。若说“宇宙”只是物理意义上的那部分，那么太初就是“大写的一切”。",
    source: "Mage: The Ascension（1996）；M20",
  },
  {
    zh: "织锦",
    en: "Tapestry",
    body:
      "现实被赋予形式之后的样子。它是太初的界面，而非另一个更真实的世界；所有已经成形之物、历史、想象与延伸，都可被看作织锦上的图案。",
    source: "M20；AFB 宇宙论博客",
  },
  {
    zh: "元质",
    en: "Quintessence",
    body:
      "现实的原材料，字面意义为“第五元素”。它既非纯粹物理，也非纯粹以太，不能被真正分割或储存；万物由它织成，最终也回到它。",
    source: "White Wolf Wiki · Quintessence；Mage 宇宙论",
  },
  {
    zh: "共识",
    en: "Consensus",
    body:
      "大多数沉睡者共同相信的现实版本。它并不“虚假”，只是把无限收紧成了一套可以被日常生活的规则。法师的悖谬，正是与这套共识冲突时现实的回弹。",
    source: "Mage: The Ascension；M20",
  },
];

export const sphereInfo = [
  {
    idx: "I",
    zh: "空间",
    en: "Correspondence",
    line: "万点相连；距离是一种可以商量的错觉。",
    detail: "连接、方位、传送、门径与隔离。高阶用法被称为“共位”：同时出现在多个位置。",
    triad: "动力",
  },
  {
    idx: "II",
    zh: "熵",
    en: "Entropy",
    line: "万物终将让位；衰败与机运是同一条曲线。",
    detail: "概率、命运、秩序、衰亡与死亡，以及对虚空（遗忘）的触碰。",
    triad: "原初",
  },
  {
    idx: "III",
    zh: "力场",
    en: "Forces",
    line: "火、风、雷、重与光：宇宙最小的固执。",
    detail: "元素与能量、热、光、声音、重力、动量与物理法则本身。",
    triad: "模式",
  },
  {
    idx: "IV",
    zh: "生命",
    en: "Life",
    line: "活着的形，是会自己改写自己的形。",
    detail: "生物模式、健康、变形、年龄、进化与身体的自我改造。",
    triad: "模式",
  },
  {
    idx: "V",
    zh: "物质",
    en: "Matter",
    line: "无生命的质料，记着它被如何对待。",
    detail: "物质的结构、状态、密度与转化；解构与重组皆在此。",
    triad: "模式",
  },
  {
    idx: "VI",
    zh: "心灵",
    en: "Mind",
    line: "意识不是大脑的附属；它是可被进入的空间。",
    detail: "思想、记忆、情绪、感知、梦境、幻觉与心灵通讯。",
    triad: "动力",
  },
  {
    idx: "VII",
    zh: "元质",
    en: "Prime",
    line: "在形状之前，先有让形状得以出现的火。",
    detail: "元质、造物、附魔、悖谬、反制魔法，以及“从无到有”的必要条件。",
    triad: "原初",
  },
  {
    idx: "VIII",
    zh: "精魂",
    en: "Spirit",
    line: "彼界并非另一个地方，而是同一现实的另一面。",
    detail: "灵、幽界、帷幕、虚体、召唤、死灵术与灵魂的归属。",
    triad: "原初",
  },
  {
    idx: "IX",
    zh: "时间",
    en: "Time",
    line: "过去与未来不是消失的地方，而是可以抵达的岸。",
    detail: "时序、减速与加速、时间停止、时间门、因果与非因果。",
    triad: "动力",
  },
];

export const hierarchy = [
  {
    level: "—",
    title: "本质神性",
    en: "Essential Divinity",
    note: "不可被分级所容纳的“分级之顶”。",
    strength: 0,
  },
  {
    level: "I",
    title: "神格与化身",
    en: "Godheads / Avatars",
    note: "为神性赋名之后生成的可理解位格。",
    strength: 1,
  },
  {
    level: "II",
    title: "盖亚与三相",
    en: "Gaia & the Triat",
    note: "社群谱系所整理出的创造结构与宇宙原则。",
    strength: 2,
  },
  {
    level: "III",
    title: "星灵与众灵",
    en: "Celestines & Spirits",
    note: "有明确位格与职能的强大灵性存在。",
    strength: 3,
  },
  {
    level: "IV",
    title: "觉醒者与凡世",
    en: "The Awakened & the Fallen",
    note: "法师、狼人、吸血鬼，以及沉睡的人类。",
    strength: 4,
  },
];

export interface PantheonCard {
  id: string;
  zh: string;
  en: string;
  kind: "本源" | "机制" | "面向" | "结构" | "争议";
  relation: string;
  body: string;
  source: string;
  cert: "原文" | "原文延伸" | "社群解释" | "本站判断";
  mark: string;
}

export const pantheonCards: PantheonCard[] = [
  {
    id: "divinity",
    zh: "本质神性",
    en: "Essential Divinity",
    kind: "本源",
    relation: "不可命名的根",
    body:
      "一切名号的来源。它不是谱系中的第一个节点，而是让“节点”与“连线”得以成立的那一层。任何把它放进树状图的尝试，本身都是一种降格。",
    source: "AFB 条目；M20 pp. 487–488",
    cert: "原文",
    mark: "壹",
  },
  {
    id: "nous",
    zh: "努斯",
    en: "Nous",
    kind: "机制",
    relation: "从不可说，到可说",
    body:
      "赫尔墨斯创世神话中的神圣理智。它从虚空的空无中构想并塑造万有，是“本质”向“结构”过渡的中间层；也是传统内部的一种解释，而非全作品共有的教义。",
    source: "Order of Hermes 传统书；社群转述",
    cert: "社群解释",
    mark: "贰",
  },
  {
    id: "godheads",
    zh: "神格",
    en: "Godheads",
    kind: "机制",
    relation: "名字所造成的下一代",
    body:
      "为神性安上面容、人格和名字之后所得的存在。它们可以是耶和华、盖亚、陀罗、圣母、宙斯、伊南娜……在不同传统眼中，这个名单完全不同。神格是真实的，但它不是本源的全部。",
    source: "M20 pp. 487–488",
    cert: "原文延伸",
    mark: "叁",
  },
  {
    id: "jehovah",
    zh: "耶和华",
    en: "Jehovah",
    kind: "面向",
    relation: "条目明确点名的面向",
    body:
      "“它的一个面向，耶和华，是至高造物主；其话语使万有自虚空垂死的寂静中被造。”在本档案中，这是唯一被条目正文直接指认为“它的面向”的名字。",
    source: "AFB 条目背景",
    cert: "原文",
    mark: "肆",
  },
  {
    id: "gaia",
    zh: "盖亚",
    en: "Gaia",
    kind: "结构",
    relation: "创造的生命本质",
    body:
      "《狼人》传统中与地球、生命和创造相系的至高母性存在；部分社群材料称她高于三相。AFB 条目本身没有列出她与本质神性的直接关系，因此本站将她放在“结构性的高位存在”，而非直接节点。",
    source: "White Wolf 材料；社群整理",
    cert: "社群解释",
    mark: "伍",
  },
  {
    id: "triat",
    zh: "三相",
    en: "The Triat",
    kind: "结构",
    relation: "宇宙原则的三重奏",
    body:
      "荒龙（动力）、织者（停滞）、妖蛆（衰败）。三相既是三股宇宙力量，也是各自所属精灵的总和。它们并非三个“神”，而是让存在得以成立的三重张力。",
    source: "Book of the Wyrm；M20 三一论",
    cert: "社群解释",
    mark: "陆",
  },
  {
    id: "adversary",
    zh: "对手",
    en: "The Adversary",
    kind: "争议",
    relation: "它之侧，或它之影？",
    body:
      "宇宙性的敌对方。M20 同时留下三种解释：邪恶的敌神、反叛的次级造物、或本质神性的阴影。它是否属于“它的一个面向”，原文没有裁定。本站保留问号，也提醒读者：不要用“善／恶”二元把不可名者装进一个道德寓言。",
    source: "M20 pp. 487–488",
    cert: "原文",
    mark: "柒",
  },
  {
    id: "all",
    zh: "万有",
    en: "The All",
    kind: "本源",
    relation: "它倾泻而出的结果",
    body:
      "一切被造物、被想象物、以及尚未被想象之物的总和。条目将它描述为自虚空流出的“一切”。它和“太初”在含义上高度重叠，但条目没有正式地将两者等同；这里保留两人并置的位置。",
    source: "AFB 条目背景；God 引文",
    cert: "本站判断",
    mark: "捌",
  },
];

export const tierRows = [
  {
    key: "11",
    label: "Tier 11",
    name: "低维",
    en: "Lower-Dimensional",
    line: "点、线与面。",
    detail:
      "11-C 点级：0 维角色，或性质上更低的存在；11-B 线级：1 维；11-A 面级：2 维。它们不是“更弱的生物”，而是存在维度的数量更少。",
  },
  {
    key: "10",
    label: "Tier 10",
    name: "常规",
    en: "Regular",
    line: "普通人、动物与受限的肉体。",
    detail: "10-C 低于常人；10-B 常人；10-A 运动员。分级关注破坏与影响范围，而不是健康、技巧或道德。",
  },
  {
    key: "9",
    label: "Tier 9",
    name: "超常",
    en: "Superhuman",
    line: "从街头到小型建筑。",
    detail: "9-C 街头级：巅峰人类到低阶超人类；9-B 墙级：可破坏一堵墙；9-A 小型建筑级。",
  },
  {
    key: "8",
    label: "Tier 8",
    name: "城域",
    en: "Urban",
    line: "建筑、街区与城市肌理。",
    detail: "8-C 建筑级；高位 8-C 大型建筑级；8-B 城市街区级；8-A 多街区级。",
  },
  {
    key: "7",
    label: "Tier 7",
    name: "核级",
    en: "Nuclear",
    line: "从村镇到山脉。",
    detail: "7-C 城镇级；7-B 城市级；7-A 山脉级，以及其间的低／高位变体。",
  },
  {
    key: "6",
    label: "Tier 6",
    name: "构造",
    en: "Tectonic",
    line: "岛屿、国家与大陆。",
    detail: "6-C 岛屿级；6-B 国家；6-A 大陆；高位可达多个大陆。",
  },
  {
    key: "5",
    label: "Tier 5",
    name: "行星",
    en: "Planetary",
    line: "卫星、行星与巨行星。",
    detail: "5-C 卫星级；低 5-B 小行星级；5-A 巨行星级。",
  },
  {
    key: "4",
    label: "Tier 4",
    name: "恒星",
    en: "Stellar",
    line: "从矮星到整个恒星系统。",
    detail: "低 4-C 矮星级；4-C 恒星；高 4-C 大恒星；4-B 太阳系；4-A 多个太阳系。",
  },
  {
    key: "3",
    label: "Tier 3",
    name: "宇宙",
    en: "Cosmic",
    line: "星系，以及可观测宇宙的尺度。",
    detail: "3-C 星系；3-B 宇宙；高 3-B 高阶宇宙；3-A 四维时空连续统（单一宇宙）。",
  },
  {
    key: "2",
    label: "Tier 2",
    name: "多重宇宙",
    en: "Multiversal",
    line: "有限或无限个时空连续统。",
    detail: "2-C 低多重宇宙；2-B 多重宇宙；2-A 高阶多重宇宙。分级在此处的困难在于：跨越宇宙的“距离”无法被日常空间直观说明。",
  },
  {
    key: "1",
    label: "Tier 1",
    name: "外维",
    en: "Extradimensional",
    line: "从更高维，到一切维度的外部。",
    detail:
      "1-C 巨宇宙：5 至 11 维；1-B 超宇宙：12 维以上，高 1-B 为无限维；1-A 升维级：不受任何维度限制，维度框架本身不适用于它；高 1-A：超越并矮化一切 1-A 的延伸，包括无穷延伸。正是这个层级，为 Tier 0 提供了参照。",
  },
  {
    key: "0",
    label: "Tier 0",
    name: "元升维",
    en: "Meta-Ascendental",
    line: "逻辑可能世界的空间之创造者／影响者。",
    detail:
      "AFB 的定义：能以显著方式影响、创造或摧毁一个包含“一切在阿勒忒斯模态下逻辑可能的世界”的逻辑空间。它必须被证据表明至少包含一个高 1-A 层级的世界；其“可能性”必须关于形式系统与逻辑系统，而不只是量子多世界。这个层级没有上限，可以延伸到至少一个或任意多数量的非经典逻辑模态世界。原文明确注明：仅凭“全能”一词，永远不足以取得 Tier 0。",
  },
];

export const scaleStats = [
  ["攻击力", "Meta-Ascendent level", "元升维级"],
  ["速度", "Irrelevant", "不相关"],
  ["举力", "Irrelevant", "不相关"],
  ["耐久", "Meta-Ascendent level", "元升维级"],
  ["耐力", "Limitless", "无限"],
  ["范围", "Meta-Ascendental", "元升维域"],
  ["装备", "None", "无"],
  ["智力", "Inapplicable", "不适用"],
  ["弱点", "None notable", "没有值得注意的弱点"],
];

export const relatedEntries = [
  {
    title: "Tiering System",
    zh: "分级系统",
    wiki: "All Fiction Battles Wiki",
    note: "本页所引的 Tier 0 定义出处；该页注明分级体系的大部分内容借鉴自 VS Battles Wiki，但 AFB 自己的最高级名为 Meta-Ascendental。",
    href: "https://all-fiction-battles.fandom.com/wiki/Tiering_System",
  },
  {
    title: "World of Darkness",
    zh: "黑暗世界",
    wiki: "All Fiction Battles Wiki",
    note: "条目所属的作品宇宙：自 1991 年起的桌面角色扮演游戏系列，后分为经典版与《黑暗编年史》。",
    href: "https://all-fiction-battles.fandom.com/wiki/World_of_Darkness",
  },
  {
    title: "The Essential Divinity",
    zh: "本质神性",
    wiki: "VS Battles Wiki",
    note: "同一概念在另一套分级社群中的版本。其形象与分级用语和 AFB 不完全相同；不可把两站的数据混为一份官方档案。",
    href: "https://vsbattles.fandom.com/wiki/The_Essential_Divinity",
  },
  {
    title: "The Presence",
    zh: "The Presence",
    wiki: "All Fiction Battles Wiki",
    note: "PDF 末尾的相关条目之一。它提醒我们：Tier 0 是跨作品比较体系中的一个位置，不是某一部作品内部的排名。",
    href: "https://all-fiction-battles.fandom.com/wiki/The_Presence",
  },
  {
    title: "Azathoth",
    zh: "阿撒托斯",
    wiki: "VS Battles Wiki",
    note: "PDF 末尾的另一相关条目。克苏鲁神话中的盲目痴愚之神，常在这一类分级里与最高位存在并置讨论。",
    href: "https://vsbattles.fandom.com/wiki/Azathoth_(Cthulhu_Mythos)",
  },
  {
    title: "Akuto Sai",
    zh: "纱伊阿九斗",
    wiki: "VS Battles Wiki",
    note: "PDF 末尾的相关条目之一。被收录为高 Tier 的轻小说角色。此处仅作索引，不比较作品优劣。",
    href: "https://vsbattles.fandom.com/wiki/Akuto_Sai",
  },
];

export const debatedItems = [
  {
    id: "source",
    status: "已核实",
    title: "PDF 只是网页存档，不是原著",
    body:
      "所给 PDF 共 35 页，是 All Fiction Battles Wiki 条目页的浏览器打印／存档，含有 Fandom 广告、推荐位与页脚。我们把它与线上 MediaWiki 原文交叉读取：页内文字用 PDF 抽取，缺失或粘连处以 API 源文校正。",
    evidence: "35 页 PDF · MediaWiki API（pageid 14464）",
  },
  {
    id: "tier",
    status: "社群口径",
    title: "AFB 的 Tier 0 不叫 Boundless",
    body:
      "AFB 的最高级写作 Meta-Ascendental（元升维），要求涉及“阿勒忒斯模态下一切逻辑可能世界”的逻辑空间。VS Battles Wiki 的 Tier 0 则写作 Boundless。两套体系并非同一份标准；本页只引用 AFB 的说法，并在“分级”中明确区分。",
    evidence: "AFB Tiering System 原文；VS Battles Wiki Tiering System",
  },
  {
    id: "omni",
    status: "待解",
    title: "“全知”与“智力不适用”的张力",
    body:
      "条目的能力表列有 Omniscience，统计栏却写 Intelligence: Inapplicable。原文没有解释。较为克制的读法是：前者描述其在设定中的地位，后者表示“游戏数值无法度量”。但这是本站的推测，不应被当作条目原文的意思。",
    evidence: "AFB 条目 · Powers and Stats",
  },
  {
    id: "mage",
    status: "本站观察",
    title: "能力表实际上是“大法师能力表”",
    body:
      "Magick 段中大量句子以“The mage can…”开头，逐条列举空间、熵、心灵等九域的大师级效果。可见该条目把《法师》的九域与 Archmage 能力整合进了一个至高存在的展示页。这不是把法师等同于本存在；而是维基“能力索引”写法的一次极端聚合。",
    evidence: "Magick 段英文原文；九域对应关系",
  },
  {
    id: "names",
    status: "原著口径",
    title: "“耶和华”与“神”在条目中既是面向又是别名",
    body:
      "背景明确说耶和华是它的一个面向；别名表却把 God 与它并列。M20 则提供更细的机制：名号会让神性变成神格。条目自身在“同一”与“面向”之间的滑动，是这类形而上学文本常见的张力，我们保留而不强行统一。",
    evidence: "AFB 条目 Infobox / Background；M20 pp. 487–488",
  },
  {
    id: "adversary",
    status: "待解",
    title: "“对手”是不是它的一部分？",
    body:
      "M20 用“可能”描述对手与本质神性的关系：另一个面向、反叛的造物、或它的阴影。不同后续材料与玩家社群各有解释。任何单一答案都会过度确定原文。",
    evidence: "M20 pp. 487–488；社群讨论",
  },
  {
    id: "integrity",
    status: "已核实",
    title: "重复、截断与广告的清理",
    body:
      "原条目魔法页中 Pocket Reality Manipulation 出现两次；末尾另有“and many more.”的总结性注记；PDF 抽取时，广告文字曾嵌进 Acausality 等段落。我们保留重复项的可检索性，剔除广告，并用线上原文修复被截断的句子。",
    evidence: "PDF 抽取；AFB 原 wikitext",
  },
  {
    id: "limits",
    status: "未能验证",
    title: "我们能确认的边界",
    body:
      "我们没有逐页核读受版权保护的《法师》M20 全书，只能通过公开引文与二手整理核对它在 pp. 487–488 的论述；无法为所有截图的原始上下文背书；也没有官方的中文术语表。文中编译者补充的内容，均以“补注”“社群解释”或“本站观察”标出。",
    evidence: "方法与限制声明",
  },
  {
    id: "real",
    status: "边界声明",
    title: "现实名称，虚构宇宙",
    body:
      "本条目大量借用亚伯拉罕诸教、赫尔墨斯主义、印度教等传统的词汇。这是《黑暗世界》的创作方法，不代表对这些传统的事实主张。本档案对中国读者的阅读建议是：把“神学”当作世界构建的一部分，而不要把它读成对现实的裁决。",
    evidence: "站点声明；作品类型说明",
  },
];

export const sources = [
  {
    n: "01",
    title: "提供的 PDF 存档",
    type: "指定材料",
    body: "共 35 页，标题《I AM THAT I AM | All Fiction Battles Wiki | Fandom》。含信息框、三段引文、三页权能列表与 Fandom 页脚。",
    href: "",
  },
  {
    n: "02",
    title: "I AM THAT I AM · AFB Wiki",
    type: "原始条目",
    body: "通过 Fandom MediaWiki API 读取的线上原文（pageid 14464），用于校正 PDF 的断行、连字与广告插入。",
    href: "https://all-fiction-battles.fandom.com/wiki/I_AM_THAT_I_AM",
  },
  {
    n: "03",
    title: "Tiering System · AFB Wiki",
    type: "分级定义",
    body: "本页 Tier 0 = Meta-Ascendental 的直接出处；该页同时注明：分级系统的大部分内容借鉴自 VS Battles Wiki。",
    href: "https://all-fiction-battles.fandom.com/wiki/Tiering_System",
  },
  {
    n: "04",
    title: "World of Darkness · AFB Wiki",
    type: "作品背景",
    body: "《黑暗世界》系列的简述：Mark Rein-Hagen 与 White Wolf Publishing；1991 年起的多部桌面角色扮演游戏，以及 2004 年的重启线《黑暗编年史》。",
    href: "https://all-fiction-battles.fandom.com/wiki/World_of_Darkness",
  },
  {
    n: "05",
    title: "Mage: The Ascension 20th Anniversary Edition",
    type: "原著规则书",
    body: "pp. 487–488 关于 Essential Divinity / Godhead / The Adversary 的段落；以及九域与三项形而上三一（动力／模式／原初）的概念框架。本站通过公开引文与多个二手页面交叉核对页码与措辞，未直接复制全书。",
    href: "",
  },
  {
    n: "06",
    title: "White Wolf Wiki：Umbra / Mage / Quintessence / Sphere",
    type: "设定参考",
    body: "用于交叉核对帷幕、影界、幽界、地平线、碎域与元质的设定概要。请留意：不同版本与产品线的用语存在差异。",
    href: "https://whitewolf.fandom.com/wiki/Umbra",
  },
  {
    n: "07",
    title: "World of Darkness Cosmology & Terminology",
    type: "社群整理",
    body: "Oblivion Of The Endless 的社群宇宙论博客；帮助定位太初、织锦、盖亚、三相与本质神性在分级社群中的位置。社群解释不等于官方原文。",
    href: "https://all-fiction-battles.fandom.com/wiki/User_blog:Oblivion_Of_The_Endless/World_of_Darkness_-_Cosmology_%26_Terminology",
  },
  {
    n: "08",
    title: "File:Jehovah.jpg · AFB Wiki",
    type: "图像来源",
    body: "“条目”部分出现的图像原作，原文件 2048 × 2048。本站仅作资料性展示，未用于商业用途；图像版权归原作者与 Fandom 平台，依其条款引用。",
    href: "https://all-fiction-battles.fandom.com/wiki/File:Jehovah.jpg",
  },
  {
    n: "09",
    title: "本站生成的两幅意象图",
    type: "编辑视觉",
    body: "“创世”与“出处”旁的图版是为本档案生成的编辑性视觉，用来表现虚空、光与抄本的气质；它们不是原作插图，也不应被引用为设定证据。",
    href: "",
  },
];

export const glossary = [
  ["本质神性", "Essential Divinity", "不可命名的核心；一切神格与名号的来源。"],
  ["神格", "Godhead", "为神性赋予面容、人格与名字后产生的次级存在。"],
  ["对手", "The Adversary", "宇宙性的对抗者；可能与神性同源，也可能只是它的阴影。"],
  ["太初", "Tellurian", "一切现实的总和，物质与灵性皆包含在内。"],
  ["织锦", "Tapestry", "现实被赋予形式之后的界面；一切有形之物都在其上。"],
  ["元质", "Quintessence", "现实的原料与魔力之本；法则上的“第五元素”。"],
  ["帷幕", "Gauntlet", "物质世界与灵性世界之间的屏障。"],
  ["影界", "Penumbra", "紧贴物质世界的灵性倒影。"],
  ["九域", "Nine Spheres", "法师用来理解并改写现实的九种法则领域。"],
  ["模式", "Pattern", "事物的恒常形式，接近柏拉图式的理念。"],
  ["悖谬", "Paradox", "魔法与共识冲突时，现实回敬给法师的反噬。"],
  ["碎域", "Shard Realm", "由单一法则构成的极端幽界领域。"],
];

export const referencesForHero = ["35 页原始 PDF", "线上条目校读", "202 项权能核对", "9 篇补充资料"];

export const readings = [
  { label: "长读", value: "约 32 分钟" },
  { label: "版本", value: "v1.0 · 2026" },
  { label: "卷宗", value: "AFB / WoD / M20" },
];

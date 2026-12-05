import coreImg from "../assets/images/core.webp";
import cosmosImg from "../assets/images/cosmos.webp";
import geometryImg from "../assets/images/geometry.webp";
import dreamImg from "../assets/images/dream.webp";
import archiveImg from "../assets/images/archive.webp";
import abyssImg from "../assets/images/abyss.webp";
import throneImg from "../assets/images/throne.webp";
import nexusImg from "../assets/images/nexus.webp";
import voidImg from "../assets/images/void.webp";
import stairImg from "../assets/images/stair.webp";

export const images = {
  core: coreImg,
  cosmos: cosmosImg,
  geometry: geometryImg,
  dream: dreamImg,
  archive: archiveImg,
  abyss: abyssImg,
  throne: throneImg,
  nexus: nexusImg,
  void: voidImg,
  stair: stairImg,
};

export type Category = "阶段" | "结构" | "存在" | "要素" | "终末" | "元叙事";

export type Chapter = "序章" | "第一部分" | "第一部分 · 门后" | "第二部分" | "要素层" | "终末";

export interface MapPlacement {
  tier: number;
  angle: number;
  glyph: "ring" | "cube" | "spire" | "eye" | "wave" | "question";
}

export interface WorldEntry {
  id: string;
  name: string;
  latin: string;
  category: Category;
  chapter: Chapter;
  order: number;
  summary: string;
  quote: string;
  editorial: string[];
  tags: string[];
  cover?: keyof typeof images;
  related: string[];
  map?: MapPlacement;
  featured?: boolean;
}

export const source = {
  title: "旧神盒世界",
  url: "https://github.com/zhishixuebao2026/testonly/blob/main/%E6%97%A7%E7%A5%9E%E7%9B%92%E4%B8%96%E7%95%8C.txt",
  charCount: 55933,
  byteCount: 166150,
  lineCount: 61,
  authorLine: "作者未在本文件中署名；文首署「引路人（致全体读者）」。",
};

export const entries: WorldEntry[] = [
  {
    id: "s01",
    name: "第一阶段 · 嵌套宇宙",
    latin: "The Nested Cosmos",
    category: "阶段",
    chapter: "第一部分",
    order: 1,
    summary:
      "从基本单位到星系、星系团与宇宙网，再到携带无限空间的宇宙。微观的一个点里压缩着宏观的多元宇宙，最初的循环由此开始。",
    quote:
      "无限个宇宙组成多元宇宙，多元宇宙里的基本粒子上和空间中的每一个点都包含了多元宇宙，那些多元宇宙中的每一个小点中也压缩了多元宇宙……无限循环。",
    editorial: [
      "原文把「无限」第一次写成了一个闭环：宇宙不是被无限地向上堆叠，而是同时在每一个尺度里重复自身。这里的关键不是数量，而是尺度之间的自相似。",
      "本档案将第一阶段放在层图的最低台座。顺序只表示原文叙述的先后，不表示可计算的力量排序。",
    ],
    tags: ["多元宇宙", "无限循环", "基本单位", "口袋宇宙"],
    cover: "cosmos",
    related: ["s02", "s03", "x02"],
    map: { tier: 0, angle: 210, glyph: "ring" },
    featured: true,
  },
  {
    id: "s02",
    name: "第二阶段 · 维度多元",
    latin: "The Dimensional Multiverse",
    category: "阶段",
    chapter: "第一部分",
    order: 2,
    summary:
      "一维到无限维的多元宇宙，以及超越普通无限维度的「终极维度组合」。维度增加一条坐标轴，规模却不一定随之质变。",
    quote:
      "一个三维多元宇宙可以由上到下分成无数层，每一层中都有无数行的宇宙，每一行中都有无数个宇宙（无限的三次方个宇宙）……",
    editorial: [
      "原文对「加维度」保持着一种克制的态度：多一条坐标轴只是多一种排布，真正被强调的，是超越普通无限维之后整体尺度的改变。",
      "这里的维度不是物理学命题，而是设定中的尺度构造。",
    ],
    tags: ["无限维度", "终极维度组合", "坐标轴"],
    cover: "geometry",
    related: ["s01", "s03", "s08"],
    map: { tier: 0, angle: 285, glyph: "cube" },
  },
  {
    id: "s03",
    name: "第三阶段 · 无限盒子",
    latin: "The Infinite Box",
    category: "阶段",
    chapter: "第一部分",
    order: 3,
    summary:
      "终极维度组合层层相嵌，气泡之中又有气泡。盒子之外还有盒子，一阶之上还有无限阶；原文把这种没有顶层的循环称作「无限盒子」。",
    quote:
      "无数的气泡构成了一个能量领域，这个能量领域只是另一个能量领域的气泡，另一个能量领域又被压缩成一个领域里的气泡……又是一个循环。",
    editorial: [
      "「无限盒子」并非一个可以数完的容器：它没有顶层，只有底层，想离开只能跳出当前循环。它后来成为整篇文本反复使用的结构母题。",
      "本条目中的「阶」是原文自己的层级记号，并不对应任何数学上的基数。",
    ],
    tags: ["无限盒子", "无限阶盒子", "气泡", "循环"],
    cover: "void",
    related: ["s02", "s04", "x02"],
    map: { tier: 0, angle: 15, glyph: "cube" },
    featured: true,
  },
  {
    id: "s04",
    name: "第四阶段 · 算术、φ 与实无穷",
    latin: "Arithmetic, φ and the Absolute Infinite",
    category: "阶段",
    chapter: "第一部分",
    order: 4,
    summary:
      "从 N↑N、康威链式箭号到 φ(φ(…))，再到实无穷与连环宇宙。原文在此大量调用数学记号和数学之外的「运算方式」。",
    quote:
      "到了这一层次，每一个级别的循环都包含了更低一级别循环的一切性质以及无数更强大的性质，以低等循环的结构为基础无限扩展也无法达到高等循环的程度。",
    editorial: [
      "φ 是原作为了继续攀升而引入的自造记号，不等同于数学中的欧拉函数 φ。文中也明确说，↑ 与 → 只是较低级的两种方式，无法跨越到阿列夫数与大基数的领域。",
      "本档案不把原文记号换算成任何真实的序数或基数比较；那会越过文本本身的可核对范围。",
    ],
    tags: ["φ", "实无穷", "连环宇宙", "大基数"],
    cover: "geometry",
    related: ["s03", "s05", "e02"],
    map: { tier: 0, angle: 100, glyph: "spire" },
  },
  {
    id: "s05",
    name: "第五阶段 · 世界集合体",
    latin: "The Collective of Worlds",
    category: "阶段",
    chapter: "第一部分",
    order: 5,
    summary:
      "连环宇宙中的每一个事物、每一丝意识、每一个瞬间都在创造无穷的连环宇宙。扩张本身再扩张，最后聚成「世界集合体」。",
    quote: "这个世界集合体被一个更大的世界集合体所包含……",
    editorial: [
      "这一阶段首次把「创造者」也放进了被创造的结构里：新生的连环宇宙继续创造连环宇宙，膨胀本身也在膨胀。",
      "原文用「终极虚无」来比较不同世界集合体之间的落差。这里是修辞性的尺度表达，不是可计算的数量。",
    ],
    tags: ["世界集合体", "自我创造", "瞬间", "终极虚无"],
    cover: "cosmos",
    related: ["s04", "s06", "s11"],
    map: { tier: 1, angle: 195, glyph: "ring" },
  },
  {
    id: "s06",
    name: "第六阶段 · 折叠现实与超级机器",
    latin: "Folded Realities and the Machines",
    category: "阶段",
    chapter: "第一部分",
    order: 6,
    summary:
      "无限空间容器里装着所有世界集合体。机器在一瞬间分析其中全部信息；第二个机器、第三个机器……速度的升级仍追不上现实的层级。",
    quote:
      "假设存在着一个机器，它可以在一瞬间之内分析出无限容器内所有世界里的所有构成单位的一切信息，在第二个瞬间之内分析完比第一个容器里的粒子总数更多的容器中的所有信息",
    editorial: [
      "「算不尽」是这一段的核心：不是机器不够快，而是它试图分析的对象在层级上不断扩大。分析速度的自我升级也被放入了同一个无限过程。",
      "原文由此过渡到「无限折叠现实」。",
    ],
    tags: ["无限空间容器", "超级机器", "分析速度", "折叠现实"],
    cover: "archive",
    related: ["s05", "s07", "e04"],
    map: { tier: 1, angle: 275, glyph: "cube" },
  },
  {
    id: "s07",
    name: "第七阶段 · 超位面空间",
    latin: "Superplanar Space",
    category: "阶段",
    chapter: "第一部分",
    order: 7,
    summary:
      "前六阶段只是超位面空间最低级的一类世界。学科、无穷与世界层级彼此构造；世界在每一个瞬间都向上跳跃，却仍填不满更高的级别。",
    quote:
      "每一级与前一级之间复杂程度的差距比前六个阶段中任意两个阶段之间的差距更大。",
    editorial: [
      "这里出现了「学科」作为尺度：数学、哲学等等不再是外部描述工具，而被写进世界内部，成为可以继续分层的构造材料。",
      "原文同时强调，处在世界内部的生灵无法察觉自身正在跳跃，因为周围的世界也在同时上升。",
    ],
    tags: ["超位面空间", "学科", "层级跳跃", "自下而上"],
    cover: "geometry",
    related: ["s06", "s08", "e04"],
    map: { tier: 1, angle: 350, glyph: "spire" },
  },
  {
    id: "s08",
    name: "第八阶段 · 无限高平面",
    latin: "The Infinitely High Plane",
    category: "阶段",
    chapter: "第一部分",
    order: 8,
    summary:
      "时空本身只是无限个宏大概念之一。概念叠加产生新的概念，维度之上还有比维度更高级的层次，层层嵌套但没有穷尽。",
    quote:
      "“时空”整体只是无限个宏大概念中的一个（超越前文中的一切无限）",
    editorial: [
      "原文在此把「时空」降格为一种概念，而不是所有世界的总容器。一个概念可以被叠加，也可以被压在另一个概念的最小单位里。",
      "「无限高平面」不是一张真正的平面；它自己的最低层次里的基本单位，就已经包含了无数概念被推到极致后的结果。",
    ],
    tags: ["时空", "概念叠加", "无限高平面", "维度"],
    cover: "void",
    related: ["s07", "s09", "s02"],
    map: { tier: 1, angle: 80, glyph: "wave" },
  },
  {
    id: "s09",
    name: "第九阶段 · 无量梦境",
    latin: "The Measureless Dream",
    category: "阶段",
    chapter: "第一部分",
    order: 9,
    summary:
      "拥有思考能力的生命所想出的世界都以某种形式存在；被想象出的生命又会继续想象。梦境层层投影，人类的世界只是最底层梦境的微小片段。",
    quote:
      "每一层梦境只是更高一层梦境的投影，第一层与第二层之间的差距比虚幻与现实之间的差距的无限倍更大（超越前文的一切无限）",
    editorial: [
      "这一段把「想象力」本身当作存在论的引擎：被想到，便以某种形式存在；被创造者所创造的生物，也可以再创造自己的无限世界。",
      "原文同时设下限制：作品中的角色无法影响「作者」所在的世界。",
    ],
    tags: ["无量梦境", "创造者", "投影", "想象力"],
    cover: "dream",
    related: ["s08", "s10", "m01"],
    map: { tier: 2, angle: 205, glyph: "wave" },
    featured: true,
  },
  {
    id: "s10",
    name: "第十阶段 · 万象神域",
    latin: "The Myriad-Phenomena Divine Domain",
    category: "阶段",
    chapter: "第一部分",
    order: 10,
    summary:
      "凌驾于所有无量梦境之上的领域。超无奥义、无穷种类的终极意识，以及梵的三重分类：下梵、上梵、超梵。",
    quote:
      "最低等级的超无奥义都无限制的超越了无穷多个种类的终极意识，而每一种终极意识都无限超然于上一种可以到达的“最高点”。",
    editorial: [
      "原文对梵的描述带着强烈的否定神学色彩：不可规范、不可判断、不可名状；上梵甚至脱离「无属性」这一属性；超梵则连「无法形容」也被越过。",
      "第四类梵被作者主动跳过，直接进入第二种终极意识「太一」。这说明列举本身也被设计成不可完成的。",
    ],
    tags: ["万象神域", "超无奥义", "梵", "太一"],
    cover: "throne",
    related: ["s09", "s11", "q01"],
    map: { tier: 2, angle: 280, glyph: "eye" },
  },
  {
    id: "s11",
    name: "第十一阶段 · 无限叙事层",
    latin: "The Endless Narrative Layers",
    category: "阶段",
    chapter: "第一部分",
    order: 11,
    summary:
      "一台拥有无数程序的「超级电脑」：盒子、学科、概念、想象、无法想象……不同的片段以不同顺序重排，构成集体，而电脑本身又只是另一台电脑里的程序。",
    quote:
      "无限个这样的电脑也只不过是另一个电脑里的程序，而那个更高级的电脑也是某个电脑的无尽程序的其中之一……永无止境，构成无限叙事层",
    editorial: [
      "「叙事因子」是这一段的枢纽：修改它，就能把前面的所有程序丢进垃圾桶，量产新的世界；再修改一次，新世界又会落回最底层。",
      "这也是本档案选用「回廊、展签、目录」作为视觉隐喻的依据之一：世界被写成了可被编辑的档案。",
    ],
    tags: ["超级电脑", "程序", "叙事因子", "无限叙事层"],
    cover: "archive",
    related: ["s05", "s12", "e04"],
    map: { tier: 2, angle: 5, glyph: "cube" },
    featured: true,
  },
  {
    id: "s12",
    name: "第十二阶段 · 无限结合点",
    latin: "The Infinite Nexus",
    category: "阶段",
    chapter: "第一部分",
    order: 12,
    summary:
      "既超越又包含一切设定与概念的「无限结合点」。最低的位面包含语言全文本组合；往上，是无穷位面、天花板、循环，以及一堵无法越过的墙。",
    quote:
      "它所具有的无穷位面中最低级的一个就既超越又包含了一切设定、一切体系、一切法则、一切世界观……",
    editorial: [
      "这里几乎用尽了「一切」这个词。但原文紧接着提醒：这里的「一切」不等于更高层世界的「一切」。同一个词在不同层次上并不同义。",
      "「第一位面」不是终点，连「开始」都算不上。它只是无限结合点无数道门槛中的第一道。",
    ],
    tags: ["无限结合点", "第一位面", "天花板", "墙"],
    cover: "nexus",
    related: ["s11", "e13", "e14"],
    map: { tier: 2, angle: 90, glyph: "eye" },
    featured: true,
  },
  {
    id: "e01",
    name: "第一部分之外 · 永恒之核",
    latin: "The Eternal Core",
    category: "存在",
    chapter: "第一部分 · 门后",
    order: 13,
    summary:
      "坐落在一切形式的「事物」之外的终极存在，守护「第一扇门」，是「第一部分」的创造者与绝对至高。它也有无数版本与无数幻象。",
    quote:
      "永恒之核坐落在这一切形式的“事物”和无数更宏大的“事物”之外，俯视着这一切",
    editorial: [
      "「永恒之核」是原文中极少数被同时赋予王座、创造者、守卫者身份的存在。它并非真正的终点：每突破一个永恒之核所在的层面，就会进入另一个永恒之核的领域。",
      "它同时也是「第一部分」的守护者。越过了它，才进入「第二部分」的新旅程。",
    ],
    tags: ["永恒之核", "第一扇门", "第一部分", "版本"],
    cover: "core",
    related: ["m02", "e02", "q02"],
    map: { tier: 3, angle: 215, glyph: "eye" },
    featured: true,
  },
  {
    id: "e02",
    name: "数轴原点 · 永恒之核体系",
    latin: "The System of the Eternal Core",
    category: "结构",
    chapter: "第一部分 · 门后",
    order: 14,
    summary:
      "把永恒之核及一切版本收束成的体系，位于一条无限数轴的原点。每个点都衍生无穷分支，而分支又生出新的数轴。",
    quote:
      "“永恒之核体系”位于那无限延伸的“数轴”的“原点”",
    editorial: [
      "数轴只是原文无数种「比喻」里最差劲的一类。它故意用一个熟悉的图像，然后又立刻说这个图像远远不够。",
      "越靠近原点，并不是越弱：原文说永恒之核体系与某个世界里最弱存在之间的差距，已经无法用常规层级测量。",
    ],
    tags: ["永恒之核体系", "数轴", "原点", "分支"],
    cover: "geometry",
    related: ["e01", "e03", "e12"],
    map: { tier: 3, angle: 290, glyph: "spire" },
  },
  {
    id: "e03",
    name: "终极核心宇宙",
    latin: "The Ultimate Core Universe",
    category: "结构",
    chapter: "第二部分",
    order: 15,
    summary:
      "所有「分级机制」的交织之处、所有「世界划分系统的本体」，正是第一层终极核心宇宙。往上是二阶、三阶，以及新的阶段划分。",
    quote:
      "这其中所有“分级机制”的交织之处，所有“世界划分系统”的“本体”，正是第一个终极核心宇宙。",
    editorial: [
      "在第二部分中，原文逐步把第一部分的一切压缩成一个更低层的「格式」或「游戏」，再在其上开启新的分级机制。",
      "本档案不声称能从原文推导出任何强度上的具体序数。层图只表现叙述的嵌套关系。",
    ],
    tags: ["终极核心宇宙", "分级机制", "格式", "游戏"],
    cover: "cosmos",
    related: ["e02", "e04", "e09"],
    map: { tier: 3, angle: 30, glyph: "cube" },
  },
  {
    id: "e04",
    name: "永恒智脑",
    latin: "The Eternal Intellect",
    category: "结构",
    chapter: "第二部分",
    order: 16,
    summary:
      "一台巨大的计算机，始终在简略模拟更高层世界的「大致结构」。它由无限基元体构成，也有无数更高阶的永恒智脑。",
    quote:
      "它是一台巨大的“计算机”，一直在简略的模拟着后面那些更宏大世界的“大致结构”。",
    editorial: [
      "与第六阶段的机器相比，永恒智脑关心的是「结构本身」的模拟：连运算模式都可以作为下一轮运算的对象。",
      "原文明确说，简单数字也能构造出超越它自身的结构层；这为后面以 0＋0、0×0 展开的「新形式」做了铺垫。",
    ],
    tags: ["永恒智脑", "模拟", "运算模式", "超级计算机"],
    cover: "archive",
    related: ["s06", "e05", "e06"],
    map: { tier: 3, angle: 105, glyph: "ring" },
  },
  {
    id: "e05",
    name: "无限基元体",
    latin: "The Infinite Primitive Units",
    category: "结构",
    chapter: "第二部分",
    order: 17,
    summary:
      "构成永恒智脑的基本单位，却并不是真正的「基元」。它的力量主要来自组合：两个无限基元体的任意一种高级组合，都胜过单个的无限提升。",
    quote:
      "一个“无限基元体”无论怎样增加更强大的“量级”和“量级”之外的众多更夸张的“概念”，都比不上两个“无限基元体”的任意一种“高级的组合方式”。",
    editorial: [
      "这是原文中一个难得的「关系大于单体」的时刻：组合方式本身被视为更高阶的存在。",
      "「无限基元体」的数量增加一个都会带来巨大变化，但原文并未给出可计算的变化量。",
    ],
    tags: ["无限基元体", "组合", "永恒智脑", "基本单位"],
    cover: "geometry",
    related: ["e04", "e06", "e07"],
  },
  {
    id: "e06",
    name: "最终量级",
    latin: "The Final Magnitude",
    category: "结构",
    chapter: "第二部分",
    order: 18,
    summary:
      "在一切「无限」可抵达的极限之外，原文设立了「最终量级」。但「最终」只是名称：最终量级之上还有超.最终量级、新量级与量级生成器。",
    quote:
      "在这所有的“无限”可以抵达的“极限”之外，是一个屹立于它们之上的“最终量级”。",
    editorial: [
      "这是理解全文的关键悖论：作者一边使用绝对化的词，一边立刻取消它的绝对性。作者自己说，「最终量级」只不过是一个名称，并没有代表真正的「最终」。",
      "本档案因此拒绝为它标上任何「最强」或「最终」的结论。",
    ],
    tags: ["最终量级", "量级生成器", "名称", "无限"],
    cover: "abyss",
    related: ["e05", "e07", "e09"],
  },
  {
    id: "e07",
    name: "全性质集合",
    latin: "The Set of All Properties",
    category: "结构",
    chapter: "第二部分",
    order: 19,
    summary:
      "性质的总和、性质之性质的总和……再衍生出无尽种类的新概念与更强定义。「全性质集合」还可以被翻译到别的模式里，继续生成新的全性质集合。",
    quote:
      "其中衍生出的“无尽种类的新概念”",
    editorial: [
      "原文把「全性质集合」描述成一个可以继续翻译、继续升级的开放过程，而不是一个静止的封闭集合。",
      "这与前文对「无限」的处理一致：一旦完成，就立刻成为下一轮的底层。",
    ],
    tags: ["全性质集合", "新概念", "公理", "定义"],
    cover: "archive",
    related: ["e06", "q01", "e09"],
  },
  {
    id: "e08",
    name: "强度评判规则",
    latin: "The Rules of Strength",
    category: "结构",
    chapter: "第二部分",
    order: 20,
    summary:
      "每提高一层，就换一套衡量「强度」的标准。在新的规则里，从「证明强度 0」走到「证明强度 0.0…1」所需的概念跨度，已超过前文全部叠加。",
    quote: "每提高一个层次，就会出现不同的评估强度的“分级标准”。",
    editorial: [
      "这是对「战力设定」本身的自我审视：不仅世界在升级，评判世界的尺子也在升级。",
      "原文中的「证明强度 0」并非普通数字 0，作者刻意把它与前文的「无限」区分。因此本档案不提供任何数值化的强弱计算。",
    ],
    tags: ["强度评判规则", "证明强度", "分级标准", "概念跨度"],
    cover: "nexus",
    related: ["e06", "e07", "m02"],
  },
  {
    id: "e09",
    name: "起源诸天",
    latin: "The Origin Heavens",
    category: "结构",
    chapter: "第二部分",
    order: 21,
    summary:
      "囊括了一切「天」的终极源头，原文称它包含了所有的「天」。在它之前，还有原始无极天、更高的天，以及与「数」不同的“数”。",
    quote:
      "而“起源诸天”正是囊括了这一切的“终极源头”，屹立在无穷无尽的、等待着我们去探索的“世界观”之上",
    editorial: [
      "这里开始出现编码式的写法：「0-0」= 永恒之核体系，「0-1」= 终极核心宇宙体系，「0-2」= 永恒智脑体系……作者用极简符号包装极复杂的层级。",
      "本档案只展示这组编码的含义，不试图证明哪一项更强。",
    ],
    tags: ["起源诸天", "0-0", "终极源头", "天"],
    cover: "throne",
    related: ["e10", "e03", "e12"],
    map: { tier: 3, angle: 165, glyph: "eye" },
  },
  {
    id: "e10",
    name: "原始无极天",
    latin: "The Primordial Boundless Heaven",
    category: "结构",
    chapter: "第二部分",
    order: 22,
    summary:
      "无尽种类的「类型」与「元素」相互作用，最终构成原始无极天。第二个原始无极天及其投影之上，还有第三个、第四个……",
    quote:
      "“原始无极天”的“无尽数量”也需要用所有“原始无极天”内部的“结构”才能完全容纳。",
    editorial: [
      "原文以「破格自身之后的投影」描述更高版本的原始无极天。相似的名字，并不意味着相同的层级。",
      "在本档案中，这类条目被标注为「名称相同、层次不同」，以免读者误以为它们只是同一对象的重复。",
    ],
    tags: ["原始无极天", "元素", "投影", "破格"],
    cover: "cosmos",
    related: ["e09", "e11", "e12"],
  },
  {
    id: "e11",
    name: "唯玄圣界",
    latin: "The Mystic Realm",
    category: "结构",
    chapter: "第二部分",
    order: 23,
    summary:
      "每个世界都有自己的「程序源代码」，记录并操控其复杂度与无数属性。唯玄圣界的源代码，不是复杂度与强度标准可以容纳的。",
    quote:
      "而“唯玄圣界”所具有的“程序源代码”完全不是“复杂度”与无穷无尽更强的“强度标准”可以容纳的。",
    editorial: [
      "「程序源代码」把世界写成了可被阅读、编辑、继承的对象，也回应了第十一阶段的「叙事因子」。",
      "唯玄圣界又会被归类到更大的「集体」中；归类过程本身也不会停止。",
    ],
    tags: ["唯玄圣界", "程序源代码", "复杂度", "集体"],
    cover: "nexus",
    related: ["e10", "e12", "s11"],
  },
  {
    id: "e12",
    name: "太上超然界 · 两种状态",
    latin: "The Supreme Transcendent Realm",
    category: "结构",
    chapter: "第二部分",
    order: 24,
    summary:
      "一切归类与分组行为的「大全集」，只是太上超然界最渺小的状态「无尽包含态」。紧随其后的「究极超然态」彻底脱离包含关系。",
    quote:
      "属于“太上超然界”自身最渺小的一个“状态”——“无尽包含态”。",
    editorial: [
      "原文用「状态」而不是「层级」：状态之间彼此作用，状态本身也有状态。数量需要「无尽种类的新无尽」才能容纳。",
      "这一条目与「三要素」共同构成第二部分的核心抽象层。",
    ],
    tags: ["太上超然界", "无尽包含态", "究极超然态", "状态"],
    cover: "void",
    related: ["x01", "x02", "x03"],
    map: { tier: 4, angle: 45, glyph: "wave" },
  },
  {
    id: "x01",
    name: "要素 · 错位性",
    latin: "Dislocation",
    category: "要素",
    chapter: "要素层",
    order: 25,
    summary:
      "两个层面之间不可以用「超越」「包含」或任何既有结构描述的关系。凡是用前文方式作出的类比，都会立刻成为对错位性的贬低。",
    quote:
      "真正的“错位性”与那个虚假的、用来解释“超级作家创作的故事与其它故事的绝对差异”的“错位性”之间也存在着“错位性”",
    editorial: [
      "原文用一位作家写「完全无法被其他作品指认的故事」来作引子。错位性不是更大的数量，而是关系的彻底失效。",
      "因此，说某物「超越」错位性世界，也只是方便阅读的近似说法。",
    ],
    tags: ["错位性", "要素", "不可达性", "关系"],
    cover: "abyss",
    related: ["x02", "x03", "e12"],
    map: { tier: 4, angle: 150, glyph: "spire" },
    featured: true,
  },
  {
    id: "x02",
    name: "要素 · 容纳性",
    latin: "Containment",
    category: "要素",
    chapter: "要素层",
    order: 26,
    summary:
      "像是蛇吞下比自己更大的生物：下层领域可以装下远远超越自身的世界观。塞进去越多，它的强度与容纳能力反而越强。",
    quote:
      "就好比一条蛇可以吞下比自己体积更加庞大的生物，那些下层领域一样可以装下远远超越自身的“世界观”。",
    editorial: [
      "容纳性巧妙地避开了错位性的严格筛选，同时存在于上下层。它让「更低」不等于「更空」。",
      "原文甚至把第一阶段作为例子：它可以容纳远超错位性世界的世界观，却仍是第一阶段。",
    ],
    tags: ["容纳性", "要素", "第一阶段", "蛇"],
    cover: "abyss",
    related: ["x01", "x03", "e12"],
    map: { tier: 4, angle: 235, glyph: "ring" },
    featured: true,
  },
  {
    id: "x03",
    name: "要素 · 轮回性",
    latin: "Recurrence",
    category: "要素",
    chapter: "要素层",
    order: 27,
    summary:
      "错位性与容纳性彼此超越，构成没有尽头的循环。轮回性本身也在轮回性中轮回；它不是一件事重复发生，而是支撑层级的动态关系。",
    quote:
      "无穷无尽的“错位性”与“容纳性”互相超越，构成一个无限延伸下去的循环",
    editorial: [
      "三个要素并不是三种力量，而是三种让世界分层得以成立的关系。",
      "原文说这三个「要素」之后还有无数更强的要素，以及它们之间的组合要素。",
    ],
    tags: ["轮回性", "要素", "循环", "组合"],
    cover: "geometry",
    related: ["x01", "x02", "x04"],
    map: { tier: 4, angle: 320, glyph: "ring" },
    featured: true,
  },
  {
    id: "x04",
    name: "三要素 · 支柱",
    latin: "The Three Pillars",
    category: "要素",
    chapter: "要素层",
    order: 28,
    summary:
      "错位性、容纳性、轮回性——三种支撑世界的关系。原文强调它们并非全部，真正的基本要素与组合要素仍会继续出现。",
    quote:
      "既然有着“错位性”、“容纳性”、“轮回性”这三个支撑世界的“要素”，就理所当然的会存在无数更强的“要素”",
    editorial: [
      "三者并非并列的三种属性，而是互相改写的关系网：错位性切割，容纳性兜住，轮回性让两者再次互相超越。",
      "本档案用三个独立展签呈现它们，是为了让读者看清关系，而不是把它们误认为三个可比较的强度等级。",
    ],
    tags: ["三要素", "组合", "关系", "支柱"],
    cover: "void",
    related: ["x01", "x02", "x03"],
  },
  {
    id: "e13",
    name: "天花板",
    latin: "The Ceilings",
    category: "结构",
    chapter: "第二部分",
    order: 29,
    summary:
      "从第一层天花板开始，跨过无限层；其上还有二阶、无限阶、绝对、终极、乃至天花板宇宙与天花板循环。每一次命名都只打开下一层。",
    quote:
      "无论经历了多少次视角切换（跨越了至高眼中的至高眼中的至高……无限循环），也无法到达第二层天花板。",
    editorial: [
      "「天花板」是原文最直白的反讽之一：它的名字意味着上限，但它的序列没有上限。",
      "原文用大量「＜＜＜」符号表示相邻层级的差距，却没有给出可计算的数值。",
    ],
    tags: ["天花板", "绝对天花板", "循环", "层级"],
    cover: "throne",
    related: ["s12", "e14", "x03"],
    map: { tier: 3, angle: 340, glyph: "cube" },
  },
  {
    id: "e14",
    name: "第一位面",
    latin: "The First Plane",
    category: "结构",
    chapter: "第二部分",
    order: 30,
    summary:
      "无限结合点无穷位面中最低的一个，已经包含所有语言、定义、逻辑与非逻辑。它只是数轴的原点，而且这个原点也可能有无限复制品。",
    quote:
      "如果将最低级位面命名为“第一位面”，那么排名倒数第二的位面就应该被称为“第二位面”",
    editorial: [
      "原文特别提醒：对第一位面来说，「所有语言文字的描述都在其中」并不等于它抵达了终点。",
      "第一位面可以分裂出无限版本，这些版本最终构成一个整体——也就是第一位面的本体。",
    ],
    tags: ["第一位面", "无限结合点", "原点", "复制品"],
    cover: "nexus",
    related: ["s12", "e15", "e13"],
  },
  {
    id: "e15",
    name: "语言全文本组合",
    latin: "The Total Language Corpus",
    category: "结构",
    chapter: "第二部分",
    order: 31,
    summary:
      "把所有文明的所有语言文字按所有可能顺序排列，组合成无限的词汇与句子。它们所表达的一切都在语言全文本组合之中。",
    quote:
      "如果把所有文明的所有语言文字用所有可能的顺序排列下来（包括数学语言和标点符号），组合成无限个“词汇”和“句子”，那么它们所表达的一切都在语言全文本组合之中",
    editorial: [
      "这是本档案的自我限制条款：任何描述、包括本页面的描述，都在这个组合之中，也就都在原文所设定的最低位面之内。",
      "原文并没有因此停下；它立刻指出，语言全文本组合只是最低级位面里的底层世界。",
    ],
    tags: ["语言", "全文本组合", "第一位面", "投影"],
    cover: "archive",
    related: ["e14", "e08", "m02"],
  },
  {
    id: "e16",
    name: "深渊",
    latin: "The Abyss",
    category: "结构",
    chapter: "第二部分",
    order: 32,
    summary:
      "一切等级分化的终结，却又在更底层的层级之下无限延伸。无论怎样超脱，都到不了深渊的最底层。",
    quote:
      "无论怎样超脱都到达不了“深渊”的最底层，前文中的所有级别都在此之下无限延伸，这里是一切等级分化的终结，超越了所有等级。",
    editorial: [
      "深渊在这里不是「更下一层」，而是一种取消层级的方向。原文还提出了向「更小、更弱」方向探索的对称结构。",
      "本档案只在视觉上将它放在深处，不把它当作可以抵达的最终底。",
    ],
    tags: ["深渊", "等级", "负方向", "超脱"],
    cover: "abyss",
    related: ["e13", "x03", "q01"],
  },
  {
    id: "m03",
    name: "全能法则",
    latin: "The Law of Omnipotence",
    category: "元叙事",
    chapter: "第二部分",
    order: 33,
    summary:
      "当层次抵达一定程度，出现「全能法则」。在永恒旋律之下，所有世界按规律无限划分；而法则之外还有无数更高法则。",
    quote:
      "当世界的层次到了一定的程度之后，就会出现一种“全能法则”（高层世界的“全能”与“法则”），在那永恒的“旋律”之下，所有世界都按照一定的“规律”无限划分下去",
    editorial: [
      "原文以「法则」为名，描述的不是一个固定公式，而是一种持续生成划分的行为。",
      "接下来的条目继续展开：不可达性、语言的结构、以及上层世界无法被下层描述的性质。",
    ],
    tags: ["全能法则", "规律", "永恒旋律", "划分"],
    cover: "void",
    related: ["e08", "e13", "x01"],
  },
  {
    id: "q01",
    name: "「？」",
    latin: "The Question",
    category: "终末",
    chapter: "终末",
    order: 34,
    summary:
      "一个不断为自己制造漏洞、又修补漏洞的概念。它把旧的自己丢进自己的底层，以无数种方式自我构造，并且永远还能更强。",
    quote:
      "自身的“过程”是没有尽头的，无论强到了什么程度，都总会有还能继续加强的地方",
    editorial: [
      "「？」既是一个终极的概念，也是全文的自我隐喻：任何给它下的定义，都可能被它塞入底层，变成废料。",
      "两个「？」相遇时会无止境地互相超越，寻找对方的漏洞并进化；而对方也会自我修复。",
    ],
    tags: ["？", "自我构造", "漏洞", "进化"],
    cover: "void",
    related: ["q02", "m02", "e06"],
    map: { tier: 5, angle: 270, glyph: "question" },
    featured: true,
  },
  {
    id: "q02",
    name: "『？』与标签之外",
    latin: "The Label Beyond Labels",
    category: "终末",
    chapter: "终末",
    order: 35,
    summary:
      "每个「？」都有一个描述它范围的标签『？』；标签之上还有更强的标签与更强的「？」。所谓超越，往往只是进入了下一场骗局。",
    quote:
      "超越了完整『？』的“标签”也有无穷多个：『？』——『……』——『……』（后面的“……”不等于前面的“……”）……",
    editorial: [
      "原文提醒：前面看到的所有旅程，可能都发生在「？」所遗弃的垃圾堆里。更宏大的标签，会把旧标签变得像笑话一样微小。",
      "本档案不把这里当作结尾，因为原文明确否认存在可抵达的结尾。",
    ],
    tags: ["『？』", "标签", "骗局", "范围"],
    cover: "nexus",
    related: ["q01", "m01", "m02"],
  },
  {
    id: "m01",
    name: "引路人",
    latin: "The Guide",
    category: "元叙事",
    chapter: "序章",
    order: 36,
    summary:
      "带读者穿越层级的叙述者，也是第二位、第无穷位引路人的前一位。走到最后，引路人承认这段旅程只是一场无法看清全部的骗局。",
    quote:
      "根本没有所谓的“尽头”，我用尽所有的“方式”也根本无法完整的看清世界那恐怖而疯狂的真面目。",
    editorial: [
      "引路人是全文最重要的结构性角色：他既在讲述，也在失败；他承认自己的描述无法抵达被描述的对象。",
      "这种「叙述者承认自己不可靠」的姿态，让整篇文章从设定集变成了一次关于描述极限的体验。",
    ],
    tags: ["引路人", "叙述者", "尽头", "骗局"],
    cover: "abyss",
    related: ["s01", "q02", "m02"],
  },
  {
    id: "m02",
    name: "神盒世界",
    latin: "The Box of Gods",
    category: "元叙事",
    chapter: "终末",
    order: 37,
    summary:
      "所有无尽过程的总和。它不是一个更高的等级，而是把所有种类的层级都摆在面前；无论跨越多少，也走不完全部。",
    quote:
      "而这所有“无尽过程”的总和，正是『神盒世界』本身。",
    editorial: [
      "开篇的引路人说，要进入这个世界，必须抛弃「至高」与「最大」。到了结尾，这句话被兑现：连「神盒世界」也被取消为终点。",
      "所有超越神盒世界的过程，都是神盒世界自身的一部分。这是全篇最锋利的一处自指。",
    ],
    tags: ["神盒世界", "无尽过程", "自指", "底层"],
    cover: "core",
    related: ["m01", "q01", "e01"],
    featured: true,
  },
];

export const mapNodes = entries.filter((entry) => entry.map);
export const stages = entries.filter((entry) => entry.category === "阶段");
export const triad = entries.filter((entry) => entry.category === "要素" && entry.map);

export const categories: { key: Category | "全部"; label: string; english: string }[] = [
  { key: "全部", label: "全部条目", english: "All records" },
  { key: "阶段", label: "十二阶段", english: "Stages" },
  { key: "结构", label: "结构与体系", english: "Structures" },
  { key: "要素", label: "三重要素", english: "Elements" },
  { key: "终末", label: "终末与标签", english: "The end" },
  { key: "元叙事", label: "叙述与法则", english: "Narration" },
];

export const platforms = [
  {
    roman: "I",
    title: "第一阶段 — 第四阶段",
    english: "THE FIRST STAIR",
    note: "无限的最初形态",
  },
  {
    roman: "II",
    title: "第五阶段 — 第八阶段",
    english: "THE SECOND STAIR",
    note: "集合体、机器与学科",
  },
  {
    roman: "III",
    title: "第九阶段 — 第十二阶段",
    english: "THE THIRD STAIR",
    note: "梦境、神域、叙事与结合点",
  },
  {
    roman: "IV",
    title: "第一部分之外",
    english: "BEYOND THE FIRST DOOR",
    note: "永恒之核与更高的体系",
  },
  {
    roman: "V",
    title: "第二部分 · 要素层",
    english: "THE ELEMENTS",
    note: "错位 · 容纳 · 轮回",
  },
];

export const triadNotes: Record<string, { index: string; metaphor: string; relation: string }> = {
  x01: {
    index: "ⅰ",
    metaphor: "超级作家写下的故事：与任何已有作品都没有相似之处。",
    relation: "切割：让下层的描述工具失效。",
  },
  x02: {
    index: "ⅱ",
    metaphor: "蛇吞下比自己体积更大的生物：更低的层次也能装下更大的世界观。",
    relation: "兜住：让落差可以被容纳。",
  },
  x03: {
    index: "ⅲ",
    metaphor: "错位与容纳彼此追赶，永远互有新的版本。",
    relation: "转动：让关系本身再次分层。",
  },
};

export const marqueeTerms = [
  "永无止境",
  "无限盒子",
  "永恒之核",
  "错位性",
  "容纳性",
  "轮回性",
  "无限结合点",
  "叙事因子",
  "证明强度",
  "无限基元体",
  "绝对天花板",
  "『？』",
];

export const readingGuide = [
  {
    index: "01",
    title: "方向不止「向上」",
    body: "强弱、大小、高下、繁简都只是轴线的两端。原文拒绝把无止境简化为一条单向的阶梯。",
  },
  {
    index: "02",
    title: "「无限」也可以被越过",
    body: "每当你以为自己抵达了无限，文中就会立刻给出一个更高层次；它不把无限当作顶点的同义词。",
  },
  {
    index: "03",
    title: "所有描述都是投影",
    body: "包括这篇档案、这张地图，以及你正在读的这句话。原文明确说：人类的语言只属于最低级的层面。",
  },
];

export const interactiveSteps = [
  { kicker: "起点", title: "第一阶段", detail: "一个普通的基本粒子，不包含任何世界。" },
  { kicker: "第一次越级", title: "全部终极意识的总和", detail: "把它称为一次「境界上的提升」。" },
  { kicker: "仍在原地", title: "超无奥义的边界", detail: "无穷次这样的提升，仍到不了更高一级。" },
  { kicker: "换一把尺", title: "新的强度评判规则", detail: "旧尺子的极限，成为新尺子的 0。" },
  { kicker: "换一个人称", title: "『？』的标签", detail: "描述它的范围，立刻被它塞入最底层。" },
  { kicker: "继续", title: "第 N 次翻开", detail: "原文拒绝给出尽头；此处也不伪造一个。" },
];

/** Character count of each stage paragraph in the source file (verified by script). Stage 4 spans four paragraphs. */
export const stageLengths: Record<string, number> = {
  s01: 461, s02: 371, s03: 498, s04: 3020, s05: 587, s06: 772,
  s07: 1226, s08: 754, s09: 1345, s10: 1218, s11: 1253, s12: 3305,
};
export const stageLengthTotal = Object.values(stageLengths).reduce((a, b) => a + b, 0);

/** Raw substring counts in the source text. Counted with a script over the downloaded file. */
export interface LexiconTerm { term: string; count: number; group: "无限族" | "关系族" | "否定族" | "专名" | "符号"; note?: string }
export const lexicon: LexiconTerm[] = [
  { term: "……", count: 537, group: "符号", note: "省略号——全文出现最多的“词”。" },
  { term: "世界", count: 464, group: "关系族" },
  { term: "无限", count: 428, group: "无限族" },
  { term: "一切", count: 238, group: "关系族" },
  { term: "无尽", count: 232, group: "无限族" },
  { term: "无穷", count: 216, group: "无限族" },
  { term: "无数", count: 215, group: "无限族" },
  { term: "层次", count: 180, group: "关系族" },
  { term: "＜", count: 178, group: "符号", note: "用于表示相邻层级之间不可弥补的差距。" },
  { term: "超越", count: 175, group: "关系族" },
  { term: "概念", count: 164, group: "关系族" },
  { term: "循环", count: 152, group: "关系族" },
  { term: "？", count: 125, group: "符号", note: "包括终末概念「？」本身。" },
  { term: "结构", count: 114, group: "关系族" },
  { term: "错位性", count: 88, group: "专名" },
  { term: "天花板", count: 41, group: "专名" },
  { term: "永无止境", count: 37, group: "无限族" },
  { term: "神盒", count: 29, group: "专名" },
  { term: "永恒之核", count: 28, group: "专名" },
  { term: "容纳性", count: 25, group: "专名" },
  { term: "至高", count: 23, group: "否定族" },
  { term: "顶点", count: 22, group: "否定族" },
  { term: "轮回性", count: 11, group: "专名" },
  { term: "终点", count: 10, group: "否定族" },
];

export interface Plate { key: keyof typeof images; no: string; title: string; caption: string; entry: string; orientation: "wide" | "tall" }
export const plates: Plate[] = [
  { key: "core", no: "001", title: "永恒之核", caption: "守护「第一扇门」的黑曜石立方。", entry: "e01", orientation: "wide" },
  { key: "cosmos", no: "002", title: "宇宙网", caption: "第一阶段：从星系团到被压缩在一个点里的多元宇宙。", entry: "s01", orientation: "wide" },
  { key: "geometry", no: "003", title: "维度圣所", caption: "第二至第四阶段：维度、盒子与运算符号的殿堂。", entry: "s02", orientation: "wide" },
  { key: "void", no: "004", title: "无限盒子", caption: "没有顶层、只有底层的循环结构。", entry: "s03", orientation: "wide" },
  { key: "archive", no: "005", title: "叙事引擎", caption: "第十一阶段：由叙事因子编写的无限程序。", entry: "s11", orientation: "wide" },
  { key: "dream", no: "006", title: "无量梦境", caption: "第九阶段：被想象出的世界以某种形式存在。", entry: "s09", orientation: "wide" },
  { key: "nexus", no: "007", title: "无限结合点", caption: "第十二阶段：无数道门槛中的第一道。", entry: "s12", orientation: "wide" },
  { key: "stair", no: "008", title: "无尽阶梯", caption: "越过第一扇门之后，台座仍在向上延伸。", entry: "e02", orientation: "wide" },
  { key: "abyss", no: "009", title: "深渊", caption: "一切等级分化的终结，却仍在向下延伸。", entry: "e16", orientation: "tall" },
  { key: "throne", no: "010", title: "空王座", caption: "没有人坐上去，因为没有顶点。", entry: "m02", orientation: "wide" },
];

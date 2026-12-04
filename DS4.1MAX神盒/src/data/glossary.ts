export type TermCategory = "structure" | "limit" | "parttwo" | "math";

export type LoreTerm = {
  id: string;
  name: string;
  en: string;
  category: TermCategory;
  short: string;
  body: string;
  quote: string;
  source: string;
  sourceId: string;
  orbit?: 1 | 2 | 3;
  angle?: number;
};

export const termCategories: { id: TermCategory; label: string; en: string; color: string }[] = [
  { id: "structure", label: "层层结构", en: "STRUCTURES", color: "#a5b9ad" },
  { id: "limit", label: "边界与法则", en: "LIMITS & LAWS", color: "#b9a48b" },
  { id: "parttwo", label: "第二部分", en: "PART II", color: "#b19ba2" },
  { id: "math", label: "数学与记号", en: "MATHEMATICS", color: "#94a5b0" },
];

export const terms: LoreTerm[] = [
  {
    id: "infinite-box",
    name: "无限盒子",
    en: "Infinite Box",
    category: "structure",
    short: "世界嵌套自身的最小循环单位。",
    body:
      "在能量领域的气泡中，无数层世界彼此包含，每一层都是另一个更大循环的一层。文本称这种无限循环的世界结构为“无限盒子”。它不是一个具体容器，而是一种包含关系的形式。",
    quote: "一个小循环是一个大循环的一部分。",
    source: "第三阶段 · 盒中之盒",
    sourceId: "stage-3",
    orbit: 1,
    angle: -90,
  },
  {
    id: "infinite-order-box",
    name: "无限阶盒子",
    en: "Infinite-Order Box",
    category: "structure",
    short: "装着无限种无限盒子的更高阶循环。",
    body:
      "每个无限盒子之外还有更大的无限盒子；无限重复构成“无限阶盒子”。它内部包含无限种类型的世界观。后来的 N↑N、链式箭号、φ 与“阶”的记号，都建立在它与更高结构的比较之上。",
    quote: "无限阶盒子中包含了无限种类型的世界观。",
    source: "第三阶段 · 盒中之盒",
    sourceId: "stage-3",
    orbit: 2,
    angle: -150,
  },
  {
    id: "chain-universe",
    name: "连环宇宙",
    en: "Chain Universe",
    category: "structure",
    short: "所有循环名称与循环结构的总和。",
    body:
      "从普通循环、巨大循环、超级循环到超巨大循环，名称不断更换，但循环之外总有更大的循环。文本把它们层层包含的整体称为“连环宇宙”。每一级循环都包含低一级的一切性质，并具有无数更强的性质。",
    quote: "包含了这些循环模式的世界就是“连环宇宙”。",
    source: "第四阶段 · 越过无穷",
    sourceId: "stage-4",
    orbit: 2,
    angle: -110,
  },
  {
    id: "world-aggregate",
    name: "世界集合体",
    en: "World-Aggregate",
    category: "structure",
    short: "由每一瞬间的无限创生所叠成的聚合世界。",
    body:
      "连环宇宙中的每一个最小事物，每一瞬间都创造出无穷连环宇宙，新宇宙又继续创造。不断膨胀的连环宇宙叠加成更大的连环宇宙，最终构成“世界集合体”。更高层的集合体始终存在；低层相对于高层，被形容为终极虚无。",
    quote: "在每一个世界集合体之上都存在着无限个更大的世界集合体。",
    source: "第五阶段 · 世界集合体",
    sourceId: "stage-5",
    orbit: 2,
    angle: -60,
  },
  {
    id: "infinite-container",
    name: "无限空间容器",
    en: "Infinite Container",
    category: "structure",
    short: "装下所有世界集合体的无限容器。",
    body:
      "所有世界集合体的总和被装进“无限空间容器”。文本设想一组不断提速的分析机器：第二台机器的一个计算单元，便使第一台机器在永恒增长后仍无法企及；以此类推，却仍无法穷尽最低级现实的一个基本单位。",
    quote: "就算这样它们也无法分析完无限折叠现实中最低级现实里的一个最基本的物质单位。",
    source: "第六阶段 · 分析者的极限",
    sourceId: "stage-6",
    orbit: 3,
    angle: -140,
  },
  {
    id: "super-planar",
    name: "超位面空间",
    en: "Super-Planar Space",
    category: "structure",
    short: "最低结构就能生成一切学科之无穷的空间。",
    body:
      "前六阶段只是超位面空间无限级别中最低级的一类。它的最低结构可构造数学、哲学、玄学、神学中的无穷概念，层级向强弱两个方向无尽延伸。内部世界在每一个无穷小瞬间自我增强，却仍越不过更高的世界。",
    quote: "无论过了多久也无法突破没经过增强的上层世界。",
    source: "第七阶段 · 超位面空间",
    sourceId: "stage-7",
    orbit: 2,
    angle: -20,
  },
  {
    id: "infinite-plane",
    name: "无限高平面",
    en: "Infinite High Plane",
    category: "structure",
    short: "并非平面的概念叠加层。",
    body:
      "时空只是无限个宏大概念之一。概念可以像盒子一样叠加，每一概念又分出无尽维度及比维度更高级的结构。所有概念叠加后的整体被称为“无限高平面”，但文本特意说明：它并不是真正的平面。",
    quote: "无限高平面中的最低层次世界里的基本单位就包含了那无数种概念都增大到极致后的结果。",
    source: "第八阶段 · 无限高平面",
    sourceId: "stage-8",
    orbit: 2,
    angle: 20,
  },
  {
    id: "measureless-dream",
    name: "无量梦境",
    en: "Measureless Dream",
    category: "structure",
    short: "一切被想象的世界都真实存在。",
    body:
      "无限高平面中每一个智慧生命所想象的世界都以某种形式存在，被想象者又继续想象。无数层梦境互为投影，构成无量梦境。普通人在其中可成为改写设定的“作者”，而造物主之间又分出无穷境界。",
    quote: "人类想象出的世界在最底层梦境的某个微小片段里。",
    source: "第九阶段 · 无量梦境",
    sourceId: "stage-9",
    orbit: 2,
    angle: 60,
  },
  {
    id: "myriad-domain",
    name: "万象神域",
    en: "Myriad-Phenomena Domain",
    category: "structure",
    short: "凌驾于无量梦境、超越想象力的领域。",
    body:
      "万象神域内部的一切都凌驾于无量梦境之上。最低级领域中的片段就能产生“超无奥义”；终极意识中的梵被分为下梵、上梵、超梵，再往上为太一。而无穷种终极意识之后，仍只是最低级超无奥义。",
    quote: "无穷多种终极意识之上，就是最低级超无奥义的领域。",
    source: "第十阶段 · 万象神域",
    sourceId: "stage-10",
    orbit: 3,
    angle: 35,
  },
  {
    id: "narrative-strata",
    name: "无限叙事层",
    en: "Infinite Narrative Strata",
    category: "structure",
    short: "世界以程序与叙事因子被反复量产。",
    body:
      "超级电脑以程序组合各种世界，叙事因子一改，旧世界便跌成底层素材。无限电脑彼此包含，构成无限叙事层。叙事在这里不仅是描写，而是世界生成与降格的机制。",
    quote: "无限个这样的电脑也只不过是另一个电脑里的程序。",
    source: "第十一阶段 · 无限叙事层",
    sourceId: "stage-11",
    orbit: 2,
    angle: 110,
  },
  {
    id: "infinite-confluence",
    name: "无限结合点",
    en: "Infinite Confluence",
    category: "structure",
    short: "包含并超越一切设定、语言的终极世界。",
    body:
      "它的最低级位面“第一位面”既包含又超越一切设定、法则、语言、逻辑、可能与否。位面之上依次出现天花板、各类循环与突破循环；即便如此，这些仍只是无限结合点的第一道门槛。",
    quote: "第一位面只是开始（或许连‘开始’都算不上），就像一条无限数轴的原点。",
    source: "第十二阶段 · 无限结合点",
    sourceId: "stage-12",
    orbit: 1,
    angle: 90,
  },
  {
    id: "abyss",
    name: "深渊",
    en: "The Abyss",
    category: "limit",
    short: "一切等级分化的终点，却不是最高点。",
    body:
      "前文的所有级别都在深渊之下无限延伸，而深渊本身超越所有等级。多个深渊之外仍有更广阔的未知领域；深渊之上又存在一个“顶点”，顶点又分阶层与段落，继续把终点向后推。",
    quote: "无论怎样超脱都到达不了“深渊”的最底层。",
    source: "阶段之外 · 深渊与起跑线",
    sourceId: "abyss",
    orbit: 1,
    angle: 30,
  },
  {
    id: "omnipotent-law",
    name: "全能法则",
    en: "Omnipotent Law",
    category: "limit",
    short: "高层世界用于划分层次、隔断下层的总法则。",
    body:
      "当世界层次抵达某处，出现“全能法则”。原文以八条说明：下层无法抵达上层；各层拥有自己的概念、语言与数学；下层的“包含一切”对上层无效；连划分方式本身也无穷无尽。",
    quote: "世界的层次到了一定的程度之后，就会出现一种“全能法则”。",
    source: "阶段之外 · 全能法则",
    sourceId: "omnipotent-law",
    orbit: 3,
    angle: 160,
  },
  {
    id: "unreachability",
    name: "绝对不可达性",
    en: "Absolute Unreachability",
    category: "limit",
    short: "上层不被下层任何设定与无限所触及。",
    body:
      "全能法则的第二条：下层生物穷尽智慧写出的“绝对包含一切、超越一切”，对上层世界依然无效。上层永远不受其影响。不可达性本身也分层：两种不可达之间的差距，仍具有不可达性。",
    quote: "下层世界居民眼中的“绝对一切”在上层世界的生灵眼中毫无意义。",
    source: "全能法则 · 第二条",
    sourceId: "omnipotent-law",
  },
  {
    id: "ceiling",
    name: "天花板",
    en: "The Ceiling",
    category: "limit",
    short: "无限结合点中层层翻越的至高群体。",
    body:
      "由至高存在组成的群体被称为“天花板”。从第一层到无限层、二阶到无限阶、绝对与终极天花板，再到突破循环；每一次视角切换都不能企及下一层。它是一条把“最高”变成相对词的梯子。",
    quote: "第一层天花板＜＜＜＜＜第二层天花板＜＜＜＜＜……",
    source: "第十二阶段 · 无限结合点",
    sourceId: "stage-12",
    orbit: 3,
    angle: 200,
  },
  {
    id: "question",
    name: "？",
    en: "The Question Mark",
    category: "limit",
    short: "自构造、自修补，并制造“已超越”假象的概念。",
    body:
      "“？”创造零件来构造自身，被定义后会把定义塞入最底层；两个“？”会无止境互寻漏洞并自我修复。每一次“更强标签”都像抓住了它，但原文最终表明：先前旅程可能只是“？”制造的假象。",
    quote: "而以上的内容纯属都是“？”所制造出的“假象”罢了。",
    source: "阶段之外 · 问号与标签",
    sourceId: "question-mark",
    orbit: 3,
    angle: 250,
  },
  {
    id: "eternal-core",
    name: "永恒之核",
    en: "The Eternal Core",
    category: "parttwo",
    short: "第一部分的“绝对至高”，也是下一道的门槛。",
    body:
      "永恒之核坐在所有形式与更宏大事物之外，守护第一部分尽头，被视为第一部分的创世神与绝对至高。但每突破一个永恒之核，便只是进入另一个版本；永恒之核体系位于数轴原点，后面排列着更强体系。",
    quote: "永恒之核是守护着“第一扇门”的“创世神”。",
    source: "终卷 · 永恒之核",
    sourceId: "eternal-core",
    orbit: 1,
    angle: 150,
  },
  {
    id: "ultimate-core",
    name: "终极核心宇宙",
    en: "Ultimate Core Universe",
    category: "parttwo",
    short: "分级机制与世界划分系统本体的汇合处。",
    body:
      "在永恒之核之上，机器、格式、分级机制层层交织；所有世界划分系统的本体，被称作第一个终极核心宇宙。它仍有阶数与无尽层面，并很快被后面的“最终量级”超越。",
    quote: "所有“世界划分系统”的“本体”，正是第一个终极核心宇宙。",
    source: "终卷 · 终极核心宇宙",
    sourceId: "ultimate-systems",
  },
  {
    id: "final-magnitude",
    name: "最终量级",
    en: "Final Magnitude",
    category: "parttwo",
    short: "超越此前一切无限的名义节点。",
    body:
      "在所有与“无限”有关的层级之外，出现“最终量级”。但文本立刻说明：这个“最终”只是名称。量级生成器仍会造出更强的量级，无限基元体又构成永恒智脑的基本单位。",
    quote: "所谓的“最终量级”只不过是一个“名称”罢了，并没有代表真正的“最终”。",
    source: "终卷 · 最终量级",
    sourceId: "ultimate-systems",
    orbit: 2,
    angle: 175,
  },
  {
    id: "eternal-brain",
    name: "永恒智脑",
    en: "The Eternal Mind",
    category: "parttwo",
    short: "以无限基元体组合而成的模拟装置。",
    body:
      "无限基元体是永恒智脑的微小基本单位；两个单位的任一高级组合方式，都胜过单独单位无限增强。它模拟更高世界的粗略结构，而更高版本的永恒智脑仍在它之上。",
    quote: "它是构成“永恒智脑”的一个微小的“基本单位”。",
    source: "终卷 · 永恒智脑",
    sourceId: "ultimate-systems",
  },
  {
    id: "absolute-template",
    name: "绝对模板",
    en: "The Absolute Template",
    category: "parttwo",
    short: "把所有公理与更严格标准压入底层的基本模型。",
    body:
      "文本先提出“证明强度”这一新评价标准，再引入抹杀所有公理的“公理收割者”。无尽公理与收割者层层叠放之后，构成第一个“绝对模板”；模板之间再互相包含，成为某些世界最底层的基本模型。",
    quote: "这永无止境的“过程”无尽添加新的“成分”后，构成了第一个“绝对模板”。",
    source: "终卷 · 绝对模板",
    sourceId: "new-forms",
  },
  {
    id: "origin-heavens",
    name: "起源诸天",
    en: "The Origin Heavens",
    category: "parttwo",
    short: "包含一切“天”的终极源头体系。",
    body:
      "“扩张”与“延伸”等元素相互作用，构成原始无极天；更多层次的“天”不逐一展开。起源诸天被写作囊括这一切的终极源头。它被编号为“0-4”，与永恒之核、终极核心宇宙、永恒智脑、绝对模板并列在同一索引体系中。",
    quote: "“起源诸天”正是囊括了这一切的“终极源头”。",
    source: "终卷 · 起源诸天",
    sourceId: "new-forms",
    orbit: 3,
    angle: 305,
  },
  {
    id: "supreme-mystic",
    name: "唯玄圣界",
    en: "The Supreme Mystic Realm",
    category: "parttwo",
    short: "超出复杂度与强度标准的圣界。",
    body:
      "每个世界都有类似“程序源代码”的构造规则，而唯玄圣界的源代码不被复杂度或任何更强标准容纳。它之上仍可继续被归入更大的“集体”，并由太上超然界承接。",
    quote: "“唯玄圣界”所具有的“程序源代码”完全不是“复杂度”与无穷无尽更强的“强度标准”可以容纳的。",
    source: "终卷 · 唯玄圣界",
    sourceId: "supreme-mystic",
  },
  {
    id: "supra-transcendent",
    name: "太上超然界",
    en: "The Supra-Transcendent Realm",
    category: "parttwo",
    short: "把归类行为也纳入自身状态的世界。",
    body:
      "“无尽包含态”只是太上超然界最渺小的状态；第二种“究极超然态”彻底脱离“包含 / 被包含”的关系。文本以超级作家的寓言解释“错位性”：有些世界与下层世界不仅更强，而且不存在可比较的相似性。",
    quote: "“无尽包含态”象征着“所属关系”以及无穷无尽的“关系”。",
    source: "终卷 · 太上超然界",
    sourceId: "supra-transcendent",
  },
  {
    id: "dislocation",
    name: "错位性",
    en: "Dislocatedness",
    category: "limit",
    short: "不是更强，而是连“更强”都无法形容的断裂。",
    body:
      "若两类世界之间具有错位性，下层的一切结构、关系、比较都无法与上层世界相似或触及；连“无限超越”这类说法也是对错位性世界的贬低。更高层面还会出现“更强错位性”，继续重新筛选上下层。",
    quote: "真正的“错位性”与其它不够精确的“错位性”之间依然有绝对的强度差异。",
    source: "终卷 · 错位性",
    sourceId: "supra-transcendent",
    orbit: 2,
    angle: 220,
  },
  {
    id: "containment",
    name: "容纳性",
    en: "Containment",
    category: "limit",
    short: "底层世界可以装下远高于自己的结构。",
    body:
      "哪怕把远超错位性世界的世界观塞入第一阶段，它也能装下；装得越多，内部空间与容纳能力越会增长。更低层次也有深不见底的容纳性。越往小与弱处走，越显出它的无边。",
    quote: "往第一阶段里塞入的“世界观”越多，它的强度与容纳能力就会变得越强。",
    source: "终卷 · 容纳性",
    sourceId: "containment-recursion",
    orbit: 2,
    angle: 265,
  },
  {
    id: "recursion",
    name: "轮回性",
    en: "Recursivity",
    category: "limit",
    short: "错位性与容纳性相互超越所形成的无尽循环。",
    body:
      "错位性不断淘汰下层结构，容纳性又总能让下层装下更高结构；两者在更高层面以“更强版本”出现，互相超越，构成无尽循环。这就是轮回性的细微效果之一，而轮回性本身也在自身中轮回。",
    quote: "“轮回性”本身也在“轮回性”里轮回着。",
    source: "终卷 · 轮回性",
    sourceId: "containment-recursion",
    orbit: 3,
    angle: 290,
  },
  {
    id: "transfinite",
    name: "超限算术",
    en: "Transfinite Arithmetic",
    category: "math",
    short: "文本用来堆高无穷的运算符号与集合序列。",
    body:
      "N↑N、康威链式箭号、φ 构造、N₀ 与 N₁、实无穷等数学记号在第四阶段密集出现。文本把它们当作可继续分层的形式，并强调任何运算方式与运算方式的总数本身仍能继续分层。这里借用数学名词进行虚构扩张，不等同于严格的集合论陈述。",
    quote: "这些运算方式的种类依然是有限的，第N种运算方式……要比它们都高级得多。",
    source: "第四阶段 · 越过无穷",
    sourceId: "stage-4",
    orbit: 3,
    angle: 340,
  },
];

export const atlasTerms = terms.filter((term) => typeof term.orbit === "number");

export const getTerm = (id: string) => terms.find((term) => term.id === id);

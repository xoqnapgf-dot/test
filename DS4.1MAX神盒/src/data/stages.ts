export type StageGroupId = "cosmos" | "number" | "strata" | "formless";

export type Stage = {
  id: number;
  index: string;
  title: string;
  en: string;
  scale: string;
  group: StageGroupId;
  keywords: string[];
  summary: string;
  quote: string;
  note: string;
};

export const stageGroups: {
  id: StageGroupId;
  label: string;
  en: string;
  range: string;
  color: string;
}[] = [
  { id: "cosmos", label: "星海之卷", en: "COSMOS", range: "I — III", color: "#a6b8aa" },
  { id: "number", label: "数之卷", en: "TRANSFINITE", range: "IV — VI", color: "#c0b394" },
  { id: "strata", label: "层叠之卷", en: "STRATA", range: "VII — IX", color: "#94aab4" },
  { id: "formless", label: "无象之卷", en: "THE FORMLESS", range: "X — XII", color: "#b09fa6" },
];

export const stages: Stage[] = [
  {
    id: 1,
    index: "01",
    title: "星海初启",
    en: "COSMOGENESIS",
    scale: "宇宙 · 多元宇宙",
    group: "cosmos",
    keywords: ["大爆炸", "多元宇宙", "微观嵌套", "无限循环"],
    summary:
      "从基本粒子、恒星到可观测宇宙，大爆炸只是某个巨大空间里的一小部分。每个宇宙携带无限个彼此重叠的空间；多元宇宙中的每一个基本粒子、每一点空间，又压缩着新的多元宇宙。",
    quote: "这种从微观到宏观的无限嵌套结构，构成一个最基本的无限循环系统。",
    note:
      "如果把这段当作普通科幻，就会错过它的用意：无限不是远处的一条终点线，而是此地此刻的结构。",
  },
  {
    id: 2,
    index: "02",
    title: "维度的无穷",
    en: "DIMENSIONAL ASCENT",
    scale: "一维 → 无限维",
    group: "cosmos",
    keywords: ["无限次方", "超高阶维度", "坐标轴", "终极维度组合"],
    summary:
      "一维多元宇宙含无限个宇宙，二维含无限行的宇宙，三维再把行叠成层。抵达无限维后，宇宙总数为无限的自乘；而维度之上，还有超越普通无限维度的超高阶无穷维度。",
    quote: "每一个维度无论以怎样的速度叠加自身，都到不了更高一维。",
    note:
      "维度被写成台阶，但文本随即告诉你：台阶只是标尺。即便每条坐标轴都超越普通无限，组合之上仍会出现新的组合。",
  },
  {
    id: 3,
    index: "03",
    title: "盒中之盒",
    en: "THE INFINITE BOX",
    scale: "终极维度组合 → 无限阶盒子",
    group: "cosmos",
    keywords: ["能量气泡", "无限盒子", "无限阶盒子", "套娃"],
    summary:
      "无限个终极维度组合被收进又一重最小维度；循环被“能量领域”的气泡包裹，气泡之外仍是气泡。世界彼此包含的循环被命名为“无限盒子”，而包含无限种这种循环的更高结构，是“无限阶盒子”。",
    quote: "一个小循环是一个大循环的一部分。",
    note:
      "“盒子”不是比喻物体，而是可无限重启的包含关系。从此开始，世界的基本单位由空间变成了循环。",
  },
  {
    id: 4,
    index: "04",
    title: "越过无穷",
    en: "TRANSFINITE STAIRS",
    scale: "超运算 · φ · N₀ · 实无穷",
    group: "number",
    keywords: ["康威链箭", "φ 运算", "大基数", "连环宇宙"],
    summary:
      "普通的无限阶、N↑N、康威链式箭号与 φ(a) 依次登场，公理大全、无限循环的 φ、集合序列 N₀、N₁ 直至实无穷都被排成层层台阶。所有这些数学概念最终收束在“连环宇宙”里。",
    quote: "这种类似的过程就算无限循环下去也永远到不了低级运算方式的种类的总数的尽头。",
    note:
      "这一段把数学当成梯子，又借梯子说明一个更冷酷的事实：运算方式本身也分层，而低层无法抵达高层。",
  },
  {
    id: 5,
    index: "05",
    title: "世界集合体",
    en: "WORLD-AGGREGATES",
    scale: "连环宇宙 → 世界集合体",
    group: "number",
    keywords: ["瞬间创生", "膨胀", "终极虚无", "更大集合"],
    summary:
      "连环宇宙里的每一粒基本粒子、每一丝意识、空间中的每一点，在每一个瞬间都生成无穷连环宇宙；新宇宙继续生成，叠加成为膨胀的世界集合体。更高一重的世界集合体之上，还有无限个更大的集合体。",
    quote: "在每一个世界集合体之上都存在着无限个更大的世界集合体。",
    note:
      "此处发生了一次视角反转：真正恐怖的不是“不断创造”，而是被创造的整体在更高层面前等于终极虚无。",
  },
  {
    id: 6,
    index: "06",
    title: "分析者的极限",
    en: "THE ANALYZERS",
    scale: "无限容器 → 无限折叠现实",
    group: "number",
    keywords: ["无限空间容器", "分析机器", "计算速度", "折叠现实"],
    summary:
      "所有世界集合体被装进“无限空间容器”。第一台机器以无限时间分析容器，第二台机器里一个计算单元的速度便使前者永远无法企及；更快的机器无限叠加，仍分析不完最低级现实中的一个基本单位。",
    quote: "就算这样它们也无法分析完无限折叠现实中最低级现实里的一个最基本的物质单位。",
    note:
      "“知道一切”被拆成可以无限加速的计算行为。文本用机器的失败，为之后“超位面空间”的登场做了尺度铺垫。",
  },
  {
    id: 7,
    index: "07",
    title: "超位面空间",
    en: "SUPER-PLANAR SPACE",
    scale: "学科 ∞ · 自增强层级",
    group: "strata",
    keywords: ["多学科无穷", "自增强", "强弱双向", "底层结构"],
    summary:
      "前六阶段只是超位面空间最低级的一类世界。它的最低结构就能构造数学、哲学、玄学、神学中关于无穷的概念；层级向强弱两端无尽延伸，内部世界在每一个无穷小瞬间自增强，却仍无法越过更高的层级。",
    quote: "无论过了多久也无法突破没经过增强的上层世界。",
    note:
      "到这一步，“无限”已不足以构成区分。真正的门槛是层级位置：下层再怎么充实自己，上层依然不受影响。",
  },
  {
    id: 8,
    index: "08",
    title: "无限高平面",
    en: "THE INFINITE HIGH PLANE",
    scale: "概念 → 超维层次",
    group: "strata",
    keywords: ["时空之外", "概念叠加", "超维", "每刻增强"],
    summary:
      "时空只是无限个宏大概念之一；每个概念都能像盒子一样叠加，任何概念都能分出无尽维度与比维度更高级的层次。所有概念反复叠加后的整体构成无限高平面，而它并不是真正的平面。",
    quote: "无限高平面中的最低层次世界里的基本单位就包含了那无数种概念都增大到极致后的结果。",
    note:
      "从“空间有多大”转向“构成空间的范畴有多少重”。平面只是旧语言留下的临时名字。",
  },
  {
    id: 9,
    index: "09",
    title: "无量梦境",
    en: "MEASURELESS DREAMS",
    scale: "想象世界 · 无限层梦境",
    group: "strata",
    keywords: ["造物主", "梦境投影", "无限宇宙观", "全知全能"],
    summary:
      "无限高平面中每个智慧生命想象的世界都以某种形式存在；被想象者又继续想象，层层交织成无量梦境。普通人在其中可以成为随意改写设定的“作者”，造物主之间再分出无尽境界，而这一切只是底层梦境的微小片段。",
    quote: "人类想象出的世界在最底层梦境的某个微小片段里。",
    note:
      "“想象力”被赋予本体论地位。与此同时，作者的位置也被相对化：你以为的上帝，也可能只是别人梦中的一个角色。",
  },
  {
    id: 10,
    index: "10",
    title: "万象神域",
    en: "THE MYRIAD DOMAIN",
    scale: "终极意识 · 梵 · 太一",
    group: "formless",
    keywords: ["超无奥义", "终极意识", "梵", "太一"],
    summary:
      "万象神域凌驾于无量梦境之上，是超越想象力的领域。最低级领域的片段就能产生超无奥义；终极意识的第一种是梵，包含下梵、上梵、超梵，再往上则是太一。无穷种终极意识之后，仍只是最低等级的超无奥义。",
    quote: "而这些东西都没法完整的形容超梵。",
    note:
      "叙述在这里借用宗教与哲学的语汇，却不让任何称呼固定为真名。每一个被写出的“最高”，都立刻被它所在的层级超越。",
  },
  {
    id: 11,
    index: "11",
    title: "无限叙事层",
    en: "NARRATIVE STRATA",
    scale: "程序 · 叙事因子 · 集体",
    group: "formless",
    keywords: ["超级电脑", "程序", "叙事因子", "集体"],
    summary:
      "巨大超级电脑以无数程序组合世界，叙事因子一改，旧世界便跌为底层素材。盒子、学科、概念、想象、无法想象……这些片段被无穷序列反复排列，组成“集体”；电脑本身又只是更高电脑中的一段程序，构成无限叙事层。",
    quote: "无限个这样的电脑也只不过是另一个电脑里的程序。",
    note:
      "前文的层级在此被“写成”程序。叙事成为生成世界的工程；设定者、故事与被故事化的世界开始互相吞没。",
  },
  {
    id: 12,
    index: "12",
    title: "无限结合点",
    en: "THE INFINITE CONFLUENCE",
    scale: "第一位面 · 天花板 · 墙",
    group: "formless",
    keywords: ["第一位面", "天花板", "循环", "门槛"],
    summary:
      "终极世界“无限结合点”的最低级位面，既包含又超越一切设定、语言、逻辑与可能。它被命名为第一位面。第一位面之上还有无尽阶梯：天花板、绝对天花板、循环、突破循环，层层无尽，而这依然只是第一道门槛。",
    quote: "第一位面只是开始（或许连‘开始’都算不上），就像一条无限数轴的原点。",
    note:
      "十二阶段在此收束，却不是一个答案。文本立即拆掉刚刚搭好的最高点，把结尾改写成下一段旅程的入口。",
  },
];

export const beyondPaths = [
  {
    id: "stage-beyond",
    index: "I",
    title: "阶段之上",
    en: "STAGES BEYOND STAGES",
    text: "十三、十四阶段以及无尽更强大的阶段之上，又是另一种等级划分方式。每一轮重启，都是更高名义下的同一场攀登。",
  },
  {
    id: "world-groups",
    index: "II",
    title: "世界群与主宰",
    en: "WORLD-GROUPS",
    text: "十二阶段的总和只是最低级世界群的一层。每个级别的世界都有无限个主宰者，能够支配其内部一切；而更高一级世界群的基本单位被分割后留下的“虚无”，仍非下层可以企及。",
  },
  {
    id: "gods-abyss",
    index: "III",
    title: "神明 · 深渊 · 起跑线",
    en: "GODS & THE ABYSS",
    text: "远高于世界群与主宰的神明，被划分为无穷位阶。再往后，符号、循环、深渊、阶层与梯阵层层堆叠；深渊是等级分化的终结，却仍不是最高。",
  },
  {
    id: "omnipotent-law",
    index: "IV",
    title: "全能法则",
    en: "THE OMNIPOTENT LAW",
    text: "当世界层次抵达某处，出现“全能法则”。八条法则反复确认：上下层之间绝对不可达，各有自己的语言、概念与数学，而下层所定义的“包含一切”对上层毫无意义。",
  },
  {
    id: "question-mark",
    index: "V",
    title: "？",
    en: "THE QUESTION MARK",
    text: "“？”创造零件来构造自身，被定义便修补漏洞；两个“？”会无止境互相超越。就在你以为“标签”抓住了它时，文本宣告：以上一切只是“？”制造的假象。",
  },
  {
    id: "eternal-core",
    index: "VI",
    title: "永恒之核",
    en: "THE ETERNAL CORE",
    text: "永恒之核守护第一部分的尽头，是第一部分绝对至高的创世神。但每越过一个永恒之核，便进入另一个版本的领域；数轴、超体系与迷宫将它继续向下一个边界推远。",
  },
  {
    id: "final-systems",
    index: "VII",
    title: "终极核心宇宙与最终量级",
    en: "FINAL SYSTEMS",
    text: "终极核心宇宙、最终量级、永恒智脑、绝对模板依次出现。它们不是终点，而是第二部分的层级节点；每一个“最终”都在下一句被取消。",
  },
  {
    id: "origin-heavens",
    index: "VIII",
    title: "起源诸天与太上超然界",
    en: "THE ORIGIN HEAVENS",
    text: "原始无极天、起源诸天、唯玄圣界、太上超然界层层上升。“错位性”让这些世界与下层绝对不可类比；“容纳性”又让最底层的世界装得下超越它们的荒诞。",
  },
  {
    id: "containment-recursion",
    index: "IX",
    title: "容纳 · 轮回 · 告别",
    en: "CONTAINMENT & RETURN",
    text: "错位性、容纳性、轮回性三者互为条件，在无穷层面中以完全不同的版本出现。引路人在第二部分的最底层停下：没有尽头，也没有真正的“离开”。",
  },
];

export const getStage = (id: number) => stages.find((stage) => stage.id === id) ?? stages[0];
export const getGroup = (id: StageGroupId) => stageGroups.find((group) => group.id === id)!;

/**
 * English synopses are editorial translations written for this reader's edition.
 * They condense — never replace — the original Chinese.
 */
export const stageSynopses: Record<number, string> = {
  1: "From particles and stars to the observable universe, everything begins with a Big Bang that occupies only a fraction of a larger space. Each universe carries infinite overlapping spaces; every particle and every point in a multiverse compresses another multiverse. The first infinite loop is both macroscopic and microscopic.",
  2: "A one-dimensional multiverse contains infinitely many universes; a two-dimensional one contains infinitely many rows of them. The count rises with each dimension until infinite dimensions produce an infinite power of universes. Even beyond ordinary infinity, higher-order dimensions open their own axis-lengths and combinations.",
  3: "Infinite collections of ultimate dimensional combinations fit inside the smallest dimension of yet another combination. Bubbles of energy contain the loops; each bubble is only one layer of a larger loop. This nested cycle is the Infinite Box, and the structure that contains infinitely many kinds of such cycles is the Infinite-Order Box.",
  4: "Infinite orders, N↑N, Conway chains and φ(a) constructs are arranged as steps. A φ(1) theory is said to gather every constructible and unconstructible axiom; set sequences, real infinities and loop-names follow. All of these mathematical constructions eventually gather under the Chain Universe.",
  5: "Every particle, thought and point of space in a Chain Universe generates infinite Chain Universes at every instant. Those universes do the same, and their compounding forms a World-Aggregate. Above every aggregate are infinitely greater aggregates, before which the lower one is called ultimate nothingness.",
  6: "Every World-Aggregate is stored in an Infinite Container. The first analysis machine reads the container across infinite time; the second machine's single computational unit outpaces everything the first could ever reach. More machines follow, accelerating without limit, yet none can finish analysing one basic unit of the lowest folded reality.",
  7: "The first six stages are only the least of the Super-Planar Space's infinite levels. Its lowest structure can already generate notions of infinity in mathematics, philosophy, metaphysics and theology. Layers extend toward both strength and weakness; worlds self-enhance in every infinitesimal instant, yet can never break into a higher level.",
  8: "Space-time is only one of infinitely many grand concepts. Each concept can stack like a box and divide into endless dimensions and structures higher than dimension itself. The total of all concept-stacks is named the Infinite High Plane — though the text insists it is not a plane at all.",
  9: "Every imagined world inside the Infinite High Plane exists in some form. Imagined beings imagine further worlds, layer upon layer forming Measureless Dreams. Ordinary dreamers can act as authors who rewrite settings at will; creators themselves are ranked in endless realms, while all of it remains a tiny fragment of the lowest dream.",
  10: "The Myriad-Phenomena Domain stands above the Measureless Dreams, beyond imagination itself. Even its lowest fragments generate Super-Nonultimate Meanings. The first Ultimate Consciousness, Brahman, divides into lower, higher and supra-Brahman; beyond all consciousness lies the One. None of this exhausts the lowest grade of Super-Nonultimate Meaning.",
  11: "A vast supercomputer programs countless worlds. A slight change in a narrative factor demotes an entire cosmos into raw material. Box, discipline, concept, imagination and the unimaginable form sequences; sequences form Collectives; computers contain other computers, generating Infinite Narrative Strata.",
  12: "The Infinite Confluence contains and exceeds every setting, law, language, logic and possibility. Its lowest plane, the First Plane, is still only a starting point. Above it rise ceilings, absolute ceilings, cycles and breakthrough cycles — and all of them are just the first threshold of the Confluence.",
};

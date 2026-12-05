import originalText from "./data/original.txt?raw";

export { originalText };

export type Chapter = {
  id: string;
  title: string;
  label: string;
  group: number;
  image: string;
  anchor: string;
  start: number;
  end: number;
  text: string;
  blocks: { id: string; text: string; start: number }[];
};

const definitions = [
  ["preface", "旅程开始之前", "序言与须知", 0, "eternity", ""],
  ["stage-01", "多元宇宙", "第一阶段", 1, "genesis", "第一阶段："],
  ["stage-02", "终极维度组合", "第二阶段", 1, "dimensions", "第二阶段："],
  ["stage-03", "无限阶盒子", "第三阶段", 1, "recursion", "第三阶段："],
  ["stage-04", "连环宇宙", "第四阶段", 1, "recursion", "第四阶段："],
  ["stage-05", "世界集合体", "第五阶段", 1, "genesis", "第五阶段："],
  ["stage-06", "无限折叠现实", "第六阶段", 1, "dimensions", "第六阶段："],
  ["stage-07", "超位面空间", "第七阶段", 1, "divinity", "第七阶段："],
  ["stage-08", "无限高平面", "第八阶段", 1, "dimensions", "第八阶段："],
  ["stage-09", "无量梦境", "第九阶段", 1, "dream", "第九阶段："],
  ["stage-10", "万象神域", "第十阶段", 1, "divinity", "第十阶段："],
  ["stage-11", "无限叙事层", "第十一阶段", 1, "narrative", "第十一阶段："],
  ["stage-12", "无限结合点", "第十二阶段", 1, "eternity", "第十二阶段："],
  ["beyond", "世界群与神明", "阶段之外", 2, "divinity", "在十二个阶段之上还有"],
  [
    "cycles",
    "循环之外的循环",
    "无尽循环",
    2,
    "recursion",
    "从这里开始，就是所有的无穷",
  ],
  [
    "abyss",
    "深渊与起跑线",
    "无垠深渊",
    2,
    "abyss",
    "无论怎样超脱都到达不了“深渊”",
  ],
  [
    "paths",
    "通往未知的道路",
    "道路与系统",
    2,
    "abyss",
    "在那无限延伸的领域之中",
  ],
  [
    "laws",
    "全能法则",
    "世界的规律",
    2,
    "narrative",
    "当世界的层次到了一定的程度之后",
  ],
  [
    "unknown",
    "无法命名的存在",
    "未知与标签",
    2,
    "abyss",
    "在无数更宏大的“事物”之外",
  ],
  [
    "eternal",
    "永恒之核",
    "第一扇门",
    3,
    "eternity",
    "永恒之核坐落在这一切形式的“事物”",
  ],
  [
    "core",
    "终极核心宇宙",
    "量级之外",
    3,
    "narrative",
    "这其中所有“分级机制”的交织之处",
  ],
  [
    "mind",
    "永恒智脑",
    "世界的构造",
    3,
    "divinity",
    "这些众多的“量级”构成了“无限基元体”",
  ],
  [
    "axiom",
    "绝对模板",
    "公理与模板",
    3,
    "dimensions",
    "更严格的“强度评判规则”需要用更强“公理”来承载。",
  ],
  [
    "origin",
    "起源诸天",
    "诸天的源头",
    3,
    "genesis",
    "“扩张”与“延伸”（衍生分支）这两个“元素”可以归类于",
  ],
  [
    "transcendent",
    "太上超然界",
    "世界与状态",
    3,
    "dream",
    "每个世界都有属于自己的“程序源代码”",
  ],
  [
    "difference",
    "错位性",
    "不可类比",
    3,
    "dimensions",
    "如果想要继续对后面的世界进行粗略的了解",
  ],
  [
    "containment",
    "容纳性",
    "无边的容纳",
    3,
    "recursion",
    "从“错位性”的领域到低于它们的下层世界都具备一种“容纳性”",
  ],
  [
    "reincarnation",
    "轮回性",
    "无尽的轮回",
    3,
    "narrative",
    "见识到了“错位性”与“容纳性”的一部分微不足道的能力之后",
  ],
  [
    "farewell",
    "引路人的告别",
    "另一个起点",
    3,
    "eternity",
    "这一切都仅仅只是“第二部分”里最微不足道的“成分”罢了",
  ],
] as const;

// Only add visual paragraph boundaries. Concatenating the blocks restores every source character.
function readableBlocks(text: string, offset: number, id: string) {
  const blocks: Chapter["blocks"] = [];
  let begin = 0;
  for (let i = 0; i < text.length; i++) {
    const size = i - begin;
    if (
      text[i] === "\n" ||
      (size > 320 && /[。；！？]/u.test(text[i])) ||
      (size > 780 && text[i] === "，")
    ) {
      let end = i + 1;
      if (text[i] !== "\n") {
        while (end < text.length && /[”’」』）】]/u.test(text[end])) end++;
      }
      blocks.push({
        id: `${id}-p${blocks.length}`,
        text: text.slice(begin, end),
        start: offset + begin,
      });
      begin = end;
      i = end - 1;
    }
  }
  if (begin < text.length)
    blocks.push({
      id: `${id}-p${blocks.length}`,
      text: text.slice(begin),
      start: offset + begin,
    });
  return blocks;
}

const starts = definitions.map((definition, index) => {
  if (index === 0) return 0;
  const position = originalText.indexOf(definition[5]);
  if (position < 0) throw new Error(`Missing source anchor: ${definition[0]}`);
  return position;
});

export const chapters: Chapter[] = definitions.map(
  ([id, title, label, group, image, anchor], index) => {
    const start = starts[index];
    const end = starts[index + 1] ?? originalText.length;
    if (end <= start) throw new Error(`Invalid source order: ${id}`);
    const text = originalText.slice(start, end);
    return {
      id,
      title,
      label,
      group,
      image,
      anchor,
      start,
      end,
      text,
      blocks: readableBlocks(text, start, id),
    };
  },
);

if (
  chapters
    .flatMap((chapter) => chapter.blocks.map((block) => block.text))
    .join("") !== originalText
) {
  throw new Error("The original text must remain complete and unchanged.");
}

export const chapterGroups = [
  { label: "阅读之前", english: "BEFORE THE JOURNEY" },
  { label: "初始的十二阶段", english: "THE TWELVE STAGES" },
  { label: "越过层级与深渊", english: "BEYOND THE ABYSS" },
  { label: "永恒之核与更远处", english: "BEYOND ETERNITY" },
];

export const atlasGroups = [
  {
    name: "宇宙与循环",
    range: "01 - 04",
    ids: ["stage-01", "stage-02", "stage-03", "stage-04"],
  },
  {
    name: "世界与概念",
    range: "05 - 08",
    ids: ["stage-05", "stage-06", "stage-07", "stage-08"],
  },
  {
    name: "梦境与叙事",
    range: "09 - 12",
    ids: ["stage-09", "stage-10", "stage-11", "stage-12"],
  },
  {
    name: "层级之外",
    range: "BEYOND",
    ids: ["abyss", "eternal", "difference", "farewell"],
  },
];

export const epigraph = originalText.slice(0, originalText.indexOf("\n"));
export const noticeText = originalText.slice(
  originalText.indexOf("看前须知："),
  originalText.indexOf("第一阶段："),
);

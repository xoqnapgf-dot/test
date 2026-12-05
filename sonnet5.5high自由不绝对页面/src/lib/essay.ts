import raw from "../content/essay.txt?raw";

/**
 * 原文解析：只按“空行”分块、按“换行”分段，并去掉每行首尾的排版空白。
 * 文字本身不做任何增删改。
 */
const lines = raw.replace(/\r/g, "").split("\n");
const groups: string[][] = [];
let cur: string[] = [];
for (const l of lines) {
  if (l.trim() === "") {
    if (cur.length) groups.push(cur);
    cur = [];
  } else {
    cur.push(l.trim());
  }
}
if (cur.length) groups.push(cur);

export const title = groups[0][0]; // 《自由不绝对，即绝对不自由》
export const author = groups[1][0]; // —适之—
export const collection = "适之选集";

export interface ChapterMeta {
  id: string;
  no: string; // 壹贰叁…
  name: string;
  sub: string; // 取自原文的一句话
  paras: string[];
}

export const chapters: ChapterMeta[] = [
  {
    id: "prelude",
    no: "序",
    name: "方向",
    sub: "一种不妥协的态度，以及一种方向",
    paras: groups[2],
  },
  {
    id: "origin",
    no: "壹",
    name: "原初",
    sub: "那段尚未被社会契约与后天构念污染的原始时代",
    paras: groups[3],
  },
  {
    id: "post",
    no: "贰",
    name: "后自由时代",
    sub: "法律秩序与内化在文明血脉中的道德的双重审判",
    paras: groups[4],
  },
  {
    id: "history",
    no: "叁",
    name: "交出自由",
    sub: "不断交出自由、不断失去自由的历史",
    paras: groups[5],
  },
  {
    id: "order",
    no: "肆",
    name: "秩序之问",
    sub: "起始于客观的物理现实，建立在人类建构之上",
    paras: groups[6],
  },
  {
    id: "restore",
    no: "伍",
    name: "恢复",
    sub: "人类最初被夺走的绝对自由",
    paras: groups[7],
  },
];

/** 正文中需要“荧光笔”强调的短语（均为原文逐字片段，仅改变显示样式，不改文字）。 */
export const highlights: string[] = [
  "其自由的边界完全等同于自身物理能力的边界",
  "确实可以做到，并且也想要去做",
  "主观目的与客观现实相统一",
  "思想预检与自我阉割",
  "抽象的、主观的规则，强行嫁接在真实的物理事件与人类整体之上",
  "人类的文明史实际上就是一部个体不断交出自由、不断失去自由的历史",
  "只是在放缓人类自由彻底消失的进度",
  "一切契约、权利与法律也同样可以在物理上被直接暴力的物理行为所无情否定",
  "其底层框架必须能够对人与人之间发生物理接触的具体内容，做出清晰、一致界定",
  "我们仅仅是在“恢复”人类最初被夺走的绝对自由",
  "一步一步恢复我们原本拥有的绝对自由",
];

export type Piece = string | { hl: string };

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hlRe = new RegExp(
  "(" +
    [...highlights]
      .sort((a, b) => b.length - a.length)
      .map(escapeRe)
      .join("|") +
    ")",
  "g"
);

export function splitHighlights(text: string): Piece[] {
  const out: Piece[] = [];
  let last = 0;
  for (const m of text.matchAll(hlRe)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    out.push({ hl: m[0] });
    last = i + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

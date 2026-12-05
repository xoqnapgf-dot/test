import raw from "./content.json";

export interface Block {
  t: "h1" | "h2" | "h3" | "p" | "li" | "table";
  x?: string;
  lead?: string;
  rows?: string[][];
}

export const blocks = raw as unknown as Block[];

/* ---------- sections (零 ~ 九) ---------- */

export interface Section {
  id: string;
  num: string; // 零 一 二 ...
  title: string; // heading text without the numeral prefix
  full: string; // original heading text, intact
  items: Block[];
}

const h1Idx = blocks.map((b, i) => (b.t === "h1" ? i : -1)).filter((i) => i >= 0);

/** everything before the first H1: 封面的五行 */
export const cover: Block[] = blocks.slice(0, h1Idx[0]);

export const sections: Section[] = h1Idx.map((start, k) => {
  const end = k + 1 < h1Idx.length ? h1Idx[k + 1] : blocks.length;
  const full = blocks[start].x ?? "";
  const sep = full.indexOf("、");
  return {
    id: `sec-${k}`,
    num: sep > 0 ? full.slice(0, sep) : full,
    title: sep > 0 ? full.slice(sep + 1) : "",
    full,
    items: blocks.slice(start + 1, end),
  };
});

export function shortTitle(s: string): string {
  return s.split(/[：（]/)[0];
}

/** items under an H2 (until the next H2), or under an H3 (until the next heading) */
export function sliceFrom(items: Block[], headingText: string): Block[] {
  const i = items.findIndex((b) => (b.t === "h2" || b.t === "h3") && b.x === headingText);
  if (i < 0) return [];
  const lvl = items[i].t;
  const out: Block[] = [];
  for (let j = i + 1; j < items.length; j++) {
    const b = items[j];
    if (lvl === "h2" && (b.t === "h2" || b.t === "h1")) break;
    if (lvl === "h3" && (b.t === "h1" || b.t === "h2" || b.t === "h3")) break;
    out.push(b);
  }
  return out;
}

export function findBlock(items: Block[], startsWith: string): Block | undefined {
  return items.find((b) => b.x?.startsWith(startsWith));
}

/* ---------- chapters (第七节) ---------- */

const CN_NUM: Record<string, number> = {
  一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10,
};

export function cn2num(s: string): number {
  if (s === "十") return 10;
  if (s.startsWith("十")) return 10 + (CN_NUM[s.slice(1)] ?? 0);
  if (s.endsWith("十")) return (CN_NUM[s.slice(0, -1)] ?? 1) * 10;
  if (s.includes("十")) {
    const [a, b] = s.split("十");
    return (CN_NUM[a] ?? 1) * 10 + (CN_NUM[b] ?? 0);
  }
  return CN_NUM[s] ?? 0;
}

export interface Chapter {
  kind: "prologue" | "part" | "chapter" | "interlude" | "epilogue";
  anchor: string;
  heading: string; // full original heading text
  label: string; // 第一章 / 幕间·一 / 序章 / 第一部
  title: string; // 八瓶水 / 橡皮 / 星期五 ("" for interludes)
  paren: string; // parenthetical incl. （）, may be ""
  body: Block[];
}

export function chapterAnchor(heading: string): { kind: Chapter["kind"]; anchor: string } {
  if (heading.startsWith("序章")) return { kind: "prologue", anchor: "ch-prologue" };
  if (heading.startsWith("尾声")) return { kind: "epilogue", anchor: "ch-epilogue" };
  if (heading.startsWith("幕间")) {
    const m = heading.match(/幕间·?([一二])/);
    return { kind: "interlude", anchor: `ch-mu-${m ? cn2num(m[1]) : 0}` };
  }
  const mc = heading.match(/^第([一二三四五六七八九十]+)章/);
  if (mc) return { kind: "chapter", anchor: `ch-${cn2num(mc[1])}` };
  const mp = heading.match(/^第([一二三四五六七八九十]+)部/);
  if (mp) return { kind: "part", anchor: `part-${cn2num(mp[1])}` };
  return { kind: "chapter", anchor: "ch-x" };
}

export function splitChapterHeading(heading: string): { label: string; title: string; paren: string } {
  const p0 = heading.indexOf("（");
  const main = p0 > 0 ? heading.slice(0, p0) : heading;
  const paren = p0 > 0 ? heading.slice(p0) : "";
  const sp = main.indexOf("　");
  return {
    label: sp > 0 ? main.slice(0, sp) : main,
    title: sp > 0 ? main.slice(sp + 1) : "",
    paren,
  };
}

export function getChapters(secItems: Block[]): Chapter[] {
  const out: Chapter[] = [];
  let cur: Chapter | null = null;
  for (const b of secItems) {
    if (b.t === "h2" || b.t === "h3") {
      const heading = b.x ?? "";
      const { kind, anchor } = chapterAnchor(heading);
      cur = { kind, anchor, heading, ...splitChapterHeading(heading), body: [] };
      out.push(cur);
    } else if (cur) {
      cur.body.push(b);
    }
  }
  return out;
}

/* ---------- cross references ---------- */

export const REF_PATTERN = /(序章|尾声|幕间·?[一二]|第[一二三四五六七八九十]+章|第[一二三四]部)/g;

export function refAnchor(token: string): string | null {
  if (token === "序章") return "ch-prologue";
  if (token === "尾声") return "ch-epilogue";
  const mu = token.match(/^幕间·?([一二])$/);
  if (mu) return `ch-mu-${cn2num(mu[1])}`;
  const mc = token.match(/^第([一二三四五六七八九十]+)章$/);
  if (mc) return `ch-${cn2num(mc[1])}`;
  const mp = token.match(/^第([一二三四])部$/);
  if (mp) return `part-${cn2num(mp[1])}`;
  return null;
}

/* ---------- outline (for the drawer) + heading ids ---------- */

export interface OutlineItem {
  id: string;
  label: string;
  level: 2 | 3;
}
export interface OutlineSec {
  sec: Section;
  idx: number;
  items: OutlineItem[];
}

export const outline: OutlineSec[] = sections.map((sec, k) => {
  let n2 = 0;
  let n3 = 0;
  const items: OutlineItem[] = [];
  for (const b of sec.items) {
    if (b.t !== "h2" && b.t !== "h3") continue;
    const label = b.x ?? "";
    if (k === 7) {
      items.push({ id: chapterAnchor(label).anchor, label, level: b.t === "h2" ? 2 : 3 });
    } else if (b.t === "h2") {
      n2 += 1;
      items.push({ id: `s${k}-${n2}`, label, level: 2 });
    } else {
      n3 += 1;
      items.push({ id: `s${k}-p${n3}`, label, level: 3 });
    }
  }
  return { sec, idx: k, items };
});

const idMap = new Map<string, string>();
outline.forEach((o) => o.items.forEach((it) => idMap.set(`${o.idx}|${it.label}`, it.id)));

/** id of a sub heading inside section k */
export function hid(k: number, label: string): string | undefined {
  return idMap.get(`${k}|${label}`);
}

/* ---------- clue table (第六节) and its reverse index ---------- */

const clueTable = sections[6].items.find((b) => b.t === "table");
export const clueHeader: string[] = clueTable?.rows?.[0] ?? [];
export const clueRows: string[][] = (clueTable?.rows ?? []).slice(1);

/** chapter anchor -> clue numbers (1-based) that first appear there */
export const cluesByAnchor: Record<string, number[]> = {};
clueRows.forEach((r, i) => {
  const m = (r[1] ?? "").match(new RegExp(REF_PATTERN.source));
  const a = m ? refAnchor(m[1]) : null;
  if (a) {
    if (!cluesByAnchor[a]) cluesByAnchor[a] = [];
    cluesByAnchor[a].push(i + 1);
  }
});

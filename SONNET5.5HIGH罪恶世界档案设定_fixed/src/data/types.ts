// 设定数据的类型与小工具。纯 TypeScript,不依赖 React / Vite,
// 因此网站与 DOCX 生成脚本(scripts/build-docx.ts)可以共用同一份数据。

/** 来源标记:原 = 第一卷定稿版已有;新 = 本档案补充(可改);待 = 尚未决定 */
export type Tag = "原" | "新" | "待";

export type GroupId = "core" | "police" | "lane" | "kids" | "elders";

export interface Fact {
  k: string;
  v: string;
  tag?: Tag;
}

export interface Block {
  title: string;
  /** 每条可以以 “[原] / [新] / [待] ” 开头来标记来源 */
  items: string[];
}

export interface Relation {
  to: string; // 人物 id
  note: string;
}

export type Tier = "main" | "full" | "minor";
export type Life = "alive" | "dead" | "unknown";

export interface Character {
  id: string;
  name: string;
  sub?: string;
  group: GroupId;
  tier: Tier;
  role: string;
  line: string;
  life: Life;
  lifeText: string;
  token: string;
  tokenNote: string;
  spoiler?: boolean;
  facts: Fact[];
  blocks: Block[];
  rel?: Relation[];
  voice?: string;
  canon?: string[];
  hooks?: string[];
}

export const GROUPS: { id: GroupId; name: string; note: string }[] = [
  { id: "core", name: "主角组", note: "眼睛、笔、脚" },
  { id: "police", name: "警方", note: "刑侦与物证" },
  { id: "lane", name: "巷口与家人", note: "龙环巷里的人" },
  { id: "kids", name: "第一卷 · 孩子们", note: "七年级(3)班" },
  { id: "elders", name: "第一卷 · 大人们", note: "看见的人与没动的人" },
];

export const TAG_NAME: Record<Tag, string> = {
  原: "第一卷定稿版已有设定,视为正史",
  新: "本档案补充,可按需修改",
  待: "尚未决定,续写时拍板",
};

export function parseTag(s: string): { tag?: Tag; text: string } {
  const m = s.match(/^\[(原|新|待)\]\s*/);
  if (!m) return { text: s };
  return { tag: m[1] as Tag, text: s.slice(m[0].length) };
}

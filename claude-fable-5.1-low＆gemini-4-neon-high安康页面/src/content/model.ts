import raw from "./blocks.json";

export type ListItem = { html: string; children: ListBlock | null };
export type ListBlock = { t: "list"; fmt: "ol" | "ul"; items: ListItem[] };
export type ParaBlock = { t: "p"; html: string };
export type HeadingBlock = { t: "h"; level: number; html: string };
export type TitleBlock = { t: "title" | "subtitle"; html: string };
export type Block = ListBlock | ParaBlock | HeadingBlock | TitleBlock;

export type Kind =
  | "axiom" // 公理
  | "corollary" // 推论
  | "argument" // 论证
  | "part" // 第N部分
  | "preface" // 序言
  | "conclusion" // 最终结论
  | "appendix" // 附论 / 附注
  | "target" // 批判对象
  | "deconstruct" // 逻辑解构
  | "example" // 具体实例 / 历史上的暴行 / 案例
  | "gate" // 第N关
  | "coda" // untitled break (empty heading in the source) — closing paragraphs of a section
  | "plain";

export interface Node {
  id: string;
  level: number;
  kind: Kind;
  /** 公理 / 推论 / 论证 ... as written in the heading */
  kindLabel?: string;
  /** e.g. 1.1.4 */
  code?: string;
  /** full heading html (verbatim) */
  html: string;
  /** plain text of the heading */
  text: string;
  /** heading html with the label+code prefix removed (for styled display) */
  restHtml: string;
  children: (Node | Block)[];
  parent?: Node;
}

export const strip = (h: string) => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

const blocks = raw as Block[];

export const title = strip((blocks.find((b) => b.t === "title") as TitleBlock).html);
export const subtitle = strip((blocks.find((b) => b.t === "subtitle") as TitleBlock).html);

/** preface lines: H5 italic + H4 before chapter heading */
export const preface: HeadingBlock[] = [];
let chapterIdx = 0;
for (let i = 0; i < blocks.length; i++) {
  const b = blocks[i];
  if (b.t === "h" && b.level === 1) {
    chapterIdx = i;
    break;
  }
  if (b.t === "h") preface.push(b);
}
export const chapterTitle = strip((blocks[chapterIdx] as HeadingBlock).html);

const headRe = /^(公理|推论|论证批判|论证)\s*(\d+\.\d+\.\d+)\s*[：:]\s*/;
const bareCodeRe = /^(\d+\.\d+\.\d+)\s+/;
const sectionRe = /^(\d+\.\d+)\s+/;

let anon = 0;
function classify(level: number, html: string, text: string): Pick<Node, "kind" | "kindLabel" | "code" | "restHtml" | "id"> {
  const plainHtml = html.replace(/^(<b>|<i>)+/, "");
  let m = text.match(headRe);
  if (m) {
    const kind: Kind = m[1] === "公理" ? "axiom" : m[1] === "推论" ? "corollary" : "argument";
    const idx = html.indexOf(m[0].trimEnd());
    let rest = html;
    if (idx >= 0) rest = html.slice(idx + m[0].trimEnd().length).replace(/^\s*[：:]\s*/, "");
    return { kind, kindLabel: m[1], code: m[2], restHtml: rest.trim(), id: "p-" + m[2].replace(/\./g, "-") };
  }
  m = text.match(bareCodeRe);
  if (m) {
    const rest = html.replace(m[1], "").trim();
    return { kind: "argument", code: m[1], restHtml: rest, id: "p-" + m[1].replace(/\./g, "-") };
  }
  m = text.match(sectionRe);
  if (m && level === 2) {
    return { kind: "plain", code: m[1], restHtml: html.replace(m[1], "").trim(), id: "s-" + m[1].replace(/\./g, "-") };
  }
  if (/^第[一二三四五六七八九十]+部分/.test(text)) return { kind: "part", restHtml: plainHtml, id: "h-" + ++anon };
  if (/^序言/.test(text)) return { kind: "preface", restHtml: plainHtml, id: "h-" + ++anon };
  if (/^最终结论/.test(text)) return { kind: "conclusion", restHtml: plainHtml, id: "h-" + ++anon };
  if (/^(附论|附注)/.test(text)) return { kind: "appendix", restHtml: plainHtml, id: "h-" + ++anon };
  if (/^批判对象/.test(text)) return { kind: "target", restHtml: plainHtml, id: "h-" + ++anon };
  if (/^逻辑解构/.test(text)) return { kind: "deconstruct", restHtml: plainHtml, id: "h-" + ++anon };
  if (/^(具体实例|历史上的暴行|案例分析|“裸照威胁”的实例|被分析行为)/.test(text)) return { kind: "example", restHtml: plainHtml, id: "h-" + ++anon };
  if (/^第[一二三]关/.test(text)) return { kind: "gate", restHtml: plainHtml, id: "h-" + ++anon };
  return { kind: "plain", restHtml: plainHtml, id: "h-" + ++anon };
}

/** Build the tree for chapter 1 (everything after the H1). */
export const root: Node = {
  id: "chapter",
  level: 1,
  kind: "plain",
  html: (blocks[chapterIdx] as HeadingBlock).html,
  text: chapterTitle,
  restHtml: "",
  children: [],
};

{
  const stack: Node[] = [root];
  let prevWasHeading = true;
  for (let i = chapterIdx + 1; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.t === "h" && strip(b.html) === "") {
      // empty heading: a stray blank right after a heading is ignored; after content it is a structural break
      if (prevWasHeading) continue;
      const node: Node = { id: "h-" + ++anon, level: b.level, kind: "coda", html: "", text: "", restHtml: "", children: [] };
      while (stack.length > 1 && stack[stack.length - 1].level >= b.level) stack.pop();
      node.parent = stack[stack.length - 1];
      node.parent.children.push(node);
      stack.push(node);
      prevWasHeading = true;
      continue;
    }
    prevWasHeading = b.t === "h";
    if (b.t === "h") {
      const text = strip(b.html);
      const node: Node = { level: b.level, html: b.html, text, children: [], ...classify(b.level, b.html, text) };
      while (stack.length > 1 && stack[stack.length - 1].level >= b.level) stack.pop();
      node.parent = stack[stack.length - 1];
      node.parent.children.push(node);
      stack.push(node);
    } else {
      stack[stack.length - 1].children.push(b);
    }
  }
}

export const principles = root.children.filter((c): c is Node => "id" in c && c.level === 2);

/** flat list of all heading nodes in document order */
export const allNodes: Node[] = [];
(function walk(n: Node) {
  for (const c of n.children) if ("id" in c) { allNodes.push(c); walk(c); }
})(root);

export const nodeByCode = new Map<string, Node>();
for (const n of allNodes) if (n.code) nodeByCode.set(n.code, n);

/** the part (H3) node containing a node */
export function partOf(n: Node): Node | undefined {
  let c: Node | undefined = n;
  while (c && c.level > 3) c = c.parent;
  return c && c.level === 3 ? c : undefined;
}
export function principleOf(n: Node): Node | undefined {
  let c: Node | undefined = n;
  while (c && c.level > 2) c = c.parent;
  return c && c.level === 2 ? c : undefined;
}

/** id of a 第N部分 node inside a principle, by ordinal (1-based) */
export function partId(principleCode: string, ordinal: number): string | undefined {
  const p = principles.find((x) => x.code === principleCode);
  if (!p) return;
  const parts = p.children.filter((c): c is Node => "id" in c && c.kind === "part");
  return parts[ordinal - 1]?.id;
}

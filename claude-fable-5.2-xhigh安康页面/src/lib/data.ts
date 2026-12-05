import raw from "../content/ch1.json";

export type Run = string[];
export interface Block {
  i: number;
  t: string;
  lv?: number;
  r?: Run[];
  ld?: string;
  mk?: string;
  c?: string;
  fig?: string;
  b?: Block[];
}
export interface Unit {
  id: string;
  i: number;
  kind: string;
  blocks: Block[];
  label?: string;
  no?: string;
  head?: string;
  tail?: string;
  pk?: string;
}
export interface Part {
  id: string;
  i: number;
  pre: string;
  main: string;
  post: string;
  full: string;
  dark: boolean;
  units: Unit[];
}
export interface Sec {
  id: string;
  no: string;
  title: string;
  i: number;
  parts: Part[];
}
export interface Prop {
  no: string;
  label: string;
  pk: string;
  head: string;
  tail: string;
  sec: string;
  part: string;
  cites: string[];
  by: string[];
  st: string;
}
export interface Front {
  title: string;
  subtitle: string;
  warn: string[];
  motto: string;
  chapter: string;
}

const data = raw as unknown as { front: Front; sections: Sec[]; props: Record<string, Prop> };
export const front = data.front;
export const sections = data.sections;
export const props = data.props;

export const unitAnchor = (u: Unit) => (u.kind === "prop" ? "p-" + u.no : u.kind === "head" ? u.id : "");
export const noDot = (s: string) => s.replace(/[。：\s]+$/u, "");
export const partLabel = (p: Part) => noDot(p.pre) || p.main;

export interface Station {
  id: string;
  pk: string;
  no?: string;
  label: string;
  title: string;
  sec: string;
  dark: boolean;
  gap: number;
}
export const stations: Station[] = [];
sections.forEach((s, si) => {
  let firstOfSec = true;
  s.parts.forEach((p) => {
    let firstOfPart = true;
    p.units.forEach((u) => {
      if (u.kind === "loose") return;
      stations.push({
        id: unitAnchor(u),
        pk: u.pk ?? "head",
        no: u.no,
        label: u.label ?? "",
        title: (u.head ?? "") + (u.tail ?? ""),
        sec: s.no,
        dark: p.dark,
        gap: firstOfSec ? (si === 0 ? 0 : 2) : firstOfPart ? 1 : 0,
      });
      firstOfSec = false;
      firstOfPart = false;
    });
  });
});

const blockText = new Map<number, { text: string; where: string }>();
const walk = (bs: Block[], where: string) => {
  for (const b of bs) {
    if (b.t === "g") walk(b.b ?? [], where);
    else blockText.set(b.i, { text: (b.ld ?? "") + (b.r ?? []).map((r) => r[1]).join(""), where });
  }
};
sections.forEach((s) =>
  s.parts.forEach((p) =>
    p.units.forEach((u) => walk(u.blocks, s.no + " " + s.title + (u.head ? " · " + noDot(u.head) : ""))),
  ),
);

export interface Info {
  k: string;
  t: string;
  d?: string;
}
export function anchorInfo(id: string): Info | null {
  if (id.startsWith("p-")) {
    const p = props[id.slice(2)];
    if (!p) return null;
    return { k: (p.label ? p.label + " " : "") + p.no, t: p.head + p.tail, d: p.st };
  }
  if (id.startsWith("b-")) {
    const b = blockText.get(Number(id.slice(2)));
    return b ? { k: b.where, t: b.text } : null;
  }
  if (id.startsWith("s-")) {
    const [no, part] = id.slice(2).split("-");
    const s = sections.find((x) => x.no === no);
    if (!s) return null;
    if (part === undefined) return { k: s.no, t: s.title };
    const p = s.parts.find((x) => x.id === id);
    return p ? { k: s.no + " " + s.title + (p.pre ? " · " + noDot(p.pre) : ""), t: p.main + p.post } : null;
  }
  return null;
}

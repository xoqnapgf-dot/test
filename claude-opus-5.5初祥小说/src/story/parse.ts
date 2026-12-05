import p1 from "./part1.txt?raw";
import p2 from "./part2.txt?raw";
import p3 from "./part3.txt?raw";

export type Block =
  | { type: "p"; text: string }
  | { type: "break" }
  | { type: "note"; kind: string; lines: string[] };

export type Chapter = {
  index: number;
  ledger: string[];
  title: string;
  pov: "祥子" | "初音";
  blocks: Block[];
};

function parseChapter(src: string, index: number): Chapter {
  const lines = src.replace(/\r/g, "").split("\n");
  let ledger: string[] = [];
  let title = "";
  let pov: Chapter["pov"] = "祥子";
  const blocks: Block[] = [];
  let pendingKind = "letter";
  let para: string[] = [];
  let note: string[] | null = null;

  const flushPara = () => {
    if (para.length) blocks.push({ type: "p", text: para.join("") });
    para = [];
  };
  const flushNote = () => {
    if (note) {
      while (note.length && note[note.length - 1] === "") note.pop();
      blocks.push({ type: "note", kind: pendingKind, lines: note });
    }
    note = null;
    pendingKind = "letter";
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith("::ledger ")) { ledger = line.slice(9).split("｜").map((s) => s.trim()); continue; }
    if (line.startsWith("::title ")) { title = line.slice(8).trim(); continue; }
    if (line.startsWith("::pov ")) { pov = line.slice(6).trim() as Chapter["pov"]; continue; }
    if (line.startsWith("::note ")) { flushPara(); flushNote(); pendingKind = line.slice(7).trim(); continue; }
    if (line.startsWith(">")) {
      flushPara();
      if (!note) note = [];
      note.push(line.replace(/^>\s?/, ""));
      continue;
    }
    if (note) flushNote();
    if (line.trim() === "* * *") { flushPara(); blocks.push({ type: "break" }); continue; }
    if (line.trim() === "") { flushPara(); continue; }
    para.push(line.trim());
  }
  flushPara();
  flushNote();
  return { index, ledger, title, pov, blocks };
}

export const CHAPTERS: Chapter[] = [p1, p2, p3]
  .join("\n")
  .split("::chapter")
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s, i) => parseChapter(s, i));

/** “序　两人份” → { num: "序", name: "两人份" } */
export function splitTitle(t: string) {
  const m = t.split("　");
  return m.length > 1 ? { num: m[0], name: m.slice(1).join("　") } : { num: "", name: t };
}

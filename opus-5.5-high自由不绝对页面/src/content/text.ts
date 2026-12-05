import raw from "./source.txt?raw";

/**
 * 原文照录：直接读取原始 txt 文件，按空行分节，不做任何删改。
 */
export interface ParsedText {
  title: string;
  author: string;
  sections: string[][];
  charCount: number;
}

function parse(src: string): ParsedText {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const title = lines[0].trim();
  const authorLine = lines.slice(1, 4).find((l) => l.trim().length > 0) ?? "";
  const author = authorLine.trim();
  const authorIndex = lines.findIndex((l) => l.trim() === author && author.length > 0);
  const body = lines.slice(authorIndex + 1);
  const sections: string[][] = [];
  let cur: string[] = [];
  for (const l of body) {
    if (l.trim() === "") {
      if (cur.length) sections.push(cur);
      cur = [];
    } else cur.push(l);
  }
  if (cur.length) sections.push(cur);
  const charCount = src.replace(/\s/g, "").length;
  return { title, author, sections, charCount };
}

export const TEXT = parse(raw);

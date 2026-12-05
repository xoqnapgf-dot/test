import { NovelChapter } from "./types";
import { chapter1 } from "./ch1";
import { chapter2 } from "./ch2";
import { chapter3 } from "./ch3";
import { chapter4 } from "./ch4";
import { chapter5 } from "./ch5";
import { chapter6 } from "./ch6";
import { chapter7 } from "./ch7";

export const NOVEL_CHAPTERS: NovelChapter[] = [
  chapter1,
  chapter2,
  chapter3,
  chapter4,
  chapter5,
  chapter6,
  chapter7,
];

export function stripCiteMarkers(text: string): string {
  return text.replace(/\[\[#\d+\]\]/g, "");
}

export function countChapterChars(chapter: NovelChapter): number {
  let total = chapter.epigraph.length;
  for (const b of chapter.blocks) {
    if (b.kind === "p") {
      total += stripCiteMarkers(b.text).length;
    } else if (b.kind === "section") {
      total += (b.title ?? "").length + b.num.length;
    } else if (b.kind === "marginalia") {
      total += (b.quote?.length ?? 0) + b.note.length + b.stamp.length;
    } else if (b.kind === "document") {
      total +=
        b.header.length +
        b.meta.length +
        b.body.reduce((s, line) => s + line.length, 0) +
        (b.footer?.length ?? 0);
    }
  }
  return total;
}

export const CHAPTER_CHAR_COUNTS: Record<string, number> = Object.fromEntries(
  NOVEL_CHAPTERS.map((c) => [c.id, countChapterChars(c)])
);

export const TOTAL_NOVEL_CHARS: number = Object.values(CHAPTER_CHAR_COUNTS).reduce(
  (a, b) => a + b,
  0
);

export type { NovelChapter, BlockType } from "./types";

import raw from "../data/book.json";

export interface Chapter {
  id: string;
  label: string;
  title: string;
  paragraphs: string[];
}
export interface Part {
  id: string;
  label: string;
  title: string;
  chapters: Chapter[];
}
export interface Book {
  title: string;
  volume: string;
  genre: string;
  epigraph: string;
  ending?: string;
  parts: Part[];
}

export const book = raw as Book;

export interface FlatChapter extends Chapter {
  index: number; // 0-based global index
  partIndex: number;
  part: Part;
  firstOfPart: boolean;
  chars: number;
  pageStart: number; // "archive page" number start
  pageCount: number;
}

const CHARS_PER_PAGE = 560;

export const chapters: FlatChapter[] = (() => {
  const out: FlatChapter[] = [];
  let page = 1;
  book.parts.forEach((part, pi) => {
    part.chapters.forEach((ch, ci) => {
      const chars = ch.paragraphs.reduce((a, p) => a + p.length, 0);
      const pageCount = Math.max(1, Math.ceil(chars / CHARS_PER_PAGE));
      out.push({
        ...ch,
        index: out.length,
        partIndex: pi,
        part,
        firstOfPart: ci === 0,
        chars,
        pageStart: page,
        pageCount,
      });
      page += pageCount;
    });
  });
  return out;
})();

export const totalChars = chapters.reduce((a, c) => a + c.chars, 0);
export const totalPages = chapters.reduce((a, c) => a + c.pageCount, 0);

export const CASE_NO = "DZ-2026-0513-08";
export const ARCHIVE_UNIT = "渡州市公安局刑事侦查支队";

/** Evidence photo per part, used on part divider sheets. */
export const partEvidence: Record<number, { src: string; caption: string; tag: string } | undefined> = {
  0: { src: "images/ev-eraser.jpg", caption: "物证 01 · 白橡皮，正面蓝色圆珠笔绘鸭，草帽完整", tag: "物证-01" },
  1: { src: "images/ev-classroom.jpg", caption: "现场照片 · 教室讲台，八瓶未开封矿泉水", tag: "现场-A" },
  2: { src: "images/ev-rain.jpg", caption: "现场照片 · 五月十三日夜，渡州，雨", tag: "现场-B" },
  3: { src: "images/ev-eraser.jpg", caption: "物证 01（复核）· 十年前，它曾被掰成两半", tag: "物证-01R" },
  4: { src: "images/ev-bottle.jpg", caption: "现场照片 · 吉苑路十七号地下停车场，粉笔圈内十字", tag: "现场-C" },
};

export function estimateMinutes(chars: number) {
  return Math.max(1, Math.round(chars / 420));
}

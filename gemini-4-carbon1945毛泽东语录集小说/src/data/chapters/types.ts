export type BlockType =
  | { kind: "p"; text: string }
  | { kind: "section"; num: string; title?: string }
  | {
      kind: "marginalia";
      pen: "red" | "blue" | "dual" | "ink";
      yuluRef?: number;
      quote?: string;
      note: string;
      stamp: string;
    }
  | {
      kind: "document";
      docType: "telegram" | "charter" | "press" | "chronicle";
      header: string;
      meta: string;
      body: string[];
      footer?: string;
    };

export interface NovelChapter {
  id: string;
  index: number;
  numeral: string;
  title: string;
  subtitle: string;
  timespan: string;
  location: string;
  image: string;
  imageCaption: string;
  epigraph: string;
  epigraphSource: string;
  summary: string;
  keyYuluIds: number[];
  blocks: BlockType[];
}

export type Chapter = {
  n: number;
  title: string;
  theme: string;
  beats: string;
  engine: string;
  hook: string;
  seeds?: string[];
};

export type Volume = {
  id: string;
  no: string;
  title: string;
  source: string[];
  theme: string;
  question: string;
  rank: string;
  antagonist: string;
  highlights: string[];
  turn: string;
  image?: string;
  imageAlt?: string;
  chapters: Chapter[];
};

export type Character = {
  name: string;
  role: string;
  tag: string;
  want: string;
  need: string;
  wound: string;
  contradiction: string;
  arc: string;
  line: string;
};

export type Rule = { name: string; text: string; drives: string };

export type ThreadPoint = { v: number; c: number; kind: "伏" | "转" | "收"; label: string };
export type Thread = { name: string; points: ThreadPoint[] };

export type CoverageGroup = { source: string; items: { from: string; to: string }[] };

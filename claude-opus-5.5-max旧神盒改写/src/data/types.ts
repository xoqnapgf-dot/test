export type Chapter = {
  id: string;
  num: string;
  act?: string;
  title: string;
  time: string;
  pov: string;
  theme: string;
  synopsis: string;
  beats: string[];
  clues?: string;
  turn?: string;
  hook: string;
  key?: boolean;
};

export type Volume = {
  id: string;
  order: string;
  title: string;
  subtitle: string;
  years: string;
  place: string;
  tagline: string;
  question: string;
  answer: string;
  theme: string;
  length: string;
  accent: string;
  ink: string;
  image?: string;
  changeNote: string;
  chapters: Chapter[];
};

export type Character = {
  id: string;
  name: string;
  alias?: string;
  age: string;
  role: string;
  side: string;
  first: string;
  desire: string;
  fear: string;
  contradiction: string;
  arc: string;
  voice: string;
  object: string;
  line: string;
};

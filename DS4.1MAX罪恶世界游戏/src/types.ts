export type ViewId =
  | "archive"
  | "evidence"
  | "board"
  | "people"
  | "timeline"
  | "notebook"
  | "verdict";

export type Tone = "red" | "gold" | "teal" | "ink" | "green";

export interface Character {
  id: string;
  name: string;
  alias: string;
  age: string;
  role: string;
  status: string;
  faction: "核心" | "涉案人" | "警务" | "关系人";
  portrait?: string;
  initials: string;
  tone: Tone;
  short: string;
  bio: string;
  quote: string;
  relation: string[];
  secret: string;
  secretNeeds?: string;
  tags: string[];
}

export interface Evidence {
  id: string;
  no: string;
  name: string;
  category: "现场" | "物证" | "证言" | "文书" | "影像";
  date: string;
  source: string;
  short: string;
  detail: string;
  significance: string;
  tags: string[];
  tone: Tone;
  visual?: string;
  video?: boolean;
  redactedLine?: string;
}

export interface TimelineEntry {
  id: string;
  date: string;
  time?: string;
  title: string;
  detail: string;
  kind: "事件" | "证词" | "鉴定" | "调查" | "现在";
  needs?: string[];
  key?: boolean;
}

export type Beat =
  | {
      type: "narration";
      text: string;
      label?: string;
      grants?: string[];
      note?: string;
    }
  | {
      type: "dialogue";
      speaker: string;
      role?: string;
      text: string;
      side?: "left" | "right";
      grants?: string[];
    }
  | {
      type: "thought";
      text: string;
      label?: string;
    }
  | {
      type: "quote";
      text: string;
      source: string;
    }
  | {
      type: "questions";
      prompt: string;
      hint?: string;
      options: {
        id: string;
        q: string;
        a: string;
        grants?: string[];
      }[];
    }
  | {
      type: "choice";
      prompt: string;
      hint?: string;
      options: {
        id: string;
        label: string;
        detail?: string;
        reply: string;
        grants?: string[];
        flag?: string;
      }[];
    }
  | {
      type: "stamp";
      text: string;
      sub: string;
    };

export interface Hotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  kind: "clue" | "read" | "person";
  title: string;
  description: string;
  evidenceId?: string;
  detail?: string;
}

export interface Scene {
  id: string;
  chapter: string;
  numeral: string;
  title: string;
  subtitle: string;
  date: string;
  location: string;
  weather: string;
  bg: string;
  bgPosition?: string;
  objective: string;
  coldOpen: string;
  beats: Beat[];
  hotspots: Hotspot[];
  next?: string;
  quote: string;
  archive: string;
  trigger?: string;
  seal?: string;
  needsEvidence?: string[];
}

export interface Deduction {
  id: string;
  no: string;
  title: string;
  context: string;
  question: string;
  options: {
    id: string;
    label: string;
    detail: string;
  }[];
  answer: string;
  explanation: string;
  needs?: string[];
}

export interface BoardNode {
  id: string;
  kind: "person" | "evidence";
  label: string;
  ref: string;
  x: number;
  y: number;
  tone: Tone;
  startsSecret?: boolean;
}

export interface BoardLink {
  a: string;
  b: string;
  label: string;
  minEvidence?: string[];
}

export interface SceneProgress {
  beat: number;
  asked: Record<number, string[]>;
  choices: Record<number, string>;
  completed: boolean;
  visitedAt: number;
}

export interface GameSave {
  version: number;
  started: boolean;
  sceneStates: Record<string, SceneProgress>;
  currentScene: string;
  evidence: string[];
  hotspots: string[];
  deductions: Record<string, string>;
  verdict: {
    suspect?: string;
    method?: string;
    motive?: string;
    attempted?: number;
    caseClosed?: boolean;
    epilogueChoice?: "publish" | "keep";
  };
  readingFlags: string[];
  unread: string[];
  viewedEvidence: string[];
  soundOn: boolean;
  boardPositions: Record<string, { x: number; y: number }>;
  boardLinks: string[];
  notes: string;
  lastActive: number;
  lastView: ViewId;
  introDismissed: boolean;
}

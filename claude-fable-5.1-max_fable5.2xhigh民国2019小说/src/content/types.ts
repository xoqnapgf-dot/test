export type Side = "L" | "R";

export type Block =
  | { type: "p"; text: string; note?: string }
  | { type: "scene"; text: string }
  | { type: "sms"; from: string; time: string; text: string }
  | { type: "quote"; lines: string[]; cite?: string }
  | {
      type: "verse";
      title?: string;
      who?: string;
      cue?: string;
      lines: { who?: string; text: string }[];
      hook?: string[];
      /** 不插电：竹板、拍手、灯笼——下卷不再用带电的东西 */
      unplugged?: boolean;
    }
  | {
      type: "battle";
      left: string;
      right: string;
      rounds: { side: Side; lines: string[] }[];
    }
  | { type: "figure"; id: "opboard" | "dial" | "chairs" | "ban" }
  /** 木刻局部：小幅插图，宽屏时浮在正文右侧 */
  | { type: "vignette"; src: string; alt: string; caption: string }
  /** 真照片（公有领域），与木刻区分开 */
  | { type: "photo"; src: string; alt: string; caption: string; credit: string }
  /** 纸条 / 电报 */
  | { type: "slip"; kind: "note" | "telegram"; head?: string; lines: string[] }
  | { type: "end"; text: string };

export interface Chapter {
  id: string;
  num: string; // 一 二 三 …
  title: string;
  when: string;
  where: string;
  /** 章首所在的深度（米）。上卷下行，下卷上行 */
  depth: number;
  /** 下卷：上行 */
  up?: boolean;
  /** 下卷每章的“拨号进度” */
  tick?: string;
  image: string; // ./images/xxx.jpg
  imageAlt: string;
  imageW?: number;
  imageH?: number;
  /** 章首图做成跨栏大图 */
  wide?: boolean;
  blocks: Block[];
}

export interface RosterEntry {
  name: string;
  tag: string;
  line: string;
}

export interface FactRow {
  year: string;
  fact: string;
  fiction: string;
}

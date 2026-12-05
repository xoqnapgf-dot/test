export type Tag = "hook" | "payoff" | "reversal" | "loss" | "reveal" | "rest";

export interface Unit {
  id: string; // "01" 或 "I1"
  kind: "ch" | "int";
  vol: number; // 1..6
  title: string;
  orig: string; // 对应原文哪一段
  day: string; // 石埠外日
  epigraph: string; // 原文摘句（逐字）
  margin: string; // 父亲在《引路手册》上的批注
  theme: string; // 本章主旨
  beats: string[]; // 细纲正文
  lever: string; // 设定如何推动剧情
  turn: string; // 人物转折
  hook: string; // 钩子 / 爽点
  toll?: string; // 本章付出的代价
  note: string; // 保留与改动
  tension: number; // 0-10
  tags: Tag[];
}

export interface Volume {
  n: number;
  name: string;
  range: string;
  stage: string;
  line: string;
}

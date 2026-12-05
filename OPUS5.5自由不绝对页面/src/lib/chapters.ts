// 章节标题为本页导航所加，取自原文词句，正文本身未作改动
export type ChapterMeta = {
  id: string;
  num: string; // 中文数字
  roman: string;
  title: string;
  kicker: string;
  en: string;
};

export const CHAPTERS: ChapterMeta[] = [
  { id: "ch-0", num: "序", roman: "0", title: "一种不妥协的态度", kicker: "题记", en: "Prologue · An Uncompromising Stance" },
  { id: "ch-1", num: "壹", roman: "I", title: "绝对自由的源头", kicker: "原始状态", en: "The State of Nature" },
  { id: "ch-2", num: "贰", roman: "II", title: "后自由时代", kicker: "双重审判", en: "The Post-Freedom Age" },
  { id: "ch-3", num: "叁", roman: "III", title: "交出自由的历史", kicker: "文明史", en: "A History of Surrender" },
  { id: "ch-4", num: "肆", roman: "IV", title: "秩序的逻辑难题", kicker: "一致性", en: "The Problem of Order" },
  { id: "ch-5", num: "伍", roman: "V", title: "恢复，而非追求", kicker: "决断", en: "Restoration, Not Pursuit" },
];

export type SectionDef = { id: string; num: string; label: string };

export const SECTIONS: SectionDef[] = [
  { id: "overview", num: "壹", label: "总评：绝望是地基" },
  { id: "laws", num: "贰", label: "核心法则图解" },
  { id: "emperor", num: "叁", label: "帝君：打章程的人" },
  { id: "roster", num: "肆", label: "人物原型·鬼字号神谱" },
  { id: "moments", num: "伍", label: "最狠的瞬间" },
  { id: "risks", num: "陆", label: "风险与建议" },
  { id: "end", num: "柒", label: "结语" },
];

export const VOLUMES = [
  { v: "卷一 · 苦海无涯", e: "贪嗔痴妄，爱恨离伤" },
  { v: "卷二 · 病入膏肓", e: "是否所有辉煌，都终将走向衰亡？" },
  { v: "卷三 · 日暮穷途", e: "他们不再会看见太阳，也不会记得曾有光照耀过" },
];

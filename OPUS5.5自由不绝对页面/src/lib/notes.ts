// 编注：以下内容为本页编者所加的背景说明，非原文，不代表原作者观点。
// 事实均经多来源核对（Mises Wiki、New World Encyclopedia、Philopedia、百度百科等）。

export type Note = {
  id: string;
  term: string;
  en: string;
  body: string[];
};

export const NOTES: Note[] = [
  {
    id: "contract",
    term: "社会契约",
    en: "Social Contract",
    body: [
      "近代政治哲学中解释政治权威与社会秩序正当性来源的理论传统：认为社会秩序建立在个体之间（明示或默示的）约定之上。",
      "代表性著作：霍布斯《利维坦》（1651）、洛克《政府论》（1689）、卢梭《社会契约论》（1762）。",
    ],
  },
  {
    id: "nature",
    term: "自然状态",
    en: "State of Nature",
    body: [
      "社会契约论者设想的、先于政治社会的人类处境。霍布斯将其描述为“一切人反对一切人的战争”，人的生活“孤独、贫困、卑污、残忍而短寿”；洛克则认为自然状态仍受自然法约束。",
      "按本文语境，它特指不受任何抽象规则约束、仅受个体物理能力与自然规律限制的状态。",
    ],
  },
  {
    id: "naturallaw",
    term: "自然法学说",
    en: "Natural Law",
    body: [
      "主张存在一种先于并高于人定法、可由理性发现的普遍法则的学说。脉络可追溯至古希腊斯多葛学派与西塞罗，经托马斯·阿奎那，至格劳秀斯、洛克等近代思想家。",
    ],
  },
  {
    id: "austrian",
    term: "奥地利经济学派",
    en: "Austrian School",
    body: [
      "发端于 19 世纪 70 年代的维也纳，通常以卡尔·门格尔 1871 年出版的《国民经济学原理》为起点；代表人物包括庞巴维克、米塞斯、哈耶克、罗斯巴德等。",
      "强调方法论个人主义与主观价值论；米塞斯提出“人类行动学”（praxeology），把经济学视为关于有目的的人类行动的先验演绎科学。",
    ],
  },
  {
    id: "ancap",
    term: "安那其资本主义",
    en: "Anarcho-capitalism",
    body: [
      "又译“无政府资本主义”。由米塞斯的学生穆瑞·罗斯巴德（1926–1995）提出并命名，将奥地利学派经济学、洛克式自然权利论与 19 世纪美国个人主义无政府主义（斯普纳、塔克）相结合。",
      "主张废除国家，由自由市场中相互竞争的私人机构提供法律、治安、司法与防卫。",
    ],
  },
  {
    id: "nap",
    term: "互不侵犯原则",
    en: "Non-Aggression Principle · NAP",
    body: [
      "自由意志主义的核心公理：任何人不得对他人的人身或正当取得的财产率先使用或威胁使用暴力（含欺诈）；用于防卫或回应侵犯的暴力则被允许。",
      "罗斯巴德在《为了新自由》（1973）与《自由的伦理》（1982）中对其作了系统阐述。",
    ],
  },
  {
    id: "self",
    term: "自我所有权",
    en: "Self-ownership",
    body: [
      "每个人对自己的身体拥有完全的、排他的支配权。思想渊源可追溯至洛克“每个人对他自己的人身享有一种所有权”（《政府论》下篇）。",
      "罗斯巴德将其与“原始占有”（homesteading）并列为自由意志主义产权理论的基础公理，并认为它与互不侵犯原则互为表里。",
    ],
  },
];

export const NOTE_MAP: Record<string, Note> = Object.fromEntries(NOTES.map((n) => [n.id, n]));
export const NOTE_INDEX: Record<string, number> = Object.fromEntries(NOTES.map((n, i) => [n.id, i + 1]));

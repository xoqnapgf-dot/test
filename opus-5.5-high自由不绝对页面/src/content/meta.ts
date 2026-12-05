import cave from "../../public/images/cave.jpg";
import knife from "../../public/images/knife.jpg";
import chain from "../../public/images/chain.jpg";
import stele from "../../public/images/stele.jpg";
import dawn from "../../public/images/dawn.jpg";

export const IMAGES = { cave, knife, chain, stele, dawn };

export interface SectionMeta {
  id: string;
  num: string; // 中文序数
  roman: string;
  label: string; // 编者所加小标题
  latin: string;
  /** 取自原文的原句片段，作为题引 */
  epigraph: string;
  plate?: { src: string; caption: string; alt: string };
}

export const SECTIONS: SectionMeta[] = [
  {
    id: "s1",
    num: "壹",
    roman: "I",
    label: "命题",
    latin: "Thesis",
    epigraph: "一种不妥协的态度",
  },
  {
    id: "s2",
    num: "贰",
    roman: "II",
    label: "原初",
    latin: "The State of Nature",
    epigraph: "自由的边界完全等同于自身物理能力的边界",
    plate: {
      src: cave,
      caption: "图版 贰 · 火光下的岩壁",
      alt: "火光映照下的史前洞穴岩画：手印、持矛奔跑的猎人与野牛、鹿",
    },
  },
  {
    id: "s3",
    num: "叁",
    roman: "III",
    label: "后自由时代",
    latin: "The Post-Liberty Era",
    epigraph: "双重审判",
    plate: {
      src: knife,
      caption: "图版 叁 · 玻璃柜中的菜刀",
      alt: "一把普通菜刀被封存在玻璃展柜中，被无数红线交织缠绕",
    },
  },
  {
    id: "s4",
    num: "肆",
    roman: "IV",
    label: "交出",
    latin: "Surrender",
    epigraph: "一部个体不断交出自由、不断失去自由的历史",
    plate: {
      src: chain,
      caption: "图版 肆 · 纸卷锻成的锁链",
      alt: "由卷起的纸张与文书锻成的沉重锁链，悬于昏暗水墨之中",
    },
  },
  {
    id: "s5",
    num: "伍",
    roman: "V",
    label: "断裂",
    latin: "Rupture",
    epigraph: "逻辑的双向瓦解",
    plate: {
      src: stele,
      caption: "图版 伍 · 裂开的石碑",
      alt: "一座古老石碑自上而下裂为两半，侧光下尘埃飘散",
    },
  },
  {
    id: "s6",
    num: "陆",
    roman: "VI",
    label: "恢复",
    latin: "Restoration",
    epigraph: "一个永不妥协的方向、立场与决断",
  },
];

/** 注释：key 为原文中出现的原词（仅标注所在段落中的首次出现） */
export interface Annotation {
  key: string;
  section: number;
  para: number;
  title: string;
  body: string;
}

export const ANNOTATIONS: Annotation[] = [
  {
    key: "社会契约",
    section: 1,
    para: 0,
    title: "社会契约",
    body:
      "以“个体让渡部分自然权利、换取共同秩序”来解释国家正当性的一系列理论。代表作有霍布斯《利维坦》（1651）、洛克《政府论》下篇（1689）、卢梭《社会契约论》（1762）。",
  },
  {
    key: "自然状态",
    section: 1,
    para: 0,
    title: "自然状态",
    body:
      "社会契约论设想的、国家与法律出现之前的人类处境。霍布斯在《利维坦》（1651）中称，这种状态下人的生活“孤独、贫困、卑污、残忍而短寿”。",
  },
  {
    key: "自然法学说",
    section: 3,
    para: 1,
    title: "自然法学说",
    body:
      "认为存在先于并高于人定法的普遍法则的学说，可上溯至古希腊—罗马的斯多亚学派与中世纪的托马斯·阿奎那，近代经格劳秀斯《战争与和平法》（1625）、洛克等人发展。",
  },
  {
    key: "奥地利经济学派",
    section: 4,
    para: 3,
    title: "奥地利经济学派",
    body:
      "一般以卡尔·门格尔 1871 年出版《国民经济学原理》为起点，其后有庞巴维克、维塞尔、米塞斯、哈耶克等人；以方法论个人主义、主观价值论著称。",
  },
  {
    key: "安那其资本主义",
    section: 4,
    para: 3,
    title: "安那其资本主义",
    body:
      "主张以私有产权与自由市场取代国家的政治哲学，代表人物为米塞斯的学生默里·罗斯巴德（1926—1995）。“anarcho-capitalist”一词通常认为由罗斯巴德于 1971 年开始使用，“anarchocapitalism”最早见于卡尔·赫斯 1969 年的《政治之死》；亦有资料笼统称其出现于 1950 年代，说法不一。",
  },
  {
    key: "互不侵犯原则",
    section: 4,
    para: 3,
    title: "互不侵犯原则（NAP）",
    body:
      "罗斯巴德在 1963 年《战争、和平与国家》中将其表述为自由意志主义理论的“基本公理”：任何人不得对他人的人身或财产威胁或施加暴力（“侵犯”），暴力只能用于防御。安·兰德在《人的权利》一文中也有“文明社会中，武力只可用于报复，且只针对首先使用武力者”的相近表述。",
  },
  {
    key: "自我所有权",
    section: 4,
    para: 3,
    title: "自我所有权",
    body:
      "常被追溯至洛克《政府论》下篇（1689）：“每个人对他自己的人身享有一种所有权。”罗斯巴德等人将其作为互不侵犯原则的伦理基础。",
  },
];

export const SOURCES: { label: string; detail: string }[] = [
  { label: "胡适生卒与字号", detail: "百度百科、360百科「胡适」条：1891年12月17日—1962年2月24日，字适之。" },
  { label: "“安那其资本主义”词源", detail: "Wikipedia「Murray Rothbard」；Wiktionary「anarcho-capitalist」（1971 年罗斯巴德、1969 年赫斯）；New World Encyclopedia 则称该词约创于 1950 年代中期。" },
  { label: "互不侵犯原则", detail: "M. N. Rothbard, “War, Peace, and the State”, The Standard, 1963（收入 Egalitarianism as a Revolt Against Nature, Mises Institute, 2000）。" },
  { label: "奥地利学派起点", detail: "Wikipedia「History of economic thought」：以门格尔 1871 年《国民经济学原理》出版为奠基。" },
  { label: "自我所有权", detail: "J. Locke, Second Treatise of Government, 1689：“every man has a property in his own person.”" },
  { label: "自然状态", detail: "T. Hobbes, Leviathan, 1651：“solitary, poor, nasty, brutish, and short.”" },
];

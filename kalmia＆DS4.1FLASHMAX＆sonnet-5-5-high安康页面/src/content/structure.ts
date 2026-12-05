/* Book structure manifest: maps the original docx block stream to chapters,
   sections and feature injection points. All original text is preserved. */

export type FeatureKey =
  | 'SovereigntyTriad' | 'SelfChain' | 'PsychLayers' | 'NapGates' | 'PropertyTwin'
  | 'MutualLadder' | 'DutyVirtue' | 'StrategyTactics'
  | 'AssetFlow' | 'PurgeSpectrum' | 'TrustStructure' | 'TrustLocks' | 'EcosystemTriad'
  | 'WholeIndividual' | 'UbgRails' | 'DualTrack' | 'OrderLoop' | 'VersusRounds'
  | 'FourPillars' | 'Equilibrium';

export interface Feature { after: number; c: FeatureKey }
export interface Section {
  id: string;
  no: string;
  title: string;
  sub?: string;
  head: number;      // index of the heading block (rendered by shell)
  from: number;      // first content block
  to: number;        // last content block (inclusive)
  features?: Feature[];
  plate?: { img: string; cap: string; no: string };
}
export interface Chapter {
  id: string;
  no: string;
  cn: string;
  title: string;
  short: string;
  latin: string;
  epigraph: string;
  img: string;
  head: number;
  sections: Section[];
}

export const chapters: Chapter[] = [
  {
    id: 'ch1', no: '01', cn: '第一章', title: '核心原则', short: '核心原则', latin: 'THE AXIOMS',
    epigraph: '从物理实在、意识结构与伦理学的基本前提出发，推导出唯一具备逻辑完备性的公理化起点。',
    img: './images/ch1-sovereignty.jpg', head: 7,
    sections: [
      {
        id: 's1-1', no: '1.1', title: '个体主权', sub: '本体论 · 现象学 · 伦理学', head: 8, from: 9, to: 144,
        plate: { img: './images/ch1-sovereignty.jpg', cap: '意识的壁垒 · 主权之圆', no: 'PLATE I' },
        features: [{ after: 10, c: 'SovereigntyTriad' }, { after: 56, c: 'SelfChain' }],
      },
      {
        id: 's1-2', no: '1.2', title: '互不侵犯原则', sub: '和平的语法', head: 145, from: 146, to: 418,
        plate: { img: './images/ch1-nap.jpg', cap: '两个主权者 · 一条边界', no: 'PLATE II' },
        features: [{ after: 182, c: 'PsychLayers' }, { after: 208, c: 'NapGates' }, { after: 276, c: 'PropertyTwin' }],
      },
      {
        id: 's1-3', no: '1.3', title: '契约互助', sub: '对抗宇宙熵增', head: 419, from: 420, to: 525,
        plate: { img: './images/ch1-mutual.jpg', cap: '互助之网 · 接住坠落', no: 'PLATE III' },
        features: [{ after: 439, c: 'MutualLadder' }, { after: 479, c: 'DutyVirtue' }, { after: 509, c: 'StrategyTactics' }],
      },
    ],
  },
  {
    id: 'ch2', no: '02', cn: '第二章', title: '社会发展的两个阶段', short: '两个阶段', latin: 'THE TRANSITION',
    epigraph: '从基于强制的社会，演化至完全自愿的联合体——一座被设计为必然消亡的权力铁笼。',
    img: './images/ch2-trust.jpg', head: 526,
    sections: [
      { id: 's2-0', no: '引', title: '引言', head: 527, from: 528, to: 528 },
      {
        id: 's2-1', no: '2.1', title: '第一阶段：侵犯矫正与资产返还信托', sub: '清算信托', head: 529, from: 530, to: 656,
        plate: { img: './images/ch2-trust.jpg', cap: '权力铁笼 · 自我消解', no: 'PLATE IV' },
        features: [
          { after: 561, c: 'AssetFlow' }, { after: 570, c: 'PurgeSpectrum' },
          { after: 615, c: 'TrustStructure' }, { after: 638, c: 'TrustLocks' },
        ],
      },
      {
        id: 's2-2', no: '2.2', title: '第二阶段：自愿联合体', sub: '伟大的交接', head: 657, from: 658, to: 671,
        features: [{ after: 671, c: 'EcosystemTriad' }],
      },
    ],
  },
  {
    id: 'ch3', no: '03', cn: '第三章', title: '最终社会', short: '最终社会', latin: 'THE VOLUNTARY UNION',
    epigraph: '自愿联合体的构成与秩序——用最坚固的理性地基，托举起最温暖的道德天空。',
    img: './images/ch3-ubg.jpg', head: 672,
    sections: [
      { id: 's3-0', no: '引', title: '引言', head: 673, from: 674, to: 674 },
      {
        id: 's3-1', no: '3.1', title: '社会的基本单元：完整个体', sub: '理性与情感的辩证统一', head: 675, from: 676, to: 690,
        features: [{ after: 690, c: 'WholeIndividual' }],
      },
      {
        id: 's3-2', no: '3.2', title: '经济基石：UBG契约', sub: '全民基本保障契约', head: 691, from: 692, to: 719,
        plate: { img: './images/ch3-ubg.jpg', cap: '压舱石与引擎 · 风暴之上', no: 'PLATE V' },
        features: [{ after: 719, c: 'UbgRails' }],
      },
      {
        id: 's3-3', no: '3.3', title: '价值交换的双轨制经济', sub: '结构性防火墙', head: 720, from: 721, to: 744,
        features: [{ after: 744, c: 'DualTrack' }],
      },
      {
        id: 's3-4', no: '3.4', title: '社会结构与秩序的自愿维系', sub: '契约自由 · 退出自由', head: 745, from: 746, to: 774,
        features: [{ after: 774, c: 'OrderLoop' }],
      },
      {
        id: 's3-5', no: '3.5', title: '最终的分野', sub: '自愿联合体 vs. 共产主义乌托邦', head: 775, from: 776, to: 810,
        features: [{ after: 810, c: 'VersusRounds' }],
      },
    ],
  },
  {
    id: 'ch4', no: '04', cn: '第四章', title: '最终的必然', short: '最终必然', latin: 'THE NECESSITY',
    epigraph: '作为科学与逻辑结论的自愿联合体——不是需要被信仰的乌托邦，而是唯一的科学结论。',
    img: './images/ch4-dawn.jpg', head: 811,
    sections: [
      { id: 's4-0', no: '引', title: '引言', head: 812, from: 813, to: 813 },
      { id: 's4-1', no: '4.1', title: '原则的必然性', sub: '社会科学第一公理', head: 814, from: 815, to: 821, features: [{ after: 821, c: 'FourPillars' }] },
      { id: 's4-2', no: '4.2', title: '过渡的必然性', sub: '作为法律矫正程序的革命', head: 822, from: 823, to: 833 },
      { id: 's4-3', no: '4.3', title: '形态的必然性', sub: '最优均衡解', head: 834, from: 835, to: 848, features: [{ after: 848, c: 'Equilibrium' }] },
      { id: 's4-4', no: '4.4', title: '文明的新范式', sub: '从强制与迷信到自愿与科学', head: 849, from: 850, to: 857 },
    ],
  },
];

/* special paragraph treatments (verified block indices) */
export const INSCRIPTION = new Set<number>([161]);
export const PULLS = new Set<number>([140, 417, 418, 524, 656]);

export const allSections = chapters.flatMap((c) => c.sections);
export const TOTAL_BLOCKS = 859;

/** Locate the section that owns a source block (heading blocks included). */
export function sectionOfBlock(i: number): Section | null {
  for (const c of chapters) {
    for (const s of c.sections) {
      if (i === s.head || (i >= s.from && i <= s.to)) return s;
    }
  }
  return null;
}

/** Locate the chapter that owns a source block. */
export function chapterOfBlock(i: number): Chapter | null {
  for (let k = 0; k < chapters.length; k++) {
    const c = chapters[k];
    const nextHead = chapters[k + 1]?.head ?? TOTAL_BLOCKS;
    if (i >= c.head && i < nextHead) return c;
  }
  return null;
}

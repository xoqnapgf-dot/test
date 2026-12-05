// Editorial layer (editor's notes, chapter digests, art legends).
// Nothing in this file is part of the original essay; the original text lives in verbatim.ts.

export type VerdictType = 'foundation' | 'refuted' | 'dialectical';

export interface ArtLegendItem {
  k: string;
  v: string;
}

export interface ArtPlate {
  src: string;
  ratio: [number, number];
  orient: 'wide' | 'tall';
  plate: string;
  alt: string;
  caption: string;
  legend: ArtLegendItem[];
}

export interface ManuscriptSection {
  id: string;
  num: string;
  numeral: string;
  code: string;
  title: string;
  subtitle: string;
  paraRange: [number, number];
  verdictBadge: string;
  verdictType: VerdictType;
  summary: string;
  art: ArtPlate;
}

export const HEADING_INDICES = new Set([14, 24, 30, 35, 39, 43]);

// paragraph index -> proposition number (the numbered list 1.–6. in the original)
export const PROPOSITION_LIST: Record<number, number> = { 6: 1, 7: 2, 8: 3, 9: 4, 10: 5, 11: 6 };

export const HERO_ART = {
  dark: './images/hero-obsidian.jpg',
  light: './images/hero-monolith.jpg',
  ratio: [832, 1248] as [number, number],
};

export const EDITORIAL_SECTIONS: ManuscriptSection[] = [
  {
    id: 'preamble',
    num: '序论',
    numeral: '序',
    code: 'PROLOGUE',
    title: '序论：概念界定与六大命题',
    subtitle: '先界定“学历”是什么，再梳理“学历论者”的六点观点',
    paraRange: [0, 13],
    verdictBadge: '前提 · 界定',
    verdictType: 'foundation',
    summary:
      '原文声明：在价值观层面评价这类观点的对错没有意义，本文只在逻辑与事实上检验它们。先把“学历”界定为——在得到公权力许可的教育机构中，完成其规划的系统性学习后，由法定权威提供依据与证明的书面认可，并指出公立与私立在本质与法律层面等同；再归纳出学历论者观点的六点，并指出他们在事实上具备强烈的确定性和绝对性。',
    art: {
      src: './images/preamble-diploma-anatomy.jpg',
      ratio: [1248, 832],
      orient: 'wide',
      plate: 'PLATE · 00',
      alt: '学历的解剖：机构、规划、印信与书面凭证四层叠合的爆炸视图',
      caption: '图 I · 学历的解剖：把一张证书拆开，只剩四层——机构、规划、印信、纸。',
      legend: [
        { k: '石质机构门面', v: '对应“得到公权力许可的教育机构”' },
        { k: '方格课程卷轴', v: '对应“其规划的系统性学习”' },
        { k: '火漆印信', v: '对应“法定权威提供确定性的依据与证明”' },
        { k: '空白证书', v: '对应“书面认可”' },
      ],
    },
  },
  {
    id: 'prop-1',
    num: '命题（一）',
    numeral: '壹',
    code: 'CRITIQUE · I',
    title: '高学历源自高智力',
    subtitle: '适应与服从、跨领域智力的二难、智商测试的同构循环，以及现实中获取学历的路径',
    paraRange: [14, 23],
    verdictBadge: '站不住脚',
    verdictType: 'refuted',
    summary:
      '获取学历所筛选的是对特定教育模式的适应与服从，而非普遍意义上的智力。若智力是普遍、跨领域的，高学历者就该能在任意领域复现最高成就，由此引出二难；“教育外成就换取更优学历”的反驳混淆了必要性与可能性；智商测试与教育同构，构成循环论证；现实中既有规避能力要求的路径，也有因客观与主观原因未获高学历的人。',
    art: {
      src: './images/ch1-intelligence-prism.jpg',
      ratio: [1248, 832],
      orient: 'wide',
      plate: 'PLATE · 01',
      alt: '黄铜分拣机与水晶多面体',
      caption: '图 II · 分拣机与棱镜：模具只收合形状的东西，光却能折向每一个领域。',
      legend: [
        { k: '黄铜分拣机', v: '标准化筛选：适应预设框架者通过' },
        { k: '悬空的水晶多面体', v: '广义的智力：宽泛、不止一面' },
        { k: '折射出的金蓝光束与星图', v: '不同领域里互不通用的能力（如语义逻辑与数学逻辑）' },
      ],
    },
  },
  {
    id: 'prop-2',
    num: '命题（二）',
    numeral: '贰',
    code: 'CRITIQUE · II',
    title: '高学历者拥有高文化素养或高道德',
    subtitle: '内部标准的神圣化、“素质”与“道德”的混淆，以及原文列举的七个案例',
    paraRange: [24, 29],
    verdictBadge: '素质可成立 · 道德无证',
    verdictType: 'refuted',
    summary:
      '高级教育机构教授的审美与文化标准是内部预设的、相对封闭的体系，把它外推到全社会，是借权威将自己群体的标准神圣化；学历论者又混淆了“素质”与“道德”——素质是对既定标准的践行程度，道德更内敛，需长期相处或突发情景才能判断。原文结论：学历论者或许确有高素质，但就道德而言结论并不确定，道德无法以学历为之提供证明。',
    art: {
      src: './images/ch2-mask-and-mirror.jpg',
      ratio: [832, 1248],
      orient: 'tall',
      plate: 'PLATE · 02',
      alt: '戴月桂冠的白瓷面具与映出风暴提灯的铜镜',
      caption: '图 III · 面具与镜：能被看见的体面，与要在风浪里才看得清的东西，不是同一件事。',
      legend: [
        { k: '白瓷面具与月桂冠', v: '外显的“素质”与学位光环' },
        { k: '铜镜里风暴中的提灯', v: '内敛、需要情景检验的“道德”' },
        { k: '红金褶皱的织物', v: '权威赋予的体面外衣' },
      ],
    },
  },
  {
    id: 'prop-3',
    num: '命题（三）',
    numeral: '叁',
    code: 'CRITIQUE · III',
    title: '自学通常或永远无法与权威引导下的系统性学习相提并论',
    subtitle: '目的不同、知识不再被垄断，以及学习之外的探索与创新',
    paraRange: [30, 34],
    verdictBadge: '通常不成立',
    verdictType: 'refuted',
    summary:
      '学历要求与自学的目的本就不同，以不同的目的评断不同的进度是无理的；网络交流、自媒体视频、公开课录像与人工智能，让原本被封闭在机构内的知识可以被任何人拥有；学术研究与创新已不在“学习”的范畴，自学者没有系统性学习带来的思维惯性，却更容易遭受轻视、打压乃至成果被盗用。原文结论：这一观点通常在当下的现实里不成立。',
    art: {
      src: './images/ch3-library-without-walls.jpg',
      ratio: [1248, 832],
      orient: 'wide',
      plate: 'PLATE · 03',
      alt: '围墙石塔与星空下的自学者',
      caption: '图 IV · 没有围墙的图书馆：高塔仍在，但书页已经飞出了塔外。',
      legend: [
        { k: '高墙石塔', v: '曾经对知识实际垄断的权威组织' },
        { k: '披风下的孤行者', v: '自学者' },
        { k: '悬浮书页与金色星轨', v: '网络、公开课录像与人工智能' },
      ],
    },
  },
  {
    id: 'prop-4',
    num: '命题（四）',
    numeral: '肆',
    code: 'ANALYSIS · IV',
    title: '学历越好，找到的工作越好',
    subtitle: '社会共识下的现实，以及不断被稀释的含金量',
    paraRange: [35, 38],
    verdictBadge: '核心观点成立 · 含金量被稀释',
    verdictType: 'dialectical',
    summary:
      '原文认为：就社会运行的事实而言，这一命题的核心观点是极其准确的——社会共识与招聘方、应聘者都已基于偏见构成了以学历为准的大环境。但高学历所能带来的利益正在缩水，本科学历有时已无法满足需求，高低学历者不得不同层竞争；高学历是否一定带来好工作，也无法完全确定。学历论者也并不会公然宣称学历可以凌驾于能力之上。',
    art: {
      src: './images/ch4-5-6-credential-inflation.jpg',
      ratio: [832, 1248],
      orient: 'tall',
      plate: 'PLATE · 04',
      alt: '天平上堆叠的火漆文凭与一颗发光钻石',
      caption: '图 V · 天平：堆得再高的文凭，和一颗真正的钻石，各自称出的重量不同。',
      legend: [
        { k: '左盘叠满火漆的文凭卷', v: '被稀释的含金量' },
        { k: '右盘发光的钻石', v: '实际的能力与技艺' },
        { k: '背景中的盾牌', v: '社会共识给予学历的庇护' },
      ],
    },
  },
  {
    id: 'prop-5',
    num: '命题（五）',
    numeral: '伍',
    code: 'ANALYSIS · V',
    title: '高学历者可以或应当具备更高的优越感',
    subtitle: '原文认为这一命题在某种程度上是正确的',
    paraRange: [39, 42],
    verdictBadge: '原文：有底气（成立）',
    verdictType: 'dialectical',
    summary:
      '原文认为：这一命题——学历论者常不自觉显露的立场——在某种程度上是正确的。持此观点者至少肯定了两种情况之一：其一，他们具备适应所得高学历的适应与学习能力；其二，他们的财富或权力足够规避本应拥有的能力。无论哪种，他们都有底气展现优越感。',
    art: {
      src: './images/ch5-gilded-pedestal.jpg',
      ratio: [832, 1248],
      orient: 'tall',
      plate: 'PLATE · 05',
      alt: '基座上的月桂冠，左侧齿轮与标尺，右侧金币与钥匙',
      caption: '图 VI · 基座：同一顶桂冠，下面可能是两种不同的支撑。',
      legend: [
        { k: '左：齿轮与标尺之塔', v: '适应规则与学习能力' },
        { k: '右：金币、钥匙与天鹅绒', v: '财富或权力足以规避能力要求' },
        { k: '中央基座上的月桂冠', v: '优越感' },
      ],
    },
  },
  {
    id: 'prop-6',
    num: '命题（六）',
    numeral: '陆',
    code: 'CRITIQUE · VI',
    title: '在观点交流中，学历可以代替论证判断双方对错',
    subtitle: '“先亮学历”的行为模式，与三点反向自证',
    paraRange: [43, 45],
    verdictBadge: '以行为反证 · 不成立',
    verdictType: 'refuted',
    summary:
      '这一观点多半不直接出现在言论里，而是通过行为表现：要求对方出示学历或声明自己的学历，并按需要移动“学历”的门槛。原文认为这是以学历替代观点合理性，且学历论者的知识储备、论证能力并非一定大于低学历者；这一行为反而使他们在“智力与高学历相符”上存疑，并表现为低素质与低道德。',
    art: {
      src: './images/ch6-paper-shield-duel.jpg',
      ratio: [832, 1248],
      orient: 'tall',
      plate: 'PLATE · 06',
      alt: '举着火漆卷轴当盾牌的人与举提灯的人',
      caption: '图 VII · 盾与灯：一边举起文凭，一边举起论证。',
      legend: [
        { k: '火漆文凭卷轴', v: '拿学历当盾牌' },
        { k: '提灯射出的几何光线', v: '论证本身' },
        { k: '圆形议场', v: '公共交流的场合' },
      ],
    },
  },
  {
    id: 'conclusion',
    num: '结语',
    numeral: '终',
    code: 'EPILOGUE',
    title: '结语：没有新发现，只有梳理',
    subtitle: '作者自述：没有挖掘出惊天动地的真相',
    paraRange: [46, 46],
    verdictBadge: '全篇收束',
    verdictType: 'foundation',
    summary:
      '原文自述：并未挖掘出惊天动地的真相，至多是梳理清晰了对学历的一系列误解，并分析了相关观点的真假与本质，得出可用以反驳现实世界与网络中一些相关错误观点的结论。',
    art: {
      src: './images/epilogue-dawn.jpg',
      ratio: [1280, 720],
      orient: 'wide',
      plate: 'PLATE · 07',
      alt: '裂开的火漆印、散落的文凭与提灯行者',
      caption: '图 VIII · 黎明：印记裂开，文凭落回纸的本来面目，行者提灯走向地平线。',
      legend: [
        { k: '裂开的火漆印', v: '光环被祛魅' },
        { k: '飞散成书页的文凭', v: '凭证回到它本来的样子：一纸认可' },
        { k: '灯火原野上的行者', v: '回到论证与探索' },
      ],
    },
  },
];

export interface Annotation {
  tag: string;
  title: string;
  note: string;
}

// Editor's marginal notes keyed by paragraph index. They paraphrase the original; they do not replace it.
export const ANNOTATIONS: Record<number, Annotation> = {
  0: { tag: '方法', title: '先划边界', note: '原文声明：在价值观层面评价这类观点的对错并不具备意义，本文只在逻辑与事实上检验它们是否合理、源自什么理由、想达成什么目的。' },
  2: { tag: '定义', title: '“学历”的操作性定义', note: '拆开读有四个要件：公权力许可的教育机构；其规划的系统性学习；法定权威提供的确定性依据与证明；书面认可。' },
  3: { tag: '补充', title: '公立与私立等同', note: '资金来源与管理模式不同，不影响学历在本质与法律层面的等同——前提是办学资质获官方授权并受其监管。' },
  5: { tag: '纲领', title: '六点观点', note: '智力归因、文化素养与道德、学习路径、就业、优越感、以学历代论证——下文依序检验。' },
  12: { tag: '诊断', title: '口头弱化，态度绝对', note: '原文指出：学历论者多用修饰与说辞逃避对绝对性的肯定，但从态度、对学历重要性的极度肯定、以学历代替其他因素等行为看，仍具备强烈的确定性和绝对性。' },
  16: { tag: '第一层', title: '适应与服从，不等于智力', note: '基础教育表现为对标准答案的机械记忆与练习，高等教育表现为对既定范式与规则的服从与适应；这些至多是“技能”，不能支持“教育程度越高智力越上乘”。' },
  17: { tag: '第二层', title: '智力跨领域的二难', note: '若智力是普遍、跨领域的，高学历者就应能在其他领域获得与既有最高成就相符的成就：要么他们不知道自己的智力是普遍的，要么知道却不愿运用；若这一前提不成立，则该观点只是主观意见。' },
  18: { tag: '回应反驳', title: '必要性与可能性', note: '批判“高学历一定由高智力决定”，并不等于主张“一定不由高智力决定”。教育外成就换取更优学历的案例，恰说明按教育本身筛选高智力者并不可靠。' },
  19: { tag: '循环', title: '智商测试与教育同构', note: '原文认为：测试最初在学校中、以类似学校教育的方式筛选适应教育的学生，如今仍与教育同构——越适应教育分数越高，分数越高越说明智商高，智商高则学历高。同时原文也承认教育与测试的正面作用。' },
  20: { tag: '现实', title: '规避能力要求的路径', note: '原文先排除贿赂、关系运作、保录、代写论文等违规方式，仍列出赞助捐赠入学、合办大学高学费、国际生优待、在职研究生通道、特长与特殊加分等需付出其他代价的方式。' },
  21: { tag: '反面', title: '有能力却未获高学历', note: '家庭经济、人生变故、情绪起伏等客观因素，与不喜欢、不愿意、不得不结束或放弃等主观因素，都可能使人未获高学历。' },
  26: { tag: '审美', title: '内部框架的外推', note: '原文认为：高级教育机构教授的审美标准是内部预设的、相对封闭的体系；把它扩大为全社会标准，是借权威将自己群体的标准神圣化。' },
  28: { tag: '概念', title: '素质 ≠ 道德', note: '素质：在某一范围内对既定标准的践行程度，是中性概念；道德：更内敛，依赖主动的善举与封闭的价值观，需长期相处或突发情景判断。结论：学历论者或许确有高素质，但就道德而言结论并不确定。' },
  29: { tag: '实证', title: '高学历者的犯罪', note: '原文给出两点：一是与自己应具备的道德水平不符；二是在与自身专业重合的犯罪中，专业知识使所得更多、后果更重、更难察觉。原文同时承认这些可能只是个例，但至少说明道德无法以学历为之提供证明。七个案例的公开情况见下方档案。' },
  32: { tag: '路径', title: '自学者如何补足', note: '原文列举：早些时候可寻觅能交流解答的人求教；如今有网络交流、自媒体视频、公开课录像、人工智能；再加上个人的学习与理解能力。' },
  33: { tag: '创新', title: '“学习”之外', note: '学术研究与创新已不在“学习”的范畴；自学者没有系统性学习带来的思维惯性，但成果更容易遭受轻视、打压、盗用——高学历也无法完全避免。' },
  37: { tag: '稀释', title: '含金量的缩水', note: '承认学历在应聘中的优先与便利；同时指出人口与企业需求等原因使高学历能获取的利益缩水，高低学历者被迫同层竞争。' },
  41: { tag: '分支', title: '两个可能的肯定', note: '原文：持此观点者至少肯定了两种情况之一——具备适应所得学历的能力，或财富、权力足够规避本应拥有的能力。' },
  44: { tag: '现场', title: '“先亮学历”', note: '原文描述：遇到不符合预设答案、主观认为有问题、或单纯不喜欢的观点时，要求对方出示学历或声明自己的学历，再决定是否继续；“学历”还涵盖学校等级、学位与特定成就，门槛多为本科，有时为更猛烈地贬低他人而降为高中。' },
  45: { tag: '反证', title: '三点反向自证', note: '原文：这一行为反而使他们在“智力与高学历相符”上存疑，并表现为低素质与低道德——在交流劣势或想规避智识交锋时，用自己具备的事物去攻击不具备此的对手。' },
  46: { tag: '收束', title: '没有新发现', note: '作者自述：没有挖掘出惊天动地的真相，只是梳理清晰了对学历的一系列误解，并给出可用于反驳相关错误观点的结论。' },
};

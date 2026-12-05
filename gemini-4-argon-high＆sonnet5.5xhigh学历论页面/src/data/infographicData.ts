// Data for the interactive infographics.
// Quoted passages (marked as 原文) are copied from the original essay.
// Everything else is the editor's paraphrase or illustration, and is labelled as such in the UI.

export type Verdict = 'refuted' | 'dialectical';

export interface PropositionItem {
  id: string;
  sectionId: string;
  num: number;
  /** wording of the numbered list item in the original (without the leading number) */
  claim: string;
  verdict: Verdict;
  chip: string;
  judgement: string;
  tags: string[];
  premise: string;
  core: string;
}

export const PROPOSITIONS: PropositionItem[] = [
  {
    id: 'p1',
    sectionId: 'prop-1',
    num: 1,
    claim: '高学历源自高智力。',
    verdict: 'refuted',
    chip: '站不住脚',
    judgement: '原文：“这种观点无论是在逻辑还是经验中都是站不住脚的”',
    tags: ['以偏概全', '循环论证', '混淆必要性与可能性'],
    premise: '完成更高层级的教育，说明智力更高。',
    core: '获取学历筛选的是对特定教育模式的适应与服从；智商测试与教育同构；现实中既有规避能力要求的路径，也有因各种原因未获高学历的人。',
  },
  {
    id: 'p2',
    sectionId: 'prop-2',
    num: 2,
    claim: '高学历者拥有高文化素养或高道德。',
    verdict: 'refuted',
    chip: '素质可成立 · 道德无证',
    judgement: '原文：“就道德而言，结论并不是确定的”',
    tags: ['内部标准神圣化', '混淆“素质”与“道德”'],
    premise: '教育带来更高级的审美与更崇高的道德。',
    core: '内部预设的审美框架被外推为全社会标准；“素质”是对既定标准的践行程度，“道德”更内敛、更难判断；高学历者的犯罪并不更少。',
  },
  {
    id: 'p3',
    sectionId: 'prop-3',
    num: 3,
    claim: '自学通常或永远无法与权威引导下的系统性学习相提并论。',
    verdict: 'refuted',
    chip: '通常不成立',
    judgement: '原文：“通常在当下的现实里不成立”',
    tags: ['目的不同却相比较', '忽视知识获取方式的变化'],
    premise: '离开机构的教师与同侪，个人学习无法达到同样的高度。',
    core: '学历要求与求知兴趣的目的不同；网络、公开课录像与人工智能使知识不再被封闭；研究与创新已超出“学习”的范畴。',
  },
  {
    id: 'p4',
    sectionId: 'prop-4',
    num: 4,
    claim: '学历越好，找到的工作越好。',
    verdict: 'dialectical',
    chip: '核心观点成立 · 含金量被稀释',
    judgement: '原文：“这一部分的核心观点是极其准确的”',
    tags: ['社会共识', '含金量稀释'],
    premise: '学历在求职中具备决定性的地位。',
    core: '社会与招聘方的偏见构成了以学历为准的大环境，所以现实中成立；但高学历带来的利益在缩水，高低学历者被迫同层竞争，未来能否兑现也无法完全确定。',
  },
  {
    id: 'p5',
    sectionId: 'prop-5',
    num: 5,
    claim: '高学历者可以或应当具备更高的优越感。',
    verdict: 'dialectical',
    chip: '原文：有底气（成立）',
    judgement: '原文：“实际上是正确的”',
    tags: ['适应能力', '财富或权力'],
    premise: '高学历者可以或应当有更高的优越感。',
    core: '持此观点者至少肯定了两种情况之一：具备适应所得学历的能力，或财富、权力足够规避本应拥有的能力。',
  },
  {
    id: 'p6',
    sectionId: 'prop-6',
    num: 6,
    claim: '在观点交流中，学历可以代替论证判断双方对错。',
    verdict: 'refuted',
    chip: '以行为反证 · 不成立',
    judgement: '原文：“同时也是低素质与低道德的”',
    tags: ['以学历替代观点的合理性', '常见逻辑谬误名：诉诸权威 / 诉诸人身（编者标注）'],
    premise: '争论中亮出或追问学历，就能判定双方对错。',
    core: '要求对方出示学历、声明自己的学历，并按需要移动“学历”的门槛；这一行为使他们在智力与学历相符上存疑，并显得低素质、低道德。',
  },
];

export interface DefinitionPillar {
  num: string;
  title: string;
  quote: string;
  detail: string;
}

export const DEFINITION_PILLARS: DefinitionPillar[] = [
  {
    num: '一',
    title: '公权力许可的教育机构',
    quote: '“在得到公权力许可的教育机构中”',
    detail: '私立与公立在资金来源或管理模式上存在差异，但只要办学资质获得官方授权并受其监管，给予的学历在本质与法律层面就是等同的。',
  },
  {
    num: '二',
    title: '其规划的系统性学习',
    quote: '“进行其规划的系统性学习后”',
    detail: '学习发生在机构预先规划好的内容与路径之内。',
  },
  {
    num: '三',
    title: '法定权威提供的依据与证明',
    quote: '“由法定权威提供确定性的依据与证明”',
    detail: '学历之所以具有分量，来自法定权威提供的确定性。',
  },
  {
    num: '四',
    title: '书面认可',
    quote: '“从此教育机构得到的……书面认可”',
    detail: '落到实处，它是一份“某人完成了该机构规划的学习”的书面认可。',
  },
];

/* ---------------- Proposition 1 ---------------- */
export interface SieveRow {
  id: string;
  stage: string;
  asked: string;
  skill: string;
  broad: string;
  verdict: string;
}

export const SIEVE_ROWS: SieveRow[] = [
  {
    id: 'f1',
    stage: '基础教育',
    asked: '对标准答案的机械记忆与练习。',
    skill: '记忆力强、适应并善于揣摩教育者的意图、擅长对同类内容举一反三。',
    broad: '智力是宽泛、广义的概念。',
    verdict: '这些至多能被称作“技能”，无法支持“教育程度越高，智力越上乘”。',
  },
  {
    id: 'f2',
    stage: '高等教育',
    asked: '对既定学术范式、特定规则与框架的服从与适应。',
    skill: '对特定教育模式的适应性，与教育机构所需求的服从程度。',
    broad: '智力可能使人在特定领域的基础层面之外获取更大成就。',
    verdict: '获取学历所必须依据的并非超乎他人的智力，二者的联系并非直接。',
  },
  {
    id: 'f3',
    stage: '跨领域检验',
    asked: '“语义逻辑”与“数学逻辑”存在差异。',
    skill: '某个领域的能力无法原封不动套用在另一领域。',
    broad: '若智力是普遍、跨领域的，高学历者就应能在其他领域获得相符的成就。',
    verdict: '由此推出二难：要么不知自己的智力是普遍的，要么知道却不愿运用；若前提不成立，则只是主观意见。',
  },
  {
    id: 'f4',
    stage: '教育外成就',
    asked: '以教育外的成就换取加分、破格录取、特殊渠道转入等。',
    skill: '智力在非教育所需的领域内发挥了超常作用。',
    broad: '批判“一定由高智力决定”，并不等于主张“一定不由高智力决定”。',
    verdict: '这恰说明依照教育本身来筛选高智力者并不可靠。',
  },
];

export interface LoopStep {
  step: string;
  title: string;
  desc: string;
}

export const IQ_LOOP: LoopStep[] = [
  { step: '一', title: '同构的起源', desc: '原文：智商测试最初是为了在学校中，通过逻辑与模式类似于学校教育的方式，筛选适应教育的学生。' },
  { step: '二', title: '依赖后天积累', desc: '除去适应能力，测试在很大程度上依赖后天积累的常识、知识与对相似题目的熟练程度，而非思维本身。' },
  { step: '三', title: '越适应分越高', desc: '测试与教育同构，越适应教育则分数越高。' },
  { step: '四', title: '回到起点', desc: '分数越高越说明智商越高，智商越高则学历越高——原文称之为循环论证。' },
];

export interface UncertaintyGroup {
  title: string;
  items: string[];
}

export const BYPASS_GROUPS: UncertaintyGroup[] = [
  {
    title: '原文先排除的违法违规方式',
    items: ['贿赂教育机构内工作人员', '人际关系运作', '滥用公权力', '与自身能力与成就无关的保录', '论文代写代发', '导师主观的专断裁决'],
  },
  {
    title: '现有法规中需付出其他代价的方式',
    items: ['赞助或捐赠入学', '在合办大学中以高昂学费弥补分数差距', '优待国际生的政策', '在职研究生通道', '艺术、体育等与教育机构所需学习内容无关的特长', '基于自身身份或经历的特殊加分'],
  },
];

export const EXCLUSION_GROUPS: UncertaintyGroup[] = [
  {
    title: '客观因素',
    items: ['家庭经济条件', '人生意外变故', '情绪或情感剧烈起伏', '非义务教育阶段学费大幅提升，因此退学者不乏其人'],
  },
  {
    title: '主观因素（原文指出常被学历论者忽略）',
    items: ['不喜欢获取高学历的过程', '不愿获取高学历', '不得不结束获取高学历的过程', '放弃高学历本身'],
  },
];

/* ---------------- Proposition 2 ---------------- */
export interface EtiquetteRow {
  dimension: string;
  etiquette: string;
  morality: string;
  trick: string;
}

export const ETIQUETTE_ROWS: EtiquetteRow[] = [
  {
    dimension: '是什么',
    etiquette: '中性概念：在某一范围内对既定标准的践行程度，包括职业素质、公共卫生意识、社交礼仪等。',
    morality: '更为内敛与复杂：依赖主动表现的善举，与心中对他人而言封闭的价值观。',
    trick: '两者在某些问题上会做出相似的判断，学历论者借此混淆二者、稀释道德的价值。',
  },
  {
    dimension: '怎么判断',
    etiquette: '表面、即时可见。',
    morality: '通常需长时间相处，或在突如其来的意外、机缘巧合的情景中才能判断，且带有相当大的主观成分。',
    trick: '一个人的恶劣行为也可能源于习惯、环境、经历，弄清原因费时费力，于是常被直接判定为道德缺陷。',
  },
  {
    dimension: '与高学历的关系',
    etiquette: '高学历者擅长适应框架与规则，且对社会规范了解更深，说他们是高素质的有一定理由。',
    morality: '结论并不确定，也不一定符合学历论者预设的答案。',
    trick: '把不随地吐痰、公共场合不喧嚷、握手鞠躬都划入道德，并认定遵守规范就是道德高尚。',
  },
  {
    dimension: '这样推会怎样',
    etiquette: '若把机构内部自行设计的形式理解成普遍的素质要求，任何人都能指责任何人素质低下。',
    morality: '若遵守规范即道德高尚，则利用、曲解规范，寻找漏洞，在规范外伤害他人的“高道德者”就该成为所有人的榜样。',
    trick: '但这似乎在所有层面上违背了大众的一切标准。',
  },
];

export const CRIME_POINTS = [
  { n: '一', t: '与应具备的道德水平不符', d: '无论是因为认知错乱、扭曲，还是明知故犯，都证明他们本应比同类型的低道德犯罪者更高的道德与实际情况出现了落差。' },
  { n: '二', t: '专业知识放大了后果', d: '在与自身学科或擅长领域重合的犯罪类型里，高学历者具备其他犯罪者未有的专业知识与独特认知，获取更多非法所得，造成更严重后果，也更难被察觉。' },
];

export interface SourceLink {
  label: string;
  url: string;
}

export interface CaseFile {
  id: string;
  name: string;
  credential: string;
  school: string;
  facts: string[];
  outcome: string;
  sources: SourceLink[];
}

export const CASE_FILES: CaseFile[] = [
  {
    id: 'guowensi',
    name: '郭文思',
    credential: '本科在读',
    school: '北京工业大学',
    facts: [
      '2004年8月与女友争执，将其闷死并自首；2005年被判无期徒刑。北京工业大学曾出具在校表现证明，建议从轻。',
      '服刑期间获九次减刑，2019年7月24日释放。后北京市高级人民法院裁定这九次减刑均系不正当手段获得，予以撤销。',
      '2020年3月14日，在北京一家超市因佩戴口罩问题，将一位72岁的老人殴打致死。',
    ],
    outcome: '2021年一审判处死刑，经二审、最高人民法院核准，2022年3月2日执行。',
    sources: [
      { label: '维基百科 · 郭文思', url: 'https://zh.wikipedia.org/zh-hans/%E9%83%AD%E6%96%87%E6%80%9D' },
      { label: '观察者网', url: 'https://www.guancha.cn/politics/2022_03_02_628371.shtml' },
    ],
  },
  {
    id: 'yaojiaxin',
    name: '药家鑫',
    credential: '本科大三在读',
    school: '西安音乐学院键盘系',
    facts: ['2010年10月，驾车撞伤骑车女子后持刀将其刺死；同年10月22日被抓获。'],
    outcome: '2011年4月一审判处死刑，5月二审维持原判，6月7日执行。',
    sources: [{ label: '维基百科 · 药家鑫案', url: 'https://zh.wikipedia.org/zh-hans/%E8%8D%AF%E5%AE%B6%E9%91%AB%E6%A1%88' }],
  },
  {
    id: 'majiajue',
    name: '马加爵',
    credential: '本科（生物技术专业，2000级）',
    school: '云南大学生命科学学院',
    facts: ['2004年2月上旬因打牌发生争执；2月13日至15日，用锤先后杀害4名同学，并把尸体藏进宿舍衣柜。'],
    outcome: '2004年6月17日云南省高级人民法院核准死刑，随后执行。',
    sources: [{ label: '百度百科 · 2004年马加爵故意杀人案', url: 'https://baike.baidu.com/item/2004%E5%B9%B4%E9%A9%AC%E5%8A%A0%E7%88%B5%E6%95%85%E6%84%8F%E6%9D%80%E4%BA%BA%E6%A1%88/67419502' }],
  },
  {
    id: 'wuxieyu',
    name: '吴谢宇',
    credential: '本科（案发时在校）',
    school: '北京大学',
    facts: [
      '2015年7月10日，在福州家中用哑铃杠将母亲杀害，此后对尸体作多层覆盖处理。',
      '随后谎称母亲陪同赴美交流学习，骗取亲友7人共144万元，并伪造辞职信向母亲单位递交辞呈。',
    ],
    outcome: '法院认定犯故意杀人罪、诈骗罪、买卖身份证件罪；2023年二审维持死刑，2024年1月执行。',
    sources: [
      { label: '京报网（二审）', url: 'https://news.bjd.com.cn/2023/05/30/10447861.shtml' },
      { label: '联合早报（一审）', url: 'https://www.zaobao.com.sg/news/china/story20210827-1186857' },
    ],
  },
  {
    id: 'linsenhao',
    name: '林森浩',
    credential: '医学硕士研究生（2010级）',
    school: '复旦大学上海医学院',
    facts: [
      '2013年3月31日，向宿舍饮水机内投放此前做动物实验时用过的剧毒化学品二甲基亚硝胺，室友黄洋于4月16日去世。',
      '最高人民法院复核认定：其明知该物质剧毒，且在被害人救治期间仍刻意隐瞒真相、编造谎言。',
    ],
    outcome: '2014年一审判处死刑，2015年12月执行。',
    sources: [
      { label: '新华网', url: 'http://www.xinhuanet.com/politics/2015-12/12/c_128522659.htm' },
      { label: '百度百科 · 复旦投毒案', url: 'https://baike.baidu.com/item/%E5%A4%8D%E6%97%A6%E6%8A%95%E6%AF%92%E6%A1%88/2129522' },
    ],
  },
  {
    id: 'chenliren',
    name: '陈立人',
    credential: '电子信息工程学士 / 计算机科学硕士',
    school: '清华大学 · 加州大学圣迭戈分校（曾任谷歌软件工程师）',
    facts: [
      '2024年1月16日，美国加州圣克拉拉县一处住所内，其妻于轩一遇害身亡；他被逮捕并被控谋杀。',
      '据美国警方与检方通报及媒体报道，他被指用手反复击打妻子头部致死。',
    ],
    outcome: '据2025年6月的报道，预审法官裁定证据足以支持谋杀指控，案件进入正式审判；最终裁判以司法为准。',
    sources: [
      { label: '羊城晚报', url: 'https://news.ycwb.com/2024-01/27/content_52469167.htm' },
      { label: '星岛环球网（2025年6月）', url: 'https://www.stnn.cc/c/2025-06-26/3991962.shtml' },
    ],
  },
  {
    id: 'chendanlei',
    name: '陈丹蕾',
    credential: '化学工程本科 / 留美硕士研究生',
    school: '清华大学 · 美国普渡大学',
    facts: [
      '1995年以四川省高考总分第五名考入清华大学化工系，2000年本科毕业后获普渡大学全额奖学金赴美。',
      '2004年12月刺伤丈夫何雷并被美方起诉；2005年8月20日在美国住处枪杀何雷并弃尸，后持何雷的护照回国，在上海被查获。',
    ],
    outcome: '2006年上海市第一中级人民法院以故意杀人罪判处死刑，缓期二年执行。',
    sources: [
      { label: '中国新闻网 / 新浪新闻（2006）', url: 'https://news.sina.cn/sa/2006-09-07/detail-ikkntiam7754763.d.html?vt=4' },
    ],
  },
];

/* ---------------- Proposition 3 ---------------- */
export interface EraStage {
  id: string;
  name: string;
  tag: string;
  monopoly: number;
  access: number;
  institution: string;
  autodidact: string;
  quote: string;
}

export const ERAS: EraStage[] = [
  {
    id: 'feudal',
    name: '封建时代',
    tag: '原文：学历论者“心意”所向的时代',
    monopoly: 5,
    access: 1,
    institution: '存在对知识具备实际垄断的权威组织。',
    autodidact: '难以越过这道垄断。',
    quote: '至少，在时光机发明前，在学历论者们能够回到更符合他们的心意的、存在对知识具备实际垄断的权威组织的封建时代前，他们应当是没有理由以这一部分所批判的观点为由而讽刺自学者的。',
  },
  {
    id: 'earlier',
    name: '早些时候',
    tag: '原文：“在早些时候”',
    monopoly: 3,
    access: 3,
    institution: '教育机构的最大区别在于有高水平的教育者再教育受教育者，且能与相等水平的人交流探讨。',
    autodidact: '依靠已固定的知识学习与思考；若有耐心与机遇，仍可寻觅到能交流解答的人求教。',
    quote: '在早些时候，若是有耐心与机遇，依然可以寻觅到具备交流与解答的人求教；',
  },
  {
    id: 'now',
    name: '现在',
    tag: '原文：“而到了现在”',
    monopoly: 1,
    access: 5,
    institution: '原本只存在于机构内的知识挣脱了束缚。',
    autodidact: '网络交流、自媒体视频、公开课堂录像、人工智能；再加上自身的学习与理解能力。',
    quote: '而到了现在，网络交流、自媒体视频、公开的课堂录像、人工智能等因素，几乎让此类学历论者误以为只存在于自己所处的封闭世界内的知识挣脱了束缚，彻底能够被任何人拥有。',
  },
];

/* ---------------- Proposition 4 ---------------- */
export interface CredentialStage {
  id: string;
  name: string;
  consensus: number;
  benefit: number;
  overlap: number;
  quote: string;
}

export const CREDENTIAL_STAGES: CredentialStage[] = [
  {
    id: 'ideal',
    name: '理想中的状况',
    consensus: 5,
    benefit: 5,
    overlap: 1,
    quote: '高学历在应聘中的优先与便利以及拥有切实的更优越待遇的可能性，显然是毋容置疑的。',
  },
  {
    id: 'reality',
    name: '现实',
    consensus: 5,
    benefit: 3,
    overlap: 4,
    quote: '高学历者能够借由自己的高学历而获取的利益正在不断缩水，高学历的含金量正在不断被稀释，以至于本科学历有时已无法满足受教育者自己以及招聘者的需求。',
  },
  {
    id: 'future',
    name: '现在乃至未来',
    consensus: 5,
    benefit: 2,
    overlap: 4,
    quote: '所以关于现在乃至于未来，高学历是否一定带来高新工作，其实也是一个无法完全确定的问题。',
  },
];

/* ---------------- Proposition 5 ---------------- */
export interface Branch {
  id: string;
  badge: string;
  title: string;
  points: string[];
  verdict: string;
}

export const BRANCHES: Branch[] = [
  {
    id: 'adapt',
    badge: '肯定其一',
    title: '他们具备适应所得高学历的适应与学习能力',
    points: [
      '在大众对学历存在普遍主观误解的社会环境中，成功证明了自己适合高等的正规教育。',
      '大众与他们本身知晓：完成这样的教育可以带来由权威提供确凿证据的学识与能力的证明。',
      '因而能在社会中获取更多的尊重与权利，且更容易获利。',
    ],
    verdict: '原文评价：在这一点上，他们是幸运的，也是有能力的、努力的。',
  },
  {
    id: 'power',
    badge: '肯定其二',
    title: '他们的财富或权力足够规避本应拥有的能力',
    points: [
      '这证明他们拥有前一种人不具备的其他方面的条件与底气。',
      '在前者以及大众的情绪化或非深度思考中，这样的条件反而相较于前者更为优越。',
    ],
    verdict: '原文评价：他们获得了不一定需要的证明，而这证明也不一定能够维持与增加他们已拥有的东西。',
  },
];

export const BRANCH_CLOSING =
  '故此，有关于优越感方面，高学历者，尤其其中的学历论者自然是有底气展现自己的优越感的。';

/* ---------------- Proposition 6 ---------------- */
export interface DebateScenario {
  id: string;
  label: string;
  what: string;
  excuse: string;
  essence: string;
}

export const DEBATE_COMMON = {
  trigger: '出现了不符合他们认知中的正确答案，又或主观认为存在问题，乃至于他们单纯不喜欢他人观点的情况下，便会要求对方出示学历，或声明自己的学历，然后开始或继续交流。',
  threshold: '“学历”不仅特指学历层级，也涵盖学校等级、具体学位，乃至教育体系和学术领域内的具体、特别的成就；多被认定为本科学历，有时因需要更猛烈地贬低他人而降为高中学历。',
};

export const DEBATE_SCENARIOS: DebateScenario[] = [
  {
    id: 'lower',
    label: '对方学历低于自己',
    what: '他们在接下来的交流中更加自信，且具备了立于高点的理由与事实，也可能直接结束交流；即使对方观点具有创新性、论述更为合理，也以没有接受过正规的系统性教育为由单方向否决，或试图削弱对方话语权。',
    excuse: '被指出真实目的后，以对方言论过于荒谬、自己不愿浪费时间等理由进行反驳。',
    essence: '在交流处于劣势，或想要规避智识交锋时，使用自己具备的独特事物去攻击不具备此的对手。',
  },
  {
    id: 'equal',
    label: '对方学历等于或高于自己',
    what: '他们在保持怀疑的情况下，还可能进一步要求对方证明。',
    excuse: '原文：大部分学历论者都不愿承认，要求对方出示或宣告学历是在以学历替代观点的合理性。',
    essence: '以行为本身以及网络上广泛的案例判断，事实与他们通过伪装试图逃避的事实有所出入。',
  },
  {
    id: 'winning',
    label: '自己处于优势时',
    what: '除去在对等或劣势时，这类学历论者还会在优势时依然质问或嘲讽他人的学历。',
    excuse: '（原文未涉及）',
    essence: '将基于错误认知而构筑的封闭学识环境中的内容，误解或强行宣称为一种体现在智力、社会地位、学习能力上的优越性，并以此贬低在能力与智力上不一定落后于他们的人。',
  },
];

export const TRIPLE_REFUTATION = [
  { k: '智力', v: '在智力与高学历相符这件事上存疑' },
  { k: '素质', v: '低素质' },
  { k: '道德', v: '低道德' },
];

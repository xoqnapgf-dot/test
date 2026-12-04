export type Deck = 'rws' | 'marseille';
export type PersonId = 'umiri' | 'nyamu' | 'sakiko' | 'uika' | 'mutsumi';
export type ArtKind =
  | 'tower'
  | 'temperance'
  | 'hanged'
  | 'wheel'
  | 'strength'
  | 'justice'
  | 'judgement'
  | 'lovers'
  | 'devil'
  | 'world'
  | 'unknown';

export interface Person {
  id: PersonId;
  name: string;
  shortName: string;
  latin: string;
  color: string;
  role: string;
  index: number;
  anchor?: number;
  headline: string;
  summary: string;
  evidence: string;
  support: string;
  limitation: string;
  alternatives: string;
  verdict: string;
  sources: number[];
}

export const people: Person[] = [
  {
    id: 'umiri',
    name: '八幡海铃',
    shortName: '海铃',
    latin: 'Timoris',
    color: '#769dbd',
    role: '明确接受授封',
    index: 0,
    headline: '有翅膀，却未必属于高塔。',
    summary: '站位外推指向 XVI 高塔；购物袋的翅膀意象，则让节制与审判成为不能跳过的竞争解释。',
    evidence: '第 8 话记录可以定位海铃购物、拜访若麦和推动重组的情节。但“购物袋构成翅膀”目前仅来自你的画面观察，尚未取得该原始帧。',
    support: '如果采用统一的等差规则，海铃必然落在 16。她经历过乐队关系的瓦解，冷静专业的表象也在重组过程中动摇，与高塔的“既有结构崩塌”有主题共鸣。',
    limitation: '这种崩塌并不专属于海铃。更重要的是，韦特高塔的核心图像是雷击、塔冠与坠落者，没有翼状主体。若双翼是明确的牌面引用，XVI 的图像解释就会受到挑战。',
    alternatives: 'XIV 节制需要进一步比对双杯、水流和水陆双足；XX 审判需要号角、召唤或苏醒群像。VI 恋人、XV 恶魔和 X 的四角有翼生物，都说明“有翅膀”不是唯一识别码；XXI 的四角意象还可作结构比较。',
    verdict: '暂不锁牌。优先复核完整构图，而不是为了保住数列，把翅膀解释成高塔的隐藏细节。',
    sources: [4, 6],
  },
  {
    id: 'nyamu',
    name: '祐天寺若麦',
    shortName: '若麦',
    latin: 'Amoris',
    color: '#c187aa',
    role: '明确接受授封',
    index: 1,
    headline: '节制，是外推结果，不是性格判词。',
    summary: '若麦对应 XIV，是这条数列的必要结果；目前还没有独立的节制牌面线索把它锁定。',
    evidence: '第 13 话，若麦与海铃明确接受祥子的授封。主创访谈将她写为能直接反驳祥子、野心强而且主张一致的人，并没有给出塔罗对应。',
    support: '在中心 12、右邻 10 的等差模型里，左邻只能是 14。若把节制理解为调和不同立场，也可以与她对乐队生存方式的坚持产生主题联系。',
    limitation: '“调和”很容易适配许多角色，不能成为独立证据。她的冲突性也不能靠临时引入“节制逆位”自动消解；正逆位同样需要画面或文本依据。',
    alternatives: '揭面行为与 XVI 高塔的突变、假象破裂更容易形成叙事类比；Amoris 的“爱”也能使 VI 恋人成为语言层面的候选。但两者都不能凭一个词就确证。',
    verdict: '保留 XIV 作为站位候选，证据等级低于独立图像对应。不要把“受封骑士”自动换成小阿尔卡那骑士牌。',
    sources: [1, 2, 3, 4],
  },
  {
    id: 'sakiko',
    name: '丰川祥子',
    shortName: '祥子',
    latin: 'Oblivionis',
    color: '#d1b3bf',
    role: '授封者／舞台中心',
    index: 2,
    anchor: 12,
    headline: '中心是 XII，不意味着整副牌以她折叠。',
    summary: '本次沿用你给出的“祥子 = XII 倒吊人”作为锚点；交叉的光让她突出，却不会自行编码出牌号。',
    evidence: '祥子在终章以遗忘之神的角色授封，并宣告唯独自己不会遗忘。你的倒吊人对应在本页作为题设使用，不标成查到的官方五人对应表。',
    support: '倒吊人的牺牲、受困与视角转换，能够与祥子承担他人人生、又被自身责任束缚的叙事互相照应。中心交叉光也与她承受多重关系的结构相容。',
    limitation: '韦特倒吊人的典型构图是倒悬于 T 形木架的人物，不是单纯的 X。若要把 X 读成 XII，还必须说明两个 I 来自哪里、为何忽略另外两道竖光，以及具体的阅读顺序。',
    alternatives: '交叉光可以强调叙事中心、束缚或关系交汇，而不必是罗马数字。这一读法与 XII 锚点并不冲突，也不要求为每道光赋一个数。',
    verdict: '保留 XII 锚点，但不让它替代“等差”“折叠”“五人各有固定一牌”等额外规则的证据。',
    sources: [1, 2, 4],
  },
  {
    id: 'uika',
    name: '三角初华',
    shortName: '初华',
    latin: 'Doloris',
    color: '#c6b484',
    role: '与神的关系被否定',
    index: 3,
    anchor: 10,
    headline: '重复回到乐园，是比亮度更有力的线索。',
    summary: '沿用“初华 = X 命运之轮”作为第二锚点。终章的反复返回与遗忘，比金色光柱的亮暗更能支持循环主题。',
    evidence: '第 13 话，Doloris 开场自称“悲伤的骑士”；祥子随后指出她已经多次返回乐园，并说“你不是我的骑士”。这里否定的是与祥子的关系，不等于她从未被称为骑士。',
    support: '命运之轮的循环、转折与无法一次摆脱的命运，可与“每次遗忘后又重新回来”的对白相互照应。这是可定位的文本线索，不依赖两束灯是否真的更亮。',
    limitation: '叙事中的重复不是命运之轮独有的属性，也不能反过来证明其余四人同属一条牌号数列。本页仍把 X 标为你提供的锚点，而非新增的官方确证。',
    alternatives: '她不只是被神授封的普通追随者，而是不断寻回神、让遗忘失效的人。即使不读数字，这也能解释她在舞台关系中的特殊性。',
    verdict: 'X 可作为本次推演起点；重复返回的对白提供主题支持，但未验证的灯光亮度不应提升它的证据等级。',
    sources: [1, 2, 4],
  },
  {
    id: 'mutsumi',
    name: '若叶睦',
    shortName: '睦',
    latin: 'Mortis',
    color: '#85a88d',
    role: '被称为死亡骑士',
    index: 4,
    headline: '先确定牌制，再谈 VIII 是什么。',
    summary: '等差模型把睦放在 8；但韦特的 VIII 是力量，马赛传统的 VIII 通常是正义。数字还不是完整的牌义。',
    evidence: '第 13 话，若麦称 Mortis 为“死亡的骑士”。主创访谈说明，Mortis 的死亡主题后来与“人格之死”的描写接合，但没有宣布她就是 XIII 死神牌。',
    support: '若采用韦特牌序，力量牌中人与狮子的关系，可与自我和压倒性才能之间的关系作主题类比。这个类比不应被当成现实医学诊断，也没有实际狮子图像来锁定。',
    limitation: '马赛牌序会将同一个 8 解释为正义。终幕的镜与剑也不能直接变成天平。没有确定作品引用哪套牌制之前，“睦 = VIII 力量”仍是双重条件结论。',
    alternatives: 'XIII 死神有 Mortis 的词义和“生命建立于无数死亡之上”的台词支持，作为叙事候选比凭站位猜牌更直接；但名称与牌面仍然是两层证据。',
    verdict: 'VIII 与 XIII 都应保留。若能找到独立的死神牌面，就应回头检验整条等差模型，而不是把 13 强行挪成 8。',
    sources: [1, 2, 3, 4, 5],
  },
];

export interface TarotCard {
  number: number;
  roman: string;
  name: string;
  english: string;
  art: ArtKind;
}

const cards: Record<number, TarotCard> = {
  8: { number: 8, roman: 'VIII', name: '力量', english: 'STRENGTH', art: 'strength' },
  10: { number: 10, roman: 'X', name: '命运之轮', english: 'WHEEL OF FORTUNE', art: 'wheel' },
  12: { number: 12, roman: 'XII', name: '倒吊人', english: 'THE HANGED MAN', art: 'hanged' },
  14: { number: 14, roman: 'XIV', name: '节制', english: 'TEMPERANCE', art: 'temperance' },
  16: { number: 16, roman: 'XVI', name: '高塔', english: 'THE TOWER', art: 'tower' },
};

export function getCard(number: number | undefined, deck: Deck): TarotCard {
  if (number === undefined) {
    return { number: -1, roman: '?', name: '尚不可确定', english: 'AN OPEN QUESTION', art: 'unknown' };
  }
  if (number === 8 && deck === 'marseille') {
    return { number: 8, roman: 'VIII', name: '正义', english: 'JUSTICE', art: 'justice' };
  }
  return cards[number];
}

// Positions are ordinal slots, not measured distances in a screenshot.
export function solveSequence(): number[] {
  const anchors = people.filter((person) => person.anchor !== undefined);
  const [first, second] = anchors;
  const step = (second.anchor! - first.anchor!) / (second.index - first.index);
  return people.map((person) => first.anchor! + step * (person.index - first.index));
}

export function getPersonCard(person: Person, deck: Deck, useSequence: boolean): TarotCard {
  return getCard(useSequence ? solveSequence()[person.index] : person.anchor, deck);
}

export function toRoman(number: number): string {
  if (number === 0) return '0';
  let remaining = number;
  let result = '';
  const values: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  for (const [value, symbol] of values) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }
  return result;
}

export const sources = [
  {
    id: 1,
    category: 'story',
    type: '剧情整理',
    title: 'Ave Mujica 剧情总纲 · 整合版',
    author: 'xoqnapgf-dot / bangdream',
    description: '用于定位第 8、13 话的动作与台词。属于二次整理，不等同于官方塔罗设定。',
    url: 'https://github.com/xoqnapgf-dot/bangdream/blob/main/资料库/00_剧情区/02_AveMujica动画/AveMujica_剧情总纲_整合版.md',
  },
  {
    id: 2,
    category: 'story',
    type: '逐话记录',
    title: '第 13 话记录：骑士称谓、授封与反复返回',
    author: '辻（カモネギ） / note',
    description: '与剧情总纲对照骑士台词。作者的感想及外部 AI 猜测不作为本页证据。',
    url: 'https://note.com/srx40090/n/n36afe28d699e',
  },
  {
    id: 3,
    category: 'story',
    type: '主创访谈',
    title: '柿本广大回顾制作幕后 · 第二篇',
    author: 'Febri / 2025.04.01',
    description: '确认角色主题的创作过程、Mortis 的死亡主题及若麦的设计。该访谈未给出五人塔罗对应。',
    url: 'https://febri.jp/topics/https-febri-jp-topics-topics-bang-dream_ave_mujica_2/',
  },
  {
    id: 4,
    category: 'tarot',
    type: '塔罗原文',
    title: 'The Pictorial Key to the Tarot · Part II',
    author: 'A. E. Waite / 1910 / Wikisource',
    description: '用于比对倒吊人、节制、恶魔、高塔与审判的图像要素。牌义参照不是动画创作意图的证据。',
    url: 'https://en.wikisource.org/wiki/The_Pictorial_Key_to_the_Tarot/Part_2',
  },
  {
    id: 5,
    category: 'tarot',
    type: '牌序参照',
    title: 'Strength：VIII 与 XI 的牌序差异',
    author: 'Wikipedia / 参考文献见原页',
    description: '韦特将力量与正义的传统编号互换。用于提醒数字推导必须先指定牌制。',
    url: 'https://en.wikipedia.org/wiki/Strength_(tarot_card)',
  },
  {
    id: 6,
    category: 'story',
    type: '逐话记录',
    title: '第 8 话记录：海铃购物与推动重组',
    author: '辻（カモネギ） / note',
    description: '定位购物与重组场景。此记录本身不能确证购物袋的双翼构图，也不能量化光柱亮度。',
    url: 'https://note.com/srx40090/n/nb49d8539795d',
  },
];

export const reasoning = [
  {
    id: 'difference',
    title: '真正需要证明的，是“每一格都差 2”。',
    label: '等差规则',
    paragraphs: [
      '令左至右的站位序号为 i = 0、1、2、3、4。祥子在 i = 2，编号 12；初华在 i = 3，编号 10。如果额外假设牌号与站位序号呈线性关系，那么公差必然为 -2，得到 n(i) = 12 - 2(i - 2)。',
      '因此 16、14、12、10、8 是这个模型里的唯一解，不需要再侧看或折叠。但两点总能确定一条直线，不能用这两个锚点再次“验证”自己拟合出的规则。这里的间隔是站位序号，并非已量过的舞台物理距离。',
      '额外前提还包括：五人的牌来自同一套牌制、这次站位确实按牌号编码、一个角色在这幅构图里有一张可比较的牌。XII 讨论的是编号 12，不是把 0 号愚者计入后的排列顺位。',
    ],
  },
  {
    id: 'folding',
    title: '以 12 为轴，能折叠局部，不能折叠整副牌。',
    label: '折叠解释',
    paragraphs: [
      '围绕 12 的数值镜像是 f(n) = 24 - n，所以 10 与 14、8 与 16 确实两两对称。这只是五个所选数字的局部对称，与等差序列相容；它不是另一份独立证据。',
      '如果只要求镜像、不要求等差，最外侧的牌仍然不确定：设睦的编号为 t，海铃就为 24 - t。6 与 18、8 与 16 等都能满足对称，所以“以祥子为轴”本身推不出最外侧必须是 8 和 16。',
      '通常的大阿尔卡那是 0 至 21。以 12 反射，会把 0、1、2 送到 24、23、22，越出牌号范围。整段 0 至 21 的数值中线是 10.5；只取 1 至 21，中线是 11，都不是 12。',
      '因此，“0-11 与 13-24/25 折叠”必须另外引入常规牌组之外的编号。可以讨论局部镜像构图，但不应把额外数字说成塔罗本身提供的规则。把画面旋转或镜像，也不会增加新的牌号信息。',
    ],
  },
  {
    id: 'cross',
    title: '一束 X 形交叉光，不会自动写出 XII。',
    label: '罗马数字',
    paragraphs: [
      '把交叉光读作罗马数字 X，是可能的视觉联想，却还不是唯一读法。它首先也能强调祥子的中心性、束缚或几种关系在她身上的交汇。',
      '若要由它读出 XII，必须说明两道 I 的选择与阅读顺序。只取较亮的两柱、忽略另两柱，会额外加入一条尚未验证的筛选规则；空间上 I-X-I 的排列也不是标准写法 XII，不能不说明就重新排序。',
      '即使真的确认某处写的是 X 或 XII，那也只支持被编码的对象或画面，不会自行推出“相邻角色差 2”。光束的数量、牌号的差和人物的站位，是三个需要分别论证的层次。',
    ],
  },
  {
    id: 'knights',
    title: '两人被授封，不等于只有两人被称为骑士。',
    label: '舞台关系',
    paragraphs: [
      '第 13 话中，Timoris 与 Amoris 明确接受授封。但 Doloris 开场自称“悲伤的骑士”，Mortis 也被称为“死亡的骑士”。初华后来得到“你不是我的骑士”的回应，区别在于与遗忘之神的关系，而非一开始根本没有骑士称谓。',
      '因此，若你描述的站位与这段终章对应，它反而可能把两名明确授封者放在一侧，把关系较特殊的两人放在另一侧。它不需要是“两位守卫各站女神一边”的对称护卫图。睦的最终身份仍应结合镜与剑的具体镜头复核。',
      '这种关系分组比数字编码少用几个前提，但仍只是解释，不能独立锁牌。普通剧中骑士与小阿尔卡那宫廷牌不是同一概念；后者还需要权杖、圣杯、宝剑、星币等花色证据。',
    ],
  },
  {
    id: 'brightness',
    title: '亮暗可以提示重点，还不足以承担计数。',
    label: '光柱亮度',
    paragraphs: [
      '粉色与金色“似乎更亮”的观察先保留，不把它当成已测量事实。色相本身、画面曝光、光晕、背景对比与视频压缩，都可能改变人眼感受到的亮度。这里暂将你描述中的绿色光柱归于睦，原文第二次“祐天寺若麦”可能是笔误。',
      '要升级这个线索，至少要看同曝光下的连续帧：两柱是否始终被强调，是否与相邻的竖线形成稳定编码，还是只随歌曲与运镜变化。视觉强调也不必等于“这两束才有资格当 I”。',
      '当前没有原始画面与时间点，所以本页不做亮度测量，也不声称已经逐帧核实。先把它记为待验证观察，避免让不确定的亮暗支撑整条牌号推导。',
    ],
  },
];

export const wings: { roman: string; name: string; art: ArtKind; clue: string; limit: string; url: string }[] = [
  {
    roman: 'XIV', name: '节制', art: 'temperance',
    clue: '羽翼天使、双杯之间的水流，一脚在水中，一脚在陆地。',
    limit: '双翼只能给出候选；双杯、倾倒动作与双足环境能明显提高辨识度。',
    url: 'https://en.wikipedia.org/wiki/Temperance_(tarot_card)',
  },
  {
    roman: 'XX', name: '审判', art: 'judgement',
    clue: '云中的天使吹响号角，下方的人群从墓中苏醒。',
    limit: '海铃推动重组可作“召唤”类比，但没有号角与苏醒群像就不能锁定。',
    url: 'https://en.wikipedia.org/wiki/Judgement_(tarot_card)',
  },
  {
    roman: 'VI', name: '恋人', art: 'lovers',
    clue: '上方的羽翼天使，与下方并列的两个人。',
    limit: '关键是上下层的三者关系，不是单独一人的翼状轮廓。',
    url: 'https://en.wikipedia.org/wiki/The_Lovers',
  },
  {
    roman: 'XV', name: '恶魔', art: 'devil',
    clue: '蝙蝠般的双翼、角、锁链，以及下方受缚的两人。',
    limit: '要区分羽翼与膜翼；“角色很阴暗”不构成恶魔牌证据。',
    url: 'https://en.wikipedia.org/wiki/The_Devil_(tarot_card)',
  },
  {
    roman: 'X', name: '命运之轮', art: 'wheel',
    clue: '轮盘与四角的有翼生物，而非中心的一位羽翼天使。',
    limit: '翅膀所在的位置和生物数量都很重要，不能把局部轮廓直接挪用。',
    url: 'https://en.wikipedia.org/wiki/Wheel_of_Fortune_(tarot_card)',
  },
  {
    roman: 'XXI', name: '世界', art: 'world',
    clue: '花环中的人物，与四角的四种生物意象。',
    limit: '需比对环形结构和四角布置。韦特世界的四角主要呈现头部或局部，不能把它们说成中心人物的双翼。',
    url: 'https://en.wikipedia.org/wiki/The_World_(tarot_card)',
  },
];

export const verificationTasks = [
  '定位舞台原始帧，记录话数与时间点',
  '核对连续帧中的光柱颜色、亮度与交点',
  '比对海铃双翼之外的姿态与周边物件',
  '寻找不依赖现有两锚点的第三个牌面证据',
];

export const searchEntries: { title: string; description: string; keywords: string; target: string; person?: PersonId }[] = [
  ...people.map((person) => ({
    title: `${person.name} / ${person.latin}`,
    description: person.summary,
    keywords: `${person.name} ${person.shortName} ${person.latin} ${person.headline} ${person.alternatives}`,
    target: 'characters',
    person: person.id,
  })),
  ...reasoning.map((item) => ({
    title: item.title,
    description: item.paragraphs[0],
    keywords: `${item.title} ${item.label} ${item.paragraphs.join(' ')}`,
    target: `reason-${item.id}`,
  })),
  {
    title: '站位实验：16 - 14 - 12 - 10 - 8',
    description: '关闭等差假设、切换牌制，或镜像查看五人的站位。',
    keywords: '实验 站位 光柱 数列 韦特 马赛 塔罗 16 14 12 10 8',
    target: 'positions',
  },
  {
    title: '资料与出处',
    description: '剧情整理、逐话记录、主创访谈与塔罗图像原文。',
    keywords: '资料 来源 github 原作 官方 证据 Febri Waite',
    target: 'sources',
  },
];
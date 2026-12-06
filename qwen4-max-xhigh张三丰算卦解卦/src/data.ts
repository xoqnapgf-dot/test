export type Bit = 0 | 1;

export interface YaoLine {
  pos: number;
  name: string;
  original: Bit;
  changed: Bit;
  moving: boolean;
  attr: string;
  attrEn: string;
  state: string;
  stateEn: string;
  result: string;
  resultEn: string;
  symbol: string;
  yaoTitle: string;
  yaoText: string;
  gloss: string;
}

/** 爻序自下而上：初、二、三、四、五、上。1 为阳，0 为阴。 */
export const ORIGINAL_BITS: Bit[] = [0, 1, 1, 1, 1, 1];
export const CHANGED_BITS: Bit[] = [0, 0, 1, 0, 1, 0];

export const LINES: YaoLine[] = [
  {
    pos: 1,
    name: "初爻",
    original: 0,
    changed: 0,
    moving: false,
    attr: "少阴",
    attrEn: "Young Yin",
    state: "静",
    stateEn: "Static",
    result: "不变（Yin）",
    resultEn: "Yin",
    symbol: "▇▇ ▇▇",
    yaoTitle: "初六",
    yaoText: "系于金柅，贞吉；有攸往，见凶；羸豕孚蹢躅。",
    gloss: "像车系在金属刹车木上，守正则吉；若纵它前往，便见凶。瘦弱之猪虽弱，仍躁动不安——初生之阴，势虽微而不可纵。",
  },
  {
    pos: 2,
    name: "二爻",
    original: 1,
    changed: 0,
    moving: true,
    attr: "老阳",
    attrEn: "Old Yang",
    state: "动",
    stateEn: "Moving",
    result: "变少阴（Yin）",
    resultEn: "Yin",
    symbol: "▇▇▇▇▇ O",
    yaoTitle: "九二",
    yaoText: "包有鱼，无咎，不利宾。",
    gloss: "包裹中有鱼，能包容、约束初阴，故无咎；但不宜让它外及宾客。宜内守，不宜外扬。",
  },
  {
    pos: 3,
    name: "三爻",
    original: 1,
    changed: 1,
    moving: false,
    attr: "少阳",
    attrEn: "Young Yang",
    state: "静",
    stateEn: "Static",
    result: "不变（Yang）",
    resultEn: "Yang",
    symbol: "▇▇▇▇▇",
    yaoTitle: "九三",
    yaoText: "臀无肤，其行次且，厉，无大咎。",
    gloss: "坐不安席，行又迟疑，处境虽危，却因不进不妄而无大咎。",
  },
  {
    pos: 4,
    name: "四爻",
    original: 1,
    changed: 0,
    moving: true,
    attr: "老阳",
    attrEn: "Old Yang",
    state: "动",
    stateEn: "Moving",
    result: "变少阴（Yin）",
    resultEn: "Yin",
    symbol: "▇▇▇▇▇ O",
    yaoTitle: "九四",
    yaoText: "包无鱼，起凶。",
    gloss: "包裹中已无鱼，所失在内、民心已远；此时妄动则生凶。",
  },
  {
    pos: 5,
    name: "五爻",
    original: 1,
    changed: 1,
    moving: false,
    attr: "少阳",
    attrEn: "Young Yang",
    state: "静",
    stateEn: "Static",
    result: "不变（Yang）",
    resultEn: "Yang",
    symbol: "▇▇▇▇▇",
    yaoTitle: "九五",
    yaoText: "以杞包瓜，含章，有陨自天。",
    gloss: "以高大之杞树护瓜，内含章美而不外露；如此守中正，则有所得若自天而降。",
  },
  {
    pos: 6,
    name: "上爻",
    original: 1,
    changed: 0,
    moving: true,
    attr: "老阳",
    attrEn: "Old Yang",
    state: "动",
    stateEn: "Moving",
    result: "变少阴（Yin）",
    resultEn: "Yin",
    symbol: "▇▇▇▇▇ O",
    yaoTitle: "上九",
    yaoText: "姤其角，吝，无咎。",
    gloss: "遇合走到极处，如以角相接，高亢而难亲近；有憾吝，却因不妄遇而无咎。",
  },
];

export interface Hexagram {
  number: number;
  name: string;
  full: string;
  upper: string;
  upperNature: string;
  lower: string;
  lowerNature: string;
  bits: Bit[];
  guaCi: string;
  tuan: string;
  xiang: string;
  keyword: string;
  role: string;
}

export const BEN_GUA: Hexagram = {
  number: 44,
  name: "姤",
  full: "天风姤",
  upper: "乾",
  upperNature: "天",
  lower: "巽",
  lowerNature: "风",
  bits: ORIGINAL_BITS,
  guaCi: "姤：女壮，勿用取女。",
  tuan: "姤，遇也，柔遇刚也。勿用取女，不可与长也。天地相遇，品物咸章也。刚遇中正，天下大行也。姤之时义大矣哉！",
  xiang: "天下有风，姤；后以施命诰四方。",
  keyword: "遇",
  role: "本卦 · 贞",
};

export const ZHI_GUA: Hexagram = {
  number: 39,
  name: "蹇",
  full: "水山蹇",
  upper: "坎",
  upperNature: "水",
  lower: "艮",
  lowerNature: "山",
  bits: CHANGED_BITS,
  guaCi: "蹇：利西南，不利东北；利见大人，贞吉。",
  tuan: "蹇，难也，险在前也。见险而能止，知矣哉！蹇利西南，往得中也；不利东北，其道穷也。利见大人，往有功也。当位贞吉，以正邦也。蹇之时用大矣哉！",
  xiang: "山上有水，蹇；君子以反身修德。",
  keyword: "止",
  role: "之卦 · 悔",
};

export const METHOD = {
  quote: "三爻变，则占本卦及之卦之彖辞，即以本卦为贞，之卦为悔。前十卦主贞，后十卦主悔。",
  quoteSource: "朱熹《易学启蒙·考变占第四》（据《易学启蒙通释》引）",
  quoteNote: "原文自注：“彖辞为卦下之辞。”即卦辞，不是《彖传》。",
  zhenHui: "贞是事之始，悔是事之终；贞是事之主，悔是事之客。",
  zhenHuiSource: "《朱子语类》（《易学启蒙通释》引）",
  detail:
    "本例初爻不动。依《易学启蒙通释》所举乾卦三爻变之序，“自否至恒为前十卦，自益至泰为后十卦”，后十卦初爻不变、主悔；若据此推，之卦蹇的权重更高。但明清以来对“前十／后十”的推法有异说，胡煦《周易函书》即质疑朱子图序，黄宗羲《易学象数论》亦另立占法。本页不强行定于一尊：两卦卦辞合看，已足见“由遇入止”；若取“主悔”一派，则“止”意更重。无论哪一派，都不以三条动爻的爻辞作主断。",
};

export interface ReadingStep {
  no: string;
  title: string;
  kicker: string;
  paragraphs: string[];
  quote?: string;
  quoteSource?: string;
}

export const READING_STEPS: ReadingStep[] = [
  {
    no: "一",
    title: "先定占法：三爻动，看两卦卦辞",
    kicker: "不混用爻辞法",
    paragraphs: [
      "二、四、上三爻为老阳，动而变阴；初、三、五为少阴少阳，静而不变。动爻恰为三个，按朱熹一系的常法，不逐条读动爻爻辞，而是合看本卦姤与之卦蹇的卦辞：本卦为贞，之卦为悔。",
      "贞可理解为事之始、事之主、在我这一边；悔可理解为事之终、事之客、事情落到外面的样子。放到本问：贞是“我遇到一个关于成仙的强说法”，悔是“这个说法往下走，会落到怎样的处境”。",
    ],
    quote: METHOD.quote,
    quoteSource: METHOD.quoteSource,
  },
  {
    no: "二",
    title: "本卦姤：所遇者强，不可与长",
    kicker: "巽下乾上 · 一阴遇五阳",
    paragraphs: [
      "姤，遇也。风行天下，无物不遇；卦体一阴初生于下，上承五阳，像不期而遇、而其势将渐长的一种力量。“女壮，勿用取女”是古人的譬喻，重点在《彖传》的解释：“不可与长也。”",
      "问“张三丰真的成仙了吗”，所遇正是一个极强的说法：帝王寻访、死而复生、累朝封号、武当祖庭。卦辞不是叫你去论婚嫁，而是提醒：遇到这样的强说，不要立刻与之长久绑定，不要一见面就奉为定论。",
    ],
    quote: "姤，遇也，柔遇刚也。勿用取女，不可与长也。",
    quoteSource: "《周易·姤·彖传》",
  },
  {
    no: "三",
    title: "之卦蹇：见险而能止，知矣哉",
    kicker: "艮下坎上 · 山上有水",
    paragraphs: [
      "三个老阳变阴之后，下卦巽风变成艮山，上卦乾天变成坎水：天风姤成了水山蹇。蹇，难也，险在前也；山止于下，水险于上，是“想往前而前有险”的象。",
      "《彖传》给出的态度不是硬闯，而是“见险而能止，知矣哉”；《大象》又补一句“君子以反身修德”。对应本问：生卒不可考、行迹奇幻、神异叙事难以复核，这就是证据上的“险”。知止，是承认证据到这里就走不动了；反身，是回到史料与方法本身，而不是继续往前编一个更圆的答案。",
      "“利见大人”在本问里可借读为：求教于可靠文献与通晓史料的人，而不是求一个更神奇的说法。“贞吉”则是守正而吉——守住“有多少证据说多少话”的正。",
    ],
    quote: "见险而能止，知矣哉！……山上有水，蹇；君子以反身修德。",
    quoteSource: "《周易·蹇》彖传、大象",
  },
  {
    no: "四",
    title: "合断：由遇入止，不是飞升之象",
    kicker: "姤 → 蹇",
    paragraphs: [
      "从姤到蹇，卦意走的是“遇见强说 → 前路有险 → 止而反身”的路径，而不是“突破形骸、上升成仙”的路径。若一定要把卦象落到这个问题上，它更像一句方法论的提醒：传说可以遇见，结论必须止步于证据。",
      "所以这一卦不能证明张三丰成仙，也不能证明他没有成仙；它给出的是面对这类问题时的态度——不轻信、不硬断，把信仰的尊奉与史实的核验分开。",
    ],
  },
];

export interface MappingRow {
  image: string;
  tradition: string;
  question: string;
  notEntailed: string;
}

export const MAPPING: MappingRow[] = [
  {
    image: "一阴遇五阳",
    tradition: "不期而遇，阴势渐长",
    question: "传说极强，而可核证据相对弱",
    notEntailed: "“肉身不死”为真",
  },
  {
    image: "三阳动而变阴",
    tradition: "刚动转柔，由遇入阻",
    question: "应降低断言强度，从“真的”退回“未证”",
    notEntailed: "事件本身的真假",
  },
  {
    image: "坎险在上，艮止在下",
    tradition: "见险而止，反身修德",
    question: "核查史料、承认不确定，回到方法",
    notEntailed: "信仰本身错误",
  },
];

export type EvidenceCategory = "text" | "legend" | "honor" | "unknown";

export interface Evidence {
  id: string;
  category: EvidenceCategory;
  tag: string;
  title: string;
  source: string;
  quote: string;
  can: string;
  cannot: string;
  note: string;
}

export const EVIDENCE_FILTERS: { key: EvidenceCategory | "all"; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "text", label: "文本可核" },
  { key: "legend", label: "神异叙事" },
  { key: "honor", label: "制度尊奉" },
  { key: "unknown", label: "不可考" },
];

export const EVIDENCE: Evidence[] = [
  {
    id: "e1",
    category: "text",
    tag: "文本可核",
    title: "正史有传，传末却自承“不可考”",
    source: "《明史》卷二百九十九·方伎·张三丰",
    quote: "或言三丰金时人，元初与刘秉忠同师，后学道于鹿邑之太清宫，然皆不可考。天顺三年，英宗赐诰，赠为通微显化真人，终莫测其存亡也。",
    can: "能证明：清初官修《明史》收录了张三丰其人与其传说，并且史臣自己承认其年代、存亡不可确知。",
    cannot: "不能证明：他成仙；也不能把传中籍贯、生卒当作已核实的事实。",
    note: "《明史》成书于清乾隆年间，距明初已数百年；“有传”是文献事实，“传中神异”仍是待考叙事。",
  },
  {
    id: "e2",
    category: "text",
    tag: "交叉文献",
    title: "胡濙寻访：访仙与察建文帝并行",
    source: "《明史》卷一百六十九·胡濙传",
    quote: "五年遣濙颁御制诸书，并访仙人张邋遢，遍行天下州郡乡邑，隐察建文帝安在。",
    can: "能证明：永乐帝的寻访同时带有宗教与政治目的，且《胡濙传》与《张三丰传》可互相印证“遣使访求”一事。",
    cannot: "不能证明：使者找到张三丰并验证其不死；“有人在找”不等于“找到并证实”。",
    note: "两传对出使年份、随行人员的记述略有出入，正说明此事在史料中本就层累而成。",
  },
  {
    id: "e3",
    category: "legend",
    tag: "神异叙事",
    title: "死而复生：明代已流传，而非清人杜撰",
    source: "《大明一统志·凤翔府·仙释》；杨溥《禅玄显教编》（转引）",
    quote: "本朝洪武二十六年九月二十日，自言辞世，留颂而逝。民人杨轨山等置棺验讫，监葬发视之，三丰复生。",
    can: "能证明：至迟在明代天顺年间，张三丰“死而复生”的故事已被地理志与笔记记录。",
    cannot: "不能证明：事件真实发生。《明史》只说“一日自言当死”，不记年月；各文本日期、细节不一，且无独立目击链条。",
    note: "此条据今人整理文转引，未核对《大明一统志》原刻本，标为“转引待核”。即便原文无误，也属神异叙事而非可复核事件。",
  },
  {
    id: "e4",
    category: "honor",
    tag: "制度尊奉",
    title: "天顺赐号：尊奉不等于验证",
    source: "《明史》卷二百九十九·张三丰",
    quote: "天顺三年，英宗赐诰，赠为通微显化真人。",
    can: "能证明：明代国家祀典与道教传统对张三丰的尊崇，以及其在武当信仰中的地位。",
    cannot: "不能证明：受封者仍在人间，更不能证明其肉身不死。诰命可赐生者，也可追赠。",
    note: "封号是制度与信仰的事实，不是对“成仙”这一经验命题的检验结果。",
  },
  {
    id: "e5",
    category: "unknown",
    tag: "不可考",
    title: "生卒与籍贯：诸说并存，史臣断为不可考",
    source: "《明史》张三丰传；后世地方志与今人推断",
    quote: "张三丰，辽东懿州人……或言三丰金时人……然皆不可考。",
    can: "能证明：关于其生活年代与籍贯，史料本身就有多种说法，且正史明言不可考。",
    cannot: "不能证明：任何单一生卒年（如 1247、1248）或籍贯为定论；更不能用一个推定的生年去反证“活了几百岁”。",
    note: "本页不采用网络上常见的生卒年定说；凡据此推算寿数者，皆属待考推断。",
  },
  {
    id: "e6",
    category: "honor",
    tag: "工程可征",
    title: "武当大兴：工程可征，预言难证",
    source: "《明史》卷二百九十九·张三丰",
    quote: "大营武当宫观……既成，赐名太和太岳山，设官铸印以守，竟符三丰言。",
    can: "能证明：永乐年间大规模营建武当宫观，是明代国家工程与道教史上的实事。",
    cannot: "不能证明：张三丰事先预言并应验。“竟符三丰言”是史臣的附会之辞，属于事后把工程与传说对接。",
    note: "把“后来发生的事”与“先前的预言”相接，是传说层累的常见方式，不能当作预言能力的证据。",
  },
];

export interface Source {
  id: string;
  title: string;
  meta: string;
  use: string;
  url: string;
  excerpt: string;
  note: string;
}

export const SOURCES: Source[] = [
  {
    id: "s1",
    title: "《周易·姤》卦辞、彖传、大象、爻辞",
    meta: "先秦经典 · 公有领域",
    use: "本卦卦辞、彖传“不可与长”、六爻爻辞。",
    url: "https://zh.wikisource.org/wiki/周易/姤",
    excerpt:
      "姤：女壮，勿用取女。初六：系于金柅，贞吉，有攸往，见凶，羸豕孚蹢躅。九二：包有鱼，无咎，不利宾。九三：臀无肤，其行次且，厉，无大咎。九四：包无鱼，起凶。九五：以杞包瓜，含章，有陨自天。上九：姤其角，吝，无咎。彖曰：姤，遇也，柔遇刚也。勿用取女，不可与长也。天地相遇，品物咸章也。刚遇中正，天下大行也。姤之时义大矣哉！象曰：天下有风，姤；后以施命诰四方。",
    note: "简体据维基文库繁体转写，并与中国哲学书电子化计划（ctext.org/book-of-changes/gou/zh）对照；标点为今人所加。",
  },
  {
    id: "s2",
    title: "《周易·蹇》卦辞、彖传、大象、爻辞",
    meta: "先秦经典 · 公有领域",
    use: "之卦卦辞、“见险而能止”、“反身修德”。",
    url: "https://zh.wikisource.org/wiki/周易/蹇",
    excerpt:
      "蹇：利西南，不利东北；利见大人，贞吉。初六：往蹇，来誉。六二：王臣蹇蹇，匪躬之故。九三：往蹇来反。六四：往蹇来连。九五：大蹇朋来。上六：往蹇来硕，吉；利见大人。彖曰：蹇，难也，险在前也。见险而能止，知矣哉！蹇利西南，往得中也；不利东北，其道穷也。利见大人，往有功也。当位贞吉，以正邦也。蹇之时用大矣哉！象曰：山上有水，蹇；君子以反身修德。",
    note: "简体据维基文库繁体转写，并与 ctext.org/book-of-changes/jian/zh 对照。",
  },
  {
    id: "s3",
    title: "朱熹《易学启蒙·考变占第四》／胡方平《易学启蒙通释》",
    meta: "宋元易学 · 公有领域",
    use: "三爻变占法、贞悔之义、前十后十细则及其争议。",
    url: "https://zh.wikisource.org/wiki/易學啟蒙通釋_(四庫全書本)/全覽",
    excerpt:
      "凡卦六爻皆不变，则占本卦彖辞，而以内卦为贞，外卦为悔。彖辞为卦下之辞。……三爻变，则占本卦及之卦之彖辞，即以本卦为贞，之卦为悔。前十卦主贞，后十卦主悔。……贞是事之始，悔是事之终；贞是事之主，悔是事之客；贞是事在我底，悔是应人底。……如乾三爻变，自否至恒为前十卦，自益至泰为后十卦。",
    note: "据《易学启蒙通释》四库本所引朱子原文；“前十／后十”推法后世有异说，见胡煦《周易函书约存》卷七、黄宗羲《易学象数论·占法》。",
  },
  {
    id: "s4",
    title: "《明史》卷二百九十九·列传第一百八十七·方伎·张三丰",
    meta: "清·张廷玉等奉敕撰 · 公有领域",
    use: "张三丰传全文、寻访、赐号、武当营建、“然皆不可考”“终莫测其存亡也”。",
    url: "https://zh.wikisource.org/wiki/明史/卷299",
    excerpt:
      "张三丰，辽东懿州人，名全一，一名君宝，三丰其号也。以其不饰边幅，又号张邋遢。……太祖故闻其名，洪武二十四年遣使觅之，不得。后居宝鸡之金台观。一日自言当死，留颂而逝，县人共棺殓之。及葬，闻棺内有声，启视则复活。乃游四川，见蜀献王。复入武当，历襄、汉，踪迹益奇幻。永乐中，成祖遣给事中胡濙偕内侍朱祥赍玺书香币往访，遍历荒徼，积数年不遇。乃命工部侍郎郭璡、隆平侯张信等，督丁夫三十余万人，大营武当宫观，费以百万计。既成，赐名太和太岳山，设官铸印以守，竟符三丰言。或言三丰金时人，元初与刘秉忠同师，后学道于鹿邑之太清宫，然皆不可考。天顺三年，英宗赐诰，赠为通微显化真人，终莫测其存亡也。",
    note: "维基文库繁体转简体；“郭璡”通行本或作“郭琎”，“尽经目不忘”通行本或作“书经目不忘”，本页引文避开异文处。",
  },
  {
    id: "s5",
    title: "《明史》卷一百六十九·列传第五十七·胡濙",
    meta: "清·张廷玉等奉敕撰 · 公有领域",
    use: "永乐五年遣胡濙访张邋遢并隐察建文帝，交叉印证寻访事。",
    url: "https://zh.wikisource.org/wiki/明史/卷169",
    excerpt:
      "惠帝之崩于火，或言遁去，诸旧臣多从者，帝疑之。五年遣濙颁御制诸书，并访仙人张邋遢，遍行天下州郡乡邑，隐察建文帝安在。濙以故在外最久，至十四年乃还。",
    note: "维基文库繁体转简体。",
  },
  {
    id: "s6",
    title: "《大明一统志·凤翔府·仙释》／杨溥《禅玄显教编》（转引）",
    meta: "明·李贤等纂／杨溥撰 · 公有领域 · 转引待核",
    use: "洪武二十六年“自言辞世……三丰复生”的较早神异叙事。",
    url: "https://www.wudangpai.com/archives/s101.shtml",
    excerpt:
      "张三丰居宝鸡县东三里金台观。本朝洪武二十六年九月二十日，自言辞世，留颂而逝。民人杨轨山等置棺验讫，监葬发视之，三丰复生。后入蜀见蜀王。又入武当山，或游襄、邓间。永乐间遣使寻访不遇，为宫以待之。",
    note: "未获原刻本，据武当山道家传统武术馆整理文《肯定张三丰的史著十例》转引；该文同时引杨溥《禅玄显教编》。此条只用于证明传说流传之早，不作为事件真实的证据。",
  },
];

export const VERDICT = {
  headline: "信仰可尊，史实未证。",
  lead: "不能据此断言张三丰“真的成仙”。作为道教与武当传统中的祖师，他被尊奉为仙，是信仰史的事实；作为可核验的历史命题，“肉身不死、飞升成仙”在现有史料中得不到证实。",
  canSay: [
    "张三丰是道教史与武当传统中极重要的人物，明代文献已记其事迹与神异传说。",
    "明初帝王曾多次遣使寻访，天顺三年获赐“通微显化真人”之号。",
    "《明史》本传末尾明言“然皆不可考”“终莫测其存亡也”。",
  ],
  avoidSay: [
    "他已被证实肉身不死或飞升成仙。",
    "某一生卒年（如 1247／1248）与籍贯是定论。",
    "帝王寻访、赐号、武当大兴，等于对“成仙”的验证。",
  ],
  reminder: [
    "姤戒“不可与长”：遇到强说，先别急着与之长久绑定。",
    "蹇贵“见险而能止”：证据走到险处，承认走不动，才是知。",
    "把传说当信仰可以，把传说当证据则不可。",
  ],
  closing: "所以，这一卦不是替你证明“仙”，而是劝你在“仙”字前停一停。",
};

export const NAV_SECTIONS = [
  { id: "hexagram", label: "卦象校验" },
  { id: "reading", label: "解卦" },
  { id: "evidence", label: "史料对读" },
  { id: "verdict", label: "结论" },
  { id: "sources", label: "原文" },
];

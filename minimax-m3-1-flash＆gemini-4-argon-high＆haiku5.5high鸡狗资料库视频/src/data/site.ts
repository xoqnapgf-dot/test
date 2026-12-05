/**
 * 资料库的真实数据 —— 全部来自 xoqnapgf-dot/bangdream 仓库
 * （assets/manifest.json 的统计与「资料库/」的实际目录结构）。
 * 宣传片里的每一个数字、每一个文件名都与线上站点一致。
 */

export const SITE = {
  title: 'MyGO!!!!! × Ave Mujica 资料库',
  subtitle: '把两部动画的二十六话，写成一份可以检索的档案',
  repo: 'https://github.com/xoqnapgf-dot/bangdream',
  url: 'https://xoqnapgf-dot.github.io/bangdream/',
  host: 'xoqnapgf-dot.github.io/bangdream',
  credit: '资料库内容为同人整理，版权归 BanG Dream! Project 及 Bushiroad 所有。',
  disclaimer:
    '非官方的中文资料整理项目。官方内容与社区观点分区收录，社区分析、考据与推测不代表 BanG Dream! Project、Bushiroad、动画制作团队或出演者的官方结论。',
} as const;

export const STATS = {
  files: 144,
  dirs: 19,
  bytes: 2935879,
  mb: (2935879 / 1048576).toFixed(1),
  mygoEps: 13,
  mujicaEps: 13,
  gameChapters: 92,
  englishChapters: 41,
  relations: 90,
} as const;

/* ------------------------------------------------------------------ *
 * 10 张定制生成场景美术图（全部位于 public/images/，相对路径引用，JPEG 格式）
 * ------------------------------------------------------------------ */
export type SceneArt = {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  chapterTime: number;
  band: 'MyGO!!!!!' | 'Ave Mujica' | 'Archive';
  palette: [string, string, string];
  note: string;
};

export const SCENE_GALLERY: SceneArt[] = [
  {
    id: 'scene-01',
    src: 'images/scene-01-overture-rain.jpg',
    title: '序幕 · 雨夜天桥与歌词本',
    subtitle: '00:00 · 听过的旋律会散场，写下来的台词不会',
    chapterTime: 2,
    band: 'MyGO!!!!!',
    palette: ['#77BBDD', '#F4A261', '#1D3557'],
    note: "对应《It's MyGO!!!!!》雨夜独行与高松灯随身携带的歌词笔记意象。",
  },
  {
    id: 'scene-02',
    src: 'images/scene-02-planetarium.jpg',
    title: '星象馆与深海水母穹顶',
    subtitle: '00:13 · 第 10 话《一直迷失着》天文馆重逢',
    chapterTime: 13,
    band: 'MyGO!!!!!',
    palette: ['#77BBDD', '#4A7FB5', '#0B132B'],
    note: '对应高松灯与三角初华在天文馆仰望星空与深海生物投影的经典场景。',
  },
  {
    id: 'scene-03',
    src: 'images/scene-03-livehouse-ring.jpg',
    title: 'Live House「RiNG」五色聚光灯',
    subtitle: '00:56 · 五人以「迷子的乐队」重新聚齐',
    chapterTime: 57,
    band: 'MyGO!!!!!',
    palette: ['#77BBDD', '#FF8899', '#77DD77'],
    note: '以灯蓝、爱音粉、乐奈绿、素世黄、立希紫五束舞台追光呈现 RiNG 现场。',
  },
  {
    id: 'scene-04',
    src: 'images/scene-04-masquerade-stage.jpg',
    title: 'Ave Mujica · 血月玫瑰与假面剧场',
    subtitle: '01:11 · 欢迎来到 Ave Mujica 的世界',
    chapterTime: 72,
    band: 'Ave Mujica',
    palette: ['#881144', '#BB9955', '#7799CC'],
    note: '管风琴、金色齿轮、黑三角钢琴与假面，还原哥特交响剧场的宿命感。',
  },
  {
    id: 'scene-05',
    src: 'images/scene-05-shattered-mirror.jpg',
    title: '双视角 · 月光钢琴与碎镜人偶',
    subtitle: '01:26 · 《故事情节（祥子视角）》×《故事情节（睦视角）》',
    chapterTime: 88,
    band: 'Ave Mujica',
    palette: ['#7799CC', '#779977', '#D4AF37'],
    note: '左半为丰川祥子与蓝色唐菖蒲，右半为若叶睦／墨缇丝（Mortis）的提线与碎镜白菊。',
  },
  {
    id: 'scene-06',
    src: 'images/scene-06-archive-sanctum.jpg',
    title: '144 份档案的星穹回廊',
    subtitle: '00:43 · 144 个文件 · 19 个目录 · 2.8 MB 纯文本',
    chapterTime: 44,
    band: 'Archive',
    palette: ['#79AEDE', '#C093C5', '#C9A227'],
    note: '象征资料库将分镜、台词底稿、乐谱与人物考据编织成可检索的立体档案。',
  },
  {
    id: 'scene-07',
    src: 'images/scene-07-prima-aurora.jpg',
    title: '剧场版 · 春日暖阳与 prima aurora',
    subtitle: '01:40 · 从《春の陽だまり、迷い猫》到《prima aurora》',
    chapterTime: 102,
    band: 'Archive',
    palette: ['#FF8899', '#BB9955', '#4A7FB5'],
    note: '破晓极光与春日樱花海岸交汇，石墙上的迷途猫呼应乐奈与剧场版主视觉。',
  },
  {
    id: 'scene-08',
    src: 'images/scene-08-crychic-memory.jpg',
    title: '旧日残响 · 白云木与音乐教室',
    subtitle: '00:26 · 第 3 话《CRYCHIC》与《春日影》的起点',
    chapterTime: 28,
    band: 'MyGO!!!!!',
    palette: ['#FFDD88', '#7799CC', '#779977'],
    note: '春风吹拂的白云木花瓣落在立式钢琴与木吉他盒上，定格回不去的初三春天。',
  },
  {
    id: 'scene-09',
    src: 'images/scene-09-red-threads.jpg',
    title: '五色花语 · 星星瓶与关系丝线',
    subtitle: '01:32 · 90 篇跨角色关系梳理与 CP 线考据',
    chapterTime: 93,
    band: 'Archive',
    palette: ['#7799CC', '#881144', '#BB9955'],
    note: '唐菖蒲、白菊、万寿菊、彼岸花、蝴蝶兰与红茶杯、星星玻璃瓶交织于乐谱之上。',
  },
  {
    id: 'scene-10',
    src: 'images/scene-10-finale-dawn.jpg',
    title: '终章 · 双团交汇的破晓天际',
    subtitle: '01:55 · MyGO!!!!! × Ave Mujica 资料库',
    chapterTime: 116,
    band: 'Archive',
    palette: ['#77BBDD', '#AA4477', '#FFDD88'],
    note: '左侧澄澈星夜与右侧哥特绯金霞光在东京湾海面合流，指向最终阅读入口。',
  },
];

/* ------------------------------------------------------------------ *
 * 官方截图与海报档案（来自 mygo-mujica-archive 的官方 KV、剧场版宣传与动画截图）
 * 全部以相对路径存放在 public/media/official/ 下
 * ------------------------------------------------------------------ */
export const OFFICIAL_STILLS = [
  { src: 'media/official/shot-004.jpg', title: 'MyGO!!!!! 全员合照', note: '动画场面截图 · 五人同框' },
  { src: 'media/official/shot-062.jpg', title: 'Ave Mujica 团体五人合照', note: '动画场面截图 · 武道馆前夜' },
  { src: 'media/official/shot-064.jpg', title: 'Mortis 侧看祥子', note: '动画场面截图 · 睦视角' },
  { src: 'media/official/shot-065.jpg', title: 'Mortis 的眼神', note: '动画场面截图 · 墨缇丝' },
  { src: 'media/official/shot-066.jpg', title: 'Mujica 全员谢幕', note: '动画场面截图 · 舞台' },
  { src: 'media/official/shot-027.jpg', title: '灯的石头反光', note: '动画场面截图 · 第 3 话 CRYCHIC' },
  { src: 'media/official/shot-055.jpg', title: '「诸神的命运」', note: '动画场面截图 · 字幕卡' },
  { src: 'media/official/shot-056.jpg', title: '「168 亿」', note: '动画场面截图 · 祥子家变故' },
  { src: 'media/official/shot-052.jpg', title: '「小祥，你幸福吗？」', note: '动画场面截图 · 便签' },
  { src: 'media/official/shot-084.jpg', title: '舞台上的灯', note: '动画场面截图 · 灯光' },
  { src: 'media/official/shot-001.jpg', title: '春日影 · 手写歌词', note: '动画场面截图 · CRYCHIC' },
  { src: 'media/official/mujica-postframe-01.jpg', title: 'Ave Mujica 全员合照', note: '官方 post-frame 海报' },
  { src: 'media/official/mygo-kv1-official.jpg', title: 'MyGO!!!!! 主视觉 KV', note: '官方 KV' },
  { src: 'media/official/mujica-hero-kv.jpg', title: 'Ave Mujica 主视觉', note: '官方 Hero 主视觉' },
] as const;

/* ------------------------------------------------------------------ *
 * 角色（代表色取自资料库站内使用的「角色代表色」 assets/app.js）
 * ------------------------------------------------------------------ */
export type Character = {
  id: string;
  dir: string;
  name: string;
  kana: string;
  romaji: string;
  band: 'MyGO!!!!!' | 'Ave Mujica' | 'sumimi';
  role: string;
  cv: string;
  color: string;
  img: string;
  maskImg?: string;
  code?: string;
  codeJa?: string;
  lunarMeaning?: string;
  flower?: string;
  flowerMeaning?: string;
  filesCount: number;
  line: string;
  archiveSummary: string;
  keyLinks: string[];
};

export const CHARACTERS: Character[] = [
  {
    id: 'tomori',
    dir: '01_高松灯',
    name: '高松灯',
    kana: '高松 燈',
    romaji: 'Tomori',
    band: 'MyGO!!!!!',
    role: '主唱 / 作词',
    cv: '羊宫妃那',
    color: '#77BBDD',
    img: 'characters/mygo-tomori.png',
    filesCount: 10,
    line: '「就算迷路也没关系，哪怕迷路着也要前进。」',
    archiveSummary: '羽丘女子学园高一。习惯收集石头、创可贴与落叶，把无法直接说出口的呐喊写进笔记本，化成 MyGO!!!!! 的歌词。',
    keyLinks: ['灯x祥子.md', '灯x爱音.md', '灯x初华.md', '灯x立希.md'],
  },
  {
    id: 'anon',
    dir: '02_千早爱音',
    name: '千早爱音',
    kana: '千早 愛音',
    romaji: 'Anon',
    band: 'MyGO!!!!!',
    role: '节奏吉他 / 服装',
    cv: '立石凛',
    color: '#FF8899',
    img: 'characters/mygo-anon.png',
    filesCount: 11,
    line: '「那我就拉着灯的手，一起迷路下去吧！」',
    archiveSummary: '从伦敦短期留学归来后转入羽丘。看似爱慕虚荣，却一次次打破僵局，把散落一地的成员重新拉回同一间练习室。',
    keyLinks: ['爱音x灯.md', '爱音x素世.md', '爱音x立希.md', '社区解析_千早爱音.md'],
  },
  {
    id: 'rana',
    dir: '03_要乐奈',
    name: '要乐奈',
    kana: '要 楽奈',
    romaji: 'Rana',
    band: 'MyGO!!!!!',
    role: '主音吉他',
    cv: '青木阳菜',
    color: '#77DD77',
    img: 'characters/mygo-rana.png',
    filesCount: 11,
    line: '「有趣的女人——还有抹茶芭菲。」',
    archiveSummary: '花咲川女子学园初三，前 Live House SPACE 店主都筑诗船的外孙女。以直觉感知他人的心音，用即兴吉他推动关键转折。',
    keyLinks: ['乐奈x灯.md', '乐奈x睦.md', '乐奈x立希.md', '社区解析_要乐奈.md'],
  },
  {
    id: 'soyo',
    dir: '04_长崎素世',
    name: '长崎素世',
    kana: '長崎 そよ',
    romaji: 'Soyo',
    band: 'MyGO!!!!!',
    role: '贝斯',
    cv: '小日向美香',
    color: '#FFDD88',
    img: 'characters/mygo-soyo.png',
    filesCount: 11,
    line: '「为什么要演奏《春日影》？！」',
    archiveSummary: '月之森女子学园高一，吹奏乐部低音提琴手。曾把 CRYCHIC 当作唯一的归宿，在面具被撕开后成为 MyGO!!!!! 不可或缺的吐槽与粘合剂。',
    keyLinks: ['素世x祥子.md', '素世x爱音.md', '素世x睦.md', '社区解析_长崎素世.md'],
  },
  {
    id: 'taki',
    dir: '05_椎名立希',
    name: '椎名立希',
    kana: '椎名 立希',
    romaji: 'Taki',
    band: 'MyGO!!!!!',
    role: '鼓 / 作曲',
    cv: '林鼓子',
    color: '#7777AA',
    img: 'characters/mygo-taki.png',
    filesCount: 11,
    line: '「灯的歌词，绝对不是随便写写的东西！」',
    archiveSummary: '花咲川女子学园高一，在 Live House「RiNG」打工。言辞犀利但行动最为可靠，包揽 MyGO!!!!! 编曲与现场统筹。',
    keyLinks: ['立希x灯.md', '立希x海铃.md', '立希x爱音.md', '社区解析_椎名立希.md'],
  },
  {
    id: 'sakiko',
    dir: '10_丰川祥子',
    name: '丰川祥子',
    kana: '豊川 祥子',
    romaji: 'Sakiko',
    band: 'Ave Mujica',
    role: '键盘 / 作曲 / 总制作',
    cv: '高尾奏音',
    color: '#7799CC',
    img: 'characters/mujica-sakiko.png',
    maskImg: 'characters/mujica-sakiko-mask.png',
    code: 'Oblivionis',
    codeJa: 'オブリビオニス',
    lunarMeaning: 'Lacus Oblivionis · 忘湖（忘却）',
    flower: '蓝色唐菖蒲',
    flowerMeaning: '忘却 · 坚固的防备',
    filesCount: 11,
    line: '「我毋畏遗忘。要把你剩余的人生交给我吗？」',
    archiveSummary: '羽丘高一，原丰川集团千金。串联 CRYCHIC、MyGO!!!!! 与 Ave Mujica 的核心齿轮；资料库专设《故事情节（祥子视角）》全篇。',
    keyLinks: ['祥子x睦.md', '祥子x初华.md', '祥子x灯.md', '故事情节（祥子视角）.txt'],
  },
  {
    id: 'mutsumi',
    dir: '07_若叶睦',
    name: '若叶睦',
    kana: '若葉 睦',
    romaji: 'Mutsumi',
    band: 'Ave Mujica',
    role: '七弦节奏吉他',
    cv: '渡濑结月',
    color: '#779977',
    img: 'characters/mujica-mutsumi.png',
    maskImg: 'characters/mujica-mutsumi-mask.png',
    code: 'Mortis',
    codeJa: 'モーティス',
    lunarMeaning: 'Lacus Mortis · 死湖（死亡 / 墨缇丝）',
    flower: '白菊',
    flowerMeaning: '真实 · 献给逝者',
    filesCount: 12,
    line: '「我从来没有觉得组乐队开心过……但我不想让祥坏掉。」',
    archiveSummary: '月之森高一，喜剧艺人若叶与女演员森美奈美之女。库内统一将人格代号 Mortis 译作「墨缇丝」，并收录《睦x墨缇丝.md》与《故事情节（睦视角）》。',
    keyLinks: ['睦x墨缇丝.md', '睦x祥子.md', '睦x素世.md', '故事情节（睦视角）.txt'],
  },
  {
    id: 'uika',
    dir: '06_三角初华',
    name: '三角初华',
    kana: '三角 初華',
    romaji: 'Uika',
    band: 'Ave Mujica',
    role: '主唱 / 主音吉他 / 作词',
    cv: '佐佐木李子',
    color: '#BB9955',
    img: 'characters/mujica-uika.png',
    maskImg: 'characters/mujica-uika-mask.png',
    code: 'Doloris',
    codeJa: 'ドロリス',
    lunarMeaning: 'Lacus Doloris · 悲湖（悲伤）',
    flower: '万寿菊',
    flowerMeaning: '悲伤 · 绝望的爱',
    filesCount: 11,
    line: '「只要祥子还需要我的声音，我就会一直唱下去。」',
    archiveSummary: '偶像组合 sumimi 与 Ave Mujica 双重主唱。在天文馆启发高松灯写完歌词，内心深藏与丰川祥子童年海岛的记忆与执念。',
    keyLinks: ['初华x祥子.md', '初华x灯.md', '初华x真奈.md', '社区解析_三角初华.md'],
  },
  {
    id: 'umiri',
    dir: '08_八幡海铃',
    name: '八幡海铃',
    kana: '八幡 海鈴',
    romaji: 'Umiri',
    band: 'Ave Mujica',
    role: '五弦贝斯',
    cv: '冈田梦以',
    color: '#335566',
    img: 'characters/mujica-umiri.png',
    maskImg: 'characters/mujica-umiri-mask.png',
    code: 'Timoris',
    codeJa: 'ティモリス',
    lunarMeaning: 'Lacus Timoris · 怖湖（恐惧）',
    flower: '彼岸花',
    flowerMeaning: '悲伤的回忆 · 恐惧',
    filesCount: 11,
    line: '「我是雇佣兵贝斯手。但是这一次，我想要一个归宿。」',
    archiveSummary: '花咲川高一，立希的同班同学，同时支援三十余支乐队。在绝对职业主义的盔甲下隐藏着对「真正同伴」的渴求。',
    keyLinks: ['海铃x立希.md', '海铃x若麦.md', '海铃x祥子.md', '社区解析_八幡海铃.md'],
  },
  {
    id: 'nyamu',
    dir: '09_祐天寺若麦',
    name: '祐天寺若麦',
    kana: '祐天寺 にゃむ',
    romaji: 'Nyamu',
    band: 'Ave Mujica',
    role: '双踩架子鼓',
    cv: '米泽茜',
    color: '#AA4477',
    img: 'characters/mujica-nyamu.png',
    maskImg: 'characters/mujica-nyamu-mask.png',
    code: 'Amoris',
    codeJa: 'アモーリス',
    lunarMeaning: 'Sinus Amoris · 爱湾（爱欲）',
    flower: '蝴蝶兰',
    flowerMeaning: '幸福飞来 · 爱',
    filesCount: 11,
    line: '「武道馆的面具，今天就由喵梦亲来揭开！」',
    archiveSummary: '人气美妆博主「喵梦亲」。在武道馆首演突袭摘下面具引爆全剧最大转折，野心背后是对演技与实力极度严苛的苦练。',
    keyLinks: ['若麦x睦.md', '若麦x海铃.md', '若麦x祥子.md', '社区解析_祐天寺若麦.md'],
  },
];

export const MANA_CHARACTER: Character = {
  id: 'mana',
  dir: '11_次要角色_纯田真奈',
  name: '纯田真奈',
  kana: '純田 まな',
  romaji: 'Mana',
  band: 'sumimi',
  role: 'sumimi 主唱',
  cv: '反田叶月',
  color: '#D6A84B',
  img: 'images/scene-07-prima-aurora.jpg',
  filesCount: 1,
  line: '「小初～甜甜圈分你一半！」',
  archiveSummary: '偶像组合 sumimi 成员，三角初华的搭档。资料库单独设立 `11_次要角色_纯田真奈/人设汇总_纯田真奈.md` 收录其登场细节。',
  keyLinks: ['人设汇总_纯田真奈.md', '初华x祥子.md'],
};

/* ------------------------------------------------------------------ *
 * 资料库目录（与线上站点完全一致的目录名与文件数）
 * ------------------------------------------------------------------ */
export type DirNode = {
  name: string;
  count: number;
  color?: string;
  children?: { name: string; count: number; locked?: boolean; updating?: boolean }[];
  locked?: boolean;
  updating?: boolean;
};

export const LIBRARY: DirNode[] = [
  {
    name: '00_剧情区',
    count: 31,
    locked: true,
    children: [
      { name: '01_MyGO动画', count: 13, locked: true },
      { name: '02_AveMujica动画', count: 3, locked: true },
      { name: '03_剧场版', count: 2, updating: true },
      { name: '04_漫画游戏', count: 6, updating: true },
      { name: '05_官方访谈与设定', count: 2, locked: true },
      { name: '06_社区解析_推测', count: 3, locked: true },
      { name: '07_CP线梳理', count: 2, updating: true },
    ],
  },
  { name: '01_高松灯', count: 10, color: '#77BBDD' },
  { name: '02_千早爱音', count: 11, color: '#FF8899' },
  { name: '03_要乐奈', count: 11, color: '#77DD77' },
  { name: '04_长崎素世', count: 11, color: '#FFDD88' },
  { name: '05_椎名立希', count: 11, color: '#7777AA' },
  { name: '06_三角初华', count: 11, color: '#BB9955' },
  { name: '07_若叶睦', count: 12, color: '#779977' },
  { name: '08_八幡海铃', count: 11, color: '#335566' },
  { name: '09_祐天寺若麦', count: 11, color: '#AA4477' },
  { name: '10_丰川祥子', count: 11, color: '#7799CC' },
  { name: '11_次要角色_纯田真奈', count: 1, color: '#D6A84B' },
];

/* ------------------------------------------------------------------ *
 * MyGO!!!!! 十三话（官方日文标题 + 站内梗概 + 代表台词）
 * ------------------------------------------------------------------ */
export const MYGO_EPS = [
  { ep: 1, file: '01_羽丘的不可思议女孩.txt', ja: '羽丘の不思議ちゃん', zh: '羽丘的不可思议女孩', quote: '高松灯：你真的要退出吗' },
  { ep: 2, file: '02_不会再邀请你了.txt', ja: 'もう誘わない', zh: '不会再邀请你了', quote: '高松灯：我不会再邀请你了' },
  { ep: 3, file: '03_CRYCHIC.txt', ja: 'CRYCHIC', zh: 'CRYCHIC', quote: '丰川祥子：只要有我在，就绝不会让你孤单一人' },
  { ep: 4, file: '04_一辈子哦.txt', ja: '一生だよ！？', zh: '一辈子哦', quote: '千早爱音：一辈子可是很重的哦！？' },
  { ep: 5, file: '05_我没有逃避.txt', ja: '逃げてない！', zh: '我没有逃避', quote: '千早爱音：我才没有逃避！' },
  { ep: 6, file: '06_怎么事到如今.txt', ja: 'なんで今更', zh: '怎么事到如今', quote: '椎名立希：怎么事到如今才说这种话' },
  { ep: 7, file: '07_就算今天的演唱会结束.txt', ja: '今日のライブが終わっても', zh: '就算今天的演唱会结束', quote: '高松灯：就算今天的演唱会结束，我也想继续唱下去' },
  { ep: 8, file: '08_为什么.txt', ja: 'どうして', zh: '为什么', quote: '长崎素世：为什么要演奏春日影！？' },
  { ep: 9, file: '09_解散.txt', ja: '解散', zh: '解散', quote: '丰川祥子：你只不过是一个学生，有办法背负他人的人生吗？' },
  { ep: 10, file: '10_一直迷失着.txt', ja: 'ずっと迷子', zh: '一直迷失着', quote: '高松灯：把心意全部传达出来吧，用歌来传达' },
  { ep: 11, file: '11_即使如此.txt', ja: 'それでも', zh: '即使如此', quote: '千早爱音：即使如此，还是练习吧' },
  { ep: 12, file: "12_It's_my_go.txt", ja: "It's my go!!!!!", zh: "It's my go!!!!!", quote: '高松灯：迷路孩子的乐队……就叫 MyGO!!!!! 吧' },
  { ep: 13, file: '13_唯一能相信的只有自己.txt', ja: '信じられるのは我が身ひとつ', zh: '唯一能相信的只有自己', quote: '丰川祥子：唯一能相信的，只有自己而已' },
];

/* ------------------------------------------------------------------ *
 * 动画剧本「说话人 + 台词」双栏排版示例（忠实还原站点剧本阅读器）
 * ------------------------------------------------------------------ */
export type ScriptLine = {
  kind: 'dialogue' | 'stage' | 'mono' | 'shot';
  speaker?: string;
  color?: string;
  text: string;
  timecode?: string;
  shotImg?: string;
  shotCap?: string;
};

export const SAMPLE_SCRIPT_EP01: ScriptLine[] = [
  {
    kind: 'stage',
    text: '【第一幕 · 雨中的练习室】窗外暴雨倾盆。高松灯、长崎素世、椎名立希、若叶睦围立，丰川祥子背对众人站在门口。',
  },
  {
    kind: 'dialogue',
    speaker: '丰川祥子',
    color: '#7799CC',
    text: '我要退出 CRYCHIC。',
    timecode: '01:28',
  },
  {
    kind: 'dialogue',
    speaker: '长崎素世',
    color: '#FFDD88',
    text: '小祥，为什么这么突然？要是我们哪里做得不好，我马上改……',
    timecode: '01:34',
  },
  {
    kind: 'dialogue',
    speaker: '高松灯',
    color: '#77BBDD',
    text: '你真的……要退出了吗？',
    timecode: '01:41',
  },
  {
    kind: 'shot',
    text: '第 1 集场面核验截图（01:41 · 已按逐帧字幕时间码核对）',
    shotImg: 'images/scene-01-overture-rain.jpg',
    shotCap: '高松灯：「你真的要退出吗」 · 01_MyGO动画/01_羽丘的不可思议女孩.txt',
  },
  {
    kind: 'dialogue',
    speaker: '丰川祥子',
    color: '#7799CC',
    text: '想练习的话，自己练不就好了。连这种事都要问别人，你就是这点不行。',
    timecode: '02:02',
  },
  {
    kind: 'dialogue',
    speaker: '若叶睦',
    color: '#779977',
    text: '……我从来没有觉得组乐队开心过。',
    timecode: '02:38',
  },
  {
    kind: 'mono',
    text: '【站内编注】此处与《Ave Mujica》第 3 话、第 8 话及《故事情节（睦视角）.txt》形成跨作互文：点击文件名可直达对应视角长文。',
  },
];

/* ------------------------------------------------------------------ *
 * 双视角互为对照摘录（02_AveMujica动画）
 * ------------------------------------------------------------------ */
export const DUAL_PERSPECTIVE = {
  sakiko: {
    file: '00_剧情区/02_AveMujica动画/故事情节（祥子视角）.txt',
    title: '故事情节（祥子视角）',
    badge: 'Oblivionis · #7799CC',
    summary: '从丰川家的早年一路写到 Ave Mujica 终章，全程跟着丰川祥子一个人的视角走。',
    scenes: [
      {
        ep: '序 · 丰川家与瑞穗',
        text: '初三那年母亲瑞穗病逝，紧接着父亲清告因高达一百六十八亿日元的巨额诈骗案被逐出丰川本家。祥子在一夜间从大小姐变成必须独自打工维生的羽丘特待生。',
      },
      {
        ep: '第 1 话 · 武道馆假面',
        text: '为了在最短时间内主流出道、靠自己的双手夺回尊严，她亲手编写短剧台本，戴上 Oblivionis 的假面：「我毋畏遗忘。」却在武道馆被若麦当众掀开面纱。',
      },
      {
        ep: '第 7–13 话 · 赎罪与重铸',
        text: '当看到睦在舞台上彻底崩溃、CRYCHIC 旧员再度聚首奏响《春日影》时，祥子终于承认自己一直在逃避伤害他人的罪责，决定即使违抗祖父定治也要护住伙伴。',
      },
    ],
  },
  mutsumi: {
    file: '00_剧情区/02_AveMujica动画/故事情节（睦视角）.txt',
    title: '故事情节（睦视角）',
    badge: 'Mortis / 墨缇丝 · #779977',
    summary: '从高一秋冬季的武道馆首演写到终章，全程跟着若叶睦与墨缇丝的视角走。',
    scenes: [
      {
        ep: '序 · 不会唱歌的吉他',
        text: '生于聚光灯下的演艺世家，睦从小习惯把话咽回肚里。她说出「从来没觉得乐队开心过」，本意是替崩溃边缘的祥子分担罪责，却意外成了压垮 CRYCHIC 的最后一根稻草。',
      },
      {
        ep: '第 3 话 · 墨缇丝的诞生',
        text: '为了不再伤害祥子、也不让自己被舆论与压力碾碎，名为「墨缇丝（Mortis）」的守护人格接管了身体——她拥有睦所没有的社交表演力，却不会弹吉他。',
      },
      {
        ep: '第 8–13 话 · 双生共鸣',
        text: '在《睦x墨缇丝.md》的完整梳理中，睦与墨缇丝并非临床医学意义上的病理标签，而是戏剧化的舞台双生叙事；最终两人在吉他弦音中达成和解。',
      },
    ],
  },
};

/* ------------------------------------------------------------------ *
 * 内容分区
 * ------------------------------------------------------------------ */
export const SECTIONS = [
  {
    key: '01_MyGO动画',
    title: "《It's MyGO!!!!!》动画剧情",
    desc: '十三话台词与剧情底稿 · 说话人分栏排版',
    count: '13 话',
    color: '#77BBDD',
    locked: true,
    img: 'images/scene-03-livehouse-ring.jpg',
  },
  {
    key: '02_AveMujica动画',
    title: '《Ave Mujica》剧情总纲',
    desc: '全话总纲 + 睦 / 祥子双视角互为对照',
    count: '3 篇',
    color: '#AA4477',
    locked: true,
    img: 'images/scene-05-shattered-mirror.jpg',
  },
  {
    key: '03_剧场版',
    title: '剧场版资料汇总',
    desc: 'MyGO 前后篇与 Ave Mujica《prima aurora》',
    count: '2 篇',
    color: '#BB9955',
    updating: true,
    img: 'images/scene-07-prima-aurora.jpg',
  },
  {
    key: '04_漫画游戏',
    title: '漫画 · 手游剧情对白',
    desc: '41 章英文乐队故事 + 92 章国服中文主线',
    count: '6 篇',
    color: '#77DD77',
    updating: true,
    img: 'images/scene-02-planetarium.jpg',
  },
  {
    key: '05_官方访谈与设定',
    title: '官方访谈与设定',
    desc: '声优、监督、编剧确证内容汇总',
    count: '2 篇',
    color: '#4a7fb5',
    locked: true,
    img: 'images/scene-08-crychic-memory.jpg',
  },
  {
    key: '06_社区解析_推测',
    title: '社区解析与推测',
    desc: '严格区分剧情事实、主创原话与评论推论',
    count: '3 篇',
    color: '#8a5a8f',
    locked: true,
    img: 'images/scene-06-archive-sanctum.jpg',
  },
  {
    key: '07_CP线梳理',
    title: 'CP 线与角色关系梳理',
    desc: '双团总览 + 每位角色 9 篇单人关系考据',
    count: '92 篇',
    color: '#FF8899',
    updating: true,
    img: 'images/scene-09-red-threads.jpg',
  },
];

/* ------------------------------------------------------------------ *
 * 站点功能
 * ------------------------------------------------------------------ */
export const FEATURES = [
  {
    title: '全库即时搜索',
    desc: '按 / 或 Ctrl+K 唤起，毫秒级过滤 144 个文件与章节标题',
    accent: '#77BBDD',
    kbd: '/ · CTRL K',
  },
  {
    title: '剧本双栏对白排版',
    desc: '说话人、台词、动作提示与旁白分栏呈现，场面图散入对应时间码',
    accent: '#FFDD88',
    kbd: '13 EPS',
  },
  {
    title: '自动交叉引用跳转',
    desc: '正文提及 灯x祥子.md 等文件名自动转为站内链接，配按需返回键',
    accent: '#77DD77',
    kbd: 'X-REF',
  },
  {
    title: '睦 × 祥子双视角对照',
    desc: '两部动画 26 话共同基线核验，双视角长文逐幕互文对照',
    accent: '#BB9955',
    kbd: 'DUAL POV',
  },
  {
    title: '事实与社区边界分级',
    desc: '明确区分动画事实、主创访谈与社区观点，不做病理化临床诊断',
    accent: '#7777AA',
    kbd: 'VERIFIED',
  },
  {
    title: '零依赖纯静态离线阅读',
    desc: '原生 HTML/CSS/JS + offline-data.js，下载后直接双击 index.html 即可读',
    accent: '#FF8899',
    kbd: 'file://',
  },
  {
    title: 'iOS / iPad 主屏幕 Web App',
    desc: '内置 Service Worker 与 Manifest，添加到主屏幕后全屏离线可用',
    accent: '#7799CC',
    kbd: 'PWA',
  },
  {
    title: '分钟级 Git 更新时间溯源',
    desc: '按 Git 提交记录精确到北京时间分钟，并展示最近一次改动说明',
    accent: '#AA4477',
    kbd: 'BJT',
  },
];

/* ------------------------------------------------------------------ *
 * 代表性跨角色关系卡片（用于关系星图互动）
 * ------------------------------------------------------------------ */
export type RelationCard = {
  file: string;
  from: string;
  to: string;
  tag: string;
  quote: string;
  summary: string;
};

export const FEATURED_RELATIONS: RelationCard[] = [
  {
    file: '01_高松灯/灯x祥子.md',
    from: 'tomori',
    to: 'sakiko',
    tag: '白云木与《春日影》',
    quote: '「小祥把世界带给了我，却又一个人走掉了。」',
    summary: '从初三春天白云木花下的相遇、共同谱写《春日影》，到雨夜退队、飞鸟山与天文馆的隔空守望，贯穿两部动画 26 话的情感主轴。',
  },
  {
    file: '07_若叶睦/睦x祥子.md',
    from: 'mutsumi',
    to: 'sakiko',
    tag: '青梅竹马与共犯',
    quote: '「只有我不能离开祥。」',
    summary: '自幼相识的青梅竹马。两人在 CRYCHIC 解散时互相替对方背负罪名，又在 Ave Mujica 的假面舞台上共同经历崩解与重生。',
  },
  {
    file: '07_若叶睦/睦x墨缇丝.md',
    from: 'mutsumi',
    to: 'mutsumi',
    tag: '镜中双生 · 译名规范',
    quote: '「既然睦做不到伤害别人，那就由我墨缇丝来当坏人。」',
    summary: '库内统一将 Mortis 译为「墨缇丝」。梳理舞台戏剧化人格的诞生契机、台词切换细节及最终在音乐中的融合。',
  },
  {
    file: '01_高松灯/灯x爱音.md',
    from: 'tomori',
    to: 'anon',
    tag: '一起迷路的约定',
    quote: '「一辈子哦？那我们就一起迷路一辈子吧。」',
    summary: '羽丘教室的贸然搭话、水族馆的创可贴与第 10 话把爱音拉回舞台的独白，构成 MyGO!!!!! 得以成立的第一推动力。',
  },
  {
    file: '04_长崎素世/素世x祥子.md',
    from: 'soyo',
    to: 'sakiko',
    tag: '旧巢执念与诀别',
    quote: '「只要能让 CRYCHIC 重新回到那个时候……」',
    summary: '从月之森的温室庇护、飞鸟山的决绝摊牌，到《Ave Mujica》第 5–7 话素世主动登门寻访，完整核验两人每一次交锋。',
  },
  {
    file: '06_三角初华/初华x祥子.md',
    from: 'uika',
    to: 'sakiko',
    tag: '海岛星空与阁楼',
    quote: '「被选中的那个人，必须是我。」',
    summary: '收录童年海岛观星回忆、初华将祥子迎入同住、以及 Doloris 在《Ave Mujica》后半程的真实身世与歌词密码。',
  },
  {
    file: '04_长崎素世/素世x爱音.md',
    from: 'soyo',
    to: 'anon',
    tag: '假面拆穿后的搭档',
    quote: '「你这个人，真的总是自顾自地闯进来呢。」',
    summary: '从最初互相利用、第 9 话摊牌，到组团后日常拌嘴、剪裁演出服与剧场版互动的全部细节归档。',
  },
  {
    file: '05_椎名立希/立希x海铃.md',
    from: 'taki',
    to: 'umiri',
    tag: '花咲川同班与信任',
    quote: '「你能喝的饮料，我还是记得住的。」',
    summary: '同班同学兼节奏组对照：立希把全部心力倾注在一支乐队，海铃在三十支乐队间流浪，两人在两作中的每一次对话均已逐句核对。',
  },
];

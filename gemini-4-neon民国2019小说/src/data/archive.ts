import type { BeatPresetId } from './novel';

export interface CharacterDossier {
  id: string;
  name: string;
  alias: string;
  chop: string;
  role: string;
  faction: '五道口核心' | '传奇前辈' | '远洋羁绊' | '暗影孤客';
  firstChapterId: string;
  firstChapterLabel: string;
  appearance: string;
  quote: string;
  bio: string;
  gear: string[];
  weaknessOrQuirk: string;
  portrait?: string;
  accent: string;
  stats: {
    rhyme: number; // 押韵
    stage: number; // 控场
    nerve: number; // 胆识
    combat: number; // 武力
    tongue: number; // 嘴毒
  };
}

export const CHARACTERS: CharacterDossier[] = [
  {
    id: 'xzm',
    name: '徐志摩',
    alias: '徐槱森 · 小摩摩 · 东方 Tom Thum',
    chop: '摩',
    role: '核心主唱 / 双语快嘴 / 口技刷碟',
    faction: '五道口核心',
    firstChapterId: 'ch-1',
    firstChapterLabel: '第壹回',
    appearance: '清瘦，圆框钢丝眼镜，深灰长衫配朱砂围巾与旧帆布鞋。',
    quote: '“要是连做梦都犯法，那咱俩今晚全算通缉犯！”',
    bio: '十三岁在京师大学堂遭梁启超押韵碾压后痛定思痛，七年写烂二十三本韵脚本，将新诗意象、英文切分与纯人声口技熔于一炉。漂泊剑桥与纽约后，于1919年五四起风时返京领唱《锋利的水》。',
    gear: ['磨破角的线装韵脚本', '复古镀铬电容麦', '老式黑色摩托', '清末铜元（弹监控专用）'],
    weaknessOrQuirk: '重度恐高症与眩晕症——每次坐五十米电话亭电梯必骂巴金。',
    accent: '#B8291F',
    stats: { rhyme: 96, stage: 94, nerve: 86, combat: 58, tongue: 82 },
  },
  {
    id: 'myq',
    name: '梅贻琦',
    alias: '梅哥',
    chop: '梅',
    role: '总策划 / 精神支柱 / 近身格斗担当',
    faction: '五道口核心',
    firstChapterId: 'ch-2',
    firstChapterLabel: '第贰回',
    appearance: '炭黑长衫扣至领口，灰羊毛围巾叠得方正，细边眼镜，袖底缠白棉拳击绷带。',
    quote: '“报纸封得了铅字，封不了人的肺活量。”',
    bio: '1915年在五道口串串摊以一张银票和一锅“红油人生论”收服十八岁的徐志摩。主张用嘻哈鼓点唤醒麻木世道；私下精修泰拳与巴西柔术，放倒两名哨兵后茶杯里的二锅头滴水不洒。',
    gear: ['泰拳棉质手绷带', '折得笔挺的银票', '红蓝作战铅笔', '手卷烟丝'],
    weaknessOrQuirk: '出招前坚持礼貌微笑，动完手必第一时间理平围巾。',
    portrait: './images/mei-portrait.jpg',
    accent: '#2D4A5E',
    stats: { rhyme: 70, stage: 92, nerve: 99, combat: 98, tongue: 74 },
  },
  {
    id: 'hs',
    name: '胡适',
    alias: '小适适',
    chop: '适',
    role: '涂鸦先锋 / 机车护航 / 狠货渠道',
    faction: '五道口核心',
    firstChapterId: 'ch-2',
    firstChapterLabel: '第贰回',
    appearance: '棉袍领子常歪着，瓜皮帽或头盔随手扣，永远背一只叮当作响的帆布包。',
    quote: '“往后写诗得用白话，像兄弟干杯那样直给才带劲！”',
    bio: '徐志摩从小掏鸟窝的发小。1912年1月3日带头在巡防营后墙喷下鎏金 HIPHOP 并拐着志摩偷骑摩托夜飙荷清路。劫狱行动中负责双摩托押尾护送，并用珍藏喷漆与母带回赠铁道工盟友。',
    gear: ['进口荧光金属喷漆', '芝加哥私录黑胶母带', '复古双缸黑摩托', '三年陈老白干'],
    weaknessOrQuirk: '极度爱搞事且兴奋点奇低，看什么都想“给民国提个速”。',
    accent: '#C48A1A',
    stats: { rhyme: 80, stage: 84, nerve: 92, combat: 66, tongue: 86 },
  },
  {
    id: 'bj',
    name: '巴金',
    alias: '巴金哥 / 地下总控',
    chop: '巴',
    role: '司仪 MC / 检票 / 黑客与后勤',
    faction: '五道口核心',
    firstChapterId: 'ch-1',
    firstChapterLabel: '第壹回',
    appearance: '精瘦敏捷，袖口永远沾着油印机黑墨，挂两个浓重黑眼圈，嘴叼半截铅笔。',
    quote: '“野猫碰断保险丝，无需出警——搞定！”',
    bio: '冰窖场子的灵魂司仪与五道口水果店防空洞的建造维护者。一人身兼二维码检票、唱盘搬运、电子入侵、篡改天眼监控四职。除夕夜曾一记飞身侧踹将拔枪的周树人踹飞，事后悄悄捡起半页残纸。',
    gear: ['屏角摔裂的检票手机', '三台绿屏笔记本电脑', '油印机', '帆布鞋（飞踹专用）'],
    weaknessOrQuirk: '坚决拒绝把电话亭电梯降速，理由是“慢了容易被巡警堵门”。',
    accent: '#2A7A58',
    stats: { rhyme: 75, stage: 90, nerve: 90, combat: 78, tongue: 84 },
  },
  {
    id: 'wyd',
    name: '闻一多',
    alias: '闻家骅 · 友三哥 · 臭嘴王',
    chop: '闻',
    role: '硬核主唱 / 副歌炸药 / 骂街檄文大师',
    faction: '五道口核心',
    firstChapterId: 'ch-4',
    firstChapterLabel: '第肆回',
    appearance: '微卷短发，双目灼亮，常扯开衣领嘶吼，兜里揣着写满楚辞脏话的纸条。',
    quote: '“老子留言板那条帖子——点赞破百了没有？！”',
    bio: '唱功与舞台爆发力爆表的炽烈斗士，唯一缺点是脾气比二锅头还烈。曾扬言众筹“火箭筒式大字报发射器”被巴金扛去喝凉茶；后因实名在督军署官方留言板连发三千字三连押骂街帖被捕，引出第五回全员劫狱。',
    gear: ['楚辞韵部骂街手册', '撕碎的黑框官报', '断柄牙刷（牢墙刻诗）', '夏枯草凉茶'],
    weaknessOrQuirk: '骂完权贵必须留真名实姓和门牌号，否则觉得不够痛快。',
    accent: '#9E2A2B',
    stats: { rhyme: 91, stage: 97, nerve: 100, combat: 72, tongue: 100 },
  },
  {
    id: 'lqc',
    name: '梁启超',
    alias: '饮冰室快嘴 · 梁前辈',
    chop: '梁',
    role: '中西合璧传奇 / 说唱京剧宗师 / 越野车手',
    faction: '传奇前辈',
    firstChapterId: 'ch-1',
    firstChapterLabel: '第壹回',
    appearance: '粗花呢大衣内搭丝绸立领马甲，鬓角微霜，手持折扇或方向盘皆气场迫人。',
    quote: '“一群拿铁家伙的纸老虎——上车！”',
    bio: '1910年在京师大学堂以十六连双押击败十三岁徐志摩的前辈传奇。1918年冬现身纽约 FLY 酒吧，与成长后的志摩合演“说唱京剧”《赢家》震撼洋场；劫狱夜亲自驾驶改装越野车撞开监狱铁栅。',
    gear: ['打拍乌木折扇', '檀板', '改装老式帆布越野车', '茉莉花茶壶'],
    weaknessOrQuirk: '看不起一切虚张声势的统治者，开车油门永远踩在红线边缘。',
    accent: '#8B5A2B',
    stats: { rhyme: 99, stage: 99, nerve: 96, combat: 70, tongue: 92 },
  },
  {
    id: 'zsr',
    name: '周树人（鲁迅）',
    alias: '狂野笔神',
    chop: '迅',
    role: '硬核地下词客 / 暗影狙击手',
    faction: '暗影孤客',
    firstChapterId: 'ch-1',
    firstChapterLabel: '第壹回',
    appearance: '寸头竖如铁刺，刀削一字胡，洗白灰布旧袍，指间常夹半支将尽香烟。',
    quote: '“别怪我嘴毒像柳叶刀，专挑装睡的耳朵剖。”',
    bio: '一口绍兴硬腔押韵凌厉刺骨，除夕冰窖与徐志摩激斗正酣时突遇清场，袖底拔出驳壳枪被误认作“卧底”遭巴金踹飞。直到第五回破晓劫狱，高墙暗影中一枪击碎探照灯，方才揭开孤勇真相。',
    gear: ['冷钢驳壳枪', '廉价香烟', '熏黄折纸便笺', '柳叶刀般的话筒'],
    weaknessOrQuirk: '宁肯背两年“卧底”黑锅也懒得解释；唯独记着要还巴金半脚。',
    accent: '#3F4146',
    stats: { rhyme: 100, stage: 95, nerve: 98, combat: 88, tongue: 99 },
  },
  {
    id: 'lhy',
    name: '林徽音',
    alias: '康河故人',
    chop: '徽',
    role: '留英建筑学子 / 灵魂知音',
    faction: '远洋羁绊',
    firstChapterId: 'ch-3',
    firstChapterLabel: '第叁回',
    appearance: '眉目清秀，浅褐束腰大衣，怀抱线装古建书卷，发间一缕极小朱砂红丝带。',
    quote: '“建筑是凝固的鼓点，说唱是会跑的诗。”',
    bio: '1917年秋雾晨在剑桥康河畔与饮伏特加赋诗的徐志摩撞散一怀《营造法式》而结识。她看穿他街头嚣张表皮下的自由赤诚，见证他跨年夜口技震撼礼堂，并伴他在雪桥听见《再别康桥》初声。',
    gear: ['《营造法式》', '炭笔速写本', '朱砂红丝带'],
    weaknessOrQuirk: '注：依史实与原设，1934年前本名即作“林徽音”。',
    accent: '#2D5875',
    stats: { rhyme: 84, stage: 78, nerve: 85, combat: 35, tongue: 80 },
  },
  {
    id: 'lsc',
    name: '梁思成',
    alias: '思成 / 卷尺侠',
    chop: '成',
    role: '舞台结构师 / 驻唱和声 / 平面图绘手',
    faction: '五道口核心',
    firstChapterId: 'ch-3',
    firstChapterLabel: '第叁回',
    appearance: '腼腆斯文，眼镜端正，随身揣钢卷尺与仿宋体接机牌。',
    quote: '“航站楼拱券的承重肋条设计得太偷懒了……”',
    bio: '梁启超之子。受巴金电报嘱托在英国机场接机照顾徐志摩，归国后加入五道口地下团队，负责加固演唱会木梁、参与《这是我的国家》合唱，并凭记忆连夜手绘城西拘留所建筑草图。',
    gear: ['铜壳卷尺', '仿宋体手绘牌', '拘留所测绘草图'],
    weaknessOrQuirk: '无论逃命还是接机，见了建筑必先吐槽拱券比例。',
    accent: '#5C6F56',
    stats: { rhyme: 74, stage: 76, nerve: 82, combat: 48, tongue: 62 },
  },
  {
    id: 'zzq',
    name: '朱自清',
    alias: '佩弦 / 调光师',
    chop: '清',
    role: '舞台灯光总控 / 抒情和声',
    faction: '五道口核心',
    firstChapterId: 'ch-4',
    firstChapterLabel: '第肆回',
    appearance: '温润克制，眼神清亮，双手稳稳按在粗糙自制调光台推杆上。',
    quote: '“是地缝一滴凉，也是檐下一片霜。”',
    bio: '五道口基地最沉静的一束光。五九北平地下演唱会上，正是他精准操控朱砂红、琥珀黄与银蓝射灯，把潮湿破败的清代砖洞变成沸腾殿堂，并在压轴曲中唱出最柔韧清亮的过渡段落。',
    gear: ['自制钨丝调光台', '红蓝玻璃滤光片', '手写走灯脚本'],
    weaknessOrQuirk: '平时说话轻声细语，副歌拉满时眼眶红得比谁都快。',
    accent: '#6E5A78',
    stats: { rhyme: 86, stage: 82, nerve: 80, combat: 40, tongue: 58 },
  },
];

export const CAMEOS = [
  {
    name: '黄兴 & 吴兆麟',
    tag: '第贰回 · 辛亥电报',
    note: '1911年武昌起义临时总指挥吴兆麟与民国首任陆军总长黄兴，如木刻新闻片般定格时代裂变。',
  },
  {
    name: '史密斯',
    tag: '第肆回 · 纽约曼斯街37号',
    note: 'FLY 地下酒吧倔老头老板，嘴硬喊扣工钱，却把最稳的电容麦留给志摩，听完《赢家》摔雪茄鼓掌。',
  },
  {
    name: '洪爷',
    tag: '第肆回 · 纽约中餐馆',
    note: '操一口浓重“胡建”腔，自称太爷爷洪七公、将来孙子叫洪金宝，拿免费烧鸭饭接济落魄游子。',
  },
  {
    name: '铁道工 & 铅字剧社',
    tag: '第伍回 · 城西旱桥',
    note: '重制新增同盟：被《锋利的水》盗版磁带听哭半宿，凌晨匿名送来浓烟罐、声光弹与钩索。',
  },
];

export interface TimelineStop {
  id: string;
  year: string;
  dateLabel: string;
  place: string;
  region: '北京/北平' | '武昌/南京' | '英国剑桥' | '美国纽约';
  title: string;
  chapterId: string;
  chapterNumeral: string;
  kind: '架空重制' | '史实锚点';
  summary: string;
  // Coordinates on custom 920 x 340 stylized world/journey SVG
  x: number;
  y: number;
}

export const TIMELINE_STOPS: TimelineStop[] = [
  {
    id: 't-1910',
    year: '1910',
    dateLabel: '1910 · 秋',
    place: '京师大学堂',
    region: '北京/北平',
    title: '十三岁首战惨败梁启超',
    chapterId: 'ch-1',
    chapterNumeral: '壹',
    kind: '架空重制',
    summary: '徐槱森词穷遭嘘，从此苦练七年双押与口技，写烂二十三本韵脚本。',
    x: 696,
    y: 144,
  },
  {
    id: 't-1911',
    year: '1911',
    dateLabel: '1911.10.10',
    place: '武昌 / 南京',
    region: '武昌/南京',
    title: '武昌起义与民国肇建',
    chapterId: 'ch-2',
    chapterNumeral: '贰',
    kind: '史实锚点',
    summary: '吴兆麟指挥起义，1912年1月1日中华民国临时政府成立，黄兴掌陆军。',
    x: 742,
    y: 266,
  },
  {
    id: 't-1912',
    year: '1912',
    dateLabel: '1912.01.03',
    place: '北平荷清路',
    region: '北京/北平',
    title: '喷漆 HIPHOP 与偷车夜飙',
    chapterId: 'ch-2',
    chapterNumeral: '贰',
    kind: '架空重制',
    summary: '十五岁志摩与胡适在巡防营后墙涂鸦，偷骑两辆摩托狂飙清华东路。',
    x: 798,
    y: 196,
  },
  {
    id: 't-1915',
    year: '1915',
    dateLabel: '1915 · 深秋',
    place: '五道口夜摊',
    region: '北京/北平',
    title: '红油串串香结义梅贻琦',
    chapterId: 'ch-2',
    chapterNumeral: '贰',
    kind: '架空重制',
    summary: '十八岁拼桌遇“梅哥”，泰拳退便衣，定下“用鼓点唤醒世道”之约。',
    x: 626,
    y: 204,
  },
  {
    id: 't-1917a',
    year: '1917',
    dateLabel: '1917 · 除夕',
    place: '官冰窖 → 五道口',
    region: '北京/北平',
    title: '激斗鲁迅与坠入防空洞',
    chapterId: 'ch-1',
    chapterNumeral: '壹',
    kind: '架空重制',
    summary: '军警突袭，周树人拔枪遭巴金踹飞；志摩后经红漆电话亭直降50米避风头。',
    x: 676,
    y: 84,
  },
  {
    id: 't-1917b',
    year: '1917',
    dateLabel: '1917.06–12',
    place: '英国剑桥康河',
    region: '英国剑桥',
    title: '偶遇林徽音与跨年口技',
    chapterId: 'ch-3',
    chapterNumeral: '叁',
    kind: '架空重制',
    summary: '梁思成接机；雾晨撞见林徽音；跨年夜获称“东方 Tom Thum”，雪桥低吟康桥。',
    x: 406,
    y: 126,
  },
  {
    id: 't-1918',
    year: '1918',
    dateLabel: '1918 · 冬',
    place: '纽约曼斯街37号',
    region: '美国纽约',
    title: 'FLY酒吧与说唱京剧《赢家》',
    chapterId: 'ch-4',
    chapterNumeral: '肆',
    kind: '架空重制',
    summary: '结识史密斯与洪爷，目睹枪战与偏见，与梁启超师徒合唱《赢家》。',
    x: 152,
    y: 168,
  },
  {
    id: 't-1919',
    year: '1919',
    dateLabel: '1919.05.04–14',
    place: '北平防空洞 → 城西',
    region: '北京/北平',
    title: '五九演唱会与凌晨劫狱',
    chapterId: 'ch-5',
    chapterNumeral: '伍',
    kind: '史实锚点',
    summary: '五四起风返京，唱响《锋利的水》；四日后三路强攻救出闻一多，鲁迅暗枪破灯。',
    x: 822,
    y: 112,
  },
];

export interface MixtapeTrack {
  no: string;
  side: 'A' | 'B';
  title: string;
  performers: string;
  bpm: number;
  duration: string;
  preset: BeatPresetId;
  chapterId: string;
  scene: string;
  styleTag: string;
  hook: string;
}

export const MIXTAPE_TRACKS: MixtapeTrack[] = [
  {
    no: 'A1',
    side: 'A',
    title: '冰窖交锋（Freestyle Battle）',
    performers: '周树人 VS 徐志摩 · DJ 巴金',
    bpm: 92,
    duration: '03:42',
    preset: 'beiping',
    chapterId: 'ch-1',
    scene: '1917除夕 · 北平废弃官冰窖',
    styleTag: 'Boom-Bap × 板鼓',
    hook: '“你用苦药骂醒装睡鬼，我用自由钓起活着魂——”',
  },
  {
    no: 'A2',
    side: 'A',
    title: '康桥口技·雪夜即兴',
    performers: '徐志摩（Solo）',
    bpm: 78,
    duration: '02:58',
    preset: 'cambridge',
    chapterId: 'ch-3',
    scene: '1917跨年夜 · 剑桥地窖礼堂',
    styleTag: 'Lo-Fi × 人声口技',
    hook: '“No turntable needed when my heartbeat spins the wax.”',
  },
  {
    no: 'B1',
    side: 'B',
    title: '赢家（说唱京剧版）',
    performers: '梁启超 × 徐志摩',
    bpm: 96,
    duration: '04:15',
    preset: 'newyork',
    chapterId: 'ch-4',
    scene: '1918冬 · 纽约曼斯街37号 FLY',
    styleTag: '东海岸硬核 × 西皮二黄',
    hook: '“把檀板敲进布鲁斯，西皮二黄压住八零八！”',
  },
  {
    no: 'B2',
    side: 'B',
    title: '自说自唱 / 这是我的国家',
    performers: '徐志摩 / 闻一多 × 梁思成 × 朱自清',
    bpm: 108,
    duration: '04:48',
    preset: 'sharpwater',
    chapterId: 'ch-4',
    scene: '1919.05.09 · 五九北平地下演唱会',
    styleTag: '地下摇滚说唱 · 齐唱',
    hook: '“山河一寸没多余，谁签的字谁自己滚下去！”',
  },
  {
    no: 'B3',
    side: 'B',
    title: '锋利的水（压轴母带）',
    performers: '五道口全员合唱',
    bpm: 108,
    duration: '05:19',
    preset: 'sharpwater',
    chapterId: 'ch-4',
    scene: '1919.05.09 · 五道口地下五十米',
    styleTag: '水滴采样 × 颂歌重鼓',
    hook: '“做锋利的水！不跪的浪！无形无相，把铁板劈成两半！”',
  },
];

export interface FactComparisonItem {
  topic: string;
  originalSetting: string;
  remakeTreatment: string;
  verifiedHistory: string;
  badge: '史实吻合' | '时空混搭' | '重制精修';
}

export const FACT_COMPARISONS: FactComparisonItem[] = [
  {
    topic: '徐志摩字号与1910年年龄',
    originalSetting: '又名徐槱森，1910年十三岁与梁启超说唱对战。',
    remakeTreatment: '保留「徐槱森」「小摩摩」与十三岁京师大学堂落败回忆，补写梁氏十六连双押片段。',
    verifiedHistory: '徐志摩生于1897年1月15日，原名章垿、字槱森，1910年周岁恰为13岁；惟梁启超该年尚流亡海外，故属架空混搭。',
    badge: '时空混搭',
  },
  {
    topic: '留英、留美顺序与《再别康桥》',
    originalSetting: '1917年6月赴剑桥、跨年夜吟《再别康桥》，1918年底赴纽约。',
    remakeTreatment: '忠实保留原设顺序与情感弧线（先雪夜抒情，再赴纽约见残酷霓虹，继而返京投身五四）。',
    verifiedHistory: '真实历史中徐志摩1918年先赴美留学，1921年起入剑桥旁听；《再别康桥》作于1928年11月6日。',
    badge: '时空混搭',
  },
  {
    topic: '「林徽音」与「友三哥」称谓',
    originalSetting: '剑桥遇林徽音；闻一多昵称“友三哥”。',
    remakeTreatment: '原样保留两处地道民国称谓。',
    verifiedHistory: '林徽因早年本名即「林徽音」，1934年始改署「林徽因」以避混男作家林微音；闻一多本名闻家骅，字友三。',
    badge: '史实吻合',
  },
  {
    topic: '五七返京与五九演唱会',
    originalSetting: '1919年5月4日游行，5月7日返京，5月9日晚办“五九北平演唱会”。',
    remakeTreatment: '在正文与旁批中点破1915年「二十一条」历史回声，让演唱会日期更具时代重量。',
    verifiedHistory: '1915年5月7日日本发最后通牒，5月9日袁世凯政府被迫签约，史称「五九国耻」，此后学界年年纪念。',
    badge: '史实吻合',
  },
  {
    topic: '武昌起义与民国成立',
    originalSetting: '闪回1911年10月10日武昌起义（黄兴、吴兆麟）及1912年1月1日建国。',
    remakeTreatment: '以「旧报剪贴·急电」插入第贰回，衔接1月3日荷清路飙车。',
    verifiedHistory: '1911年10月10日晚吴兆麟任武昌起义临时总指挥；1912年1月1日南京临时政府成立，1月3日定内阁，黄兴任陆军总长。',
    badge: '史实吻合',
  },
  {
    topic: '周树人（鲁迅）掏枪伏笔',
    originalSetting: '第一章混乱中掏枪指徐志摩，被指“卧底”遭巴金踹飞。',
    remakeTreatment: '新增首尾闭环：第壹回掉落半页残纸，第伍回破晓高墙暗影一枪击碎探照灯；残纸内容藏于电话亭密码密档。',
    verifiedHistory: '纯虚构戏剧重制；冰窖歌词暗嵌鲁迅《狂人日记》“铁屋/吃人”意象。',
    badge: '重制精修',
  },
  {
    topic: '街头道具与援军适度改编',
    originalSetting: '原设含部分违禁药品与特定地域反抗军援送军火设定。',
    remakeTreatment: '为聚焦音乐抗争并保持文本健康明快，改编为「进口荧光喷漆/私录黑胶母带」及「被盗版磁带打动的铁道工与铅字剧社」赠予声光烟雾装备。',
    verifiedHistory: '依任务书“不一定处处一样，自由发挥”所作重制优化。',
    badge: '重制精修',
  },
];

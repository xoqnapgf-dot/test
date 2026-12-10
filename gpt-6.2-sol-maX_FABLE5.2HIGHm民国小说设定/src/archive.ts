export const sections = [
  { id: 'cover', title: '卷首', number: '00', english: 'COVER' },
  { id: 'chronicle', title: '时代编年', number: '01', english: 'CHRONOLOGY' },
  { id: 'roster', title: '人物名册', number: '02', english: 'PERSONNEL' },
  { id: 'places', title: '地下据点', number: '03', english: 'STATIONS' },
  { id: 'evidence', title: '物证卷', number: '04', english: 'EXHIBITS' },
  { id: 'bouts', title: '对拍录', number: '05', english: 'BOUTS' },
  { id: 'rules', title: '编纂规则', number: '06', english: 'WORLD NOTES' },
] as const;

export type SectionId = (typeof sections)[number]['id'];
export type Kind = 'history' | 'fiction' | 'hearsay';
export const marks = { history: '史实', fiction: '架空', hearsay: '传闻' } as const;
export type Reference = readonly [target: string, title: string];

export type Plate = readonly [file: string, alt: string];

export type EventEntry = {
  id: string;
  at: number;
  plate?: Plate;
  date: string;
  place: string;
  title: string;
  kind: Kind;
  text: string;
  note: string;
  refs?: readonly Reference[];
};

export const events: EventEntry[] = [
  {
    id: 'university', at: 1910.247, date: '1910.03.31', place: '京师 · 马神庙', title: '京师大学堂分科开办', kind: 'history',
    text: '京师大学堂分科大学举行开学仪式。旧式经学与新式学科同在一所学堂里。这个制度交界，是地下声档选择的起点。',
    note: '架空副页：同年出现一张无署名的《新声讲义》，把句读与鼓点并排印刷。年少的徐章垿只在传抄本上旁批，梁启超只以寄稿出现；两人没有在当天当面对战。',
    refs: [['person-xu', '徐志摩'], ['person-liang', '梁启超']],
  },
  {
    id: 'wuchang', at: 1911.775, date: '1911.10.10', place: '湖北 · 武昌', title: '武昌起义', kind: 'history',
    text: '武昌起义爆发，吴兆麟在当晚被推为临时总指挥。黄兴于同月二十八日抵达武昌，参与其后的武汉保卫战。',
    note: '架空副页：后世翻刻的《江声》把两段新闻剪在同一轨。声社给它加印校勘条，以免听众把一个剪接听成同一天。',
  },
  {
    id: 'republic', at: 1912.0, date: '1912.01.01', place: '江苏 · 南京', title: '南京临时政府成立', kind: 'history',
    text: '中华民国临时政府在南京成立，孙中山就任临时大总统。元旦的南京公告与二月的清帝退位是两个节点，不作同日记。',
    note: '档案对照：这一页只记临时政府成立；京城街头换不换招牌，是架空街录另外要问的事。',
    refs: [['entry-street', '元年街录'], ['entry-abdication', '清室退位']],
  },
  {
    id: 'street', at: 1912.006, date: '1912.01.03', place: '京城 · 旧街口', title: '元年街录：两种纪年', kind: 'fiction',
    text: '同一条街上，报摊卖着民国元年的号外，账房还按宣统计欠。有人把两套日期在一张戏票上叠印，留出半栏供听众写下自己的叫法。',
    note: '卷内用语：「北平」从这里开始被几间铺子借作声社自称，不是官名，也不意味着这一天京城已经完成政权交接。',
    refs: [['rules', '地名与卷标']],
  },
  {
    id: 'abdication', at: 1912.115, date: '1912.02.12', place: '北京 · 宫禁', title: '清帝退位，暂居宫禁', kind: 'history',
    text: '溥仪退位。《清室优待条件》规定他退位后暂住宫禁。政治名义发生断裂，居住空间没有在这一天随之腾空。',
    note: '架空副页：宫里与城里对同一件事有两套记账法。后来「空格」案的争执，不在谁能爬上城楼，而在谁能把名字从簿上抹掉。',
    refs: [['person-pu', '溥仪'], ['entry-wall', '城墙空格']],
  },
  {
    id: 'parcel', at: 1917.43, date: '1917.06.07', place: '上海 · 邮运柜台', title: '无曲目的唱片寄往英国', kind: 'fiction',
    text: '梅贻琦经上海书铺寄出《试声盘》；收件方是剑桥一家书店的寄读会。随盘的不是口号，是车铃、叫卖和一次排演中途被迫停下的空拍。',
    note: '史实对照：徐志摩此时仍在国内读书，其后先赴美、再赴英。这一天漂洋过海的只有唱片。',
    refs: [['entry-cambridge', '剑桥跨年'], ['entry-worcester', '徐志摩赴美']],
  },
  {
    id: 'cambridge', at: 1917.997, date: '1917.12.31', place: '英国 · 剑桥', title: '剑桥跨年：空盘会', kind: 'fiction',
    text: '寄读会在打烊后的书店放《试声盘》，再用本地口音续上空拍。两种文本最后都注明“不相译处”，不把京城的吆喝硬改成英文的押韵。',
    note: '案卷现存的是来信与抄本。不存在徐志摩、林徽音或梁思成在这一夜共同到场的记载。',
    refs: [['site-cambridge', '剑桥寄读会'], ['exhibit-disc', '空槽母盘']],
  },
  {
    id: 'nameless', at: 1918.3, date: '1918 年春', place: '北京 · 五道口听声室', title: '「无名者」之争', kind: 'fiction',
    text: '徐志摩与周树人在听声室对拍。徐唱要替没留名的人追光；周把这一段原样复述，只问一句：他同意了吗。台下在第三行的空拍上替周接了拍。',
    note: '史实对照：此时徐志摩在北京大学读书，周树人在教育部任佥事、住在北京；两人对拍为架空。街报曾把这一场写成“有人拔枪”，卷内两份抄件都只记了一次复述。',
    refs: [['bout-nameless', '对拍词稿'], ['person-zhou', '周树人'], ['person-xu', '徐志摩']],
  },
  {
    id: 'apprentice', at: 1918.45, date: '1918 年初夏', place: '北京 · 会馆后台', title: '拜师帖换成一场对拍', kind: 'fiction',
    text: '徐志摩去见梁启超，没有递帖，只留下一段第三行空着的词。梁用戏腔的一个长拖音接上，占满空拍还多出半拍。',
    note: '史实对照：徐志摩在 1918 年春夏间成为梁启超的弟子，同年夏赴美；梁启超同年底离京赴欧。对拍为架空。另有传抄本把这一场记在 1910 年的京师大学堂，年份对不上，本卷不取。',
    refs: [['bout-apprentice', '对拍词稿'], ['person-liang', '梁启超'], ['entry-worcester', '徐志摩赴美']],
  },
  {
    id: 'worcester', at: 1918.62, date: '1918 年夏', place: '美国 · 伍斯特', title: '徐志摩赴美', kind: 'history',
    text: '徐志摩赴美国，先在麻萨诸塞州伍斯特的克拉克大学学习，次年转赴纽约继续学业。其赴英与剑桥经历在此之后。',
    note: '架空副页：「飞」酒吧要到次年秋天才入卷。北京五月的卷宗里，徐只以寄来的盘信出现。',
    refs: [['person-xu', '徐志摩'], ['entry-newyork', '纽约秋卷']],
  },
  {
    id: 'poppy', at: 1919.25, date: '1919 年春', place: '北京 · 宫中旧账', title: '一枚写成「梅」的花签', kind: 'hearsay',
    text: '卷内有人说，宫中旧账将一盆罂粟记成了“梅”，还把盆栽归给瞒着老师的溥仪。登记员只收到了残花签，没收到植株，也没有能交叉印证的目击记录。',
    note: '案内仅存物件传闻。花签既不能证明花种，也不能证明植养人；“梅”字更不能用来指认梅贻琦。',
    refs: [['person-pu', '溥仪'], ['exhibit-tag', '残花签']],
  },
  {
    id: 'may-four', at: 1919.337, date: '1919.05.04', place: '北京 · 天安门前', title: '五四运动爆发', kind: 'history',
    text: '北京学生在天安门前集会游行，抗议巴黎和会对山东权益的处置。军警镇压，学生被捕。',
    note: '架空副页：声社不策动也不代言这场运动。其五月卷只补记朗读、印刷与见证如何留档，以及后来有人如何借同一个“学生”标签遮去别的案子。',
    refs: [['entry-release', '五月七日获释'], ['entry-wen-case', '闻案异文']],
  },
  {
    id: 'release', at: 1919.345, date: '1919.05.07', place: '北京 · 校署', title: '五四被捕者获释', kind: 'history',
    text: '在学校交涉与社会声援下，五四当日被捕者获释。闻一多不在这份名单上；他的案子另立一卷。',
    note: '两本名单：街报上的返校名单与声社的未归名册，记录的是不同的人。后者不能据前者一笔结清。',
    refs: [['entry-wen-case', '另卷：闻案'], ['exhibit-receipt', '放人收条']],
  },
  {
    id: 'wall', at: 1919.348, date: '1919.05.08', place: '北京 · 天安门城墙', title: '城墙空格', kind: 'hearsay',
    text: '一张拓片留有两道短划、一处未落墨的空格。声社传说，梅贻琦与溥仪一道留下了这道临时涂鸦；被人追问时，两份回忆说的却并非同一夜。',
    note: '只确认卷内拓片上有记号，不确认作者。老听众把空格读成留给未归者的一拍，查演科却把它登记为欠缴的署名。',
    refs: [['exhibit-rubbing', '墙墨拓片'], ['person-pu', '溥仪'], ['person-mei', '梅贻琦'], ['bout-footnote', '注解之争']],
    plate: ['wall-night.jpg', '架空木刻插画：夜里，少年踩着木箱在城墙上刷出两道短划和一个空框，戴围巾的男子提灯望风。'],
  },
  {
    id: 'wen-case', at: 1919.351, date: '1919.05.09', place: '北京 · 查演科', title: '闻案：人归，卷未结', kind: 'fiction',
    text: '闻一多的《救国夜场》被叫停后，他把一张点名骂到底的街贴贴上查演科公示栏，随后遭另案留置。九日人已回来，案卷只有家属收条与互相矛盾的交接日期。',
    note: '「劫狱」是街报对缺页的转述，不列为事实。声社保留见证、收条与失联时段，把抗争的关键从如何闯关改成谁愿为证词署名。',
    refs: [['person-wen', '闻一多'], ['exhibit-receipt', '放人收条'], ['person-shen', '受理书吏']],
  },
  {
    id: 'versailles', at: 1919.488, date: '1919.06.28', place: '法国 · 凡尔赛', title: '中国代表未在对德和约上签字', kind: 'history',
    text: '中国代表没有出席凡尔赛对德和约的签字仪式。这是从五月学生运动延展出来的全国与海外舆论所关注的外交节点。',
    note: '架空副页：寄读会照录这条新闻，旁边不加声社的署名。唱片能留下一份声援，不能把跨地域的公共行动记成一支乐队的功劳。',
    refs: [['entry-may-four', '五四运动'], ['site-cambridge', '剑桥寄读会']],
  },
  {
    id: 'newyork', at: 1919.75, date: '1919 年秋', place: '美国 · 纽约', title: '「飞」酒吧的双语夜', kind: 'fiction',
    text: '徐志摩在曼斯街三十七号的「飞」从杂务做起，获准试演。英文押韵与京城的口技挨在一起，不分“先进”或“落后”；陈衡哲寄来的对照稿留下译不动的语气。',
    note: '地址、酒吧与老板均为虚构。华人餐馆的客厅背书、酒吧的营业条件，都是这条声音路线的成本，而不是关于真实纽约治安的一条总判断。',
    refs: [['site-newyork', '「飞」酒吧'], ['person-chen', '陈衡哲']],
  },
];

export type Group = 'club' | 'city' | 'overseas';
export const groups = { club: '声社', city: '京城旁卷', overseas: '海外联络' } as const;

export type Person = {
  id: string;
  ties: readonly (readonly [person: string, tie: string])[];
  line: string;
  name: string;
  alias: string;
  role: string;
  group: Group;
  picture?: string;
  fiction: boolean;
  material: string;
  profile: string;
  conflict: string;
  history: string;
  refs: readonly Reference[];
};

export const people: Person[] = [
  {
    id: 'xu', ties: [['zhou', '对拍对手'], ['liang', '师门'], ['chen', '退过他的稿'], ['mei', '盘信往来']], line: '生在暗巷里，偏要追光。', name: '徐志摩', alias: '徐章垿 · 字槱森', role: '即兴说唱 / 声社试音', group: 'club', picture: 'xu-study.jpg', fiction: false, material: '空槽母盘',
    profile: '圆眼镜、薄长衫，端正得像个来催稿的学生。以隔句四押、双语即兴和假声“转针”见长；喝了酒反而拍子不稳。出洋后用盘信留在团里，五月没有在京城现身。',
    conflict: '他想让诗跑得比禁令快，陈衡哲却会把译不回来的段落退还给他。恐高与晕眩让他不肯把冒险当本事；传稿与登台才是他的强项。',
    history: '谱名章垿，早年字槱森。1918 年赴美，1920 年赴英国，1921 年在剑桥国王学院学习。',
    refs: [['exhibit-disc', '空槽母盘'], ['bout-nameless', '「无名者」对拍'], ['entry-worcester', '徐志摩赴美']],
  },
  {
    id: 'mei', ties: [['xu', '盘信往来'], ['wen', '名单之争'], ['pu', '同墙传闻'], ['li-dazhao', '存档同事']], line: '盘可以传，名字要先问过人。', name: '梅贻琦', alias: '字月涵 · 梅哥', role: '声社召集 / 设备与场地', group: 'club', picture: 'mei-study.jpg', fiction: false, material: '阅档房值夜簿',
    profile: '长衫外搭围巾，谈事先续水。把电机出身用在留声器与场地维护上。与徐在串串摊旁谈妥：盘可以传，未同意留下姓名的人不得出现在节目单。',
    conflict: '闻一多想把名单念上台，梅坚持先问家属。同一天，他可能反对一场演出，却愿为那场演出的记录作证。墙墨案里是否到场，卷内有争议。',
    history: '字月涵，曾在美国学习电机，1915 年起在清华学校任教。此时不称校长。',
    refs: [['site-records', '阅档房'], ['entry-wall', '城墙空格']],
  },
  {
    id: 'li', ties: [['zhong', '校对上家'], ['mei', '收件人']], line: '错字会说话，它告诉我谁抄了谁。', name: '李尧棠', alias: '字芾甘 · 后用笔名巴金', role: '成都抄写 / 校对盘套', group: 'club', fiction: false, material: '成都来信',
    profile: '热心，手快，偶尔毛躁。卷里他还是成都的少年：寄抄本、校盘套，能从两张标签上同一个错字看出谁抄了谁。人不在北京，声社的机器轮不到他碰。',
    conflict: '一张漏印的底稿关系到一位工友能否匿名。他想补齐名单证明抄件可信，收件人要求他让那一栏保持空白。',
    history: '本名李尧棠，字芾甘，1904 年生；1928 年开始使用“巴金”署名。',
    refs: [['exhibit-receipt', '放人收条'], ['rule-medium', '复声的上限']],
  },
  {
    id: 'hu', ties: [['zhong', '被她删过稿'], ['chen', '旧友'], ['xu', '词稿往来']], line: '先别鼓掌，告诉我你记住了哪一句。', name: '胡适', alias: '适之 · 适哥', role: '白话词稿 / 公开辩论', group: 'club', fiction: false, material: '词稿批条',
    profile: '把说唱当作白话能不能在街口听懂的试验。他习惯做两套词稿，并在排练后问听众记住的是哪一句；偶尔为辩论占去太多拍子。',
    conflict: '与徐由词稿往来熟识，街报却爱把两人写成发小。涂墙夜他支持把空格留着，次日却想为它写长篇解释，反叫印工钟绫删去。',
    history: '1917 年由美国归国，同年受聘北京大学。',
    refs: [['bout-footnote', '注解之争'], ['person-chen', '陈衡哲'], ['site-shanghai', '上海转印所']],
  },
  {
    id: 'wen', ties: [['mei', '名单之争'], ['shen', '经手书吏'], ['zhu', '值场搭档']], line: '字是我贴的，错不许别人替我认。', name: '闻一多', alias: '友三哥 · 臭嘴王（场内绰号）', role: '夜场主持 / 公示栏争议', group: 'club', fiction: false, material: '《救国夜场》撤演单',
    profile: '声音硬，能把匀整的诗节突然折断。嘴冲，脾气更冲。《救国夜场》被取消后，他写了一张措辞极重的街贴，贴上查演科公示栏；后来的街报把这张纸与五四名单混为一谈。',
    conflict: '他愿承认公开署名，却不愿朋友替他认错。归来后争的不是个人的英雄名声，而是被同案牵连的排字学徒能否复工。',
    history: '1912 年考入清华学校；本卷夜场与被留置的记录都是架空。',
    refs: [['entry-wen-case', '闻案异文'], ['exhibit-receipt', '放人收条']],
  },
  {
    id: 'zhu', ties: [['sicheng', '停演约定'], ['wen', '值场搭档']], line: '灯灭的时间，比掌声要紧。', name: '朱自清', alias: '佩弦', role: '台灯与停演 / 学生诗稿', group: 'club', fiction: false, material: '停演灯签',
    profile: '管灯也唱，在场记上先留下灯灭的时间，再补掌声。家书要求稳妥，他却不接受只写一份无事发生的排演报告。',
    conflict: '最想成全的那场演出，恰是必须由他熄灯的那一场。他和梁思成制定由值场人决定是否继续演出的约定。',
    history: '曾就读北京大学，1920 年毕业；因此本卷仍以学生记。',
    refs: [['person-sicheng', '梁思成'], ['site-listen', '听声室']],
  },
  {
    id: 'sicheng', ties: [['liang', '父亲'], ['lin', '画图争论'], ['zhu', '停演约定']], line: '回声我算过，第三排听得最清。', name: '梁思成', alias: '小梁', role: '场地测绘 / 铜管与合拍', group: 'club', fiction: false, material: '听声室剖面草纸',
    profile: '把绘图与小号练习带进听声室，按回声和可见度排座。他敬重父亲的戏腔，但第一次在年轻观众面前压不过父亲的重拍。',
    conflict: '他希望把场子做得尽善尽美；林徽音指出，满座图上一个站着的人都没有。两人对场地的争论，比师门关系更能解释各自的创作。',
    history: '梁启超之子，1915 年考入清华学校，1919 年仍在校。',
    refs: [['site-listen', '听声室'], ['person-lin', '林徽音']],
  },
  {
    id: 'pu', ties: [['mei', '同墙传闻'], ['lin', '画过那面墙']], line: '我不画龙，我画一个空框。', name: '溥仪', alias: '小印（卷内代号）', role: '宫墙来声 / 涂鸦争议', group: 'city', picture: 'pu-study.jpg', fiction: false, material: '墙墨拓片与花签',
    profile: '宫里仍有人按旧格式称呼这个孩子，城里却没人非得听他的。自称“小印”，爱画空框不画龙。传闻他与梅贻琦同在天安门城墙留过一道空格。',
    conflict: '他以为不署名就是自由，梅却知道隐名有时是特权。另有“偷偷养了一盆罂粟”的传说，仅存一张写成“梅”的花签；案簿拒绝把盆花和人对号入座。',
    history: '1906 年生，退位后暂居宫禁，1917 年被张勋短暂拥立。1919 年庄士敦任其英文教师；当年五月溥仪十三周岁。',
    refs: [['entry-wall', '城墙空格'], ['bout-wall', '隔墙抄件'], ['exhibit-tag', '残花签'], ['entry-abdication', '清室退位']],
  },
  {
    id: 'lin', ties: [['sicheng', '画图争论'], ['pu', '画过那面墙']], line: '图上要留一条边，给晚到的人站。', name: '林徽音', alias: '后用名林徽因', role: '街面观察 / 图纸与听觉', group: 'city', picture: 'lin-study.jpg', fiction: false, material: '墙面草图',
    profile: '在京读书的少女，做街口的尺度和驻足草图。她关心一段声音在街拐角能听见多少，不接受被填在某位诗人的“灵感来源”栏里。',
    conflict: '她愿意交图，不交原稿的出处。梁思成想照效果图摆满座位，她画出一条整段留白的边线，为晚到的工友保住站位。',
    history: '原名林徽音，1904 年生；此时在北京读书，1920 年才随父林长民赴欧洲。',
    refs: [['person-sicheng', '梁思成'], ['exhibit-rubbing', '墙墨拓片']],
  },
  {
    id: 'liang', ties: [['sicheng', '儿子'], ['xu', '弟子'], ['zhong', '来信争执']], line: '重音落稳了，就不怕检查。', name: '梁启超', alias: '任公', role: '寄稿 / 戏腔对拍', group: 'city', fiction: false, material: '《新声讲义》来稿',
    profile: '用戏腔拉开句幅，再把长句挤进短拍。1910 年只以寄稿入卷；到 1918 年初夏，才在会馆后台与前来投帖的徐志摩当面对了一场。',
    conflict: '他主张有声望者站到落款处；钟绫回信问，若刊头只剩先生的名字，工友的声音还算不算自己的。1919 年他人在欧洲，五月卷里只有来电，没有本人。',
    history: '号任公，梁思成之父，早年参与戊戌变法。1918 年春夏间收徐志摩为弟子，同年底离京赴欧，1919 年春人在法国。讲义与对拍均为虚构。',
    refs: [['bout-apprentice', '拜师对拍'], ['entry-university', '学堂案页'], ['person-sicheng', '梁思成']],
  },
  {
    id: 'zhou', ties: [['xu', '对拍对手'], ['hu', '同场听众']], line: '你替他唱，问过他没有？', name: '周树人', alias: '鲁迅 · 狂野笔神（场内戏称）', role: '说唱对手 / 证词反问', group: 'city', fiction: false, material: '对拍删改纸',
    profile: '留小胡子，自称“押韵的机器”，擅长停很长一拍才押出结尾。对拍时不抢快：他把徐的段子原样复述一遍，只问词里那个没名字的人是否同意被唱。',
    conflict: '台下因此传他替官署问话。他不交自己的名册，也不替别人的猜疑签字；锋利和不信任都留在纸上。',
    history: '周树人于 1918 年以“鲁迅”署名发表《狂人日记》。卷中的擂台是架空。',
    refs: [['bout-nameless', '「无名者」对拍'], ['person-xu', '徐志摩'], ['rule-stage', '擂台与署名']],
  },
  {
    id: 'li-dazhao', ties: [['mei', '存档同事'], ['hu', '同校']], line: '目录可以公开，回执不能变成名单。', name: '李大钊', alias: '守常', role: '阅档见证 / 开放借阅', group: 'city', fiction: false, material: '借阅回执',
    profile: '整理交来的校外抄件时，坚持将传说、回忆与原始文书分开。他愿开放可公开的材料供非会员查阅，也区分阅读权与占有原件的权力。',
    conflict: '梅优先保住库，李坚持让证词被更多人看见。共同的约定是公开目录先于实名，借阅回执不许改成告密清单。',
    history: '1918 年任北京大学图书馆主任；地下声档的借阅事务为虚构。',
    refs: [['site-records', '阅档房'], ['rule-register', '档案与见证']],
  },
  {
    id: 'zhong', ties: [['hu', '删过他的稿'], ['liang', '来信争执'], ['shen', '领过收条'], ['li', '校对下家']], line: '先结工钱，再谈风雅。', name: '钟绫', alias: '绫姐 · 原创人物', role: '排字工 / 夜场互助账', group: 'city', fiction: true, material: '印工互助账',
    profile: '铺里按字数计薪，台上却只问她是谁带来的。她清点工钱也主持听众席，让女工与跑堂不必借某位名人的姓氏才能发言。',
    conflict: '愿意垫印费，不愿资金来源被写成风雅赞助。她留两本账：一册公开解释钱用在哪儿，一册只有经见证人同意才取阅。',
    history: '原创人物；用来呈现不在学校名册上、却支撑排演与印刷的人。',
    refs: [['bout-footnote', '注解之争'], ['site-shanghai', '上海转印所'], ['rule-economy', '夜场账目']],
  },
  {
    id: 'shen', ties: [['wen', '经手他的案'], ['zhong', '给过她收条']], line: '我只签“经手”，不签“亲收”。', name: '沈祐', alias: '查演科书吏 · 原创人物', role: '收件与盖印 / 闻案异文', group: 'city', fiction: true, material: '编号不符的簿页',
    profile: '不在街头抓人，却能把一张戏票录成证物。他按件领钱，能在同一日把赞助人写成场地主、把印工写成演出发起人。两份责任书未必讨好同一位上司。',
    conflict: '闻案里他签过经手，却拒绝补签“亲收”。钟绫从他手里领到收条，不接受他以这一笔换取匿名豁免。档案并不把如实留痕等同于无责。',
    history: '原创人物；查演科及其文书体系不影射任何一份真实机关档案。',
    refs: [['entry-wen-case', '闻案异文'], ['rule-power', '查演科权限']],
  },
  {
    id: 'chen', ties: [['hu', '旧友'], ['xu', '退过他的稿']], line: '译不过去的地方，就让它空着。', name: '陈衡哲', alias: '莎菲', role: '白话写作 / 双语校勘', group: 'overseas', fiction: false, material: '《飞》演出对照稿',
    profile: '在美国做文字联络，不替声社会唱的人润色到面目全非。她允许两份不完全对应的词稿并列，要求印上作者同意公开的名字。',
    conflict: '译者遇到不可译的口音，有权保留而非补造。她回绝老板要求把种族排斥写成“误会”的改稿单。',
    history: '留美期间以“莎菲”署名，1917 年发表白话小说《一日》。',
    refs: [['person-hu', '胡适'], ['entry-newyork', '纽约秋卷']],
  },
  {
    id: 'smith', ties: [['xu', '雇工兼艺人'], ['hong', '街坊']], line: '台子借你，工钱另算——这句不是笑话。', name: '史密斯', alias: '「飞」酒吧老板', role: '场地方 / 演出雇佣', group: 'overseas', fiction: true, material: '酒吧值班表',
    profile: '金辫蓄须，冷笑话讲得比唱针还慢。给徐一张杂务工单，也给他一个试演时段；但两份工作不能拿一份报酬抵账。',
    conflict: '他看得出双语演出的吸引力，又怕付钱的老客不高兴。酒吧的开门政策随排班变化，并不因为老板喜欢某位艺人就消失。',
    history: '原创人物；他的营业和用工规则只属于卷中的「飞」酒吧。',
    refs: [['site-newyork', '「飞」酒吧'], ['person-hong', '洪爷']],
  },
  {
    id: 'hong', ties: [['smith', '街坊'], ['xu', '代收他的信'], ['chen', '代收稿件']], line: '白天的街写进旅游报，夜里的街记在我账上。', name: '洪爷', alias: '洪七公（戏称）', role: '餐馆主理 / 社群见证', group: 'overseas', fiction: true, material: '餐桌来信夹',
    profile: '口音很重，接筷子快。用餐桌代收学生来信，也向他们说明白天写入旅游报的街道，夜里为什么会把某些工人挡在门外。',
    conflict: '他帮忙核对演出费用，不保证每位到店的人都互相信任。晚班侍者的叙述与酒吧顾客的叙述并列保存。',
    history: '原创人物；其见闻并非一份关于整个纽约的统计报告。',
    refs: [['site-newyork', '纽约街面'], ['person-chen', '陈衡哲']],
  },
];

export type Site = {
  id: string; code: string; name: string; location: string; text: string; limit: string; plate?: Plate;
  refs: readonly Reference[];
};

export const sites: Site[] = [
  {
    id: 'street', code: 'G', name: '北口果铺', location: '五道口 · 地面',
    text: '卸筐、赊账与分果的铺子，门口抄出下次演出的票价。街上的孩子不必买票也能来听新段子的头几拍。铺外的旧电话亭仍保留在图中，只作地标。',
    limit: '果铺收入不等于声社补贴。桌上要公开的是票款和工钱，不是客人的名字。',
    refs: [['person-zhong', '印工钟绫']],
  },
  {
    id: 'records', code: 'B1', name: '阅档房', location: '五道口 · 第一层',
    text: '废用储藏窖改作茶桌和档柜。分柜存放原件、校勘件、见证副本。挂在墙上的地图不记密码或精确深度，图中各层只说明谁在何处工作。',
    limit: '认得演员不等于能翻其实名页。对外借阅的是目录及获准公开的副本。',
    refs: [['person-mei', '梅贻琦'], ['person-li-dazhao', '李大钊']],
  },
  {
    id: 'listen', code: 'B2', name: '听声室', location: '五道口 · 第二层',
    text: '砖拱下摆打碟机、拾音喇叭和一张能挪动的长桌。靠墙设临时歇脚的床位；真正的大场仍借地面会馆，地底只够排练与小场听读。',
    limit: '电费、通风与邻里都是停演理由。值场人可以叫停，谁上台都不能例外。',
    plate: ['listening-room.jpg', '架空木刻插画：砖拱下摆着唱机、茶桌和纸质档案。'],
    refs: [['person-zhu', '朱自清'], ['exhibit-disc', '空槽母盘']],
  },
  {
    id: 'shanghai', code: 'SH', name: '上海转印所', location: '国内联络 · 上海',
    text: '书铺后间承接账簿、戏单与盘套。五月消息到来后，用“正刊与另页”分开印发；胡适的改词稿与成都的抄本在这里对读。',
    limit: '不设万能逃亡点。加入转印要先承担纸价、运输滞后与丢件的赔付。',
    refs: [['entry-parcel', '夏季寄件'], ['person-li', '李尧棠']],
  },
  {
    id: 'cambridge', code: 'CB', name: '剑桥寄读会', location: '海外联络 · 英国剑桥',
    text: '唱片随邮件抵达。在书店打烊后，读诗与放盘交替；本地听众的误听记在校勘栏，不当作中国寄件者的原意。寄读的人住书铺楼上的短租房。',
    limit: '海外没有实时转播。盘片寄到时，传来的常是另一季的北京。',
    refs: [['entry-cambridge', '空盘会']],
  },
  {
    id: 'newyork', code: 'NY', name: '「飞」酒吧', location: '海外联络 · 纽约',
    text: '虚构的曼斯街三十七号。前厅卖酒与演出，洪爷的餐馆是另一处来信点。族裔差别不仅出现在舞台词里，还写在聘工、轮班和门口的选择上。',
    limit: '徐在伍斯特学习时纽约尚未正式入卷；到次年秋，他才以兼差者的身份进入酒吧。',
    plate: ['fei-bar.jpg', '架空木刻插画：地下酒吧的小台上，戴圆眼镜的长衫青年在唱机旁开口，留长辫的壮硕老板在吧台后擦杯子。'],
    refs: [['entry-newyork', '纽约秋卷'], ['person-smith', '史密斯'], ['person-hong', '洪爷']],
  },
];

export type Exhibit = {
  id: string; code: string; name: string; material: string; kind: Exclude<Kind, 'history'>;
  text: string; reading: string; refs: readonly Reference[];
};

export const exhibits: Exhibit[] = [
  {
    id: 'disc', code: 'E-01', name: '空槽母盘', material: '试压唱片 · 京／剑桥往返', kind: 'fiction',
    text: '盘面最后一圈没有歌词，只有听众敲桌的拍子和一次明显的停顿。剑桥寄读会曾续录一段，随后将异文一并送还。它是这套档案里少有的不需要知道人名也能辨认的器物。',
    reading: '本页音轨是现代合成的节拍摹本，不是历史录音。它保留空拍，不复造任何人物的声音。',
    refs: [['entry-cambridge', '剑桥跨年'], ['person-xu', '徐志摩']],
  },
  {
    id: 'rubbing', code: 'E-02', name: '墙墨拓片', material: '纸本 · 无落款', kind: 'hearsay',
    text: '两划、一格。折痕沿着空白走，不能据此判断它拓自哪一段砖。入卷时，一份笔记称这是溥仪的涂鸦，另一份只说有人听梅贻琦提到那面墙。',
    reading: '可读的是图形；不可证的是落笔的人。这一件物证的图标也用两划一格，不示作宫中徽号。',
    refs: [['entry-wall', '城墙空格'], ['person-lin', '林徽音']],
  },
  {
    id: 'receipt', code: 'E-03', name: '放人收条', material: '带印副本 · 缺骑缝', kind: 'fiction',
    text: '闻案所留的家属收条。纸上有领人日期和一处空着的移交栏。台面印章是真的卷内办事凭据，却不能填补某人在哪一夜、在谁手里的停留。',
    reading: '在史实卷里，五四被捕者五月七日已有去处；在虚构闻案里，收条的缺栏恰是声社继续访问的理由。',
    refs: [['entry-release', '五月七日'], ['entry-wen-case', '闻案另卷'], ['person-shen', '沈祐']],
  },
  {
    id: 'tag', code: 'E-04', name: '残花签', material: '残纸 · 单字墨迹', kind: 'hearsay',
    text: '只剩一个“梅”字和剪下的麻绳孔。园中账册的抄件与递条人的说法互不吻合。有人想把这件事当宫中罂粟的实证，编录员未予采纳。',
    reading: '这张纸保留的是差别：同样的传闻，在宫里被记作园务，在街上足以成为搜查的借口。',
    refs: [['entry-poppy', '花签传闻'], ['person-pu', '溥仪']],
  },
  {
    id: 'poster', code: 'E-05', name: '街贴残页', material: '毛边纸 · 撕存左半', kind: 'fiction',
    text: '闻一多贴在查演科公示栏的那张街贴，被撕下后只剩左半。点到的名字都让登记员用墨块盖住了，墨块有长有短，倒叫人数得出一共骂了几位。底下三枚“跟贴”小戳是路人按的，没有姓名。',
    reading: '入卷时未作复原。卷内只确认他贴过、有人跟过；被盖掉的名字与其后的另案留置之间，没有一份文书把它们连起来。',
    refs: [['entry-wen-case', '闻案异文'], ['person-wen', '闻一多'], ['rule-medium', '器物对照']],
  },
];

export const powers = {
  columns: ['封场', '留人放人', '作证', '刊印', '出钱'],
  rows: [
    ['查演科', [2, 0, 1, 0, 0]],
    ['警署', [0, 2, 0, 0, 0]],
    ['校署', [0, 0, 2, 0, 0]],
    ['报馆', [0, 0, 1, 2, 0]],
    ['场地主', [1, 0, 0, 0, 2]],
    ['声社', [0, 0, 1, 1, 1]],
  ],
} as const;

export const rules = [
  {
    id: 'medium', title: '声音可以复写，不能瞬时抵达', english: 'MEDIUM',
    text: '唯一提早成熟的技术是「转声匣」：普通铺面能将一张盘的短段转刻，在新母片上叠入现场的拍子。每次叠刻都会吃掉一些旧声，稳定压制仍依赖固定场所、工钱与电力。电报只报曲目与到货，不代替录音。改变的是谁有条件把声音复制出去，不是所有器物一并穿越。',
    aside: '跨洋靠邮船，跨省靠铁路。城里有自行车和少数摩托，可速度解决不了署名、工钱和证词的问题。',
  },
  {
    id: 'stage', title: '《新声》不是文人专场', english: 'STAGE',
    text: '场内叫「对拍」「转针」「回口」；读者可以把它们理解为说唱对战、拟刷碟和节拍口技。参与者先报自愿公开的署名，再交换段落。一段四行十六拍，第三行的末拍照例留空：对手或听众接得上，这一段才算成立。油墨涂写与拓片组成它的视觉语汇。',
    aside: '停演由值场人决定，表演里不能公布未经同意的姓名。长衫、马褂、洋装与街头声响可以同台，谁出钱不决定谁拥有最后一句。',
  },
  {
    id: 'power', title: '查演科能封场，但不能统治每座城', english: 'POWER',
    text: '在架空卷里，北京本地的查演科扣得住一张戏单；留人和放人另经警署，校署可就学生身份作证。报馆查的是刊号，赞助人拿的是租契。它们的利益偶尔一致，文书却不能互相替代。被停工的往往是印工、值场和搬运人。',
    aside: '原创的关外回声会由译员、车行和信使结成。书铺要的是能付纸价的订单，回声会要的是地方来稿的刊载权；不将口音或族裔与武装、违禁品交易绑定。',
    history: '袁世凯 1916 年去世。1917 年府院分争里，黎元洪、段祺瑞、冯国璋职掌有别；张作霖的权力基础在奉天，阎锡山主政山西。他们不是五月闻案上的联署人。',
  },
  {
    id: 'economy', title: '夜场靠饭碗养，不靠名人赊账', english: 'SUSTENANCE',
    text: '一场夜演先结印工、杂务和搬运的薪水，再划出灯费、盘费与退票准备。果铺可以垫一批椅子，不能替台下的听众默认实名；让排字工免费入场并不抵销欠她的现钱。会馆停租时，演出变回小场听读，名字不会随着海报一起消失。',
    aside: '旧袍、马褂与西服同台，银元和赊账簿并用。城里喝烧酒，纽约「飞」的葡萄酒另有进货账；外来商品和赞助不是装饰，它们决定哪些演出能长久开门。',
  },
  {
    id: 'register', title: '封条可以存证，不能替人作证', english: 'RECORD',
    text: '史实指可独立对照的史料，架空指本世界内采纳的改写，传闻指连卷内证词也没有达成一致。每次重抄保留异文；一张章只能证明谁经手，不能证明上面每句话都对。',
    aside: '闻案保留三条分开的链：被谁记入、何时回家、谁肯作证。争议在于保人、账目与公开责任，不以武装细节或一场利落的胜负结卷。',
  },
  {
    id: 'names', title: '地名按卷层，姓名按时序', english: 'NAMES',
    text: '「北平」在架空卷是地下刊印者的城名，并非此时官名；史实条按清末京师、民初北京区分。近代行政改称北平在 1928 年。五道口是卷内用地名，不用现今道路与机场反推坐标。',
    aside: '因此卷内写李尧棠，不写尚未启用的“巴金”；写在京读书的林徽音，不写她后来的名字。所有拟像、词稿与对白都不充当真实证词。',
  },
] as const;

export const gear = [
  { name: '转声匣', what: '能把一张盘的短段转刻、叠进新拍子的唱机。', like: '采样与打碟' },
  { name: '街贴', what: '贴在公示栏和街口的短帖，旁人可以在下面“跟贴”。', like: '微博' },
  { name: '电报柜', what: '按字收费的报房，只报曲目、到货和平安。', like: '手机短信' },
  { name: '值簿与留影', what: '门房的登记簿，加上照相馆按月上交的底片。', like: '监控摄像' },
  { name: '铁驴', what: '城里为数不多的摩托车，多半是借来的。', like: '街头飙车' },
] as const;

export const glossary = [
  { word: '对拍', note: '两人各唱一段，同一副拍子；即说唱对战。' },
  { word: '接拍', note: '在别人留空的那一拍上出声，表示这段词你认。' },
  { word: '回口', note: '以人声给同伴回拍，也泛指故意接不上原句的反问。' },
  { word: '空格', note: '版面未填的姓名，也是全场少打一拍的位置。' },
  { word: '盘信', note: '盘与信一并寄；盘记声，信记日期和转抄者。' },
] as const;
export type Verse = { order: string; by: string; style: string; lines: readonly string[]; voices?: readonly string[] };
export type Bout = {
  id: string; code: string; title: string; date: string; place: string; kind: Exclude<Kind, 'history'>;
  sides: readonly [string, string]; seal: string; topic: string; verses: readonly Verse[]; verdict: string; note: string;
  refs: readonly Reference[];
};

// 词稿写法：每行四拍，用 / 分格；[ ] 内是韵脚；第三行末格留空即空拍。
export const bouts: Bout[] = [
  {
    id: 'nameless', code: 'B-01', title: '「无名者」', date: '1918 年春', place: '五道口 · 听声室', kind: 'fiction',
    sides: ['徐志摩', '周树人'], seal: '接上了', topic: '能不能替没留名字的人唱。',
    verses: [
      { order: '先手', by: '徐志摩', style: '叠韵 · 快口', lines: ['我生在/暗巷里/偏要/[追光]', '把长衫/当成旗/唱到/[天亮]', '没留下/名字的/我替他/', '空一拍/等他来/自己/[填上]'] },
      { order: '回口', by: '周树人', style: '长停 · 反问', lines: ['你替他/追的光/问过他/[没有]', '无名的/进了词/倒成你/[名头]', '我的笔/不饶人/也不替/', '这一格/宁可空/不许谁/[代收]'] },
    ],
    verdict: '台下在第三行的空拍上替周树人接了拍。徐志摩没有改词，只是从此把“我替他”三个字唱得很轻。',
    note: '抄件两份，末句“代收”一作“代筹”。场内有人传周替官署问话，卷内无证。',
    refs: [['entry-nameless', '编年条目'], ['person-xu', '徐志摩'], ['person-zhou', '周树人']],
  },
  {
    id: 'apprentice', code: 'B-02', title: '「拜师帖」', date: '1918 年初夏', place: '京城 · 会馆后台', kind: 'fiction',
    sides: ['梁启超', '徐志摩'], seal: '赢一拍', topic: '前辈的重拍，后辈接不接得住。',
    verses: [
      { order: '先手', by: '梁启超', style: '戏腔 · 重拍', lines: ['少年/开口/先问/[天下]', '老夫/落笔/写过/[变法]', '长句子/挤进/短拍/', '重音/落稳/不怕/[检查]'] },
      { order: '回口', by: '徐志摩', style: '双押 · 留白', lines: ['先生的/拍子/大过/[屋檐]', '学生的/韵脚/只够/[路边]', '拜师帖/我不写/只留/', '您接上/这一拍/才算/[初见]'] },
    ],
    verdict: '梁启超用一个戏腔长拖音接了，占满空拍还多出半拍。听众判前辈赢一拍，学生得了师门。',
    note: '史实对照：徐志摩 1918 年春夏间成为梁启超弟子，同年夏赴美。词稿与对拍为架空。',
    refs: [['entry-apprentice', '编年条目'], ['person-liang', '梁启超'], ['person-xu', '徐志摩']],
  },
  {
    id: 'footnote', code: 'B-03', title: '「注解」', date: '1919.05.10', place: '北京 · 印铺夜班', kind: 'fiction',
    sides: ['胡适', '钟绫'], seal: '删长注', topic: '城墙上的空格，要不要印一篇说明。',
    verses: [
      { order: '先手', by: '胡适', style: '白话 · 说理', lines: ['话要/说到/人人/[明白]', '这一格/为什么/总得/[交代]', '我写/三千字/注在/', '免得/后来人/当它/[留白]'] },
      { order: '回口', by: '钟绫', style: '排字口 · 短句', lines: ['先生的/三千字/我排/[一夜]', '排完了/工钱/还欠/[半月]', '这一格/是留给/没回来/', '填满了/他回来/哪一拍/[能接]'] },
    ],
    verdict: '胡适删去长注，只在版权页留一行“此处空格，非漏排”。钟绫按字数收了这一行的排字钱。',
    note: '全卷唯一一场在机器旁完成的对拍：拍子是印刷机的往复声，没有唱片。',
    refs: [['entry-wall', '城墙空格'], ['person-hu', '胡适'], ['person-zhong', '钟绫']],
  },
  {
    id: 'wall', code: 'B-04', title: '「隔墙」', date: '1919 年春', place: '北京 · 宫墙根', kind: 'hearsay',
    sides: ['墙内“小印”', '墙外无名'], seal: '不判', topic: '一人一句，谁也没看见对面。',
    verses: [
      { order: '残稿', by: '墙内 × 墙外', style: '一句一换', voices: ['内', '外', '内', '外'], lines: ['墙里/喊我/万岁/[万岁]', '墙外/有人/一夜/[没睡]', '我想/画个框/不画/', '框里/空着/才没人/[跪]'] },
    ],
    verdict: '没有人同时看见墙的两边，登记员不判胜负。',
    note: '抄件一份说墙外是梅贻琦，一份只写“戴围巾的”。第三行空着的那个字，两份都没补。',
    refs: [['person-pu', '溥仪'], ['person-mei', '梅贻琦'], ['exhibit-rubbing', '墙墨拓片']],
  },
];

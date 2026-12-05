// 三十六重天 —— 数据总汇
// 天名次第据《云笈七签》卷二十一「天地部」；天帝、帝讳据《元始无量度人上品妙经四注》
// 《广博物志》；炁程据《太上灵宝诸天内音自然玉字》；方位为四方三十二天之属。
// 各天「赞」（七言一句）与「释义」为今人拟撰之观想文字，非道经原文。
import { IMAGES } from "./images";

export type RealmId =
  | "yujie"
  | "sejie"
  | "wuse"
  | "sifan"
  | "taiqing"
  | "shangqing"
  | "yuqing"
  | "daluo";

export interface Realm {
  id: RealmId;
  name: string;
  sub: string;
  span: string; // 所辖重数
  quote: string; // 经典引文
  quoteSrc: string;
  intro: string;
  image: string;
  /** 主色 / 光晕 / 底色（用于环境层与文字） */
  accent: string;
  glow: string;
  base: string;
  light?: boolean; // 亮色境界
}

export const REALMS: Record<RealmId, Realm> = {
  yujie: {
    id: "yujie",
    name: "欲界",
    sub: "六天 · 有色有欲",
    span: "第一重 至 第六重",
    quote: "欲界六天，有色有欲，交接阴阳，人民胎生。",
    quoteSrc: "《云笈七签 · 卷二十一》",
    intro:
      "去人间最近之六天。此中天人犹有形质情欲，饮食寝兴，与人世相仿佛，惟寿乐殊胜，居云霞之上。持戒清净、口业无染者，殁后神登于此。",
    image: IMAGES.yujie,
    accent: "#e0a458",
    glow: "rgba(190,60,40,0.5)",
    base: "#160a0a",
  },
  sejie: {
    id: "sejie",
    name: "色界",
    sub: "十八天 · 有色无欲",
    span: "第七重 至 第二十四重",
    quote: "其界有色无情欲，不交阴阳，人民化生。",
    quoteSrc: "《云笈七签 · 卷二十一》",
    intro:
      "出欲界而上，形质犹存而情欲已断。此十八天不复胎生，皆乘炁化育；身业清净者登之。东苍、南丹、西素，三方之炁各领其天，琼楼玉宇，青绿如绘。",
    image: IMAGES.sejie,
    accent: "#7fd6b8",
    glow: "rgba(38,120,110,0.5)",
    base: "#081416",
  },
  wuse: {
    id: "wuse",
    name: "无色界",
    sub: "四天 · 形质俱泯",
    span: "第二十五重 至 第二十八重",
    quote: "无色界四天，无复色欲。",
    quoteSrc: "《云笈七签 · 卷二十一》",
    intro:
      "并色相亦无之。此四天微妙无形，非肉眼所能睹，惟真人能见；心业清净者登之。如雾如空，如光入水，三界之顶，止于此际。",
    image: IMAGES.wuse,
    accent: "#5d7290",
    glow: "rgba(150,170,200,0.45)",
    base: "#e4e7ea",
    light: true,
  },
  sifan: {
    id: "sifan",
    name: "四梵天",
    sub: "种民天 · 三灾不及",
    span: "第二十九重 至 第三十二重",
    quote: "此四天名四种民天，三灾所不能及。",
    quoteSrc: "《云笈七签》诸注通说",
    intro:
      "已出三界，不堕轮回。劫数穷时，火水风三灾坏至三界而止，此四天湛然不动，善种之民得度劫难，故又名种民天、圣弟子天。入九品行者登之。",
    image: IMAGES.sifan,
    accent: "#ecc06a",
    glow: "rgba(190,140,50,0.45)",
    base: "#171006",
  },
  taiqing: {
    id: "taiqing",
    name: "太清境",
    sub: "大赤天 · 道德天尊",
    span: "第三十三重",
    quote: "太清境有九仙，其上更有无穷之高。",
    quoteSrc: "《云笈七签 · 三洞宗元》大意",
    intro: "",
    image: IMAGES.taiqing,
    accent: "#c9a6f0",
    glow: "rgba(120,80,180,0.5)",
    base: "#100a1a",
  },
  shangqing: {
    id: "shangqing",
    name: "上清境",
    sub: "禹余天 · 灵宝天尊",
    span: "第三十四重",
    quote: "上清高圣，玉晨大道君所治。",
    quoteSrc: "《云笈七签 · 三洞宗元》大意",
    intro: "",
    image: IMAGES.shangqing,
    accent: "#9adfd2",
    glow: "rgba(120,190,180,0.45)",
    base: "#0e1a19",
  },
  yuqing: {
    id: "yuqing",
    name: "玉清境",
    sub: "清微天 · 元始天尊",
    span: "第三十五重",
    quote: "玉清圣境，元始天尊之所都。",
    quoteSrc: "《道门经法相承次序》大意",
    intro: "",
    image: IMAGES.yuqing,
    accent: "#f0e3bd",
    glow: "rgba(230,210,150,0.5)",
    base: "#1a1710",
  },
  daluo: {
    id: "daluo",
    name: "大罗天",
    sub: "玄都玉京 · 包罗诸天",
    span: "第三十六重",
    quote: "三界之上，眇眇大罗。上无色根，云层峨峨。唯有元始，浩劫之家。",
    quoteSrc: "《灵宝无量度人上品妙经》",
    intro: "",
    image: IMAGES.daluo,
    accent: "#c8a24a",
    glow: "rgba(220,190,110,0.5)",
    base: "#f5efe2",
    light: true,
  },
};

export interface Heaven {
  id: number; // 1-36
  name: string;
  seal: string; // 印文单字
  icon: string; // lucide 图标键
  praise: string; // 拟赞（七言）
  desc: string; // 释义（拟撰）
  realm: RealmId;
  emperor?: string; // 天帝
  taboo?: string; // 帝讳（字）
  qi?: string; // 相距下一天炁程
  direction?: string; // 四方之属
}

export const CN_NUM = [
  "一", "二", "三", "四", "五", "六", "七", "八", "九", "十",
  "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十",
  "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十",
  "卅一", "卅二", "卅三", "卅四", "卅五", "卅六",
];

const D_E = "东方九炁青天";
const D_S = "南方三炁丹天";
const D_W = "西方七炁素天";
const D_N = "北方五炁玄天";

export const HEAVENS: Heaven[] = [
  // ─── 欲界六天 ───
  {
    id: 1, name: "太皇黄曾天", seal: "黄", icon: "sunrise", realm: "yujie",
    praise: "黄云初启第一天",
    desc: "欲界之初门，去人间最近。黄曾者，黄土之精上凝霄汉；尘世一念向道，神先至此。三十二天之旅，自这重黄云脚下起步。",
    emperor: "郁繿玉明", taboo: "观觉", qi: "九亿九万炁", direction: D_E,
  },
  {
    id: 2, name: "太明玉完天", seal: "玉", icon: "gem", realm: "yujie",
    praise: "玉完无缺月初圆",
    desc: "玉完，取玉德圆满之意。此天光明转盛，如璞玉初琢、纤瑕尽去。持戒清净者得生此中，渐离粗浊，望上月如望故乡。",
    emperor: "须阿那田", taboo: "揽觉", qi: "八亿万炁", direction: D_E,
  },
  {
    id: 3, name: "清明何童天", seal: "童", icon: "sprout", realm: "yujie",
    praise: "清明天净童子心",
    desc: "何童者，返朴还婴之谓。天光清明，涤人机心；居此天者渐如赤子，无机无诈，如晨露未晞时的第一声鸟鸣。",
    emperor: "元育齐京", taboo: "大觉", qi: "七亿万炁", direction: D_E,
  },
  {
    id: 4, name: "玄胎平育天", seal: "胎", icon: "egg", realm: "yujie",
    praise: "玄胎一炁育群生",
    desc: "玄胎，道胎也。此天以平育为德，慈养下界群生，如母之怀子。修真之士结圣胎于中宫，其象正与此天冥冥相应。",
    emperor: "刘度内鲜", taboo: "育王", qi: "六亿万炁", direction: D_E,
  },
  {
    id: 5, name: "元明文举天", seal: "文", icon: "scroll", realm: "yujie",
    praise: "元明文运焕天章",
    desc: "文举，文昌之光上举。此天垂云篆天章之象，古谓人间科名禄籍、笔墨因缘，皆上应此天。夜见文星朗润，即此天光下烛。",
    emperor: "丑法轮", taboo: "梵云", qi: "五亿万炁", direction: D_E,
  },
  {
    id: 6, name: "七曜摩夷天", seal: "曜", icon: "sparkles", realm: "yujie",
    praise: "七曜摩空欲界巅",
    desc: "七曜者，日月与金木水火土五星。欲界至此而极，星辰之光皆在其下盘旋。再上一步，情欲尽处，便是色界清虚之门。",
    emperor: "恬懀延", taboo: "玉真", qi: "四亿万炁", direction: D_E,
  },
  // ─── 色界十八天 · 东方 ───
  {
    id: 7, name: "虚无越衡天", seal: "衡", icon: "compass", realm: "sejie",
    praise: "越衡始见虚无门",
    desc: "出欲界、入色界，第一天即名虚无。越衡者，超越璇衡，不复为情欲所牵。此天人民乘炁化生，不复胎育，形如琉璃映月。",
    emperor: "正定光", taboo: "无上", qi: "三亿万炁", direction: D_E,
  },
  {
    id: 8, name: "太极蒙翳天", seal: "极", icon: "cloudFog", realm: "sejie",
    praise: "太极初分翳未开",
    desc: "蒙翳，元气濛濛之象。太极将判未判，如晓雾笼山。居此天者观混沌之未凿，养鸿蒙之一炁，东方青天至此而竟。",
    emperor: "曲育九昌", taboo: "吁员", qi: "二亿万炁", direction: D_E,
  },
  // ─── 色界 · 南方 ───
  {
    id: 9, name: "赤明和阳天", seal: "赤", icon: "flame", realm: "sejie",
    praise: "赤明开图运火德",
    desc: "自此转入南方三炁丹天。赤明者，道经所谓「赤明开图」之劫号；和阳，火德温养而不烈。此天光色赤金，如朝日之初升。",
    emperor: "理禁上真", taboo: "焕明", qi: "九千万炁", direction: D_S,
  },
  {
    id: 10, name: "玄明恭华天", seal: "华", icon: "flower", realm: "sejie",
    praise: "玄光内朗恭自华",
    desc: "玄明，暗中生明；恭华，敬以自华。此天之德在恭：光不外炫而内自华。修道者谦光自牧，其气上应此天。",
    emperor: "空谣丑音", taboo: "世元主", qi: "八千万炁", direction: D_S,
  },
  {
    id: 11, name: "耀明宗飘天", seal: "飘", icon: "wind", realm: "sejie",
    praise: "宗风飘举耀明中",
    desc: "耀明而其行飘举，如风过瑶林，不着痕迹。此天仙人来去无迹，衣袂带霞，光明随身而不留影。",
    emperor: "重光明", taboo: "落觉王", qi: "七千万炁", direction: D_S,
  },
  {
    id: 12, name: "竺落皇笳天", seal: "笳", icon: "music", realm: "sejie",
    praise: "皇笳一曲竺云落",
    desc: "笳者，天籁之器。相传此天有自然天乐，不鼓自鸣，其声清越，闻者尘心顿息。竺落，谓天乐自空而落，如雨润物。",
    emperor: "摩夷妙辩", taboo: "韶", qi: "六千万炁", direction: D_S,
  },
  {
    id: 13, name: "虚明堂曜天", seal: "堂", icon: "landmark", realm: "sejie",
    praise: "虚室生白堂自曜",
    desc: "虚明如堂，四壁洞开，日月为烛。庄子云「虚室生白，吉祥止止」，此天之境近之：不饰而明，不烛而曜。",
    emperor: "阿那娄生", taboo: "云上", qi: "五千万炁", direction: D_S,
  },
  {
    id: 14, name: "观明端靖天", seal: "靖", icon: "eye", realm: "sejie",
    praise: "端居靖观万象明",
    desc: "端靖者，端正安静。此天以观为修：静观万象而不逐万象，故明。居者常如止水，物来则照，物去不留。",
    emperor: "郁密罗千", taboo: "净生", qi: "四千万炁", direction: D_S,
  },
  {
    id: 15, name: "玄明恭庆天", seal: "庆", icon: "partyPopper", realm: "sejie",
    praise: "积善之家有余庆",
    desc: "恭以持己，庆以流泽。此天承恭华之德而开庆云之祥：下界积善之家，余庆上达，则此天云气为之光润。",
    emperor: "龙罗菩提", taboo: "镜主", qi: "三千万炁", direction: D_S,
  },
  {
    id: 16, name: "太焕极瑶天", seal: "瑶", icon: "sun", realm: "sejie",
    praise: "焕乎其文极瑶章",
    desc: "焕，火光盛大；瑶，美玉之最。南方丹天至此而极，文采光焰，焕然如瑶台不夜。过此则火气尽敛，转入西方素天。",
    emperor: "宛黎无延", taboo: "廓奕", qi: "二千万炁", direction: D_S,
  },
  // ─── 色界 · 西方 ───
  {
    id: 17, name: "元载孔升天", seal: "升", icon: "moveUp", realm: "sejie",
    praise: "孔升元载素云高",
    desc: "转入西方七炁素天。孔，大也；升，上也。元炁所载，大升于上。此天云色转白，如素练初展，金气清而火气尽。",
    emperor: "开真定光", taboo: "猷", qi: "九百万炁", direction: D_W,
  },
  {
    id: 18, name: "太安皇崖天", seal: "崖", icon: "mountain", realm: "sejie",
    praise: "皇崖壁立太安然",
    desc: "皇崖者，天之壁立处，下临诸天而不动摇。太安，安之大者。此天之德曰定：八风过崖，而崖自若。",
    emperor: "婆娄阿贪", taboo: "宛", qi: "八百万炁", direction: D_W,
  },
  {
    id: 19, name: "显定极风天", seal: "风", icon: "tornado", realm: "sejie",
    praise: "极风之上定愈显",
    desc: "极风，罡风之至劲者。风愈劲而定愈显，此天以动荡炼安静，如金经百炼。居者处飙风之顶，衣不动，心不摇。",
    emperor: "招真童", taboo: "流", qi: "七百万炁", direction: D_W,
  },
  {
    id: 20, name: "始黄孝芒天", seal: "孝", icon: "wheat", realm: "sejie",
    praise: "孝芒初动始黄光",
    desc: "芒者，草木初生之角；孝者，报本反始之德。此天承天地生生之意，光如麦芒初黄，温和而有生意。",
    emperor: "萨罗娄王", taboo: "易邈", qi: "六百万炁", direction: D_W,
  },
  {
    id: 21, name: "太黄翁重天", seal: "翁", icon: "hourglass", realm: "sejie",
    praise: "翁重老成太黄天",
    desc: "翁重，老成持重之象。此天如宿德长者，气象浑厚，不疾不徐。西方素天至此，白光转温，如秋阳照霜。",
    emperor: "闵巴狂", taboo: "阿滥", qi: "五百万炁", direction: D_W,
  },
  {
    id: 22, name: "无思江由天", seal: "思", icon: "waves", realm: "sejie",
    praise: "无思无虑江自由",
    desc: "无思者，非无念也，思而不滞；江由，任江河之自流。此天之境，行所无事，如水利万物而不争。",
    emperor: "明梵光", taboo: "阿丘", qi: "四百万炁", direction: D_W,
  },
  {
    id: 23, name: "上揲阮乐天", seal: "乐", icon: "audioLines", realm: "sejie",
    praise: "阮乐揲云自成音",
    desc: "揲，数也，如揲蓍之揲；阮乐，古乐之遗声。此天以数为乐、以乐为教，云气离合皆成节奏，暗合天地之律吕。",
    emperor: "勃勃监", taboo: "无量", qi: "三百万炁", direction: D_W,
  },
  {
    id: 24, name: "无极昙誓天", seal: "誓", icon: "cloudLightning", realm: "sejie",
    praise: "昙云立誓界将穷",
    desc: "昙，云之密布；誓，愿之所结。色界至此而极，愿力如云，弥纶十八天之顶。过此则形质俱泯，入无色之门。",
    emperor: "飘弩穹隆", taboo: "昙", qi: "二百万炁", direction: D_W,
  },
  // ─── 无色界四天 ───
  {
    id: 25, name: "皓庭霄度天", seal: "霄", icon: "moonStar", realm: "wuse",
    praise: "皓庭空阔霄可度",
    desc: "入无色界，形质渐泯。皓庭者，空明之庭；霄度，度于霄汉之上。此天已无粗色，惟余微细光影，非真人不能见。",
    emperor: "慧觉昏", taboo: "育", qi: "九万九千炁", direction: D_N,
  },
  {
    id: 26, name: "渊通元洞天", seal: "洞", icon: "circleDot", realm: "wuse",
    praise: "渊兮似宗洞天通",
    desc: "渊通，深而能通；元洞，洞之又洞。此天如万丈澄潭，无波而彻。居者以神识相照，不复假形貌相见。",
    emperor: "梵行观生", taboo: "上", qi: "八万八千炁", direction: D_N,
  },
  {
    id: 27, name: "翰宠妙成天", seal: "妙", icon: "feather", realm: "wuse",
    praise: "妙成无迹翰墨空",
    desc: "翰宠，文翰之极宠；妙成，成而不自知其成。此天并文字亦舍，妙契无言——如书成而焚其稿，意尽而忘其筌。",
    emperor: "那育丑瑛", taboo: "陀", qi: "七万七千炁", direction: D_N,
  },
  {
    id: 28, name: "秀乐禁上天", seal: "禁", icon: "lock", realm: "wuse",
    praise: "秀乐禁止三界巅",
    desc: "禁上，禁止于上，三界之顶也。秀乐者，非声色之乐，寂然之乐。二十八天至此而穷，再上则出三界，不堕轮回。",
    emperor: "龙罗觉长", taboo: "隗", qi: "六万六千炁", direction: D_N,
  },
  // ─── 四梵天 ───
  {
    id: 29, name: "无上常融天", seal: "融", icon: "infinity", realm: "sifan",
    praise: "常融真性出樊笼",
    desc: "出三界第一天。常融者，真性常明而融通无碍。劫坏之时，水火风三灾不能及此，故为种民所居、圣弟子之阶。",
    emperor: "总监鬼神", taboo: "极", qi: "五万五千炁", direction: "三界之外",
  },
  {
    id: 30, name: "玉隆腾胜天", seal: "隆", icon: "trendingUp", realm: "sifan",
    praise: "玉隆腾上胜妙光",
    desc: "玉隆，玉德隆盛；腾胜，腾而上之，胜妙自在。此天光明殊胜，如美玉在山而草木润，德盛者居之。",
    emperor: "眇眇行元", taboo: "浮黎", qi: "四万四千炁", direction: "三界之外",
  },
  {
    id: 31, name: "龙变梵度天", seal: "龙", icon: "shell", realm: "sifan",
    praise: "龙变无方梵可度",
    desc: "龙变，如龙之变化不测；梵度，以清净梵行度人。此天仙人隐显自在，或现或隐，随机应化，不可以形迹求。",
    emperor: "运上玄玄", taboo: "恶奕", qi: "三万三千炁", direction: "三界之外",
  },
  {
    id: 32, name: "平育贾奕天", seal: "奕", icon: "sunrise", realm: "sifan",
    praise: "贾奕光明平育周",
    desc: "四梵天之顶。平育者，平等育物；贾奕，光明盛大之貌。三十二天至此圆满，其上即是三清圣境，非凡福所能至。",
    emperor: "大择法门", taboo: "精上", qi: "二万二千炁", direction: "三界之外",
  },
  // ─── 三清天 ───
  {
    id: 33, name: "太清境大赤天", seal: "德", icon: "yinYang", realm: "taiqing",
    praise: "紫气东来道德尊",
    desc: "道德天尊所居，九仙之极境。",
  },
  {
    id: 34, name: "上清境禹余天", seal: "灵", icon: "gem", realm: "shangqing",
    praise: "禹余天上灵宝君",
    desc: "灵宝天尊所居，九真之圣境。",
  },
  {
    id: 35, name: "玉清境清微天", seal: "元", icon: "sparkles", realm: "yuqing",
    praise: "清微一炁化元始",
    desc: "元始天尊所居，九圣之玉境。",
  },
  // ─── 大罗天 ───
  {
    id: 36, name: "大罗天", seal: "罗", icon: "crown", realm: "daluo",
    praise: "眇眇大罗包诸天",
    desc: "玄都玉京，无上之巅。",
  },
];

export const realmOf = (id: number): Realm =>
  REALMS[HEAVENS[id - 1].realm];

/** 三清圣境详细资料 */
export const SANCTUMS = [
  {
    id: 33,
    realm: "taiqing" as RealmId,
    heaven: "太清境 · 大赤天",
    title: "太清仙境",
    deity: "道德天尊",
    deityAlt: "太上老君 · 神宝君",
    rank: "九仙之极",
    dong: "洞神部",
    jing: "《道德经》五千言",
    symbol: "太极",
    text: "一炁化三清，太清为教化之始。天尊骑青牛、过函谷，紫气东来三万里，留五千言而去。此境主「教」：大道无形，生育天地；大道无情，运行日月。人间道法经箓，皆自太清流布。",
    poem: "道生一，一生二，二生三，三生万物。",
    poemSrc: "《道德经 · 四十二章》",
  },
  {
    id: 34,
    realm: "shangqing" as RealmId,
    heaven: "上清境 · 禹余天",
    title: "上清真境",
    deity: "灵宝天尊",
    deityAlt: "太上大道君 · 灵宝君",
    rank: "九真之圣",
    dong: "洞玄部",
    jing: "《度人经》诸品",
    symbol: "玉如意",
    text: "上清之境，七宝骞林，玉泉金醴。天尊手执如意，说洞玄之经，「仙道贵生，无量度人」。此境主「经」：三洞经书自禹余天垂世，字字皆云篆所结，诵之则诸天遥唱，万帝设礼。",
    poem: "仙道贵生，无量度人。",
    poemSrc: "《灵宝无量度人上品妙经》",
  },
  {
    id: 35,
    realm: "yuqing" as RealmId,
    heaven: "玉清境 · 清微天",
    title: "玉清圣境",
    deity: "元始天尊",
    deityAlt: "天宝君 · 虚皇道君",
    rank: "九圣之巅",
    dong: "洞真部",
    jing: "《洞真大洞真经》",
    symbol: "黍米玄珠",
    text: "先天地而生，故号元始。混沌未判之先，天尊以一炁凝为玄珠，悬于空玄之中，天地万象自此而开。此境主「师」：为万道之宗、三洞之首，玉清之上，惟大罗覆之。",
    poem: "天地之根，众妙之门。",
    poemSrc: "拟《道德经》意",
  },
];

export const heavenAnchor = (id: number) => `tian-${id}`;
export const gateAnchor = (r: RealmId) => `gate-${r}`;
export interface SectionImage {
  src: string;
  alt: string;
  caption: string;
  slot: string; // "header" or a figure id from the article text
}

export interface SectionDef {
  id: string;
  num: string; // 中文序号
  code: string; // 01 … 10
  charge: string;
  neighbor?: string; // "换一个人做"版本
  tail?: string; // 邻居版后面红色的罪名词
  image?: SectionImage;
}

export const SECTIONS: SectionDef[] = [
  { id: "intro", num: "开卷", code: "00", charge: "换一个人做", image: { src: "./images/hero.jpg", alt: "铜版画风格的生成插图：一条小帆船面对布满地平线的大舰队", caption: "一条小船，一支大舰队。奥古斯丁记下的那番话，一千六百年后还有人在说。", slot: "hero" } },
  { id: "tax", num: "一", code: "01", charge: "税收是抢劫", neighbor: "邻居每年从你工资里拿走一大块，", tail: "叫抢劫", image: { src: "./images/tax.jpg", alt: "铜版画风格的生成插图：一只手从另一只摊开的手心里拿走硬币", caption: "从摊开的手心里拿走硬币。诺齐克的换算：钱就是时间。", slot: "header" } },
  { id: "inflation", num: "二", code: "02", charge: "通胀是盗窃", neighbor: "邻居每年偷偷从你钱包里抽走几张，", tail: "叫盗窃", image: { src: "./images/inflation.jpg", alt: "铜版画风格的生成插图：一只漏了的皮钱袋，硬币漏出来变成了落叶", caption: "漏了的钱袋。凯恩斯写的是“没收”，不是“盗窃”；那句更响的话是别人拼的。", slot: "after-first" } },
  { id: "election", num: "三", code: "03", charge: "选举是诈骗", neighbor: "邻居们投票说“大家都同意了”，你没同意过，", tail: "叫诈骗", image: { src: "./images/election.jpg", alt: "铜版画风格的生成插图：一只玻璃票箱，几只手把折起来的纸投进去", caption: "票箱。三场两两对决都是多数，合起来是一个环。", slot: "header" } },
  { id: "regulation", num: "四", code: "04", charge: "管制是勒索", neighbor: "邻居不许你开出租，除非先交给他一笔钱，", tail: "叫勒索", image: { src: "./images/regulation.jpg", alt: "铜版画风格的生成插图：一辆被粗铁链和挂锁缠住的格子出租车", caption: "被锁住的出租车。1937 年的一道上限，2013 年值 130 万美元。", slot: "after-first" } },
  { id: "prison", num: "五", code: "05", charge: "监禁是绑架", neighbor: "邻居把你关进他的地下室十年，", tail: "叫绑架", image: { src: "./images/prison.jpg", alt: "铜版画风格的生成插图：石砌走廊尽头的一扇牢门，门上方有铁窗，地上有一把钥匙", caption: "走廊尽头的门。关的是同一个房间，区别只在关之前发生了什么。", slot: "prison" } },
  { id: "death", num: "六", code: "06", charge: "死刑是谋杀", neighbor: "邻居提前通知你的死期，然后按时杀了你，", tail: "叫谋杀", image: { src: "./images/death.jpg", alt: "铜版画风格的生成插图：黎明时分空无一人的石头广场，一扇关着的百叶窗", caption: "黎明的广场，关着的窗。加缪写的正是这种等待。", slot: "death" } },
  { id: "conscription", num: "七", code: "07", charge: "征兵是奴役", neighbor: "邻居逼你替他去打架，不去就关你，", tail: "叫奴役", image: { src: "./images/conscription.jpg", alt: "铜版画风格的生成插图：一只手从装满胶囊的深玻璃罐里抽取胶囊，旁边有话筒", caption: "玻璃罐与胶囊。1969 年 12 月 1 日，366 个生日，一只鞋盒，一个没摇匀的罐子。", slot: "header" } },
  { id: "borders", num: "八", code: "08", charge: "国界是圈养", neighbor: "邻居在你家四周砌墙，只留一扇打不开的门，", tail: "叫圈养", image: { src: "./images/borders.jpg", alt: "铜版画风格的生成插图：一道横过田野的长墙，中间一扇关着的铁门，几只鸟飞过", caption: "墙，和一扇门。《世界人权宣言》写了离开的权利，没写进入的权利。", slot: "wall" } },
  { id: "citizenship", num: "九", code: "09", charge: "国籍是项圈", neighbor: "邻居给你套上项圈，走到哪跟到哪，摘下来还要收费，", tail: "叫项圈", image: { src: "./images/citizenship.jpg", alt: "铜版画风格的生成插图：一条带圆形铜牌的旧皮项圈，盘在一份折起来的空白文件上", caption: "项圈。它拴着你，也挂着你的牌子。", slot: "after-first" } },
  { id: "coda", num: "十", code: "10", charge: "三条反驳" },
];

export const NAV_ITEMS = [
  ...SECTIONS.map((s) => ({ id: s.id, code: s.code, label: s.charge, num: s.num })),
  { id: "sources", code: "†", label: "参考来源", num: "来源" },
];

export const CHARGES = SECTIONS.filter((s) => s.neighbor).map((s) => ({
  id: s.id,
  code: s.code,
  charge: s.charge,
  neighbor: `${s.neighbor}${s.tail ?? ""}`,
}));

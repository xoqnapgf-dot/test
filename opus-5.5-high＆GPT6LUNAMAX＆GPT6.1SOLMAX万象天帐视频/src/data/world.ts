// 设定来源：万象天账 · 墨序司异闻籍（zhishixuebao2026/wxtz）data/*.js —— 此处为提炼，非全文照搬
export type City = { id: string; name: string; pos: [number, number]; tag: string; tower: string; motto: string; page: string };

export const CITIES: City[] = [
  { id: "zhao", name: "昭京", pos: [150, 150], tag: "历法 · 书院", tower: "悬日楼", motto: "日月经行，最先照临。", page: "阴" },
  { id: "yan", name: "晏京", pos: [350, 150], tag: "粮仓 · 秤法", tower: "丰仓秤", motto: "河清海晏，丰俭有账。", page: "阴" },
  { id: "chi", name: "赤京", pos: [150, 300], tag: "冶铸 · 名刃", tower: "淬火簿", motto: "一刃一账，落名方出。", page: "阴" },
  { id: "xuan", name: "玄京", pos: [350, 300], tag: "术数 · 推步", tower: "推步台", motto: "算得尽天，算不尽账。", page: "阴" },
  { id: "lan", name: "澜京", pos: [150, 450], tag: "漕运 · 票号", tower: "平流坊", motto: "水引千帆，利平万流。", page: "阴" },
  { id: "zhong", name: "钟京", pos: [350, 450], tag: "音律 · 声税", tower: "十二律楼", motto: "声以入账，弦以抵税。", page: "阴" },
  { id: "shu", name: "枢京", pos: [650, 150], tag: "公议 · 律令", tower: "中枢大账房", motto: "律令所出，天下分录归此。", page: "阳" },
  { id: "xiu", name: "岫京", pos: [850, 150], tag: "灵药 · 隐修", tower: "藏针栈", motto: "山中一息，山外一日。", page: "阳" },
  { id: "bai", name: "白京", pos: [650, 300], tag: "极北 · 昼贷", tower: "霜棱阁", motto: "半年昼，半年夜，昼皆借来。", page: "阳" },
  { id: "ming", name: "冥京", pos: [850, 300], tag: "司终 · 注销", tower: "息壤坊", motto: "生者记，亡者销。", page: "阳" },
  { id: "wen", name: "闻京", pos: [650, 450], tag: "史馆 · 异闻", tower: "抄本楼", motto: "抄错一字，便生一事。", page: "阳" },
  { id: "ye", name: "野京", pos: [850, 450], tag: "边地 · 界桩", tower: "界桩堂", motto: "桩内是账，桩外是雾。", page: "阳" },
  { id: "wuzi", name: "无字京", pos: [500, 640], tag: "冲销中", tower: "无名之塔", motto: "有借无贷，正在冲销。", page: "脊" },
];

export const ROADS: [string, string, "道" | "桥" | "脊"][] = [
  ["zhao", "yan", "道"], ["zhao", "chi", "道"], ["zhao", "xuan", "道"], ["yan", "xuan", "道"], ["chi", "xuan", "道"],
  ["chi", "lan", "道"], ["lan", "zhong", "道"], ["shu", "bai", "道"], ["shu", "xiu", "道"], ["xiu", "ming", "道"],
  ["bai", "ming", "道"], ["bai", "wen", "道"], ["wen", "ye", "道"], ["ming", "ye", "道"],
  ["yan", "shu", "桥"], ["xuan", "bai", "桥"], ["zhong", "wen", "桥"], ["yan", "wuzi", "脊"], ["bai", "wuzi", "脊"],
];

/** 巡游的六京（与旁白逐句对应） */
export const TOUR = [
  { id: "zhao", icon: "clock", note: "慢一息", sub: "大钟每日慢一息 · 报时官差无人敢修" },
  { id: "yan", icon: "scale", note: "丰 ＝ 歉", sub: "丰仓秤不称谷，称账" },
  { id: "xuan", icon: "stars", note: "明年今日，账平", sub: "无人能读的分录 · 说破者缴泄账税" },
  { id: "bai", icon: "sun", note: "多出一月", sub: "夏攒日照 · 冬兑长夜" },
  { id: "ming", icon: "brush", note: "生者记，亡者销", sub: "寿尽之人、损毁之物，皆运此注销" },
  { id: "ye", icon: "stake", note: "桩内是账 · 桩外是雾", sub: "界桩一百零八根" },
] as const;

export const LAYERS = [
  { key: "L·0", name: "总账", status: "秘", text: "宇宙底稿，无人可读" },
  { key: "L·1", name: "天账庭", status: "存疑", text: "言者众多，证者全无" },
  { key: "L·2", name: "中界 · 十三京", status: "现世", text: "人烟所在，两页对开" },
  { key: "L·3", name: "下界 · 三途", status: "险", text: "冲销坑 · 废账海 · 灰廊" },
  { key: "L·4", name: "失页", status: "悬", text: "一页失，年年结" },
];

export const LEVELS = [
  { n: "〇", name: "尘生", amt: "微尘", test: "能记己账" },
  { n: "一", name: "记吏", amt: "分", test: "能看账" },
  { n: "二", name: "掌笔", amt: "文", test: "能落账" },
  { n: "三", name: "双清", amt: "两", test: "借贷双清" },
  { n: "四", name: "把总", amt: "贯", test: "清一坊之账" },
  { n: "五", name: "柱国", amt: "锭", test: "镇一城之账" },
  { n: "六", name: "平章", amt: "库", test: "平一京之天灾" },
  { n: "七", name: "抚宁", amt: "域", test: "抚数京之乱" },
  { n: "八", name: "墨序", amt: "不可计量", test: "无判据 · 例作虚账" },
];

export const FIVE_Q = ["贷方何在", "范围几许", "可否计量", "余力见底", "年结无恙"];

export const ERAS = [
  { no: "第一账期", name: "开册纪", span: "洪荒", ev: "墨序初动，天地分账" },
  { no: "第二账期", name: "上账纪", span: "生灵之始", ev: "万物挂账成灵，篆灵开口" },
  { no: "第三账期", name: "失页纪", span: "大勾销", ev: "总账第一页被撕 · 初次年结" },
  { no: "第四账期", name: "立京纪", span: "筑城", ev: "沿金沟立城，十三京初具" },
  { no: "第五账期", name: "并阡纪", span: "争战", ev: "票号大兴 · 止于枢京之盟" },
  { no: "第六账期", name: "篡录纪", span: "无名的一夜", ev: "篡录门一夜改去一城之名" },
  { no: "第七账期", name: "未结", span: "进行时", ev: "年结将至" },
];

export const SUILING = [
  ["正月", "开账", "借"], ["二月", "校秤", "校"], ["三月", "对潮", "对"], ["四月", "晒册", "晒"],
  ["五月", "收昼", "收"], ["六月", "守芝", "守"], ["七月", "归票", "归"], ["八月", "满期", "满"],
  ["九月", "议息", "议"], ["十月", "巡桩", "巡"], ["十一月", "放昼", "放"], ["十二月", "结账", "结"],
] as const;

export const GANS = "启立盈勾平赊销存还结".split("");
export const ZHIS = "昭晏赤玄澜钟枢岫白冥闻野".split("");
export const SAYINGS = [
  "秤平斗满，账清人安。", "宁缺一文钱，不记一笔虚。", "纸白了可以重写，账黑了只能冲销。",
  "撕得掉一页纸，撕不掉订口。", "一落「存」字，天便赊一笔。", "格子不是刻给人的——格子等人。",
];

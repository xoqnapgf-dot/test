export type NightMode = "day" | "dusk" | "night";

export type GlyphKind =
  | "bridge"
  | "funicular"
  | "station"
  | "lighthouse"
  | "russky"
  | "city";

export type Fact = {
  label: string;
  value: string;
  note?: string;
};

export type TourStop = {
  id: string;
  numeral: string;
  name: string;
  ru: string;
  en: string;
  kicker: string;
  tagline: string;
  description: string;
  longDescription: string;
  facts: Fact[];
  coords: string;
  bearing: string;
  duration: number;
  camera: {
    position: [number, number, number];
    target: [number, number, number];
  };
  marker: [number, number, number];
  glyph: GlyphKind;
  source: string;
};

/**
 * A deliberately compressed walking model of Vladivostok.
 * The four central stops follow the real geography west → east:
 * Zolotoy Rog bay, Orlinoye Gnezdo, the rail terminus, Tokarevsky spit,
 * the Eastern Bosphorus and Russky Island.
 */
export const TOUR: TourStop[] = [
  {
    id: "prologue",
    numeral: "00",
    name: "三面环海的山城",
    ru: "ВЛАДИВОСТОК",
    en: "A CITY ON THREE SHORES",
    kicker: "序章 · 打开沙盘",
    tagline: "太平洋在此拐进陆地，城市顺着山坡落向海湾。",
    description:
      "一只木匣，一片内海，几座探进雾里的山。我们用一座可以俯身观看的微缩沙盘，把符拉迪沃斯托克折叠成一次约七十秒的散步。",
    longDescription:
      "符拉迪沃斯托克建于 1860 年，是俄罗斯远东最大的港口城市，也是西伯利亚大铁路的东端终点。城市坐落在穆拉维约夫-阿穆尔斯基半岛南端，金角湾像一枚楔子从南面深入城心，把老城分成两半。沙盘保留了这段地理关系，并将半岛、俄罗斯岛、灯塔沙嘴与两座跨海桥压缩进同一块地形。",
    facts: [
      { label: "建城", value: "1860", note: "7 月 2 日" },
      { label: "标准时区", value: "UTC+10", note: "比莫斯科早 7 小时" },
      { label: "登记人口", value: "59.2 万", note: "2024 年，市区口径" },
    ],
    coords: "43°06′56″N 131°53′07″E",
    bearing: "日本海 · 彼得大帝湾",
    duration: 10,
    camera: {
      position: [30, 25, 34],
      target: [0, 1.4, 0.5],
    },
    marker: [-4.6, 2.05, 7.4],
    glyph: "city",
    source: "Russia Wiki · Vlc.ru",
  },
  {
    id: "golden",
    numeral: "01",
    name: "金角湾上的竖琴",
    ru: "ЗОЛОТОЙ МОСТ",
    en: "THE GOLDEN BRIDGE",
    kicker: "旅站 01 · 跨过内海",
    tagline: "737 米主跨，把被海水分开的城市重新缝在一起。",
    description:
      "金桥横跨金角湾，两座微微外倾的桥塔把斜拉索像琴弦一样撑开。它让中央城区到丘尔金半岛的车程，从绕湾近两小时变成几分钟。",
    longDescription:
      "大桥正式名称是“金角湾跨海桥”，2012 年 8 月 11 日通车，是当年 APEC 峰会前城市交通改造的关键工程。桥长约 1,388 米，桥面宽三十余米，主跨 737 米；两座桥塔从承台算起高约 226 米。斜拉索在半空中排成扇形，从城市高处看去，像一把横搁在深绿色海湾上的竖琴。",
    facts: [
      { label: "主跨", value: "737 m", note: "桥塔高约 226 m" },
      { label: "通车", value: "2012.08.11", note: "APEC 峰会前启用" },
      { label: "桥长", value: "1,388 m", note: "六车道斜拉桥" },
    ],
    coords: "43°06′31″N 131°53′46″E",
    bearing: "金角湾 Zolotoy Rog",
    duration: 12,
    camera: {
      position: [-10.5, 8.2, 13.5],
      target: [1, 3.6, 1.3],
    },
    marker: [-0.9, 8.9, 1.4],
    glyph: "bridge",
    source: "Structurae · LGT · Rus Wiki",
  },
  {
    id: "funicular",
    numeral: "02",
    name: "缆车慢慢爬上山脊",
    ru: "ОРЛИНОЕ ГНЕЗДО",
    en: "EAGLE'S NEST & FUNICULAR",
    kicker: "旅站 02 · 城市的观景台",
    tagline: "183 米钢轨，两分钟，一整片金角湾在眼前展开。",
    description:
      "鹰巢山是中央城区最高的山头之一，海拔约 199 米。1962 年启用的缆车只有一条轨道、两台车厢，从普希金街爬上苏哈诺夫街，是俄罗斯远东少见的城市缆车。",
    longDescription:
      "缆车在陡坡上与步行阶梯平行，线路只有 183 米，垂直落差约 70 米。两台车厢分漆红蓝，在中间的会让段交错通过；单程不过一分半到两分钟，却足够把车站、屋顶和整条海湾收进同一幅画面。山顶平台朝向金角湾，是当地人看日落与迎接舰队归港的老位置。",
    facts: [
      { label: "启用", value: "1962.05.05", note: "两台车对开" },
      { label: "线路", value: "183 m", note: "爬升约 70 m" },
      { label: "山头海拔", value: "199 m", note: "中央城区最高点之一" },
    ],
    coords: "43°07′02″N 131°54′03″E",
    bearing: "鹰巢山 Орлиное Гнездо",
    duration: 12,
    camera: {
      position: [1.5, 10.5, 10.5],
      target: [-10.6, 3.5, -1.6],
    },
    marker: [-11.8, 6.2, -2.2],
    glyph: "funicular",
    source: "Visit Primorye · Vlc.ru",
  },
  {
    id: "station",
    numeral: "03",
    name: "九二八八公里的终点",
    ru: "ВОКЗАЛ",
    en: "THE END OF THE TRANS-SIB",
    kicker: "旅站 03 · 陆地的尽头",
    tagline: "从这里往西，铁轨一路铺到莫斯科。",
    description:
      "符拉迪沃斯托克火车站是西伯利亚大铁路的东端。站房于 1912 年落成，绿色四坡顶与奶油色墙面沿用了莫斯科雅罗斯拉夫尔站的语汇；站台上的“9288”公里碑标示着到莫斯科的铁路里程。",
    longDescription:
      "车站与铁路同步于 1891 年奠基，现有站房由建筑师 N. V. 科诺瓦洛夫设计，1912 年启用。站内仍保留着旧时的天花板彩画与石地面，月台上停着退役蒸汽机车。对许多旅客来说，跨越八个时区、耗时约七天的行程，就在这里结束；再往前，只剩太平洋。",
    facts: [
      { label: "站房落成", value: "1912", note: "N. V. 科诺瓦洛夫设计" },
      { label: "铁路里程", value: "9,288 km", note: "至莫斯科雅罗斯拉夫尔站" },
      { label: "行程", value: "约 7 天", note: "穿越八个时区" },
    ],
    coords: "43°06′57″N 131°52′54″E",
    bearing: "阿列乌特街 Aleutskaya",
    duration: 12,
    camera: {
      position: [-1.5, 8.5, -17.5],
      target: [-5, 2.2, -6.5],
    },
    marker: [-4.6, 4.6, -6.7],
    glyph: "station",
    source: "Vlc.ru · Britannica",
  },
  {
    id: "lighthouse",
    numeral: "04",
    name: "走到陆地的最后一粒石子",
    ru: "ТОКАРЕВСКИЙ МАЯК",
    en: "TOKAREVSKY LIGHTHOUSE",
    kicker: "旅站 04 · 海水与白塔",
    tagline: "一条人工堆起的窄长沙嘴，把灯塔送到海峡中央。",
    description:
      "托卡列夫斯基灯塔立在一条约 750 米长的人工沙嘴上。导航灯的历史可追溯到 1876 年，如今这座白色石塔建于 1910 年，塔高约 11.9 米，红色圆顶守望着东博斯普鲁斯海峡的入口。",
    longDescription:
      "涨潮时，细长的沙嘴会被海水没到脚踝；退潮后，人们可以踩着湿漉漉的碎石走到塔下。白色塔身、红色灯室、深绿色的海，构成这座城市最常被印成明信片的画面。它至今仍是远东仍在工作的老灯塔之一，与远处的俄罗斯岛大桥共享同一片海峡。",
    facts: [
      { label: "导航灯初设", value: "1876", note: "现塔建成于 1910 年" },
      { label: "塔高", value: "11.9 m", note: "白色石塔，红色灯室" },
      { label: "沙嘴", value: "≈750 m", note: "人工堆筑，潮水可没过" },
    ],
    coords: "43°06′12″N 131°52′27″E",
    bearing: "托卡列夫沙嘴 Токаревская кошка",
    duration: 12,
    camera: {
      position: [-24.5, 9, 19.5],
      target: [-13.4, 2.0, 12.7],
    },
    marker: [-14.2, 4.4, 13.2],
    glyph: "lighthouse",
    source: "Visit Primorye · KP.RU",
  },
  {
    id: "russky",
    numeral: "05",
    name: "那道一步跨不过的弧线",
    ru: "РУССКИЙ МОСТ",
    en: "RUSSKY BRIDGE",
    kicker: "旅站 05 · 海峡之上",
    tagline: "1,104 米主跨，曾保持世界最长斜拉桥跨纪录十余年。",
    description:
      "俄罗斯岛大桥越过东博斯普鲁斯海峡，把半岛与俄罗斯岛连起来。2012 年 7 月通车时，它凭借 1,104 米主跨成为世界最长斜拉桥跨；两座 A 形桥塔高约 324 米，最长的一根斜拉索接近 580 米。",
    longDescription:
      "大桥总长 3,100 米（含引桥），桥下净空约 70 米，为大型船只留出航道。它同样在 2012 年 APEC 峰会前建成，连接峰会会场所在的俄罗斯岛。2025 年，中国常泰长江大桥以 1,176 米主跨刷新纪录，俄罗斯岛大桥仍是世界上跨度最大的斜拉桥之一，也是沙盘面向太平洋的最后一笔。",
    facts: [
      { label: "主跨", value: "1,104 m", note: "2012 年建成时为世界第一" },
      { label: "桥塔", value: "≈324 m", note: "A 形塔，168 根斜拉索" },
      { label: "纪录变化", value: "2025", note: "主跨纪录现属常泰长江大桥" },
    ],
    coords: "43°03′47″N 131°54′36″E",
    bearing: "东博斯普鲁斯海峡",
    duration: 12,
    camera: {
      position: [23, 12.5, 22],
      target: [11.6, 5.4, 10.2],
    },
    marker: [11.5, 10.8, 9.8],
    glyph: "russky",
    source: "Guinness World Records · Structurae",
  },
  {
    id: "epilogue",
    numeral: "06",
    name: "把海风折进沙盘",
    ru: "ЭПИЛОГ",
    en: "PACK THE SEA BREEZE",
    kicker: "尾声 · 城市仍在生长",
    tagline: "桥、船、缆车与火车，都只是一座港口城市的日常。",
    description:
      "微缩模型把速度调慢：缆车还在爬坡，船正穿过桥下，九二八八的列车刚刚进站。愿这次短暂的散步，让你记住这座被山与海共同限制、也被它们塑形的城市。",
    longDescription:
      "符拉迪沃斯托克常被称作“远东之窗”。它拥有不冻的港湾、起伏的街道、从苏联时代延续至今的海港与舰队记忆，也有面向太平洋的大学、剧场和新街区。沙盘只选取了七处切片，方位、体量与密度均为叙事性压缩；真实的城市比模型更拥挤、更陡，也更接近海风。",
    facts: [
      { label: "市区面积", value: "326 km²", note: "含岛屿与海岸" },
      { label: "沙盘比例", value: "1 : 2000", note: "约 120 座程序化建筑" },
      { label: "漫游时长", value: "≈ 72 秒", note: "可随时暂停或自由观察" },
    ],
    coords: "43°06′56″N 131°53′07″E",
    bearing: "太平洋 · 彼得大帝湾",
    duration: 9,
    camera: {
      position: [31, 23, 29],
      target: [0, 1.2, 0.8],
    },
    marker: [7.8, 2.5, 5.0],
    glyph: "city",
    source: "Russia Wiki · Britannica",
  },
];

export type ExtraLandmark = {
  id: string;
  name: string;
  ru: string;
  marker: [number, number, number];
  note: string;
};

export const EXTRA_LANDMARKS: ExtraLandmark[] = [
  {
    id: "s56",
    name: "C-56 潜艇",
    ru: "ПОДЛОДКА С-56",
    marker: [-2.2, 1.9, 4.1],
    note: "二战功勋潜艇，如今停放在金角湾畔的舰船纪念岸，作为博物馆向公众开放。",
  },
  {
    id: "gum",
    name: "斯韦特兰斯卡娅街",
    ru: "СВЕТЛАНСКАЯ",
    marker: [-8.5, 2.4, -3],
    note: "城市的主街，沿山势铺开。沙盘里用一条暖色街廊与几座拱廊建筑概括了它。",
  },
  {
    id: "train",
    name: "九二八八纪念碑",
    ru: "КМ 9288",
    marker: [-2.8, 1.8, -7.6],
    note: "站台旁的公里碑与双头鹰雕塑，标记西伯利亚大铁路从莫斯科到此的终点。",
  },
];

export const MODE_LABEL: Record<NightMode, { cn: string; en: string; ru: string }> = {
  day: { cn: "晴日", en: "Daylight", ru: "ДЕНЬ" },
  dusk: { cn: "黄昏", en: "Golden hour", ru: "ЗАКАТ" },
  night: { cn: "夜色", en: "Night", ru: "НОЧЬ" },
};

export const SOURCES = [
  {
    label: "Zolotoy Bridge — Structurae",
    url: "https://structurae.net/en/structures/zolotoy-rog-bridge",
  },
  {
    label: "Золотой мост — Википедия",
    url: "https://ru.wikipedia.org/wiki/Золотой_мост",
  },
  {
    label: "Russky Bridge — Guinness World Records",
    url: "https://www.guinnessworldrecords.com/world-records/106998-longest-bridge-span-cable-stayed-bridge",
  },
  {
    label: "Russky Bridge — Structurae",
    url: "https://structurae.net/en/structures/russky-bridge",
  },
  {
    label: "Vladivostok Funicular — Visit Primorye",
    url: "https://visit-primorye.ru/en/what-to-do/funikulyor",
  },
  {
    label: "Tokarevsky Lighthouse — Visit Primorye",
    url: "https://visit-primorye.ru/en/what-to-do/",
  },
  {
    label: "Vladivostok — Encyclopaedia Britannica",
    url: "https://www.britannica.com/place/Vladivostok",
  },
  {
    label: "About Vladivostok — vlc.ru",
    url: "https://old.vlc.ru/city/aboutcity",
  },
];

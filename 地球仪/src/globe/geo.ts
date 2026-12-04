import { feature, mesh, neighbors } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, Geometry, MultiLineString } from "geojson";
import { geoArea, geoCentroid, geoBounds } from "d3-geo";
import world50 from "world-atlas/countries-50m.json";

export interface Country {
  index: number; // 1-based (0 = none) – used for id-map encoding
  iso: number | null;
  nameEn: string;
  nameZh: string;
  feature: Feature<Geometry, { name: string }>;
  centroid: [number, number]; // [lon, lat]
  areaKm2: number;
  bounds: [[number, number], [number, number]];
}

const EARTH_R = 6371.0088;

// ISO 3166-1 numeric → 简体中文名
const ZH: Record<number, string> = {
  4: "阿富汗", 8: "阿尔巴尼亚", 10: "南极洲", 12: "阿尔及利亚", 16: "美属萨摩亚", 20: "安道尔", 24: "安哥拉",
  28: "安提瓜和巴布达", 31: "阿塞拜疆", 32: "阿根廷", 36: "澳大利亚", 40: "奥地利", 44: "巴哈马", 48: "巴林",
  50: "孟加拉国", 51: "亚美尼亚", 52: "巴巴多斯", 56: "比利时", 60: "百慕大", 64: "不丹", 68: "玻利维亚",
  70: "波黑", 72: "博茨瓦纳", 76: "巴西", 84: "伯利兹", 90: "所罗门群岛", 92: "英属维尔京群岛", 96: "文莱",
  100: "保加利亚", 104: "缅甸", 108: "布隆迪", 112: "白俄罗斯", 116: "柬埔寨", 120: "喀麦隆", 124: "加拿大",
  132: "佛得角", 136: "开曼群岛", 140: "中非", 144: "斯里兰卡", 148: "乍得", 152: "智利", 156: "中国",
  158: "中国台湾", 170: "哥伦比亚", 174: "科摩罗", 178: "刚果（布）", 180: "刚果（金）", 184: "库克群岛",
  188: "哥斯达黎加", 191: "克罗地亚", 192: "古巴", 196: "塞浦路斯", 203: "捷克", 204: "贝宁", 208: "丹麦",
  212: "多米尼克", 214: "多米尼加", 218: "厄瓜多尔", 222: "萨尔瓦多", 226: "赤道几内亚", 231: "埃塞俄比亚",
  232: "厄立特里亚", 233: "爱沙尼亚", 234: "法罗群岛", 238: "福克兰群岛（马尔维纳斯）", 239: "南乔治亚和南桑威奇群岛",
  242: "斐济", 246: "芬兰", 248: "奥兰群岛", 250: "法国", 258: "法属波利尼西亚", 260: "法属南部领地",
  262: "吉布提", 266: "加蓬", 268: "格鲁吉亚", 270: "冈比亚", 275: "巴勒斯坦", 276: "德国", 288: "加纳",
  296: "基里巴斯", 300: "希腊", 304: "格陵兰", 308: "格林纳达", 316: "关岛", 320: "危地马拉", 324: "几内亚",
  328: "圭亚那", 332: "海地", 334: "赫德岛和麦克唐纳群岛", 336: "梵蒂冈", 340: "洪都拉斯", 344: "中国香港",
  348: "匈牙利", 352: "冰岛", 356: "印度", 360: "印度尼西亚", 364: "伊朗", 368: "伊拉克", 372: "爱尔兰",
  376: "以色列", 380: "意大利", 384: "科特迪瓦", 388: "牙买加", 392: "日本", 398: "哈萨克斯坦", 400: "约旦",
  404: "肯尼亚", 408: "朝鲜", 410: "韩国", 414: "科威特", 417: "吉尔吉斯斯坦", 418: "老挝", 422: "黎巴嫩",
  426: "莱索托", 428: "拉脱维亚", 430: "利比里亚", 434: "利比亚", 438: "列支敦士登", 440: "立陶宛",
  442: "卢森堡", 446: "中国澳门", 450: "马达加斯加", 454: "马拉维", 458: "马来西亚", 462: "马尔代夫",
  466: "马里", 470: "马耳他", 478: "毛里塔尼亚", 480: "毛里求斯", 484: "墨西哥", 492: "摩纳哥", 496: "蒙古",
  498: "摩尔多瓦", 499: "黑山", 500: "蒙特塞拉特", 504: "摩洛哥", 508: "莫桑比克", 512: "阿曼", 516: "纳米比亚",
  520: "瑙鲁", 524: "尼泊尔", 528: "荷兰", 531: "库拉索", 533: "阿鲁巴", 534: "荷属圣马丁", 540: "新喀里多尼亚",
  548: "瓦努阿图", 554: "新西兰", 558: "尼加拉瓜", 562: "尼日尔", 566: "尼日利亚", 570: "纽埃", 574: "诺福克岛",
  578: "挪威", 580: "北马里亚纳群岛", 583: "密克罗尼西亚", 584: "马绍尔群岛", 585: "帕劳", 586: "巴基斯坦",
  591: "巴拿马", 598: "巴布亚新几内亚", 600: "巴拉圭", 604: "秘鲁", 608: "菲律宾", 612: "皮特凯恩群岛",
  616: "波兰", 620: "葡萄牙", 624: "几内亚比绍", 626: "东帝汶", 630: "波多黎各", 634: "卡塔尔", 642: "罗马尼亚",
  643: "俄罗斯", 646: "卢旺达", 652: "圣巴泰勒米", 654: "圣赫勒拿", 659: "圣基茨和尼维斯", 660: "安圭拉",
  662: "圣卢西亚", 663: "法属圣马丁", 666: "圣皮埃尔和密克隆", 670: "圣文森特和格林纳丁斯", 674: "圣马力诺",
  678: "圣多美和普林西比", 682: "沙特阿拉伯", 686: "塞内加尔", 688: "塞尔维亚", 690: "塞舌尔", 694: "塞拉利昂",
  702: "新加坡", 703: "斯洛伐克", 704: "越南", 705: "斯洛文尼亚", 706: "索马里", 710: "南非", 716: "津巴布韦",
  724: "西班牙", 728: "南苏丹", 729: "苏丹", 732: "西撒哈拉", 740: "苏里南", 748: "斯威士兰", 752: "瑞典",
  756: "瑞士", 760: "叙利亚", 762: "塔吉克斯坦", 764: "泰国", 768: "多哥", 776: "汤加", 780: "特立尼达和多巴哥",
  784: "阿联酋", 788: "突尼斯", 792: "土耳其", 795: "土库曼斯坦", 796: "特克斯和凯科斯群岛", 798: "图瓦卢",
  800: "乌干达", 804: "乌克兰", 807: "北马其顿", 818: "埃及", 826: "英国", 831: "根西", 832: "泽西",
  833: "马恩岛", 834: "坦桑尼亚", 840: "美国", 850: "美属维尔京群岛", 854: "布基纳法索", 858: "乌拉圭",
  860: "乌兹别克斯坦", 862: "委内瑞拉", 876: "瓦利斯和富图纳", 882: "萨摩亚", 887: "也门", 894: "赞比亚",
};
const ZH_BY_NAME: Record<string, string> = {
  Kosovo: "科索沃", "N. Cyprus": "北塞浦路斯", Somaliland: "索马里兰", "Indian Ocean Ter.": "澳属印度洋领地",
  "Ashmore and Cartier Is.": "阿什莫尔和卡捷群岛", "Siachen Glacier": "锡亚琴冰川", "Br. Indian Ocean Ter.": "英属印度洋领地",
};

let cache: {
  countries: Country[];
  borders: MultiLineString;
  coast: MultiLineString;
  adjacency: number[][];
} | null = null;

export function loadGeo() {
  if (cache) return cache;
  const topo = world50 as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
  const fc = feature(topo, topo.objects.countries) as unknown as {
    features: Feature<Geometry, { name: string }>[];
  };
  const countries: Country[] = fc.features.map((f, i) => {
    const iso = f.id != null ? parseInt(String(f.id), 10) : NaN;
    const isoN = Number.isFinite(iso) ? iso : null;
    const nameEn = f.properties?.name ?? "Unknown";
    const nameZh = (isoN != null && ZH[isoN]) || ZH_BY_NAME[nameEn] || nameEn;
    let centroid = geoCentroid(f) as [number, number];
    // better visual anchors for a few multipart/odd-shaped countries
    const fix: Record<number, [number, number]> = {
      840: [-98.5, 39.5], 124: [-102, 60], 643: [96, 62], 250: [2.4, 46.6], 528: [5.5, 52.2],
      554: [172.5, -41.5], 208: [9.5, 56], 578: [9, 61.5], 360: [113.5, -1.5], 152: [-71, -33],
      156: [104, 35.5], 76: [-52, -10], 36: [134, -25], 304: [-41, 73], 10: [0, -82],
    };
    if (isoN != null && fix[isoN]) centroid = fix[isoN];
    const b = geoBounds(f) as [[number, number], [number, number]];
    return {
      index: i + 1,
      iso: isoN,
      nameEn,
      nameZh,
      feature: f,
      centroid,
      areaKm2: geoArea(f) * EARTH_R * EARTH_R,
      bounds: b,
    };
  });
  const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b) as MultiLineString;
  const coast = mesh(topo, topo.objects.countries, (a, b) => a === b) as MultiLineString;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const adjacency = neighbors(topo.objects.countries.geometries as any) as number[][];
  cache = { countries, borders, coast, adjacency };
  return cache;
}

export interface City {
  zh: string;
  en: string;
  lat: number;
  lon: number;
  tz: string;
  capital?: boolean;
}

export const CITIES: City[] = [
  { zh: "北京", en: "Beijing", lat: 39.9042, lon: 116.4074, tz: "Asia/Shanghai", capital: true },
  { zh: "上海", en: "Shanghai", lat: 31.2304, lon: 121.4737, tz: "Asia/Shanghai" },
  { zh: "香港", en: "Hong Kong", lat: 22.3193, lon: 114.1694, tz: "Asia/Hong_Kong" },
  { zh: "东京", en: "Tokyo", lat: 35.6762, lon: 139.6503, tz: "Asia/Tokyo", capital: true },
  { zh: "首尔", en: "Seoul", lat: 37.5665, lon: 126.978, tz: "Asia/Seoul", capital: true },
  { zh: "新加坡", en: "Singapore", lat: 1.3521, lon: 103.8198, tz: "Asia/Singapore", capital: true },
  { zh: "雅加达", en: "Jakarta", lat: -6.2088, lon: 106.8456, tz: "Asia/Jakarta", capital: true },
  { zh: "新德里", en: "New Delhi", lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata", capital: true },
  { zh: "孟买", en: "Mumbai", lat: 19.076, lon: 72.8777, tz: "Asia/Kolkata" },
  { zh: "迪拜", en: "Dubai", lat: 25.2048, lon: 55.2708, tz: "Asia/Dubai" },
  { zh: "伊斯坦布尔", en: "Istanbul", lat: 41.0082, lon: 28.9784, tz: "Europe/Istanbul" },
  { zh: "莫斯科", en: "Moscow", lat: 55.7558, lon: 37.6173, tz: "Europe/Moscow", capital: true },
  { zh: "开罗", en: "Cairo", lat: 30.0444, lon: 31.2357, tz: "Africa/Cairo", capital: true },
  { zh: "内罗毕", en: "Nairobi", lat: -1.2921, lon: 36.8219, tz: "Africa/Nairobi", capital: true },
  { zh: "拉各斯", en: "Lagos", lat: 6.5244, lon: 3.3792, tz: "Africa/Lagos" },
  { zh: "开普敦", en: "Cape Town", lat: -33.9249, lon: 18.4241, tz: "Africa/Johannesburg" },
  { zh: "伦敦", en: "London", lat: 51.5074, lon: -0.1278, tz: "Europe/London", capital: true },
  { zh: "巴黎", en: "Paris", lat: 48.8566, lon: 2.3522, tz: "Europe/Paris", capital: true },
  { zh: "柏林", en: "Berlin", lat: 52.52, lon: 13.405, tz: "Europe/Berlin", capital: true },
  { zh: "罗马", en: "Rome", lat: 41.9028, lon: 12.4964, tz: "Europe/Rome", capital: true },
  { zh: "雷克雅未克", en: "Reykjavík", lat: 64.1466, lon: -21.9426, tz: "Atlantic/Reykjavik", capital: true },
  { zh: "纽约", en: "New York", lat: 40.7128, lon: -74.006, tz: "America/New_York" },
  { zh: "华盛顿", en: "Washington", lat: 38.9072, lon: -77.0369, tz: "America/New_York", capital: true },
  { zh: "多伦多", en: "Toronto", lat: 43.6532, lon: -79.3832, tz: "America/Toronto" },
  { zh: "洛杉矶", en: "Los Angeles", lat: 34.0522, lon: -118.2437, tz: "America/Los_Angeles" },
  { zh: "旧金山", en: "San Francisco", lat: 37.7749, lon: -122.4194, tz: "America/Los_Angeles" },
  { zh: "墨西哥城", en: "Mexico City", lat: 19.4326, lon: -99.1332, tz: "America/Mexico_City", capital: true },
  { zh: "安克雷奇", en: "Anchorage", lat: 61.2181, lon: -149.9003, tz: "America/Anchorage" },
  { zh: "檀香山", en: "Honolulu", lat: 21.3069, lon: -157.8583, tz: "Pacific/Honolulu" },
  { zh: "利马", en: "Lima", lat: -12.0464, lon: -77.0428, tz: "America/Lima", capital: true },
  { zh: "里约热内卢", en: "Rio de Janeiro", lat: -22.9068, lon: -43.1729, tz: "America/Sao_Paulo" },
  { zh: "布宜诺斯艾利斯", en: "Buenos Aires", lat: -34.6037, lon: -58.3816, tz: "America/Argentina/Buenos_Aires", capital: true },
  { zh: "悉尼", en: "Sydney", lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney" },
  { zh: "奥克兰", en: "Auckland", lat: -36.8485, lon: 174.7633, tz: "Pacific/Auckland" },
];

export const OCEANS: { zh: string; en: string; lat: number; lon: number; size: number }[] = [
  { zh: "太 平 洋", en: "PACIFIC OCEAN", lat: 8, lon: -150, size: 1.5 },
  { zh: "太 平 洋", en: "PACIFIC OCEAN", lat: 28, lon: 165, size: 1.2 },
  { zh: "大 西 洋", en: "ATLANTIC OCEAN", lat: 22, lon: -42, size: 1.35 },
  { zh: "大 西 洋", en: "ATLANTIC OCEAN", lat: -20, lon: -18, size: 1.05 },
  { zh: "印 度 洋", en: "INDIAN OCEAN", lat: -20, lon: 78, size: 1.35 },
  { zh: "北 冰 洋", en: "ARCTIC OCEAN", lat: 80, lon: -160, size: 0.9 },
  { zh: "南 冰 洋", en: "SOUTHERN OCEAN", lat: -58, lon: 60, size: 1.0 },
];

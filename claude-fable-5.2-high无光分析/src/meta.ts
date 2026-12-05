// 全页的章节表：导航、目录、天空都从这里取。
// sky: lum = 天的明度（0 黑—1 白）；lift = 云底高度（0 低—1 高）；glow = 云后透光（0—1）
export type Sky = { lum: number; lift: number; glow: number };

export type Sec = {
  id: string;
  num: string; // 账簿用的大写数字——防涂改的写法
  title: string;
  gist: string;
  state: string; // 这一页天是什么样
  sky: Sky;
};

export const SECS: Sec[] = [
  { id: "ti", num: "零", title: "题", gist: "三问，先给三答", state: "灰", sky: { lum: 0.7, lift: 0.22, glow: 0 } },
  { id: "zong", num: "壹", title: "功过格", gist: "总评：只记账，不结算", state: "灰", sky: { lum: 0.72, lift: 0.26, glow: 0 } },
  { id: "shijie", num: "贰", title: "只有罪，没有账", gist: "世界怎么立住的，哪里会漏", state: "压低", sky: { lum: 0.665, lift: 0.1, glow: 0 } },
  { id: "liu", num: "叁", title: "六种活法", gist: "圣仙佛妖帝尊，和第七个空位", state: "灰", sky: { lum: 0.715, lift: 0.3, glow: 0 } },
  { id: "dijun", num: "肆", title: "帝君", gist: "认账，但不认罪", state: "抬高", sky: { lum: 0.8, lift: 0.78, glow: 0.55 } },
  { id: "yuanxing", num: "伍", title: "原型", gist: "对照账十一行，四种把握", state: "最高", sky: { lum: 0.835, lift: 1, glow: 1 } },
  { id: "jian", num: "陆", title: "剑与卷名", gist: "一把剑传了三手；三个卷名的出处", state: "回落", sky: { lum: 0.74, lift: 0.42, glow: 0.12 } },
  { id: "bu", num: "柒", title: "待补的账", gist: "八处，各附一个办法", state: "压低", sky: { lum: 0.66, lift: 0.12, glow: 0 } },
  { id: "jie", num: "捌", title: "结", gist: "三问三答；底稿与出处", state: "入夜", sky: { lum: 0.115, lift: 0.05, glow: 0 } },
];

// 无 WebGL 时各节的底色（与 sky.lum 对应的暖灰）
export function skyCss(lum: number): string {
  const v = Math.round(lum * 255);
  const r = v;
  const g = Math.round(v * 0.995);
  const b = Math.round(v * 0.972);
  return `rgb(${r},${g},${b})`;
}

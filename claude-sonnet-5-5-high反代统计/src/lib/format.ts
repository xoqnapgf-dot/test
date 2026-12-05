const nf0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export const int = (n: number) => nf0.format(Math.round(n));

export const fix = (n: number, d = 1) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export const usd = (n: number, d = 2) => "$" + fix(n, d);

/** 金额自适应小数位：大额两位，小额多留几位，避免出现 $0.00 */
export const usdAuto = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1) return usd(n, 2);
  if (a >= 0.01) return usd(n, 3);
  if (a === 0) return "$0.00";
  return usd(n, 5);
};

export const mtok = (n: number, d = 1) => fix(n / 1e6, d) + "M";

export const pct = (x: number, d = 1) => (x * 100).toFixed(d) + "%";

export const shortDate = (s: string) => s.slice(5).replace("-", "/");

export const dowCn = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

const D = ["零", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"];
const U = ["", "拾", "佰", "仟"];
const B = ["", "万", "亿"];

function intToCn(num: number): string {
  if (num === 0) return "零";
  const str = String(num);
  const groups: string[] = [];
  for (let i = str.length; i > 0; i -= 4) groups.unshift(str.slice(Math.max(0, i - 4), i));
  let s = "";
  groups.forEach((g, gi) => {
    const bi = groups.length - 1 - gi;
    let gs = "";
    let z = false;
    for (let k = 0; k < g.length; k++) {
      const d = +g[k];
      const pos = g.length - 1 - k;
      if (d === 0) z = true;
      else {
        if (z && gs) gs += "零";
        gs += D[d] + U[pos];
        z = false;
      }
    }
    if (gs) {
      if (s && g[0] === "0") s += "零";
      s += gs + B[bi];
    }
  });
  return s;
}

/** 财务大写金额，如 477.52 → 肆佰柒拾柒元伍角贰分 */
export function daxie(amount: number): string {
  const cents = Math.round(Math.abs(amount) * 100);
  const y = Math.floor(cents / 100);
  const j = Math.floor(cents / 10) % 10;
  const f = cents % 10;
  let s = intToCn(y) + "元";
  if (j) s += D[j] + "角";
  else if (f) s += "零";
  s += f ? D[f] + "分" : "整";
  return s;
}

export const CN_NUM = ["壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖", "拾"];

/** 简单的无副作用数字插值 */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

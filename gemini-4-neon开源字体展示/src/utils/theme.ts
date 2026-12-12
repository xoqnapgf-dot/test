/** Accent palette keyed by style family so each specimen gets its own identity. */
const ACCENTS: Array<[RegExp, string]> = [
  [/手写|Script|Handwriting|手書き/i, '#a8452a'],
  [/书法|Calligraphy/i, '#8a3a1f'],
  [/Display|艺术|藝術|ディスプレイ|Art/i, '#b5332a'],
  [/装饰|Decorative/i, '#a85a2f'],
  [/Calligraphy|書/i, '#7a2f2f'],
  [/宋体|明体|明朝|Serif|Mincho/i, '#2f5a7a'],
  [/黑体|Gothic|Sans|ゴシック/i, '#2d6a4f'],
  [/楷体|仿宋|Traditional|传统/i, '#7a5a2f'],
  [/圆体|Rounded|丸ゴシック/i, '#3a5aa8'],
  [/像素|Pixel|点阵/i, '#6a4a8a'],
  [/等宽|Monospace|等幅/i, '#3a6a6a'],
  [/稀有文字|Rare/i, '#5a4a8a'],
];

export function categoryAccent(category: string): string {
  for (const [pattern, color] of ACCENTS) {
    if (pattern.test(category)) return color;
  }
  return '#a8452a';
}

export function accentTint(color: string, alpha: number): string {
  const hex = color.replace('#', '');
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

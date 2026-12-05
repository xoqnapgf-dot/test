// 字体族（全部内嵌为子集 woff2，见 src/fonts/fontData.ts），后面跟系统回退
export const F = {
  serif: '"Noto Serif SC", "Songti SC", "STSong", "SimSun", serif',
  brush: '"Ma Shan Zheng", "STKaiti", "KaiTi", "Noto Serif SC", serif',
  sans: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
  latin: '"Cormorant Garamond", "Noto Serif SC", Georgia, serif',
  cinzel: '"Cinzel", "Cormorant Garamond", Georgia, serif',
  pixel: '"Press Start 2P", "VT323", monospace',
  vt: '"VT323", "JetBrains Mono", monospace',
  mono: '"JetBrains Mono", Consolas, "Noto Sans SC", monospace',
  frak: '"UnifrakturMaguntia", "Cormorant Garamond", serif',
};

export function font(size: number, family: string, weight: number | string = 400, style = '') {
  return `${style} ${weight} ${size}px ${family}`.trim();
}

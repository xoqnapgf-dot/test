// 扫描 src 中所有字符 → 向 Google Fonts 请求子集 woff2 → 写入 src/fonts/fontData.ts（base64 内嵌，离线可用）
// 字体均为 SIL Open Font License。
import fs from 'fs';
import path from 'path';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'fonts' ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]));
const files = walk('src').filter((f) => /\.(ts|tsx)$/.test(f));
let text = '';
for (const f of files) text += fs.readFileSync(f, 'utf8');
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const all = [...new Set([...text].filter((c) => c.charCodeAt(0) > 127))].join('') + ascii + '“”‘’—…·×→←↑↓▶◀✓⎇♪';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const FAMS = [
  ['Noto Serif SC', 'Noto+Serif+SC:wght@700', all],
  ['Noto Serif SC', 'Noto+Serif+SC:wght@900', all],
  ['Noto Sans SC', 'Noto+Sans+SC:wght@500', all],
  ['Noto Sans SC', 'Noto+Sans+SC:wght@700', all],
  ['Noto Sans SC', 'Noto+Sans+SC:wght@900', all],
  ['Ma Shan Zheng', 'Ma+Shan+Zheng', all],
  ['Cormorant Garamond', 'Cormorant+Garamond:ital,wght@0,600', ascii + '’·—'],
  ['Cormorant Garamond', 'Cormorant+Garamond:ital,wght@1,600', ascii + '’·—'],
  ['Cormorant Garamond', 'Cormorant+Garamond:ital,wght@1,700', ascii + '’·—'],
  ['Cinzel', 'Cinzel:wght@700', ascii],
  ['Press Start 2P', 'Press+Start+2P', ascii + '×'],
  ['VT323', 'VT323', ascii + '▶◀'],
  ['JetBrains Mono', 'JetBrains+Mono:wght@400', ascii + '✓⎇▾'], ['JetBrains Mono', 'JetBrains+Mono:wght@500', ascii + '✓⎇▾'],
  ['UnifrakturMaguntia', 'UnifrakturMaguntia', ascii],
];
const out = [];
let total = 0;
for (const [name, q, txtAll] of FAMS) {
  const chars = [...txtAll];
  const chunks = [];
  for (let i = 0; i < chars.length; i += 120) chunks.push(chars.slice(i, i + 120).join(''));
  for (const txt of chunks) {
  const url = `https://fonts.googleapis.com/css2?family=${q}&text=${encodeURIComponent(txt)}&display=block`;
  const css = await (await fetch(url, { headers: { 'User-Agent': UA } })).text();
  const blocks = css.split('@font-face').slice(1);
  if (blocks.length !== 1) { console.error('unexpected slices', name, blocks.length); process.exit(1); }
  for (const b of blocks) {
    const style = /font-style:\s*(\w+)/.exec(b)?.[1] ?? 'normal';
    const weight = /font-weight:\s*(\d+)/.exec(b)?.[1] ?? '400';
    const src = /url\((https:[^)]+)\)/.exec(b)?.[1];
    if (!src) continue;
    const buf = Buffer.from(await (await fetch(src, { headers: { 'User-Agent': UA } })).arrayBuffer());
    total += buf.length;
    const range = /unicode-range:\s*([^;]+);/.exec(b)?.[1]?.trim() ?? 'U+0-10FFFF';
    out.push({ family: name, style, weight, range, b64: buf.toString('base64') });
  }
  }
  console.log(name, q, 'done');
}
fs.mkdirSync('src/fonts', { recursive: true });
fs.writeFileSync('src/fonts/fontData.ts', '// 自动生成：tools/build-fonts.mjs（SIL OFL 字体子集）\nexport const FONT_DATA: { family: string; style: string; weight: string; range: string; b64: string }[] = ' + JSON.stringify(out) + ';\n');
console.log('chars', all.length, 'total bytes', total);

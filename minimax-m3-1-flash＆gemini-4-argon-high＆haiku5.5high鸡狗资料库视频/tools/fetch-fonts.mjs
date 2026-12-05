/**
 * 字体子集化与双模内联脚本
 * ---------------------------------------------------------------
 * 1. 扫描 src/ 与 index.html 中实际用到的全部字符（含简繁日汉字、假名、ASCII 与标点）
 * 2. 从 Google Fonts 下载精确子集 woff2 文件到 public/fonts/（相对路径 ./fonts/xxx.woff2）
 * 3. 在 src/lib/fontFaces.ts 中同时输出相对路径 url('./fonts/...') 与内联 data:font/woff2;base64
 *    保证本地 npm 构建链接到 public/fonts/，同时在单文件沙盒预览中也 100% 生效。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd());
const OUT_DIR = path.join(ROOT, 'public', 'fonts');
const GEN = path.join(ROOT, 'src', 'lib', 'fontFaces.ts');
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|css|html|json|md)$/.test(e.name) && !p.endsWith('fontFaces.ts') && !p.endsWith('inlineAssets.ts')) {
      out.push(p);
    }
  }
  return out;
}

const BASE = [
  ...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)),
  '　、。，．；：？！…—–－·「」『』（）【】《》〈〉“”‘’～￥＋－×÷＝≠≤≥±°′″％＠＆＊＃',
  'ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろゎわゐゑをんゔ',
  'ァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロヮワヰヱヲンヴー・',
].join('');

const files = [...walk(path.join(ROOT, 'src')), path.join(ROOT, 'index.html')];
const set = new Set(BASE);
for (const f of files) {
  if (!fs.existsSync(f)) continue;
  const txt = fs.readFileSync(f, 'utf8');
  for (const ch of txt) {
    const c = ch.codePointAt(0);
    if (c > 0x1f && c !== 0x7f && c < 0x1f000) set.add(ch);
  }
}
const chars = [...set].filter((c) => c.codePointAt(0) > 0x1f).sort();
const ascii = chars.filter((c) => c.codePointAt(0) < 128);

console.log(`字符总数 ${chars.length}（ASCII ${ascii.length}）`);

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

const FAMILIES = [
  { name: 'Noto Sans SC', slug: 'noto-sans-sc', weights: [400, 600], pool: chars },
  { name: 'Noto Serif SC', slug: 'noto-serif-sc', weights: [600, 700], pool: chars },
  { name: 'Oswald', slug: 'oswald', weights: [500, 600], pool: ascii },
];

fs.mkdirSync(OUT_DIR, { recursive: true });

async function fetchCss(family, weight, text) {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`css ${res.status} ${family} ${weight}`);
  return res.text();
}

async function download(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`font ${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return buf;
}

const rules = [];
let totalBytes = 0;

for (const fam of FAMILIES) {
  const pieces = chunk(fam.pool, 90);
  for (const w of fam.weights) {
    for (let i = 0; i < pieces.length; i++) {
      const text = pieces[i].join('');
      const css = await fetchCss(fam.name, w, text);
      const m = css.match(/src:\s*url\(([^)]+)\)\s*format\('woff2'\)/);
      const ur = css.match(/unicode-range:\s*([^;]+);/);
      if (!m) continue;
      const file = `${fam.slug}-${w}-${i}.woff2`;
      const buf = await download(m[1], path.join(OUT_DIR, file));
      totalBytes += buf.length;
      const b64 = buf.toString('base64');
      rules.push(
        `@font-face{font-family:'${fam.name}';font-style:normal;font-weight:${w};font-display:swap;` +
          `src:url('./fonts/${file}') format('woff2'),url('data:font/woff2;base64,${b64}') format('woff2');` +
          (ur ? `unicode-range:${ur[1].trim()};` : '') +
          `}`,
      );
    }
  }
}

const css = rules.join('\n');
const ts = `/* 本文件由 tools/fetch-fonts.mjs 自动生成。
   字体分片同时存放在 public/fonts/ 下并以 ./fonts/... 相对路径引用，且附带内联 Base64 回退。 */
export const FONT_FACE_CSS = \`
${css}
\`;
`;
fs.writeFileSync(GEN, ts);
console.log(`完成：${rules.length} 条 @font-face，共 ${(totalBytes / 1024).toFixed(1)} KB`);

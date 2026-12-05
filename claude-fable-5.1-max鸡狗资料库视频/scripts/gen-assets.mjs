/*
 * 把 public/ 下的图片、字体与配乐全部转成 base64 data URI，写入 src/assets.gen.ts。
 *
 * 为什么这么做：构建用 vite-plugin-singlefile，只把 JS/CSS 内联进 index.html；
 * public/ 里的文件是原样复制。一旦成品只在"单文件"环境打开（iframe / srcdoc /
 * 只取 index.html），相对路径的图片就会全部 404。内联后画面不再依赖任何外部文件。
 *
 * 用法：node scripts/gen-assets.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'public';
const OUT = 'src/assets.gen.ts';
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const files = walk(ROOT).sort();
if (!files.length) throw new Error('public/ is empty — nothing to inline');

const entries = files.map((file) => {
  const key = path.relative(ROOT, file).split(path.sep).join('/');
  const mime = MIME[path.extname(file).toLowerCase()];
  if (!mime) throw new Error(`unknown asset type: ${file}`);
  const body = fs.readFileSync(file).toString('base64');
  return { key, uri: `data:${mime};base64,${body}`, kb: Math.round(Buffer.byteLength(body) / 1024) };
});

const totalKb = entries.reduce((a, e) => a + e.kb, 0);
// 按目录分段，让生成的文件可读、diff 可控
const groups = new Map();
for (const e of entries) {
  const g = e.key.split('/')[0];
  if (!groups.has(g)) groups.set(g, []);
  groups.get(g).push(e);
}

let src = `/* 由 scripts/gen-assets.mjs 生成 —— 请勿手改。全部资源已 base64 内联。 */\n`;
src += `export const ASSETS: Record<string, string> = {\n`;
for (const [g, list] of groups) {
  src += `  // ${g}\n`;
  for (const e of list) src += `  '${e.key}': '${e.uri}',\n`;
}
src += `};\n\n`;
src += `/** 取内联资源；缺失时返回空串并在控制台提示，避免运行期 undefined。 */\n`;
src += `export function asset(key: string): string {\n`;
src += `  const v = ASSETS[key];\n`;
src += `  if (!v && typeof console !== 'undefined') console.warn('[assets] missing', key);\n`;
src += `  return v ?? '';\n`;
src += `}\n`;

fs.writeFileSync(OUT, src);
console.log(`inlined ${entries.length} files → ${OUT} (${totalKb} KB base64)`);
for (const [g, list] of groups) console.log(`  ${g}: ${list.length} files, ${list.reduce((a, e) => a + e.kb, 0)} KB`);

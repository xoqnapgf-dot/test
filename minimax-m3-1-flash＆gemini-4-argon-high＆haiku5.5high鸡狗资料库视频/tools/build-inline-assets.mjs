/**
 * 生成双模图像内联回退表 src/lib/inlineAssets.ts
 * ---------------------------------------------------------------
 * 所有图片依然保存在 public/images/、public/characters/、public/brand/ 中，
 * 代码中一律使用相对路径（如 "images/scene-01-overture-rain.jpg"、"characters/mygo-tomori.png"）。
 * 当在本地 npm run build 或静态服务器运行时，直接加载 public/ 下的相对路径原图；
 * 当在单文件 HTML 预览沙盒（如仅挂载 index.html 的 iframe）中相对路径不可达时，
 * 自动从 INLINE_ASSETS 注入对应的 Data URI，保证任何环境下 0 破图、0 404。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const PUB = path.join(ROOT, 'public');
const OUT = path.join(ROOT, 'src', 'lib', 'inlineAssets.ts');
const TMP = '/tmp/inline-opt';
fs.mkdirSync(TMP, { recursive: true });

const entries = {};

// 1. brand/*.svg
for (const f of fs.readdirSync(path.join(PUB, 'brand'))) {
  if (!f.endsWith('.svg')) continue;
  const rel = `brand/${f}`;
  const buf = fs.readFileSync(path.join(PUB, 'brand', f));
  entries[rel] = `data:image/svg+xml;base64,${buf.toString('base64')}`;
}

// 2. characters/*.png (缩略到高度 620px 的透明 PNG 作为内联回退，public/ 下保留原尺寸 PNG)
for (const f of fs.readdirSync(path.join(PUB, 'characters'))) {
  if (!f.endsWith('.png')) continue;
  const rel = `characters/${f}`;
  const src = path.join(PUB, 'characters', f);
  const dst = path.join(TMP, f);
  execSync(`convert "${src}" -resize x620 -strip PNG8:"${dst}"`);
  const buf = fs.readFileSync(dst);
  entries[rel] = `data:image/png;base64,${buf.toString('base64')}`;
}

// 3. images/*.jpg (缩略到宽度 1024px q74 JPEG 作为内联回退，public/ 下保留 1536px 高清原图)
for (const f of fs.readdirSync(path.join(PUB, 'images'))) {
  if (!f.endsWith('.jpg') && !f.endsWith('.png')) continue;
  const rel = `images/${f}`;
  const src = path.join(PUB, 'images', f);
  const dst = path.join(TMP, f);
  execSync(`convert "${src}" -resize 1024x -quality 74 -strip "${dst}"`);
  const buf = fs.readFileSync(dst);
  entries[rel] = `data:image/jpeg;base64,${buf.toString('base64')}`;
}

const code = `/* 由 tools/build-inline-assets.mjs 自动生成。保留相对路径引用，同时提供单文件环境内联回退。 */
export const INLINE_ASSETS: Record<string, string> = ${JSON.stringify(entries, null, 2)};
`;
fs.writeFileSync(OUT, code);
console.log(`已生成 ${Object.keys(entries).length} 项内联图像回退，文件大小 ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);

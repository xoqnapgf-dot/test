// 生成最终报告：把 report/report.src.md 中的相对路径图片内联为 base64，
// 输出 src/report.generated.md（页面使用）与 public/ 下的成品 .md（随 dist 一起交付）。
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE_NAME = '【10.25】犄角生物（自在天）衡天定级.md';
const src = fs.readFileSync(path.join(root, 'report/report.src.md'), 'utf8');

const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml' };
let count = 0;
const inlined = src.replace(/\]\((images\/[^)\s]+)\)/g, (m, rel) => {
  const file = path.join(root, 'public', rel);
  const buf = fs.readFileSync(file);
  count++;
  return `](data:${mime[path.extname(file).toLowerCase()]};base64,${buf.toString('base64')})`;
});

fs.writeFileSync(path.join(root, 'src/report.generated.md'), inlined, 'utf8');
fs.writeFileSync(path.join(root, 'public', FILE_NAME), inlined, 'utf8');
// 相对路径版：与 images/ 文件夹放在一起时可直接预览，体积小
fs.writeFileSync(path.join(root, 'public', '犄角生物（自在天）衡天定级_相对路径版.md'), src, 'utf8');
console.log(`inlined ${count} images -> ${FILE_NAME} (${(Buffer.byteLength(inlined) / 1024).toFixed(0)} KB)`);

/**
 * 从 public/images/*.jpg 生成 src/assets/images/ 下的 1600w / 800w webp。
 * 构建并不强依赖这些文件（src/assets.ts 用 import.meta.glob 容错），
 * 但有了它们，图片会被内联进单文件 dist，离线/单文件托管体验最好。
 *
 * 用法（任何平台，包括 Windows）：
 *   npm i -D sharp
 *   node scripts/build-images.mjs
 */
import { readdirSync, mkdirSync, existsSync } from "node:fs";
import { join, basename, extname } from "node:path";

const SRC = "public/images";
const OUT = "src/assets/images";

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.error("缺少 sharp：请先执行  npm i -D sharp");
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
const jobs = [];
for (const f of readdirSync(SRC)) {
  if (![".jpg", ".jpeg", ".png"].includes(extname(f).toLowerCase())) continue;
  const name = basename(f, extname(f));
  const src = join(SRC, f);
  for (const [w, h, suffix, q] of [
    [1600, 900, "", 78],
    [800, 450, "-sm", 76],
  ]) {
    const out = join(OUT, `${name}${suffix}.webp`);
    if (existsSync(out)) continue;
    jobs.push(
      sharp(src)
        .resize(w, h, { fit: "cover" })
        .webp({ quality: q })
        .toFile(out)
        .then(() => console.log("ok", out))
    );
  }
}
await Promise.all(jobs);
console.log(jobs.length ? `生成 ${jobs.length} 个文件` : "全部已存在，无需生成");

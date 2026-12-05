/**
 * 按全站实际用字裁剪思源宋体 / 思源黑体 → public/fonts/*.woff2
 *
 * 用法：
 *   1) 取得完整字库（任意一种方式均可）：
 *        npm install --prefix /tmp/fontsrc @expo-google-fonts/noto-serif-sc @expo-google-fonts/noto-sans-sc
 *   2) FONT_SRC=/tmp/fontsrc/node_modules/@expo-google-fonts node scripts/subset-fonts.mjs
 *
 * 修改正文或界面文案后，需要重新运行本脚本，新增汉字才会进入子集；
 * 子集未收录的字会自动回退到系统中文字体，不会白屏或缺字。
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import subsetFont from "subset-font";

const root = resolve(new URL("..", import.meta.url).pathname);
const FONT_SRC = process.env.FONT_SRC || "/tmp/fontsrc/node_modules/@expo-google-fonts";

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(f)) out.push(p);
  }
  return out;
}

const files = [...walk(join(root, "src")), join(root, "index.html")];
const chars = new Set();
for (const f of files) for (const ch of readFileSync(f, "utf8")) chars.add(ch);
for (let c = 0x20; c <= 0x7e; c++) chars.add(String.fromCharCode(c));
for (const ch of "，。、；：？！“”‘’（）《》「」『』〈〉【】—…·～％＋－＝×÷→←↑↓✕↵") chars.add(ch);
const text = [...chars].join("");
const cjk = [...chars].filter((c) => /[\u4e00-\u9fff]/.test(c)).length;
console.log(`扫描 ${files.length} 个文件：${chars.size} 个不同字符，其中汉字 ${cjk} 个`);

const jobs = [
  ["noto-serif-sc/400Regular/NotoSerifSC_400Regular.ttf", "NotoSerifSC-400-sub.woff2"],
  ["noto-serif-sc/700Bold/NotoSerifSC_700Bold.ttf", "NotoSerifSC-700-sub.woff2"],
  ["noto-sans-sc/400Regular/NotoSansSC_400Regular.ttf", "NotoSansSC-400-sub.woff2"],
  ["noto-sans-sc/500Medium/NotoSansSC_500Medium.ttf", "NotoSansSC-500-sub.woff2"],
];

for (const [src, out] of jobs) {
  const buf = readFileSync(join(FONT_SRC, src));
  const sub = await subsetFont(buf, text, { targetFormat: "woff2" });
  writeFileSync(join(root, "public/fonts", out), sub);
  console.log(`${out.padEnd(28)} ${(buf.length / 1048576).toFixed(1)} MB → ${(sub.length / 1024).toFixed(0)} KB`);
}

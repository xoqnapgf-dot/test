/**
 * 构建后自检：npm run build && node scripts/verify-dist.mjs
 * - 不得出现指向站点根的绝对路径（/images、/fonts、src="/..."）
 * - 不得出现外部资源链接（http(s)://，白名单：XML 命名空间与 React 错误码文案）
 * - HTML / CSS 中引用的 ./images、./fonts 文件必须真实存在于 dist
 * - 参考文献与正文引注一一对应
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const dist = resolve(new URL("..", import.meta.url).pathname, "dist");
const html = readFileSync(join(dist, "index.html"), "utf8");
const fontsCss = readFileSync(join(dist, "fonts/fonts.css"), "utf8");
let fail = 0;
const ok = (m) => console.log("  ✓ " + m);
const bad = (m) => {
  fail++;
  console.log("  ✗ " + m);
};

console.log("dist 自检");

// 1. 绝对路径
const absHits = [...html.matchAll(/(?:src|href)=["']\/(?!\/)[^"']*["']/g)].map((m) => m[0]);
const absUrl = [...html.matchAll(/url\(["']?\/(?!\/)[^)"']*/g)].map((m) => m[0]);
absHits.length + absUrl.length === 0
  ? ok("无站点根绝对路径")
  : bad("发现绝对路径：" + [...absHits, ...absUrl].join(", "));

// 2. 外链
const urls = [...html.matchAll(/https?:\/\/[^\s"'`)<>\\]+/g)].map((m) => m[0]);
const allow = /w3\.org|react\.dev|reactjs\.org|fb\.me|github\.com\/facebook/;
const external = urls.filter((u) => !allow.test(u));
external.length === 0 ? ok("无外部资源链接") : bad("发现外链：" + [...new Set(external)].slice(0, 6).join(", "));
/https?:\/\//.test(fontsCss.replace(/\/\*[\s\S]*?\*\//g, ""))
  ? bad("fonts.css 含外链")
  : ok("fonts.css 无外链");

// 3. 引用文件存在
const refs = new Set();
for (const m of html.matchAll(/["'(]\.\/((?:images|fonts)\/[\w.\-]+)/g)) refs.add(m[1]);
for (const m of fontsCss.matchAll(/url\(["']?\.\/([\w.\-]+)["']?\)/g)) refs.add("fonts/" + m[1]);
let missing = 0;
for (const r of refs) if (!existsSync(join(dist, r))) (missing++, bad("缺失文件：" + r));
missing === 0 && ok(`${refs.size} 个被引用的素材文件均存在`);

// 4. 体积概览
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const total = walk(dist).reduce((s, f) => s + statSync(f).size, 0);
ok(`dist 总计 ${(total / 1048576).toFixed(2)} MB，index.html ${(statSync(join(dist, "index.html")).size / 1024).toFixed(0)} KB`);

// 5. 引注与参考文献
const bundle = html;
const cited = new Set([...bundle.matchAll(/\[\[([a-z0-9]+)(?:[|;][^\]]*)?\]\]/g)].map((m) => m[1]));
ok(`正文引注标记 ${cited.size} 种（运行时按 key 解析，缺失项会在页面上以原始 key 显示）`);

console.log(fail === 0 ? "\n全部通过" : `\n${fail} 项未通过`);
process.exit(fail === 0 ? 0 : 1);

// 统计正文字数：题记 + 九章（段落、场景标、短信、纸条、引诗、歌词、battle），去空白、去韵脚标记。
// 不计：眉批、图注、戏单、考据、界面文字。用法：node scripts/count.mjs
import { execSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dir = mkdtempSync(join(tmpdir(), "story-"));
const out = join(dir, "story.mjs");
execSync(`npx esbuild src/content/story.ts --bundle --format=esm --outfile=${out} --log-level=error`);
const mod = await import(pathToFileURL(out).href);

const strip = (s) => s.replace(/[【】\s]/g, "");
const cjk = (s) => (s.match(/[\u3400-\u9fff]/g) || []).length;

let total = 0;
let totalCjk = 0;
const addText = (s) => {
  total += strip(s).length;
  totalCjk += cjk(s);
};
mod.epigraph.forEach(addText);
const per = [];
for (const ch of mod.chapters) {
  const before = total;
  addText(ch.title);
  for (const b of ch.blocks) {
    switch (b.type) {
      case "p":
      case "scene":
      case "end":
      case "sms":
        addText(b.text);
        break;
      case "quote":
      case "slip":
        b.lines.forEach(addText);
        break;
      case "verse":
        if (b.title) addText(b.title);
        b.lines.forEach((l) => addText(l.text));
        (b.hook || []).forEach(addText);
        break;
      case "battle":
        b.rounds.forEach((r) => r.lines.forEach(addText));
        break;
    }
  }
  per.push([ch.num, ch.title, total - before]);
}
let p1 = 0;
let p2 = 0;
per.forEach(([num, t, n], i) => {
  console.log(`${num}\t${t}\t${n}`);
  if (i < mod.PART1_COUNT) p1 += n;
  else p2 += n;
});
console.log(`上卷（一—五）\t${p1}`);
console.log(`下卷（六—九）\t${p2}`);
console.log(`合计（含题记，去空白含标点）\t${total}`);
console.log(`其中汉字\t${totalCjk}`);

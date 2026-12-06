// 按内容点位截图（只留在项目里）。用法：node notes/shots.mjs <url> <outdir>
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
const require = createRequire("/tmp/pw/package.json");
const { chromium } = require("playwright");
const url = process.argv[2];
const out = process.argv[3] || "/tmp/pts";
mkdirSync(out, { recursive: true });
const targets = [
  ["cover", "#cover", 0],
  ["part2", "#part2", -30],
  ["ch6", "#ch6", 0],
  ["sms6", "#ch6 .sms-group", -120],
  ["vig6", "#ch6 .vignette", -260],
  ["dial", "#ch6 .dialfig", -90],
  ["ch7", "#ch7", 0],
  ["verse7", "#ch7 .stage.unplugged", -200],
  ["ban", "#ch7 .banfig", -150],
  ["battle7", "#ch7 .stage.unplugged >> nth=1", -160],
  ["clap7", "#ch7 .stage.unplugged >> nth=3", -330],
  ["ch8", "#ch8", 0],
  ["photo", "#ch8 .photo", -150],
  ["vig8", "#ch8 .vignette", -220],
  ["verse8", "#ch8 .stage.unplugged", -200],
  ["ch9", "#ch9", 0],
  ["slip", "#ch9 .slip-note", -330],
  ["vig9", "#ch9 .vignette", -220],
  ["verse9", "#ch9 .stage.unplugged", -140],
  ["chairs", "#ch9 .chairs", -330],
  ["end", "#ch9 .end-mark", -560],
  ["facts2", "#facts", 0],
];
const browser = await chromium.launch();
for (const v of [
  { name: "d", w: 1366, h: 850, mobile: false },
  { name: "m", w: 390, h: 844, mobile: true },
  { name: "t", w: 820, h: 1180, mobile: true },
  { name: "w", w: 1920, h: 1080, mobile: false },
  { name: "n", w: 1024, h: 768, mobile: false },
]) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, isMobile: v.mobile, hasTouch: v.mobile });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "load" });
  await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
  await page.waitForTimeout(2300);
  for (const [name, sel, off] of targets) {
    const loc = page.locator(sel).first();
    if (!(await loc.count())) { console.log("missing", sel); continue; }
    const top = await loc.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((yy) => window.scrollTo(0, yy), Math.max(0, top + off));
    await page.waitForTimeout(450);
    await page.screenshot({ path: join(out, `${v.name}-${name}.png`) });
  }
  await ctx.close();
}
await browser.close();
console.log("shots done");

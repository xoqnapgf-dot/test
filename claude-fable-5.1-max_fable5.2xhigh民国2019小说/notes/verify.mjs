// 自查脚本（只留在项目里）。用法：node notes/verify.mjs <url> <outdir>
// 需要 playwright（安装在 /tmp/pw）。
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
const require = createRequire("/tmp/pw/package.json");
const { chromium } = require("playwright");

const url = process.argv[2];
const out = process.argv[3] || "/tmp/shots";
mkdirSync(out, { recursive: true });

const widths = [
  { name: "mobile", w: 390, h: 844, mobile: true },
  { name: "tablet", w: 820, h: 1180, mobile: true },
  { name: "desktop", w: 1366, h: 850, mobile: false },
  { name: "wide", w: 1920, h: 1080, mobile: false },
];

const browser = await chromium.launch();
for (const v of widths) {
  const ctx = await browser.newContext({
    viewport: { width: v.w, height: v.h },
    deviceScaleFactor: 1,
    isMobile: v.mobile,
    hasTouch: v.mobile,
  });
  const page = await ctx.newPage();
  const errors = [];
  const failed = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text().slice(0, 200)}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 200)}`));
  page.on("requestfailed", (r) => failed.push(`${r.url().slice(0, 120)} ${r.failure()?.errorText}`));
  page.on("response", (r) => {
    if (r.status() >= 400) failed.push(`${r.status()} ${r.url().slice(0, 120)}`);
  });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(600);
  await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
  // 滚一遍触发懒加载与显形
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += v.h * 0.8) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);

  const report = await page.evaluate(() => {
    const de = document.documentElement;
    const hscroll = de.scrollWidth > de.clientWidth + 1 || document.body.scrollWidth > de.clientWidth + 1;
    // 找出横向溢出的元素
    const over = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.right > de.clientWidth + 1 && r.width > 0 && getComputedStyle(el).position !== "fixed") {
        over.push(`${el.tagName.toLowerCase()}.${(el.className && el.className.toString().split(" ")[0]) || ""} right=${Math.round(r.right)}`);
        if (over.length > 8) break;
      }
    }
    // 最小字号（可见文本）
    const small = new Map();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      if (el.closest(".sr-only")) continue;
      const fs = parseFloat(cs.fontSize);
      if (fs < 12) small.set(`${el.tagName.toLowerCase()}.${el.className} ${fs}px`, (small.get(el.className) || 0) + 1);
    }
    const fonts = ["DX-Serif", "DX-Fang", "DX-Hei"].map((f) => `${f}:${document.fonts.check(`16px "${f}"`, "地下五十米")}`);
    const imgs = [...document.images].map((i) => `${i.getAttribute("src")} ${i.naturalWidth}x${i.naturalHeight} ${i.complete ? "ok" : "pending"}`);
    const hidden = [...document.querySelectorAll(".reveal")].filter((e) => getComputedStyle(e).opacity === "0").length;
    return {
      hscroll,
      scrollWidth: de.scrollWidth,
      clientWidth: de.clientWidth,
      over,
      small: [...small.keys()],
      fonts,
      imgs,
      hiddenReveal: hidden,
      height: de.scrollHeight,
    };
  });
  console.log(`\n=== ${v.name} ${v.w}x${v.h} ===`);
  console.log(JSON.stringify(report, null, 1));
  console.log("console:", errors.length ? errors : "none");
  console.log("failed requests:", failed.length ? failed : "none");

  await page.screenshot({ path: join(out, `${v.name}-full.png`), fullPage: true });
  // 分屏截图
  const shots = Math.ceil(report.height / v.h);
  for (let i = 0; i < shots; i++) {
    await page.evaluate((yy) => window.scrollTo(0, yy), i * v.h);
    await page.waitForTimeout(120);
    await page.screenshot({ path: join(out, `${v.name}-${String(i).padStart(2, "0")}.png`) });
  }
  await ctx.close();
}
await browser.close();
console.log("done");

import puppeteer from "puppeteer";
import fs from "node:fs";
const browser = await puppeteer.launch({
  headless: "new", protocolTimeout: 300000,
  args: ["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 900, height: 560, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
await page.goto("http://127.0.0.1:4280/?quality=fast&debug=1&pause=1&seek=75&chrome=0", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise((r) => setTimeout(r, 24000));
await page.evaluate(() => {
  window.__tidal?.setParams({ playing: false, sectionAxis: "x", sectionPos: 0.95 });
});
await new Promise((r) => setTimeout(r, 6000));
console.log(JSON.stringify(await page.evaluate(() => window.__clipInfo?.())));
fs.writeFileSync("tools/shots/clip-extreme.png", await page.screenshot({ type: "png", timeout: 240000 }));
console.log("done");
await browser.close();

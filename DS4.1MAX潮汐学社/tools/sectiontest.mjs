import puppeteer from "puppeteer";
import fs from "node:fs";
const browser = await puppeteer.launch({
  headless: "new", protocolTimeout: 300000,
  args: ["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 900, height: 560, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
await page.goto("http://127.0.0.1:4280/?quality=fast&debug=1&pause=1&seek=63&chrome=0", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise((r) => setTimeout(r, 25000));
// auto-section at t=63 should remove everything west of x≈-2.6
await page.evaluate(() => { window.__tidal?.setParams({ playing: false }); window.__tidal?.seek(63); });
await new Promise((r) => setTimeout(r, 7000));
fs.writeFileSync("tools/shots/sec-auto.png", await page.screenshot({ type: "png", timeout: 240000 }));
console.log("auto section shot");
// manual X section for comparison
await page.evaluate(() => { window.__tidal?.setParams({ sectionAxis: "x", sectionPos: 0 }); });
await new Promise((r) => setTimeout(r, 6000));
fs.writeFileSync("tools/shots/sec-manual.png", await page.screenshot({ type: "png", timeout: 240000 }));
console.log("manual section shot");
await browser.close();

import puppeteer from "puppeteer";
import fs from "node:fs";
const browser = await puppeteer.launch({
  headless: "new", protocolTimeout: 300000,
  args: ["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
const errs = [];
page.on("pageerror", (e) => errs.push("PAGEERROR " + e.message));
page.on("console", (m) => { if (m.type() === "error") errs.push("ERR " + m.text().slice(0, 160)); });
// full UI visible this time — verify HUD layout over the night scene
await page.goto("http://127.0.0.1:4280/?quality=high&debug=1&pause=1&seek=100&adapt=0", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise((r) => setTimeout(r, 30000));
await page.evaluate(() => { window.__tidal?.setParams({ playing: false }); window.__tidal?.seek(100); });
await new Promise((r) => setTimeout(r, 9000));
fs.writeFileSync("tools/shots/final-ui-night.png", await page.screenshot({ type: "png", timeout: 240000 }));
console.log("ui night shot, errors:", errs.slice(0, 5).join(" | ") || "none");
await browser.close();

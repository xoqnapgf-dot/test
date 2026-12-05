import puppeteer from "puppeteer";
import fs from "node:fs";
fs.mkdirSync("tools/shots", { recursive: true });
const browser = await puppeteer.launch({
  headless: "new", protocolTimeout: 300000,
  args: ["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1024, height: 640, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
page.on("console", (m) => { if (m.type() === "error") console.log("ERR", m.text().slice(0, 180)); });
await page.goto("http://127.0.0.1:4280/?quality=balanced&debug=1&pause=1&seek=70&chrome=0&adapt=0", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise((r) => setTimeout(r, 26000));
for (const t of [70, 100, 22]) {
  await page.evaluate((tt) => { window.__tidal?.setParams({ playing: false }); window.__tidal?.seek(tt); }, t);
  await new Promise((r) => setTimeout(r, 8000));
  fs.writeFileSync(`tools/shots/vis-${t}.png`, await page.screenshot({ type: "png", timeout: 240000 }));
  console.log("shot", t);
}
console.log("done");
await browser.close();

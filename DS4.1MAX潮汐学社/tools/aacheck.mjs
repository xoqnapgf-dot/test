import puppeteer from "puppeteer";
import fs from "node:fs";
fs.mkdirSync("tools/shots", { recursive: true });
const browser = await puppeteer.launch({
  headless: "new", protocolTimeout: 300000,
  args: ["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1024, height: 640, deviceScaleFactor: 1 });
const errs = [];
page.on("pageerror", (e) => errs.push("PAGEERROR " + e.message));
page.on("console", (m) => { if (m.type() === "error") errs.push("ERR " + m.text().slice(0, 160)); });
await page.goto("http://127.0.0.1:4280/?quality=high&debug=1&pause=1&seek=70&chrome=0&adapt=0", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise((r) => setTimeout(r, 28000));
for (const t of [70, 100]) {
  await page.evaluate((tt) => { window.__tidal?.setParams({ playing: false }); window.__tidal?.seek(tt); }, t);
  await new Promise((r) => setTimeout(r, 9000));
  fs.writeFileSync(`tools/shots/aa-${t}.png`, await page.screenshot({ type: "png", timeout: 240000 }));
  console.log("shot", t);
}
console.log("errors:", errs.slice(0, 5).join(" | ") || "none");
await browser.close();

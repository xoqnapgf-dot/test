import puppeteer from "puppeteer";
import fs from "node:fs";
fs.mkdirSync("tools/shots", { recursive: true });
const browser = await puppeteer.launch({
  headless: "new",
  protocolTimeout: 300000,
  args: ["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 900, height: 560, deviceScaleFactor: 1 });
const errs = [];
page.on("pageerror", (e) => errs.push("PAGEERROR " + e.message));
page.on("console", (m) => { if (m.type() === "error") errs.push("ERR " + m.text().slice(0, 180)); });

await page.goto("http://127.0.0.1:4280/?quality=fast&debug=1&pause=1&seek=22&chrome=0", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise((r) => setTimeout(r, 26000));

const moments = [22, 46, 63, 80, 100];
for (const t of moments) {
  await page.evaluate((tt) => { window.__tidal?.setParams({ playing: false }); window.__tidal?.seek(tt); }, t);
  await new Promise((r) => setTimeout(r, 7000));
  const a = await page.screenshot({ type: "png", timeout: 240000, captureBeyondViewport: false });
  fs.writeFileSync(`tools/shots/fl-${t}a.png`, a);
  // elapsed keeps animating water/rays/drift while paused — second shot catches flicker
  await new Promise((r) => setTimeout(r, 2500));
  const b = await page.screenshot({ type: "png", timeout: 240000, captureBeyondViewport: false });
  fs.writeFileSync(`tools/shots/fl-${t}b.png`, b);
  console.log("pair", t);
}
console.log("errors:", errs.slice(0, 6).join(" | ") || "none");
await browser.close();

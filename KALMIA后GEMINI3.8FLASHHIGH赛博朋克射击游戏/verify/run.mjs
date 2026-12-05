import { chromium } from "playwright";
import { mkdirSync } from "fs";
import path from "path";

mkdirSync("verify/shots", { recursive: true });
const url = "file://" + path.resolve("dist/index.html");
const errors = [];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

await page.goto(url);
await page.waitForTimeout(1500);
await page.screenshot({ path: "verify/shots/01-menu.png" });

// start
await page.click("text=JACK IN");
await page.waitForTimeout(2600);
await page.screenshot({ path: "verify/shots/02-wave-banner.png" });

// play: move + aim + fire
await page.mouse.move(1050, 350);
await page.keyboard.down("d");
await page.mouse.down();
await page.waitForTimeout(1200);
await page.keyboard.up("d");
await page.keyboard.down("a");
await page.mouse.move(400, 500);
await page.waitForTimeout(1200);
await page.keyboard.up("a");
await page.keyboard.press("Space");
await page.waitForTimeout(700);
await page.screenshot({ path: "verify/shots/03-gameplay.png" });
await page.mouse.up();

// stats sanity
const mid = await page.evaluate(() => {
  const e = window.__NR;
  return { state: e.state, wave: e.wave, kills: e.kills, score: e.score, eddies: e.eddies };
});
console.log("MIDGAME:", JSON.stringify(mid));

// force wave clear → shop
await page.evaluate(() => {
  const e = window.__NR;
  e.eddies = 1200;
  [...e.enemies].forEach((en) => e.killEnemy(en));
  e.spawnQueue = []; e.warnings = [];
});
await page.waitForTimeout(2200);
await page.screenshot({ path: "verify/shots/04-shop.png" });
const shopState = await page.evaluate(() => window.__NR.state);
console.log("SHOP STATE:", shopState);

// buy first affordable card
const cards = page.locator("button", { hasText: "INSTALL" });
await page.locator("text=NANO-REPAIR").click().catch(() => {});
const firstCard = page.locator("div.grid > button").first();
await firstCard.click().catch(() => {});
await page.waitForTimeout(400);
await page.screenshot({ path: "verify/shots/05-shop-after-buy.png" });

// deploy
await page.click("text=DEPLOY");
await page.waitForTimeout(2000);
await page.screenshot({ path: "verify/shots/06-wave2.png" });

// pause
await page.keyboard.press("Escape");
await page.waitForTimeout(400);
await page.screenshot({ path: "verify/shots/07-pause.png" });
await page.keyboard.press("Escape");
await page.waitForTimeout(300);

// boss preview (wave 5)
await page.evaluate(() => {
  const e = window.__NR;
  [...e.enemies].forEach((en) => e.killEnemy(en));
  e.spawnQueue = []; e.warnings = [];
  e.state = "playing";
  e.startWave(5);
});
await page.waitForTimeout(3500);
await page.screenshot({ path: "verify/shots/08-boss.png" });

// game over
await page.evaluate(() => { const e = window.__NR; e.hp = 0; e.die(); });
await page.waitForTimeout(900);
await page.screenshot({ path: "verify/shots/09-gameover.png" });

// restart via Enter
await page.keyboard.press("Enter");
await page.waitForTimeout(1200);
const restart = await page.evaluate(() => ({ state: window.__NR.state, wave: window.__NR.wave, hp: window.__NR.hp }));
console.log("RESTART:", JSON.stringify(restart));

// small viewport
await page.setViewportSize({ width: 820, height: 600 });
await page.waitForTimeout(800);
await page.screenshot({ path: "verify/shots/10-small.png" });

// mobile viewport menu
await page.evaluate(() => window.__NR.toMenu());
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(800);
await page.screenshot({ path: "verify/shots/11-mobile-menu.png" });

console.log("ERRORS:", errors.length ? errors.join("\n") : "none");
await browser.close();
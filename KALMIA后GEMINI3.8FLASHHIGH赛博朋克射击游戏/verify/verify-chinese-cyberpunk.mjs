import { chromium } from "playwright";
import { mkdirSync } from "fs";
import path from "path";

mkdirSync("verify/shots", { recursive: true });
const url = "file://" + path.resolve("dist/index.html");
const errors = [];

const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

await page.goto(url);
await page.waitForTimeout(1000);

// 1. Initial Chinese Menu
await page.screenshot({ path: "verify/shots/zh-01-menu.png" });
const initialLang = await page.evaluate(() => window.__NR.lang);
console.log("INITIAL LANG:", initialLang);

// 2. Test Language Toggle to English
await page.click("button:has-text('ENGLISH MODE')");
await page.waitForTimeout(400);
await page.screenshot({ path: "verify/shots/en-01-menu.png" });
const enLang = await page.evaluate(() => window.__NR.lang);
console.log("TOGGLED LANG:", enLang);

// Toggle back to Chinese
await page.click("button:has-text('中文模式')");
await page.waitForTimeout(400);

// 3. Start Game
await page.click("button:has-text('接入神谕')");
await page.waitForTimeout(2500);
await page.screenshot({ path: "verify/shots/zh-02-wave-banner.png" });

// 4. Test Weapon Switching (1 -> 2 -> 3)
await page.keyboard.press("2"); // Shotgun
await page.waitForTimeout(300);
await page.mouse.move(1000, 450);
await page.mouse.down();
await page.waitForTimeout(500);
await page.mouse.up();

await page.keyboard.press("3"); // Railgun
await page.waitForTimeout(300);
await page.mouse.down();
await page.waitForTimeout(500);
await page.mouse.up();

// 5. Test Sandevistan [E]
await page.keyboard.press("e");
await page.waitForTimeout(600);
await page.screenshot({ path: "verify/shots/zh-03-sande-active.png" });
const isSande = await page.evaluate(() => window.__NR.sandeActive);
console.log("SANDEVISTAN ACTIVE:", isSande);

// 6. Test Quickhack EMP [Q]
await page.keyboard.press("q");
await page.waitForTimeout(400);

// 7. Test Dash [Space]
await page.keyboard.press("Space");
await page.waitForTimeout(300);

// 8. Wipe wave -> Shop
await page.evaluate(() => {
  const e = window.__NR;
  e.eddies = 1500;
  [...e.enemies].forEach((en) => e.killEnemy(en));
  e.spawnQueue = []; e.warnings = [];
});
await page.waitForTimeout(2200);
await page.screenshot({ path: "verify/shots/zh-04-shop.png" });
console.log("SHOP STATE:", await page.evaluate(() => window.__NR.state));

// Buy second heart or first item
const firstCard = page.locator("div.grid > button").first();
await firstCard.click().catch(() => {});
await page.click("button:has-text('纳米修复')").catch(() => {});
await page.waitForTimeout(400);

// Deploy Wave 2
await page.click("button:has-text('重返街头')");
await page.waitForTimeout(1500);

// 9. Jump to Wave 5 (Boss Fight)
await page.evaluate(() => {
  const e = window.__NR;
  [...e.enemies].forEach((en) => e.killEnemy(en));
  e.spawnQueue = []; e.warnings = [];
  e.state = "playing";
  e.startWave(5);
});
await page.waitForTimeout(3000);
await page.screenshot({ path: "verify/shots/zh-05-boss.png" });

// 10. Test Second Heart Revival
await page.evaluate(() => {
  const e = window.__NR;
  e.stats.hasSecondHeart = true;
  e.stats.secondHeartUsed = false;
  e.damagePlayer(999);
});
await page.waitForTimeout(600);
const afterRevive = await page.evaluate(() => ({
  hp: window.__NR.hp,
  heartUsed: window.__NR.stats.secondHeartUsed,
  state: window.__NR.state
}));
console.log("SECOND HEART REVIVE:", JSON.stringify(afterRevive));

// 11. Trigger Fatal Game Over
await page.evaluate(() => {
  const e = window.__NR;
  e.stats.secondHeartUsed = true;
  e.die();
});
await page.waitForTimeout(800);
await page.screenshot({ path: "verify/shots/zh-06-gameover.png" });

// 12. Mobile Viewport Check
await page.evaluate(() => window.__NR.toMenu());
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(700);
await page.screenshot({ path: "verify/shots/zh-07-mobile.png" });

console.log("ERRORS:", errors.length ? errors.join("\n") : "none");
await browser.close();
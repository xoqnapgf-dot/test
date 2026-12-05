import { chromium } from "playwright";
import path from "path";

const url = "file://" + path.resolve("dist/index.html");
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(url);
await page.waitForTimeout(800);
await page.click("text=JACK IN");
await page.waitForTimeout(3000);

// aimbot: track nearest enemy with the real mouse and hold fire
await page.mouse.move(720, 450);
await page.mouse.down();
for (let i = 0; i < 90; i++) {
  const t = await page.evaluate(() => {
    const e = window.__NR;
    if (e.state !== "playing" || !e.enemies.length) return null;
    let best = null, bd = 1e12;
    for (const en of e.enemies) {
      const d = (en.x - e.px) ** 2 + (en.y - e.py) ** 2;
      if (d < bd) { bd = d; best = en; }
    }
    return best ? { x: best.x, y: best.y } : null;
  });
  if (t) await page.mouse.move(t.x, t.y);
  // dodge occasionally
  if (i % 18 === 9) await page.keyboard.press("Space");
  await page.waitForTimeout(110);
}
await page.mouse.up();

const r = await page.evaluate(() => {
  const e = window.__NR;
  return {
    state: e.state, wave: e.wave, kills: e.kills, score: e.score,
    eddies: e.eddies, hp: Math.round(e.hp), combo: e.combo,
    enemies: e.enemies.length, bullets: e.bullets.length,
  };
});
console.log("COMBAT:", JSON.stringify(r));
await page.screenshot({ path: "verify/shots/12-combat.png" });
console.log("ERRORS:", errors.length ? errors.join("\n") : "none");
await browser.close();
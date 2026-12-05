import { chromium } from "playwright";
import path from "path";

const url = "file://" + path.resolve("dist/index.html");
const errors = [];
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(url);
await page.waitForTimeout(600);
await page.click("button:has-text('接入神谕')");
await page.waitForTimeout(1500);

// Audio data check with Sandevistan & all weapons firing
const audioStats = await page.evaluate(async () => {
  const a = window.__NRaudio;
  if (!a.ctx) return { error: "no ctx" };
  if (a.ctx.state === "suspended") await a.ctx.resume();
  const an = a.ctx.createAnalyser();
  an.fftSize = 2048;
  a.master.connect(an);
  const buf = new Float32Array(an.fftSize);
  let peak = 0, sumSq = 0, n = 0, clipped = 0;
  const t0 = performance.now();

  // fire weapon sounds, Sandevistan, EMP while measuring
  a.setSandevistan(true);
  const iv = setInterval(() => {
    a.shootSmg();
    a.shootShotgun();
    a.shootRailgun();
    a.quickhack();
    a.hit();
  }, 200);

  await new Promise((res) => {
    const sample = () => {
      an.getFloatTimeDomainData(buf);
      for (let i = 0; i < buf.length; i++) {
        const v = Math.abs(buf[i]);
        if (v > peak) peak = v;
        if (v >= 0.999) clipped++;
        sumSq += buf[i] * buf[i]; n++;
      }
      if (performance.now() - t0 < 2500) requestAnimationFrame(sample);
      else res();
    };
    sample();
  });
  clearInterval(iv);
  a.setSandevistan(false);
  a.master.disconnect(an);
  return {
    ctxState: a.ctx.state,
    peak: +peak.toFixed(3),
    rms: +Math.sqrt(sumSq / n).toFixed(4),
    clippedSamples: clipped,
    sampleRate: a.ctx.sampleRate,
  };
});
console.log("AUDIO STATS:", JSON.stringify(audioStats));

// Check FPS under high enemy load
await page.evaluate(() => {
  const e = window.__NR;
  e.startWave(9);
  e.spawnT = 0;
  e.setWeapon("shotgun");
});
await page.mouse.move(900, 300);
await page.mouse.down();
const fps = await page.evaluate(async () => {
  let frames = 0;
  const t0 = performance.now();
  await new Promise((res) => {
    const count = () => {
      frames++;
      if (performance.now() - t0 < 3000) requestAnimationFrame(count);
      else res();
    };
    requestAnimationFrame(count);
  });
  const e = window.__NR;
  return {
    fps: +(frames / 3).toFixed(1),
    enemies: e.enemies.length,
    bullets: e.bullets.length,
    particles: e.particles.length,
  };
});
await page.mouse.up();
console.log("PERF STATS:", JSON.stringify(fps));

console.log("ERRORS:", errors.length ? errors.join("\n") : "none");
await browser.close();
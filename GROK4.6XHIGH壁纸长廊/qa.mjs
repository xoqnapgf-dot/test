import pkg from "playwright";
const { chromium } = pkg;

const shots = process.argv[2] ?? "all";

const browser = await chromium.launch({
  headless: true,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"],
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 750 },
  deviceScaleFactor: 1,
});
page.setDefaultTimeout(180000);
page.on("console", (m) => {
  const t = m.text();
  if (/error|Error|WARN|warn/.test(t)) console.log("BROWSER:", t.slice(0, 400));
});
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message.slice(0, 400)));

await page.goto("http://127.0.0.1:4173/", { waitUntil: "load", timeout: 60000 });

const btn = page.getByRole("button", { name: /进入长廊/ });
await btn.waitFor({ timeout: 180000 });
await page.screenshot({ path: "shots/00-ready.png", timeout: 180000 });
// 软件渲染很慢：降低分辨率负载，只为抓图
await page.evaluate(() => {
  const e = window.__AETHERIUM;
  e.renderer.setPixelRatio(0.6);
  e.composer.setSize(window.innerWidth, window.innerHeight);
});
await btn.click();

await page.waitForTimeout(1500);
await page.screenshot({ path: "shots/01-intro-a.png" });
await page.waitForTimeout(2000);
await page.screenshot({ path: "shots/02-intro-b.png" });

// 必须等开场运镜真正结束，否则 gsap 仍在写 camera，摆位会被覆盖
await page.waitForFunction(() => window.__AETHERIUM?.player?.enabled === true, null, { timeout: 180000 });
await page.waitForTimeout(600);
await page.screenshot({ path: "shots/03-explore.png" });

const place = async (x, z, yaw, pitch = -0.02) => {
  await page.evaluate(
    ([x, z, yaw, pitch]) => {
      const e = window.__AETHERIUM;
      e.killCamTweens();
      e.cinematic = false;
      e.player.enabled = true;
      e.player.position.set(x, 1.64, z);
      e.player.targetYaw = e.player.yaw = yaw;
      e.player.targetPitch = e.player.pitch = pitch;
      e.player.bobX = e.player.bobY = e.player.roll = 0;
    },
    [x, z, yaw, pitch],
  );
  await page.waitForTimeout(900);
};

// 站在第一组画之间，正对左侧画
await place(1.2, 9.6, Math.PI / 2);
await page.screenshot({ path: "shots/04-left-painting.png" });

await place(-1.2, 16.8, -Math.PI / 2);
await page.screenshot({ path: "shots/05-right-painting.png" });

// 顺廊看，检查柱子是否遮挡
await place(0, 6.0, 0);
await page.screenshot({ path: "shots/06-down-hall.png" });
await place(0, 28.0, Math.PI);
await page.screenshot({ path: "shots/07-back-hall.png" });

if (shots === "all") {
  const ids = ["ocean", "cyberpunk", "sakura", "hearth", "aurora", "nebula", "koi", "rain", "forest", "temple"];
  for (const id of ids) {
    await page.evaluate((id) => {
      const e = window.__AETHERIUM;
      e.wallpapers.fullscreen = id;
      e.wallpapers.restoreAfterFullscreen();
      e.wallpapers.fullscreen = id;
    }, id);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `shots/wp-${id}.png` });
  }
  await page.evaluate(() => {
    const e = window.__AETHERIUM;
    e.wallpapers.fullscreen = null;
    e.wallpapers.restoreAfterFullscreen();
  });
}

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(700);
await page.screenshot({ path: "shots/08-mobile.png" });

await browser.close();
console.log("done");

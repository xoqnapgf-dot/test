import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 900, height: 560 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(180000);
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message.slice(0, 400)));

await page.goto("http://127.0.0.1:4173/", { waitUntil: "load" });
await page.getByRole("button", { name: /进入长廊/ }).waitFor({ timeout: 180000 });
await page.evaluate(() => window.__AETHERIUM.renderer.setPixelRatio(0.5));
await page.getByRole("button", { name: /进入长廊/ }).click({ timeout: 180000 });

for (const wait of [2000, 3000, 4000]) {
  await page.waitForTimeout(wait);
  const s = await page.evaluate(() => {
    const e = window.__AETHERIUM;
    return {
      cinematic: e.cinematic,
      playerEnabled: e.player.enabled,
      cam: [+e.camera.position.x.toFixed(2), +e.camera.position.y.toFixed(2), +e.camera.position.z.toFixed(2)],
      rotY: +e.camera.rotation.y.toFixed(2),
      fov: +e.camera.fov.toFixed(1),
    };
  });
  console.log("state", JSON.stringify(s));
}

const probe = await page.evaluate(() => {
  const e = window.__AETHERIUM;
  e.cinematic = false;
  e.player.enabled = true;
  e.player.position.set(1.2, 1.64, 9.6);
  e.player.targetYaw = e.player.yaw = Math.PI / 2;
  e.player.targetPitch = e.player.pitch = 0.03;
  const it = e.wallpapers.items[0];
  it.mesh.updateMatrixWorld(true);
  const m = it.mesh.matrixWorld.elements;
  const n = [m[8], m[9], m[10]];
  return {
    meshNormal: n.map((v) => +v.toFixed(2)),
    meshScale: it.mesh.scale.toArray(),
    matType: it.mesh.material.type,
    frustumCulled: it.mesh.frustumCulled,
    renderOrder: it.mesh.renderOrder,
  };
});
console.log("probe", JSON.stringify(probe));

await page.waitForTimeout(2500);
const after = await page.evaluate(() => {
  const e = window.__AETHERIUM;
  return {
    cam: [+e.camera.position.x.toFixed(2), +e.camera.position.y.toFixed(2), +e.camera.position.z.toFixed(2)],
    rotY: +e.camera.rotation.y.toFixed(2),
    phaseTriangles: e.renderer.info.render.triangles,
  };
});
console.log("after", JSON.stringify(after));
await page.screenshot({ path: "shots/diag-face-painting.png", timeout: 180000 });

await browser.close();

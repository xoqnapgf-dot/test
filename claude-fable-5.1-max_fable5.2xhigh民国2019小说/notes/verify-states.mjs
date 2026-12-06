// 状态自查：目录面板、hash 直达、中段刷新、iframe 嵌入、节拍电平。用法：node notes/verify-states.mjs <fileUrl> <outdir>
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const require = createRequire("/tmp/pw/package.json");
const { chromium } = require("playwright");

const url = process.argv[2];
const out = process.argv[3] || "/tmp/states";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

async function fresh(w, h, mobile) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  return { ctx, page, errs };
}

// 1. 目录面板（手机 / 桌面）
for (const [name, w, h, mobile] of [
  ["mobile", 390, 844, true],
  ["desktop", 1366, 850, false],
]) {
  const { ctx, page, errs } = await fresh(w, h, mobile);
  await page.goto(url, { waitUntil: "load" });
  await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
  await page.evaluate(() => window.scrollTo(0, 9000));
  await page.waitForTimeout(400);
  await page.click(".keypad-fab");
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(out, `keypad-${name}.png`) });
  const cur = await page.evaluate(() => document.querySelector(".key.current .k-title")?.textContent);
  console.log(`[${name}] keypad open; current key = ${cur}`);
  // 键位是否排成 U：左列自上而下 入口、一…五；右列自上而下 出口、九…六、下卷
  const layout = await page.evaluate(() => {
    const keys = [...document.querySelectorAll(".key")].map((k) => ({ t: k.querySelector(".k-num").textContent, r: k.getBoundingClientRect() }));
    const midX = (Math.min(...keys.map((k) => k.r.left)) + Math.max(...keys.map((k) => k.r.right))) / 2;
    const col = (left) => keys.filter((k) => (k.r.left < midX - 10) === left).sort((a, b) => a.r.top - b.r.top).map((k) => k.t).join("");
    const clipped = [...document.querySelectorAll(".key .k-title")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent);
    const kp = document.querySelector(".keypad").getBoundingClientRect();
    return { left: col(true), right: col(false), clipped, kpTop: Math.round(kp.top), kpBottom: Math.round(kp.bottom), vh: innerHeight };
  });
  console.log(`[${name}] keypad columns:`, JSON.stringify(layout));
  // 点第八章
  await page.click(".key:has-text('铺盖卷')");
  await page.waitForTimeout(900);
  const top = await page.evaluate(() => document.getElementById("ch8").getBoundingClientRect().top);
  console.log(`[${name}] after key press, ch8 top = ${Math.round(top)}px; panel open = ${await page.$(".keypad") ? "yes" : "no"}`);
  // Esc 关闭
  await page.click(".keypad-fab");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  console.log(`[${name}] after Esc, panel open = ${(await page.$(".keypad")) ? "yes" : "no"}; errors = ${errs.length}`);
  await ctx.close();
}

// 2. hash 直达 + 中段刷新
{
  const { ctx, page, errs } = await fresh(1366, 850, false);
  await page.goto(url + "#ch7", { waitUntil: "load" });
  await page.waitForTimeout(900);
  const top = await page.evaluate(() => document.getElementById("ch7").getBoundingClientRect().top);
  const hidden = await page.evaluate(() => [...document.querySelectorAll(".reveal")].filter((e) => getComputedStyle(e).opacity === "0").length);
  console.log(`[hash #ch7] ch7 top = ${Math.round(top)}px; hidden reveals in view check after 0.9s = ${hidden}`);
  await page.screenshot({ path: join(out, "hash-ch7.png") });
  // 标尺：电话亭在 U 形井里的位置（下行在左井、井底横移、上行在右井）
  await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
  for (const [id, frac] of [["ch2", 0.5], ["ch5", 0.5], ["part2", 0.4], ["ch6", 0.5], ["ch9", 0.9]]) {
    await page.evaluate(([i, f]) => { const el = document.getElementById(i); const r = el.getBoundingClientRect(); window.scrollTo(0, r.top + scrollY + r.height * f - innerHeight * 0.32); }, [id, frac]);
    await page.waitForTimeout(250);
    const st = await page.evaluate(() => { const c = document.querySelector(".urail-cab"); const b = document.querySelector(".urail-box").getBoundingClientRect(); const r = c.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2 - b.left), yPct: Math.round(((r.top + r.height / 2 - b.top) / b.height) * 100), read: document.querySelector(".urail-read").textContent, cur: document.querySelector(".urail-stop.current .lab")?.textContent }; });
    console.log(`[rail] at ${id}+${frac}:`, JSON.stringify(st));
    if (id === "part2") await page.screenshot({ path: join(out, "part2-desktop.png") });
  }
  await page.evaluate(() => window.scrollTo(0, 14000));
  await page.waitForTimeout(400);
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(2200);
  const y = await page.evaluate(() => window.scrollY);
  const hidden2 = await page.evaluate(() => [...document.querySelectorAll(".reveal")].filter((e) => getComputedStyle(e).opacity === "0").length);
  const visibleText = await page.evaluate(() => {
    const vh = innerHeight;
    let n = 0;
    for (const p of document.querySelectorAll(".prose p")) {
      const r = p.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh && getComputedStyle(p).opacity !== "0") n++;
    }
    return n;
  });
  console.log(`[mid reload] scrollY = ${y}; hidden reveals = ${hidden2}; visible paragraphs in viewport = ${visibleText}`);
  await page.screenshot({ path: join(out, "mid-reload.png") });
  // 直接跳到页尾
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(out, "page-end.png") });
  const depth = await page.evaluate(() => document.querySelector(".keypad-fab .num")?.textContent);
  console.log(`[page end] fab depth = ${depth}; errors = ${errs.length}`);
  await ctx.close();
}

// 3. iframe 嵌入
{
  const wrapper = join(out, "wrapper.html");
  writeFileSync(
    wrapper,
    `<!doctype html><html><body style="margin:0;background:#333"><div style="padding:20px;color:#fff;font-family:sans-serif">外壳页面</div><iframe src="${url}" style="width:100%;height:760px;border:0"></iframe></body></html>`,
  );
  const { ctx, page } = await fresh(1366, 850, false);
  await page.goto("file://" + wrapper, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  const frame = page.frames()[1];
  let info = "no frame access";
  if (frame) {
    try {
      info = await frame.evaluate(() => ({
        title: document.title,
        hidden: [...document.querySelectorAll(".reveal")].filter((e) => getComputedStyle(e).opacity === "0").length,
        paragraphs: document.querySelectorAll(".prose p").length,
      }));
      await frame.evaluate(() => window.scrollTo(0, 3000));
      await page.waitForTimeout(600);
    } catch (e) {
      info = "frame eval failed: " + e.message.slice(0, 80);
    }
  }
  console.log("[iframe]", JSON.stringify(info));
  await page.screenshot({ path: join(out, "iframe.png") });
  await ctx.close();
}

// 4. 节拍电平（离线渲染 4 秒）
{
  const { ctx, page } = await fresh(1366, 850, false);
  await page.goto(url, { waitUntil: "load" });
  for (const kind of ["boombap", "clapper"]) {
    const stats = await page.evaluate(async (k) => await window.__dxBeat.renderOffline(4, k), kind);
    console.log(`[beat ${kind}]`, JSON.stringify(stats));
  }
  // 真正点一下按钮，确认状态切换
  await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
  await page.evaluate(() => document.querySelector(".beat-btn").scrollIntoView());
  await page.click(".beat-btn");
  await page.waitForTimeout(300);
  const pressed = await page.evaluate(() => document.querySelector(".beat-btn").getAttribute("aria-pressed"));
  const state = await page.evaluate(() => window.__dxBeat.playing + "/" + window.__dxBeat.kind);
  console.log(`[beat] after click: aria-pressed=${pressed} playing=${state}`);
  // 再按一个竹板：应当换成 clapper，鼓机按钮弹起
  await page.evaluate(() => document.querySelector(".stage.unplugged .beat-btn").scrollIntoView({ block: "center" }));
  await page.click(".stage.unplugged .beat-btn");
  await page.waitForTimeout(300);
  const sw = await page.evaluate(() => ({ kind: window.__dxBeat.kind, playing: window.__dxBeat.playing, drumPressed: document.querySelector(".stage:not(.unplugged) .beat-btn").getAttribute("aria-pressed"), clapPressed: [...document.querySelectorAll(".stage.unplugged .beat-btn")].filter((b) => b.getAttribute("aria-pressed") === "true").length, clapButtons: document.querySelectorAll(".stage.unplugged .beat-btn").length }));
  console.log("[beat] after switching to clapper:", JSON.stringify(sw));
  await page.screenshot({ path: join(out, "beat-on.png") });
  await ctx.close();
}

await browser.close();
console.log("done");

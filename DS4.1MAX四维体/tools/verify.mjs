#!/usr/bin/env node
/**
 * Headless verification for the sandbox — layout, language, fonts, and the
 * interaction paths that are easy to break silently (drag, pinch, slice,
 * presets, export, language persistence).
 *
 *   npm run dev -- --host 127.0.0.1 --port 4173
 *   npm i --no-save playwright && npx playwright install chromium
 *   node tools/verify.mjs [baseUrl]
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://127.0.0.1:4173/";
const OUT = "tools/.shots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const problems = [];
const note = (ok, label, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) problems.push(label);
};

async function open(width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
    isMobile: width < 600,
    hasTouch: width < 900,
  });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console: ${message.text().slice(0, 160)}`);
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1600);
  return page;
}

/* Desktop ------------------------------------------------------------- */
let page = await open(1440, 900);
await page.evaluate(() => localStorage.removeItem("parallax.lang"));
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(1400);

const boot = await page.evaluate(() => ({
  lang: document.documentElement.lang,
  title: document.title,
  fonts: [...document.fonts]
    .filter((font) => font.family.includes("Parallax"))
    .map((font) => `${font.family} ${font.weight} ${font.status}`),
  overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
}));
note(boot.lang === "zh-CN", "default language is Chinese", boot.lang);
note(boot.fonts.length === 3 && boot.fonts.every((f) => f.endsWith("loaded")), "Han fonts loaded", boot.fonts.join(", "));
note(!boot.overflow, "no horizontal overflow at 1440");
await page.screenshot({ path: `${OUT}/desktop-zh.png` });

const canvas = await page.locator("canvas").boundingBox();
const before = await page.locator(".plane-control .tabular-nums").nth(2).innerText();
await page.mouse.move(canvas.x + canvas.width / 2, canvas.y + canvas.height / 2);
await page.mouse.down();
await page.mouse.move(canvas.x + canvas.width / 2 + 120, canvas.y + canvas.height / 2 + 40, { steps: 10 });
await page.mouse.up();
await page.waitForTimeout(300);
const after = await page.locator(".plane-control .tabular-nums").nth(2).innerText();
note(before !== after, "drag rotates XW plane", `${before} → ${after}`);
note((await page.locator(".stage-cue").count()) === 0, "first-interaction cue dismissed");

await page.keyboard.press("s");
await page.waitForTimeout(500);
note((await page.locator(".slice-badge").count()) === 1, "S toggles hyperplane slice");
await page.screenshot({ path: `${OUT}/desktop-slice.png` });
await page.keyboard.press("s");

await page.locator(".preset-button").nth(1).click();
await page.waitForTimeout(1000);
note((await page.locator(".preset-button.is-active").first().innerText()).includes("展开"), "preset applies");

const download = page.waitForEvent("download", { timeout: 8000 }).catch(() => null);
await page.getByRole("button", { name: /PNG/ }).first().click();
note(Boolean(await download), "PNG capture downloads");

await page.getByRole("button", { name: /观测手记/ }).click();
await page.waitForTimeout(500);
note((await page.locator(".guide-modal").count()) === 1, "field notes open");
await page.screenshot({ path: `${OUT}/guide-zh.png` });
await page.keyboard.press("Escape");

await page.locator(".lang-option").nth(1).click();
await page.waitForTimeout(500);
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(900);
const persisted = await page.evaluate(() => document.documentElement.lang);
note(persisted === "en", "language choice persists across reload", persisted);
await page.screenshot({ path: `${OUT}/desktop-en.png` });
await page.evaluate(() => localStorage.removeItem("parallax.lang"));
await page.close();

/* Tablet -------------------------------------------------------------- */
page = await open(900, 1024);
note(
  !(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)),
  "no horizontal overflow at 900"
);
await page.screenshot({ path: `${OUT}/tablet-zh.png` });
await page.close();

/* Mobile -------------------------------------------------------------- */
page = await open(390, 844);
const header = await page.evaluate(() =>
  [...document.querySelectorAll(".app-header button")]
    .filter((button) => getComputedStyle(button).display !== "none")
    .map((button) => button.getAttribute("aria-label") || button.textContent.trim())
);
note(header.length === 4, "mobile header shows only language, notes, capture", header.join(" | "));
const zoomBefore = await page.evaluate(() =>
  [...document.querySelectorAll(".mobile-controls .font-mono")].map((e) => e.textContent).find((t) => /×$/.test(t))
);
await page.evaluate(() => {
  const target = document.querySelector("canvas");
  const rect = target.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const fire = (type, id, x, y) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        pointerId: id,
        pointerType: "touch",
        isPrimary: id === 1,
        clientX: x,
        clientY: y,
        bubbles: true,
        cancelable: true,
        button: 0,
        buttons: 1,
      })
    );
  fire("pointerdown", 1, cx - 40, cy);
  fire("pointerdown", 2, cx + 40, cy);
  fire("pointermove", 2, cx + 90, cy);
  fire("pointerup", 1, cx - 40, cy);
  fire("pointerup", 2, cx + 90, cy);
});
await page.waitForTimeout(400);
const zoomAfter = await page.evaluate(() =>
  [...document.querySelectorAll(".mobile-controls .font-mono")].map((e) => e.textContent).find((t) => /×$/.test(t))
);
note(zoomBefore !== zoomAfter, "pinch changes scale", `${zoomBefore} → ${zoomAfter}`);
await page.screenshot({ path: `${OUT}/mobile-zh.png`, fullPage: true });
await page.close();

await browser.close();
console.log(problems.length ? `\n${problems.length} problem(s):\n - ${problems.join("\n - ")}` : "\nAll checks passed.");
process.exit(problems.length ? 1 : 0);

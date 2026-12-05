import { chromium, firefox, webkit } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import assert from "node:assert/strict";

const source = await readFile("public/content/original.txt", "utf8");
const html = await readFile("dist/index.html");
const report = [];
const server = createServer((request, response) => {
  if (request.url === "/archive/index.html") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(html);
  } else {
    response.writeHead(404);
    response.end();
  }
});
await new Promise((resolve) => server.listen(4182, "127.0.0.1", resolve));

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  const result = { engine: name, checks: [], errors: [] };
  let browser;
  try {
    browser = await engine.launch(
      name === "chromium" ? { args: ["--no-sandbox"] } : {},
    );
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 960 },
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => result.errors.push(error.message));
    const start = performance.now();
    await page.goto("http://127.0.0.1:4182/archive/index.html", {
      waitUntil: "networkidle",
    });
    await page.evaluate(() => document.fonts.ready);
    result.loadMilliseconds = Math.round(performance.now() - start);
    assert.equal(
      await page
        .locator(".source-text")
        .evaluateAll((elements) =>
          elements.map((element) => element.textContent).join(""),
        ),
      source,
    );
    result.checks.push("Complete original text");
    await page.screenshot({
      path: `artifacts/screenshots/final-${name}-desktop-dark.png`,
      animations: "disabled",
    });
    await page.locator(".theme-button").click();
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    await page.screenshot({
      path: `artifacts/screenshots/final-${name}-desktop-light.png`,
      animations: "disabled",
    });
    result.checks.push("Independent dark and light themes");
    await page.getByRole("button", { name: "搜索全文", exact: true }).click();
    await page.getByRole("searchbox").fill("错位性");
    await page.locator(".search-result").first().waitFor();
    await page.keyboard.press("Escape");
    await page.locator("dialog[open]").waitFor({ state: "detached" });
    await page.waitForTimeout(100);
    assert.equal(
      await page
        .getByRole("button", { name: "搜索全文", exact: true })
        .evaluate((element) => element === document.activeElement),
      true,
    );
    result.checks.push("Search Escape and trigger focus restoration");
    await page
      .getByRole("button", { name: "阅读设置与字号", exact: true })
      .click();
    await page.locator("#font-size-range").focus();
    await page.keyboard.press("End");
    assert.equal(await page.locator("#font-size-range").inputValue(), "28");
    await page.keyboard.press("Escape");
    await page.locator("dialog[open]").waitFor({ state: "detached" });
    for (const width of [390, 320, 844]) {
      await page.setViewportSize({ width, height: width === 844 ? 390 : 844 });
      for (const id of [
        "home",
        "atlas",
        "stage-04",
        "unknown",
        "reincarnation",
      ]) {
        await page.evaluate(
          (id) =>
            document
              .getElementById(id)
              .scrollIntoView({ behavior: "instant", block: "start" }),
          id,
        );
        await page.waitForTimeout(80);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${name}: overflow at ${width}, ${id}`,
        );
      }
      if (width === 390) {
        await page.evaluate(() =>
          document
            .getElementById("home")
            .scrollIntoView({ behavior: "instant" }),
        );
        await page.waitForTimeout(200);
        await page.screenshot({
          path: `artifacts/screenshots/final-${name}-mobile-light.png`,
          animations: "disabled",
        });
        await page.evaluate(() =>
          document
            .getElementById("stage-04")
            .scrollIntoView({ behavior: "instant" }),
        );
        await page.waitForTimeout(200);
        await page.screenshot({
          path: `artifacts/screenshots/final-${name}-mobile-reader-28px.png`,
          animations: "disabled",
        });
      }
    }
    result.checks.push(
      "320px, 390px and landscape: no horizontal overflow at 28px text",
    );
    await context.close();

    const offline = await browser.newContext({
      offline: true,
      reducedMotion: "reduce",
      viewport: { width: 390, height: 844 },
    });
    const local = await offline.newPage();
    local.on("pageerror", (error) => result.errors.push(error.message));
    const file = new URL(
      "../artifacts/standalone-test/index.html",
      import.meta.url,
    ).href;
    await local.goto(file, { waitUntil: "load" });
    await local.evaluate(() => document.fonts.ready);
    assert.equal(
      await local
        .locator(".source-text")
        .evaluateAll((elements) =>
          elements.map((element) => element.textContent).join(""),
        ),
      source,
    );
    await local.locator(".theme-button").click();
    assert.equal(
      await local.locator("html").getAttribute("data-theme"),
      "light",
    );
    result.checks.push(
      "Single copied HTML opens offline through file protocol",
    );
    await offline.close();

    const animated = await browser.newContext({
      reducedMotion: "no-preference",
      viewport: { width: 1100, height: 820 },
    });
    const moving = await animated.newPage();
    await moving.goto("http://127.0.0.1:4182/archive/index.html", {
      waitUntil: "load",
    });
    await moving.waitForTimeout(1700);
    const first = await moving
      .locator(".hero-image")
      .first()
      .evaluate((element) => getComputedStyle(element).transform);
    await moving.waitForTimeout(1000);
    const second = await moving
      .locator(".hero-image")
      .first()
      .evaluate((element) => getComputedStyle(element).transform);
    assert.notEqual(first, second);
    assert.equal(
      await moving.locator("html").getAttribute("data-motion"),
      "on",
    );
    const liveDust = await moving
      .locator("canvas")
      .evaluate((canvas) =>
        [
          ...canvas
            .getContext("2d")
            .getImageData(0, 0, canvas.width, canvas.height).data,
        ].some((value, index) => index % 4 === 3 && value > 0),
      );
    assert.equal(liveDust, true);
    await moving.screenshot({
      path: `artifacts/screenshots/final-${name}-live-motion.png`,
    });
    result.checks.push("Live cover movement and rendered Canvas dust");
    await animated.close();
    assert.deepEqual(result.errors, []);
    result.passed = true;
  } catch (error) {
    result.passed = false;
    result.failure = error.message;
  } finally {
    if (browser) await browser.close();
  }
  report.push(result);
  console.log(JSON.stringify(result, null, 2));
}

await new Promise((resolve) => server.close(resolve));
await writeFile(
  "artifacts/cross-browser.json",
  JSON.stringify(report, null, 2),
);
process.exitCode = report.every((result) => result.passed) ? 0 : 1;

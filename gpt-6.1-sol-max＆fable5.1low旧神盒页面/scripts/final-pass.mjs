import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import assert from "node:assert/strict";

const html = await readFile("dist/index.html");
const source = await readFile("public/content/original.txt", "utf8");
const server = createServer((request, response) => {
  response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  response.end(html);
});
await new Promise((resolve) => server.listen(4183, "127.0.0.1", resolve));
const browser = await chromium.launch({ args: ["--no-sandbox"] });
const context = await browser.newContext({
  viewport: { width: 320, height: 568 },
  deviceScaleFactor: 2,
  hasTouch: true,
  isMobile: true,
  reducedMotion: "no-preference",
});
const page = await context.newPage();
const report = { checks: [], errors: [], accessibility: [] };
page.on("pageerror", (error) => report.errors.push(error.message));
async function shot(name) {
  await page.screenshot({
    path: `artifacts/screenshots/${name}.png`,
    animations: "disabled",
  });
}
async function check(name, callback) {
  try {
    await callback();
    report.checks.push({ name, passed: true });
    console.log(`PASS ${name}`);
  } catch (error) {
    report.checks.push({ name, passed: false, error: error.message });
    console.log(`FAIL ${name}: ${error.message}`);
    await shot(`failure-final-${report.checks.length}`);
    await page.keyboard.press("Escape");
  }
}

await page.goto("http://127.0.0.1:4183/", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1700);
await shot("final-short-phone-dark");
await page.locator(".theme-button").click();
await shot("final-short-phone-light");

await check(
  "Mobile menu transitions into settings and back without trapped dialogs",
  async () => {
    await page.getByRole("button", { name: "打开导航菜单" }).tap();
    await page.locator(".mobile-menu-bottom > button").first().tap();
    assert.equal(await page.locator("dialog[open]").count(), 1);
    await page.locator("#font-size-range").focus();
    await page.keyboard.press("End");
    assert.equal(await page.locator("#font-size-range").inputValue(), "28");
    await shot("final-short-phone-settings-28px");
    await page.keyboard.press("Escape");
    await page.locator("dialog[open]").waitFor({ state: "detached" });
    assert.equal(await page.evaluate(() => document.body.style.overflow), "");
  },
);

await check(
  "Mobile menu transitions to search and opens a highlighted result",
  async () => {
    await page.getByRole("button", { name: "打开导航菜单" }).tap();
    await page.locator(".mobile-menu-bottom > button").last().tap();
    await page.getByRole("searchbox").fill("永恒之核");
    await page.locator(".search-result").first().waitFor();
    await shot("final-short-phone-search");
    await page.locator(".search-result").first().tap();
    await page.locator("dialog[open]").waitFor({ state: "detached" });
    await page.waitForTimeout(1500);
    assert.ok((await page.locator(".source-text mark").count()) > 0);
    assert.equal(
      await page
        .locator(".source-text")
        .evaluateAll((elements) =>
          elements.map((element) => element.textContent).join(""),
        ),
      source,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  },
);

await check(
  "Mobile top-level navigation and live animation preference work",
  async () => {
    await page.getByRole("button", { name: "打开导航菜单" }).tap();
    await page.locator(".mobile-navigation > button").nth(1).tap();
    await page.locator("dialog[open]").waitFor({ state: "detached" });
    await page.waitForTimeout(1600);
    assert.ok(
      await page
        .locator("#atlas")
        .evaluate(
          (element) => Math.abs(element.getBoundingClientRect().top - 72) < 15,
        ),
    );
    await page.getByRole("button", { name: "阅读设置与字号" }).tap();
    await page.getByRole("switch").tap();
    assert.equal(await page.locator("html").getAttribute("data-motion"), "off");
    await page.getByRole("switch").tap();
    assert.equal(await page.locator("html").getAttribute("data-motion"), "on");
    await page.keyboard.press("Escape");
    await page.locator("dialog[open]").waitFor({ state: "detached" });
  },
);

await check("Dialog accessibility in light and dark themes", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "阅读设置与字号" }).tap();
  for (const theme of ["light", "dark"]) {
    await page
      .getByRole("button", {
        name: theme === "dark" ? /深空 · 黑金星海/ : /曙光 · 象牙古铜/,
      })
      .tap();
    await page.waitForTimeout(250);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    report.accessibility.push({
      theme,
      violations: result.violations.map((item) => ({
        id: item.id,
        nodes: item.nodes.map((node) => node.target),
      })),
    });
    assert.equal(
      result.violations.length,
      0,
      result.violations.map((item) => item.id).join(", "),
    );
  }
  await page.keyboard.press("Escape");
  await page.locator("dialog[open]").waitFor({ state: "detached" });
});

await check(
  "Narrow desktop reading viewport stays horizontally contained",
  async () => {
    await page.setViewportSize({ width: 720, height: 480 });
    await page.evaluate(() =>
      document.getElementById("home").scrollIntoView({ behavior: "instant" }),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.evaluate(() =>
      document
        .getElementById("stage-04")
        .scrollIntoView({ behavior: "instant" }),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await shot("final-zoom-equivalent-reading");
  },
);

await writeFile("artifacts/final-pass.json", JSON.stringify(report, null, 2));
await browser.close();
await new Promise((resolve) => server.close(resolve));
process.exitCode =
  report.checks.every((check) => check.passed) && !report.errors.length ? 0 : 1;

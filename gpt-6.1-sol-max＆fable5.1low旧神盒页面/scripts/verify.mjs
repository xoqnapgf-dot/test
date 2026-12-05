import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { createServer } from "node:http";
import assert from "node:assert/strict";

await mkdir("artifacts/screenshots", { recursive: true });
await mkdir("artifacts/standalone-test", { recursive: true });
const source = await readFile("public/content/original.txt", "utf8");
const browser = await chromium.launch({ args: ["--no-sandbox"] });
const context = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  reducedMotion: "reduce",
  acceptDownloads: true,
});
const page = await context.newPage();
const report = {
  checks: [],
  errors: [],
  accessibility: [],
  responsive: [],
  network: [],
  timings: {},
};
page.on("pageerror", (error) => report.errors.push(error.message));
page.on("request", (request) => {
  if (
    /^https?:/u.test(request.url()) &&
    !/^http:\/\/(localhost|127\.0\.0\.1)/u.test(request.url())
  )
    report.network.push(request.url());
});

async function check(name, callback) {
  try {
    await callback();
    report.checks.push({ name, passed: true });
    console.log(`PASS ${name}`);
  } catch (error) {
    report.checks.push({ name, passed: false, error: error.message });
    console.log(`FAIL ${name}: ${error.message}`);
    await page
      .screenshot({
        path: `artifacts/screenshots/failure-${report.checks.length}.png`,
        animations: "disabled",
      })
      .catch(() => {});
    await page.keyboard.press("Escape").catch(() => {});
  }
}

async function settle() {
  await page.waitForTimeout(150);
}
async function jump(id) {
  await page.evaluate(
    (id) =>
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "instant", block: "start" }),
    id,
  );
  await settle();
}
async function textIntegrity(target = page) {
  assert.equal(
    await target
      .locator(".source-text")
      .evaluateAll((elements) =>
        elements.map((element) => element.textContent).join(""),
      ),
    source,
  );
}
async function noOverflow(target = page) {
  const result = await target.evaluate(() => ({
    width: innerWidth,
    document: document.documentElement.scrollWidth,
    paragraphs: [...document.querySelectorAll(".source-paragraph")]
      .filter((element) => element.scrollWidth > element.clientWidth + 1)
      .map((element) => element.id),
  }));
  assert.ok(result.document <= result.width, JSON.stringify(result));
  assert.deepEqual(result.paragraphs, []);
  return result;
}

await page.goto("http://localhost:5173", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);

await check(
  "All original characters preserved in 29 complete sections",
  async () => {
    await textIntegrity();
    assert.equal(await page.locator(".manuscript-chapter").count(), 29);
    assert.equal(await page.locator(".source-paragraph").count(), 194);
  },
);

await check(
  "Embedded Chinese and Latin variable fonts load successfully",
  async () => {
    const fonts = await page.evaluate(() =>
      [...document.fonts].map((font) => ({
        family: font.family,
        status: font.status,
      })),
    );
    assert.equal(
      fonts.find((font) => font.family === "Archive Serif")?.status,
      "loaded",
    );
    assert.equal(
      fonts.find((font) => font.family === "Archive Roman")?.status,
      "loaded",
    );
    assert.equal(
      fonts.find((font) => font.family === "Archive Sans")?.status,
      "loaded",
    );
  },
);

await check("Every chapter illustration actually decodes", async () => {
  for (const id of [
    "stage-01",
    "stage-02",
    "stage-03",
    "stage-07",
    "stage-09",
    "stage-10",
    "stage-11",
    "abyss",
    "eternal",
  ]) {
    await jump(id);
    await page.locator(`#${id} img`).evaluate((image) => image.decode());
    assert.ok(
      await page
        .locator(`#${id} img`)
        .evaluate((image) => image.naturalWidth > 0),
    );
  }
  await jump("manuscript-end");
  await page.locator(".ending img").evaluate((image) => image.decode());
});

await check("Reading progress reaches 100 percent at the end", async () => {
  await jump("manuscript-end");
  assert.equal(
    (await page.locator(".contents-foot").innerText()).includes("100%"),
    true,
  );
});

await check(
  "Atlas supports all groups, selection and keyboard navigation",
  async () => {
    await jump("atlas");
    for (const label of [
      "世界与概念",
      "梦境与叙事",
      "层级之外",
      "宇宙与循环",
    ]) {
      await page.getByRole("tab", { name: new RegExp(label) }).click();
      assert.equal(
        await page
          .getByRole("tab", { name: new RegExp(label) })
          .getAttribute("aria-selected"),
        "true",
      );
    }
    await page.getByRole("tab", { name: /宇宙与循环/ }).focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(
      await page
        .getByRole("tab", { name: /世界与概念/ })
        .getAttribute("aria-selected"),
      "true",
    );
    await page.keyboard.press("Home");
    await page
      .getByRole("button", { name: /02 终极维度组合 第二阶段/ })
      .click();
    assert.equal(
      await page
        .getByRole("button", { name: /02 终极维度组合 第二阶段/ })
        .getAttribute("aria-pressed"),
      "true",
    );
    await page
      .getByRole("button", { name: "进入这一层世界", exact: true })
      .click();
    await settle();
    const y = await page
      .locator("#stage-02")
      .evaluate((element) => element.getBoundingClientRect().top);
    assert.ok(
      y >= 140 && y < 190,
      `Chapter should align below sticky controls, actual ${y}`,
    );
  },
);

await check(
  "Search shortcut, focus trapping, literal queries and exact highlighted text",
  async () => {
    await page.keyboard.press("Control+k");
    const input = page.getByRole("searchbox", { name: "搜索原文关键词" });
    await input.fill("永恒之核");
    await page.locator(".search-result").first().waitFor();
    for (let index = 0; index < 9; index++) {
      await page.keyboard.press("Tab");
      assert.ok(
        await page
          .locator("dialog[open]")
          .evaluate((dialog) => dialog.contains(document.activeElement)),
      );
    }
    await input.fill("不存在的关键词abcXYZ123");
    await page.locator(".no-results").waitFor();
    await input.fill("φ(");
    await page.locator(".search-result").first().waitFor();
    await input.fill("永恒之核");
    await page.locator(".search-result").first().click();
    await settle();
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert.ok((await page.locator(".source-text mark").count()) > 0);
    await textIntegrity();
    await page.getByRole("button", { name: "清除高亮" }).click();
    assert.equal(await page.locator(".source-text mark").count(), 0);
  },
);

await check(
  "Settings, font extremes and typeface persist across reload",
  async () => {
    await page
      .getByRole("button", { name: "阅读设置与字号", exact: true })
      .click();
    await page.locator("#font-size-range").focus();
    await page.keyboard.press("End");
    assert.equal(await page.locator("#font-size-range").inputValue(), "28");
    assert.equal(
      await page
        .getByRole("button", { name: "增大字号", exact: true })
        .isDisabled(),
      true,
    );
    await page.getByRole("button", { name: "清晰黑体", exact: true }).click();
    await page.getByRole("button", { name: /曙光 · 象牙古铜/ }).click();
    await page.keyboard.press("Escape");
    await noOverflow();
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    const setting = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("divinity-preferences-v1")),
    );
    assert.equal(setting.fontSize, 28);
    assert.equal(setting.serif, false);
    assert.equal(
      await page
        .locator(".source-text")
        .first()
        .evaluate((element) => getComputedStyle(element).fontSize),
      "28px",
    );
    await page
      .getByRole("button", { name: "阅读设置与字号", exact: true })
      .click();
    await page.locator("#font-size-range").focus();
    await page.keyboard.press("Home");
    assert.equal(await page.locator("#font-size-range").inputValue(), "16");
    assert.equal(
      await page
        .getByRole("button", { name: "减小字号", exact: true })
        .isDisabled(),
      true,
    );
    await page.getByRole("button", { name: "书卷宋体", exact: true }).click();
    await page.keyboard.press("Escape");
  },
);

await check(
  "Paragraph bookmark saves, restores and deletes without changing source",
  async () => {
    await jump("stage-04-p2");
    await page.getByRole("button", { name: "保存或移除当前段落书签" }).click();
    let places = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("divinity-bookmarks-v1")),
    );
    assert.equal(places.length, 1);
    const blockId = places[0].blockId;
    await page.reload({ waitUntil: "networkidle" });
    await jump("reader");
    await page.getByRole("button", { name: "查看书签，共1个" }).click();
    await page.locator(".saved-place > button").first().click();
    await settle();
    assert.ok(
      await page
        .locator(`#${blockId}`)
        .evaluate((element) => element.getBoundingClientRect().top < 210),
    );
    await page.locator(".remove-bookmark").click();
    places = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("divinity-bookmarks-v1")),
    );
    assert.equal(places.length, 0);
    await textIntegrity();
  },
);

await check(
  "Focus reading enters and exits at the current paragraph",
  async () => {
    await jump("stage-09-p1");
    await page
      .getByRole("button", { name: "开启专注阅读", exact: true })
      .click();
    await settle();
    assert.equal(await page.locator(".hero").isVisible(), false);
    assert.equal(await page.locator(".focus-mode").count(), 1);
    assert.ok(
      await page
        .locator("#stage-09-p1")
        .evaluate((element) => element.getBoundingClientRect().top < 250),
    );
    await page
      .getByRole("button", { name: "退出专注阅读", exact: true })
      .click();
    await settle();
    assert.equal(await page.locator(".hero").isVisible(), true);
    assert.ok(
      await page
        .locator("#stage-09-p1")
        .evaluate((element) => element.getBoundingClientRect().top < 250),
    );
  },
);

await check("Original export is byte-for-byte identical UTF-8", async () => {
  await jump("reader");
  const waiting = page.waitForEvent("download");
  await page.locator(".export-button").click();
  const download = await waiting;
  await download.saveAs("artifacts/exported-original.txt");
  const bytes = await readFile("artifacts/exported-original.txt");
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    "83959963af3635f8848dd61835b2497905048641fdd34ca193a9cd9375b793c6",
  );
});

await check(
  "All mobile sizes reflow maximum font without horizontal scrolling",
  async () => {
    for (const width of [320, 360, 390, 430, 768]) {
      await page.setViewportSize({ width, height: width === 768 ? 1024 : 844 });
      await page
        .getByRole("button", { name: "阅读设置与字号", exact: true })
        .click();
      await page.locator("#font-size-range").focus();
      await page.keyboard.press("End");
      await page.keyboard.press("Escape");
      for (const id of [
        "home",
        "atlas",
        "stage-04",
        "unknown",
        "difference",
        "farewell",
      ]) {
        await jump(id);
        report.responsive.push({ width, section: id, ...(await noOverflow()) });
      }
      if (width === 390 || width === 320) {
        await jump("stage-04");
        await page.screenshot({
          path: `artifacts/screenshots/final-${width}-maximum-font-light.png`,
          animations: "disabled",
        });
        await page.getByRole("button", { name: "打开阅读目录" }).click();
        await page.screenshot({
          path: `artifacts/screenshots/final-${width}-mobile-contents.png`,
          animations: "disabled",
        });
        await page
          .getByRole("dialog")
          .getByRole("button", { name: "查看章节目录", exact: true })
          .click();
        await page
          .getByRole("button", { name: "轮回性", exact: true })
          .last()
          .click();
        await settle();
        assert.equal(await page.locator("dialog[open]").count(), 0);
      }
    }
  },
);

await check(
  "Native Escape closes dialog and restores trigger focus",
  async () => {
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.getByRole("button", { name: "搜索全文", exact: true }).click();
    await page.keyboard.press("Escape");
    await page.locator("dialog[open]").waitFor({ state: "detached" });
    await settle();
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert.equal(
      await page
        .getByRole("button", { name: "搜索全文", exact: true })
        .evaluate((element) => document.activeElement === element),
      true,
    );
    assert.equal(await page.evaluate(() => document.body.style.overflow), "");
  },
);

await check(
  "Reading notice retains the supplied original wording",
  async () => {
    await jump("prologue");
    await page.getByRole("button", { name: "启程之前，请读须知" }).click();
    assert.equal(
      await page.locator(".notice-source").textContent(),
      source.slice(source.indexOf("看前须知："), source.indexOf("第一阶段：")),
    );
    await page.keyboard.press("Escape");
  },
);

await check(
  "Reduced motion disables background animation and live dust",
  async () => {
    assert.equal(await page.locator("html").getAttribute("data-motion"), "off");
    assert.equal(
      await page
        .locator(".hero-image")
        .first()
        .evaluate((element) => getComputedStyle(element).animationName),
      "none",
    );
  },
);

for (const theme of ["light", "dark"]) {
  await check(`Accessibility scan: ${theme} theme`, async () => {
    await page.setViewportSize({ width: 1440, height: 960 });
    if ((await page.locator("html").getAttribute("data-theme")) !== theme)
      await page.locator(".theme-button").click();
    await jump("home");
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    report.accessibility.push({
      theme,
      violations: result.violations.map((item) => ({
        id: item.id,
        impact: item.impact,
        description: item.description,
        nodes: item.nodes.map((node) => ({
          target: node.target,
          failureSummary: node.failureSummary,
        })),
      })),
    });
    assert.equal(
      result.violations.length,
      0,
      result.violations
        .map((item) => `${item.id}: ${item.nodes.length} nodes`)
        .join("; "),
    );
  });
}

await check("Corrupt storage safely falls back to valid settings", async () => {
  const corrupt = await browser.newContext({ reducedMotion: "reduce" });
  await corrupt.addInitScript(() => {
    localStorage.setItem("divinity-preferences-v1", "{invalid json");
    localStorage.setItem(
      "divinity-bookmarks-v1",
      JSON.stringify([{ chapterId: "missing", blockId: "bad" }, null]),
    );
    localStorage.setItem(
      "divinity-last-read-v1",
      JSON.stringify({ invalid: true }),
    );
  });
  const target = await corrupt.newPage();
  await target.goto("http://localhost:5173", { waitUntil: "networkidle" });
  assert.equal(await target.locator("h1").textContent(), "旧神盒世界。");
  assert.equal(await target.locator("html").getAttribute("data-theme"), "dark");
  await textIntegrity(target);
  await corrupt.close();
});

await check(
  "Blocked browser storage does not break reading or theme changes",
  async () => {
    const blocked = await browser.newContext({ reducedMotion: "reduce" });
    await blocked.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        get() {
          throw new DOMException("Storage blocked", "SecurityError");
        },
      }),
    );
    const target = await blocked.newPage();
    await target.goto("http://localhost:5173", { waitUntil: "networkidle" });
    await target.locator(".theme-button").click();
    assert.equal(
      await target.locator("html").getAttribute("data-theme"),
      "light",
    );
    await textIntegrity(target);
    await target
      .getByRole("button", { name: "阅读设置与字号", exact: true })
      .click();
    assert.ok(
      (await target.locator(".settings-foot").innerText()).includes(
        "仅在本次阅读有效",
      ),
    );
    await blocked.close();
  },
);

await check(
  "Built HTML works alone through file protocol with network disabled",
  async () => {
    await copyFile("dist/index.html", "artifacts/standalone-test/index.html");
    const offline = await browser.newContext({
      offline: true,
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 960 },
    });
    const target = await offline.newPage();
    const errors = [];
    target.on("pageerror", (error) => errors.push(error.message));
    await target.goto(
      pathToFileURL(resolve("artifacts/standalone-test/index.html")).href,
      { waitUntil: "load" },
    );
    await target.evaluate(() => document.fonts.ready);
    await textIntegrity(target);
    await target.locator(".theme-button").click();
    assert.equal(
      await target.locator("html").getAttribute("data-theme"),
      "light",
    );
    await target.getByRole("button", { name: "搜索全文", exact: true }).click();
    await target.getByRole("searchbox").fill("轮回性");
    await target.locator(".search-result").first().waitFor();
    await target.keyboard.press("Escape");
    await target.locator("dialog[open]").waitFor({ state: "detached" });
    await target.screenshot({
      path: "artifacts/screenshots/final-standalone-offline.png",
      animations: "disabled",
    });
    assert.deepEqual(errors, []);
    await offline.close();
  },
);

await check(
  "Built page works at a nested hosting path without resource requests",
  async () => {
    const html = await readFile("dist/index.html");
    const requests = [];
    const server = createServer((request, response) => {
      requests.push(request.url);
      if (request.url === "/library/divinity/index.html") {
        response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        response.end(html);
      } else {
        response.writeHead(404);
        response.end("Not found");
      }
    });
    await new Promise((resolve) => server.listen(4181, "127.0.0.1", resolve));
    const nested = await browser.newContext({ reducedMotion: "reduce" });
    const target = await nested.newPage();
    await target.goto("http://127.0.0.1:4181/library/divinity/index.html", {
      waitUntil: "networkidle",
    });
    await textIntegrity(target);
    await target.getByRole("button", { name: "开启无尽之旅" }).click();
    await target.waitForTimeout(200);
    assert.equal(
      await target.locator("html").getAttribute("data-theme"),
      "dark",
    );
    assert.ok(
      requests.every(
        (url) =>
          url === "/library/divinity/index.html" || url === "/favicon.ico",
      ),
      requests.join(", "),
    );
    report.nestedRequests = requests;
    await nested.close();
    await new Promise((resolve) => server.close(resolve));
  },
);

report.passed = report.checks.filter((check) => check.passed).length;
report.failed = report.checks.filter((check) => !check.passed).length;
await writeFile("artifacts/verification.json", JSON.stringify(report, null, 2));
console.log(
  `\n${report.passed} passed, ${report.failed} failed. Runtime errors: ${report.errors.length}. External requests: ${report.network.length}.`,
);
await browser.close();
process.exitCode =
  report.failed || report.errors.length || report.network.length ? 1 : 0;

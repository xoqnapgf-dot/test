import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

await mkdir("artifacts/screenshots", { recursive: true });
const browser = await chromium.launch({ args: ["--no-sandbox"] });
const context = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
await page.goto("http://localhost:5173", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);

const report = {
  errors,
  captures: [],
  source: {},
  duplicateIds: [],
  images: [],
};
async function capture(name, target = "home") {
  await page.evaluate(
    (id) =>
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "instant", block: "start" }),
    target,
  );
  await page.waitForTimeout(220);
  await page.screenshot({
    path: `artifacts/screenshots/${name}.png`,
    animations: "disabled",
  });
  report.captures.push(
    await page.evaluate(
      (name) => ({
        name,
        width: innerWidth,
        height: innerHeight,
        documentWidth: document.documentElement.scrollWidth,
        overflow: document.documentElement.scrollWidth > innerWidth,
        theme: document.documentElement.dataset.theme,
        scrollY,
      }),
      name,
    ),
  );
}

await capture("desktop-dark-home");
await page.getByRole("button", { name: "切换至亮色主题", exact: true }).click();
await capture("desktop-light-home");
await capture("desktop-light-atlas", "atlas");
await capture("desktop-light-reader", "stage-04");
await page.getByRole("button", { name: "切换至暗色主题", exact: true }).click();
await capture("desktop-dark-atlas", "atlas");
await capture("desktop-dark-reader", "stage-09");
await page.getByRole("button", { name: "阅读设置与字号", exact: true }).click();
await page.screenshot({
  path: "artifacts/screenshots/desktop-dark-settings.png",
  animations: "disabled",
});
await page.keyboard.press("Escape");

for (const width of [390, 320, 768]) {
  await page.setViewportSize({ width, height: width === 768 ? 1024 : 844 });
  await capture(`width-${width}-dark-home`);
  await capture(`width-${width}-dark-atlas`, "atlas");
  await page
    .getByRole("button", { name: "切换至亮色主题", exact: true })
    .click();
  await capture(`width-${width}-light-home`);
  await capture(`width-${width}-light-reader`, "stage-04");
  await page
    .getByRole("button", { name: "阅读设置与字号", exact: true })
    .click();
  await page.screenshot({
    path: `artifacts/screenshots/width-${width}-light-settings.png`,
    animations: "disabled",
  });
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "切换至暗色主题", exact: true })
    .click();
}

const source = await readFile("public/content/original.txt", "utf8");
const rendered = await page
  .locator(".source-text")
  .evaluateAll((elements) =>
    elements.map((element) => element.textContent).join(""),
  );
report.source = {
  exactMatch: source === rendered,
  originalLength: source.length,
  renderedLength: rendered.length,
  renderedSha256: createHash("sha256").update(rendered).digest("hex"),
  chapters: await page.locator(".manuscript-chapter").count(),
  paragraphs: await page.locator(".source-paragraph").count(),
};
report.duplicateIds = await page
  .locator("[id]")
  .evaluateAll((elements) =>
    elements
      .map((element) => element.id)
      .filter((id, index, array) => array.indexOf(id) !== index),
  );
report.images = await page
  .locator("img")
  .evaluateAll((elements) =>
    elements.map((element) => ({
      alt: element.alt,
      embedded: element.src.startsWith("data:image/jpeg"),
      complete: element.complete,
      naturalWidth: element.naturalWidth,
    })),
  );
await writeFile(
  "artifacts/initial-inspection.json",
  JSON.stringify(report, null, 2),
);
console.log(
  JSON.stringify(
    {
      ...report,
      images: {
        total: report.images.length,
        broken: report.images.filter(
          (image) => image.complete && !image.naturalWidth,
        ),
        allEmbedded: report.images.every((image) => image.embedded),
      },
    },
    null,
    2,
  ),
);
await browser.close();

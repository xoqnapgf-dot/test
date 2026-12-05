import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const out = resolve(".verification");
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const errors = [];
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
  console.log(`${condition ? "PASS" : "FAIL"} ${message}`);
};
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
});

async function ready(p, url = "http://localhost:5173") {
  await p.goto(url, { waitUntil: "networkidle" });
  await p.evaluate(async () => {
    await document.fonts.ready;
    document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
    await Promise.all(
      [...document.images].map((i) => i.decode().catch(() => {})),
    );
  });
  await p.waitForTimeout(350);
}
async function shot(p, name, full = false) {
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: full });
}
async function noOverflow(p, label) {
  const result = await p.evaluate(() => ({
    width: innerWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  check(
    result.scroll <= result.width,
    `${label}: no horizontal overflow (${result.scroll}/${result.width})`,
  );
}

await ready(page);
check(
  (await page.title()) === "归墟 · 无冕之主 | 原创角色档案",
  "Chinese page title",
);
check(
  await page.evaluate(
    () =>
      document.fonts.check('600 24px "Archive Serif"') &&
      document.fonts.check('400 14px "Archive Sans"'),
  ),
  "Both inline variable fonts loaded",
);
check((await page.locator(".form-card").count()) === 7, "Seven forms rendered");
check(
  (await page.locator(".skill-card").count()) === 12,
  "Twelve skills rendered",
);
check((await page.locator(".relic-item").count()) === 6, "Six relics rendered");
await noOverflow(page, "Desktop");
await shot(page, "desktop-full", true);
await shot(page, "desktop-top");

await page.locator(".form-card").nth(1).click();
check(
  (await page.locator(".form-detail-heading h3").textContent()).includes(
    "逆焰",
  ),
  "Form selection updates detail",
);
await page.getByRole("button", { name: "设为当前形态", exact: true }).click();
check(
  await page.evaluate(
    () => JSON.parse(localStorage.getItem("guixu-current-form")) === 1,
  ),
  "Current form persisted",
);
await page.locator(".filter-tabs button").nth(1).click();
check((await page.locator(".skill-card").count()) === 6, "Active skill filter");
await page.locator(".skill-card").first().click();
await page.getByRole("button", { name: "释放神通", exact: true }).click();
check(
  (await page.locator(".skill-demo-info").textContent()).includes("82"),
  "Skill consumes 18 will",
);
await shot(page, "skill-modal");
await page.getByRole("button", { name: "关闭弹窗", exact: true }).click();
await page.locator(".filter-tabs button").first().click();

await page.getByRole("button", { name: "查看缺位冕", exact: true }).click();
await page.getByRole("button", { name: "装备道具", exact: true }).click();
check(
  await page.evaluate(
    () => JSON.parse(localStorage.getItem("guixu-equipped")).length === 3,
  ),
  "Equip third relic",
);
await page.getByRole("button", { name: "查看回声石", exact: true }).click();
await page.getByRole("button", { name: "装备道具", exact: true }).click();
check(
  (await page.locator(".toast").textContent()).includes("携带栏已满"),
  "Equipment limit feedback",
);
await page.getByRole("button", { name: "查看缺位冕", exact: true }).click();
await page.getByRole("button", { name: "已装备 · 卸下", exact: true }).click();

const endingPaths = [
  { choices: [0, 0, 0], title: "无冕之王" },
  { choices: [1, 1, 2], title: "星野游者" },
  { choices: [0, 0, 1], title: "余烬守望者" },
  { choices: [1, 2, 0], title: "归虚者" },
];
for (const path of endingPaths) {
  await page.getByRole("button", { name: "重新演算", exact: true }).click();
  for (const choice of path.choices)
    await page.locator(".choices > button").nth(choice).click();
  check(
    (await page.locator(".ending h3").textContent()) === path.title,
    `Fate ending: ${path.title}`,
  );
}
await shot(page, "ending");
await page.getByRole("button", { name: "重新演算", exact: true }).click();

await page.keyboard.press("Control+k");
await page.getByRole("textbox", { name: "搜索档案内容" }).fill("无终");
check(
  (await page.locator(".search-results > button").count()) >= 1,
  "Global search finds relic",
);
await page.locator(".search-results > button").first().click();
check(
  (await page.locator(".relic-title h3").textContent()) === "无终",
  "Search navigates to matching relic",
);
const downloadPromise = page.waitForEvent("download");
await page.getByRole("button", { name: "导出设定", exact: true }).click();
const download = await downloadPromise;
check(
  download.suggestedFilename() === "guixu-character-archive.md",
  "Markdown archive export",
);
await page.getByRole("button", { name: "收藏档案", exact: true }).click();
check(
  await page.evaluate(
    () => JSON.parse(localStorage.getItem("guixu-favorite")) === true,
  ),
  "Favorite persisted",
);
await page.getByRole("button", { name: "阅读设置", exact: true }).click();
await page.getByRole("switch", { name: "放大正文", exact: true }).click();
check(
  await page
    .locator("html")
    .evaluate((el) => el.classList.contains("large-type")),
  "Large reading text setting",
);
await page.getByRole("switch", { name: "放大正文", exact: true }).click();
await page.getByRole("button", { name: "关闭弹窗", exact: true }).click();

for (const [width, height, label] of [
  [390, 844, "mobile"],
  [768, 1024, "tablet"],
  [1920, 1080, "wide"],
]) {
  await page.setViewportSize({ width, height });
  await ready(page);
  await noOverflow(page, label);
  await shot(page, `${label}-full`, true);
  await shot(page, `${label}-top`);
}
await page.setViewportSize({ width: 390, height: 844 });
await ready(page);
await page.getByRole("button", { name: "打开目录", exact: true }).click();
check(
  await page
    .locator(".sidebar")
    .evaluate((el) => el.classList.contains("open")),
  "Mobile menu opens",
);
await shot(page, "mobile-menu");
await page.locator(".nav-item").nth(2).click();
check(
  !(await page
    .locator(".sidebar")
    .evaluate((el) => el.classList.contains("open"))),
  "Mobile menu closes after navigation",
);
await page.waitForTimeout(700);
await shot(page, "mobile-forms");
await ready(page, "http://localhost:5173/#forms");
await shot(page, "anchor-middle");
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(400);
check(
  await page
    .locator("#forms")
    .evaluate((el) => el.getBoundingClientRect().top < 200),
  "Anchor refresh keeps section visible",
);
await ready(page, "http://localhost:5173/#simulation");
await shot(page, "anchor-end");

const iframePage = await browser.newPage({
  viewport: { width: 390, height: 844 },
});
await iframePage.setContent(
  '<html><body style="margin:0"><iframe src="http://localhost:5173/#forms" style="width:100%;height:844px;border:0"></iframe></body></html>',
);
await iframePage.waitForTimeout(1500);
await shot(iframePage, "iframe");

await page.setViewportSize({ width: 1440, height: 1000 });
await ready(page, pathToFileURL(resolve("dist/index.html")).href);
await noOverflow(page, "file:// build");
check(
  await page
    .locator(".hero-art")
    .evaluate((i) => i.complete && i.naturalWidth > 0),
  "file:// hero image loads",
);
check(
  await page.evaluate(() => document.fonts.check('600 24px "Archive Serif"')),
  "file:// inline font loads",
);
await shot(page, "file-build");
await page.locator(".form-card").nth(6).click();
check(
  (await page.locator(".form-detail-heading h3").textContent()).includes(
    "归虚",
  ),
  "file:// interactions work",
);
check(
  await page.evaluate(() =>
    [...document.images].every((i) => i.complete && i.naturalWidth > 0),
  ),
  "All images loaded",
);
check(errors.length === 0, `No browser errors: ${errors.join("; ")}`);
await browser.close();
console.log(JSON.stringify({ failures, errors, screenshots: out }, null, 2));
if (failures.length) process.exitCode = 1;

// Screenshot the BUILT site opened directly from the filesystem (file://), desktop + mobile.
import { chromium } from "/tmp/pw/node_modules/playwright/index.mjs";
import path from "node:path";
import fs from "node:fs";

const root = path.resolve(new URL(".", import.meta.url).pathname, "..");
const url = "file://" + path.join(root, "dist", "index.html");
const out = path.join(root, "shots");
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const failures = [];
async function shoot(name, hash, vp, opts = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("requestfailed", (r) => failures.push(`${name}: ${r.url()} ${r.failure()?.errorText}`));
  page.on("console", (m) => { if (m.type() === "error") failures.push(`${name}: console ${m.text()}`); });
  page.on("pageerror", (e) => failures.push(`${name}: pageerror ${e.message}`));
  await page.goto(url + hash, { waitUntil: "load" });
  if (opts.night) await page.evaluate(() => { localStorage.setItem("bzb-prefs", JSON.stringify({ theme: "night", size: 18 })); });
  if (opts.night) { await page.reload({ waitUntil: "load" }); }
  await page.waitForTimeout(1500);
  if (opts.scroll) { await page.evaluate((y) => window.scrollTo(0, y), opts.scroll); await page.waitForTimeout(900); }
  await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: !!opts.full });
  // report fonts loaded
  const fonts = await page.evaluate(() => Array.from(document.fonts).filter(f => f.status === "loaded").map(f => f.family + " " + f.weight));
  console.log(name, "fonts:", [...new Set(fonts)].join(", "));
  await ctx.close();
}
const D = { width: 1440, height: 900 };
const M = { width: 390, height: 844 };
await shoot("home-d", "#/", D);
await shoot("home-d-toc", "#/", D, { scroll: 1500 });
await shoot("home-m", "#/", M);
await shoot("read00-d", "#/read/00", D);
await shoot("read00-d-body", "#/read/00", D, { scroll: 900 });
await shoot("read01-d-notes", "#/read/01", D, { scroll: 1400 });
await shoot("read07-m", "#/read/07", M, { scroll: 600 });
await shoot("read08-night", "#/read/08", D, { night: true, scroll: 3200 });
await shoot("read11-end", "#/read/11", D, { scroll: 99999 });
await shoot("yulu-d", "#/yulu", D, { scroll: 400 });
await shoot("notes-m", "#/notes", M, { scroll: 500 });
await browser.close();
console.log("failures:", failures.length ? failures : "none");

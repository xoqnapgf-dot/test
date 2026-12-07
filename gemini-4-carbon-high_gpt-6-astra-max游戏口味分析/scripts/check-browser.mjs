import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Install Playwright separately or point PLAYWRIGHT_MODULE at an existing copy.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const output = process.env.SCREENSHOT_DIR || '.qa';
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const url = pathToFileURL(path.resolve('dist/index.html')).href;
const reports = [];

for (const [name, width, height] of [['desktop', 1440, 960], ['mobile', 375, 812], ['tablet', 768, 1024], ['wide', 2560, 1440], ['small', 320, 760]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('requestfailed', (request) => errors.push(request.url()));
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(5100);
  await page.screenshot({ path: `${output}/${name}-hero.png` });
  for (const id of ['portrait', 'taste', 'exceptions', 'openness', 'afterglow', 'next']) {
    await page.evaluate((id) => window.scrollTo({ top: document.getElementById(id).getBoundingClientRect().top + scrollY - 76, behavior: 'instant' }), id);
    await page.waitForTimeout(150);
    if (name === 'desktop' || name === 'mobile') await page.screenshot({ path: `${output}/${name}-${id}.png` });
  }
  const audit = await page.evaluate(() => {
    const overflow = [...document.querySelectorAll('body *')].filter((element) => {
      const style = getComputedStyle(element), rect = element.getBoundingClientRect();
      return rect.width > 0 && style.position !== 'fixed' && !element.closest('[hidden],svg,.hero') && rect.right > innerWidth + 1;
    }).map((element) => [element.tagName, String(element.className), element.getBoundingClientRect().right]);
    const smallText = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.textContent.trim()) continue;
      const element = node.parentElement;
      if (!element || element.closest('[hidden],[aria-hidden="true"],dialog:not([open]),title,script,style')) continue;
      const rect = element.getBoundingClientRect(), style = getComputedStyle(element);
      if (!rect.width || !rect.height || style.visibility === 'hidden' || style.display === 'none') continue;
      let size = parseFloat(style.fontSize);
      if (element instanceof SVGElement && element.getScreenCTM) {
        const matrix = element.getScreenCTM();
        if (matrix) size *= Math.hypot(matrix.a, matrix.b);
      }
      if (size < 11.99) smallText.push([node.textContent.slice(0, 25), size]);
    }
    return {
      scrollWidth: document.documentElement.scrollWidth, width: innerWidth, overflow, smallText,
      fonts: [...document.fonts].map((font) => [font.family, font.weight, font.status]),
      images: [...document.images].map((image) => [image.getAttribute('src'), image.complete, image.naturalWidth]),
      height: document.documentElement.scrollHeight,
    };
  });
  reports.push({ name, errors, ...audit });
  console.log(name, JSON.stringify({ errors, ...audit }));
  if (name === 'desktop' || name === 'mobile') {
    let index = 0;
    for (let y = 0; y < audit.height; y += height - 76) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
      await page.waitForTimeout(30);
      await page.screenshot({ path: `${output}/${name}-page-${String(index++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 82 });
    }
  }
  await page.close();
}

writeFileSync(`${output}/layout-report.json`, JSON.stringify(reports, null, 2));
await browser.close();
if (reports.some((report) => report.errors.length || report.smallText.length || report.scrollWidth > report.width)) process.exitCode = 1;
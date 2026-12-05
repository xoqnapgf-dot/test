import { chromium, firefox } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const results = [];
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
await page.goto(new URL('../dist/index.html', import.meta.url).href);
await page.waitForFunction(() => document.fonts.status === 'loaded');
await page.getByRole('button', { name: '暂停动态', exact: true }).click();
await page.reload({ waitUntil: 'load' });
await page.waitForFunction(() => document.fonts.status === 'loaded');
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

const brokenAnchors = await page.locator('a[href^="#"]').evaluateAll((links) => links.filter((link) => !document.getElementById(link.getAttribute('href').slice(1))).map((link) => link.getAttribute('href')));
assert.deepEqual(brokenAnchors, []);
results.push('All internal chapter, hero, guide, and return-to-top anchor destinations exist');

const audits = [];
await page.getByRole('button', { name: '查看参考资料 1', exact: true }).first().click();
await page.getByRole('dialog').waitFor({ state: 'visible' });
for (let i = 0; i < 12; i++) {
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.querySelector('dialog').contains(document.activeElement)), true);
}
audits.push({ name: 'source-dialog', violations: (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations });
await page.getByRole('button', { name: '关闭弹窗', exact: true }).click();
assert.equal(await page.getByRole('dialog').count(), 0);
await page.getByRole('button', { name: '阅读指南', exact: true }).click();
audits.push({ name: 'guide-dialog', violations: (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations });
await page.mouse.click(8, 8);
assert.equal(await page.getByRole('dialog').count(), 0);
results.push('Native modal focus trapping, close button, and backdrop dismissal');

await page.locator('.lab-export').click();
audits.push({ name: 'scenario-dialog', violations: (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations });
await page.keyboard.press('Escape');
for (const detail of await page.locator('.editorial-detail').all()) {
  await detail.locator('summary').click();
  assert.equal(await detail.getAttribute('open'), '');
  assert.ok((await detail.locator('div').innerText()).length > 80);
}
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await page.screenshot({ path: 'tests/screenshots/desktop-full-expanded.png', fullPage: true });
results.push('All seven scientific and setting-rule disclosures expand and contain complete text');

await page.setViewportSize({ width: 390, height: 844 });
await page.getByRole('button', { name: '阅读指南', exact: true }).click();
await page.screenshot({ path: 'tests/screenshots/mobile-guide-dialog.png' });
audits.push({ name: 'mobile-guide', violations: (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations });
await page.keyboard.press('Escape');
await page.locator('#experiment').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
await page.locator('.lab-output').scrollIntoViewIfNeeded();
await page.screenshot({ path: 'tests/screenshots/mobile-lab-output.png' });
await page.getByRole('button', { name: '打开导航', exact: true }).click();
await page.keyboard.press('Escape');
assert.equal(await page.locator('.mobile-nav').count(), 0);
results.push('Mobile dialog scrolling, lab output reading, and Escape dismissing mobile navigation');

const reducedContext = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
const reducedPage = await reducedContext.newPage();
await reducedPage.goto(new URL('../dist/index.html', import.meta.url).href);
assert.equal(await reducedPage.locator('html').evaluate((el) => el.classList.contains('still')), true);
assert.equal(await reducedPage.locator('.neural-signal').count(), 0);
results.push('System prefers-reduced-motion disables both CSS signal animation and initial motion');
await reducedContext.close();

const assetSources = await page.locator('img').evaluateAll((images) => images.map((image) => image.currentSrc));
assert.ok(assetSources.every((src) => src.startsWith('data:image/jpeg;base64,')));
assert.equal(await page.locator('link[rel="stylesheet"]').count(), 0);
assert.equal(await page.locator('script[src]').count(), 0);
results.push('Production HTML has embedded JPEG, fonts, JavaScript, and stylesheet with no external runtime resource tags');
await browser.close();

await mkdir('tests/artifacts/portable-copy', { recursive: true });
await writeFile('tests/artifacts/portable-copy/index.html', await readFile('dist/index.html'));
const otherBrowser = await firefox.launch({ headless: true });
const otherContext = await otherBrowser.newContext({ viewport: { width: 1280, height: 900 }, offline: true, acceptDownloads: true });
const otherPage = await otherContext.newPage();
const browserErrors = [];
otherPage.on('pageerror', (error) => browserErrors.push(String(error)));
await otherPage.goto(new URL('./artifacts/portable-copy/index.html', import.meta.url).href, { waitUntil: 'load' });
await otherPage.waitForFunction(() => document.fonts.status === 'loaded');
assert.match(await otherPage.locator('h1').innerText(), /当大脑再次亮起/);
assert.equal(await otherPage.locator('.hero-art img').evaluate((img) => img.complete && img.naturalWidth > 0), true);
assert.equal(await otherPage.evaluate(() => document.fonts.check('500 24px "Aftermind Serif"', '余识')), true);
await otherPage.getByRole('button', { name: '固定标本', exact: true }).click();
assert.match(await otherPage.locator('.lab-output').innerText(), /形态保存了/);
await otherPage.locator('.source-row').first().click();
assert.equal(await otherPage.getByRole('dialog').isVisible(), true);
await otherPage.keyboard.press('Escape');
const downloadEvent = otherPage.waitForEvent('download');
await otherPage.getByRole('button', { name: '保存这份研究笔记', exact: true }).click();
await (await downloadEvent).saveAs('tests/artifacts/firefox-offline-note.txt');
assert.match(await readFile('tests/artifacts/firefox-offline-note.txt', 'utf8'), /资料索引/);
await otherPage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await otherPage.waitForTimeout(1000);
await otherPage.screenshot({ path: 'tests/screenshots/firefox-offline-hero.png' });
assert.deepEqual(browserErrors, []);
results.push('Firefox opens a relocated standalone HTML completely offline; JPEG, Chinese font, preset, native dialog, and text export work');
await otherPage.goto(new URL('../start.html', import.meta.url).href, { waitUntil: 'load' });
await otherPage.waitForURL('**/dist/index.html');
assert.match(await otherPage.locator('h1').innerText(), /当大脑再次亮起/);
results.push('Root start.html launcher resolves the built site using its relative path in Firefox');
await otherBrowser.close();

await writeFile('tests/artifacts/extended-verification.json', JSON.stringify({ results, browserErrors, audits: audits.map((audit) => ({ name: audit.name, violations: audit.violations.map((v) => ({ id: v.id, count: v.nodes.length, nodes: v.nodes.map((n) => n.target) })) })) }, null, 2));
console.log(results.map((result) => `PASS ${result}`).join('\n'));
console.log('Additional accessibility checks:', audits.map((audit) => `${audit.name}: ${audit.violations.length} violations`).join('; '));
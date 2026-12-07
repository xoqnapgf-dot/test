import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const output = process.env.SCREENSHOT_DIR || '.qa';
mkdirSync(output, { recursive: true });
const file = pathToFileURL(path.resolve('dist/index.html')).href;
const browser = await chromium.launch();
const errors = [];
const checks = [];
const mark = (message) => { checks.push(message); console.log('PASS:', message); };
const watch = (page) => {
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', (request) => errors.push(`${request.url()} ${request.failure()?.errorText}`));
};

async function verifyPage(page, name, mobile) {
  watch(page);
  await page.goto(file);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: '打开全部章节与阅读设置' }).click();
  await page.waitForTimeout(320);
  await page.screenshot({ animations: 'disabled', path: `${output}/${name}-directory.png` });
  await page.getByLabel('大字阅读').check();
  await page.getByLabel('简化动效').check();
  assert.equal(await page.locator('dialog[open]').count(), 1);
  assert.equal(await page.locator('html').getAttribute('data-motion'), 'reduced');
  await page.getByLabel('大字阅读').uncheck();
  await page.getByLabel('简化动效').uncheck();
  await page.locator('.chapter-directory nav button').filter({ hasText: '喜好地图' }).click();
  await page.waitForTimeout(900);
  assert.ok(await page.evaluate(() => Math.abs(document.getElementById('taste').getBoundingClientRect().top - 76) < 5));
  mark(`${name}: directory, reading settings, precise section jump`);

  await page.locator('.chart-toolbar [role=tab]').filter({ hasText: '类型' }).click();
  assert.equal(await page.locator('.genre-row').count(), 8);
  await page.screenshot({ animations: 'disabled', path: `${output}/${name}-genres.png` });

  for (const key of ['叙事', '画面', '优化', '玩法']) {
    const tab = page.locator('.chart-toolbar [role=tab]').filter({ hasText: key });
    await tab.click();
    assert.equal(await tab.getAttribute('aria-selected'), 'true');
  }
  await page.locator('.chart-toolbar [role=tab]').first().focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('.chart-toolbar [role=tab]').nth(1).getAttribute('aria-selected'), 'true');
  await page.getByLabel('选择地图中的游戏').selectOption('30');
  assert.ok((await page.locator('.map-score').innerText()).includes('2.0'));
  await page.locator('.map-game .text-link').click();
  assert.equal(await page.locator('.review-heading h2').innerText(), '巫师3：狂猎');
  assert.equal(await page.locator('.original-section').count(), 4);
  await page.keyboard.press('Escape');
  mark(`${name}: four chart dimensions, keyboard tabs, point selection and original review`);

  await page.getByRole('button', { name: '搜索 86 款原评' }).click();
  await page.getByLabel('搜索全部原评').fill('生化危机');
  await page.waitForTimeout(150);
  const count = Number((await page.locator('.results-count').innerText()).match(/\d+/)[0]);
  assert.ok(count >= 5);
  await page.screenshot({ animations: 'disabled', path: `${output}/${name}-search.png` });
  await page.locator('.library-row').first().click();
  assert.ok(await page.locator('.review-meta').isVisible());
  await page.screenshot({ animations: 'disabled', path: `${output}/${name}-review.png` });
  await page.getByRole('button', { name: '回到原评列表' }).click();
  assert.equal(await page.getByLabel('搜索全部原评').inputValue(), '生化危机');
  await page.getByLabel('清空搜索').click();
  await page.getByLabel('评分范围').selectOption('favorites');
  assert.equal(await page.locator('.results-count').innerText(), '找到 21 款');
  await page.getByLabel('排列方式').selectOption('highest');
  await page.getByRole('button', { name: '下一页原评' }).click();
  assert.equal(await page.locator('.library-row').count(), 9);
  await page.getByLabel('搜索全部原评').fill('没有这样的游戏XYZ');
  assert.ok(await page.locator('.empty-state').isVisible());
  await page.getByRole('button', { name: '重置筛选' }).click();
  await page.locator('.results-count').filter({ hasText: '找到 86 款' }).waitFor();
  assert.equal(await page.locator('.results-count').innerText(), '找到 86 款');
  await page.keyboard.press('Escape');
  mark(`${name}: full-text search, filters, sort, pagination, empty state, back-navigation preserves query`);

  for (const item of await page.locator('.trait-toggle').all()) {
    if (await item.getAttribute('aria-expanded') === 'true') await item.click();
    await item.click();
    assert.equal(await item.getAttribute('aria-expanded'), 'true');
  }
  await page.locator('.contrast-tabs [role=tab]').nth(1).click();
  assert.ok((await page.locator('.comparison').innerText()).includes('8.8'));
  await page.locator('.contrast-tabs [role=tab]').nth(2).click();
  assert.ok((await page.locator('.comparison').innerText()).includes('9.2'));
  await page.screenshot({ animations: 'disabled', path: `${output}/${name}-comparison-state.png` });
  for (let i = 0; i < 7; i++) await page.getByRole('button', { name: '下一次改变主意' }).click();
  assert.equal(await page.locator('.story-current').innerText(), '01');
  await page.getByRole('button', { name: '上一次改变主意' }).click();
  assert.equal(await page.locator('.story-current').innerText(), '07');
  for (const detail of await page.locator('.blind-spots-list details').all()) {
    await detail.locator('summary').click();
    assert.ok(await detail.evaluate((element) => element.open));
  }
  mark(`${name}: all portrait accordions, comparison cases, seven story states and caveats`);

  await page.locator('#next').scrollIntoViewIfNeeded();
  if (mobile) await page.getByLabel('选择推荐游戏').selectOption('ori');
  else await page.locator('.recommendation-tab').filter({ hasText: '精灵与萤火意志' }).click();
  await page.getByRole('button', { name: '放进待玩清单', exact: true }).click();
  assert.equal(await page.locator('.save-button').getAttribute('aria-pressed'), 'true');
  await page.screenshot({ animations: 'disabled', path: `${output}/${name}-saved.png` });
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.recommendation-filter button').click();
  assert.equal(await page.locator('.recommendation-detail h3').innerText(), '精灵与萤火意志');
  await page.getByRole('button', { name: '已放进待玩清单' }).click();
  assert.ok(await page.locator('.recommendation-empty').isVisible());
  await page.getByRole('button', { name: '查看全部', exact: true }).click();
  mark(`${name}: recommendation selection, saved list persistence, remove and empty list`);

  await page.getByRole('button', { name: '创作与分析说明' }).click();
  assert.ok((await page.locator('.method-table').innerText()).includes('0.402'));
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.screenshot({ animations: 'disabled', path: `${output}/${name}-footer.png` });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  mark(`${name}: methodology, direct footer, no horizontal scroll`);
}

try {
  for (const [name, width, height] of [['desktop', 1440, 960], ['mobile', 375, 812]]) {
    const context = await browser.newContext({ viewport: { width, height } });
    await verifyPage(await context.newPage(), name, name === 'mobile');
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 1024, height: 850 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  watch(page);
  await page.goto(`${file}#afterglow`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  assert.ok(await page.evaluate(() => Math.abs(document.getElementById('afterglow').getBoundingClientRect().top - 76) < 5));
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ animations: 'disabled', path: `${output}/reduced-mid-refresh.png` });
  mark('file:// direct middle hash and refresh with prefers-reduced-motion');
  await page.goto(`${file}#act-soul`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  assert.ok(await page.evaluate(() => Math.abs(document.getElementById('afterglow').getBoundingClientRect().top - 76) < 5));
  mark('legacy chapter links remain supported');

  const server = createServer((request, response) => {
    if (request.url === '/favicon.ico') { response.writeHead(204); response.end(); return; }
    if (request.url === '/frame') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html><body style="margin:0;padding:16px;background:#ddd3c2"><iframe title="嵌入阅读" style="width:100%;height:780px;border:0" src="/nested/portrait/#afterglow"></iframe></body></html>'); return;
    }
    const relative = decodeURIComponent((request.url || '').split('?')[0]).replace(/^\/nested\/portrait\//, '') || 'index.html';
    const filename = path.join(path.resolve('dist'), relative);
    if (!filename.startsWith(path.resolve('dist')) || !existsSync(filename)) { response.writeHead(404); response.end('Not found'); return; }
    response.setHeader('Content-Type', filename.endsWith('.html') ? 'text/html; charset=utf-8' : filename.endsWith('.jpg') ? 'image/jpeg' : 'text/plain');
    response.end(readFileSync(filename));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const host = `http://127.0.0.1:${address.port}`;
  await page.goto(`${host}/nested/portrait/#taste`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  assert.ok(await page.evaluate(() => Math.abs(document.getElementById('taste').getBoundingClientRect().top - 76) < 5));
  await page.goto(`${host}/frame`);
  const frame = page.frameLocator('iframe');
  await frame.locator('#afterglow').waitFor();
  await page.waitForTimeout(600);
  await page.screenshot({ animations: 'disabled', path: `${output}/nested-iframe.png` });
  assert.ok(await frame.locator('#afterglow').evaluate((element) => Math.abs(element.getBoundingClientRect().top - 76) < 5));
  mark('arbitrary static subpath and iframe middle-section opening');
  await new Promise((resolve) => server.close(resolve));
  await context.close();
  assert.deepEqual(errors, []);
  mark('zero runtime, request, or console errors during the interaction suite');
  writeFileSync(`${output}/interaction-report.json`, JSON.stringify({ checks, errors }, null, 2));
} finally {
  await browser.close();
}
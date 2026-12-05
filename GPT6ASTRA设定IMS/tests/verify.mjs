import { chromium, firefox, webkit, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

await mkdir('tests/screenshots', { recursive: true });
await mkdir('tests/downloads', { recursive: true });
await mkdir('tests/relocated/isolated', { recursive: true });
const chapterIds = ['overview', 'principles', 'organization', 'authority', 'access', 'research', 'classification', 'procedure', 'headquarters', 'terminology', 'revisions'];
const report = { generated: new Date().toISOString(), checks: [], errors: [], accessibility: [], requests: [], limitations: ['Native operating-system save dialog is not clicked by automation; success, cancellation and permission failure are tested with API stubs.', 'No audio is used.', 'Screenshots and timed state checks do not constitute a measured frame-rate benchmark.'] };
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const prefix = '/deploy/ims/';
  if (!url.pathname.startsWith(prefix)) { response.writeHead(404); response.end(); return; }
  const relative = decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html';
  if (relative.includes('..')) { response.writeHead(403); response.end(); return; }
  try {
    const contents = await readFile(path.join('dist', relative));
    response.writeHead(200, { 'Content-Type': mime[path.extname(relative)] || 'application/octet-stream' });
    response.end(contents);
  } catch { response.writeHead(404); response.end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/deploy/ims/`;
const browser = await chromium.launch({ headless: true });
report.browsers = { chromium: browser.version() };
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true, reducedMotion: 'reduce' });
await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin });
const page = await context.newPage();
page.on('pageerror', error => report.errors.push(error.message));
page.on('response', response => { if (response.status() >= 400) report.errors.push(`${response.status()} ${response.url()}`); });
page.on('request', request => { if (/^https?:/.test(request.url()) && !request.url().startsWith(base)) report.requests.push(request.url()); });

async function check(name, action) {
  try { await action(); report.checks.push({ name, passed: true }); console.log(`PASS ${name}`); }
  catch (error) { report.checks.push({ name, passed: false, error: String(error) }); throw error; }
}
async function go(id, section = '') {
  await page.goto(`${base}#${id}${section ? `/${section}` : ''}`);
  await page.locator('.document-header').waitFor();
  await page.waitForTimeout(130);
}
async function noOverflow(target = page) {
  const result = await target.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth }));
  assert.ok(result.document <= result.width + 1, `Horizontal overflow: ${JSON.stringify(result)}`);
}
async function audit(name) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  report.accessibility.push({ name, violations: result.violations.map(item => ({ id: item.id, impact: item.impact, nodes: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) })) });
}

try {
  await check('Nested static hosting, local fonts and hero imagery', async () => {
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.hero h1')).toContainText('IMS');
    assert.equal(await page.locator('.sidebar .nav-link').count(), 11);
    assert.ok(await page.locator('.hero-image img').evaluate(image => image.complete && image.naturalWidth > 1000));
    const faces = await page.evaluate(() => [...document.fonts].map(font => ({ name: font.family, status: font.status })));
    assert.ok(faces.some(font => font.name.replaceAll('"', '') === 'IMS Sans' && font.status === 'loaded'));
    await noOverflow();
    await page.screenshot({ path: 'tests/screenshots/final-desktop.png' });
    await audit('dark-overview');
  });

  await check('All 11 complete chapters, section links and document citations', async () => {
    for (const id of chapterIds) {
      await go(id);
      assert.ok(await page.locator('.document-section').count() >= 4, `${id}: incomplete chapter`);
      assert.ok((await page.locator('.document-body').innerText()).length > 500, `${id}: empty prose`);
      const sections = await page.locator('.document-section').evaluateAll(elements => elements.map(element => element.id));
      for (const section of sections) {
        await page.locator(`.document-outline nav a[href="#${id}/${section}"]`).click();
        assert.ok(page.url().endsWith(`#${id}/${section}`));
        await page.waitForTimeout(130);
      }
      await noOverflow();
    }
    await page.getByRole('button', { name: '复制文档引用', exact: true }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('IMS-GD-011 / 修订与文档控制 / v1.0');
  });

  await check('Full-text search, keyboard selection, empty result and Escape', async () => {
    await page.keyboard.press('Control+k');
    await page.getByRole('searchbox').fill('石环');
    await expect(page.locator('.search-result')).toHaveCount(2);
    await page.keyboard.press('Enter');
    await expect(page.locator('dialog')).toHaveCount(0);
    await expect(page.locator('.document-header h1')).toContainText('总部与设施');
    await page.keyboard.press('/');
    await page.getByRole('searchbox').fill('xyzzynonexistent8462');
    await expect(page.getByText('没有找到相关内容')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await page.getByRole('searchbox').fill('权限');
    await page.screenshot({ path: 'tests/screenshots/final-search.png' });
    await audit('search-dialog');
    await page.keyboard.press('Escape');
  });

  await check('Bookmark persistence, saved-document navigation and removal', async () => {
    await go('organization');
    await page.getByRole('button', { name: '收藏本章', exact: true }).click();
    await page.reload();
    await expect(page.getByRole('button', { name: '取消本章书签' })).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.sidebar .nav-link[href="#overview"]').click();
    await page.getByRole('button', { name: '我的书签', exact: true }).click();
    await expect(page.locator('.bookmark-item')).toHaveCount(1);
    await page.locator('.bookmark-item > button').first().click();
    await expect(page.locator('.document-header h1')).toContainText('组织架构');
    await page.getByRole('button', { name: '我的书签', exact: true }).click();
    await page.getByRole('button', { name: '移除组织架构书签' }).click();
    await expect(page.getByText('尚未收藏文档')).toBeVisible();
    await page.keyboard.press('Escape');
  });

  await check('Identifier controls validate zero, padding and larger sequences', async () => {
    await go('classification', 'numbering');
    await page.getByRole('combobox', { name: /来源代码/ }).selectOption('EG');
    await page.getByRole('combobox', { name: /主要类型/ }).selectOption('H');
    await page.getByLabel('登记序号').fill('37');
    await expect(page.locator('.identifier-preview')).toContainText('EG-H-0037');
    await page.getByRole('button', { name: '复制编号格式', exact: true }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('EG-H-0037');
    await page.getByLabel('登记序号').fill('0');
    await expect(page.getByLabel('登记序号')).toHaveAttribute('aria-invalid', 'true');
    await page.getByLabel('登记序号').fill('12345');
    await expect(page.locator('.identifier-preview')).toContainText('12345');
    await page.getByLabel('登记序号').fill('abc');
    await expect(page.getByLabel('登记序号')).toHaveAttribute('aria-invalid', 'true');
    await page.getByLabel('登记序号').fill('');
    await page.getByRole('tab', { name: /R3.*紧急/ }).click();
    await expect(page.locator('#risk-description')).toContainText('不以最高风险标记代替处置令');
    await page.keyboard.press('Home');
    await expect(page.getByRole('tab', { name: /R0.*常规/ })).toHaveAttribute('aria-selected', 'true');
    await page.locator('.identifier-widget').scrollIntoViewIfNeeded();
    await page.screenshot({ path: 'tests/screenshots/final-classification.png' });
    await audit('classification-controls');
  });

  await check('All workflow stages and glossary filtering/expansion', async () => {
    await go('procedure');
    for (const title of ['接收线索', '初步核查', '调查研究', '独立复核', '决定与回访']) {
      await page.getByRole('tab', { name: new RegExp(title) }).click();
      await expect(page.locator('#workflow-description h3')).toHaveText(title);
    }
    await go('terminology');
    await page.getByLabel('筛选术语').fill('Custody');
    await expect(page.locator('.glossary-item')).toHaveCount(1);
    await page.locator('.glossary-item > button').click();
    await expect(page.locator('.glossary-item p')).toContainText('保管权不等同于所有权');
    await page.getByLabel('筛选术语').fill('no-such-term');
    await expect(page.getByText('没有匹配的术语')).toBeVisible();
    await page.getByRole('button', { name: '清除术语筛选' }).click();
    await expect(page.locator('.glossary-item')).toHaveCount(10);
  });

  await check('Headquarters views, five coherent access states and autoplay end', async () => {
    await go('headquarters', 'site');
    await page.getByRole('tab', { name: '地下中枢', exact: true }).click();
    await expect.poll(() => page.locator('.facility-figure img').evaluate(image => image.complete && image.naturalWidth > 0)).toBeTruthy();
    await page.getByRole('tab', { name: '通行示意', exact: true }).click();
    await page.locator('.headquarters-widget').scrollIntoViewIfNeeded();
    for (const [index, title] of ['地表待机', '立柱升起', '盖板开启', '平台下降', '地表复位'].entries()) {
      await page.getByRole('tab', { name: new RegExp(title) }).click();
      await expect(page.locator('.access-diagram > svg')).toHaveAttribute('aria-label', `石环入口通行示意：${title}`);
      await page.screenshot({ path: `tests/screenshots/access-state-${index}.png` });
    }
    await page.getByRole('button', { name: '复位示意', exact: true }).click();
    await page.getByRole('button', { name: '演示通行', exact: true }).click();
    await expect(page.getByRole('button', { name: '重新演示', exact: true })).toBeVisible({ timeout: 12000 });
    await expect(page.getByRole('tab', { name: /05.*地表复位/ })).toHaveAttribute('aria-selected', 'true');
    await audit('headquarters-diagram');
  });

  await check('Light reading mode persists; dark mode restored', async () => {
    await go('overview');
    await page.getByRole('button', { name: '切换浅色阅读' }).click();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    await page.screenshot({ path: 'tests/screenshots/final-light.png' });
    await audit('light-overview');
    await page.getByRole('button', { name: '切换深色阅读' }).click();
  });

  await check('Responsive overflow checks at 320, 390, 768, 1280 and 1920 px', async () => {
    for (const width of [320, 390, 768, 1280, 1920]) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
      for (const id of chapterIds) {
        await go(id);
        if (id === 'classification') await page.getByLabel('登记序号').fill('12345678');
        await noOverflow();
      }
      await go('overview');
      await page.screenshot({ path: `tests/screenshots/viewport-${width}.png` });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await go('overview');
    await page.getByRole('button', { name: '打开章节目录' }).click();
    const bounds = await page.locator('.drawer-modal').boundingBox();
    assert.ok(bounds.height >= 840, `Mobile drawer cropped: ${bounds.height}`);
    await page.screenshot({ path: 'tests/screenshots/final-mobile-menu.png' });
    await page.locator('.drawer-modal a[href="#revisions"]').click();
    await expect(page.locator('.document-header h1')).toContainText('修订与文档控制');
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.getByRole('button', { name: '打开章节目录' }).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 1000 });
  });

  await check('Browser back/forward, unknown hashes and malformed encoding', async () => {
    await go('overview');
    await page.locator('.sidebar .nav-link[href="#principles"]').click();
    await page.locator('.sidebar .nav-link[href="#authority"]').click();
    await page.goBack();
    await expect(page.locator('.document-header h1')).toContainText('使命与基本原则');
    await page.goForward();
    await expect(page.locator('.document-header h1')).toContainText('权限与行动边界');
    await page.goto(`${base}#does-not-exist`);
    await expect(page.locator('.hero h1')).toContainText('IMS');
    await page.goto(`${base}#%E0%A4%A`);
    await expect(page.locator('.hero h1')).toContainText('IMS');
  });

  await check('Native save API success, cancellation and denied-permission fallback', async () => {
    await page.evaluate(() => {
      window.showSaveFilePicker = async () => ({ createWritable: async () => ({ write: async blob => { window.__testSavedHtml = await blob.text(); }, close: async () => {} }) });
    });
    await page.getByRole('button', { name: '导出手册', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('已保存');
    assert.ok(await page.evaluate(() => window.__testSavedHtml.includes('id="ims-runtime"')));
    await page.evaluate(() => { window.showSaveFilePicker = async () => { throw new DOMException('cancelled', 'AbortError'); }; });
    await page.getByRole('button', { name: '导出手册', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('已取消保存');
    await page.evaluate(() => { window.showSaveFilePicker = async () => { throw new DOMException('denied', 'SecurityError'); }; });
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: '导出手册', exact: true }).click();
    const download = await pending;
    await download.saveAs('tests/downloads/IMS-Handbook-v1.0.html');
    assert.equal(await download.failure(), null);
    const html = await readFile('tests/downloads/IMS-Handbook-v1.0.html', 'utf8');
    assert.ok(html.includes('data:image/webp;base64,'));
    assert.ok(html.includes('data:font/woff2;base64,'));
    assert.ok(!html.includes('type="module"'));
    await copyFile('tests/downloads/IMS-Handbook-v1.0.html', 'tests/relocated/isolated/handbook.html');
  });

  await check('First render does not wait for export payload; early export waits safely', async () => {
    const delayedContext = await browser.newContext({ acceptDownloads: true, reducedMotion: 'reduce' });
    const reader = await delayedContext.newPage();
    await reader.route('**/ims-export.js', async route => { await new Promise(resolve => setTimeout(resolve, 2500)); await route.continue(); });
    await reader.addInitScript(() => { window.showSaveFilePicker = undefined; });
    const start = Date.now();
    await reader.goto(base, { waitUntil: 'domcontentloaded' });
    await expect(reader.locator('.hero h1')).toContainText('IMS');
    assert.equal(await reader.evaluate(() => typeof window.__IMS_EXPORT_HTML__), 'undefined');
    report.firstRenderBeforeDelayedExportMs = Date.now() - start;
    const pending = reader.waitForEvent('download');
    await reader.getByRole('button', { name: '导出手册', exact: true }).click();
    const download = await pending;
    assert.equal(await download.failure(), null);
    await expect(reader.getByRole('status')).toContainText('交给浏览器下载');
    await reader.unroute('**/ims-export.js');
    await reader.route('**/ims-export.js', route => route.abort('failed'));
    await reader.reload({ waitUntil: 'domcontentloaded' });
    await reader.waitForFunction(() => document.getElementById('ims-export-data')?.dataset.failed === 'true');
    await reader.getByRole('button', { name: '导出手册', exact: true }).click();
    await expect(reader.getByRole('status')).toContainText('离线资源载入失败');
    await expect(reader.getByRole('button', { name: '导出手册', exact: true })).toBeEnabled();
    await delayedContext.close();
  });

  await check('Direct file entry and relocated single-file export work with network blocked', async () => {
    const offlineContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true, reducedMotion: 'reduce' });
    const offline = await offlineContext.newPage();
    const external = [];
    const errors = [];
    offline.on('pageerror', error => errors.push(error.message));
    await offline.route(/^https?:/, async route => { external.push(route.request().url()); await route.abort(); });
    for (const filename of ['START.html', 'dist/index.html', 'tests/relocated/isolated/handbook.html']) {
      await offline.goto(pathToFileURL(path.resolve(filename)).href);
      await offline.evaluate(() => document.fonts.ready);
      await expect(offline.locator('.hero h1')).toContainText('IMS');
      const fonts = await offline.evaluate(() => [...document.fonts].map(font => ({ name: font.family, status: font.status })));
      assert.ok(fonts.some(font => font.name.replaceAll('"', '') === 'IMS Sans' && font.status === 'loaded'), `Offline Chinese font missing in ${filename}`);
      assert.ok(await offline.locator('.hero-image img').evaluate(image => image.complete && image.naturalWidth > 0));
      for (const id of chapterIds) {
        await offline.locator(`.sidebar .nav-link[href="#${id}"]`).click();
        assert.ok(await offline.locator('.document-section').count() >= 4);
      }
      await offline.locator('.sidebar .nav-link[href="#headquarters"]').click();
      await offline.getByRole('tab', { name: '地下中枢' }).click();
      await expect(offline.locator('.facility-figure img')).toHaveJSProperty('complete', true);
      assert.ok(await offline.locator('.facility-figure img').evaluate(image => image.naturalWidth > 0));
    }
    await offline.getByRole('button', { name: '搜索基础文档' }).click();
    await offline.getByRole('searchbox').fill('ZZ');
    assert.ok(await offline.locator('.search-result').count() > 0);
    await offline.keyboard.press('Escape');
    await offline.evaluate(() => { window.showSaveFilePicker = undefined; });
    const pending = offline.waitForEvent('download');
    await offline.getByRole('button', { name: '导出手册', exact: true }).click();
    const download = await pending;
    await download.saveAs('tests/downloads/reexported.html');
    await offline.goto(pathToFileURL(path.resolve('tests/downloads/reexported.html')).href);
    await expect(offline.locator('.hero h1')).toContainText('IMS');
    await offline.screenshot({ path: 'tests/screenshots/standalone-offline.png' });
    assert.deepEqual(external, []);
    assert.deepEqual(errors, []);
    await offlineContext.close();
  });

  await check('Storage denial and print layout do not break reading', async () => {
    const restricted = await browser.newContext({ reducedMotion: 'reduce' });
    await restricted.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } }));
    const reader = await restricted.newPage();
    await reader.goto(base);
    await reader.getByRole('button', { name: '收藏本章', exact: true }).click();
    await expect(reader.getByRole('status')).toContainText('仅在本次阅览中有效');
    await restricted.close();
    await go('classification');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.sidebar')).toBeHidden();
    await expect(page.locator('.risk-widget .print-only')).toBeVisible();
    await page.pdf({ path: 'tests/downloads/classification-print.pdf', format: 'A4', printBackground: true });
    await page.emulateMedia({ media: 'screen' });
  });

  await check('Firefox and WebKit independently open and export portable editions', async () => {
    for (const engine of [firefox, webkit]) {
      const second = await engine.launch({ headless: true });
      report.browsers[engine.name()] = second.version();
      const secondContext = await second.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true });
      const reader = await secondContext.newPage();
      const errors = [];
      reader.on('pageerror', error => errors.push(error.message));
      for (const url of [base, pathToFileURL(path.resolve('tests/relocated/isolated/handbook.html')).href]) {
        await reader.goto(url);
        await reader.evaluate(() => document.fonts.ready);
        await expect(reader.locator('.hero h1')).toContainText('IMS');
        assert.ok(await reader.locator('.hero-image img').evaluate(image => image.complete && image.naturalWidth > 0));
        await reader.locator('.sidebar .nav-link[href="#classification"]').click();
        await reader.getByLabel('登记序号').fill('5');
        await expect(reader.locator('.identifier-preview')).toContainText('0005');
        await reader.getByRole('button', { name: '搜索基础文档' }).click();
        await reader.getByRole('searchbox').fill('总部');
        assert.ok(await reader.locator('.search-result').count() > 0);
        await reader.keyboard.press('Escape');
        await expect(reader.locator('dialog')).toHaveCount(0);
        await noOverflow(reader);
      }
      await reader.screenshot({ path: `tests/screenshots/${engine.name()}-offline.png` });
      await reader.evaluate(() => { window.showSaveFilePicker = undefined; });
      const pending = reader.waitForEvent('download');
      await reader.getByRole('button', { name: '导出手册', exact: true }).click();
      const download = await pending;
      await download.saveAs(`tests/downloads/${engine.name()}-reexport.html`);
      await reader.goto(pathToFileURL(path.resolve(`tests/downloads/${engine.name()}-reexport.html`)).href);
      await expect(reader.locator('.hero h1')).toContainText('IMS');
      assert.deepEqual(errors, []);
      await second.close();
    }
  });

  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.requests, []);
  assert.deepEqual(report.accessibility.filter(item => item.violations.length), [], 'Accessibility audit must not contain unresolved violations.');
} catch (error) {
  report.failure = String(error);
  await page.screenshot({ path: 'tests/screenshots/failure.png', fullPage: true });
  console.error(error);
  process.exitCode = 1;
} finally {
  await writeFile('tests/verification-report.json', JSON.stringify(report, null, 2));
  console.log(`Completed ${report.checks.filter(check => check.passed).length}/${report.checks.length} checks`);
  console.log(`Accessibility violations: ${report.accessibility.reduce((total, item) => total + item.violations.length, 0)}`);
  await browser.close();
  server.close();
}
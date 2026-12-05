import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';

await mkdir('tests/screenshots', { recursive: true });
await mkdir('tests/artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, acceptDownloads: true });
const page = await context.newPage();
const failures = [];
const checks = [];
page.on('pageerror', (error) => failures.push(String(error)));

async function section(id) {
  await page.evaluate((sectionId) => {
    const target = document.getElementById(sectionId);
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - (window.innerWidth < 700 ? 138 : 165), behavior: 'instant' });
  }, id);
  await page.waitForTimeout(1050);
}

async function screenshot(name, options = {}) {
  await page.screenshot({ path: `tests/screenshots/${name}.png`, ...options });
}

try {
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  await page.waitForTimeout(1200);
  assert.equal(await page.locator('h1').count(), 1);
  assert.match(await page.title(), /AFTERMIND/);
  assert.equal(await page.locator('.hero-art img').evaluate((img) => img.complete && img.naturalWidth > 0), true);
  assert.equal(await page.evaluate(() => document.fonts.check('500 24px "Aftermind Serif"', '余识')), true);
  assert.equal(await page.evaluate(() => document.fonts.check('400 14px "Aftermind Sans"', '记忆')), true);
  checks.push('Desktop initial render, local JPEG decoding, and both Chinese fonts');
  await screenshot('desktop-hero');
  await screenshot('desktop-full', { fullPage: true });

  for (const id of ['answer', 'science', 'memory', 'experiment', 'world', 'sources']) {
    await section(id);
    await screenshot(`desktop-${id}`);
    assert.equal(await page.locator(`.chapter-inner a[href="#${id}"]`).getAttribute('aria-current'), 'location');
  }
  checks.push('All six chapters render and active chapter follows scroll');

  await section('memory');
  for (const label of ['提取受阻', '信息已失', '结构尚存']) {
    await page.getByRole('tab', { name: label, exact: true }).click();
    assert.equal(await page.getByRole('tab', { name: label, exact: true }).getAttribute('aria-selected'), 'true');
  }
  await page.getByRole('tab', { name: '信息已失', exact: true }).click();
  await screenshot('memory-information-lost');
  await page.getByRole('button', { name: '重置记忆路径', exact: true }).click();
  await page.getByRole('button', { name: '暂停路径动画', exact: true }).click();
  assert.equal(await page.locator('.memory-explorer .neural-signal').count(), 0);
  await page.getByRole('button', { name: '播放路径动画', exact: true }).click();
  await page.getByRole('tab', { name: '结构尚存', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.getByRole('tab', { name: '提取受阻', exact: true }).getAttribute('aria-selected'), 'true');
  await page.keyboard.press('End');
  assert.equal(await page.getByRole('tab', { name: '信息已失', exact: true }).getAttribute('aria-selected'), 'true');
  await page.keyboard.press('Home');
  assert.equal(await page.getByRole('tab', { name: '结构尚存', exact: true }).getAttribute('aria-selected'), 'true');
  checks.push('Three memory states, reset, animation play and pause');

  await section('answer');
  await page.getByRole('button', { name: '查看参考资料 1', exact: true }).first().click();
  await page.getByRole('dialog').waitFor({ state: 'visible' });
  assert.equal(await page.getByRole('dialog').count(), 1);
  assert.match(await page.locator('dialog').innerText(), /没有证明什么/);
  assert.match(await page.locator('dialog a').getAttribute('href'), /PMC6844189/);
  await screenshot('source-dialog');
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog').count(), 0);
  checks.push('Inline evidence opens locally readable source dialog and Escape closes it');

  await section('experiment');
  const presetTests = [
    ['完整大脑', 'fresh'], ['局部损伤', 'damaged'], ['神经树根', 'roots'],
    ['腐败遗体', 'decay'], ['固定标本', 'fixed'], ['大脑缺失', 'missing'],
  ];
  for (const [label, value] of presetTests) {
    await page.getByRole('button', { name: label, exact: true }).click();
    assert.equal(await page.locator('#condition').inputValue(), value);
    assert.equal(await page.getByRole('button', { name: label, exact: true }).getAttribute('aria-pressed'), 'true');
    assert.ok((await page.locator('.output-title h3').innerText()).length > 10);
  }
  assert.match(await page.locator('.lab-output').innerText(), /不能替代已失去的大脑/);
  await page.getByRole('button', { name: '固定标本', exact: true }).click();
  await screenshot('scenario-fixed-specimen');
  await page.locator('#condition').selectOption('roots');
  await page.locator('input[name="support"][value="ritual"]').check();
  await page.locator('#trace').fill('2');
  await page.locator('#senses').selectOption('0');
  assert.match(await page.locator('.lab-output').innerText(), /不能自然行动/);
  const combinations = await page.evaluate(async () => {
    const { evaluateScenario } = await import(new URL('./src/lib/scenario.ts', location.href).href);
    let count = 0;
    for (const condition of ['fresh', 'damaged', 'roots', 'decay', 'fixed', 'missing']) {
      for (const trace of [0, 1, 2]) for (const support of ['stimulation', 'physiology', 'ritual']) for (const senses of [0, 1, 2]) {
        const result = evaluateScenario({ condition, trace, support, senses });
        for (const key of ['title', 'reality', 'memory', 'rule', 'embodiment', 'ethics']) {
          if (typeof result[key] !== 'string' || result[key].length < 8) throw new Error(`Invalid ${key}`);
        }
        if (condition === 'missing' && result.trace !== 0) throw new Error('Missing brain incorrectly retains trace');
        count++;
      }
    }
    return count;
  });
  assert.equal(combinations, 162);
  await page.getByRole('button', { name: '生成这份设定档案', exact: true }).click();
  assert.match(await page.locator('dialog').innerText(), /伦理优先项/);
  const archiveDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: '下载完整档案', exact: true }).click();
  await (await archiveDownload).saveAs('tests/artifacts/scenario.txt');
  assert.match(await readFile('tests/artifacts/scenario.txt', 'utf8'), /不是实验方案/);
  await page.keyboard.press('Escape');
  checks.push('All six presets, manual controls, all 162 input combinations, and scenario text download');

  await section('world');
  await page.getByRole('button', { name: /第一例归来/ }).click();
  assert.equal(await page.getByRole('button', { name: '上一阶段', exact: true }).isDisabled(), true);
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '下一阶段', exact: true }).click();
  assert.equal(await page.getByRole('button', { name: '下一阶段', exact: true }).isDisabled(), true);
  assert.match(await page.locator('.world-content').innerText(), /单点失效/);
  await screenshot('world-long-term');
  await page.getByRole('button', { name: '上一阶段', exact: true }).click();
  checks.push('All four social phases and correct first/last phase control boundaries');

  await section('sources');
  assert.equal(await page.locator('.source-row').count(), 8);
  await page.locator('.source-filters button').filter({ hasText: '实证研究' }).click();
  assert.equal(await page.locator('.source-row').count(), 3);
  await page.getByRole('searchbox', { name: '搜索参考资料' }).fill('BrainEx');
  assert.equal(await page.locator('.source-row').count(), 1);
  await page.getByRole('searchbox', { name: '搜索参考资料' }).fill('no-match-12345');
  assert.equal(await page.locator('.empty-sources').count(), 1);
  await page.getByRole('button', { name: '清除搜索与筛选', exact: true }).click();
  assert.equal(await page.locator('.source-row').count(), 8);
  checks.push('Source categories, keyword search, empty state, and filter reset');

  const sourceButtons = await page.locator('.source-row').all();
  for (const button of sourceButtons) {
    await button.click();
    assert.match(await page.locator('dialog').innerText(), /它支持什么/);
    assert.equal(await page.locator('dialog a[target="_blank"]').count(), 1);
    await page.keyboard.press('Escape');
  }
  checks.push('All eight source details and external original-document destinations');

  await page.getByRole('button', { name: '阅读指南', exact: true }).click();
  assert.equal(await page.locator('.guide-chapters a').count(), 6);
  await page.keyboard.press('Escape');
  await page.locator('.closing-section').scrollIntoViewIfNeeded();
  const noteDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: '保存这份研究笔记', exact: true }).click();
  await (await noteDownload).saveAs('tests/artifacts/research.txt');
  assert.match(await readFile('tests/artifacts/research.txt', 'utf8'), /PMC8977464/);
  await page.getByRole('button', { name: '暂停动态', exact: true }).click();
  assert.equal(await page.locator('html').evaluate((el) => el.classList.contains('still')), true);
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.locator('html').evaluate((el) => el.classList.contains('still')), true);
  checks.push('Reader guide, complete research export, and persisted motion preference');

  const accessibility = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  await writeFile('tests/artifacts/accessibility.json', JSON.stringify(accessibility.violations, null, 2));
  console.log('Accessibility violations:', accessibility.violations.map((v) => `${v.id} (${v.nodes.length})`).join(', ') || 'none');

  for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 1000 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const dimensions = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, window: window.innerWidth }));
    assert.ok(dimensions.doc <= dimensions.window, `Horizontal overflow at ${width}: ${dimensions.doc}`);
    if (width === 390 || width === 768 || width === 1024) await screenshot(`width-${width}`);
  }
  checks.push('No document overflow at 320, 360, 390, 768, 1024, 1440, and 1920px');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: '打开导航', exact: true }).click();
  assert.equal(await page.locator('.mobile-nav a').count(), 6);
  await screenshot('mobile-menu');
  await page.locator('.mobile-nav a[href="#experiment"]').click();
  assert.equal(await page.locator('.mobile-nav').count(), 0);
  await page.waitForTimeout(1200);
  assert.ok(Math.abs(await page.locator('#experiment').evaluate((el) => el.getBoundingClientRect().top) - 130) <= 3, 'Native mobile anchor has incorrect offset');
  assert.equal(await page.locator('.chapter-inner a[href="#experiment"]').getAttribute('aria-current'), 'location');
  const activeNavBounds = await page.locator('.chapter-inner a.active').boundingBox();
  assert.ok(activeNavBounds.x >= 0 && activeNavBounds.x + activeNavBounds.width <= 390, 'Active mobile chapter is offscreen');
  await screenshot('mobile-lab');
  for (const id of ['science', 'memory', 'world', 'sources']) { await section(id); await screenshot(`mobile-${id}`); }
  checks.push('Mobile navigation, lab, and all major mobile reading sections');

  const offline = await browser.newContext({ viewport: { width: 1440, height: 1000 }, offline: true });
  const offlinePage = await offline.newPage();
  const offlineErrors = [];
  const remoteRequests = [];
  offlinePage.on('pageerror', (error) => offlineErrors.push(String(error)));
  offlinePage.on('request', (request) => { if (/^https?:/.test(request.url())) remoteRequests.push(request.url()); });
  await offlinePage.goto(new URL('../dist/index.html', import.meta.url).href, { waitUntil: 'load' });
  await offlinePage.waitForFunction(() => document.fonts.status === 'loaded');
  assert.match(await offlinePage.locator('h1').innerText(), /当大脑再次亮起/);
  assert.equal(await offlinePage.locator('.hero-art img').evaluate((img) => img.complete && img.naturalWidth > 0), true);
  assert.equal(await offlinePage.evaluate(() => document.fonts.check('500 24px "Aftermind Serif"', '余识')), true);
  await offlinePage.getByRole('button', { name: '大脑缺失', exact: true }).click();
  assert.match(await offlinePage.locator('.lab-output').innerText(), /不能替代已失去的大脑/);
  await offlinePage.locator('.source-row').first().click();
  assert.match(await offlinePage.locator('dialog').innerText(), /研究或资料说明/);
  await offlinePage.keyboard.press('Escape');
  await offlinePage.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await offlinePage.waitForTimeout(1000);
  await offlinePage.screenshot({ path: 'tests/screenshots/offline-file-hero.png' });
  assert.deepEqual(offlineErrors, []);
  assert.deepEqual(remoteRequests, []);
  checks.push('Built HTML opens over file:// while fully offline; fonts, JPEG, lab, and citations work with zero HTTP requests');
  await offline.close();

  const builtHtml = await readFile('dist/index.html');
  const server = createServer((request, response) => {
    if (request.url === '/nested/edition/' || request.url === '/nested/edition/index.html') { response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); response.end(builtHtml); }
    else { response.writeHead(404); response.end('Not found'); }
  });
  await new Promise((resolve) => server.listen(4179, '127.0.0.1', resolve));
  try {
    await page.goto('http://127.0.0.1:4179/nested/edition/', { waitUntil: 'networkidle' });
    assert.equal(await page.locator('.hero-art img').evaluate((img) => img.complete && img.naturalWidth > 0), true);
    assert.equal(await page.locator('.source-row').count(), 8);
    checks.push('Built production app renders from a nested static-host subdirectory');
  } finally { server.close(); }

  assert.deepEqual(failures, []);
  await writeFile('tests/artifacts/verification.json', JSON.stringify({ status: 'passed', checks, browserErrors: failures, accessibilityViolations: accessibility.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length })) }, null, 2));
  console.log(checks.map((check) => `PASS ${check}`).join('\n'));
} catch (error) {
  await screenshot('failure-state').catch(() => {});
  await writeFile('tests/artifacts/verification.json', JSON.stringify({ status: 'failed', error: String(error), checks, browserErrors: failures }, null, 2));
  throw error;
} finally { await browser.close(); }
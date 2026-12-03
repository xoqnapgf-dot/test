import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const req = createRequire(new URL('../ai-orbit-cube/package.json', import.meta.url));
const chromium = req('@sparticuz/chromium');
const playwright = req('playwright-core').chromium;
const ids = ['ai-constellation-cube','ai-orbit-cube','bandori-review-vol1','bandori-review-vol2','destruction-energy-explainer','infinite-monkey-lab','kaminare-pv','power-scale-general-rules','ruguo-mingtian-mv','shader-seascape-render','suno-v6-remaster'];

test('private static build serves encrypted multi-file project via service worker', {timeout:90000}, async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'gallery-private-test-'));
  let server, browser;
  try {
    const src = path.join(tmp,'src'), out = path.join(tmp,'site');
    fs.mkdirSync(src);
    for (const name of ['index.html','gallery.css','gallery.js','manifest.webmanifest','apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','service-worker.js','private-deploy/worker.js','tools/build-private-deployment.cjs']) {
      fs.mkdirSync(path.dirname(path.join(src,name)), {recursive:true}); fs.copyFileSync(path.join(root,name),path.join(src,name));
    }
    const password = crypto.randomBytes(24).toString('hex'), salt = crypto.randomBytes(16), iterations = 120000;
    const key = crypto.pbkdf2Sync(password,salt,iterations,32,'sha256');
    const iv = crypto.randomBytes(12), cipher = crypto.createCipheriv('aes-256-gcm',key,iv);
    const canary = {iv:iv.toString('base64'), data:Buffer.concat([cipher.update('GALLERY_OK'),cipher.final(),cipher.getAuthTag()]).toString('base64')};
    fs.mkdirSync(path.join(src,'standalone'));
    const originalDir = path.join(tmp, 'originals'); fs.mkdirSync(originalDir);
    const originalName = '道家三十六天-v5.html'; const originalData = '<title>Original standalone</title>';
    fs.writeFileSync(path.join(originalDir,originalName),originalData);
    fs.writeFileSync(path.join(src,'standalone/config.json'),JSON.stringify({v:1,salt:salt.toString('base64'),iterations,canary,files:[{enc:originalName+'.enc',bytes:Buffer.byteLength(originalData)}]}));
    for (const id of ids) {
      fs.mkdirSync(path.join(src,id));
      fs.writeFileSync(path.join(src,id,'index.html'), '<!doctype html><title>Private fixture</title><link rel="stylesheet" href="./style.css"><script defer src="./app.js"></script><body>fixture</body>');
      fs.writeFileSync(path.join(src,id,'style.css'), 'body { background: rgb(1, 2, 3) }');
      fs.writeFileSync(path.join(src,id,'app.js'), 'document.body.dataset.loaded="yes"');
      fs.writeFileSync(path.join(src,id,'gallery-return.js'), "link.href = '../index.html';");
      fs.writeFileSync(path.join(src,id,'audio.mp3'), 'abcdefghij');
    }
    assert.equal(spawnSync('git',['init','-q'],{cwd:src}).status,0);
    const dataset = path.join(tmp, 'songs.json');
    fs.writeFileSync(dataset, JSON.stringify(Array.from({length:75}, () => ({title:'Fixture'}))));
    const build = spawnSync(process.execPath,[path.join(src,'tools/build-private-deployment.cjs')],{cwd:src,env:{...process.env,GALLERY_PASSWORD:password,GALLERY_BUILD_DIR:out,SUNO_DATA_FILE:dataset,GALLERY_SOURCE_DIR:originalDir}});
    assert.equal(build.status,0,build.stderr.toString());
    assert.equal(fs.existsSync(path.join(out,ids[0],'index.html')),false);
    assert.equal(fs.existsSync(path.join(out,'standalone',originalName)),false);
    assert.notEqual(fs.readFileSync(path.join(out,'standalone',originalName+'.enc'),'utf8').includes(originalData),true);
    assert.equal(fs.readdirSync(path.join(out,'vault-files')).length,56);
    server = createServer((request,response) => {
      try {
        const p = decodeURIComponent(new URL(request.url,'http://local').pathname);
        const file = path.join(out,p === '/' ? 'index.html' : p);
        const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json'};
        const content = fs.readFileSync(file); response.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream'}); response.end(content);
      } catch {response.writeHead(404);response.end();}
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;
    await chromium.inflate(path.join(root,'ai-orbit-cube/node_modules/@sparticuz/chromium/bin/al2023.tar.br'));
    chromium.setupLambdaEnvironment('/tmp/al2023/lib');
    browser = await playwright.launch({executablePath:await chromium.default.executablePath(),args:[...chromium.default.args,'--no-sandbox'],headless:true});
    const page = await browser.newPage();
    await page.goto(origin);
    await page.waitForFunction(() => !document.querySelector('#gate-submit').disabled);
    await page.fill('#gate-password',password);
    await page.click('#gate-submit');
    await page.waitForSelector('#gate.unlocked',{timeout:30000});
    await page.locator('.preview-button').first().click();
    await page.waitForFunction(() => document.querySelector('#preview-frame').contentDocument?.body?.dataset.loaded === 'yes');
    const result = await page.evaluate(async () => {
      const frame = document.querySelector('#preview-frame');
      const response = await fetch('./protected/ai-constellation-cube/audio.mp3', {headers:{Range:'bytes=2-5'}});
      return {title:frame.contentDocument.title, color:frame.contentWindow.getComputedStyle(frame.contentDocument.body).backgroundColor, status:response.status, range:response.headers.get('content-range'), text:await response.text()};
    });
    assert.deepEqual(result,{title:'Private fixture', color:'rgb(1, 2, 3)', status:206, range:'bytes 2-5/10', text:'cdef'});
    const cacheText = await page.evaluate(async () => { const name = (await caches.keys()).find(k => k.startsWith('gallery-ciphertext-')); const c = await caches.open(name); const keys = await c.keys(); return (await (await c.match(keys[0])).text()).includes('Private fixture'); });
    assert.equal(cacheText,false);
    await page.click('#close-preview');
    await page.locator('.preview-button').last().click();
    await page.waitForFunction(() => document.querySelector('#preview-frame').contentDocument?.title === 'Original standalone');
  } finally {
    await browser?.close();
    if (server) await new Promise(resolve => server.close(resolve));
    fs.rmSync(tmp,{recursive:true,force:true});
  }
});

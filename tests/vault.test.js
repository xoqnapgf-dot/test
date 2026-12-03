const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');

test('adding and rotating encrypted exhibits preserves existing files and rejects incorrect passwords', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gallery-test-'));
  const password = crypto.randomBytes(32).toString('hex');
  const next = crypto.randomBytes(32).toString('hex');
  const run = (script, env) => spawnSync(process.execPath, [path.join(root, 'tools', script)], {env: {...process.env, GALLERY_VAULT_DIR: dir, ...env}});
  try {
    fs.writeFileSync(path.join(dir, 'one.html'), '<title>one</title>');
    assert.equal(run('encrypt-standalone.cjs', {GALLERY_PASSWORD:password}).status, 0);
    fs.rmSync(path.join(dir, 'one.html'));
    const originalConfig = fs.readFileSync(path.join(dir, 'config.json'), 'utf8');
    const originalFile = fs.readFileSync(path.join(dir, 'one.html.enc'), 'utf8');
    fs.writeFileSync(path.join(dir, 'two.html'), '<title>two</title>');
    assert.notEqual(run('encrypt-standalone.cjs', {GALLERY_PASSWORD:'wrong'}).status, 0);
    assert.equal(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'), originalConfig);
    assert.equal(run('encrypt-standalone.cjs', {GALLERY_PASSWORD:password}).status, 0);
    assert.equal(fs.readFileSync(path.join(dir, 'one.html.enc'), 'utf8'), originalFile);
    fs.rmSync(path.join(dir, 'two.html'));
    const config = JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'));
    assert.equal(config.files.length, 2);
    assert.equal(config.salt, JSON.parse(originalConfig).salt);
    assert.notEqual(run('rekey-standalone.cjs', {GALLERY_PASSWORD:'wrong', NEW_GALLERY_PASSWORD:next}).status, 0);
    assert.equal(run('rekey-standalone.cjs', {GALLERY_PASSWORD:password, NEW_GALLERY_PASSWORD:next}).status, 0);
    const changed = JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'));
    assert.notEqual(changed.salt, config.salt);
    const key = crypto.pbkdf2Sync(next, Buffer.from(changed.salt, 'base64'), changed.iterations, 32, 'sha256');
    for (const [name, content] of [['one', '<title>one</title>'], ['two', '<title>two</title>']]) {
      const payload = JSON.parse(fs.readFileSync(path.join(dir, name + '.html.enc'), 'utf8'));
      const data = Buffer.from(payload.data, 'base64');
      const dec = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(payload.iv, 'base64'));
      dec.setAuthTag(data.subarray(-16));
      assert.equal(Buffer.concat([dec.update(data.subarray(0, -16)), dec.final()]).toString(), content);
    }
  } finally { fs.rmSync(dir, {recursive:true, force:true}); }
});

test('reset from originals requires the expected files and leaves the old vault untouched', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'gallery-reset-'));
  const rootFixture = path.join(temp, 'repo');
  const input = path.join(temp, 'originals');
  const output = path.join(temp, 'new-vault');
  const secret = crypto.randomBytes(32).toString('hex');
  try {
    fs.mkdirSync(path.join(rootFixture, 'tools'), {recursive:true});
    fs.mkdirSync(path.join(rootFixture, 'standalone'));
    fs.mkdirSync(input);
    fs.copyFileSync(path.join(root, 'tools/reset-standalone.cjs'), path.join(rootFixture, 'tools/reset-standalone.cjs'));
    const oldConfig = JSON.stringify({files:[{enc:'one.html.enc',bytes:3},{enc:'two.html.enc',bytes:3}]});
    fs.writeFileSync(path.join(rootFixture,'standalone/config.json'),oldConfig);
    fs.writeFileSync(path.join(input,'one.html'),'one');
    const run = () => spawnSync(process.execPath,[path.join(rootFixture,'tools/reset-standalone.cjs')],{env:{...process.env,NEW_GALLERY_PASSWORD:secret,GALLERY_SOURCE_DIR:input,GALLERY_NEW_VAULT_DIR:output}});
    assert.notEqual(run().status,0);
    assert.equal(fs.existsSync(output),false);
    fs.writeFileSync(path.join(input,'two.html'),'two');
    assert.equal(run().status,0);
    assert.equal(fs.readFileSync(path.join(rootFixture,'standalone/config.json'),'utf8'),oldConfig);
    const config = JSON.parse(fs.readFileSync(path.join(output,'config.json')));
    assert.equal(config.files.length,2);
    assert.ok(config.iterations >= 310000);
    const key = crypto.pbkdf2Sync(secret,Buffer.from(config.salt,'base64'),config.iterations,32,'sha256');
    const payload = JSON.parse(fs.readFileSync(path.join(output,'two.html.enc')));
    const bytes = Buffer.from(payload.data,'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm',key,Buffer.from(payload.iv,'base64'));
    decipher.setAuthTag(bytes.subarray(-16));
    assert.equal(Buffer.concat([decipher.update(bytes.subarray(0,-16)),decipher.final()]).toString(),'two');
  } finally { fs.rmSync(temp,{recursive:true,force:true}); }
});

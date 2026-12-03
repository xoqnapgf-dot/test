#!/usr/bin/env node
// Build a separate static deployment containing ciphertext, not project plaintext.
// The source checkout and Git history remain public unless handled separately.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const password = process.env.GALLERY_PASSWORD;
if (!password) throw new Error('Set GALLERY_PASSWORD in the environment.');
const dest = path.resolve(process.env.GALLERY_BUILD_DIR || path.join(root, 'private-deployment'));
if (dest === root || root.startsWith(dest + path.sep)) throw new Error('Refusing to overwrite source directory.');
if (fs.existsSync(dest)) throw new Error('Output already exists; move or remove it yourself before building.');
let config = JSON.parse(fs.readFileSync(path.join(root, 'standalone/config.json'), 'utf8'));
let key;
let originals = null;
function encryptStandalone(plain) {
  const iv = crypto.randomBytes(12), cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  return {iv:iv.toString('base64'),data:Buffer.concat([cipher.update(plain),cipher.final(),cipher.getAuthTag()]).toString('base64')};
}
if (process.env.GALLERY_SOURCE_DIR) {
  const input = path.resolve(process.env.GALLERY_SOURCE_DIR);
  originals = config.files.map(file => {
    if (typeof file.enc !== 'string' || path.basename(file.enc) !== file.enc || !file.enc.endsWith('.html.enc')) throw new Error('Invalid standalone filename.');
    const filename = path.join(input, file.enc.slice(0, -4));
    if (!fs.existsSync(filename) || !fs.lstatSync(filename).isFile() || fs.statSync(filename).size !== file.bytes) throw new Error(`Missing or mismatched original: ${file.enc.slice(0, -4)}`);
    return {...file, filename};
  });
  const salt = crypto.randomBytes(16), iterations = 310000;
  key = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256');
  config = {v:1, salt:salt.toString('base64'), iterations, canary:encryptStandalone(Buffer.from('GALLERY_OK')), files:originals.map(({enc,bytes})=>({enc,bytes}))};
} else {
  key = crypto.pbkdf2Sync(password, Buffer.from(config.salt, 'base64'), config.iterations, 32, 'sha256');
  try {
    const data = Buffer.from(config.canary.data, 'base64');
    const dec = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(config.canary.iv, 'base64'));
    dec.setAuthTag(data.subarray(-16));
    if (Buffer.concat([dec.update(data.subarray(0,-16)), dec.final()]).toString() !== 'GALLERY_OK') throw new Error();
  } catch { throw new Error('Password does not match the standalone vault; provide original files with GALLERY_SOURCE_DIR to build with a new password.'); }
}
const ids = ['ai-constellation-cube','ai-orbit-cube','bandori-review-vol1','bandori-review-vol2','destruction-energy-explainer','infinite-monkey-lab','kaminare-pv','power-scale-general-rules','ruguo-mingtian-mv','shader-seascape-render','suno-v6-remaster'];
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...ids], {cwd:root}).toString().split('\0').filter(Boolean);
// Reuse the existing collection without publishing its plaintext. A maintained
// external JSON file may be supplied; otherwise read the original tracked data
// directly from Git into memory. Only encrypted output is ever written.
let songs;
if (process.env.SUNO_DATA_FILE) {
  songs = JSON.parse(fs.readFileSync(process.env.SUNO_DATA_FILE, 'utf8'));
} else {
  // HEAD may delete the old plaintext file; find its latest content-bearing
  // commit rather than assuming it still exists in the current tree.
  const file = 'suno-v6-remaster/data/songs.js';
  const revision = execFileSync('git', ['log', '-1', '--format=%H', '--diff-filter=ACMR', '--', file], {cwd:root}).toString('utf8').trim();
  if (!revision) throw new Error('Original Suno data is unavailable in Git history; supply SUNO_DATA_FILE as JSON.');
  const legacy = execFileSync('git', ['show', `${revision}:${file}`], {cwd:root, maxBuffer:10*1024*1024}).toString('utf8');
  const match = legacy.match(/^\s*\/\*[\s\S]*?\*\/\s*window\.SUNO_SONGS\s*=\s*([\s\S]*?)\s*;\s*$/);
  if (!match) throw new Error('Unexpected Suno source format; supply SUNO_DATA_FILE as JSON.');
  songs = JSON.parse(match[1]);
}
if (!Array.isArray(songs) || songs.length !== 75) throw new Error('Suno data must contain all 75 songs.');
const stage = `${dest}.tmp-${process.pid}`;
if (fs.existsSync(stage)) throw new Error('Build staging path already exists.');
try {
  fs.mkdirSync(stage, {recursive:true});
  const copy = file => {
    const output = path.join(stage, file);
    fs.mkdirSync(path.dirname(output), {recursive:true});
    fs.copyFileSync(path.join(root, file), output);
  };
  for (const file of ['index.html','gallery.css','gallery.js','manifest.webmanifest','apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png']) copy(file);
  fs.mkdirSync(path.join(stage, 'standalone'));
  if (originals) {
    fs.writeFileSync(path.join(stage, 'standalone/config.json'), JSON.stringify(config,null,2));
    for (const file of originals) fs.writeFileSync(path.join(stage,'standalone',file.enc),JSON.stringify({v:1,...encryptStandalone(fs.readFileSync(file.filename))}));
  } else {
    copy('standalone/config.json');
    for (const file of config.files) copy(`standalone/${file.enc}`);
  }
  fs.writeFileSync(path.join(stage, 'private-flag.js'), 'window.GALLERY_PRIVATE_DEPLOYMENT = true;\n');
  const htmlPath = path.join(stage, 'index.html');
  fs.writeFileSync(htmlPath, fs.readFileSync(htmlPath, 'utf8').replace('<script src="./gallery.js" defer></script>', '<script src="./private-flag.js"></script>\n<script src="./gallery.js" defer></script>'));
  copy('private-deploy/worker.js');
  const buildId = crypto.randomBytes(8).toString('hex');
  const workerPath = path.join(stage, 'private-deploy/worker.js');
  fs.writeFileSync(workerPath, fs.readFileSync(workerPath, 'utf8').replace("const PROJECT_CACHE_NAME = 'gallery-ciphertext-v1';", `const PROJECT_CACHE_NAME = 'gallery-ciphertext-${buildId}';`));
  let sw = fs.readFileSync(path.join(root,'service-worker.js'),'utf8');
  sw = sw.replace(/const SHELL_FILES = \[[\s\S]*?\];/, `const SHELL_FILES = ${JSON.stringify(['./','./index.html','./gallery.css','./gallery.js','./private-flag.js','./private-deploy/worker.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./apple-touch-icon.png','./standalone/config.json', ...config.files.map(f => `./standalone/${f.enc}`)])};`);
  sw = sw.replace("const CACHE_NAME = 'ai-works-gallery-v2';", `const CACHE_NAME = 'ai-works-gallery-private-${buildId}';`);
  sw += "\nimportScripts('./private-deploy/worker.js');\n";
  fs.writeFileSync(path.join(stage, 'service-worker.js'), sw);
  fs.mkdirSync(path.join(stage, 'vault-files'));
  let count = 0;
  function encryptResource(name, data) {
    const encoded = Buffer.from(name, 'utf8');
    const hash = crypto.createHash('sha256').update(encoded).digest('hex');
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(encoded);
    fs.writeFileSync(path.join(stage, 'vault-files', hash + '.enc'), Buffer.concat([iv, cipher.update(data), cipher.final(), cipher.getAuthTag()]));
    count++;
  }
  for (const name of new Set(files)) {
    if (name === 'suno-v6-remaster/data/songs.js' || name === 'suno-v6-remaster/suno-v6-all-songs.zip' || name === 'suno-v6-remaster/src/zip-vault.js') continue;
    const source = path.join(root, name);
    if (!fs.existsSync(source)) continue;
    if (!fs.lstatSync(source).isFile()) throw new Error(`Not a regular file: ${name}`);
    let data = fs.readFileSync(source);
    if (name.endsWith('/gallery-return.js')) data = Buffer.from(data.toString('utf8').replace("link.href = '../index.html';", "link.href = '../../index.html';"));
    encryptResource(name, data);
  }
  encryptResource('suno-v6-remaster/data/songs.js', Buffer.from(`window.SUNO_SONGS = ${JSON.stringify(songs)};`));
  for (const id of ids) {
    const hash = crypto.createHash('sha256').update(id + '/index.html').digest('hex');
    if (!fs.existsSync(path.join(stage, 'vault-files', hash + '.enc'))) throw new Error(`Missing project entry: ${id}`);
  }
  fs.writeFileSync(path.join(stage, '.nojekyll'), '');
  fs.renameSync(stage, dest);
  console.log(`Created separate encrypted deployment with ${count} project files in ${dest}. The source tree and git history are unchanged.`);
} catch (error) {
  fs.rmSync(stage, {recursive:true, force:true});
  throw error;
}

#!/usr/bin/env node
// Encrypt new standalone HTML with the existing vault key, without invalidating
// previously encrypted exhibits. Read GALLERY_PASSWORD from the environment.
'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const password = process.env.GALLERY_PASSWORD;
if (!password) throw new Error('Set GALLERY_PASSWORD in the environment.');
const dir = path.resolve(process.env.GALLERY_VAULT_DIR || path.join(__dirname, '..', 'standalone'));
const configPath = path.join(dir, 'config.json');
const htmlFiles = fs.readdirSync(dir).filter(f => f.endsWith('.html')).sort();
if (!htmlFiles.length) throw new Error('No .html files to encrypt; existing vault was not changed.');

const encode = b => b.toString('base64');
function encrypt(key, plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update(plain), cipher.final(), cipher.getAuthTag()]);
  return { iv: encode(iv), data: encode(data) };
}
function decrypt(key, payload) {
  const data = Buffer.from(payload.data, 'base64');
  const cipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(payload.iv, 'base64'));
  cipher.setAuthTag(data.subarray(-16));
  return Buffer.concat([cipher.update(data.subarray(0, -16)), cipher.final()]);
}
let config;
if (fs.existsSync(configPath)) {
  config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  if (config.v !== 1 || !Array.isArray(config.files) || !config.canary || !config.salt || !Number.isSafeInteger(config.iterations)) throw new Error('Invalid vault configuration.');
} else {
  config = { v: 1, salt: encode(crypto.randomBytes(16)), iterations: 120000, files: [] };
}
const key = crypto.pbkdf2Sync(password, Buffer.from(config.salt, 'base64'), config.iterations, 32, 'sha256');
if (config.canary) {
  try {
    if (decrypt(key, config.canary).toString('utf8') !== 'GALLERY_OK') throw new Error('Invalid canary');
  } catch { throw new Error('Password does not match the existing vault; no files were changed.'); }
} else {
  config.canary = encrypt(key, Buffer.from('GALLERY_OK'));
}
// Validate all inputs and prepare ciphertext before changing any files.
const additions = htmlFiles.map(name => {
  const enc = `${name}.enc`;
  if (fs.existsSync(path.join(dir, enc))) throw new Error(`Refusing to overwrite ${enc}.`);
  const plain = fs.readFileSync(path.join(dir, name));
  return { name, enc, bytes: plain.length, payload: JSON.stringify({ v: 1, ...encrypt(key, plain) }) };
});
for (const item of additions) fs.writeFileSync(path.join(dir, item.enc), item.payload, { flag: 'wx' });
config.files.push(...additions.map(({ enc, bytes }) => ({ enc, bytes })));
const temp = `${configPath}.${process.pid}.tmp`;
fs.writeFileSync(temp, JSON.stringify(config, null, 2));
fs.renameSync(temp, configPath);
console.log(`Encrypted ${additions.length} exhibit(s). Remove the plaintext after verifying your backup.`);

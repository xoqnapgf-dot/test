#!/usr/bin/env node
// Re-encrypt an existing vault in place, without writing plaintext to disk.
// Keep an external backup before running, including config.json and all .enc files.
'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const oldPassword = process.env.GALLERY_PASSWORD;
const newPassword = process.env.NEW_GALLERY_PASSWORD;
if (!oldPassword || !newPassword) throw new Error('Set GALLERY_PASSWORD and NEW_GALLERY_PASSWORD in the environment.');
if (oldPassword === newPassword) throw new Error('Choose a different password.');
const dir = path.resolve(process.env.GALLERY_VAULT_DIR || path.join(__dirname, '..', 'standalone'));
const configPath = path.join(dir, 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
if (config.v !== 1 || !Array.isArray(config.files)) throw new Error('Invalid vault configuration.');
const key = crypto.pbkdf2Sync(oldPassword, Buffer.from(config.salt, 'base64'), config.iterations, 32, 'sha256');
function decrypt(key, payload) {
  const data = Buffer.from(payload.data, 'base64');
  const dec = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(payload.iv, 'base64'));
  dec.setAuthTag(data.subarray(-16));
  return Buffer.concat([dec.update(data.subarray(0, -16)), dec.final()]);
}
function encrypt(key, plain) {
  const iv = crypto.randomBytes(12);
  const enc = crypto.createCipheriv('aes-256-gcm', key, iv);
  return {iv: iv.toString('base64'), data: Buffer.concat([enc.update(plain), enc.final(), enc.getAuthTag()]).toString('base64')};
}
try {
  if (decrypt(key, config.canary).toString('utf8') !== 'GALLERY_OK') throw new Error();
} catch { throw new Error('Existing password is incorrect; nothing was changed.'); }
const names = config.files.map(x => x.enc);
if (new Set(names).size !== names.length || names.some(name => typeof name !== 'string' || path.basename(name) !== name || !name.endsWith('.html.enc'))) throw new Error('Invalid exhibit filenames.');
const salt = crypto.randomBytes(16);
const newKey = crypto.pbkdf2Sync(newPassword, salt, config.iterations, 32, 'sha256');
const nextConfig = {...config, salt: salt.toString('base64'), canary: encrypt(newKey, Buffer.from('GALLERY_OK'))};
// Stage ciphertext and copies of the original files outside the repository.
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'gallery-rekey-'));
try {
  fs.mkdirSync(path.join(stage, 'old'));
  fs.mkdirSync(path.join(stage, 'new'));
  for (const name of names) {
    const original = fs.readFileSync(path.join(dir, name));
    fs.writeFileSync(path.join(stage, 'old', name), original);
    const plaintext = decrypt(key, JSON.parse(original.toString('utf8')));
    fs.writeFileSync(path.join(stage, 'new', name), JSON.stringify({v:1, ...encrypt(newKey, plaintext)}));
  }
  fs.copyFileSync(configPath, path.join(stage, 'old', 'config.json'));
  fs.writeFileSync(path.join(stage, 'new', 'config.json'), JSON.stringify(nextConfig, null, 2));
  try {
    for (const name of [...names, 'config.json']) {
      const target = path.join(dir, name);
      const temporary = `${target}.${process.pid}.tmp`;
      fs.copyFileSync(path.join(stage, 'new', name), temporary);
      fs.renameSync(temporary, target);
    }
  } catch (error) {
    for (const name of [...names, 'config.json']) fs.copyFileSync(path.join(stage, 'old', name), path.join(dir, name));
    throw error;
  }
  console.log(`Re-encrypted ${names.length} exhibits; keep your new password safe.`);
} finally { fs.rmSync(stage, {recursive:true, force:true}); }

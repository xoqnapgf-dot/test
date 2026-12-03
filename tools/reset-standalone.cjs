#!/usr/bin/env node
// Re-create a vault with a new password from original HTML files, without
// needing the old password. Never alters the original vault or source files.
'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const password = process.env.NEW_GALLERY_PASSWORD;
const input = process.env.GALLERY_SOURCE_DIR;
const output = process.env.GALLERY_NEW_VAULT_DIR;
if (!password || !input || !output) throw new Error('Set NEW_GALLERY_PASSWORD, GALLERY_SOURCE_DIR and GALLERY_NEW_VAULT_DIR.');
const source = path.resolve(input), dest = path.resolve(output);
if (dest === root || root.startsWith(dest + path.sep) || dest === source || source.startsWith(dest + path.sep)) throw new Error('Output must be separate from the repository and source files.');
if (dest.startsWith(root + path.sep)) throw new Error('Choose an output directory outside the repository.');
if (fs.existsSync(dest)) throw new Error('Output already exists; choose a new directory.');
const original = JSON.parse(fs.readFileSync(path.join(root, 'standalone/config.json'), 'utf8'));
if (!Array.isArray(original.files) || !original.files.length) throw new Error('Invalid original vault file list.');
const files = original.files.map(item => {
  if (typeof item.enc !== 'string' || path.basename(item.enc) !== item.enc || !item.enc.endsWith('.html.enc')) throw new Error('Invalid filename in original vault.');
  const name = item.enc.slice(0, -4);
  const full = path.join(source, name);
  if (!fs.existsSync(full) || !fs.lstatSync(full).isFile()) throw new Error(`Missing original file: ${name}`);
  if (fs.statSync(full).size !== item.bytes) throw new Error(`Original file has a different size: ${name}`);
  return {name, enc:item.enc, bytes:item.bytes};
});
if (new Set(files.map(f => f.enc)).size !== files.length) throw new Error('Duplicate entries in original vault.');
const salt = crypto.randomBytes(16), iterations = 310000;
const key = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256');
function encrypt(plain) {
  const iv = crypto.randomBytes(12), cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  return {iv:iv.toString('base64'),data:Buffer.concat([cipher.update(plain),cipher.final(),cipher.getAuthTag()]).toString('base64')};
}
try {
  fs.mkdirSync(dest, {mode:0o700});
  for (const file of files) fs.writeFileSync(path.join(dest,file.enc),JSON.stringify({v:1,...encrypt(fs.readFileSync(path.join(source,file.name)))}),{mode:0o600, flag:'wx'});
  const config = {v:1,salt:salt.toString('base64'),iterations,canary:encrypt(Buffer.from('GALLERY_OK')),files:files.map(({enc,bytes})=>({enc,bytes}))};
  fs.writeFileSync(path.join(dest,'config.json'),JSON.stringify(config,null,2),{mode:0o600, flag:'wx'});
  console.log(`Created a new vault containing ${files.length} exhibits. Original vault and source files were not changed.`);
} catch (error) { fs.rmSync(dest,{recursive:true,force:true}); throw error; }

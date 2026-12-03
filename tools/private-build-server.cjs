#!/usr/bin/env node
// One-time local build form. It never persists or logs the submitted password.
// Run only in a trusted preview environment, stop after use, and protect the
// preview URL. It creates output but never commits, pushes, or changes Pages.
'use strict';
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const {spawn} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const output = path.resolve(process.env.GALLERY_BUILD_DIR || path.join(root, 'private-deployment'));
const originals = process.env.GALLERY_SOURCE_DIR;
if (!originals || !fs.existsSync(originals)) throw new Error('Set GALLERY_SOURCE_DIR to the folder containing the original HTML files.');
if (fs.existsSync(output)) throw new Error('Build output already exists. Choose an empty output path.');
let state = 'ready';
const page = (title, message, form = '') => `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{margin:0;background:#101115;color:#f0eee8;font:16px/1.7 system-ui;padding:24px;display:grid;place-items:center;min-height:90vh}main{max-width:520px;padding:30px;border:1px solid #a98d5d;background:#19191e}h1{font-size:25px;color:#e3c894}p{color:#c4c0b9}input,button{box-sizing:border-box;width:100%;padding:14px;font:inherit;margin-top:12px}input{background:#101115;color:white;border:1px solid #a98d5d}button{background:#e3c894;color:#16130e;border:0;font-weight:700}small{color:#999}</style></head><body><main><h1>${title}</h1><p>${message}</p>${form}<p><small>只生成文件，不会自动推送或发布。不要在聊天里再次发送密码。</small></p></main></body></html>`;
const form = '<form method="post" action="/build" autocomplete="off"><label for="password">展厅密码</label><input id="password" name="password" type="password" required maxlength="256" autocomplete="off" autofocus><button type="submit">生成加密网站</button></form>';
function send(res, status, html) {
  res.writeHead(status, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', 'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'"});
  res.end(html);
}
http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') return send(res, 200, state === 'done' ? page('已生成', '加密网站已生成。请回到对话告知我，我会继续检查和发布。') : state === 'building' ? page('正在生成', '请稍候并刷新此页面。') : page('生成加密网站', '请在这里输入之前约定的密码。密码仅用于本次生成，不会写入文件或操作日志。', form));
  if (req.method !== 'POST' || req.url !== '/build') return send(res, 404, page('未找到', '请返回首页。'));
  let origin;
  try { origin = new URL(req.headers.origin).host; } catch { return send(res, 403, page('请求被拒绝', '请从当前页面提交。')); }
  const forwarded = (req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (origin !== forwarded && origin !== req.headers.host) return send(res, 403, page('请求被拒绝', '请从当前页面提交。'));
  if (state !== 'ready') return send(res, 409, page('无法生成', '已生成或正在生成，请回到对话。'));
  let chunks = [], size = 0;
  req.on('data', chunk => { size += chunk.length; if (size <= 4096) chunks.push(chunk); });
  req.on('end', () => {
    if (size > 4096) return send(res, 413, page('输入过长', '请返回重试。'));
    const password = new URLSearchParams(Buffer.concat(chunks).toString('utf8')).get('password');
    chunks = [];
    if (!password || password.length > 256) return send(res, 400, page('请输入密码', '请返回并重试。'));
    state = 'building';
    const child = spawn(process.execPath, [path.join(root,'tools/build-private-deployment.cjs')], {
      cwd: root, env: {...process.env, GALLERY_PASSWORD:password, GALLERY_SOURCE_DIR:originals, GALLERY_BUILD_DIR:output}, stdio:'ignore'
    });
    child.on('error', () => { state='ready'; if (!res.headersSent) send(res, 500, page('生成失败', '请回到对话，我会检查构建环境。')); });
    child.on('exit', code => {
      if (code === 0) { state='done'; console.log('Encrypted site generated successfully.'); send(res, 200, page('已生成', '加密网站已生成。请回到对话告知我，我会继续检查和发布。')); }
      else { state='ready'; console.log('Encrypted site build failed.'); send(res, 500, page('生成失败', '请回到对话，我会检查构建环境。')); }
    });
  });
}).listen(Number(process.env.PORT || 4174), '0.0.0.0', () => console.log('Encrypted-site setup is ready.'));

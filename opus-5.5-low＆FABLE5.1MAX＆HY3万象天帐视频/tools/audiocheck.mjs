// Renders the generative score offline and measures levels (peak / RMS) vs. a narration line.
import { createRequire } from 'module';
const require = createRequire('/tmp/pw/');
const { chromium } = require('playwright');
import path from 'path';
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.addInitScript(() => { window.__wx_quiet = true; });
await p.goto('file://' + path.resolve('dist/index.html'));
await p.waitForTimeout(1200);
await p.click('text=启 卷'); await p.waitForTimeout(300);
await p.evaluate(() => window.__wx.pause());
const res = await p.evaluate(async () => {
  const sr = 44100, secs = 24;
  const ctx = new OfflineAudioContext(2, sr * secs, sr);
  const sc = new window.__wx.Score(ctx);
  sc.setRunning(true); sc.duck(true);
  const plan = { 2: () => sc.bell(0.12), 5: () => sc.stamp(0.5), 8: () => sc.whoosh(), 11: () => sc.bell(0.22, 55), 14: () => sc.stamp(0.6), 17: () => sc.setMood('omens'), 20: () => sc.bell(0.14) };
  for (let k = 0.5; k < secs; k += 0.5) {
    ctx.suspend(k).then(() => { sc.tick(); if (plan[k]) plan[k](); ctx.resume(); });
  }
  const buf = await ctx.startRendering();
  const stats = (d, from = 0, to = d.length) => { let pk = 0, sum = 0; for (let i = from; i < to; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; sum += d[i] * d[i]; } return { peak: +pk.toFixed(3), rms_db: +(20 * Math.log10(Math.sqrt(sum / (to - from)) || 1e-9)).toFixed(1) }; };
  const L = buf.getChannelData(0);
  const music = { whole: stats(L), drone_only_3_5s: stats(L, 3 * sr, 5 * sr), stamp_5s: stats(L, 5 * sr, 5.6 * sr), deepbell_11s: stats(L, 11 * sr, 13 * sr) };
  // narration line level
  const url = document.querySelectorAll('audio').length ? null : null;
  const r = await fetch(window.__wx.scenes[1].lines[1] ? (await (async () => { const m = (await import('data:text/javascript,export default 0')) && null; return null; })()) || '' : '').catch(() => null);
  return { music, hint: r ? 'x' : 'voice measured separately' };
});
// measure one narration mp3 (decode from data URL embedded in page JS)
const voice = await p.evaluate(async () => {
  const src = [...document.scripts].map((s) => s.textContent).join('');
  const m = src.match(/data:audio\/mpeg;base64,[A-Za-z0-9+/=]+/g);
  if (!m) return null;
  const ctx = new OfflineAudioContext(1, 44100, 44100);
  const out = [];
  for (const u of [m[2], m[10], m[30]]) {
    const ab = await (await fetch(u)).arrayBuffer();
    const buf = await ctx.decodeAudioData(ab);
    const d = buf.getChannelData(0); let pk = 0, sum = 0, n = 0;
    for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; if (v > 0.01) { sum += d[i] * d[i]; n++; } }
    out.push({ dur: +buf.duration.toFixed(2), peak: +pk.toFixed(3), rms_db_voiced: +(20 * Math.log10(Math.sqrt(sum / Math.max(1, n)))).toFixed(1) });
  }
  return { count: m.length, samples: out };
});
console.log(JSON.stringify({ music: res.music, voice }, null, 1));
await b.close();

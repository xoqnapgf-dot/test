import { build } from 'esbuild';
import fs from 'fs';
const r = await build({ entryPoints: ['src/story.ts'], bundle: true, format: 'esm', write: false, platform: 'node' });
const m = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const docs = []; const caps = []; const days = []; const recon = []; const board = [];
for (const c of m.CHAPTERS) for (const b of c.blocks) {
  if (b.t === 'doc') { docs.push(b.title, ...b.rows.flat(), b.aside || ''); if (b.kind === 'board') board.push(...b.rows.flat()); }
  if (b.t === 'plate') caps.push(b.cap);
  if (b.t === 'day') days.push(b.d);
  if (b.t === 'recon') b.items.forEach(i => recon.push(i.time, i.src));
}
const out = {
  display: [m.TITLE, ...m.CHAPTERS.map(c => c.no + c.pillar), ...m.PERSONAE.map(p => p.name), ...board, '名录凡例账末簿目完外篇一二三尺路时核别走桥。经手'].join(''),
  label: [m.SERIES, m.EPIGRAPH_BY, ...m.CHAPTERS.map(c => c.gloss + c.pillar + c.no), ...docs, ...caps, ...days, ...recon, ...m.PRIMER.map(p => p.k), ...m.PERSONAE.map(p => p.role + p.name)].join(''),
  hand: [m.docText(), m.EPIGRAPH, '旧记不抹，更正另添。'].join('')
};
fs.writeFileSync('/tmp/fontsets.json', JSON.stringify(out));

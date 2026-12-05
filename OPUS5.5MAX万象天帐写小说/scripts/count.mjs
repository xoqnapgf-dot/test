import { build } from 'esbuild';
const r = await build({ entryPoints: ['src/story.ts'], bundle: true, format: 'esm', write: false, platform: 'node' });
const code = r.outputFiles[0].text;
const m = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const body = m.CHAPTERS.map(c => c.blocks.filter(b=>b.t==='p').map(b=>b.x).join('')).join('');
const all = m.allStoryText();
const cjk = s => [...s].filter(ch => /[\u3400-\u9fff]/.test(ch)).length;
const nonspace = s => [...s].filter(ch => !/\s/.test(ch)).length;
console.log('paragraphs only: chars(no space)=', nonspace(body), ' hanzi=', cjk(body));
console.log('all story text (incl. docs, recon): chars=', nonspace(all), ' hanzi=', cjk(all));
for (const c of m.CHAPTERS) { const t = c.blocks.map(b=>b.t==='p'?b.x:b.t==='doc'?b.rows.flat().join(''):b.t==='recon'?b.items.map(i=>i.text).join(''):'').join(''); console.log(c.no, c.pillar, nonspace(t)); }

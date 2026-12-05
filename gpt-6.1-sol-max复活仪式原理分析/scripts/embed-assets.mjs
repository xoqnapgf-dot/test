import { readFile, writeFile, mkdir } from 'node:fs/promises';

await mkdir('src/generated', { recursive: true });
const image = await readFile('public/images/after-mind.jpg');
await writeFile('src/generated/assets.ts', `// Generated from the local original in public/images/after-mind.jpg.\nexport const heroImage = ${JSON.stringify(`data:image/jpeg;base64,${image.toString('base64')}`)};\n`);

const fontRules = [];
for (const [name, file, weight] of [
  ['Aftermind Serif', 'aftermind-serif.woff2', '400 600'],
  ['Aftermind Sans', 'aftermind-sans.woff2', '400 600'],
]) {
  const font = await readFile(`public/fonts/${file}`);
  fontRules.push(`@font-face{font-family:"${name}";font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${font.toString('base64')}) format("woff2");}`);
}
await writeFile('src/generated/fonts.css', `/* Generated from the local licensed font files in public/fonts/. */\n${fontRules.join('\n')}\n`);
console.log('Embedded one local JPEG and two local WOFF2 fonts.');
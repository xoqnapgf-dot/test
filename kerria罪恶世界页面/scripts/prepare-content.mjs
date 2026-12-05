import fs from 'node:fs';
import path from 'node:path';
import mammoth from 'mammoth';

const sourcePath = path.resolve('source/original.docx');
const { value } = await mammoth.extractRawText({ path: sourcePath });
const all = value.split(/\r?\n/).map(text => text.trim()).filter(Boolean);
const start = all.indexOf('零、写在前面：这次重制改了什么');
const end = all.indexOf('三、人物');
if (start < 0 || end <= start) throw new Error('Unexpected manuscript structure');
const selected = all.slice(start, end);
const subheadings = new Set(['保留的', '改掉的，以及为什么', '一句话概括第一卷', '城市与学校', '二〇一六年的售货机（手法的物理基础）', '时间', '法律与医学背景（均已检索核实，写作时照此执行）']);
const toMarkdown = text => /^[零一二三四五六七八九十]+、/.test(text) ? `## ${text}` : subheadings.has(text) ? `### ${text}` : text;
const data = {
  title: all[0],
  volume: all[1],
  edition: all[2],
  epigraph: all[3],
  attribution: all[4],
  paragraphs: selected.map((text, i) => ({ id: `original-${String(i).padStart(2, '0')}`, text, heading: /^[零一二三四五六七八九十]+、/.test(text), subheading: subheadings.has(text) })),
  sourceName: '罪恶世界_第一卷_设定与梗概_定稿版.docx',
  sourceUrl: 'https://github.com/zhishixuebao2026/testonly/blob/main/%E7%BD%AA%E6%81%B6%E4%B8%96%E7%95%8C_%E7%AC%AC%E4%B8%80%E5%8D%B7_%E8%AE%BE%E5%AE%9A%E4%B8%8E%E6%A2%97%E6%A6%82_%E5%AE%9A%E7%A8%BF%E7%89%88.docx'
};
const markdown = ['# 罪恶世界', all[1], all[2], all[3], all[4], ...selected.map(toMarkdown)].join('\n\n') + '\n';
fs.mkdirSync('public/source', { recursive: true });
fs.writeFileSync('source/original.md', ['# 罪恶世界', ...all.slice(1).map(toMarkdown)].join('\n\n') + '\n');
fs.writeFileSync('public/source/first-two-parts.md', markdown);
fs.writeFileSync('source/manuscript.json', JSON.stringify(data, null, 2));
const normalized = selected.join('');
console.log(JSON.stringify({ sourceParagraphs: all.length, selectedParagraphs: selected.length, selectedCharacters: normalized.length, first: selected[0], last: selected.at(-1), markdownCharacters: markdown.length }, null, 2));
for (const paragraph of selected) {
  if (!markdown.includes(paragraph)) throw new Error('Missing original paragraph');
}

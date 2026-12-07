import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const source = readFileSync(new URL('../research/source-review.md', import.meta.url), 'utf8');
const module = readFileSync(new URL('../src/data/gamesData.ts', import.meta.url), 'utf8');
const games = JSON.parse(module.split('export const GAMES_DATA: GameEntry[] = ')[1].trim().replace(/;$/, ''));
const sections = source.split(/\n## (\d+)\\?\.\s+/).slice(1);
assert.equal(games.length, 86);
assert.equal(sections.length / 2, 86);
let checked = 0;

for (let index = 0; index < sections.length; index += 2) {
  const id = Number(sections[index]);
  const text = sections[index + 1];
  const game = games.find((item) => item.id === id);
  assert.ok(game, `Missing #${id}`);
  const field = (name) => text.match(new RegExp(`\\*\\*${name}\\*\\*：(.*)`))[1].trim();
  for (const [key, name] of [['infoRaw', '基本信息'], ['impression', '一句话印象'], ['pros', '亮点'], ['cons', '槽点']]) {
    assert.equal(game[key], field(name), `#${id} ${key} differs from original`);
    checked++;
  }
  assert.equal(game.overall, Number(field('综合评分').match(/[\d.]+/)[0]));
  const tags = [...field('标签').matchAll(/`([^`]+)`/g)].map((match) => match[1]);
  assert.deepEqual(game.tags, tags);
  checked += 2;
  for (const [key, name] of [['story', '剧情与叙事'], ['opt', '优化与稳定性'], ['visual', '画面与视听'], ['gameplay', '玩法与操作']]) {
    const match = text.match(new RegExp(`\\*\\*${name}（(.*?)）\\*\\*：(.*)`));
    assert.ok(match, `#${id} ${key} is missing`);
    assert.equal(game.notes[key], match[2].trim());
    const number = match[1].match(/[\d.]+\s*\/\s*10/);
    assert.equal(game[key], number ? Number(number[0].split('/')[0]) : null);
    checked += 2;
  }
}

const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
const correlations = {};
for (const key of ['gameplay', 'story', 'visual', 'opt']) {
  const sample = games.filter((game) => game[key] !== null);
  const mx = mean(sample.map((game) => game[key]));
  const my = mean(sample.map((game) => game.overall));
  const xy = sample.reduce((sum, game) => sum + (game[key] - mx) * (game.overall - my), 0);
  const xx = sample.reduce((sum, game) => sum + (game[key] - mx) ** 2, 0);
  const yy = sample.reduce((sum, game) => sum + (game.overall - my) ** 2, 0);
  correlations[key] = { r: (xy / Math.sqrt(xx * yy)).toFixed(3), n: sample.length };
}
assert.equal(mean(games.map((game) => game.overall)).toFixed(2), '7.84');
assert.equal(games.filter((game) => game.overall >= 9).length, 21);
assert.equal(correlations.gameplay.r, '0.922');
assert.equal(correlations.story.r, '0.709');
assert.equal(correlations.visual.r, '0.610');
assert.equal(correlations.opt.r, '0.402');
assert.equal(correlations.story.n, 78);
console.log(`PASS: ${games.length} original reviews, ${checked} exact field checks.`);
console.log('PASS: summary counts, means and correlations.', correlations);
console.log('Source SHA-256:', createHash('sha256').update(source).digest('hex'));
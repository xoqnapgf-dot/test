// 原文解析：直接以 ?raw 读入原始 txt，不手抄任何一个字。
// 规则：第一行非空为题目，第二行非空为署名；之后以空行分组，每个非空行为一段。
import raw from './source.txt?raw';

export interface Para {
  n: number; // 1-based 段码
  id: string; // p01 …
  text: string;
  group: number; // 原文空行分组，0-based
}

const lines = raw.replace(/\r\n?/g, '\n').split('\n');
const nonEmptyIdx: number[] = [];
lines.forEach((l, i) => {
  if (l.trim() !== '') nonEmptyIdx.push(i);
});

export const TITLE = lines[nonEmptyIdx[0]].trim();
export const AUTHOR = lines[nonEmptyIdx[1]].trim();

const paras: Para[] = [];
let group = -1;
let prevBlank = true;
for (let i = nonEmptyIdx[1] + 1; i < lines.length; i++) {
  const l = lines[i];
  if (l.trim() === '') {
    prevBlank = true;
    continue;
  }
  if (prevBlank) group++;
  prevBlank = false;
  const n = paras.length + 1;
  paras.push({ n, id: 'p' + String(n).padStart(2, '0'), text: l.trim(), group });
}

export const PARAS = paras;
export const P = (n: number) => paras[n - 1];
export const pad2 = (n: number) => String(n).padStart(2, '0');

/** 正文非空白字符数（题目、署名除外） */
export const CHAR_COUNT = paras.reduce((s, p) => s + p.text.replace(/\s/g, '').length, 0);

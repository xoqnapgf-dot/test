import { Fragment, type ReactNode } from 'react';

// 轻量公式排版：^x / ^{...} 上标，_x / _{...} 下标，使用真正的 <sup> / <sub> 标签。
// 支持 _a^b 与 ^b_a 两种顺序的上下叠放，以及 \{ \} 转义。
function parse(s: string, key = 'm'): ReactNode[] {
  const out: ReactNode[] = [];
  let i = 0;
  let buf = '';
  let k = 0;
  const flush = () => {
    if (buf) out.push(<Fragment key={`${key}-t${k++}`}>{buf}</Fragment>);
    buf = '';
  };
  const readGroup = (): string => {
    if (i >= s.length) return '';
    if (s[i] === '{') {
      let depth = 1;
      let j = i + 1;
      while (j < s.length && depth > 0) {
        if (s[j] === '\\' && j + 1 < s.length) {
          j += 2;
          continue;
        }
        if (s[j] === '{') depth++;
        else if (s[j] === '}') depth--;
        j++;
      }
      const g = s.slice(i + 1, j - 1);
      i = j;
      return g;
    }
    const cp = s.codePointAt(i)!;
    const ch = String.fromCodePoint(cp);
    i += ch.length;
    return ch;
  };
  while (i < s.length) {
    const c = s[i];
    if (c === '\\' && i + 1 < s.length) {
      const nxt = s[i + 1];
      if (nxt === '{' || nxt === '}' || nxt === '^' || nxt === '_' || nxt === '\\') {
        buf += nxt;
        i += 2;
        continue;
      }
      // 读取常见算子名如 \sup, \min
      let j = i + 1;
      while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
      if (j > i + 1) {
        flush();
        out.push(
          <span className="math-op" key={`${key}-op${k++}`}>
            {s.slice(i + 1, j)}
          </span>,
        );
        i = j;
        continue;
      }
    }
    if (c === '^' || c === '_') {
      flush();
      i++;
      const g1 = readGroup();
      const inner1 = parse(g1, `${key}-${k}`);
      if ((c === '_' && s[i] === '^') || (c === '^' && s[i] === '_')) {
        i++;
        const g2 = readGroup();
        const inner2 = parse(g2, `${key}-p${k}`);
        const supNode = c === '^' ? inner1 : inner2;
        const subNode = c === '_' ? inner1 : inner2;
        out.push(
          <span className="subsup" key={`${key}-ss${k++}`}>
            <sup className="ss-sup">{supNode}</sup>
            <sub className="ss-sub">{subNode}</sub>
          </span>,
        );
        continue;
      }
      out.push(
        c === '^' ? (
          <sup key={`${key}-s${k++}`}>{inner1}</sup>
        ) : (
          <sub key={`${key}-b${k++}`}>{inner1}</sub>
        ),
      );
    } else {
      buf += c;
      i++;
    }
  }
  flush();
  return out;
}

export function M({ children, wrap }: { children: string; wrap?: boolean }) {
  // 较长的式子（> 24 字符且含空格或逗号）在窄屏下允许自然换行，避免溢出
  const allowWrap = wrap ?? (children.length > 26 && /[\s,，]/.test(children));
  return <span className={`math${allowWrap ? ' math-wrap' : ''}`}>{parse(children)}</span>;
}

// 行文里用 $...$ 包公式
export function Rich({ text }: { text: string }) {
  const parts = text.split('$');
  return (
    <>
      {parts.map((p, idx) => (idx % 2 === 1 ? <M key={idx}>{p}</M> : <Fragment key={idx}>{p}</Fragment>))}
    </>
  );
}

import React from 'react';
import { blocks, type Seg } from '../data/book';
import { INSCRIPTION, PULLS, type Feature } from '../content/structure';
import { FeatureHost } from './Features';

/* Render inline segments: docx bold + literal **markdown** emphasis, line breaks. */
function renderInline(text: string, bold: boolean, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  // split literal ** pairs into bold runs
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  parts.forEach((part, i) => {
    if (!part) return;
    let b = bold;
    let t = part;
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      b = true;
      t = part.slice(2, -2);
    }
    t = t.replace(/\t/g, ' ');
    const lines = t.split('\n');
    lines.forEach((ln, j) => {
      if (j > 0) out.push(<br key={`${keyBase}-br-${i}-${j}`} />);
      if (!ln) return;
      out.push(b ? <strong key={`${keyBase}-${i}-${j}`}>{ln}</strong> : <React.Fragment key={`${keyBase}-${i}-${j}`}>{ln}</React.Fragment>);
    });
  });
  return out;
}

function segsToNodes(segs: Seg[], keyBase: string): React.ReactNode[] {
  return segs.flatMap((s, i) => renderInline(s.t, !!s.b, `${keyBase}-${i}`));
}

const CN_NUM: Record<string, string> = { 一: '01', 二: '02', 三: '03', 四: '04', 五: '05', 六: '06' };
const PLAQUE_RE = /^(公理|推论|论证批判|论证)\s*(\d+\.\d+\.\d+)\s*[：:]\s*(.*)$/;
const CRITIQUE_RE = /驳斥|系统性抢劫|反生命|语义伪装|制度化垄断|多数人授权|虚无主义法学/;

function Plaque({ text, idx }: { text: string; idx: number }) {
  const m = text.match(PLAQUE_RE);
  if (!m) return <h4 className="h-plain4 rv">{text}</h4>;
  const kind = m[1] === '论证批判' ? '论证' : m[1];
  const critique = CRITIQUE_RE.test(text);
  return (
    <div className={`plaque rv ${critique ? 'critique' : ''}`} data-idx={idx}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="plaque-kind">
          {kind === '公理' ? '◈ 公理' : kind === '推论' ? '◇ 推论' : critique ? '✕ 解构' : '◆ 论证'}
        </span>
        <span className="plaque-code">AXIOM {m[2]}</span>
      </div>
      <h4>{m[3]}</h4>
    </div>
  );
}

export function BlockView({ idx, dropcap = false }: { idx: number; dropcap?: boolean }) {
  const b = blocks[idx];
  if (!b) return null;
  const raw = b.seg.map((s) => s.t).join('');
  const text = raw.trim();
  if (!text) return null;
  const nodes = segsToNodes(b.seg, `b${idx}`);
  const s = b.s;

  if (s === 'Heading3') {
    const pm = text.match(/^第([一二三四五六])部分/);
    return (
      <div className="part-head rv" data-idx={idx}>
        <div className="part-rule l" />
        <div className="text-center">
          <div className="part-no mb-1">{pm ? `PART ${CN_NUM[pm[1]]}` : '§ SECTION'}</div>
          <h3>{text}</h3>
        </div>
        <div className="part-rule" />
      </div>
    );
  }
  if (s === 'Heading4') {
    if (PLAQUE_RE.test(text)) return <Plaque text={text} idx={idx} />;
    return <h4 className="h-plain4 rv" data-idx={idx}>{nodes}</h4>;
  }
  if (s === 'Heading5') return <h5 className="h-plain5 rv" data-idx={idx}>{nodes}</h5>;
  if (s === 'Heading6') return <h6 className="h-plain6 rv" data-idx={idx}>{nodes}</h6>;

  if (INSCRIPTION.has(idx)) {
    return (
      <div className="inscription rv" data-idx={idx}>
        <span className="corner left-0 top-0 border-t border-l" />
        <span className="corner right-0 top-0 border-t border-r" />
        <span className="corner bottom-0 left-0 border-b border-l" />
        <span className="corner bottom-0 right-0 border-b border-r" />
        <div className="mb-3 font-mono text-[0.65rem] tracking-[0.4em] text-gold">THE NON-AGGRESSION PRINCIPLE</div>
        <div className="ins-text">{nodes}</div>
      </div>
    );
  }
  if (PULLS.has(idx)) {
    return (
      <blockquote className="pull rv" data-idx={idx}>
        <span className="pull-mark mr-1">「</span>{nodes}<span className="pull-mark ml-1">」</span>
      </blockquote>
    );
  }

  /* numbered / bulleted paragraph */
  if (b.n) {
    const lv = b.n.lv ?? 0;
    return (
      <p className={`li lv${lv} ${b.n.k === 'b' ? 'bullet' : ''}`} data-idx={idx}>
        <span className="li-mark">{b.n.label}</span>
        {nodes}
      </p>
    );
  }
  /* literal leading bullet "•\t" typed by the author */
  const leadBullet = raw.match(/^[•·]\s*\t?/);
  if (leadBullet) {
    const rest = b.seg.map((sg, i) => (i === 0 ? { ...sg, t: sg.t.replace(/^[•·]\s*\t?/, '') } : sg));
    return (
      <p className="li bullet" data-idx={idx}>
        <span className="li-mark">•</span>
        {segsToNodes(rest, `b${idx}`)}
      </p>
    );
  }
  return <p className={dropcap ? 'dropcap' : undefined} data-idx={idx}>{nodes}</p>;
}

export function Prose({ from, to, features, dropcap }: { from: number; to: number; features?: Feature[]; dropcap?: number }) {
  const fmap = new Map<number, Feature[]>();
  (features ?? []).forEach((f) => {
    const arr = fmap.get(f.after) ?? [];
    arr.push(f);
    fmap.set(f.after, arr);
  });
  const out: React.ReactNode[] = [];
  for (let i = from; i <= to; i++) {
    out.push(<BlockView key={i} idx={i} dropcap={i === dropcap} />);
    const fs = fmap.get(i);
    if (fs) fs.forEach((f, j) => out.push(<FeatureHost key={`f${i}-${j}`} k={f.c} />));
  }
  return <div className="reader">{out}</div>;
}

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { DocKind } from '../story';

/* ———— 墨迹一横：白面亲笔 ———— */
export function StrokePath({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 80" aria-hidden="true" focusable="false">
      <defs>
        <filter id="dry" x="-5%" y="-30%" width="110%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.08" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
        </filter>
      </defs>
      <path
        filter="url(#dry)"
        fill="currentColor"
        d="M20 47 C28 33 52 33 84 37 C150 43 248 41 332 36 C356 34 374 37 383 45 C390 52 378 58 356 55 C282 51 180 54 98 53 C66 52 40 60 26 57 C15 55 14 51 20 47 Z"
      />
      <path fill="currentColor" opacity=".35" d="M60 41 C140 46 250 44 340 40 C300 47 170 49 64 46 Z" />
    </svg>
  );
}

/* 文中记号：〔空〕＝冲销后的空位；〔一〕＝一横 */
const PU = /([，。、；：！？「」『』（）…—·])/;
function pushText(out: ReactNode[], str: string, key: string) {
  str.split(PU).forEach((seg, j) => {
    if (!seg) return;
    if (seg.length === 1 && PU.test(seg)) out.push(<span key={key + 'p' + j} className="pu">{seg}</span>);
    else out.push(seg);
  });
}

export function renderTokens(s: string, keyBase = 't'): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /〔(空|一)〕/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) pushText(out, s.slice(last, m.index), keyBase + 's' + i);
    if (m[1] === '空') {
      out.push(
        <span key={keyBase + i++} className="blank" role="img" aria-label="（空位：名字已被冲销）" title="名字占过的地方。字走了，位子还空着。" />
      );
    } else {
      out.push(
        <span key={keyBase + i++} className="stroke-inline" role="img" aria-label="（一横）">
          <StrokePath />
        </span>
      );
    }
    last = m.index + m[0].length;
  }
  if (last < s.length) pushText(out, s.slice(last), keyBase + 'e');
  return out;
}

const KIND_LABEL: Record<DocKind, string> = {
  gauge: '水位簿',
  register: '冲销簿',
  board: '埠规',
  shop: '坊簿',
  check: '核单',
  sluice: '闸簿',
  correction: '更正',
  sheet: '账纸',
  note: '旁注'
};

/* 竖排列高（em）：单列能放下的字数 */
const COL_H: Record<DocKind, number> = {
  gauge: 13.5,
  register: 13,
  board: 13,
  shop: 13,
  check: 11,
  sluice: 9,
  correction: 30,
  sheet: 21,
  note: 13
};

type DocProps = {
  kind: DocKind;
  title: string;
  rows: string[][];
  aside?: string;
  final?: boolean;
};

function Cells({ kind, row, ri }: { kind: DocKind; row: string[]; ri: number }) {
  const k = `${kind}-${ri}`;
  if (kind === 'gauge') {
    const [time, read, hand, who] = row;
    return (
      <>
        <span className="c-time">{time}</span>
        <span className="c-hand">{renderTokens(read, k + 'r')}</span>
        {hand ? <span className="c-mark">{hand}</span> : null}
        {who ? <span className="c-hand c-who">{renderTokens(who, k + 'w')}</span> : null}
      </>
    );
  }
  if (kind === 'register' || kind === 'sheet' || kind === 'note' || kind === 'shop' || kind === 'correction') {
    if (row.length === 2) {
      const [label, val] = row;
      return (
        <>
          {label ? <span className={kind === 'shop' || (kind === 'note' && label !== '旁注') ? 'c-time' : 'c-label'}>{label}</span> : null}
          <span className={kind === 'note' && label === '旁注' ? 'c-hand c-annot' : 'c-hand'}>{renderTokens(val, k)}</span>
        </>
      );
    }
  }
  return <span className={kind === 'board' ? 'c-carve' : 'c-hand'}>{renderTokens(row.join(''), k)}</span>;
}

export function Doc({ kind, title, rows, aside, final }: DocProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'v' | 'h'>('v');

  useLayoutEffect(() => {
    const box = boxRef.current;
    const mea = measureRef.current;
    if (!box || !mea) return;
    const check = () => {
      const need = mea.scrollWidth;
      const have = box.clientWidth;
      setMode(need <= have - 2 ? 'v' : 'h');
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(box);
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(check).catch(() => undefined);
    return () => ro.disconnect();
  }, []);

  const colh = COL_H[kind];
  const isSheet = kind === 'sheet';

  const vertical = (measure: boolean) => (
    <div
      className={`doc-v${measure ? ' doc-measure' : ''}`}
      style={{ ['--colh' as string]: `${colh}em` }}
      ref={measure ? measureRef : undefined}
      aria-hidden={measure ? true : undefined}
    >
      <div className="v-title">
        <span className="v-kind">{KIND_LABEL[kind]}</span>
        <span className="v-name">{title.replace(KIND_LABEL[kind], '').replace(/^\s*·\s*/, '')}</span>
      </div>
      {rows.map((row, ri) => (
        <div className={`v-row${isSheet && row[0] === '姓名' ? ' v-name-col' : ''}`} key={ri}>
          <Cells kind={kind} row={row} ri={ri} />
          {isSheet && row[0] === '姓名' && aside ? <span className="v-aside">{aside}</span> : null}
        </div>
      ))}
    </div>
  );

  const horizontal = (
    <div className="doc-h">
      <div className="h-title">
        <span className="h-kind">{KIND_LABEL[kind]}</span>
        <span className="h-name">{title.replace(KIND_LABEL[kind], '').replace(/^\s*·\s*/, '')}</span>
        <span className="h-copy" title="窄屏改作横排；原件竖排">誊本</span>
      </div>
      {rows.map((row, ri) => (
        <div className={`h-row${isSheet && row[0] === '姓名' ? ' h-name-row' : ''}`} key={ri}>
          <Cells kind={kind} row={row} ri={ri} />
          {isSheet && row[0] === '姓名' && aside ? <span className="h-aside">{aside}</span> : null}
        </div>
      ))}
    </div>
  );

  return (
    <figure className={`doc doc-${kind}${final ? ' doc-final' : ''}`} aria-label={title}>
      <div className="doc-box" ref={boxRef}>
        {vertical(true)}
        <div className={`doc-paper${mode === 'h' ? ' is-h' : ' is-v'}`}>{mode === 'v' ? vertical(false) : horizontal}</div>
      </div>
    </figure>
  );
}

/* ———— 大写的一横：读到这里才落笔 ———— */
export function BigStroke() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio > 0.6) {
            setOn(true);
            io.disconnect();
          }
        });
      },
      { threshold: [0, 0.6, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`bigstroke${on ? ' is-on' : ''}`} ref={ref}>
      <div className="bigstroke-paper">
        <span className="bigstroke-label">姓名</span>
        <div className="bigstroke-ink">
          <StrokePath />
        </div>
        <span className="bigstroke-aside">留格</span>
      </div>
      <p className="beat bigstroke-text">一横。</p>
    </div>
  );
}

import type { ReactNode } from 'react';
import { MARKS, TAGS, type Mark, type SectionMeta } from '../content/annotations';
import { AUTHOR, CHAR_COUNT, P, PARAS, TITLE, pad2 } from '../content/text';
import { useReader } from './kit';

/* ───────── 段落：原文 + 标记层 ───────── */
function renderMarked(text: string, marks: Mark[], n: number, onX: (m: Extract<Mark, { k: 'xref' }>, el: HTMLElement) => void) {
  const found: { m: Mark; i: number }[] = [];
  for (const m of marks) {
    const i = text.indexOf(m.t);
    if (i < 0) {
      console.error(`[标记未在原文中找到] ¶${n}: ${m.t}`);
      continue;
    }
    found.push({ m, i });
  }
  found.sort((a, b) => a.i - b.i);
  const out: ReactNode[] = [];
  let cur = 0;
  found.forEach(({ m, i }, k) => {
    if (i < cur) return; // 不允许重叠
    if (i > cur) out.push(text.slice(cur, i));
    const t = m.t;
    if (m.k === 'xref') {
      out.push(
        <span
          key={k}
          className="m-xref"
          role="button"
          tabIndex={0}
          aria-label={`${t}（参见${m.to === 'title' ? '题目' : '第 ' + Number(m.to.slice(1)) + ' 段'}）`}
          onClick={(e) => onX(m, e.currentTarget)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onX(m, e.currentTarget);
            }
          }}
        >
          {t}
        </span>,
      );
    } else {
      out.push(
        <span key={k} className={`m-${m.k}`}>
          {t}
        </span>,
      );
    }
    cur = i + t.length;
  });
  if (cur < text.length) out.push(text.slice(cur));
  return out;
}

export function Para({ n, cls = '' }: { n: number; cls?: string }) {
  const p = P(n);
  const { openXref, toast } = useReader();
  const tag = TAGS[n];
  return (
    <p id={p.id} className={`para ${cls}`} data-n={n}>
      <a
        className="pn ed"
        href={'#' + p.id}
        aria-label={`第 ${n} 段${tag ? '（' + tag + '）' : ''}，复制链接`}
        onClick={(e) => {
          e.preventDefault();
          history.replaceState(null, '', '#' + p.id);
          const url = location.href;
          if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(url).then(
              () => toast(`已复制 ¶${pad2(n)} 的链接`),
              () => toast(`地址栏已定位到 ¶${pad2(n)}`),
            );
          } else toast(`地址栏已定位到 ¶${pad2(n)}`);
        }}
      >
        <span className="num">
          <i>¶</i>
          {pad2(n)}
        </span>
        {tag && <span className="tag">{tag}</span>}
      </a>
      {renderMarked(p.text, MARKS[n] || [], n, (m, el) => openXref(m, el, n))}
    </p>
  );
}

/* 首尾两次出现的命题句：同一种排法，首尾呼应 */
export function Slogan({ n, echo }: { n: number; echo?: boolean }) {
  const p = P(n);
  const { jump } = useReader();
  const t = p.text;
  const open = t.startsWith('“');
  const close = t.endsWith('”');
  const mid = t.slice(open ? 1 : 0, close ? -1 : undefined);
  return (
    <div className={`slogan-wrap ${echo ? 'echo' : ''}`}>
      <div className="slogan-tag ed">
        <span className="mono">¶{pad2(n)}</span>
        <span>{echo ? '重申 · 与首句一字不差' : '命题 · 全文首句'}</span>
        {echo && (
          <button onClick={() => jump('p01', n)} className="slogan-link">
            对照首句 ↑
          </button>
        )}
      </div>
      <p id={p.id} className="slogan" data-n={n}>
        {open && <span className="q">“</span>}
        {mid}
        {close && <span className="q">”</span>}
      </p>
    </div>
  );
}

/* ───────── Hero：题目的回文结构 ───────── */
export function Hero({ onToc }: { onToc: () => void }) {
  const chars = Array.from(TITLE);
  const ok = chars.length === 14;
  const r1 = chars.slice(0, 7);
  const r2 = chars.slice(7);
  const minutes = Math.round(CHAR_COUNT / 400);
  return (
    <header id="top" className="hero">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet="./images/cave-hand-portrait.jpg" />
        <img
          className="hero-img"
          src="./images/cave-hand-1920.jpg"
          srcSet="./images/cave-hand-1200.jpg 1200w, ./images/cave-hand-1920.jpg 1920w"
          sizes="100vw"
          alt="洞壁上的赭石负形手印（AI 生成图像）"
          fetchPriority="high"
        />
      </picture>
      <div className="hero-shade" />
      <div className="hero-inner">
        <div className="hero-kicker ed">
          <span>适之选集</span>
          <span className="rule" />
          <span>全文 · {PARAS.length} 段 · {CHAR_COUNT.toLocaleString('en-US')} 字 · 约 {minutes} 分钟</span>
        </div>

        {ok ? (
          <h1 className="chiasm" aria-label={TITLE}>
            <svg className="chiasm-x ed" viewBox="0 0 700 238" preserveAspectRatio="none" aria-hidden>
              <line x1="200" y1="56" x2="500" y2="182" className="x-free" pathLength={1} />
              <line x1="500" y1="56" x2="200" y2="182" className="x-abs" pathLength={1} />
            </svg>
            <span className="c-row" aria-hidden>
              {r1.map((c, i) => (
                <span key={i} className={`c ${i === 3 ? 'pivot' : ''}`}>
                  {c}
                </span>
              ))}
            </span>
            <span className="c-row" aria-hidden>
              {r2.map((c, i) => (
                <span key={i} className={`c ${i === 3 ? 'pivot' : ''}`}>
                  {c}
                </span>
              ))}
            </span>
          </h1>
        ) : (
          <h1 className="chiasm plain">{TITLE}</h1>
        )}

        <p className="hero-author">{AUTHOR}</p>

        <Slogan n={1} />

        <div className="hero-foot ed">
          <p>
            以首句为命题，经自然状态、后自由时代、文明史与社会秩序四层推演，末节一字不差地重申它。题目是回环句式：“自由”与“绝对”隔着一个“不”字互换位置。
          </p>
          <div className="hero-actions">
            <a href="#p02" className="hero-btn">
              开始阅读
              <svg viewBox="0 0 12 16" aria-hidden>
                <path d="M6 1v13M1.5 9.5 6 14l4.5-4.5" />
              </svg>
            </a>
            <button className="hero-btn ghost" onClick={onToc}>
              论证路线
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ───────── 章节开头：骨架相同，徽记随内容而变 ───────── */
export type Emblem = 'rough' | 'ruled' | 'descend' | 'opposed' | 'return';

function EmblemSvg({ kind }: { kind: Emblem }) {
  if (kind === 'rough')
    return (
      <svg className="emblem" viewBox="0 0 600 30" preserveAspectRatio="none" aria-hidden>
        <path d="M2 16 C 120 12, 240 19, 360 14 S 540 17, 598 15" stroke="var(--ochre)" strokeWidth="3" fill="none" filter="url(#f-rough)" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  if (kind === 'ruled')
    return (
      <svg className="emblem" viewBox="0 0 600 30" preserveAspectRatio="none" aria-hidden>
        <path d="M2 15 C 60 13, 90 17, 120 15" stroke="var(--ochre)" strokeWidth="3" fill="none" filter="url(#f-rough)" vectorEffect="non-scaling-stroke" />
        <line x1="120" y1="15" x2="598" y2="15" stroke="var(--slate)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {Array.from({ length: 20 }, (_, i) => (
          <line key={i} x1={144 + i * 24} y1="9" x2={144 + i * 24} y2="21" stroke="var(--slate)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    );
  if (kind === 'descend')
    return (
      <svg className="emblem" viewBox="0 0 600 30" preserveAspectRatio="none" aria-hidden>
        <path d="M2 4 C 80 5, 110 14, 200 18 S 420 26, 598 27" stroke="var(--ochre)" strokeWidth="3" fill="none" filter="url(#f-rough)" vectorEffect="non-scaling-stroke" />
        {[230, 310, 390, 470, 550].map((x) => (
          <line key={x} x1={x} y1="13" x2={x} y2="30" stroke="var(--slate)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    );
  if (kind === 'opposed')
    return (
      <svg className="emblem" viewBox="0 0 600 30" preserveAspectRatio="none" aria-hidden>
        <path d="M2 15 C 100 13, 200 17, 286 15" stroke="var(--ochre)" strokeWidth="3" fill="none" filter="url(#f-rough)" vectorEffect="non-scaling-stroke" />
        <line x1="314" y1="15" x2="598" y2="15" stroke="var(--slate)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d="M300 3 L295 11 L303 18 L297 27" stroke="var(--ink-2)" strokeWidth="1.2" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  return (
    <svg className="emblem" viewBox="0 0 600 30" preserveAspectRatio="none" aria-hidden>
      <line x1="2" y1="15" x2="460" y2="15" stroke="var(--slate)" strokeWidth="1" strokeDasharray="2 5" vectorEffect="non-scaling-stroke" />
      <path d="M460 15 C 520 14, 560 16, 598 15" stroke="var(--ochre)" strokeWidth="3" fill="none" filter="url(#f-rough)" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Opener({ s, emblem, layer }: { s: SectionMeta; emblem: Emblem; layer: string }) {
  return (
    <div className="opener-grid ed">
      <div className="opener">
        <div className="row">
          <span className={`numeral ${emblem === 'rough' ? 'phys' : ''}`}>{s.num}</span>
          <span className="meta">
            <b>{layer}</b> · ¶{pad2(s.from)}–{pad2(s.to)}
          </span>
        </div>
        <h2>{s.name}</h2>
        <EmblemSvg kind={emblem} />
      </div>
    </div>
  );
}

/* ───────── 版块：正文列 + 侧栏（窄屏时图落到正文之后） ───────── */
export function Block({ paras, aside, leadFirst }: { paras: number[]; aside?: ReactNode; leadFirst?: boolean }) {
  return (
    <div className="block">
      <div className="block-text">
        {paras.map((n, i) => (
          <Para key={n} n={n} cls={leadFirst && i === 0 ? 'lead' : ''} />
        ))}
      </div>
      {aside && (
        <aside className="block-aside ed">
          <div className="sticky-in">{aside}</div>
        </aside>
      )}
    </div>
  );
}

import { Fragment } from 'react';
import { chapters, CN } from './story';

type PlateInfo = { src: string; w: number; h: number; kind: 'tall' | 'wide' };
const PLATE_MAP: Record<string, PlateInfo> = {
  拐杖: { src: './images/stick.jpg', w: 800, h: 1200, kind: 'tall' },
  信架: { src: './images/shelf.jpg', w: 800, h: 960, kind: 'tall' },
  书桌: { src: './images/desk.jpg', w: 1080, h: 810, kind: 'wide' },
  石头: { src: './images/stone.jpg', w: 800, h: 1200, kind: 'tall' },
};

type Block =
  | { kind: 'p'; text: string }
  | { kind: 'letter'; lines: string[] }
  | { kind: 'break' }
  | { kind: 'plate'; plate: PlateInfo };

function toBlocks(body: string): Block[] {
  const lines = body.trim().split('\n');
  const out: Block[] = [];
  let letter: string[] | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('|')) {
      if (!letter) {
        letter = [];
        out.push({ kind: 'letter', lines: letter });
      }
      letter.push(line.slice(1));
      continue;
    }
    letter = null;
    if (!line) continue;
    if (line === '※') {
      out.push({ kind: 'break' });
      continue;
    }
    const pm = line.match(/^【图：([^】]+)】$/);
    if (pm && PLATE_MAP[pm[1]]) {
      out.push({ kind: 'plate', plate: PLATE_MAP[pm[1]] });
      continue;
    }
    out.push({ kind: 'p', text: line });
  }
  return out;
}

// 手画的圈：章号印在一个不太圆的圈里（正文里的「圈」，也像退信戳）
export function Ring({ children, size = 60 }: { children: React.ReactNode; size?: number }) {
  const isTwo = typeof children === 'string' && children.length > 1;
  return (
    <span className="stamp-ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" aria-hidden>
        <path
          d="M50 6 C76 5 95 24 94 51 C93 78 74 95 49 94 C23 93 6 75 7 49 C8 25 26 8 52 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M52 7 C60 7 66 9 70 11"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".7"
        />
      </svg>
      <span className={`stamp-ring-txt ${isTwo ? 'two' : ''}`}>{children}</span>
    </span>
  );
}

export function Novel({ onAppendix, onGo }: { onAppendix: () => void; onGo: (h: string) => void }) {
  return (
    <article className="novel">
      <header className="cover" id="top">
        <div className="cover-plate">
          <img src="./images/road.jpg" width={1600} height={667} alt="" />
        </div>
        <div className="cover-text">
          <h1 className="title">往前寄</h1>
          <p className="byline">小说 · 十二章</p>
          <p className="cover-note">正文是小说。小说里对应着什么，放在书后的附录里，读完再看，或者不看。</p>
          <nav className="cover-toc" aria-label="目录">
            {chapters.map((c, i) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onGo(`#${c.id}`);
                }}
              >
                <span className="toc-num">{CN[i]}</span>
                <span>{c.title}</span>
              </a>
            ))}
            <button className="toc-app" onClick={onAppendix}>
              <span className="toc-num">后</span>
              <span>附录</span>
            </button>
          </nav>
        </div>
      </header>

      {chapters.map((c, i) => {
        const blocks = toBlocks(c.body);
        return (
          <section key={c.id} id={c.id} className="chapter" data-ch={i}>
            <h2 className="ch-head">
              <Ring>{CN[i]}</Ring>
              <span className="ch-title">{c.title}</span>
            </h2>
            <div className="prose">
              {blocks.map((b, k) => (
                <Fragment key={k}>
                  {b.kind === 'p' && <p>{b.text}</p>}
                  {b.kind === 'break' && (
                    <div className="scene-break" aria-hidden>
                      <span />
                    </div>
                  )}
                  {b.kind === 'plate' && (
                    <div className={`plate ${b.plate.kind}`}>
                      <img src={b.plate.src} width={b.plate.w} height={b.plate.h} alt="" />
                    </div>
                  )}
                  {b.kind === 'letter' && (
                    <blockquote className="letter">
                      {b.lines.map((l, j) => (
                        <p
                          key={j}
                          className={
                            j === 0 ? 'salute' : j === b.lines.length - 1 && l.length <= 3 ? 'sign' : ''
                          }
                        >
                          {l}
                        </p>
                      ))}
                    </blockquote>
                  )}
                </Fragment>
              ))}
            </div>
          </section>
        );
      })}

      <footer className="novel-end">
        <p className="end-mark">（完）</p>
        <button className="btn big" onClick={onAppendix}>
          翻到附录：数学对照
        </button>
        <p className="end-hint">附录里有符号和名字；正文里没有。</p>
      </footer>
    </article>
  );
}

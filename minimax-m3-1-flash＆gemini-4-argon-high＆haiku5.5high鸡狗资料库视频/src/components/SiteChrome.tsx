import { useMemo, useRef, type ReactNode } from 'react';
import { useTick } from './Reveal';
import type { ScriptLine } from '../data/site';

/* ------------------------------------------------------------------ *
 * 站点界面的样式 —— 变量与排版直接对齐线上资料库的 assets/style.css，
 * 让宣传片里出现的界面和真实站点是同一套设计语言。
 * ------------------------------------------------------------------ */
const WKI_CSS = `
.wki{
  --bg:#15181d; --bg-soft:#1b1f26; --bg-sink:#21262e; --line:#2c333c; --line-soft:#252b33;
  --tx:#e4e8ed; --tx-dim:#a3adb9; --tx-faint:#737d89; --accent:#79aede; --accent-2:#c093c5;
  --accent-bg:#1e2a36; --sel:#26384a; --gold:#c9a227; --green:#7fb069;
  --mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  --sans: "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  font-family: var(--sans);
  color: var(--tx);
  font-size: 15px;
  line-height: 1.75;
  -webkit-font-smoothing: antialiased;
  position: relative;
  overflow: hidden;
}
.wki.light{
  --bg:#ffffff; --bg-soft:#f7f8fa; --bg-sink:#f0f2f5; --line:#e3e6ea; --line-soft:#eceff3;
  --tx:#1b1f24; --tx-dim:#5c6570; --tx-faint:#8b939d; --accent:#4a7fb5; --accent-2:#8a5a8f;
  --accent-bg:#eaf1f8; --sel:#dbe8f5; --gold:#a6821a; --green:#4d8a43;
}
.wki *{box-sizing:border-box}
.wki svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.wki-top{
  height:52px; display:flex; align-items:center; gap:10px; padding:0 14px;
  background:color-mix(in srgb, var(--bg) 90%, transparent);
  backdrop-filter:saturate(180%) blur(12px);
  border-bottom:1px solid var(--line); position:relative; z-index:3; will-change:transform,opacity;
}
.wki-ico{
  width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;
  border-radius:8px;color:var(--tx-dim);flex:0 0 auto;cursor:pointer;
}
.wki-ico:hover{background:var(--bg-sink);color:var(--tx)}
.wki-brand{display:flex;align-items:baseline;gap:7px;font-weight:650;font-size:15px;white-space:nowrap}
.wki-brand .mygo{color:var(--accent)}
.wki-brand .mygo em{font-style:normal;letter-spacing:-1px;opacity:.85}
.wki-brand .sep{color:var(--tx-faint);font-size:12px}
.wki-brand .muj{color:var(--accent-2)}
.wki-spacer{flex:1}
.wki-search{
  height:34px; min-width:170px; max-width:280px; flex:1;
  display:flex;align-items:center;gap:8px;padding:0 10px;
  background:var(--bg-sink); border:1px solid var(--line); border-radius:8px;
  color:var(--tx-faint); font-size:13px; cursor:pointer;
}
.wki-search .kbd{
  margin-left:auto;font-family:var(--mono);font-size:10.5px;padding:1px 5px;border-radius:4px;
  border:1px solid var(--line);color:var(--tx-faint);
}
.wki-body{display:flex;height:calc(100% - 52px)}
.wki-side{
  width:282px;flex:0 0 282px;border-right:1px solid var(--line);background:var(--bg-soft);
  display:flex;flex-direction:column;overflow:hidden;will-change:transform,opacity;
}
.wki-side-h{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding:8px 12px;font-size:11.5px;letter-spacing:.12em;color:var(--tx-faint);
  border-bottom:1px solid var(--line-soft);
}
.wki-mini{white-space:nowrap;
  font-size:11px;padding:2px 7px;border-radius:6px;border:1px solid var(--line);
  color:var(--tx-faint);background:transparent;cursor:pointer;font-family:inherit;
}
.wki-tree{flex:1;overflow-y:auto;padding:6px 8px 12px}
.wki-row{
  height:28px;display:flex;align-items:center;gap:7px;padding:0 8px;border-radius:6px;
  font-size:13px;color:var(--tx-dim);white-space:nowrap;cursor:pointer;
  transition:background .15s ease, color .15s ease;will-change:transform,opacity;
}
.wki-row:hover{background:var(--bg-sink);color:var(--tx)}
.wki-row.on{background:var(--sel);color:var(--tx);font-weight:550}
.wki-row .dot{width:8px;height:8px;border-radius:2px;flex:0 0 auto}
.wki-row .nm{overflow:hidden;text-overflow:ellipsis}
.wki-row .cnt{margin-left:auto;font-size:11px;color:var(--tx-faint);font-family:var(--mono)}
.wki-lock{color:var(--gold);font-size:11px;margin-left:4px}
.wki-upd{font-size:10px;padding:0 5px;border-radius:4px;border:1px solid rgba(201,162,39,.45);color:var(--gold);margin-left:4px}
.wki-main{flex:1;overflow-y:auto;position:relative;background:var(--bg)}
.wki-crumb{
  display:flex;align-items:center;gap:6px;flex-wrap:wrap;
  padding:12px 24px 0;font-size:12px;color:var(--tx-faint);
  will-change:transform,opacity;
}
.wki-crumb .cur{color:var(--tx-dim);font-weight:500}
.wki-doc{padding:12px 24px 26px;max-width:840px;will-change:transform,opacity}
.wki-doc h1{
  font-size:24px;font-weight:680;letter-spacing:.01em;margin:0 0 2px;color:var(--tx);
  font-family:"Noto Serif SC", Georgia, serif;
}
.wki-doc .ja{font-size:12.5px;color:var(--tx-faint);margin-bottom:8px}
.wki-meta{
  display:flex;gap:10px;align-items:center;flex-wrap:wrap;
  font-size:11.5px;color:var(--tx-faint);padding-bottom:12px;border-bottom:1px solid var(--line-soft);margin-bottom:14px;
}
.wki-meta .tag{padding:1px 7px;border-radius:5px;background:var(--accent-bg);color:var(--accent);font-weight:500}
.wki-doc p{margin:0 0 11px;font-size:14px;color:var(--tx-dim)}
.wki-doc h2{font-size:16px;font-weight:650;margin:18px 0 8px;color:var(--tx)}
.wki-doc blockquote{
  margin:0 0 12px;padding:9px 14px;border-left:3px solid var(--accent);
  background:var(--accent-bg);border-radius:0 8px 8px 0;color:var(--tx);font-size:13.5px;
}
.wki-doc .note{
  margin:0 0 12px;padding:9px 13px;border:1px dashed var(--line);border-radius:8px;
  color:var(--tx-faint);font-size:12.5px;background:rgba(127,140,160,.06);
}
.wki-doc table{width:100%;border-collapse:collapse;margin:0 0 14px;font-size:12.5px}
.wki-doc th,.wki-doc td{border:1px solid var(--line);padding:6px 10px;text-align:left}
.wki-doc th{background:var(--bg-sink);color:var(--tx);font-weight:620}
.wki-doc td{color:var(--tx-dim)}
/* 剧本双栏对白排版 */
.wki-script{display:flex;flex-direction:column;gap:7px;margin:10px 0 14px}
.wki-s-row{
  display:grid;grid-template-columns:108px 1fr auto;align-items:baseline;gap:12px;
  padding:6px 10px;border-radius:7px;background:var(--bg-soft);border:1px solid var(--line-soft);
}
.wki-s-spk{display:flex;align-items:center;gap:6px;font-weight:620;font-size:13px;color:var(--tx);white-space:nowrap}
.wki-s-spk .sdot{width:7px;height:7px;border-radius:50%;flex:0 0 auto}
.wki-s-txt{font-size:13.5px;color:var(--tx-dim);line-height:1.6}
.wki-s-tc{font-family:var(--mono);font-size:11px;color:var(--tx-faint)}
.wki-s-stage{
  padding:5px 10px;border-left:2px solid var(--line);font-size:12.5px;color:var(--tx-faint);font-style:italic;
}
.wki-s-shot{
  display:flex;align-items:center;gap:12px;padding:7px 10px;border-radius:8px;
  border:1px solid var(--line);background:var(--bg-sink);
}
.wki-s-shot img{width:88px;height:50px;object-fit:cover;border-radius:5px;flex:0 0 auto}
.wki-xref{
  display:inline-flex;align-items:center;gap:3px;padding:0 6px;border-radius:4px;
  background:var(--accent-bg);color:var(--accent);font-family:var(--mono);font-size:12px;
  cursor:pointer;border:1px solid rgba(121,174,222,.28);margin:0 2px;
}
.wki-xref:hover{filter:brightness(1.12)}
.wki-toc{
  width:200px;flex:0 0 200px;border-left:1px solid var(--line);padding:14px 13px;overflow:hidden;
  background:var(--bg-soft);will-change:transform,opacity;
}
.wki-toc h4{margin:0 0 8px;font-size:11px;letter-spacing:.15em;color:var(--tx-faint);font-weight:600}
.wki-toc a{
  display:block;font-size:12px;color:var(--tx-faint);text-decoration:none;
  padding:3px 0 3px 9px;border-left:2px solid transparent;
}
.wki-toc a.on{color:var(--accent);border-left-color:var(--accent);font-weight:550}
.wki-pal{
  position:absolute;inset:0;z-index:5;display:flex;justify-content:center;
  background:rgba(10,12,16,.62);
  backdrop-filter:blur(3px);will-change:opacity;
}
.wki-palbox{
  margin-top:68px;width:min(620px,84%);height:max-content;max-height:76%;
  background:var(--bg);border:1px solid var(--line);border-radius:14px;overflow:hidden;
  box-shadow:0 24px 70px rgba(0,0,0,.55);will-change:transform,opacity;
}
.wki-palhead{display:flex;align-items:center;gap:9px;padding:12px 16px;border-bottom:1px solid var(--line-soft)}
.wki-palhead .q{font-size:14.5px;color:var(--tx);font-weight:500}
.wki-palhead .n{margin-left:auto;font-size:11.5px;color:var(--tx-faint);font-family:var(--mono)}
.wki-palrow{
  display:flex;align-items:center;gap:9px;padding:8px 16px;font-size:13px;color:var(--tx-dim);
  border-bottom:1px solid var(--line-soft);will-change:transform,opacity;cursor:pointer;
}
.wki-palrow:last-child{border-bottom:none}
.wki-palrow.on,.wki-palrow:hover{background:var(--sel);color:var(--tx)}
.wki-palrow .pth{margin-left:auto;font-size:11px;color:var(--tx-faint);font-family:var(--mono)}
`;

export function WikiStyle() {
  return <style dangerouslySetInnerHTML={{ __html: WKI_CSS }} />;
}

export type TreeRow = {
  label: string;
  depth: number;
  count?: number;
  color?: string;
  kind?: 'dir' | 'file';
  locked?: boolean;
  updating?: boolean;
};

export type DocBody =
  | { t: 'p'; v: string }
  | { t: 'h'; v: string }
  | { t: 'quote'; v: string }
  | { t: 'note'; v: string }
  | { t: 'script'; lines: ScriptLine[] }
  | { t: 'table'; head: string[]; rows: string[][] };

export type Doc = {
  crumb: string[];
  title: string;
  titleJa?: string;
  updated?: string;
  recentCommit?: string;
  tags?: string[];
  body: DocBody[];
  toc?: string[];
};

export type AnimState = {
  top: number;
  side: number;
  rows: number;
  doc: number;
  toc: number;
  pal: number;
  palText: string;
  palRows: number;
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** 将正文中的 xxx.md / xxx.txt 自动渲染为可点击交叉引用芯片 */
function renderWithXrefs(text: string, onPick?: (path: string) => void) {
  const parts = text.split(/([A-Za-z0-9_\u4e00-\u9fa5（）：]+\.(?:md|txt))/g);
  return parts.map((part, idx) => {
    if (/\.(md|txt)$/.test(part)) {
      return (
        <span
          key={idx}
          className="wki-xref"
          onClick={(e) => {
            e.stopPropagation();
            onPick?.(part);
          }}
        >
          🔗 {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function SiteChrome({
  tree,
  activePath,
  doc,
  theme = 'dark',
  onToggleTheme,
  searchText,
  paletteOpen = false,
  paletteResults = [],
  onPick,
  onOpenSearch,
  showToc = true,
  animRef,
  getAnim,
  searchSpanRef,
}: {
  tree: TreeRow[];
  activePath?: string;
  doc?: Doc;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
  searchText?: string;
  paletteOpen?: boolean;
  paletteResults?: { path: string; name: string }[];
  onPick?: (path: string) => void;
  onOpenSearch?: () => void;
  showToc?: boolean;
  animRef?: { current: AnimState | null };
  getAnim?: (t: number) => AnimState;
  searchSpanRef?: { current: HTMLSpanElement | null };
}) {
  const toc = useMemo(() => doc?.toc ?? [], [doc]);

  const topRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const crumbRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLElement>(null);
  const bodyRefs = useRef<(HTMLElement | null)[]>([]);
  const tocRef = useRef<HTMLElement>(null);
  const palRef = useRef<HTMLDivElement>(null);
  const palBoxRef = useRef<HTMLDivElement>(null);
  const palTextRef = useRef<HTMLSpanElement>(null);
  const palRowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useTick((t) => {
    const a = getAnim ? getAnim(t) : animRef?.current;
    if (!a) return;
    const set = (el: HTMLElement | null, o: number, x = 0, y = 0, s = 1) => {
      if (!el) return;
      el.style.opacity = String(o);
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    };
    set(topRef.current, a.top, 0, (1 - a.top) * -54);
    set(sideRef.current, a.side, (1 - a.side) * -284);
    const n = rowRefs.current.length || 1;
    for (let i = 0; i < n; i++) {
      const el = rowRefs.current[i];
      if (!el) continue;
      const p = Math.max(0, Math.min(1, (a.rows * (n + 4) - i) / 3.0));
      set(el, p, (1 - p) * -16);
    }
    set(crumbRef.current, a.doc, (1 - a.doc) * 14);
    set(docRef.current, a.doc, 0, (1 - a.doc) * 18);
    const bn = bodyRefs.current.length || 1;
    for (let i = 0; i < bn; i++) {
      const el = bodyRefs.current[i];
      if (!el) continue;
      const p = Math.max(0, Math.min(1, (a.doc * (bn + 3) - i) / 2.4));
      set(el, p, 0, (1 - p) * 12);
    }
    set(tocRef.current, a.toc, (1 - a.toc) * 204);
    if (palRef.current) {
      palRef.current.style.opacity = String(a.pal);
      palRef.current.style.display = a.pal <= 0.002 ? 'none' : 'flex';
    }
    if (palBoxRef.current) {
      palBoxRef.current.style.transform = `translate3d(0, ${(1 - a.pal) * -24}px, 0) scale(${0.97 + a.pal * 0.03})`;
    }
    if (palTextRef.current) palTextRef.current.textContent = a.palText;
    const prn = palRowRefs.current.length || 1;
    for (let i = 0; i < prn; i++) {
      const el = palRowRefs.current[i];
      if (!el) continue;
      const p = Math.max(0, Math.min(1, (a.palRows * (prn + 2) - i) / 2.2));
      set(el, p, 0, (1 - p) * 10);
    }
  }, [animRef, tree.length, paletteResults.length, doc]);

  return (
    <div className={`wki ${theme === 'light' ? 'light' : ''}`} style={{ width: '100%', height: '100%' }}>
      <div className="wki-top" ref={topRef}>
        <span className="wki-ico">
          <Icon d="M3 6h18M3 12h18M3 18h18" />
        </span>
        <div className="wki-brand">
          <span className="mygo">
            MyGO<em>!!!!!</em>
          </span>
          <span className="sep">×</span>
          <span className="muj">Ave Mujica</span>
          <span style={{ fontSize: 12, color: 'var(--tx-faint)', marginLeft: 4 }}>资料库</span>
        </div>
        <div className="wki-spacer" />
        <div className="wki-search" onClick={onOpenSearch}>
          <Icon d="M11 11m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-3.5-3.5" />
          <span
            ref={searchSpanRef as React.RefObject<HTMLSpanElement>}
            style={{ color: searchText ? 'var(--tx-dim)' : undefined }}
          >
            {searchText || '搜索 144 个文件…'}
          </span>
          <span className="kbd">/</span>
        </div>
        <span className="wki-ico" onClick={onToggleTheme} role="button" aria-label="切换深浅色主题" title="切换深浅色主题">
          <Icon d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
        </span>
      </div>

      <div className="wki-body">
        <aside className="wki-side" ref={sideRef}>
          <div className="wki-side-h">
            <span>资料库目录</span>
            <span style={{ display: 'flex', gap: 5 }}>
              <button className="wki-mini" type="button">
                展开全部
              </button>
              <button className="wki-mini" type="button">
                收起
              </button>
            </span>
          </div>
          <nav className="wki-tree">
            {tree.map((r, i) => (
              <div
                key={r.label + i}
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                className={`wki-row ${r.label === activePath ? 'on' : ''}`}
                style={{ paddingLeft: 8 + r.depth * 13 }}
                onClick={() => onPick?.(r.label)}
              >
                {r.color ? (
                  <span className="dot" style={{ background: r.color }} />
                ) : r.kind === 'dir' ? (
                  <Icon d="M3 7a2 2 0 0 1 2-2h3.6l1.8 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                ) : (
                  <Icon d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5" />
                )}
                <span className="nm">{r.label}</span>
                {r.locked ? <span className="wki-lock">🔒</span> : null}
                {r.updating ? <span className="wki-upd">更新中</span> : null}
                {r.count !== undefined ? <span className="cnt">{r.count}</span> : null}
              </div>
            ))}
          </nav>
        </aside>

        <main className="wki-main">
          {doc ? (
            <>
              <div className="wki-crumb" ref={crumbRef}>
                {doc.crumb.map((c, i) => (
                  <span key={i}>
                    <span className={i === doc.crumb.length - 1 ? 'cur' : ''}>{c}</span>
                    {i < doc.crumb.length - 1 ? <span style={{ opacity: 0.5 }}> / </span> : null}
                  </span>
                ))}
              </div>
              <article className="wki-doc" ref={docRef}>
                <h1>{doc.title}</h1>
                {doc.titleJa ? <div className="ja">{doc.titleJa}</div> : null}
                <div className="wki-meta">
                  {doc.tags?.map((t) => (
                    <span className="tag" key={t}>
                      {t}
                    </span>
                  ))}
                  {doc.updated ? <span>更新于 {doc.updated}（北京时间）</span> : null}
                  {doc.recentCommit ? <span>· 最近改动：{doc.recentCommit}</span> : null}
                </div>
                {doc.body.map((b, i) => {
                  const wrap = (el: ReactNode, key: React.Key) => (
                    <div
                      key={key}
                      ref={(e) => {
                        bodyRefs.current[i] = e;
                      }}
                    >
                      {el}
                    </div>
                  );
                  if (b.t === 'p') return wrap(<p>{renderWithXrefs(b.v, onPick)}</p>, i);
                  if (b.t === 'h') return wrap(<h2>{b.v}</h2>, i);
                  if (b.t === 'quote') return wrap(<blockquote>{renderWithXrefs(b.v, onPick)}</blockquote>, i);
                  if (b.t === 'note') return wrap(<div className="note">{renderWithXrefs(b.v, onPick)}</div>, i);
                  if (b.t === 'script')
                    return wrap(
                      <div className="wki-script">
                        {b.lines.map((ln, li) => {
                          if (ln.kind === 'stage')
                            return (
                              <div className="wki-s-stage" key={li}>
                                {ln.text}
                              </div>
                            );
                          if (ln.kind === 'mono')
                            return (
                              <div className="note" key={li} style={{ margin: '2px 0' }}>
                                {renderWithXrefs(ln.text, onPick)}
                              </div>
                            );
                          if (ln.kind === 'shot')
                            return (
                              <div className="wki-s-shot" key={li}>
                                {ln.shotImg ? <img src={ln.shotImg} alt="" /> : null}
                                <div>
                                  <div style={{ fontSize: 12.5, color: 'var(--tx)', fontWeight: 550 }}>{ln.text}</div>
                                  <div style={{ fontSize: 11.5, color: 'var(--tx-faint)' }}>{ln.shotCap}</div>
                                </div>
                              </div>
                            );
                          return (
                            <div className="wki-s-row" key={li}>
                              <div className="wki-s-spk">
                                <span className="sdot" style={{ background: ln.color || '#79aede' }} />
                                <span>{ln.speaker}</span>
                              </div>
                              <div className="wki-s-txt">{ln.text}</div>
                              {ln.timecode ? <div className="wki-s-tc">{ln.timecode}</div> : <span />}
                            </div>
                          );
                        })}
                      </div>,
                      i,
                    );
                  return wrap(
                    <table>
                      <thead>
                        <tr>
                          {b.head.map((h) => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {b.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((c, ci) => (
                              <td key={ci}>{renderWithXrefs(c, onPick)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>,
                    i,
                  );
                })}
              </article>
            </>
          ) : null}
        </main>

        {showToc && toc.length > 0 ? (
          <aside className="wki-toc" ref={tocRef}>
            <h4>本文大纲</h4>
            {toc.map((t, i) => (
              <a key={t} className={i === 0 ? 'on' : ''} href="#toc" onClick={(e) => e.preventDefault()}>
                {t}
              </a>
            ))}
          </aside>
        ) : null}
      </div>

      {paletteOpen ? (
        <div className="wki-pal" ref={palRef} style={{ display: 'none' }}>
          <div className="wki-palbox" ref={palBoxRef}>
            <div className="wki-palhead">
              <Icon d="M11 11m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-3.5-3.5" />
              <span className="q" ref={palTextRef} />
              <span className="n">{paletteResults.length} 个匹配文件</span>
            </div>
            <div>
              {paletteResults.map((r, i) => (
                <div
                  className={`wki-palrow ${i === 0 ? 'on' : ''}`}
                  key={r.path}
                  ref={(el) => {
                    palRowRefs.current[i] = el;
                  }}
                  onClick={() => onPick?.(r.path)}
                >
                  <Icon d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5" />
                  <span>{r.name}</span>
                  <span className="pth">{r.path}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

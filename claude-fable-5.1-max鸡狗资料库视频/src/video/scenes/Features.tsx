import type { CSSProperties } from 'react';
import { bar, seg, easeOutExpo, easeOutCubic, easeInCubic, easeInOutCubic, clamp01 } from '../timeline';
import { Wipe, SlideUp, u, LockIcon, FolderIcon, FileIcon, SearchIcon, SunIcon, MoonIcon, MenuIcon } from '../ui';
import { useIsPortrait } from '../hooks';
import { asset } from '../../assets.gen';

const QUERY = '灯x祥子';
const TREE_ROWS = [
  { d: 0, name: '00_剧情区', dir: true, open: true },
  { d: 1, name: '01_MyGO动画', dir: true, lock: true, open: true },
  { d: 2, name: '第01集 · 剧本', active: true },
  { d: 2, name: '第02集 · 剧本' },
  { d: 2, name: '第03集 · 剧本' },
  { d: 1, name: '02_AveMujica动画', dir: true, lock: true },
  { d: 1, name: '03_剧场版', dir: true, upd: true },
  { d: 1, name: '07_CP线梳理', dir: true, upd: true },
  { d: 0, name: '01_高松灯', dir: true, color: '#77BBDD' },
  { d: 0, name: '10_丰川祥子', dir: true, color: '#7799CC' },
];

interface MockState { s: number; theme: 'light' | 'dark'; phone: boolean }

/** 站点 UI 的忠实复刻（配色取自 assets/style.css 变量） */
function MockSite({ s, theme, phone }: MockState) {
  const rows = seg(s, 0.9, 1.6);
  const content = seg(s, 1.3, 2.2);
  const toc = seg(s, 1.8, 2.4);
  const xref = seg(s, 3.8, 4.4);
  const key = seg(s, 4.55, 4.8);
  const typedP = seg(s, 5.1, 5.9);
  const results = seg(s, 5.5, 6.3);
  const searching = s >= 5 && s < 7.55;
  const drawer = phone
    ? s < 2.6 ? easeOutCubic(seg(s, .9, 1.4))
      : s < 3 ? 1 - easeInCubic(seg(s, 2.6, 3))
        : s < 4.7 ? 0
          : s < 7.2 ? easeOutCubic(seg(s, 4.7, 5.1))
            : 1 - easeInCubic(seg(s, 7.2, 7.6))
    : 1;
  const activeToc = s < 3.0 ? 0 : s < 6.8 ? 1 : 2;
  const stamp = seg(s, 2.0, 2.5);
  return (
    <div className={'mock ' + (phone ? 'mock-phone' : 'mock-desktop')} data-theme={theme}>
      <div className="m-topbar">
        {phone && <span className="m-ibtn"><MenuIcon size="1.2em" /></span>}
        <span className="m-brand"><b className="mk1">MyGO<i>!!!!!</i></b><span className="m-sep">·</span><b className="mk2">Ave Mujica</b><span className="m-brand-txt">资料库</span></span>
        <span className="m-spacer" />
        <span className="m-ibtn m-theme">{theme === 'light' ? <SunIcon size="1.2em" /> : <MoonIcon size="1.2em" />}</span>
      </div>
      <div className="m-layout">
        {phone && <div className="m-scrim" style={{ opacity: drawer * 0.4, pointerEvents: 'none' }} />}
        <aside className="m-sidebar" style={phone ? { transform: `translateX(${(drawer - 1) * 100}%)` } : undefined}>
          <div className={'m-search' + (searching ? ' focused' : '')}>
            <SearchIcon size="1em" />
            <span>{searching ? <>{QUERY.slice(0, Math.round(typedP * QUERY.length))}{typedP < 1 && <i className="cursor" />}</> : '搜索 144 个文件…'}</span>
            <kbd>{searching ? '×' : '/'}</kbd>
          </div>
          <div className="m-tree">
            {!searching ? TREE_ROWS.map((r, i) => {
              const p = seg(rows, i / TREE_ROWS.length, Math.min(1, i / TREE_ROWS.length + 0.25));
              return (
                <div key={r.name} className={'m-row' + (r.active ? ' active' : '') + (r.dir ? ' dir' : ' file')} style={{ paddingLeft: `${0.5 + r.d * 1.1}em`, clipPath: `inset(0 ${(1 - easeOutCubic(p)) * 100}% 0 0)` }}>
                  {r.dir ? <span className="m-chev" style={{ transform: r.open ? 'rotate(90deg)' : undefined }}>›</span> : <span className="m-chev" />}
                  {r.dir ? <FolderIcon size="1em" color={r.color ?? 'var(--accent)'} /> : <FileIcon size="1em" />}
                  <span className="m-label">{r.name}</span>
                  {r.lock && <LockIcon size="0.9em" />}
                  {r.upd && <span className="m-tag">更新中</span>}
                </div>
              );
            }) : [
              { name: '灯x祥子.md', path: '高松灯' },
              { name: '祥子x灯.md', path: '丰川祥子' },
            ].map((r, i) => (
              <div key={r.name} className={'m-row search-result' + (i === 0 && results > .4 ? ' active' : '')} style={{ clipPath: `inset(0 ${(1 - easeOutCubic(seg(results, i * .28, i * .28 + .5))) * 100}% 0 0)` }}>
                <FileIcon size="1em" /><b>{r.name}</b><small>{r.path}</small>
              </div>
            ))}
          </div>
        </aside>
        <main className="m-content">
          <div className="m-crumb" style={{ clipPath: `inset(0 ${(1 - easeOutCubic(seg(content, 0, 0.35))) * 100}% 0 0)` }}>00_剧情区 / 01_MyGO动画 / <b>第01集 · 剧本</b></div>
          <div className="m-ephead" style={{ clipPath: `inset(0 ${(1 - easeOutCubic(seg(content, 0.1, 0.55))) * 100}% 0 0)` }}>
            <div className="m-epimg"><img src={asset('images/official/mygo-ep01.jpg')} alt="第 1 话官方场面图" /></div>
            <div className="m-epmeta">
              <b className="m-eptitle">第 01 集</b>
              <span className="m-epjp">日文原标题 · 梗概 · 代表台词 · 制作名单</span>
              <span className="m-sk" style={{ width: '92%' }} />
              <div className="m-videocard" style={{ clipPath: `inset(0 ${(1 - easeOutCubic(seg(content, .5, .85))) * 100}% 0 0)` }}>
                <div className="m-vposter"><img src={asset('images/video/mygo-kokyuu.jpg')} alt="処救生 Official Music Video" draggable={false} /><span className="m-vplay" /></div>
                <div className="m-vmeta"><b>処救生 (Kokyuu)</b><span>官方 MV · 插曲视频放在歌曲响起处</span></div>
              </div>
            </div>
          </div>
          <div className="m-script">
            {[
              { who: '高松灯', c: '#77BBDD', line: '一生、バンドしてくれる？', real: true },
              { who: '千早爱音', c: '#FF8899', w: 58 },
              { who: '动作提示', kind: 'act', w: 46 },
              { who: '长崎素世', c: '#FFDD88', w: 72 },
              { who: '旁白', kind: 'nar', w: 80 },
              { who: '笔记', kind: 'note', xref: true },
            ].map((r, i) => {
              const p = easeOutCubic(seg(content, 0.3 + i * 0.1, 0.6 + i * 0.1));
              return (
                <div key={i} className={'m-line ' + (r.kind ?? 'say')} style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, transform: `translateX(${(1 - p) * -4}%)` }}>
                  <span className="m-who" style={r.c ? { background: r.c + '33', color: 'var(--tx)', borderColor: r.c } : undefined}>{r.who}</span>
                  <span className="m-say">
                    {r.real && <span className="m-real">「{r.line}」</span>}
                    {r.w && <span className="m-sk" style={{ width: r.w + '%' }} />}
                    {r.xref && <span>角色视角另见 <a className="m-xref" style={{ backgroundSize: `${xref * 100}% 1px`, color: xref > 0.4 ? 'var(--accent)' : 'inherit' }}>灯x祥子.md</a> 与 <a className="m-xref" style={{ backgroundSize: `${clamp01(xref * 1.3 - 0.3) * 100}% 1px`, color: xref > 0.7 ? 'var(--accent)' : 'inherit' }}>祥子x灯.md</a></span>}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="m-stamp" style={{ clipPath: `inset(0 ${(1 - easeOutCubic(stamp)) * 100}% 0 0)` }}>更新时间 · 北京时间，精确到分钟 &nbsp;·&nbsp; 最近改动：最近一次提交标题</div>
        </main>
        {!phone && (
          <aside className="m-toc">
            <div className="m-toc-title" style={{ clipPath: `inset(0 ${(1 - easeOutCubic(seg(toc, 0, 0.4))) * 100}% 0 0)` }}>本文大纲</div>
            {['梗概', '代表台词', '正文', '制作名单'].map((h, i) => (
              <div key={h} className={'m-toc-item' + (i === activeToc ? ' on' : '')} style={{ clipPath: `inset(0 ${(1 - easeOutCubic(seg(toc, 0.2 + i * 0.15, 0.5 + i * 0.15))) * 100}% 0 0)` }}>{h}</div>
            ))}
            <span className="m-toc-bar" style={{ transform: `translateY(${activeToc * 100}%)`, opacity: toc > 0.5 ? 1 : 0 }} />
          </aside>
        )}
      </div>

      {/* 按键提示 */}
      <span className="m-key" style={{ opacity: key > 0 && s < 5.4 ? 1 : 0, transform: `translate(-50%,-50%) scale(${1 + (1 - easeOutExpo(key)) * 0.6})` }}>/</span>

    </div>
  );
}

/* 一次只讲一个真实界面动作，标注点与阅读焦点相连。 */
const CALLOUTS: { k: string; at: number; until: number; title: string; desc: string; x: number; y: number; side: 'left' | 'right' }[] = [
  { k: 'script', at: 1.9, until: 3.1, title: '对白有了位置', desc: '说话人与台词两栏，动作提示各自区分', x: 45, y: 55, side: 'right' },
  { k: 'toc', at: 3.1, until: 4.0, title: '本文大纲', desc: '右侧自动生成，随滚动高亮', x: 86, y: 24, side: 'right' },
  { k: 'xref', at: 4.0, until: 4.95, title: '交叉引用', desc: '「灯x祥子.md」自动成为站内链接', x: 48, y: 67, side: 'right' },
  { k: 'search', at: 5.45, until: 7.25, title: '全库即时搜索', desc: '/ 或 Ctrl/⌘+K 聚焦侧栏，过滤 144 个文件', x: 12, y: 9, side: 'left' },
  { k: 'theme', at: 8.1, until: 9.25, title: '深浅色主题', desc: '跟随系统，也可手动切换', x: 96, y: 5, side: 'right' },
  { k: 'time', at: 9.25, until: 10.55, title: '每一份都有来处', desc: '逐文件更新时间与最近改动', x: 38, y: 92, side: 'left' },
];

export function SceneFeatures({ t }: { t: number }) {
  const portrait = useIsPortrait();
  const s = t - bar(23); // 0 – 11.25
  const inP = easeOutExpo(seg(s, 0, 0.9));
  const settle = easeInOutCubic(seg(s, 0.6, 1.5));
  const outP = easeInCubic(seg(s, 10.35, bar(6)));
  // 推镜：进入搜索面板
  const zoomIn = easeInOutCubic(seg(s, 4.85, 5.6));
  const zoomOut = easeInOutCubic(seg(s, 7.0, 7.7));
  const zoom = 1 + (portrait ? 0.08 : 0.07) * (zoomIn - zoomOut * zoomIn);
  const flip = seg(s, 7.6, 8.4);
  const r = easeOutCubic(flip) * 160; // 圆形擦除半径（% of width）
  const wrapStyle: CSSProperties = {
    transform: `translateX(${(1 - inP) * 70 - outP * 12}%) perspective(1600px) rotateY(${-18 + 12 * inP + 6 * settle + outP * 14}deg) scale(${(0.92 + 0.08 * settle) * zoom * (1 - outP * 0.25)})`,
    transformOrigin: portrait ? '50% 38%' : '50% 32%',
  };
  return (
    <div className="scene scene-features">
      <Wipe p={seg(s, 0.3, 0.9)} dir="left" shift={4} className="feat-head" style={{ opacity: 1 - outP }}>
        <b>原生 HTML / CSS / JS</b><span>纯静态站点 · 没有构建步骤 · 没有外部依赖</span>
      </Wipe>
      <div className="feat-wrap" style={wrapStyle}>
        <div className="mock-stack">
          <MockSite s={s} theme="light" phone={portrait} />
          {flip > 0 && (
            <div className="mock-dark" style={{ clipPath: `circle(${r}% at 96% 4%)`, WebkitClipPath: `circle(${r}% at 96% 4%)` }}>
              <MockSite s={s} theme="dark" phone={portrait} />
            </div>
          )}
        </div>
        {!portrait && CALLOUTS.map((c) => {
          const vis = Math.min(seg(s, c.at, c.at + 0.55), 1 - seg(s, c.until - 0.3, c.until));
          if (vis <= 0) return null;
          const line = easeOutExpo(seg(vis, 0, 0.55));
          const label = seg(vis, 0.35, 1);
          const right = c.side === 'right';
          const lineStyle: CSSProperties = right
            ? { left: `${c.x}%`, width: `calc(${100 - c.x}% + ${u(2)})`, transformOrigin: '0 50%' }
            : { right: `${100 - c.x}%`, width: `calc(${c.x}% + ${u(2)})`, transformOrigin: '100% 50%' };
          const labelStyle: CSSProperties = right
            ? { left: `calc(100% + ${u(2)})` }
            : { right: `calc(100% + ${u(2)})`, textAlign: 'right' };
          return (
            <div key={c.k} className="callout">
              <span className="co-dot" style={{ left: `${c.x}%`, top: `${c.y}%`, transform: `translate(-50%,-50%) scale(${easeOutExpo(seg(vis, 0, 0.3))})` }} />
              <span className="co-line" style={{ top: `${c.y}%`, ...lineStyle, transform: `scaleX(${line})` }} />
              <Wipe p={label} dir={right ? 'left' : 'right'} className="co-label" style={{ top: `${c.y}%`, ...labelStyle, transform: 'translateY(-50%)' }}><b>{c.title}</b><span>{c.desc}</span></Wipe>
            </div>
          );
        })}
      </div>
      {portrait && (
        <div className="feat-caption" style={{ opacity: 1 - outP }}>
          {CALLOUTS.filter((c) => s >= c.at).slice(-1).map((c) => (
            <div key={c.k}>
              <span className="feat-index">0{CALLOUTS.indexOf(c) + 1} / 0{CALLOUTS.length}</span>
              <SlideUp p={seg(s, c.at, c.at + .55)} className="feat-caption-title"><b>{c.title}</b></SlideUp>
              <SlideUp p={seg(s, c.at + .1, c.at + .65)} className="feat-caption-desc"><span>{c.desc}</span></SlideUp>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { asset } from "../engine/media";
import { CHAPTERS, fmt, TOTAL, type SceneId } from "../engine/core";
import { Icon } from "./PlayerUI";

export function Cover({ ready, leaving, onStart, onChapters }: { ready: boolean; leaving: boolean; onStart: () => void; onChapters: () => void }) {
  return (
    <main className={`cover${leaving ? " leaving" : ""}`}>
      <div className="cover-art"><img src={asset("img/ledger-realm.webp")} alt="阴阳两页化作山河与京城，金沟穿过账册中央" fetchPriority="high" /></div>
      <div className="cover-shade" />
      <div className="cover-dust" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} style={{ left: `${(i * 71.3) % 100}%`, top: `${60 + (i * 7.3) % 38}%`, animationDelay: `${-i * .7}s`, animationDuration: `${8 + i % 7}s` }} />)}</div>
      <header className="cover-header"><div className="wordmark"><span className="wordmark-seal">天<br />账</span><span>墨序司<span className="wordmark-divider" />异闻籍</span></div><span className="cover-edition">世界观 · 开册片</span></header>
      <div className="cover-main">
        <div className="cover-kicker">一借一贷，万象皆在账上</div>
        <h1>万象天账</h1>
        <p className="cover-motto">天不造物，天记账。</p>
        <div className="cover-actions">
          <button type="button" className="open-book" onClick={onStart} disabled={!ready || leaving}><Icon name="play" size={19} /><span>{ready ? "开册入世" : "研墨备册"}</span><small>{fmt(TOTAL)}</small></button>
          <button type="button" className="cover-chapters" onClick={onChapters} disabled={leaving}>阅章目<Icon name="arrow" size={17} /></button>
        </div>
      </div>
      <footer className="cover-footer"><span><i />第七账期 · 未结</span><span>旁白与配乐 · 建议戴耳机</span></footer>
    </main>
  );
}

export function EndScreen({ onReplay, onJump }: { onReplay: () => void; onJump: (id: SceneId) => void }) {
  return (
    <section className="end-screen" aria-label="开册片结束">
      <img className="end-art" src={asset("img/ledger-realm.webp")} alt="" />
      <div className="end-inner">
        <div className="end-kicker">墨序司 · 本卷暂讫</div><h2>万象天账</h2><p className="end-motto">第七账期，年结将至。</p>
        <button type="button" className="replay-button" onClick={onReplay}><Icon name="replay" />重新开册</button>
        <nav className="end-chapters" aria-label="重温章节">{CHAPTERS.map((c) => <button key={c.id} type="button" onClick={() => onJump(c.id)}><b>{c.no}</b><span>{c.name}</span></button>)}</nav>
        <div className="end-credit"><p>据原创世界观《万象天账 · 墨序司异闻籍》提炼重述</p><p>原典 · zhishixuebao2026/wxtz　 /　 合成旁白 · 原创编配 · AI 水墨插画</p><p>所有影像、字体与声音均随片内置。</p></div>
      </div>
    </section>
  );
}
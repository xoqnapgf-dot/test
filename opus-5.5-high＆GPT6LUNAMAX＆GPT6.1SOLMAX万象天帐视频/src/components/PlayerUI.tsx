import { useEffect, useRef, useState } from "react";
import { captionAt, CHAPTERS, clamp, fmt, sceneAt, sceneRange, TOTAL, type SceneId } from "../engine/core";

type IconName = "play" | "pause" | "sound" | "mute" | "fullscreen" | "chapters" | "close" | "replay" | "arrow";
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    play: <path d="m9 5 11 7-11 7Z" fill="currentColor" strokeWidth="0" />,
    pause: <><path d="M8 5v14M16 5v14" strokeWidth="3" /></>,
    sound: <><path d="m11 4-6 5H2v6h3l6 5Z" /><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14" /></>,
    mute: <><path d="m11 4-6 5H2v6h3l6 5Z" /><path d="m16 9 6 6m0-6-6 6" /></>,
    fullscreen: <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6" />,
    chapters: <><path d="M8 5h13M8 12h13M8 19h13" /><path d="M3 5h.01M3 12h.01M3 19h.01" strokeWidth="3" /></>,
    close: <path d="m5 5 14 14M19 5 5 19" />,
    replay: <><path d="M3 10a9 9 0 1 1 1 7M3 4v6h6" /></>,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function Captions({ t }: { t: number }) {
  const caption = captionAt(t);
  return <div className="captions" aria-live="off" aria-label="旁白字幕">
    {caption && <p key={caption.id}>{[...caption.text].map((char, i) => <span key={i} className={t >= caption.times[i] ? "spoken" : ""}>{char}</span>)}</p>}
  </div>;
}

export function PlayerControls({ t, playing, muted, subs, visible, chaptersOpen, onPlay, onSeek, onMute, onSubs, onChapters, onFullscreen, onWake }: {
  t: number; playing: boolean; muted: boolean; subs: boolean; visible: boolean; chaptersOpen: boolean;
  onPlay: () => void; onSeek: (t: number) => void; onMute: () => void; onSubs: () => void; onChapters: () => void; onFullscreen: () => void; onWake: () => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const chapter = CHAPTERS.find((c) => c.id === sceneAt(t))!;
  const hint = hover === null ? null : CHAPTERS.find((c) => c.id === sceneAt(hover))!;
  return (
    <div className={`player-controls${visible || dragging ? " visible" : ""}`} onPointerMove={onWake} onFocusCapture={onWake}>
      <div className="seekbar" ref={bar} onPointerMove={(e) => {
        const r = bar.current!.getBoundingClientRect(); setHover(clamp((e.clientX - r.left) / r.width) * TOTAL);
      }} onPointerLeave={() => { if (!dragging) setHover(null); }}>
        <div className="seek-track"><div className="seek-fill" style={{ width: `${t / TOTAL * 100}%` }} /></div>
        {CHAPTERS.slice(1).map((c) => <span className="seek-mark" key={c.id} style={{ left: `${sceneRange(c.id).start / TOTAL * 100}%` }} />)}
        <span className="seek-head" style={{ left: `${t / TOTAL * 100}%` }} />
        <input type="range" min={0} max={TOTAL} step={0.05} value={Math.min(TOTAL, t)} aria-label="播放进度" aria-valuetext={`${fmt(t)}，${chapter.name}`}
          onPointerDown={() => setDragging(true)} onPointerUp={() => setDragging(false)} onPointerCancel={() => setDragging(false)}
          onChange={(e) => onSeek(Number(e.target.value))} />
        {hover !== null && hint && <div className="seek-tip" style={{ left: `${clamp(hover / TOTAL, .07, .93) * 100}%` }}><span>{hint.name}</span><time>{fmt(hover)}</time></div>}
      </div>
      <div className="player-row">
        <button type="button" className="player-play" onClick={onPlay} aria-label={playing ? "暂停" : "播放"} title={playing ? "暂停 (空格)" : "播放 (空格)"}><Icon name={playing ? "pause" : "play"} size={23} /></button>
        <div className="player-time"><time>{fmt(t)}</time><span>/</span><time>{fmt(TOTAL)}</time></div>
        <div className="player-current"><span>{chapter.no}</span>{chapter.name}</div>
        <div className="player-actions">
          <button type="button" className={`player-button${chaptersOpen ? " active" : ""}`} onClick={onChapters} aria-label="打开章目" aria-expanded={chaptersOpen} aria-controls="chapter-sheet" title="章节目录"><Icon name="chapters" /><span>章目</span></button>
          <button type="button" className={`player-button${subs ? " active" : ""}`} onClick={onSubs} aria-pressed={subs} aria-label="切换字幕" title="字幕 (C)"><span className="cc-icon">字</span><span className="control-label">字幕</span></button>
          <button type="button" className={`player-button${!muted ? " active" : ""}`} onClick={onMute} aria-pressed={muted} aria-label={muted ? "开启声音" : "静音"} title="声音 (M)"><Icon name={muted ? "mute" : "sound"} /><span className="control-label">{muted ? "静音" : "声音"}</span></button>
          <button type="button" className="player-button fullscreen-button" onClick={onFullscreen} aria-label="切换全屏" title="全屏 (F)"><Icon name="fullscreen" /><span className="control-label">全屏</span></button>
        </div>
      </div>
    </div>
  );
}

export const CHAPTER_NOTES: Record<SceneId, string> = {
  prologue: "山川风雨，人心悲喜，皆为分录。", moxu: "非神、非人、非器，只认账目。", layers: "从宇宙底稿，至总账失去的第一页。",
  book: "阴阳两页，金沟为脊。", cities: "十三京星布，一城一笔账。", wuzi: "有其位置，无一字可记。",
  laws: "守恒、证伪、勾稽，三律行于天地。", pillars: "旧管、新收、开除、实在。", beings: "人借天地之息，也还岁月之息。",
  levels: "能平几笔账，才论何种境界。", eras: "六期已过，失页之账未清。", suiling: "十二个月，一笔年账。",
  nianjie: "钟声一过，天下万账合拢。", now: "第九张号牌，悬而未刻。", finale: "账不平，天不活。",
};

export function ChapterSheet({ active, onClose, onJump }: { active: SceneId; onClose: () => void; onJump: (id: SceneId) => void }) {
  const sheet = useRef<HTMLElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const root = sheet.current!;
    root.querySelector<HTMLButtonElement>(".sheet-close")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      if (e.key !== "Tab") return;
      const buttons = [...root.querySelectorAll<HTMLButtonElement>("button")];
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); previous?.focus(); };
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="chapter-sheet" id="chapter-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" ref={sheet}>
        <header className="sheet-header"><div><span className="sheet-kicker">墨序司 · 异闻籍</span><h2 id="sheet-title">开册卷目</h2></div><button className="sheet-close" type="button" onClick={onClose} aria-label="关闭章目"><Icon name="close" size={25} /></button></header>
        <ol className="chapter-list">{CHAPTERS.map((c) => <li key={c.id}><button type="button" className={active === c.id ? "current" : ""} onClick={() => onJump(c.id)} aria-current={active === c.id ? "step" : undefined}>
          <b>{c.no}</b><span className="chapter-copy"><strong>{c.name}</strong><small>{CHAPTER_NOTES[c.id]}</small></span><span className="chapter-clock">{fmt(sceneRange(c.id).start)}</span><Icon name="arrow" size={18} />
        </button></li>)}</ol>
        <footer className="sheet-footer"><span>天不造物，天记账。</span><span>全片 {fmt(TOTAL)} · 可自由选章</span></footer>
      </section>
    </div>
  );
}
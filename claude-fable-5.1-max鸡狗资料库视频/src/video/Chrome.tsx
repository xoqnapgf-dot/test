import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { clock } from './clock';
import { CHAPTERS, DURATION, chapterAt, fmtTime } from './timeline';

const Icon = {
  play: <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M7 4.5v15l12-7.5z" /></svg>,
  pause: <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1" /><rect x="14" y="4.5" width="4" height="15" rx="1" /></svg>,
  vol: <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" /></svg>,
  mute: <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M17 9l5 6M22 9l-5 6" /></svg>,
  full: <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>,
  replay: <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>,
};

export default function Chrome({ visible }: { visible: boolean }) {
  const t = clock.t;
  const ch = chapterAt(t);
  const barRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ wasPlaying: boolean; pointerId: number } | null>(null);
  const [hover, setHover] = useState<{ x: number; t: number } | null>(null);
  const [fs, setFs] = useState(false);
  useEffect(() => { const on = () => setFs(!!document.fullscreenElement); document.addEventListener('fullscreenchange', on); return () => document.removeEventListener('fullscreenchange', on); }, []);

  const posToTime = (clientX: number) => {
    const r = barRef.current!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * DURATION;
  };
  const toggleFs = () => {
    const el = document.documentElement;
    if (!document.fullscreenElement) el.requestFullscreen?.().catch(() => undefined); else document.exitFullscreen?.();
  };
  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.pointerId !== e.pointerId) return;
    const wasPlaying = drag.current.wasPlaying;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (wasPlaying && clock.t < DURATION - .1) clock.play();
  };
  return (
    <div className={'chrome' + (visible ? ' show' : '')}>
      <div className="chrome-top">
        <span className="chrome-brand"><b>MyGO!!!!! × Ave Mujica 资料库</b><span>网站宣传片</span></span>
        <span className="chrome-chapter" key={ch.id}><i /> {ch.title}</span>
      </div>
      <div className="chrome-bottom">
        <button type="button" className="cbtn" onClick={() => clock.toggle()} aria-label={clock.playing ? '暂停' : '播放'}>{clock.ended ? Icon.replay : clock.playing ? Icon.pause : Icon.play}</button>
        <span className="ctime">{fmtTime(t)}<em>/</em>{fmtTime(DURATION)}</span>
        <div
          className="cbar" ref={barRef}
          role="slider" tabIndex={0} aria-label="宣传片播放进度" aria-valuemin={0} aria-valuemax={Math.round(DURATION)} aria-valuenow={Math.round(t)} aria-valuetext={`${ch.title}，${fmtTime(t)}`}
          onPointerMove={(e) => {
            setHover({ x: e.clientX, t: posToTime(e.clientX) });
            if (drag.current?.pointerId === e.pointerId) clock.seek(posToTime(e.clientX));
          }}
          onPointerLeave={() => { if (!drag.current) setHover(null); }}
          onPointerDown={(e) => {
            e.preventDefault();
            drag.current = { wasPlaying: clock.playing, pointerId: e.pointerId };
            e.currentTarget.setPointerCapture(e.pointerId);
            if (clock.playing) clock.pause();
            clock.seek(posToTime(e.clientX));
          }}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onKeyDown={(e) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
            e.preventDefault(); e.stopPropagation();
            if (e.key === 'Home') clock.seek(0);
            else if (e.key === 'End') clock.seek(DURATION);
            else clock.seek(clock.t + (e.key === 'ArrowRight' ? 5 : -5));
          }}
        >
          {CHAPTERS.map((c) => {
            const w = ((c.end - c.start) / DURATION) * 100;
            const fill = Math.max(0, Math.min(1, (t - c.start) / (c.end - c.start)));
            return (
              <span key={c.id} className="cseg" style={{ width: `${w}%` }} title={c.title}>
                <i style={{ transform: `scaleX(${fill})` }} />
              </span>
            );
          })}
          {hover && barRef.current && (
            <span className="ctip" style={{ left: hover.x - barRef.current.getBoundingClientRect().left }}>{chapterAt(hover.t).title} · {fmtTime(hover.t)}</span>
          )}
        </div>
        <button type="button" className="cbtn" onClick={() => { clock.setMuted(!clock.muted); if (clock.audioBlocked && !clock.muted) clock.retryAudio(); }} aria-label={clock.muted ? '取消静音' : '静音'}>{clock.muted ? Icon.mute : Icon.vol}</button>
        <button type="button" className="cbtn hide-mobile" onClick={toggleFs} aria-label={fs ? '退出全屏' : '全屏'}>{Icon.full}</button>
      </div>
      {clock.audioBlocked && clock.playing && (
        <button type="button" className="audio-hint" onClick={() => clock.retryAudio()}>{Icon.mute}<span>声音未能续播 · 点此重试</span></button>
      )}
    </div>
  );
}

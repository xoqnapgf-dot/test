import { useCallback, useEffect, useRef, useState } from 'react';
import { audioReport, encodeWav, renderSoundtrack } from './audio/composition';
import { SoundtrackPlayer } from './audio/player';
import { FILM_LENGTH, INTRO, SCENE_LENGTH, SCENES, clock, locate } from './beat/timeline';
import { renderFilm } from './film/render';
import { initializeInkBrush } from './kit/brush';

function PlayIcon({ playing }: { playing: boolean }) {
  return playing ? (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M17 5v14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5 19 12 8 19.5Z" fill="currentColor" /></svg>
  );
}

function SoundIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9v6h4l5 4V5L7 9H3Z" />
      {off ? <path d="m16 9 5 6m0-6-5 6" /> : <><path d="M16 9a4 4 0 0 1 0 6" /><path d="M19 6a8 8 0 0 1 0 12" /></>}
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square">
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
    </svg>
  );
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) binary += String.fromCharCode(...bytes.subarray(i, i + step));
  return btoa(binary);
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<HTMLElement>(null);
  const soundRef = useRef<SoundtrackPlayer | null>(null);
  const timeRef = useRef(0);
  const playingRef = useRef(false);
  const resumeAfterScrub = useRef(false);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [indexOpen, setIndexOpen] = useState(false);

  if (!soundRef.current) soundRef.current = new SoundtrackPlayer();

  const paintAt = useCallback((next: number) => {
    const seconds = Math.max(0, Math.min(FILM_LENGTH - 0.001, next));
    timeRef.current = seconds;
    setTime(seconds);
    if (canvasRef.current) renderFilm(canvasRef.current, seconds);
  }, []);

  const stop = useCallback(() => {
    soundRef.current?.pause();
    playingRef.current = false;
    setPlaying(false);
  }, []);

  const start = useCallback(async () => {
    if (busy) return;
    const position = timeRef.current >= FILM_LENGTH - 0.09 ? 0 : timeRef.current;
    if (position === 0) paintAt(0);
    setBusy(true);
    setStatus('正在准备本地原创音轨...');
    try {
      const didStart = await soundRef.current!.play(position);
      if (!didStart) return;
      playingRef.current = true;
      setPlaying(true);
      setStatus('');
    } catch (error) {
      setStatus(`音频初始化失败：${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setBusy(false);
    }
  }, [busy, paintAt]);

  const toggle = useCallback(() => {
    if (playingRef.current) stop();
    else void start();
  }, [start, stop]);

  const seek = useCallback((next: number) => {
    soundRef.current?.seek(next);
    paintAt(next);
  }, [paintAt]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1280;
    canvas.height = 720;
    renderFilm(canvas, 0);
    let active = true;
    const ready = Promise.all([
      document.fonts.load('600 54px "Noto Serif SC Variable"', '鹈鹕测试人类清明上河图'),
      document.fonts.load('500 24px "Noto Sans SC Variable"', '鹈鹕骑行新闻发布会'),
      initializeInkBrush(),
    ]).then(() => {
      if (active && canvasRef.current) renderFilm(canvasRef.current, timeRef.current);
    }).catch((error) => {
      console.warn('Local font or brush fallback is in use.', error);
      if (active && canvasRef.current) renderFilm(canvasRef.current, timeRef.current);
    });

    window.__pelican = {
      ready,
      setTime: (next) => seek(next),
      frame: (next, width = 1920, height = 1080) => {
        if (!canvasRef.current) throw new Error('Canvas unavailable');
        if (canvasRef.current.width !== width) canvasRef.current.width = width;
        if (canvasRef.current.height !== height) canvasRef.current.height = height;
        renderFilm(canvasRef.current, next);
        return canvasRef.current.toDataURL('image/jpeg', 0.91);
      },
      wavBase64: async () => bytesToBase64(encodeWav(await renderSoundtrack())),
      audioReport: async () => audioReport(await renderSoundtrack()),
      getTime: () => timeRef.current,
    };
    return () => {
      active = false;
      if (window.__pelican?.ready === ready) delete window.__pelican;
    };
  }, [seek]);

  useEffect(() => {
    let handle = 0;
    let lastUI = 0;
    let lastFrame = -1;
    const tick = (now: number) => {
      if (playingRef.current && soundRef.current) {
        const position = soundRef.current.time();
        timeRef.current = position;
        if (position >= FILM_LENGTH - 0.02) {
          stop();
          paintAt(FILM_LENGTH - 0.001);
        } else {
          const frame = Math.floor(position * 30);
          if (frame !== lastFrame && canvasRef.current) {
            renderFilm(canvasRef.current, position);
            lastFrame = frame;
          }
          if (now - lastUI > 85) { setTime(position); lastUI = now; }
        }
      }
      handle = requestAnimationFrame(tick);
    };
    handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
  }, [paintAt, stop]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const active = document.activeElement;
      if (active instanceof HTMLInputElement || active instanceof HTMLButtonElement && event.key === ' ') return;
      if (event.code === 'Space') { event.preventDefault(); toggle(); }
      if (event.code === 'ArrowRight') { event.preventDefault(); seek(timeRef.current + 5); }
      if (event.code === 'ArrowLeft') { event.preventDefault(); seek(timeRef.current - 5); }
      if (event.key.toLowerCase() === 'f') void playerRef.current?.requestFullscreen?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [seek, toggle]);

  const jumpTo = (next: number) => {
    seek(next);
    setIndexOpen(false);
  };

  const downloadAudio = async () => {
    setBusy(true);
    setStatus('正在生成 2:17 原创音轨...');
    try {
      const bytes = encodeWav(await renderSoundtrack());
      const url = URL.createObjectURL(new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/wav' }));
      const link = document.createElement('a');
      link.href = url; link.download = 'the-pelican-test-original-score.wav';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 20000);
      setStatus('原声音轨已导出。');
    } catch (error) {
      setStatus(`导出失败：${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setBusy(false);
    }
  };

  const place = locate(time);
  const activeIndex = place.kind === 'scene' ? place.index : -1;
  const currentName = place.kind === 'intro' ? '序幕 / 一本正经地胡说' : place.kind === 'outro' ? '终章 / 新闻发布会' : SCENES[place.index].chinese;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand-mark" aria-hidden="true"><span className="brand-wheel" /><span className="brand-wheel" /><span className="brand-beak" /></div>
        <div className="brand-lockup"><div className="brand-chinese">鹈鹕测试</div><div className="brand-english">THE PELICAN TEST</div></div>
        <div className="header-divider" />
        <p className="header-deck">一部从未发生过的骑行艺术史</p>
        <div className="header-edition"><span>一条路 · 二十种画法</span><span>120 BPM&nbsp; / &nbsp;02:17</span></div>
      </header>

      <main>
        <section className="player" ref={playerRef} aria-label="鹈鹕测试动画播放器">
          <div className="stage-shell">
            <canvas ref={canvasRef} className="film-canvas" role="img" aria-label="鹈鹕骑自行车穿过二十个艺术时代的程序动画" onClick={toggle} />
            {busy && <div className="stage-busy" role="status"><span className="loading-mark" />{status}</div>}
          </div>
          <div className="transport">
            <div className="transport-main">
              <button className="play-button" onClick={toggle} disabled={busy} aria-label={playing ? '暂停' : '播放'} title={playing ? '暂停（空格）' : '播放（空格）'}><PlayIcon playing={playing} /></button>
              <span className="time-display">{clock(time)} <span>/</span> {clock(FILM_LENGTH)}</span>
              <div className="progress-wrap">
                <div className="progress-track" aria-hidden="true">
                  <div className="progress-fill" style={{ width: `${time / FILM_LENGTH * 100}%` }} />
                  {SCENES.map((item, i) => <span key={item.id} className="chapter-mark" style={{ left: `${(INTRO + i * SCENE_LENGTH) / FILM_LENGTH * 100}%` }} />)}
                </div>
                <input aria-label="影片进度，左右方向键调整" type="range" min="0" max={FILM_LENGTH} step="0.01" value={time}
                  onPointerDown={() => { resumeAfterScrub.current = playingRef.current; if (playingRef.current) stop(); }}
                  onPointerUp={() => { if (resumeAfterScrub.current) void start(); resumeAfterScrub.current = false; }}
                  onChange={(event) => seek(Number(event.target.value))}
                />
              </div>
              <button className="icon-button" onClick={() => { soundRef.current?.setMute(!muted); setMuted(!muted); }} aria-label={muted ? '开启声音' : '静音'} title={muted ? '开启声音' : '静音'}><SoundIcon off={muted} /></button>
              <button className="icon-button" onClick={() => void playerRef.current?.requestFullscreen?.()} aria-label="全屏" title="全屏（F）"><ExpandIcon /></button>
            </div>
            <div className="transport-caption">
              <div className="current-scene"><span className="scene-overline">NOW PLAYING <i /> {place.kind === 'scene' ? `STUDY ${String(place.index + 1).padStart(2, '0')} / 20` : place.kind === 'intro' ? 'OPENING' : 'FINALE'}</span><span className="scene-name">{currentName}</span></div>
              <div className="transport-actions"><span className="format-note">1920 × 1080 · 20 SCENES</span><button className="text-button" onClick={() => setIndexOpen(!indexOpen)} aria-expanded={indexOpen} aria-controls="chapter-index">{indexOpen ? '收起片目' : '浏览片目'} <span aria-hidden="true">{indexOpen ? '-' : '+'}</span></button></div>
            </div>
          </div>
          {status && !busy && <p className="feedback" role="status">{status}</p>}
        </section>

        <section id="chapter-index" className={`chapter-section ${indexOpen ? 'is-open' : ''}`} aria-label="二十个艺术版块">
          <div className="section-heading"><span>INDEX OF STUDIES</span><h2>沿着同一条路，经过二十种画法。</h2></div>
          <div className="chapter-grid">
            {SCENES.map((item, i) => (
              <button className={`chapter-link ${activeIndex === i ? 'is-active' : ''}`} key={item.id} onClick={() => jumpTo(INTRO + i * SCENE_LENGTH + 0.08)}>
                <span className="chapter-number">{String(i + 1).padStart(2, '0')}</span>
                <span className="chapter-names"><strong>{item.chinese}</strong><small>{item.english}</small></span>
                <span className="chapter-era">{item.era}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="colophon">
          <div className="colophon-symbol" aria-hidden="true">◯ <span>◯</span></div>
          <div><span className="small-caps">COLOPHON / 制作附记</span><h2>郑重其事，纯属虚构。</h2></div>
          <p>全部画面由代码逐帧绘制，所有音符与音效由程序原创合成。时代名称指向视觉风格，而非真实存在的鹈鹕骑行文物。</p>
          <div className="colophon-actions"><button onClick={() => void downloadAudio()} disabled={busy}>下载原创音轨 WAV <span aria-hidden="true">&gt;</span></button><span>逐帧导出 MP4 的命令见项目 README.md</span></div>
        </section>
      </main>
      <footer className="site-footer"><span>THE PELICAN TEST © 2026</span><span>ONE RIDER · TWENTY STYLES · ONE ROAD</span><span>空格播放 / 方向键快进 / F 全屏</span></footer>
    </div>
  );
}

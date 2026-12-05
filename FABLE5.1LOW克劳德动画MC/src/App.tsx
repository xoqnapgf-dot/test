import { useEffect, useRef, useState } from 'react';
import { Film, FILM_LENGTH } from './film/engine';
import { createTerminalWorld } from './film/scenes/terminal';
import { createNatureWorld } from './film/scenes/nature';
import { createUnderwaterWorld } from './film/scenes/underwater';
import { createSkyWorld } from './film/scenes/sky';

declare global {
  interface Window {
    __film?: Film;
    __filmReady?: boolean;
  }
}

/** Pixel Clawd silhouette as an inline SVG (used for loading / play button). */
function PixelClawd({ size = 96, eyes = true, className = '' }: { size?: number; eyes?: boolean; className?: string }) {
  return (
    <svg width={size} height={(size * 8) / 12} viewBox="0 0 12 8" className={className} aria-hidden>
      <rect x="2" y="0" width="8" height="6" fill="#DA7758" />
      <rect x="0" y="2" width="2" height="2" fill="#DA7758" />
      <rect x="10" y="2" width="2" height="2" fill="#DA7758" />
      <rect x="2" y="6" width="1" height="2" fill="#DA7758" />
      <rect x="4" y="6" width="1" height="2" fill="#DA7758" />
      <rect x="7" y="6" width="1" height="2" fill="#DA7758" />
      <rect x="9" y="6" width="1" height="2" fill="#DA7758" />
      {eyes && <rect x="3" y="1" width="1" height="1" fill="#0E0B09" />}
      {eyes && <rect x="8" y="1" width="1" height="1" fill="#0E0B09" />}
    </svg>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const filmRef = useRef<Film | null>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [uiVisible, setUiVisible] = useState(true);
  const hideTimer = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const film = new Film(canvas);
    filmRef.current = film;
    const term = createTerminalWorld();
    const nature = createNatureWorld();
    const water = createUnderwaterWorld();
    const sky = createSkyWorld();
    film.setShots([term.genesis, term.terminal, nature.bloom, nature.reflection, water.dive, water.ascend, sky.constellation, term.finale]);
    film.onTime = (t) => setTime(t);
    film.onEnd = () => {
      setPlaying(false);
      setEnded(true);
      setUiVisible(true);
    };
    window.__film = film;
    const onResize = () => film.resize();
    window.addEventListener('resize', onResize);
    film.resize();
    // Warm up shaders with a first frame, then load audio.
    film.seek(0.01);
    film.audio.load((p) => setProgress(p)).then(() => {
      setReady(true);
      window.__filmReady = true;
    });
    return () => {
      window.removeEventListener('resize', onResize);
      film.dispose();
      filmRef.current = null;
    };
  }, []);

  const start = async () => {
    const film = filmRef.current;
    if (!film || !ready) return;
    await film.audio.start();
    film.audio.setMuted(muted);
    setStarted(true);
    setEnded(false);
    film.time = 0;
    film.play();
    setPlaying(true);
    bumpUi();
  };

  const togglePlay = () => {
    const film = filmRef.current;
    if (!film || !started) return;
    if (film.ended) {
      setEnded(false);
      film.play();
      setPlaying(true);
      return;
    }
    if (film.playing) {
      film.pause();
      setPlaying(false);
    } else {
      film.play();
      setPlaying(true);
    }
    bumpUi();
  };

  const bumpUi = () => {
    setUiVisible(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setUiVisible(false), 2200);
  };

  const scrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const film = filmRef.current;
    if (!film || !started) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const u = (e.clientX - rect.left) / rect.width;
    const wasPlaying = film.playing;
    film.pause();
    film.ended = false;
    setEnded(false);
    film.seek(u * FILM_LENGTH);
    if (wasPlaying) {
      film.play();
    }
    bumpUi();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!started) start();
        else togglePlay();
      }
      if (e.code === 'KeyM') {
        const m = !muted;
        setMuted(m);
        filmRef.current?.audio.setMuted(m);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const pct = (time / FILM_LENGTH) * 100;

  return (
    <div
      className="fixed inset-0 bg-black select-none overflow-hidden"
      onMouseMove={bumpUi}
      onClick={() => {
        if (started) togglePlay();
      }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Start / loading overlay */}
      {!started && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/90">
          <button
            onClick={(e) => {
              e.stopPropagation();
              start();
            }}
            disabled={!ready}
            aria-label="play"
            className="group relative flex items-center justify-center rounded-full outline-none"
            style={{ width: 240, height: 240 }}
          >
            {/* progress ring */}
            <svg className="absolute inset-0" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="46" fill="none" stroke="#1a1612" strokeWidth="1.5" />
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="#DA7758"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(0.01, progress) * 289} 289`}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dasharray 0.3s ease' }}
              />
            </svg>
            <div className={`flex flex-col items-center gap-6 transition-transform duration-300 ${ready ? 'group-hover:scale-105' : ''}`}>
              <div style={{ opacity: ready ? 1 : 0.35 + progress * 0.5, transition: 'opacity 0.3s' }} className={ready ? '' : 'animate-pulse'}>
                <PixelClawd size={108} />
              </div>
              <svg width="30" height="30" viewBox="0 0 24 24" style={{ opacity: ready ? 1 : 0.2 }}>
                <path d="M7 4.5v15l12-7.5z" fill="#F4EFE6" />
              </svg>
            </div>
          </button>
        </div>
      )}

      {/* Replay overlay */}
      {started && ended && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-5 opacity-90">
            <PixelClawd size={72} />
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#F4EFE6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
          </div>
        </div>
      )}

      {/* Minimal controls */}
      {started && (
        <div
          className={`absolute left-0 right-0 bottom-0 px-6 pb-5 pt-10 flex items-end gap-4 transition-opacity duration-500 ${uiVisible || !playing ? 'opacity-100' : 'opacity-0'}`}
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.55), rgba(0,0,0,0))' }}
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={togglePlay} aria-label={playing ? 'pause' : 'play'} className="w-8 h-8 flex items-center justify-center opacity-80 hover:opacity-100">
            {playing ? (
              <svg width="18" height="18" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" fill="#F4EFE6" />
                <rect x="14" y="4" width="4" height="16" fill="#F4EFE6" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M7 4.5v15l12-7.5z" fill="#F4EFE6" />
              </svg>
            )}
          </button>
          <div className="flex-1 h-6 flex items-center cursor-pointer group" onClick={scrub}>
            <div className="relative w-full h-[3px] bg-white/15 rounded">
              <div className="absolute left-0 top-0 h-full rounded bg-[#DA7758]" style={{ width: `${pct}%` }} />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-sm bg-[#DA7758] opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `${pct}%` }}
              />
            </div>
          </div>
          <button
            onClick={() => {
              const m = !muted;
              setMuted(m);
              filmRef.current?.audio.setMuted(m);
            }}
            aria-label={muted ? 'unmute' : 'mute'}
            className="w-8 h-8 flex items-center justify-center opacity-80 hover:opacity-100"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F4EFE6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 10v4h4l5 4V6L8 10H4z" fill="#F4EFE6" stroke="none" />
              {muted ? <path d="M17 9l4 6M21 9l-4 6" /> : <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />}
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

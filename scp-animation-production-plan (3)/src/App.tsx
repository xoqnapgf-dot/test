import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Film, { type FilmHandle } from "./product/Film";
import { audioMute, audioStart, audioState, uiClick } from "./product/audio";
import { CHAPTERS, beatAt, featureAt, FILM_LENGTH, timecode } from "./product/timeline";

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 44 44" aria-hidden="true">
      <path d="M6 31.5c8.3-1.2 11.9-15 19.5-19.2 4.1-2.2 8.4-.5 12.5 1.4" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path d="M6 36.5c8.2-1.1 12.4-13.9 19.4-17.5 4.2-2.2 8.2-1.2 12.6.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="37.5" cy="12.3" r="2.6" fill="currentColor" />
    </svg>
  );
}

function PlayIcon({ pause = false }: { pause?: boolean }) {
  return pause ? (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.7v14H7zm6.3 0H17v14h-3.7z" fill="currentColor" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5 19 12 7 19.5z" fill="currentColor" /></svg>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10v4h4l5 4V6l-5 4H4Z" fill="currentColor" />
      {on ? <path d="M16 9c1.5 1.7 1.5 4.3 0 6m2.8-8.5c2.8 3 2.8 8 0 11" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /> : <path d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
    </svg>
  );
}

function FullscreenIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 9V4.5H9m6 0h4.5V9m0 6v4.5H15m-6 0H4.5V15" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export default function App() {
  const film = useRef<FilmHandle | null>(null);
  const screen = useRef<HTMLDivElement | null>(null);
  const hideTimer = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(0);
  const [showUI, setShowUI] = useState(true);
  const beat = useMemo(() => beatAt(time), [time]);
  const feature = useMemo(() => featureAt(time), [time]);

  const revealUI = useCallback(() => {
    setShowUI(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    if (playing) hideTimer.current = window.setTimeout(() => setShowUI(false), 3000);
  }, [playing]);

  useEffect(() => {
    revealUI();
    return () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [playing, revealUI]);

  const startFilm = async () => {
    if (!ready) return;
    try {
      await audioStart();
      audioMute(muted);
    } catch {
      // WebGL remains watchable when browser audio is unavailable.
    }
    uiClick();
    setStarted(true);
    setEnded(false);
    film.current?.play();
  };

  const togglePlay = async () => {
    if (!started) return startFilm();
    if (playing) {
      film.current?.pause();
      audioState(false);
    } else {
      if (ended || time >= FILM_LENGTH) {
        film.current?.seek(0);
        setEnded(false);
      }
      try {
        await audioStart();
        audioMute(muted);
      } catch {
        // Playback still works without the optional procedural score.
      }
      film.current?.play();
      audioState(true);
    }
    uiClick();
  };

  const replay = async () => {
    film.current?.seek(0);
    setEnded(false);
    try {
      await audioStart();
      audioMute(muted);
    } catch {
      // The film itself has no external audio dependency.
    }
    film.current?.play();
    audioState(true);
  };

  const seek = (value: number) => {
    film.current?.seek(value);
    if (value < FILM_LENGTH) setEnded(false);
    uiClick();
  };

  const toggleSound = async () => {
    const value = !muted;
    if (!value) {
      try {
        await audioStart();
      } catch {
        // A blocked AudioContext simply leaves the icon in its requested state.
      }
    }
    setMuted(value);
    audioMute(value);
  };

  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void screen.current?.requestFullscreen?.();
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
        void togglePlay();
      } else if (event.code === "ArrowRight") seek(Math.min(FILM_LENGTH, (film.current?.time() ?? 0) + 5));
      else if (event.code === "ArrowLeft") seek(Math.max(0, (film.current?.time() ?? 0) - 5));
      else if (event.key.toLowerCase() === "m") void toggleSound();
      else if (event.key.toLowerCase() === "f") fullscreen();
      revealUI();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const progress = Math.min(100, (time / FILM_LENGTH) * 100);
  const chapterIndex = CHAPTERS.reduce((acc, chapter, i) => (time >= chapter.t ? i : acc), 0);

  return (
    <main
      ref={screen}
      className={`cinema-shell ${playing && !showUI ? "cursor-hidden" : ""}`}
      onPointerMove={revealUI}
      onTouchStart={revealUI}
    >
      <Film
        ref={film}
        onReady={() => setReady(true)}
        onTime={setTime}
        onState={setPlaying}
        onEnd={() => setEnded(true)}
      />

      <div className="grade-wash" aria-hidden="true" />
      <div className="frame-grain" aria-hidden="true" />

      {/* A single quiet brand line frames the product, not a dashboard. */}
      <header className={`film-header ${showUI ? "is-visible" : ""}`}>
        <a className="brand-lockup" href="#arc" aria-label="LÁN ARC-01">
          <BrandMark />
          <span><b>LÁN</b><i>FIELD SYSTEMS</i></span>
        </a>
        <div className="header-right">
          <span className="concept-id"><i /> CONCEPT No. 01</span>
          <span className="header-separator" />
          <span className="header-one-take">60 SEC / ONE TAKE</span>
        </div>
      </header>

      {/* Opening typography, over the live 3D product—not a separate poster. */}
      <section className={`opening-copy ${started ? "opening-out" : ""}`} aria-hidden={started}>
        <div className="opening-overline"><span>掌上游戏控制系统</span><i /> MOBILE PLAY, REFINED</div>
        <h1><span className="wordmark-cn">岚序</span><span className="wordmark-en">ARC—01</span></h1>
        <p className="opening-deck">掌间，<br />自有旷野。</p>
        <p className="opening-description">为手机而生的沉浸式游戏控制器。<br />双弧磁吸桥，顺着掌纹展开。</p>
        <button className="opening-cta" onClick={() => void startFilm()} disabled={!ready}>
          <span className="play-orbit"><PlayIcon /></span>
          <span><b>{ready ? "进入一镜" : "正在唤醒设备"}</b><small>START THE 60-SECOND FILM</small></span>
          <span className="cta-arrow">↗</span>
        </button>
        <div className="opening-note"><span>工业设计概念 · 2026</span><span>3D 实时渲染 · 三渲二</span></div>
      </section>

      {/* Cinematic interface */}
      <section className={`film-copy ${started && !ended && showUI ? "is-visible" : ""}`} key={beat.at}>
        <div className="beat-eyebrow"><span>{String(chapterIndex + 1).padStart(2, "0")}</span><i />{beat.eyebrow}</div>
        <h2>{beat.title}</h2>
        <p>{beat.line}</p>
      </section>

      {started && !ended && feature && (
        <div className={`feature-callout ${showUI ? "is-visible" : ""}`} key={feature.at}>
          <div className="callout-index">{feature.code}</div>
          <div className="callout-rule"><i /></div>
          <div className="callout-name">{feature.label}</div>
          <div className="callout-detail">{feature.detail}</div>
        </div>
      )}

      <div className={`live-readout ${started && showUI && !ended ? "is-visible" : ""}`}>
        <span className={playing ? "readout-dot live" : "readout-dot"} />
        <span>{playing ? "LIVE RENDER" : "PAUSED FRAME"}</span>
        <i />
        <span>{timecode(time)}</span>
      </div>

      {/* Playback controls */}
      <div className={`player-ui ${started && showUI ? "is-visible" : ""}`}>
        <div className="chapter-rail">
          <div className="chapter-fill" style={{ width: `${progress}%` }} />
          {CHAPTERS.map((chapter, i) => (
            <button
              key={chapter.t}
              className={`chapter-dot ${i <= chapterIndex ? "passed" : ""} ${i === chapterIndex ? "current" : ""}`}
              style={{ left: `${(chapter.t / FILM_LENGTH) * 100}%` }}
              onClick={() => seek(chapter.t + 0.02)}
              aria-label={`跳转至${chapter.label}`}
              title={chapter.label}
            ><i /><span>{chapter.label}</span></button>
          ))}
        </div>
        <input
          className="film-scrubber"
          type="range"
          min="0"
          max={FILM_LENGTH}
          step="0.01"
          value={time}
          onChange={(e) => seek(Number(e.target.value))}
          style={{ "--played": `${progress}%` } as React.CSSProperties}
          aria-label="影片进度"
        />
        <div className="control-row">
          <div className="control-left">
            <button className="icon-button play-button" onClick={() => void togglePlay()} aria-label={playing ? "暂停" : "播放"}>
              <PlayIcon pause={playing} />
            </button>
            <div className="film-time"><span>{timecode(time)}</span><i>/</i><span>00:60:00</span></div>
            <span className="control-chapter">{beat.chapter}</span>
          </div>
          <div className="control-center"><span>SPACE 播放</span><i /> <span>← → 跳转</span><i /> <span>F 全屏</span></div>
          <div className="control-right">
            <button className="icon-button" onClick={() => void toggleSound()} aria-label={muted ? "开启声音" : "静音"}>
              <SoundIcon on={!muted} />
            </button>
            <button className="icon-button" onClick={fullscreen} aria-label="全屏">
              <FullscreenIcon />
            </button>
          </div>
        </div>
      </div>

      {/* End card grows out of the product light, without changing the camera take. */}
      <section className={`ending ${ended ? "is-visible" : ""}`} aria-hidden={!ended}>
        <div className="ending-copy">
          <div className="ending-kicker"><BrandMark /> LÁN / FIELD SYSTEMS</div>
          <h2>把掌心，<br />留给下一段旅程。</h2>
          <p>ARC—01 · MOBILE GAME CONTROL SYSTEM</p>
          <button onClick={() => void replay()}><PlayIcon /> <span>重看这一程</span></button>
        </div>
      </section>

      {!ready && (
        <div className="loading-state">
          <div className="load-ring"><i /><i /></div>
          <span>正在校准弧桥</span>
          <small>PREPARING A ONE-TAKE STUDY</small>
        </div>
      )}
    </main>
  );
}
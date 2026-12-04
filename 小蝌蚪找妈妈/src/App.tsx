import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Film, { type FilmHandle } from "./film/Film";
import { CHAPTERS, cueAt, DURATION, timecode } from "./film/script";
import { audioMute, audioStart } from "./film/audio";

/** 水墨小蝌蚪（SVG） */
function InkTadpole({ style, delay = 0, scale = 1 }: { style: React.CSSProperties; delay?: number; scale?: number }) {
  return (
    <svg className="ink-tad" viewBox="0 0 120 50" style={{ ...style, animationDelay: `${delay}s`, width: 120 * scale }} aria-hidden>
      <g>
        <path d="M44 25 C 60 10, 110 22, 118 18 C 108 28, 70 30, 44 25 Z" fill="#1d2526" opacity="0.72">
          <animate
            attributeName="d"
            dur="0.9s"
            repeatCount="indefinite"
            values="M44 25 C 60 10, 110 22, 118 18 C 108 28, 70 30, 44 25 Z;M44 25 C 62 36, 104 26, 118 34 C 104 24, 70 22, 44 25 Z;M44 25 C 60 10, 110 22, 118 18 C 108 28, 70 30, 44 25 Z"
          />
        </path>
        <ellipse cx="30" cy="25" rx="19" ry="15" fill="#1d2526" />
        <ellipse cx="25" cy="21" rx="6" ry="4" fill="#3c4748" opacity="0.6" />
      </g>
    </svg>
  );
}

function Seal({ text = "墨池", small = false }: { text?: string; small?: boolean }) {
  return (
    <div className={`seal ${small ? "seal-small" : ""}`} aria-hidden>
      {text.split("").map((c) => (
        <span key={c}>{c}</span>
      ))}
    </div>
  );
}

const Icon = {
  play: (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
      <path d="M7 4.5 19 12 7 19.5Z" fill="currentColor" />
    </svg>
  ),
  pause: (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
      <rect x="6" y="5" width="4" height="14" fill="currentColor" />
      <rect x="14" y="5" width="4" height="14" fill="currentColor" />
    </svg>
  ),
  sound: (on: boolean) => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M4 10v4h4l5 4V6L8 10H4Z" fill="currentColor" stroke="none" />
      {on ? <path d="M16 9c1.3 1.6 1.3 4.4 0 6M18.8 6.5c2.8 3 2.8 8 0 11" strokeLinecap="round" /> : <path d="m16 9.5 5 5m0-5-5 5" strokeLinecap="round" />}
    </svg>
  ),
  full: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
    </svg>
  ),
  replay: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" strokeLinecap="round" />
    </svg>
  ),
};

export default function App() {
  const film = useRef<FilmHandle | null>(null);
  const shell = useRef<HTMLDivElement | null>(null);
  const hideT = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [t, setT] = useState(0);
  const [ui, setUi] = useState(true);

  const cue = useMemo(() => cueAt(t), [t]);

  const poke = useCallback(() => {
    setUi(true);
    if (hideT.current) clearTimeout(hideT.current);
    hideT.current = window.setTimeout(() => setUi(false), 2600);
  }, []);

  useEffect(() => {
    if (!playing) {
      setUi(true);
      if (hideT.current) clearTimeout(hideT.current);
    } else poke();
  }, [playing, poke]);

  const begin = async () => {
    if (!ready) return;
    try {
      await audioStart();
      audioMute(muted);
    } catch {
      /* 音频不可用时静默播放 */
    }
    setStarted(true);
    setEnded(false);
    film.current?.play();
  };

  const toggle = async () => {
    if (!started) return begin();
    if (playing) film.current?.pause();
    else {
      if (ended) {
        film.current?.seek(0);
        setEnded(false);
      }
      await audioStart().catch(() => undefined);
      audioMute(muted);
      film.current?.play();
    }
  };

  const replay = async () => {
    film.current?.seek(0);
    setEnded(false);
    await audioStart().catch(() => undefined);
    audioMute(muted);
    film.current?.play();
  };

  const mute = () => {
    const v = !muted;
    setMuted(v);
    audioMute(v);
  };

  const full = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void shell.current?.requestFullscreen?.();
  };

  const seek = (v: number) => {
    film.current?.seek(v);
    if (v < DURATION) setEnded(false);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        void toggle();
      } else if (e.code === "ArrowRight") seek((film.current?.time() ?? 0) + 5);
      else if (e.code === "ArrowLeft") seek((film.current?.time() ?? 0) - 5);
      else if (e.key === "m" || e.key === "M") mute();
      else if (e.key === "f" || e.key === "F") full();
      poke();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const progress = (t / DURATION) * 100;

  return (
    <div
      ref={shell}
      className={`shell ${started && playing && !ui ? "hide-cursor" : ""}`}
      onMouseMove={poke}
      onTouchStart={poke}
    >
      <Film ref={film} onReady={() => setReady(true)} onTime={setT} onState={setPlaying} onEnd={() => setEnded(true)} />

      {/* 点击画面 播放/暂停 */}
      {started && !ended && <button className="tap-zone" onClick={() => void toggle()} onDoubleClick={full} aria-label={playing ? "暂停" : "播放"} />}

      {/* ---------- 片头：宣纸卷首 ---------- */}
      <section className={`opening ${started ? "gone" : ""}`} aria-hidden={started}>
        <div className="ink-swim">
          <InkTadpole style={{ top: "22%", animationDuration: "26s" }} delay={-3} scale={0.8} />
          <InkTadpole style={{ top: "30%", animationDuration: "31s" }} delay={-12} scale={0.6} />
          <InkTadpole style={{ top: "64%", animationDuration: "23s" }} delay={-7} scale={0.7} />
          <InkTadpole style={{ top: "72%", animationDuration: "35s" }} delay={-20} scale={0.5} />
          <InkTadpole style={{ top: "48%", animationDuration: "29s" }} delay={-16} scale={0.55} />
        </div>

        <div className="opening-grid">
          <div className="title-col">
            <h1 className="title-v">
              <span>小蝌蚪</span>
              <span className="title-v2">找妈妈</span>
            </h1>
            <Seal />
          </div>

          <div className="opening-side">
            <p className="kicker">一镜到底 · 三渲二动画短片</p>
            <p className="lede">
              春水初融，一群小蝌蚪
              <br />
              游过鲤鱼与老龟，
              <br />
              去寻找荷叶上的妈妈。
            </p>
            <button className="enso" onClick={() => void begin()} disabled={!ready} aria-label="开始放映">
              <svg viewBox="0 0 120 120" aria-hidden>
                <path
                  className="enso-stroke"
                  d="M60 12c26 0 48 21 48 47 0 27-21 49-48 49-27 0-47-21-47-47 0-20 12-36 30-44"
                  fill="none"
                  stroke="#1d2526"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>
              <span className="enso-label">{ready ? "开卷" : "研墨"}</span>
            </button>
            <p className="meta">
              <span>片长 一分钟</span>
              <span>建议佩戴耳机</span>
            </p>
          </div>
        </div>

        <footer className="opening-foot">
          <span>THE LITTLE TADPOLES LOOK FOR THEIR MOTHER</span>
          <span>REAL-TIME CEL-SHADED · ONE TAKE · 60″</span>
        </footer>
      </section>

      {/* ---------- 字幕 ---------- */}
      {started && !ended && cue && (
        <div className="subtitle" key={cue.start}>
          {cue.speaker && <span className="speaker">{cue.speaker}</span>}
          <p className="line">{cue.line}</p>
          {cue.en && <p className="en">{cue.en}</p>}
        </div>
      )}

      {/* ---------- 角标 ---------- */}
      <div className={`corner ${started && !ended && ui ? "on" : ""}`}>
        <Seal small />
        <div>
          <b>小蝌蚪找妈妈</b>
          <span>{timecode(t)}</span>
        </div>
      </div>

      {/* ---------- 片尾 ---------- */}
      <section className={`ending ${ended ? "on" : ""}`} aria-hidden={!ended}>
        <div className="end-mark">完</div>
        <Seal text="墨池" />
        <p className="end-line">呱呱，池塘里的春天唱起歌来了</p>
        <button className="end-btn" onClick={() => void replay()}>
          {Icon.replay}
          <span>再看一遍</span>
        </button>
      </section>

      {/* ---------- 播放控制 ---------- */}
      <div className={`controls ${started && !ended && ui ? "on" : ""}`}>
        <div className="chapters">
          {CHAPTERS.map((c) => (
            <button
              key={c.t}
              className={t >= c.t ? "past" : ""}
              style={{ left: `${(c.t / DURATION) * 100}%` }}
              onClick={() => seek(c.t + 0.01)}
              aria-label={`跳至 ${c.label}`}
            >
              <i />
              <span>{c.label}</span>
            </button>
          ))}
        </div>
        <input
          className="scrub"
          type="range"
          min={0}
          max={DURATION}
          step={0.01}
          value={t}
          onChange={(e) => seek(Number(e.target.value))}
          style={{ "--p": `${progress}%` } as React.CSSProperties}
          aria-label="进度"
        />
        <div className="bar">
          <div className="bar-l">
            <button onClick={() => void toggle()} aria-label={playing ? "暂停" : "播放"}>
              {playing ? Icon.pause : Icon.play}
            </button>
            <span className="tc">
              {timecode(t)} <em>/ 00:60:00</em>
            </span>
          </div>
          <span className="hint">空格 播放 · ← → 快进 · M 静音 · F 全屏</span>
          <div className="bar-r">
            <button onClick={mute} aria-label={muted ? "开启声音" : "静音"}>
              {Icon.sound(!muted)}
            </button>
            <button onClick={full} aria-label="全屏">
              {Icon.full}
            </button>
          </div>
        </div>
      </div>

      {!ready && (
        <div className="loading">
          <div className="ink-drop" />
          <span>研 墨 中</span>
        </div>
      )}
    </div>
  );
}

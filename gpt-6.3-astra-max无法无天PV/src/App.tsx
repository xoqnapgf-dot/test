import { useCallback, useEffect, useRef, useState } from 'react';
import { mountFilm, type Film } from './film';
import { DURATION } from './sequence';
import badge from './plates/badge.png';

function Signature() {
  return (
    <h1 className="signature flex items-center">
      <span className="sr-only">无法无天 / LAWLESS</span>
      <img src={badge} alt="" draggable={false} />
      <svg aria-hidden="true" viewBox="0 0 262 58" fill="currentColor">
        <g transform="translate(14 1) skewX(-13)" fillRule="evenodd">
          <path d="M0 0h14v44h16v12H0zM31 56 40 0h21l7 56H54l-1-10h-7l-1 10zm16-21h5l-2-24z" />
          <path d="M65 0h14l.8 36L85 0h13l1 35 4.5-35h13L106 56H91l-.8-31L85 56H70z" />
          <path d="M119 0h14v44h16v12h-30zM152 0h30v12h-16v10h14v11h-14v11h16v12h-30z" />
          <path id="letter-s" d="M185 6 191 0h20l6 6v12h-13v-7h-6v9l19 10v20l-6 6h-20l-6-6V37h13v8h6v-9l-19-10z" />
          <use href="#letter-s" x="35" />
        </g>
      </svg>
    </h1>
  );
}

function Wave({ live }: { live: boolean }) {
  return (
    <span className={`wave flex items-center ${live ? 'live' : ''}`} aria-hidden="true">
      {[26, 53, 88, 42, 66, 100, 52, 72, 33].map((height, i) => (
        <i key={i} style={{ height: `${height}%`, animationDelay: `${i * -0.16}s`, animationDuration: `${0.38 + (i % 4) * 0.093}s` }} />
      ))}
    </span>
  );
}

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d={playing ? 'M4.5 3h5v18h-5zM14.5 3h5v18h-5z' : 'M5 2.5 21 12 5 21.5z'} />
    </svg>
  );
}

function FullscreenIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25">
      <path d={expanded
        ? 'M9 2v7H2M22 9h-7V2M2 15h7v7M15 22v-7h7'
        : 'M2.5 9V2.5H9M15 2.5h6.5V9M9 21.5H2.5V15M21.5 15v6.5H15'} />
    </svg>
  );
}

const downloads = [
  { label: 'PV 1080P', file: 'lawless.mp4', title: '完整视频和音乐' },
  { label: 'LOGO', file: 'lawless-logo.png', title: '字标与破圈 A 组合图，透明背景' },
  { label: 'WORDMARK', file: 'lawless-type.png', title: '无法无天四字，透明背景' },
];

export default function App() {
  const screen = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLInputElement>(null);
  const files = useRef<HTMLDivElement>(null);
  const film = useRef<Film | null>(null);
  const autoplay = useRef(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(autoplay.current);
  const [audible, setAudible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const projection = mountFilm({
      screen: screen.current!, tag: tag.current!, counter: counter.current!, track: track.current!,
    }, autoplay.current);
    film.current = projection;
    return () => { film.current = null; projection.dispose(); };
  }, []);

  useEffect(() => { film.current?.play(playing); }, [playing]);

  const toggleSound = useCallback(() => {
    const enabled = !audible;
    setAudible(enabled);
    film.current?.sound(enabled).catch(() => {
      setAudible(false);
      film.current?.sound(false);
    });
  }, [audible]);

  const toggleFull = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (expanded) {
      setExpanded(false);
    } else {
      // Embedded browsers without the Fullscreen API still get a clean view.
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        setExpanded(true);
      }
    }
  }, [expanded]);

  const replay = useCallback(() => {
    film.current?.seek(0);
    setPlaying(true);
  }, []);

  useEffect(() => {
    function fullChange() { setExpanded(Boolean(document.fullscreenElement)); }
    function keydown(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      switch (e.code) {
        case 'Space':
          if (e.target instanceof HTMLButtonElement) return;
          if (!e.repeat) setPlaying(v => !v);
          break;
        case 'ArrowRight':
        case 'ArrowLeft':
          film.current?.skip(e.code === 'ArrowRight' ? 1 : -1);
          break;
        case 'KeyM': if (!e.repeat) toggleSound(); break;
        case 'KeyR': if (!e.repeat) replay(); break;
        case 'KeyF': if (!e.repeat) toggleFull(); break;
        case 'Escape': if (expanded && !document.fullscreenElement) setExpanded(false); break;
        default: return;
      }
      e.preventDefault();
    }
    document.addEventListener('fullscreenchange', fullChange);
    document.addEventListener('keydown', keydown);
    return () => {
      document.removeEventListener('fullscreenchange', fullChange);
      document.removeEventListener('keydown', keydown);
    };
  }, [expanded, replay, toggleFull, toggleSound]);

  useEffect(() => {
    setAsleep(false);
    if (!expanded || !playing || downloading) return;
    let timer: number;
    function wake() {
      setAsleep(false);
      clearTimeout(timer);
      timer = window.setTimeout(() => setAsleep(true), 2200);
    }
    wake();
    const events = ['pointermove', 'pointerdown', 'keydown', 'focusin'];
    events.forEach(e => document.addEventListener(e, wake));
    return () => {
      clearTimeout(timer);
      events.forEach(e => document.removeEventListener(e, wake));
    };
  }, [expanded, playing, downloading]);

  useEffect(() => {
    if (!downloading) return;
    function dismiss(e: Event) {
      if (!files.current?.contains(e.target as Node)) setDownloading(false);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [downloading]);

  const playLabel = playing ? '暂停' : '播放';
  const fullLabel = expanded ? '退出全屏' : '全屏';

  return (
    <main
      className={`theater relative isolate w-full select-none overflow-hidden ${asleep ? 'immersive' : ''}`}
      onPointerMove={e => {
        if (e.pointerType === 'mouse') film.current?.pan(2 * e.clientX / innerWidth - 1, 2 * e.clientY / innerHeight - 1);
      }}
      onPointerLeave={() => film.current?.pan(0, 0)}
    >
      <link rel="icon" href={badge} type="image/png" />
      <div
        ref={screen}
        className="picture absolute inset-0"
        role="img"
        aria-label="无法无天。白色飞墨字与红色破圈标志，黑色铁链穿过画面。"
        onClick={() => setPlaying(v => !v)}
      />
      <div ref={tag} className="motto flex items-center" lang="en">
        <span>NO GODS</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0l3 8.4 9 .6-7 5.5L19.5 23 12 18l-7.5 5L7 14.5 0 9l9-.6z" />
        </svg>
        <span>NO MASTERS</span>
      </div>
      <header className="mast flex items-center justify-between">
        <Signature />
        <button
          type="button" className="sound flex min-h-11 items-center" onClick={toggleSound}
          title={audible ? '静音 (M)' : '开启声音 (M)'} aria-label="声音" aria-pressed={audible}
        >
          <span lang="en">SOUND {audible ? 'ON' : 'OFF'}</span>
          <Wave live={playing && audible} />
        </button>
      </header>

      <div className="transport flex items-center" role="group" aria-label="播放控制">
        <button className="tool play" type="button" onClick={() => setPlaying(v => !v)}
          aria-label={playLabel} title={`${playLabel} (Space)`}>
          <PlayIcon playing={playing} />
        </button>
        <div className="readout flex items-center">
          <span ref={counter}>00:00</span><span className="divider" aria-hidden="true" />
          <span className="duration">00:{DURATION}</span>
        </div>
        <input
          className="track" ref={track} type="range" defaultValue={0} min={0} max={DURATION} step="0.01"
          aria-label="播放进度"
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            film.current?.scrub(true);
          }}
          onLostPointerCapture={() => film.current?.scrub(false)}
          onInput={e => film.current?.seek(e.currentTarget.valueAsNumber)}
        />
        <button className="tool rewind" type="button" onClick={replay} title="重新播放 (R)" aria-label="重新播放">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3.7 10A8.5 8.5 0 1 1 5 17M3.5 3v7H10" />
          </svg>
        </button>
        <div ref={files} className="files relative" onKeyDown={e => {
          if (e.key === 'Escape' && downloading) {
            e.stopPropagation();
            setDownloading(false);
            files.current?.querySelector('button')?.focus();
          }
        }}>
          <button className="tool save" type="button" aria-label="下载" title="下载视频或透明字标"
            onClick={() => setDownloading(v => !v)} aria-expanded={downloading} aria-controls="downloads">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v13M6.5 9.5 12 15l5.5-5.5M3 15.5V21h18v-5.5" />
            </svg>
          </button>
          <div className="downloads" id="downloads" hidden={!downloading}>
            {downloads.map(({ file, label, title }) => (
              <a key={file} href={`./downloads/${file}`} download={file} aria-label={title}
                target={window.location.protocol === 'file:' ? '_blank' : undefined} rel="noopener"
                title={title} onClick={() => setDownloading(false)}>
                {label}<span>{file.split('.')[1].toUpperCase()}</span>
              </a>
            ))}
          </div>
        </div>
        <button className="tool expand" type="button" onClick={toggleFull} title={`${fullLabel} (F)`} aria-label={fullLabel}>
          <FullscreenIcon expanded={expanded} />
        </button>
      </div>
    </main>
  );
}
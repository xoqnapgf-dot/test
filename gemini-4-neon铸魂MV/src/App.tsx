import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  Download,
  EyeOff,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getAudioBlobUrl } from './data/audioData';
import { getLineStoryboard, LAYOUT_LABELS } from './data/choreography';
import { SCENE_IMAGE_URIS, type SceneKey } from './data/sceneImages';
import {
  LYRIC_LINES,
  SONG_ACTS,
  SONG_DURATION,
  SONG_SUBTITLE_DE,
  SONG_TITLE_EN,
  SONG_TITLE_ZH,
} from './data/songData';
import { formatTimecode } from './engine/midiSampler';
import {
  renderMVFrame,
  type RenderOptions,
  type SceneImageMap,
  type SubtitleMode,
} from './engine/mvRenderer';
import { exportSnapshotPng } from './engine/videoExporter';
import { ExportDrawer } from './components/ExportDrawer';
import { ScriptDrawer } from './components/ScriptDrawer';
import { SettingsDrawer } from './components/SettingsDrawer';
import { TimelineScrubber } from './components/TimelineScrubber';

const SCENE_KEYS: SceneKey[] = [
  'scene_01',
  'scene_02',
  'scene_03',
  'scene_04',
  'scene_05',
  'scene_06',
  'scene_07',
  'scene_08',
  'scene_09',
  'scene_10',
];

function getInitialHashTime(): number {
  if (typeof window === 'undefined') return 0;
  const m = window.location.hash.match(/t=(\d+(?:\.\d+)?)/);
  if (!m) return 0;
  const v = parseFloat(m[1]);
  return Number.isFinite(v) ? Math.max(0, Math.min(SONG_DURATION, v)) : 0;
}

export function App() {
  const initialT = useMemo(() => getInitialHashTime(), []);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const imagesRef = useRef<SceneImageMap>({});

  // Smooth sub-frame master clock (avoids 60Hz React re-renders)
  const timeRef = useRef<number>(initialT);
  const playingRef = useRef<boolean>(false);
  const lastAudioValRef = useRef<number>(initialT);
  const lastAudioPerfRef = useRef<number>(0);
  const lastUiSyncRef = useRef<number>(0);
  const ambientStartRef = useRef<number>(performance.now());
  const hideTimerRef = useRef<number | null>(null);

  const [readyCount, setReadyCount] = useState(0);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(initialT > 0.01);
  const [ended, setEnded] = useState(false);
  const [uiTime, setUiTime] = useState<number>(initialT);
  const [volume, setVolume] = useState<number>(0.92);
  const [muted, setMuted] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  // Start with clean HUD hidden on deep-link / during playback, floating on demand
  const [hudVisible, setHudVisible] = useState<boolean>(false);
  const [immersive, setImmersive] = useState<boolean>(false);
  const [scrubbing, setScrubbing] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [scriptOpen, setScriptOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [renderOptions, setRenderOptions] = useState<RenderOptions>({
    subtitleMode: 'bilingual',
    aspectMode: '16:9',
    overlayDensity: 'full',
    filmGrain: true,
    showMidiHud: false,
  });
  const optionsRef = useRef<RenderOptions>(renderOptions);
  optionsRef.current = renderOptions;
  const hasStartedRef = useRef<boolean>(hasStarted);
  hasStartedRef.current = hasStarted;
  const playbackRateRef = useRef<number>(playbackRate);
  playbackRateRef.current = playbackRate;

  const anyDrawerOpen = scriptOpen || exportOpen || settingsOpen;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2000);
  }, []);

  // 1. Preload all 10 inlined base64 oil plates + eagerly load all 8 true-weight fonts
  useEffect(() => {
    let cancelled = false;
    let loaded = 0;
    SCENE_KEYS.forEach((key) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (cancelled) return;
        imagesRef.current[key] = img;
        loaded += 1;
        setReadyCount(loaded);
      };
      img.onerror = () => {
        if (cancelled) return;
        loaded += 1;
        setReadyCount(loaded);
      };
      img.src = SCENE_IMAGE_URIS[key];
    });

    if (document.fonts) {
      const preloadFaces = [
        '400 16px "Cormorant Garamond"',
        '700 16px "Cormorant Garamond"',
        'italic 400 16px "Cormorant Garamond"',
        'italic 700 16px "Cormorant Garamond"',
        '400 14px "IBM Plex Mono"',
        '600 14px "IBM Plex Mono"',
        '400 16px "Noto Serif SC"',
        '700 16px "Noto Serif SC"',
      ];
      Promise.allSettled(preloadFaces.map((f) => document.fonts.load(f)))
        .then(() => document.fonts.ready)
        .then(() => {
          if (!cancelled) setFontsLoaded(true);
        });
    } else {
      setFontsLoaded(true);
    }
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. HTML5 Audio backed by inlined base64 Blob URL (100% offline file:// safe)
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = getAudioBlobUrl();
    audio.volume = volume;
    audio.muted = muted;
    audio.playbackRate = playbackRate;
    if (initialT > 0) {
      audio.addEventListener(
        'loadedmetadata',
        () => {
          try {
            audio.currentTime = Math.min(SONG_DURATION - 0.1, initialT);
          } catch {
            // ignore
          }
        },
        { once: true }
      );
    }

    const onEnded = () => {
      playingRef.current = false;
      timeRef.current = SONG_DURATION;
      setIsPlaying(false);
      setEnded(true);
      setUiTime(SONG_DURATION);
    };
    const onPause = () => {
      if (playingRef.current) {
        playingRef.current = false;
        setIsPlaying(false);
      }
    };
    const onPlay = () => {
      playingRef.current = true;
      lastAudioValRef.current = audio.currentTime;
      lastAudioPerfRef.current = performance.now();
      setIsPlaying(true);
      setHasStarted(true);
      setEnded(false);
    };

    audio.addEventListener('ended', onEnded);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('play', onPlay);
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('play', onPlay);
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // 3. Smart HiDPI canvas sizing (capped at 1.75x live for silky 60fps; export uses exact 1920x1080)
  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = stageWrapRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    const targetW = Math.max(320, Math.round(rect.width * dpr));
    const targetH = Math.max(180, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
  }, []);

  useEffect(() => {
    syncCanvasSize();
    const wrap = stageWrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncCanvasSize());
    ro.observe(wrap);
    window.addEventListener('resize', syncCanvasSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [syncCanvasSize]);

  // 4. Master 60fps deterministic render loop
  useEffect(() => {
    let rafId = 0;

    const frame = (now: number) => {
      const audio = audioRef.current;
      let renderT = timeRef.current;

      if (playingRef.current && audio && !audio.paused) {
        const rawA = audio.currentTime;
        if (Math.abs(rawA - lastAudioValRef.current) > 0.0005) {
          lastAudioValRef.current = rawA;
          lastAudioPerfRef.current = now;
          renderT = rawA;
        } else {
          const dt = ((now - lastAudioPerfRef.current) / 1000) * playbackRateRef.current;
          renderT = Math.min(SONG_DURATION, lastAudioValRef.current + Math.min(0.06, dt));
        }
        timeRef.current = renderT;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d', { alpha: false });
        if (ctx) {
          const isIdlePoster = !hasStartedRef.current && !playingRef.current && renderT < 0.01;
          const ambSec = ((now - ambientStartRef.current) / 1000) % 24;
          renderMVFrame(ctx, canvas.width, canvas.height, renderT, imagesRef.current, {
            ...optionsRef.current,
            ambientTime: isIdlePoster ? ambSec : undefined,
            suppressIntroTitle: isIdlePoster,
          });
        }
      }

      if (now - lastUiSyncRef.current > 70) {
        lastUiSyncRef.current = now;
        setUiTime((prev) => (Math.abs(prev - renderT) > 0.03 ? renderT : prev));
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [readyCount, fontsLoaded]);

  const scheduleHideHud = useCallback(
    (delayMs = 2200) => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      if (!anyDrawerOpen && !scrubbing) {
        hideTimerRef.current = window.setTimeout(() => {
          setHudVisible(false);
        }, delayMs);
      }
    },
    [anyDrawerOpen, scrubbing]
  );

  const wakeHud = useCallback(() => {
    if (immersive) return;
    setHudVisible(true);
    scheduleHideHud(playingRef.current ? 2100 : 3400);
  }, [immersive, scheduleHideHud]);

  const playMV = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (timeRef.current >= SONG_DURATION - 0.25) {
      timeRef.current = 0;
      audio.currentTime = 0;
      setUiTime(0);
    }
    setHasStarted(true);
    setEnded(false);
    setHudVisible(false);
    try {
      await audio.play();
      playingRef.current = true;
      lastAudioValRef.current = audio.currentTime;
      lastAudioPerfRef.current = performance.now();
      setIsPlaying(true);
    } catch {
      showToast('请再次点击画面以启动音频放映');
      setHudVisible(true);
    }
  }, [showToast]);

  const pauseMV = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) audio.pause();
    playingRef.current = false;
    setIsPlaying(false);
    if (!immersive) setHudVisible(true);
  }, [immersive]);

  const togglePlay = useCallback(() => {
    if (playingRef.current) pauseMV();
    else playMV();
  }, [pauseMV, playMV]);

  const seekTo = useCallback((sec: number) => {
    const clamped = Math.max(0, Math.min(SONG_DURATION, sec));
    timeRef.current = clamped;
    lastAudioValRef.current = clamped;
    lastAudioPerfRef.current = performance.now();
    if (audioRef.current) {
      try {
        audioRef.current.currentTime = clamped;
      } catch {
        // metadata pending
      }
    }
    setHasStarted(clamped > 0.01 || playingRef.current);
    setEnded(clamped >= SONG_DURATION - 0.05);
    setUiTime(clamped);
  }, []);

  // Support deep linking (#t=165) & scripted frame inspection
  useEffect(() => {
    const onHash = () => {
      const next = getInitialHashTime();
      if (Math.abs(next - timeRef.current) > 0.1) seekTo(next);
    };
    window.addEventListener('hashchange', onHash);
    const w = window as unknown as {
      __mvSeek?: (s: number) => void;
      __mvHud?: (v: boolean) => void;
    };
    w.__mvSeek = seekTo;
    w.__mvHud = (v: boolean) => setHudVisible(v);
    return () => {
      window.removeEventListener('hashchange', onHash);
      delete w.__mvSeek;
      delete w.__mvHud;
    };
  }, [seekTo]);

  const cycleSubtitleMode = useCallback(() => {
    setRenderOptions((prev) => {
      const order: SubtitleMode[] = ['bilingual', 'original', 'clean'];
      const next = order[(order.indexOf(prev.subtitleMode) + 1) % order.length];
      showToast(
        next === 'bilingual'
          ? '字幕：双语对照'
          : next === 'original'
            ? '字幕：仅三语原文'
            : '画面：纯净无字'
      );
      return { ...prev, subtitleMode: next };
    });
  }, [showToast]);

  const toggleFullscreen = useCallback(async () => {
    const el = rootRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const currentActIndex = useMemo(() => {
    for (let i = 0; i < SONG_ACTS.length; i++) {
      if (uiTime < SONG_ACTS[i].end || i === SONG_ACTS.length - 1) return i;
    }
    return 0;
  }, [uiTime]);
  const currentAct = SONG_ACTS[currentActIndex];

  const activeLyric = useMemo(() => {
    for (let i = 0; i < LYRIC_LINES.length; i++) {
      const ln = LYRIC_LINES[i];
      const nextS = i + 1 < LYRIC_LINES.length ? LYRIC_LINES[i + 1].start : SONG_DURATION;
      const hold = Math.min(ln.id === 1 ? 1.8 : ln.id >= 66 ? 2.8 : 0.6, Math.max(0.1, nextS - ln.end));
      if (uiTime >= ln.start - 0.14 && uiTime <= ln.end + hold) return ln;
    }
    return null;
  }, [uiTime]);

  const activeStoryboard = useMemo(
    () => (activeLyric ? getLineStoryboard(activeLyric.id) : null),
    [activeLyric]
  );

  const jumpAct = useCallback(
    (delta: number) => {
      const targetIdx = Math.max(0, Math.min(SONG_ACTS.length - 1, currentActIndex + delta));
      seekTo(SONG_ACTS[targetIdx].start + 0.02);
    },
    [currentActIndex, seekTo]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekTo(timeRef.current - 5);
        wakeHud();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekTo(timeRef.current + 5);
        wakeHud();
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted((v) => !v);
        wakeHud();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'h' || e.key === 'H') {
        setImmersive((v) => {
          const next = !v;
          if (next) setHudVisible(false);
          else setHudVisible(true);
          return next;
        });
      } else if (e.key === 'c' || e.key === 'C') {
        cycleSubtitleMode();
      } else if (e.key === 'l' || e.key === 'L') {
        setExportOpen(false);
        setSettingsOpen(false);
        setScriptOpen((v) => !v);
      } else if (e.key === 'e' || e.key === 'E') {
        setScriptOpen(false);
        setSettingsOpen(false);
        setExportOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setScriptOpen(false);
        setSettingsOpen(false);
        setImmersive(false);
      } else if (/^[0-9]$/.test(e.key)) {
        const idx = Number(e.key);
        if (idx < SONG_ACTS.length) {
          seekTo(SONG_ACTS[idx].start + 0.02);
          wakeHud();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, seekTo, wakeHud, toggleFullscreen, cycleSubtitleMode]);

  const isPosterMode = !hasStarted && !isPlaying && uiTime < 0.05;
  const allLoaded = readyCount >= SCENE_KEYS.length;
  const showFloatingHud = !isPosterMode && !immersive && (hudVisible || anyDrawerOpen || scrubbing);
  const pct = Math.max(0, Math.min(100, (uiTime / SONG_DURATION) * 100));

  const filamentColor =
    currentAct.speaker === 'marx'
      ? 'linear-gradient(90deg, #b8562b, #ffd58a)'
      : currentAct.speaker === 'dmitri'
        ? 'linear-gradient(90deg, #2169ab, #8de0ff)'
        : currentAct.speaker === 'duel'
          ? 'linear-gradient(90deg, #e6a54b, #ffffff, #7ad3f7)'
          : 'linear-gradient(90deg, #7ad3f7, #f5e6c4)';

  return (
    <div
      ref={rootRef}
      onMouseMove={wakeHud}
      onMouseLeave={() => {
        if (playingRef.current && !anyDrawerOpen && !scrubbing) setHudVisible(false);
      }}
      className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#030407] text-[#f2ece0] select-none"
    >
      {/* FULL-BLEED 16:9 LIVING CINEMA STAGE (zero player border chrome!) */}
      <main className="relative flex h-full w-full flex-col items-center justify-center">
        <div
          ref={stageWrapRef}
          className="relative aspect-video w-full overflow-hidden bg-[#030407]"
          style={{
            maxHeight: '100dvh',
            width: 'min(100vw, calc(100dvh * 16 / 9))',
          }}
        >
          <canvas
            ref={canvasRef}
            onClick={() => {
              if (isPosterMode || ended) return;
              togglePlay();
              wakeHud();
            }}
            className={`block h-full w-full ${!isPosterMode ? 'cursor-pointer' : ''}`}
          />

          {/* ── A24 / FILM-FESTIVAL OPENING TITLE CARD (live fog & gaslamp behind!) ── */}
          {isPosterMode && (
            <div className="absolute inset-0 z-20 flex flex-col justify-center sm:justify-between p-4 sm:p-8 lg:p-10 bg-[radial-gradient(ellipse_75%_65%_at_50%_50%,rgba(3,5,10,0.42)_0%,rgba(3,5,10,0.22)_50%,rgba(2,3,7,0.72)_100%)]">
              {/* Whisper-thin corner festival slate (desktop/tablet inside letterbox; mobile rendered below!) */}
              <div className="hidden sm:flex items-center justify-between gap-3 text-[11px] font-mono-draft tracking-[0.22em] text-white/60">
                <span className="uppercase">LONDON · ST. PETERSBURG · 04:13</span>
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => setScriptOpen(true)}
                    className="font-serif-zh text-[12px] tracking-[0.14em] text-white/68 transition-colors hover:text-[#7ad3f7] cursor-pointer"
                  >
                    分镜词谱
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportOpen(true)}
                    disabled={!allLoaded}
                    className="font-serif-zh text-[12px] tracking-[0.14em] text-[#f0cfa0] transition-colors hover:text-[#ffe4b5] cursor-pointer disabled:opacity-40"
                  >
                    导出视频
                  </button>
                </div>
              </div>

              {/* Center monumental title & single sculptural play medallion */}
              <div className="flex flex-col items-center text-center">
                <div className="hidden sm:block font-mono-draft text-[11px] uppercase tracking-[0.34em] text-[#7ad3f7]/88">
                  A KINETIC TYPOGRAPHY FILM · DE / RU / EN
                </div>

                <h1 className="sm:mt-3 font-serif-zh text-[clamp(2.2rem,6.8vw,5.8rem)] font-bold leading-none tracking-[0.38em] text-[#f7f1e7] pl-[0.38em] drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)]">
                  {SONG_TITLE_ZH}
                </h1>

                <div
                  aria-hidden="true"
                  className="my-2 sm:my-4 h-px w-[min(360px,62%)]"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent, #e6a54b 24%, #f7fbff 50%, #7ad3f7 76%, transparent)',
                  }}
                />

                <div className="font-serif-display text-[clamp(0.8rem,1.65vw,1.3rem)] tracking-[0.36em] text-[#e0eaf4] pl-[0.36em]">
                  {SONG_TITLE_EN}
                </div>

                <p className="mt-1.5 hidden md:block font-serif-display text-[16px] italic text-white/70">
                  „{SONG_SUBTITLE_DE}.“
                </p>

                <button
                  type="button"
                  onClick={playMV}
                  disabled={!allLoaded}
                  className="group hidden sm:flex mt-8 items-center gap-3.5 border border-[#f4ece0]/65 bg-[#04060b]/55 px-8 py-3.5 backdrop-blur-md transition-all duration-300 hover:border-[#ffd58a] hover:bg-[#0c1018]/80 cursor-pointer disabled:opacity-50"
                >
                  <Play className="h-4 w-4 fill-[#ffd58a] text-[#ffd58a] transition-transform duration-300 group-hover:scale-110" />
                  <span className="font-serif-zh text-[15px] font-bold tracking-[0.24em] text-[#fbf6ee] pl-[0.1em]">
                    {allLoaded ? '开 始 放 映' : `装 载 画 幅 ${readyCount}/10`}
                  </span>
                </button>
              </div>

              {/* Minimal bottom cast credit line (desktop/tablet) */}
              <div className="hidden sm:flex items-center justify-center gap-8 font-serif-display text-[13px] tracking-[0.18em] text-white/48">
                <span className="text-[#e6a54b]/80">MARX · DE</span>
                <span className="text-white/20">×</span>
                <span className="text-[#7ad3f7]/80">DMITRI · RU</span>
                <span className="text-white/20">·</span>
                <span className="text-[#ebd092]/75">CHOIR · EN</span>
              </div>
            </div>
          )}

          {/* ── END CREDITS REPLAY OVERLAY ── */}
          {ended && !isPlaying && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/58 backdrop-blur-[2px] px-4 text-center">
              <div className="font-mono-draft text-[11px] tracking-[0.32em] text-[#ebd092]">
                FIN · Q. E. D.
              </div>
              <div className="mt-2 font-serif-zh text-3xl sm:text-5xl font-bold tracking-[0.34em] text-[#f6f0e6] pl-[0.34em]">
                {SONG_TITLE_ZH}
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    seekTo(0);
                    playMV();
                  }}
                  className="flex items-center gap-2 border border-white/60 bg-black/60 px-6 py-2.5 font-serif-zh text-[14px] font-bold tracking-[0.14em] text-white hover:border-[#ffd58a] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 text-[#e6a54b]" />
                  重新放映
                </button>
                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  className="flex items-center gap-2 border border-[#7ad3f7]/70 bg-[#071828]/80 px-6 py-2.5 font-serif-zh text-[14px] font-bold tracking-[0.14em] text-[#e8f7ff] hover:border-[#7ad3f7] cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[#7ad3f7]" />
                  导出 MP4 / WebM
                </button>
              </div>
            </div>
          )}

          {/* Subtle toast feedback */}
          {toastMsg && (
            <div className="pointer-events-none absolute top-4 left-1/2 z-30 -translate-x-1/2 border border-white/18 bg-[#05080f]/88 px-4 py-1.5 font-serif-zh text-[12px] tracking-wider text-[#f5f0e6] backdrop-blur-md whitespace-nowrap">
              {toastMsg}
            </div>
          )}
        </div>

        {/* ── PORTRAIT MOBILE POSTER ACTIONS (clean breathing room outside 16:9 frame!) ── */}
        {isPosterMode && (
          <div className="mt-7 flex flex-col items-center gap-4 px-6 text-center sm:hidden">
            <p className="font-serif-display text-[14px] italic text-white/65">
              „{SONG_SUBTITLE_DE}.“
            </p>
            <button
              type="button"
              onClick={playMV}
              disabled={!allLoaded}
              className="flex items-center gap-3 border border-[#f4ece0]/70 bg-[#080c14] px-7 py-3 font-serif-zh text-[15px] font-bold tracking-[0.22em] text-[#fbf6ee] cursor-pointer disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-[#ffd58a] text-[#ffd58a]" />
              <span>{allLoaded ? '开 始 放 映' : `装载 ${readyCount}/10`}</span>
            </button>
            <div className="mt-1 flex items-center gap-6 font-serif-zh text-[13px] tracking-[0.12em]">
              <button
                type="button"
                onClick={() => setScriptOpen(true)}
                className="text-white/70 hover:text-[#7ad3f7] cursor-pointer"
              >
                分镜词谱
              </button>
              <span className="text-white/20">·</span>
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                disabled={!allLoaded}
                className="text-[#f0cfa0] hover:text-[#ffe4b5] cursor-pointer disabled:opacity-40"
              >
                导出视频
              </button>
            </div>
            <div className="mt-2 font-mono-draft text-[12px] tracking-[0.18em] text-white/45">
              <span className="text-[#e6a54b]/80">MARX · DE</span> ×{' '}
              <span className="text-[#7ad3f7]/80">DMITRI · RU</span> · 04:13
            </div>
          </div>
        )}

        {/* ── PORTRAIT MOBILE READABLE BILINGUAL PLATE (< 640px only, ensures >= 14px readability!) ── */}
        {!isPosterMode && !immersive && renderOptions.subtitleMode !== 'clean' && (
          <div
            onClick={wakeHud}
            className="mt-5 w-full px-5 sm:hidden text-center min-h-[84px] flex flex-col items-center justify-center"
          >
            {activeLyric ? (
              <>
                <p
                  className={`font-serif-display text-[17px] font-bold leading-snug ${
                    activeLyric.speaker === 'marx'
                      ? 'text-[#ffdf9e]'
                      : activeLyric.speaker === 'dmitri'
                        ? 'text-[#dcf3ff]'
                        : 'text-white'
                  }`}
                >
                  {activeLyric.text}
                </p>
                {renderOptions.subtitleMode === 'bilingual' && (
                  <p className="mt-1.5 font-serif-zh text-[14px] leading-relaxed text-white/78">
                    {activeLyric.zh}
                  </p>
                )}
              </>
            ) : (
              <p className="font-serif-display text-[14px] italic text-white/45">
                {uiTime < 9
                  ? '序幕 · 雾起伦敦'
                  : uiTime < 31.8
                    ? '定音鼓序奏 · 门前蓝书'
                    : uiTime >= 231.5
                      ? '尾声 · 雾笛渐隐'
                      : '…'}
              </p>
            )}
          </div>
        )}

        {/* Portrait mobile subtle bottom touch actions when resting */}
        {!isPosterMode && !immersive && !showFloatingHud && (
          <div className="fixed bottom-4 left-0 right-0 z-20 flex justify-center sm:hidden pointer-events-none">
            <button
              type="button"
              onClick={wakeHud}
              className="pointer-events-auto border border-white/15 bg-[#060910]/70 px-4 py-1.5 font-mono-draft text-[12px] text-white/65 backdrop-blur-md cursor-pointer"
            >
              {currentAct.roman} · {currentAct.label} · {formatTimecode(uiTime)}
            </button>
          </div>
        )}
      </main>

      {/* ── WHISPER-THIN 2px ALWAYS-ON DUAL-POLARITY PROGRESS FILAMENT (when HUD hidden) ── */}
      {!isPosterMode && !immersive && (
        <div
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
            seekTo(frac * SONG_DURATION);
            wakeHud();
          }}
          title="点击跳转进度"
          className={`fixed bottom-0 left-0 right-0 z-30 h-2.5 flex items-end cursor-pointer transition-opacity duration-300 ${
            showFloatingHud ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="relative h-[2px] w-full bg-white/10">
            <div
              className="h-full transition-[width] duration-75"
              style={{ width: `${pct}%`, background: filamentColor }}
            />
          </div>
        </div>
      )}

      {/* ── FLOATING TOP-EDGE GHOST BAR (auto-hides during pure cinema viewing!) ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-2 bg-gradient-to-b from-[#03050a]/88 via-[#03050a]/55 to-transparent px-4 py-3.5 sm:px-6 ${
          isPosterMode ? 'hidden' : 'transition-all duration-300'
        } ${
          showFloatingHud
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => {
              pauseMV();
              seekTo(0);
              setHasStarted(false);
              setHudVisible(false);
            }}
            className="flex shrink-0 items-center gap-2 text-left cursor-pointer group"
            title="回到开场片头"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L2 12L12 22V2Z" fill="#e6a54b" fillOpacity="0.25" stroke="#e6a54b" strokeWidth="1.25" />
              <path d="M12 2L22 12L12 22V2Z" fill="#7ad3f7" fillOpacity="0.25" stroke="#7ad3f7" strokeWidth="1.25" />
              <line x1="12" y1="1" x2="12" y2="23" stroke="#f7fbff" strokeWidth="1.2" />
            </svg>
            <span className="font-serif-zh text-[15px] font-bold tracking-[0.2em] text-[#f6f0e6] group-hover:text-white">
              {SONG_TITLE_ZH}
            </span>
          </button>

          <span className="hidden sm:inline-block h-3.5 w-px bg-white/18" />

          <div className="hidden sm:flex min-w-0 items-center gap-2 text-[12px] text-white/75">
            <span className="font-mono-draft text-[11px] tracking-wider uppercase text-white/55">
              ACT {currentAct.roman}
            </span>
            <span className="font-serif-zh font-bold text-[#f4ede2] truncate">
              {currentAct.label}
            </span>
            {activeStoryboard && (
              <span className="hidden lg:inline border border-white/15 bg-black/40 px-1.5 py-0.5 font-serif-zh text-[11px] text-[#ebd092]/90">
                {LAYOUT_LABELS[activeStoryboard.layout]}
              </span>
            )}
          </div>
        </div>

        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2" aria-label="放映工具">
          <button
            type="button"
            onClick={() => {
              setExportOpen(false);
              setSettingsOpen(false);
              setScriptOpen(true);
            }}
            className="flex h-8 items-center gap-1.5 border border-white/16 bg-[#060910]/70 px-2.5 text-[12px] text-white/85 backdrop-blur-md transition-colors hover:border-white/45 hover:text-white cursor-pointer"
            title="分镜与三语词谱 (L)"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#7ad3f7]" />
            <span className="font-serif-zh">词谱</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setExportOpen(false);
              setScriptOpen(false);
              setSettingsOpen(true);
            }}
            className="flex h-8 items-center gap-1.5 border border-white/16 bg-[#060910]/70 px-2 sm:px-2.5 text-[12px] text-white/85 backdrop-blur-md transition-colors hover:border-white/45 hover:text-white cursor-pointer"
            title="画面设定"
            aria-label="画面设定"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden md:inline font-serif-zh">设定</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setScriptOpen(false);
              setSettingsOpen(false);
              setExportOpen(true);
            }}
            className="flex h-8 items-center gap-1.5 border border-[#e6a54b]/75 bg-[#120e09]/80 px-2.5 sm:px-3 text-[12px] font-bold text-[#fff4df] backdrop-blur-md transition-all hover:border-[#ffd58a] hover:bg-[#1e150a]/90 cursor-pointer"
            title="直接导出 MP4 / WebM 视频 (E)"
          >
            <Download className="h-3.5 w-3.5 text-[#e6a54b]" />
            <span className="font-serif-zh">导出<span className="hidden sm:inline">视频</span></span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="hidden sm:flex h-8 w-8 items-center justify-center border border-white/16 bg-[#060910]/70 text-white/75 backdrop-blur-md transition-colors hover:border-white/45 hover:text-white cursor-pointer"
            title={isFullscreen ? '退出全屏 (F)' : '全屏放映 (F)'}
            aria-label={isFullscreen ? '退出全屏' : '全屏放映'}
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </nav>
      </header>

      {/* ── FLOATING BOTTOM GLASS DOCK (wakes on mouse move / tap, vanishes cleanly!) ── */}
      <footer
        className={`fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-[#03050a]/95 via-[#03050a]/78 to-transparent px-3 pt-6 pb-3 sm:px-6 sm:pb-4 ${
          isPosterMode ? 'hidden' : 'transition-all duration-300'
        } ${
          showFloatingHud
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <div className="mx-auto max-w-[1360px]">
          <TimelineScrubber
            currentTime={uiTime}
            onSeek={seekTo}
            onScrubStart={() => setScrubbing(true)}
            onScrubEnd={() => {
              setScrubbing(false);
              scheduleHideHud(2400);
            }}
          />

          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={togglePlay}
                disabled={!allLoaded}
                aria-label={isPlaying ? '暂停' : '播放'}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center border border-white/30 bg-black/55 text-white backdrop-blur-md transition-colors hover:border-[#e6a54b] hover:text-[#ffd58a] cursor-pointer disabled:opacity-40"
              >
                {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={() => jumpAct(-1)}
                aria-label="上一乐章"
                title="上一乐章"
                className="flex h-8 w-8 items-center justify-center border border-white/14 bg-black/40 text-white/75 transition-colors hover:border-white/40 hover:text-white cursor-pointer"
              >
                <SkipBack className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => jumpAct(1)}
                aria-label="下一乐章"
                title="下一乐章"
                className="flex h-8 w-8 items-center justify-center border border-white/14 bg-black/40 text-white/75 transition-colors hover:border-white/40 hover:text-white cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-1.5 pl-1">
                <button
                  type="button"
                  onClick={() => setMuted((v) => !v)}
                  aria-label={muted ? '取消静音' : '静音'}
                  className="flex h-8 w-8 items-center justify-center text-white/75 hover:text-white cursor-pointer"
                >
                  {muted || volume === 0 ? <VolumeX className="h-4 w-4 text-[#c83c2f]" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={muted ? 0 : volume}
                  aria-label="音量"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setVolume(v);
                    if (v > 0 && muted) setMuted(false);
                  }}
                  className="hidden md:block w-20 accent-[#7ad3f7] cursor-pointer"
                />
              </div>

              <div className="ml-1 font-mono-draft text-[12px] tracking-wider text-white/88 whitespace-nowrap">
                <span>{formatTimecode(uiTime, true)}</span>
                <span className="mx-1 text-white/30">/</span>
                <span className="text-white/52">{formatTimecode(SONG_DURATION)}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cycleSubtitleMode}
                title="切换字幕模式 (C)"
                className="flex h-8 items-center gap-1.5 border border-white/16 bg-black/45 px-2.5 text-[12px] text-white/84 backdrop-blur-md transition-colors hover:border-[#7ad3f7]/65 hover:text-white cursor-pointer"
              >
                <Subtitles className="h-3.5 w-3.5 text-[#7ad3f7]" />
                <span className="font-serif-zh">
                  {renderOptions.subtitleMode === 'bilingual'
                    ? '双语'
                    : renderOptions.subtitleMode === 'original'
                      ? '原文'
                      : '无字'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  exportSnapshotPng(timeRef.current, imagesRef.current, renderOptions);
                  showToast('已保存当前帧 1080p PNG 剧照');
                }}
                title="保存当前帧 1080p 剧照 (.png)"
                aria-label="保存当前帧剧照"
                className="hidden sm:flex h-8 items-center gap-1.5 border border-white/16 bg-black/45 px-2.5 text-[12px] text-white/84 backdrop-blur-md transition-colors hover:border-[#e6a54b]/65 hover:text-white cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5 text-[#e6a54b]" />
                <span className="hidden lg:inline font-serif-zh">剧照</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setImmersive(true);
                  setHudVisible(false);
                }}
                title="锁定纯净无界面放映 (H)"
                aria-label="纯净放映"
                className="hidden sm:flex h-8 items-center gap-1.5 border border-white/16 bg-black/45 px-2.5 text-[12px] text-white/75 backdrop-blur-md transition-colors hover:border-white/45 hover:text-white cursor-pointer"
              >
                <EyeOff className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Discreet exit pill ONLY when locked in pure immersive mode */}
      {immersive && (
        <button
          type="button"
          onClick={() => {
            setImmersive(false);
            setHudVisible(true);
          }}
          title="恢复悬浮控件 (H)"
          aria-label="退出沉浸放映"
          className="fixed right-3 top-3 z-40 flex h-8 items-center gap-1.5 border border-white/18 bg-[#04060b]/55 px-2.5 font-mono-draft text-[11px] tracking-wider text-white/55 backdrop-blur-sm transition-colors hover:border-[#ebd092]/70 hover:text-white cursor-pointer"
        >
          <EyeOff className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">EXIT · H</span>
        </button>
      )}

      {/* SLIDE-OVER DRAWERS */}
      <ScriptDrawer
        open={scriptOpen}
        onClose={() => setScriptOpen(false)}
        currentTime={uiTime}
        onSeek={(sec) => {
          seekTo(sec);
        }}
      />

      <ExportDrawer
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        currentTime={uiTime}
        images={imagesRef.current}
        renderOptions={renderOptions}
        onPausePlayback={pauseMV}
      />

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        options={renderOptions}
        onChangeOptions={setRenderOptions}
        playbackRate={playbackRate}
        onChangePlaybackRate={setPlaybackRate}
        immersive={immersive}
        onChangeImmersive={(v) => {
          setImmersive(v);
          if (v) setHudVisible(false);
        }}
      />
    </div>
  );
}

export default App;

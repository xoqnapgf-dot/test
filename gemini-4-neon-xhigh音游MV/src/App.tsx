import { useCallback, useEffect, useRef, useState } from 'react';
import { ActDrawer } from './components/ActDrawer';
import { ExportModal } from './components/ExportModal';
import {
  AspectIcon,
  CameraSnapIcon,
  ChaptersIcon,
  ExportVideoIcon,
  FullscreenIcon,
  NextActIcon,
  PauseIcon,
  PlayIcon,
  PrevActIcon,
  ReplayIcon,
  VolumeIcon,
} from './components/Icons';
import { TimelineScrubber } from './components/TimelineScrubber';
import { ACTS, SONG_META, getActAt } from './data/songData';
import { MVImageAssets, loadMVImages } from './engine/assets';
import { formatTime } from './engine/easings';
import { LiveAudioBoost, renderMVFrame } from './engine/mvRenderer';
import { exportStillFramePNG } from './engine/videoExporter';
import { injectEmbeddedFonts } from './styles/embeddedFonts';

declare global {
  interface Window {
    __MV_DEBUG__?: {
      seek: (sec: number) => void;
      dismissEntry: () => void;
      setPortrait: (v: boolean) => void;
      setHud: (v: boolean) => void;
      openExport: (v: boolean) => void;
      openDrawer: (v: boolean) => void;
      getState: () => {
        time: number;
        act: string;
        fontsReady: boolean;
        imagesLoaded: number;
        playing: boolean;
      };
    };
  }
}

export function App() {
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Smooth clock & WebAudio boost refs
  const playingRef = useRef(false);
  const currentTimeRef = useRef(0);
  const lastSyncPerfRef = useRef(0);
  const lastAudioTRef = useRef(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioConnectedRef = useRef(false);
  const hideHudTimerRef = useRef<number | null>(null);

  const [assets, setAssets] = useState<MVImageAssets>({
    heroBright: null,
    overdrivePrism: null,
    verse2Candy: null,
    bridgeDark: null,
    finaleSky: null,
    judgeDance: null,
    perfectRing: null,
    thousandNotes: null,
    powerOff: null,
    retryPixel: null,
    loadedCount: 0,
    totalCount: 10,
  });
  const assetsRef = useRef<MVImageAssets>(assets);
  assetsRef.current = assets;

  const [fontsReady, setFontsReady] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [uiTime, setUiTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [showChinese, setShowChinese] = useState(true);
  const [showTelemetry, setShowTelemetry] = useState(true);
  const [frameMode, setFrameMode] = useState<'16:9' | '2.39:1' | '9:16'>('16:9');
  const portraitMode = frameMode === '9:16';
  const cinemaScope = frameMode === '2.39:1';
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [hudVisible, setHudVisible] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const optsRef = useRef({ showChinese, showTelemetry, reducedMotion, cinemaScope });
  optsRef.current = { showChinese, showTelemetry, reducedMotion, cinemaScope };

  const hasStartedRef = useRef(hasStarted);
  hasStartedRef.current = hasStarted;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2400);
  }, []);

  // Boot embedded custom fonts + load all 5 bespoke artworks
  useEffect(() => {
    injectEmbeddedFonts().then(() => setFontsReady(true));
    loadMVImages((next) => setAssets(next));
  }, []);

  // Parse optional ?t=xx URL parameter for instant preview/seek
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tParam = params.get('t');
    if (tParam !== null) {
      const val = parseFloat(tParam);
      if (!Number.isNaN(val) && val >= 0 && val <= SONG_META.duration) {
        currentTimeRef.current = val;
        setUiTime(val);
        setHasStarted(true);
      }
    }
  }, []);

  // Safely connect WebAudio Analyser only on http/https (gracefully skip on file:// to avoid CORS silence)
  const ensureAudioAnalyser = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audioConnectedRef.current) return;
    if (window.location.protocol === 'file:') {
      audioConnectedRef.current = true;
      return;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      const src = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      freqDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      audioConnectedRef.current = true;
    } catch {
      audioConnectedRef.current = true;
    }
  }, []);

  const wakeHud = useCallback(() => {
    setHudVisible(true);
    if (hideHudTimerRef.current) window.clearTimeout(hideHudTimerRef.current);
    if (playingRef.current) {
      hideHudTimerRef.current = window.setTimeout(() => {
        setHudVisible(false);
      }, 2800);
    }
  }, []);

  const seekTo = useCallback((sec: number, autoPlay?: boolean) => {
    const clamped = Math.max(0, Math.min(SONG_META.duration, sec));
    currentTimeRef.current = clamped;
    lastAudioTRef.current = clamped;
    lastSyncPerfRef.current = performance.now();
    setUiTime(clamped);
    setIsEnded(false);
    setHasStarted(true);

    const audio = audioRef.current;
    if (audio) {
      try {
        audio.currentTime = clamped;
      } catch {
        // metadata not ready yet; will sync on play
      }
      if (autoPlay) {
        ensureAudioAnalyser();
        if (audioCtxRef.current?.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
        audio.play().then(() => {
          playingRef.current = true;
          setIsPlaying(true);
          wakeHud();
        }).catch(() => {});
      }
    }
  }, [ensureAudioAnalyser, wakeHud]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playingRef.current) {
      audio.pause();
      playingRef.current = false;
      setIsPlaying(false);
      setHudVisible(true);
      if (hideHudTimerRef.current) window.clearTimeout(hideHudTimerRef.current);
    } else {
      setHasStarted(true);
      if (isEnded || currentTimeRef.current >= SONG_META.duration - 0.5) {
        currentTimeRef.current = 0;
        audio.currentTime = 0;
        setIsEnded(false);
      } else if (Math.abs(audio.currentTime - currentTimeRef.current) > 0.25) {
        audio.currentTime = currentTimeRef.current;
      }
      ensureAudioAnalyser();
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      audio.play().then(() => {
        playingRef.current = true;
        lastAudioTRef.current = audio.currentTime;
        lastSyncPerfRef.current = performance.now();
        setIsPlaying(true);
        wakeHud();
      }).catch(() => {
        showToast('请点击画面任意处以启动音频播放');
      });
    }
  }, [ensureAudioAnalyser, isEnded, showToast, wakeHud]);

  const jumpAct = useCallback((delta: number) => {
    const curAct = getActAt(currentTimeRef.current);
    const nextIdx = Math.max(0, Math.min(ACTS.length - 1, curAct.index - 1 + delta));
    seekTo(ACTS[nextIdx].start, playingRef.current);
    showToast(`${ACTS[nextIdx].code} · ${ACTS[nextIdx].name}`);
  }, [seekTo, showToast]);

  const toggleFullscreen = useCallback(() => {
    const el = stageContainerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Sync volume & mute to audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;
    audio.volume = volume;
  }, [muted, volume]);

  // Pause main playback when Export Studio opens so audio doesn't collide
  useEffect(() => {
    if (exportOpen && playingRef.current) {
      audioRef.current?.pause();
      playingRef.current = false;
      setIsPlaying(false);
    }
  }, [exportOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (exportOpen) {
        if (e.key === 'Escape') setExportOpen(false);
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (e.shiftKey) jumpAct(1);
        else seekTo(currentTimeRef.current + 5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.shiftKey) jumpAct(-1);
        else seekTo(currentTimeRef.current - 5);
      } else if (e.key.toLowerCase() === 'm') {
        setDrawerOpen((v) => !v);
      } else if (e.key.toLowerCase() === 'c') {
        setShowChinese((v) => {
          showToast(!v ? '已开启中文同步译注' : '已隐藏中文译注');
          return !v;
        });
      } else if (e.key.toLowerCase() === 'e') {
        setExportOpen(true);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === 's') {
        exportStillFramePNG(
          currentTimeRef.current,
          portraitMode ? '9:16-1080' : '16:9-1080',
          assetsRef.current,
          optsRef.current
        );
        showToast('已保存当前帧 1080p 无损 PNG 剧照');
      } else if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exportOpen, jumpAct, portraitMode, seekTo, showToast, toggleFullscreen, togglePlay]);

  // Expose debug handle for automated QA verification across all acts & viewports
  useEffect(() => {
    window.__MV_DEBUG__ = {
      seek: (sec: number) => {
        currentTimeRef.current = sec;
        setUiTime(sec);
        setHasStarted(true);
        setIsEnded(false);
        if (audioRef.current) {
          try {
            audioRef.current.currentTime = sec;
          } catch {
            // ignore
          }
        }
      },
      dismissEntry: () => setHasStarted(true),
      setPortrait: (v: boolean) => setFrameMode(v ? '9:16' : '16:9'),
      setHud: (v: boolean) => setHudVisible(v),
      openExport: (v: boolean) => setExportOpen(v),
      openDrawer: (v: boolean) => setDrawerOpen(v),
      getState: () => ({
        time: currentTimeRef.current,
        act: getActAt(currentTimeRef.current).code,
        fontsReady,
        imagesLoaded: assetsRef.current.loadedCount,
        playing: playingRef.current,
      }),
    };
    return () => {
      delete window.__MV_DEBUG__;
    };
  }, [fontsReady]);

  // =========================================================================
  // MAIN 60FPS REALTIME CANVAS RENDERING LOOP
  // =========================================================================
  useEffect(() => {
    let rafId = 0;
    let lastUiSync = 0;

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(320, Math.round(rect.width * dpr));
      const targetH = Math.max(200, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    const tick = (now: number) => {
      resizeCanvas();
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const audio = audioRef.current;

      // Determine smooth frame-exact time
      let renderT = currentTimeRef.current;
      if (playingRef.current && audio && !audio.paused) {
        const at = audio.currentTime;
        if (Math.abs(at - lastAudioTRef.current) > 0.001) {
          lastAudioTRef.current = at;
          lastSyncPerfRef.current = now;
        }
        const interp = lastAudioTRef.current + Math.min(0.05, (now - lastSyncPerfRef.current) / 1000);
        renderT = Math.min(SONG_META.duration, Math.max(0, interp));
        currentTimeRef.current = renderT;
      } else if (!hasStartedRef.current) {
        // Radiant living idle showcase orbiting the opening Title Sequence world!
        renderT = 13.4 + ((now / 1000) % 9.2);
      }

      // Optional live WebAudio FFT boost
      let liveBoost: LiveAudioBoost | undefined;
      if (playingRef.current && analyserRef.current && freqDataRef.current) {
        analyserRef.current.getByteFrequencyData(freqDataRef.current);
        const arr = freqDataRef.current;
        let b = 0;
        let m = 0;
        let hi = 0;
        for (let i = 0; i < 8; i++) b += arr[i];
        for (let i = 8; i < 36; i++) m += arr[i];
        for (let i = 36; i < 84; i++) hi += arr[i];
        liveBoost = {
          bass: b / (8 * 255),
          mid: m / (28 * 255),
          high: hi / (48 * 255),
        };
      }

      if (canvas && ctx) {
        renderMVFrame(
          ctx,
          canvas.width,
          canvas.height,
          renderT,
          assetsRef.current,
          {
            ...optsRef.current,
            isIdlePreview: !hasStartedRef.current,
          },
          liveBoost
        );
      }

      if (now - lastUiSync > 70 && hasStartedRef.current) {
        lastUiSync = now;
        setUiTime(currentTimeRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('resize', resizeCanvas);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  const currentAct = getActAt(uiTime);

  return (
    <div
      ref={stageContainerRef}
      onMouseMove={wakeHud}
      onTouchStart={wakeHud}
      className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-[#050814] select-none"
    >
      {/* Hidden native relative-path audio track (100% file:// compatible!) */}
      <audio
        ref={audioRef}
        src={SONG_META.audioSrc}
        preload="auto"
        onEnded={() => {
          playingRef.current = false;
          setIsPlaying(false);
          setIsEnded(true);
          setHudVisible(true);
        }}
      />

      {/* Main Theater Viewport Canvas */}
      <div
        className={`relative flex items-center justify-center overflow-hidden transition-all duration-300 ${
          portraitMode
            ? 'h-[94vh] aspect-[9/16] max-w-[96vw] border border-[#00D8FF]/35 shadow-[0_0_80px_rgba(0,216,255,0.2)]'
            : 'h-full w-full'
        }`}
      >
        <canvas
          ref={canvasRef}
          onClick={() => {
            if (hasStarted && !drawerOpen && !exportOpen) {
              togglePlay();
            }
          }}
          className="block h-full w-full cursor-pointer"
        />

        {/* ============================================================
            ENTRY PREMIERE CURTAIN (Editorial Japanese MV Launch Screen)
           ============================================================ */}
        {!hasStarted && (
          <div className="absolute inset-0 z-30 flex items-end sm:items-center bg-gradient-to-r from-[#060A18]/88 via-[#060A18]/52 to-transparent p-5 sm:p-10 md:p-14">
            <div className="max-w-[560px] space-y-4 sm:space-y-5">
              {/* Crisp telemetry badge */}
              <div className="inline-flex items-center gap-2.5 border border-[#00D8FF]/45 bg-[#060A18]/85 px-3 py-1.5 backdrop-blur-sm">
                <span className="h-2 w-2 shrink-0 bg-[#D9FF00]" />
                <span className="font-mono text-xs font-extrabold tracking-[0.15em] text-[#00E5FF]">
                  REALTIME MV // 189.1 BPM · 12 ACTS · 5-STEM MIDI
                </span>
              </div>

              {/* Bold Vocaloid Title */}
              <div>
                <h1 className="font-impact text-4xl sm:text-6xl md:text-[68px] leading-[1.06] tracking-tight text-white [text-shadow:4px_4px_0_#FF1F7A]">
                  光速アンコール
                </h1>
                <div className="mt-2 font-display text-sm sm:text-base font-black tracking-[0.22em] text-[#00E5FF]">
                  LIGHT-SPEED ENCORE
                </div>
              </div>

              {/* Poetic hook rooted in song content */}
              <p className="max-w-[460px] font-zh text-sm sm:text-[15px] leading-relaxed text-white/85">
                屏幕彼端架起的指尖、如雨落下的千枚光之音符，以及即使电源熄灭也绝不会忘记的掌心余温——专为本曲打造的一镜到底实时动态歌词 MV，支持浏览器原生高清直出成片。
              </p>

              {/* Primary Launch CTA */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => seekTo(0, true)}
                  className="clip-prism flex items-center gap-2.5 bg-gradient-to-r from-[#00D8FF] to-[#FF1F7A] px-7 py-3.5 font-zh text-sm sm:text-base font-black text-white shadow-[0_10px_34px_rgba(0,216,255,0.38)] transition hover:brightness-110 active:scale-[0.98] cursor-pointer"
                >
                  <PlayIcon size={18} />
                  <span>播放完整 MV（3:23）</span>
                </button>

                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  className="clip-prism flex items-center gap-2 border border-white/30 bg-[#080E20]/85 px-5 py-3.5 font-zh text-sm font-bold text-white transition hover:border-[#D9FF00] hover:text-[#D9FF00] cursor-pointer"
                >
                  <ExportVideoIcon size={16} />
                  <span>直接导出视频</span>
                </button>
              </div>

              {/* Quick Jump Highlight Bookmarks */}
              <div className="flex flex-wrap items-center gap-2 pt-1 font-zh text-xs">
                <span className="font-zh text-xs font-bold text-white/65">直达高光幕：</span>
                {[
                  { label: '0:57 副歌光速爆发', t: 55.2 },
                  { label: '1:20 电吉他过载独奏', t: 80.5 },
                  { label: '2:16 Bridge 指尖余温', t: 136.0 },
                  { label: '2:45 终极升调安可', t: 164.5 },
                ].map((bm) => (
                  <button
                    key={bm.t}
                    type="button"
                    onClick={() => seekTo(bm.t, true)}
                    className="border border-white/20 bg-[#080E20]/75 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm transition hover:border-[#00D8FF] hover:bg-[#00D8FF]/25 hover:text-white cursor-pointer"
                  >
                    {bm.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            END-OF-SONG ENCORE OVERLAY
           ============================================================ */}
        {isEnded && hasStarted && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#050814]/60 p-6 backdrop-blur-[2px]">
            <div className="clip-notch max-w-[440px] w-full border border-[#00D8FF]/45 bg-[#080E20]/94 p-7 text-center shadow-2xl">
              <div className="font-mono text-xs font-extrabold tracking-[0.24em] text-[#FFB800]">
                ALL PERFECT // FULL COMBO 1000
              </div>
              <h2 className="mt-2 font-impact text-3xl sm:text-4xl text-white">
                光速アンコール
              </h2>
              <p className="mt-2 font-zh text-sm text-white/75">
                最後のひとつまで、きみのそばに。
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => seekTo(0, true)}
                  className="clip-prism flex items-center gap-2 bg-[#00D8FF] px-6 py-2.5 font-zh text-sm font-black text-[#050814] transition hover:brightness-110 cursor-pointer"
                >
                  <ReplayIcon size={16} />
                  <span>再次安可 ENCORE</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExportOpen(true)}
                  className="clip-prism flex items-center gap-2 border border-[#FF1F7A] bg-[#FF1F7A]/20 px-5 py-2.5 font-zh text-sm font-bold text-white transition hover:bg-[#FF1F7A] cursor-pointer"
                >
                  <ExportVideoIcon size={16} />
                  <span>导出高清视频</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================
          TOAST NOTIFICATION PILL
         ============================================================ */}
      {toastMsg && (
        <div className="pointer-events-none fixed top-5 left-1/2 z-50 -translate-x-1/2 border border-[#00D8FF]/60 bg-[#060B18]/92 px-4 py-1.5 font-zh text-xs font-bold text-white shadow-lg">
          {toastMsg}
        </div>
      )}

      {/* Whisper-thin 2.5px cinema edge hairline when Director Strip is hidden */}
      {hasStarted && !hudVisible && !drawerOpen && !exportOpen && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-[3px] bg-white/10">
          <div
            className="h-full transition-[width] duration-100"
            style={{
              width: `${Math.min(100, (uiTime / SONG_META.duration) * 100).toFixed(2)}%`,
              background: `linear-gradient(90deg, ${currentAct.accent}, ${currentAct.secondary})`,
            }}
          />
        </div>
      )}

      {/* ============================================================
          AUTO-HIDING THEATER DIRECTOR STRIP (Minimal, Cinema-First)
         ============================================================ */}
      {hasStarted && (
        <div
          className={`fixed inset-x-0 bottom-0 z-40 transition-all duration-300 ${
            hudVisible || drawerOpen || exportOpen
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-4 opacity-0'
          }`}
        >
          <div className="mx-auto max-w-[1380px] px-2.5 pb-2.5 sm:px-5 sm:pb-4">
            <div className="border border-white/15 bg-[#070C1A]/86 px-3 py-2 sm:px-4 sm:py-2.5 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
              {/* Top: Real Waveform Judgment Scrubber */}
              <TimelineScrubber currentTime={uiTime} onSeek={(sec) => seekTo(sec)} />

              {/* Bottom Controls Row */}
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                {/* Left Transport + Current Act Pill */}
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => jumpAct(-1)}
                    className="flex h-8 w-8 items-center justify-center border border-white/12 bg-white/5 text-white/80 transition hover:border-[#00D8FF] hover:text-white cursor-pointer"
                    title="上一幕 (Shift+←)"
                    aria-label="上一幕"
                  >
                    <PrevActIcon size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex h-9 w-10 items-center justify-center bg-[#00D8FF] text-[#050814] transition hover:brightness-110 cursor-pointer"
                    title="播放 / 暂停 (Space)"
                    aria-label={isPlaying ? '暂停' : '播放'}
                  >
                    {isPlaying ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpAct(1)}
                    className="flex h-8 w-8 items-center justify-center border border-white/12 bg-white/5 text-white/80 transition hover:border-[#00D8FF] hover:text-white cursor-pointer"
                    title="下一幕 (Shift+→)"
                    aria-label="下一幕"
                  >
                    <NextActIcon size={14} />
                  </button>

                  {/* Volume control (desktop) */}
                  <div className="hidden md:flex items-center gap-1.5 pl-1">
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      className="flex h-8 w-8 items-center justify-center text-white/80 hover:text-white cursor-pointer"
                      aria-label={muted ? '取消静音' : '静音'}
                    >
                      <VolumeIcon size={16} muted={muted || volume === 0} />
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={muted ? 0 : volume}
                      onChange={(e) => {
                        setMuted(false);
                        setVolume(Number(e.target.value));
                      }}
                      className="h-1 w-16 accent-[#00D8FF] cursor-pointer"
                      aria-label="音量"
                    />
                  </div>

                  {/* Timecode */}
                  <div className="ml-1 font-mono text-xs font-semibold text-white/90 tabular-nums whitespace-nowrap">
                    <span>{formatTime(uiTime)}</span>
                    <span className="mx-1 text-white/35">/</span>
                    <span className="text-white/60">{formatTime(SONG_META.duration)}</span>
                  </div>

                  {/* Current Act Jump Trigger */}
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="ml-1 hidden sm:inline-flex items-center gap-1.5 border border-white/15 bg-white/5 px-2.5 py-1 text-xs transition hover:border-[#00D8FF] hover:bg-[#00D8FF]/15 cursor-pointer"
                    title="打开 12 幕章节直达目录 (M)"
                  >
                    <span className="h-2 w-2 shrink-0" style={{ backgroundColor: currentAct.accent }} />
                    <span className="font-mono font-extrabold" style={{ color: currentAct.accent }}>
                      {currentAct.code}
                    </span>
                    <span className="font-zh font-bold text-white">{currentAct.name}</span>
                  </button>
                </div>

                {/* Right Creative Tools & Export CTA */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="flex sm:hidden h-8 items-center gap-1 border border-white/15 bg-white/5 px-2 font-zh text-xs font-bold text-white"
                    aria-label="打开 12 幕目录"
                  >
                    <ChaptersIcon size={14} />
                    <span>幕次</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowChinese((v) => !v);
                    }}
                    className={`h-8 border px-2.5 font-zh text-xs font-bold transition cursor-pointer ${
                      showChinese
                        ? 'border-[#00D8FF]/60 bg-[#00D8FF]/18 text-[#00E5FF]'
                        : 'border-white/15 bg-white/5 text-white/65 hover:text-white'
                    }`}
                    title="切换中文同步译注 (C)"
                  >
                    中译
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTelemetry((v) => !v)}
                    className={`hidden lg:inline-flex h-8 items-center border px-2.5 font-mono text-xs font-bold transition cursor-pointer ${
                      showTelemetry
                        ? 'border-white/30 bg-white/12 text-white'
                        : 'border-white/12 bg-white/5 text-white/55 hover:text-white'
                    }`}
                    title="开关角落连击与声部遥测"
                  >
                    HUD
                  </button>

                  <button
                    type="button"
                    onClick={() => setReducedMotion((v) => !v)}
                    className={`hidden xl:inline-flex h-8 items-center border px-2.5 font-zh text-xs font-bold transition cursor-pointer ${
                      reducedMotion
                        ? 'border-[#D9FF00]/70 bg-[#D9FF00]/18 text-[#D9FF00]'
                        : 'border-white/12 bg-white/5 text-white/65 hover:text-white'
                    }`}
                    title="减弱剧烈晃动与强闪光（光敏友好）"
                  >
                    柔和
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFrameMode((cur) => {
                        const next = cur === '16:9' ? '2.39:1' : cur === '2.39:1' ? '9:16' : '16:9';
                        showToast(
                          next === '2.39:1'
                            ? '切换至 2.39:1 电影宽幅影院模式'
                            : next === '9:16'
                              ? '切换至 9:16 竖屏预览画幅'
                              : '切换至 16:9 全屏剧场画幅'
                        );
                        return next;
                      });
                    }}
                    className={`hidden sm:flex h-8 items-center gap-1 border px-2.5 font-mono text-xs font-bold transition cursor-pointer ${
                      frameMode !== '16:9'
                        ? 'border-[#FF1F7A] bg-[#FF1F7A]/20 text-[#FF1F7A]'
                        : 'border-white/15 bg-white/5 text-white/75 hover:border-white/40 hover:text-white'
                    }`}
                    title="切换 16:9 / 2.39:1 电影宽幅 / 9:16 竖屏画幅"
                  >
                    <AspectIcon size={14} portrait={portraitMode} />
                    <span>{frameMode}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      exportStillFramePNG(
                        currentTimeRef.current,
                        portraitMode ? '9:16-1080' : '16:9-1080',
                        assetsRef.current,
                        optsRef.current
                      );
                      showToast('已保存 1080p 当前帧 PNG 剧照');
                    }}
                    className="hidden md:flex h-8 w-8 items-center justify-center border border-white/15 bg-white/5 text-white/80 transition hover:border-[#00D8FF] hover:text-[#00D8FF] cursor-pointer"
                    title="保存当前帧 1080p 高清 PNG 剧照 (S)"
                    aria-label="保存剧照"
                  >
                    <CameraSnapIcon size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setExportOpen(true)}
                    className="clip-prism flex h-8 items-center gap-1.5 bg-gradient-to-r from-[#00D8FF] to-[#FF1F7A] px-3.5 font-zh text-xs font-black text-white transition hover:brightness-110 cursor-pointer"
                    title="直接渲染导出 MV 视频 (E)"
                  >
                    <ExportVideoIcon size={14} />
                    <span>导出视频</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="hidden sm:flex h-8 w-8 items-center justify-center border border-white/15 bg-white/5 text-white/80 transition hover:border-white/40 hover:text-white cursor-pointer"
                    title="全屏切换 (F)"
                    aria-label={isFullscreen ? '退出全屏' : '进入全屏'}
                  >
                    <FullscreenIcon size={15} active={isFullscreen} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 12-Act Director Chapter Drawer */}
      <ActDrawer
        open={drawerOpen}
        currentAct={currentAct}
        currentTime={uiTime}
        onSelectAct={(sec) => seekTo(sec, true)}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Video & Still Export Studio Modal */}
      <ExportModal
        open={exportOpen}
        currentTime={uiTime}
        assets={assets}
        defaultOpts={{ showChinese, showTelemetry, reducedMotion, cinemaScope }}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}

export default App;

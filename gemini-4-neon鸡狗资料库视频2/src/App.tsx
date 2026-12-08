import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { OrigSiteController, OrigSiteViewport } from './components/OrigSiteViewport';
import {
  CHAPTERS,
  DESKTOP_H,
  DESKTOP_W,
  evaluateFrame,
  FrameState,
  ScrollTarget,
  STAGE_H,
  STAGE_W,
  TOTAL_DURATION,
} from './timeline/director';
import { SfxEngine } from './audio/sfxEngine';
import { PreloadProgress, runPreload } from './utils/preloader';

// 11 authentic official character signature colors from xoqnapgf-dot/bangdream assets/app.js
const CHARACTER_PALETTE = [
  '#77BBDD', // 高松灯
  '#FF8899', // 千早爱音
  '#77DD77', // 要乐奈
  '#FFDD88', // 长崎素世
  '#7777AA', // 椎名立希
  '#BB9955', // 三角初华
  '#779977', // 若叶睦
  '#335566', // 八幡海铃
  '#AA4477', // 祐天寺若麦
  '#7799CC', // 丰川祥子
  '#D6A84B', // 纯田真奈
];

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.min(TOTAL_DURATION, sec));
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function getQueryParams() {
  if (typeof window === 'undefined') return { seekT: null, blockRemote: false, hideUi: false };
  const sp = new URLSearchParams(window.location.search);
  const rawT = sp.get('t');
  const seekT = rawT !== null && !Number.isNaN(parseFloat(rawT)) ? Math.max(0, Math.min(TOTAL_DURATION, parseFloat(rawT))) : null;
  return {
    seekT,
    blockRemote: sp.get('blockRemote') === '1',
    hideUi: sp.get('ui') === '0',
  };
}

function applyScroll(ctrl: OrigSiteController, st: ScrollTarget) {
  if (st.mode === 'px') {
    ctrl.setScrollTop(st.px);
    return;
  }
  const fromY =
    !st.fromAnchor || st.fromAnchor === '__TOP__'
      ? st.fromOffset || 0
      : ctrl.getHeadingOffset(st.fromAnchor) + (st.fromOffset || 0);
  const toY =
    !st.toAnchor || st.toAnchor === '__TOP__'
      ? st.toOffset || 0
      : ctrl.getHeadingOffset(st.toAnchor) + (st.toOffset || 0);
  const p = st.progress ?? 0;
  ctrl.setScrollTop(fromY + (toY - fromY) * p);
}

function syncDesktopController(ctrl: OrigSiteController, fs: FrameState['desktop']) {
  ctrl.openPath(fs.path);
  ctrl.setSearch(fs.search, fs.searchFocused);
  if (!fs.search) {
    ctrl.setOpenDirs(fs.openDirs);
  }
  ctrl.setTreeScrollTop(fs.treeScroll);
  ctrl.setTypeProgress(fs.typeProgress, fs.fsIndex, fs.lhValue);
  ctrl.setHoverRow(fs.hoverRow);
  ctrl.setHoverCard(fs.hoverCard);
  const els = ctrl.getElements();
  if (els.themeBtn) els.themeBtn.classList.toggle('sim-hover', fs.hoverBtn === 'theme');
  if (els.typeBtn) els.typeBtn.classList.toggle('sim-hover', fs.hoverBtn === 'type');
  applyScroll(ctrl, fs.scroll);
}

function applyExplodeTransforms(
  ctrl: OrigSiteController | null,
  rootEl: HTMLDivElement | null,
  explode: FrameState['explode']
) {
  if (!ctrl || !rootEl) return;
  const els = ctrl.getElements();
  if (!explode.active) {
    if (rootEl.classList.contains('explode-mode')) {
      rootEl.classList.remove('explode-mode');
      if (els.topbar) {
        els.topbar.style.transform = '';
        els.topbar.style.boxShadow = '';
        els.topbar.style.borderRadius = '';
        els.topbar.style.border = '';
      }
      if (els.sidebar) {
        els.sidebar.style.transform = '';
        els.sidebar.style.boxShadow = '';
        els.sidebar.style.borderRadius = '';
        els.sidebar.style.border = '';
      }
      if (els.main) {
        els.main.style.transform = '';
        els.main.style.boxShadow = '';
        els.main.style.borderRadius = '';
        els.main.style.border = '';
        els.main.style.background = '';
      }
      if (els.toc) {
        els.toc.style.transform = '';
      }
    }
    return;
  }

  rootEl.classList.add('explode-mode');
  const a = explode.amount;
  if (els.topbar) {
    els.topbar.style.transform = `translate3d(0px, ${explode.topbarY.toFixed(1)}px, ${explode.topbarZ.toFixed(1)}px)`;
    els.topbar.style.boxShadow = `0 ${(16 * a).toFixed(1)}px ${(38 * a).toFixed(1)}px rgba(42,34,24,${(0.18 * a).toFixed(3)})`;
    els.topbar.style.borderRadius = `${(10 * a).toFixed(1)}px`;
    els.topbar.style.border = `1px solid rgba(68,107,148,${(0.38 * a).toFixed(3)})`;
  }
  if (els.sidebar) {
    els.sidebar.style.transform = `translate3d(${explode.sidebarX.toFixed(1)}px, 0px, ${explode.sidebarZ.toFixed(1)}px)`;
    els.sidebar.style.boxShadow = `${(12 * a).toFixed(1)}px ${(22 * a).toFixed(1)}px ${(48 * a).toFixed(1)}px rgba(42,34,24,${(0.20 * a).toFixed(3)})`;
    els.sidebar.style.borderRadius = `${(10 * a).toFixed(1)}px`;
    els.sidebar.style.border = `1px solid rgba(68,107,148,${(0.36 * a).toFixed(3)})`;
  }
  if (els.main) {
    els.main.style.transform = `translate3d(0px, 0px, ${explode.mainZ.toFixed(1)}px)`;
    els.main.style.boxShadow = `0 ${(18 * a).toFixed(1)}px ${(44 * a).toFixed(1)}px rgba(42,34,24,${(0.14 * a).toFixed(3)})`;
    els.main.style.borderRadius = `${(10 * a).toFixed(1)}px`;
    els.main.style.border = `1px solid rgba(138,88,125,${(0.24 * a).toFixed(3)})`;
    els.main.style.background = '#f7f4ee';
  }
  if (els.toc) {
    els.toc.style.transform = `translate3d(${explode.tocX.toFixed(1)}px, 0px, ${explode.tocZ.toFixed(1)}px)`;
  }
}

export function App() {
  const queryRef = useRef(getQueryParams());
  const allowRemoteFallback = !queryRef.current.blockRemote;

  const shellRef = useRef<HTMLDivElement | null>(null);
  const scrubRef = useRef<HTMLDivElement | null>(null);
  const sfxRef = useRef<SfxEngine | null>(null);
  if (!sfxRef.current) sfxRef.current = new SfxEngine();

  // Authentic original-site controllers
  const lightCtrlRef = useRef<OrigSiteController | null>(null);
  const lightElRef = useRef<HTMLDivElement | null>(null);
  const darkCtrlRef = useRef<OrigSiteController | null>(null);
  const darkElRef = useRef<HTMLDivElement | null>(null);
  const mobileCtrlRef = useRef<OrigSiteController | null>(null);

  // Stage scale for exact 1920×1080 aspect-ratio fit without stretching or clipping
  const [stageScale, setStageScale] = useState(1);

  // Preload state
  const [preload, setPreload] = useState<PreloadProgress>({
    done: 0,
    total: 83,
    percent: 0,
    stage: 'fonts',
    localOk: 0,
    remoteFallback: [],
    captionFallback: [],
    fontsLoaded: [],
    timedOut: false,
  });
  const [runtimeFallbacks, setRuntimeFallbacks] = useState<string[]>([]);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [time, setTime] = useState(0);
  const [forceHideUi, setForceHideUi] = useState(queryRef.current.hideUi);

  const timeRef = useRef(0);
  const playingRef = useRef(false);
  const startedRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const resumeAfterDragRef = useRef(false);

  const onFallbackNotice = useCallback((msg: string) => {
    setRuntimeFallbacks((prev) => (prev.includes(msg) ? prev : [...prev, msg]));
  }, []);

  // Apply frame state synchronously into the authentic origSite DOM instances
  const applyTimeToSites = useCallback((t: number) => {
    const f = evaluateFrame(t);
    const needLight = f.overlayMode !== 'full';
    const needDark = f.overlayMode !== 'none';

    if (needLight && lightCtrlRef.current) {
      syncDesktopController(lightCtrlRef.current, f.desktop);
      applyExplodeTransforms(lightCtrlRef.current, lightElRef.current, f.explode);
    } else if (lightCtrlRef.current) {
      applyExplodeTransforms(lightCtrlRef.current, lightElRef.current, { ...f.explode, active: false });
    }

    if (needDark && darkCtrlRef.current) {
      syncDesktopController(darkCtrlRef.current, f.desktop);
    }

    if (f.mobileVisible && mobileCtrlRef.current) {
      const m = mobileCtrlRef.current;
      m.setTheme(f.mobile.theme);
      m.openPath(f.mobile.path);
      m.setOpenDirs(f.mobile.openDirs);
      applyScroll(m, f.mobile.scroll);
      m.setFabVisible(f.mobile.showBackFab, '上一页', f.mobile.showOutlineFab);
      m.setNavProgress(f.mobile.navProgress);
      m.setOutlineProgress(f.mobile.outlineProgress);
    }
  }, []);

  const handleLightReady = useCallback(
    (ctrl: OrigSiteController, el: HTMLDivElement) => {
      lightCtrlRef.current = ctrl;
      lightElRef.current = el;
      applyTimeToSites(timeRef.current);
    },
    [applyTimeToSites]
  );

  const handleDarkReady = useCallback(
    (ctrl: OrigSiteController, el: HTMLDivElement) => {
      darkCtrlRef.current = ctrl;
      darkElRef.current = el;
      applyTimeToSites(timeRef.current);
    },
    [applyTimeToSites]
  );

  const handleMobileReady = useCallback(
    (ctrl: OrigSiteController) => {
      mobileCtrlRef.current = ctrl;
      applyTimeToSites(timeRef.current);
    },
    [applyTimeToSites]
  );

  // Compute exact 1920×1080 aspect-ratio fit on resize
  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const s = Math.min(vw / STAGE_W, vh / STAGE_H);
      setStageScale(s);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Preload embedded fonts, Web Audio SFX samples, and all local official images before enabling Play
  useEffect(() => {
    let alive = true;
    const sfx = sfxRef.current!;
    runPreload(sfx, allowRemoteFallback, (p) => {
      if (alive) setPreload(p);
    }).then((finalSnap) => {
      if (!alive) return;
      setPreload(finalSnap);
      // If a ?t=... inspection parameter was supplied, jump straight to that paused frame
      if (queryRef.current.seekT !== null) {
        const target = queryRef.current.seekT;
        startedRef.current = true;
        playingRef.current = false;
        timeRef.current = target;
        setStarted(true);
        setPlaying(false);
        setTime(target);
        applyTimeToSites(target);
      }
    });
    return () => {
      alive = false;
    };
  }, [allowRemoteFallback, applyTimeToSites]);

  // Clean up Web Audio context on unmount
  useEffect(() => {
    return () => {
      sfxRef.current?.dispose();
    };
  }, []);

  // Auto-hide controls while playing after brief mouse inactivity
  const bumpControls = useCallback((forceStay = false) => {
    setControlsVisible(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (!forceStay && playingRef.current && !draggingRef.current) {
      hideTimerRef.current = window.setTimeout(() => {
        if (playingRef.current && !draggingRef.current) {
          setControlsVisible(false);
        }
      }, 2400);
    }
  }, []);

  const seekTo = useCallback(
    (nextT: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_DURATION, nextT));
      timeRef.current = clamped;
      applyTimeToSites(clamped);
      setTime(clamped);
    },
    [applyTimeToSites]
  );

  const startPlayback = useCallback(
    async (fromZero = false) => {
      await sfxRef.current?.unlock();
      startedRef.current = true;
      setStarted(true);
      if (fromZero || timeRef.current >= TOTAL_DURATION - 0.05) {
        timeRef.current = 0;
        applyTimeToSites(0);
        setTime(0);
      }
      playingRef.current = true;
      setPlaying(true);
      bumpControls(false);
    },
    [applyTimeToSites, bumpControls]
  );

  const togglePlay = useCallback(async () => {
    if (!startedRef.current) {
      if (preload.stage === 'ready') {
        await startPlayback(true);
      }
      return;
    }
    if (playingRef.current) {
      playingRef.current = false;
      setPlaying(false);
      bumpControls(true);
    } else {
      await sfxRef.current?.unlock();
      if (timeRef.current >= TOTAL_DURATION - 0.05) {
        timeRef.current = 0;
        applyTimeToSites(0);
        setTime(0);
      }
      playingRef.current = true;
      setPlaying(true);
      bumpControls(false);
    }
  }, [preload.stage, startPlayback, bumpControls, applyTimeToSites]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sfxRef.current?.setMuted(next);
      return next;
    });
    bumpControls(!playingRef.current);
  }, [bumpControls]);

  const toggleFullscreen = useCallback(() => {
    const el = shellRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Main deterministic requestAnimationFrame loop driving both visuals and SFX from ONE clock
  useEffect(() => {
    let rafId = 0;
    let lastTs: number | null = null;

    const loop = (ts: number) => {
      if (playingRef.current && startedRef.current) {
        if (lastTs === null) lastTs = ts;
        const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000));
        lastTs = ts;
        const prev = timeRef.current;
        const next = Math.min(TOTAL_DURATION, prev + dt);
        sfxRef.current?.tick(prev, next, true);
        timeRef.current = next;
        applyTimeToSites(next);
        setTime(next);
        if (next >= TOTAL_DURATION) {
          playingRef.current = false;
          setPlaying(false);
          setControlsVisible(true);
        }
      } else {
        lastTs = null;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [applyTimeToSites]);

  // Sync authentic site DOM *after* React commits visibility (`display: block/flex`) so offsetTop & scrollTop are exact
  useLayoutEffect(() => {
    applyTimeToSites(time);
  }, [time, started, applyTimeToSites]);

  // Global keyboard shortcuts: Space, Left/Right ±5s, M mute, F fullscreen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (startedRef.current) {
          seekTo(timeRef.current - 5);
          bumpControls(!playingRef.current);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (startedRef.current) {
          seekTo(timeRef.current + 5);
          bumpControls(!playingRef.current);
        }
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, seekTo, toggleMute, toggleFullscreen, bumpControls]);

  // Expose deterministic inspection/capture API for automated frame verification & MP4 export
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__FILM_PLAYER__ = {
      duration: TOTAL_DURATION,
      width: STAGE_W,
      height: STAGE_H,
      seek: (sec: number, opts?: { hideUi?: boolean }) => {
        startedRef.current = true;
        playingRef.current = false;
        setStarted(true);
        setPlaying(false);
        if (opts?.hideUi !== undefined) setForceHideUi(opts.hideUi);
        const clamped = Math.max(0, Math.min(TOTAL_DURATION, sec));
        timeRef.current = clamped;
        applyTimeToSites(clamped);
        setTime(clamped);
      },
      showCover: () => {
        startedRef.current = false;
        playingRef.current = false;
        setStarted(false);
        setPlaying(false);
        setForceHideUi(false);
      },
      setUiHidden: (h: boolean) => setForceHideUi(h),
      getPreload: () => preload,
      auditImages: () => {
        const imgs = Array.from(document.querySelectorAll('img'));
        const visible = imgs.filter((im) => {
          const r = im.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && window.getComputedStyle(im).display !== 'none';
        });
        const broken = visible
          .filter((im) => !im.complete || im.naturalWidth === 0)
          .map((im) => im.getAttribute('src'));
        const remote = visible
          .filter((im) => /^https?:\/\//.test(im.getAttribute('src') || ''))
          .map((im) => im.getAttribute('src'));
        return { total: imgs.length, visible: visible.length, broken, remote };
      },
      auditFonts: () => {
        const loaded: string[] = [];
        document.fonts.forEach((f) => {
          if (f.status === 'loaded') loaded.push(`${f.family}:${f.weight}`);
        });
        return Array.from(new Set(loaded));
      },
    };
  }, [applyTimeToSites, preload]);

  // Scrub bar pointer handling (works cleanly regardless of CSS stage scale)
  const pointerToTime = (clientX: number) => {
    const el = scrubRef.current;
    if (!el) return timeRef.current;
    const rect = el.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    return frac * TOTAL_DURATION;
  };

  const onScrubDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    resumeAfterDragRef.current = playingRef.current;
    playingRef.current = false;
    setPlaying(false);
    seekTo(pointerToTime(e.clientX));
    setControlsVisible(true);
  };

  const onScrubMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    seekTo(pointerToTime(e.clientX));
  };

  const onScrubUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (resumeAfterDragRef.current && timeRef.current < TOTAL_DURATION - 0.05) {
      playingRef.current = true;
      setPlaying(true);
      bumpControls(false);
    }
  };

  const frame = evaluateFrame(time);
  const progressPct = (time / TOTAL_DURATION) * 100;
  const isAtEnd = started && time >= TOTAL_DURATION - 0.08;

  // Build crisp 2D transform when dead-flat (prevents subpixel blur on reading shots!), 3D only when tilted/exploded
  const dCam = frame.desktopCam;
  const desktopTransform = frame.is3D
    ? `translate3d(${dCam.tx.toFixed(2)}px, ${dCam.ty.toFixed(2)}px, ${dCam.tz.toFixed(2)}px) rotateX(${dCam.rx.toFixed(3)}deg) rotateY(${dCam.ry.toFixed(3)}deg) rotateZ(${dCam.rz.toFixed(3)}deg) scale(${dCam.scale.toFixed(4)})`
    : `translate(${dCam.tx.toFixed(2)}px, ${dCam.ty.toFixed(2)}px) scale(${dCam.scale.toFixed(4)})`;

  const mCam = frame.mobileCam;
  const mobileTransform = `translate3d(${mCam.tx.toFixed(2)}px, ${mCam.ty.toFixed(2)}px, 0px) rotateX(${mCam.rx.toFixed(2)}deg) rotateY(${mCam.ry.toFixed(2)}deg) scale(${mCam.scale.toFixed(4)})`;

  // Circular ripple radius covering entire 1600×940 desktop viewport from top-right #themeBtn (1568, 28)
  const rippleOriginX = 1568;
  const rippleOriginY = 28;
  const maxRippleRadius = Math.hypot(rippleOriginX, DESKTOP_H - rippleOriginY) + 40;
  const rippleR = frame.rippleProgress * maxRippleRadius;

  const darkOverlayClip =
    frame.overlayMode === 'ripple'
      ? `circle(${rippleR.toFixed(1)}px at ${rippleOriginX}px ${rippleOriginY}px)`
      : frame.overlayMode === 'split'
      ? `inset(0px 0px 0px ${(frame.splitX * DESKTOP_W).toFixed(1)}px)`
      : undefined;

  // Collect concise corner fallback notice if any remote or caption fallback happened
  const remoteCount = preload.remoteFallback.length + runtimeFallbacks.filter((m) => m.startsWith('remote:')).length;
  const captionCount = preload.captionFallback.length + runtimeFallbacks.filter((m) => m.startsWith('caption:')).length;
  const showFallbackNotice = preload.timedOut || remoteCount > 0 || captionCount > 0;
  const fallbackParts: string[] = [];
  if (remoteCount > 0) fallbackParts.push(`在线回退 ${remoteCount} 张`);
  if (captionCount > 0) fallbackParts.push(`图注替代 ${captionCount} 张`);
  if (preload.timedOut) fallbackParts.push('部分资源预载超时已降级');

  // Subtle decorative guide line shift
  const ruleW = `${Math.round(520 * Math.min(1, frame.introProgress * 1.45))}px`;
  const outroRuleW = `${Math.round(560 * Math.min(1, frame.outroProgress * 1.35))}px`;

  const stageLabel =
    preload.stage === 'fonts'
      ? '正在载入字体…'
      : preload.stage === 'audio'
      ? '正在合成音效…'
      : preload.stage === 'images'
      ? `正在预载本地图像（${preload.localOk}/${preload.total - 8}）…`
      : '全部资源已就绪';

  const gridColor =
    frame.backdropDark > 0.5
      ? 'rgba(201, 164, 92, 0.045)'
      : 'rgba(68, 107, 148, 0.055)';

  return (
    <div
      ref={shellRef}
      className="film-shell"
      onMouseMove={() => started && bumpControls(!playing)}
      onMouseLeave={() => started && playing && !draggingRef.current && setControlsVisible(false)}
    >
      <div
        className="film-stage"
        style={{ transform: `scale(${stageScale})` }}
        onClick={() => {
          if (started && !isAtEnd) togglePlay();
        }}
      >
        {/* ─── Quiet dual-theme atmospheric backdrops ─── */}
        <div className="stage-bg-light" />
        <div className="stage-bg-dark" style={{ opacity: frame.backdropDark }} />
        <div
          className="stage-grid"
          style={{ ['--grid-line' as string]: gridColor }}
        />

        {/* Subtle geometric archival path lines behind the viewport */}
        <svg className="stage-hairlines" viewBox="0 0 1920 1080" aria-hidden="true">
          <line
            x1="96"
            y1="0"
            x2="96"
            y2="1080"
            stroke={frame.backdropDark > 0.5 ? 'rgba(201,164,92,0.08)' : 'rgba(68,107,148,0.08)'}
            strokeWidth="1"
          />
          <line
            x1="1824"
            y1="0"
            x2="1824"
            y2="1080"
            stroke={frame.backdropDark > 0.5 ? 'rgba(204,106,132,0.08)' : 'rgba(138,88,125,0.08)'}
            strokeWidth="1"
          />
          <line
            x1="0"
            y1="62"
            x2="1920"
            y2="62"
            stroke={frame.backdropDark > 0.5 ? 'rgba(201,164,92,0.07)' : 'rgba(68,107,148,0.06)'}
            strokeWidth="1"
          />
          <line
            x1="0"
            y1="1018"
            x2="1920"
            y2="1018"
            stroke={frame.backdropDark > 0.5 ? 'rgba(204,106,132,0.07)' : 'rgba(138,88,125,0.06)'}
            strokeWidth="1"
          />
        </svg>

        <div className="stage-grain" />

        {/* ─── Main Authentic Desktop Viewport (1600×940 verbatim HTML/CSS/JS) ─── */}
        <div
          className={`camera-rig ${frame.is3D ? 'is-3d' : ''}`}
          style={{
            opacity: dCam.opacity,
            filter: dCam.blur > 0.05 ? `blur(${dCam.blur.toFixed(2)}px)` : undefined,
          }}
        >
          <div
            className={`desk-anchor ${frame.explode.active ? 'preserve-3d' : ''}`}
            style={{ transform: desktopTransform }}
          >
            {/* Archival wireframe baseplate shown only when layers physically separate in S3 */}
            {frame.explode.active && (
              <div
                className="explode-baseplate"
                style={{
                  opacity: Math.min(1, frame.explode.amount * 1.15),
                  transform: `translate3d(0px, 0px, ${frame.explode.baseZ.toFixed(1)}px)`,
                }}
              />
            )}

            {/* Authentic LIGHT theme site viewport (Warm Paper + Indigo) */}
            <div
              className={`desk-layer ${frame.explode.active ? 'explode-open' : ''}`}
              style={{
                display: frame.overlayMode === 'full' ? 'none' : 'block',
              }}
            >
              <OrigSiteViewport
                mode="desktop"
                initialTheme="light"
                allowRemoteFallback={allowRemoteFallback}
                onReady={handleLightReady}
                onFallbackNotice={onFallbackNotice}
              />
            </div>

            {/* Authentic DARK theme site viewport (Wine Black + Antique Gold + Eagle Lake) */}
            <div
              className={
                frame.overlayMode === 'full'
                  ? 'desk-layer is-dark-chrome'
                  : 'desk-layer-dark-overlay'
              }
              style={{
                display: frame.overlayMode === 'none' ? 'none' : 'block',
                clipPath: darkOverlayClip,
                WebkitClipPath: darkOverlayClip,
              }}
            >
              <OrigSiteViewport
                mode="desktop"
                initialTheme="dark"
                allowRemoteFallback={allowRemoteFallback}
                onReady={handleDarkReady}
                onFallbackNotice={onFallbackNotice}
              />
            </div>

            {/* Golden edge glow on S8 circular theme switch ripple */}
            {frame.overlayMode === 'ripple' && frame.rippleProgress > 0.005 && frame.rippleProgress < 0.98 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'hidden',
                  borderRadius: '8px',
                  pointerEvents: 'none',
                }}
              >
                <div
                  className="theme-ripple-ring"
                  style={{
                    left: `${rippleOriginX}px`,
                    top: `${rippleOriginY}px`,
                    width: `${(rippleR * 2).toFixed(1)}px`,
                    height: `${(rippleR * 2).toFixed(1)}px`,
                    opacity: Math.sin(frame.rippleProgress * Math.PI) * 0.95,
                  }}
                />
              </div>
            )}

            {/* Dual-theme center seam in S11 */}
            {frame.overlayMode === 'split' && (
              <div
                className="split-seam"
                style={{ left: `${(frame.splitX * DESKTOP_W).toFixed(1)}px` }}
              />
            )}

            {/* Ultra-subtle luminous edge highlight guiding the eye (no text!) */}
            {frame.focusRing === 'sidebar' && !frame.explode.active && (
              <div
                className="focus-highlight"
                style={{
                  left: 0,
                  top: 56,
                  width: 300,
                  height: DESKTOP_H - 56,
                  boxShadow: 'inset -2px 0 0 rgba(68, 107, 148, 0.55)',
                }}
              />
            )}
            {frame.focusRing === 'toc' && (
              <div
                className="focus-highlight"
                style={{
                  right: 0,
                  top: 56,
                  width: 212,
                  height: DESKTOP_H - 56,
                  boxShadow: 'inset 2px 0 0 rgba(119, 187, 221, 0.65)',
                }}
              />
            )}

            {/* Brief warm/gold luminance breath on page change */}
            {frame.pagePulse > 0.002 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: frame.overlayMode === 'full' ? 5 : 10,
                  background:
                    frame.overlayMode === 'full'
                      ? 'rgba(201, 164, 92, 0.25)'
                      : 'rgba(255, 252, 245, 0.5)',
                  opacity: frame.pagePulse,
                  pointerEvents: 'none',
                }}
              />
            )}

            {/* Tactile cursor inside desktop viewport */}
            {frame.cursor.visible && frame.cursor.space === 'desktop' && (
              <>
                {frame.cursor.clickPulse > 0 && (
                  <div
                    className={`sim-click-ring ${frame.cursor.dark ? 'is-dark' : ''}`}
                    style={{
                      left: `${frame.cursor.x}px`,
                      top: `${frame.cursor.y}px`,
                      transform: `scale(${(0.32 + frame.cursor.clickPulse * 1.15).toFixed(3)})`,
                      opacity: (1 - frame.cursor.clickPulse) * 0.9,
                    }}
                  />
                )}
                <div
                  className={`sim-cursor ${frame.cursor.dark ? 'is-dark' : ''}`}
                  style={{
                    left: `${frame.cursor.x}px`,
                    top: `${frame.cursor.y}px`,
                    transform: `scale(${frame.cursor.pressed ? 0.78 : 1})`,
                  }}
                />
              </>
            )}
          </div>
        </div>

        {/* ─── Authentic 390×844 Mobile Narrow-Viewport Showcase (S10) ─── */}
        <div
          className="phone-rig"
          style={{
            display: frame.mobileVisible ? 'flex' : 'none',
            opacity: mCam.opacity,
          }}
        >
          <div className="phone-shell" style={{ transform: mobileTransform }}>
            <div className="phone-screen">
              <OrigSiteViewport
                mode="mobile"
                initialTheme="light"
                allowRemoteFallback={allowRemoteFallback}
                onReady={handleMobileReady}
                onFallbackNotice={onFallbackNotice}
              />
              {frame.cursor.visible && frame.cursor.space === 'mobile' && (
                <>
                  {frame.cursor.clickPulse > 0 && (
                    <div
                      className="sim-click-ring"
                      style={{
                        left: `${frame.cursor.x}px`,
                        top: `${frame.cursor.y}px`,
                        transform: `scale(${(0.32 + frame.cursor.clickPulse * 1.15).toFixed(3)})`,
                        opacity: (1 - frame.cursor.clickPulse) * 0.9,
                      }}
                    />
                  )}
                  <div
                    className="sim-cursor"
                    style={{
                      left: `${frame.cursor.x}px`,
                      top: `${frame.cursor.y}px`,
                      transform: `scale(${frame.cursor.pressed ? 0.78 : 1})`,
                    }}
                  />
                </>
              )}
              <div className="phone-home-bar" />
            </div>
          </div>
        </div>

        {/* ─── S1 Intro Title Card (Site Name & URL only — zero narration) ─── */}
        {started && frame.introOpacity > 0.005 && (
          <div
            className="title-card"
            style={{
              opacity: frame.introOpacity,
              transform: `scale(${(0.96 + frame.introProgress * 0.04).toFixed(4)})`,
            }}
          >
            <div className="title-card-inner">
              <div className="title-rule" style={{ width: ruleW }} />
              <h1 className="title-main">
                <span className="tm-mygo">
                  MyGO<em>!!!!!</em>
                </span>
                <span className="tm-x">×</span>
                <span className="tm-mujica">Ave Mujica</span>
                <span className="tm-lib">资料库</span>
              </h1>
              <div className="palette-dots" aria-hidden="true">
                {CHARACTER_PALETTE.map((hex, i) => {
                  const dotIn = Math.max(0, Math.min(1, (frame.introProgress - 0.14 - i * 0.03) * 4));
                  return (
                    <i
                      key={hex}
                      style={{
                        background: hex,
                        opacity: dotIn * 0.88,
                        transform: `scaleX(${(0.3 + dotIn * 0.7).toFixed(2)})`,
                      }}
                    />
                  );
                })}
              </div>
              <p
                className="title-url"
                style={{ opacity: Math.max(0, Math.min(1, (frame.introProgress - 0.28) * 2.5)) }}
              >
                xoqnapgf-dot.github.io/bangdream
              </p>
              <div className="title-rule bottom" style={{ width: ruleW }} />
            </div>
          </div>
        )}

        {/* ─── S11 Outro Title Card (Site Name, URLs, Replay Button) ─── */}
        {started && frame.outroOpacity > 0.005 && (
          <div
            className="outro-card"
            style={{
              opacity: frame.outroOpacity,
              pointerEvents: frame.outroOpacity > 0.5 ? 'auto' : 'none',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="title-card-inner"
              style={{
                transform: `translateY(${((1 - Math.min(1, frame.outroProgress * 1.4)) * 18).toFixed(1)}px)`,
              }}
            >
              <div className="title-rule" style={{ width: outroRuleW }} />
              <h1 className="title-main">
                <span className="tm-mygo">
                  MyGO<em>!!!!!</em>
                </span>
                <span className="tm-x">×</span>
                <span className="tm-mujica">Ave Mujica</span>
                <span className="tm-lib">资料库</span>
              </h1>
              <div className="palette-dots" aria-hidden="true">
                {CHARACTER_PALETTE.map((hex) => (
                  <i key={hex} style={{ background: hex }} />
                ))}
              </div>
              <div className="outro-links">
                <a
                  className="outro-url-primary"
                  href="https://xoqnapgf-dot.github.io/bangdream/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  https://xoqnapgf-dot.github.io/bangdream/
                </a>
                <span className="outro-url-repo">github.com/xoqnapgf-dot/bangdream</span>
              </div>
              <button
                type="button"
                className="outro-replay-btn"
                onClick={() => startPlayback(true)}
              >
                <svg viewBox="0 0 24 24">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                重播
              </button>
              <div className="title-rule bottom" style={{ width: outroRuleW }} />
            </div>
          </div>
        )}

        {/* ─── Cover / Preload Gate (unlocks Web Audio on user gesture) ─── */}
        {!started && (
          <div className="cover-screen" onClick={(e) => e.stopPropagation()}>
            <div className="cover-card">
              <div className="cover-art" aria-hidden="true">
                <img src="./media/char_tomori.jpg" alt="" />
                <img src="./media/char_sakiko.png" alt="" />
              </div>

              <p className="cover-kicker">角色 · 剧情 · 设定 · 解析</p>

              <h1 className="cover-title">
                <span className="ct-mygo">
                  MyGO<em>!!!!!</em>
                </span>
                <span className="ct-x">×</span>
                <span className="ct-mujica">Ave Mujica</span>
                <span className="ct-lib">资料库</span>
              </h1>

              <div className="cover-meta">
                <span>
                  总时长 <strong>{fmtTime(TOTAL_DURATION)}</strong>（{TOTAL_DURATION} 秒）
                </span>
                <span>
                  画幅 <strong>1920 × 1080</strong>（16:9）
                </span>
                <span>
                  <strong>144</strong> 个文件 · <strong>19</strong> 个目录 · <strong>11</strong> 位角色
                </span>
              </div>

              <div className="cover-action-area">
                {preload.stage !== 'ready' ? (
                  <>
                    <div className="preload-bar-wrap" role="progressbar" aria-valuenow={preload.percent} aria-valuemin={0} aria-valuemax={100}>
                      <div className="preload-bar-fill" style={{ width: `${preload.percent}%` }} />
                    </div>
                    <div className="preload-status">
                      <span>{stageLabel}</span>
                      <span>{preload.percent}%</span>
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="start-btn"
                      id="startFilmBtn"
                      onClick={() => startPlayback(true)}
                    >
                      <svg viewBox="0 0 24 24">
                        <polygon points="6,4 20,12 6,20" />
                      </svg>
                      {preload.timedOut ? '继续播放' : '开始播放'}
                    </button>
                    <div className="cover-keys">
                      <span><kbd>Space</kbd>播放 / 暂停</span>
                      <span><kbd>←</kbd><kbd>→</kbd>快退 / 快进 5 秒</span>
                      <span><kbd>M</kbd>静音</span>
                      <span><kbd>F</kbd>全屏</span>
                    </div>
                  </>
                )}
              </div>

              <span className="cover-url">xoqnapgf-dot.github.io/bangdream</span>
            </div>
          </div>
        )}

        {/* ─── Discrete corner fallback notice (only shown if any resource fell back) ─── */}
        {showFallbackNotice && (
          <div className={`fallback-badge ${frame.backdropDark > 0.5 && started ? 'is-dark' : ''}`}>
            资源替代：{fallbackParts.join(' · ')}
          </div>
        )}

        {/* ─── Minimal hairline edge progress while controls auto-hide ─── */}
        {started && !forceHideUi && (
          <div className="mini-progress-edge" style={{ opacity: controlsVisible ? 0 : 0.85 }}>
            <i style={{ width: `${progressPct.toFixed(3)}%` }} />
          </div>
        )}

        {/* ─── Video Player Controls Bar ─── */}
        {started && !forceHideUi && (
          <div
            className={`player-bar-wrap ${frame.backdropDark < 0.5 ? 'is-light-mode' : ''} ${
              controlsVisible || !playing || isAtEnd ? '' : 'is-hidden'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="player-bar">
              <div
                ref={scrubRef}
                className="scrub-track"
                role="slider"
                aria-label="播放进度"
                aria-valuemin={0}
                aria-valuemax={TOTAL_DURATION}
                aria-valuenow={Math.round(time)}
                onPointerDown={onScrubDown}
                onPointerMove={onScrubMove}
                onPointerUp={onScrubUp}
                onPointerCancel={onScrubUp}
              >
                <div className="scrub-rail">
                  <div className="scrub-fill" style={{ width: `${progressPct.toFixed(3)}%` }} />
                  {CHAPTERS.slice(1).map((ch) => (
                    <span
                      key={ch.id}
                      className="scrub-tick"
                      style={{ left: `${((ch.start / TOTAL_DURATION) * 100).toFixed(3)}%` }}
                    />
                  ))}
                  <div className="scrub-thumb" style={{ left: `${progressPct.toFixed(3)}%` }} />
                </div>
              </div>

              <div className="ctrl-row">
                <button
                  type="button"
                  className="ctrl-btn solid"
                  onClick={togglePlay}
                  aria-label={playing ? '暂停' : '播放'}
                  title={playing ? '暂停 (Space)' : '播放 (Space)'}
                >
                  {playing ? (
                    <svg viewBox="0 0 24 24">
                      <rect x="6" y="4" width="4" height="16" rx="1" />
                      <rect x="14" y="4" width="4" height="16" rx="1" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24">
                      <polygon points="6,4 20,12 6,20" />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  className="ctrl-btn"
                  onClick={() => seekTo(timeRef.current - 5)}
                  aria-label="快退 5 秒"
                  title="快退 5 秒 (←)"
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M11 17l-5-5 5-5" />
                    <path d="M18 17l-5-5 5-5" />
                  </svg>
                  <span className="skip-num">5s</span>
                </button>

                <button
                  type="button"
                  className="ctrl-btn"
                  onClick={() => seekTo(timeRef.current + 5)}
                  aria-label="快进 5 秒"
                  title="快进 5 秒 (→)"
                >
                  <span className="skip-num">5s</span>
                  <svg viewBox="0 0 24 24">
                    <path d="M13 17l5-5-5-5" />
                    <path d="M6 17l5-5-5-5" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="ctrl-btn"
                  onClick={() => startPlayback(true)}
                  aria-label="重播"
                  title="重播"
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>

                <span className="ctrl-time">
                  {fmtTime(time)} / {fmtTime(TOTAL_DURATION)}
                </span>

                <div className="ctrl-spacer" />

                <a
                  className="ctrl-btn ctrl-wav-link"
                  href="./video/bangdream-showcase.mp4"
                  download="bangdream-showcase.mp4"
                  title="下载 1920×1080 宣传片 MP4（24fps · 含合成音效）"
                >
                  MP4
                </a>

                <a
                  className="ctrl-btn ctrl-wav-link"
                  href="./audio/sfx-track.wav"
                  download="sfx-track.wav"
                  title="下载独立合成音效轨 (44.1kHz 16-bit WAV，无音乐)"
                >
                  WAV
                </a>

                <button
                  type="button"
                  className="ctrl-btn"
                  onClick={toggleMute}
                  aria-label={muted ? '取消静音' : '静音'}
                  title={muted ? '取消静音 (M)' : '静音 (M)'}
                >
                  {muted ? (
                    <svg viewBox="0 0 24 24">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <line x1="23" y1="9" x2="17" y2="15" />
                      <line x1="17" y1="9" x2="23" y2="15" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  className="ctrl-btn"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? '退出全屏' : '全屏'}
                  title={isFullscreen ? '退出全屏 (F)' : '全屏 (F)'}
                >
                  {isFullscreen ? (
                    <svg viewBox="0 0 24 24">
                      <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24">
                      <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

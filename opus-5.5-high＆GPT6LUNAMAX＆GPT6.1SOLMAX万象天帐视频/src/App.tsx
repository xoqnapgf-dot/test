import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { InkBackground } from "./engine/bg";
import { asset } from "./engine/media";
import { TOTAL, CHAPTERS, MOODS, SCENE_ORDER, W, lineStart, sceneAt, sceneRange, seg, speakingAt, eo3, clamp, type SceneId } from "./engine/core";
import { Prologue, Moxu, Layers } from "./scenes/SceneA";
import { BookScenes } from "./scenes/SceneBook";
import { Laws, Pillars, Beings, Levels } from "./scenes/SceneB";
import { Eras, Suiling, Nianjie, Now, Finale } from "./scenes/SceneC";
import { Cover, EndScreen } from "./components/Cover";
import { Captions, ChapterSheet, PlayerControls } from "./components/PlayerUI";

const MUSIC_BASE = .52, MUSIC_DUCK = .18;
const STAMPS = [W("prologue", 1, "记账") + .5, W("moxu", 1, "账目") + .3, ...[1, 2, 3].map((k) => lineStart("laws", k) + .3), W("eras", 1, "撕") + .2, W("now", 0, "未结") + .3, W("finale", 1, "万象") + .3];
const RIPPLES: [number, number, number][] = [[.6, .5, .52], [W("moxu", 0, "墨序"), .5, .52], ...[0, 2.2, 4.4].map((d) => [W("nianjie", 0, "自鸣") + d, .5, .6] as [number, number, number]), [lineStart("finale", 0), .5, .5]];
let fontsPromise: Promise<void> | undefined;
function loadFonts() {
  if (!fontsPromise) fontsPromise = Promise.all(["Brush", "Kai", "Song"].map(async (name) => {
    if (typeof FontFace === "undefined") return;
    const font = new FontFace(`WX ${name}`, `url(${asset(`fonts/${name.toLowerCase()}.woff2`)}) format("woff2")`, { display: "swap" });
    document.fonts.add(await font.load());
  })).then(() => undefined);
  return fontsPromise;
}
function viewport() {
  const width = window.innerWidth, height = window.innerHeight;
  const portrait = height > width * 1.12;
  const scale = portrait ? width / 1920 : Math.min(width / 1920, Math.max(180, height - 110) / 1080);
  const filmHeight = scale * 1080;
  const top = portrait ? Math.max(78, (height - filmHeight - 174) / 2) : Math.max(0, (height - 110 - filmHeight) / 2);
  return { portrait, scale, top, filmHeight };
}

export default function App() {
  const [t, setT] = useState(0), [started, setStarted] = useState(false), [leaving, setLeaving] = useState(false);
  const [playing, setPlaying] = useState(false), [ended, setEnded] = useState(false), [ready, setReady] = useState(false);
  const [subs, setSubs] = useState(true), [muted, setMuted] = useState(false), [idle, setIdle] = useState(false);
  const [chaptersOpen, setChaptersOpen] = useState(false), [notice, setNotice] = useState("");
  const [layout, setLayout] = useState(viewport);
  const vo = useRef<HTMLAudioElement>(null), music = useRef<HTMLAudioElement>(null), bgCanvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef({ t: 0, playing: false, audio: true });
  const musicRequested = useRef(false), playToken = useRef(0), resumeAfterSheet = useRef(false);
  const idleTimer = useRef(0), noticeTimer = useRef(0), coverTimer = useRef(0);
  const startedRef = useRef(false);

  const announce = useCallback((text: string) => {
    setNotice(text); clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3200);
  }, []);
  const wake = useCallback(() => {
    setIdle(false); clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 2600);
  }, []);
  const pause = useCallback(() => {
    playToken.current++; clock.current.playing = false; setPlaying(false);
    vo.current?.pause(); music.current?.pause(); musicRequested.current = false;
    setT(clock.current.t);
  }, []);
  const seek = useCallback((value: number) => {
    if (!Number.isFinite(value)) return;
    const at = clamp(value, 0, TOTAL);
    clock.current.t = at;
    if (vo.current && vo.current.readyState >= 1) vo.current.currentTime = at;
    if (music.current && music.current.readyState >= 1) music.current.currentTime = at;
    setEnded(at >= TOTAL); setT(at); wake();
  }, [wake]);
  const play = useCallback(() => {
    if (clock.current.t >= TOTAL - .1) seek(0);
    const token = ++playToken.current;
    clock.current.playing = true; clock.current.audio = true;
    startedRef.current = true; setStarted(true); setPlaying(true); setEnded(false); wake();
    const a = vo.current;
    if (a) {
      if (a.readyState >= 1) a.currentTime = clock.current.t;
      else a.addEventListener("loadedmetadata", () => { if (playToken.current === token) a.currentTime = clock.current.t; }, { once: true });
      a.play().catch((error: DOMException) => {
        if (playToken.current !== token || error.name === "AbortError") return;
        clock.current.audio = false; announce("声音未获播放许可，可点声音按钮重试。画面将继续播放。");
      });
    } else clock.current.audio = false;
    const m = music.current;
    if (m) {
      if (m.readyState >= 1) m.currentTime = clock.current.t;
      else m.addEventListener("loadedmetadata", () => { if (playToken.current === token) m.currentTime = clock.current.t; }, { once: true });
      m.volume = 0; musicRequested.current = true;
      m.play().catch(() => { musicRequested.current = false; });
    }
  }, [announce, seek, wake]);
  const toggle = useCallback(() => { if (clock.current.playing) pause(); else play(); wake(); }, [pause, play, wake]);
  const enter = useCallback(() => {
    if (startedRef.current) { play(); return; }
    setLeaving(true); clearTimeout(coverTimer.current);
    play();
    coverTimer.current = window.setTimeout(() => setLeaving(false), 560);
  }, [play]);
  const openChapters = useCallback(() => {
    resumeAfterSheet.current = clock.current.playing;
    if (clock.current.playing) pause();
    setChaptersOpen(true); wake();
  }, [pause, wake]);
  const closeChapters = useCallback(() => {
    setChaptersOpen(false); wake();
    if (resumeAfterSheet.current) play();
    resumeAfterSheet.current = false;
  }, [play, wake]);
  const jump = useCallback((id: SceneId) => {
    setChaptersOpen(false); setLeaving(false); clearTimeout(coverTimer.current); resumeAfterSheet.current = false;
    seek(sceneRange(id).start + (id === "prologue" ? 0 : .95)); play();
  }, [seek, play]);
  const fullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else announce("当前浏览器不支持网页全屏，横屏可获得完整画幅。");
    } catch { announce("未能进入全屏，可以切换横屏观看。"); }
  }, [announce]);

  useEffect(() => {
    let mounted = true;
    loadFonts().catch(() => { if (mounted) announce("字体加载受限，已使用本机字体继续开册。"); }).finally(() => { if (mounted) setReady(true); });
    const onResize = () => setLayout(viewport());
    window.addEventListener("resize", onResize);
    return () => { mounted = false; window.removeEventListener("resize", onResize); clearTimeout(idleTimer.current); clearTimeout(noticeTimer.current); clearTimeout(coverTimer.current); };
  }, [announce]);

  useEffect(() => {
    if (!bgCanvas.current) return;
    const background = new InkBackground(bgCanvas.current);
    let raf = 0, previous = performance.now(), lastVisual = 0, lastBackground = 0, lastT = -1;
    const loop = (now: number) => {
      const dt = Math.min(.1, (now - previous) / 1000); previous = now;
      const c = clock.current, a = vo.current, m = music.current;
      if (c.playing) {
        if (c.audio && a && !a.error) { if (a.readyState >= 2 && !a.seeking) c.t = a.currentTime; }
        else c.t += dt;
        if (c.t >= TOTAL - .025) { c.t = TOTAL; c.playing = false; a?.pause(); m?.pause(); setPlaying(false); setEnded(true); setT(TOTAL); }
      }
      if (m) {
        if (!c.playing && !m.paused) { m.pause(); musicRequested.current = false; }
        if (c.playing && !m.paused && m.readyState >= 2 && !m.seeking) {
          const drift = m.currentTime - c.t;
          if (Math.abs(drift) > .45) m.currentTime = c.t;
          else m.playbackRate = Math.abs(drift) > .06 ? 1 - clamp(drift * .2, -.035, .035) : 1;
        }
        const target = c.t < .3 ? 0 : speakingAt(c.t) ? MUSIC_DUCK : MUSIC_BASE;
        m.volume = clamp(m.volume + (target - m.volume) * Math.min(1, dt * 4));
      }
      if (now - lastBackground > 1000 / 18 && (c.playing || Math.abs(c.t - lastT) > .01 || now < 2500)) {
        let impulse = 0;
        STAMPS.forEach((s) => { const d = c.t - s; if (d > 0 && d < 1.8) impulse += Math.exp(-d * 3.5); });
        background.rip = [.5, .5, -99];
        RIPPLES.forEach(([at, x, y]) => { if (c.t >= at) background.rip = [x, y, at]; });
        let wipe = 0;
        SCENE_ORDER.slice(1).forEach((id) => { const s = sceneRange(id).start, p = seg(c.t, s - .9, s + 1.25); if (p > 0 && p < 1) wipe = p; });
        background.render(c.t, MOODS[sceneAt(c.t)], Math.min(1, impulse), wipe, Math.min(.1, (now - lastBackground) / 1000));
        lastBackground = now; lastT = c.t;
      }
      if (c.playing && now - lastVisual >= 1000 / 30) { setT(c.t); lastVisual = now; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); background.dispose(); };
  }, []);

  useEffect(() => {
    if (vo.current) vo.current.muted = muted;
    if (music.current) music.current.muted = muted;
  }, [muted]);
  useEffect(() => {
    const keydown = (e: KeyboardEvent) => {
      if (chaptersOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.matches("input, textarea, select, [contenteditable=true]")) return;
      if (e.code === "Space" && target.closest("button")) return;
      switch (e.code) {
        case "Space": case "KeyK": e.preventDefault(); if (!startedRef.current) enter(); else toggle(); break;
        case "ArrowRight": e.preventDefault(); seek(clock.current.t + 5); break;
        case "ArrowLeft": e.preventDefault(); seek(clock.current.t - 5); break;
        case "KeyC": setSubs((s) => !s); break;
        case "KeyM": setMuted((s) => !s); break;
        case "KeyF": fullscreen(); break;
        default: return;
      }
      wake();
    };
    const visibility = () => { if (document.hidden && clock.current.playing) pause(); };
    window.addEventListener("keydown", keydown); document.addEventListener("visibilitychange", visibility);
    return () => { window.removeEventListener("keydown", keydown); document.removeEventListener("visibilitychange", visibility); };
  }, [chaptersOpen, enter, fullscreen, pause, seek, toggle, wake]);
  useEffect(() => {
    if (new URLSearchParams(location.search).has("debug")) {
      (window as unknown as { __wx: unknown }).__wx = { seek, pause, play, start: () => { startedRef.current = true; setStarted(true); }, state: () => ({ ...clock.current }) };
    }
  }, [seek, pause, play]);

  const sid = sceneAt(t), showUi = !playing || !idle || chaptersOpen;
  const variables = { "--film-top": `${layout.top}px`, "--film-height": `${layout.filmHeight}px` } as CSSProperties;
  return (
    <div className={`root${layout.portrait ? " portrait" : ""}${started ? " has-started" : ""}${showUi ? " ui-visible" : ""}`} style={variables} onPointerMove={wake} onTouchStart={wake}>
      <canvas ref={bgCanvas} className="bg" aria-hidden="true" />
      <audio ref={vo} src={asset("audio/narration.mp3")} preload="auto" onError={() => { clock.current.audio = false; announce("旁白载入失败，画面与字幕可继续播放。"); }} />
      <audio ref={music} src={asset("audio/music.mp3")} preload="auto" />
      <svg width={0} height={0} className="svg-defs" aria-hidden="true"><filter id="seal-rough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="2" /></filter></svg>
      {started && !ended && <>
        <div className="stage" style={{ transform: `translateX(-50%) scale(${layout.scale})` }} onClick={toggle} aria-label="点按画面播放或暂停">
          <SceneStack t={t} sid={sid} fontsReady={ready} /><ChapterCard t={t} />
        </div>
        {layout.portrait && <div className="portrait-heading"><span>万象天账</span><strong>{CHAPTERS.find((c) => c.id === sid)?.name}</strong><i /></div>}
        {subs && <Captions t={t} />}
        <PlayerControls t={t} playing={playing} muted={muted} subs={subs} visible={showUi} chaptersOpen={chaptersOpen} onPlay={toggle} onSeek={seek}
          onMute={() => { if (!clock.current.audio && clock.current.playing) { setMuted(false); play(); } else setMuted((s) => !s); wake(); }} onSubs={() => { setSubs((s) => !s); wake(); }} onChapters={openChapters} onFullscreen={fullscreen} onWake={wake} />
        {!playing && !chaptersOpen && <button className="pause-indicator" type="button" onClick={play} aria-label="继续播放"><span /><small>继续开册</small></button>}
      </>}
      {(!started || leaving) && <Cover ready={ready} leaving={leaving} onStart={enter} onChapters={openChapters} />}
      {ended && <EndScreen onReplay={() => { seek(0); play(); }} onJump={jump} />}
      {chaptersOpen && <ChapterSheet active={sid} onClose={closeChapters} onJump={jump} />}
      {notice && <div className="player-notice" role="status">{notice}</div>}
    </div>
  );
}

function SceneStack({ t, sid, fontsReady }: { t: number; sid: SceneId; fontsReady: boolean }) {
  const index = SCENE_ORDER.indexOf(sid);
  const ids = index > 0 && t < sceneRange(sid).start + 1.15 ? [SCENE_ORDER[index - 1], sid] : [sid];
  const rendered = new Set<string>();
  return <>{ids.map((id) => {
    const key = ["book", "cities", "wuzi"].includes(id) ? "book-group" : id;
    if (rendered.has(key)) return null;
    rendered.add(key);
    switch (id) {
      case "prologue": return <Prologue key={key} t={t} />;
      case "moxu": return <Moxu key={key} t={t} />;
      case "layers": return <Layers key={key} t={t} />;
      case "book": case "cities": case "wuzi": return <BookScenes key={key} t={t} fontsReady={fontsReady} />;
      case "laws": return <Laws key={key} t={t} />;
      case "pillars": return <Pillars key={key} t={t} />;
      case "beings": return <Beings key={key} t={t} />;
      case "levels": return <Levels key={key} t={t} />;
      case "eras": return <Eras key={key} t={t} />;
      case "suiling": return <Suiling key={key} t={t} />;
      case "nianjie": return <Nianjie key={key} t={t} />;
      case "now": return <Now key={key} t={t} />;
      case "finale": return <Finale key={key} t={t} />;
    }
  })}</>;
}
function ChapterCard({ t }: { t: number }) {
  const sid = sceneAt(t), c = CHAPTERS.find((x) => x.id === sid)!, range = sceneRange(sid);
  const p = eo3(seg(t, range.start + .4, range.start + 1.4)) * (1 - seg(t, range.end - 1.2, range.end - .4));
  return <div className="chapcard" style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}><span className="no">{c.no}</span><span className="nm">{c.name}</span></div>;
}

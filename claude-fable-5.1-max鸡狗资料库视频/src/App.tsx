import { useEffect, useRef, useState } from 'react';
import Background from './video/Background';
import Atmosphere from './video/Atmosphere';
import Particles from './video/Particles';
import Chrome from './video/Chrome';
import { useClock, clock } from './video/clock';
import { asset } from './assets.gen';
import { bar, DURATION, fmtTime } from './video/timeline';
import { SceneOpen, SceneTitle, SceneNumbers } from './video/scenes/Intro';
import { SceneTree } from './video/scenes/Tree';
import { SceneBand, Curtain } from './video/scenes/Band';
import { SceneFeatures } from './video/scenes/Features';
import { SceneWeb } from './video/scenes/Web';
import { SceneDevices } from './video/scenes/Devices';
import { SceneEnd } from './video/scenes/End';
function StartOverlay({ ready }: { ready: boolean }) {
  const [leaving, setLeaving] = useState(false);
  const start = () => { if (!ready) return; setLeaving(true); clock.play(); };
  return (
    <div className={'start' + (leaving ? ' leaving' : '')} onClick={start}>
      <div className="start-art" aria-hidden="true">
        <div className="start-art-blue"><img src={asset('images/chars/tomori.jpg')} alt="" /></div>
        <div className="start-art-red"><img src={asset('images/official/mujica-hero.jpg')} alt="" /></div>
        <div className="start-art-seam" />
      </div>
      <div className="start-kicker">WEBSITE TRAILER · 网站宣传片</div>
      <div className="start-names">
        <span className="wm wm-mygo"><span>MyGO</span><span className="bangs">!!!!!</span></span>
        <span className="wm-x small">×</span>
        <span className="wm wm-mujica">Ave Mujica</span>
      </div>
      <div className="start-main">资料库</div>
      <p className="start-line">从迷失的声音，到假面之后的故事。</p>
      <button type="button" className={'start-play' + (ready ? ' ready' : '')} aria-label="播放宣传片" disabled={!ready} onClick={(e) => { e.stopPropagation(); start(); }}>
        <span className="ring" /><span className="ring r2" />
        <svg viewBox="0 0 24 24" width="40%" height="40%" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
      </button>
      <div className="start-meta">{ready ? '点击播放' : '准备画面…'} · {fmtTime(DURATION)} · 原创配乐</div>
      <div className="start-keys"><kbd>空格</kbd> 播放 / 暂停 <kbd>←</kbd><kbd>→</kbd> 快退 / 快进 5 秒 <kbd>M</kbd> 静音 <kbd>F</kbd> 全屏</div>
    </div>
  );
}

export default function App({ fontsReady }: { fontsReady: boolean }) {
  const c = useClock();
  const t = c.t;
  const [uiVisible, setUiVisible] = useState(true);
  const idleTimer = useRef(0);
  const [ready, setReady] = useState(false);
  useEffect(() => { if (fontsReady) { const id = window.setTimeout(() => setReady(true), 150); return () => window.clearTimeout(id); } }, [fontsReady]);

  // 鼠标闲置时隐藏控制条
  useEffect(() => {
    const poke = () => {
      setUiVisible(true);
      window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => { if (clock.playing) setUiVisible(false); }, 2600);
    };
    poke();
    window.addEventListener('pointermove', poke);
    window.addEventListener('pointerdown', poke);
    window.addEventListener('keydown', poke);
    return () => { window.removeEventListener('pointermove', poke); window.removeEventListener('pointerdown', poke); window.removeEventListener('keydown', poke); };
  }, []);
  useEffect(() => { if (!c.playing) setUiVisible(true); }, [c.playing]);

  // 键盘
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!clock.started) return;
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); clock.toggle(); }
      else if (e.key === 'ArrowRight') clock.seek(clock.t + 5);
      else if (e.key === 'ArrowLeft') clock.seek(clock.t - 5);
      else if (e.key === 'm' || e.key === 'M') clock.setMuted(!clock.muted);
      else if (e.key === 'f' || e.key === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => undefined); else document.exitFullscreen?.(); }
      else if (e.key === 'Home') clock.seek(0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const started = c.started;
  const inRange = (a: number, b: number, pad = 0.05) => started && t >= a - pad && t < b + pad;
  return (
    <div className={'stage' + (uiVisible ? '' : ' hide-cursor')} onClick={(e) => { if (!started) return; const el = e.target as HTMLElement; if (el.closest('.chrome, a, button')) return; if (window.matchMedia('(pointer: coarse)').matches) { setUiVisible((v) => !v); return; } clock.toggle(); }}>
      <Background />
      <Atmosphere t={t} />
      <Particles />
      <div className="scenes" aria-live="off">
        {inRange(bar(0), bar(3)) && <SceneOpen t={t} />}
        {inRange(bar(3), bar(6)) && <SceneTitle t={t} />}
        {inRange(bar(6), bar(11)) && <SceneNumbers t={t} />}
        {inRange(bar(11), bar(15)) && <SceneTree t={t} />}
        {inRange(bar(15), bar(19), 0.02) && <SceneBand t={t} band="mygo" />}
        {inRange(bar(19), bar(23), 0.02) && <SceneBand t={t} band="mujica" />}
        {inRange(bar(23), bar(29)) && <SceneFeatures t={t} />}
        {inRange(bar(29), bar(33)) && <SceneWeb t={t} />}
        {inRange(bar(33), bar(36)) && <SceneDevices t={t} />}
        {started && t >= bar(36) - 0.05 && <SceneEnd t={t} />}
      </div>
      <Curtain t={t} />
      <div className="vignette" />
      {started && <Chrome visible={uiVisible || !c.playing} />}
      {!started && <StartOverlay ready={ready} />}
    </div>
  );
}

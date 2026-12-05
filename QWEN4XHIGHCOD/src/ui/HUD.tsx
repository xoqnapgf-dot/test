import { useEffect, useRef, useState, memo } from 'react';
import type { Engine } from '../game/engine';
import type { Bus, Snapshot } from '../game/store';
import { TouchControls } from './TouchControls';

export const Icon = {
  pause: <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="3" y="2" width="4" height="12"/><rect x="9" y="2" width="4" height="12"/></svg>,
  sound: (on: boolean) => on
    ? <svg width="17" height="17" viewBox="0 0 17 17" fill="currentColor"><path d="M2 6h3l4-3.5v12L5 11H2z"/><path d="M11 5.5a4 4 0 010 6" stroke="currentColor" strokeWidth="1.6" fill="none"/><path d="M12.8 3.5a7 7 0 010 10" stroke="currentColor" strokeWidth="1.6" fill="none"/></svg>
    : <svg width="17" height="17" viewBox="0 0 17 17" fill="currentColor"><path d="M2 6h3l4-3.5v12L5 11H2z"/><path d="M11 6l5 5M16 6l-5 5" stroke="currentColor" strokeWidth="1.7"/></svg>,
  expand: <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/></svg>,
};

interface FX { id: number; }
let fxId = 0;

function useBusFx<K extends 'popup' | 'banner' | 'feed' | 'damage'>(bus: Bus, event: K, ttl: number, max: number) {
  const [items, setItems] = useState<(FX & Record<string, unknown>)[]>([]);
  useEffect(() => {
    const timers: number[] = [];
    const off = bus.on(event, (p) => {
      const id = ++fxId;
      setItems(prev => [...prev.slice(-(max - 1)), { id, ...(p as object) }]);
      timers.push(window.setTimeout(() => setItems(prev => prev.filter(i => i.id !== id)), ttl));
    });
    return () => { off(); timers.forEach(clearTimeout); };
  }, [bus, event, ttl, max]);
  return items as (FX & Record<string, never>)[];
}

const Hitmarker = memo(function Hitmarker({ bus }: { bus: Bus }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => bus.on('hit', ({ kill }) => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove('show', 'kill');
    void el.offsetWidth;
    if (kill) el.classList.add('kill');
    el.classList.add('show');
  }), [bus]);
  return <div ref={ref} className="hitmark"><i /><i /><i /><i /></div>;
});

const Minimap = memo(function Minimap({ engine }: { engine: Engine }) {
  return (
    <div className="minimap-ring" style={{ width: 'var(--mm-size)', height: 'var(--mm-size)' }}>
      <canvas ref={cv => engine.attachMinimap(cv)} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
});

export function HUD({ engine, snap, bus, onSettings }: { engine: Engine; snap: Snapshot; bus: Bus; onSettings: () => void }) {
  const { hud, settings, touch, screen, intermission, countdown } = snap;
  const popups = useBusFx(bus, 'popup', 960, 12);
  const banners = useBusFx(bus, 'banner', 2550, 2);
  const feed = useBusFx(bus, 'feed', 4100, 4);
  const dirs = useBusFx(bus, 'damage', 950, 3);
  const [rotateDismissed, setRotateDismissed] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [fsOk] = useState(() => !!document.documentElement.requestFullscreen);

  useEffect(() => {
    const mq = window.matchMedia('(orientation: portrait)');
    const fn = () => setPortrait(mq.matches);
    fn();
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  const thermalColor = hud.thermal === 2 ? 'var(--c-bad)' : hud.thermal === 1 ? 'var(--c-acc2)' : 'var(--c-good)';
  const playing = screen === 'playing' || screen === 'countdown';
  const mmSize = touch ? (portrait ? 92 : 106) : 136;

  return (
    <div className="hud-layer" style={{ '--mm-size': `${mmSize}px` } as React.CSSProperties}>
      {/* vignettes */}
      <div className="over-edge" />
      <div className="dmg-vignette" />
      <div className="lowhp-vignette" />
      {dirs.map(d => (
        <div key={d.id} className="dmg-dir" style={{ transform: `rotate(${(d as unknown as { angle: number }).angle}rad)` }} />
      ))}

      {/* top-left: minimap + streak chips */}
      <div className="absolute flex flex-col gap-2" style={{ top: 'calc(10px + var(--sat))', left: 'calc(12px + var(--sal))' }}>
        <Minimap engine={engine} />
        {hud.uavT > 0 && (
          <div className="hud-chip streak-chip" style={{ color: 'var(--c-info)' }}>
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor"><circle cx="6" cy="6" r="5"/><circle cx="6" cy="6" r="2"/><path d="M6 6L10 2"/></svg>
            UAV {Math.ceil(hud.uavT)}s
          </div>
        )}
        {hud.overT > 0 && (
          <div className="hud-chip streak-chip" style={{ color: 'var(--c-acc2)' }}>
            <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M7 0L2 7h3l-1 5 5-7H6z"/></svg>
            OVERDRIVE {Math.ceil(hud.overT)}s
          </div>
        )}
      </div>

      {/* top-center: wave / score */}
      <div className="absolute left-1/2 -translate-x-1/2 flex items-start gap-2" style={{ top: 'calc(10px + var(--sat))' }}>
        {portrait ? (
          <div className="hud-chip px-3 py-1.5 text-center">
            <div className="font-display" style={{ fontSize: 16, letterSpacing: '0.12em', color: 'var(--c-acc2)', whiteSpace: 'nowrap' }}>
              {intermission > 0 ? `NEXT ${intermission}s` : `WAVE ${Math.max(1, hud.wave)}`}
            </div>
            <div className="font-mono" style={{ fontSize: 9, color: 'var(--c-dim)', whiteSpace: 'nowrap' }}>
              {hud.score.toLocaleString()} PTS · {hud.left} LEFT
            </div>
          </div>
        ) : (
          <>
            <div className="hud-chip px-4 py-1.5 text-center">
              <div className="font-display" style={{ fontSize: 19, letterSpacing: '0.14em', color: 'var(--c-acc2)', whiteSpace: 'nowrap' }}>
                {intermission > 0 ? `NEXT WAVE ${intermission}` : `WAVE ${Math.max(1, hud.wave)}`}
              </div>
              <div className="font-mono" style={{ fontSize: 10, color: 'var(--c-dim)', letterSpacing: '0.1em' }}>
                HOSTILES {hud.left}
              </div>
            </div>
            <div className="hud-chip px-4 py-1.5 text-center">
              <div className="font-mono" style={{ fontSize: 17, color: 'var(--c-text)' }}>{hud.score.toLocaleString()}</div>
              <div className="font-mono" style={{ fontSize: 10, color: 'var(--c-dim)', letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>
                KILLS {hud.kills}{hud.streak >= 3 ? ` · ${hud.streak} STREAK` : ''}
              </div>
            </div>
          </>
        )}
      </div>

      {/* top-right: buttons + perf + feed */}
      <div className="absolute flex flex-col items-end gap-2" style={{ top: 'calc(10px + var(--sat))', right: 'calc(12px + var(--sar))' }}>
        <div className="flex gap-1.5">
          {fsOk && (
            <button className="icon-btn hud-chip clickable" aria-label="Fullscreen"
              onClick={() => {
                if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
                else document.documentElement.requestFullscreen().catch(() => {});
              }}>{Icon.expand}</button>
          )}
          <button className="icon-btn hud-chip clickable" aria-label="Sound"
            onClick={() => engine.updateSettings({ muted: !settings.muted })}>
            {Icon.sound(!settings.muted)}
          </button>
          <button className="icon-btn hud-chip clickable" aria-label="Pause" onClick={() => engine.pause()}>{Icon.pause}</button>
        </div>
        {settings.showPerf && (
          <button className={`perf-chip hud-chip clickable ${portrait ? 'perf-portrait' : ''}`} onClick={onSettings} aria-label="Performance settings">
            <span className="perf-dot" style={{ background: thermalColor, boxShadow: `0 0 6px ${thermalColor}` }} />
            {hud.fps} FPS · {Math.round(hud.res * 100)}% · {hud.fpsTarget}
            {hud.thermal > 0 ? ' · GUARD' : ''}
          </button>
        )}
        <div className="flex flex-col items-end gap-1 mt-1">
          {feed.map(f => {
            const item = f as unknown as { id: number; text: string; head: boolean; you: boolean };
            return (
              <div key={item.id} className={`feed-item ${item.you ? '' : 'enemy'}`}>
                {item.head && <span style={{ color: 'var(--c-acc2)' }}>◆ </span>}
                {item.text}
              </div>
            );
          })}
        </div>
      </div>

      {/* crosshair + hitmarker */}
      {playing && (
        <>
          <div className="xhair"><i className="l" /><i className="r" /><i className="t" /><i className="b" /><i className="dot" /></div>
          <Hitmarker bus={bus} />
        </>
      )}

      {/* banners */}
      <div className="banner-wrap">
        {banners.map(b => {
          const item = b as unknown as { id: number; title: string; sub?: string; tone: string };
          return (
            <div key={item.id} className={`banner ${item.tone}`}>
              <h2>{item.title}</h2>
              {item.sub && <p>{item.sub}</p>}
            </div>
          );
        })}
      </div>

      {/* score popups */}
      {popups.map(p => {
        const item = p as unknown as { id: number; text: string; x: number; y: number; kind: string };
        return <div key={item.id} className={`popup ${item.kind}`} style={{ left: item.x, top: item.y }}>{item.text}</div>;
      })}

      {/* countdown */}
      {screen === 'countdown' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div key={countdown} className="count-num">{countdown}</div>
          <div className="font-display" style={{ letterSpacing: '0.4em', color: 'var(--c-dim)', fontSize: 14 }}>HOLD THE PLAZA</div>
        </div>
      )}

      {/* health bottom-center */}
      <div className="absolute -translate-x-1/2 hp-wrap" style={{ bottom: 'calc(10px + var(--sab))', left: touch && !portrait ? '38%' : '50%' }}>
        <div className="flex items-end justify-between mb-1">
          <span className="font-display hud-shadow" style={{ fontSize: 13, letterSpacing: '0.2em', color: hud.hp < 35 ? 'var(--c-bad)' : '#cfd8bd' }}>INTEGRITY</span>
          <span className="font-mono hud-shadow" style={{ fontSize: 15, color: hud.hp < 35 ? 'var(--c-bad)' : 'var(--c-text)' }}>{hud.hp}</span>
        </div>
        <div className="hp-bar"><div className={`hp-fill ${hud.hp < 35 ? 'low' : ''}`} style={{ width: `${hud.hp}%` }} /></div>
      </div>

      {/* ammo */}
      <div className="absolute text-right" style={touch
        ? (portrait
          ? { right: 'calc(18px + var(--sar))', bottom: 'calc(272px + var(--sab))' }
          : { right: 'calc(206px + var(--sar))', bottom: 'calc(14px + var(--sab))' })
        : { right: 'calc(26px + var(--sar))', bottom: 'calc(22px + var(--sab))' }}>
        <div className="font-display hud-shadow" style={{ fontSize: 10, letterSpacing: '0.32em', color: '#cfd8bd' }}>VK-7 · ASSAULT</div>
        <div className={`ammo-num font-display ${hud.ammo === 0 ? 'empty' : ''}`} style={{ color: hud.ammo === 0 ? undefined : hud.ammo <= 8 ? 'var(--c-acc2)' : 'var(--c-text)' }}>
          {hud.ammo}<span style={{ fontSize: '0.42em', color: 'var(--c-dim)' }}> / ∞</span>
        </div>
        {hud.reloading ? (
          <div className="reload-track"><div className="reload-bar" /></div>
        ) : (
          <div className="font-mono hud-shadow" style={{ fontSize: 9.5, color: '#cfd8bd', letterSpacing: '0.14em', marginTop: 4 }}>
            {touch ? 'AUTO' : 'LMB FIRE · RMB AIM · R RELOAD'}
          </div>
        )}
      </div>

      {/* rotate hint */}
      {touch && portrait && playing && !rotateDismissed && (
        <button className="hud-chip clickable absolute left-1/2 -translate-x-1/2 px-4 py-2"
          style={{ top: 'calc(62px + var(--sat))', fontSize: 11, letterSpacing: '0.12em', color: 'var(--c-acc2)', zIndex: 25 }}
          onClick={() => setRotateDismissed(true)}>
          ↻ LANDSCAPE RECOMMENDED — TAP TO DISMISS
        </button>
      )}

      {/* touch controls */}
      {touch && playing && <TouchControls engine={engine} ads={hud.ads} portrait={portrait} />}
    </div>
  );
}
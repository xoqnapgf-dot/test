import { useEffect, useState } from 'react';
import type { Engine } from '../game/engine';
import { DIFF_INFO, DEFAULT_SETTINGS, xpForLevel, type Bus, type Difficulty, type Snapshot } from '../game/store';
import { Icon } from './HUD';

const Cube = ({ size = 54 }: { size?: number }) => (
  <svg className="logo-cube" width={size} height={size} viewBox="0 0 64 64">
    <polygon points="32,4 58,18 32,32 6,18" fill="#ffc233" />
    <polygon points="6,18 32,32 32,60 6,46" fill="#e06a10" />
    <polygon points="58,18 32,32 32,60 58,46" fill="#a34a08" />
    <polygon points="32,4 58,18 32,32 6,18" fill="none" stroke="#2a1504" strokeWidth="1.6" />
  </svg>
);

// Hand-built 5px block glyphs — the logotype is voxel geometry, not a font.
const GLYPHS: Record<string, string[]> = {
  B: ['11110', '10001', '11110', '10001', '11110'],
  L: ['10000', '10000', '10000', '10000', '11111'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  C: ['01111', '10000', '10000', '10000', '01111'],
  K: ['10001', '10010', '11100', '10010', '10001'],
  S: ['01111', '10000', '01110', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100'],
  R: ['11110', '10001', '11110', '10010', '10001'],
  I: ['111', '010', '010', '010', '111'],
  E: ['11111', '10000', '11110', '10000', '11111'],
};
function PixelWord({ maxWidth = 430 }: { maxWidth?: number }) {
  const words = [['B', 'L', 'O', 'C', 'K'], ['S', 'T', 'R', 'I', 'K', 'E']];
  const fills = ['#e9edda', '#ff8c2e'];
  let x = 0;
  const rects: { x: number; y: number; f: string }[] = [];
  words.forEach((word, wi) => {
    word.forEach(ch => {
      const g = GLYPHS[ch];
      for (let r = 0; r < 5; r++) for (let c = 0; c < g[r].length; c++) {
        if (g[r][c] === '1') rects.push({ x: x + c, y: r, f: fills[wi] });
      }
      x += g[0].length + 1;
    });
    x += 2;
  });
  const total = x - 2;
  return (
    <svg viewBox={`-0.4 -0.4 ${total + 1.2} 6.4`} className="pixel-word" style={{ width: '100%', maxWidth, display: 'block' }}
      shapeRendering="crispEdges" role="img" aria-label="BLOCKSTRIKE">
      <g transform="translate(0.42,0.42)" opacity="0.55">
        {rects.map((r, i) => <rect key={i} x={r.x} y={r.y} width="1.02" height="1.02" fill="#120a03" />)}
      </g>
      {rects.map((r, i) => <rect key={i} x={r.x} y={r.y} width="1.02" height="1.02" fill={r.f} />)}
      {rects.map((r, i) => <rect key={`h${i}`} x={r.x} y={r.y} width="1.02" height="0.22" fill="#ffffff" opacity="0.18" />)}
    </svg>
  );
}

export function BootScreen({ snap }: { snap: Snapshot }) {
  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-6" style={{ background: 'var(--c-bg)' }}>
      <div className="grain" />
<Cube size={72} />
      <PixelWord maxWidth={280} />
      <div style={{ width: 'min(340px, 80vw)' }}>
        <div className="boot-bar"><div className="boot-fill" style={{ width: `${Math.round(snap.bootP * 100)}%` }} /></div>
        <div className="font-mono mt-3 text-center" style={{ fontSize: 11, letterSpacing: '0.22em', color: 'var(--c-dim)' }}>
          {snap.bootLabel}
        </div>
      </div>
      <div style={{ fontSize: 11, color: 'var(--c-dim)', letterSpacing: '0.08em' }}>
        TIP · Auto-step climbs one-block ledges — keep moving
      </div>
    </div>
  );
}

export function ErrorScreen({ msg }: { msg: string }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-6" style={{ background: 'var(--c-bg)' }}>
      <div className="panel p-8 text-center" style={{ maxWidth: 440 }}>
        <div className="font-display" style={{ fontSize: 30, color: 'var(--c-bad)', letterSpacing: '0.1em' }}>RENDERER OFFLINE</div>
        <p style={{ fontSize: 13, color: 'var(--c-dim)', lineHeight: 1.7 }}>{msg}</p>
        <button className="btn btn-primary mt-4" onClick={() => location.reload()}>RETRY</button>
      </div>
    </div>
  );
}

export function MainMenu({ engine, snap, onSettings, onHelp }: { engine: Engine; snap: Snapshot; onSettings: () => void; onHelp: () => void }) {
  const { meta, difficulty, settings } = snap;
  const need = xpForLevel(meta.level);
  const click = () => engine.sfx.click();
  return (
    <div className="absolute inset-0 z-30">
      <div className="menu-scrim" />
      <div className="grain" />
      <div className="absolute inset-0 scroll-y">
        <div className="min-h-full flex flex-col">
          <div className="flex-1 flex items-center justify-center px-5 py-8 menu-pad">
            <div className="grid gap-8 items-center w-full menu-grid" style={{ maxWidth: 980, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
              {/* brand + service record */}
              <div>
                <div className="mb-3" style={{ maxWidth: 430 }}>
                  <PixelWord />
                  <div className="flex items-center gap-3 mt-4">
                    <Cube size={34} />
                    <div className="font-mono" style={{ fontSize: 11, letterSpacing: '0.34em', color: 'var(--c-acc2)' }}>
                      VOXEL FRONTLINE OPERATIONS
                    </div>
                  </div>
                </div>
                <p className="menu-desc" style={{ fontSize: 13, color: 'var(--c-dim)', lineHeight: 1.7, maxWidth: 400, margin: '14px 0 20px' }}>
                  Hold the plaza against waves of the EMBER CELL. Every block, bullet and sound is
                  generated in code — and the engine actively fights overheating while you fight them.
                </p>
                <div className="panel p-4" style={{ maxWidth: 400 }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display" style={{ fontSize: 15, letterSpacing: '0.16em' }}>
                      OPERATOR LEVEL <span style={{ color: 'var(--c-acc2)' }}>{meta.level}</span>
                    </span>
                    <span className="font-mono" style={{ fontSize: 10, color: 'var(--c-dim)' }}>{meta.xp}/{need} XP</span>
                  </div>
                  <div className="xpbar"><div style={{ width: `${Math.min(100, (meta.xp / need) * 100)}%` }} /></div>
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    <div className="stat-cell"><div className="v" style={{ color: 'var(--c-acc2)' }}>{meta.best.toLocaleString()}</div><div className="k">BEST SCORE</div></div>
                    <div className="stat-cell"><div className="v">{meta.kills}</div><div className="k">TOTAL KILLS</div></div>
                    <div className="stat-cell"><div className="v">{meta.games}</div><div className="k">SORTIES</div></div>
                  </div>
                </div>
              </div>
              {/* deployment */}
              <div className="panel panel-blur p-5">
                <div className="section-title" style={{ marginTop: 0 }}>DEPLOYMENT · FRONTLINE</div>
                <div className="flex flex-col gap-2 mt-3">
                  {(Object.keys(DIFF_INFO) as Difficulty[]).map(d => (
                    <button key={d}
                      className="text-left px-4 py-3 transition-all diff-btn"
                      style={{
                        background: difficulty === d ? 'linear-gradient(120deg, rgba(255,140,46,0.22), rgba(255,140,46,0.06))' : 'rgba(19,26,15,0.7)',
                        border: `1px solid ${difficulty === d ? 'rgba(255,150,60,0.6)' : 'var(--c-line)'}`,
                        cursor: 'pointer', color: 'var(--c-text)',
                      }}
                      onClick={() => { engine.setDifficulty(d); click(); }}>
                      <div className="font-display" style={{ fontSize: 16, letterSpacing: '0.14em', color: difficulty === d ? 'var(--c-acc)' : 'var(--c-text)' }}>
                        {DIFF_INFO[d].label}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--c-dim)', marginTop: 2 }}>{DIFF_INFO[d].desc}</div>
                    </button>
                  ))}
                </div>
                <button className="btn btn-primary btn-big w-full mt-4" onClick={() => engine.startGame(difficulty)}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M3 2l12 7-12 7z" /></svg>
                  DEPLOY
                </button>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <button className="btn btn-ghost" onClick={() => { onSettings(); click(); }}>SETTINGS</button>
                  <button className="btn btn-ghost" onClick={() => { onHelp(); click(); }}>HOW TO PLAY</button>
                </div>
              </div>
            </div>
          </div>
          {/* footer */}
          <div className="flex flex-wrap items-center justify-center gap-3 px-4 pb-4" style={{ paddingBottom: 'calc(14px + var(--sab))' }}>
            <div className="hud-chip px-3 py-1.5 font-mono" style={{ fontSize: 10, letterSpacing: '0.12em', color: 'var(--c-good)' }}>
              ❄ THERMAL GUARD {settings.thermal ? 'ACTIVE' : 'OFF'} · FRAME CAP {settings.fpsTarget} · ADAPTIVE RES {settings.autoRes ? 'ON' : 'FIXED'}
            </div>
            <button className="hud-chip px-3 py-1.5 flex items-center gap-2" style={{ fontSize: 10, letterSpacing: '0.12em', color: 'var(--c-dim)', cursor: 'pointer' }}
              onClick={() => { engine.sfx.ensure(); engine.updateSettings({ muted: !settings.muted }); }}>
              {Icon.sound(!settings.muted)} {settings.muted ? 'SOUND OFF' : 'SOUND ON'}
            </button>
            <div className="font-mono" style={{ fontSize: 10, color: 'var(--c-dim)', letterSpacing: '0.1em' }}>
              v1.0 · 100% PROCEDURAL · ZERO EXTERNAL ASSETS
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PauseOverlay({ engine, snap, onSettings }: { engine: Engine; snap: Snapshot; onSettings: () => void }) {
  const { hud } = snap;
  return (
    <div className="overlay-scrim flex items-center justify-center p-4">
      <div className="panel p-6 w-full scroll-y" style={{ maxWidth: 400, maxHeight: '92vh' }}>
        <div className="font-display" style={{ fontSize: 38, letterSpacing: '0.12em' }}>PAUSED</div>
        <div className="font-mono mt-1" style={{ fontSize: 10.5, color: 'var(--c-good)', letterSpacing: '0.08em', lineHeight: 1.8 }}>
          ❄ GPU HALTED · 0 DRAW CALLS WHILE PAUSED<br />
          CAP {hud.fpsTarget} FPS · RES {Math.round(hud.res * 100)}% · {hud.thermal === 2 ? 'COOLING DOWN' : hud.thermal === 1 ? 'WARM' : 'THERMALS NOMINAL'}
        </div>
        <div className="flex flex-col gap-2 mt-5">
          <button className="btn btn-primary" onClick={() => engine.resume()}>RESUME</button>
          <button className="btn" onClick={() => engine.restart()}>RESTART MISSION</button>
          <button className="btn" onClick={onSettings}>SETTINGS</button>
          <button className="btn btn-danger" onClick={() => engine.quitToMenu()}>ABANDON MISSION</button>
        </div>
        {!snap.touch && (
          <div className="mt-4" style={{ fontSize: 11, color: 'var(--c-dim)', lineHeight: 2 }}>
            <span className="kbd">W A S D</span> move · <span className="kbd">MOUSE</span> aim · <span className="kbd">LMB</span> fire · <span className="kbd">RMB</span> ADS · <span className="kbd">SPACE</span> jump · <span className="kbd">R</span> reload
          </div>
        )}
      </div>
    </div>
  );
}

function fmtTime(s: number) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${m}:${String(ss).padStart(2, '0')}`;
}

export function DebriefOverlay({ engine, snap }: { engine: Engine; snap: Snapshot }) {
  const d = snap.debrief;
  const [xpW, setXpW] = useState(0);
  const need = xpForLevel(snap.meta.level);
  useEffect(() => {
    const t = setTimeout(() => setXpW(Math.min(100, (snap.meta.xp / need) * 100)), 300);
    return () => clearTimeout(t);
  }, [snap.meta.xp, need]);
  if (!d) return null;
  return (
    <div className="overlay-scrim flex items-center justify-center p-4">
      <div className="panel p-6 w-full scroll-y text-center" style={{ maxWidth: 540, maxHeight: '94vh' }}>
        <div className="font-display" style={{ fontSize: 'clamp(40px, 9vmin, 60px)', color: 'var(--c-bad)', letterSpacing: '0.16em', textShadow: '0 0 34px rgba(255,75,58,0.4)' }}>
          K.I.A.
        </div>
        <div className="font-mono" style={{ fontSize: 10, letterSpacing: '0.3em', color: 'var(--c-dim)' }}>MISSION DEBRIEF · FRONTLINE</div>
        {d.newBest && (
          <div className="hud-chip inline-block px-4 py-1 mt-3 font-display" style={{ color: 'var(--c-acc2)', fontSize: 13, letterSpacing: '0.2em' }}>
            ★ NEW RECORD
          </div>
        )}
        <div className="font-display mt-2" style={{ fontSize: 'clamp(38px, 8vmin, 54px)', color: 'var(--c-acc2)' }}>
          {d.score.toLocaleString()}
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="stat-cell"><div className="v">{d.kills}</div><div className="k">KILLS</div></div>
          <div className="stat-cell"><div className="v" style={{ color: 'var(--c-acc2)' }}>{d.headshots}</div><div className="k">HEADSHOTS</div></div>
          <div className="stat-cell"><div className="v">{d.waves}</div><div className="k">WAVES</div></div>
          <div className="stat-cell"><div className="v">{d.accuracy}%</div><div className="k">ACCURACY</div></div>
          <div className="stat-cell"><div className="v">×{Math.max(1, d.bestMulti)}</div><div className="k">BEST MULTI</div></div>
          <div className="stat-cell"><div className="v">{fmtTime(d.time)}</div><div className="k">SURVIVED</div></div>
        </div>
        <div className="mt-4 text-left">
          <div className="flex justify-between mb-1">
            <span className="font-display" style={{ fontSize: 12, letterSpacing: '0.18em' }}>LEVEL {snap.meta.level}</span>
            <span className="font-mono" style={{ fontSize: 11, color: 'var(--c-good)' }}>+{d.xpGain} XP</span>
          </div>
          <div className="xpbar"><div style={{ width: `${xpW}%` }} /></div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-5">
          <button className="btn btn-primary" onClick={() => engine.restart()}>REDEPLOY</button>
          <button className="btn" onClick={() => engine.quitToMenu()}>MAIN MENU</button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="setting-row">
      <div>
        <div className="setting-label">{label}</div>
        {hint && <div className="setting-hint">{hint}</div>}
      </div>
      {children}
    </div>
  );
}
function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return <button className="switch" data-on={on} aria-pressed={on} onClick={() => onChange(!on)} />;
}
function Range({ value, min, max, step, onChange, disabled, fmt }: { value: number; min: number; max: number; step: number; onChange: (v: number) => void; disabled?: boolean; fmt?: (v: number) => string }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex items-center gap-3" style={{ minWidth: 190 }}>
      <input type="range" className="rng" min={min} max={max} step={step} value={value} disabled={disabled}
        style={{ '--val': `${pct}%` } as React.CSSProperties}
        onChange={e => onChange(Number(e.target.value))} />
      <span className="font-mono" style={{ fontSize: 11, color: 'var(--c-acc2)', width: 44, textAlign: 'right' }}>
        {fmt ? fmt(value) : value}
      </span>
    </div>
  );
}

export function SettingsModal({ engine, snap, onClose }: { engine: Engine; snap: Snapshot; onClose: () => void }) {
  const s = snap.settings;
  const set = (p: Partial<typeof s>) => engine.updateSettings(p);
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="panel w-full flex flex-col" style={{ maxWidth: 520, maxHeight: '88vh' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="font-display" style={{ fontSize: 24, letterSpacing: '0.14em' }}>SETTINGS</div>
          <button className="icon-btn hud-chip" onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2"><path d="M2 2l10 10M12 2L2 12" /></svg>
          </button>
        </div>
        <div className="scroll-y px-5 pb-5" style={{ minHeight: 0 }}>
          <div className="section-title">THERMAL + PERFORMANCE</div>
          <Row label="Frame rate cap" hint="Lower cap = dramatically less heat">
            <div className="seg" style={{ minWidth: 210 }}>
              {[30, 45, 60, 90].map(f => (
                <button key={f} data-on={s.fpsTarget === f} onClick={() => set({ fpsTarget: f })}>
                  {f}<small>{f === 30 ? 'ECO' : f === 45 ? 'COOL' : f === 60 ? 'SMOOTH' : 'MAX'}</small>
                </button>
              ))}
            </div>
          </Row>
          <Row label="Thermal Guard" hint="Auto-lowers resolution & FPS before the device throttles">
            <Toggle on={s.thermal} onChange={v => set({ thermal: v })} />
          </Row>
          <Row label="Adaptive resolution" hint="Dynamic render scale, geometry stays crisp">
            <Toggle on={s.autoRes} onChange={v => set({ autoRes: v })} />
          </Row>
          <Row label="Render scale" hint={s.autoRes ? 'Managed by Thermal Guard' : 'Manual pixel ratio'}>
            <Range value={Math.round((s.autoRes ? snap.hud.res : s.resScale) * 100)} min={50} max={100} step={5}
              disabled={s.autoRes} onChange={v => set({ resScale: v / 100 })} fmt={v => `${v}%`} />
          </Row>
          <Row label="Effects quality" hint="Particles, clouds, tracer density">
            <div className="seg" style={{ minWidth: 170 }}>
              {(['low', 'medium', 'high'] as const).map(q => (
                <button key={q} data-on={s.quality === q} onClick={() => set({ quality: q })}>{q.toUpperCase()}</button>
              ))}
            </div>
          </Row>
          <div className="section-title">CONTROLS</div>
          <Row label="Look sensitivity">
            <Range value={s.sens} min={0.3} max={2.2} step={0.05} onChange={v => set({ sens: v })} fmt={v => v.toFixed(2)} />
          </Row>
          <Row label="Invert vertical aim">
            <Toggle on={s.invertY} onChange={v => set({ invertY: v })} />
          </Row>
          <div className="section-title">AUDIO</div>
          <Row label="Sound" hint="All effects synthesized in WebAudio">
            <Toggle on={!s.muted} onChange={v => set({ muted: !v })} />
          </Row>
          <Row label="Volume">
            <Range value={Math.round(s.volume * 100)} min={0} max={100} step={5} onChange={v => set({ volume: v / 100 })} fmt={v => `${v}%`} />
          </Row>
          <div className="section-title">INTERFACE</div>
          <Row label="Performance readout" hint="FPS · render scale · guard state">
            <Toggle on={s.showPerf} onChange={v => set({ showPerf: v })} />
          </Row>
          <button className="btn btn-ghost w-full mt-4" onClick={() => set({ ...DEFAULT_SETTINGS })}>RESET DEFAULTS</button>
        </div>
      </div>
    </div>
  );
}

export function HelpModal({ onClose, touch }: { onClose: () => void; touch: boolean }) {
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="panel w-full flex flex-col" style={{ maxWidth: 560, maxHeight: '88vh' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="font-display" style={{ fontSize: 24, letterSpacing: '0.14em' }}>FIELD MANUAL</div>
          <button className="icon-btn hud-chip" onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2"><path d="M2 2l10 10M12 2L2 12" /></svg>
          </button>
        </div>
        <div className="scroll-y px-5 pb-5" style={{ minHeight: 0, fontSize: 12.5, lineHeight: 2, color: 'var(--c-dim)' }}>
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            <div>
              <div className="section-title">TOUCH</div>
              <b style={{ color: 'var(--c-text)' }}>Left half</b> — dynamic joystick, push fully to sprint<br />
              <b style={{ color: 'var(--c-text)' }}>Right half</b> — drag to aim<br />
              <b style={{ color: 'var(--c-text)' }}>FIRE</b> — hold; drag the button to track targets<br />
              <b style={{ color: 'var(--c-text)' }}>AIM</b> — toggle sights · <b style={{ color: 'var(--c-text)' }}>RLD</b> — reload<br />
              Chevrons — jump (auto-steps 1-block ledges)
            </div>
            <div>
              <div className="section-title">KEYBOARD + MOUSE</div>
              <span className="kbd">W A S D</span> move · <span className="kbd">SHIFT</span> sprint<br />
              <span className="kbd">LMB</span> fire · <span className="kbd">RMB</span> aim<br />
              <span className="kbd">SPACE</span> jump · <span className="kbd">R</span> reload<br />
              <span className="kbd">P</span> / <span className="kbd">ESC</span> pause · <span className="kbd">M</span> mute<br />
              {touch ? 'Both input methods work anytime.' : 'Click the battlefield to capture the mouse.'}
            </div>
          </div>
          <div className="section-title">COMBAT DOCTRINE</div>
          Integrity regenerates 4.5s after last hit · Headshots deal ×1.7 ·
          Every 5-kill streak alternates <b style={{ color: 'var(--c-info)' }}>UAV</b> (wallhack minimap) and{' '}
          <b style={{ color: 'var(--c-acc2)' }}>OVERDRIVE</b> (fire-rate + damage boost) ·
          Clearing a wave resupplies ammo and +40 integrity · Multi-kills within 4s pay bonuses.
          <div className="section-title">THERMAL DOCTRINE</div>
          The engine bakes all lighting once, caps shaded pixels, skips whole frames to hold your FPS cap,
          and halts the GPU completely in menus and pause. If sustained load runs hot, Thermal Guard
          trims resolution first, then steps the frame cap down — and restores both when you cool off.
        </div>
      </div>
    </div>
  );
}

export function Toasts({ bus }: { bus: Bus }) {
  const [items, setItems] = useState<{ id: number; text: string; tone: string }[]>([]);
  useEffect(() => {
    let id = 0;
    const timers: number[] = [];
    const off = bus.on('toast', p => {
      const item = { id: ++id, ...p };
      setItems(prev => [...prev.slice(-2), item]);
      timers.push(window.setTimeout(() => setItems(prev => prev.filter(i => i.id !== item.id)), 3450));
    });
    return () => { off(); timers.forEach(clearTimeout); };
  }, [bus]);
  return (
    <div className="absolute left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 pointer-events-none" style={{ top: 'calc(70px + var(--sat))' }}>
      {items.map(i => (
        <div key={i.id} className="toast hud-chip" style={{
          color: i.tone === 'warn' ? 'var(--c-acc2)' : i.tone === 'good' ? 'var(--c-good)' : 'var(--c-info)',
          borderColor: 'var(--c-line)',
        }}>
          {i.tone === 'warn' ? '▲' : i.tone === 'good' ? '✓' : 'ℹ'} {i.text}
        </div>
      ))}
    </div>
  );
}
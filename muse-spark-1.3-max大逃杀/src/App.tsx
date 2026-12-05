import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Game, type HudState, type MinimapState } from './game/Game';
import { getHeight } from './game/world';
import { sfx } from './game/sfx';
import { RARITY_COLORS } from './game/data';

const DEFAULT_HUD: HudState = {
  hp: 100, shield: 0, maxHp: 100,
  mats: { wood: 60, brick: 30, metal: 20 },
  slots: [null, null, null, null, null], cur: 0,
  reloading: null, heal: null,
  kills: 0, alive: 12, placement: 12,
  stormText: 'DROPPING', stormT: 0, phase: 1, totalPhases: 6, inStorm: false,
  buildMode: 'none', buildMat: 'wood',
  prompt: null, aiming: false, scoped: false, spreadPx: 26,
  hitmark: null, feed: [], elim: null, elimT: 0,
  result: null, killer: '',
  dropHint: null, pickaxe: false, time: 0,
  dmgDir: null, lowAmmo: false,
};

function fmtTime(s: number) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${m}:${ss.toString().padStart(2, '0')}`;
}

// ================= MINIMAP =================
function useMapThumb() {
  return useMemo(() => {
    const S = 220, c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(S, S);
    for (let py = 0; py < S; py++) {
      for (let px = 0; px < S; px++) {
        const x = (px / S - 0.5) * 470, z = (py / S - 0.5) * 470;
        const h = getHeight(x, z);
        let r = 0, g = 0, b = 0;
        if (h < -1.5) { r = 13; g = 95; b = 150; }
        else if (h < 0.35) { r = 47; g = 168; b = 224; }
        else if (h < 1.6) { r = 232; g = 209; b = 137; }
        else if (h < 9) { const v = 150 + Math.sin(x * 0.3) * 14; r = 74; g = v; b = 62; }
        else if (h < 14) { r = 120; g = 135; b = 140; }
        else { r = 240; g = 246; b = 255; }
        const i = (py * S + px) * 4;
        img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }, []);
}

function Minimap({ game }: { game: Game }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const thumb = useMapThumb();
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const cv = ref.current;
      if (!cv) return;
      const ctx = cv.getContext('2d')!;
      const S = cv.width;
      const m: MinimapState = game.getMinimap();
      const w2m = (x: number, z: number) => [(x / 470 + 0.5) * S, (z / 470 + 0.5) * S] as const;
      ctx.clearRect(0, 0, S, S);
      ctx.save();
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(thumb, 0, 0, S, S);
      // towns
      ctx.textAlign = 'center';
      for (const t of m.towns) {
        const [x, y] = w2m(t.x, t.z);
        ctx.fillStyle = '#3d2b1f';
        ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(20,16,8,0.85)';
        ctx.font = 'bold 7px sans-serif';
        ctx.fillText(t.name, x, y - 6);
      }
      // storm: shade outside current circle
      const [cx, cy] = w2m(m.storm.cx, m.storm.cz);
      const r = (m.storm.r / 470) * S;
      ctx.fillStyle = 'rgba(109, 40, 217, 0.45)';
      ctx.beginPath();
      ctx.rect(0, 0, S, S);
      ctx.arc(cx, cy, Math.max(r, 1), 0, Math.PI * 2, true);
      ctx.fill('evenodd');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(r, 1), 0, Math.PI * 2); ctx.stroke();
      // next circle
      const [nx, ny] = w2m(m.storm.nx, m.storm.nz);
      const nr = (m.storm.nr / 470) * S;
      ctx.strokeStyle = '#7ef9ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(nx, ny, Math.max(nr, 1), 0, Math.PI * 2); ctx.stroke();
      // chests
      ctx.fillStyle = '#ffd54f';
      for (const ch of m.chests) {
        const [x, y] = w2m(ch.x, ch.z);
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
      // bots (red) — only show within 90m to keep tension
      for (const b of m.bots) {
        const d = Math.hypot(b.x - m.px, b.z - m.pz);
        if (d > 95) continue;
        const [x, y] = w2m(b.x, b.z);
        ctx.fillStyle = '#ff3d3d';
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; ctx.stroke();
      }
      // player arrow
      const [px, py] = w2m(m.px, m.pz);
      const fx = -Math.sin(m.yaw), fz = -Math.cos(m.yaw);
      const ang = Math.atan2(fx, -fz);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#1565c0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -7); ctx.lineTo(5, 5); ctx.lineTo(0, 2.4); ctx.lineTo(-5, 5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore();
      // ring
      ctx.strokeStyle = 'rgba(140,200,255,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2); ctx.stroke();
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [game, thumb]);
  return <canvas ref={ref} width={196} height={196} className="rounded-full shadow-[0_6px_24px_rgba(0,0,0,0.5)]" />;
}

function Compass({ game }: { game: Game }) {
  const [, setTick] = useState(0);
  const headRef = useRef(0);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const yaw = game.getMinimap().yaw;
      headRef.current = ((-yaw * 180) / Math.PI + 360) % 360;
      setTick(t => t + 1);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [game]);
  const heading = headRef.current;
  const marks = [
    { d: 0, label: 'N' }, { d: 45, label: 'NE' }, { d: 90, label: 'E' }, { d: 135, label: 'SE' },
    { d: 180, label: 'S' }, { d: 225, label: 'SW' }, { d: 270, label: 'W' }, { d: 315, label: 'NW' },
  ];
  const ticks: number[] = [];
  for (let d = 0; d < 360; d += 15) ticks.push(d);
  const rel = (d: number) => ((d - heading + 540) % 360) - 180;
  return (
    <div className="relative h-7 w-[300px] overflow-hidden rounded-lg hud-panel">
      <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(8,12,28,0.9), transparent 18%, transparent 82%, rgba(8,12,28,0.9))', zIndex: 2 }} />
      {ticks.map(d => {
        const r = rel(d);
        if (Math.abs(r) > 70) return null;
        return <div key={d} className="absolute top-1 h-2 w-[2px] bg-white/40" style={{ left: 150 + r * 2.3 }} />;
      })}
      {marks.map(m => {
        const r = rel(m.d);
        if (Math.abs(r) > 66) return null;
        const major = m.label.length === 1;
        return (
          <div key={m.d} className={`absolute top-[9px] -translate-x-1/2 font-display ${major ? 'text-[13px] text-amber-300' : 'text-[9px] text-white/70'}`}
            style={{ left: 150 + r * 2.3 }}>{m.label}</div>
        );
      })}
      <div className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-amber-300" style={{ zIndex: 3 }} />
    </div>
  );
}

function DamageLayer({ game }: { game: Game }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    let raf = 0;
    const loop = () => { raf = requestAnimationFrame(loop); setTick(t => t + 1); };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {game.dmgNums.map(d => {
        const p = game.project(d.x, d.y + (game.elapsed - d.t) * 1.6, d.z);
        if (p.behind) return null;
        const age = (game.elapsed - d.t) / 1.1;
        const op = 1 - age * age;
        return (
          <div key={d.id}
            className="font-display absolute"
            style={{
              left: p.x, top: p.y, opacity: op,
              transform: `translate(-50%,-50%) scale(${d.crit ? 1.5 : 1})`,
              fontSize: d.crit ? 30 : 21,
              color: d.foe ? (d.crit ? '#ffd54f' : '#fff') : '#ff6b6b',
              textShadow: '0 0 0 #000, -2px 0 0 #141c3c, 2px 0 0 #141c3c, 0 -2px 0 #141c3c, 0 2px 0 #141c3c, 0 4px 8px rgba(0,0,0,0.6)',
            }}>
            {d.amount}
          </div>
        );
      })}
    </div>
  );
}

// ================= HUD =================
function Crosshair({ spread, visible }: { spread: number; visible: boolean }) {
  if (!visible) return null;
  const g = Math.max(6, spread / 2);
  const L = 11, T = 3;
  const line = 'absolute bg-white rounded-full';
  const sh = { boxShadow: '0 0 3px #000, 0 0 1px #000' };
  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className={line} style={{ ...sh, width: T, height: L, left: -T / 2, top: -g - L }} />
      <div className={line} style={{ ...sh, width: T, height: L, left: -T / 2, top: g }} />
      <div className={line} style={{ ...sh, width: L, height: T, top: -T / 2, left: -g - L }} />
      <div className={line} style={{ ...sh, width: L, height: T, top: -T / 2, left: g }} />
      <div className="absolute rounded-full bg-white" style={{ ...sh, width: 3, height: 3, left: -1.5, top: -1.5 }} />
    </div>
  );
}

function HUD({ hud, game }: { hud: HudState; game: Game }) {
  const cur = hud.slots[hud.cur];
  const showCross = !hud.scoped && hud.buildMode === 'none' && !hud.result && !hud.dropHint;
  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      {/* vignettes */}
      {hud.inStorm && <div className="absolute inset-0" style={{ boxShadow: 'inset 0 0 140px 40px rgba(125,63,209,0.55)' }} />}
      {hud.hp < 35 && hud.hp > 0 && !hud.result && (
        <div className="absolute inset-0 animate-pulse" style={{ boxShadow: 'inset 0 0 160px 50px rgba(220,30,30,0.5)' }} />
      )}

      {/* scope */}
      {hud.scoped && (
        <div className="absolute inset-0">
          <div className="scope-mask absolute inset-0" />
          <div className="absolute left-1/2 top-1/2 h-[52vmin] w-[52vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-black/90" />
          <div className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-black/80" />
          <div className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 bg-black/80" />
          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500" />
        </div>
      )}

      <Crosshair spread={hud.spreadPx} visible={showCross} />

      {/* hitmarker */}
      {hud.hitmark && (
        <div key={hud.hitmark.t} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          {[45, -45].map(a => (
            <div key={a} className="absolute rounded-full"
              style={{
                width: 26, height: 4, left: -13, top: -2, transform: `rotate(${a}deg)`,
                background: hud.hitmark!.kill ? '#ff3d3d' : hud.hitmark!.crit ? '#ffd54f' : '#fff',
                boxShadow: '0 0 6px rgba(0,0,0,0.8)',
              }} />
          ))}
        </div>
      )}

      {/* damage direction */}
      {hud.dmgDir && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ transform: `translate(-50%,-50%) rotate(${hud.dmgDir.a}rad)` }}>
          <div className="absolute rounded-full border-[10px] border-transparent border-t-red-500/90"
            style={{ width: 110, height: 110, left: -55, top: -55, filter: 'drop-shadow(0 0 6px rgba(255,0,0,0.8))' }} />
        </div>
      )}

      {/* top center: compass + status */}
      <div className="absolute left-1/2 top-3 flex -translate-x-1/2 flex-col items-center gap-2">
        <Compass game={game} />
        <div className="flex items-center gap-2">
          <div className="hud-panel flex items-center gap-2 rounded-xl px-3 py-1.5">
            <span className="text-lg">💀</span>
            <span className="font-display text-lg text-white">{hud.kills}</span>
          </div>
          <div className="hud-panel rounded-xl px-4 py-1.5" style={hud.stormText.includes('SHRINKING') ? { animation: 'stormPulse 1.2s infinite' } : {}}>
            <span className="font-display text-[15px] tracking-wide text-purple-200">⚡ {hud.stormText}</span>
          </div>
          <div className="hud-panel flex items-center gap-2 rounded-xl px-3 py-1.5">
            <span className="text-lg">🪂</span>
            <span className="font-display text-lg text-white">{hud.alive}</span>
            <span className="text-[11px] font-bold text-white/60">LEFT</span>
          </div>
        </div>
        {hud.dropHint && (
          <div className="anim-banner hud-panel rounded-xl border-amber-300/60 px-5 py-2">
            <span className="font-display text-lg text-amber-300">🪂 {hud.dropHint}</span>
          </div>
        )}
      </div>

      {/* top right: minimap */}
      <div className="absolute right-4 top-3 flex flex-col items-center gap-1">
        <Minimap game={game} />
        <div className="hud-panel rounded-lg px-2 py-0.5 text-[11px] font-bold text-purple-200">
          EYE {hud.phase}/{hud.totalPhases}
        </div>
      </div>

      {/* top left: time */}
      <div className="absolute left-4 top-3 flex flex-col gap-1">
        <div className="hud-panel rounded-xl px-3 py-1.5 text-center">
          <div className="font-display text-lg leading-none text-white">{fmtTime(hud.time)}</div>
          <div className="text-[10px] font-bold text-white/50">MATCH TIME</div>
        </div>
      </div>

      {/* kill feed */}
      <div className="absolute bottom-[210px] left-4 flex w-[300px] flex-col gap-1.5">
        {hud.feed.slice(-5).map(f => (
          <div key={f.id} className="anim-feed hud-panel rounded-lg px-3 py-1.5 text-[13px] font-semibold text-white/90"
            style={f.me ? { borderColor: 'rgba(255,213,79,0.6)' } : {}}>
            {f.text}
          </div>
        ))}
      </div>

      {/* elim popup */}
      {hud.elim && (
        <div className="absolute left-1/2 top-[30%] -translate-x-1/2">
          <div className="anim-elim font-display text-stroke text-center text-4xl text-amber-300">💀 {hud.elim}</div>
        </div>
      )}

      {/* interact / reload / heal */}
      <div className="absolute bottom-[196px] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
        {hud.prompt && !hud.result && (
          <div className="anim-banner hud-panel flex items-center gap-2 rounded-xl px-4 py-2">
            <span className="key-cap">E</span>
            <span className="text-[15px] font-bold text-white">{hud.prompt}</span>
          </div>
        )}
        {hud.reloading && (
          <div className="hud-panel w-56 rounded-xl px-3 py-2">
            <div className="mb-1 text-center text-[12px] font-bold text-sky-200">RELOADING…</div>
            <div className="h-2 overflow-hidden rounded-full bg-black/50">
              <div className="h-full rounded-full bg-sky-400" style={{ width: `${(1 - hud.reloading.t / hud.reloading.total) * 100}%` }} />
            </div>
          </div>
        )}
        {hud.heal && (
          <div className="hud-panel w-64 rounded-xl px-3 py-2">
            <div className="mb-1 text-center text-[12px] font-bold text-green-200">{hud.heal.name.toUpperCase()}…</div>
            <div className="h-2.5 overflow-hidden rounded-full bg-black/50">
              <div className="h-full rounded-full bg-green-400" style={{ width: `${(1 - hud.heal.t / hud.heal.total) * 100}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* build panel */}
      {hud.buildMode !== 'none' && (
        <div className="absolute bottom-[210px] right-4 flex flex-col gap-2">
          <div className="hud-panel rounded-xl p-2">
            <div className="mb-1 text-center text-[11px] font-black tracking-widest text-sky-300">BUILD MODE</div>
            <div className="flex gap-2">
              <div className={`flex w-[74px] flex-col items-center rounded-lg border-2 p-1.5 ${hud.buildMode === 'wall' ? 'border-sky-300 bg-sky-400/20' : 'border-white/15 opacity-60'}`}>
                <span className="text-2xl">🧱</span>
                <span className="text-[11px] font-black text-white">WALL</span>
                <span className="key-cap mt-0.5 !h-5 !min-w-5 text-[10px]">Q</span>
              </div>
              <div className={`flex w-[74px] flex-col items-center rounded-lg border-2 p-1.5 ${hud.buildMode === 'ramp' ? 'border-sky-300 bg-sky-400/20' : 'border-white/15 opacity-60'}`}>
                <span className="text-2xl">🛝</span>
                <span className="text-[11px] font-black text-white">RAMP</span>
                <span className="key-cap mt-0.5 !h-5 !min-w-5 text-[10px]">F</span>
              </div>
            </div>
            <div className="mt-2 flex justify-center gap-1.5">
              {(['wood', 'brick', 'metal'] as const).map(m => (
                <div key={m} className={`flex items-center gap-1 rounded-lg border-2 px-1.5 py-0.5 text-[12px] font-bold text-white ${hud.buildMat === m ? 'border-amber-300 bg-amber-400/20' : 'border-white/15 opacity-60'}`}>
                  <span>{m === 'wood' ? '🪵' : m === 'brick' ? '🧱' : '⚙️'}</span>
                  {hud.mats[m]}
                </div>
              ))}
            </div>
            <div className="mt-1.5 text-center text-[10px] font-semibold text-white/60">LMB place · R rotate · M material</div>
          </div>
        </div>
      )}

      {/* bottom right: ammo */}
      {cur?.kind === 'weapon' && !hud.pickaxe && hud.buildMode === 'none' && (
        <div className="absolute bottom-6 right-5 text-right">
          <div className="font-display text-stroke-sm" style={{ color: RARITY_COLORS[cur.rarity ?? 'common'], fontSize: 15 }}>{cur.name}</div>
          <div className={`font-display text-5xl leading-none ${hud.lowAmmo ? 'text-red-400' : 'text-white'}`}
            style={{ textShadow: '0 3px 0 rgba(20,28,60,0.9)' }}>
            {cur.mag}<span className="text-2xl text-white/60"> / {cur.reserve === 999 ? '∞' : cur.reserve}</span>
          </div>
        </div>
      )}
      {hud.pickaxe && (
        <div className="absolute bottom-8 right-5 text-right">
          <div className="font-display text-stroke-sm text-2xl text-amber-300">⛏ PICKAXE</div>
          <div className="text-[12px] font-bold text-white/60">Harvest mats · 25 dmg</div>
        </div>
      )}

      {/* bottom center: bars + mats + slots */}
      <div className="absolute bottom-4 left-1/2 flex w-[460px] -translate-x-1/2 flex-col items-center gap-1.5">
        <div className="flex items-center gap-2">
          {(['wood', 'brick', 'metal'] as const).map(m => (
            <div key={m} className="hud-panel flex items-center gap-1.5 rounded-lg px-2 py-0.5">
              <span className="text-[15px]">{m === 'wood' ? '🪵' : m === 'brick' ? '🧱' : '⚙️'}</span>
              <span className="text-[14px] font-black text-white">{hud.mats[m]}</span>
            </div>
          ))}
        </div>
        <div className="w-full">
          <div className="mx-auto mb-1 h-[14px] w-[78%] overflow-hidden rounded-full border border-black/60 bg-black/55">
            <div className="bar-shine h-full rounded-full bg-gradient-to-b from-sky-300 to-blue-500 transition-all duration-200"
              style={{ width: `${hud.shield}%` }} />
          </div>
          <div className="relative h-[26px] overflow-hidden rounded-xl border-2 border-black/60 bg-black/55">
            <div className="h-full rounded-lg bg-gradient-to-b from-lime-300 via-green-400 to-green-600 transition-all duration-200"
              style={{ width: `${hud.hp}%` }} />
            <div className="font-display absolute inset-0 flex items-center justify-center gap-3 text-[17px] text-white"
              style={{ textShadow: '0 2px 0 rgba(0,0,0,0.7)' }}>
              <span>🛡 {hud.shield}</span>
              <span className="text-white/50">|</span>
              <span>❤ {hud.hp}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-1.5">
          {hud.slots.map((s, i) => {
            const active = hud.cur === i && !hud.pickaxe;
            const rc = s?.kind === 'weapon' ? RARITY_COLORS[s.rarity ?? 'common'] : s?.kind === 'heal' ? '#66bb6a' : undefined;
            return (
              <div key={i}
                className="slot-anim relative flex h-[62px] w-[82px] flex-col items-center justify-center overflow-hidden rounded-xl border-[3px]"
                style={{
                  borderColor: active ? '#fff' : rc ?? 'rgba(255,255,255,0.18)',
                  background: rc ? `linear-gradient(180deg, ${rc}55, rgba(10,16,36,0.9) 70%)` : 'rgba(10,16,36,0.75)',
                  transform: active ? 'scale(1.08) translateY(-3px)' : 'none',
                  boxShadow: active ? '0 0 16px rgba(255,255,255,0.45)' : 'none',
                }}>
                <span className="absolute left-1 top-0 text-[10px] font-black text-white/50">{i + 1}</span>
                {s ? (
                  <>
                    <span className="text-[22px] leading-none">{s.icon}</span>
                    <span className="mt-0.5 text-[10px] font-black leading-none text-white">{s.name}</span>
                    <span className="text-[10px] font-bold leading-tight text-white/70">
                      {s.kind === 'weapon' ? `${s.mag}/${s.reserve}` : `×${s.count}`}
                    </span>
                  </>
                ) : <span className="text-xl text-white/20">·</span>}
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-3 text-[11px] font-bold text-white/55">
          <span><span className="key-cap !h-5 !min-w-5 !text-[10px]">Q</span> wall</span>
          <span><span className="key-cap !h-5 !min-w-5 !text-[10px]">F</span> ramp</span>
          <span><span className="key-cap !h-5 !min-w-5 !text-[10px]">X</span> pickaxe</span>
          <span><span className="key-cap !h-5 !min-w-5 !text-[10px]">E</span> use</span>
          <span><span className="key-cap !h-5 !min-w-5 !text-[10px]">R</span> reload</span>
        </div>
      </div>

      <DamageLayer game={game} />
    </div>
  );
}

// ================= LOBBY =================
function Lobby({ onPlay, quality, setQuality }: { onPlay: () => void; quality: 'high' | 'low'; setQuality: (q: 'high' | 'low') => void }) {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #1b2f6b 0%, #2f6fd0 34%, #6fb7ec 62%, #bfe9ff 78%, #5aa843 78.2%, #3e7d2c 100%)' }}>
      {/* sun + clouds */}
      <div className="absolute left-[12%] top-[10%] h-24 w-24 rounded-full" style={{ background: 'radial-gradient(circle, #fff8d0 30%, #ffe873 55%, transparent 72%)' }} />
      {[...Array(7)].map((_, i) => (
        <div key={i} className="absolute rounded-full bg-white/90"
          style={{
            width: 90 + (i % 3) * 50, height: 30 + (i % 2) * 12,
            left: `${8 + i * 13}%`, top: `${6 + (i % 4) * 7}%`,
            opacity: 0.85, animation: `drift ${9 + i * 2}s ease-in-out infinite alternate`,
            filter: 'blur(1px)',
          }} />
      ))}
      {/* distant hills */}
      <div className="absolute bottom-[21%] left-[-10%] h-40 w-[130%] rounded-[100%]" style={{ background: '#4c9a3f' }} />
      <div className="absolute bottom-[19%] left-[20%] h-36 w-[60%] rounded-[100%]" style={{ background: '#5cab48' }} />
      {/* bus silhouette */}
      <div className="absolute right-[10%] top-[16%]" style={{ animation: 'floaty 5s ease-in-out infinite' }}>
        <div className="text-7xl">🚌</div>
        <div className="mx-auto -mt-2 h-8 w-24 rounded-full bg-red-400/80 blur-[1px]" />
      </div>

      <div className="relative z-10 mx-4 flex max-h-[96vh] w-[880px] flex-col items-center overflow-y-auto rounded-3xl border-4 border-white/25 px-8 py-6"
        style={{ background: 'linear-gradient(180deg, rgba(12,20,44,0.92), rgba(20,32,70,0.94))', boxShadow: '0 30px 80px rgba(0,0,0,0.5)' }}>
        <div className="text-[13px] font-black tracking-[0.4em] text-sky-300">BATTLE ROYALE</div>
        <h1 className="font-display text-stroke mt-1 text-center text-7xl leading-none text-amber-300">STORM<br />ROYALE</h1>
        <div className="mt-2 text-[15px] font-bold text-white/75">12 drop in · 1 walks out · Outlast the Storm</div>

        <button onClick={() => { sfx.ensure(); sfx.click(); onPlay(); }}
          className="font-display group relative mt-4 rounded-2xl border-b-8 border-amber-600 bg-gradient-to-b from-amber-300 to-amber-500 px-16 py-3 text-3xl text-[#3a2404] transition-transform hover:scale-105 active:scale-95"
          style={{ boxShadow: '0 10px 30px rgba(255,180,0,0.4)' }}>
          ▶ &nbsp;DROP IN
        </button>
        <div className="mt-2 flex items-center gap-2 text-[12px] font-bold text-white/60">
          <span>🖱️ Desktop + mouse recommended</span>
          <span>·</span>
          <button onClick={() => setQuality(quality === 'high' ? 'low' : 'high')}
            className="rounded-lg border border-white/25 bg-white/10 px-2 py-0.5 text-white hover:bg-white/20">
            Quality: {quality.toUpperCase()}
          </button>
        </div>

        <div className="mt-4 grid w-full grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/15 bg-white/5 p-3">
            <div className="font-display mb-2 text-[15px] text-sky-300">🎮 CONTROLS</div>
            <div className="space-y-1 text-[12px] font-semibold text-white/80">
              {[['WASD', 'Move'], ['Mouse', 'Look'], ['LMB', 'Shoot / Place'], ['RMB', 'Aim'], ['R', 'Reload'], ['E', 'Pick up / Chest'], ['Q / F', 'Wall / Ramp'], ['R/T', 'Rotate build'], ['M', 'Build material'], ['X', 'Pickaxe'], ['1-5', 'Slots'], ['Shift', 'Sprint'], ['Space', 'Jump / Drop']].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-2"><span className="text-white/60">{v}</span><span className="key-cap !h-5 !min-w-5 !px-1 !text-[10px]">{k}</span></div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/5 p-3">
            <div className="font-display mb-2 text-[15px] text-amber-300">🔫 ARSENAL</div>
            <div className="space-y-1.5 text-[12px] font-semibold text-white/80">
              {[['🔫', 'Assault Rifle', 'Versatile auto rifle'], ['💥', 'Pump Shotgun', 'Close-range burst'], ['🔊', 'SMG', 'Bullet hose'], ['🎯', 'Bolt Sniper', 'One-shot scope'], ['🛡', 'Shield + Meds', 'Stay in the fight'], ['🧱', 'Build', 'Walls & ramps']].map(([i, n, d]) => (
                <div key={n} className="flex items-center gap-2"><span className="text-lg">{i}</span><div><div className="text-white">{n}</div><div className="text-[11px] text-white/55">{d}</div></div></div>
              ))}
              <div className="flex gap-1 pt-1">
                {(['#9e9e9e', '#4caf50', '#2196f3', '#9c27b0', '#ff9800'] as const).map(c => (
                  <div key={c} className="h-3 flex-1 rounded-full" style={{ background: c }} />
                ))}
              </div>
              <div className="text-center text-[10px] text-white/50">Common → Legendary</div>
            </div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/5 p-3">
            <div className="font-display mb-2 text-[15px] text-green-300">🏆 HOW TO WIN</div>
            <div className="space-y-2 text-[12px] font-semibold leading-snug text-white/75">
              <p>🪂 <b className="text-white">Drop</b> from the Battle Bus onto houses & towns.</p>
              <p>⚔️ <b className="text-white">Loot fast</b> — 11 bots want the same guns.</p>
              <p>🟣 <b className="text-white">Beat the Storm</b> — follow the white circle, or else.</p>
              <p>🧱 <b className="text-white">Build cover</b> mid-fight. Harvest with ⛏.</p>
              <p>👑 <b className="text-white">Last one standing</b> takes the Victory Royale.</p>
            </div>
            <div className="mt-3 rounded-xl bg-purple-500/15 p-2 text-center text-[11px] font-bold text-purple-200">
              ⚡ Storm damage ignores shields. Keep moving!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ================= APP =================
export default function App() {
  const [screen, setScreen] = useState<'lobby' | 'game'>('lobby');
  const [session, setSession] = useState(0);
  const [hud, setHud] = useState<HudState>(DEFAULT_HUD);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState<'high' | 'low'>('high');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [game, setGame] = useState<Game | null>(null);

  useEffect(() => {
    if (screen !== 'game') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHud(DEFAULT_HUD);
    setPaused(false);
    const game = new Game(canvas, h => setHud(h));
    game.setQuality(quality);
    gameRef.current = game;
    setGame(game);
    game.start();
    const poll = setInterval(() => {
      if (gameRef.current === game) setPaused(game.paused && !game.result);
    }, 150);
    return () => {
      clearInterval(poll);
      game.dispose();
      if (gameRef.current === game) gameRef.current = null;
      setGame(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, session]);

  const toggleMute = useCallback(() => {
    setMuted(m => {
      sfx.ensure();
      sfx.setMuted(!m);
      return !m;
    });
  }, []);

  const quitToLobby = useCallback(() => {
    setScreen('lobby');
  }, []);

  if (screen === 'lobby') {
    return <div className="h-full"><Lobby onPlay={() => setScreen('game')} quality={quality} setQuality={setQuality} /></div>;
  }

  return (
    <div className="relative h-full w-full bg-black">
      <canvas key={session} ref={canvasRef} className="game-canvas" />
      {game && <HUD hud={hud} game={game} />}

      {/* pause */}
      {paused && !hud.result && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0a1028]/80 backdrop-blur-sm"
          onClick={() => game?.resume()}>
          <div className="hud-panel flex w-[420px] flex-col items-center rounded-3xl p-8" onClick={e => e.stopPropagation()}>
            <div className="font-display text-stroke text-5xl text-white">PAUSED</div>
            <div className="mt-1 text-sm font-bold text-white/60">Click anywhere to jump back in.</div>
            <button onClick={() => game?.resume()}
              className="font-display mt-5 w-full rounded-xl border-b-4 border-amber-600 bg-gradient-to-b from-amber-300 to-amber-500 py-3 text-2xl text-[#3a2404] hover:brightness-105">
              ▶ RESUME
            </button>
            <div className="mt-3 grid w-full grid-cols-3 gap-2">
              <button onClick={toggleMute} className="rounded-xl border border-white/20 bg-white/10 py-2 text-sm font-bold text-white hover:bg-white/20">
                {muted ? '🔇 Muted' : '🔊 Sound'}
              </button>
              <button onClick={() => { const q = quality === 'high' ? 'low' : 'high'; setQuality(q); game?.setQuality(q); }}
                className="rounded-xl border border-white/20 bg-white/10 py-2 text-sm font-bold text-white hover:bg-white/20">
                {quality === 'high' ? '✨ High' : '⚡ Perf'}
              </button>
              <button onClick={quitToLobby} className="rounded-xl border border-white/20 bg-white/10 py-2 text-sm font-bold text-white hover:bg-white/20">
                🏠 Lobby
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-[12px] font-semibold text-white/65">
              <span><b className="text-white">WASD</b> move · <b className="text-white">Shift</b> sprint</span>
              <span><b className="text-white">LMB</b> shoot · <b className="text-white">RMB</b> aim</span>
              <span><b className="text-white">Q/F</b> wall/ramp · <b className="text-white">R</b> rotate</span>
              <span><b className="text-white">E</b> interact · <b className="text-white">X</b> pickaxe</span>
            </div>
          </div>
        </div>
      )}

      {/* end screens */}
      {hud.result === 'win' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0a1028]/70 backdrop-blur-[3px]">
          <div className="flex flex-col items-center" style={{ animation: 'glowWin 2s infinite' }}>
            <div className="text-7xl">👑</div>
            <div className="font-display text-stroke mt-2 text-center text-8xl leading-none text-amber-300">VICTORY<br />ROYALE!</div>
            <div className="font-display mt-2 text-xl text-white">#1 OF 12 · LAST ONE STANDING</div>
            <div className="mt-4 flex gap-3">
              <div className="hud-panel rounded-2xl px-6 py-3 text-center"><div className="font-display text-3xl text-white">{hud.kills}</div><div className="text-[11px] font-black tracking-widest text-white/50">ELIMS</div></div>
              <div className="hud-panel rounded-2xl px-6 py-3 text-center"><div className="font-display text-3xl text-white">{fmtTime(hud.time)}</div><div className="text-[11px] font-black tracking-widest text-white/50">SURVIVED</div></div>
              <div className="hud-panel rounded-2xl px-6 py-3 text-center"><div className="font-display text-3xl text-white">{hud.phase}</div><div className="text-[11px] font-black tracking-widest text-white/50">STORM EYE</div></div>
            </div>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setSession(s => s + 1)}
                className="font-display rounded-xl border-b-4 border-amber-600 bg-gradient-to-b from-amber-300 to-amber-500 px-10 py-3 text-2xl text-[#3a2404] hover:brightness-105">↻ PLAY AGAIN</button>
              <button onClick={quitToLobby} className="font-display rounded-xl border border-white/25 bg-white/10 px-8 py-3 text-2xl text-white hover:bg-white/20">LOBBY</button>
            </div>
          </div>
        </div>
      )}
      {hud.result === 'lose' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#1a0a14]/70 backdrop-blur-[3px]">
          <div className="flex flex-col items-center">
            <div className="font-display text-stroke text-8xl text-red-400">#{hud.placement}</div>
            <div className="font-display mt-1 text-2xl text-white/85">OF 12 · {hud.killer ? `ELIMINATED BY ${hud.killer.toUpperCase()}` : 'BETTER LUCK NEXT DROP'}</div>
            <div className="mt-4 flex gap-3">
              <div className="hud-panel rounded-2xl px-6 py-3 text-center"><div className="font-display text-3xl text-white">{hud.kills}</div><div className="text-[11px] font-black tracking-widest text-white/50">ELIMS</div></div>
              <div className="hud-panel rounded-2xl px-6 py-3 text-center"><div className="font-display text-3xl text-white">{fmtTime(hud.time)}</div><div className="text-[11px] font-black tracking-widest text-white/50">SURVIVED</div></div>
            </div>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setSession(s => s + 1)}
                className="font-display rounded-xl border-b-4 border-sky-700 bg-gradient-to-b from-sky-300 to-sky-500 px-10 py-3 text-2xl text-[#08283a] hover:brightness-105">↻ DROP AGAIN</button>
              <button onClick={quitToLobby} className="font-display rounded-xl border border-white/25 bg-white/10 px-8 py-3 text-2xl text-white hover:bg-white/20">LOBBY</button>
            </div>
            <div className="mt-3 text-sm font-bold text-white/50">Tip: build walls the moment you take fire 🧱</div>
          </div>
        </div>
      )}

      {/* corner buttons during play */}
      {!hud.result && (
        <div className="absolute bottom-4 left-4 z-10 flex gap-2">
          <button onClick={toggleMute} className="hud-panel pointer-events-auto rounded-lg px-2.5 py-1.5 text-sm font-bold text-white hover:bg-white/10">
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      )}
    </div>
  );
}

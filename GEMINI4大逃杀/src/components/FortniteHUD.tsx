import React from 'react';
import { Volume2, VolumeX, Users, Crosshair, CloudLightning, Shield, Plus } from 'lucide-react';
import { BUILD_COST, RARITY_COLORS } from '../game/constants';
import {
  BuildMaterialType,
  BuildPieceType,
  HudSnapshot,
  MapBuildingFootprint,
} from '../game/types';
import { Minimap } from './Minimap';
import { BuildPieceSvg, MaterialSvg, WeaponSvgIcon } from './WeaponIcons';

interface Props {
  hud: HudSnapshot;
  footprints: MapBuildingFootprint[];
  onSelectSlot: (idx: number) => void;
  onSelectBuildPiece: (piece: BuildPieceType) => void;
  onCycleMaterial: () => void;
  onToggleMute: () => void;
  onLockPointer: () => void;
}

const COMPASS_POINTS: { deg: number; label: string; major?: boolean }[] = [
  { deg: 0, label: 'N', major: true },
  { deg: 15, label: '15' },
  { deg: 30, label: '30' },
  { deg: 45, label: 'NE', major: true },
  { deg: 60, label: '60' },
  { deg: 75, label: '75' },
  { deg: 90, label: 'E', major: true },
  { deg: 105, label: '105' },
  { deg: 120, label: '120' },
  { deg: 135, label: 'SE', major: true },
  { deg: 150, label: '150' },
  { deg: 165, label: '165' },
  { deg: 180, label: 'S', major: true },
  { deg: 195, label: '195' },
  { deg: 210, label: '210' },
  { deg: 225, label: 'SW', major: true },
  { deg: 240, label: '240' },
  { deg: 255, label: '255' },
  { deg: 270, label: 'W', major: true },
  { deg: 285, label: '285' },
  { deg: 300, label: '300' },
  { deg: 315, label: 'NW', major: true },
  { deg: 330, label: '330' },
  { deg: 345, label: '345' },
];

function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  let d = ((toDeg - fromDeg + 540) % 360) - 180;
  if (d < -180) d += 360;
  return d;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const FortniteHUD: React.FC<Props> = ({
  hud,
  footprints,
  onSelectSlot,
  onSelectBuildPiece,
  onCycleMaterial,
  onToggleMute,
  onLockPointer,
}) => {
  const activeItem = hud.slots[hud.activeSlot];
  const equippedReserveAmmo =
    activeItem && activeItem.def.ammoType !== 'none'
      ? hud.ammo[activeItem.def.ammoType]
      : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden font-hud">
      {/* FULL-SCREEN STORM VIGNETTE WHEN OUTSIDE SAFE ZONE */}
      {hud.storm.inStorm && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle at center, rgba(168,36,255,0.08) 42%, rgba(147,20,228,0.52) 100%)',
            boxShadow: 'inset 0 0 90px rgba(217, 70, 239, 0.65)',
          }}
        />
      )}

      {/* DAMAGE HURT FLASH & SHIELD BREAK FLASH */}
      {hud.hurtFlash > 0.02 && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            opacity: hud.hurtFlash * 0.65,
            background:
              'radial-gradient(circle at center, transparent 52%, rgba(239, 68, 68, 0.72) 100%)',
          }}
        />
      )}
      {hud.shieldBreakFlash > 0.02 && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            opacity: hud.shieldBreakFlash * 0.65,
            background:
              'radial-gradient(circle at center, rgba(56, 189, 248, 0.14) 35%, rgba(0, 216, 255, 0.68) 100%)',
          }}
        />
      )}

      {/* SNIPER SCOPE OVERLAY */}
      {hud.isSniperScoped && (
        <div className="fixed inset-0 z-10 pointer-events-none flex items-center justify-center">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at center, transparent 28%, rgba(4, 8, 16, 0.96) 31%)',
            }}
          />
          <div className="relative w-[58vh] h-[58vh] rounded-full border-2 border-cyan-300/70">
            <div className="absolute left-0 right-0 top-1/2 h-[1.5px] bg-slate-950/90" />
            <div className="absolute top-0 bottom-0 left-1/2 w-[1.5px] bg-slate-950/90" />
            {[1, 2, 3, 4].map((tick) => (
              <div
                key={tick}
                className="absolute left-1/2 -translate-x-1/2 w-3 h-[1.5px] bg-slate-950"
                style={{ top: `${50 + tick * 6}%` }}
              />
            ))}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
          </div>
        </div>
      )}

      {/* TOP CENTER COMPASS RIBBON */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <div className="relative w-[330px] sm:w-[390px] h-8 bg-slate-950/55 backdrop-blur-xs rounded-full border border-white/15 overflow-hidden px-3">
          {COMPASS_POINTS.map((pt) => {
            const delta = shortestAngleDelta(hud.cameraYawDeg, pt.deg);
            if (Math.abs(delta) > 58) return null;
            const leftPct = 50 + (delta / 55) * 50;
            return (
              <div
                key={pt.deg}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                style={{ left: `${leftPct}%` }}
              >
                <span
                  className={
                    pt.major
                      ? 'text-[13px] font-black tracking-wider text-white fn-text-shadow'
                      : 'text-[10px] font-bold text-slate-200/80'
                  }
                >
                  {pt.label}
                </span>
              </div>
            );
          })}

          {/* Red Gunfire Blip Diamonds on Compass */}
          {hud.gunfireBlips.map((blip, idx) => {
            const delta = shortestAngleDelta(hud.cameraYawDeg, blip.angleDeg);
            const clamped = Math.max(-52, Math.min(52, delta));
            const leftPct = 50 + (clamped / 55) * 50;
            return (
              <div
                key={idx}
                className="absolute top-1 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-red-500 border border-white shadow-[0_0_8px_#ef4444]"
                style={{ left: `${leftPct}%`, opacity: blip.intensity }}
              />
            );
          })}

          {/* Center Bearing Triangle */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-yellow-300" />
        </div>

        <div className="mt-0.5 px-2.5 py-0.2 rounded bg-slate-950/70 text-[11px] font-extrabold text-yellow-300 tracking-wider border border-white/10">
          {Math.round(hud.cameraYawDeg)}°
        </div>

        {/* Glider Drop-In Banner */}
        {hud.matchPhase === 'dropping' && (
          <div className="mt-2 px-5 py-1.5 fn-skew bg-sky-500/90 border-2 border-white shadow-xl">
            <div className="fn-unskew font-fortnite text-base tracking-wider text-white fn-text-shadow">
              GLIDER DEPLOYED — STEER WITH WASD TO LAND!
            </div>
          </div>
        )}

        {/* Storm Warning Alert */}
        {hud.storm.inStorm && (
          <div className="mt-2 px-5 py-1 fn-skew bg-purple-700/90 border-2 border-fuchsia-300 shadow-lg animate-pulse">
            <div className="fn-unskew font-fortnite text-sm tracking-wider text-white fn-text-shadow">
              IN THE STORM! (-{hud.storm.damagePerSecond} HP/s) — RUN TO WHITE CIRCLE!
            </div>
          </div>
        )}

        {/* Named POI Arrival Banner */}
        {hud.currentPoiBanner && !hud.storm.inStorm && hud.matchPhase === 'playing' && (
          <div
            key={hud.currentPoiBanner}
            className="animate-poi-banner mt-3 pointer-events-none flex flex-col items-center"
          >
            <div className="text-[11px] font-extrabold tracking-[0.28em] text-cyan-200 uppercase fn-text-shadow">
              NOW ENTERING
            </div>
            <div className="font-fortnite text-3xl tracking-wider text-white fn-text-outline">
              {hud.currentPoiBanner}
            </div>
            <div className="w-36 h-[3px] rounded-full bg-gradient-to-r from-transparent via-yellow-300 to-transparent mt-0.5" />
          </div>
        )}

        {/* Click-to-Lock Mouse Hint Pill when unlocked */}
        {!hud.pointerLocked && !hud.paused && !hud.inventoryOpen && !hud.fullMapOpen && (
          <button
            type="button"
            onClick={onLockPointer}
            className="pointer-events-auto mt-2 px-3.5 py-1 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-yellow-400/70 text-xs font-bold text-yellow-200 shadow-md cursor-pointer transition"
          >
            Click Game View to Lock Mouse Aim (or Drag to Look) • [Esc] Pause
          </button>
        )}
      </div>

      {/* TOP RIGHT MINIMAP + STORM/PLAYERS/ELIMS STRIP */}
      <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
        <div className="relative p-1 rounded-lg bg-slate-950/75 backdrop-blur-xs border border-white/20 shadow-2xl">
          <Minimap hud={hud} footprints={footprints} mode="corner" />
          <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-slate-950/80 text-[10px] font-extrabold text-slate-200 border border-white/15">
            [M] MAP
          </div>
          {hud.fps >= 15 && (
            <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-slate-950/75 text-[10px] font-bold text-emerald-300">
              {hud.fps} FPS
            </div>
          )}
        </div>

        {/* Fortnite Match Counters Row beneath Minimap */}
        <div className="flex items-center gap-1.5">
          {/* Storm Timer */}
          <div
            className={`fn-skew px-2.5 py-1 rounded border flex items-center gap-1.5 shadow-md ${
              hud.storm.isShrinking
                ? 'bg-purple-800/90 border-fuchsia-300 text-fuchsia-100'
                : 'bg-slate-950/80 border-purple-400/50 text-white'
            }`}
          >
            <div className="fn-unskew flex items-center gap-1">
              <CloudLightning className="w-3.5 h-3.5 text-fuchsia-300" />
              <span className="text-sm font-black tracking-wide">
                {formatClock(hud.storm.timeRemaining)}
              </span>
            </div>
          </div>

          {/* Players Alive */}
          <div className="fn-skew px-2.5 py-1 rounded bg-slate-950/80 border border-white/20 flex items-center shadow-md">
            <div className="fn-unskew flex items-center gap-1 text-white">
              <Users className="w-3.5 h-3.5 text-sky-300" />
              <span className="text-sm font-black">{hud.playersAlive}</span>
            </div>
          </div>

          {/* Eliminations */}
          <div className="fn-skew px-2.5 py-1 rounded bg-slate-950/80 border border-white/20 flex items-center shadow-md">
            <div className="fn-unskew flex items-center gap-1 text-white">
              <Crosshair className="w-3.5 h-3.5 text-red-400" />
              <span className="text-sm font-black">{hud.eliminations}</span>
            </div>
          </div>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            title="Toggle Audio"
            className="pointer-events-auto fn-skew p-1.5 rounded bg-slate-950/80 hover:bg-slate-800 border border-white/20 text-white cursor-pointer"
          >
            <div className="fn-unskew">
              {hud.muted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-300" />}
            </div>
          </button>
        </div>
      </div>

      {/* HARVESTING WEAKPOINT BULLSEYE TARGET RING */}
      {hud.weakpoint.active && (
        <div
          className="fixed -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
          style={{ left: hud.weakpoint.screenX, top: hud.weakpoint.screenY }}
        >
          <div className="relative w-12 h-12 rounded-full border-[3px] border-sky-400 bg-sky-400/15 flex items-center justify-center shadow-[0_0_16px_#38bdf8] animate-pulse">
            <div className="w-6 h-6 rounded-full border-[3px] border-amber-400 bg-red-500/80 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-yellow-200" />
            </div>
          </div>
        </div>
      )}

      {/* FLOATING 3D-TO-2D DAMAGE NUMBERS */}
      {hud.floatingDamages.map((d) => {
        const colorClass =
          d.kind === 'headshot'
            ? 'text-yellow-300 text-3xl scale-110'
            : d.kind === 'shield'
            ? 'text-cyan-300 text-2xl'
            : d.kind === 'mat_gain'
            ? 'text-amber-200 text-xl'
            : 'text-white text-2xl';
        return (
          <div
            key={d.id}
            className={`animate-damage-pop fixed pointer-events-none font-fortnite font-black fn-text-outline z-30 ${colorClass}`}
            style={{ left: d.screenX, top: d.screenY }}
          >
            {d.label ? d.label : `${d.amount}${d.kind === 'headshot' ? '!' : ''}`}
          </div>
        );
      })}

      {/* CENTER DYNAMIC FORTNITE CROSSHAIR + HITMARKER + HURT DIRECTION */}
      {!hud.isSniperScoped && (
        <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20 flex items-center justify-center">
          {/* Directional Damage Arc */}
          {hud.hurtDirectionDeg !== null && hud.hurtFlash > 0.05 && (
            <div
              className="absolute w-28 h-28"
              style={{
                transform: `rotate(${hud.hurtDirectionDeg}deg)`,
                opacity: hud.hurtFlash,
              }}
            >
              <div className="mx-auto w-12 h-3 rounded-full bg-red-500 shadow-[0_0_14px_#ef4444]" />
            </div>
          )}

          {hud.buildMode ? (
            <div
              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
                hud.canPlaceBuild ? 'border-cyan-300 bg-cyan-400/15' : 'border-red-400 bg-red-500/20'
              }`}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
          ) : (
            <div className="relative flex items-center justify-center">
              {/* Center Dot */}
              <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_4px_#000]" />
              {/* 4 Dynamic Bloom Ticks */}
              <div
                className="absolute w-[2px] h-2.5 bg-white shadow-[0_0_3px_#000]"
                style={{ transform: `translateY(-${hud.crosshairSpreadPx}px)` }}
              />
              <div
                className="absolute w-[2px] h-2.5 bg-white shadow-[0_0_3px_#000]"
                style={{ transform: `translateY(${hud.crosshairSpreadPx}px)` }}
              />
              <div
                className="absolute h-[2px] w-2.5 bg-white shadow-[0_0_3px_#000]"
                style={{ transform: `translateX(-${hud.crosshairSpreadPx}px)` }}
              />
              <div
                className="absolute h-[2px] w-2.5 bg-white shadow-[0_0_3px_#000]"
                style={{ transform: `translateX(${hud.crosshairSpreadPx}px)` }}
              />
            </div>
          )}

          {/* Hitmarker X */}
          {hud.hitmarkerKind !== 'none' && hud.hitmarkerTime > 0 && (
            <div className="absolute w-7 h-7 flex items-center justify-center">
              <div
                className={`absolute w-6 h-[2.5px] rotate-45 rounded ${
                  hud.hitmarkerKind === 'headshot'
                    ? 'bg-yellow-300 shadow-[0_0_8px_#facc15]'
                    : hud.hitmarkerKind === 'elim'
                    ? 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                    : hud.hitmarkerKind === 'shield'
                    ? 'bg-cyan-300'
                    : 'bg-white'
                }`}
              />
              <div
                className={`absolute w-6 h-[2.5px] -rotate-45 rounded ${
                  hud.hitmarkerKind === 'headshot'
                    ? 'bg-yellow-300 shadow-[0_0_8px_#facc15]'
                    : hud.hitmarkerKind === 'elim'
                    ? 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                    : hud.hitmarkerKind === 'shield'
                    ? 'bg-cyan-300'
                    : 'bg-white'
                }`}
              />
            </div>
          )}
        </div>
      )}

      {/* RELOAD OR CONSUMABLE PROGRESS INDICATOR BELOW CROSSHAIR */}
      {(hud.isReloading || hud.isConsuming) && (
        <div className="fixed left-1/2 top-[57%] -translate-x-1/2 flex flex-col items-center gap-1 z-20">
          <div className="px-3.5 py-1 rounded bg-slate-950/85 border border-white/25 text-xs font-extrabold tracking-wider text-white uppercase shadow-lg">
            {hud.isReloading ? 'RELOADING...' : `APPLYING ${hud.consumeLabel}...`}
          </div>
          <div className="w-36 h-2 rounded-full bg-slate-900/90 border border-white/20 overflow-hidden">
            <div
              className={`h-full transition-all duration-75 ${
                hud.isReloading ? 'bg-yellow-400' : 'bg-cyan-400'
              }`}
              style={{
                width: `${Math.round(
                  (hud.isReloading ? hud.reloadProgress : hud.consumeProgress) * 100
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* INTERACT / PICKUP PROMPT CARD */}
      {hud.pickupPrompt && !hud.isReloading && !hud.isConsuming && (
        <div className="fixed left-[54%] top-[53%] z-20 pointer-events-none">
          <div
            className="fn-skew px-3.5 py-2 rounded-md border-2 shadow-2xl flex items-center gap-2.5"
            style={{
              background: `linear-gradient(180deg, ${
                RARITY_COLORS[hud.pickupPrompt.rarity].bgTop
              }, ${RARITY_COLORS[hud.pickupPrompt.rarity].bgBot})`,
              borderColor: RARITY_COLORS[hud.pickupPrompt.rarity].border,
            }}
          >
            <div className="fn-unskew w-7 h-7 rounded bg-yellow-300 text-slate-950 font-fortnite text-base flex items-center justify-center shadow">
              E
            </div>
            <div className="fn-unskew leading-tight">
              <div className="text-sm font-black text-white uppercase fn-text-shadow">
                {hud.pickupPrompt.title}
              </div>
              <div className="text-[11px] font-bold text-white/90 tracking-wider">
                {hud.pickupPrompt.subtitle}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM LEFT: KILL FEED + FORTNITE SLANTED SHIELD & HEALTH BARS */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2.5 max-w-[330px]">
        {/* Live Kill Feed */}
        {hud.killFeed.length > 0 && (
          <div className="flex flex-col gap-1 mb-1">
            {hud.killFeed.slice(0, 4).map((entry) => (
              <div
                key={entry.id}
                className="px-2.5 py-1 rounded bg-slate-950/70 backdrop-blur-xs border-l-3 border-cyan-400 text-xs font-bold text-slate-100 fn-text-shadow"
              >
                <span className={entry.isPlayerKiller ? 'text-yellow-300 font-black' : 'text-sky-300'}>
                  {entry.killer}
                </span>{' '}
                <span className="text-slate-300">eliminated</span>{' '}
                <span className={entry.isPlayerVictim ? 'text-red-400 font-black' : 'text-rose-300'}>
                  {entry.victim}
                </span>{' '}
                <span className="text-amber-300/95">[{entry.weaponName}]</span>
                {entry.headshot && <span className="ml-1 text-yellow-300">★</span>}
              </div>
            ))}
          </div>
        )}

        {/* Player Health / Shield Card */}
        <div className="flex flex-col gap-1.5 w-[270px] sm:w-[305px]">
          {/* Tactical Sprint Stamina Bar */}
          {hud.stamina < 99 && (
            <div className="fn-skew h-1.5 w-44 bg-slate-950/75 rounded overflow-hidden border border-white/15">
              <div
                className="h-full bg-gradient-to-r from-amber-300 to-yellow-100"
                style={{ width: `${hud.stamina}%` }}
              />
            </div>
          )}

          {/* SHIELD BAR (Blue) */}
          <div className="flex items-center gap-2">
            <div className="fn-skew w-7 h-6 rounded bg-sky-950/90 border border-cyan-400/60 flex items-center justify-center shadow">
              <Shield className="fn-unskew w-3.5 h-3.5 text-cyan-300 fill-cyan-400/40" />
            </div>
            <div className="fn-skew relative flex-1 h-5 bg-slate-950/80 border border-white/20 rounded-xs overflow-hidden shadow-lg">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${(hud.shield / hud.maxShield) * 100}%`,
                  background: 'linear-gradient(90deg, #0284c7 0%, #00d8ff 100%)',
                }}
              />
            </div>
            <div className="w-10 text-right font-fortnite text-lg text-cyan-200 fn-text-outline">
              {hud.shield}
            </div>
          </div>

          {/* HEALTH BAR (Vibrant Fortnite Green) */}
          <div className="flex items-center gap-2">
            <div className="fn-skew w-7 h-7 rounded bg-emerald-950/90 border border-emerald-400/60 flex items-center justify-center shadow">
              <Plus className="fn-unskew w-4 h-4 text-emerald-300 stroke-[3]" />
            </div>
            <div className="fn-skew relative flex-1 h-6 bg-slate-950/85 border border-white/25 rounded-xs overflow-hidden shadow-lg">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${(hud.health / hud.maxHealth) * 100}%`,
                  background:
                    hud.health <= 25
                      ? 'linear-gradient(90deg, #dc2626 0%, #f87171 100%)'
                      : 'linear-gradient(90deg, #16a34a 0%, #2bf056 100%)',
                }}
              />
            </div>
            <div className="w-10 text-right font-fortnite text-xl text-white fn-text-outline">
              {hud.health}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM RIGHT: MATERIALS + BUILD PIECES + 6-SLOT WEAPON LOADOUT */}
      <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2">
        {/* Materials Row (Wood / Brick / Metal) */}
        <div className="flex items-center gap-1.5">
          {(['wood', 'brick', 'metal'] as BuildMaterialType[]).map((mat) => {
            const active = hud.selectedMaterial === mat;
            const amount = hud.materials[mat];
            return (
              <button
                key={mat}
                type="button"
                onClick={onCycleMaterial}
                className={`pointer-events-auto fn-skew px-2.5 py-1 rounded border flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-slate-900/95 border-yellow-300 scale-105 shadow-[0_0_12px_rgba(250,204,21,0.35)]'
                    : 'bg-slate-950/75 border-white/20 opacity-85 hover:opacity-100'
                }`}
              >
                <div className="fn-unskew flex items-center gap-1.5">
                  <MaterialSvg material={mat} />
                  <span
                    className={`font-fortnite text-base leading-none ${
                      amount < BUILD_COST ? 'text-red-400' : 'text-white'
                    }`}
                  >
                    {amount}
                  </span>
                </div>
              </button>
            );
          })}
          <div className="px-1.5 py-0.5 rounded bg-slate-950/75 text-[10px] font-extrabold text-slate-300 border border-white/15">
            [G] MAT
          </div>
        </div>

        {/* Building Pieces Row (Wall [Z], Ramp [X], Floor [C], Roof [V]) */}
        <div className="flex items-center gap-1.5">
          <div
            className={`fn-skew px-2 py-1 rounded text-[11px] font-black tracking-wider border ${
              hud.buildMode
                ? 'bg-cyan-500 text-slate-950 border-white shadow-[0_0_12px_#22d3ee]'
                : 'bg-slate-950/75 text-cyan-200 border-cyan-400/40'
            }`}
          >
            <span className="fn-unskew block">[Q] BUILD {hud.buildMode ? 'ON • [R] ROT' : ''}</span>
          </div>

          {(
            [
              { piece: 'wall', keyLabel: 'Z' },
              { piece: 'ramp', keyLabel: 'X' },
              { piece: 'floor', keyLabel: 'C' },
              { piece: 'roof', keyLabel: 'V' },
            ] as { piece: BuildPieceType; keyLabel: string }[]
          ).map(({ piece, keyLabel }) => {
            const selected = hud.buildMode && hud.selectedBuildPiece === piece;
            return (
              <button
                key={piece}
                type="button"
                onClick={() => onSelectBuildPiece(piece)}
                className={`pointer-events-auto fn-skew relative w-11 h-11 rounded border-2 flex items-center justify-center transition cursor-pointer ${
                  selected
                    ? 'bg-sky-500/90 border-white text-white -translate-y-1 shadow-[0_0_15px_#38bdf8]'
                    : 'bg-slate-950/75 border-white/25 text-slate-200 hover:border-cyan-300'
                }`}
              >
                <div className="fn-unskew flex flex-col items-center">
                  <BuildPieceSvg piece={piece} className="w-6 h-6" />
                </div>
                <span className="fn-unskew absolute -bottom-1.5 right-0.5 px-1 rounded bg-slate-950 text-[9px] font-black text-yellow-300 border border-white/25">
                  {keyLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Weapon Loaded | Reserve Ammo Readout */}
        {activeItem && activeItem.def.ammoType !== 'none' && !hud.buildMode && (
          <div className="flex items-baseline gap-1.5 pr-1">
            <span className="font-fortnite text-3xl text-white fn-text-outline leading-none">
              {activeItem.loadedAmmo}
            </span>
            <span className="text-slate-300 font-bold text-base">|</span>
            <span className="font-hud font-extrabold text-lg text-slate-200 fn-text-shadow leading-none">
              {equippedReserveAmmo}
            </span>
            <span className="ml-1.5 text-xs font-extrabold uppercase tracking-wider text-yellow-300 fn-text-shadow">
              {activeItem.def.name}
            </span>
          </div>
        )}

        {/* 6-SLOT FORTNITE WEAPON QUICKBAR */}
        <div className="flex items-end gap-1.5">
          {hud.slots.map((slot, idx) => {
            const isSelected = !hud.buildMode && hud.activeSlot === idx;
            const raritySpec = slot ? RARITY_COLORS[slot.def.rarity] : null;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectSlot(idx)}
                className={`pointer-events-auto fn-skew relative w-14 sm:w-16 h-14 sm:h-16 rounded-md border-2 transition-all cursor-pointer flex flex-col items-center justify-between p-1 ${
                  isSelected
                    ? '-translate-y-2 scale-105 shadow-[0_8px_20px_rgba(0,0,0,0.65)] ring-2 ring-white'
                    : 'opacity-92 hover:opacity-100'
                }`}
                style={
                  raritySpec
                    ? {
                        background: `linear-gradient(180deg, ${raritySpec.bgTop} 0%, ${raritySpec.bgBot} 100%)`,
                        borderColor: isSelected ? '#ffffff' : raritySpec.border,
                      }
                    : {
                        background: 'rgba(10, 15, 28, 0.68)',
                        borderColor: 'rgba(255, 255, 255, 0.16)',
                      }
                }
              >
                {slot ? (
                  <>
                    <div className="fn-unskew w-full flex justify-between items-center text-[10px] font-black text-white/95 leading-none">
                      <span className="truncate max-w-[44px]">{slot.def.shortName}</span>
                      {slot.count > 1 && (
                        <span className="px-1 rounded bg-slate-950/80 text-cyan-300">
                          x{slot.count}
                        </span>
                      )}
                    </div>
                    <div className="fn-unskew text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)] flex items-center justify-center">
                      <WeaponSvgIcon category={slot.def.category} className="w-11 h-7" />
                    </div>
                    <div className="fn-unskew w-full flex justify-between items-center text-[10px] font-extrabold leading-none">
                      <span className="px-1 py-0.2 rounded bg-slate-950/85 text-yellow-300">
                        {idx + 1}
                      </span>
                      {slot.def.ammoType !== 'none' && (
                        <span className="text-white fn-text-shadow">{slot.loadedAmmo}</span>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="fn-unskew w-full h-full flex flex-col justify-end items-start">
                    <span className="px-1 rounded bg-slate-950/75 text-[10px] font-extrabold text-slate-400">
                      {idx + 1}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="text-[11px] font-bold text-slate-200/85 tracking-wide fn-text-shadow">
          [TAB] Inventory • [E] Loot • [R] Reload/Rotate • [RMB] Aim
        </div>
      </div>
    </div>
  );
};

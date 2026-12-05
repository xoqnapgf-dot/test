import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  MapPin,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CHARACTER_SKINS, POIS, RARITY_COLORS } from '../game/constants';
import {
  DifficultyLevel,
  HudSnapshot,
  MapBuildingFootprint,
} from '../game/types';
import { Minimap } from './Minimap';
import { MaterialSvg, WeaponSvgIcon } from './WeaponIcons';

interface Props {
  hud: HudSnapshot;
  footprints: MapBuildingFootprint[];
  skinIndex: number;
  difficulty: DifficultyLevel;
  onChangeSkin: (idx: number) => void;
  onChangeDifficulty: (d: DifficultyLevel) => void;
  onStartMatch: (dropPoiId: string) => void;
  onReturnLobby: () => void;
  onCloseModal: () => void;
  onSwapSlots: (a: number, b: number) => void;
  onDropSlot: (slotIdx: number) => void;
  onToggleMute: () => void;
}

export const LobbyAndModals: React.FC<Props> = ({
  hud,
  footprints,
  skinIndex,
  difficulty,
  onChangeSkin,
  onChangeDifficulty,
  onStartMatch,
  onReturnLobby,
  onCloseModal,
  onSwapSlots,
  onDropSlot,
  onToggleMute,
}) => {
  const [selectedDrop, setSelectedDrop] = useState<string>('pleasant');
  const [selectedInvSlot, setSelectedInvSlot] = useState<number | null>(null);

  const skin = CHARACTER_SKINS[skinIndex];

  // 1. PRE-GAME FORTNITE LOBBY
  if (hud.matchPhase === 'lobby') {
    return (
      <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-5 sm:p-8 font-hud">
        {/* Top Lobby Navigation Bar */}
        <div className="flex items-start justify-between gap-4">
          <div className="pointer-events-auto flex flex-col">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded bg-sky-500/90 text-slate-950 font-black text-xs tracking-[0.22em] uppercase w-fit fn-skew">
              <span className="fn-unskew">CHAPTER ISLAND • BATTLE ROYALE</span>
            </div>
            <h1 className="font-fortnite text-5xl sm:text-6xl tracking-wide text-white fn-text-outline mt-1 leading-none">
              FORT<span className="text-yellow-300">STRIKE</span>
            </h1>
            <p className="text-sm sm:text-base font-bold text-sky-100 fn-text-shadow mt-1">
              20-Player Island Royale • 3D Building • Shrinking Storm • Tactical Loot
            </p>
          </div>

          {/* Audio Toggle + Locker Badge */}
          <div className="pointer-events-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleMute}
              className="fn-skew px-3.5 py-2 rounded bg-slate-950/80 hover:bg-slate-900 border border-white/25 text-white flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <span className="fn-unskew flex items-center gap-1.5 text-sm font-extrabold">
                {hud.muted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-red-400" /> MUTED
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-cyan-300" /> SFX ON
                  </>
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Middle-Right Match Setup + Controls Card (leaves Left/Center open for 3D Hero Showcase!) */}
        <div className="flex flex-col lg:flex-row items-end lg:items-end justify-between gap-5 mt-auto">
          {/* Bottom-Left Locker Outfit Switcher + Controls Cheat Sheet */}
          <div className="pointer-events-auto flex flex-col gap-3 w-full max-w-[390px]">
            {/* Locker Skin Selector */}
            <div className="p-3.5 rounded-xl bg-slate-950/75 backdrop-blur-md border border-cyan-300/35 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black tracking-[0.22em] text-cyan-300 uppercase flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> LOCKER OUTFIT
                </span>
                <span className="text-xs font-bold text-slate-300">
                  {skinIndex + 1} / {CHARACTER_SKINS.length}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onChangeSkin(skinIndex - 1)}
                  className="p-2 rounded-lg bg-slate-800/90 hover:bg-sky-500 hover:text-slate-950 text-white border border-white/15 cursor-pointer transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="text-center">
                  <div className="font-fortnite text-2xl text-white tracking-wider">
                    {skin.name}
                  </div>
                  <div className="text-xs font-bold text-amber-300">{skin.subtitle}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeSkin(skinIndex + 1)}
                  className="p-2 rounded-lg bg-slate-800/90 hover:bg-sky-500 hover:text-slate-950 text-white border border-white/15 cursor-pointer transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Crisp Controls Guide */}
            <div className="p-3.5 rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/15 text-xs text-slate-200 grid grid-cols-2 gap-x-4 gap-y-1.5 shadow-xl">
              <div>
                <span className="text-yellow-300 font-black">WASD + SHIFT:</span> Move & Sprint
              </div>
              <div>
                <span className="text-yellow-300 font-black">SPACE / CTRL:</span> Jump / Crouch
              </div>
              <div>
                <span className="text-yellow-300 font-black">LMB / RMB:</span> Shoot / Aim (ADS)
              </div>
              <div>
                <span className="text-yellow-300 font-black">R / E:</span> Reload / Open & Loot
              </div>
              <div>
                <span className="text-cyan-300 font-black">Q or Z X C V:</span> Build Wall/Ramp
              </div>
              <div>
                <span className="text-cyan-300 font-black">G / TAB / M:</span> Material / Bag / Map
              </div>
            </div>
          </div>

          {/* Bottom-Right Drop Zone Picker + Difficulty + Giant Yellow PLAY Button */}
          <div className="pointer-events-auto flex flex-col gap-3 w-full max-w-[360px]">
            <div className="p-4 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/20 shadow-2xl flex flex-col gap-3">
              {/* Drop Location Selector */}
              <div>
                <div className="text-[11px] font-black tracking-[0.2em] text-sky-300 uppercase flex items-center gap-1 mb-1.5">
                  <MapPin className="w-3.5 h-3.5" /> SELECT DROP LOCATION
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {POIS.slice(0, 4).map((poi) => {
                    const active = selectedDrop === poi.id;
                    return (
                      <button
                        key={poi.id}
                        type="button"
                        onClick={() => setSelectedDrop(poi.id)}
                        className={`px-2.5 py-1.5 rounded-md text-left text-xs font-extrabold border transition cursor-pointer ${
                          active
                            ? 'bg-sky-500/90 text-slate-950 border-white shadow'
                            : 'bg-slate-900/80 text-slate-200 border-white/15 hover:border-sky-400'
                        }`}
                      >
                        {poi.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bot Skill Selector */}
              <div>
                <div className="text-[11px] font-black tracking-[0.2em] text-amber-300 uppercase mb-1.5">
                  BOT DIFFICULTY (19 AI RIVALS)
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['casual', 'standard', 'pro'] as DifficultyLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onChangeDifficulty(lvl)}
                      className={`py-1.5 rounded-md text-xs font-black uppercase border transition cursor-pointer ${
                        difficulty === lvl
                          ? 'bg-amber-400 text-slate-950 border-white shadow'
                          : 'bg-slate-900/80 text-slate-300 border-white/15 hover:border-amber-300'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Iconic Fortnite Slanted Yellow PLAY Button */}
              <button
                type="button"
                onClick={() => onStartMatch(selectedDrop)}
                data-testid="play-battle-royale-btn"
                className="fn-skew fn-btn-yellow mt-1 py-3.5 px-6 rounded-md cursor-pointer transition-all flex items-center justify-center gap-2.5"
              >
                <span className="fn-unskew flex items-center gap-2 font-fortnite text-3xl tracking-wider">
                  <Play className="w-6 h-6 fill-slate-950" /> PLAY!
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. INVENTORY MODAL ([TAB] or [I])
  if (hud.inventoryOpen) {
    return (
      <div className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 font-hud">
        <div className="w-full max-w-3xl rounded-2xl bg-slate-900/95 border-2 border-cyan-400/60 shadow-2xl p-6 text-white">
          <div className="flex items-center justify-between border-b border-white/15 pb-3">
            <div>
              <h2 className="font-fortnite text-3xl tracking-wider text-yellow-300">
                BACKPACK & LOADOUT
              </h2>
              <p className="text-xs font-bold text-slate-300">
                Click two weapon slots (2–6) to swap order, or drop unwanted gear onto the island.
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseModal}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/20 text-sm font-black flex items-center gap-1 cursor-pointer"
            >
              <X className="w-4 h-4" /> CLOSE [TAB]
            </button>
          </div>

          {/* Materials & Reserve Ammo Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
            <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 flex items-center justify-between">
              <span className="text-xs font-extrabold text-amber-300 uppercase">Materials</span>
              <div className="flex items-center gap-2.5 text-sm font-black">
                <span className="flex items-center gap-1">
                  <MaterialSvg material="wood" className="w-4 h-4" /> {hud.materials.wood}
                </span>
                <span className="flex items-center gap-1">
                  <MaterialSvg material="brick" className="w-4 h-4" /> {hud.materials.brick}
                </span>
                <span className="flex items-center gap-1">
                  <MaterialSvg material="metal" className="w-4 h-4" /> {hud.materials.metal}
                </span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">MEDIUM / LIGHT</span>
              <span className="text-sm font-black text-white">
                {hud.ammo.medium} / {hud.ammo.light}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">SHOTGUN SHELLS</span>
              <span className="text-sm font-black text-amber-300">{hud.ammo.shells}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">HEAVY SNIPER</span>
              <span className="text-sm font-black text-cyan-300">{hud.ammo.heavy}</span>
            </div>
          </div>

          {/* 6 Loadout Slots */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 mt-4">
            {hud.slots.map((slot, idx) => {
              const isPickaxe = idx === 0;
              const isPicked = selectedInvSlot === idx;
              const rarity = slot ? RARITY_COLORS[slot.def.rarity] : null;
              return (
                <div
                  key={idx}
                  onClick={() => {
                    if (isPickaxe) return;
                    if (selectedInvSlot === null) {
                      if (slot) setSelectedInvSlot(idx);
                    } else if (selectedInvSlot === idx) {
                      setSelectedInvSlot(null);
                    } else {
                      onSwapSlots(selectedInvSlot, idx);
                      setSelectedInvSlot(null);
                    }
                  }}
                  className={`relative rounded-xl border-2 p-3 flex flex-col justify-between min-h-[148px] transition ${
                    isPickaxe ? 'opacity-90 cursor-default' : 'cursor-pointer hover:scale-[1.02]'
                  } ${isPicked ? 'ring-3 ring-yellow-300 -translate-y-1' : ''}`}
                  style={
                    rarity
                      ? {
                          background: `linear-gradient(180deg, ${rarity.bgTop}, ${rarity.bgBot})`,
                          borderColor: isPicked ? '#fde047' : rarity.border,
                        }
                      : {
                          background: 'rgba(15, 23, 42, 0.85)',
                          borderColor: 'rgba(255,255,255,0.16)',
                        }
                  }
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] font-black">
                    <span className="px-1.5 py-0.5 rounded bg-slate-950/80 text-yellow-300 shrink-0">
                      #{idx + 1}
                    </span>
                    {slot && (
                      <span className="text-[9.5px] uppercase tracking-wide text-white/90 truncate">
                        {slot.def.rarity}
                      </span>
                    )}
                  </div>

                  {slot ? (
                    <>
                      <div className="my-2 flex items-center justify-center text-white">
                        <WeaponSvgIcon category={slot.def.category} className="w-16 h-10" />
                      </div>
                      <div>
                        <div className="text-sm font-black leading-tight text-white">
                          {slot.def.name}
                        </div>
                        {slot.def.isWeapon && slot.def.damage > 0 && (
                          <div className="text-[11px] font-bold text-white/85">
                            DMG: {slot.def.damage * slot.def.pellets}
                          </div>
                        )}
                        {!isPickaxe && (
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              onDropSlot(idx);
                              setSelectedInvSlot(null);
                            }}
                            className="mt-2 w-full py-1 rounded bg-red-600/85 hover:bg-red-500 text-[11px] font-black uppercase flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> DROP
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="my-auto text-center text-xs font-bold text-slate-400">
                      EMPTY SLOT
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 3. FULL ISLAND MAP MODAL ([M])
  if (hud.fullMapOpen) {
    return (
      <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 font-hud">
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center justify-between w-full px-1">
            <div>
              <h2 className="font-fortnite text-3xl text-white tracking-wider">
                ISLAND TACTICAL MAP — STORM PHASE {hud.storm.phaseIndex}/{hud.storm.totalPhases}
              </h2>
              <p className="text-xs font-bold text-cyan-200">
                White Circle = Safe Zone • Purple Ring = Shrinking Storm ({hud.storm.damagePerSecond} DPS) • Gold Dots = Unopened Chests
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseModal}
              className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/25 text-white text-sm font-black cursor-pointer"
            >
              CLOSE [M]
            </button>
          </div>
          <Minimap hud={hud} footprints={footprints} mode="full" />
        </div>
      </div>
    );
  }

  // 4. PAUSE OVERLAY ([ESC])
  if (hud.paused && (hud.matchPhase === 'playing' || hud.matchPhase === 'dropping')) {
    return (
      <div className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 font-hud">
        <div className="w-full max-w-md rounded-2xl bg-slate-900/95 border-2 border-sky-400/60 p-6 text-white shadow-2xl flex flex-col gap-3">
          <h2 className="font-fortnite text-4xl text-center tracking-wider text-yellow-300">
            MATCH PAUSED
          </h2>
          <button
            type="button"
            onClick={onCloseModal}
            className="fn-skew fn-btn-yellow py-3 rounded-md font-fortnite text-2xl tracking-wider cursor-pointer"
          >
            <span className="fn-unskew block">RESUME MATCH</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 font-extrabold text-sm cursor-pointer"
          >
            {hud.muted ? 'UNMUTE SOUND EFFECTS' : 'MUTE SOUND EFFECTS'}
          </button>
          <button
            type="button"
            onClick={onReturnLobby}
            className="py-2.5 rounded-lg bg-rose-700/85 hover:bg-rose-600 border border-rose-300/30 font-extrabold text-sm cursor-pointer"
          >
            RETURN TO LOBBY
          </button>
        </div>
      </div>
    );
  }

  // 5. #1 VICTORY ROYALE! OR ELIMINATED END-SCREEN
  if (hud.matchPhase === 'victory' || hud.matchPhase === 'eliminated') {
    const isWin = hud.matchPhase === 'victory';
    return (
      <div className="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-xs flex flex-col items-center justify-center p-5 font-hud">
        {/* Iconic Fortnite #1 VICTORY ROYALE Slam Banner */}
        <div className="animate-victory-slam flex flex-col items-center mb-6">
          {isWin ? (
            <>
              <div className="px-5 py-1 rounded-t-lg bg-gradient-to-r from-cyan-400 via-sky-300 to-cyan-400 text-slate-950 font-fortnite text-xl tracking-[0.2em] shadow-lg flex items-center gap-2">
                <Crown className="w-5 h-5 fill-slate-950" /> #1 BATTLE ROYALE CHAMPION
              </div>
              <div className="px-10 py-4 rounded-xl bg-gradient-to-b from-blue-600 via-indigo-700 to-slate-950 border-4 border-yellow-300 shadow-[0_0_55px_rgba(250,204,21,0.65)]">
                <div className="font-fortnite text-5xl sm:text-7xl tracking-wider text-yellow-300 fn-text-outline text-center">
                  #1 VICTORY ROYALE!
                </div>
              </div>
            </>
          ) : (
            <div className="px-9 py-4 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 border-3 border-rose-400 shadow-2xl text-center">
              <div className="text-xs font-black tracking-[0.25em] text-rose-300 uppercase">
                ELIMINATED BY {hud.eliminatedBy || 'OPPONENT'}
              </div>
              <div className="font-fortnite text-5xl sm:text-6xl text-white fn-text-outline mt-1">
                PLACED #{hud.placement}{' '}
                <span className="text-2xl text-slate-300">/ {hud.totalPlayers}</span>
              </div>
            </div>
          )}
        </div>

        {/* Match Stats Card */}
        <div className="w-full max-w-lg rounded-2xl bg-slate-900/95 border border-white/20 p-5 text-white shadow-2xl">
          <div className="flex items-center gap-2 text-xs font-black tracking-[0.2em] text-cyan-300 uppercase mb-3">
            <Trophy className="w-4 h-4 text-yellow-300" /> MATCH PERFORMANCE STATS
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-xl bg-slate-950/85 border border-white/10">
              <div className="font-fortnite text-3xl text-yellow-300">{hud.eliminations}</div>
              <div className="text-[11px] font-bold text-slate-300 uppercase">Eliminations</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/85 border border-white/10">
              <div className="font-fortnite text-3xl text-cyan-300">{hud.damageDealt}</div>
              <div className="text-[11px] font-bold text-slate-300 uppercase">Damage Dealt</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/85 border border-white/10">
              <div className="font-fortnite text-3xl text-emerald-300">{hud.structuresBuilt}</div>
              <div className="text-[11px] font-bold text-slate-300 uppercase">Builds Placed</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/85 border border-white/10">
              <div className="font-fortnite text-3xl text-amber-300">
                {Math.floor(hud.survivalTime)}s
              </div>
              <div className="text-[11px] font-bold text-slate-300 uppercase">Time Survived</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-5">
            <button
              type="button"
              onClick={() => onStartMatch(selectedDrop)}
              className="flex-1 fn-skew fn-btn-yellow py-3 rounded-md font-fortnite text-2xl tracking-wider cursor-pointer flex items-center justify-center gap-2"
            >
              <span className="fn-unskew flex items-center gap-2">
                <RotateCcw className="w-5 h-5" /> PLAY AGAIN
              </span>
            </button>
            <button
              type="button"
              onClick={onReturnLobby}
              className="px-6 py-3 rounded-md bg-slate-800 hover:bg-slate-700 border border-white/25 font-fortnite text-xl tracking-wider cursor-pointer flex items-center justify-center gap-2"
            >
              <Shield className="w-4 h-4 text-cyan-300" /> LOBBY
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

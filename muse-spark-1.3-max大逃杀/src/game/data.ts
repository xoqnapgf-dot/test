// Shared game data: weapons, rarities, storm phases, bot names, tuning constants
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type WeaponId = 'ar' | 'shotgun' | 'smg' | 'sniper' | 'pistol';
export type HealId = 'shield' | 'medkit' | 'bandage';
export type BuildMat = 'wood' | 'brick' | 'metal';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  short: string;
  damage: Record<Rarity, number>;
  headMult: number;
  interval: number; // seconds between shots
  mag: number;
  reloadTime: number;
  spreadHip: number; // degrees
  spreadAim: number;
  range: number;
  auto: boolean;
  pellets: number;
  zoomFov: number; // aimed fov
  kick: number; // camera kick
  tracerColor: number;
  soundPitch: number;
  length: number; // gun mesh length
  ammoPerPickup: number;
}

export interface HealDef {
  id: HealId;
  name: string;
  short: string;
  heal: number;
  shield: number;
  time: number;
  count: number; // uses per stack
  color: string;
}

export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#9e9e9e',
  uncommon: '#4caf50',
  rare: '#2196f3',
  epic: '#9c27b0',
  legendary: '#ff9800',
};
export const RARITY_GLOW: Record<Rarity, number> = {
  common: 0x9e9e9e,
  uncommon: 0x4caf50,
  rare: 0x2196f3,
  epic: 0xc74ded,
  legendary: 0xffb300,
};
export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'COMMON',
  uncommon: 'UNCOMMON',
  rare: 'RARE',
  epic: 'EPIC',
  legendary: 'LEGENDARY',
};

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  ar: {
    id: 'ar', name: 'Assault Rifle', short: 'AR',
    damage: { common: 29, uncommon: 30, rare: 31, epic: 33, legendary: 35 },
    headMult: 1.5, interval: 0.185, mag: 30, reloadTime: 2.1,
    spreadHip: 2.6, spreadAim: 0.5, range: 140, auto: true, pellets: 1,
    zoomFov: 55, kick: 0.55, tracerColor: 0xffe082, soundPitch: 1.0, length: 1.0, ammoPerPickup: 60,
  },
  shotgun: {
    id: 'shotgun', name: 'Pump Shotgun', short: 'PUMP',
    damage: { common: 9, uncommon: 10, rare: 11, epic: 12, legendary: 13 },
    headMult: 1.5, interval: 0.95, mag: 5, reloadTime: 2.4,
    spreadHip: 5.2, spreadAim: 4.2, range: 30, auto: false, pellets: 9,
    zoomFov: 62, kick: 2.2, tracerColor: 0xffab91, soundPitch: 0.55, length: 0.95, ammoPerPickup: 12,
  },
  smg: {
    id: 'smg', name: 'Suppressed SMG', short: 'SMG',
    damage: { common: 17, uncommon: 18, rare: 19, epic: 20, legendary: 21 },
    headMult: 1.4, interval: 0.085, mag: 35, reloadTime: 1.8,
    spreadHip: 3.2, spreadAim: 1.3, range: 55, auto: true, pellets: 1,
    zoomFov: 58, kick: 0.32, tracerColor: 0x80d8ff, soundPitch: 1.45, length: 0.75, ammoPerPickup: 70,
  },
  sniper: {
    id: 'sniper', name: 'Bolt-Action Sniper', short: 'SNIPER',
    damage: { common: 95, uncommon: 100, rare: 105, epic: 110, legendary: 116 },
    headMult: 1.8, interval: 1.9, mag: 1, reloadTime: 2.7,
    spreadHip: 4.0, spreadAim: 0.0, range: 330, auto: false, pellets: 1,
    zoomFov: 28, kick: 3.2, tracerColor: 0xea80fc, soundPitch: 0.4, length: 1.25, ammoPerPickup: 8,
  },
  pistol: {
    id: 'pistol', name: 'Sidearm Pistol', short: 'PISTOL',
    damage: { common: 23, uncommon: 24, rare: 25, epic: 26, legendary: 28 },
    headMult: 1.5, interval: 0.22, mag: 15, reloadTime: 1.4,
    spreadHip: 1.9, spreadAim: 0.35, range: 90, auto: false, pellets: 1,
    zoomFov: 55, kick: 0.7, tracerColor: 0xfff59d, soundPitch: 1.25, length: 0.55, ammoPerPickup: 40,
  },
};

export const HEALS: Record<HealId, HealDef> = {
  shield: { id: 'shield', name: 'Shield Potion', short: 'SHIELD', heal: 0, shield: 50, time: 3.0, count: 2, color: '#29b6f6' },
  medkit: { id: 'medkit', name: 'Med Kit', short: 'MEDKIT', heal: 100, shield: 0, time: 4.2, count: 1, color: '#66bb6a' },
  bandage: { id: 'bandage', name: 'Bandages', short: 'BANDAGE', heal: 15, shield: 0, time: 2.2, count: 5, color: '#f5f5f5' },
};

export const BUILD_HP: Record<BuildMat, number> = { wood: 160, brick: 320, metal: 460 };
export const BUILD_COST = 10;
export const BUILD_COLORS: Record<BuildMat, number> = { wood: 0xc89b6a, brick: 0x9aa3b2, metal: 0x7d8aa0 };

export interface StormPhase { wait: number; shrink: number; radius: number; dps: number; }
export const STORM_PHASES: StormPhase[] = [
  { wait: 22, shrink: 28, radius: 120, dps: 1 },
  { wait: 16, shrink: 22, radius: 80, dps: 2 },
  { wait: 14, shrink: 18, radius: 48, dps: 5 },
  { wait: 12, shrink: 15, radius: 26, dps: 8 },
  { wait: 10, shrink: 12, radius: 12, dps: 10 },
  { wait: 8, shrink: 10, radius: 3, dps: 15 },
];

export const BOT_NAMES = [
  'SlurpSam', 'LootLlama', 'BuildBattleBob', 'PeelyPal', 'StormSurfer',
  'TiltedTina', 'CrankyCarl', 'SniperSue', 'BushBandit', 'GliderGus',
  'PumpQueen', 'ZoneZed', 'RiftRandy', 'CuddleCara', 'DriftDude',
];

export const WORLD_SIZE = 420; // island spans -210..210
export const WATER_Y = 0.0;

export function rarityDamage(def: WeaponDef, rarity: Rarity): number {
  return def.damage[rarity];
}

export function randomRarity(luck = 0): Rarity {
  const r = Math.random() * 100 - luck;
  if (r < 38) return 'common';
  if (r < 65) return 'uncommon';
  if (r < 85) return 'rare';
  if (r < 96) return 'epic';
  return 'legendary';
}

export function randomWeaponId(): WeaponId {
  const ids: WeaponId[] = ['ar', 'ar', 'shotgun', 'shotgun', 'smg', 'pistol', 'pistol', 'sniper'];
  return ids[Math.floor(Math.random() * ids.length)];
}

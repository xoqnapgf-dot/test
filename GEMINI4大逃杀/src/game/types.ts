export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type AmmoType = 'none' | 'medium' | 'shells' | 'light' | 'heavy';

export type ItemCategory = 'pickaxe' | 'ar' | 'shotgun' | 'smg' | 'sniper' | 'shield_small' | 'shield_big' | 'medkit';

export type BuildPieceType = 'wall' | 'ramp' | 'floor' | 'roof';

export type BuildMaterialType = 'wood' | 'brick' | 'metal';

export type DifficultyLevel = 'casual' | 'standard' | 'pro';

export type MatchPhase = 'lobby' | 'dropping' | 'playing' | 'victory' | 'eliminated';

export interface ItemDefinition {
  id: string;
  name: string;
  shortName: string;
  category: ItemCategory;
  rarity: Rarity;
  isWeapon: boolean;
  isConsumable: boolean;
  ammoType: AmmoType;
  damage: number;
  structureDamage: number;
  headshotMultiplier: number;
  fireRate: number; // shots per second
  magSize: number;
  reloadTime: number; // seconds
  pellets: number;
  hipSpread: number; // radians
  adsSpread: number; // radians
  adsFov: number;
  range: number;
  automatic: boolean;
  healAmount?: number;
  shieldAmount?: number;
  maxApplyCap?: number;
  consumeTime?: number;
  maxStack: number;
}

export interface InventoryItem {
  uid: string;
  def: ItemDefinition;
  loadedAmmo: number;
  count: number;
}

export interface AmmoPool {
  medium: number;
  shells: number;
  light: number;
  heavy: number;
}

export interface MaterialsPool {
  wood: number;
  brick: number;
  metal: number;
}

export interface CharacterSkin {
  id: string;
  name: string;
  subtitle: string;
  jacketColor: string;
  undershirtColor: string;
  pantsColor: string;
  accentColor: string;
  skinTone: string;
  hairColor: string;
  headgear: 'visor' | 'hood' | 'beret' | 'headband' | 'helmet';
}

export interface POIInfo {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  color: string;
}

export interface MapBuildingFootprint {
  x: number;
  z: number;
  w: number;
  d: number;
  rotY: number;
  color: string;
}

export interface FloatingDamage {
  id: number;
  amount: number;
  screenX: number;
  screenY: number;
  kind: 'health' | 'shield' | 'headshot' | 'shield_break' | 'mat_gain';
  label?: string;
  createdAt: number;
}

export interface KillFeedEntry {
  id: number;
  killer: string;
  victim: string;
  weaponName: string;
  isPlayerKiller: boolean;
  isPlayerVictim: boolean;
  headshot: boolean;
  createdAt: number;
}

export interface GunfireBlip {
  angleDeg: number; // world bearing 0..360
  x: number;
  z: number;
  intensity: number;
  expiresAt: number;
}

export interface StormState {
  phaseIndex: number;
  totalPhases: number;
  isShrinking: boolean;
  timeRemaining: number; // seconds left in current wait or shrink
  currentCenter: { x: number; z: number };
  currentRadius: number;
  targetCenter: { x: number; z: number };
  targetRadius: number;
  damagePerSecond: number;
  inStorm: boolean;
}

export interface PickupPrompt {
  uid: string;
  title: string;
  subtitle: string;
  rarity: Rarity;
  kind: 'item' | 'chest' | 'ammo';
}

export interface WeakpointScreen {
  active: boolean;
  screenX: number;
  screenY: number;
  streak: number;
}

export interface MinimapBotDot {
  x: number;
  z: number;
  firing: boolean;
}

export interface MinimapChestDot {
  x: number;
  z: number;
  opened: boolean;
}

export interface HudSnapshot {
  matchPhase: MatchPhase;
  paused: boolean;
  pointerLocked: boolean;
  inventoryOpen: boolean;
  fullMapOpen: boolean;
  muted: boolean;

  health: number;
  maxHealth: number;
  shield: number;
  maxShield: number;
  stamina: number;

  playersAlive: number;
  totalPlayers: number;
  eliminations: number;
  damageDealt: number;
  structuresBuilt: number;
  materialsHarvested: number;
  survivalTime: number;
  placement: number;
  eliminatedBy: string;

  // Loadout: index 0 is Pickaxe, 1..5 are 5 item slots
  slots: (InventoryItem | null)[];
  activeSlot: number; // 0..5
  ammo: AmmoPool;
  materials: MaterialsPool;

  // Combat & Channeling state
  isAiming: boolean;
  isSniperScoped: boolean;
  isReloading: boolean;
  reloadProgress: number; // 0..1
  isConsuming: boolean;
  consumeProgress: number; // 0..1
  consumeLabel: string;
  crosshairSpreadPx: number;
  hitmarkerKind: 'none' | 'normal' | 'shield' | 'headshot' | 'elim';
  hitmarkerTime: number;
  hurtDirectionDeg: number | null;
  hurtFlash: number; // 0..1
  shieldBreakFlash: number; // 0..1

  // Build state
  buildMode: boolean;
  selectedBuildPiece: BuildPieceType;
  selectedMaterial: BuildMaterialType;
  buildRotationSteps: number;
  canPlaceBuild: boolean;

  // Navigation & Minimap
  playerX: number;
  playerY: number;
  playerZ: number;
  cameraYawDeg: number; // 0 = North (-Z), 90 = East (+X), 180 = South (+Z), 270 = West (-X)
  currentPoiBanner: string | null;
  storm: StormState;
  gunfireBlips: GunfireBlip[];
  chestDots: MinimapChestDot[];
  botFiringDots: MinimapBotDot[];

  // Prompts & Feed
  pickupPrompt: PickupPrompt | null;
  weakpoint: WeakpointScreen;
  floatingDamages: FloatingDamage[];
  killFeed: KillFeedEntry[];
  fps: number;
}

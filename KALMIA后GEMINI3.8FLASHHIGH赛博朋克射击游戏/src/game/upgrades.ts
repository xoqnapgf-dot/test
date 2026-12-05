/* ============================================================
   NEON REQUIEM // Cyberware & Weapon Systems
   ============================================================ */

export type WeaponType = "smg" | "shotgun" | "railgun";

export interface WeaponDef {
  type: WeaponType;
  nameKey: "wep_smg" | "wep_shotgun" | "wep_railgun";
  descKey: "wep_smg_desc" | "wep_shotgun_desc" | "wep_railgun_desc";
  fireRate: number;     // shots/s
  pellets: number;      // projectiles per trigger pull
  damage: number;       // base damage per pellet
  spread: number;       // radians spread
  speed: number;        // projectile velocity
  range: number;        // lifespan in seconds
  pierce: number;       // enemies pierced
  knockback: number;
  homing: boolean;
  color: string;
}

export const WEAPONS: Record<WeaponType, WeaponDef> = {
  smg: {
    type: "smg",
    nameKey: "wep_smg",
    descKey: "wep_smg_desc",
    fireRate: 8.5,
    pellets: 1,
    damage: 10,
    spread: 0.05,
    speed: 840,
    range: 1.05,
    pierce: 0,
    knockback: 18,
    homing: true,
    color: "#00f0ff",
  },
  shotgun: {
    type: "shotgun",
    nameKey: "wep_shotgun",
    descKey: "wep_shotgun_desc",
    fireRate: 1.8,
    pellets: 8,
    damage: 13,
    spread: 0.34,
    speed: 720,
    range: 0.65,
    pierce: 1,
    knockback: 85,
    homing: false,
    color: "#ff7a1a",
  },
  railgun: {
    type: "railgun",
    nameKey: "wep_railgun",
    descKey: "wep_railgun_desc",
    fireRate: 1.35,
    pellets: 1,
    damage: 72,
    spread: 0.01,
    speed: 1600,
    range: 1.3,
    pierce: 6,
    knockback: 120,
    homing: false,
    color: "#b44dff",
  },
};

export interface PlayerStats {
  damageMult: number;
  fireRateMult: number;
  bonusPellets: number;
  bonusPierce: number;
  maxHp: number;
  speed: number;
  dashCd: number;
  lifesteal: number;
  magnet: number;
  crit: number;
  hasSecondHeart: boolean;
  secondHeartUsed: boolean;
  hasMicrogen: boolean;
}

export const baseStats = (): PlayerStats => ({
  damageMult: 1.0,
  fireRateMult: 1.0,
  bonusPellets: 0,
  bonusPierce: 0,
  maxHp: 100,
  speed: 270,
  dashCd: 1.6,
  lifesteal: 0,
  magnet: 120,
  crit: 0.05,
  hasSecondHeart: false,
  secondHeartUsed: false,
  hasMicrogen: false,
});

export interface Upgrade {
  id: string;
  nameKey: string;
  slotZh: string;
  slotEn: string;
  descKey: string;
  baseCost: number;
  max: number; // 0 = infinite
  icon: string;
  rarity: "street" | "militech" | "legendary";
  apply: (s: PlayerStats) => void;
}

export const UPGRADES: Upgrade[] = [
  {
    id: "dmg",
    nameKey: "upg_dmg_name",
    slotZh: "武器系统 // 枪膛改装",
    slotEn: "ARMS // WEAPON",
    descKey: "upg_dmg_desc",
    baseCost: 90,
    max: 0,
    icon: "flame",
    rarity: "street",
    apply: (s) => { s.damageMult *= 1.25; },
  },
  {
    id: "rate",
    nameKey: "upg_rate_name",
    slotZh: "神经系统 // 突触反射",
    slotEn: "NERVOUS SYSTEM",
    descKey: "upg_rate_desc",
    baseCost: 100,
    max: 0,
    icon: "zap",
    rarity: "street",
    apply: (s) => { s.fireRateMult *= 1.22; },
  },
  {
    id: "multi",
    nameKey: "upg_multi_name",
    slotZh: "手臂义体 // 智能弹巢",
    slotEn: "ARMS // SMART LOADER",
    descKey: "upg_multi_desc",
    baseCost: 260,
    max: 3,
    icon: "gitFork",
    rarity: "militech",
    apply: (s) => { s.bonusPellets += 1; },
  },
  {
    id: "pierce",
    nameKey: "upg_pierce_name",
    slotZh: "弹药科技 // 钨芯高频",
    slotEn: "AMMO // TUNGSTEN",
    descKey: "upg_pierce_desc",
    baseCost: 180,
    max: 3,
    icon: "moveRight",
    rarity: "militech",
    apply: (s) => { s.bonusPierce += 1; },
  },
  {
    id: "hp",
    nameKey: "upg_hp_name",
    slotZh: "皮下装甲 // 纳米织网",
    slotEn: "SUBDERMAL ARMOR",
    descKey: "upg_hp_desc",
    baseCost: 110,
    max: 0,
    icon: "shield",
    rarity: "street",
    apply: (s) => { s.maxHp += 30; },
  },
  {
    id: "speed",
    nameKey: "upg_speed_name",
    slotZh: "骨骼系统 // 强化肌腱",
    slotEn: "LEGS // SKELETON",
    descKey: "upg_speed_desc",
    baseCost: 90,
    max: 4,
    icon: "footprints",
    rarity: "street",
    apply: (s) => { s.speed *= 1.14; },
  },
  {
    id: "dash",
    nameKey: "upg_dash_name",
    slotZh: "神经系统 // 克伦齐科夫",
    slotEn: "NERVOUS // KERENZIKOV",
    descKey: "upg_dash_desc",
    baseCost: 130,
    max: 4,
    icon: "wind",
    rarity: "militech",
    apply: (s) => { s.dashCd *= 0.78; },
  },
  {
    id: "vamp",
    nameKey: "upg_vamp_name",
    slotZh: "循环系统 // 纳米吸血虫",
    slotEn: "CIRCULATORY SYSTEM",
    descKey: "upg_vamp_desc",
    baseCost: 200,
    max: 3,
    icon: "droplets",
    rarity: "militech",
    apply: (s) => { s.lifesteal += 0.05; },
  },
  {
    id: "magnet",
    nameKey: "upg_magnet_name",
    slotZh: "躯干插件 // 重力微场",
    slotEn: "TORSO // UTILITY",
    descKey: "upg_magnet_desc",
    baseCost: 70,
    max: 3,
    icon: "magnet",
    rarity: "street",
    apply: (s) => { s.magnet *= 1.75; },
  },
  {
    id: "crit",
    nameKey: "upg_crit_name",
    slotZh: "视觉义体 // 歧路司光学",
    slotEn: "OPTICS // KIROSHI",
    descKey: "upg_crit_desc",
    baseCost: 160,
    max: 5,
    icon: "crosshair",
    rarity: "legendary",
    apply: (s) => { s.crit += 0.1; },
  },
  {
    id: "second_heart",
    nameKey: "upg_second_heart_name",
    slotZh: "循环系统 // 传奇义体",
    slotEn: "CIRCULATORY // LEGENDARY",
    descKey: "upg_second_heart_desc",
    baseCost: 450,
    max: 1,
    icon: "activity",
    rarity: "legendary",
    apply: (s) => { s.hasSecondHeart = true; s.secondHeartUsed = false; },
  },
  {
    id: "microgen",
    nameKey: "upg_microgen_name",
    slotZh: "躯干义体 // 突发放电",
    slotEn: "TORSO // MICROGENERATOR",
    descKey: "upg_microgen_desc",
    baseCost: 320,
    max: 1,
    icon: "cpu",
    rarity: "militech",
    apply: (s) => { s.hasMicrogen = true; },
  },
];

export const upgradeCost = (u: Upgrade, owned: number) =>
  Math.round(u.baseCost * Math.pow(1.42, owned));

export const HEAL_COST = 50;
export const HEAL_AMOUNT = 50;

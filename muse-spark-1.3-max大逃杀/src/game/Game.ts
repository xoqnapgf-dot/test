import * as THREE from 'three';
import {
  WEAPONS, HEALS, BUILD_HP, BUILD_COST, BUILD_COLORS, STORM_PHASES,
  BOT_NAMES, RARITY_ORDER,
  type Rarity, type WeaponId, type HealId, type BuildMat,
} from './data';
import { buildWorld, getHeight, TOWN_CENTERS, type WorldData } from './world';
import {
  createCharacter, animateCharacter, createGunMesh, createPickaxe, createHealMesh,
  createGlider, createBus, flashCharacter, randomOutfit, type CharRig, type Outfit,
} from './actors';
import { sfx } from './sfx';

// ---------------- HUD types ----------------
export interface HudSlot {
  kind: 'weapon' | 'heal';
  icon: string; name: string; rarity?: Rarity;
  mag?: number; reserve?: number; count?: number; maxCount?: number;
}
export interface FeedItem { id: number; text: string; t: number; me: boolean }
export interface DamageNum { id: number; x: number; y: number; z: number; amount: number; crit: boolean; foe: boolean; t: number }
export interface HudState {
  hp: number; shield: number; maxHp: number;
  mats: { wood: number; brick: number; metal: number };
  slots: (HudSlot | null)[]; cur: number;
  reloading: { t: number; total: number } | null;
  heal: { t: number; total: number; name: string } | null;
  kills: number; alive: number; placement: number;
  stormText: string; stormT: number; phase: number; totalPhases: number; inStorm: boolean;
  buildMode: 'none' | 'wall' | 'ramp'; buildMat: BuildMat;
  prompt: string | null; aiming: boolean; scoped: boolean; spreadPx: number;
  hitmark: { t: number; crit: boolean; kill: boolean } | null;
  feed: FeedItem[]; elim: string | null; elimT: number;
  result: null | 'win' | 'lose'; killer: string;
  dropHint: string | null; pickaxe: boolean; time: number;
  dmgDir: { a: number; t: number } | null;
  lowAmmo: boolean;
}

export interface MinimapState {
  px: number; pz: number; yaw: number;
  bots: { x: number; z: number }[];
  storm: { cx: number; cz: number; r: number; nx: number; nz: number; nr: number };
  chests: { x: number; z: number }[];
  towns: { x: number; z: number; name: string }[];
}

type SlotW = { kind: 'weapon'; wid: WeaponId; rarity: Rarity; mag: number; reserve: number };
type SlotH = { kind: 'heal'; hid: HealId; count: number };
type Slot = SlotW | SlotH | null;

interface BotAI {
  state: 'loot' | 'combat' | 'rotate' | 'heal';
  dest: THREE.Vector3; strafeDir: number; strafeT: number;
  reactT: number; skill: number; stuckT: number;
  lastPos: THREE.Vector3; enemy: Fighter | null; thinkT: number; fireT: number;
}

interface Fighter {
  isPlayer: boolean; name: string;
  rig: CharRig; outfit: Outfit;
  pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; pitch: number;
  hp: number; shield: number; alive: boolean; deathT: number;
  slots: Slot[]; cur: number;
  mats: { wood: number; brick: number; metal: number };
  reloading: number; reloadTotal: number; fireCd: number;
  healing: { t: number; total: number; hid: HealId } | null;
  pickaxe: boolean; swingCd: number;
  moveAmt: number; airborne: boolean; firing: number; aiming: boolean;
  ai: BotAI | null;
  dropping: boolean; gliding: boolean; dropTarget: THREE.Vector3; dropDelay: number;
  gunMesh: THREE.Group | null; gliderMesh: THREE.Group | null;
  label: THREE.Sprite | null; labelCanvas: HTMLCanvasElement | null; labelT: number;
  stormTick: number; stepT: number;
}

interface GroundItem {
  kind: 'weapon' | 'heal' | 'mats' | 'ammo';
  wid: WeaponId; rarity: Rarity; mag: number; reserve: number;
  hid: HealId; count: number;
  mesh: THREE.Group; pos: THREE.Vector3; phase: number;
}

interface BuildPiece {
  mesh: THREE.Mesh; hp: number; maxHp: number; mat: BuildMat;
  type: 'wall' | 'ramp'; cx: number; cz: number; y0: number; dir: number; birth: number;
}

interface Tracer { mesh: THREE.Mesh; life: number; max: number }
interface Particle { mesh: THREE.Mesh; vel: THREE.Vector3; life: number; max: number; grav: number }
interface Platform { minX: number; maxX: number; minZ: number; maxZ: number; top: number }

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = THREE.MathUtils.clamp;
function angleLerp(a: number, b: number, t: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

const WEAPON_ICONS: Record<WeaponId, string> = { ar: '🔫', shotgun: '💥', smg: '🔊', sniper: '🎯', pistol: '🔫' };
const HEAL_ICONS: Record<HealId, string> = { shield: '🛡️', medkit: '💊', bandage: '🩹' };
const BOT_COUNT = 11;
const GRID = 3.2;

function makeRampGeometry(): THREE.BufferGeometry {
  const h = GRID, w = GRID / 2, d = GRID / 2;
  // ascending toward -Z
  const A = [-w, 0, d], B = [w, 0, d], C = [-w, 0, -d], D = [w, 0, -d], E = [-w, h, -d], F = [w, h, -d];
  const tris = [
    ...A, ...B, ...F, ...A, ...F, ...E,       // slope
    ...C, ...E, ...F, ...C, ...F, ...D,       // back
    ...A, ...C, ...D, ...A, ...D, ...B,       // bottom
    ...A, ...E, ...C,                          // left
    ...B, ...D, ...F,                          // right
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tris), 3));
  g.computeVertexNormals();
  return g;
}

export class Game {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  world: WorldData;
  onHud: (h: HudState) => void;

  player!: Fighter;
  bots: Fighter[] = [];
  items: GroundItem[] = [];
  builds: BuildPiece[] = [];
  platforms: Platform[] = [];
  tracers: Tracer[] = [];
  particles: Particle[] = [];

  keys = new Set<string>();
  locked = false;
  paused = false;
  mouseDown = false; aimDown = false;
  buildMode: 'none' | 'wall' | 'ramp' = 'none';
  buildMat: BuildMat = 'wood';
  buildDir = 0;
  ghost: THREE.Mesh | null = null;
  ghostRampGeo: THREE.BufferGeometry;

  storm = { phase: 0, state: 'wait' as 'wait' | 'shrink' | 'done', t: STORM_PHASES[0].wait, cx: 0, cz: 0, r: 235, sx: 0, sz: 0, sr: 235, nx: 0, nz: 0, nr: 120, active: false };
  stormWall!: THREE.Mesh;
  stormPillar!: THREE.Mesh;

  bus!: THREE.Group; busT = 0; busActive = true;
  busFrom = new THREE.Vector3(-300, 135, -170);
  busTo = new THREE.Vector3(300, 135, 170);

  feed: FeedItem[] = [];
  dmgNums: DamageNum[] = [];
  feedId = 1; dmgId = 1;
  kills = 0; startTime = 0; matchTime = 0;
  result: null | 'win' | 'lose' = null;
  killer = '';
  elim: string | null = null; elimT = -99;
  hitmark: { t: number; crit: boolean; kill: boolean } | null = null;
  dmgDir: { a: number; t: number } | null = null;
  prompt: string | null = null;
  interactItem: GroundItem | null = null;
  interactChest: number = -1;
  elapsed = 0;
  hudT = 0;
  raf = 0;
  disposed = false;
  quality: 'high' | 'low' = 'high';
  camDist = 4.6;
  fovCur = 75;
  muzzleLight: THREE.PointLight;
  muzzleSprite: THREE.Sprite;
  enemyMuzzle: THREE.PointLight;
  raycaster = new THREE.Raycaster();
  tmpV = new THREE.Vector3(); tmpV2 = new THREE.Vector3(); tmpV3 = new THREE.Vector3();
  tmpQ = new THREE.Quaternion();
  stormOverlay = 0;

  constructor(canvas: HTMLCanvasElement, onHud: (h: HudState) => void) {
    this.canvas = canvas;
    this.onHud = onHud;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xaed9f5, 200, 720);
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1500);
    this.world = buildWorld(this.scene);
    this.ghostRampGeo = makeRampGeometry();

    // lookout deck platform
    const dgy = getHeight(8, -8);
    this.platforms.push({ minX: 8 - 3.3, maxX: 8 + 3.3, minZ: -8 - 3.3, maxZ: -8 + 3.3, top: dgy + 9.45 });

    // storm wall
    const wallMat = new THREE.MeshBasicMaterial({ color: 0x7d3fd1, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, fog: false });
    this.stormWall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 160, 72, 1, true), wallMat);
    this.stormWall.position.y = 60;
    this.scene.add(this.stormWall);
    this.stormPillar = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 220, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    this.stormPillar.position.y = 100;
    this.scene.add(this.stormPillar);

    // muzzle lights
    this.muzzleLight = new THREE.PointLight(0xffd27a, 0, 18, 1.8);
    this.scene.add(this.muzzleLight);
    const spMat = new THREE.SpriteMaterial({ color: 0xffe9a3, transparent: true, opacity: 0, depthWrite: false });
    this.muzzleSprite = new THREE.Sprite(spMat);
    this.muzzleSprite.scale.set(1.4, 1.4, 1);
    this.scene.add(this.muzzleSprite);
    this.enemyMuzzle = new THREE.PointLight(0xffab91, 0, 16, 1.8);
    this.scene.add(this.enemyMuzzle);

    // bus
    this.bus = createBus();
    this.scene.add(this.bus);

    this.setupFighters();
    this.setupLoot();
    this.setupStormTarget();
    this.attachInput();
    sfx.startAmbient();
    this.startTime = performance.now();
  }

  // ================= SETUP =================
  setupFighters() {
    const mkFighter = (isPlayer: boolean, name: string, outfit: Outfit): Fighter => {
      const rig = createCharacter(outfit);
      this.scene.add(rig.group);
      return {
        isPlayer, name, rig, outfit,
        pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0,
        hp: 100, shield: 0, alive: true, deathT: 0,
        slots: [null, null, null, null, null], cur: 0,
        mats: { wood: 60, brick: 30, metal: 20 },
        reloading: 0, reloadTotal: 1, fireCd: 0, healing: null,
        pickaxe: false, swingCd: 0,
        moveAmt: 0, airborne: false, firing: 0, aiming: false,
        ai: null, dropping: true, gliding: false,
        dropTarget: new THREE.Vector3(), dropDelay: 0,
        gunMesh: null, gliderMesh: null, label: null, labelCanvas: null, labelT: -99,
        stormTick: 0, stepT: 0,
      };
    };
    // player on bus
    this.player = mkFighter(true, 'YOU', { skin: 0xf2c89b, shirt: 0x2f80ed, pants: 0x2b2f36, hair: 0x2b2118, pack: 0xffd224 });
    this.player.pos.copy(this.busFrom).add(new THREE.Vector3(0, 2.2, 0));
    this.player.dropDelay = -1;
    // bots
    const names = [...BOT_NAMES].sort(() => Math.random() - 0.5).slice(0, BOT_COUNT);
    const towns = [...TOWN_CENTERS];
    names.forEach((n, i) => {
      const b = mkFighter(false, n, randomOutfit(i * 7919 + 13));
      const t = towns[i % towns.length];
      b.dropTarget.set(t.x + rand(-30, 30), 0, t.z + rand(-30, 30));
      b.dropTarget.y = getHeight(b.dropTarget.x, b.dropTarget.z);
      b.dropDelay = 1.5 + i * 1.15 + rand(0, 0.8);
      b.pos.copy(this.busFrom);
      b.rig.group.visible = false;
      const skill = rand(0.35, 0.85);
      b.ai = {
        state: 'loot', dest: new THREE.Vector3().copy(b.dropTarget),
        strafeDir: Math.random() < 0.5 ? 1 : -1, strafeT: 0,
        reactT: 0, skill, stuckT: 0, lastPos: new THREE.Vector3(), enemy: null, thinkT: Math.random(), fireT: 0,
      };
      // starting pistol
      b.slots[0] = { kind: 'weapon', wid: 'pistol', rarity: 'common', mag: 15, reserve: 60 };
      b.slots[3] = { kind: 'heal', hid: 'bandage', count: 3 };
      b.mats = { wood: 80, brick: 40, metal: 20 };
      this.attachGun(b);
      this.makeLabel(b);
      this.bots.push(b);
    });
    this.attachGun(this.player);
  }

  makeLabel(b: Fighter) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 80;
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
    sp.scale.set(3.4, 1.05, 1);
    sp.position.y = 2.75;
    b.rig.group.add(sp);
    b.label = sp; b.labelCanvas = c;
    this.drawLabel(b);
  }
  drawLabel(b: Fighter) {
    if (!b.labelCanvas || !b.label) return;
    const ctx = b.labelCanvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 80);
    ctx.font = 'bold 30px Arial';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(48, 4, 160, 34);
    ctx.fillStyle = '#fff';
    ctx.fillText(b.name.slice(0, 12), 128, 31);
    // hp bar
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(38, 46, 180, 14);
    const frac = b.hp / 100;
    ctx.fillStyle = frac > 0.5 ? '#5be35b' : frac > 0.25 ? '#ffcf3f' : '#ff5252';
    ctx.fillRect(40, 48, 176 * clamp(frac, 0, 1), 10);
    if (b.shield > 0) {
      ctx.fillStyle = '#29b6f6';
      ctx.fillRect(40, 48, 176 * clamp(b.shield / 100, 0, 1) * 0.999, 4);
    }
    (b.label.material as THREE.SpriteMaterial).map!.needsUpdate = true;
    const show = this.elapsed - b.labelT < 5 && b.alive;
    b.label.visible = show;
  }

  setupLoot() {
    const spots = [...this.world.lootSpots].sort(() => Math.random() - 0.5).slice(0, 66);
    for (const s of spots) this.spawnLootAt(s, false);
  }

  spawnLootAt(spot: { x: number; y: number; z: number }, forceWeapon: boolean, preset?: Partial<GroundItem>) {
    const r = Math.random();
    let kind: GroundItem['kind'] = 'weapon';
    if (!forceWeapon) {
      if (r < 0.68) kind = 'weapon';
      else if (r < 0.85) kind = 'heal';
      else if (r < 0.94) kind = 'mats';
      else kind = 'ammo';
    }
    this.spawnItem(spot.x, spot.y, spot.z, {
      kind,
      wid: preset?.wid,
      rarity: preset?.rarity,
      mag: preset?.mag, reserve: preset?.reserve,
      hid: preset?.hid, count: preset?.count,
    } as Partial<GroundItem>);
  }

  spawnItem(x: number, y: number, z: number, p: Partial<GroundItem>) {
    const gy = getHeight(x, z);
    if (gy < 0.4) { // nudge out of water
      x += rand(-6, 6); z += rand(-6, 6);
    }
    const kind = p.kind ?? 'weapon';
    const item: GroundItem = {
      kind, wid: p.wid ?? (['ar', 'ar', 'shotgun', 'shotgun', 'smg', 'pistol', 'pistol', 'sniper'] as WeaponId[])[Math.floor(Math.random() * 8)],
      rarity: p.rarity ?? this.rollRarity(),
      mag: p.mag ?? 0, reserve: p.reserve ?? 0,
      hid: p.hid ?? (['shield', 'medkit', 'bandage'] as HealId[])[Math.floor(Math.random() * 3)],
      count: p.count ?? 0,
      mesh: new THREE.Group(), pos: new THREE.Vector3(x, Math.max(y, getHeight(x, z) + 0.35), z), phase: Math.random() * 6,
    };
    if (kind === 'weapon') {
      const def = WEAPONS[item.wid];
      if (!p.mag) item.mag = def.mag;
      if (p.reserve === undefined) item.reserve = Math.floor(def.ammoPerPickup * rand(0.5, 1));
    }
    if (kind === 'heal' && !p.count) item.count = HEALS[item.hid].count;
    // visuals
    const g = item.mesh;
    if (kind === 'weapon') {
      const gun = createGunMesh(item.wid, item.rarity);
      gun.rotation.y = Math.PI / 2;
      gun.position.y = 0.55;
      g.add(gun);
      const col = new THREE.Color([0x9e9e9e, 0x4caf50, 0x2196f3, 0xc74ded, 0xffb300][RARITY_ORDER.indexOf(item.rarity)]);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 3.4, 10, 1, true),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
      beam.position.y = 1.7; g.add(beam);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.07, 8, 24),
        new THREE.MeshBasicMaterial({ color: col }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; g.add(ring);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.7), new THREE.MeshLambertMaterial({ color: 0x37474f }));
      pad.position.y = 0.05; g.add(pad);
    } else if (kind === 'heal') {
      const hm = createHealMesh(item.hid);
      hm.position.y = 0.5; g.add(hm);
      const col = item.hid === 'shield' ? 0x29b6f6 : item.hid === 'medkit' ? 0x66bb6a : 0xffffff;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.6, 10, 1, true),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
      beam.position.y = 1.3; g.add(beam);
    } else if (kind === 'mats') {
      const boxm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshLambertMaterial({ color: 0xc89b6a }));
      boxm.position.y = 0.5; boxm.rotation.y = 0.5; boxm.castShadow = true; g.add(boxm);
      const boxm2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshLambertMaterial({ color: 0x9aa3b2 }));
      boxm2.position.set(0.5, 0.35, 0.3); boxm2.castShadow = true; g.add(boxm2);
    } else {
      const boxm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.4), new THREE.MeshLambertMaterial({ color: 0xd9a441 }));
      boxm.position.y = 0.4; boxm.castShadow = true; g.add(boxm);
    }
    g.position.copy(item.pos);
    g.traverse(o => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
    this.scene.add(g);
    this.items.push(item);
    return item;
  }

  rollRarity(): Rarity {
    const r = Math.random() * 100;
    if (r < 36) return 'common';
    if (r < 62) return 'uncommon';
    if (r < 82) return 'rare';
    if (r < 94) return 'epic';
    return 'legendary';
  }

  setupStormTarget() {
    const p = STORM_PHASES[0];
    const a = Math.random() * Math.PI * 2, d = rand(0, (this.storm.r - p.radius) * 0.5);
    this.storm.nx = clamp(Math.cos(a) * d, -120, 120);
    this.storm.nz = clamp(Math.sin(a) * d, -120, 120);
    this.storm.nr = p.radius;
  }

  // ================= INPUT =================
  onKeyDown = (e: KeyboardEvent) => {
    if (this.disposed) return;
    if (['Tab', 'Space'].includes(e.code)) e.preventDefault();
    this.keys.add(e.code);
    if (!this.locked || this.paused || this.result) return;
    const p = this.player;
    if (e.code === 'Space' && p.dropping && !p.gliding && this.busActive && p.dropDelay === -2) {
      // already falling fast; nothing
    }
    switch (e.code) {
      case 'KeyR':
        if (this.buildMode !== 'none') this.buildDir = (this.buildDir + 1) % (this.buildMode === 'wall' ? 2 : 4);
        else this.startReload(p);
        break;
      case 'KeyT': this.buildDir = (this.buildDir + 1) % (this.buildMode === 'wall' ? 2 : 4); break;
      case 'KeyQ':
        if (p.dropping) break;
        this.setBuildMode(this.buildMode === 'wall' ? 'none' : 'wall');
        break;
      case 'KeyF':
        if (p.dropping) break;
        this.setBuildMode(this.buildMode === 'ramp' ? 'none' : 'ramp');
        break;
      case 'KeyM':
        this.buildMat = this.buildMat === 'wood' ? 'brick' : this.buildMat === 'brick' ? 'metal' : 'wood';
        sfx.swap();
        break;
      case 'KeyE': this.tryInteract(); break;
      case 'KeyX':
        if (this.buildMode !== 'none') this.setBuildMode('none');
        p.pickaxe = !p.pickaxe;
        p.reloading = 0; p.healing = null;
        sfx.swap();
        this.attachGun(p);
        break;
      case 'Digit1': case 'Digit2': case 'Digit3': case 'Digit4': case 'Digit5': {
        const i = parseInt(e.code.slice(5)) - 1;
        if (this.buildMode !== 'none') this.setBuildMode('none');
        if (p.cur !== i) {
          p.cur = i; p.pickaxe = false; p.reloading = 0; p.healing = null;
          sfx.swap(); this.attachGun(p);
        }
        break;
      }
    }
  };
  onKeyUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };
  onMouseMove = (e: MouseEvent) => {
    if (!this.locked || this.paused || this.result || this.disposed) return;
    const sens = 0.0026 * (this.player.aiming ? 0.6 : 1);
    const p = this.player;
    p.yaw -= e.movementX * sens;
    const scoped = this.isScoped();
    const lim = scoped ? 0.9 : 1.45;
    p.pitch = clamp(p.pitch - e.movementY * sens, -lim, lim);
  };
  onMouseDown = (e: MouseEvent) => {
    if (!this.locked || this.paused || this.result || this.disposed) return;
    if (e.button === 0) this.mouseDown = true;
    if (e.button === 2) this.aimDown = true;
    if (e.button === 0 && this.buildMode !== 'none') this.tryPlaceBuild();
  };
  onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.mouseDown = false;
    if (e.button === 2) this.aimDown = false;
  };
  onWheel = (e: WheelEvent) => {
    if (!this.locked || this.paused || this.result) return;
    const p = this.player;
    if (this.buildMode !== 'none') {
      const order: BuildMat[] = ['wood', 'brick', 'metal'];
      let i = order.indexOf(this.buildMat) + (e.deltaY > 0 ? 1 : -1);
      i = (i + 3) % 3;
      this.buildMat = order[i];
      sfx.swap();
    } else {
      const d = e.deltaY > 0 ? 1 : -1;
      p.cur = (p.cur + d + 5) % 5;
      p.pickaxe = false; p.reloading = 0; p.healing = null;
      this.attachGun(p);
    }
  };
  onLockChange = () => {
    this.locked = document.pointerLockElement === this.canvas;
    if (this.locked) this.paused = false;
    else if (!this.result && this.elapsed > 0.5) this.paused = true;
  };
  lockPointer() {
    try {
      const r = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined;
      if (r && typeof r.catch === 'function') r.catch(() => {});
    } catch { /* browser cooldown; user clicks again */ }
  }
  onResize = () => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };
  onClick = () => {
    if (!this.locked && !this.result && !this.disposed) {
      sfx.ensure();
      this.lockPointer();
    }
  };

  attachInput() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('wheel', this.onWheel);
    document.addEventListener('pointerlockchange', this.onLockChange);
    window.addEventListener('resize', this.onResize);
    this.canvas.addEventListener('click', this.onClick);
    this.canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  detachInput() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('wheel', this.onWheel);
    document.removeEventListener('pointerlockchange', this.onLockChange);
    window.removeEventListener('resize', this.onResize);
    this.canvas.removeEventListener('click', this.onClick);
  }

  setBuildMode(m: 'none' | 'wall' | 'ramp') {
    this.buildMode = m;
    const p = this.player;
    p.healing = null;
    if (m !== 'none') {
      p.pickaxe = false;
      // auto-orient wall to face player
      const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
      this.buildDir = m === 'wall' ? (Math.abs(fx) > Math.abs(fz) ? 1 : 0) : (Math.abs(fx) > Math.abs(fz) ? (fx > 0 ? 1 : 3) : (fz > 0 ? 2 : 0));
      sfx.swap();
      this.attachGun(p);
    } else {
      this.buildDir = 0;
      this.attachGun(p);
    }
  }

  // ================= HELPERS =================
  aliveBots() { return this.bots.filter(b => b.alive); }
  aliveCount() { return (this.player.alive ? 1 : 0) + this.aliveBots().length; }

  curSlot(f: Fighter): Slot { return f.slots[f.cur]; }

  isScoped() {
    const s = this.curSlot(this.player);
    return this.aimDown && s?.kind === 'weapon' && s.wid === 'sniper' && !this.player.pickaxe && this.buildMode === 'none';
  }

  attachGun(f: Fighter) {
    if (f.gunMesh) { f.rig.gunMount.remove(f.gunMesh); f.gunMesh = null; }
    if (this.buildMode !== 'none' && f.isPlayer) return;
    if (f.pickaxe) {
      f.gunMesh = createPickaxe();
      f.gunMesh.rotation.x = -0.6;
      f.gunMesh.position.set(0.1, -0.1, 0.1);
      f.rig.gunMount.add(f.gunMesh);
      return;
    }
    const s = this.curSlot(f);
    if (s?.kind === 'weapon') {
      f.gunMesh = createGunMesh(s.wid, s.rarity);
      f.gunMesh.rotation.y = Math.PI;
      f.rig.gunMount.add(f.gunMesh);
    } else if (s?.kind === 'heal') {
      f.gunMesh = createHealMesh(s.hid);
      f.rig.gunMount.add(f.gunMesh);
    }
  }

  addFeed(text: string, me: boolean) {
    this.feed.push({ id: this.feedId++, text, t: this.elapsed, me });
    if (this.feed.length > 6) this.feed.shift();
  }

  addDmg(x: number, y: number, z: number, amount: number, crit: boolean, foe: boolean) {
    this.dmgNums.push({ id: this.dmgId++, x, y, z, amount: Math.round(amount), crit, foe, t: this.elapsed });
    if (this.dmgNums.length > 24) this.dmgNums.shift();
  }

  muzzleWorld(f: Fighter, out: THREE.Vector3): THREE.Vector3 {
    if (f.gunMesh) {
      const mz = f.gunMesh.userData.muzzleZ ?? -0.6;
      out.set(0, 0, f.pickaxe ? 0 : -mz);
      // gunMount faces forward of character; character faces -Z when yaw=0? We rotate group.y = yaw
      return f.rig.gunMount.localToWorld(out);
    }
    out.copy(f.pos); out.y += 1.5;
    return out;
  }

  // ---- analytic blockers ----
  rayStatic(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): number {
    let best = maxDist;
    // terrain march
    const step = 2.0;
    let prevT = 0;
    let px = origin.x, py = origin.y, pz = origin.z;
    let prevAbove = py - getHeight(px, pz);
    for (let t = step; t < best; t += step) {
      px = origin.x + dir.x * t; py = origin.y + dir.y * t; pz = origin.z + dir.z * t;
      if (Math.abs(px) > 340 || Math.abs(pz) > 340) break;
      const above = py - getHeight(px, pz);
      if (above < 0 && prevAbove >= 0) {
        // bisect
        let lo = prevT, hi = t;
        for (let i = 0; i < 6; i++) {
          const mid = (lo + hi) / 2;
          const mx = origin.x + dir.x * mid, my = origin.y + dir.y * mid, mz = origin.z + dir.z * mid;
          if (my - getHeight(mx, mz) < 0) hi = mid; else lo = mid;
        }
        best = Math.min(best, (lo + hi) / 2);
        break;
      }
      prevAbove = above; prevT = t;
      if (py < -4 && dir.y <= 0) { best = Math.min(best, t); break; }
    }
    // circles (trees/rocks/cars/lamps)
    for (const c of this.world.colliders) {
      const ox = origin.x - c.x, oz = origin.z - c.z;
      const a = dir.x * dir.x + dir.z * dir.z;
      if (a < 1e-8) continue;
      const b = 2 * (ox * dir.x + oz * dir.z);
      const cc = ox * ox + oz * oz - c.r * c.r;
      const disc = b * b - 4 * a * cc;
      if (disc < 0) continue;
      const t = (-b - Math.sqrt(disc)) / (2 * a);
      if (t > 0.5 && t < best) {
        const y = origin.y + dir.y * t;
        const base = getHeight(c.x, c.z);
        const h = c.r > 1.4 ? 3.2 : 5.5;
        if (y > base - 0.5 && y < base + h) best = t;
      }
    }
    // house boxes
    for (const bx of this.world.boxes) {
      const t = this.rayBox(origin, dir, bx.minX, bx.maxX, bx.minZ, bx.maxZ,
        getHeight((bx.minX + bx.maxX) / 2, (bx.minZ + bx.maxZ) / 2), bx.h);
      if (t > 0.5 && t < best) best = t;
    }
    return best;
  }

  rayBox(o: THREE.Vector3, d: THREE.Vector3, minX: number, maxX: number, minZ: number, maxZ: number, baseY: number, h: number): number {
    let tmin = 0, tmax = Infinity;
    if (Math.abs(d.x) < 1e-9) { if (o.x < minX || o.x > maxX) return Infinity; }
    else {
      let t1 = (minX - o.x) / d.x, t2 = (maxX - o.x) / d.x;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    }
    if (Math.abs(d.z) < 1e-9) { if (o.z < minZ || o.z > maxZ) return Infinity; }
    else {
      let t1 = (minZ - o.z) / d.z, t2 = (maxZ - o.z) / d.z;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    }
    if (Math.abs(d.y) < 1e-9) { if (o.y < baseY || o.y > baseY + h) return Infinity; }
    else {
      let t1 = (baseY - o.y) / d.y, t2 = (baseY + h - o.y) / d.y;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    }
    return tmax >= tmin ? tmin : Infinity;
  }

  rayBuilds(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): { t: number; piece: BuildPiece | null } {
    if (!this.builds.length) return { t: maxDist, piece: null };
    this.raycaster.set(origin, dir);
    this.raycaster.far = maxDist;
    const meshes = this.builds.map(b => b.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (!hits.length) return { t: maxDist, piece: null };
    const piece = this.builds.find(b => b.mesh === hits[0].object) ?? null;
    return { t: hits[0].distance, piece };
  }

  rayFighter(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number, exclude: Fighter): { t: number; f: Fighter | null; head: boolean } {
    let best = maxDist; let bf: Fighter | null = null; let head = false;
    const all = [this.player, ...this.bots];
    for (const f of all) {
      if (f === exclude || !f.alive || f.dropping) continue;
      // head sphere
      const hx = f.pos.x, hy = f.pos.y + 2.05, hz = f.pos.z;
      const th = this.raySphere(origin, dir, hx, hy, hz, 0.42);
      if (th > 0 && th < best) { best = th; bf = f; head = true; }
      // body: two spheres torso+legs
      const tb = this.raySphere(origin, dir, f.pos.x, f.pos.y + 1.25, f.pos.z, 0.62);
      if (tb > 0 && tb < best) { best = tb; bf = f; head = false; }
      const tl = this.raySphere(origin, dir, f.pos.x, f.pos.y + 0.5, f.pos.z, 0.5);
      if (tl > 0 && tl < best) { best = tl; bf = f; head = false; }
    }
    return { t: best, f: bf, head };
  }

  raySphere(o: THREE.Vector3, d: THREE.Vector3, cx: number, cy: number, cz: number, r: number): number {
    const ox = o.x - cx, oy = o.y - cy, oz = o.z - cz;
    const b = ox * d.x + oy * d.y + oz * d.z;
    const c = ox * ox + oy * oy + oz * oz - r * r;
    const disc = b * b - c;
    if (disc < 0) return -1;
    const t = -b - Math.sqrt(disc);
    return t > 0 ? t : -1;
  }

  groundAt(x: number, z: number, feetY = Infinity): number {
    let g = getHeight(x, z);
    for (const p of this.platforms) {
      if (x > p.minX && x < p.maxX && z > p.minZ && z < p.maxZ && feetY >= p.top - 1.2) {
        if (p.top <= feetY + 0.6) g = Math.max(g, p.top);
      }
    }
    for (const b of this.builds) {
      if (b.type !== 'ramp') continue;
      const h = GRID / 2;
      if (Math.abs(x - b.cx) > h || Math.abs(z - b.cz) > h) continue;
      const top = this.rampTop(b, x, z);
      if (feetY >= top - 0.9 && top <= feetY + 1.0) g = Math.max(g, top);
    }
    return g;
  }

  rampTop(b: BuildPiece, x: number, z: number): number {
    const h = GRID / 2;
    let t = 0;
    if (b.dir === 0) t = (b.cz + h - z) / GRID;       // up toward -z
    else if (b.dir === 2) t = (z - (b.cz - h)) / GRID; // up toward +z
    else if (b.dir === 1) t = (x - (b.cx - h)) / GRID; // up toward +x
    else t = (b.cx + h - x) / GRID;                    // up toward -x
    return b.y0 + clamp(t, 0, 1) * GRID;
  }

  collide(pos: THREE.Vector3, radius: number, feetY: number) {
    const all = this.world.colliders;
    for (const c of all) {
      const dx = pos.x - c.x, dz = pos.z - c.z;
      const rr = radius + c.r;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        const base = getHeight(c.x, c.z);
        if (feetY < base + 3.5) {
          pos.x = c.x + (dx / d) * rr;
          pos.z = c.z + (dz / d) * rr;
        }
      }
    }
    const pushBox = (minX: number, maxX: number, minZ: number, maxZ: number, baseY: number, h: number) => {
      if (feetY > baseY + h - 0.35) return;
      if (feetY < baseY - 1.5) return;
      const nx = clamp(pos.x, minX, maxX), nz = clamp(pos.z, minZ, maxZ);
      const dx = pos.x - nx, dz = pos.z - nz;
      const d2 = dx * dx + dz * dz;
      if (d2 < radius * radius) {
        if (d2 > 1e-6) {
          const d = Math.sqrt(d2);
          pos.x = nx + (dx / d) * radius;
          pos.z = nz + (dz / d) * radius;
        } else {
          // inside: push along min axis
          const pl = pos.x - minX, pr = maxX - pos.x, pn = pos.z - minZ, pf = maxZ - pos.z;
          const m = Math.min(pl, pr, pn, pf);
          if (m === pl) pos.x = minX - radius;
          else if (m === pr) pos.x = maxX + radius;
          else if (m === pn) pos.z = minZ - radius;
          else pos.z = maxZ + radius;
        }
      }
    };
    for (const bx of this.world.boxes) {
      pushBox(bx.minX, bx.maxX, bx.minZ, bx.maxZ, getHeight((bx.minX + bx.maxX) / 2, (bx.minZ + bx.maxZ) / 2), bx.h);
    }
    for (const b of this.builds) {
      if (b.type !== 'wall') continue;
      const t = 0.35;
      if (b.dir === 0) pushBox(b.cx - GRID / 2, b.cx + GRID / 2, b.cz - t, b.cz + t, b.y0, GRID);
      else pushBox(b.cx - t, b.cx + t, b.cz - GRID / 2, b.cz + GRID / 2, b.y0, GRID);
    }
    // island bounds
    const rr = Math.sqrt(pos.x * pos.x + pos.z * pos.z);
    if (rr > 235) { pos.x *= 235 / rr; pos.z *= 235 / rr; }
  }

  // ================= COMBAT =================
  startReload(f: Fighter) {
    const s = this.curSlot(f);
    if (s?.kind !== 'weapon' || f.reloading > 0 || f.healing) return;
    const def = WEAPONS[s.wid];
    if (s.mag >= def.mag || s.reserve <= 0) return;
    f.reloading = def.reloadTime;
    f.reloadTotal = def.reloadTime;
    if (f.isPlayer) sfx.reload();
  }

  fireWeapon(shooter: Fighter, origin: THREE.Vector3, dirBase: THREE.Vector3, spreadDeg: number) {
    const s = this.curSlot(shooter);
    if (s?.kind !== 'weapon') return;
    const def = WEAPONS[s.wid];
    if (s.mag <= 0) {
      if (shooter.isPlayer) { sfx.dryFire(); this.startReload(shooter); }
      else this.startReload(shooter);
      return;
    }
    s.mag--;
    shooter.fireCd = def.interval;
    shooter.firing = 0.09;
    const mzl = this.muzzleWorld(shooter, this.tmpV3);
    // flash
    if (shooter.isPlayer) {
      this.muzzleLight.position.copy(mzl);
      this.muzzleLight.intensity = 26;
      this.muzzleSprite.position.copy(mzl);
      (this.muzzleSprite.material as THREE.SpriteMaterial).opacity = 0.95;
      this.muzzleSprite.scale.setScalar(def.id === 'shotgun' || def.id === 'sniper' ? 2.4 : 1.5);
      sfx.shoot(def.id, def.soundPitch);
    } else {
      this.enemyMuzzle.position.copy(mzl);
      this.enemyMuzzle.intensity = 18;
      const d = mzl.distanceTo(this.player.pos);
      sfx.enemyShoot(d);
    }
    // pellets
    for (let i = 0; i < def.pellets; i++) {
      const dir = this.tmpV.copy(dirBase);
      const sp = THREE.MathUtils.degToRad(spreadDeg);
      dir.x += rand(-sp, sp); dir.y += rand(-sp, sp); dir.z += rand(-sp, sp);
      dir.normalize();
      const maxD = def.range * rand(0.95, 1.05);
      const tStatic = this.rayStatic(origin, dir, maxD);
      const { t: tBuild, piece } = this.rayBuilds(origin, dir, Math.min(tStatic, maxD));
      const { t: tF, f: hitF, head } = this.rayFighter(origin, dir, Math.min(tStatic, tBuild, maxD), shooter);
      let endT = Math.min(tStatic, tBuild, maxD);
      let endF: Fighter | null = null; let endHead = false; let endPiece: BuildPiece | null = null;
      if (hitF && tF <= endT + 0.01) { endT = tF; endF = hitF; endHead = head; }
      else if (piece && tBuild <= tStatic + 0.01) { endT = tBuild; endPiece = piece; }
      const hx = origin.x + dir.x * endT, hy = origin.y + dir.y * endT, hz = origin.z + dir.z * endT;
      this.spawnTracer(mzl, this.tmpV2.set(hx, hy, hz), def.tracerColor);
      if (endF) {
        let dmg = def.damage[s.rarity] * (endHead ? def.headMult : 1);
        // falloff
        if (def.id === 'shotgun') dmg *= clamp(1 - endT / def.range, 0.15, 1);
        else if (def.id === 'smg' || def.id === 'pistol') dmg *= clamp(1.1 - endT / (def.range * 1.4), 0.5, 1);
        else if (def.id === 'ar') dmg *= clamp(1.05 - endT / (def.range * 1.6), 0.6, 1);
        this.damageFighter(endF, dmg, shooter, endHead, hx, hy, hz);
      } else if (endPiece) {
        this.damageBuild(endPiece, def.damage[s.rarity] * (def.id === 'shotgun' ? 0.8 : 1), hx, hy, hz);
        this.spawnImpact(hx, hy, hz, 0xc9a06a, 5);
      } else if (endT < maxD - 0.5) {
        this.spawnImpact(hx, hy, hz, endT >= tStatic - 0.01 ? 0x7cc65a : 0xcccccc, 4);
      }
    }
    // recoil for player
    if (shooter.isPlayer) {
      shooter.pitch = clamp(shooter.pitch + def.kick * 0.011, -1.5, 1.5);
      shooter.yaw += rand(-1, 1) * def.kick * 0.004;
    }
  }

  damageFighter(target: Fighter, dmg: number, attacker: Fighter, head: boolean, hx: number, hy: number, hz: number) {
    if (!target.alive || this.result) return;
    let rem = dmg;
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, rem);
      target.shield -= absorbed; rem -= absorbed;
      this.spawnImpact(hx, hy, hz, 0x29b6f6, 6);
      if (target.shield <= 0 && absorbed > 0) {
        target.shield = 0;
        if (attacker.isPlayer) sfx.shieldBreak();
      }
    }
    if (rem > 0) {
      target.hp -= rem;
      this.spawnImpact(hx, hy, hz, 0xff5252, 6);
    }
    flashCharacter(target.rig);
    target.labelT = this.elapsed;
    this.drawLabel(target);
    if (attacker.isPlayer && !target.isPlayer) {
      const kill = target.hp <= 0;
      this.hitmark = { t: this.elapsed, crit: head, kill };
      if (head) sfx.headshot(); else sfx.hit();
      this.addDmg(target.pos.x, target.pos.y + 2.4, target.pos.z, dmg, head, true);
    }
    if (target.isPlayer) {
      sfx.hurt();
      const dx = attacker.pos.x - target.pos.x, dz = attacker.pos.z - target.pos.z;
      const worldA = Math.atan2(dx, dz);
      let rel = worldA - target.yaw + Math.PI;
      this.dmgDir = { a: rel, t: this.elapsed };
      this.addDmg(target.pos.x + rand(-1, 1), target.pos.y + 2.2, target.pos.z, dmg, false, false);
    }
    if (target.hp <= 0) this.killFighter(target, attacker);
  }

  killFighter(target: Fighter, attacker: Fighter) {
    target.hp = 0; target.alive = false; target.deathT = this.elapsed;
    target.healing = null; target.reloading = 0;
    if (target.gliderMesh) { target.rig.group.remove(target.gliderMesh); target.gliderMesh = null; }
    // drops
    const s = this.curSlot(target);
    if (s?.kind === 'weapon') {
      this.spawnItem(target.pos.x + rand(-1, 1), target.pos.y + 0.4, target.pos.z + rand(-1, 1),
        { kind: 'weapon', wid: s.wid, rarity: s.rarity, mag: s.mag, reserve: Math.max(s.reserve, 20) });
    } else {
      this.spawnItem(target.pos.x, target.pos.y + 0.4, target.pos.z, { kind: 'ammo' });
    }
    if (Math.random() < 0.6) this.spawnItem(target.pos.x + rand(-1.5, 1.5), target.pos.y + 0.4, target.pos.z + rand(-1.5, 1.5), { kind: 'mats' });
    if (Math.random() < 0.4) this.spawnItem(target.pos.x + rand(-1.5, 1.5), target.pos.y + 0.4, target.pos.z + rand(-1.5, 1.5), { kind: 'heal' });
    // mats to killer
    attacker.mats.wood = Math.min(999, attacker.mats.wood + 40);
    attacker.mats.brick = Math.min(999, attacker.mats.brick + 30);
    attacker.mats.metal = Math.min(999, attacker.mats.metal + 20);
    // feed
    const an = attacker.isPlayer ? 'YOU' : attacker.name;
    const tn = target.isPlayer ? 'YOU' : target.name;
    const weaponIcon = (() => { const cs = this.curSlot(attacker); return cs?.kind === 'weapon' ? WEAPON_ICONS[cs.wid] : '⚔️'; })();
    this.addFeed(`${an} ${weaponIcon} ${tn}`, attacker.isPlayer || target.isPlayer);
    if (target.isPlayer) {
      this.killer = attacker.isPlayer ? '' : attacker.name;
      sfx.death();
      this.endMatch('lose');
    } else if (attacker.isPlayer) {
      this.kills++;
      sfx.eliminated();
      this.elim = `ELIMINATED ${target.name}`;
      this.elimT = this.elapsed;
      if (this.aliveBots().length === 0) this.endMatch('win');
    } else {
      const d = target.pos.distanceTo(this.player.pos);
      if (d < 90) sfx.enemyShoot(d * 0.5);
      if (this.aliveBots().length === 0 && this.player.alive) this.endMatch('win');
    }
  }

  damageBuild(b: BuildPiece, dmg: number, hx: number, hy: number, hz: number) {
    b.hp -= dmg;
    const m = b.mesh.material as THREE.MeshLambertMaterial;
    m.emissive.setHex(0xffffff);
    m.emissiveIntensity = 0.35;
    setTimeout(() => { m.emissiveIntensity = 0; }, 60);
    if (b.hp <= 0) {
      this.scene.remove(b.mesh);
      this.builds.splice(this.builds.indexOf(b), 1);
      const col = BUILD_COLORS[b.mat];
      for (let i = 0; i < 10; i++) {
        this.spawnParticle(hx, hy, hz, col, rand(2, 6), 0.7);
      }
      sfx.buildBreak();
    }
  }

  endMatch(r: 'win' | 'lose') {
    if (this.result) return;
    this.result = r;
    if (document.pointerLockElement) document.exitPointerLock();
    if (r === 'win') sfx.victory();
  }

  // ================= INTERACT / LOOT =================
  tryInteract() {
    const p = this.player;
    if (p.dropping || !p.alive) return;
    // chest
    if (this.interactChest >= 0) {
      const c = this.world.chestSpots[this.interactChest];
      if (!c.opened) {
        c.opened = true;
        if (c.lid) c.lid.rotation.x = -1.1;
        if (c.glow) c.glow.visible = false;
        sfx.chest();
        const luck: Rarity = Math.random() < 0.3 ? 'legendary' : Math.random() < 0.6 ? 'epic' : 'rare';
        const wid = (['ar', 'shotgun', 'smg', 'sniper'] as WeaponId[])[Math.floor(Math.random() * 4)];
        this.spawnItem(c.x + rand(-1, 1), c.y + 0.3, c.z + rand(-1, 1), { kind: 'weapon', wid, rarity: luck });
        this.spawnItem(c.x + rand(-1.5, 1.5), c.y + 0.3, c.z + rand(-1.5, 1.5), { kind: 'heal', hid: Math.random() < 0.5 ? 'shield' : 'medkit' });
        p.mats.wood = Math.min(999, p.mats.wood + 50);
        p.mats.brick = Math.min(999, p.mats.brick + 40);
        p.mats.metal = Math.min(999, p.mats.metal + 30);
      }
      return;
    }
    const it = this.interactItem;
    if (!it) return;
    if (it.kind === 'mats') {
      p.mats.wood = Math.min(999, p.mats.wood + 45);
      p.mats.brick = Math.min(999, p.mats.brick + 35);
      p.mats.metal = Math.min(999, p.mats.metal + 25);
      sfx.pickup();
      this.removeItem(it);
      return;
    }
    if (it.kind === 'ammo') {
      for (const s of p.slots) {
        if (s?.kind === 'weapon') s.reserve = Math.min(999, s.reserve + Math.floor(WEAPONS[s.wid].ammoPerPickup * 0.6));
      }
      sfx.pickup();
      this.removeItem(it);
      return;
    }
    // weapon / heal -> inventory
    let idx = p.cur;
    const cur = p.slots[idx];
    if (cur && it.kind === 'weapon' && cur.kind === 'weapon') {
      // swap: drop current
      this.spawnItem(p.pos.x, p.pos.y + 0.5, p.pos.z, { kind: 'weapon', wid: cur.wid, rarity: cur.rarity, mag: cur.mag, reserve: cur.reserve });
    } else if (cur && it.kind === 'heal' && cur.kind === 'heal' && cur.hid === it.hid) {
      cur.count = Math.min(HEALS[cur.hid].count * 2, cur.count + it.count);
      sfx.pickup();
      this.removeItem(it);
      return;
    } else if (cur) {
      const empty = p.slots.findIndex(s => s === null);
      if (empty >= 0) idx = empty;
      else {
        // drop current whatever it is
        const c = p.slots[p.cur];
        if (c?.kind === 'weapon') this.spawnItem(p.pos.x, p.pos.y + 0.5, p.pos.z, { kind: 'weapon', wid: c.wid, rarity: c.rarity, mag: c.mag, reserve: c.reserve });
        else if (c?.kind === 'heal') this.spawnItem(p.pos.x, p.pos.y + 0.5, p.pos.z, { kind: 'heal', hid: c.hid, count: c.count });
        idx = p.cur;
      }
    }
    if (it.kind === 'weapon') {
      p.slots[idx] = { kind: 'weapon', wid: it.wid, rarity: it.rarity, mag: it.mag, reserve: it.reserve };
      if (it.rarity === 'epic' || it.rarity === 'legendary') sfx.rarePickup(); else sfx.pickup();
    } else {
      p.slots[idx] = { kind: 'heal', hid: it.hid, count: it.count };
      sfx.pickup();
    }
    p.cur = idx; p.pickaxe = false; p.reloading = 0;
    this.attachGun(p);
    this.removeItem(it);
  }

  removeItem(it: GroundItem) {
    this.scene.remove(it.mesh);
    const i = this.items.indexOf(it);
    if (i >= 0) this.items.splice(i, 1);
  }

  updateInteract() {
    const p = this.player;
    this.prompt = null; this.interactItem = null; this.interactChest = -1;
    if (p.dropping || !p.alive || this.result) return;
    let best = 3.4;
    for (const it of this.items) {
      const d = it.pos.distanceTo(p.pos);
      if (d < best) { best = d; this.interactItem = it; }
    }
    let bc = 3.2; let bi = -1;
    this.world.chestSpots.forEach((c, i) => {
      if (c.opened) return;
      const d = Math.sqrt((c.x - p.pos.x) ** 2 + (c.z - p.pos.z) ** 2);
      if (d < bc) { bc = d; bi = i; }
    });
    if (bi >= 0) { this.interactChest = bi; this.interactItem = null; this.prompt = 'Open Chest'; return; }
    if (this.interactItem) {
      const it = this.interactItem;
      if (it.kind === 'weapon') this.prompt = `${WEAPONS[it.wid].name} · ${it.rarity.toUpperCase()}`;
      else if (it.kind === 'heal') this.prompt = HEALS[it.hid].name;
      else if (it.kind === 'mats') this.prompt = 'Materials';
      else this.prompt = 'Ammo';
    }
  }

  // ================= BUILDING =================
  ghostCell(): { cx: number; cz: number; y0: number } | null {
    const p = this.player;
    const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
    const px = p.pos.x + fx * 3.6, pz = p.pos.z + fz * 3.6;
    const cx = Math.round(px / GRID) * GRID, cz = Math.round(pz / GRID) * GRID;
    const y0 = Math.max(this.groundAt(cx, cz, p.pos.y + 2), 0.4);
    if (Math.abs(cx - p.pos.x) > 10 || Math.abs(cz - p.pos.z) > 10) return null;
    return { cx, cz, y0 };
  }

  updateGhost() {
    if (this.ghost) {
      this.scene.remove(this.ghost);
      if (this.ghost.geometry !== this.ghostRampGeo) this.ghost.geometry.dispose();
      (this.ghost.material as THREE.Material).dispose();
      this.ghost = null;
    }
    if (this.buildMode === 'none' || this.player.dropping || !this.player.alive) return;
    const cell = this.ghostCell();
    if (!cell) return;
    const geo = this.buildMode === 'wall' ? new THREE.BoxGeometry(GRID, GRID, 0.3) : this.ghostRampGeo;
    const ok = this.player.mats[this.buildMat] >= BUILD_COST && !this.buildAt(cell.cx, cell.cz, this.buildMode, this.buildDir);
    const mat = new THREE.MeshBasicMaterial({ color: ok ? 0x35c4ff : 0xff5252, transparent: true, opacity: 0.55, depthWrite: false });
    const m = new THREE.Mesh(geo, mat);
    if (this.buildMode === 'wall') {
      m.position.set(cell.cx, cell.y0 + GRID / 2, cell.cz);
      m.rotation.y = this.buildDir === 1 ? Math.PI / 2 : 0;
    } else {
      m.position.set(cell.cx, cell.y0, cell.cz);
      m.rotation.y = this.buildDir * Math.PI / 2;
    }
    this.scene.add(m);
    this.ghost = m;
  }

  buildAt(cx: number, cz: number, type: 'wall' | 'ramp', dir: number): BuildPiece | undefined {
    return this.builds.find(b => Math.abs(b.cx - cx) < 0.5 && Math.abs(b.cz - cz) < 0.5 && b.type === type && (type === 'ramp' ? b.dir === dir : true));
  }

  tryPlaceBuild() {
    const p = this.player;
    if (this.buildMode === 'none' || p.dropping || !p.alive) return;
    const cell = this.ghostCell();
    if (!cell) return;
    if (p.mats[this.buildMat] < BUILD_COST) { sfx.dryFire(); return; }
    if (this.buildAt(cell.cx, cell.cz, this.buildMode, this.buildDir)) return;
    p.mats[this.buildMat] -= BUILD_COST;
    const color = BUILD_COLORS[this.buildMat];
    const mat = new THREE.MeshLambertMaterial({ color });
    let mesh: THREE.Mesh;
    if (this.buildMode === 'wall') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(GRID, GRID, 0.32), mat);
      mesh.position.set(cell.cx, cell.y0 + GRID / 2, cell.cz);
      mesh.rotation.y = this.buildDir === 1 ? Math.PI / 2 : 0;
    } else {
      mesh = new THREE.Mesh(makeRampGeometry(), mat);
      mesh.position.set(cell.cx, cell.y0, cell.cz);
      mesh.rotation.y = this.buildDir * Math.PI / 2;
    }
    mesh.castShadow = true; mesh.receiveShadow = true;
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({ color: 0x2b2f36, transparent: true, opacity: 0.35 }));
    mesh.add(edge);
    this.scene.add(mesh);
    const hp = BUILD_HP[this.buildMat];
    this.builds.push({ mesh, hp, maxHp: hp, mat: this.buildMat, type: this.buildMode, cx: cell.cx, cz: cell.cz, y0: cell.y0, dir: this.buildDir, birth: this.elapsed });
    sfx.build();
    if (this.builds.length > 220) {
      const old = this.builds.shift()!;
      this.scene.remove(old.mesh);
    }
  }

  // ================= FX =================
  tracerGeo = new THREE.BoxGeometry(0.09, 0.09, 1);
  spawnTracer(from: THREE.Vector3, to: THREE.Vector3, color: number) {
    const len = from.distanceTo(to);
    if (len < 1) return;
    const m = new THREE.Mesh(this.tracerGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, fog: false }));
    m.position.copy(from).lerp(to, 0.5);
    m.lookAt(to);
    m.scale.z = len;
    this.scene.add(m);
    this.tracers.push({ mesh: m, life: 0.09, max: 0.09 });
    if (this.tracers.length > 48) {
      const t = this.tracers.shift()!;
      this.scene.remove(t.mesh);
      (t.mesh.material as THREE.Material).dispose();
    }
  }

  particleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  spawnParticle(x: number, y: number, z: number, color: number, speed: number, life: number) {
    const m = new THREE.Mesh(this.particleGeo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z);
    this.scene.add(m);
    this.particles.push({
      mesh: m,
      vel: new THREE.Vector3(rand(-speed, speed), rand(1, speed * 1.4), rand(-speed, speed)),
      life, max: life, grav: 14,
    });
    if (this.particles.length > 160) {
      const q = this.particles.shift()!;
      this.scene.remove(q.mesh);
      (q.mesh.material as THREE.Material).dispose();
    }
  }
  spawnImpact(x: number, y: number, z: number, color: number, n: number) {
    for (let i = 0; i < n; i++) this.spawnParticle(x, y, z, color, 4, 0.5);
  }

  // ================= STORM =================
  updateStorm(dt: number) {
    const s = this.storm;
    if (!s.active) return;
    if (s.state === 'done') return;
    s.t -= dt;
    const phase = STORM_PHASES[Math.min(s.phase, STORM_PHASES.length - 1)];
    if (s.state === 'wait' && s.t <= 0) {
      s.state = 'shrink'; s.t = phase.shrink;
      s.sx = s.cx; s.sz = s.cz; s.sr = s.r;
      sfx.stormWarn();
      this.addFeed('⚡ Storm is shrinking!', true);
    } else if (s.state === 'shrink') {
      const k = 1 - clamp(s.t / phase.shrink, 0, 1);
      const e = k * k * (3 - 2 * k);
      s.cx = s.sx + (s.nx - s.sx) * e;
      s.cz = s.sz + (s.nz - s.sz) * e;
      s.r = s.sr + (s.nr - s.sr) * e;
      if (s.t <= 0) {
        s.phase++;
        if (s.phase >= STORM_PHASES.length) { s.state = 'done'; }
        else {
          const np = STORM_PHASES[s.phase];
          s.state = 'wait'; s.t = np.wait;
          const a = Math.random() * Math.PI * 2;
          const d = rand(0, Math.max(0, (s.r - np.radius) * 0.55));
          s.nx = s.cx + Math.cos(a) * d;
          s.nz = s.cz + Math.sin(a) * d;
          s.nr = np.radius;
          sfx.stormWarn();
          this.addFeed(`⚡ Eye of the storm shrinks in ${np.wait}s`, true);
        }
      }
    }
    // visuals
    this.stormWall.position.set(s.cx, 60, s.cz);
    this.stormWall.scale.set(s.r, 1, s.r);
    this.stormPillar.position.set(s.nx, 100, s.nz);
    // damage
    const dps = phase.dps;
    for (const f of [this.player, ...this.bots]) {
      if (!f.alive || f.dropping) continue;
      const d = Math.sqrt((f.pos.x - s.cx) ** 2 + (f.pos.z - s.cz) ** 2);
      if (d > s.r) {
        f.stormTick += dt;
        if (f.stormTick >= 1) {
          f.stormTick = 0;
          f.hp -= dps;
          if (f.isPlayer) {
            sfx.stormTick();
            this.addDmg(f.pos.x, f.pos.y + 2.4, f.pos.z, dps, false, false);
          }
          if (f.hp <= 0) {
            f.hp = 0; f.alive = false; f.deathT = this.elapsed;
            const nm = f.isPlayer ? 'YOU' : f.name;
            this.addFeed(`☠️ ${nm} was consumed by the Storm`, f.isPlayer);
            if (f.isPlayer) { this.killer = 'The Storm'; this.endMatch('lose'); }
            else if (this.aliveBots().length === 0 && this.player.alive) this.endMatch('win');
          }
        }
      }
    }
  }

  stormText(): string {
    const s = this.storm;
    if (!s.active) return 'DROPPING';
    if (s.state === 'done') return 'STORM SURGE';
    const mm = Math.floor(Math.max(0, s.t) / 60), ss = Math.floor(Math.max(0, s.t) % 60);
    const ts = `${mm}:${ss.toString().padStart(2, '0')}`;
    return s.state === 'wait' ? `STORM SHRINKS IN ${ts}` : `STORM SHRINKING ${ts}`;
  }

  // ================= PLAYER UPDATE =================
  updatePlayer(dt: number) {
    const p = this.player;
    if (!p.alive) return;
    // --- drop phase ---
    if (p.dropping) {
      const jumped = p.dropDelay === -2;
      if (!jumped) {
        // riding bus
        p.pos.copy(this.bus.position).add(this.tmpV.set(0, 1.75, 0));
        p.yaw = Math.atan2(-(this.busTo.x - this.busFrom.x), -(this.busTo.z - this.busFrom.z));
        if (this.keys.has('Space') || !this.busActive) {
          p.dropDelay = -2;
          sfx.glider();
        }
      } else {
        const g = getHeight(p.pos.x, p.pos.z);
        if (!p.gliding && p.pos.y < g + 55) {
          p.gliding = true;
          p.gliderMesh = createGlider();
          p.gliderMesh.position.y = 2.9;
          p.rig.group.add(p.gliderMesh);
          sfx.glider();
        }
        // steer (camera-relative, forward-biased glide)
        const sp = p.gliding ? 17 : 11;
        let mx = 0, mz = 0;
        if (this.keys.has('KeyW')) mz -= 1;
        if (this.keys.has('KeyS')) mz += 1;
        if (this.keys.has('KeyA')) mx -= 1;
        if (this.keys.has('KeyD')) mx += 1;
        const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
        let wx = mx * cos + mz * sin, wz = -mx * sin + mz * cos;
        const wl0 = Math.hypot(wx, wz);
        if (wl0 < 0.01) { wx = -sin; wz = -cos; }
        else { wx /= wl0; wz /= wl0; }
        p.pos.x += wx * sp * dt;
        p.pos.z += wz * sp * dt;
        p.vel.y = p.gliding ? -6.5 : -30;
        p.pos.y += p.vel.y * dt;
        if (p.pos.y <= g + 0.1) {
          p.pos.y = g;
          p.dropping = false; p.gliding = false;
          if (p.gliderMesh) { p.rig.group.remove(p.gliderMesh); p.gliderMesh = null; }
          sfx.land();
          this.storm.active = true;
          this.addFeed('🪂 You landed! Find a weapon!', true);
        }
      }
      p.rig.group.position.copy(p.pos);
      p.rig.group.rotation.y = p.yaw + Math.PI;
      animateCharacter(p.rig, { moving: true, sprinting: false, aiming: false, airborne: true, time: this.elapsed, firing: false, gliding: p.gliding });
      return;
    }

    // --- look handled by mouse; movement ---
    const aiming = this.aimDown && this.buildMode === 'none' && !p.pickaxe && this.curSlot(p)?.kind === 'weapon' && !p.healing;
    p.aiming = aiming;
    let speed = 6.2;
    const sprinting = this.keys.has('ShiftLeft') && !aiming && this.keys.has('KeyW') && !p.healing;
    if (sprinting) speed = 8.6;
    if (aiming) speed = 3.4;
    if (p.healing) speed = 3.0;
    if (p.reloading > 0) speed *= 0.9;

    let ix = 0, iz = 0;
    if (this.keys.has('KeyW')) iz -= 1;
    if (this.keys.has('KeyS')) iz += 1;
    if (this.keys.has('KeyA')) ix -= 1;
    if (this.keys.has('KeyD')) ix += 1;
    const moving = ix !== 0 || iz !== 0;
    const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
    // camera-relative: forward=(-sin,-cos), right=(cos,-sin)
    const wx = ix * cos + iz * sin;
    const wz = -ix * sin + iz * cos;
    const wl = Math.hypot(wx, wz) || 1;
    const inWater = getHeight(p.pos.x, p.pos.z) < -0.4;
    const spd = speed * (inWater ? 0.55 : 1);
    p.vel.x = THREE.MathUtils.lerp(p.vel.x, moving ? (wx / wl) * spd : 0, 1 - Math.exp(-12 * dt));
    p.vel.z = THREE.MathUtils.lerp(p.vel.z, moving ? (wz / wl) * spd : 0, 1 - Math.exp(-12 * dt));
    p.pos.x += p.vel.x * dt;
    p.pos.z += p.vel.z * dt;

    // gravity / jump
    const g = this.groundAt(p.pos.x, p.pos.z, p.pos.y);
    p.vel.y -= 26 * dt;
    if (this.keys.has('Space') && !p.airborne && p.pos.y <= g + 0.15 && !p.healing) {
      p.vel.y = 9; p.airborne = true;
      sfx.jump();
    }
    p.pos.y += p.vel.y * dt;
    if (p.pos.y <= g) {
      if (p.airborne && p.vel.y < -12) sfx.land();
      p.pos.y = g; p.vel.y = 0; p.airborne = false;
    } else if (p.pos.y > g + 0.25) p.airborne = true;
    // swim: float on water surface instead of walking the seabed
    if (p.pos.y < -0.35 && getHeight(p.pos.x, p.pos.z) < -0.35) {
      p.pos.y = -0.35; p.vel.y = 0; p.airborne = false;
    }
    this.collide(p.pos, 0.55, p.pos.y);
    p.moveAmt = THREE.MathUtils.lerp(p.moveAmt, moving ? 1 : 0, 1 - Math.exp(-10 * dt));

    // mesh
    p.rig.group.position.copy(p.pos);
    if (moving && !aiming) {
      const targetYaw = Math.atan2(p.vel.x, p.vel.z);
      p.rig.group.rotation.y = angleLerp(p.rig.group.rotation.y, targetYaw, 1 - Math.exp(-12 * dt));
    } else {
      p.rig.group.rotation.y = angleLerp(p.rig.group.rotation.y, p.yaw + Math.PI, 1 - Math.exp(-18 * dt));
    }
    // mesh bob
    const bob = moving && !p.airborne ? Math.abs(Math.sin(this.elapsed * (sprinting ? 13 : 9))) * 0.09 : 0;
    p.rig.group.position.y += bob;

    // timers
    p.fireCd = Math.max(0, p.fireCd - dt);
    p.firing = Math.max(0, p.firing - dt);
    p.swingCd = Math.max(0, p.swingCd - dt);
    if (p.reloading > 0) {
      p.reloading -= dt;
      if (p.reloading <= 0) {
        const s = this.curSlot(p);
        if (s?.kind === 'weapon') {
          const def = WEAPONS[s.wid];
          const need = def.mag - s.mag;
          const take = Math.min(need, s.reserve);
          s.mag += take; s.reserve -= take;
        }
      }
    }
    if (p.healing) {
      p.healing.t -= dt;
      if (p.healing.t <= 0) {
        const h = HEALS[p.healing.hid];
        p.hp = Math.min(100, p.hp + h.heal);
        p.shield = Math.min(100, p.shield + h.shield);
        const s = this.curSlot(p);
        if (s?.kind === 'heal') {
          s.count--;
          if (s.count <= 0) { p.slots[p.cur] = null; this.attachGun(p); }
        }
        if (p.healing.hid === 'shield') sfx.shieldPot(); else sfx.heal();
        p.healing = null;
      }
    }

    // fire
    if (this.mouseDown && this.buildMode === 'none' && !p.healing && p.reloading <= 0) {
      const s = this.curSlot(p);
      if (p.pickaxe) {
        if (p.swingCd <= 0) { p.swingCd = 0.55; p.firing = 0.25; this.pickaxeSwing(p); }
      } else if (s?.kind === 'weapon') {
        const def = WEAPONS[s.wid];
        if (p.fireCd <= 0 && (def.auto || !this.prevMouse)) {
          const spread = aiming ? def.spreadAim : def.spreadHip;
          const o = this.camera.position.clone();
          const d = new THREE.Vector3();
          this.camera.getWorldDirection(d);
          this.fireWeapon(p, o, d, spread + (moving && !aiming ? 1.2 : 0));
        }
      } else if (s?.kind === 'heal') {
        this.startHeal(p);
      }
    }
    this.prevMouse = this.mouseDown;

    animateCharacter(p.rig, {
      moving, sprinting, aiming: aiming || this.mouseDown && this.buildMode === 'none',
      airborne: p.airborne, time: this.elapsed, firing: p.firing > 0, gliding: false,
    });
    // pickaxe swing pose
    if (p.pickaxe && p.firing > 0) {
      p.rig.rightArm.rotation.x = -2.4 + (0.25 - p.firing) * 8;
    }
    this.updateGhost();
    this.updateInteract();
  }
  prevMouse = false;

  startHeal(f: Fighter) {
    const s = this.curSlot(f);
    if (s?.kind !== 'heal' || f.healing) return;
    const h = HEALS[s.hid];
    if (h.heal > 0 && f.hp >= 100) return;
    if (s.hid === 'bandage' && f.hp >= 75) return;
    if (h.shield > 0 && f.shield >= 100) return;
    f.healing = { t: h.time, total: h.time, hid: s.hid };
    f.reloading = 0;
  }

  pickaxeSwing(f: Fighter) {
    const ry = f.isPlayer ? f.yaw : f.rig.group.rotation.y - Math.PI;
    const fx = -Math.sin(ry);
    const fz = -Math.cos(ry);
    const range = 3.4;
    // fighters
    for (const o of [this.player, ...this.bots]) {
      if (o === f || !o.alive || o.dropping) continue;
      const dx = o.pos.x - f.pos.x, dz = o.pos.z - f.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < range + 0.6 && Math.abs(o.pos.y - f.pos.y) < 2.4) {
        const dot = (dx * fx + dz * fz) / (d || 1);
        if (dot > 0.3) {
          this.damageFighter(o, 25, f, false, o.pos.x, o.pos.y + 1.4, o.pos.z);
          sfx.build();
          return;
        }
      }
    }
    // builds
    for (const b of [...this.builds]) {
      const dx = b.cx - f.pos.x, dz = b.cz - f.pos.z;
      if (Math.hypot(dx, dz) < range + 1.5) {
        const dot = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
        if (dot > 0.2) {
          this.damageBuild(b, 55, b.cx, b.y0 + 1.5, b.cz);
          f.mats.wood = Math.min(999, f.mats.wood + 6);
          sfx.build();
          return;
        }
      }
    }
    // harvest statics
    let bestD = range + 1; let bx = 0, bz = 0; let kind = '';
    for (const c of this.world.colliders) {
      const dx = c.x - f.pos.x, dz = c.z - f.pos.z;
      const d = Math.hypot(dx, dz) - c.r;
      if (d < bestD) {
        const dot = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
        if (dot > 0.25) { bestD = d; bx = c.x; bz = c.z; kind = c.r > 1.5 ? 'brick' : 'wood'; }
      }
    }
    if (kind) {
      const amt = 8 + Math.floor(Math.random() * 6);
      if (kind === 'wood') f.mats.wood = Math.min(999, f.mats.wood + amt);
      else f.mats.brick = Math.min(999, f.mats.brick + amt);
      this.spawnImpact(bx, getHeight(bx, bz) + 1.5, bz, kind === 'wood' ? 0x8d5a2b : 0x93a0ad, 6);
      sfx.build();
      if (f.isPlayer) this.addDmg(bx, getHeight(bx, bz) + 2.2, bz, amt, false, true);
    } else {
      sfx.swap();
    }
  }

  // ================= BOT AI =================
  updateBots(dt: number) {
    for (const b of this.bots) {
      if (!b.alive) continue;
      if (b.dropping) { this.updateBotDrop(b, dt); continue; }
      const ai = b.ai!;
      ai.thinkT -= dt; ai.fireT -= dt; ai.strafeT -= dt;
      b.fireCd = Math.max(0, b.fireCd - dt);
      b.firing = Math.max(0, b.firing - dt);
      b.swingCd = Math.max(0, b.swingCd - dt);
      if (b.reloading > 0) {
        b.reloading -= dt;
        if (b.reloading <= 0) {
          const s = this.curSlot(b);
          if (s?.kind === 'weapon') {
            const def = WEAPONS[s.wid];
            const need = def.mag - s.mag;
            const take = Math.min(need, s.reserve);
            s.mag += take; s.reserve -= take;
          }
        }
      }
      if (b.healing) {
        b.healing.t -= dt;
        if (b.healing.t <= 0) {
          const h = HEALS[b.healing.hid];
          b.hp = Math.min(100, b.hp + h.heal);
          b.shield = Math.min(100, b.shield + h.shield);
          const s = this.curSlot(b);
          if (s?.kind === 'heal') { s.count--; if (s.count <= 0) { b.slots[b.cur] = null; this.attachGun(b); } }
          b.healing = null;
        }
      }

      // periodic think
      if (ai.thinkT <= 0) {
        ai.thinkT = 0.25 + Math.random() * 0.2;
        this.botThink(b);
      }

      // steer
      let mvx = 0, mvz = 0;
      const hasEnemy = !!(ai.enemy && ai.enemy.alive && !ai.enemy.dropping);
      if (b.healing) { /* stand still */ }
      else if (hasEnemy && ai.state === 'combat') {
        const e = ai.enemy!;
        const dx = e.pos.x - b.pos.x, dz = e.pos.z - b.pos.z;
        const d = Math.hypot(dx, dz) || 1;
        // face enemy
        b.yaw = Math.atan2(-dx, -dz);
        // strafe + maintain range
        if (ai.strafeT <= 0) { ai.strafeT = rand(0.8, 1.8); if (Math.random() < 0.5) ai.strafeDir *= -1; }
        const px = -dz / d * ai.strafeDir, pz = dx / d * ai.strafeDir;
        const want = this.botWantRange(b);
        const fw = d > want + 6 ? 1 : d < want - 8 ? -1 : 0;
        mvx = px * 0.9 + (dx / d) * fw;
        mvz = pz * 0.9 + (dz / d) * fw;
        // shoot
        if (ai.reactT <= 0 && d < 75 && b.reloading <= 0 && !b.healing) {
          const s = this.curSlot(b);
          if (s?.kind === 'weapon') {
            const def = WEAPONS[s.wid];
            if (s.mag <= 0) this.startReload(b);
            else if (b.fireCd <= 0) {
              const o = this.tmpV.set(b.pos.x, b.pos.y + 1.6, b.pos.z);
              const err = (1.6 - ai.skill) * Math.max(d, 22) * 0.045;
              const aim = this.tmpV2.set(
                e.pos.x + rand(-1, 1) * err,
                e.pos.y + 1.4 + rand(-1, 1) * (1.6 - ai.skill) * 1.2,
                e.pos.z + rand(-1, 1) * err
              ).sub(o).normalize();
              // LOS check
              const tS = this.rayStatic(o, aim, d + 4);
              const { t: tB } = this.rayBuilds(o, aim, d + 4);
              if (tS >= d - 1.5) {
                this.fireWeapon(b, o.clone(), aim.clone(), def.spreadHip * (1.3 - ai.skill * 0.6));
                if (Math.random() < 0.06) ai.reactT = rand(0.4, 1.1); // burst pause
              } else if (tB < d && Math.random() < 0.5) {
                this.fireWeapon(b, o.clone(), aim.clone(), 2); // shoot through builds
              }
            }
          }
        } else ai.reactT -= dt;
      } else {
        // move to dest
        const dx = ai.dest.x - b.pos.x, dz = ai.dest.z - b.pos.z;
        const d = Math.hypot(dx, dz);
        if (d > 2.5) {
          mvx = dx / d; mvz = dz / d;
          b.yaw = angleLerp(b.yaw, Math.atan2(-mvx, -mvz), 0.25);
        } else if (ai.state === 'loot') {
          this.botPickDest(b);
        }
      }

      // apply movement
      const sp = hasEnemy && ai.state === 'combat' ? 4.6 : 6.4;
      b.vel.x = THREE.MathUtils.lerp(b.vel.x, mvx * sp, 1 - Math.exp(-8 * dt));
      b.vel.z = THREE.MathUtils.lerp(b.vel.z, mvz * sp, 1 - Math.exp(-8 * dt));
      b.pos.x += b.vel.x * dt;
      b.pos.z += b.vel.z * dt;
      // avoid deep water
      if (getHeight(b.pos.x, b.pos.z) < -1.2) {
        b.pos.x -= b.vel.x * dt * 2; b.pos.z -= b.vel.z * dt * 2;
        ai.dest.set(b.pos.x + rand(-30, 30), 0, b.pos.z + rand(-30, 30));
      }
      // gravity/jump
      const g = this.groundAt(b.pos.x, b.pos.z, b.pos.y);
      b.vel.y -= 26 * dt;
      // stuck? jump
      ai.stuckT += dt;
      if (ai.stuckT > 0.7) {
        const moved = Math.hypot(b.pos.x - ai.lastPos.x, b.pos.z - ai.lastPos.z);
        if (moved < 0.6 && (mvx !== 0 || mvz !== 0) && !b.airborne) b.vel.y = 9;
        ai.lastPos.copy(b.pos);
        ai.stuckT = 0;
      }
      // hop up steps
      if (!b.airborne && g > b.pos.y + 0.7) b.vel.y = 9;
      b.pos.y += b.vel.y * dt;
      if (b.pos.y <= g) { b.pos.y = g; b.vel.y = 0; b.airborne = false; }
      else if (b.pos.y > g + 0.25) b.airborne = true;
      this.collide(b.pos, 0.55, b.pos.y);

      b.rig.group.position.copy(b.pos);
      b.rig.group.rotation.y = angleLerp(b.rig.group.rotation.y, b.yaw + Math.PI, 1 - Math.exp(-10 * dt));
      const moving = Math.hypot(b.vel.x, b.vel.z) > 0.8;
      animateCharacter(b.rig, {
        moving, sprinting: false, aiming: hasEnemy, airborne: b.airborne,
        time: this.elapsed + b.dropDelay, firing: b.firing > 0, gliding: false,
      });
      if (this.elapsed - b.labelT > 5 && b.label?.visible) b.label.visible = false;

      // auto pickup
      this.botPickup(b);
    }
  }

  botWantRange(b: Fighter): number {
    const s = this.curSlot(b);
    if (s?.kind !== 'weapon') return 10;
    return { ar: 26, shotgun: 8, smg: 14, sniper: 48, pistol: 18 }[s.wid];
  }

  botThink(b: Fighter) {
    const ai = b.ai!;
    // find enemy
    let best: Fighter | null = null; let bd = 70;
    const cands = [this.player, ...this.bots];
    for (const o of cands) {
      if (o === b || !o.alive || o.dropping) continue;
      const d = o.pos.distanceTo(b.pos);
      if (d < bd) {
        // LOS
        const origin = this.tmpV.set(b.pos.x, b.pos.y + 1.6, b.pos.z);
        const dir = this.tmpV2.set(o.pos.x - b.pos.x, 1.4 - 1.6, o.pos.z - b.pos.z).normalize();
        const tS = this.rayStatic(origin, dir, d);
        if (tS >= d - 2) { best = o; bd = d; }
      }
    }
    ai.enemy = best;
    // bots scavenge ammo off-screen so they never get permanently stuck dry
    for (const sl of b.slots) {
      if (sl?.kind === 'weapon' && sl.mag <= 0 && sl.reserve <= 0) sl.reserve = WEAPONS[sl.wid].ammoPerPickup;
    }
    const hasGun = b.slots.some(x => x?.kind === 'weapon' && (x as SlotW).wid !== 'pistol');
    // heal?
    const healSlot = b.slots.find(x => x?.kind === 'heal') as SlotH | undefined;
    if (!best && healSlot && (b.hp < 55 || (b.shield < 40 && healSlot.hid === 'shield'))) {
      b.cur = b.slots.indexOf(healSlot);
      this.attachGun(b);
      this.startHeal(b);
      ai.state = 'heal';
      return;
    }
    if (best) {
      if (ai.state !== 'combat') ai.reactT = rand(0.35, 1.1) * (1.3 - ai.skill);
      ai.state = 'combat';
      // ensure gun equipped
      const gun = b.slots.find(x => x?.kind === 'weapon');
      if (gun && this.curSlot(b) !== gun) { b.cur = b.slots.indexOf(gun); b.healing = null; this.attachGun(b); }
      return;
    }
    // storm?
    const st = this.storm;
    const sd = Math.sqrt((b.pos.x - st.cx) ** 2 + (b.pos.z - st.cz) ** 2);
    if (st.active && sd > st.r * 0.92) {
      ai.state = 'rotate';
      ai.dest.set(st.nx + rand(-20, 20), 0, st.nz + rand(-20, 20));
      return;
    }
    // loot
    if (!hasGun || Math.random() < 0.3) {
      let bi: GroundItem | null = null; let bdd = 60;
      for (const it of this.items) {
        if (it.kind !== 'weapon') continue;
        const d = it.pos.distanceTo(b.pos);
        if (d < bdd) { bdd = d; bi = it; }
      }
      if (bi) { ai.state = 'loot'; ai.dest.copy((bi as GroundItem).pos); return; }
    }
    ai.state = 'loot';
    if (Math.hypot(ai.dest.x - b.pos.x, ai.dest.z - b.pos.z) < 4) this.botPickDest(b);
  }

  botPickDest(b: Fighter) {
    const ai = b.ai!;
    if (Math.random() < 0.55) {
      const t = TOWN_CENTERS[Math.floor(Math.random() * TOWN_CENTERS.length)];
      ai.dest.set(t.x + rand(-25, 25), 0, t.z + rand(-25, 25));
    } else {
      ai.dest.set(this.storm.nx + rand(-50, 50), 0, this.storm.nz + rand(-50, 50));
    }
    const l = Math.hypot(ai.dest.x, ai.dest.z);
    if (l > 170) { ai.dest.x *= 170 / l; ai.dest.z *= 170 / l; }
    ai.dest.y = getHeight(ai.dest.x, ai.dest.z);
  }

  botPickup(b: Fighter) {
    for (const it of [...this.items]) {
      if (it.pos.distanceTo(b.pos) > 2.2) continue;
      if (it.kind === 'mats') {
        b.mats.wood += 40; b.mats.brick += 30; b.mats.metal += 20;
        this.removeItem(it);
      } else if (it.kind === 'ammo') {
        for (const sl of b.slots) if (sl?.kind === 'weapon') sl.reserve += 40;
        this.removeItem(it);
      } else if (it.kind === 'weapon') {
        const cur = b.slots[0];
        const curR = cur?.kind === 'weapon' ? RARITY_ORDER.indexOf(cur.rarity) : -1;
        const newR = RARITY_ORDER.indexOf(it.rarity);
        const curIsPistol = cur?.kind === 'weapon' && cur.wid === 'pistol';
        if (newR > curR || curIsPistol || !cur) {
          if (cur?.kind === 'weapon' && !curIsPistol) {
            this.spawnItem(b.pos.x, b.pos.y + 0.4, b.pos.z, { kind: 'weapon', wid: cur.wid, rarity: cur.rarity, mag: cur.mag, reserve: cur.reserve });
          }
          b.slots[0] = { kind: 'weapon', wid: it.wid, rarity: it.rarity, mag: it.mag, reserve: it.reserve };
          b.cur = 0; this.attachGun(b);
          this.removeItem(it);
        }
      } else if (it.kind === 'heal') {
        const ex = b.slots.find(x => x?.kind === 'heal' && (x as SlotH).hid === it.hid) as SlotH | undefined;
        if (ex) { ex.count += it.count; this.removeItem(it); }
        else {
          const empty = b.slots.findIndex(x => x === null);
          if (empty >= 0) { b.slots[empty] = { kind: 'heal', hid: it.hid, count: it.count }; this.removeItem(it); }
        }
      }
      break;
    }
  }

  updateBotDrop(b: Fighter, dt: number) {
    if (this.elapsed < b.dropDelay) {
      b.pos.copy(this.bus.position);
      b.rig.group.position.copy(b.pos);
      return;
    }
    b.rig.group.visible = true;
    const g = getHeight(b.pos.x, b.pos.z);
    if (!b.gliding && b.pos.y < g + 50) {
      b.gliding = true;
      b.gliderMesh = createGlider();
      b.gliderMesh.position.y = 2.9;
      b.rig.group.add(b.gliderMesh);
    }
    // steer to target
    const dx = b.dropTarget.x - b.pos.x, dz = b.dropTarget.z - b.pos.z;
    const d = Math.hypot(dx, dz);
    const sp = b.gliding ? 20 : 8;
    if (d > 2) { b.pos.x += (dx / d) * Math.min(sp * dt, d); b.pos.z += (dz / d) * Math.min(sp * dt, d); }
    b.pos.y += (b.gliding ? -7 : -32) * dt;
    b.yaw = Math.atan2(-dx, -dz);
    if (b.pos.y <= g) {
      b.pos.y = g; b.dropping = false; b.gliding = false;
      if (b.gliderMesh) { b.rig.group.remove(b.gliderMesh); b.gliderMesh = null; }
      const ai = b.ai!;
      ai.dest.set(b.pos.x + rand(-20, 20), 0, b.pos.z + rand(-20, 20));
    }
    b.rig.group.position.copy(b.pos);
    b.rig.group.rotation.y = b.yaw + Math.PI;
    animateCharacter(b.rig, { moving: true, sprinting: false, aiming: false, airborne: true, time: this.elapsed, firing: false, gliding: b.gliding });
  }

  // ================= CAMERA =================
  updateCamera(dt: number) {
    const p = this.player;
    const scoped = this.isScoped();
    const aiming = p.aiming;
    const targetFov = scoped ? 24 : aiming ? (() => { const s = this.curSlot(p); return s?.kind === 'weapon' ? WEAPONS[s.wid].zoomFov : 60; })() : p.dropping && p.dropDelay === -2 ? 85 : 75;
    this.fovCur = THREE.MathUtils.lerp(this.fovCur, targetFov, 1 - Math.exp(-10 * dt));
    this.camera.fov = this.fovCur;
    this.camera.updateProjectionMatrix();

    const targetDist = scoped ? 0.6 : aiming ? 2.4 : p.dropping ? 7.5 : 4.8;
    this.camDist = THREE.MathUtils.lerp(this.camDist, targetDist, 1 - Math.exp(-8 * dt));
    const side = scoped ? 0.55 : aiming ? 1.0 : 0.85;
    const up = scoped ? 1.62 : aiming ? 1.7 : 2.1;

    const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
    const cp = Math.cos(p.pitch), sp = Math.sin(p.pitch);
    // boom dir (from head backwards)
    const bx = sin * cp, bz = cos * cp, by = -sp;
    let dist = this.camDist;
    // terrain collision: step back
    const hx = p.pos.x, hy = p.pos.y + up, hz = p.pos.z;
    for (let d = 0.8; d <= this.camDist; d += 0.7) {
      const x = hx + bx * d + cos * side * Math.min(1, d / 2), y = hy + by * d, z = hz + bz * d - sin * side * Math.min(1, d / 2);
      if (y < getHeight(x, z) + 0.35) { dist = Math.max(0.7, d - 0.9); break; }
    }
    const cx = hx + bx * dist + cos * side * (dist > 1 ? 1 : dist);
    const cy = hy + by * dist + 0.15;
    const cz = hz + bz * dist - sin * side * (dist > 1 ? 1 : dist);
    this.camera.position.set(cx, Math.max(cy, getHeight(cx, cz) + 0.3), cz);
    // look at aim point ahead
    const lookDist = 60;
    const lx = hx - sin * cp * lookDist + 0, ly = hy + sp * lookDist, lz = hz - cos * cp * lookDist;
    // compensate shoulder offset: shift look target
    this.camera.lookAt(lx - cos * side * 0.0, ly, lz + sin * side * 0.0);
    // apply shoulder by offsetting camera then lookAt adjusted point
    if (!scoped) {
      // slight roll when strafing
      this.camera.rotation.z += clamp(-p.vel.x * Math.cos(p.yaw) * 0.002, -0.02, 0.02);
    }
  }

  // ================= MISC UPDATES =================
  updateItems(dt: number) {
    for (const it of this.items) {
      it.phase += dt * 2;
      it.mesh.rotation.y += dt * 0.9;
      it.mesh.position.y = it.pos.y + Math.sin(it.phase) * 0.08;
    }
  }

  updateFx(dt: number) {
    for (const t of [...this.tracers]) {
      t.life -= dt;
      (t.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, t.life / t.max);
      if (t.life <= 0) {
        this.scene.remove(t.mesh);
        (t.mesh.material as THREE.Material).dispose();
        this.tracers.splice(this.tracers.indexOf(t), 1);
      }
    }
    for (const q of [...this.particles]) {
      q.life -= dt;
      q.vel.y -= q.grav * dt;
      q.mesh.position.addScaledVector(q.vel, dt);
      q.mesh.rotation.x += dt * 6; q.mesh.rotation.y += dt * 5;
      const s = clamp(q.life / q.max, 0, 1);
      q.mesh.scale.setScalar(Math.max(0.01, s));
      if (q.life <= 0) {
        this.scene.remove(q.mesh);
        (q.mesh.material as THREE.Material).dispose();
        this.particles.splice(this.particles.indexOf(q), 1);
      }
    }
    this.muzzleLight.intensity = Math.max(0, this.muzzleLight.intensity - dt * 320);
    this.enemyMuzzle.intensity = Math.max(0, this.enemyMuzzle.intensity - dt * 260);
    (this.muzzleSprite.material as THREE.SpriteMaterial).opacity = Math.max(0, (this.muzzleSprite.material as THREE.SpriteMaterial).opacity - dt * 12);
    // build pop-in
    for (const b of this.builds) {
      const k = (this.elapsed - b.birth) / 0.14;
      if (k < 1) b.mesh.scale.setScalar(0.6 + 0.4 * k);
      else if (b.mesh.scale.x !== 1) b.mesh.scale.setScalar(1);
    }
    // deaths: fall + fade
    for (const f of [this.player, ...this.bots]) {
      if (!f.alive && f.deathT > 0) {
        const k = this.elapsed - f.deathT;
        if (k < 0.6) {
          f.rig.group.rotation.x = -Math.PI / 2 * (k / 0.6);
          f.rig.group.position.y = f.pos.y + Math.sin(k / 0.6 * Math.PI) * 0.3;
        } else if (k > 4) {
          f.rig.group.visible = false;
        }
      }
    }
    // dmg nums expire
    for (const d of [...this.dmgNums]) {
      if (this.elapsed - d.t > 1.1) this.dmgNums.splice(this.dmgNums.indexOf(d), 1);
    }
  }

  updateBus(dt: number) {
    if (!this.busActive) return;
    this.busT += dt / 30;
    if (this.busT >= 1) {
      this.busActive = false;
      this.bus.visible = false;
      return;
    }
    this.bus.position.lerpVectors(this.busFrom, this.busTo, this.busT);
    this.bus.position.y += Math.sin(this.elapsed * 1.5) * 0.03;
    const d = this.tmpV.subVectors(this.busTo, this.busFrom);
    // bus body length runs along local X; align +X with travel dir
    this.bus.rotation.y = Math.atan2(-d.z, d.x);
  }

  // ================= HUD =================
  hudSnapshot(): HudState {
    const p = this.player;
    const s = this.curSlot(p);
    const slots: (HudSlot | null)[] = p.slots.map(x => {
      if (!x) return null;
      if (x.kind === 'weapon') return { kind: 'weapon', icon: WEAPON_ICONS[x.wid], name: WEAPONS[x.wid].short, rarity: x.rarity, mag: x.mag, reserve: x.reserve };
      return { kind: 'heal', icon: HEAL_ICONS[x.hid], name: HEALS[x.hid].short, count: x.count, maxCount: HEALS[x.hid].count };
    });
    let spreadPx = 26;
    if (s?.kind === 'weapon') {
      const def = WEAPONS[s.wid];
      const base = p.aiming ? def.spreadAim : def.spreadHip;
      spreadPx = 10 + base * 9 + (p.moveAmt * (p.aiming ? 2 : 10));
    } else if (p.pickaxe) spreadPx = 8;
    const inStorm = (() => {
      const st = this.storm;
      if (!st.active) return false;
      return Math.sqrt((p.pos.x - st.cx) ** 2 + (p.pos.z - st.cz) ** 2) > st.r;
    })();
    let dropHint: string | null = null;
    if (p.dropping) {
      dropHint = p.dropDelay === -2
        ? (p.gliding ? 'GLIDING — steer with WASD' : 'DIVING — hold W to go far!')
        : 'Press SPACE to jump from the Battle Bus!';
    }
    return {
      hp: Math.max(0, Math.ceil(p.hp)), shield: Math.max(0, Math.ceil(p.shield)), maxHp: 100,
      mats: { ...p.mats },
      slots, cur: p.cur,
      reloading: p.reloading > 0 ? { t: p.reloading, total: p.reloadTotal } : null,
      heal: p.healing ? { t: p.healing.t, total: p.healing.total, name: HEALS[p.healing.hid].name } : null,
      kills: this.kills, alive: this.aliveCount(),
      placement: this.result === 'lose' ? this.aliveCount() + 1 : this.aliveCount(),
      stormText: this.stormText(), stormT: this.storm.t,
      phase: Math.min(this.storm.phase + 1, STORM_PHASES.length), totalPhases: STORM_PHASES.length,
      inStorm,
      buildMode: this.buildMode, buildMat: this.buildMat,
      prompt: this.prompt, aiming: p.aiming, scoped: this.isScoped(), spreadPx,
      hitmark: this.hitmark && this.elapsed - this.hitmark.t < 0.5 ? this.hitmark : null,
      feed: [...this.feed], elim: this.elapsed - this.elimT < 2.6 ? this.elim : null, elimT: this.elimT,
      result: this.result, killer: this.killer,
      dropHint, pickaxe: p.pickaxe, time: this.matchTime,
      dmgDir: this.dmgDir && this.elapsed - this.dmgDir.t < 1.2 ? this.dmgDir : null,
      lowAmmo: s?.kind === 'weapon' ? s.mag <= Math.ceil(WEAPONS[s.wid].mag * 0.25) : false,
    };
  }

  getMinimap(): MinimapState {
    return {
      px: this.player.pos.x, pz: this.player.pos.z, yaw: this.player.yaw,
      bots: this.aliveBots().map(b => ({ x: b.pos.x, z: b.pos.z })),
      storm: { cx: this.storm.cx, cz: this.storm.cz, r: this.storm.r, nx: this.storm.nx, nz: this.storm.nz, nr: this.storm.nr },
      chests: this.world.chestSpots.filter(c => !c.opened).map(c => ({ x: c.x, z: c.z })),
      towns: TOWN_CENTERS.map(t => ({ x: t.x, z: t.z, name: t.name })),
    };
  }

  project(x: number, y: number, z: number): { x: number; y: number; behind: boolean } {
    this.tmpV.set(x, y, z).project(this.camera);
    return { x: (this.tmpV.x * 0.5 + 0.5) * window.innerWidth, y: (-this.tmpV.y * 0.5 + 0.5) * window.innerHeight, behind: this.tmpV.z > 1 };
  }

  // ================= LOOP =================
  last = performance.now();
  loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    let dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    // if lock was never acquired (or was lost), hold on pause screen
    if (!this.locked && !this.result && this.elapsed > 1.5) this.paused = true;
    if (this.paused) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    this.elapsed += dt;
    if (!this.result) this.matchTime += dt;
    this.updateBus(dt);
    this.updatePlayer(dt);
    if (!this.result) this.updateBots(dt);
    else {
      // still animate bots wandering on end screen bg
      for (const b of this.aliveBots()) {
        b.rig.group.position.copy(b.pos);
      }
    }
    this.updateStorm(dt);
    this.world.update(dt, this.elapsed);
    this.updateItems(dt);
    this.updateFx(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
    this.hudT += dt;
    if (this.hudT > 0.05) { this.hudT = 0; this.onHud(this.hudSnapshot()); }
  };

  start() {
    sfx.ensure();
    this.lockPointer();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
    this.onHud(this.hudSnapshot());
  }

  setQuality(q: 'high' | 'low') {
    this.quality = q;
    this.renderer.shadowMap.enabled = q === 'high';
    this.renderer.setPixelRatio(q === 'high' ? Math.min(window.devicePixelRatio, 1.6) : 1);
    this.scene.traverse(o => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.castShadow = q === 'high' ? m.castShadow : false; }
    });
  }

  resume() {
    sfx.ensure();
    this.lockPointer();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.detachInput();
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
    this.scene.traverse(o => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        const mt = m.material as THREE.Material | THREE.Material[];
        if (Array.isArray(mt)) mt.forEach(x => x.dispose()); else mt?.dispose();
      }
    });
    this.renderer.dispose();
  }
}

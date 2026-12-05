import * as THREE from 'three';
import { AudioTelemetry, soundEngine } from './audio';
import { CharacterRig } from './character';
import {
  BOT_NAMES,
  BUILD_COST,
  CHARACTER_SKINS,
  ITEM_CATALOG,
  POIS,
  STORM_PHASES,
} from './constants';
import { getTerrainHeight } from './noise';
import {
  AmmoPool,
  BuildMaterialType,
  BuildPieceType,
  CharacterSkin,
  DifficultyLevel,
  FloatingDamage,
  GunfireBlip,
  HudSnapshot,
  InventoryItem,
  ItemDefinition,
  KillFeedEntry,
  MatchPhase,
  MaterialsPool,
  PickupPrompt,
} from './types';
import { IslandWorld } from './world';

interface BotEntity {
  id: string;
  name: string;
  skin: CharacterSkin;
  rig: CharacterRig;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  yaw: number;
  pitch: number;
  grounded: boolean;
  gliding: boolean;
  health: number;
  shield: number;
  alive: boolean;
  weapon: ItemDefinition;
  loadedAmmo: number;
  fireCooldown: number;
  reloadTimer: number;
  buildCooldown: number;
  aiTimer: number;
  strafeDir: number;
  waypoint: THREE.Vector3;
  targetId: string | null; // 'player' or bot.id
  wood: number;
  recoilKick: number;
  recentlyFiredTimer: number;
}

interface TracerBeam {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
}

export interface EngineOptions {
  container: HTMLElement;
  onHudUpdate: (snapshot: HudSnapshot) => void;
}

export class BattleRoyaleEngine {
  private readonly container: HTMLElement;
  private readonly onHudUpdate: (snapshot: HudSnapshot) => void;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public world!: IslandWorld;

  // Match & Settings
  private matchPhase: MatchPhase = 'lobby';
  private difficulty: DifficultyLevel = 'standard';
  private selectedSkinIndex = 0;
  private paused = false;
  private inventoryOpen = false;
  private fullMapOpen = false;
  private pointerLocked = false;

  // Player State
  private playerRig!: CharacterRig;
  private playerPos = new THREE.Vector3(-58, 12, -52);
  private playerVel = new THREE.Vector3();
  private playerGrounded = true;
  private playerGliding = false;
  private playerCrouching = false;
  private playerHealth = 100;
  private playerMaxHealth = 100;
  private playerShield = 50;
  private playerMaxShield = 100;
  private playerStamina = 100;

  // Camera & Input
  private camYaw = 0.65;
  private camPitch = -0.12;
  private currentCamPos = new THREE.Vector3();
  private keys = new Set<string>();
  private mouseLeftDown = false;
  private mouseRightDown = false;
  private dragLookActive = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Loadout & Resources
  private slots: (InventoryItem | null)[] = [null, null, null, null, null, null];
  private activeSlot = 0;
  private ammo: AmmoPool = { medium: 90, shells: 24, light: 120, heavy: 10 };
  private materials: MaterialsPool = { wood: 80, brick: 30, metal: 20 };

  // Combat, Reload & Consume Timers
  private fireCooldown = 0;
  private semiAutoLatch = false;
  private recoilKick = 0;
  private bloomExtra = 0;
  private swingTimer = 0;
  private swingHitDone = false;
  private weakpointStreak = 0;
  private activeWeakpointPropId: string | null = null;

  private isReloading = false;
  private reloadTimer = 0;
  private reloadDuration = 1;

  private isConsuming = false;
  private consumeTimer = 0;
  private consumeDuration = 1;
  private consumeSlotIndex = -1;

  // Building State
  private buildMode = false;
  private selectedBuildPiece: BuildPieceType = 'wall';
  private selectedMaterial: BuildMaterialType = 'wood';
  private buildRotationSteps = 0;
  private turboBuildCooldown = 0;
  private canPlaceCurrentBuild = false;

  // Storm State
  private stormPhaseIdx = 0;
  private stormShrinking = false;
  private stormPhaseTimer = STORM_PHASES[0].waitTime;
  private stormPrevCenter = { x: 0, z: 0 };
  private stormPrevRadius = 195;
  private stormCurrentCenter = { x: 0, z: 0 };
  private stormCurrentRadius = 195;
  private stormTargetCenter = { x: -8, z: 6 };
  private stormTargetRadius = STORM_PHASES[0].targetRadius;
  private stormTickAccum = 0;

  // Bots & VFX
  private bots: BotEntity[] = [];
  private tracers: TracerBeam[] = [];
  private particles: BurstParticle[] = [];

  // Stats, Feeds & Notifications
  private eliminations = 0;
  private damageDealt = 0;
  private structuresBuilt = 0;
  private materialsHarvested = 0;
  private survivalTime = 0;
  private placement = 20;
  private eliminatedBy = '';

  private floatingDamages: FloatingDamage[] = [];
  private killFeed: KillFeedEntry[] = [];
  private gunfireBlips: GunfireBlip[] = [];
  private hitmarkerKind: 'none' | 'normal' | 'shield' | 'headshot' | 'elim' = 'none';
  private hitmarkerTime = 0;
  private hurtDirectionDeg: number | null = null;
  private hurtFlash = 0;
  private shieldBreakFlash = 0;
  private lastPoiVisited = '';
  private poiBannerText: string | null = null;
  private poiBannerTimer = 0;

  // Loop & Telemetry
  private rafId = 0;
  private lastFrameMs = performance.now();
  private elapsed = 0;
  private hudEmitAccum = 0;
  private fpsFrames = 0;
  private fpsTimer = 0;
  private currentFps = 60;
  private nextEventId = 1;
  private worldDirty = false;
  private disposed = false;

  // Bound listeners for clean teardown
  private readonly onResizeBound: () => void;
  private readonly onKeyDownBound: (e: KeyboardEvent) => void;
  private readonly onKeyUpBound: (e: KeyboardEvent) => void;
  private readonly onMouseDownBound: (e: MouseEvent) => void;
  private readonly onMouseUpBound: (e: MouseEvent) => void;
  private readonly onMouseMoveBound: (e: MouseEvent) => void;
  private readonly onWheelBound: (e: WheelEvent) => void;
  private readonly onPointerLockChangeBound: () => void;
  private readonly onContextMenuBound: (e: MouseEvent) => void;

  constructor(opts: EngineOptions) {
    this.container = opts.container;
    this.onHudUpdate = opts.onHudUpdate;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(
      this.container.clientWidth || window.innerWidth,
      this.container.clientHeight || window.innerHeight
    );
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.14;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      68,
      (this.container.clientWidth || window.innerWidth) /
        Math.max(1, this.container.clientHeight || window.innerHeight),
      0.15,
      900
    );

    this.initFreshWorld();

    this.onResizeBound = () => this.handleResize();
    this.onKeyDownBound = (e) => this.handleKeyDown(e);
    this.onKeyUpBound = (e) => this.handleKeyUp(e);
    this.onMouseDownBound = (e) => this.handleMouseDown(e);
    this.onMouseUpBound = (e) => this.handleMouseUp(e);
    this.onMouseMoveBound = (e) => this.handleMouseMove(e);
    this.onWheelBound = (e) => this.handleWheel(e);
    this.onPointerLockChangeBound = () => {
      this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
      if (!this.pointerLocked) {
        this.mouseLeftDown = false;
        this.mouseRightDown = false;
      }
      this.emitHud();
    };
    this.onContextMenuBound = (e) => e.preventDefault();

    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDownBound);
    window.addEventListener('mouseup', this.onMouseUpBound);
    window.addEventListener('mousemove', this.onMouseMoveBound);
    window.addEventListener('wheel', this.onWheelBound, { passive: true });
    document.addEventListener('pointerlockchange', this.onPointerLockChangeBound);
    this.renderer.domElement.addEventListener('contextmenu', this.onContextMenuBound);

    // Expose programmatic inspection & automated playtest API
    (window as unknown as Record<string, unknown>).__FORTSTRIKE_DEBUG__ = this;

    this.lastFrameMs = performance.now();
    this.loop();
    this.emitHud();
  }

  private initFreshWorld(): void {
    // Clear existing scene objects if restarting match
    while (this.scene.children.length > 0) {
      this.scene.remove(this.scene.children[0]);
    }
    this.tracers = [];
    this.particles = [];
    this.bots = [];

    this.world = new IslandWorld(this.scene);
    this.rebuildPlayerRig();

    // Place player on scenic Pleasant Plaza overlook facing heroically toward the Lobby camera!
    const lobbyX = -58;
    const lobbyZ = -35;
    const lobbyY = getTerrainHeight(lobbyX, lobbyZ);
    this.playerPos.set(lobbyX, lobbyY, lobbyZ);
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = Math.PI - 0.34;
    this.worldDirty = false;
  }

  private rebuildPlayerRig(): void {
    if (this.playerRig) {
      this.scene.remove(this.playerRig.root);
    }
    const skin = CHARACTER_SKINS[this.selectedSkinIndex];
    this.playerRig = new CharacterRig(skin, true);
    this.playerRig.root.position.copy(this.playerPos);
    if (this.matchPhase === 'lobby') {
      this.playerRig.root.rotation.y = Math.PI - 0.34;
    }
    this.scene.add(this.playerRig.root);
  }

  public setSkinIndex(idx: number): void {
    this.selectedSkinIndex = ((idx % CHARACTER_SKINS.length) + CHARACTER_SKINS.length) % CHARACTER_SKINS.length;
    this.rebuildPlayerRig();
    // Show signature SCAR in lobby hands!
    if (this.matchPhase === 'lobby') {
      this.playerRig.setEquippedItem('ar', 'legendary', false);
    }
    this.emitHud();
  }

  public getSkinIndex(): number {
    return this.selectedSkinIndex;
  }

  public setDifficulty(diff: DifficultyLevel): void {
    this.difficulty = diff;
    this.emitHud();
  }

  public getDifficulty(): DifficultyLevel {
    return this.difficulty;
  }

  public toggleMute(): boolean {
    const next = !soundEngine.isMuted();
    soundEngine.setMuted(next);
    this.emitHud();
    return next;
  }

  public getAudioTelemetry(): AudioTelemetry {
    return soundEngine.sampleTelemetry();
  }

  public startMatch(dropPoiId = 'pleasant', skipDropAnim = false): void {
    soundEngine.init();
    if (this.worldDirty) {
      this.initFreshWorld();
    }
    this.worldDirty = true;

    const dropPoi = POIS.find((p) => p.id === dropPoiId) || POIS[0];
    const startX = dropPoi.x + 6;
    const startZ = dropPoi.z + 8;
    const groundY = getTerrainHeight(startX, startZ);

    this.playerHealth = 100;
    this.playerShield = 50; // Zero-Build / Arena overshield style starter shield for brisk action!
    this.playerStamina = 100;
    this.playerVel.set(0, 0, 0);
    this.playerCrouching = false;

    if (skipDropAnim) {
      this.playerPos.set(startX, groundY, startZ);
      this.playerGrounded = true;
      this.playerGliding = false;
      this.matchPhase = 'playing';
    } else {
      this.playerPos.set(startX - 10, groundY + 34, startZ + 12);
      this.playerGrounded = false;
      this.playerGliding = true;
      this.matchPhase = 'dropping';
    }

    this.camYaw = Math.atan2(startX, startZ);
    this.camPitch = -0.14;

    // Starter Loadout: Slot 0 = Pickaxe, Slot 1 = Uncommon Assault Rifle, Slot 2 = Mini Shields x2 so player can immediately shoot, build, or loot stronger guns!
    this.slots = [
      {
        uid: `inv_${this.nextEventId++}`,
        def: ITEM_CATALOG.pickaxe,
        loadedAmmo: 0,
        count: 1,
      },
      {
        uid: `inv_${this.nextEventId++}`,
        def: ITEM_CATALOG.ar_uncommon,
        loadedAmmo: 30,
        count: 1,
      },
      {
        uid: `inv_${this.nextEventId++}`,
        def: ITEM_CATALOG.shotgun_uncommon,
        loadedAmmo: 5,
        count: 1,
      },
      {
        uid: `inv_${this.nextEventId++}`,
        def: ITEM_CATALOG.shield_small,
        loadedAmmo: 0,
        count: 2,
      },
      null,
      null,
    ];
    this.activeSlot = 1;
    this.ammo = { medium: 90, shells: 25, light: 90, heavy: 8 };
    this.materials = { wood: 100, brick: 40, metal: 30 };

    this.buildMode = false;
    this.selectedBuildPiece = 'wall';
    this.selectedMaterial = 'wood';
    this.buildRotationSteps = 0;
    this.isReloading = false;
    this.isConsuming = false;
    this.paused = false;
    this.inventoryOpen = false;
    this.fullMapOpen = false;

    // Reset Storm
    this.stormPhaseIdx = 0;
    this.stormShrinking = false;
    this.stormPhaseTimer = STORM_PHASES[0].waitTime;
    this.stormPrevCenter = { x: 0, z: 0 };
    this.stormPrevRadius = 195;
    this.stormCurrentCenter = { x: 0, z: 0 };
    this.stormCurrentRadius = 195;
    this.stormTargetCenter = {
      x: (Math.random() - 0.5) * 32,
      z: (Math.random() - 0.5) * 32,
    };
    this.stormTargetRadius = STORM_PHASES[0].targetRadius;

    // Reset stats
    this.eliminations = 0;
    this.damageDealt = 0;
    this.structuresBuilt = 0;
    this.materialsHarvested = 0;
    this.survivalTime = 0;
    this.placement = 20;
    this.eliminatedBy = '';
    this.floatingDamages = [];
    this.killFeed = [];
    this.gunfireBlips = [];
    this.lastPoiVisited = '';
    this.poiBannerText = dropPoi.name;
    this.poiBannerTimer = 3.4;

    this.spawnBots(19);
    this.requestGamePointerLock();
    this.emitHud();
  }

  public returnToLobby(): void {
    this.exitPointerLock();
    this.matchPhase = 'lobby';
    this.paused = false;
    this.inventoryOpen = false;
    this.fullMapOpen = false;
    this.initFreshWorld();
    this.playerRig.setEquippedItem('ar', 'legendary', false);
    this.emitHud();
  }

  public requestGamePointerLock(): void {
    if (typeof navigator !== 'undefined' && navigator.webdriver) {
      return;
    }
    try {
      if (document.pointerLockElement !== this.renderer.domElement) {
        this.renderer.domElement.requestPointerLock?.();
      }
    } catch {
      // Safe fallback in headless / restricted environments
    }
  }

  private exitPointerLock(): void {
    try {
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
    } catch {
      // Ignore
    }
  }

  private spawnBots(count: number): void {
    const botWeaponIds = [
      'ar_common',
      'ar_uncommon',
      'ar_rare',
      'ar_epic',
      'shotgun_uncommon',
      'shotgun_rare',
      'smg_common',
      'smg_rare',
      'sniper_rare',
    ];

    for (let i = 0; i < count; i++) {
      const skin = CHARACTER_SKINS[(i + 1) % CHARACTER_SKINS.length];
      const rig = new CharacterRig(skin, false);

      // Spread bots across POIs & hills at least 26m away from player's initial landing spot
      let bx = 0;
      let bz = 0;
      for (let tries = 0; tries < 30; tries++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const dist = 34 + Math.random() * 98;
        bx = Math.cos(angle) * dist;
        bz = Math.sin(angle) * dist;
        if (
          getTerrainHeight(bx, bz) > 2.0 &&
          Math.hypot(bx - this.playerPos.x, bz - this.playerPos.z) > 28
        ) {
          break;
        }
      }
      const groundY = getTerrainHeight(bx, bz);
      const startAir = 14 + Math.random() * 22;

      const wepDef = ITEM_CATALOG[botWeaponIds[i % botWeaponIds.length]];
      rig.setEquippedItem(wepDef.category, wepDef.rarity, false);

      const pos = new THREE.Vector3(bx, groundY + startAir, bz);
      rig.root.position.copy(pos);
      this.scene.add(rig.root);

      const poiTarget = POIS[i % POIS.length];
      this.bots.push({
        id: `bot_${i}`,
        name: BOT_NAMES[i % BOT_NAMES.length],
        skin,
        rig,
        pos,
        vel: new THREE.Vector3(0, -8, 0),
        yaw: Math.random() * Math.PI * 2,
        pitch: 0,
        grounded: false,
        gliding: true,
        health: 100,
        shield: i % 3 === 0 ? 50 : 25,
        alive: true,
        weapon: wepDef,
        loadedAmmo: wepDef.magSize,
        fireCooldown: 1.2 + Math.random() * 1.2,
        reloadTimer: 0,
        buildCooldown: 0,
        aiTimer: Math.random() * 1.5,
        strafeDir: Math.random() > 0.5 ? 1 : -1,
        waypoint: new THREE.Vector3(
          poiTarget.x + (Math.random() - 0.5) * 18,
          0,
          poiTarget.z + (Math.random() - 0.5) * 18
        ),
        targetId: null,
        wood: 60,
        recoilKick: 0,
        recentlyFiredTimer: 0,
      });
    }
  }

  private handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const code = e.code;
    this.keys.add(code);

    if (this.matchPhase === 'lobby' || this.matchPhase === 'victory' || this.matchPhase === 'eliminated') {
      return;
    }

    if (code === 'Escape') {
      if (this.inventoryOpen) {
        this.inventoryOpen = false;
        this.requestGamePointerLock();
      } else if (this.fullMapOpen) {
        this.fullMapOpen = false;
        this.requestGamePointerLock();
      } else {
        this.paused = !this.paused;
        if (this.paused) this.exitPointerLock();
        else this.requestGamePointerLock();
      }
      this.emitHud();
      return;
    }

    if (code === 'Tab' || code === 'KeyI') {
      e.preventDefault();
      this.inventoryOpen = !this.inventoryOpen;
      this.fullMapOpen = false;
      if (this.inventoryOpen) this.exitPointerLock();
      else this.requestGamePointerLock();
      this.emitHud();
      return;
    }

    if (code === 'KeyM') {
      this.fullMapOpen = !this.fullMapOpen;
      this.inventoryOpen = false;
      if (this.fullMapOpen) this.exitPointerLock();
      else this.requestGamePointerLock();
      this.emitHud();
      return;
    }

    if (this.paused || this.inventoryOpen || this.fullMapOpen) return;

    // Weapon slots 1..6
    if (code >= 'Digit1' && code <= 'Digit6') {
      const idx = Number(code.replace('Digit', '')) - 1;
      this.selectSlot(idx);
      return;
    }

    // Build mode toggle (Q) & Direct Fortnite Piece Hotkeys (Z=Wall, X=Ramp, C=Floor/Crouch, V=Roof, F1..F4)
    if (code === 'KeyQ') {
      this.buildMode = !this.buildMode;
      this.cancelChannels();
      this.emitHud();
      return;
    }
    if (code === 'KeyZ' || code === 'F1') {
      this.buildMode = true;
      this.selectedBuildPiece = 'wall';
      this.cancelChannels();
      this.emitHud();
      return;
    }
    if (code === 'KeyX' || code === 'F2') {
      this.buildMode = true;
      this.selectedBuildPiece = 'ramp';
      this.cancelChannels();
      this.emitHud();
      return;
    }
    if (code === 'F3' || (code === 'KeyC' && this.buildMode)) {
      this.buildMode = true;
      this.selectedBuildPiece = 'floor';
      this.cancelChannels();
      this.emitHud();
      return;
    }
    if (code === 'KeyV' || code === 'F4') {
      this.buildMode = true;
      this.selectedBuildPiece = 'roof';
      this.cancelChannels();
      this.emitHud();
      return;
    }

    // Crouch toggle on Ctrl or C (when not in build mode)
    if (code === 'ControlLeft' || code === 'ControlRight' || (code === 'KeyC' && !this.buildMode)) {
      this.playerCrouching = !this.playerCrouching;
      return;
    }

    // Rotate build piece OR Reload weapon (R)
    if (code === 'KeyR') {
      if (this.buildMode) {
        this.buildRotationSteps = (this.buildRotationSteps + 1) % 4;
        this.emitHud();
      } else {
        this.tryStartReload();
      }
      return;
    }

    // Cycle build material (G)
    if (code === 'KeyG') {
      this.cycleBuildMaterial();
      return;
    }

    // Interact / Pickup / Open Chest (E)
    if (code === 'KeyE') {
      this.tryInteractPickupOrChest();
      return;
    }

    // Jump (Space)
    if (code === 'Space') {
      if (this.playerGrounded && !this.playerGliding) {
        this.playerVel.y = 8.9;
        this.playerGrounded = false;
        this.playerCrouching = false;
        soundEngine.playJump();
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
  }

  private handleMouseDown(e: MouseEvent): void {
    if (this.matchPhase !== 'playing' && this.matchPhase !== 'dropping') return;
    if (this.paused || this.inventoryOpen || this.fullMapOpen) return;

    soundEngine.init();
    if (!this.pointerLocked) {
      this.requestGamePointerLock();
      this.dragLookActive = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }

    if (e.button === 0) {
      this.mouseLeftDown = true;
      this.semiAutoLatch = false;
      if (this.buildMode) {
        this.tryPlaceBuild();
      } else {
        this.tryUseActiveItem(true);
      }
    } else if (e.button === 2) {
      if (this.buildMode) {
        this.cycleBuildMaterial();
      } else {
        this.mouseRightDown = true;
      }
    }
  }

  private handleMouseUp(e: MouseEvent): void {
    if (e.button === 0) {
      this.mouseLeftDown = false;
      this.semiAutoLatch = false;
    } else if (e.button === 2) {
      this.mouseRightDown = false;
    }
    this.dragLookActive = false;
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.matchPhase !== 'playing' && this.matchPhase !== 'dropping') return;
    if (this.paused || this.inventoryOpen || this.fullMapOpen) return;

    let dx = 0;
    let dy = 0;
    if (this.pointerLocked) {
      dx = e.movementX;
      dy = e.movementY;
    } else if (this.dragLookActive) {
      dx = e.clientX - this.lastPointerX;
      dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    } else {
      return;
    }

    const isScoped = this.isPlayerSniperScoped();
    const sens = isScoped ? 0.00085 : this.isPlayerAiming() ? 0.00145 : 0.0022;
    this.camYaw -= dx * sens;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch - dy * sens, -1.25, 1.18);
  }

  private handleWheel(e: WheelEvent): void {
    if (this.matchPhase !== 'playing' || this.paused || this.inventoryOpen || this.fullMapOpen) return;
    if (this.buildMode) {
      const pieces: BuildPieceType[] = ['wall', 'ramp', 'floor', 'roof'];
      const cur = pieces.indexOf(this.selectedBuildPiece);
      const next = (cur + (e.deltaY > 0 ? 1 : -1) + pieces.length) % pieces.length;
      this.selectedBuildPiece = pieces[next];
      this.emitHud();
    } else {
      const dir = e.deltaY > 0 ? 1 : -1;
      let next = this.activeSlot;
      for (let k = 0; k < 6; k++) {
        next = (next + dir + 6) % 6;
        if (next === 0 || this.slots[next] !== null) {
          this.selectSlot(next);
          break;
        }
      }
    }
  }

  public selectSlot(idx: number): void {
    if (idx < 0 || idx > 5) return;
    if (idx > 0 && !this.slots[idx]) return;
    this.activeSlot = idx;
    this.buildMode = false;
    this.cancelChannels();
    this.emitHud();
  }

  public swapInventorySlots(a: number, b: number): void {
    if (a < 1 || a > 5 || b < 1 || b > 5 || a === b) return;
    const tmp = this.slots[a];
    this.slots[a] = this.slots[b];
    this.slots[b] = tmp;
    if (!this.slots[this.activeSlot]) this.activeSlot = 0;
    this.emitHud();
  }

  public dropInventorySlot(slotIdx: number): void {
    if (slotIdx < 1 || slotIdx > 5) return;
    const item = this.slots[slotIdx];
    if (!item) return;
    this.slots[slotIdx] = null;
    const forwardX = -Math.sin(this.camYaw);
    const forwardZ = -Math.cos(this.camYaw);
    this.world.spawnPickup(
      item.def,
      this.playerPos.x + forwardX * 1.4,
      this.playerPos.y + 1.1,
      this.playerPos.z + forwardZ * 1.4,
      item.count,
      item.loadedAmmo,
      { vx: forwardX * 2.2, vy: 3.2, vz: forwardZ * 2.2 }
    );
    if (this.activeSlot === slotIdx) this.activeSlot = 0;
    this.emitHud();
  }

  public selectBuildPiece(piece: BuildPieceType): void {
    this.buildMode = true;
    this.selectedBuildPiece = piece;
    this.cancelChannels();
    this.emitHud();
  }

  public cycleBuildMaterial(): void {
    const order: BuildMaterialType[] = ['wood', 'brick', 'metal'];
    const next = order[(order.indexOf(this.selectedMaterial) + 1) % order.length];
    this.selectedMaterial = next;
    this.emitHud();
  }

  private cancelChannels(): void {
    this.isReloading = false;
    this.reloadTimer = 0;
    this.isConsuming = false;
    this.consumeTimer = 0;
    this.consumeSlotIndex = -1;
  }

  private isPlayerAiming(): boolean {
    if (this.matchPhase !== 'playing' || this.buildMode || this.isReloading || this.isConsuming) {
      return false;
    }
    const cur = this.slots[this.activeSlot];
    if (!cur || !cur.def.isWeapon || cur.def.category === 'pickaxe') return false;
    return this.mouseRightDown || this.keys.has('KeyF');
  }

  private isPlayerSniperScoped(): boolean {
    const cur = this.slots[this.activeSlot];
    return this.isPlayerAiming() && cur?.def.category === 'sniper';
  }

  private tryStartReload(): void {
    if (this.isReloading || this.buildMode || this.isConsuming) return;
    const cur = this.slots[this.activeSlot];
    if (!cur || !cur.def.isWeapon || cur.def.ammoType === 'none') return;
    if (cur.loadedAmmo >= cur.def.magSize) return;
    const reserve = this.ammo[cur.def.ammoType];
    if (reserve <= 0) return;

    this.isReloading = true;
    this.reloadDuration = cur.def.reloadTime;
    this.reloadTimer = 0;
    soundEngine.playReload('start');
  }

  private tryPlaceBuild(): boolean {
    if (!this.buildMode || this.matchPhase !== 'playing') return false;
    // Auto-fallback to another material if current has < 10
    if (this.materials[this.selectedMaterial] < BUILD_COST) {
      const fallback = (['wood', 'brick', 'metal'] as BuildMaterialType[]).find(
        (m) => this.materials[m] >= BUILD_COST
      );
      if (fallback) {
        this.selectedMaterial = fallback;
      } else {
        return false;
      }
    }

    const placement = this.world.computeBuildPlacement(
      this.playerPos,
      this.camYaw,
      this.camPitch,
      this.selectedBuildPiece,
      this.buildRotationSteps
    );
    if (placement.alreadyExists) return false;

    const built = this.world.placeStructure(
      this.selectedBuildPiece,
      this.selectedMaterial,
      placement.gx,
      placement.gy,
      placement.gz,
      placement.rotSteps,
      'player'
    );
    if (!built) return false;

    this.materials[this.selectedMaterial] -= BUILD_COST;
    this.structuresBuilt++;
    this.turboBuildCooldown = 0.09;
    soundEngine.playBuildPlace(this.selectedMaterial);
    return true;
  }

  private tryUseActiveItem(initialPress: boolean): void {
    if (this.matchPhase !== 'playing') return;
    const cur = this.slots[this.activeSlot];
    if (!cur) return;

    if (cur.def.isConsumable) {
      if (!initialPress || this.isConsuming) return;
      if (cur.def.shieldAmount && this.playerShield >= (cur.def.maxApplyCap ?? 100)) return;
      if (cur.def.healAmount && this.playerHealth >= (cur.def.maxApplyCap ?? 100)) return;

      this.isConsuming = true;
      this.consumeDuration = cur.def.consumeTime ?? 2.5;
      this.consumeTimer = 0;
      this.consumeSlotIndex = this.activeSlot;
      soundEngine.playPickup();
      return;
    }

    if (cur.def.category === 'pickaxe') {
      if (this.fireCooldown > 0) return;
      this.fireCooldown = 1 / cur.def.fireRate;
      this.swingTimer = 0.44;
      this.swingHitDone = false;
      soundEngine.playWeaponFire('pickaxe', 0);
      return;
    }

    // Ranged Weapon
    if (!cur.def.automatic && !initialPress && this.semiAutoLatch) return;
    if (this.isReloading) return;

    if (cur.loadedAmmo <= 0) {
      this.tryStartReload();
      return;
    }
    if (this.fireCooldown > 0) return;

    this.semiAutoLatch = true;
    cur.loadedAmmo--;
    this.fireCooldown = 1 / cur.def.fireRate;
    this.recoilKick = Math.min(1, this.recoilKick + (cur.def.category === 'shotgun' || cur.def.category === 'sniper' ? 0.85 : 0.36));
    this.camPitch = Math.min(1.18, this.camPitch + (cur.def.category === 'shotgun' ? 0.025 : 0.008));

    this.playerRig.triggerMuzzleFlash();
    soundEngine.playWeaponFire(cur.def.category, 0);

    // Compute exact aim point along center crosshair ray!
    const camOrigin = this.camera.position.clone();
    const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const muzzleOrigin = this.playerRig.getWorldMuzzlePosition(new THREE.Vector3());
    if (this.isPlayerSniperScoped()) {
      muzzleOrigin.copy(camOrigin).addScaledVector(camDir, 0.6);
    }

    const baseSpread = this.isPlayerAiming() ? cur.def.adsSpread : cur.def.hipSpread;
    const moveFactor = Math.min(1, Math.hypot(this.playerVel.x, this.playerVel.z) / 7) * 0.015;
    const airFactor = this.playerGrounded ? 0 : 0.028;
    const crouchFactor = this.playerCrouching ? 0.65 : 1.0;
    const totalSpread = (baseSpread + this.bloomExtra + moveFactor + airFactor) * crouchFactor;

    let anyHitKind: 'none' | 'normal' | 'shield' | 'headshot' | 'elim' = 'none';
    let pelletBodyTotal = 0;
    let pelletShieldTotal = 0;
    let pelletHeadshot = false;
    let hitTargetScreenPoint: THREE.Vector3 | null = null;
    let hitBotRef: BotEntity | null = null;

    for (let p = 0; p < cur.def.pellets; p++) {
      const spreadX = (Math.random() - 0.5) * 2 * totalSpread;
      const spreadY = (Math.random() - 0.5) * 2 * totalSpread;
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);
      const rayDir = camDir
        .clone()
        .addScaledVector(right, spreadX)
        .addScaledVector(up, spreadY)
        .normalize();

      const worldHit = this.world.raycastWorld(camOrigin, rayDir, cur.def.range);
      const maxCheckDist = worldHit ? worldHit.distance : cur.def.range;
      const botHit = this.raycastBots(camOrigin, rayDir, maxCheckDist);

      if (botHit) {
        const rawDmg = Math.round(
          cur.def.damage * (botHit.headshot ? cur.def.headshotMultiplier : 1)
        );
        const res = this.applyDamageToBot(botHit.bot, rawDmg, 'YOU', cur.def.shortName, botHit.headshot);
        hitBotRef = botHit.bot;
        hitTargetScreenPoint = botHit.point.clone();
        if (botHit.headshot) pelletHeadshot = true;
        if (res.shieldAbsorbed > 0) pelletShieldTotal += res.shieldAbsorbed;
        if (res.healthTaken > 0) pelletBodyTotal += res.healthTaken;
        if (res.eliminated) anyHitKind = 'elim';
        else if (botHit.headshot && anyHitKind !== 'elim') anyHitKind = 'headshot';
        else if (res.shieldAbsorbed > 0 && anyHitKind === 'none') anyHitKind = 'shield';
        else if (anyHitKind === 'none') anyHitKind = 'normal';

        this.spawnTracer(muzzleOrigin, botHit.point, '#fde047');
        this.spawnImpactParticles(botHit.point, botHit.headshot ? '#facc15' : '#38bdf8', 5);
      } else if (worldHit) {
        this.spawnTracer(muzzleOrigin, worldHit.point, '#fef08a');
        if (worldHit.kind === 'structure' && worldHit.structure) {
          this.world.damageStructure(worldHit.structure, cur.def.structureDamage);
          this.spawnImpactParticles(worldHit.point, '#e2a465', 4);
        } else if (worldHit.kind === 'prop' && worldHit.prop) {
          this.world.damageProp(worldHit.prop, cur.def.structureDamage * 0.7, this.playerPos);
          this.spawnImpactParticles(worldHit.point, '#94a3b8', 4);
        } else {
          this.spawnImpactParticles(worldHit.point, '#d6d3d1', 3);
        }
      } else {
        const endPt = camOrigin.clone().addScaledVector(rayDir, Math.min(95, cur.def.range));
        this.spawnTracer(muzzleOrigin, endPt, '#fef08a');
      }
    }

    this.bloomExtra = Math.min(0.036, this.bloomExtra + (cur.def.category === 'ar' || cur.def.category === 'smg' ? 0.0055 : 0.01));

    if (hitBotRef && hitTargetScreenPoint) {
      const totalDmg = pelletShieldTotal + pelletBodyTotal;
      if (totalDmg > 0) {
        this.damageDealt += totalDmg;
        this.pushFloatingDamage(
          hitTargetScreenPoint,
          totalDmg,
          pelletHeadshot
            ? 'headshot'
            : pelletShieldTotal > 0 && pelletBodyTotal === 0
            ? 'shield'
            : 'health'
        );
      }
      this.hitmarkerKind = anyHitKind;
      this.hitmarkerTime = 0.22;
      if (anyHitKind !== 'none') {
        soundEngine.playHitmarker(anyHitKind);
      }
    }

    if (cur.loadedAmmo === 0) {
      this.tryStartReload();
    }
  }

  private performPickaxeImpact(): void {
    const camOrigin = this.camera.position.clone();
    const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    // Account for camera distance behind player (~3.4m) + 4.2m melee reach
    const reach = camOrigin.distanceTo(this.playerPos) + 4.3;

    // Check bot melee first
    const botHit = this.raycastBots(camOrigin, camDir, reach);
    if (botHit) {
      this.applyDamageToBot(botHit.bot, 20, 'YOU', 'PICKAXE', false);
      this.damageDealt += 20;
      this.pushFloatingDamage(botHit.point, 20, 'health');
      this.hitmarkerKind = 'normal';
      this.hitmarkerTime = 0.2;
      soundEngine.playHitmarker('normal');
      this.spawnImpactParticles(botHit.point, '#38bdf8', 6);
      return;
    }

    const worldHit = this.world.raycastWorld(camOrigin, camDir, reach);
    if (!worldHit) return;

    if (worldHit.kind === 'prop' && worldHit.prop) {
      const prop = worldHit.prop;
      let isWeakpointCrit = false;
      if (prop.weakpointWorld && worldHit.point.distanceTo(prop.weakpointWorld) < 0.92) {
        isWeakpointCrit = true;
        this.weakpointStreak = Math.min(8, this.weakpointStreak + 1);
      } else {
        this.weakpointStreak = 0;
      }

      const dmg = isWeakpointCrit ? 100 : 50;
      const { destroyed, matGain } = this.world.damageProp(prop, dmg, this.playerPos);
      this.activeWeakpointPropId = destroyed ? null : prop.id;

      this.materials[prop.materialGive] = Math.min(999, this.materials[prop.materialGive] + matGain);
      this.materialsHarvested += matGain;

      if (isWeakpointCrit) {
        soundEngine.playWeakpointDing(this.weakpointStreak);
      }
      soundEngine.playHarvestHit(prop.materialGive);

      this.pushFloatingDamage(
        worldHit.point,
        dmg,
        isWeakpointCrit ? 'headshot' : 'mat_gain',
        `+${matGain} ${prop.materialGive.toUpperCase()}`
      );
      this.spawnImpactParticles(
        worldHit.point,
        prop.materialGive === 'wood' ? '#84cc16' : prop.materialGive === 'brick' ? '#cbd5e1' : '#facc15',
        8
      );
    } else if (worldHit.kind === 'structure' && worldHit.structure) {
      this.world.damageStructure(worldHit.structure, 75);
      soundEngine.playHarvestHit(worldHit.structure.material);
      this.spawnImpactParticles(worldHit.point, '#e2a465', 6);
    }
  }

  private findNearestInteractable(): PickupPrompt | null {
    if (this.matchPhase !== 'playing') return null;

    // 1. Check unopened chests within 3.5m
    let bestChestDist = 3.5;
    let bestChest = null;
    for (const c of this.world.chests) {
      if (c.opened) continue;
      const d = Math.hypot(c.x - this.playerPos.x, c.z - this.playerPos.z);
      if (d < bestChestDist && Math.abs(c.y - this.playerPos.y) < 2.6) {
        bestChestDist = d;
        bestChest = c;
      }
    }
    if (bestChest) {
      return {
        uid: bestChest.uid,
        title: 'SEARCH CHEST',
        subtitle: 'Weapon + Shield + Materials',
        rarity: 'legendary',
        kind: 'chest',
      };
    }

    // 2. Check floor pickups within 3.4m (biased toward camera look)
    const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    let bestScore = 999;
    let bestPickup = null;
    for (const p of this.world.pickups) {
      if (p.collected) continue;
      const dx = p.x - this.playerPos.x;
      const dy = p.y - (this.playerPos.y + 0.7);
      const dz = p.z - this.playerPos.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > 3.5) continue;
      const toItem = new THREE.Vector3(dx, dy, dz).normalize();
      const align = camDir.dot(toItem);
      const score = d - align * 1.4;
      if (score < bestScore) {
        bestScore = score;
        bestPickup = p;
      }
    }

    if (bestPickup) {
      return {
        uid: bestPickup.uid,
        title: bestPickup.def.name,
        subtitle:
          bestPickup.count > 1
            ? `x${bestPickup.count} • ${bestPickup.def.rarity.toUpperCase()}`
            : bestPickup.def.rarity.toUpperCase(),
        rarity: bestPickup.def.rarity,
        kind: 'item',
      };
    }

    return null;
  }

  private tryInteractPickupOrChest(): void {
    const prompt = this.findNearestInteractable();
    if (!prompt) return;

    if (prompt.kind === 'chest') {
      const chest = this.world.chests.find((c) => c.uid === prompt.uid);
      if (chest && !chest.opened) {
        this.world.openChest(chest);
        this.materials.wood = Math.min(999, this.materials.wood + 30);
        this.ammo.medium += 30;
        this.ammo.shells += 8;
        this.ammo.light += 36;
        this.ammo.heavy += 4;
        soundEngine.playChestOpen();
      }
      return;
    }

    const pickup = this.world.pickups.find((p) => p.uid === prompt.uid && !p.collected);
    if (!pickup) return;

    // 1. Try stacking onto existing consumable stack
    if (pickup.def.maxStack > 1) {
      for (let i = 1; i <= 5; i++) {
        const s = this.slots[i];
        if (s && s.def.id === pickup.def.id && s.count < s.def.maxStack) {
          const canAdd = Math.min(pickup.count, s.def.maxStack - s.count);
          s.count += canAdd;
          pickup.count -= canAdd;
          if (pickup.count <= 0) {
            pickup.collected = true;
            this.scene.remove(pickup.mesh);
          }
          soundEngine.playPickup();
          this.emitHud();
          return;
        }
      }
    }

    // 2. Try placing into first empty slot (1..5)
    for (let i = 1; i <= 5; i++) {
      if (!this.slots[i]) {
        this.slots[i] = {
          uid: `inv_${this.nextEventId++}`,
          def: pickup.def,
          loadedAmmo: pickup.loadedAmmo,
          count: pickup.count,
        };
        pickup.collected = true;
        this.scene.remove(pickup.mesh);
        // Grant bonus matching ammo box on weapon pickup!
        if (pickup.def.ammoType !== 'none') {
          this.ammo[pickup.def.ammoType] += pickup.def.ammoType === 'shells' ? 10 : pickup.def.ammoType === 'heavy' ? 4 : 30;
        }
        if (this.activeSlot === 0) this.activeSlot = i;
        soundEngine.playPickup();
        this.emitHud();
        return;
      }
    }

    // 3. Inventory full -> Swap with active slot (or slot 1 if holding Pickaxe)!
    const swapIdx = this.activeSlot === 0 ? 1 : this.activeSlot;
    const oldItem = this.slots[swapIdx]!;
    this.slots[swapIdx] = {
      uid: `inv_${this.nextEventId++}`,
      def: pickup.def,
      loadedAmmo: pickup.loadedAmmo,
      count: pickup.count,
    };
    pickup.collected = true;
    this.scene.remove(pickup.mesh);

    this.world.spawnPickup(
      oldItem.def,
      this.playerPos.x + 0.4,
      this.playerPos.y + 0.9,
      this.playerPos.z + 0.4,
      oldItem.count,
      oldItem.loadedAmmo,
      { vx: 1.2, vy: 2.8, vz: 1.2 }
    );
    this.activeSlot = swapIdx;
    this.cancelChannels();
    soundEngine.playPickup();
    this.emitHud();
  }

  private raycastBots(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    maxDist: number
  ): { bot: BotEntity; distance: number; point: THREE.Vector3; headshot: boolean } | null {
    let bestDist = maxDist;
    let best: { bot: BotEntity; distance: number; point: THREE.Vector3; headshot: boolean } | null = null;

    for (const bot of this.bots) {
      if (!bot.alive) continue;
      // Head hitbox sphere (center y + 1.66, radius 0.24)
      const headCenter = new THREE.Vector3(bot.pos.x, bot.pos.y + 1.66, bot.pos.z);
      const ocH = origin.clone().sub(headCenter);
      const bH = ocH.dot(dir);
      const cH = ocH.dot(ocH) - 0.25 * 0.25;
      const discH = bH * bH - cH;
      if (discH >= 0) {
        const tH = -bH - Math.sqrt(discH);
        if (tH > 0.2 && tH < bestDist) {
          bestDist = tH;
          best = {
            bot,
            distance: tH,
            point: origin.clone().addScaledVector(dir, tH),
            headshot: true,
          };
          continue;
        }
      }

      // Body AABB hitbox
      const minX = bot.pos.x - 0.36;
      const maxX = bot.pos.x + 0.36;
      const minY = bot.pos.y + 0.05;
      const maxY = bot.pos.y + 1.54;
      const minZ = bot.pos.z - 0.32;
      const maxZ = bot.pos.z + 0.32;

      const invX = dir.x !== 0 ? 1 / dir.x : 1e12;
      const invY = dir.y !== 0 ? 1 / dir.y : 1e12;
      const invZ = dir.z !== 0 ? 1 / dir.z : 1e12;
      const tmin = Math.max(
        Math.min((minX - origin.x) * invX, (maxX - origin.x) * invX),
        Math.min((minY - origin.y) * invY, (maxY - origin.y) * invY),
        Math.min((minZ - origin.z) * invZ, (maxZ - origin.z) * invZ)
      );
      const tmax = Math.min(
        Math.max((minX - origin.x) * invX, (maxX - origin.x) * invX),
        Math.max((minY - origin.y) * invY, (maxY - origin.y) * invY),
        Math.max((minZ - origin.z) * invZ, (maxZ - origin.z) * invZ)
      );
      if (tmax >= 0 && tmin <= tmax && tmin > 0.2 && tmin < bestDist) {
        bestDist = tmin;
        best = {
          bot,
          distance: tmin,
          point: origin.clone().addScaledVector(dir, tmin),
          headshot: false,
        };
      }
    }

    return best;
  }

  private applyDamageToBot(
    bot: BotEntity,
    amount: number,
    killerName: string,
    weaponShortName: string,
    headshot: boolean
  ): { shieldAbsorbed: number; healthTaken: number; eliminated: boolean } {
    if (!bot.alive) return { shieldAbsorbed: 0, healthTaken: 0, eliminated: false };

    let rem = amount;
    let shieldAbsorbed = 0;
    if (bot.shield > 0) {
      shieldAbsorbed = Math.min(bot.shield, rem);
      bot.shield -= shieldAbsorbed;
      rem -= shieldAbsorbed;
      if (bot.shield === 0 && killerName === 'YOU') {
        soundEngine.playShieldBreak();
      }
    }

    const healthTaken = Math.min(bot.health, rem);
    bot.health -= healthTaken;

    // Bot defensive reflex: build a protective Wood Wall when shot by player!
    if (bot.health > 0 && bot.wood >= 10 && bot.buildCooldown <= 0 && Math.random() < 0.58) {
      bot.buildCooldown = 5.5;
      bot.wood -= 10;
      const gx = Math.round(bot.pos.x / 4);
      const gz = Math.round(bot.pos.z / 4);
      const gy = Math.max(0, Math.floor(bot.pos.y / 3.2));
      const angleToThreat = killerName === 'YOU'
        ? Math.atan2(-(this.playerPos.x - bot.pos.x), -(this.playerPos.z - bot.pos.z))
        : bot.yaw;
      const normYaw = ((angleToThreat % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const rotSteps = Math.round(normYaw / (Math.PI * 0.5)) % 4;
      this.world.placeStructure('wall', 'wood', gx, gy, gz, rotSteps, bot.id);
    }

    if (killerName === 'YOU') {
      bot.targetId = 'player';
    }

    if (bot.health <= 0) {
      bot.alive = false;
      this.scene.remove(bot.rig.root);

      // Iconic Fortnite Blue Hologram Elimination Burst + Loot Fountain!
      this.spawnImpactParticles(
        bot.pos.clone().add(new THREE.Vector3(0, 1.0, 0)),
        '#38bdf8',
        22
      );
      this.world.spawnPickup(
        bot.weapon,
        bot.pos.x - 0.35,
        bot.pos.y + 0.9,
        bot.pos.z,
        1,
        bot.weapon.magSize,
        { vx: -1.4, vy: 4.2, vz: 0.9 }
      );
      this.world.spawnPickup(
        Math.random() > 0.45 ? ITEM_CATALOG.shield_small : ITEM_CATALOG.medkit,
        bot.pos.x + 0.35,
        bot.pos.y + 0.9,
        bot.pos.z,
        2,
        0,
        { vx: 1.4, vy: 4.2, vz: -0.9 }
      );

      if (killerName === 'YOU') {
        this.eliminations++;
        // Arena-style material reward on elimination!
        this.materials.wood = Math.min(999, this.materials.wood + 35);
        this.materials.brick = Math.min(999, this.materials.brick + 20);
        this.materials.metal = Math.min(999, this.materials.metal + 15);
      }

      this.killFeed.unshift({
        id: this.nextEventId++,
        killer: killerName,
        victim: bot.name,
        weaponName: weaponShortName,
        isPlayerKiller: killerName === 'YOU',
        isPlayerVictim: false,
        headshot,
        createdAt: performance.now(),
      });
      if (this.killFeed.length > 5) this.killFeed.pop();

      this.checkVictoryCondition();
      return { shieldAbsorbed, healthTaken, eliminated: true };
    }

    return { shieldAbsorbed, healthTaken, eliminated: false };
  }

  private applyDamageToPlayer(
    amount: number,
    attackerName: string,
    weaponShortName: string,
    bypassShield: boolean,
    sourcePos?: THREE.Vector3
  ): void {
    if (this.matchPhase !== 'playing') return;

    let rem = amount;
    if (!bypassShield && this.playerShield > 0) {
      const s = Math.min(this.playerShield, rem);
      this.playerShield -= s;
      rem -= s;
      if (this.playerShield <= 0) {
        this.shieldBreakFlash = 1.0;
        soundEngine.playShieldBreak();
      }
    }

    if (rem > 0) {
      this.playerHealth = Math.max(0, this.playerHealth - rem);
    }

    this.hurtFlash = Math.min(1, this.hurtFlash + 0.65);
    if (sourcePos) {
      const dx = sourcePos.x - this.playerPos.x;
      const dz = sourcePos.z - this.playerPos.z;
      const worldAngle = Math.atan2(dx, -dz);
      const camForwardYaw = -this.camYaw;
      this.hurtDirectionDeg = THREE.MathUtils.radToDeg(worldAngle - camForwardYaw);
    }

    if (this.playerHealth <= 0) {
      const aliveBots = this.bots.filter((b) => b.alive).length;
      this.placement = aliveBots + 1;
      this.eliminatedBy = attackerName;
      this.matchPhase = 'eliminated';
      this.exitPointerLock();

      this.killFeed.unshift({
        id: this.nextEventId++,
        killer: attackerName,
        victim: 'YOU',
        weaponName: weaponShortName,
        isPlayerKiller: false,
        isPlayerVictim: true,
        headshot: false,
        createdAt: performance.now(),
      });
      this.emitHud();
    }
  }

  private checkVictoryCondition(): void {
    if (this.matchPhase !== 'playing') return;
    const aliveBots = this.bots.filter((b) => b.alive).length;
    if (aliveBots === 0 && this.playerHealth > 0) {
      this.placement = 1;
      this.matchPhase = 'victory';
      this.exitPointerLock();
      soundEngine.playVictoryRoyale();
      this.emitHud();
    }
  }

  private pushFloatingDamage(
    worldPoint: THREE.Vector3,
    amount: number,
    kind: FloatingDamage['kind'],
    label?: string
  ): void {
    const projected = worldPoint.clone().project(this.camera);
    if (projected.z > 1) return;
    const sx = (projected.x * 0.5 + 0.5) * (this.container.clientWidth || window.innerWidth);
    const sy = (-projected.y * 0.5 + 0.5) * (this.container.clientHeight || window.innerHeight);

    this.floatingDamages.push({
      id: this.nextEventId++,
      amount,
      screenX: sx + (Math.random() - 0.5) * 28,
      screenY: sy + (Math.random() - 0.5) * 18,
      kind,
      label,
      createdAt: performance.now(),
    });
    if (this.floatingDamages.length > 14) {
      this.floatingDamages.shift();
    }
  }

  private spawnTracer(start: THREE.Vector3, end: THREE.Vector3, color: string): void {
    const dist = start.distanceTo(end);
    if (dist < 0.25) return;
    const geo = new THREE.CylinderGeometry(0.024, 0.024, dist, 5);
    geo.rotateX(Math.PI * 0.5);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.88,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(start).lerp(end, 0.5);
    mesh.lookAt(end);
    this.scene.add(mesh);
    this.tracers.push({ mesh, life: 0.075, maxLife: 0.075 });
  }

  private spawnImpactParticles(origin: THREE.Vector3, color: string, count: number): void {
    const geo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(origin);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 6.5,
          1.5 + Math.random() * 5.2,
          (Math.random() - 0.5) * 6.5
        ),
        life: 0.36 + Math.random() * 0.25,
        maxLife: 0.55,
        gravity: 14,
      });
    }
  }

  private updatePlayer(dt: number): void {
    if (this.matchPhase === 'dropping') {
      // Skydive / Glider descent with full WASD air steering!
      const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
      const wish = new THREE.Vector3();
      if (this.keys.has('KeyW')) wish.add(forward);
      if (this.keys.has('KeyS')) wish.sub(forward);
      if (this.keys.has('KeyD')) wish.add(right);
      if (this.keys.has('KeyA')) wish.sub(right);
      if (wish.lengthSq() > 0) wish.normalize();

      this.playerVel.x = THREE.MathUtils.lerp(this.playerVel.x, wish.x * 13.5, Math.min(1, dt * 5));
      this.playerVel.z = THREE.MathUtils.lerp(this.playerVel.z, wish.z * 13.5, Math.min(1, dt * 5));
      this.playerVel.y = -11.5;

      const res = this.world.resolveCharacterMovement(this.playerPos, this.playerVel, 0.42, 1.82, dt);
      if (res.grounded) {
        this.playerGrounded = true;
        this.playerGliding = false;
        this.matchPhase = 'playing';
      }

      this.playerRig.root.position.copy(this.playerPos);
      this.playerRig.root.rotation.y = this.camYaw;
      this.playerRig.update(
        dt,
        {
          speed: Math.hypot(this.playerVel.x, this.playerVel.z),
          isSprinting: false,
          isGrounded: false,
          isCrouching: false,
          isAiming: false,
          isReloading: false,
          reloadProgress: 0,
          isConsuming: false,
          buildMode: false,
          equippedCategory: 'pickaxe',
          aimPitch: 0,
          recoilKick: 0,
          swingPhase: 0,
          gliding: true,
        },
        this.elapsed
      );
      return;
    }

    this.survivalTime += dt;

    // Movement input
    const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
    const wish = new THREE.Vector3();
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) wish.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) wish.sub(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) wish.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) wish.sub(right);
    const hasMove = wish.lengthSq() > 0.001;
    if (hasMove) wish.normalize();

    // Cancel healing consumable if player sprints or jumps rapidly
    const wantsSprint =
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) &&
      hasMove &&
      !this.isPlayerAiming() &&
      this.playerStamina > 5;

    if (wantsSprint && this.isConsuming) {
      this.cancelChannels();
    }

    if (wantsSprint) {
      this.playerStamina = Math.max(0, this.playerStamina - 22 * dt);
      this.playerCrouching = false;
    } else {
      this.playerStamina = Math.min(100, this.playerStamina + 18 * dt);
    }

    let maxSpeed = 6.4;
    if (wantsSprint) maxSpeed = 9.4;
    else if (this.isPlayerAiming() || this.isConsuming) maxSpeed = 3.7;
    else if (this.playerCrouching) maxSpeed = 4.1;

    const accel = this.playerGrounded ? 15 : 5.5;
    this.playerVel.x = THREE.MathUtils.lerp(this.playerVel.x, wish.x * maxSpeed, Math.min(1, dt * accel));
    this.playerVel.z = THREE.MathUtils.lerp(this.playerVel.z, wish.z * maxSpeed, Math.min(1, dt * accel));

    if (!this.playerGrounded) {
      this.playerVel.y -= 23.5 * dt;
    } else {
      this.playerVel.y = -1.5;
    }

    const col = this.world.resolveCharacterMovement(
      this.playerPos,
      this.playerVel,
      0.42,
      this.playerCrouching ? 1.38 : 1.82,
      dt
    );
    this.playerGrounded = col.grounded;

    // Timers: Fire Cooldown, Automatic Trigger, Turbo-Build, Reload, Consumable, Pickaxe Swing
    if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    if (this.turboBuildCooldown > 0) this.turboBuildCooldown = Math.max(0, this.turboBuildCooldown - dt);
    this.recoilKick = Math.max(0, this.recoilKick - dt * 6.5);
    this.bloomExtra = Math.max(0, this.bloomExtra - dt * 0.085);

    if (this.mouseLeftDown) {
      if (this.buildMode && this.turboBuildCooldown <= 0) {
        this.tryPlaceBuild();
      } else if (!this.buildMode) {
        const cur = this.slots[this.activeSlot];
        if (cur && cur.def.automatic) {
          this.tryUseActiveItem(false);
        }
      }
    }

    if (this.swingTimer > 0) {
      this.swingTimer = Math.max(0, this.swingTimer - dt);
      if (!this.swingHitDone && this.swingTimer <= 0.24) {
        this.swingHitDone = true;
        this.performPickaxeImpact();
      }
    }

    if (this.isReloading) {
      this.reloadTimer += dt;
      if (this.reloadTimer >= this.reloadDuration) {
        const cur = this.slots[this.activeSlot];
        if (cur && cur.def.ammoType !== 'none') {
          const needed = cur.def.magSize - cur.loadedAmmo;
          const avail = Math.min(needed, this.ammo[cur.def.ammoType]);
          cur.loadedAmmo += avail;
          this.ammo[cur.def.ammoType] -= avail;
        }
        this.isReloading = false;
        this.reloadTimer = 0;
        soundEngine.playReload('finish');
      }
    }

    if (this.isConsuming) {
      this.consumeTimer += dt;
      if (this.consumeTimer >= this.consumeDuration) {
        const cur = this.slots[this.consumeSlotIndex];
        if (cur && cur.def.isConsumable) {
          if (cur.def.shieldAmount) {
            const cap = cur.def.maxApplyCap ?? 100;
            this.playerShield = Math.min(cap, this.playerShield + cur.def.shieldAmount);
          }
          if (cur.def.healAmount) {
            const cap = cur.def.maxApplyCap ?? 100;
            this.playerHealth = Math.min(cap, this.playerHealth + cur.def.healAmount);
          }
          cur.count--;
          if (cur.count <= 0) {
            this.slots[this.consumeSlotIndex] = null;
            if (this.activeSlot === this.consumeSlotIndex) {
              this.activeSlot = this.slots[1] ? 1 : 0;
            }
          }
          soundEngine.playConsumeComplete();
        }
        this.isConsuming = false;
        this.consumeTimer = 0;
      }
    }

    // Character facing yaw: align to camera when aiming/shooting/building, or smooth turn toward velocity when sprinting free!
    const combatAligned =
      this.isPlayerAiming() ||
      this.mouseLeftDown ||
      this.buildMode ||
      this.swingTimer > 0;
    let targetCharYaw = this.camYaw;
    if (!combatAligned && hasMove && wantsSprint) {
      targetCharYaw = Math.atan2(-wish.x, -wish.z);
    }

    // Shortest-angle yaw interpolation
    let diffYaw = targetCharYaw - this.playerRig.root.rotation.y;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
    this.playerRig.root.rotation.y += diffYaw * Math.min(1, dt * 16);
    this.playerRig.root.position.copy(this.playerPos);

    // Sync handheld weapon mesh & animate player rig
    const equipped = this.slots[this.activeSlot]?.def ?? ITEM_CATALOG.pickaxe;
    this.playerRig.setEquippedItem(equipped.category, equipped.rarity, this.buildMode);
    this.playerRig.root.visible = !this.isPlayerSniperScoped();

    this.playerRig.update(
      dt,
      {
        speed: Math.hypot(this.playerVel.x, this.playerVel.z),
        isSprinting: wantsSprint,
        isGrounded: this.playerGrounded,
        isCrouching: this.playerCrouching,
        isAiming: this.isPlayerAiming(),
        isReloading: this.isReloading,
        reloadProgress: this.isReloading ? this.reloadTimer / this.reloadDuration : 0,
        isConsuming: this.isConsuming,
        buildMode: this.buildMode,
        equippedCategory: equipped.category,
        aimPitch: this.camPitch,
        recoilKick: this.recoilKick,
        swingPhase: this.swingTimer > 0 ? 1 - this.swingTimer / 0.44 : 0,
        gliding: false,
      },
      this.elapsed
    );

    // Update Blueprint Ghost Preview when in Build Mode
    if (this.buildMode) {
      this.world.setGhostPiece(this.selectedBuildPiece);
      const placement = this.world.computeBuildPlacement(
        this.playerPos,
        this.camYaw,
        this.camPitch,
        this.selectedBuildPiece,
        this.buildRotationSteps
      );
      this.world.ghostGroup.visible = true;
      this.world.ghostGroup.position.set(placement.worldX, placement.worldY, placement.worldZ);
      this.world.ghostGroup.rotation.y = placement.rotSteps * (Math.PI * 0.5);

      const hasAnyMats =
        this.materials[this.selectedMaterial] >= BUILD_COST ||
        this.materials.wood >= BUILD_COST ||
        this.materials.brick >= BUILD_COST ||
        this.materials.metal >= BUILD_COST;
      this.canPlaceCurrentBuild = !placement.alreadyExists && hasAnyMats;
      this.world.ghostMat.uniforms.uValid.value = this.canPlaceCurrentBuild ? 1.0 : 0.0;
    } else {
      this.world.ghostGroup.visible = false;
      this.canPlaceCurrentBuild = false;
    }

    // Check Named POI Arrival Banner
    for (const poi of POIS) {
      if (Math.hypot(this.playerPos.x - poi.x, this.playerPos.z - poi.z) < poi.radius * 0.85) {
        if (this.lastPoiVisited !== poi.id) {
          this.lastPoiVisited = poi.id;
          this.poiBannerText = poi.name;
          this.poiBannerTimer = 3.4;
        }
        break;
      }
    }
    if (this.poiBannerTimer > 0) {
      this.poiBannerTimer -= dt;
      if (this.poiBannerTimer <= 0) this.poiBannerText = null;
    }
  }

  private updateCamera(dt: number): void {
    if (this.matchPhase === 'lobby') {
      // Heroic Fortnite Lobby Showcase Camera overlooking Pleasant Plaza & player outfit
      const orbitAngle = Math.sin(this.elapsed * 0.35) * 0.18 + 0.35;
      const pivot = this.playerPos.clone().add(new THREE.Vector3(-0.55, 1.32, 0));
      const camOffset = new THREE.Vector3(
        Math.sin(orbitAngle) * 3.15 - 0.65,
        0.22,
        Math.cos(orbitAngle) * 3.15
      );
      this.camera.position.copy(pivot).add(camOffset);
      this.camera.lookAt(this.playerPos.x - 0.55, this.playerPos.y + 1.24, this.playerPos.z);
      this.camera.fov = 50;
      this.camera.updateProjectionMatrix();

      this.playerRig.update(
        dt,
        {
          speed: 0,
          isSprinting: false,
          isGrounded: true,
          isCrouching: false,
          isAiming: false,
          isReloading: false,
          reloadProgress: 0,
          isConsuming: false,
          buildMode: false,
          equippedCategory: 'ar',
          aimPitch: 0.05,
          recoilKick: 0,
          swingPhase: 0,
        },
        this.elapsed
      );
      return;
    }

    const aiming = this.isPlayerAiming();
    const scoped = this.isPlayerSniperScoped();
    const curDef = this.slots[this.activeSlot]?.def ?? ITEM_CATALOG.pickaxe;

    const targetFov = scoped ? curDef.adsFov : aiming ? curDef.adsFov : this.playerGliding ? 76 : 68;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 14));
      this.camera.updateProjectionMatrix();
    }

    const eyeHeight = this.playerCrouching ? 1.28 : 1.64;
    const shoulderRight = scoped ? 0.0 : aiming ? 0.56 : 0.72;
    const armDist = scoped ? 0.15 : aiming ? 1.72 : this.playerGliding ? 5.2 : 3.45;

    const q = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(this.camPitch, this.camYaw, 0, 'YXZ')
    );

    const anchor = new THREE.Vector3(this.playerPos.x, this.playerPos.y + eyeHeight, this.playerPos.z);
    const rightVec = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
    const shoulderPivot = anchor.clone().addScaledVector(rightVec, shoulderRight);
    const backDir = new THREE.Vector3(0, 0, 1).applyQuaternion(q).normalize();

    // Spring-arm anti-wall clipping check (only against solid town walls & terrain cliffs, never ramps under feet!)
    let safeDist = armDist;
    if (armDist > 0.4) {
      const hit = this.world.raycastWorld(shoulderPivot, backDir, armDist + 0.25);
      if (hit && (hit.kind === 'static' || hit.kind === 'terrain')) {
        safeDist = Math.max(0.85, hit.distance - 0.25);
      }
    }

    const desiredPos = shoulderPivot.clone().addScaledVector(backDir, safeDist);
    if (this.currentCamPos.lengthSq() === 0) {
      this.currentCamPos.copy(desiredPos);
    } else {
      this.currentCamPos.lerp(desiredPos, Math.min(1, dt * 24));
    }

    this.camera.position.copy(scoped ? shoulderPivot : this.currentCamPos);
    this.camera.quaternion.copy(q);
  }

  private updateStorm(dt: number): void {
    if (this.matchPhase !== 'playing' && this.matchPhase !== 'dropping') return;

    const spec = STORM_PHASES[Math.min(this.stormPhaseIdx, STORM_PHASES.length - 1)];
    this.stormPhaseTimer -= dt;

    if (!this.stormShrinking) {
      if (this.stormPhaseTimer <= 0) {
        this.stormShrinking = true;
        this.stormPhaseTimer = spec.shrinkTime;
        this.stormPrevCenter = { ...this.stormCurrentCenter };
        this.stormPrevRadius = this.stormCurrentRadius;
      }
    } else {
      const t = 1 - Math.max(0, this.stormPhaseTimer) / spec.shrinkTime;
      this.stormCurrentCenter.x = THREE.MathUtils.lerp(
        this.stormPrevCenter.x,
        this.stormTargetCenter.x,
        t
      );
      this.stormCurrentCenter.z = THREE.MathUtils.lerp(
        this.stormPrevCenter.z,
        this.stormTargetCenter.z,
        t
      );
      this.stormCurrentRadius = THREE.MathUtils.lerp(
        this.stormPrevRadius,
        this.stormTargetRadius,
        t
      );

      if (this.stormPhaseTimer <= 0) {
        this.stormShrinking = false;
        if (this.stormPhaseIdx < STORM_PHASES.length - 1) {
          this.stormPhaseIdx++;
          const nextSpec = STORM_PHASES[this.stormPhaseIdx];
          this.stormPhaseTimer = nextSpec.waitTime;
          const maxShift = Math.max(0, this.stormCurrentRadius - nextSpec.targetRadius) * 0.6;
          const shiftAngle = Math.random() * Math.PI * 2;
          this.stormTargetCenter = {
            x: this.stormCurrentCenter.x + Math.cos(shiftAngle) * maxShift,
            z: this.stormCurrentCenter.z + Math.sin(shiftAngle) * maxShift,
          };
          this.stormTargetRadius = nextSpec.targetRadius;
        } else {
          this.stormPhaseTimer = 999;
        }
      }
    }

    // Tick Storm DPS every 1.0s (bypasses Shield just like Fortnite!)
    this.stormTickAccum += dt;
    if (this.stormTickAccum >= 1.0) {
      this.stormTickAccum -= 1.0;
      const dps = spec.dps;

      const playerDist = Math.hypot(
        this.playerPos.x - this.stormCurrentCenter.x,
        this.playerPos.z - this.stormCurrentCenter.z
      );
      if (playerDist > this.stormCurrentRadius && this.matchPhase === 'playing') {
        this.applyDamageToPlayer(dps, 'THE STORM', 'STORM', true);
      }

      for (const bot of this.bots) {
        if (!bot.alive) continue;
        const bd = Math.hypot(
          bot.pos.x - this.stormCurrentCenter.x,
          bot.pos.z - this.stormCurrentCenter.z
        );
        if (bd > this.stormCurrentRadius) {
          this.applyDamageToBot(bot, dps, 'THE STORM', 'STORM', false);
        }
      }
    }
  }

  private updateBots(dt: number): void {
    if (this.matchPhase !== 'playing' && this.matchPhase !== 'dropping') return;

    const diffAcc =
      this.difficulty === 'casual' ? 0.14 : this.difficulty === 'standard' ? 0.085 : 0.048;
    const diffCooldownMul =
      this.difficulty === 'casual' ? 1.55 : this.difficulty === 'standard' ? 1.18 : 0.88;

    for (const bot of this.bots) {
      if (!bot.alive) continue;

      if (bot.fireCooldown > 0) bot.fireCooldown -= dt;
      if (bot.buildCooldown > 0) bot.buildCooldown -= dt;
      if (bot.recentlyFiredTimer > 0) bot.recentlyFiredTimer -= dt;
      bot.recoilKick = Math.max(0, bot.recoilKick - dt * 5);

      // Glider descent for bots at start of match
      if (bot.gliding) {
        bot.vel.set(0, -11.5, 0);
        const col = this.world.resolveCharacterMovement(bot.pos, bot.vel, 0.42, 1.82, dt);
        if (col.grounded) {
          bot.grounded = true;
          bot.gliding = false;
        }
        bot.rig.root.position.copy(bot.pos);
        bot.rig.update(
          dt,
          {
            speed: 0,
            isSprinting: false,
            isGrounded: false,
            isCrouching: false,
            isAiming: false,
            isReloading: false,
            reloadProgress: 0,
            isConsuming: false,
            buildMode: false,
            equippedCategory: bot.weapon.category,
            aimPitch: 0,
            recoilKick: 0,
            swingPhase: 0,
            gliding: true,
          },
          this.elapsed
        );
        continue;
      }

      // AI target & navigation refresh
      bot.aiTimer -= dt;
      const distFromSafe = Math.hypot(
        bot.pos.x - this.stormTargetCenter.x,
        bot.pos.z - this.stormTargetCenter.z
      );
      const urgentStormRun =
        Math.hypot(bot.pos.x - this.stormCurrentCenter.x, bot.pos.z - this.stormCurrentCenter.z) >
        this.stormCurrentRadius - 7;

      if (bot.aiTimer <= 0) {
        bot.aiTimer = 0.65 + Math.random() * 0.55;
        bot.strafeDir = Math.random() > 0.5 ? 1 : -1;

        // Acquire nearest visible target (player or rival bot within 62m)
        let bestTargetDist = 62;
        let chosenTarget: string | null = null;

        if (this.matchPhase === 'playing' && this.playerHealth > 0 && !this.playerGliding) {
          const pd = bot.pos.distanceTo(this.playerPos);
          if (pd < bestTargetDist && this.hasLineOfSight(bot.pos, this.playerPos)) {
            bestTargetDist = pd;
            chosenTarget = 'player';
          }
        }

        for (const other of this.bots) {
          if (!other.alive || other.id === bot.id || other.gliding) continue;
          const od = bot.pos.distanceTo(other.pos);
          if (od < bestTargetDist && this.hasLineOfSight(bot.pos, other.pos)) {
            bestTargetDist = od;
            chosenTarget = other.id;
          }
        }
        bot.targetId = chosenTarget;

        // Pick next safe-zone patrol waypoint if out of safe ring or arrived
        if (urgentStormRun || distFromSafe > this.stormTargetRadius * 0.85 || bot.pos.distanceTo(bot.waypoint) < 6) {
          const a = Math.random() * Math.PI * 2;
          const r = Math.random() * Math.max(6, this.stormTargetRadius * 0.72);
          bot.waypoint.set(
            this.stormTargetCenter.x + Math.cos(a) * r,
            0,
            this.stormTargetCenter.z + Math.sin(a) * r
          );
        }

        // Bot upgrades weapon if walking near better floor loot
        for (const p of this.world.pickups) {
          if (p.collected || !p.def.isWeapon) continue;
          if (Math.hypot(p.x - bot.pos.x, p.z - bot.pos.z) < 3.2) {
            p.collected = true;
            this.scene.remove(p.mesh);
            bot.weapon = p.def;
            bot.loadedAmmo = p.def.magSize;
            bot.rig.setEquippedItem(p.def.category, p.def.rarity, false);
            break;
          }
        }
      }

      // Resolve target position
      let targetPos: THREE.Vector3 | null = null;
      if (bot.targetId === 'player' && this.matchPhase === 'playing' && this.playerHealth > 0) {
        targetPos = this.playerPos;
      } else if (bot.targetId) {
        const tb = this.bots.find((b) => b.id === bot.targetId && b.alive);
        if (tb) targetPos = tb.pos;
        else bot.targetId = null;
      }

      const moveDir = new THREE.Vector3();
      let isSprinting = false;

      if (urgentStormRun) {
        moveDir.set(
          this.stormTargetCenter.x - bot.pos.x,
          0,
          this.stormTargetCenter.z - bot.pos.z
        ).normalize();
        isSprinting = true;
        bot.yaw = Math.atan2(-moveDir.x, -moveDir.z);
      } else if (targetPos) {
        const toTarget = new THREE.Vector3(
          targetPos.x - bot.pos.x,
          0,
          targetPos.z - bot.pos.z
        );
        const dist = toTarget.length();
        toTarget.normalize();
        const strafe = new THREE.Vector3(-toTarget.z * bot.strafeDir, 0, toTarget.x * bot.strafeDir);

        if (dist > 26) {
          moveDir.copy(toTarget).addScaledVector(strafe, 0.45).normalize();
        } else if (dist < 8) {
          moveDir.copy(strafe).addScaledVector(toTarget, -0.35).normalize();
        } else {
          moveDir.copy(strafe);
        }

        bot.yaw = Math.atan2(-toTarget.x, -toTarget.z);
        bot.pitch = Math.atan2(targetPos.y - bot.pos.y, Math.max(1, dist));

        // Occasional Fortnite jump-peek in close combat
        if (bot.grounded && dist < 18 && Math.random() < dt * 0.45) {
          bot.vel.y = 8.4;
          bot.grounded = false;
        }

        // Bot Firing Logic
        if (bot.reloadTimer > 0) {
          bot.reloadTimer -= dt;
          if (bot.reloadTimer <= 0) bot.loadedAmmo = bot.weapon.magSize;
        } else if (bot.fireCooldown <= 0 && dist < Math.min(68, bot.weapon.range)) {
          if (bot.loadedAmmo <= 0) {
            bot.reloadTimer = bot.weapon.reloadTime;
          } else if (this.hasLineOfSight(bot.pos, targetPos)) {
            bot.loadedAmmo--;
            bot.fireCooldown =
              (1 / Math.min(4.2, bot.weapon.fireRate)) * diffCooldownMul +
              Math.random() * 0.18;
            bot.recoilKick = 0.5;
            bot.recentlyFiredTimer = 1.6;
            bot.rig.triggerMuzzleFlash();

            const distToPlayer = bot.pos.distanceTo(this.playerPos);
            if (distToPlayer < 85) {
              soundEngine.playWeaponFire(bot.weapon.category, distToPlayer);
              // Add compass gunfire blip!
              const bearing =
                ((THREE.MathUtils.radToDeg(
                  Math.atan2(bot.pos.x - this.playerPos.x, -(bot.pos.z - this.playerPos.z))
                ) %
                  360) +
                  360) %
                360;
              this.gunfireBlips.push({
                angleDeg: bearing,
                x: bot.pos.x,
                z: bot.pos.z,
                intensity: Math.max(0.25, 1 - distToPlayer / 85),
                expiresAt: performance.now() + 1400,
              });
              if (this.gunfireBlips.length > 10) this.gunfireBlips.shift();
            }

            // Fire ray with difficulty-scaled accuracy
            const eye = new THREE.Vector3(bot.pos.x, bot.pos.y + 1.48, bot.pos.z);
            const aimPt = new THREE.Vector3(targetPos.x, targetPos.y + 1.15, targetPos.z);
            const shotDir = aimPt
              .sub(eye)
              .normalize()
              .add(
                new THREE.Vector3(
                  (Math.random() - 0.5) * diffAcc * 2,
                  (Math.random() - 0.5) * diffAcc * 1.6,
                  (Math.random() - 0.5) * diffAcc * 2
                )
              )
              .normalize();

            const muzzle = bot.rig.getWorldMuzzlePosition(new THREE.Vector3());
            const wHit = this.world.raycastWorld(eye, shotDir, 75);
            const maxD = wHit ? wHit.distance : 75;

            if (bot.targetId === 'player') {
              // Check player capsule hit
              const pCenter = new THREE.Vector3(
                this.playerPos.x,
                this.playerPos.y + 0.95,
                this.playerPos.z
              );
              const oc = eye.clone().sub(pCenter);
              const b = oc.dot(shotDir);
              const c = oc.dot(oc) - 0.52 * 0.52;
              const disc = b * b - c;
              const tHit = disc >= 0 ? -b - Math.sqrt(disc) : -1;

              if (tHit > 0 && tHit < maxD) {
                const rawDmg = Math.max(
                  8,
                  Math.round(
                    bot.weapon.damage *
                      (bot.weapon.pellets > 1 ? 3.2 : 0.58)
                  )
                );
                this.applyDamageToPlayer(rawDmg, bot.name, bot.weapon.shortName, false, bot.pos);
                this.spawnTracer(muzzle, pCenter, '#fb7185');
              } else if (wHit) {
                if (wHit.kind === 'structure' && wHit.structure) {
                  this.world.damageStructure(wHit.structure, bot.weapon.structureDamage * 0.65);
                }
                this.spawnTracer(muzzle, wHit.point, '#fda4af');
              } else {
                this.spawnTracer(muzzle, eye.clone().addScaledVector(shotDir, 42), '#fda4af');
              }
            } else {
              // Bot-vs-Bot skirmish!
              const otherHit = this.raycastBots(eye, shotDir, maxD);
              if (otherHit && otherHit.bot.id !== bot.id) {
                const dmg = Math.max(12, Math.round(bot.weapon.damage * (bot.weapon.pellets > 1 ? 4 : 0.75)));
                this.applyDamageToBot(otherHit.bot, dmg, bot.name, bot.weapon.shortName, otherHit.headshot);
                this.spawnTracer(muzzle, otherHit.point, '#fda4af');
              } else if (wHit) {
                this.spawnTracer(muzzle, wHit.point, '#fda4af');
              }
            }
          }
        }
      } else {
        // Patrol toward waypoint
        moveDir.set(bot.waypoint.x - bot.pos.x, 0, bot.waypoint.z - bot.pos.z);
        if (moveDir.lengthSq() > 1) {
          moveDir.normalize();
          bot.yaw = Math.atan2(-moveDir.x, -moveDir.z);
        } else {
          moveDir.set(0, 0, 0);
        }
      }

      const spd = isSprinting ? 7.2 : targetPos ? 4.8 : 5.4;
      bot.vel.x = THREE.MathUtils.lerp(bot.vel.x, moveDir.x * spd, Math.min(1, dt * 8));
      bot.vel.z = THREE.MathUtils.lerp(bot.vel.z, moveDir.z * spd, Math.min(1, dt * 8));
      if (!bot.grounded) bot.vel.y -= 23.5 * dt;
      else bot.vel.y = -1.5;

      const prevX = bot.pos.x;
      const prevZ = bot.pos.z;
      const col = this.world.resolveCharacterMovement(bot.pos, bot.vel, 0.42, 1.82, dt);
      bot.grounded = col.grounded;

      // Jump over low obstacles if blocked horizontally while trying to move
      if (
        bot.grounded &&
        moveDir.lengthSq() > 0.2 &&
        Math.hypot(bot.pos.x - prevX, bot.pos.z - prevZ) < dt * 0.8
      ) {
        bot.vel.y = 8.4;
        bot.grounded = false;
      }

      bot.rig.root.position.copy(bot.pos);
      bot.rig.root.rotation.y = bot.yaw;
      bot.rig.update(
        dt,
        {
          speed: Math.hypot(bot.vel.x, bot.vel.z),
          isSprinting,
          isGrounded: bot.grounded,
          isCrouching: false,
          isAiming: !!targetPos,
          isReloading: bot.reloadTimer > 0,
          reloadProgress: bot.reloadTimer > 0 ? 1 - bot.reloadTimer / bot.weapon.reloadTime : 0,
          isConsuming: false,
          buildMode: false,
          equippedCategory: bot.weapon.category,
          aimPitch: bot.pitch,
          recoilKick: bot.recoilKick,
          swingPhase: 0,
        },
        this.elapsed
      );
    }
  }

  private hasLineOfSight(fromFeet: THREE.Vector3, toFeet: THREE.Vector3): boolean {
    const a = new THREE.Vector3(fromFeet.x, fromFeet.y + 1.48, fromFeet.z);
    const b = new THREE.Vector3(toFeet.x, toFeet.y + 1.25, toFeet.z);
    const dir = b.clone().sub(a);
    const dist = dir.length();
    if (dist < 0.5) return true;
    dir.divideScalar(dist);
    const hit = this.world.raycastWorld(a, dir, dist - 0.4);
    return !hit;
  }

  private updateVfx(dt: number): void {
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const t = this.tracers[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.scene.remove(t.mesh);
        t.mesh.geometry.dispose();
        (t.mesh.material as THREE.Material).dispose();
        this.tracers.splice(i, 1);
      } else {
        (t.mesh.material as THREE.MeshBasicMaterial).opacity = (t.life / t.maxLife) * 0.88;
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      } else {
        p.vel.y -= p.gravity * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        const s = Math.max(0.05, p.life / p.maxLife);
        p.mesh.scale.setScalar(s);
      }
    }

    if (this.hitmarkerTime > 0) {
      this.hitmarkerTime = Math.max(0, this.hitmarkerTime - dt);
      if (this.hitmarkerTime === 0) this.hitmarkerKind = 'none';
    }
    if (this.hurtFlash > 0) {
      this.hurtFlash = Math.max(0, this.hurtFlash - dt * 1.8);
      if (this.hurtFlash === 0) this.hurtDirectionDeg = null;
    }
    if (this.shieldBreakFlash > 0) {
      this.shieldBreakFlash = Math.max(0, this.shieldBreakFlash - dt * 1.6);
    }
  }

  private loop = (): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const nowMs = performance.now();
    const rawDt = Math.max(0.001, (nowMs - this.lastFrameMs) / 1000);
    this.lastFrameMs = nowMs;
    const dt = Math.min(0.05, rawDt);

    this.fpsFrames++;
    this.fpsTimer += rawDt;
    if (this.fpsTimer >= 0.5) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsTimer);
      this.fpsFrames = 0;
      this.fpsTimer = 0;
    }

    if (!this.paused) {
      this.elapsed += dt;
      if (this.matchPhase === 'playing' || this.matchPhase === 'dropping') {
        this.updatePlayer(dt);
        this.updateBots(dt);
        this.updateStorm(dt);
      }
      this.updateCamera(dt);
      this.updateVfx(dt);

      const inStorm =
        this.matchPhase === 'playing' &&
        Math.hypot(
          this.playerPos.x - this.stormCurrentCenter.x,
          this.playerPos.z - this.stormCurrentCenter.z
        ) > this.stormCurrentRadius;

      this.world.update(
        dt,
        this.elapsed,
        this.playerPos,
        this.stormCurrentCenter,
        this.stormCurrentRadius,
        inStorm
      );
    }

    // Sample audio peak analyser every frame when active
    soundEngine.sampleTelemetry();

    this.renderer.render(this.scene, this.camera);

    this.hudEmitAccum += rawDt;
    if (this.hudEmitAccum >= 0.05) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  };

  public emitHud(): void {
    const now = performance.now();
    this.floatingDamages = this.floatingDamages.filter((d) => now - d.createdAt < 900);
    this.killFeed = this.killFeed.filter((k) => now - k.createdAt < 6500);
    this.gunfireBlips = this.gunfireBlips.filter((g) => g.expiresAt > now);

    const aliveBots = this.bots.filter((b) => b.alive);
    const playersAlive = aliveBots.length + (this.playerHealth > 0 ? 1 : 0);

    // Project active harvest Weakpoint bullseye to 2D screen coordinates
    let weakpoint = { active: false, screenX: 0, screenY: 0, streak: this.weakpointStreak };
    const equipped = this.slots[this.activeSlot]?.def;
    if (
      this.matchPhase === 'playing' &&
      !this.buildMode &&
      equipped?.category === 'pickaxe' &&
      this.activeWeakpointPropId
    ) {
      const prop = this.world.props.find(
        (p) => p.id === this.activeWeakpointPropId && !p.destroyed && p.weakpointWorld
      );
      if (prop && prop.weakpointWorld && prop.weakpointWorld.distanceTo(this.playerPos) < 5.2) {
        const proj = prop.weakpointWorld.clone().project(this.camera);
        if (proj.z > 0 && proj.z < 1) {
          weakpoint = {
            active: true,
            screenX: (proj.x * 0.5 + 0.5) * (this.container.clientWidth || window.innerWidth),
            screenY: (-proj.y * 0.5 + 0.5) * (this.container.clientHeight || window.innerHeight),
            streak: this.weakpointStreak,
          };
        }
      }
    }

    const curDef = this.slots[this.activeSlot]?.def ?? ITEM_CATALOG.pickaxe;
    const baseSpread = this.isPlayerAiming() ? curDef.adsSpread : curDef.hipSpread;
    const moveFactor = Math.min(1, Math.hypot(this.playerVel.x, this.playerVel.z) / 7) * 0.015;
    const crosshairSpreadPx = Math.round(
      8 + (baseSpread + this.bloomExtra + moveFactor) * 440
    );

    const yawCompass = (((-THREE.MathUtils.radToDeg(this.camYaw)) % 360) + 360) % 360;
    const spec = STORM_PHASES[Math.min(this.stormPhaseIdx, STORM_PHASES.length - 1)];
    const inStorm =
      this.matchPhase === 'playing' &&
      Math.hypot(
        this.playerPos.x - this.stormCurrentCenter.x,
        this.playerPos.z - this.stormCurrentCenter.z
      ) > this.stormCurrentRadius;

    const snapshot: HudSnapshot = {
      matchPhase: this.matchPhase,
      paused: this.paused,
      pointerLocked: this.pointerLocked,
      inventoryOpen: this.inventoryOpen,
      fullMapOpen: this.fullMapOpen,
      muted: soundEngine.isMuted(),

      health: Math.ceil(this.playerHealth),
      maxHealth: this.playerMaxHealth,
      shield: Math.ceil(this.playerShield),
      maxShield: this.playerMaxShield,
      stamina: Math.round(this.playerStamina),

      playersAlive,
      totalPlayers: this.bots.length + 1,
      eliminations: this.eliminations,
      damageDealt: this.damageDealt,
      structuresBuilt: this.structuresBuilt,
      materialsHarvested: this.materialsHarvested,
      survivalTime: this.survivalTime,
      placement: this.placement,
      eliminatedBy: this.eliminatedBy,

      slots: this.slots.map((s) => (s ? { ...s } : null)),
      activeSlot: this.activeSlot,
      ammo: { ...this.ammo },
      materials: { ...this.materials },

      isAiming: this.isPlayerAiming(),
      isSniperScoped: this.isPlayerSniperScoped(),
      isReloading: this.isReloading,
      reloadProgress: this.isReloading ? this.reloadTimer / this.reloadDuration : 0,
      isConsuming: this.isConsuming,
      consumeProgress: this.isConsuming ? this.consumeTimer / this.consumeDuration : 0,
      consumeLabel: this.slots[this.consumeSlotIndex]?.def.name ?? '',
      crosshairSpreadPx,
      hitmarkerKind: this.hitmarkerKind,
      hitmarkerTime: this.hitmarkerTime,
      hurtDirectionDeg: this.hurtDirectionDeg,
      hurtFlash: this.hurtFlash,
      shieldBreakFlash: this.shieldBreakFlash,

      buildMode: this.buildMode,
      selectedBuildPiece: this.selectedBuildPiece,
      selectedMaterial: this.selectedMaterial,
      buildRotationSteps: this.buildRotationSteps,
      canPlaceBuild: this.canPlaceCurrentBuild,

      playerX: this.playerPos.x,
      playerY: this.playerPos.y,
      playerZ: this.playerPos.z,
      cameraYawDeg: yawCompass,
      currentPoiBanner: this.poiBannerText,
      storm: {
        phaseIndex: this.stormPhaseIdx + 1,
        totalPhases: STORM_PHASES.length,
        isShrinking: this.stormShrinking,
        timeRemaining: Math.max(0, Math.ceil(this.stormPhaseTimer)),
        currentCenter: { ...this.stormCurrentCenter },
        currentRadius: this.stormCurrentRadius,
        targetCenter: { ...this.stormTargetCenter },
        targetRadius: this.stormTargetRadius,
        damagePerSecond: spec.dps,
        inStorm,
      },
      gunfireBlips: [...this.gunfireBlips],
      chestDots: this.world.chests.map((c) => ({ x: c.x, z: c.z, opened: c.opened })),
      botFiringDots: aliveBots
        .filter((b) => b.recentlyFiredTimer > 0)
        .map((b) => ({ x: b.pos.x, z: b.pos.z, firing: true })),

      pickupPrompt: this.findNearestInteractable(),
      weakpoint,
      floatingDamages: [...this.floatingDamages],
      killFeed: [...this.killFeed],
      fps: this.currentFps,
    };

    this.onHudUpdate(snapshot);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (p) this.exitPointerLock();
    else this.requestGamePointerLock();
    this.emitHud();
  }

  public closeModals(): void {
    this.inventoryOpen = false;
    this.fullMapOpen = false;
    this.paused = false;
    this.requestGamePointerLock();
    this.emitHud();
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDownBound);
    window.removeEventListener('mouseup', this.onMouseUpBound);
    window.removeEventListener('mousemove', this.onMouseMoveBound);
    window.removeEventListener('wheel', this.onWheelBound);
    document.removeEventListener('pointerlockchange', this.onPointerLockChangeBound);
    this.renderer.domElement.removeEventListener('contextmenu', this.onContextMenuBound);
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

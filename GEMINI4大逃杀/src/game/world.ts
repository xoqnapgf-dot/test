import * as THREE from 'three';
import { createItemModel } from './character';
import {
  CHEST_WEAPON_POOL,
  FLOOR_LOOT_POOL,
  GRID_XZ,
  GRID_Y,
  ISLAND_HALF_SIZE,
  ITEM_CATALOG,
  MATERIAL_SPECS,
  POIS,
  RARITY_COLORS,
} from './constants';
import {
  createSeededRng,
  getRoadFactor,
  getTerrainHeight,
  getTerrainNormal,
  initTerrainLut,
  noise2D,
} from './noise';
import {
  createBlueprintGhostMaterial,
  createFortniteSkyMaterial,
  createGrassFieldMaterial,
  createIslandTerrainMaterial,
  createOceanMaterial,
  createStormWallMaterial,
  getBuildMaterialTexture,
} from './shaders';
import {
  BuildMaterialType,
  BuildPieceType,
  ItemDefinition,
  MapBuildingFootprint,
} from './types';

export interface StaticBoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface RampCollider {
  id: string;
  cx: number;
  cz: number;
  baseY: number;
  width: number;
  depth: number;
  height: number;
  // Direction unit vector along which ramp rises (0, 90, 180, 270 deg)
  dirX: number;
  dirZ: number;
}

export interface DestructibleProp {
  id: string;
  kind: 'tree' | 'rock' | 'metal_prop';
  materialGive: BuildMaterialType;
  x: number;
  y: number;
  z: number;
  radius: number;
  height: number;
  hp: number;
  maxHp: number;
  mesh: THREE.Group;
  jiggleTimer: number;
  weakpointWorld: THREE.Vector3 | null;
  destroyed: boolean;
}

export interface BuiltStructure {
  id: string;
  key: string;
  piece: BuildPieceType;
  material: BuildMaterialType;
  gx: number;
  gy: number;
  gz: number;
  rotSteps: number; // 0..3 (multiples of 90 deg)
  hp: number;
  maxHp: number;
  buildProgress: number; // 0..1
  mesh: THREE.Group;
  boxCollider?: StaticBoxCollider;
  rampCollider?: RampCollider;
  ownerId: string;
}

export interface WorldPickup {
  uid: string;
  def: ItemDefinition;
  count: number;
  loadedAmmo: number;
  x: number;
  y: number;
  z: number;
  vy: number;
  grounded: boolean;
  mesh: THREE.Group;
  phase: number;
  collected: boolean;
}

export interface LootChest {
  uid: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  opened: boolean;
  lidPivot: THREE.Group;
  glowMesh: THREE.Mesh;
  openAnim: number;
}

export interface WorldRayHit {
  distance: number;
  point: THREE.Vector3;
  normal: THREE.Vector3;
  kind: 'terrain' | 'static' | 'prop' | 'structure';
  prop?: DestructibleProp;
  structure?: BuiltStructure;
}

function pickWeighted(pool: { itemId: string; weight: number }[], rng: () => number): ItemDefinition {
  let total = 0;
  for (const p of pool) total += p.weight;
  let r = rng() * total;
  for (const p of pool) {
    r -= p.weight;
    if (r <= 0) return ITEM_CATALOG[p.itemId];
  }
  return ITEM_CATALOG[pool[0].itemId];
}

function rayIntersectAABB(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  b: StaticBoxCollider,
  maxDist: number
): { dist: number; nx: number; ny: number; nz: number } | null {
  const invX = dx !== 0 ? 1 / dx : 1e12;
  const invY = dy !== 0 ? 1 / dy : 1e12;
  const invZ = dz !== 0 ? 1 / dz : 1e12;

  const t1 = (b.minX - ox) * invX;
  const t2 = (b.maxX - ox) * invX;
  const t3 = (b.minY - oy) * invY;
  const t4 = (b.maxY - oy) * invY;
  const t5 = (b.minZ - oz) * invZ;
  const t6 = (b.maxZ - oz) * invZ;

  const tminX = Math.min(t1, t2);
  const tmaxX = Math.max(t1, t2);
  const tminY = Math.min(t3, t4);
  const tmaxY = Math.max(t3, t4);
  const tminZ = Math.min(t5, t6);
  const tmaxZ = Math.max(t5, t6);

  const tmin = Math.max(tminX, tminY, tminZ);
  const tmax = Math.min(tmaxX, tmaxY, tmaxZ);

  if (tmax < 0 || tmin > tmax || tmin > maxDist) return null;
  const hitT = tmin >= 0 ? tmin : tmax;
  if (hitT < 0 || hitT > maxDist) return null;

  let nx = 0, ny = 0, nz = 0;
  if (tmin === tminX) nx = dx > 0 ? -1 : 1;
  else if (tmin === tminY) ny = dy > 0 ? -1 : 1;
  else nz = dz > 0 ? -1 : 1;

  return { dist: hitT, nx, ny, nz };
}

export class IslandWorld {
  public readonly scene: THREE.Scene;
  public readonly sunDir = new THREE.Vector3(0.54, 0.76, 0.36).normalize();
  public readonly sunLight: THREE.DirectionalLight;
  public readonly hemiLight: THREE.HemisphereLight;
  public readonly skyMat: THREE.ShaderMaterial;
  public readonly oceanMat: THREE.ShaderMaterial;
  public readonly grassMat: THREE.ShaderMaterial;
  public readonly stormMat: THREE.ShaderMaterial;
  public readonly stormMesh: THREE.Mesh;
  public readonly ghostMat: THREE.ShaderMaterial;
  public readonly ghostGroup = new THREE.Group();

  public readonly staticBoxes: StaticBoxCollider[] = [];
  public readonly staticRamps: RampCollider[] = [];
  public readonly props: DestructibleProp[] = [];
  public readonly structures = new Map<string, BuiltStructure>();
  public readonly pickups: WorldPickup[] = [];
  public readonly chests: LootChest[] = [];
  public readonly mapFootprints: MapBuildingFootprint[] = [];

  private battleBusGroup = new THREE.Group();
  private windmillBlades: THREE.Group | null = null;
  private uidCounter = 1;
  private ghostPieceCurrent: BuildPieceType | null = null;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    initTerrainLut();

    // Stylized Fortnite Atmospheric Fog
    this.scene.fog = new THREE.FogExp2('#88d6ff', 0.0021);

    // Warm Golden Sunlight + Vibrant Cerulean/Emerald Bounce Fill
    this.sunLight = new THREE.DirectionalLight('#fff4d4', 2.55);
    this.sunLight.position.copy(this.sunDir).multiplyScalar(120);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 260;
    const shadowExtent = 78;
    this.sunLight.shadow.camera.left = -shadowExtent;
    this.sunLight.shadow.camera.right = shadowExtent;
    this.sunLight.shadow.camera.top = shadowExtent;
    this.sunLight.shadow.camera.bottom = -shadowExtent;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight('#7dd3fc', '#d4be96', 0.92);
    this.scene.add(this.hemiLight);

    const ambientFill = new THREE.AmbientLight('#f0f9ff', 0.34);
    this.scene.add(ambientFill);

    const rimFill = new THREE.DirectionalLight('#bae6fd', 0.58);
    rimFill.position.set(-70, 55, -80);
    this.scene.add(rimFill);

    // Sky Dome
    this.skyMat = createFortniteSkyMaterial(this.sunDir);
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(540, 36, 24), this.skyMat);
    this.scene.add(skyDome);

    // Ocean
    this.oceanMat = createOceanMaterial(this.sunDir);
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(1080, 1080, 96, 96).rotateX(-Math.PI / 2),
      this.oceanMat
    );
    ocean.position.y = 0.0;
    this.scene.add(ocean);

    // Island Terrain Mesh
    this.buildTerrainMesh();

    // Towns, Buildings, Watchtower, Barn & Landmarks
    this.buildSmallTowns();

    // Grass & Wildflowers (instanced after towns so footprints stay clean!)
    this.grassMat = createGrassFieldMaterial(this.sunDir);
    this.buildInstancedGrassAndFlowers();

    // Harvestable Trees, Rocks & Retro Vehicles + Loot
    this.populatePropsAndLoot();

    // Overhead Fortnite Battle Bus
    this.buildBattleBus();

    // Shrinking Storm Cylinder
    this.stormMat = createStormWallMaterial();
    const cylGeo = new THREE.CylinderGeometry(1, 1, 125, 72, 1, true);
    cylGeo.translate(0, 56, 0);
    this.stormMesh = new THREE.Mesh(cylGeo, this.stormMat);
    this.stormMesh.scale.set(205, 1, 205);
    this.stormMesh.renderOrder = 4;
    this.scene.add(this.stormMesh);

    // Blueprint Build Ghost Group
    this.ghostMat = createBlueprintGhostMaterial();
    this.ghostGroup.visible = false;
    this.scene.add(this.ghostGroup);
    this.setGhostPiece('wall');
  }

  private buildTerrainMesh(): void {
    const segs = 216;
    const size = ISLAND_HALF_SIZE * 2 + 24;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i);
      const wz = pos.getZ(i);
      const wy = getTerrainHeight(wx, wz);
      pos.setY(i, wy);

      const road = getRoadFactor(wx, wz);
      let plaza = 0;
      for (let p = 0; p < 2; p++) {
        const poi = POIS[p];
        const d = Math.hypot(wx - poi.x, wz - poi.z);
        if (d < 15) plaza = Math.max(plaza, 1 - d / 15) * 0.45;
      }
      const biomeVar = noise2D(wx * 0.05, wz * 0.05) * 0.5 + 0.5;
      colors[i * 3 + 0] = road;
      colors[i * 3 + 1] = plaza;
      colors[i * 3 + 2] = biomeVar;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrainMat = createIslandTerrainMaterial();
    const mesh = new THREE.Mesh(geo, terrainMat);
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }

  private addStaticBox(
    minX: number,
    maxX: number,
    minY: number,
    maxY: number,
    minZ: number,
    maxZ: number
  ): void {
    this.staticBoxes.push({
      id: `sb_${this.staticBoxes.length}`,
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
    });
  }

  private buildEnterableHouse(opts: {
    cx: number;
    cz: number;
    w: number;
    d: number;
    h: number;
    wallColor: string;
    roofColor: string;
    trimColor?: string;
    doorSide: 'north' | 'south' | 'east' | 'west';
    spawnChest?: boolean;
    awningColor?: string;
  }): void {
    const {
      cx,
      cz,
      w,
      d,
      h,
      wallColor,
      roofColor,
      trimColor = '#f8fafc',
      doorSide,
      spawnChest = true,
      awningColor,
    } = opts;
    const baseY = getTerrainHeight(cx, cz);
    const group = new THREE.Group();

    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.72 });
    const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.55 });
    const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.65 });
    const floorMat = new THREE.MeshStandardMaterial({ color: '#a8794c', roughness: 0.78 });

    // Foundation slab
    const slabH = 0.35;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, slabH, d + 0.4), floorMat);
    slab.position.set(cx, baseY + slabH * 0.5 - 0.1, cz);
    slab.receiveShadow = true;
    slab.castShadow = true;
    group.add(slab);
    this.addStaticBox(
      cx - (w + 0.4) * 0.5,
      cx + (w + 0.4) * 0.5,
      baseY - 1.2,
      baseY + slabH - 0.1,
      cz - (d + 0.4) * 0.5,
      cz + (d + 0.4) * 0.5
    );

    const floorTop = baseY + slabH - 0.1;
    const wallT = 0.28;
    const doorW = 1.9;
    const doorH = 2.45;

    // Helper to build one wall along X or Z, optionally with a doorway or window
    const makeWallX = (zPos: number, hasDoor: boolean) => {
      if (hasDoor) {
        const sideW = (w - doorW) * 0.5;
        // Left & right segments
        const leftM = new THREE.Mesh(new THREE.BoxGeometry(sideW, h, wallT), wallMat);
        leftM.position.set(cx - doorW * 0.5 - sideW * 0.5, floorTop + h * 0.5, zPos);
        const rightM = new THREE.Mesh(new THREE.BoxGeometry(sideW, h, wallT), wallMat);
        rightM.position.set(cx + doorW * 0.5 + sideW * 0.5, floorTop + h * 0.5, zPos);
        // Header lintel above door
        const lintelH = h - doorH;
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, lintelH, wallT), wallMat);
        lintel.position.set(cx, floorTop + doorH + lintelH * 0.5, zPos);
        // White door frame trim
        const frameTop = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.24, 0.14, wallT + 0.08), trimMat);
        frameTop.position.set(cx, floorTop + doorH + 0.05, zPos);

        group.add(leftM, rightM, lintel, frameTop);

        this.addStaticBox(
          cx - w * 0.5,
          cx - doorW * 0.5,
          floorTop,
          floorTop + h,
          zPos - wallT * 0.5,
          zPos + wallT * 0.5
        );
        this.addStaticBox(
          cx + doorW * 0.5,
          cx + w * 0.5,
          floorTop,
          floorTop + h,
          zPos - wallT * 0.5,
          zPos + wallT * 0.5
        );
        this.addStaticBox(
          cx - doorW * 0.5,
          cx + doorW * 0.5,
          floorTop + doorH,
          floorTop + h,
          zPos - wallT * 0.5,
          zPos + wallT * 0.5
        );

        if (awningColor) {
          const awning = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.86, 0.22, 1.5),
            new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.55 })
          );
          const signZ = zPos > cz ? 0.8 : -0.8;
          awning.position.set(cx, floorTop + doorH + 0.35, zPos + signZ);
          awning.rotation.x = zPos > cz ? 0.2 : -0.2;
          group.add(awning);
        }
      } else {
        // Windowed wall! Solid lower sill (1.15m) + upper header + left/right piers so player can shoot out windows!
        const winW = 2.0;
        const sillH = 1.1;
        const winTop = 2.35;
        const sideW = (w - winW) * 0.5;
        const sill = new THREE.Mesh(new THREE.BoxGeometry(winW, sillH, wallT), wallMat);
        sill.position.set(cx, floorTop + sillH * 0.5, zPos);
        const header = new THREE.Mesh(new THREE.BoxGeometry(winW, h - winTop, wallT), wallMat);
        header.position.set(cx, floorTop + winTop + (h - winTop) * 0.5, zPos);
        const leftP = new THREE.Mesh(new THREE.BoxGeometry(sideW, h, wallT), wallMat);
        leftP.position.set(cx - winW * 0.5 - sideW * 0.5, floorTop + h * 0.5, zPos);
        const rightP = new THREE.Mesh(new THREE.BoxGeometry(sideW, h, wallT), wallMat);
        rightP.position.set(cx + winW * 0.5 + sideW * 0.5, floorTop + h * 0.5, zPos);
        const winSillTrim = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.24, 0.1, wallT + 0.1), trimMat);
        winSillTrim.position.set(cx, floorTop + sillH, zPos);
        group.add(sill, header, leftP, rightP, winSillTrim);

        this.addStaticBox(cx - w * 0.5, cx - winW * 0.5, floorTop, floorTop + h, zPos - wallT * 0.5, zPos + wallT * 0.5);
        this.addStaticBox(cx + winW * 0.5, cx + w * 0.5, floorTop, floorTop + h, zPos - wallT * 0.5, zPos + wallT * 0.5);
        this.addStaticBox(cx - winW * 0.5, cx + winW * 0.5, floorTop, floorTop + sillH, zPos - wallT * 0.5, zPos + wallT * 0.5);
        this.addStaticBox(cx - winW * 0.5, cx + winW * 0.5, floorTop + winTop, floorTop + h, zPos - wallT * 0.5, zPos + wallT * 0.5);
      }
    };

    const makeWallZ = (xPos: number, hasDoor: boolean) => {
      if (hasDoor) {
        const sideD = (d - doorW) * 0.5;
        const leftM = new THREE.Mesh(new THREE.BoxGeometry(wallT, h, sideD), wallMat);
        leftM.position.set(xPos, floorTop + h * 0.5, cz - doorW * 0.5 - sideD * 0.5);
        const rightM = new THREE.Mesh(new THREE.BoxGeometry(wallT, h, sideD), wallMat);
        rightM.position.set(xPos, floorTop + h * 0.5, cz + doorW * 0.5 + sideD * 0.5);
        const lintelH = h - doorH;
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(wallT, lintelH, doorW), wallMat);
        lintel.position.set(xPos, floorTop + doorH + lintelH * 0.5, cz);
        const frameTop = new THREE.Mesh(new THREE.BoxGeometry(wallT + 0.08, 0.14, doorW + 0.24), trimMat);
        frameTop.position.set(xPos, floorTop + doorH + 0.05, cz);
        group.add(leftM, rightM, lintel, frameTop);

        this.addStaticBox(xPos - wallT * 0.5, xPos + wallT * 0.5, floorTop, floorTop + h, cz - d * 0.5, cz - doorW * 0.5);
        this.addStaticBox(xPos - wallT * 0.5, xPos + wallT * 0.5, floorTop, floorTop + h, cz + doorW * 0.5, cz + d * 0.5);
        this.addStaticBox(xPos - wallT * 0.5, xPos + wallT * 0.5, floorTop + doorH, floorTop + h, cz - doorW * 0.5, cz + doorW * 0.5);
      } else {
        const winD = 2.0;
        const sillH = 1.1;
        const winTop = 2.35;
        const sideD = (d - winD) * 0.5;
        const sill = new THREE.Mesh(new THREE.BoxGeometry(wallT, sillH, winD), wallMat);
        sill.position.set(xPos, floorTop + sillH * 0.5, cz);
        const header = new THREE.Mesh(new THREE.BoxGeometry(wallT, h - winTop, winD), wallMat);
        header.position.set(xPos, floorTop + winTop + (h - winTop) * 0.5, cz);
        const leftP = new THREE.Mesh(new THREE.BoxGeometry(wallT, h, sideD), wallMat);
        leftP.position.set(xPos, floorTop + h * 0.5, cz - winD * 0.5 - sideD * 0.5);
        const rightP = new THREE.Mesh(new THREE.BoxGeometry(wallT, h, sideD), wallMat);
        rightP.position.set(xPos, floorTop + h * 0.5, cz + winD * 0.5 + sideD * 0.5);
        group.add(sill, header, leftP, rightP);

        this.addStaticBox(xPos - wallT * 0.5, xPos + wallT * 0.5, floorTop, floorTop + h, cz - d * 0.5, cz - winD * 0.5);
        this.addStaticBox(xPos - wallT * 0.5, xPos + wallT * 0.5, floorTop, floorTop + h, cz + winD * 0.5, cz + d * 0.5);
        this.addStaticBox(xPos - wallT * 0.5, xPos + wallT * 0.5, floorTop, floorTop + sillH, cz - winD * 0.5, cz + winD * 0.5);
        this.addStaticBox(xPos - wallT * 0.5, xPos + wallT * 0.5, floorTop + winTop, floorTop + h, cz - winD * 0.5, cz + winD * 0.5);
      }
    };

    makeWallX(cz - d * 0.5, doorSide === 'north');
    makeWallX(cz + d * 0.5, doorSide === 'south');
    makeWallZ(cx + w * 0.5, doorSide === 'east');
    makeWallZ(cx - w * 0.5, doorSide === 'west');

    // Corner white trim pillars
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.34, h + 0.08, 0.34), trimMat);
        pillar.position.set(cx + sx * w * 0.5, floorTop + h * 0.5, cz + sz * d * 0.5);
        group.add(pillar);
      }
    }

    // Pitched Roof + walkable ceiling collider so players can ramp onto rooftops!
    const roofCeiling = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.28, d + 0.7), trimMat);
    roofCeiling.position.set(cx, floorTop + h + 0.14, cz);
    group.add(roofCeiling);

    const roofCone = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.76, 2.3, 4),
      roofMat
    );
    roofCone.rotation.y = Math.PI * 0.25;
    roofCone.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    roofCone.position.set(cx, floorTop + h + 0.28 + 1.15, cz);
    group.add(roofCone);

    this.addStaticBox(
      cx - (w + 0.6) * 0.5,
      cx + (w + 0.6) * 0.5,
      floorTop + h,
      floorTop + h + 0.95,
      cz - (d + 0.6) * 0.5,
      cz + (d + 0.6) * 0.5
    );

    // Brick chimney
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 2.4, 0.75),
      new THREE.MeshStandardMaterial({ color: '#993d2e', roughness: 0.8 })
    );
    chimney.position.set(cx + w * 0.28, floorTop + h + 1.4, cz - d * 0.22);
    group.add(chimney);

    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    this.scene.add(group);

    this.mapFootprints.push({
      x: cx,
      z: cz,
      w: w + 0.6,
      d: d + 0.6,
      rotY: 0,
      color: roofColor,
    });

    if (spawnChest) {
      this.spawnChest(cx - w * 0.22, floorTop + 0.02, cz - d * 0.22, 0.6);
    }
  }

  private buildSmallTowns(): void {
    // 1. PLEASANT PLAZA (-64, -56): Colorful suburban houses + central park gazebo!
    this.buildEnterableHouse({
      cx: -78,
      cz: -68,
      w: 8.6,
      d: 7.6,
      h: 3.5,
      wallColor: '#60a5fa',
      roofColor: '#1e3a8a',
      doorSide: 'south',
    });
    this.buildEnterableHouse({
      cx: -50,
      cz: -68,
      w: 8.6,
      d: 7.6,
      h: 3.5,
      wallColor: '#fde047',
      roofColor: '#b45309',
      doorSide: 'south',
    });
    this.buildEnterableHouse({
      cx: -78,
      cz: -44,
      w: 8.4,
      d: 7.8,
      h: 3.5,
      wallColor: '#fb7185',
      roofColor: '#881337',
      doorSide: 'north',
    });
    this.buildEnterableHouse({
      cx: -50,
      cz: -44,
      w: 8.4,
      d: 7.8,
      h: 3.5,
      wallColor: '#6ee7b7',
      roofColor: '#065f46',
      doorSide: 'north',
    });

    // Pleasant Plaza Central White Gazebo
    const gazY = getTerrainHeight(-64, -56);
    const gazGroup = new THREE.Group();
    const whiteWood = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 });
    const tealRoof = new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.6 });
    const gazBase = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.35, 8), whiteWood);
    gazBase.position.set(-64, gazY + 0.15, -56);
    gazGroup.add(gazBase);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.0, 8), whiteWood);
      post.position.set(-64 + Math.cos(a) * 3.5, gazY + 1.65, -56 + Math.sin(a) * 3.5);
      gazGroup.add(post);
    }
    const gazRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.9, 8), tealRoof);
    gazRoof.position.set(-64, gazY + 4.05, -56);
    gazGroup.add(gazRoof);
    gazGroup.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.scene.add(gazGroup);
    this.spawnChest(-64, gazY + 0.33, -56, 0);

    // 2. RETAIL ROW (64, 54): Bustling shopping strip + Clocktower!
    this.buildEnterableHouse({
      cx: 50,
      cz: 42,
      w: 9.6,
      d: 7.8,
      h: 3.8,
      wallColor: '#fed7aa',
      roofColor: '#c2410c',
      doorSide: 'south',
      awningColor: '#ef4444',
    });
    this.buildEnterableHouse({
      cx: 63,
      cz: 42,
      w: 9.6,
      d: 7.8,
      h: 3.8,
      wallColor: '#e2e8f0',
      roofColor: '#334155',
      doorSide: 'south',
      awningColor: '#2563eb',
    });
    this.buildEnterableHouse({
      cx: 56,
      cz: 66,
      w: 10.2,
      d: 7.6,
      h: 3.8,
      wallColor: '#fef08a',
      roofColor: '#9333ea',
      doorSide: 'north',
      awningColor: '#16a34a',
    });

    // Retail Row Clocktower (78, 55)
    const ctX = 78;
    const ctZ = 55;
    const ctY = getTerrainHeight(ctX, ctZ);
    const tower = new THREE.Group();
    const brickMat = new THREE.MeshStandardMaterial({ color: '#b4533c', roughness: 0.75 });
    const slateMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.55 });
    const clockFaceMat = new THREE.MeshStandardMaterial({
      color: '#fef9c3',
      emissive: '#fde047',
      emissiveIntensity: 0.35,
    });
    const tBody = new THREE.Mesh(new THREE.BoxGeometry(5.2, 11.5, 5.2), brickMat);
    tBody.position.set(ctX, ctY + 5.75, ctZ);
    tBody.castShadow = true;
    tBody.receiveShadow = true;
    tower.add(tBody);
    const tSpire = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.8, 4), slateMat);
    tSpire.rotation.y = Math.PI * 0.25;
    tSpire.position.set(ctX, ctY + 13.4, ctZ);
    tSpire.castShadow = true;
    tower.add(tSpire);
    for (const [ox, oz] of [
      [0, -2.65],
      [0, 2.65],
      [-2.65, 0],
      [2.65, 0],
    ]) {
      const face = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.14, 16), clockFaceMat);
      face.position.set(ctX + ox, ctY + 9.4, ctZ + oz);
      if (ox !== 0) face.rotation.z = Math.PI * 0.5;
      else face.rotation.x = Math.PI * 0.5;
      tower.add(face);
    }
    this.scene.add(tower);
    this.addStaticBox(ctX - 2.6, ctX + 2.6, ctY, ctY + 11.5, ctZ - 2.6, ctZ + 2.6);
    this.mapFootprints.push({ x: ctX, z: ctZ, w: 5.4, d: 5.4, rotY: 0, color: '#1e293b' });
    this.spawnChest(ctX - 3.6, ctY + 0.05, ctZ, -Math.PI * 0.5);

    // 3. SUNNY ORCHARD (58, -62): Red Barn + Farmhouse + Rotating Windmill!
    this.buildEnterableHouse({
      cx: 46,
      cz: -60,
      w: 11.0,
      d: 8.8,
      h: 4.3,
      wallColor: '#dc2626',
      roofColor: '#450a0a',
      trimColor: '#ffffff',
      doorSide: 'east',
    });
    this.buildEnterableHouse({
      cx: 68,
      cz: -52,
      w: 8.0,
      d: 7.2,
      h: 3.4,
      wallColor: '#fef3c7',
      roofColor: '#15803d',
      doorSide: 'west',
    });

    // Animated Windmill at Sunny Orchard (66, -73)
    const wmX = 66;
    const wmZ = -73;
    const wmY = getTerrainHeight(wmX, wmZ);
    const wmGroup = new THREE.Group();
    const wmTower = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 2.8, 10.5, 10),
      new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.65 })
    );
    wmTower.position.set(wmX, wmY + 5.25, wmZ);
    wmTower.castShadow = true;
    wmGroup.add(wmTower);
    const wmCap = new THREE.Mesh(
      new THREE.ConeGeometry(2.1, 2.0, 10),
      new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.6 })
    );
    wmCap.position.set(wmX, wmY + 11.5, wmZ);
    wmGroup.add(wmCap);

    this.windmillBlades = new THREE.Group();
    this.windmillBlades.position.set(wmX, wmY + 9.4, wmZ + 1.9);
    const sailMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', roughness: 0.5 });
    const sparMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7 });
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i * Math.PI) / 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 0.12), sparMat);
      spar.position.y = 2.3;
      const sail = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.6, 0.05), sailMat);
      sail.position.set(0.42, 2.5, 0.04);
      arm.add(spar, sail);
      this.windmillBlades.add(arm);
    }
    wmGroup.add(this.windmillBlades);
    this.scene.add(wmGroup);
    this.addStaticBox(wmX - 2.5, wmX + 2.5, wmY, wmY + 10.5, wmZ - 2.5, wmZ + 2.5);
    this.spawnChest(wmX, wmY + 0.05, wmZ + 3.4, 0);

    // 4. CROWN CITADEL (-4, 6): Central high-ground pavilion + sniper watchtower!
    this.buildEnterableHouse({
      cx: -12,
      cz: 4,
      w: 8.6,
      d: 8.6,
      h: 3.8,
      wallColor: '#cbd5e1',
      roofColor: '#4f46e5',
      doorSide: 'east',
    });
    // Central Stone Shrine Pavilion with guaranteed high-tier chest
    const shX = 4;
    const shZ = 8;
    const shY = getTerrainHeight(shX, shZ);
    const shrine = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.7 });
    const goldRoof = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.4, metalness: 0.35 });
    const shPlatform = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.5, 6.4), stoneMat);
    shPlatform.position.set(shX, shY + 0.25, shZ);
    shrine.add(shPlatform);
    this.addStaticBox(shX - 3.2, shX + 3.2, shY - 0.5, shY + 0.5, shZ - 3.2, shZ + 3.2);
    for (const sx of [-2.6, 2.6]) {
      for (const sz of [-2.6, 2.6]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.6, 0.5), stoneMat);
        col.position.set(shX + sx, shY + 2.3, shZ + sz);
        shrine.add(col);
        this.addStaticBox(shX + sx - 0.25, shX + sx + 0.25, shY + 0.5, shY + 4.1, shZ + sz - 0.25, shZ + sz + 0.25);
      }
    }
    const shTop = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.2, 4), goldRoof);
    shTop.rotation.y = Math.PI * 0.25;
    shTop.position.set(shX, shY + 5.2, shZ);
    shrine.add(shTop);
    shrine.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.scene.add(shrine);
    this.mapFootprints.push({ x: shX, z: shZ, w: 6.4, d: 6.4, rotY: 0, color: '#d97706' });
    this.spawnChest(shX, shY + 0.52, shZ, 0);

    // 5. BREEZY GROVE (-66, 60): Cozy coastal cabins
    this.buildEnterableHouse({
      cx: -72,
      cz: 56,
      w: 8.2,
      d: 7.4,
      h: 3.4,
      wallColor: '#d97706',
      roofColor: '#14532d',
      doorSide: 'east',
    });
    this.buildEnterableHouse({
      cx: -56,
      cz: 66,
      w: 7.8,
      d: 7.2,
      h: 3.4,
      wallColor: '#38bdf8',
      roofColor: '#1e3a8a',
      doorSide: 'north',
    });
  }

  private isInsideBuildingFootprint(x: number, z: number, margin = 1.6): boolean {
    for (const fp of this.mapFootprints) {
      if (
        Math.abs(x - fp.x) < fp.w * 0.5 + margin &&
        Math.abs(z - fp.z) < fp.d * 0.5 + margin
      ) {
        return true;
      }
    }
    return false;
  }

  private buildInstancedGrassAndFlowers(): void {
    const rng = createSeededRng(20260415);
    const maxBlades = 34000;

    // 5-vertex tapered stylized grass blade
    const bladeGeo = new THREE.BufferGeometry();
    const w = 0.085;
    const h = 0.84;
    const vertices = new Float32Array([
      -w, 0.0, 0,
       w, 0.0, 0,
      -w * 0.65, h * 0.52, 0.02,
       w * 0.65, h * 0.52, 0.02,
       0.0, h, 0.06,
    ]);
    const indices = [0, 1, 2, 2, 1, 3, 2, 3, 4];
    bladeGeo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    bladeGeo.setIndex(indices);
    bladeGeo.computeVertexNormals();

    const phases = new Float32Array(maxBlades);
    const tints = new Float32Array(maxBlades);

    const mesh = new THREE.InstancedMesh(bladeGeo, this.grassMat, maxBlades);
    mesh.frustumCulled = false;

    const dummy = new THREE.Object3D();
    let placed = 0;
    let attempts = 0;

    while (placed < maxBlades && attempts < maxBlades * 3) {
      attempts++;
      const x = (rng() * 2 - 1) * (ISLAND_HALF_SIZE - 16);
      const z = (rng() * 2 - 1) * (ISLAND_HALF_SIZE - 16);
      const y = getTerrainHeight(x, z);
      if (y < 2.0) continue;
      if (getRoadFactor(x, z) > 0.25) continue;
      const [, ny] = getTerrainNormal(x, z);
      if (ny < 0.78) continue;
      if (this.isInsideBuildingFootprint(x, z, 1.2)) continue;

      dummy.position.set(x, y - 0.03, z);
      dummy.rotation.set(0, rng() * Math.PI * 2, 0);
      const sc = 0.72 + rng() * 0.68;
      dummy.scale.set(sc, sc * (0.85 + rng() * 0.45), sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);

      phases[placed] = rng() * Math.PI * 2;
      tints[placed] = rng();
      placed++;
    }

    mesh.count = placed;
    bladeGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    bladeGeo.setAttribute('aTint', new THREE.InstancedBufferAttribute(tints, 1));
    mesh.instanceMatrix.needsUpdate = true;
    this.scene.add(mesh);

    // Colorful Wildflowers scattered on grassy meadows
    const flowerCount = 650;
    const flowerGeo = new THREE.OctahedronGeometry(0.14, 0);
    const flowerMat = new THREE.MeshStandardMaterial({ roughness: 0.45 });
    const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
    const palette = [
      new THREE.Color('#fde047'),
      new THREE.Color('#f472b6'),
      new THREE.Color('#38bdf8'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#c084fc'),
    ];
    let fPlaced = 0;
    for (let i = 0; i < flowerCount * 3 && fPlaced < flowerCount; i++) {
      const fx = (rng() * 2 - 1) * 145;
      const fz = (rng() * 2 - 1) * 145;
      const fy = getTerrainHeight(fx, fz);
      if (fy < 2.3 || getRoadFactor(fx, fz) > 0.15 || this.isInsideBuildingFootprint(fx, fz, 2)) continue;
      dummy.position.set(fx, fy + 0.28, fz);
      dummy.scale.set(1, 0.65, 1);
      dummy.rotation.set(0, rng() * 3, 0);
      dummy.updateMatrix();
      flowers.setMatrixAt(fPlaced, dummy.matrix);
      flowers.setColorAt(fPlaced, palette[fPlaced % palette.length]);
      fPlaced++;
    }
    flowers.count = fPlaced;
    flowers.instanceMatrix.needsUpdate = true;
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
    this.scene.add(flowers);
  }

  private populatePropsAndLoot(): void {
    const rng = createSeededRng(9876543);

    const trunkMat = new THREE.MeshStandardMaterial({ color: '#7c4d2b', roughness: 0.85 });
    const birchTrunkMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.72 });
    const leafMats = [
      new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.68 }),
      new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.68 }),
      new THREE.MeshStandardMaterial({ color: '#65a30d', roughness: 0.68 }),
      new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.65 }), // Golden birch accent!
    ];
    const pineMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.72 });

    // Shared unit tree geometries for low GPU memory & fast batching
    const sharedOakTrunkGeo = new THREE.CylinderGeometry(0.28, 0.44, 3.2, 8);
    const sharedPineTrunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 2.4, 7);
    const sharedPuffGeo = new THREE.DodecahedronGeometry(1.0, 1);
    const sharedPineConeGeo = new THREE.ConeGeometry(1.0, 2.35, 8);

    // 1. Stylized Fortnite Trees (~138)
    let treesPlaced = 0;
    for (let attempt = 0; attempt < 900 && treesPlaced < 138; attempt++) {
      const x = (rng() * 2 - 1) * 148;
      const z = (rng() * 2 - 1) * 148;
      const y = getTerrainHeight(x, z);
      if (y < 2.1) continue;
      if (getRoadFactor(x, z) > 0.2) continue;
      if (this.isInsideBuildingFootprint(x, z, 3.8)) continue;

      let tooClose = false;
      for (const p of this.props) {
        if (Math.hypot(p.x - x, p.z - z) < 5.4) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const treeGroup = new THREE.Group();
      treeGroup.position.set(x, y, z);
      const scale = 0.88 + rng() * 0.46;
      const variant = rng();

      if (variant < 0.66) {
        // Iconic Fortnite Puff-Cluster Oak / Birch Tree!
        const isBirch = variant > 0.54;
        const trunk = new THREE.Mesh(sharedOakTrunkGeo, isBirch ? birchTrunkMat : trunkMat);
        trunk.scale.setScalar(scale);
        trunk.position.y = 1.6 * scale;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeGroup.add(trunk);

        const lMat = isBirch ? leafMats[3] : leafMats[Math.floor(rng() * 3)];
        const puffs: [number, number, number, number][] = [
          [0, 3.8, 0, 1.65],
          [-0.95, 3.3, 0.55, 1.22],
          [0.95, 3.4, -0.45, 1.25],
          [0.15, 4.7, 0.25, 1.18],
          [-0.4, 3.5, -0.85, 1.15],
        ];
        puffs.forEach(([px, py, pz, pr], idx) => {
          const puff = new THREE.Mesh(sharedPuffGeo, lMat);
          puff.scale.setScalar(pr * scale);
          puff.position.set(px * scale, py * scale, pz * scale);
          puff.receiveShadow = true;
          if (idx === 0) puff.castShadow = true; // Primary center canopy casts clean tree shadow!
          treeGroup.add(puff);
        });
      } else {
        // Stylized Layered Alpine Pine
        const trunk = new THREE.Mesh(sharedPineTrunkGeo, trunkMat);
        trunk.scale.setScalar(scale);
        trunk.position.y = 1.2 * scale;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeGroup.add(trunk);
        for (let tier = 0; tier < 3; tier++) {
          const rScale = (2.05 - tier * 0.42) * scale;
          const cone = new THREE.Mesh(sharedPineConeGeo, pineMat);
          cone.scale.set(rScale, scale, rScale);
          cone.position.y = (2.6 + tier * 1.35) * scale;
          cone.receiveShadow = true;
          if (tier === 0) cone.castShadow = true;
          treeGroup.add(cone);
        }
      }

      this.scene.add(treeGroup);

      this.props.push({
        id: `tree_${treesPlaced++}`,
        kind: 'tree',
        materialGive: 'wood',
        x,
        y,
        z,
        radius: 0.65 * scale,
        height: 5.5 * scale,
        hp: 200,
        maxHp: 200,
        mesh: treeGroup,
        jiggleTimer: 0,
        weakpointWorld: null,
        destroyed: false,
      });
    }

    // 2. Harvestable Rock Boulders (~58 -> Brick)
    const rockMat = new THREE.MeshStandardMaterial({
      color: '#64748b',
      roughness: 0.85,
      flatShading: true,
    });
    let rocksPlaced = 0;
    for (let attempt = 0; attempt < 500 && rocksPlaced < 58; attempt++) {
      const x = (rng() * 2 - 1) * 146;
      const z = (rng() * 2 - 1) * 146;
      const y = getTerrainHeight(x, z);
      if (y < 1.6 || getRoadFactor(x, z) > 0.25 || this.isInsideBuildingFootprint(x, z, 3.2)) continue;
      let tooClose = false;
      for (const p of this.props) {
        if (Math.hypot(p.x - x, p.z - z) < 4.5) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const rGroup = new THREE.Group();
      rGroup.position.set(x, y, z);
      const sc = 0.9 + rng() * 0.75;
      const mainRock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 * sc, 0), rockMat);
      mainRock.scale.set(1.15, 0.82, 1.0);
      mainRock.position.y = 0.68 * sc;
      mainRock.rotation.set(rng(), rng() * 3, 0);
      const sideRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68 * sc, 0), rockMat);
      sideRock.position.set(0.75 * sc, 0.42 * sc, 0.35 * sc);
      rGroup.add(mainRock, sideRock);
      rGroup.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      this.scene.add(rGroup);

      this.props.push({
        id: `rock_${rocksPlaced++}`,
        kind: 'rock',
        materialGive: 'brick',
        x,
        y,
        z,
        radius: 1.15 * sc,
        height: 1.65 * sc,
        hp: 250,
        maxHp: 250,
        mesh: rGroup,
        jiggleTimer: 0,
        weakpointWorld: null,
        destroyed: false,
      });
    }

    // 3. Parked Stylized Retro Cars in Towns & Roads (~22 -> Metal!)
    const carLocations: [number, number, number, string][] = [
      [-64, -67, 0, '#ef4444'],
      [-64, -45, Math.PI, '#3b82f6'],
      [-86, -56, Math.PI * 0.5, '#eab308'],
      [56, 53, 0.1, '#10b981'],
      [69, 53, -0.1, '#ec4899'],
      [43, 55, Math.PI * 0.5, '#f97316'],
      [56, -71, 0.4, '#06b6d4'],
      [-63, 49, 0.8, '#8b5cf6'],
      [-24, -18, 0.72, '#ef4444'],
      [25, 26, -0.78, '#eab308'],
      [22, -26, 0.65, '#3b82f6'],
      [-28, 28, -0.6, '#14b8a6'],
    ];
    carLocations.forEach(([cx, cz, rot, color], idx) => {
      const cy = getTerrainHeight(cx, cz);
      const car = new THREE.Group();
      car.position.set(cx, cy, cz);
      car.rotation.y = rot;

      const paint = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.45 });
      const glass = new THREE.MeshStandardMaterial({ color: '#bae6fd', roughness: 0.15, metalness: 0.7 });
      const tireMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.8 });

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.72, 4.1), paint);
      chassis.position.y = 0.65;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.68, 2.1), paint);
      cabin.position.set(0, 1.32, -0.15);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.52, 1.85), glass);
      wind.position.set(0, 1.31, -0.15);
      car.add(chassis, cabin, wind);

      for (const wx of [-0.95, 0.95]) {
        for (const wz of [-1.25, 1.25]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12), tireMat);
          wheel.rotation.z = Math.PI * 0.5;
          wheel.position.set(wx, 0.36, wz);
          car.add(wheel);
        }
      }

      car.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      this.scene.add(car);

      this.props.push({
        id: `car_${idx}`,
        kind: 'metal_prop',
        materialGive: 'metal',
        x: cx,
        y: cy,
        z: cz,
        radius: 1.65,
        height: 1.75,
        hp: 300,
        maxHp: 300,
        mesh: car,
        jiggleTimer: 0,
        weakpointWorld: null,
        destroyed: false,
      });
    });

    // 4. Extra Outdoor Chests on Scenic Hills & Bridges (~10 more -> ~24 total!)
    const extraChests: [number, number][] = [
      [-32, -28],
      [28, -30],
      [-34, 34],
      [32, 24],
      [0, -45],
      [0, 52],
      [-92, 8],
      [94, -8],
      [-18, -82],
      [18, 86],
    ];
    for (const [cx, cz] of extraChests) {
      const cy = getTerrainHeight(cx, cz);
      if (cy > 2.0) {
        this.spawnChest(cx, cy + 0.04, cz, rng() * Math.PI * 2);
      }
    }

    // 5. Floor Weapon & Shield Pickups across POIs and Meadows (~54 items!)
    // Guarantee great starter loot right near POIs & center
    for (const poi of POIS) {
      for (let k = 0; k < 6; k++) {
        const angle = (k / 6) * Math.PI * 2 + rng() * 0.4;
        const dist = 5 + rng() * (poi.radius * 0.72);
        const lx = poi.x + Math.cos(angle) * dist;
        const lz = poi.z + Math.sin(angle) * dist;
        const ly = getTerrainHeight(lx, lz);
        const def = pickWeighted(FLOOR_LOOT_POOL, rng);
        this.spawnPickup(def, lx, ly + 0.45, lz, def.isConsumable ? 2 : 1);
      }
    }
    for (let i = 0; i < 24; i++) {
      const lx = (rng() * 2 - 1) * 125;
      const lz = (rng() * 2 - 1) * 125;
      const ly = getTerrainHeight(lx, lz);
      if (ly < 2.2) continue;
      const def = pickWeighted(FLOOR_LOOT_POOL, rng);
      this.spawnPickup(def, lx, ly + 0.45, lz, def.id === 'shield_small' ? 3 : 1);
    }
  }

  public spawnChest(x: number, y: number, z: number, rotY: number): LootChest {
    const root = new THREE.Group();
    root.position.set(x, y, z);
    root.rotation.y = rotY;

    const woodGold = new THREE.MeshStandardMaterial({
      color: '#d97706',
      emissive: '#b45309',
      emissiveIntensity: 0.28,
      roughness: 0.38,
      metalness: 0.45,
    });
    const trimGold = new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#f59e0b',
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.75,
    });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.76), woodGold);
    base.position.y = 0.26;
    base.castShadow = true;
    root.add(base);

    const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.80), trimGold);
    lockPlate.position.y = 0.46;
    root.add(lockPlate);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.52, -0.38);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.17, 0.28, 0.78), woodGold);
    lid.position.set(0, 0.14, 0.38);
    const lidBand = new THREE.Mesh(new THREE.BoxGeometry(1.19, 0.30, 0.14), trimGold);
    lidBand.position.set(0, 0.14, 0.38);
    lidPivot.add(lid, lidBand);
    root.add(lidPivot);

    // Golden Aura Column
    const glowMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.85, 1.9, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    glowMesh.position.y = 0.95;
    root.add(glowMesh);

    this.scene.add(root);

    const chest: LootChest = {
      uid: `chest_${this.uidCounter++}`,
      x,
      y,
      z,
      rotY,
      opened: false,
      lidPivot,
      glowMesh,
      openAnim: 0,
    };
    this.chests.push(chest);
    return chest;
  }

  public openChest(chest: LootChest): WorldPickup[] {
    if (chest.opened) return [];
    chest.opened = true;
    chest.glowMesh.visible = false;

    const rng = Math.random;
    const weaponDef = pickWeighted(CHEST_WEAPON_POOL, rng);
    const healPool: ItemDefinition[] = [
      ITEM_CATALOG.shield_small,
      ITEM_CATALOG.shield_big,
      ITEM_CATALOG.medkit,
    ];
    const healDef = healPool[Math.floor(rng() * healPool.length)];

    const forwardX = Math.sin(chest.rotY);
    const forwardZ = Math.cos(chest.rotY);

    const p1 = this.spawnPickup(
      weaponDef,
      chest.x + forwardX * 0.9 - 0.55,
      chest.y + 0.85,
      chest.z + forwardZ * 0.9,
      1,
      undefined,
      { vx: -1.4, vy: 4.5, vz: forwardZ * 1.6 }
    );
    const p2 = this.spawnPickup(
      healDef,
      chest.x + forwardX * 0.9 + 0.55,
      chest.y + 0.85,
      chest.z + forwardZ * 0.9,
      healDef.id === 'shield_small' ? 3 : 1,
      undefined,
      { vx: 1.4, vy: 4.5, vz: forwardZ * 1.6 }
    );
    return [p1, p2];
  }

  public spawnPickup(
    def: ItemDefinition,
    x: number,
    y: number,
    z: number,
    count = 1,
    loadedAmmo?: number,
    impulse?: { vx: number; vy: number; vz: number }
  ): WorldPickup {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const rarityCol = RARITY_COLORS[def.rarity];

    // Rarity Ground Ring + Vertical Light Beam (unmistakable Fortnite floor loot look!)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.52, 20),
      new THREE.MeshBasicMaterial({
        color: rarityCol.hex,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = -0.34;
    group.add(ring);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.48, 1.55, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: rarityCol.glow,
        transparent: true,
        opacity: 0.20,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 0.42;
    group.add(beam);

    const { group: model } = createItemModel(def.category, def.rarity);
    model.scale.setScalar(1.38);
    model.position.set(0, 0.05, 0.16);
    group.add(model);

    this.scene.add(group);

    const pickup: WorldPickup = {
      uid: `loot_${this.uidCounter++}`,
      def,
      count,
      loadedAmmo: loadedAmmo !== undefined ? loadedAmmo : def.magSize,
      x: x + (impulse ? impulse.vx * 0.35 : 0),
      y,
      z: z + (impulse ? impulse.vz * 0.35 : 0),
      vy: impulse ? impulse.vy : 0,
      grounded: !impulse,
      mesh: group,
      phase: Math.random() * Math.PI * 2,
      collected: false,
    };
    this.pickups.push(pickup);
    return pickup;
  }

  private buildBattleBus(): void {
    const busMat = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.4 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.45 });
    const balloonMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.25,
      roughness: 0.45,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 8.8), busMat);
    const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.35, 8.9), yellowMat);
    roofStripe.position.y = 0.5;
    const balloon = new THREE.Mesh(new THREE.SphereGeometry(5.2, 16, 14), balloonMat);
    balloon.scale.set(1, 1.28, 1);
    balloon.position.y = 9.2;
    const burner = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#fb923c' })
    );
    burner.position.y = 3.2;
    this.battleBusGroup.add(body, roofStripe, balloon, burner);
    this.battleBusGroup.position.set(-160, 96, -120);
    this.battleBusGroup.rotation.y = Math.PI * 0.25;
    this.scene.add(this.battleBusGroup);
  }

  private createPieceGeometryGroup(
    piece: BuildPieceType,
    material: THREE.Material
  ): THREE.Group {
    const g = new THREE.Group();
    if (piece === 'wall') {
      const m = new THREE.Mesh(new THREE.BoxGeometry(GRID_XZ, GRID_Y, 0.22), material);
      m.position.set(0, GRID_Y * 0.5, -GRID_XZ * 0.5);
      g.add(m);
    } else if (piece === 'floor') {
      const m = new THREE.Mesh(new THREE.BoxGeometry(GRID_XZ, 0.22, GRID_XZ), material);
      m.position.set(0, 0.11, 0);
      g.add(m);
    } else if (piece === 'ramp') {
      // Angled 45-like Fortnite ramp rising from +Z (back) toward -Z (front)
      const len = Math.hypot(GRID_XZ, GRID_Y);
      const angle = Math.atan2(GRID_Y, GRID_XZ);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(GRID_XZ, 0.20, len), material);
      plank.position.set(0, GRID_Y * 0.5, 0);
      plank.rotation.x = angle;
      g.add(plank);
    } else {
      // Fortnite Pyramid Cone Roof!
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(GRID_XZ * 0.7071, GRID_Y * 0.56, 4),
        material
      );
      cone.rotation.y = Math.PI * 0.25;
      cone.position.set(0, GRID_Y * 0.28, 0);
      g.add(cone);
    }
    return g;
  }

  public setGhostPiece(piece: BuildPieceType): void {
    if (this.ghostPieceCurrent === piece) return;
    this.ghostPieceCurrent = piece;
    this.ghostGroup.clear();
    const g = this.createPieceGeometryGroup(piece, this.ghostMat);
    this.ghostGroup.add(g);
  }

  public computeBuildPlacement(
    playerPos: THREE.Vector3,
    camYaw: number,
    camPitch: number,
    piece: BuildPieceType,
    extraRotSteps: number
  ): {
    gx: number;
    gy: number;
    gz: number;
    rotSteps: number;
    worldX: number;
    worldY: number;
    worldZ: number;
    key: string;
    alreadyExists: boolean;
  } {
    // Look point ~3.4m ahead of player along camera direction
    const forwardX = -Math.sin(camYaw);
    const forwardZ = -Math.cos(camYaw);
    const reach = piece === 'floor' ? 3.0 : 3.4;
    const lookX = playerPos.x + forwardX * reach;
    const lookZ = playerPos.z + forwardZ * reach;
    const lookY =
      playerPos.y +
      1.1 +
      Math.sin(camPitch) * 2.8 +
      (piece === 'roof' ? 1.4 : 0);

    const gx = Math.round(lookX / GRID_XZ);
    const gz = Math.round(lookZ / GRID_XZ);

    const worldX = gx * GRID_XZ;
    const worldZ = gz * GRID_XZ;
    const terrainY = getTerrainHeight(worldX, worldZ);

    // Snap vertical grid cleanly relative to sea-level grid while never sinking underground
    const minGy = Math.max(0, Math.floor((terrainY - 0.35) / GRID_Y));
    const gy = Math.max(minGy, Math.floor(lookY / GRID_Y));
    const worldY = Math.max(terrainY - 0.15, gy * GRID_Y);

    // Facing cardinal step (0 = -Z, 1 = -X, 2 = +Z, 3 = +X)
    const normalizedYaw = ((camYaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const baseStep = Math.round(normalizedYaw / (Math.PI * 0.5)) % 4;
    const rotSteps = (baseStep + extraRotSteps) % 4;

    const key =
      piece === 'floor' || piece === 'roof'
        ? `${piece}_${gx}_${gy}_${gz}`
        : `${piece}_${gx}_${gy}_${gz}_${rotSteps}`;

    return {
      gx,
      gy,
      gz,
      rotSteps,
      worldX,
      worldY,
      worldZ,
      key,
      alreadyExists: this.structures.has(key),
    };
  }

  public placeStructure(
    piece: BuildPieceType,
    matType: BuildMaterialType,
    gx: number,
    gy: number,
    gz: number,
    rotSteps: number,
    ownerId: string
  ): BuiltStructure | null {
    const key =
      piece === 'floor' || piece === 'roof'
        ? `${piece}_${gx}_${gy}_${gz}`
        : `${piece}_${gx}_${gy}_${gz}_${rotSteps}`;
    if (this.structures.has(key)) return null;

    const worldX = gx * GRID_XZ;
    const worldZ = gz * GRID_XZ;
    const terrainY = getTerrainHeight(worldX, worldZ);
    const worldY = Math.max(terrainY - 0.15, gy * GRID_Y);

    const spec = MATERIAL_SPECS[matType];
    const tex = getBuildMaterialTexture(matType);
    const stdMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: matType === 'metal' ? 0.38 : 0.76,
      metalness: matType === 'metal' ? 0.55 : 0.05,
    });

    const mesh = this.createPieceGeometryGroup(piece, stdMat);
    mesh.position.set(worldX, worldY, worldZ);
    mesh.rotation.y = rotSteps * (Math.PI * 0.5);
    mesh.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.scene.add(mesh);

    let boxCollider: StaticBoxCollider | undefined;
    let rampCollider: RampCollider | undefined;

    if (piece === 'wall') {
      // rotSteps: 0 -> -Z edge, 1 -> -X edge, 2 -> +Z edge, 3 -> +X edge
      const half = GRID_XZ * 0.5;
      const thick = 0.26;
      if (rotSteps === 0) {
        boxCollider = {
          id: key,
          minX: worldX - half,
          maxX: worldX + half,
          minY: worldY,
          maxY: worldY + GRID_Y,
          minZ: worldZ - half - thick * 0.5,
          maxZ: worldZ - half + thick * 0.5,
        };
      } else if (rotSteps === 2) {
        boxCollider = {
          id: key,
          minX: worldX - half,
          maxX: worldX + half,
          minY: worldY,
          maxY: worldY + GRID_Y,
          minZ: worldZ + half - thick * 0.5,
          maxZ: worldZ + half + thick * 0.5,
        };
      } else if (rotSteps === 1) {
        boxCollider = {
          id: key,
          minX: worldX - half - thick * 0.5,
          maxX: worldX - half + thick * 0.5,
          minY: worldY,
          maxY: worldY + GRID_Y,
          minZ: worldZ - half,
          maxZ: worldZ + half,
        };
      } else {
        boxCollider = {
          id: key,
          minX: worldX + half - thick * 0.5,
          maxX: worldX + half + thick * 0.5,
          minY: worldY,
          maxY: worldY + GRID_Y,
          minZ: worldZ - half,
          maxZ: worldZ + half,
        };
      }
    } else if (piece === 'floor') {
      const half = GRID_XZ * 0.5;
      boxCollider = {
        id: key,
        minX: worldX - half,
        maxX: worldX + half,
        minY: worldY,
        maxY: worldY + 0.25,
        minZ: worldZ - half,
        maxZ: worldZ + half,
      };
    } else if (piece === 'roof') {
      const half = GRID_XZ * 0.5;
      boxCollider = {
        id: key,
        minX: worldX - half,
        maxX: worldX + half,
        minY: worldY,
        maxY: worldY + 1.15,
        minZ: worldZ - half,
        maxZ: worldZ + half,
      };
    } else if (piece === 'ramp') {
      const rotAngle = rotSteps * (Math.PI * 0.5);
      rampCollider = {
        id: key,
        cx: worldX,
        cz: worldZ,
        baseY: worldY,
        width: GRID_XZ,
        depth: GRID_XZ,
        height: GRID_Y,
        dirX: -Math.sin(rotAngle),
        dirZ: -Math.cos(rotAngle),
      };
    }

    const built: BuiltStructure = {
      id: `struct_${this.uidCounter++}`,
      key,
      piece,
      material: matType,
      gx,
      gy,
      gz,
      rotSteps,
      hp: spec.startHp,
      maxHp: spec.maxHp,
      buildProgress: 0.15,
      mesh,
      boxCollider,
      rampCollider,
      ownerId,
    };
    this.structures.set(key, built);
    return built;
  }

  public damageStructure(struct: BuiltStructure, dmg: number): boolean {
    struct.hp -= dmg;
    // Quick flash / scale recoil
    struct.mesh.scale.setScalar(0.96);
    if (struct.hp <= 0) {
      this.scene.remove(struct.mesh);
      this.structures.delete(struct.key);
      return true;
    }
    return false;
  }

  public damageProp(
    prop: DestructibleProp,
    dmg: number,
    attackerPos: THREE.Vector3
  ): { destroyed: boolean; matGain: number } {
    if (prop.destroyed) return { destroyed: false, matGain: 0 };
    prop.hp -= dmg;
    prop.jiggleTimer = 0.22;

    // Generate next Fortnite Weakpoint bullseye on surface facing player!
    if (prop.hp > 0) {
      const toPlayer = new THREE.Vector3(
        attackerPos.x - prop.x,
        0,
        attackerPos.z - prop.z
      ).normalize();
      const sideJitter = (Math.random() - 0.5) * 0.95;
      const tangent = new THREE.Vector3(-toPlayer.z, 0, toPlayer.x);
      prop.weakpointWorld = new THREE.Vector3(
        prop.x + toPlayer.x * (prop.radius * 0.88) + tangent.x * sideJitter,
        prop.y + 0.85 + Math.random() * Math.min(1.4, prop.height * 0.45),
        prop.z + toPlayer.z * (prop.radius * 0.88) + tangent.z * sideJitter
      );
    }

    const matGain = dmg >= 90 ? 18 : 10;
    if (prop.hp <= 0) {
      prop.destroyed = true;
      prop.weakpointWorld = null;
      this.scene.remove(prop.mesh);
      return { destroyed: true, matGain: matGain + 12 };
    }
    return { destroyed: false, matGain };
  }

  public resolveCharacterMovement(
    pos: THREE.Vector3,
    vel: THREE.Vector3,
    radius: number,
    height: number,
    dt: number
  ): { grounded: boolean } {
    // Integrate XZ first and push out of horizontal walls/props
    pos.x += vel.x * dt;
    pos.z += vel.z * dt;

    // Keep inside island ocean perimeter
    const maxR = ISLAND_HALF_SIZE - 4;
    const rDist = Math.hypot(pos.x, pos.z);
    if (rDist > maxR) {
      pos.x = (pos.x / rDist) * maxR;
      pos.z = (pos.z / rDist) * maxR;
    }

    // Collide against destructible props (cylinders)
    for (const p of this.props) {
      if (p.destroyed) continue;
      if (pos.y > p.y + p.height || pos.y + height < p.y) continue;
      const dx = pos.x - p.x;
      const dz = pos.z - p.z;
      const minD = radius + p.radius;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD && dSq > 0.00001) {
        const d = Math.sqrt(dSq);
        const push = minD - d;
        pos.x += (dx / d) * push;
        pos.z += (dz / d) * push;
      }
    }

    const resolveBoxHorizontal = (b: StaticBoxCollider) => {
      // Allow stepping onto low ledges <= 0.55m above feet!
      if (pos.y + 0.55 >= b.maxY || pos.y + height <= b.minY + 0.05) return;
      const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        if (dSq > 0.00001) {
          const d = Math.sqrt(dSq);
          const overlap = radius - d;
          pos.x += (dx / d) * overlap;
          pos.z += (dz / d) * overlap;
        } else {
          // Center inside AABB: push out nearest face
          const penLeft = Math.abs(pos.x - b.minX);
          const penRight = Math.abs(b.maxX - pos.x);
          const penBack = Math.abs(pos.z - b.minZ);
          const penFront = Math.abs(b.maxZ - pos.z);
          const m = Math.min(penLeft, penRight, penBack, penFront);
          if (m === penLeft) pos.x = b.minX - radius;
          else if (m === penRight) pos.x = b.maxX + radius;
          else if (m === penBack) pos.z = b.minZ - radius;
          else pos.z = b.maxZ + radius;
        }
      }
    };

    for (const b of this.staticBoxes) resolveBoxHorizontal(b);
    for (const s of this.structures.values()) {
      if (s.boxCollider) resolveBoxHorizontal(s.boxCollider);
    }

    // Integrate Y and find highest walkable floor below feet (+ step-up tolerance 0.65m)
    const prevY = pos.y;
    pos.y += vel.y * dt;

    let floorY = Math.max(-0.45, getTerrainHeight(pos.x, pos.z));

    const checkBoxFloorAndCeiling = (b: StaticBoxCollider) => {
      if (
        pos.x + radius * 0.72 > b.minX &&
        pos.x - radius * 0.72 < b.maxX &&
        pos.z + radius * 0.72 > b.minZ &&
        pos.z - radius * 0.72 < b.maxZ
      ) {
        // Standing on top of floor/foundation/roof
        if (prevY + 0.62 >= b.maxY && b.maxY > floorY) {
          floorY = b.maxY;
        }
        // Head ceiling bonk
        if (vel.y > 0 && prevY + height <= b.minY + 0.15 && pos.y + height > b.minY) {
          pos.y = b.minY - height;
          vel.y = 0;
        }
      }
    };

    for (const b of this.staticBoxes) checkBoxFloorAndCeiling(b);
    for (const s of this.structures.values()) {
      if (s.boxCollider) checkBoxFloorAndCeiling(s.boxCollider);
      if (s.rampCollider) {
        const rc = s.rampCollider;
        const relX = pos.x - rc.cx;
        const relZ = pos.z - rc.cz;
        const halfW = rc.width * 0.5 + 0.15;
        if (Math.abs(relX) <= halfW && Math.abs(relZ) <= halfW) {
          const along = relX * rc.dirX + relZ * rc.dirZ; // -2 .. +2
          const t = Math.max(0, Math.min(1, (along + rc.depth * 0.5) / rc.depth));
          const rampY = rc.baseY + t * rc.height + 0.10;
          if (prevY + 0.95 >= rampY && rampY > floorY) {
            floorY = rampY;
          }
        }
      }
    }

    let grounded = false;
    if (pos.y <= floorY + 0.04 && vel.y <= 0.1) {
      pos.y = floorY;
      vel.y = 0;
      grounded = true;
    }

    return { grounded };
  }

  public raycastWorld(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    maxDist: number
  ): WorldRayHit | null {
    let bestDist = maxDist;
    let bestHit: WorldRayHit | null = null;

    // 1. Static house / tower AABBs
    for (const b of this.staticBoxes) {
      const h = rayIntersectAABB(
        origin.x,
        origin.y,
        origin.z,
        dir.x,
        dir.y,
        dir.z,
        b,
        bestDist
      );
      if (h && h.dist < bestDist) {
        bestDist = h.dist;
        bestHit = {
          distance: h.dist,
          point: origin.clone().addScaledVector(dir, h.dist),
          normal: new THREE.Vector3(h.nx, h.ny, h.nz),
          kind: 'static',
        };
      }
    }

    // 2. Built structures (walls, floors, roofs & angled ramps!)
    for (const s of this.structures.values()) {
      if (s.boxCollider) {
        const h = rayIntersectAABB(
          origin.x,
          origin.y,
          origin.z,
          dir.x,
          dir.y,
          dir.z,
          s.boxCollider,
          bestDist
        );
        if (h && h.dist < bestDist) {
          bestDist = h.dist;
          bestHit = {
            distance: h.dist,
            point: origin.clone().addScaledVector(dir, h.dist),
            normal: new THREE.Vector3(h.nx, h.ny, h.nz),
            kind: 'structure',
            structure: s,
          };
        }
      } else if (s.rampCollider) {
        const rc = s.rampCollider;
        // Intersect ramp angled plane: y - (baseY + ((p - c)·dir + d/2)/d * h) = 0
        const slopeX = (rc.dirX * rc.height) / rc.depth;
        const slopeZ = (rc.dirZ * rc.height) / rc.depth;
        const planeN = new THREE.Vector3(-slopeX, 1, -slopeZ).normalize();
        const midY = rc.baseY + rc.height * 0.5;
        const denom = planeN.dot(dir);
        if (Math.abs(denom) > 1e-5) {
          const p0 = new THREE.Vector3(rc.cx, midY, rc.cz);
          const t = p0.sub(origin).dot(planeN) / denom;
          if (t > 0 && t < bestDist) {
            const hp = origin.clone().addScaledVector(dir, t);
            if (
              Math.abs(hp.x - rc.cx) <= rc.width * 0.5 &&
              Math.abs(hp.z - rc.cz) <= rc.depth * 0.5 &&
              hp.y >= rc.baseY - 0.1 &&
              hp.y <= rc.baseY + rc.height + 0.2
            ) {
              bestDist = t;
              bestHit = {
                distance: t,
                point: hp,
                normal: denom < 0 ? planeN : planeN.clone().negate(),
                kind: 'structure',
                structure: s,
              };
            }
          }
        }
      }
    }

    // 3. Destructible Props (bounding box / cylinder check)
    for (const p of this.props) {
      if (p.destroyed) continue;
      const box: StaticBoxCollider = {
        id: p.id,
        minX: p.x - p.radius,
        maxX: p.x + p.radius,
        minY: p.y,
        maxY: p.y + p.height,
        minZ: p.z - p.radius,
        maxZ: p.z + p.radius,
      };
      const h = rayIntersectAABB(
        origin.x,
        origin.y,
        origin.z,
        dir.x,
        dir.y,
        dir.z,
        box,
        bestDist
      );
      if (h && h.dist < bestDist) {
        bestDist = h.dist;
        bestHit = {
          distance: h.dist,
          point: origin.clone().addScaledVector(dir, h.dist),
          normal: new THREE.Vector3(h.nx, h.ny, h.nz),
          kind: 'prop',
          prop: p,
        };
      }
    }

    // 4. Terrain raymarch + binary refinement
    const step = 1.6;
    let prevT = 0.2;
    for (let t = 1.2; t <= bestDist; t += step) {
      const px = origin.x + dir.x * t;
      const py = origin.y + dir.y * t;
      const pz = origin.z + dir.z * t;
      const ty = getTerrainHeight(px, pz);
      if (py <= ty) {
        let lo = prevT;
        let hi = t;
        for (let k = 0; k < 6; k++) {
          const mid = (lo + hi) * 0.5;
          const mx = origin.x + dir.x * mid;
          const my = origin.y + dir.y * mid;
          const mz = origin.z + dir.z * mid;
          if (my <= getTerrainHeight(mx, mz)) hi = mid;
          else lo = mid;
        }
        const hitDist = (lo + hi) * 0.5;
        if (hitDist < bestDist) {
          const hitPt = origin.clone().addScaledVector(dir, hitDist);
          const [nx, ny, nz] = getTerrainNormal(hitPt.x, hitPt.z);
          bestDist = hitDist;
          bestHit = {
            distance: hitDist,
            point: hitPt,
            normal: new THREE.Vector3(nx, ny, nz),
            kind: 'terrain',
          };
        }
        break;
      }
      prevT = t;
    }

    return bestHit;
  }

  public update(
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    stormCenter: { x: number; z: number },
    stormRadius: number,
    inStorm: boolean
  ): void {
    this.skyMat.uniforms.uTime.value = elapsed;
    this.skyMat.uniforms.uStormTint.value = THREE.MathUtils.lerp(
      this.skyMat.uniforms.uStormTint.value,
      inStorm ? 1.0 : 0.0,
      Math.min(1, dt * 3.5)
    );
    this.oceanMat.uniforms.uTime.value = elapsed;
    this.grassMat.uniforms.uTime.value = elapsed;
    this.grassMat.uniforms.uPlayerPos.value.copy(playerPos);
    this.stormMat.uniforms.uTime.value = elapsed;
    this.ghostMat.uniforms.uTime.value = elapsed;

    // Update storm cylinder transform
    const r = Math.max(0.5, stormRadius);
    this.stormMesh.position.set(stormCenter.x, -4, stormCenter.z);
    this.stormMesh.scale.set(r, 1, r);

    // Fog smoothly shifts toward ominous storm magenta when outside safe zone
    const fog = this.scene.fog as THREE.FogExp2;
    const targetFogColor = new THREE.Color(inStorm ? '#86198f' : '#88d6ff');
    fog.color.lerp(targetFogColor, Math.min(1, dt * 3));
    fog.density = THREE.MathUtils.lerp(fog.density, inStorm ? 0.0085 : 0.0021, Math.min(1, dt * 3));

    // Keep Directional Sun Shadow Frustum centered around player for crisp shadows everywhere!
    this.sunLight.target.position.set(playerPos.x, playerPos.y, playerPos.z);
    this.sunLight.position
      .copy(this.sunLight.target.position)
      .addScaledVector(this.sunDir, 115);

    // Windmill rotation
    if (this.windmillBlades) {
      this.windmillBlades.rotation.z = elapsed * 0.55;
    }

    // Overhead Battle Bus drift across sky
    const busProgress = ((elapsed * 6.5) % 460) - 230;
    this.battleBusGroup.position.set(busProgress, 96 + Math.sin(elapsed * 1.4) * 0.8, busProgress * 0.72);

    // Animate destructible prop hit jiggle
    for (const p of this.props) {
      if (p.destroyed) continue;
      if (p.jiggleTimer > 0) {
        p.jiggleTimer = Math.max(0, p.jiggleTimer - dt);
        const j = Math.sin(p.jiggleTimer * 48) * (p.jiggleTimer / 0.22) * 0.12;
        p.mesh.scale.set(1 + j, 1 - j * 0.6, 1 + j);
        p.mesh.rotation.z = j * 0.8;
      } else if (p.mesh.scale.x !== 1) {
        p.mesh.scale.set(1, 1, 1);
        p.mesh.rotation.z = 0;
      }
    }

    // Tick build structures health & scale recovery
    for (const s of this.structures.values()) {
      if (s.buildProgress < 1) {
        const spec = MATERIAL_SPECS[s.material];
        s.buildProgress = Math.min(1, s.buildProgress + dt * 0.8);
        if (s.hp < s.maxHp) {
          s.hp = Math.min(s.maxHp, s.hp + spec.buildRatePerSec * dt);
        }
      }
      if (s.mesh.scale.x < 0.999) {
        const nextScale = THREE.MathUtils.lerp(s.mesh.scale.x, 1.0, Math.min(1, dt * 16));
        s.mesh.scale.setScalar(nextScale);
      }
    }

    // Animate Chest opening & shimmer
    for (const c of this.chests) {
      if (!c.opened) {
        c.glowMesh.rotation.y = elapsed * 1.2;
      } else if (c.openAnim < 1) {
        c.openAnim = Math.min(1, c.openAnim + dt * 4.5);
        c.lidPivot.rotation.x = -c.openAnim * 1.25;
      }
    }

    // Animate Floor Pickups (gravity settle + hover bob + gentle Fortnite spin)
    for (const item of this.pickups) {
      if (item.collected) continue;
      if (!item.grounded) {
        item.vy -= 14 * dt;
        item.y += item.vy * dt;
        const floorY = Math.max(0.2, getTerrainHeight(item.x, item.z)) + 0.44;
        if (item.y <= floorY) {
          item.y = floorY;
          item.vy = 0;
          item.grounded = true;
        }
      }
      const bob = Math.sin(elapsed * 2.8 + item.phase) * 0.08;
      item.mesh.position.set(item.x, item.y + bob, item.z);
      item.mesh.rotation.y = elapsed * 1.45 + item.phase;
    }
  }
}

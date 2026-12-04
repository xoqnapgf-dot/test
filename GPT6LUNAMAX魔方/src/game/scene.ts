import {
  ACESFilmicToneMapping,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Euler,
  FogExp2,
  Group,
  LineBasicMaterial,
  LineSegments,
  Matrix3,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Quaternion,
  Raycaster,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Ability, faceDirections, faces, synergyPairs } from "../data/lore";
import { createAbilityTexture } from "./glyphs";
import { FaceComposition, WorldGarden } from "./worlds";

type Axis = 0 | 1 | 2;
type TurnMove = { axis: Axis; layer: number; turns: number };
type QueueMode = "demo-scramble" | "demo-return" | "solve" | null;
type HistoryEffect = "push" | "pop" | "none";
type TurnPhase = "animated" | "drag" | "settle";
type GestureMode = "candidate" | "orbit" | "slice" | "pinch";

type Cubelet = {
  group: Group;
  body: Mesh;
  grid: Vector3;
  orientation: Quaternion;
  stickers: Sticker[];
};

type Sticker = {
  cubelet: Cubelet;
  sourceFace: number;
  ability: Ability;
  localNormal: Vector3;
  localPoint: Vector3;
  tile: Group;
  plate: Mesh;
  glint: Mesh;
  glintMaterial: MeshBasicMaterial;
  phase: number;
  speed: number;
  texture: ReturnType<typeof createAbilityTexture>;
};

type ActiveTurn = {
  move: TurnMove;
  cubelets: Cubelet[];
  group: Group;
  phase: TurnPhase;
  history: HistoryEffect;
  queueMode: QueueMode;
  angle: number;
  startAngle: number;
  targetAngle: number;
  elapsed: number;
  duration: number;
};

type PointerGesture = {
  pointerId: number;
  pointerType: string;
  mode: GestureMode;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  cubelet: Cubelet | null;
  hitNormal: Vector3;
  swipeX: number;
  swipeY: number;
  axisSign: number;
  move: TurnMove | null;
  pinchDistance: number;
  pinchRadius: number;
};

type CubeWorldCallbacks = {
  onReady: () => void;
  onSolveChange: (solving: boolean) => void;
  onFaceCount: (count: number) => void;
};

const SPACE = 1.035;
const HALF_TURN = Math.PI / 2;
const MAX_HISTORY = 4096;
const FORWARD = new Vector3(0, 0, 1);
const MAX_RENDER_RATIO = 2;
const SYNERGY = new Set(synergyPairs.map((pair) => [...pair].sort().join("|")));

function stableRandom(index: number) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function axisIndex(normal: Vector3): Axis {
  const ax = Math.abs(normal.x);
  const ay = Math.abs(normal.y);
  const az = Math.abs(normal.z);
  if (ax > ay && ax > az) return 0;
  if (ay > az) return 1;
  return 2;
}

function axisVector(axis: Axis) {
  if (axis === 0) return new Vector3(1, 0, 0);
  if (axis === 1) return new Vector3(0, 1, 0);
  return new Vector3(0, 0, 1);
}

function dotArray(left: Vector3, right: readonly number[]) {
  return left.x * right[0] + left.y * right[1] + left.z * right[2];
}

function faceForNormal(normal: Vector3) {
  let bestIndex = 0;
  let bestDot = -Infinity;
  for (let index = 0; index < faceDirections.length; index += 1) {
    const direction = faceDirections[index].normal;
    const score = normal.x * direction[0] + normal.y * direction[1] + normal.z * direction[2];
    if (score > bestDot) {
      bestDot = score;
      bestIndex = index;
    }
  }
  return bestIndex;
}

function rotateGrid(grid: Vector3, axis: Axis, direction: number) {
  if (axis === 0) {
    if (direction > 0) grid.set(grid.x, -grid.z, grid.y);
    else grid.set(grid.x, grid.z, -grid.y);
  } else if (axis === 1) {
    if (direction > 0) grid.set(grid.z, grid.y, -grid.x);
    else grid.set(-grid.z, grid.y, grid.x);
  } else if (direction > 0) {
    grid.set(-grid.y, grid.x, grid.z);
  } else {
    grid.set(grid.y, -grid.x, grid.z);
  }
}

function normalizeTurns(turns: number) {
  const wrapped = ((turns % 4) + 4) % 4;
  if (wrapped === 0) return 0;
  if (wrapped === 1) return 1;
  if (wrapped === 2) return 2;
  return -1;
}

function inverse(move: TurnMove): TurnMove {
  return { axis: move.axis, layer: move.layer, turns: -move.turns };
}

function sameSlice(a: TurnMove, b: TurnMove) {
  return a.axis === b.axis && a.layer === b.layer;
}

function easeInOut(value: number) {
  return value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
}

function distanceBetween(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export class CubeWorld {
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: CubeWorldCallbacks;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(38, 1, 0.1, 80);
  private readonly cubeRoot = new Group();
  private readonly raycaster = new Raycaster();
  private readonly pointerNdc = new Vector2();
  private readonly cubelets: Cubelet[] = [];
  private readonly stickers: Sticker[] = [];
  private readonly pickables: Mesh[] = [];
  private readonly textures = new Set<Sticker["texture"]>();
  private readonly geometries = new Set<BufferGeometry>();
  private readonly materials = new Set<
    MeshStandardMaterial | MeshPhysicalMaterial | MeshBasicMaterial | LineBasicMaterial | PointsMaterial
  >();
  private readonly faceCells: Array<Array<Sticker | null>> = faces.map(() => Array<Sticker | null>(9).fill(null));
  private readonly faceConnections: LineSegments[] = [];
  private readonly tmpNormal = new Vector3();
  private readonly tmpPoint = new Vector3();
  private readonly tmpOtherPoint = new Vector3();
  private readonly tmpDelta = new Vector3();
  private readonly tmpStart = new Vector3();
  private readonly tmpEnd = new Vector3();
  private readonly tmpFaceNormal = new Vector3();
  private readonly tmpSwipe = new Vector3();
  private readonly tmpRight = new Vector3();
  private readonly tmpUp = new Vector3();
  private readonly tmpAxis = new Vector3();
  private readonly tmpColorA = new Color();
  private readonly tmpColorB = new Color();
  private readonly tmpColorMix = new Color();
  private readonly synergyColor = new Color("#c7b184");
  private readonly temporaryQuaternion = new Quaternion();
  private readonly pointerPositions = new Map<number, Vector2>();
  private readonly familyMaterials: MeshStandardMaterial[] = [];
  private readonly glintMaterials: MeshBasicMaterial[] = [];
  private renderer: WebGLRenderer;
  private worldGarden: WorldGarden;
  private activeTurn: ActiveTurn | null = null;
  private gesture: PointerGesture | null = null;
  private queue: TurnMove[] = [];
  private queueMode: QueueMode = null;
  private readonly undoStack: TurnMove[] = [];
  private readonly demoUndo: TurnMove[] = [];
  private orbitTheta = 0.66;
  private orbitPhi = 1.02;
  private orbitRadius = 10.1;
  private elapsed = 0;
  private lastFrame = 0;
  private lastUserInput = performance.now();
  private nextDemoAt = performance.now() + 3500;
  private readySent = false;
  private disposed = false;
  private solving = false;
  private hasUserInteracted = false;
  private solvedFaceCount = 0;

  constructor(canvas: HTMLCanvasElement, callbacks: CubeWorldCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
      precision: "highp",
    });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = false;
    this.renderer.setClearColor("#080b0e", 1);

    this.scene.background = new Color("#080b0e");
    this.scene.fog = new FogExp2("#080b0e", 0.012);
    this.addLights();
    this.addDistantDust();
    this.createCube();
    this.createConnectionLines();
    this.worldGarden = new WorldGarden(this.scene);
    this.updateComposition();
    this.attachEvents();
    this.resize();
    this.renderer.setAnimationLoop(this.frame);
  }

  requestSolve() {
    if (this.disposed) return;
    this.hasUserInteracted = true;

    if (this.queueMode === "solve") {
      this.interruptAutomation();
      this.lastUserInput = performance.now();
      return;
    }

    this.interruptAutomation();
    this.lastUserInput = performance.now();
    if (this.undoStack.length === 0) return;

    this.queue = this.undoStack.map((move) => ({ ...move })).reverse();
    this.queueMode = "solve";
    this.setSolving(true);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    this.detachEvents();
    this.worldGarden.dispose();

    for (const texture of this.textures) texture.dispose();
    for (const geometry of this.geometries) geometry.dispose();
    for (const material of this.materials) material.dispose();
    this.renderer.dispose();
    this.pointerPositions.clear();
    this.undoStack.length = 0;
    this.queue.length = 0;
    this.demoUndo.length = 0;
  }

  private readonly frame = (timestamp: number) => {
    if (this.disposed) return;
    if (document.hidden) {
      this.lastFrame = timestamp;
      return;
    }

    const delta = this.lastFrame === 0 ? 1 / 60 : Math.min((timestamp - this.lastFrame) / 1000, 0.05);
    this.lastFrame = timestamp;
    this.elapsed += delta;

    this.updateTurn(delta);
    this.updateAutomation(timestamp);
    this.animateStickers(this.elapsed);
    this.worldGarden.update(this.elapsed, delta);
    this.renderer.render(this.scene, this.camera);

    if (!this.readySent) {
      this.readySent = true;
      this.callbacks.onReady();
    }
  };

  private addLights() {
    this.scene.add(new AmbientLight("#aeb8b8", 0.58));
    const key = new DirectionalLight("#f1e9d8", 3.2);
    key.position.set(-4, 7, 6);
    this.scene.add(key);

    const fill = new DirectionalLight("#a6c3d1", 1.45);
    fill.position.set(6, -2, -5);
    this.scene.add(fill);

    const rim = new DirectionalLight("#ddc7a9", 1.0);
    rim.position.set(2, 5, -1);
    this.scene.add(rim);
  }

  private addDistantDust() {
    const count = 240;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const u = stableRandom(index * 4 + 1);
      const v = stableRandom(index * 4 + 2);
      const radius = 13 + stableRandom(index * 4 + 4) * 19;
      const phi = Math.acos(2 * u - 1);
      const theta = 2 * Math.PI * v;
      positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[index * 3 + 1] = radius * Math.cos(phi);
      positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    const material = new PointsMaterial({
      color: "#94a2a5",
      size: 0.018,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const stars = new Points(geometry, material);
    this.scene.add(stars);
    this.geometries.add(geometry);
    this.materials.add(material);
  }

  private createCube() {
    const bodyGeometry = new RoundedBoxGeometry(0.98, 0.98, 0.98, 3, 0.085);
    const plateGeometry = new RoundedBoxGeometry(0.91, 0.91, 0.105, 3, 0.04);
    const decalGeometry = new PlaneGeometry(0.77, 0.77);
    const glintGeometry = new SphereGeometry(0.017, 8, 6);
    const coreMaterial = new MeshStandardMaterial({
      color: "#11171a",
      roughness: 0.62,
      metalness: 0.16,
    });
    this.geometries.add(bodyGeometry);
    this.geometries.add(plateGeometry);
    this.geometries.add(decalGeometry);
    this.geometries.add(glintGeometry);
    this.materials.add(coreMaterial);

    for (const face of faces) {
      const material = new MeshPhysicalMaterial({
        color: face.palette.base,
        roughness: 0.4,
        metalness: 0.18,
        clearcoat: 0.13,
        clearcoatRoughness: 0.55,
        emissive: face.palette.deep,
        emissiveIntensity: 0.06,
      });
      this.familyMaterials.push(material);
      this.materials.add(material);

      const glintMaterial = new MeshBasicMaterial({
        color: face.palette.accent,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        toneMapped: false,
      });
      this.glintMaterials.push(glintMaterial);
      this.materials.add(glintMaterial);
    }

    for (let x = -1; x <= 1; x += 1) {
      for (let y = -1; y <= 1; y += 1) {
        for (let z = -1; z <= 1; z += 1) {
          const cubelet: Cubelet = {
            group: new Group(),
            body: new Mesh(bodyGeometry, coreMaterial),
            grid: new Vector3(x, y, z),
            orientation: new Quaternion(),
            stickers: [],
          };
          cubelet.group.position.set(x * SPACE, y * SPACE, z * SPACE);
          cubelet.body.userData.cubelet = cubelet;
          cubelet.group.add(cubelet.body);
          this.cubeRoot.add(cubelet.group);
          this.cubelets.push(cubelet);
          this.pickables.push(cubelet.body);

          for (let faceIndex = 0; faceIndex < faceDirections.length; faceIndex += 1) {
            const definition = faceDirections[faceIndex];
            const normal = new Vector3(...definition.normal);
            const axis = axisIndex(normal);
            const sign = Math.sign(normal.getComponent(axis));
            if (Math.round(cubelet.grid.getComponent(axis)) !== sign) continue;

            const row = Math.round(1 - dotArray(cubelet.grid, definition.v));
            const column = Math.round(1 + dotArray(cubelet.grid, definition.u));
            const ability = faces[faceIndex].abilities[row * 3 + column];
            this.addSticker(cubelet, faceIndex, ability, normal, plateGeometry, decalGeometry, glintGeometry);
          }
        }
      }
    }

    if (this.stickers.length !== 54 || this.cubelets.length !== 27) {
      throw new Error("The cube could not build a complete 3 x 3 x 3 surface.");
    }
    this.scene.add(this.cubeRoot);
  }

  private addSticker(
    cubelet: Cubelet,
    faceIndex: number,
    ability: Ability,
    normal: Vector3,
    plateGeometry: RoundedBoxGeometry,
    decalGeometry: PlaneGeometry,
    glintGeometry: SphereGeometry,
  ) {
    const tile = new Group();
    tile.position.copy(normal).multiplyScalar(0.54);
    tile.quaternion.setFromUnitVectors(FORWARD, normal);
    cubelet.group.add(tile);

    const plate = new Mesh(plateGeometry, this.familyMaterials[faceIndex]);
    plate.userData.cubelet = cubelet;
    plate.userData.stickerFace = faceIndex;
    tile.add(plate);
    this.pickables.push(plate);

    const texture = createAbilityTexture(faces[faceIndex], ability, faceIndex);
    this.textures.add(texture);
    const decalMaterial = new MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.91,
      side: DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    this.materials.add(decalMaterial);
    const decal = new Mesh(decalGeometry, decalMaterial);
    decal.position.z = 0.0555;
    decal.userData.cubelet = cubelet;
    tile.add(decal);

    const glintMaterial = this.glintMaterials[faceIndex].clone();
    this.materials.add(glintMaterial);
    const glint = new Mesh(glintGeometry, glintMaterial);
    glint.position.set(0, 0, 0.068);
    tile.add(glint);

    const sticker: Sticker = {
      cubelet,
      sourceFace: faceIndex,
      ability,
      localNormal: normal.clone(),
      localPoint: normal.clone().multiplyScalar(0.54),
      tile,
      plate,
      glint,
      glintMaterial,
      phase: this.stickers.length * 1.73,
      speed: 0.22 + stableRandom(this.stickers.length * 13 + faceIndex) * 0.12,
      texture,
    };
    cubelet.stickers.push(sticker);
    this.stickers.push(sticker);
  }

  private createConnectionLines() {
    for (let face = 0; face < faces.length; face += 1) {
      const geometry = new BufferGeometry();
      const positions = new Float32Array(12 * 2 * 3);
      const colors = new Float32Array(12 * 2 * 3);
      geometry.setAttribute("position", new BufferAttribute(positions, 3));
      geometry.setAttribute("color", new BufferAttribute(colors, 3));
      geometry.setDrawRange(0, 0);

      const material = new LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
        toneMapped: false,
      });
      const connections = new LineSegments(geometry, material);
      connections.frustumCulled = false;
      this.cubeRoot.add(connections);
      this.faceConnections.push(connections);
      this.geometries.add(geometry);
      this.materials.add(material);
    }
  }

  private updateComposition() {
    const counts = faces.map(() => Array<number>(faces.length).fill(0));
    for (const slots of this.faceCells) slots.fill(null);

    this.cubeRoot.updateMatrixWorld(true);
    for (const cubelet of this.cubelets) {
      for (const sticker of cubelet.stickers) {
        this.tmpNormal.copy(sticker.localNormal).applyQuaternion(cubelet.orientation).normalize();
        const faceIndex = faceForNormal(this.tmpNormal);
        const definition = faceDirections[faceIndex];
        const row = Math.round(1 - dotArray(cubelet.grid, definition.v));
        const column = Math.round(1 + dotArray(cubelet.grid, definition.u));
        if (row < 0 || row > 2 || column < 0 || column > 2) continue;
        this.faceCells[faceIndex][row * 3 + column] = sticker;
        counts[faceIndex][sticker.sourceFace] += 1;
      }
    }

    const compositions: FaceComposition[] = [];
    let perfectFaces = 0;
    for (let faceIndex = 0; faceIndex < faces.length; faceIndex += 1) {
      const cells = this.faceCells[faceIndex];
      let dominant = faceIndex;
      for (let source = 0; source < faces.length; source += 1) {
        if (counts[faceIndex][source] > counts[faceIndex][dominant]) dominant = source;
      }
      let secondary = dominant;
      let secondaryCount = 0;
      for (let source = 0; source < faces.length; source += 1) {
        if (source === dominant || counts[faceIndex][source] <= secondaryCount) continue;
        secondary = source;
        secondaryCount = counts[faceIndex][source];
      }
      const diversity = counts[faceIndex].filter((count) => count > 0).length;
      const sameEdges = { value: 0 };
      const hybridEdges = { value: 0 };
      this.rebuildConnections(faceIndex, cells, sameEdges, hybridEdges);

      const ownCount = counts[faceIndex][faceIndex];
      const perfect = ownCount === 9;
      if (perfect) perfectFaces += 1;
      compositions.push({
        homeShare: ownCount / 9,
        dominant,
        secondary,
        secondaryShare: secondaryCount / 9,
        diversity,
        sameEdges: sameEdges.value,
        hybridEdges: hybridEdges.value,
        perfect,
      });
    }

    this.worldGarden.setCompositions(compositions);
    this.callbacks.onFaceCount(perfectFaces);
  }

  private rebuildConnections(
    faceIndex: number,
    cells: Array<Sticker | null>,
    sameEdges: { value: number },
    hybridEdges: { value: number },
  ) {
    const connection = this.faceConnections[faceIndex];
    const geometry = connection.geometry as BufferGeometry;
    const positionAttribute = geometry.getAttribute("position") as BufferAttribute;
    const colorAttribute = geometry.getAttribute("color") as BufferAttribute;
    let vertexCount = 0;
    const faceNormal = faceDirections[faceIndex].normal;
    this.tmpFaceNormal.set(faceNormal[0], faceNormal[1], faceNormal[2]);

    const link = (first: Sticker | null, second: Sticker | null) => {
      if (!first || !second) return;
      const sameFamily = first.sourceFace === second.sourceFace;
      const firstDomain = first.ability.domain;
      const secondDomain = second.ability.domain;
      const pairKey = [firstDomain, secondDomain].sort().join("|");
      const hybrid = !sameFamily && SYNERGY.has(pairKey);
      if (!sameFamily && !hybrid) return;

      if (sameFamily) sameEdges.value += 1;
      else hybridEdges.value += 1;

      first.plate.getWorldPosition(this.tmpPoint);
      second.plate.getWorldPosition(this.tmpOtherPoint);
      this.cubeRoot.worldToLocal(this.tmpPoint);
      this.cubeRoot.worldToLocal(this.tmpOtherPoint);
      this.tmpDelta.subVectors(this.tmpOtherPoint, this.tmpPoint).normalize();
      this.tmpStart
        .copy(this.tmpPoint)
        .addScaledVector(this.tmpDelta, 0.425)
        .addScaledVector(this.tmpFaceNormal, 0.01);
      this.tmpEnd
        .copy(this.tmpOtherPoint)
        .addScaledVector(this.tmpDelta, -0.425)
        .addScaledVector(this.tmpFaceNormal, 0.01);

      if (sameFamily) {
        this.tmpColorMix.set(faces[first.sourceFace].palette.accent).multiplyScalar(0.76);
      } else {
        this.tmpColorA.set(faces[first.sourceFace].palette.accent);
        this.tmpColorB.set(faces[second.sourceFace].palette.accent);
        this.tmpColorMix.copy(this.tmpColorA).lerp(this.tmpColorB, 0.5).lerp(this.synergyColor, 0.18);
      }

      positionAttribute.setXYZ(vertexCount, this.tmpStart.x, this.tmpStart.y, this.tmpStart.z);
      colorAttribute.setXYZ(vertexCount, this.tmpColorMix.r, this.tmpColorMix.g, this.tmpColorMix.b);
      vertexCount += 1;
      positionAttribute.setXYZ(vertexCount, this.tmpEnd.x, this.tmpEnd.y, this.tmpEnd.z);
      colorAttribute.setXYZ(vertexCount, this.tmpColorMix.r, this.tmpColorMix.g, this.tmpColorMix.b);
      vertexCount += 1;
    };

    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        const current = cells[row * 3 + column];
        if (column < 2) link(current, cells[row * 3 + column + 1]);
        if (row < 2) link(current, cells[(row + 1) * 3 + column]);
      }
    }

    positionAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;
    geometry.setDrawRange(0, vertexCount);
    (connection.material as LineBasicMaterial).opacity = 0.22 + vertexCount / 96 * 0.17;
  }

  private animateStickers(time: number) {
    for (const sticker of this.stickers) {
      const phase = time * sticker.speed + sticker.phase;
      const radius = 0.255 + (sticker.sourceFace % 3) * 0.012;
      sticker.glint.position.x = Math.cos(phase) * radius;
      sticker.glint.position.y = Math.sin(phase * (0.78 + (sticker.sourceFace % 2) * 0.13)) * radius;
      sticker.glintMaterial.opacity = 0.29 + (0.5 + 0.5 * Math.sin(phase * 1.6)) * 0.25;
      sticker.tile.rotation.z = Math.sin(phase * 0.3) * 0.008;
    }
  }

  private resize = () => {
    if (this.disposed) return;
    const width = Math.max(1, this.canvas.clientWidth || window.innerWidth);
    const height = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_RENDER_RATIO));
    this.renderer.setSize(width, height, false);
    if (!this.gesture && !this.hasUserInteracted) {
      this.orbitRadius = aspect < 0.68 ? 13.3 : aspect < 0.9 ? 11.6 : 10.1;
    }
    this.applyOrbitCamera();
  };

  private applyOrbitCamera() {
    this.camera.position.setFromSphericalCoords(this.orbitRadius, this.orbitPhi, this.orbitTheta);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateMatrixWorld(true);
  }

  private attachEvents() {
    this.canvas.addEventListener("pointerdown", this.handlePointerDown);
    this.canvas.addEventListener("pointermove", this.handlePointerMove);
    this.canvas.addEventListener("pointerup", this.handlePointerUp);
    this.canvas.addEventListener("pointercancel", this.handlePointerCancel);
    this.canvas.addEventListener("wheel", this.handleWheel, { passive: false });
    window.addEventListener("resize", this.resize);
    document.addEventListener("visibilitychange", this.handleVisibility);
  }

  private detachEvents() {
    this.canvas.removeEventListener("pointerdown", this.handlePointerDown);
    this.canvas.removeEventListener("pointermove", this.handlePointerMove);
    this.canvas.removeEventListener("pointerup", this.handlePointerUp);
    this.canvas.removeEventListener("pointercancel", this.handlePointerCancel);
    this.canvas.removeEventListener("wheel", this.handleWheel);
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.handleVisibility);
  }

  private readonly handleVisibility = () => {
    this.lastFrame = 0;
  };

  private readonly handleWheel = (event: WheelEvent) => {
    event.preventDefault();
    this.interruptAutomation();
    this.hasUserInteracted = true;
    this.lastUserInput = performance.now();
    this.orbitRadius = Math.min(22, Math.max(5.9, this.orbitRadius * Math.exp(event.deltaY * 0.0011)));
    this.applyOrbitCamera();
  };

  private readonly handlePointerDown = (event: PointerEvent) => {
    if (this.disposed || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    this.pointerPositions.set(event.pointerId, new Vector2(event.clientX, event.clientY));
    this.hasUserInteracted = true;
    this.lastUserInput = performance.now();
    this.interruptAutomation();
    try {
      this.canvas.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture can fail when a touch has already been cancelled by the browser.
    }

    if (this.pointerPositions.size >= 2) {
      this.finishManualGesture();
      const points = [...this.pointerPositions.values()];
      this.gesture = {
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        mode: "pinch",
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        cubelet: null,
        hitNormal: new Vector3(0, 0, 1),
        swipeX: 0,
        swipeY: 0,
        axisSign: 1,
        move: null,
        pinchDistance: distanceBetween(points[0], points[1]),
        pinchRadius: this.orbitRadius,
      };
      return;
    }

    const hit = this.pick(event.clientX, event.clientY);
    const cubelet = (hit?.object.userData.cubelet as Cubelet | undefined) ?? null;
    const normal = new Vector3(0, 0, 1);
    if (hit?.face) {
      normal.copy(hit.face.normal).applyMatrix3(new Matrix3().getNormalMatrix(hit.object.matrixWorld)).normalize();
      const faceAxis = axisIndex(normal);
      const faceSign = Math.sign(normal.getComponent(faceAxis)) || 1;
      normal.set(0, 0, 0).setComponent(faceAxis, faceSign);
    }

    this.gesture = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      mode: "candidate",
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      cubelet,
      hitNormal: normal,
      swipeX: 0,
      swipeY: 0,
      axisSign: 1,
      move: null,
      pinchDistance: 0,
      pinchRadius: this.orbitRadius,
    };
  };

  private readonly handlePointerMove = (event: PointerEvent) => {
    const position = this.pointerPositions.get(event.pointerId);
    if (position) position.set(event.clientX, event.clientY);
    const gesture = this.gesture;
    if (!gesture) return;
    event.preventDefault();

    if (gesture.mode === "pinch" && this.pointerPositions.size >= 2) {
      const points = [...this.pointerPositions.values()];
      const currentDistance = distanceBetween(points[0], points[1]);
      if (gesture.pinchDistance > 0) {
        this.orbitRadius = Math.min(22, Math.max(5.9, gesture.pinchRadius * gesture.pinchDistance / Math.max(12, currentDistance)));
        this.applyOrbitCamera();
      }
      gesture.lastX = event.clientX;
      gesture.lastY = event.clientY;
      this.lastUserInput = performance.now();
      return;
    }
    if (event.pointerId !== gesture.pointerId) return;

    const deltaX = event.clientX - gesture.startX;
    const deltaY = event.clientY - gesture.startY;
    const stepX = event.clientX - gesture.lastX;
    const stepY = event.clientY - gesture.lastY;

    if (gesture.mode === "candidate") {
      const threshold = gesture.pointerType === "touch" ? 8 : 5;
      if (Math.hypot(deltaX, deltaY) < threshold) return;
      if (!gesture.cubelet || !this.beginManualSlice(gesture, deltaX, deltaY)) {
        gesture.mode = "orbit";
      }
    }

    if (gesture.mode === "orbit") {
      this.orbitTheta -= stepX * 0.0053;
      this.orbitPhi = Math.min(Math.PI - 0.17, Math.max(0.17, this.orbitPhi - stepY * 0.0053));
      this.applyOrbitCamera();
      this.lastUserInput = performance.now();
    } else if (gesture.mode === "slice" && this.activeTurn) {
      const projected = deltaX * gesture.swipeX + deltaY * gesture.swipeY;
      const tilePixels = Math.min(82, Math.max(48, this.canvas.clientHeight * 0.075));
      const angle = gesture.axisSign * projected * HALF_TURN / tilePixels;
      this.activeTurn.angle = Math.max(-HALF_TURN * 1.16, Math.min(HALF_TURN * 1.16, angle));
      this.applyTurnAngle(this.activeTurn, this.activeTurn.angle);
      this.lastUserInput = performance.now();
    }

    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
  };

  private readonly handlePointerUp = (event: PointerEvent) => {
    this.pointerPositions.delete(event.pointerId);
    try {
      if (this.canvas.hasPointerCapture(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
    } catch {
      // A lost pointer capture is already equivalent to a completed gesture.
    }

    if (!this.gesture) return;
    if (this.gesture.mode === "pinch") {
      this.gesture = null;
      return;
    }
    if (event.pointerId !== this.gesture.pointerId) return;
    if (this.gesture.mode === "slice") this.finishManualGesture();
    this.gesture = null;
  };

  private readonly handlePointerCancel = (event: PointerEvent) => {
    this.pointerPositions.delete(event.pointerId);
    if (this.gesture?.pointerId === event.pointerId && this.gesture.mode === "slice") {
      this.finishManualGesture();
    }
    this.gesture = null;
  };

  private pick(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.set(
      ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
    );
    this.scene.updateMatrixWorld(true);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    return this.raycaster.intersectObjects(this.pickables, false)[0];
  };

  private beginManualSlice(gesture: PointerGesture, deltaX: number, deltaY: number) {
    this.camera.updateMatrixWorld(true);
    this.tmpRight.setFromMatrixColumn(this.camera.matrixWorld, 0).normalize();
    this.tmpUp.setFromMatrixColumn(this.camera.matrixWorld, 1).normalize();
    this.tmpSwipe.copy(this.tmpRight).multiplyScalar(deltaX).addScaledVector(this.tmpUp, -deltaY);
    this.tmpSwipe.addScaledVector(gesture.hitNormal, -this.tmpSwipe.dot(gesture.hitNormal));
    if (this.tmpSwipe.lengthSq() < 0.0001) return false;
    this.tmpSwipe.normalize();

    this.tmpAxis.crossVectors(gesture.hitNormal, this.tmpSwipe).normalize();
    const axis = axisIndex(this.tmpAxis);
    const component = this.tmpAxis.getComponent(axis);
    if (Math.abs(component) < 0.35) return false;
    const sign = component < 0 ? -1 : 1;
    const move: TurnMove = {
      axis,
      layer: Math.round(gesture.cubelet!.grid.getComponent(axis)),
      turns: sign,
    };
    const magnitude = Math.hypot(deltaX, deltaY);
    gesture.swipeX = deltaX / magnitude;
    gesture.swipeY = deltaY / magnitude;
    gesture.axisSign = sign;
    gesture.move = move;
    gesture.mode = "slice";
    this.beginTurn(move, "drag", "push", 0.2);
    if (this.activeTurn) this.activeTurn.phase = "drag";
    return true;
  }

  private finishManualGesture() {
    const active = this.activeTurn;
    if (!active || active.phase !== "drag") return;
    const threshold = 0.36;
    const target = Math.abs(active.angle) < threshold ? 0 : Math.sign(active.angle) * HALF_TURN;
    active.phase = "settle";
    active.startAngle = active.angle;
    active.targetAngle = target;
    active.elapsed = 0;
    active.duration = 0.18;
    active.history = target === 0 ? "none" : "push";
    active.move.turns = target === 0 ? 0 : Math.sign(target);
    this.applyTurnAngle(active, active.angle);
  }

  private beginTurn(
    move: TurnMove,
    phase: TurnPhase,
    history: HistoryEffect,
    duration: number,
    queueMode: QueueMode = null,
  ) {
    if (this.activeTurn || move.turns === 0) return;
    const group = new Group();
    const selected = this.cubelets.filter((cubelet) => Math.round(cubelet.grid.getComponent(move.axis)) === move.layer);
    if (selected.length !== 9) return;

    this.cubeRoot.add(group);
    for (const cubelet of selected) {
      this.cubeRoot.remove(cubelet.group);
      group.add(cubelet.group);
    }
    for (const connection of this.faceConnections) connection.visible = false;

    this.activeTurn = {
      move: { ...move },
      cubelets: selected,
      group,
      phase,
      history,
      queueMode,
      angle: 0,
      startAngle: 0,
      targetAngle: move.turns * HALF_TURN,
      elapsed: 0,
      duration,
    };
  }

  private updateTurn(delta: number) {
    const active = this.activeTurn;
    if (!active || active.phase === "drag") return;

    active.elapsed += delta;
    const progress = Math.min(active.elapsed / Math.max(0.001, active.duration), 1);
    const eased = easeInOut(progress);
    active.angle = active.startAngle + (active.targetAngle - active.startAngle) * eased;
    this.applyTurnAngle(active, active.angle);

    if (progress >= 1) this.completeTurn(active.targetAngle !== 0);
  }

  private applyTurnAngle(active: ActiveTurn, angle: number) {
    active.group.rotation.set(0, 0, 0);
    if (active.move.axis === 0) active.group.rotation.x = angle;
    else if (active.move.axis === 1) active.group.rotation.y = angle;
    else active.group.rotation.z = angle;
  }

  private completeTurn(apply: boolean) {
    const active = this.activeTurn;
    if (!active) return;

    this.applyTurnAngle(active, apply ? active.targetAngle : 0);
    this.cubeRoot.updateMatrixWorld(true);
    for (const cubelet of active.cubelets) {
      this.cubeRoot.attach(cubelet.group);
      if (apply) {
        const direction = Math.sign(active.move.turns);
        for (let step = 0; step < Math.abs(active.move.turns); step += 1) {
          rotateGrid(cubelet.grid, active.move.axis, direction);
        }
        this.temporaryQuaternion.setFromAxisAngle(axisVector(active.move.axis), active.targetAngle);
        cubelet.orientation.premultiply(this.temporaryQuaternion).normalize();
        this.snapOrientation(cubelet.orientation);
      }

      cubelet.group.position.set(cubelet.grid.x * SPACE, cubelet.grid.y * SPACE, cubelet.grid.z * SPACE);
      cubelet.group.quaternion.copy(cubelet.orientation);
    }
    this.cubeRoot.remove(active.group);
    this.activeTurn = null;
    for (const connection of this.faceConnections) connection.visible = true;

    if (apply && active.history === "push") this.pushUndo(active.move);
    else if (apply && active.history === "pop") this.consumeUndo(active.move);
    if (apply && active.queueMode === "demo-scramble") this.demoUndo.push(inverse(active.move));

    if (apply) {
      this.updateComposition();
      if (this.solvedFaceCount === 6) this.undoStack.length = 0;
    }
  }

  private snapOrientation(orientation: Quaternion) {
    const euler = new Euler().setFromQuaternion(orientation, "XYZ");
    euler.set(
      Math.round(euler.x / HALF_TURN) * HALF_TURN,
      Math.round(euler.y / HALF_TURN) * HALF_TURN,
      Math.round(euler.z / HALF_TURN) * HALF_TURN,
      "XYZ",
    );
    orientation.setFromEuler(euler).normalize();
  }

  private pushUndo(move: TurnMove) {
    const undo = inverse(move);
    const last = this.undoStack[this.undoStack.length - 1];
    if (last && sameSlice(last, undo)) {
      const combined = normalizeTurns(last.turns + undo.turns);
      if (combined === 0) this.undoStack.pop();
      else last.turns = combined;
    } else {
      this.undoStack.push(undo);
    }

    if (this.undoStack.length > MAX_HISTORY) this.undoStack.splice(0, this.undoStack.length - MAX_HISTORY);
  }

  private consumeUndo(move: TurnMove) {
    const last = this.undoStack[this.undoStack.length - 1];
    if (!last || !sameSlice(last, move)) return;
    const remaining = normalizeTurns(last.turns - move.turns);
    if (remaining === 0) this.undoStack.pop();
    else last.turns = remaining;
  }

  private interruptAutomation() {
    if (this.activeTurn?.phase === "drag") this.finishManualGesture();
    if (this.activeTurn) this.completeTurn(this.activeTurn.targetAngle !== 0);
    this.queue.length = 0;
    this.queueMode = null;
    this.demoUndo.length = 0;
    this.setSolving(false);
  }

  private updateAutomation(now: number) {
    if (this.activeTurn) return;

    if (this.queueMode && this.queue.length > 0) {
      const move = this.queue.shift()!;
      const history: HistoryEffect = this.queueMode === "demo-scramble" ? "push" : "pop";
      const duration = this.queueMode === "solve" ? 0.72 : 0.58;
      this.beginTurn(move, "animated", history, duration, this.queueMode);
      return;
    }

    if (this.queueMode === "demo-scramble") {
      this.queue = this.demoUndo.map((move) => ({ ...move })).reverse();
      this.queueMode = "demo-return";
      return;
    }

    if (this.queueMode === "demo-return") {
      this.queueMode = null;
      this.demoUndo.length = 0;
      this.nextDemoAt = now + 17500;
      return;
    }

    if (this.queueMode === "solve") {
      this.queueMode = null;
      this.setSolving(false);
      return;
    }

    if (now - this.lastUserInput < 18000 || now < this.nextDemoAt) return;
    this.demoUndo.length = 0;
    this.queue = this.randomMoves(4 + Math.floor(stableRandom(Math.floor(now / 1000)) * 3));
    this.queueMode = "demo-scramble";
  }

  private randomMoves(count: number) {
    const moves: TurnMove[] = [];
    let previous: TurnMove | null = null;
    for (let index = 0; index < count; index += 1) {
      let move: TurnMove;
      let attempts = 0;
      do {
        const seed = Math.floor(this.elapsed * 1000) + index * 31 + attempts * 7 + moves.length * 13;
        move = {
          axis: Math.floor(stableRandom(seed + 1) * 3) as Axis,
          layer: Math.floor(stableRandom(seed + 2) * 3) - 1,
          turns: stableRandom(seed + 3) > 0.5 ? 1 : -1,
        };
        attempts += 1;
      } while (previous && sameSlice(previous, move) && attempts < 8);
      moves.push(move);
      previous = move;
    }
    return moves;
  }

  private setSolving(value: boolean) {
    if (this.solving === value) return;
    this.solving = value;
    this.callbacks.onSolveChange(value);
  }
}

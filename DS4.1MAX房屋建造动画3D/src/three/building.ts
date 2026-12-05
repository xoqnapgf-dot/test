import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Materials } from "./materials";

export type BuildingLayerName = "foundation" | "structure" | "envelope" | "roof" | "interior" | "furniture";

export interface BuildingLayer {
  name: BuildingLayerName;
  group: THREE.Group;
  explode: THREE.Vector3;
  buildStart: number;
  buildEnd: number;
}

export interface BuildingAssembly {
  root: THREE.Group;
  layers: BuildingLayer[];
  materials: THREE.Material[];
  anchors: Record<string, THREE.Object3D>;
  emissiveSurfaces: THREE.Mesh[];
  fixtures: THREE.Object3D[];
  bounds: THREE.Box3;
}

interface BoxOptions {
  bevel?: number;
  cast?: boolean;
  receive?: boolean;
  rotation?: [number, number, number];
  name?: string;
}

const boxGeometryCache = new Map<string, THREE.BufferGeometry>();

function standardBox(w: number, h: number, d: number, bevel = 0): THREE.BufferGeometry {
  const key = `${w.toFixed(3)}-${h.toFixed(3)}-${d.toFixed(3)}-${bevel.toFixed(3)}`;
  const cached = boxGeometryCache.get(key);
  if (cached) return cached;
  const geo = bevel > 0 ? new RoundedBoxGeometry(w, h, d, 3, bevel) : new THREE.BoxGeometry(w, h, d);
  boxGeometryCache.set(key, geo);
  return geo;
}

function addBox(
  parent: THREE.Object3D,
  material: THREE.Material,
  size: [number, number, number],
  position: [number, number, number],
  options: BoxOptions = {},
) {
  const geo = standardBox(size[0], size[1], size[2], options.bevel ?? 0);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(...position);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  mesh.castShadow = options.cast ?? true;
  mesh.receiveShadow = options.receive ?? true;
  mesh.name = options.name ?? "";
  parent.add(mesh);
  return mesh;
}

function addCylinder(
  parent: THREE.Object3D,
  material: THREE.Material,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position: [number, number, number],
  segments = 12,
  rotation?: [number, number, number],
) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function instanceBoxes(
  parent: THREE.Object3D,
  material: THREE.Material,
  size: [number, number, number],
  transforms: Array<{ pos: [number, number, number]; rot?: [number, number, number]; scale?: [number, number, number] }>,
  cast = true,
) {
  const geo = standardBox(size[0], size[1], size[2], 0);
  const mesh = new THREE.InstancedMesh(geo, material, transforms.length);
  const dummy = new THREE.Object3D();
  transforms.forEach((item, index) => {
    dummy.position.set(...item.pos);
    dummy.rotation.set(...(item.rot ?? [0, 0, 0]));
    dummy.scale.set(...(item.scale ?? [1, 1, 1]));
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addGlowStrip(
  parent: THREE.Object3D,
  material: THREE.Material,
  width: number,
  depth: number,
  position: [number, number, number],
  rotationY = 0,
) {
  const strip = addBox(parent, material, [width, 0.045, depth], position, { bevel: 0.012, cast: false, receive: false });
  strip.rotation.y = rotationY;
  strip.castShadow = false;
  return strip;
}

export function createBuilding(materials: Materials): BuildingAssembly {
  const root = new THREE.Group();
  root.name = "Tideline Pavilion";
  const anchors: Record<string, THREE.Object3D> = {};
  const layerMap = new Map<BuildingLayerName, THREE.Group>();
  const layerSpecs: Array<{ name: BuildingLayerName; explode: [number, number, number]; start: number; end: number }> = [
    { name: "foundation", explode: [0, -0.5, 0.4], start: 2, end: 9 },
    { name: "structure", explode: [0, 1.1, 0], start: 9, end: 22 },
    { name: "envelope", explode: [0, 2.5, -0.8], start: 22, end: 34 },
    { name: "roof", explode: [0, 5.1, 0], start: 31, end: 38 },
    { name: "interior", explode: [0, 0.3, -3.1], start: 33, end: 42 },
    { name: "furniture", explode: [0, 0.65, -3.8], start: 36, end: 44 },
  ];
  for (const spec of layerSpecs) {
    const group = new THREE.Group();
    group.name = spec.name;
    group.userData.explode = new THREE.Vector3(...spec.explode);
    root.add(group);
    layerMap.set(spec.name, group);
  }
  const foundation = layerMap.get("foundation")!;
  const structure = layerMap.get("structure")!;
  const envelope = layerMap.get("envelope")!;
  const roof = layerMap.get("roof")!;
  const interior = layerMap.get("interior")!;
  const furniture = layerMap.get("furniture")!;
  const M = materials;
  const emissiveSurfaces: THREE.Mesh[] = [];
  const fixtures: THREE.Object3D[] = [];

  // ── Podium, foundations, retaining edge ─────────────────────────────────
  const podium = addBox(foundation, M.concrete, [27.8, 0.9, 22.6], [0, 0.48, -0.3], { bevel: 0.08, name: "Podium" });
  anchors.podium = podium;
  addBox(foundation, M.wetConcrete, [28.6, 0.18, 23.4], [0, 0.09, -0.3], { bevel: 0.05 });
  addBox(foundation, M.concrete, [26.5, 0.38, 21.3], [0, 1.03, -0.3], { bevel: 0.045 });
  // Structural plinth and recessed shadow gap.
  addBox(foundation, M.blackMetal, [25.4, 0.12, 20.3], [0, 0.92, -0.2], { cast: false });
  addBox(foundation, M.stoneDark, [24.6, 0.07, 19.6], [0, 0.99, -0.15], { cast: false });
  addBox(foundation, M.travertine, [12.7, 0.3, 0.22], [0, 0.85, 10.65], { bevel: 0.025 });

  // Five broad, slim entry steps with shadow gaps, nosing and anti-slip grooves.
  for (let i = 0; i < 5; i++) {
    const y = 0.86 - i * 0.15;
    const z = 10.76 + i * 0.52;
    addBox(foundation, M.travertine, [17.8 - i * 0.12, 0.15, 0.58], [0, y, z], { bevel: 0.018 });
    addBox(foundation, M.blackMetal, [17.86 - i * 0.12, 0.018, 0.04], [0, y + 0.07, z + 0.24], { cast: false });
    for (let groove = 0; groove < 3; groove++) {
      addBox(foundation, M.stoneDark, [16.8 - i * 0.12, 0.006, 0.014], [0, y + 0.077, z + 0.04 + groove * 0.06], {
        cast: false,
        receive: false,
      });
    }
    addBox(foundation, M.wetConcrete, [0.45, 0.48, 0.62], [9.04, 0.62 - i * 0.15, z], { bevel: 0.03 });
    addBox(foundation, M.wetConcrete, [0.45, 0.48, 0.62], [-9.04, 0.62 - i * 0.15, z], { bevel: 0.03 });
  }
  // Accessible ramp and planted retaining edge on the east.
  const rampAngle = Math.atan(0.73 / 9.8);
  addBox(foundation, M.concrete, [2.65, 0.18, 10.35], [17.3, 0.47, 17.65], {
    bevel: 0.025,
    rotation: [-rampAngle, 0, 0],
  });
  for (let i = 0; i < 9; i++) {
    addBox(foundation, M.steel, [0.045, 0.92, 0.045], [16.02 + i * 0.045, 0.9, 12.8 + i * 1.12], { cast: false });
  }
  addBox(foundation, M.glass, [0.035, 0.82, 9.9], [16.06, 1.03, 17.48], { rotation: [-rampAngle, 0, 0], cast: false });
  addBox(foundation, M.steel, [0.075, 0.06, 10.2], [16.06, 1.47, 17.48], { rotation: [-rampAngle, 0, 0] });
  addBox(foundation, M.wetConcrete, [0.5, 0.5, 10.4], [18.72, 0.7, 17.5], { rotation: [-rampAngle, 0, 0], bevel: 0.03 });
  // Expansion joints and threshold details.
  for (const x of [-13.5, 0, 13.5]) {
    addBox(foundation, M.stoneDark, [0.045, 0.03, 22.2], [x, 0.95, -0.3], { cast: false });
  }
  addBox(foundation, M.blackMetal, [6.3, 0.04, 0.12], [0, 1.05, 10.42], { cast: false });

  // ── Primary frame: 6 m grid, beams, slabs and long span roof ─────────────
  const lowerY = 1.28;
  const upperSlabY = 6.23;
  const columnXs = [-10.4, -5.2, 0, 5.2, 10.4];
  const columnZs = [-7.4, -2.6, 2.2, 7.0];
  for (const x of columnXs) {
    for (const z of columnZs) {
      if (Math.abs(x) < 0.1 && z > 5) continue;
      addBox(structure, M.concrete, [0.5, 4.75, 0.5], [x, 3.66, z], { bevel: 0.038, name: "Concrete column" });
      addBox(structure, M.aluminum, [0.6, 0.05, 0.6], [x, 2.9, z], { cast: false });
    }
  }
  for (const x of [-10.4, -5.2, 0, 5.2, 10.4]) {
    addBox(structure, M.concrete, [0.42, 0.62, 20.2], [x, 6.0, -0.4], { bevel: 0.035, name: "Primary beam" });
  }
  for (const z of columnZs) {
    addBox(structure, M.concrete, [24.8, 0.56, 0.42], [0, 5.98, z], { bevel: 0.03, name: "Secondary beam" });
  }
  addBox(structure, M.concrete, [24.8, 0.44, 19.3], [0, upperSlabY, -0.25], { bevel: 0.04, name: "Upper floor slab" });
  addBox(structure, M.concrete, [24.3, 0.28, 18.9], [0, 1.29, -0.2], { bevel: 0.02 });
  addBox(structure, M.concrete, [0.48, 4.65, 0.48], [-1.3, 8.86, -1.2], { bevel: 0.032 });
  addBox(structure, M.concrete, [0.48, 4.65, 0.48], [3.8, 8.86, -1.2], { bevel: 0.032 });
  addBox(structure, M.concrete, [0.48, 4.65, 0.48], [3.8, 8.86, 3.8], { bevel: 0.032 });

  // Upper floor edges and shadow reveals.
  addBox(structure, M.blackMetal, [24.9, 0.08, 0.16], [0, upperSlabY - 0.26, 9.4], { cast: false });
  addBox(structure, M.blackMetal, [24.9, 0.08, 0.16], [0, upperSlabY - 0.26, -9.8], { cast: false });
  addBox(structure, M.stoneDark, [24.9, 0.08, 0.16], [0, upperSlabY - 0.26, -9.4], { cast: false });

  // Core with board-formed concrete and reveals.
  addBox(structure, M.concrete, [5.25, 9.92, 4.7], [-4.55, 6.35, -5.15], { bevel: 0.06, name: "Service core" });
  addBox(structure, M.woodDark, [2.6, 2.85, 0.12], [-4.55, 3.2, -2.76], { bevel: 0.025 });
  addBox(structure, M.brass, [0.035, 2.85, 0.06], [-3.2, 3.2, -2.67], { cast: false });
  addBox(structure, M.blackMetal, [5.3, 0.12, 0.16], [-4.55, 6.45, -2.75], { cast: false });

  // ── Envelope: curtain wall, fins, stone panels, clamps ───────────────────
  const frontZ = 7.38;
  const lowerGlassBase = lowerY + 0.05;
  const lowerGlassHeight = 4.62;
  addBox(envelope, M.blackMetal, [23.8, 0.18, 0.34], [0, lowerY + 0.02, frontZ], { bevel: 0.025 });
  const mullions: Array<{ pos: [number, number, number] }> = [];
  for (let x = -11.4; x <= 11.41; x += 2.28) {
    mullions.push({ pos: [x, lowerGlassBase + lowerGlassHeight / 2, frontZ + 0.03] });
    mullions.push({ pos: [x, lowerGlassBase + lowerGlassHeight / 2, frontZ - 0.12] });
  }
  instanceBoxes(envelope, M.aluminum, [0.105, lowerGlassHeight, 0.25], mullions);
  const transoms: Array<{ pos: [number, number, number] }> = [];
  for (const y of [lowerGlassBase + 1.48, lowerGlassBase + 3.0, lowerGlassBase + lowerGlassHeight]) {
    transoms.push({ pos: [0, y, frontZ + 0.03] });
    transoms.push({ pos: [0, y, frontZ - 0.12] });
  }
  instanceBoxes(envelope, M.aluminum, [22.95, 0.11, 0.22], transoms);
  // Double-skin panes: a barely separated inner pane creates a real reflection depth.
  for (let i = 0; i < 10; i++) {
    const x = -10.26 + i * 2.28;
    if (i === 4 || i === 5) continue;
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(2.23, lowerGlassHeight - 0.12), M.glass);
    glassPane.position.set(x, lowerGlassBase + lowerGlassHeight / 2, frontZ + 0.095);
    glassPane.renderOrder = 4;
    glassPane.castShadow = false;
    envelope.add(glassPane);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(2.23, lowerGlassHeight - 0.14), M.glassClear);
    inner.position.set(x, lowerGlassBase + lowerGlassHeight / 2, frontZ - 0.025);
    inner.renderOrder = 3;
    envelope.add(inner);
  }
  // Central portal with two open pivot doors.
  addBox(envelope, M.blackMetal, [4.85, 0.18, 0.55], [0, 6.02, frontZ + 0.03], { bevel: 0.025 });
  addBox(envelope, M.blackMetal, [0.18, 4.7, 0.55], [-2.4, 3.68, frontZ + 0.03]);
  addBox(envelope, M.blackMetal, [0.18, 4.7, 0.55], [2.4, 3.68, frontZ + 0.03]);
  for (const side of [-1, 1]) {
    const door = new THREE.Group();
    door.position.set(side * 2.3, 3.68, frontZ + 0.04);
    door.rotation.y = side * 0.82;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.32, 4.3, 0.035), M.glassClear);
    leaf.position.set(-side * 0.66, 0, 0);
    leaf.renderOrder = 5;
    leaf.castShadow = false;
    door.add(leaf);
    addBox(door, M.steel, [1.34, 0.055, 0.06], [-side * 0.66, 2.12, 0], { cast: false });
    addBox(door, M.steel, [1.34, 0.055, 0.06], [-side * 0.66, -2.12, 0], { cast: false });
    addBox(door, M.steel, [0.045, 4.3, 0.06], [-side * 1.3, 0, 0], { cast: false });
    addBox(door, M.steel, [0.045, 0.6, 0.055], [-side * 0.16, -0.35, 0.08], { cast: false });
    envelope.add(door);
  }
  // Stainless spider clamps at every second module.
  const clampTransforms: Array<{ pos: [number, number, number]; rot?: [number, number, number] }> = [];
  for (const x of [-6.84, -2.28, 2.28, 6.84]) {
    for (const y of [lowerGlassBase + 1.48, lowerGlassBase + 3.0]) {
      for (const r of [0, Math.PI / 2]) {
        clampTransforms.push({ pos: [x + Math.cos(r) * 0.14, y, frontZ + 0.13 + Math.sin(r) * 0.14], rot: [0, r, Math.PI / 2] });
      }
      clampTransforms.push({ pos: [x, y, frontZ + 0.17] });
    }
  }
  instanceBoxes(envelope, M.steel, [0.33, 0.05, 0.045], clampTransforms, false);
  instanceBoxes(envelope, M.brass, [0.07, 0.07, 0.05], clampTransforms.map((t) => ({ pos: t.pos })), false);

  // West glazed gallery and deep stone portal.
  for (const xSide of [-11.62, 11.62]) {
    addBox(envelope, M.travertine, [0.4, 5.0, 0.75], [xSide, 3.7, 3.65], { bevel: 0.03 });
    addBox(envelope, M.travertine, [0.4, 5.0, 0.75], [xSide, 3.7, -4.1], { bevel: 0.03 });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 4.5), M.glass);
    pane.rotation.y = Math.PI / 2;
    pane.position.set(xSide + (xSide > 0 ? -0.04 : 0.04), 3.7, -0.2);
    pane.renderOrder = 4;
    envelope.add(pane);
  }
  // Front timber fins: rhythm and shadow, with metal shoes and top rail.
  const finTransforms: Array<{ pos: [number, number, number] }> = [];
  for (let x = -11.15; x <= 11.16; x += 0.71) {
    if (x > 4.55 && x < 11.3) continue;
    finTransforms.push({ pos: [x, 9.2, 5.84] });
  }
  instanceBoxes(envelope, M.wood, [0.155, 3.92, 0.82], finTransforms);
  for (const x of [-11.15, 11.15]) {
    addBox(envelope, M.aluminum, [0.26, 0.13, 7.25], [x, 11.16, 2.1], { bevel: 0.02 });
  }
  addBox(envelope, M.travertine, [16.5, 0.42, 0.6], [-3.1, 11.28, 5.72], { bevel: 0.035 });
  addBox(envelope, M.travertine, [16.4, 3.7, 0.62], [-3.1, 8.97, 5.5], { bevel: 0.04 });
  addBox(envelope, M.travertine, [15.95, 0.78, 0.72], [-3.1, 6.65, 5.5], { bevel: 0.035 });
  addBox(envelope, M.woodDark, [16.2, 0.56, 0.78], [-3.1, 7.22, 5.56], { bevel: 0.025 });
  // Integrated upper strip window, deep-set.
  addBox(envelope, M.darkVoid, [15.7, 2.28, 0.2], [-3.1, 9.1, 5.85], { cast: false });
  addBox(envelope, M.glassSmoked, [15.55, 2.11, 0.055], [-3.1, 9.1, 5.96], { cast: false });
  for (let x = -10.7; x < 5; x += 2.7) {
    addBox(envelope, M.blackMetal, [0.07, 2.25, 0.16], [x, 9.1, 5.99], { cast: false });
  }
  // East terrace cut-out: exposed slab, slender posts and frameless glass.
  addBox(envelope, M.travertine, [6.95, 0.16, 8.8], [8.2, 6.34, 1.55], { bevel: 0.02 });
  addBox(envelope, M.concrete, [0.34, 4.7, 0.34], [10.8, 8.7, -2.85], { bevel: 0.02 });
  addBox(envelope, M.concrete, [0.34, 4.7, 0.34], [10.8, 8.7, 4.75], { bevel: 0.02 });
  for (let z = -2.7; z < 5.5; z += 1.35) {
    addBox(envelope, M.glassClear, [0.035, 1.08, 1.23], [12.35, 6.95, z], { cast: false });
    addBox(envelope, M.steel, [0.08, 0.055, 1.28], [12.35, 7.49, z], { cast: false });
  }
  // Rear perforated corten screen and vertical stone fins.
  addBox(envelope, M.corten, [18.8, 4.2, 0.18], [0.2, 8.8, -8.32], { bevel: 0.015 });
  for (let x = -8.9; x < 9.4; x += 0.44) {
    addBox(envelope, M.blackMetal, [0.12, 3.72, 0.26], [x, 8.8, -8.42], { cast: false });
  }
  for (let x = -11.1; x <= -5.5; x += 0.62) {
    addBox(envelope, M.travertine, [0.12, 4.45, 0.38], [x, 8.8, -8.5], { bevel: 0.012 });
  }
  // Service louvre, rainwater scuppers and brass entry plate.
  for (let y = 2.3; y < 5.8; y += 0.32) {
    addBox(envelope, M.aluminum, [0.08, 0.11, 3.1], [11.45, y, -6.4], { rotation: [0, 0, -0.22], cast: false });
  }
  for (const x of [-7.5, 3.2, 9.2]) {
    addCylinder(envelope, M.aluminum, 0.09, 0.1, 0.62, [x, 12.02, 10.9], 12);
    addCylinder(envelope, M.blackMetal, 0.12, 0.12, 0.08, [x, 12.28, 10.9], 12);
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 0.98), M.signage);
  sign.position.set(6.8, 3.0, frontZ + 0.18);
  envelope.add(sign);

  // ── Roof: floating concrete plane, timber soffit, skylight grid ──────────
  const topRoofY = 11.73;
  addBox(roof, M.concrete, [24.9, 0.64, 15.6], [0, topRoofY, 0.55], { bevel: 0.055, name: "Floating roof" });
  addBox(roof, M.concrete, [3.6, 0.64, 5.0], [2.2, topRoofY, 9.2], { bevel: 0.045 });
  addBox(roof, M.concrete, [9.65, 0.64, 6.1], [-10.35, topRoofY, 9.55], { bevel: 0.045 });
  addBox(roof, M.concrete, [11.45, 0.64, 6.1], [6.9, topRoofY, 9.55], { bevel: 0.045 });
  addBox(roof, M.concrete, [24.9, 0.64, 5.5], [0, topRoofY, 12.9], { bevel: 0.055 });
  addBox(roof, M.aluminum, [25.3, 0.16, 5.75], [0, 11.41, 12.9], { bevel: 0.018 });
  addBox(roof, M.aluminum, [25.05, 0.2, 0.18], [0, 11.96, 15.73], { bevel: 0.018 });
  addBox(roof, M.blackMetal, [24.98, 0.075, 0.06], [0, 11.93, 15.83], { cast: false });
  // Deep fascia / shadow reveal.
  addBox(roof, M.concreteLight, [25.0, 0.34, 0.2], [0, 11.58, 15.7], { bevel: 0.02 });
  // Timber soffit ribs across the cantilever.
  const soffitRibs: Array<{ pos: [number, number, number] }> = [];
  for (let x = -12.1; x <= 12.2; x += 0.48) {
    soffitRibs.push({ pos: [x, 11.34, 9.6] });
    soffitRibs.push({ pos: [x, 11.34, 12.85] });
  }
  instanceBoxes(roof, M.wood, [0.12, 0.16, 2.95], soffitRibs);
  addBox(roof, M.wood, [24.6, 0.035, 5.92], [0, 11.275, 11.25], { cast: false });
  for (const z of [8.25, 10.0, 12.0, 14.1]) {
    addBox(roof, M.blackMetal, [24.7, 0.035, 0.1], [0, 11.265, z], { cast: false });
  }
  // Skylight opening and engineered glazing grid.
  addBox(roof, M.blackMetal, [5.02, 0.12, 7.4], [2.55, 11.47, -0.1], { cast: false });
  for (let x = 0.25; x <= 5.0; x += 0.95) {
    addBox(roof, M.aluminum, [0.09, 0.22, 7.15], [x, 11.87, -0.15], { bevel: 0.01 });
  }
  for (let z = -3.73; z <= 3.4; z += 1.18) {
    addBox(roof, M.aluminum, [4.88, 0.2, 0.09], [2.55, 11.87, z], { bevel: 0.01 });
  }
  addBox(roof, M.glassClear, [4.72, 0.03, 7.0], [2.55, 11.94, -0.15], { cast: false });
  // Roof planters, service vent and standing-seam top.
  addBox(roof, M.stoneDark, [17.5, 0.06, 12.2], [-3.5, 12.08, 0.35], { cast: false, receive: true });
  for (let x = -11.8; x < 5; x += 0.62) {
    addBox(roof, M.aluminum, [0.025, 0.035, 11.8], [x, 12.13, 0.3], { cast: false });
  }
  addBox(roof, M.corten, [3.1, 0.75, 1.4], [8.4, 12.45, 1.0], { bevel: 0.03 });
  for (let x = 7.2; x < 9.9; x += 0.25) {
    addBox(roof, M.blackMetal, [0.06, 0.55, 1.32], [x, 12.45, 1.0], { cast: false });
  }
  addBox(roof, M.stoneDark, [3.8, 0.5, 1.2], [-10.0, 12.32, 7.3], { bevel: 0.02 });
  for (let i = 0; i < 9; i++) {
    addCylinder(roof, M.grass, 0.16, 0.24, 0.7 + (i % 3) * 0.18, [-11.55 + i * 0.4, 12.78, 7.3], 5);
  }
  // Slender outer colonnade: paired vertical stainless posts tied to the roof edge.
  for (const x of [-11.2, 11.2]) {
    for (const offset of [-0.28, 0.28]) {
      addCylinder(roof, M.steel, 0.04, 0.055, 10.42, [x + offset, 6.12, 13.95], 12);
      addCylinder(roof, M.brass, 0.105, 0.105, 0.05, [x + offset, 11.34, 13.95], 14);
    }
    addBox(roof, M.steel, [0.78, 0.12, 0.34], [x, 0.98, 13.95], { bevel: 0.018 });
    addBox(roof, M.steel, [0.13, 0.18, 0.13], [x, 11.2, 13.95], { bevel: 0.012 });
  }
  // Slender steel tie rods behind the columns; they keep the cantilever legible.
  for (const x of [-11.2, 11.2]) {
    const a = new THREE.Vector3(x, 10.2, 13.6);
    const b = new THREE.Vector3(x * 0.72, 11.5, 9.5);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const dir = b.clone().sub(a);
    const rod = addCylinder(roof, M.brass, 0.022, 0.022, dir.length(), [mid.x, mid.y, mid.z], 8);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  }

  // Security/working lights integrated in the deep fascia.
  for (const x of [-8.4, -3.6, 1.2, 6.0, 10.2]) {
    const housing = addBox(roof, M.blackMetal, [0.19, 0.16, 0.3], [x, 11.47, 15.79], { bevel: 0.02, cast: false });
    const lamp = addBox(roof, M.emissiveWarm, [0.13, 0.025, 0.19], [x, 11.4, 15.78], { bevel: 0.008, cast: false });
    emissiveSurfaces.push(lamp);
    fixtures.push(housing);
  }

  // ── Interior: real levels, stair, gallery, lighting coves, collection ─────
  addBox(interior, M.woodDark, [23.2, 0.06, 17.45], [0, 1.35, -0.25], { cast: false });
  addBox(interior, M.travertine, [23.3, 0.08, 0.55], [0, 1.35, 7.05], { cast: false });
  // Large woven rug and inset stone threshold.
  addBox(interior, M.fabric, [7.6, 0.025, 4.3], [4.4, 1.39, 1.95], { cast: false });
  addBox(interior, M.brass, [7.7, 0.012, 4.4], [4.4, 1.378, 1.95], { cast: false });
  // Mezzanine gallery around a double-height void.
  addBox(interior, M.concrete, [10.9, 0.44, 16.4], [-6.35, 5.93, -0.55], { bevel: 0.03 });
  addBox(interior, M.wood, [10.55, 0.045, 15.9], [-6.35, 6.17, -0.55], { cast: false });
  addBox(interior, M.blackMetal, [10.55, 0.12, 0.12], [-6.35, 5.95, 7.55], { cast: false });
  for (let z = -7.6; z < 7.1; z += 1.08) {
    addBox(interior, M.glassClear, [0.032, 1.02, 1.02], [-0.94, 6.75, z], { cast: false });
  }
  addBox(interior, M.steel, [0.06, 1.1, 0.06], [-0.94, 6.75, 7.5]);
  addBox(interior, M.steel, [0.06, 0.055, 15.1], [-0.94, 7.26, -0.1], { cast: false });
  // Ground-level gallery walls and openings.
  addBox(interior, M.white, [0.3, 4.55, 15.9], [-11.25, 3.64, -0.2], { bevel: 0.025 });
  addBox(interior, M.white, [18.4, 4.55, 0.32], [0.8, 3.64, -8.05], { bevel: 0.025 });
  // Textured plaster reveals on the double-height wall.
  for (let i = 0; i < 8; i++) {
    addBox(interior, M.travertine, [0.06, 4.0, 0.12], [-8.6 + i * 1.8, 3.55, -7.85], { cast: false });
  }
  // Main cantilevered stair: 24 treads, folded plate stringer, glass balustrade.
  const stair = new THREE.Group();
  stair.name = "24-step cantilever stair";
  const stairSteps = 24;
  const stairStartZ = 2.8;
  const stairEndZ = -4.7;
  const stairBottom = 1.41;
  const stairTop = 5.92;
  for (let i = 0; i < stairSteps; i++) {
    const p = i / (stairSteps - 1);
    const z = stairStartZ + (stairEndZ - stairStartZ) * p;
    const y = stairBottom + (stairTop - stairBottom) * p;
    addBox(stair, M.wood, [2.35, 0.085, 0.33], [1.95, y, z], { bevel: 0.012 });
    addBox(stair, M.steel, [2.38, 0.022, 0.025], [1.95, y + 0.052, z + 0.14], { cast: false });
    addBox(stair, M.blackMetal, [0.07, 0.17, 0.05], [0.77, y - 0.1, z], { cast: false });
  }
  const stringerAngle = Math.atan2(stairTop - stairBottom, Math.abs(stairEndZ - stairStartZ));
  addBox(stair, M.steel, [0.12, 0.45, 8.64], [0.7, 3.68, -0.95], { rotation: [-stringerAngle, 0, 0], bevel: 0.015 });
  addBox(stair, M.steel, [0.12, 0.45, 8.64], [3.2, 3.68, -0.95], { rotation: [-stringerAngle, 0, 0], bevel: 0.015 });
  const railSteps = 14;
  for (let i = 0; i < railSteps; i++) {
    const p = i / (railSteps - 1);
    const z = stairStartZ + (stairEndZ - stairStartZ) * p;
    const y = stairBottom + (stairTop - stairBottom) * p;
    addBox(stair, M.steel, [0.055, 1.04, 0.055], [0.68, y + 0.53, z], { cast: false });
  }
  addBox(stair, M.brass, [0.068, 0.066, 7.85], [0.68, 4.3, -0.95], { rotation: [-stringerAngle, 0, 0], cast: false });
  addBox(stair, M.glassClear, [0.032, 0.94, 8.05], [0.68, 4.12, -0.95], { rotation: [-stringerAngle, 0, 0], cast: false });
  // Landing and upper stair opening guard.
  addBox(stair, M.wood, [3.35, 0.1, 1.65], [2.1, 5.98, -5.6], { bevel: 0.015 });
  addBox(stair, M.steel, [3.35, 0.08, 0.08], [2.1, 6.98, -6.36], { cast: false });
  addBox(stair, M.glassClear, [3.4, 0.96, 0.035], [2.1, 6.52, -6.36], { cast: false });
  interior.add(stair);
  anchors.stair = stair;
  // Secondary escape stair, glimpsed behind the core.
  for (let i = 0; i < 16; i++) {
    addBox(interior, M.steel, [1.35, 0.07, 0.27], [8.2, 1.55 + i * 0.28, 6.1 - i * 0.33], { cast: false });
  }
  // Ceiling coves and pendants in the 4.8 m lobby.
  addBox(interior, M.concreteLight, [18.5, 0.18, 0.45], [1.4, 5.86, 6.85], { cast: false });
  addGlowStrip(interior, M.emissiveWarm, 17.6, 0.055, [1.4, 5.72, 6.58]);
  addGlowStrip(interior, M.emissiveWarm, 10.4, 0.055, [-6.3, 5.72, -7.85]);
  for (const x of [-7.8, -2.3, 3.2]) {
    addBox(interior, M.blackMetal, [0.06, 0.055, 13.7], [x, 5.75, -0.2], { cast: false });
    addGlowStrip(interior, M.emissiveSoft, 0.035, 13.2, [x, 5.69, -0.2]);
  }
  // Upper gallery cove lighting.
  addGlowStrip(interior, M.emissiveWarm, 16.4, 0.045, [-6.3, 11.02, -7.5]);
  addGlowStrip(interior, M.emissiveWarm, 0.045, 11.6, [-11.1, 11.02, -0.4]);
  // Suspended ring lights over the void: cable + brass shade + diffuser.
  for (const [x, z] of [
    [1.5, 2.3],
    [4.2, -0.8],
    [1.0, -3.0],
  ]) {
    addCylinder(interior, M.steel, 0.009, 0.009, 3.1, [x, 9.85, z], 6);
    addCylinder(interior, M.brass, 0.52, 0.7, 0.17, [x, 8.13, z], 28);
    addCylinder(interior, M.emissiveWarm, 0.45, 0.45, 0.012, [x, 8.03, z], 28);
  }
  // Gallery art and display walls.
  addBox(interior, M.art, [4.4, 2.35, 0.06], [-6.5, 3.3, -7.84], { cast: false });
  addBox(interior, M.blackMetal, [4.62, 2.52, 0.045], [-6.5, 3.3, -7.88], { cast: false });
  addBox(interior, M.art, [2.35, 3.25, 0.055], [-10.96, 8.65, 0.8], { rotation: [0, Math.PI / 2, 0], cast: false });
  addBox(interior, M.white, [3.6, 0.14, 0.1], [-9.8, 2.0, -4.2], { cast: false });
  for (let i = 0; i < 5; i++) {
    addBox(interior, M.white, [0.92, 0.92, 0.9], [-10.9 + i * 1.1, 1.88, -4.2], { bevel: 0.02 });
  }
  // Thresholds and tactile guidance.
  addBox(interior, M.brass, [4.65, 0.016, 0.11], [0, 1.365, 7.1], { cast: false });
  // Building services and interior signage.
  addBox(interior, M.paint, [1.0, 0.32, 2.7], [6.5, 5.74, -6.3], { bevel: 0.02, cast: false });

  // Furniture as its own exploded layer: reception, seating, plinths and shelving.
  addBox(furniture, M.travertine, [4.35, 0.92, 1.32], [-3.85, 1.93, 4.0], { bevel: 0.04, name: "Reception desk" });
  addBox(furniture, M.woodDark, [4.52, 0.09, 1.5], [-3.85, 2.41, 4.0], { bevel: 0.02 });
  addBox(furniture, M.brass, [4.3, 0.035, 0.04], [-3.85, 2.465, 4.74], { cast: false });
  addBox(furniture, M.blackMetal, [0.95, 0.045, 0.58], [-4.9, 2.53, 4.0], { bevel: 0.015 });
  addBox(furniture, M.blackMetal, [0.06, 0.58, 0.06], [-4.9, 1.87, 4.0], { cast: false });
  addBox(furniture, M.white, [0.52, 0.012, 0.34], [-4.9, 2.58, 4.0], { cast: false });
  // Lounge: low sofa, coffee table, armchairs, planter.
  const sofa = new THREE.Group();
  sofa.position.set(5.3, 1.4, 2.2);
  addBox(sofa, M.fabric, [3.7, 0.42, 1.18], [0, 0.36, 0], { bevel: 0.09 });
  addBox(sofa, M.fabric, [3.72, 0.7, 0.24], [0, 0.6, -0.49], { bevel: 0.08 });
  addBox(sofa, M.fabric, [0.25, 0.55, 1.18], [-1.78, 0.48, 0], { bevel: 0.07 });
  addBox(sofa, M.fabric, [0.25, 0.55, 1.18], [1.78, 0.48, 0], { bevel: 0.07 });
  addBox(sofa, M.blackMetal, [3.25, 0.1, 0.95], [0, 0.06, 0.03], { bevel: 0.02 });
  furniture.add(sofa);
  addBox(furniture, M.travertine, [1.95, 0.12, 0.95], [5.3, 1.67, 0.3], { bevel: 0.05 });
  addBox(furniture, M.blackMetal, [0.16, 0.38, 0.7], [4.8, 1.48, 0.3]);
  addBox(furniture, M.blackMetal, [0.16, 0.38, 0.7], [5.8, 1.48, 0.3]);
  addCylinder(furniture, M.blackMetal, 0.23, 0.3, 0.13, [5.8, 1.74, 0.3], 18);
  addCylinder(furniture, M.wood, 0.22, 0.22, 0.06, [5.8, 1.63, 0.3], 18);
  for (const [x, z, rot] of [
    [3.0, 3.7, 0.4],
    [7.6, 3.6, -0.3],
  ]) {
    const chair = new THREE.Group();
    chair.position.set(x, 1.4, z);
    chair.rotation.y = rot;
    addBox(chair, M.fabric, [0.84, 0.26, 0.82], [0, 0.42, 0], { bevel: 0.1 });
    addBox(chair, M.fabric, [0.84, 0.68, 0.18], [0, 0.7, -0.34], { bevel: 0.08 });
    addBox(chair, M.woodDark, [0.7, 0.06, 0.7], [0, 0.27, 0], { bevel: 0.02 });
    for (const dx of [-0.3, 0.3]) for (const dz of [-0.25, 0.25]) addBox(chair, M.blackMetal, [0.045, 0.31, 0.045], [dx, 0.12, dz]);
    furniture.add(chair);
  }
  // Museum plinths and a bronze sculpture.
  for (const [x, z, h] of [
    [-8.0, 1.8, 0.82],
    [-8.0, 0.4, 1.1],
    [-6.4, 1.1, 0.64],
  ]) {
    addBox(furniture, M.white, [0.85, h, 0.85], [x, 1.4 + h / 2, z], { bevel: 0.015 });
    addBox(furniture, M.travertine, [0.88, 0.035, 0.88], [x, 1.4 + h + 0.02, z], { cast: false });
  }
  const sculpture = new THREE.Mesh(new THREE.TorusKnotGeometry(0.4, 0.09, 120, 16, 2, 3), M.brass);
  sculpture.position.set(-8.0, 2.52, 0.4);
  sculpture.rotation.set(0.4, 0.7, 0.15);
  sculpture.castShadow = true;
  furniture.add(sculpture);
  // Shelving and reading table in the mezzanine.
  addBox(furniture, M.woodDark, [3.8, 0.12, 0.72], [-8.3, 7.18, -3.4], { bevel: 0.02 });
  addBox(furniture, M.woodDark, [3.8, 0.1, 0.1], [-8.3, 7.65, -3.4], { cast: false });
  for (let i = 0; i < 5; i++) {
    addBox(furniture, M.brass, [0.06, 0.45, 0.06], [-9.9 + i * 0.82, 7.4, -3.4], { cast: false });
  }
  addBox(furniture, M.paint, [2.5, 1.75, 0.05], [-3.1, 7.45, -7.72], { cast: false });
  for (let i = 0; i < 14; i++) {
    const color = i % 3 === 0 ? M.white : i % 3 === 1 ? M.travertine : M.corten;
    addBox(furniture, color, [0.055, 0.32 + (i % 4) * 0.04, 0.23], [-2.98 + (i % 7) * 0.22, 7.02 + Math.floor(i / 7) * 0.42, -7.67], {
      cast: false,
    });
  }
  // Terrace furniture and integrated planters.
  for (const [x, z] of [
    [7.9, 1.7],
    [10.1, 2.2],
  ]) {
    addBox(furniture, M.wood, [1.45, 0.1, 0.68], [x, 7.02, z], { bevel: 0.02 });
    for (const dx of [-0.58, 0.58]) for (const dz of [-0.22, 0.22]) addBox(furniture, M.steel, [0.04, 0.55, 0.04], [x + dx, 6.68, z + dz]);
  }
  addBox(furniture, M.corten, [2.85, 0.62, 0.9], [8.9, 6.72, 4.45], { bevel: 0.03 });
  for (let i = 0; i < 8; i++) {
    addCylinder(furniture, M.grass, 0.13, 0.2, 0.7 + (i % 3) * 0.18, [7.75 + i * 0.3, 7.35, 4.45], 5);
  }

  // Subtle protective reveal beneath roof to catch the low sun.
  addBox(roof, M.blackMetal, [24.7, 0.06, 0.23], [0, 11.43, 5.65], { cast: false });
  // Roof-edge linear fixtures visible from the water.
  for (const x of [-6.9, -2.3, 2.3, 6.9]) {
    const lamp = addGlowStrip(roof, M.emissiveSoft, 2.2, 0.035, [x, 11.42, 15.55]);
    emissiveSurfaces.push(lamp as unknown as THREE.Mesh);
  }

  anchors.roof = roof;
  anchors.facadeFin = finTransforms[2] ? new THREE.Object3D() : new THREE.Object3D();
  const finAnchor = new THREE.Object3D();
  finAnchor.position.set(-7.0, 9.3, 6.2);
  envelope.add(finAnchor);
  anchors.facadeFin = finAnchor;
  const glassAnchor = new THREE.Object3D();
  glassAnchor.position.set(6.8, 4.2, 7.6);
  envelope.add(glassAnchor);
  anchors.glass = glassAnchor;
  anchors.core = structure.children.find((child) => child.name === "Service core") ?? structure;

  const bounds = new THREE.Box3(new THREE.Vector3(-13.5, 0, -11), new THREE.Vector3(13.5, 12.5, 16.3));
  root.updateMatrixWorld(true);

  const layerObjects = layerSpecs.map((spec) => ({
    name: spec.name,
    group: layerMap.get(spec.name)!,
    explode: new THREE.Vector3(...spec.explode),
    buildStart: spec.start,
    buildEnd: spec.end,
  }));

  const materialsList: THREE.Material[] = [];
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!materialsList.includes(mat)) materialsList.push(mat);
      });
    }
  });

  return {
    root,
    layers: layerObjects,
    materials: materialsList,
    anchors,
    emissiveSurfaces,
    fixtures,
    bounds,
  };
}

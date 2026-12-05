import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { MaterialLibrary } from "./materials";

export const FLOOR_Y = 1.66;
export const ROOF: { wx: number; wz: number; eave: number; rise: number } = {
  wx: 49.6,
  wz: 30.4,
  eave: 11.15,
  rise: 2.25,
};

export function roofY(x: number, z: number) {
  const xr = THREE.MathUtils.clamp(x / (ROOF.wx / 2), -1, 1);
  const zr = THREE.MathUtils.clamp(z / (ROOF.wz / 2), -1, 1);
  return (
    ROOF.eave +
    ROOF.rise * (1 - Math.pow(Math.abs(xr), 1.7)) +
    0.28 * (1 - zr * zr) +
    0.32 * Math.pow(Math.abs(xr * zr), 1.5)
  );
}

type ExplodeItem = {
  object: THREE.Object3D;
  base: THREE.Vector3;
  dir: THREE.Vector3;
  distance: number;
};

export interface ArchitectureSystem {
  root: THREE.Group;
  site: THREE.Group;
  structure: THREE.Group;
  envelope: THREE.Group;
  interior: THREE.Group;
  roof: THREE.Group;
  explodeItems: ExplodeItem[];
  interiorLights: { light: THREE.PointLight; base: number }[];
  glowMaterials: THREE.MeshBasicMaterial[];
  /** materials created locally inside the builder — the engine must attach
   *  the growth/section clipping planes to these too, otherwise their meshes
   *  float unclipped while everything around them is cut away. */
  localClippables: THREE.Material[];
  shaft: THREE.Mesh;
  setExplode: (factor: number) => void;
  setInterior: (level: number) => void;
  setEnvelope: (k: number) => void;
  dispose: () => void;
}

function rboxGeo(w: number, h: number, d: number, r = 0.04, seg = 2) {
  const radius = Math.min(r, Math.min(w, h, d) * 0.45);
  return new RoundedBoxGeometry(w, h, d, seg, radius);
}

function scaleUV(geo: THREE.BufferGeometry, u: number, v: number) {
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute | undefined;
  if (!uv) return geo;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  }
  uv.needsUpdate = true;
  return geo;
}

function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  cast = true,
  receive = true,
) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

function box(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  tile = 3,
  bevel = 0.02,
  cast = true,
) {
  const geo = rboxGeo(w, h, d, bevel, 2);
  scaleUV(geo, Math.max(w, d) / tile, h / tile);
  const m = addMesh(parent, geo, mat, cast, true);
  m.position.set(x, y, z);
  return m;
}

function sanitizeNormalsLocal(g: THREE.BufferGeometry) {
  const n = g.getAttribute("normal") as THREE.BufferAttribute | undefined;
  if (!n) return g;
  for (let i = 0; i < n.count; i++) {
    const x = n.getX(i);
    const y = n.getY(i);
    const z = n.getZ(i);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || x * x + y * y + z * z < 1e-8) {
      n.setXYZ(i, 0, 1, 0);
    }
  }
  n.needsUpdate = true;
  return g;
}

function normalizeForMerge(geo: THREE.BufferGeometry) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!g.getAttribute("normal")) g.computeVertexNormals();
  if (!g.getAttribute("uv")) {
    const n = g.getAttribute("position").count;
    g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
  }
  const allowed = new Set(["position", "normal", "uv"]);
  Object.keys(g.attributes).forEach((key) => {
    if (!allowed.has(key)) g.deleteAttribute(key);
  });
  return sanitizeNormalsLocal(g);
}

function merged(parent: THREE.Object3D, geos: THREE.BufferGeometry[], mat: THREE.Material, cast = true) {
  if (!geos.length) return null;
  const normalized = geos.map(normalizeForMerge);
  let g: THREE.BufferGeometry | null = null;
  try {
    g = mergeGeometries(normalized, false);
  } catch {
    g = null;
  }
  if (!g) {
    // graceful fallback: keep every part instead of dropping the assembly
    const group = new THREE.Group();
    normalized.forEach((part) => addMesh(group, part, mat, cast, true));
    parent.add(group);
    return group;
  }
  return addMesh(parent, g, mat, cast, true);
}

/** Rectangular section member aligned from a to b. */
function member(
  geos: THREE.BufferGeometry[],
  a: THREE.Vector3,
  b: THREE.Vector3,
  width: number,
  height: number,
  up = new THREE.Vector3(0, 1, 0),
) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 1e-5) return;
  dir.normalize();
  const safeUp = Math.abs(dir.dot(up)) > 0.94 ? new THREE.Vector3(0, 0, 1) : up;
  const right = new THREE.Vector3().crossVectors(safeUp, dir).normalize();
  const realUp = new THREE.Vector3().crossVectors(dir, right).normalize();
  const geo = new THREE.BoxGeometry(width, height, len, 1, 1, 1);
  const m = new THREE.Matrix4().makeBasis(right, realUp, dir);
  m.setPosition(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5));
  geo.applyMatrix4(m);
  geos.push(geo);
}

function tubeGeos(
  geos: THREE.BufferGeometry[],
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  radial = 5,
) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 1e-5) return;
  const geo = new THREE.CylinderGeometry(radius, radius, len, radial, 1, false);
  geo.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  geo.applyQuaternion(q);
  geo.translate(a.x, a.y, a.z);
  geos.push(geo);
}

function beamShape(w: number, h: number) {
  const shape = new THREE.Shape();
  const flange = w * 0.52;
  const web = w * 0.1;
  shape.moveTo(-flange / 2, -h / 2);
  shape.lineTo(flange / 2, -h / 2);
  shape.lineTo(flange / 2, -h / 2 + 0.045);
  shape.lineTo(web / 2, -h / 2 + 0.045);
  shape.lineTo(web / 2, h / 2 - 0.045);
  shape.lineTo(flange / 2, h / 2 - 0.045);
  shape.lineTo(flange / 2, h / 2);
  shape.lineTo(-flange / 2, h / 2);
  shape.lineTo(-flange / 2, h / 2 - 0.045);
  shape.lineTo(-web / 2, h / 2 - 0.045);
  shape.lineTo(-web / 2, -h / 2 + 0.045);
  shape.lineTo(-flange / 2, -h / 2 + 0.045);
  shape.closePath();
  return shape;
}

function iBeam(
  geos: THREE.BufferGeometry[],
  a: THREE.Vector3,
  b: THREE.Vector3,
  w: number,
  h: number,
) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.ExtrudeGeometry(beamShape(w, h), { depth: len, bevelEnabled: false });
  geo.translate(0, 0, -len / 2);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize());
  geo.applyQuaternion(q);
  const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  geo.translate(mid.x, mid.y, mid.z);
  geos.push(geo);
}

function bench(parent: THREE.Object3D, x: number, z: number, rot: number, mats: MaterialLibrary) {
  const g = new THREE.Group();
  const seat = addMesh(g, rboxGeo(3.2, 0.14, 0.62, 0.05), mats.wood);
  seat.position.y = 0.46;
  scaleUV(seat.geometry as THREE.BufferGeometry, 2, 1);
  for (const sx of [-1.15, 1.15]) {
    const leg = addMesh(g, rboxGeo(0.08, 0.44, 0.5, 0.02), mats.blackMetal);
    leg.position.set(sx, 0.22, 0);
  }
  // slatted shadow gaps
  for (let i = 0; i < 4; i++) {
    const gap = addMesh(g, new THREE.BoxGeometry(3.1, 0.01, 0.012), mats.blackMetal, false, false);
    gap.position.set(0, 0.532, -0.24 + i * 0.16);
  }
  g.position.set(x, FLOOR_Y, z);
  g.rotation.y = rot;
  parent.add(g);
  return g;
}

function glassRail(
  parent: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  mats: MaterialLibrary,
  height = 1.05,
) {
  const glassGeos: THREE.BufferGeometry[] = [];
  const metal: THREE.BufferGeometry[] = [];
  const len = a.distanceTo(b);
  const dir = new THREE.Vector3().subVectors(b, a).normalize();
  const segs = Math.max(1, Math.round(len / 2.4));
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const p0 = a.clone().lerp(b, t0);
    const p1 = a.clone().lerp(b, t1);
    const mid = p0.clone().lerp(p1, 0.5);
    member(metal, p0.clone(), p0.clone().setY(p0.y + height), 0.055, 0.055);
    const g = new THREE.BoxGeometry(len / segs - 0.08, height - 0.24, 0.022);
    const angle = Math.atan2(dir.x, dir.z);
    g.rotateY(angle + Math.PI / 2);
    g.translate(mid.x, mid.y + height * 0.54, mid.z);
    glassGeos.push(g);
  }
  member(metal, a.clone().setY(a.y + height), b.clone().setY(b.y + height), 0.07, 0.07);
  merged(parent, glassGeos, mats.glass, false);
  merged(parent, metal, mats.bronze);
}

function makeTerrainRoof(
  material: THREE.Material,
  yOffset: number,
  facingUp: boolean,
  skipSkylight: boolean,
  nx = 90,
  nz = 58,
) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const w = ROOF.wx;
  const d = ROOF.wz;
  for (let i = 0; i <= nx; i++) {
    const x = -w / 2 + (i / nx) * w;
    for (let j = 0; j <= nz; j++) {
      const z = -d / 2 + (j / nz) * d;
      positions.push(x, roofY(x, z) + yOffset, z);
      uvs.push(x / 3.2 + 9, z / 3.2 + 9);
    }
  }
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const x = -w / 2 + ((i + 0.5) / nx) * w;
      const z = -d / 2 + ((j + 0.5) / nz) * d;
      if (skipSkylight && Math.hypot(x - 5.5, z - 2) < 3.6) continue;
      const a = i * (nz + 1) + j;
      const b = (i + 1) * (nz + 1) + j;
      if (facingUp) {
        indices.push(a, a + 1, b + 1, a, b + 1, b);
      } else {
        indices.push(a, b + 1, a + 1, a, b, b + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  sanitizeNormalsLocal(geo);
  const m = new THREE.Mesh(geo, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function makeShaftGeometry(radiusTop: number, radiusBottom: number, height: number, color: number) {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32, 1, true);
  geo.translate(0, -height / 2, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: 0.3 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorld;
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position,1.0);
        vWorld = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorld;
      void main(){
        vec3 viewDir = normalize(cameraPosition - vWorld);
        float rim = pow(clamp(1.0 - abs(dot(viewDir, vNormalW)), 0.0, 1.0), 1.4);
        float vertical = smoothstep(0.0, 0.32, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y));
        float streak = 0.62 + 0.38 * sin(vUv.x * 42.0) * sin(vUv.x * 17.0 + 1.3);
        float alpha = uIntensity * vertical * (0.18 + rim * 0.82) * streak;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

export function createArchitecture(mats: MaterialLibrary): ArchitectureSystem {
  const root = new THREE.Group();
  root.name = "TIDAL_INSTITUTE";
  const site = new THREE.Group();
  site.name = "site";
  const structure = new THREE.Group();
  structure.name = "structure";
  const envelope = new THREE.Group();
  envelope.name = "envelope";
  const interior = new THREE.Group();
  interior.name = "interior";
  const roof = new THREE.Group();
  roof.name = "roof";
  const details = new THREE.Group();
  details.name = "tectonic-details";
  root.add(site, structure, envelope, interior, roof, details);

  const envelopeShell = new THREE.Group();
  envelopeShell.name = "envelope-shell";
  const explodeItems: ExplodeItem[] = [];
  const addExplode = (object: THREE.Object3D, dir: THREE.Vector3, distance: number) => {
    explodeItems.push({
      object,
      base: object.position.clone(),
      dir: dir.clone().normalize(),
      distance,
    });
  };

  /* ─────────────────────────── SITE / PLINTH ─────────────────────────── */
  const plinth = new THREE.Group();
  site.add(plinth);
  box(plinth, 54.0, 1.58, 34.4, 0, 0.79, 0, mats.concretePale, 3.6, 0.12);
  const deck = box(plinth, 53.6, 0.12, 34.0, 0, 1.61, 0, mats.paving, 2.1, 0.04);
  deck.receiveShadow = true;

  // fine horizontal reveals on the plinth face
  const plinthLines: THREE.BufferGeometry[] = [];
  const edges: [number, number, number, number][] = [
    [-27.0, 17.2, 27.0, 17.2],
    [-27.0, -17.2, 27.0, -17.2],
    [-27.0, -17.2, -27.0, 17.2],
    [27.0, -17.2, 27.0, 17.2],
  ];
  for (const y of [0.26, 0.66, 1.06]) {
    for (const [x0, z0, x1, z1] of edges) {
      member(plinthLines, new THREE.Vector3(x0, y, z0), new THREE.Vector3(x1, y, z1), 0.03, 0.015);
    }
  }
  merged(plinth, plinthLines, mats.bronze, false);

  // collection of locally created materials — the engine attaches the
  // growth/section clipping planes to each of these so nothing floats
  // unclipped during the construction and anatomy chapters
  const localClippables: THREE.Material[] = [];

  // human-scale figures for architectural scale
  const figureMat = new THREE.MeshStandardMaterial({ color: 0x2a2d29, roughness: 0.85, metalness: 0.04 });
  localClippables.push(figureMat);
  const figures: [number, number, number, number][] = [
    [-4.9, 12.4, 0.62, 0.15],
    [7.8, 14.6, 0.66, 2.1],
    [-16.4, 13.2, 0.58, 3.0],
    [12.5, 16.0, 0.64, 1.2],
    [1.8, 15.8, 0.6, 0.3],
  ];
  for (const [fx, fz, fs, rot] of figures) {
    const fig = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * fs, 1.02 * fs, 4, 8), figureMat);
    body.position.y = 0.76 * fs;
    body.castShadow = true;
    fig.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13 * fs, 10, 8), figureMat);
    head.position.y = 1.5 * fs;
    head.castShadow = true;
    fig.add(head);
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * fs, 0.11 * fs, 0.78 * fs, 6), figureMat);
    legs.position.y = 0.39 * fs;
    legs.castShadow = true;
    fig.add(legs);
    fig.position.set(fx, FLOOR_Y, fz);
    fig.rotation.y = rot;
    site.add(fig);
  }

  // perimeter gutter + expansion joints
  const gutterGeos: THREE.BufferGeometry[] = [];
  member(gutterGeos, new THREE.Vector3(-26.9, 1.665, 16.98), new THREE.Vector3(26.9, 1.665, 16.98), 0.24, 0.04);
  member(gutterGeos, new THREE.Vector3(-26.9, 1.665, -16.98), new THREE.Vector3(26.9, 1.665, -16.98), 0.24, 0.04);
  member(gutterGeos, new THREE.Vector3(26.98, 1.665, -17), new THREE.Vector3(26.98, 1.665, 17), 0.24, 0.04);
  member(gutterGeos, new THREE.Vector3(-26.98, 1.665, -17), new THREE.Vector3(-26.98, 1.665, 17), 0.24, 0.04);
  merged(plinth, gutterGeos, mats.blackMetal);

  const jointGeos: THREE.BufferGeometry[] = [];
  for (let x = -24; x <= 24; x += 6) {
    member(jointGeos, new THREE.Vector3(x, 1.674, -19), new THREE.Vector3(x, 1.674, 19), 0.022, 0.012);
  }
  for (let z = -15; z <= 15; z += 6) {
    member(jointGeos, new THREE.Vector3(-29, 1.674, z), new THREE.Vector3(29, 1.674, z), 0.022, 0.012);
  }
  merged(plinth, jointGeos, mats.blackMetal, false);

  // ceremonial steps with nosing + anti-slip grooves
  const steps = new THREE.Group();
  const stepNosing: THREE.BufferGeometry[] = [];
  const antiSlip: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const h = 1.42 - i * 0.316;
    const z = 19.2 + 0.27 + i * 0.54;
    box(steps, 23.0, 0.316, 0.56, 0, h - 0.158, z, mats.paving, 2.4, 0.025);
    member(stepNosing, new THREE.Vector3(-12.9, h + 0.004, z + 0.29), new THREE.Vector3(12.9, h + 0.004, z + 0.29), 0.06, 0.02);
    for (let k = 0; k < 3; k++) {
      const zz = z - 0.1 + k * 0.1;
      member(antiSlip, new THREE.Vector3(-11.8, h + 0.002, zz), new THREE.Vector3(11.8, h + 0.002, zz), 0.028, 0.006);
    }
  }
  merged(steps, stepNosing, mats.blackMetal, false);
  merged(steps, antiSlip, mats.blackMetal, false);
  // wet landing at the tide line
  box(steps, 28.4, 0.18, 2.4, 0, 0.1, 22.35, mats.pavingDark, 2.4, 0.04);
  box(steps, 20, 0.12, 1.4, 0, -0.02, 23.9, mats.pavingDark, 2.4, 0.03);
  site.add(steps);

  // reflecting basin set into the forecourt
  const basin = new THREE.Group();
  const bWater = new THREE.Mesh(
    new THREE.PlaneGeometry(20.4, 4.4),
    new THREE.MeshPhysicalMaterial({
      color: 0x142e30,
      roughness: 0.032,
      metalness: 0.35,
      normalMap: mats.waterNormal,
      normalScale: new THREE.Vector2(0.16, 0.16),
      envMapIntensity: 2.2,
      transparent: true,
      opacity: 0.88,
    }),
  );
  bWater.rotation.x = -Math.PI / 2;
  bWater.position.set(0, FLOOR_Y + 0.016, 15.0);
  localClippables.push(bWater.material as THREE.Material);
  basin.add(bWater);
  const basinFrame: THREE.BufferGeometry[] = [];
  for (const [w, d, x, z] of [
    [21.0, 0.34, 0, 12.62],
    [21.0, 0.34, 0, 17.38],
    [0.34, 4.8, -10.36, 15.0],
    [0.34, 4.8, 10.36, 15.0],
  ] as const) {
    const g = rboxGeo(w, 0.24, d, 0.02, 1);
    g.translate(x, FLOOR_Y + 0.12, z);
    basinFrame.push(g);
  }
  merged(basin, basinFrame, mats.pavingDark);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(20.2, 4.2), mats.poolFloor);
  bed.rotation.x = -Math.PI / 2;
  bed.position.set(0, FLOOR_Y - 0.18, 15.0);
  basin.add(bed);
  // concealed edge lights
  const lipLights: THREE.BufferGeometry[] = [];
  for (let x = -9.4; x <= 9.4; x += 1.8) {
    const g = new THREE.BoxGeometry(0.1, 0.025, 0.04);
    g.translate(x, FLOOR_Y + 0.235, 17.3);
    lipLights.push(g);
  }
  merged(basin, lipLights, mats.warmLight, false);
  site.add(basin);

  // accessible ramp west
  const ramp = new THREE.Group();
  const rampStart = new THREE.Vector3(-27, 1.58, 15.2);
  const rampEnd = new THREE.Vector3(-27, 0.52, 24.2);
  const rampLen = rampStart.distanceTo(rampEnd);
  const rampEl = addMesh(ramp, rboxGeo(2.6, 0.16, rampLen, 0.03), mats.paving, true, true);
  rampEl.position.copy(rampStart).lerp(rampEnd, 0.5);
  rampEl.rotation.x = -Math.atan2(rampStart.y - rampEnd.y, rampEnd.z - rampStart.z);
  const rampTread: THREE.BufferGeometry[] = [];
  for (let i = 1; i < 22; i++) {
    const t = i / 22;
    const p = rampStart.clone().lerp(rampEnd, t);
    member(rampTread, p.clone().add(new THREE.Vector3(-1.28, 0.085, 0)), p.clone().add(new THREE.Vector3(1.28, 0.085, 0)), 0.5, 0.012);
  }
  merged(ramp, rampTread, mats.bronze, false);
  glassRail(ramp, rampStart.clone().add(new THREE.Vector3(1.25, 0.1, 0)), rampEnd.clone().add(new THREE.Vector3(1.25, 0.1, 0)), mats, 0.98);
  glassRail(ramp, rampStart.clone().add(new THREE.Vector3(-1.25, 0.1, 0)), rampEnd.clone().add(new THREE.Vector3(-1.25, 0.1, 0)), mats, 0.98);
  site.add(ramp);
  box(site, 6.2, 0.52, 4.4, -27, 0.26, 26.6, mats.paving, 2.4, 0.06);

  // front glass balustrade (interrupted at entry + steps)
  glassRail(site, new THREE.Vector3(-26.6, FLOOR_Y, 16.4), new THREE.Vector3(-14, FLOOR_Y, 16.4), mats);
  glassRail(site, new THREE.Vector3(14, FLOOR_Y, 16.4), new THREE.Vector3(26.6, FLOOR_Y, 16.4), mats);
  glassRail(site, new THREE.Vector3(-26.6, FLOOR_Y, -16.4), new THREE.Vector3(26.6, FLOOR_Y, -16.4), mats);
  glassRail(site, new THREE.Vector3(-26.6, FLOOR_Y, -16.4), new THREE.Vector3(-26.6, FLOOR_Y, 16.4), mats);

  // plinth benches & planters
  bench(site, -20.2, 15.4, 0, mats);
  bench(site, 20.4, 15.6, Math.PI, mats);
  bench(site, 24.5, -6, Math.PI / 2, mats);
  const planter = new THREE.Group();
  const planterFrame = box(planter, 5.2, 0.62, 1.7, 0, FLOOR_Y + 0.31, 0, mats.concrete, 2.4, 0.05);
  planterFrame.receiveShadow = true;
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x211f19, roughness: 1 });
  localClippables.push(soilMat);
  box(planter, 4.9, 0.04, 1.4, 0, FLOOR_Y + 0.6, 0, soilMat, 2, 0.01, false);
  planter.position.set(-24.4, 0, 12.6);
  site.add(planter);
  const planter2 = planter.clone();
  planter2.position.set(24.4, 0, 10.6);
  planter2.rotation.y = Math.PI;
  site.add(planter2);

  /* ─────────────────────────── STRUCTURE ─────────────────────────── */
  const cores = new THREE.Group();
  structure.add(cores);
  box(cores, 7.8, 9.0, 10.6, -13.2, FLOOR_Y + 4.5, -4.7, mats.concrete, 2.4, 0.08);
  // board form vertical reveals
  const reveals: THREE.BufferGeometry[] = [];
  for (let x = -16.4; x <= -9.8; x += 1.6) {
    member(reveals, new THREE.Vector3(x, FLOOR_Y, -10.04), new THREE.Vector3(x, FLOOR_Y + 9, -10.04), 0.035, 0.018);
  }
  for (let z = -9.2; z <= 0; z += 1.35) {
    member(reveals, new THREE.Vector3(-9.28, FLOOR_Y, z), new THREE.Vector3(-9.28, FLOOR_Y + 9, z), 0.035, 0.018);
  }
  merged(cores, reveals, mats.blackMetal, false);
  // service door + ventilation grille
  const coreDoor = new THREE.Group();
  box(coreDoor, 1.5, 2.7, 0.14, 0, 1.35, 0, mats.bronze, 1.6, 0.02);
  box(coreDoor, 1.18, 2.4, 0.06, 0, 1.25, 0.09, mats.woodDark, 1.2, 0.02);
  box(coreDoor, 0.05, 0.55, 0.12, 0.42, 1.35, 0.14, mats.steel, 1, 0.01);
  coreDoor.position.set(-13.2, FLOOR_Y, 0.7);
  coreDoor.rotation.y = Math.PI;
  structure.add(coreDoor);
  const louverPanel = new THREE.Group();
  for (let i = 0; i < 11; i++) {
    const fin = box(louverPanel, 2.5, 0.06, 0.22, 0, i * 0.15, 0, mats.bronze, 1.2, 0.01);
    fin.rotation.x = 0.42;
  }
  louverPanel.position.set(-9.2, FLOOR_Y + 5.1, -7.6);
  louverPanel.rotation.y = -Math.PI / 2;
  structure.add(louverPanel);
  box(structure, 8.2, 0.22, 11.0, -13.2, FLOOR_Y + 9.1, -4.7, mats.pavingDark, 3, 0.03);

  const columns = new THREE.Group();
  structure.add(columns);
  const columnXs = [-20.4, -12.24, -4.08, 4.08, 12.24, 20.4];
  const basePlates: THREE.BufferGeometry[] = [];
  const caps: THREE.BufferGeometry[] = [];
  for (const x of columnXs) {
    for (const z of [-8.6, 8.6]) {
      box(columns, 1.06, 0.24, 1.06, x, FLOOR_Y + 0.12, z, mats.blackMetal, 1.2, 0.03);
      const shaft = box(columns, 0.56, 8.98, 0.72, x, FLOOR_Y + 0.24 + 4.49, z, mats.steel, 2.4, 0.035);
      shaft.castShadow = true;
      box(columns, 0.72, 0.2, 0.9, x, FLOOR_Y + 9.32, z, mats.blackMetal, 1.2, 0.03);
      // fine vertical fins on each shaft
      for (const side of [-1, 1]) {
        const fin = box(columns, 0.05, 8.4, 0.08, x + side * 0.31, FLOOR_Y + 4.55, z + 0.285, mats.bronze, 2, 0.01);
        fin.castShadow = false;
      }
      for (let b = 0; b < 4; b++) {
        const bolt = new THREE.CylinderGeometry(0.045, 0.045, 0.05, 8);
        bolt.translate(x + (b % 2 === 0 ? -0.36 : 0.36), FLOOR_Y + 0.25, z + (b < 2 ? -0.36 : 0.36));
        basePlates.push(bolt);
      }
      member(caps, new THREE.Vector3(x - 0.3, FLOOR_Y + 9.44, z), new THREE.Vector3(x + 0.3, FLOOR_Y + 9.44, z), 0.06, 0.06);
    }
  }
  merged(columns, basePlates, mats.steel);
  merged(columns, caps, mats.steel);

  const frame = new THREE.Group();
  structure.add(frame);
  const iGeos: THREE.BufferGeometry[] = [];
  for (const z of [-8.6, 8.6]) {
    iBeam(iGeos, new THREE.Vector3(-24, FLOOR_Y + 9.62, z), new THREE.Vector3(24, FLOOR_Y + 9.62, z), 0.86, 0.72);
  }
  for (const x of columnXs) {
    iBeam(iGeos, new THREE.Vector3(x, FLOOR_Y + 9.36, -9.8), new THREE.Vector3(x, FLOOR_Y + 9.36, 9.8), 0.7, 0.62);
  }
  iBeam(iGeos, new THREE.Vector3(-24, FLOOR_Y + 9.62, 0), new THREE.Vector3(-9.6, FLOOR_Y + 9.62, 0), 0.8, 0.66);
  iBeam(iGeos, new THREE.Vector3(9.6, FLOOR_Y + 9.62, 0), new THREE.Vector3(24, FLOOR_Y + 9.62, 0), 0.8, 0.66);
  merged(frame, iGeos, mats.blackMetal);

  const braces: THREE.BufferGeometry[] = [];
  for (const [x, z] of [
    [-20.4, -8.6],
    [20.4, -8.6],
    [-20.4, 8.6],
    [20.4, 8.6],
  ] as const) {
    tubeGeos(braces, new THREE.Vector3(x, FLOOR_Y + 8.1, z), new THREE.Vector3(x + (x > 0 ? -1.9 : 1.9), FLOOR_Y + 9.5, z), 0.045, 6);
    tubeGeos(braces, new THREE.Vector3(x, FLOOR_Y + 8.1, z), new THREE.Vector3(x, FLOOR_Y + 9.5, z + (z > 0 ? -1.9 : 1.9)), 0.04, 6);
  }
  merged(structure, braces, mats.steel);

  // primary interior longitudinal girders under mezzanine
  const mezzBeams: THREE.BufferGeometry[] = [];
  for (const x of [-20.2, -16.4, -12.6, -8.8, -6.4]) {
    iBeam(mezzBeams, new THREE.Vector3(x, FLOOR_Y + 3.72, -10.2), new THREE.Vector3(x, FLOOR_Y + 3.72, 2.4), 0.34, 0.46);
  }
  merged(structure, mezzBeams, mats.blackMetal);

  /* ─────────────────────────── ROOF ─────────────────────────── */
  const roofAssembly = new THREE.Group();
  roof.add(roofAssembly);
  const soffitMat = new THREE.MeshStandardMaterial({ color: 0xb99268, roughness: 0.8, metalness: 0.02, envMapIntensity: 0.32 });
  localClippables.push(soffitMat);
  const underside = makeTerrainRoof(soffitMat, -0.92, false, true, 96, 60);
  underside.castShadow = true;
  roofAssembly.add(underside);
  const topDeck = makeTerrainRoof(mats.roofDeck, 0.12, true, true, 60, 38);
  roofAssembly.add(topDeck);

  // fascia ribbon — perimeter edge metal with crisp drip edge
  const fascia: THREE.BufferGeometry[] = [];
  const ringPts: THREE.Vector3[] = [];
  const w2 = ROOF.wx / 2;
  const d2 = ROOF.wz / 2;
  const fasciaSteps = 24;
  for (let i = 0; i <= fasciaSteps; i++) ringPts.push(new THREE.Vector3(-w2 + (i / fasciaSteps) * ROOF.wx, 0, d2));
  for (let i = 0; i <= 14; i++) ringPts.push(new THREE.Vector3(w2, 0, d2 - (i / 14) * ROOF.wz));
  for (let i = 0; i <= fasciaSteps; i++) ringPts.push(new THREE.Vector3(w2 - (i / fasciaSteps) * ROOF.wx, 0, -d2));
  for (let i = 0; i <= 14; i++) ringPts.push(new THREE.Vector3(-w2, 0, -d2 + (i / 14) * ROOF.wz));
  for (let i = 0; i < ringPts.length - 1; i++) {
    const p0 = ringPts[i];
    const p1 = ringPts[i + 1];
    const y0 = roofY(p0.x, p0.z);
    const y1 = roofY(p1.x, p1.z);
    // crisp edge blade + drip reveal
    member(fascia, new THREE.Vector3(p0.x, y0 - 0.35, p0.z), new THREE.Vector3(p1.x, y1 - 0.35, p1.z), 0.06, 0.44);
    member(fascia, new THREE.Vector3(p0.x, y0 + 0.14, p0.z), new THREE.Vector3(p1.x, y1 + 0.14, p1.z), 0.28, 0.12);
  }
  merged(roofAssembly, fascia, mats.bronze);


  // standing seams and roof-edge coping
  const seamGeos: THREE.BufferGeometry[] = [];
  for (let x = -22.8; x <= 22.8; x += 1.15) {
    for (let z = -13.8; z < 13.8; z += 1.6) {
      const y0 = roofY(x, z) + 0.17;
      const y1 = roofY(x, z + 1.6) + 0.17;
      member(seamGeos, new THREE.Vector3(x, y0, z), new THREE.Vector3(x, y1, z + 1.6), 0.045, 0.04);
    }
  }
  // bronze, not steel — seams should read as tone-on-tone shadow lines,
  // not bright white stripes across the whole deck
  merged(roofAssembly, seamGeos, mats.bronze);

  // concealed eave cove
  const eaveCove: THREE.BufferGeometry[] = [];
  for (const [ax, az, bx, bz] of [[-23.4, 14.4, 23.4, 14.4], [-23.4, -14.4, 23.4, -14.4], [-23.4, -14.4, -23.4, 14.4], [23.4, -14.4, 23.4, 14.4]] as const) {
    const a = new THREE.Vector3(ax, roofY(ax, az) - 0.78, az);
    const b = new THREE.Vector3(bx, roofY(bx, bz) - 1.22, bz);
    member(eaveCove, a, b, 0.035, 0.025);
  }
  merged(roofAssembly, eaveCove, mats.warmLight, false);

  // (roof standing seams are handled by the fine seamGeos pass above —
  //  a second heavier rib layer read as white stripes from the air)

  // timber ribs across x
  const ribGeos: THREE.BufferGeometry[] = [];
  for (let z = -14.4; z <= 14.4; z += 2.16) {
    const pts: THREE.Vector3[] = [];
    for (let x = -24.5; x <= 24.5; x += 1.25) {
      pts.push(new THREE.Vector3(x, roofY(x, z) - 1.08, z));
    }
    for (let i = 0; i < pts.length - 1; i++) {
      member(ribGeos, pts[i], pts[i + 1], 0.12, 0.42);
    }
  }
  // secondary purlins along z
  for (let x = -23.7; x <= 23.7; x += 3.16) {
    const pts: THREE.Vector3[] = [];
    for (let z = -14.7; z <= 14.7; z += 1.6) {
      pts.push(new THREE.Vector3(x, roofY(x, z) - 1.42, z));
    }
    for (let i = 0; i < pts.length - 1; i++) {
      member(ribGeos, pts[i], pts[i + 1], 0.1, 0.22);
    }
  }
  merged(roofAssembly, ribGeos, mats.wood);

  // node collars where ribs and purlins cross
  const nodeGeos: THREE.BufferGeometry[] = [];
  for (let z = -14.4; z <= 14.4; z += 4.32) {
    for (let x = -23.7; x <= 23.7; x += 6.32) {
      const g = new THREE.CylinderGeometry(0.14, 0.14, 0.56, 8);
      g.translate(x, roofY(x, z) - 1.32, z);
      nodeGeos.push(g);
    }
  }
  merged(roofAssembly, nodeGeos, mats.steel);

  // diagonal steel tension web
  const tension: THREE.BufferGeometry[] = [];
  for (let z = -13.2; z <= 13.2; z += 4.4) {
    for (let x = -22; x <= 22; x += 5.0) {
      const p0 = new THREE.Vector3(x, roofY(x, z) - 1.8, z);
      const p1 = new THREE.Vector3(x + 5.0, roofY(x + 5.0, z) - 1.8, z + 2.2);
      tubeGeos(tension, p0, p1, 0.028, 4);
    }
  }
  merged(roofAssembly, tension, mats.steel);

  // skylight aperture ring + dome
  const skyCenter = new THREE.Vector3(7.0, roofY(7.0, 2.2), 2.8);
  const ring = addMesh(roofAssembly, new THREE.TorusGeometry(3.82, 0.16, 10, 64), mats.bronze);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(skyCenter.x, skyCenter.y + 0.08, skyCenter.z);
  const drumGeos: THREE.BufferGeometry[] = [];
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
    const p0 = new THREE.Vector3(skyCenter.x + Math.cos(a) * 3.82, skyCenter.y, skyCenter.z + Math.sin(a) * 3.82);
    const p1 = p0.clone().setY(skyCenter.y + 0.58);
    tubeGeos(drumGeos, p0, p1, 0.035, 4);
  }
  merged(roofAssembly, drumGeos, mats.blackMetal);
  const glassGeo = new THREE.CircleGeometry(3.82, 64);
  glassGeo.rotateX(-Math.PI / 2);
  const skyGlass = addMesh(roofAssembly, glassGeo, mats.glassRoof, false, false);
  skyGlass.position.set(skyCenter.x, skyCenter.y + 0.6, skyCenter.z);
  const skylightBar = new THREE.TorusGeometry(2.4, 0.045, 6, 48);
  const barMesh = addMesh(roofAssembly, skylightBar, mats.warmLight, false, false);
  barMesh.rotation.x = Math.PI / 2;
  barMesh.position.set(skyCenter.x, skyCenter.y + 0.5, skyCenter.z);
  const shaft = makeShaftGeometry(3.4, 8.6, 12.0, 0xffdfb0);
  shaft.position.set(skyCenter.x, skyCenter.y, skyCenter.z);
  shaft.renderOrder = 2;
  interior.add(shaft);

  // rooftop lantern — a slim observation volume above the long room
  const lantern = new THREE.Group();
  roofAssembly.add(lantern);
  const lx = -9.5;
  const lz = 1.2;
  const towerBase = roofY(lx, lz) + 0.4;
  box(lantern, 12.4, 0.5, 8.8, lx, towerBase, lz, mats.concretePale, 3, 0.05);
  const towerGlassGeos: THREE.BufferGeometry[] = [];
  const towerFinGeos: THREE.BufferGeometry[] = [];
  const tw = 11.0;
  const td = 7.6;
  const th = 6.6;
  for (const [w, h, d, x, y, z] of [
    [tw, th, 0.08, lx, towerBase + th / 2 + 0.2, lz + td / 2],
    [tw, th, 0.08, lx, towerBase + th / 2 + 0.2, lz - td / 2],
    [0.08, th, td, lx + tw / 2, towerBase + th / 2 + 0.2, lz],
    [0.08, th, td, lx - tw / 2, towerBase + th / 2 + 0.2, lz],
  ] as const) {
    const pane = new THREE.BoxGeometry(w, h, d);
    pane.translate(x, y, z);
    towerGlassGeos.push(pane);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 12; i++) {
      const off = -tw / 2 + (i / 12) * tw;
      member(towerFinGeos, new THREE.Vector3(lx + off, towerBase + 0.24, lz + side * (td / 2 + 0.14)), new THREE.Vector3(lx + off, towerBase + th + 0.1, lz + side * (td / 2 + 0.14)), 0.14, 0.3);
    }
    for (const yy of [towerBase + 0.4, towerBase + th]) {
      member(towerFinGeos, new THREE.Vector3(lx - tw / 2, yy, lz + side * (td / 2 + 0.14)), new THREE.Vector3(lx + tw / 2, yy, lz + side * (td / 2 + 0.14)), 0.3, 0.16);
    }
  }
  merged(lantern, towerGlassGeos, mats.glass, false);
  merged(lantern, towerFinGeos, mats.woodDark);
  box(lantern, 11.9, 0.26, 8.5, lx, towerBase + th + 0.3, lz, mats.bronze, 3, 0.04);
  box(lantern, 10.2, 0.06, 6.8, lx, towerBase + th + 0.18, lz, mats.warmLight, 2, 0.01, false);
  const lanternGlow = new THREE.PointLight(0xffc58c, 26, 22, 2);
  lanternGlow.position.set(lx, towerBase + th - 1.2, lz);
  root.add(lanternGlow);
  (globalThis as unknown as { __lantern?: THREE.PointLight }).__lantern = lanternGlow;
  const towerCore = box(lantern, 2.6, th, 2.2, lx - 3.2, towerBase + th / 2 + 0.2, lz - 1.6, mats.concrete, 2.4, 0.04);
  towerCore.castShadow = true;
  addExplode(lantern, new THREE.Vector3(0, 1, 0), 4.4);

  // drainage scuppers + downpipes — kept just inside the roof perimeter
  // (49.6 × 30.4) so the pipes meet the eave instead of floating beside it
  const drains: THREE.BufferGeometry[] = [];
  for (const [x, z] of [
    [-24.2, 14.6],
    [24.2, 14.6],
    [-24.2, -14.6],
    [24.2, -14.6],
  ] as const) {
    const top = roofY(x, z) - 0.46;
    tubeGeos(drains, new THREE.Vector3(x, top + 0.1, z), new THREE.Vector3(x, FLOOR_Y + 0.2, z), 0.065, 8);
    for (let y = FLOOR_Y + 1.4; y < top; y += 2.4) {
      tubeGeos(drains, new THREE.Vector3(x, y, z), new THREE.Vector3(x + (x > 0 ? -0.2 : 0.2), y, z), 0.045, 5);
    }
  }
  merged(details, drains, mats.bronze);

  /* ─────────────────────────── ENVELOPE ─────────────────────────── */
  const glassSouth = new THREE.Group();
  const glassNorth = new THREE.Group();
  const glassWest = new THREE.Group();
  const glassEast = new THREE.Group();
  envelope.add(glassSouth, glassNorth, glassWest, glassEast);
  const mullionsSouth: THREE.BufferGeometry[] = [];
  const mullionsInner: THREE.BufferGeometry[] = [];
  const transomsSouth: THREE.BufferGeometry[] = [];

  const southZ = 10.9;
  const module = 2.4;
  const topY = FLOOR_Y + 9.24;
  for (let x = -20.4; x <= 20.41; x += module) {
    const inDoor = Math.abs(x) < 3.4;
    if (!inDoor) {
      const lower = addMesh(glassSouth, rboxGeo(module - 0.1, 3.72, 0.05, 0.012, 1), mats.glass, false, false);
      lower.position.set(x + module / 2, FLOOR_Y + 1.91, southZ + Math.sin(x * 1.7) * 0.006);
      lower.castShadow = false;
    }
    const upper = addMesh(glassSouth, rboxGeo(module - 0.1, 5.38, 0.05, 0.012, 1), mats.glass, false, false);
    upper.position.set(x + module / 2, FLOOR_Y + 6.46, southZ + Math.sin(x * 2.1) * 0.008);
    upper.castShadow = false;
    member(mullionsSouth, new THREE.Vector3(x, FLOOR_Y + 0.02, southZ), new THREE.Vector3(x, topY + 0.24, southZ), 0.11, 0.2);
    member(mullionsInner, new THREE.Vector3(x + module / 2, FLOOR_Y + 0.1, southZ - 0.24), new THREE.Vector3(x + module / 2, topY + 0.12, southZ - 0.24), 0.035, 0.07);
  }
  for (const y of [FLOOR_Y + 3.78, FLOOR_Y + 5.5, FLOOR_Y + 8.55, FLOOR_Y + 9.24]) {
    member(transomsSouth, new THREE.Vector3(-20.5, y, southZ), new THREE.Vector3(20.5, y, southZ), 0.14, 0.1);
    member(transomsSouth, new THREE.Vector3(-20.5, y, southZ - 0.24), new THREE.Vector3(20.5, y, southZ - 0.24), 0.06, 0.05);
  }
  merged(glassSouth, mullionsSouth, mats.bronze);
  merged(glassSouth, mullionsInner, mats.blackMetal);
  merged(glassSouth, transomsSouth, mats.bronze);

  // entrance portal + sliding doors parked open
  const portal: THREE.BufferGeometry[] = [];
  member(portal, new THREE.Vector3(-3.5, FLOOR_Y, southZ), new THREE.Vector3(-3.5, FLOOR_Y + 5.9, southZ), 0.32, 0.5);
  member(portal, new THREE.Vector3(3.5, FLOOR_Y, southZ), new THREE.Vector3(3.5, FLOOR_Y + 5.9, southZ), 0.32, 0.5);
  member(portal, new THREE.Vector3(-3.5, FLOOR_Y + 5.7, southZ), new THREE.Vector3(3.5, FLOOR_Y + 5.7, southZ), 0.55, 0.4);
  merged(envelope, portal, mats.bronze);
  const canopy = box(envelope, 11.4, 0.2, 4.2, 0, FLOOR_Y + 6.1, 12.8, mats.bronze, 3, 0.04);
  canopy.castShadow = true;
  const canopyEdge = box(envelope, 11.4, 0.06, 0.08, 0, FLOOR_Y + 6.0, 14.9, mats.warmLight, 2, 0.01, false);
  canopyEdge.visible = true;
  const downlights: THREE.BufferGeometry[] = [];
  for (let x = -4.4; x <= 4.4; x += 1.1) {
    const c = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10);
    c.translate(x, FLOOR_Y + 5.985, 14.1);
    downlights.push(c);
  }
  merged(envelope, downlights, mats.warmLight, false);
  const doorFrame: THREE.BufferGeometry[] = [];
  for (const x of [-3.1, 3.1]) {
    member(doorFrame, new THREE.Vector3(x, FLOOR_Y, southZ + 0.1), new THREE.Vector3(x, FLOOR_Y + 5.3, southZ + 0.1), 0.07, 0.12);
  }
  member(doorFrame, new THREE.Vector3(-3.1, FLOOR_Y + 5.3, southZ + 0.1), new THREE.Vector3(3.1, FLOOR_Y + 5.3, southZ + 0.1), 0.12, 0.07);
  merged(envelope, doorFrame, mats.blackMetal);
  for (const side of [-1, 1]) {
    const parked = new THREE.Group();
    const glassDoor = addMesh(parked, rboxGeo(2.8, 5.2, 0.06, 0.015, 1), mats.glass, false, false);
    glassDoor.position.y = FLOOR_Y + 2.6;
    const stile = new THREE.BufferGeometry();
    const stiles: THREE.BufferGeometry[] = [];
    for (const dx of [-1.36, 1.36]) {
      member(stiles, new THREE.Vector3(dx, FLOOR_Y, 0), new THREE.Vector3(dx, FLOOR_Y + 5.2, 0), 0.06, 0.12);
    }
    member(stiles, new THREE.Vector3(-1.4, FLOOR_Y + 0.05, 0), new THREE.Vector3(1.4, FLOOR_Y + 0.05, 0), 0.12, 0.06);
    member(stiles, new THREE.Vector3(-1.4, FLOOR_Y + 5.15, 0), new THREE.Vector3(1.4, FLOOR_Y + 5.15, 0), 0.12, 0.06);
    merged(parked, stiles, mats.bronze);
    stile.dispose();
    const handle = box(parked, 0.04, 0.9, 0.06, side * 1.2, FLOOR_Y + 2.4, 0.1, mats.steel, 1, 0.01);
    handle.castShadow = false;
    parked.position.set(side * 5.2, 0, southZ + 0.07);
    envelope.add(parked);
  }

  // side façades: unitised glass + mullions
  for (const side of [-1, 1]) {
    const target = side < 0 ? glassWest : glassEast;
    const geosMull: THREE.BufferGeometry[] = [];
    const geosT: THREE.BufferGeometry[] = [];
    const x = side * 20.1;
    for (let z = -20.4; z <= 20.4; z += module) {
      if (Math.abs(z) > 10.9) continue;
      const pane = addMesh(target, rboxGeo(0.05, 9.24, module - 0.1, 0.012, 1), mats.glass, false, false);
      pane.position.set(x, FLOOR_Y + 4.62, z + module / 2);
      pane.castShadow = false;
      member(geosMull, new THREE.Vector3(x, FLOOR_Y, z), new THREE.Vector3(x, topY, z), 0.24, 0.18);
    }
    for (const y of [FLOOR_Y + 4.6, FLOOR_Y + 7.6, FLOOR_Y + 9.24]) {
      member(geosT, new THREE.Vector3(x, y, -10.9), new THREE.Vector3(x, y, 10.9), 0.12, 0.08);
    }
    merged(target, geosMull, mats.bronze);
    merged(target, geosT, mats.bronze);
  }
  addExplode(glassSouth, new THREE.Vector3(0, 0, 1), 7.5);
  addExplode(glassWest, new THREE.Vector3(-1, 0, 0), 7.5);
  addExplode(glassEast, new THREE.Vector3(1, 0, 0), 7.5);

  // south upper sunshade louvres
  const louverGroup = new THREE.Group();
  envelope.add(louverGroup);
  const louverGeos: THREE.BufferGeometry[] = [];
  for (let row = 0; row < 7; row++) {
    const y = FLOOR_Y + 5.9 + row * 0.52;
    const fin = new THREE.BoxGeometry(39.6, 0.055, 0.46);
    fin.rotateX(0.34);
    fin.translate(0, y, 11.55);
    louverGeos.push(fin);
  }
  for (let x = -19.2; x <= 19.3; x += 3.2) {
    member(louverGeos, new THREE.Vector3(x, FLOOR_Y + 5.8, 11.5), new THREE.Vector3(x, FLOOR_Y + 9.3, 11.5), 0.06, 0.22);
  }
  merged(louverGroup, louverGeos, mats.bronze);
  addExplode(louverGroup, new THREE.Vector3(0, 0, 1), 4.4);

  // oxidised-steel vertical screen, east + west — spaced so the glazing reads through
  const cortenGroup = new THREE.Group();
  envelope.add(cortenGroup);
  const cortenGeos: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    for (let z = -9.0; z <= 9.0; z += 3.6) {
      const fin = new THREE.BoxGeometry(0.09, 8.4, 0.62);
      fin.rotateY(side * 0.2);
      fin.translate(side * 21.15, FLOOR_Y + 4.5, z);
      cortenGeos.push(fin);
      for (const y of [FLOOR_Y + 0.9, FLOOR_Y + 7.9]) {
        const clip = new THREE.BoxGeometry(0.14, 0.1, 0.26);
        clip.translate(side * 21.15, y, z);
        cortenGeos.push(clip);
      }
    }
    for (const y of [FLOOR_Y + 0.9, FLOOR_Y + 8.2]) {
      member(cortenGeos, new THREE.Vector3(side * 21.15, y, -10.1), new THREE.Vector3(side * 21.15, y, 10.1), 0.08, 0.12);
    }
  }
  merged(cortenGroup, cortenGeos, mats.corten);
  addExplode(cortenGroup, new THREE.Vector3(1, 0, 0), 3.2);

  // north board-formed rain screen + timber battens
  const north = new THREE.Group();
  envelope.add(north);
  box(north, 40.2, 9.5, 0.36, 0, FLOOR_Y + 4.75, -10.95, mats.concrete, 2.4, 0.05);
  const battenGeos: THREE.BufferGeometry[] = [];
  for (let x = -19.4; x <= 19.4; x += 0.62) {
    const b = new THREE.BoxGeometry(0.13, 9.0, 0.2);
    b.translate(x, FLOOR_Y + 4.55, -11.18);
    battenGeos.push(b);
  }
  merged(north, battenGeos, mats.woodDark);
  box(north, 40.5, 0.3, 0.5, 0, FLOOR_Y + 9.35, -11.0, mats.bronze, 3, 0.03);
  addExplode(north, new THREE.Vector3(0, 0, -1), 5);
  addExplode(roofAssembly, new THREE.Vector3(0, 1, 0), 8.5);

  // perimeter edge terrace rail on roof? (access hatch)
  box(roofAssembly, 2.8, 0.3, 2.8, -18, roofY(-18, -9) + 0.45, -9, mats.bronze, 1.6, 0.04);
  box(roofAssembly, 2.4, 0.16, 2.4, -18, roofY(-18, -9) + 0.62, -9, mats.steel, 1.6, 0.02);

  /* ─────────────────────────── INTERIOR ─────────────────────────── */
  const interiorFloor = new THREE.Group();
  interior.add(interiorFloor);
  box(interiorFloor, 39.0, 0.28, 21.0, 0, FLOOR_Y - 0.16, 0, mats.paving, 2.8, 0.03);
  box(interiorFloor, 30.0, 0.02, 15.0, 3.0, FLOOR_Y + 0.02, 0.6, mats.pavingDark, 3.2, 0.01, false);
  box(interiorFloor, 15.8, 0.05, 13.4, 8.2, FLOOR_Y + 0.012, 2.3, mats.wood, 2.4, 0.02, false);
  box(interiorFloor, 7.4, 0.05, 8.2, -3.1, FLOOR_Y + 0.014, 2.0, mats.pavingDark, 2.4, 0.02, false);

  // mezzanine
  const mezz = new THREE.Group();
  mezz.position.set(0, 0, 0);
  interior.add(mezz);
  box(mezz, 13.6, 0.38, 12.1, -13.0, FLOOR_Y + 3.96, -4.2, mats.concrete, 3, 0.04);
  box(mezz, 13.3, 0.06, 11.8, -13.0, FLOOR_Y + 4.16, -4.2, mats.wood, 2.4, 0.02, false);
  glassRail(mezz, new THREE.Vector3(-6.2, FLOOR_Y + 4.2, -10.2), new THREE.Vector3(-6.2, FLOOR_Y + 4.2, 1.6), mats);
  glassRail(mezz, new THREE.Vector3(-6.2, FLOOR_Y + 4.2, 1.6), new THREE.Vector3(-19.8, FLOOR_Y + 4.2, 1.6), mats);
  addExplode(mezz, new THREE.Vector3(0, 1, 0), 3.8);

  // stairs: two flights around the core
  const stairs = new THREE.Group();
  interior.add(stairs);
  const treadGeos: THREE.BufferGeometry[] = [];
  const stairMetal: THREE.BufferGeometry[] = [];
  const stairGlass: THREE.BufferGeometry[] = [];
  const buildFlight = (
    start: THREE.Vector3,
    dir: THREE.Vector3,
    count: number,
    rise: number,
    run: number,
    width: number,
  ) => {
    for (let i = 0; i < count; i++) {
      const p = start.clone().addScaledVector(dir, run * (i + 0.5));
      p.y = start.y + rise * (i + 1);
      const g = rboxGeo(width, 0.07, run + 0.06, 0.012, 1);
      g.translate(p.x, p.y, p.z);
      treadGeos.push(g);
    }
    const end = start.clone().addScaledVector(dir, run * count);
    end.y = start.y + rise * count;
    for (const side of [-width / 2 + 0.06, width / 2 - 0.06]) {
      const lateral = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(side);
      tubeGeos(stairMetal, start.clone().add(lateral).add(new THREE.Vector3(0, -0.08, 0)), end.clone().add(lateral).add(new THREE.Vector3(0, -0.08, 0)), 0.035, 5);
      // balustrade posts and glass
      const railA = start.clone().add(lateral).add(new THREE.Vector3(0, 1.02, 0));
      const railB = end.clone().add(lateral).add(new THREE.Vector3(0, 1.02, 0));
      tubeGeos(stairMetal, railA, railB, 0.024, 5);
      const n = Math.max(2, Math.round(count / 3));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const base = start.clone().lerp(end, t).add(lateral);
        base.y = start.y + rise * count * t;
        tubeGeos(stairMetal, base.clone(), base.clone().add(new THREE.Vector3(0, 1.02, 0)), 0.022, 4);
      }
      const pg = rboxGeo(0.028, 0.88, start.distanceTo(end), 0.006, 1);
      const mid = start.clone().lerp(end, 0.5).add(lateral);
      mid.y = (start.y + end.y) / 2 + 0.5;
      pg.translate(mid.x, mid.y, mid.z);
      const slope = Math.atan2(end.y - start.y, start.distanceTo(end));
      if (Math.abs(dir.z) > Math.abs(dir.x)) pg.rotateX(-slope);
      else pg.rotateZ(slope);
      stairGlass.push(pg);
    }
  };
  buildFlight(new THREE.Vector3(-17.6, FLOOR_Y + 0.02, 7.4), new THREE.Vector3(0, 0, -1), 11, 0.182, 0.32, 2.15);
  buildFlight(new THREE.Vector3(-17.6, FLOOR_Y + 2.02, 3.9), new THREE.Vector3(-1, 0, 0), 11, 0.182, 0.3, 2.15);
  box(stairs, 2.6, 0.18, 2.4, -17.6, FLOOR_Y + 1.98, 3.6, mats.concrete, 2.2, 0.03);
  merged(stairs, treadGeos, mats.wood);
  merged(stairs, stairMetal, mats.blackMetal);
  merged(stairs, stairGlass, mats.glass, false);
  addExplode(stairs, new THREE.Vector3(-1, 0.2, 0), 4.4);

  // upper library volume — visible through the double-height glazing
  const library = new THREE.Group();
  box(library, 12.4, 0.34, 8.6, 12.2, FLOOR_Y + 4.26, -5.2, mats.concretePale, 3, 0.04);
  box(library, 12.1, 0.06, 8.3, 12.2, FLOOR_Y + 4.46, -5.2, mats.wood, 2.2, 0.02, false);
  const shelfGeos: THREE.BufferGeometry[] = [];
  for (const z of [-8.6, -6.0, -3.4]) {
    for (let y = 0; y < 4; y++) {
      const g = new THREE.BoxGeometry(0.36, 0.06, 1.4);
      g.translate(16.9, FLOOR_Y + 4.9 + y * 0.72, z);
      shelfGeos.push(g);
    }
  }
  merged(library, shelfGeos, mats.woodDark);
  for (let k = 0; k < 18; k++) {
    const bz = -8.6 + (k % 3) * 2.6 + (k % 5) * 0.14;
    const by = FLOOR_Y + 4.5 + Math.floor(k / 6) * 0.72;
    const book = box(library, 0.2, 0.36 + (k % 3) * 0.06, 0.09, 16.7, by + 0.22, bz, k % 2 ? mats.paper : mats.corten, 0.6, 0.005, false);
    book.rotation.y = 0.1;
  }
  glassRail(library, new THREE.Vector3(6.1, FLOOR_Y + 4.46, -9.4), new THREE.Vector3(18.3, FLOOR_Y + 4.46, -9.4), mats);
  glassRail(library, new THREE.Vector3(6.1, FLOOR_Y + 4.46, -9.4), new THREE.Vector3(6.1, FLOOR_Y + 4.46, -0.9), mats);
  addExplode(library, new THREE.Vector3(0, 1, 0), 5.4);
  interior.add(library);

  // interior furniture, island counter, reading tables, chairs, exhibits
  const furniture = new THREE.Group();
  interior.add(furniture);
  const reception = new THREE.Group();
  const desk = box(reception, 4.8, 1.05, 1.2, 0, 0.53, 0, mats.wood, 2, 0.06);
  desk.castShadow = true;
  box(reception, 4.9, 0.06, 1.3, 0, 1.08, 0, mats.pavingDark, 2, 0.02);
  for (const x of [-1.5, 0, 1.5]) {
    box(reception, 0.05, 0.8, 1.26, x, 0.5, 0, mats.bronze, 1.2, 0.01);
  }
  reception.position.set(7.8, FLOOR_Y, 5.0);
  reception.rotation.y = -0.22;
  furniture.add(reception);

  const backBar = new THREE.Group();
  box(backBar, 6.4, 3.6, 0.36, 0, 1.8, 0, mats.woodDark, 2.4, 0.03);
  for (let i = 0; i < 5; i++) {
    box(backBar, 5.4, 0.05, 0.48, 0, 0.8 + i * 0.62, 0.1, mats.wood, 2, 0.01);
  }
  const barFins: THREE.BufferGeometry[] = [];
  for (let x = -3.1; x <= 3.1; x += 0.3) {
    const fin = new THREE.BoxGeometry(0.04, 3.4, 0.16);
    fin.translate(x, 1.7, 0.24);
    barFins.push(fin);
  }
  merged(backBar, barFins, mats.woodDark);
  backBar.position.set(7.8, FLOOR_Y, 0.6);
  furniture.add(backBar);

  // reading tables + chairs
  const chairGeo = (() => {
    const seat = rboxGeo(0.52, 0.06, 0.5, 0.03);
    seat.translate(0, 0.46, 0);
    const back = rboxGeo(0.5, 0.5, 0.05, 0.03);
    back.translate(0, 0.72, -0.22);
    const parts = [seat, back];
    for (const x of [-0.21, 0.21]) {
      for (const z of [-0.19, 0.19]) {
        const leg = new THREE.BoxGeometry(0.032, 0.46, 0.032);
        leg.translate(x, 0.23, z);
        parts.push(leg);
      }
    }
    return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)), false) ?? parts[0];
  })();
  for (const z of [2.2, 4.4]) {
    box(furniture, 6.4, 0.07, 1.15, -1.0, FLOOR_Y + 0.76, z, mats.wood, 2.2, 0.03);
    for (const lx of [-3.8, 1.8]) {
      box(furniture, 0.06, 0.72, 0.9, -1.0 + lx, FLOOR_Y + 0.38, z, mats.blackMetal, 1, 0.01);
    }
    for (const cx of [-3.2, -1.8, -0.4, 1.0]) {
      for (const side of [-0.85, 0.85]) {
        const chair = addMesh(furniture, chairGeo.clone(), mats.blackMetal);
        chair.position.set(cx, FLOOR_Y, z + side);
        chair.rotation.y = side > 0 ? Math.PI : 0;
      }
    }
    // table objects
    for (let i = 0; i < 3; i++) {
      const book = box(furniture, 0.42, 0.05, 0.3, -2.6 + i * 1.6, FLOOR_Y + 0.82, z - 0.12, mats.paper, 1, 0.005, false);
      book.rotation.y = 0.12 + i * 0.2;
    }
  }
  const pendants = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const x = -3.4 + i * 1.6;
    const cable = new THREE.CylinderGeometry(0.006, 0.006, 3.3, 4);
    cable.translate(x, FLOOR_Y + 6.9, 3.2);
    addMesh(pendants, cable, mats.blackMetal, false, false);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.6, 10), mats.warmLight);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(x, FLOOR_Y + 5.3, 3.2);
    pendants.add(bar);
  }
  interior.add(pendants);

  // lounge chairs
  for (const [x, z] of [
    [15.2, 6.0],
    [17.4, 6.0],
  ] as const) {
    const lounge = new THREE.Group();
    const seat = box(lounge, 1.35, 0.28, 0.9, 0, 0.35, 0, mats.fabric, 1.4, 0.08);
    seat.rotation.x = -0.12;
    const back = box(lounge, 1.35, 0.85, 0.22, 0, 0.7, -0.36, mats.fabric, 1.2, 0.07);
    back.rotation.x = 0.16;
    box(lounge, 1.1, 0.08, 0.7, 0, 0.18, 0.1, mats.blackMetal, 1, 0.02);
    lounge.position.set(x, FLOOR_Y, z);
    lounge.rotation.y = -0.7;
    furniture.add(lounge);
  }
  box(furniture, 1.9, 0.32, 1.0, 16.2, FLOOR_Y + 0.18, 4.4, mats.concrete, 1.4, 0.05);

  // exhibition plinths
  for (let i = 0; i < 3; i++) {
    const plinth = box(furniture, 1.05, 1.0 + i * 0.14, 1.05, -7.8 + i * 2.3, FLOOR_Y + (0.5 + i * 0.07), -4.2, mats.concretePale, 1.2, 0.03);
    plinth.castShadow = true;
    const vitrine = addMesh(furniture, rboxGeo(1.0, 0.9 + i * 0.05, 1.0, 0.02, 1), mats.glass, false, false);
    vitrine.position.set(-7.8 + i * 2.3, FLOOR_Y + 1.5 + i * 0.14, -4.2);
    const object = i === 0
      ? new THREE.SphereGeometry(0.22, 24, 16)
      : i === 1
        ? new THREE.TorusKnotGeometry(0.15, 0.05, 64, 8)
        : new THREE.ConeGeometry(0.22, 0.44, 20);
    addMesh(furniture, object, i === 1 ? mats.bronze : mats.paper).position.set(
      -7.8 + i * 2.3,
      FLOOR_Y + 1.24 + i * 0.12,
      -4.2,
    );
  }

  // mezzanine studies
  box(furniture, 5.2, 0.06, 1.0, -13.2, FLOOR_Y + 4.9, -2.4, mats.wood, 2, 0.02);
  for (const x of [-15.4, -11.0]) {
    box(furniture, 0.05, 0.68, 0.8, x, FLOOR_Y + 4.55, -2.4, mats.blackMetal, 1, 0.01);
  }
  glassRail(furniture, new THREE.Vector3(-19.7, FLOOR_Y + 4.2, -9.9), new THREE.Vector3(-19.7, FLOOR_Y + 4.2, 1.5), mats, 1.0);

  // interior lighting hardware
  const linearLightGeos: THREE.BufferGeometry[] = [];
  for (const z of [-5.2, 1.6, 5.0]) {
    const g = new THREE.BoxGeometry(16.0, 0.04, 0.075);
    g.translate(1.4, FLOOR_Y + 8.4, z);
    linearLightGeos.push(g);
  }
  for (const z of [-8.8, -6.0]) {
    const g = new THREE.BoxGeometry(11.0, 0.04, 0.07);
    g.translate(-13, FLOOR_Y + 7.5, z);
    linearLightGeos.push(g);
  }
  merged(interior, linearLightGeos, mats.warmLight, false);
  const lightSuspension: THREE.BufferGeometry[] = [];
  for (let z = -5.2; z <= 5.0; z += 3.4) {
    for (let x = -6; x <= 10; x += 4) {
      tubeGeos(lightSuspension, new THREE.Vector3(x, FLOOR_Y + 8.4, z), new THREE.Vector3(x, roofY(x, z) - 0.5, z), 0.006, 4);
    }
  }
  merged(interior, lightSuspension, mats.blackMetal, false);

  // wall-wash coves on core
  const coves: THREE.BufferGeometry[] = [];
  for (const y of [FLOOR_Y + 0.3, FLOOR_Y + 8.4]) {
    member(coves, new THREE.Vector3(-9.2, y, -9.6), new THREE.Vector3(-9.2, y, 0.2), 0.035, 0.02);
    member(coves, new THREE.Vector3(-16.9, y, 0.66), new THREE.Vector3(-9.5, y, 0.66), 0.035, 0.02);
  }
  merged(interior, coves, mats.warmLight, false);

  addExplode(furniture, new THREE.Vector3(0, 1, 0), 2.2);

  // interior lights (low count for perf)
  const interiorLights: { light: THREE.PointLight; base: number }[] = [];
  const interiorLampRefs: THREE.PointLight[] = [(globalThis as unknown as { __lantern: THREE.PointLight }).__lantern].filter(Boolean);
  const glowMaterials: THREE.MeshBasicMaterial[] = [mats.warmLight];
  const lightDefs: [number, number, number, number][] = [
    [6.8, 4.4, 4.6, 13],
    [-2.8, 4.4, 2.8, 11],
    [-13.4, 7.1, -4.0, 9],
    [14.8, 3.6, 4.6, 7],
    [5.5, 9.8, 2.0, 8],
  ];
  const dayFillDefs: [number, number, number, number][] = [
    [2.0, 7.8, -2.2, 4.5],
    [-9.0, 6.2, 3.4, 4.0],
    [12.5, 6.8, -3.0, 3.4],
  ];
  dayFillDefs.forEach(([x, y, z, base]) => {
    const light = new THREE.PointLight(0xfff0d2, base, 26, 2);
    light.position.set(x, y, z);
    root.add(light);
    glowMaterials.push(mats.warmLight);
  });
  lightDefs.forEach(([x, y, z, base]) => {
    const light = new THREE.PointLight(0xffc98f, 0, 15, 2);
    light.position.set(x, y, z);
    light.castShadow = false;
    root.add(light);
    interiorLights.push({ light, base });
  });

  // anchor detail: bolt cluster on a primary beam
  const bolts = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const b = new THREE.CylinderGeometry(0.055, 0.055, 0.1, 10);
    b.rotateX(Math.PI / 2);
    b.translate(-.7 + (i % 4) * 0.16, 0.2 + Math.floor(i / 4) * 0.16, 0);
    const m = addMesh(bolts, b, mats.steel);
    m.castShadow = false;
  }
  bolts.position.set(3.1, FLOOR_Y + 8.9, -9.17);
  details.add(bolts);

  // reparent the whole envelope into a floor-pivoted shell so it can be assembled
  while (envelope.children.length) {
    const child = envelope.children[0];
    envelope.remove(child);
    envelopeShell.add(child);
  }
  envelopeShell.position.y = FLOOR_Y;
  envelope.add(envelopeShell);
  const setEnvelope = (k: number) => {
    const s = THREE.MathUtils.clamp(k, 0.0001, 1);
    envelopeShell.scale.y = s;
    envelopeShell.visible = s > 0.04;
  };
  setEnvelope(0);

  const dispose = () => {
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
      }
    });
  };

  const setExplode = (factor: number) => {
    for (const item of explodeItems) {
      item.object.position.copy(item.base).addScaledVector(item.dir, factor * item.distance);
    }
  };

  const setInterior = (level: number) => {
    interiorLights.forEach(({ light, base }) => {
      light.intensity = base * (0.08 + level * 1.8);
    });
    interiorLampRefs.forEach((l) => { l.intensity = 28 * level; });
    mats.warmLight.color.setRGB(1.0, 0.82 + level * 0.06, 0.62 + level * 0.1);
    const shaftMat = shaft.material as THREE.ShaderMaterial;
    shaftMat.uniforms.uIntensity.value = 0.12 + level * 0.62;
  };

  return {
    root,
    site,
    structure,
    envelope,
    interior,
    roof,
    explodeItems,
    interiorLights,
    glowMaterials,
    localClippables,
    shaft,
    setExplode,
    setInterior,
    setEnvelope,
    dispose,
  };
}

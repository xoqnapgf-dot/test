import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Vec2 = [number, number];

export const PALETTE = {
  paper: 0xf1e8d6,
  cream: 0xeee2c9,
  ivory: 0xf6eedb,
  blush: 0xd9a993,
  salmon: 0xcc8b71,
  ochre: 0xd1ad6d,
  mustard: 0xc9a05a,
  sage: 0x9caa83,
  moss: 0x7f936c,
  grass: 0x99ab7c,
  grassDark: 0x7d9468,
  sand: 0xd7c6a2,
  sandDark: 0xbfa982,
  soil: 0x8f7459,
  rock: 0x8f8879,
  slate: 0x596e6d,
  slateDeep: 0x35494b,
  teal: 0x397a78,
  deep: 0x1f4b4d,
  foam: 0xdcece3,
  roofRed: 0xa95941,
  roofRust: 0x8d4b37,
  roofGreen: 0x4e6e60,
  roofSlate: 0x5f6a6a,
  brass: 0xb2935d,
  wood: 0x6c4c39,
  woodDark: 0x50382b,
  ink: 0x1d2b2b,
  navy: 0x2b3f56,
  hull: 0xf3ead7,
  lamp: 0xffc978,
  cable: 0xd9cbae,
} as const;

/** deterministic rng – the model must look identical on every load */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function rng() {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function between(rng: () => number, a: number, b: number) {
  return a + rng() * (b - a);
}

/** point-in-polygon on the x/z plane */
export function inPolygon(x: number, z: number, poly: Vec2[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const zi = poly[i][1];
    const xj = poly[j][0];
    const zj = poly[j][1];
    const intersect =
      zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function polygonShape(points: Vec2[], scale = 1, cx?: number, cz?: number) {
  const center = cx !== undefined && cz !== undefined
    ? [cx, cz]
    : points.reduce((acc, p) => [acc[0] + p[0] / points.length, acc[1] + p[1] / points.length], [0, 0]);
  const shape = new THREE.Shape();
  points.forEach(([x, z], i) => {
    const px = center[0] + (x - center[0]) * scale;
    const pz = center[1] + (z - center[1]) * scale;
    if (i === 0) shape.moveTo(px, -pz);
    else shape.lineTo(px, -pz);
  });
  shape.closePath();
  return shape;
}

/** extruded island / ground plate, returns a mesh with top + side materials */
export function extrudedLand(
  points: Vec2[],
  baseY: number,
  height: number,
  topMat: THREE.Material,
  sideMat: THREE.Material,
  scale = 1
) {
  const shape = polygonShape(points, scale);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.09,
    bevelSegments: 2,
    curveSegments: 4,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, baseY, 0);
  const mesh = new THREE.Mesh(geo, [topMat, sideMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function canopyTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);
  const cols = 2;
  const rows = 4;
  const rng = mulberry32(93);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const w = size / cols;
      const h = size / rows;
      const x = c * w + w * 0.27;
      const y = r * h + h * 0.24;
      const warm = rng();
      ctx.fillStyle = warm > 0.72 ? "rgba(255,255,255,0.98)" : warm > 0.3 ? "rgba(233,242,255,0.85)" : "rgba(255,241,214,0.55)";
      ctx.fillRect(x, y, w * 0.46, h * 0.46);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function plaqueTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  const grd = ctx.createLinearGradient(0, 0, 1600, 320);
  grd.addColorStop(0, "#a98a55");
  grd.addColorStop(0.5, "#c7ad7c");
  grd.addColorStop(1, "#957843");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 1600, 320);
  ctx.strokeStyle = "rgba(35,30,22,.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 1564, 284);
  ctx.strokeStyle = "rgba(255,247,225,.4)";
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 1540, 260);
  ctx.fillStyle = "#2c2b22";
  ctx.textAlign = "center";
  ctx.font = "600 78px Georgia, 'Times New Roman', serif";
  ctx.fillText("ВЛАДИВОСТОК", 800, 126);
  ctx.font = "500 44px 'Trebuchet MS', sans-serif";
  ctx.fillText("符拉迪沃斯托克 · 微缩城市沙盘", 800, 196);
  ctx.font = "400 30px 'Courier New', monospace";
  ctx.letterSpacing = "4px";
  ctx.fillStyle = "rgba(44,43,34,.78)";
  ctx.fillText("43°06′56″ N   131°53′07″ E     —     SCALE 1 : 2000", 800, 254);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function compassTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 512);
  const cx = 256;
  const cy = 256;
  ctx.strokeStyle = "rgba(239,233,216,.46)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 212, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 168, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const len = i % 8 === 0 ? 34 : i % 4 === 0 ? 20 : 10;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 168, cy + Math.sin(a) * 168);
    ctx.lineTo(cx + Math.cos(a) * (168 - len), cy + Math.sin(a) * (168 - len));
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(243,236,218,.7)";
  ctx.font = "500 36px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("С", cx, 108);
  ctx.fillText("В", 414, cy + 12);
  ctx.fillText("Ю", cx, 434);
  ctx.fillText("З", 98, cy + 12);
  ctx.beginPath();
  ctx.moveTo(256, 148);
  ctx.lineTo(274, 256);
  ctx.lineTo(256, 234);
  ctx.lineTo(238, 256);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** a thin beam between two points, useful for cables, rails and masts */
export function beamBetween(
  start: THREE.Vector3Like,
  end: THREE.Vector3Like,
  radius = 0.02,
  radialSegments = 4
) {
  const a = new THREE.Vector3(start.x, start.y, start.z);
  const b = new THREE.Vector3(end.x, end.y, end.z);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, radialSegments, 1);
  const mesh = new THREE.Mesh(geo);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

export function mergedMesh(
  meshes: THREE.Mesh[],
  material: THREE.Material,
  cast = true,
  receive = true
) {
  if (!meshes.length) return undefined;
  const geos = meshes.map((m) => {
    m.updateMatrix();
    const g = m.geometry.clone();
    g.applyMatrix4(m.matrix);
    return g;
  });
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!merged) return undefined;
  const mesh = new THREE.Mesh(merged, material);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

/** flat ribbon that follows a curve on the ground */
export function ribbonGeometry(points: Vec2[], width = 0.32, y = 1.06) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, y, z))
  );
  const samples = curve.getPoints(80);
  const verts: number[] = [];
  const indices: number[] = [];
  const uvs: number[] = [];
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i];
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(samples.length - 1, i + 1)];
    const tangent = next.clone().sub(prev).setY(0).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).multiplyScalar(width / 2);
    verts.push(p.x + normal.x, y, p.z + normal.z, p.x - normal.x, y, p.z - normal.z);
    const v = i / (samples.length - 1);
    uvs.push(0, v, 1, v);
    if (i < samples.length - 1) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geo, curve };
}

export function disposeObject(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(material)) {
      material.forEach((m) => {
        disposeMaterial(m);
      });
    } else if (material) {
      disposeMaterial(material);
    }
  });
}

function disposeMaterial(material: THREE.Material) {
  const m = material as THREE.Material & { [key: string]: unknown };
  Object.keys(m).forEach((key) => {
    const value = m[key];
    if (value instanceof THREE.Texture) value.dispose();
  });
  material.dispose();
}

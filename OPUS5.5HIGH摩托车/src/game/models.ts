import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// ------------------------------------------------------------------ shared materials
export const gradientMap = (() => {
  const data = new Uint8Array([86, 150, 214, 255]);
  const t = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
})();

export const toonVC = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap });
export const toonCharred = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap, color: "#4b3d39" });
export const toonFlash = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap, emissive: "#ffffff", emissiveIntensity: 0.75 });

const outlineVS = /* glsl */ `
  uniform float thickness;
  void main() {
    vec3 p = position + normal * thickness;
    vec4 wp = vec4(p, 1.0);
    #ifdef USE_INSTANCING
      wp = instanceMatrix * wp;
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * wp;
  }
`;
const outlineFS = /* glsl */ `
  uniform vec3 color;
  void main() { gl_FragColor = vec4(color, 1.0); }
`;
export const makeOutlineMaterial = (thickness: number, color = "#2b1612") =>
  new THREE.ShaderMaterial({
    uniforms: { thickness: { value: thickness }, color: { value: new THREE.Color(color) } },
    vertexShader: outlineVS,
    fragmentShader: outlineFS,
    side: THREE.BackSide,
  });
export const outlineVehicle = makeOutlineMaterial(0.055);
export const outlineWorld = makeOutlineMaterial(0.11);
export const outlineProp = makeOutlineMaterial(0.07);

// ------------------------------------------------------------------ part builder
type V3 = [number, number, number];

/** Collects primitive geometries with per-part colours and merges them into one draw call. */
export class Parts {
  private geos: THREE.BufferGeometry[] = [];

  add(geo: THREE.BufferGeometry, color: THREE.ColorRepresentation, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    geo.dispose();
    const count = g.attributes.position.count;
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...pos),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
      new THREE.Vector3(...scale),
    );
    g.applyMatrix4(m);
    const c = new THREE.Color(color);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    for (const key of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(key)) g.deleteAttribute(key);
    this.geos.push(g);
    return this;
  }

  box(w: number, h: number, d: number, color: THREE.ColorRepresentation, pos: V3, rot: V3 = [0, 0, 0]) {
    return this.add(new THREE.BoxGeometry(w, h, d), color, pos, rot);
  }
  cyl(rt: number, rb: number, h: number, seg: number, color: THREE.ColorRepresentation, pos: V3, rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, pos, rot, scale);
  }
  sphere(r: number, color: THREE.ColorRepresentation, pos: V3, scale: V3 = [1, 1, 1], ws = 12, hs = 9) {
    return this.add(new THREE.SphereGeometry(r, ws, hs), color, pos, [0, 0, 0], scale);
  }

  get empty() {
    return this.geos.length === 0;
  }

  build(): THREE.BufferGeometry {
    const merged = mergeGeometries(this.geos, false);
    this.geos.forEach((g) => g.dispose());
    this.geos = [];
    if (!merged) throw new Error("mergeGeometries failed");
    merged.computeBoundingSphere();
    return merged;
  }
}

/** Smooth-normal hull for crack-free outlines on hard-edged merged geometry. */
export function outlineGeometry(g: THREE.BufferGeometry) {
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", g.attributes.position.clone());
  const merged = mergeVertices(o, 1e-3);
  merged.computeVertexNormals();
  o.dispose();
  return merged;
}

export function toonMesh(geo: THREE.BufferGeometry, outline: THREE.Material | null, castShadow = true) {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(geo, toonVC);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  group.add(mesh);
  if (outline) {
    const o = new THREE.Mesh(outlineGeometry(geo), outline);
    group.add(o);
  }
  return { group, mesh };
}

// ------------------------------------------------------------------ procedural textures
function canvasTexture(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const c = cv.getContext("2d")!;
  draw(c, size);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const glowTexture = canvasTexture(64, (c, s) => {
  const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, s, s);
});

export const ringTexture = canvasTexture(128, (c, s) => {
  c.translate(s / 2, s / 2);
  c.strokeStyle = "rgba(255,255,255,0.95)";
  c.lineWidth = 7;
  c.beginPath();
  c.arc(0, 0, s * 0.4, 0, Math.PI * 2);
  c.stroke();
  // direction chevron
  c.fillStyle = "rgba(255,255,255,0.95)";
  c.beginPath();
  c.moveTo(s * 0.49, 0);
  c.lineTo(s * 0.4, -s * 0.07);
  c.lineTo(s * 0.4, s * 0.07);
  c.closePath();
  c.fill();
  for (let i = 0; i < 12; i++) {
    c.rotate(Math.PI / 6);
    c.fillRect(s * 0.3, -2, s * 0.05, 4);
  }
});

// ------------------------------------------------------------------ vehicles
export interface VehicleModel {
  root: THREE.Group;
  tilt: THREE.Group;
  body: THREE.Mesh;
  rider?: THREE.Group;
  wheels: THREE.Object3D[];
  lightA?: THREE.Mesh;
  lightB?: THREE.Mesh;
  glow?: THREE.Mesh;
  glowMat?: THREE.MeshBasicMaterial;
}

const lightRed = new THREE.MeshBasicMaterial({ color: "#ff2a2a" });
const lightBlue = new THREE.MeshBasicMaterial({ color: "#2f7dff" });

let bikeWheelGeo: { rear: THREE.BufferGeometry; front: THREE.BufferGeometry } | null = null;
function wheelGeos() {
  if (bikeWheelGeo) return bikeWheelGeo;
  const mk = (r: number, w: number) => {
    const p = new Parts();
    p.cyl(r, r, w, 14, "#25212a", [0, 0, 0], [Math.PI / 2, 0, 0]);
    p.cyl(r * 0.55, r * 0.55, w + 0.04, 10, "#cfd6de", [0, 0, 0], [Math.PI / 2, 0, 0]);
    p.box(r * 1.3, r * 0.16, w + 0.06, "#8d96a3", [0, 0, 0]);
    p.box(r * 0.16, r * 1.3, w + 0.06, "#8d96a3", [0, 0, 0]);
    return p.build();
  };
  bikeWheelGeo = { rear: mk(0.46, 0.38), front: mk(0.4, 0.3) };
  return bikeWheelGeo;
}

interface BikePalette {
  frame: string;
  tank: string;
  accent: string;
  jacket: string;
  pants: string;
  helmet: string;
  helmetStripe: string;
  visor: string;
  police: boolean;
}

export const OUTLAW: BikePalette = {
  frame: "#2b2a33",
  tank: "#ef3e2c",
  accent: "#ffd23f",
  jacket: "#16b3a3",
  pants: "#2c3a63",
  helmet: "#ffd23f",
  helmetStripe: "#ef3e2c",
  visor: "#1c2433",
  police: false,
};

export const INTERCEPTOR: BikePalette = {
  frame: "#17181e",
  tank: "#f1f3f6",
  accent: "#ffb42a",
  jacket: "#1d2a4a",
  pants: "#151c30",
  helmet: "#f6f7f9",
  helmetStripe: "#2f7dff",
  visor: "#141a24",
  police: true,
};

export function buildBike(pal: BikePalette): VehicleModel {
  const root = new THREE.Group();
  const tilt = new THREE.Group();
  root.add(tilt);

  const b = new Parts();
  // frame / engine
  b.box(1.35, 0.26, 0.3, pal.frame, [0, 0.62, 0]);
  b.box(0.58, 0.44, 0.44, "#454550", [-0.05, 0.56, 0]);
  for (let i = 0; i < 3; i++) b.box(0.06, 0.3, 0.5, "#c9d1da", [-0.2 + i * 0.13, 0.66, 0]);
  // tank + decal
  b.sphere(0.37, pal.tank, [0.25, 1.0, 0], [1.4, 0.72, 0.82]);
  b.box(0.56, 0.07, 0.2, pal.accent, [0.25, 1.24, 0]);
  if (pal.police) b.box(0.3, 0.3, 0.64, pal.accent, [0.25, 0.98, 0]);
  // seat
  b.box(0.64, 0.15, 0.44, "#2a1f1d", [-0.4, 1.0, 0]);
  b.box(0.18, 0.24, 0.42, "#2a1f1d", [-0.72, 1.08, 0]);
  // fenders
  b.box(0.75, 0.08, 0.42, pal.tank, [-0.82, 0.98, 0], [0, 0, -0.18]);
  b.box(0.52, 0.07, 0.34, pal.tank, [0.95, 0.9, 0], [0, 0, 0.28]);
  // forks + bars
  for (const z of [-0.17, 0.17]) b.cyl(0.05, 0.05, 0.9, 6, "#c9d1da", [0.84, 0.92, z], [0, 0, -0.38]);
  b.box(0.08, 0.08, 0.98, "#222228", [0.64, 1.42, 0]);
  for (const z of [-0.5, 0.5]) b.box(0.13, 0.11, 0.13, pal.accent, [0.64, 1.42, z]);
  // headlight
  b.cyl(0.19, 0.19, 0.1, 12, "#c9d1da", [0.84, 1.18, 0], [0, 0, Math.PI / 2]);
  b.cyl(0.15, 0.15, 0.12, 12, "#fff4c2", [0.89, 1.18, 0], [0, 0, Math.PI / 2]);
  // exhausts
  for (const z of [-0.31, 0.31]) {
    b.cyl(0.09, 0.11, 1.15, 8, "#d3dae2", [-0.45, 0.55, z], [0, 0, Math.PI / 2]);
    b.cyl(0.1, 0.1, 0.06, 8, "#2a2a30", [-1.04, 0.55, z], [0, 0, Math.PI / 2]);
  }
  b.box(0.06, 0.12, 0.24, "#ff3b30", [-1.17, 1.02, 0]);
  if (pal.police) {
    b.box(0.07, 0.42, 0.62, "#bfe6ff", [0.82, 1.58, 0], [0, 0, -0.32]);
    b.box(0.5, 0.3, 0.8, "#f1f3f6", [-0.9, 0.82, 0]);
    b.box(0.3, 0.1, 0.5, "#2a2d35", [-0.95, 1.2, 0]);
  }
  const bodyGeo = b.build();
  const body = toonMesh(bodyGeo, outlineVehicle);
  tilt.add(body.group);

  // rider (separate so it can lean further than the bike)
  const r = new Parts();
  r.box(0.44, 0.3, 0.44, pal.pants, [-0.34, 1.24, 0]);
  for (const z of [-0.27, 0.27]) {
    r.box(0.52, 0.18, 0.19, pal.pants, [0.0, 1.07, z], [0, 0, -0.5]);
    r.box(0.24, 0.26, 0.21, "#3a2418", [0.26, 0.77, z * 1.08]);
  }
  r.box(0.44, 0.64, 0.54, pal.jacket, [-0.12, 1.64, 0], [0, 0, -0.58]);
  if (!pal.police) r.box(0.12, 0.5, 0.56, "#ffd23f", [-0.32, 1.62, 0], [0, 0, -0.58]);
  for (const z of [-0.33, 0.33]) {
    r.box(0.64, 0.17, 0.17, pal.jacket, [0.26, 1.6, z], [0, 0, 0.35]);
    r.box(0.15, 0.15, 0.15, "#222226", [0.58, 1.45, z * 1.25]);
  }
  r.sphere(0.36, pal.helmet, [0.12, 2.06, 0]);
  r.box(0.18, 0.21, 0.5, pal.visor, [0.37, 2.04, 0]);
  r.box(0.06, 0.06, 0.22, "#9fe3ff", [0.47, 2.1, 0.1]);
  r.box(0.62, 0.07, 0.14, pal.helmetStripe, [0.08, 2.39, 0]);
  if (!pal.police) {
    // flapping-scarf silhouette
    r.box(0.5, 0.08, 0.2, "#ef3e2c", [-0.38, 1.9, 0.05], [0, 0.25, 0.25]);
  }
  const riderGroup = new THREE.Group();
  riderGroup.add(toonMesh(r.build(), outlineVehicle).group);
  tilt.add(riderGroup);

  const wg = wheelGeos();
  const wheels: THREE.Object3D[] = [];
  const rear = toonMesh(wg.rear, outlineVehicle).group;
  rear.position.set(-0.78, 0.46, 0);
  const front = toonMesh(wg.front, outlineVehicle).group;
  front.position.set(0.98, 0.4, 0);
  tilt.add(rear, front);
  wheels.push(rear, front);

  // toy proportions: bikes are drawn 20% larger than their physics footprint for readability
  tilt.scale.setScalar(1.2);
  const model: VehicleModel = { root, tilt, body: body.mesh, rider: riderGroup, wheels };

  if (pal.police) {
    const lg = new THREE.BoxGeometry(0.16, 0.16, 0.2);
    const la = new THREE.Mesh(lg, lightRed);
    la.position.set(-0.95, 1.33, 0.16);
    const lb = new THREE.Mesh(lg, lightBlue);
    lb.position.set(-0.95, 1.33, -0.16);
    tilt.add(la, lb);
    model.lightA = la;
    model.lightB = lb;
    addGlow(model, 3.8);
  }
  return model;
}

let cruiserGeo: THREE.BufferGeometry | null = null;
let cruiserOutline: THREE.BufferGeometry | null = null;
function getCruiserGeo() {
  if (cruiserGeo && cruiserOutline) return { geo: cruiserGeo, outline: cruiserOutline };
  const p = new Parts();
  const black = "#1d2230";
  const white = "#f4f6f8";
  const glass = "#2b3b52";
  p.box(4.3, 0.76, 2.1, black, [0, 0.76, 0]);
  p.box(1.95, 0.6, 2.15, white, [-0.12, 0.78, 0]);
  p.box(0.42, 0.42, 2.19, "#ffc83d", [-0.12, 0.84, 0]);
  p.box(1.25, 0.12, 1.7, black, [1.45, 1.18, 0]);
  p.box(2.15, 0.74, 1.84, white, [-0.28, 1.5, 0]);
  p.box(1.66, 0.42, 1.9, glass, [-0.28, 1.52, 0]);
  p.box(0.1, 0.6, 1.68, glass, [0.8, 1.47, 0], [0, 0, -0.5]);
  p.box(0.1, 0.56, 1.68, glass, [-1.36, 1.47, 0], [0, 0, 0.5]);
  p.box(1.95, 0.12, 1.72, white, [-0.32, 1.9, 0]);
  p.box(0.2, 0.58, 1.74, "#15171c", [2.25, 0.8, 0]);
  for (const z of [-0.55, 0.55]) p.box(0.14, 0.74, 0.14, "#15171c", [2.27, 0.92, z]);
  for (const z of [-0.64, 0.64]) {
    p.box(0.08, 0.2, 0.46, "#fff3b0", [2.16, 0.98, z]);
    p.box(0.08, 0.2, 0.46, "#ff3b30", [-2.16, 0.98, z]);
  }
  p.box(0.16, 0.26, 2.04, "#15171c", [-2.2, 0.56, 0]);
  p.box(0.46, 0.16, 1.56, "#2a2d35", [-0.32, 2.03, 0]);
  for (const x of [-1.38, 1.38])
    for (const z of [-1.02, 1.02]) {
      p.cyl(0.52, 0.52, 0.44, 12, "#1d1b20", [x, 0.52, z], [Math.PI / 2, 0, 0]);
      p.cyl(0.24, 0.24, 0.46, 8, "#c8ccd2", [x, 0.52, z], [Math.PI / 2, 0, 0]);
    }
  cruiserGeo = p.build();
  cruiserOutline = outlineGeometry(cruiserGeo);
  return { geo: cruiserGeo, outline: cruiserOutline };
}

export function buildCruiser(): VehicleModel {
  const root = new THREE.Group();
  const tilt = new THREE.Group();
  root.add(tilt);
  const { geo, outline } = getCruiserGeo();
  const body = new THREE.Mesh(geo, toonVC);
  body.castShadow = true;
  body.receiveShadow = true;
  tilt.add(body, new THREE.Mesh(outline, outlineVehicle));
  const lg = new THREE.BoxGeometry(0.4, 0.22, 0.68);
  const la = new THREE.Mesh(lg, lightRed);
  la.position.set(-0.32, 2.2, 0.4);
  const lb = new THREE.Mesh(lg, lightBlue);
  lb.position.set(-0.32, 2.2, -0.4);
  tilt.add(la, lb);
  const model: VehicleModel = { root, tilt, body, wheels: [], lightA: la, lightB: lb };
  addGlow(model, 6.5);
  return model;
}

function addGlow(model: VehicleModel, size: number) {
  const mat = new THREE.MeshBasicMaterial({
    map: glowTexture,
    color: "#ff2a2a",
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.06;
  glow.renderOrder = 2;
  model.root.add(glow);
  model.glow = glow;
  model.glowMat = mat;
}

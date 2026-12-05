import * as THREE from "three";
import type { MaterialLibrary } from "./materials";

/* ------------------------------------------------------------------ */
/* deterministic value noise                                           */
/* ------------------------------------------------------------------ */
function hash2(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
function smooth(t: number) {
  return t * t * (3 - 2 * t);
}
function noise2(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = smooth(xf);
  const v = smooth(yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}
function fbm(x: number, y: number, oct = 4) {
  let val = 0;
  let amp = 0.5;
  let fx = x;
  let fy = y;
  for (let i = 0; i < oct; i++) {
    val += amp * noise2(fx, fy);
    fx *= 2.02;
    fy *= 2.02;
    amp *= 0.5;
  }
  return val;
}

export function landHeight(x: number, z: number) {
  // A headland: sea to the south, east and west; a wooded ridge to the north.
  const shoreFront = 21.0 + Math.sin(x * 0.041 + 0.4) * 2.8 + Math.sin(x * 0.013 + 1.4) * 2.2;
  const front = smooth(Math.min(1, Math.max(0, (shoreFront - z) / 12)));
  const lateral = 1 - smooth(Math.min(1, Math.max(0, (Math.abs(x) - 108) / 74)));
  const mask = front * lateral;
  const base = 2.2 + 3.1 * smooth(Math.min(1, Math.max(0, (-z - 12) / 92))) + 2.0 * smooth(Math.min(1, Math.max(0, (-x - 40) / 120)));
  const undulation = (fbm(x * 0.022 + 5, z * 0.022 + 2) - 0.5) * 3.2;
  const dunes = Math.max(0, 1 - Math.abs(z - 16) / 17) * 0.5 * Math.sin(x * 0.09 + 1.2);
  const ridge = Math.exp(-Math.pow((z + 118) / 58, 2)) * (4.5 + fbm(x * 0.017, 1.2) * 8.0);
  let land = base + undulation + dunes + ridge;
  land = land * mask - 3.4 * (1 - mask);
  // level building pad
  const inX = 1 - smooth(Math.min(1, Math.max(0, (Math.abs(x) - 32) / 9)));
  const inZ = 1 - smooth(Math.min(1, Math.max(0, (Math.abs(z - 1) - 24) / 9)));
  const pad = inX * inZ;
  const padHeight = 0.42 + (fbm(x * 0.22, z * 0.22) - 0.5) * 0.1;
  return land * (1 - pad) + padHeight * pad;
}

/* ------------------------------------------------------------------ */
/* sky                                                                 */
/* ------------------------------------------------------------------ */
type SkyUniforms = {
  uSunDir: { value: THREE.Vector3 };
  uTime: { value: number };
  uCloud: { value: number };
  uWind: { value: number };
  uZenith: { value: THREE.Color };
  uHorizon: { value: THREE.Color };
  uGround: { value: THREE.Color };
  uSunColor: { value: THREE.Color };
  uSunStrength: { value: number };
  uNight: { value: number };
};

function createSky() {
  const uniforms: SkyUniforms = {
    uSunDir: { value: new THREE.Vector3(0.3, 0.5, 0.7).normalize() },
    uTime: { value: 0 },
    uCloud: { value: 0.35 },
    uWind: { value: 0.3 },
    uZenith: { value: new THREE.Color("#4b7190") },
    uHorizon: { value: new THREE.Color("#d9d7c6") },
    uGround: { value: new THREE.Color("#1a2422") },
    uSunColor: { value: new THREE.Color("#fff2d8") },
    uSunStrength: { value: 1 },
    uNight: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){
        vDir = position;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uSunDir;
      uniform float uTime, uCloud, uWind, uSunStrength, uNight;
      uniform vec3 uZenith, uHorizon, uGround, uSunColor;
      varying vec3 vDir;

      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123); }
      float noise(vec2 p){
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
      }
      float fbm(vec2 p){
        float v = 0.0; float a = 0.5;
        for(int i=0;i<6;i++){ v += a*noise(p); p *= 2.04; a *= 0.48; }
        return v;
      }

      void main(){
        vec3 dir = normalize(vDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 sun = normalize(uSunDir);

        // ── Rayleigh-style gradient: zenith → mid → horizon ──
        float tZen = pow(h, 0.38);
        float tMid = pow(h, 1.1);
        vec3 col = mix(uHorizon, uZenith, tZen * 0.78 + tMid * 0.22);

        // Mie-like horizon haze band (cool blue, not grey)
        float haze = pow(1.0 - h, 14.0);
        col = mix(col, mix(uHorizon, vec3(0.58,0.66,0.68), 0.32), haze * 0.52);

        // ── sun glow + disc + aureole ──
        float mu = clamp(dot(dir, sun), 0.0, 1.0);

        // broad aureole (soft glow around sun, spreads through atmosphere)
        float aureole = pow(mu, 6.0) * 0.12 + pow(mu, 18.0) * 0.22;
        col += uSunColor * aureole * uSunStrength;

        // tight disc glow
        col += uSunColor * pow(mu, 120.0) * 0.52 * uSunStrength;

        // sharp disc edge
        col += uSunColor * smoothstep(0.99935, 0.99985, mu) * 5.0 * uSunStrength;

        // ── clouds ──
        if (dir.y > 0.004) {
          // project onto a plane slightly above the viewer
          vec2 base = dir.xz / (dir.y + 0.085);
          vec2 wind = vec2(uTime * 0.0034, uTime * 0.0012) * (0.5 + uWind);

          float n1 = fbm(base * 0.52 + wind);
          float n2 = fbm(base * 1.58 - wind * 1.3 + 7.3);
          float n3 = fbm(base * 3.6 + wind * 2.1);

          float field = n1 * 0.62 + n2 * 0.28 + n3 * 0.10;

          // sharpened threshold for cumulus edges
          float threshold = 0.56 - uCloud * 0.22;
          float cloud = smoothstep(threshold, threshold + 0.13, field);

          // thin cirrus layer above (much higher, streaky)
          float cirrus = smoothstep(0.58, 0.76, fbm(base * 2.4 + wind * 1.6 + 4.2)) * 0.32;

          float altitudeFade = smoothstep(0.004, 0.11, dir.y);
          cloud = clamp(cloud + cirrus * uCloud, 0.0, 1.0) * altitudeFade;

          // cloud lighting: sun-facing bright rim, shadowed underside
          float lit = pow(clamp(dot(dir, sun), 0.0, 1.0), 2.8);
          float rim = smoothstep(threshold, threshold + 0.045, field)
                    - smoothstep(threshold + 0.045, threshold + 0.13, field);
          float selfShadow = smoothstep(threshold, threshold + 0.08, field);

          vec3 cloudShadow = mix(uHorizon * 0.44, uZenith * 0.68, 0.52);
          vec3 cloudMid = mix(cloudShadow, uSunColor * 1.08, lit * 0.72 + 0.12);
          vec3 cloudLit = mix(cloudMid, uSunColor * 1.55, rim * (0.18 + lit * 0.32));
          cloudLit += uSunColor * selfShadow * lit * 0.18;

          col = mix(col, cloudLit, cloud * 0.86);
        }

        // ── stars (only deep night) ──
        if (uNight > 0.38 && dir.y > 0.08) {
          vec2 sp = dir.xz / (dir.y + 0.18) * 110.0;
          float star = step(0.9982, hash(floor(sp))) * (0.35 + 0.65 * hash(floor(sp) + 4.2));
          col += vec3(0.72,0.82,1.0) * star * smoothstep(0.38, 0.92, uNight) * 0.72;
        }

        // ── below horizon: sea haze ──
        if (dir.y < 0.0) {
          float seaDepth = smoothstep(0.0, -0.18, dir.y);
          vec3 seaHaze = mix(uHorizon * 0.72, uGround, seaDepth);
          col = mix(col, seaHaze, seaDepth);
        }

        // dither to kill banding in the gradient
        float dither = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) / 220.0;
        gl_FragColor = vec4(max(col + dither, 0.0), 1.0);
      }
    `,
  });
  const geo = new THREE.SphereGeometry(700, 48, 32);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -20;
  return { mesh, mat, uniforms };
}

/* ------------------------------------------------------------------ */
/* geometry helpers                                                    */
/* ------------------------------------------------------------------ */
function taperedTube(
  geos: THREE.BufferGeometry[],
  a: THREE.Vector3,
  b: THREE.Vector3,
  r0: number,
  r1: number,
  radial = 6,
) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 1e-5) return;
  const geo = new THREE.CylinderGeometry(r1, r0, len, radial, 1, false);
  geo.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  geo.applyQuaternion(q);
  geo.translate(a.x, a.y, a.z);
  geos.push(geo);
}

function buildTree(
  mats: MaterialLibrary,
  seed: number,
  treeHeight: number,
  kind: "pine" | "broadleaf",
) {
  const rand = (() => {
    let s = seed;
    return () => {
      s = (s * 16807 + 13) % 2147483647;
      return s / 2147483647;
    };
  })();
  const group = new THREE.Group();
  const branchGeos: THREE.BufferGeometry[] = [];
  const tips: { p: THREE.Vector3; d: number }[] = [];
  const leafRand = rand;

  const grow = (
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    length: number,
    radius: number,
    depth: number,
  ) => {
    const end = origin.clone().addScaledVector(dir, length);
    taperedTube(branchGeos, origin, end, radius, radius * 0.68, depth < 2 ? 7 : 4);
    if (depth >= (kind === "pine" ? 3 : 2)) {
      tips.push({ p: end.clone(), d: depth });
    }
    if (depth > 4 || radius < 0.012) return;
    const branches = kind === "pine" ? 3 : 2 + Math.floor(rand() * 2);
    for (let i = 0; i < branches; i++) {
      const angle = rand() * Math.PI * 2;
      const spread = kind === "pine" ? 0.58 : 0.94;
      const nd = new THREE.Vector3(
        dir.x * 0.52 + Math.cos(angle) * spread * (0.55 + rand() * 0.7),
        dir.y * (kind === "pine" ? 0.72 : 0.5) + (rand() - 0.2) * 0.5,
        dir.z * 0.52 + Math.sin(angle) * spread * (0.55 + rand() * 0.7),
      ).normalize();
      grow(end, nd, length * (0.58 + rand() * 0.24), radius * 0.62, depth + 1);
    }
  };

  const trunkLen = treeHeight * (kind === "pine" ? 0.42 : 0.28);
  grow(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), trunkLen, treeHeight * 0.032, 0);
  if (kind === "pine") {
    for (let i = 0; i < 4; i++) {
      const y = treeHeight * (0.3 + i * 0.12);
      const a = rand() * Math.PI * 2;
      grow(
        new THREE.Vector3(0, y, 0),
        new THREE.Vector3(Math.cos(a) * 0.8, 0.5, Math.sin(a) * 0.8).normalize(),
        treeHeight * 0.2,
        treeHeight * 0.012,
        2,
      );
    }
  }
  const branchMesh = new THREE.Mesh(
    (() => {
      // local import avoided: merge by adding geometries as a single buffer manually
      const merged = mergeGeometriesSafe(branchGeos);
      return merged;
    })(),
    new THREE.MeshStandardMaterial({ color: 0x5c5044, roughness: 0.94, metalness: 0 }),
  );
  branchMesh.castShadow = true;
  branchMesh.receiveShadow = true;
  group.add(branchMesh);

  // foliage cards
  const count = Math.floor(tips.length * (kind === "pine" ? 9 : 11)) + 42;
  const leafGeo = new THREE.PlaneGeometry(1.0, 1.0);
  const leafMesh = new THREE.InstancedMesh(leafGeo, mats.foliage, count);
  leafMesh.frustumCulled = false;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const tip = tips[Math.floor(rand() * tips.length)] ?? { p: new THREE.Vector3(0, treeHeight * 0.6, 0), d: 3 };
    const radius = treeHeight * (kind === "pine" ? 0.15 : 0.22) * (0.4 + rand());
    const a = rand() * Math.PI * 2;
    const b = (rand() - 0.5) * Math.PI;
    const p = new THREE.Vector3(
      tip.p.x + Math.cos(a) * Math.cos(b) * radius,
      tip.p.y + Math.sin(b) * radius * (kind === "pine" ? 0.5 : 0.7) - rand() * treeHeight * 0.1,
      tip.p.z + Math.sin(a) * Math.cos(b) * radius,
    );
    e.set((rand() - 0.5) * 1.4, rand() * Math.PI * 2, (rand() - 0.5) * 0.9);
    q.setFromEuler(e);
    const s = treeHeight * (0.13 + rand() * 0.1);
    m.compose(p, q, new THREE.Vector3(s, s, s));
    leafMesh.setMatrixAt(i, m);
    color.setHSL(0.235 + leafRand() * 0.035, 0.22 + leafRand() * 0.14, 0.3 + leafRand() * 0.14);
    leafMesh.setColorAt(i, color);
  }
  leafMesh.instanceMatrix.needsUpdate = true;
  if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
  group.add(leafMesh);
  return { group, tips };
}

function mergeGeometriesSafe(geos: THREE.BufferGeometry[]) {
  // small local merge to keep tree creation independent
  const patched = geos.map((g) => {
    if (!g.getAttribute("uv")) {
      const n = g.getAttribute("position").count;
      g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    }
    return g.index ? g.toNonIndexed() : g;
  });
  const merged = mergeManual(patched);
  return merged;
}

export function sanitizeNormals(geo: THREE.BufferGeometry) {
  const n = geo.getAttribute("normal") as THREE.BufferAttribute | undefined;
  if (!n) return geo;
  for (let i = 0; i < n.count; i++) {
    const x = n.getX(i);
    const y = n.getY(i);
    const z = n.getZ(i);
    // degenerate triangles yield zero-length (or NaN) normals after
    // computeVertexNormals — those NaNs flow into lighting and paint
    // flickering black patches. Replace with a safe up vector.
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || x * x + y * y + z * z < 1e-8) {
      n.setXYZ(i, 0, 1, 0);
    }
  }
  n.needsUpdate = true;
  return geo;
}

function mergeManual(geos: THREE.BufferGeometry[]) {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  for (const g of geos) {
    const p = g.getAttribute("position");
    const n = g.getAttribute("normal");
    const u = g.getAttribute("uv");
    for (let i = 0; i < p.count; i++) {
      positions.push(p.getX(i), p.getY(i), p.getZ(i));
      if (n) normals.push(n.getX(i), n.getY(i), n.getZ(i));
      if (u) uvs.push(u.getX(i), u.getY(i));
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  if (normals.length === positions.length) geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  else geo.computeVertexNormals();
  if (uvs.length / 2 === positions.length / 3) geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  return sanitizeNormals(geo);
}

/* ------------------------------------------------------------------ */
/* environment                                                         */
/* ------------------------------------------------------------------ */
export interface SunReport {
  elevation: number;
  azimuth: number;
  kelvin: number;
  intensity: number;
  hour: number;
}

export interface EnvironmentOptions {
  hour: number;
  wind: number;
  cloud: number;
  fog: number;
}

export interface EnvironmentSystem {
  root: THREE.Group;
  sunLight: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  sky: THREE.Mesh;
  water: THREE.Mesh;
  windUniforms: { uTime: { value: number }; uWind: { value: number } };
  update: (elapsed: number, opts: EnvironmentOptions) => SunReport;
  setQuality: (quality: "high" | "balanced" | "fast") => void;
  reflectionEnabled: (on: boolean) => void;
  dispose: () => void;
}

const skyKeys = [
  { h: 0, zen: "#060d17", hor: "#101c26", sun: "#7e94ae", ground: "#070b0c", hemiSky: "#141f2e", hemiGround: "#070a09" },
  { h: 4.6, zen: "#0a1624", hor: "#223242", sun: "#859cb8", ground: "#0a1012", hemiSky: "#1c2e42", hemiGround: "#090d0c" },
  { h: 5.6, zen: "#3e5f80", hor: "#f0a878", sun: "#ffab6e", ground: "#262520", hemiSky: "#5c6d84", hemiGround: "#292722" },
  { h: 7.2, zen: "#4c82b2", hor: "#e8c4a0", sun: "#ffd09a", ground: "#323830", hemiSky: "#94aab8", hemiGround: "#424436" },
  { h: 12, zen: "#2e6fa8", hor: "#c2d6d4", sun: "#fff2d6", ground: "#445040", hemiSky: "#b2c6d0", hemiGround: "#4e4e3c" },
  { h: 16, zen: "#2f6c9c", hor: "#e0c8a4", sun: "#ffe2b8", ground: "#444c3e", hemiSky: "#a8b8c0", hemiGround: "#524e3e" },
  { h: 17.6, zen: "#386290", hor: "#f8b882", sun: "#ffaa58", ground: "#343830", hemiSky: "#98a4b0", hemiGround: "#423e32" },
  { h: 19, zen: "#234468", hor: "#c09a8c", sun: "#e09878", ground: "#1a2020", hemiSky: "#4e6274", hemiGround: "#222622" },
  { h: 20.3, zen: "#1c3654", hor: "#5c6878", sun: "#8498b4", ground: "#0c1214", hemiSky: "#2a3c52", hemiGround: "#0e1314" },
  { h: 24, zen: "#060d17", hor: "#101c26", sun: "#7e94ae", ground: "#070b0c", hemiSky: "#141f2e", hemiGround: "#070a09" },
];

function sampleSky(hour: number) {
  let a = skyKeys[0];
  let b = skyKeys[skyKeys.length - 1];
  for (let i = 0; i < skyKeys.length - 1; i++) {
    if (hour >= skyKeys[i].h && hour <= skyKeys[i + 1].h) {
      a = skyKeys[i];
      b = skyKeys[i + 1];
      break;
    }
  }
  const t = THREE.MathUtils.clamp((hour - a.h) / Math.max(0.001, b.h - a.h), 0, 1);
  const col = (k: keyof typeof a) => new THREE.Color(a[k] as string).lerp(new THREE.Color(b[k] as string), t);
  return {
    zenith: col("zen"),
    horizon: col("hor"),
    sun: col("sun"),
    ground: col("ground"),
    hemiSky: col("hemiSky"),
    hemiGround: col("hemiGround"),
  };
}

export function solarPosition(hour: number) {
  const lat = THREE.MathUtils.degToRad(18.25);
  const H = THREE.MathUtils.degToRad((hour - 12) * 15);
  const alt = Math.asin(Math.cos(lat) * Math.cos(H));
  const azFromSouth = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat));
  const dir = new THREE.Vector3(
    -Math.sin(azFromSouth) * Math.cos(alt),
    Math.sin(alt),
    Math.cos(azFromSouth) * Math.cos(alt),
  ).normalize();
  return {
    dir,
    elevation: THREE.MathUtils.radToDeg(alt),
    azimuth: (THREE.MathUtils.radToDeg(azFromSouth) + 180 + 360) % 360,
  };
}

export function kelvinForAltitude(elevation: number) {
  if (elevation < -6) return 12000;
  if (elevation < 0) return Math.round(THREE.MathUtils.lerp(18000, 9000, (elevation + 6) / 6));
  if (elevation < 8) return Math.round(THREE.MathUtils.lerp(2300, 3400, elevation / 8));
  if (elevation < 25) return Math.round(THREE.MathUtils.lerp(3400, 5600, (elevation - 8) / 17));
  return Math.round(THREE.MathUtils.lerp(5600, 6400, Math.min(1, (elevation - 25) / 45)));
}

export function createEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  mats: MaterialLibrary,
  optsHourSnapshot = 8.2,
): EnvironmentSystem {
  const root = new THREE.Group();
  root.name = "environment";
  scene.add(root);

  const sky = createSky();
  root.add(sky.mesh);

  const sunLight = new THREE.DirectionalLight(0xffe4bb, 4.6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(3072, 3072);
  sunLight.shadow.camera.left = -52;
  sunLight.shadow.camera.right = 52;
  sunLight.shadow.camera.top = 52;
  sunLight.shadow.camera.bottom = -52;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 240;
  sunLight.shadow.bias = -0.00028;
  sunLight.shadow.normalBias = 0.035;
  scene.add(sunLight);
  scene.add(sunLight.target);
  sunLight.target.position.set(0, 2, 0);

  const hemi = new THREE.HemisphereLight(0xc8d6da, 0x57553f, 0.85);
  scene.add(hemi);
  const ambient = new THREE.AmbientLight(0x5f6f72, 0.18);
  scene.add(ambient);

  scene.fog = new THREE.FogExp2(0x9aa69f, 0.0016);

  /* ---------------- terrain ---------------- */
  const terrainGeo = new THREE.PlaneGeometry(500, 360, 180, 132);
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(0, 0, -112);
  const pos = terrainGeo.getAttribute("position") as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cGreen = new THREE.Color("#4c5c35");
  const cGreenDark = new THREE.Color("#2e3d23");
  const cSand = new THREE.Color("#a89a7c");
  const cWet = new THREE.Color("#776e59");
  const cRock = new THREE.Color("#8a8577");
  const cShallow = new THREE.Color("#4a5a45");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = landHeight(x, z);
    pos.setY(i, h);
    const n = fbm(x * 0.07 + 12, z * 0.07 - 5);
    const n2 = fbm(x * 0.21 - 3, z * 0.21 + 8, 3);
    let c: THREE.Color;
    if (h < 0.2) c = new THREE.Color('#2b3d37');
    else if (h < 0.9) c = cShallow.clone().lerp(cWet, 0.3);
    else if (h < 2.05) c = cSand.clone().lerp(cWet, 0.18 + n * 0.2);
    else if (h > 7.4) c = cRock.clone();
    else c = cGreen.clone().lerp(cGreenDark, n * 0.85 + n2 * 0.15);
    // coastal scrub mottling
    if (n2 > 0.62 && h > 2) c.lerp(cGreenDark, 0.35);
    if (n > 0.7 && h > 2) c.offsetHSL(-0.01, 0.02, 0.04);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(terrainGeo, mats.terrain);
  terrain.receiveShadow = true;
  root.add(terrain);

  // rough cliff bands at the waterline
  const cliffGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 34; i++) {
    const t = i / 34;
    const x = -165 + t * 330;
    const shoreZ = 25.5 + Math.sin(x * 0.041 + 0.4) * 3.4 + Math.sin(x * 0.013 + 1.4) * 2.8;
    const z = shoreZ + 2.2 + Math.random() * 4.5;
    const r = 0.55 + Math.random() * 1.8;
    const g = new THREE.DodecahedronGeometry(r, 1);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let v = 0; v < p.count; v++) {
      const k = 0.72 + Math.random() * 0.5;
      p.setXYZ(v, p.getX(v) * k, Math.max(-0.4, p.getY(v)) * (0.4 + Math.random() * 0.4), p.getZ(v) * k);
    }
    g.computeVertexNormals();
    g.translate(x, -0.8 + Math.random() * 0.55, z);
    cliffGeos.push(g);
  }
  const cliffs = new THREE.Mesh(mergeManual(cliffGeos), new THREE.MeshStandardMaterial({ color: 0x6f6d5f, roughness: 0.98, flatShading: true, envMapIntensity: 0.4 }));
  cliffs.castShadow = true;
  cliffs.receiveShadow = true;
  root.add(cliffs);

  /* ---------------- water ---------------- */
  const waterSize = new THREE.Vector2(980, 820);
  const waterBasePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(waterSize.x, waterSize.y),
    new THREE.MeshStandardMaterial({
      color: 0x0e2829,
      metalness: 0.65,
      roughness: 0.07,
      envMapIntensity: 3.5,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    }),
  );
  waterBasePlane.rotation.x = -Math.PI / 2;
  waterBasePlane.position.set(0, -0.03, 190);
  root.add(waterBasePlane);

  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.3, 0.5, 0.7) },
    uSunColor: { value: new THREE.Color(0xffe6c2) },
    uSky: { value: new THREE.Color(0x6f9bb4) },
    uHorizon: { value: new THREE.Color(0xd9d3c0) },
    uDeep: { value: new THREE.Color(0x14383b) },
    uNight: { value: 0 },
    uWind: { value: 0.4 },
    uReflect: { value: 1 },
  };
  const waterOverlayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: waterUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      varying vec2 vUvW;
      void main(){
        vec4 wp = modelMatrix * vec4(position,1.0);
        vWorld = wp.xyz;
        vUvW = uv;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vWorld;
      uniform float uTime, uNight, uWind, uReflect;
      uniform vec3 uSunDir, uSunColor, uSky, uHorizon, uDeep;
      uniform vec2 vUvW;

      vec2 hash2(vec2 p){ p = vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3))); return fract(sin(p) * 43758.5453); }
      float vnoise(vec2 p){
        vec2 i = floor(p); vec2 f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(dot(hash2(i)-0.5, f), dot(hash2(i+vec2(1,0))-0.5, f-vec2(1,0)), u.x),
                   mix(dot(hash2(i+vec2(0,1))-0.5, f-vec2(0,1)), dot(hash2(i+vec2(1,1))-0.5, f-vec2(1,1)), u.x), u.y);
      }
      float waveH(vec2 p){
        float t = uTime;
        float h = 0.0;
        h += sin(p.x * 0.62 + p.y * 0.28 + t * 0.88) * 0.5;
        h += sin(p.x * -0.31 + p.y * 0.86 + t * 1.22) * 0.34;
        h += sin(p.x * 1.34 + p.y * 0.43 + t * 1.86) * 0.16;
        h += sin(p.x * -0.88 + p.y * 1.12 + t * 2.4) * 0.09;
        h += vnoise(p * 0.82 + vec2(t * 0.15, t * 0.10)) * 0.52;
        h += vnoise(p * 2.6 - vec2(t * 0.22, t * 0.15)) * 0.20;
        h += vnoise(p * 7.2 + vec2(t * 0.34, -t * 0.28)) * 0.07;
        return h;
      }
      void main(){
        vec3 viewDir = normalize(cameraPosition - vWorld);
        float dist = length(cameraPosition - vWorld);
        vec2 p = vWorld.xz * 0.34;
        float e = 0.055;
        float h0 = waveH(p);
        vec2 grad = vec2(waveH(p + vec2(e,0.0)) - h0, waveH(p + vec2(0.0,e)) - h0) / e;
        float strength = 0.16 + uWind * 0.5;
        vec3 N = normalize(vec3(-grad.x * strength, 1.0, -grad.y * strength));
        vec3 V = normalize(viewDir);
        float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.4);
        fres = mix(0.06, 1.0, fres);
        // sky reflection gradient
        vec3 R = reflect(-V, N);
        float ry = clamp(R.y, 0.0, 1.0);
        vec3 skyRef = mix(uHorizon, uSky, pow(ry, 0.55));
        vec3 deep = vec3(0.085, 0.235, 0.245);
        vec3 col = mix(deep, skyRef, clamp(0.34 + fres * 0.9, 0.0, 0.96));
        col = mix(col, vec3(0.10,0.24,0.26), 0.22 * (1.0 - clamp(R.y,0.0,1.0)));
        // sun specular
        float spec = pow(clamp(dot(R, normalize(uSunDir)), 0.0, 1.0), 420.0);
        col += uSunColor * spec * (1.6 + uReflect);
        float broad = pow(clamp(dot(R, normalize(uSunDir)), 0.0, 1.0), 24.0);
        col += uSunColor * broad * 0.26;
        // caustic shimmer
        float shim = vnoise(p * 6.0 + vec2(uTime * 0.4, -uTime * 0.3));
        col += vec3(0.2,0.3,0.28) * smoothstep(0.68, 1.0, shim) * 0.26;
        // shoreline foam — softer, more natural crest lines
        float shore = smoothstep(34.0, 24.5, vWorld.z);
        float foamNoise = vnoise(vec2(vWorld.x * 0.48 + uTime * 0.18, vWorld.z * 1.6 - uTime * 0.32));
        float foamBands = smoothstep(0.58, 0.9, sin(vWorld.z * 2.1 - uTime * 1.15 + vnoise(vec2(vWorld.x*0.1, uTime*0.05))*2.0) * 0.5 + 0.5);
        float foam = shore * foamBands * smoothstep(0.3, 0.8, foamNoise) * 0.8;
        col = mix(col, vec3(0.86,0.9,0.87), foam);
        // night tint
        col = mix(col, col * vec3(0.55,0.66,0.9) + vec3(0.02,0.03,0.06), uNight * 0.55);
        // aerial fade
        float fade = smoothstep(15.0, 330.0, dist);
        col = mix(col, mix(uHorizon, uSky, 0.4), fade * 0.5);
        col += (hash2(gl_FragCoord.xy + uTime).x - 0.5) * 0.016;
        float alpha = mix(0.94, 1.0, clamp(dist / 200.0, 0.0, 1.0));
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  waterUniforms.uSky.value.set(0x7ba6bd);
  const waterOverlay = new THREE.Mesh(new THREE.PlaneGeometry(waterSize.x, waterSize.y), waterOverlayMat);
  waterOverlay.rotation.x = -Math.PI / 2;
  waterOverlay.position.set(0, 0.055, 190);
  waterOverlay.renderOrder = 1;
  root.add(waterOverlay);
  const causticMat = new THREE.MeshBasicMaterial({
    map: mats.caustic,
    transparent: true,
    opacity: 0.05,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    color: 0xc9e5dc,
  });
  const causticPlane = new THREE.Mesh(new THREE.PlaneGeometry(waterSize.x, waterSize.y), causticMat);
  causticPlane.rotation.x = -Math.PI / 2;
  causticPlane.position.set(0, 0.05, 190);
  root.add(causticPlane);

  // expanding ripple rings at the water steps
  const rippleMat = new THREE.MeshBasicMaterial({
    color: 0xd9e4da,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ripples: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), rippleMat.clone());
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(-9 + i * 4.4, 0.055, 24.8 + (i % 2) * 1.3);
    ring.userData.phase = i * 1.7;
    root.add(ring);
    ripples.push(ring);
  }

  /* ---------------- surf / foam line ---------------- */
  const foamMat = new THREE.MeshBasicMaterial({
    map: mats.caustic,
    color: 0xe4eee8,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(320, 4.2, 1, 1), foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.position.set(0, 0.07, 26.6);
  root.add(foam);
  const foamInner = new THREE.Mesh(new THREE.PlaneGeometry(180, 2.0, 1, 1), foamMat.clone());
  foamInner.rotation.x = -Math.PI / 2;
  foamInner.position.set(-6, 0.065, 29.2);
  root.add(foamInner);

  /* ---------------- headlands ---------------- */
  const headlandMats: THREE.Material[] = [];
  const makeHeadland = (x: number, z: number, sx: number, sy: number, sz: number, seed: number) => {
    const geo = new THREE.IcosahedronGeometry(1, 4);
    const p = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i);
      const vy = p.getY(i);
      const vz = p.getZ(i);
      const n = fbm(vx * 2.2 + seed, vz * 2.2 + vy * 1.4 + seed, 4);
      const n2 = fbm(vx * 7 + seed, vz * 7, 3);
      const k = 0.66 + n * 0.7 + n2 * 0.18;
      p.setXYZ(i, vx * sx * k, Math.max(-0.25, vy) * sy * (0.7 + n * 0.6), vz * sz * k);
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#43503f").offsetHSL(0, 0, (seed - 0.5) * 0.04),
      roughness: 1,
      flatShading: true,
      fog: true,
    });
    headlandMats.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, -1.8, z);
    root.add(m);
    return m;
  };
  const headland = makeHeadland(-168, 18, 92, 26, 66, 0.4);
  headland.rotation.y = 0.5;
  const headland2 = makeHeadland(178, 96, 76, 18, 54, 1.7);
  headland2.rotation.y = -0.8;
  makeHeadland(-300, 210, 120, 30, 80, 2.4).visible = true;

  // distant islands along the horizon
  const islandMat = new THREE.MeshBasicMaterial({ color: 0x8a968d, fog: true, transparent: true, opacity: 0.65 });
  for (const [ix, iz, sx, sy, sz] of [[-220, 330, 92, 15, 30], [160, 390, 70, 10, 26], [360, 300, 120, 18, 38]] as const) {
    const g = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const n = fbm(p.getX(i) * 3 + ix, p.getZ(i) * 3, 3);
      p.setY(i, p.getY(i) * (0.6 + n * 0.9));
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, islandMat);
    m.scale.set(sx, sy, sz);
    m.position.set(ix, 1, iz);
    root.add(m);
  }

  // a small offshore rock
  const rockMats: THREE.Material[] = [];
  const makeRock = (x: number, z: number, scale: number, seed: number) => {
    const geo = new THREE.DodecahedronGeometry(1, 2);
    const p = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const n = fbm(p.getX(i) * 2 + seed, p.getZ(i) * 2 + p.getY(i), 3);
      p.setXYZ(i, p.getX(i) * (0.7 + n * 0.7), p.getY(i) * (0.42 + n * 0.34), p.getZ(i) * (0.75 + n * 0.6));
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#615f55").offsetHSL(0, -0.02, (seed % 0.1) - 0.03),
      roughness: 0.9,
      flatShading: true,
    });
    rockMats.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.scale.setScalar(scale);
    m.position.set(x, Math.max(-0.2, scale * 0.1), z);
    m.rotation.set(seed * 0.7, seed * 2, seed * 0.4);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };
  const rockPositions: [number, number, number, number][] = [
    [-39, 22, 1.5, 0.3],
    [-33, 24.4, 0.9, 1.2],
    [44, 20, 1.3, 2.1],
    [50, 23, 0.8, 3.4],
    [-64, -10, 3.6, 0.8],
    [63, -16, 2.8, 1.9],
    [-112, -6, 5.2, 2.5],
    [114, 4, 4.4, 0.5],
    [22, -18, 0.9, 1.5],
    [-22, -18.5, 1.1, 2.8],
    [-145, 36, 7.5, 1.1],
    [148, 52, 6.2, 3.1],
  ];
  rockPositions.forEach(([x, z, s, seed]) => makeRock(x, z, s, seed));

  /* ---------------- planting ---------------- */
  const windUniforms = { uTime: { value: 0 }, uWind: { value: 0.3 } };
  mats.foliage.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.uniforms.uWind = windUniforms.uWind;
    shader.vertexShader = `uniform float uTime; uniform float uWind;\n${shader.vertexShader}`;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      /* glsl */ `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 iw = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        float ph = iw.x * 0.33 + iw.z * 0.21;
        float sway = sin(uTime * 1.15 + ph) * (0.045 + uWind * 0.16);
        float flutter = sin(uTime * 4.3 + ph * 3.0 + position.x * 6.0) * (0.012 + uWind * 0.05);
        transformed.x += (sway + flutter) * (position.y + 0.55);
        transformed.z += sway * 0.55 * (position.y + 0.55);
        transformed.y += flutter * 0.25;
      #endif
      `,
    );
  };
  mats.foliage.customProgramCacheKey = () => "tidal-foliage-wind-v2";

  mats.grass.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.uniforms.uWind = windUniforms.uWind;
    shader.vertexShader = `uniform float uTime; uniform float uWind;\n${shader.vertexShader}`;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      /* glsl */ `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 gw = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        float gph = gw.x * 0.55 + gw.z * 0.4;
        float gust = sin(uTime * 0.7 + gw.x * 0.06) * 0.5 + 0.5;
        float swayA = sin(uTime * 1.8 + gph) * (0.06 + uWind * 0.4) + gust * uWind * 0.16;
        transformed.x += swayA * max(position.y, 0.0) * 1.4;
        transformed.z += swayA * 0.7 * max(position.y, 0.0) * 1.4;
      #endif
      `,
    );
  };
  mats.grass.customProgramCacheKey = () => "tidal-grass-wind-v2";

  const trees: THREE.Group[] = [];
  const treeSpots: [number, number, number, "pine" | "broadleaf"][] = [
    [-53, -30, 12.5, "pine"],
    [-36, -40, 17, "broadleaf"],
    [-19, -36, 9, "pine"],
    [10, -40, 16, "broadleaf"],
    [30, -38, 11, "pine"],
    [48, -47, 18, "broadleaf"],
    [66, -61, 12, "pine"],
    [-64, -52, 17, "broadleaf"],
    [22, -64, 14, "pine"],
    [-92, -38, 15, "pine"],
    [88, -30, 10, "broadleaf"],
    [-36.4, 15.6, 2.5, "broadleaf"],
    [37.2, 13.6, 2.5, "pine"],
  ];
  treeSpots.forEach(([x, z, h, kind], i) => {
    const baseY = landHeight(x, z) - 0.05;
    const tree = buildTree(mats, 1234 + i * 71, h, kind);
    tree.group.position.set(x, baseY, z);
    root.add(tree.group);
    trees.push(tree.group);
  });

  // grass geometry
  const bladePositions: number[] = [];
  const bladeIndices: number[] = [];
  const bladeUVs: number[] = [];
  let vCount = 0;
  for (let b = 0; b < 4; b++) {
    const a = (b / 4) * Math.PI * 2 + 0.4;
    const w = 0.028;
    const h = 0.6 + (b % 2) * 0.28;
    const lean = 0.14 + (b % 3) * 0.08;
    for (let s = 0; s < 3; s++) {
      bladePositions.push(
        Math.cos(a) * w * (1 - s / 3),
        (h * s) / 3,
        Math.sin(a) * w * (1 - s / 3),
      );
      bladeUVs.push(0, s / 3);
      bladePositions.push(
        -Math.cos(a) * w * (1 - s / 3) + Math.cos(a + Math.PI / 2) * lean * (s / 3),
        (h * s) / 3,
        -Math.sin(a) * w * (1 - s / 3) + Math.sin(a + Math.PI / 2) * lean * (s / 3),
      );
      bladeUVs.push(1, s / 3);
    }
    for (let s = 0; s < 2; s++) {
      const base = vCount + s * 2;
      bladeIndices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
    vCount += 6;
  }
  const grassGeo = new THREE.BufferGeometry();
  grassGeo.setAttribute("position", new THREE.Float32BufferAttribute(bladePositions, 3));
  grassGeo.setAttribute("uv", new THREE.Float32BufferAttribute(bladeUVs, 2));
  grassGeo.setIndex(bladeIndices);
  grassGeo.computeVertexNormals();

  const makeGrassField = (count: number, xRange: [number, number], zRange: [number, number], scale: number) => {
    const mesh = new THREE.InstancedMesh(grassGeo, mats.grass, count);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const color = new THREE.Color();
    let placed = 0;
    let guard = 0;
    while (placed < count && guard < count * 12) {
      guard++;
      const x = xRange[0] + Math.random() * (xRange[1] - xRange[0]);
      const z = zRange[0] + Math.random() * (zRange[1] - zRange[0]);
      const h = landHeight(x, z);
      if (h < 2.2) continue;
      // keep the boardwalk and the architecture pad clear
      if (x > -33 && x < -30 && z > 9 && z < 32) continue;
      if (Math.abs(x) < 33.5 && Math.abs(z - 1) < 25.0) continue;
      if (h < 2.65) continue;
      if (Math.abs(x) < 12 && z > 11 && z < 20) continue;
      if (x > -36 && x < -27 && z > 8 && z < 34) continue;
      const s = (0.5 + Math.random() * 1.2) * scale;
      q.setFromEuler(new THREE.Euler((Math.random() - 0.5) * 0.12, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.16));
      m.compose(new THREE.Vector3(x, h, z), q, new THREE.Vector3(s, s * (0.8 + Math.random() * 0.6), s));
      mesh.setMatrixAt(placed, m);
      color.setHSL(0.21 + Math.random() * 0.03, 0.16 + Math.random() * 0.08, 0.2 + Math.random() * 0.08);
      mesh.setColorAt(placed, color);
      placed++;
    }
    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    root.add(mesh);
    return mesh;
  };
  makeGrassField(7000, [-120, 125], [-108, 42], 0.72);
  makeGrassField(1600, [-58, 60], [-32, 34], 0.95);
  makeGrassField(700, [26, 72], [-26, 36], 0.8);

  /* ---------------- coastal scrub massing ---------------- */
  const shrubGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let v = 0; v < p.count; v++) {
      const k = 0.72 + Math.random() * 0.56;
      p.setXYZ(v, p.getX(v) * k, Math.max(0.05, p.getY(v)) * (0.5 + Math.random() * 0.4), p.getZ(v) * k);
    }
    g.computeVertexNormals();
    g.translate((Math.random() - 0.5) * 1.4, Math.random() * 0.2, (Math.random() - 0.5) * 1.4);
    shrubGeos.push(g);
  }
  const shrubGeo = mergeManual(shrubGeos);
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x5a6b42, roughness: 0.94, flatShading: true, envMapIntensity: 0.5 });
  const shrubCount = 1500;
  const shrubs = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubCount);
  shrubs.castShadow = false;
  shrubs.receiveShadow = true;
  shrubs.frustumCulled = false;
  {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    let placed = 0;
    let guard = 0;
    while (placed < shrubCount && guard < shrubCount * 14) {
      guard++;
      const x = -150 + Math.random() * 310;
      const z = -125 + Math.random() * 165;
      const h = landHeight(x, z);
      if (h < 2.5) continue;
      if (Math.abs(x) < 36 && Math.abs(z - 1) < 27) continue;
      if (x > -36 && x < -26 && z > 8 && z < 34) continue;
      const s = 0.5 + Math.pow(Math.random(), 1.8) * 3.6;
      q.setFromEuler(new THREE.Euler(0, Math.random() * Math.PI * 2, 0));
      m.compose(new THREE.Vector3(x, h - 0.15, z), q, new THREE.Vector3(s, s * (0.5 + Math.random() * 0.5), s));
      shrubs.setMatrixAt(placed, m);
      col.setHSL(0.22 + Math.random() * 0.06, 0.16 + Math.random() * 0.16, 0.2 + Math.random() * 0.14);
      shrubs.setColorAt(placed, col);
      placed++;
    }
    shrubs.count = placed;
    shrubs.instanceMatrix.needsUpdate = true;
    if (shrubs.instanceColor) shrubs.instanceColor.needsUpdate = true;
  }
  root.add(shrubs);

  /* ---------------- bridge, path, benches ---------------- */
  const bridge = new THREE.Group();
  const plankGeos: THREE.BufferGeometry[] = [];
  const bridgeA = new THREE.Vector3(-31.5, 1.56, 11.0);
  const bridgeB = new THREE.Vector3(-31.5, 0.78, 29.6);
  const bridgeLen = bridgeA.distanceTo(bridgeB);
  const plankCount = 48;
  for (let i = 0; i < plankCount; i++) {
    const t = i / (plankCount - 1);
    const p = bridgeA.clone().lerp(bridgeB, t);
    const g = new THREE.BoxGeometry(3.4, 0.08, bridgeLen / plankCount - 0.035);
    g.translate(p.x, p.y, p.z);
    plankGeos.push(g);
  }
  const bridgeDeck = new THREE.Mesh(mergeManual(plankGeos), mats.wood);
  bridgeDeck.castShadow = true;
  bridgeDeck.receiveShadow = true;
  bridge.add(bridgeDeck);
  const stringers: THREE.BufferGeometry[] = [];
  for (const x of [-28.5, -25.5]) {
    const g = new THREE.BoxGeometry(0.12, 0.28, bridgeLen);
    const dir = new THREE.Vector3().subVectors(bridgeB, bridgeA);
    g.rotateX(-Math.atan2(dir.y, bridgeLen));
    const mid = bridgeA.clone().lerp(bridgeB, 0.5);
    g.translate(x, mid.y - 0.2, mid.z);
    stringers.push(g);
  }
  bridge.add(new THREE.Mesh(mergeManual(stringers), mats.blackMetal));
  const bridgePostGeos: THREE.BufferGeometry[] = [];
  for (const x of [-28.8, -25.2]) {
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const p = bridgeA.clone().lerp(bridgeB, t);
      taperedTube(bridgePostGeos, new THREE.Vector3(x, p.y, p.z), new THREE.Vector3(x, p.y + 1.05, p.z), 0.028, 0.02, 4);
    }
    for (const yOff of [0.55, 1.02]) {
      const a = bridgeA.clone().add(new THREE.Vector3(x, yOff, 0));
      const b = bridgeB.clone().add(new THREE.Vector3(x, yOff, 0));
      taperedTube(bridgePostGeos, a, b, 0.016, 0.016, 3);
    }
  }
  bridge.add(new THREE.Mesh(mergeManual(bridgePostGeos), mats.steel));
  root.add(bridge);

  const path = new THREE.Group();
  const pathGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 44; i++) {
    const z = 31 + i * 0.72;
    const x = -31.5 + Math.sin(i * 0.25) * 1.8;
    const y = landHeight(x, z);
    const g = new THREE.BoxGeometry(2.8, 0.07, 0.7);
    g.translate(x, y + 0.04, z);
    pathGeos.push(g);
  }
  path.add(new THREE.Mesh(mergeManual(pathGeos), mats.woodDark));
  // low path lights
  for (const [x, z] of [
    [-29.6, -23],
    [-23.8, -30],
    [-28.2, -43],
    [-24.2, -52],
  ] as const) {
    const y = landHeight(x, z);
    const bollard = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.72, 8), mats.blackMetal);
    post.position.y = 0.36;
    bollard.add(post);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 10), mats.warmLight);
    cap.position.y = 0.76;
    bollard.add(cap);
    bollard.position.set(x, y, z);
    root.add(bollard);
  }
  root.add(path);

  const landBench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.6), mats.wood);
  seat.position.y = 0.44;
  seat.castShadow = true;
  landBench.add(seat);
  for (const x of [-1.2, 1.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.5), mats.blackMetal);
    leg.position.set(x, 0.22, 0);
    landBench.add(leg);
  }
  landBench.position.set(-44, landHeight(-44, -22), -22);
  landBench.rotation.y = 0.8;
  root.add(landBench);

  /* ---------------- sailboats ---------------- */
  const boats: { group: THREE.Group; phase: number }[] = [];
  const makeBoat = (x: number, z: number, scale: number, phase: number) => {
    const boat = new THREE.Group();
    const hullGeo = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    hullGeo.scale(2.4, 0.65, 0.8);
    const hull = new THREE.Mesh(hullGeo, new THREE.MeshStandardMaterial({ color: 0xd8d3c3, roughness: 0.6 }));
    hull.rotation.x = Math.PI;
    boat.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 5.2, 6), mats.bronze);
    mast.position.y = 2.6;
    boat.add(mast);
    const sailGeo = new THREE.BufferGeometry();
    sailGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([0, 0.4, 0, 0, 5.0, 0, 1.7, 0.6, 0], 3),
    );
    sailGeo.computeVertexNormals();
    const sail = new THREE.Mesh(
      sailGeo,
      new THREE.MeshStandardMaterial({ color: 0xf0e9da, roughness: 0.85, side: THREE.DoubleSide }),
    );
    boat.add(sail);
    boat.position.set(x, 0.1, z);
    boat.scale.setScalar(scale);
    root.add(boat);
    boats.push({ group: boat, phase });
  };
  makeBoat(128, 168, 1.1, 0.2);
  makeBoat(-142, 205, 1.5, 1.1);
  makeBoat(46, 272, 2.0, 2.3);

  /* ---------------- birds ---------------- */
  const birdCount = 7;
  const birdPositions = new Float32Array(birdCount * 4 * 3);
  const birdGeo = new THREE.BufferGeometry();
  birdGeo.setAttribute("position", new THREE.BufferAttribute(birdPositions, 3));
  const birds = new THREE.LineSegments(
    birdGeo,
    new THREE.LineBasicMaterial({ color: 0x2c3530, transparent: true, opacity: 0.55 }),
  );
  birds.frustumCulled = false;
  root.add(birds);

  /* ---------------- mist sprites ---------------- */
  const mistMat = new THREE.SpriteMaterial({
    map: mats.glowSprite,
    color: 0xdde4dc,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const mists: THREE.Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Sprite(mistMat.clone());
    s.position.set(-120 + i * 44, 1.1 + (i % 2) * 0.9, 44 + i * 26);
    s.scale.set(58, 8.5, 1);
    root.add(s);
    mists.push(s);
  }

  /* ---------------- god rays ---------------- */
  const rayMats: THREE.ShaderMaterial[] = [];
  const rayMeshes: THREE.Mesh[] = [];
  const makeRay = (x: number, z: number, h: number, r: number) => {
    const geo = new THREE.CylinderGeometry(0.6, r, h, 20, 1, true);
    geo.translate(0, h / 2, 0);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(0xffe0ad) },
        uIntensity: { value: 0.12 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUvU; varying vec3 vn; varying vec3 vw;
        void main(){
          vUvU = uv;
          vn = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position,1.0);
          vw = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uIntensity;
        varying vec2 vUvU; varying vec3 vn; varying vec3 vw;
        void main(){
          vec3 v = normalize(cameraPosition - vw);
          float rim = pow(clamp(1.0 - abs(dot(v, vn)), 0.0, 1.0), 1.7);
          float fade = smoothstep(0.0,0.25,vUvU.y) * (1.0 - smoothstep(0.4,1.0,vUvU.y));
          float streak = 0.5 + 0.5 * sin(vUvU.x * 22.0);
          gl_FragColor = vec4(uColor, uIntensity * rim * fade * (0.4 + streak * 0.6));
        }`,
    });
    rayMats.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, 0, z);
    m.renderOrder = 3;
    root.add(m);
    rayMeshes.push(m);
    return m;
  };
  makeRay(-18, 22, 22, 6.2);
  makeRay(12, 17, 20, 4.2);
  makeRay(-35, -4, 18, 5.0);

  /* ---------------- dust motes ---------------- */
  const moteCount = 420;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeed = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 90;
    motePos[i * 3 + 1] = Math.random() * 14 + 0.4;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 70 + 4;
    moteSeed[i] = Math.random();
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute("aSeed", new THREE.BufferAttribute(moteSeed, 1));
  const moteMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uTex: { value: mats.glowSprite },
      uColor: { value: new THREE.Color(0xffebb9) },
      uOpacity: { value: 0.5 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime; attribute float aSeed; varying float vA;
      void main(){
        vec3 p = position;
        p.y += sin(uTime * 0.16 + aSeed * 9.0) * 2.2;
        p.x += sin(uTime * 0.09 + aSeed * 12.0) * 4.0;
        p.z += cos(uTime * 0.07 + aSeed * 7.0) * 3.0;
        vA = 0.25 + 0.75 * aSeed;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(90.0 / -mv.z, 0.4, 3.4);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform vec3 uColor; uniform float uOpacity; uniform float uTime;
      varying float vA;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float a = smoothstep(0.5, 0.02, d) * vA;
        float twinkle = 0.55 + 0.45 * sin(uTime * 1.7 + vA * 24.0);
        gl_FragColor = vec4(uColor, a * uOpacity * twinkle);
      }`,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.frustumCulled = false;
  root.add(motes);

  /* ---------------- environment map (cached, no per-frame PMREM) ---------------- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const equirectCanvas = (zen: string, hor: string, sunCol: string, sunAlt: number, sunAz: number) => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, zen);
    g.addColorStop(0.42, hor);
    g.addColorStop(0.53, hor);
    g.addColorStop(1, "#1c2420");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    // sun bloom (equirectangular approximation)
    const sx = (((sunAz * Math.PI) / 180) % (Math.PI * 2)) / (Math.PI * 2) * 512;
    const sy = 128 - (sunAlt / 90) * 118;
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 88);
    sg.addColorStop(0, "rgba(255,244,220,1)");
    sg.addColorStop(0.08, sunCol);
    sg.addColorStop(0.4, "rgba(255,220,170,0.32)");
    sg.addColorStop(1, "rgba(255,220,170,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, 512, 256);
    // low horizon lights for night reflections
    const hg = ctx.createLinearGradient(0, 150, 0, 256);
    hg.addColorStop(0, "rgba(224,138,77,0)");
    hg.addColorStop(1, "rgba(224,138,77,0.26)");
    ctx.fillStyle = hg;
    ctx.fillRect(0, 150, 512, 106);
    return c;
  };
  const envSpecs: [number, string, string, string, number, number][] = [
    [0, "#0a121b", "#243447", "#8fa6c6", -8, 70],
    [5.6, "#334a60", "#d4a487", "#ffbc85", 3, 96],
    [7.4, "#6a8ba1", "#f1d2b2", "#ffd3a0", 19, 108],
    [12, "#5f8fb0", "#d2dedb", "#fff6df", 70, 170],
    [17.4, "#6d798d", "#f0b682", "#ffb469", 18, 255],
    [19.5, "#263a55", "#5b6377", "#a3adc2", -4, 290],
    [22, "#0a1220", "#1b2836", "#7f95b5", -20, 320],
  ];
  const envMaps = envSpecs.map(([hh, zen, hor, sunCol, alt, az]) => {
    const tex = new THREE.CanvasTexture(equirectCanvas(zen, hor, sunCol, alt, az));
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    const rt = pmrem.fromEquirectangular(tex);
    tex.dispose();
    return { hour: hh, rt };
  });
  let currentEnvHour = -1;
  const refreshEnvMap = (hour: number) => {
    let best = envMaps[0];
    let dist = 99;
    for (const e of envMaps) {
      const d = Math.min(Math.abs(e.hour - hour), 24 - Math.abs(e.hour - hour));
      if (d < dist) {
        dist = d;
        best = e;
      }
    }
    const key = Math.round(best.hour);
    if (key === currentEnvHour) return;
    currentEnvHour = key;
    scene.environment = best.rt.texture;
  };
  refreshEnvMap(optsHourSnapshot);

  const sunReport: SunReport = { elevation: 20, azimuth: 150, kelvin: 5500, intensity: 2.2, hour: 9 };
  const tmpColor = new THREE.Color();
  const sunPos = new THREE.Vector3();
  const moonDir = new THREE.Vector3(-0.45, 0.72, -0.52).normalize();
  const waterBaseColor = new THREE.Color(0x0e2b2e);
  let nightLevel = 0;

  const update: EnvironmentSystem["update"] = (elapsed, opts) => {
    const hour = ((opts.hour % 24) + 24) % 24;
    sunReport.hour = hour;
    const solar = solarPosition(hour);
    sunReport.elevation = solar.elevation;
    sunReport.azimuth = solar.azimuth;
    sunReport.kelvin = kelvinForAltitude(solar.elevation);
    const colors = sampleSky(hour);
    const day = THREE.MathUtils.smoothstep(solar.elevation, -3.5, 6);
    nightLevel = 1 - THREE.MathUtils.smoothstep(solar.elevation, -4, 6);

    sky.uniforms.uSunDir.value.copy(solar.dir);
    sky.uniforms.uTime.value = elapsed;
    sky.uniforms.uCloud.value = 0.06 + opts.cloud * 0.46;
    sky.uniforms.uWind.value = opts.wind;
    sky.uniforms.uZenith.value.copy(colors.zenith);
    sky.uniforms.uHorizon.value.copy(colors.horizon);
    sky.uniforms.uGround.value.copy(colors.ground);
    sky.uniforms.uSunColor.value.copy(colors.sun);
    sky.uniforms.uSunStrength.value = THREE.MathUtils.smoothstep(solar.elevation, -7, 3.4) * 0.95;
    sky.uniforms.uNight.value = nightLevel;

    const activeDir = solar.elevation > -2 ? solar.dir : moonDir;
    sunPos.copy(activeDir).multiplyScalar(115).add(new THREE.Vector3(0, 0, 0));
    sunLight.position.copy(sunPos);
    sunLight.target.position.set(0, 3, 0);
    const sunStrength = day * (0.5 + 3.6 * Math.pow(Math.max(0.02, Math.sin(THREE.MathUtils.degToRad(Math.max(0, solar.elevation)))), 0.42));
    const moonStrength = nightLevel * 0.28;
    sunLight.intensity = sunStrength * 1.5 + moonStrength;
    if (solar.elevation > -2) {
      tmpColor.copy(colors.sun).lerp(new THREE.Color(0xfff3e0), THREE.MathUtils.clamp((solar.elevation - 4) / 50, 0, 1));
      sunLight.color.copy(tmpColor);
    } else {
      sunLight.color.setHex(0x8fa9c6);
    }
    hemi.color.copy(colors.hemiSky);
    hemi.groundColor.copy(colors.hemiGround);
    // restrained fill — too much hemisphere light flattens the sun shadows
    hemi.intensity = 0.38 + day * 1.05;
    ambient.intensity = 0.16 + day * 0.18;

    const fogColor = colors.horizon.clone().lerp(colors.zenith, 0.48).lerp(new THREE.Color(0x8ba1a2), 0.25);
    (scene.fog as THREE.FogExp2).color.copy(fogColor).lerp(new THREE.Color(0x77919c), 0.4);
    (scene.fog as THREE.FogExp2).density = 0.00012 + opts.fog * 0.0011;

    // water
    causticMat.map!.offset.x = -elapsed * 0.006;
    causticMat.map!.offset.y = elapsed * 0.004;
    foamMat.map!.offset.x = elapsed * 0.011;
    foamMat.map!.offset.y = elapsed * 0.004;
    foamMat.opacity = 0.28 + opts.wind * 0.2;
    causticMat.opacity = 0.028 + day * 0.055;
    waterUniforms.uTime.value = elapsed;
    waterUniforms.uWind.value = opts.wind;
    waterUniforms.uNight.value = nightLevel;
    waterUniforms.uSunDir.value.copy(solar.elevation > -2 ? solar.dir : moonDir);
    waterUniforms.uSunColor.value.copy(colors.sun);
    waterUniforms.uSky.value.copy(colors.zenith).lerp(new THREE.Color(0xa9c9d2), 0.4);
    waterUniforms.uHorizon.value.copy(colors.horizon).lerp(new THREE.Color(0xf0e4c9), 0.4);
    waterUniforms.uDeep.value.copy(waterBaseColor);
    ripples.forEach((ring) => {
      const phase = (elapsed * 0.24 + (ring.userData.phase as number)) % 1;
      ring.scale.setScalar(1 + phase * 9);
      (ring.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.16;
    });

    // wind and foliage
    windUniforms.uTime.value = elapsed;
    windUniforms.uWind.value = 0.12 + opts.wind;
    trees.forEach((t, i) => {
      t.rotation.z = Math.sin(elapsed * 0.5 + i) * 0.003 * (0.4 + opts.wind);
      t.rotation.x = Math.cos(elapsed * 0.4 + i * 2) * 0.0025 * (0.4 + opts.wind);
    });

    // mist
    mists.forEach((s, i) => {
      const target = i < 3 ? 0.014 + opts.fog * 0.06 : 0.01 + opts.fog * 0.04;
      (s.material as THREE.SpriteMaterial).opacity = target * (1 - nightLevel * 0.4);
      s.position.x += Math.sin(elapsed * 0.02 + i) * 0.004;
    });

    // god rays orient with the sun
    // god rays only make sense at low sun — at high elevation the tilted
    // cylinders lie almost horizontal and read as ugly floating slabs
    const lowSun = 1 - THREE.MathUtils.smoothstep(solar.elevation, 14, 26);
    const rayStrength =
      THREE.MathUtils.smoothstep(solar.elevation, -1, 10) *
      lowSun *
      (0.25 + opts.fog * 0.7) *
      (1 - opts.cloud * 0.45);
    rayMeshes.forEach((m, i) => {
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), solar.dir.clone().negate());
      m.quaternion.copy(q);
      m.position.y = 13 + i * 1.5;
    });
    rayMats.forEach((m, i) => {
      m.uniforms.uIntensity.value = rayStrength * (i === 0 ? 0.09 : 0.06);
      (m.uniforms.uColor.value as THREE.Color).copy(colors.sun);
    });

    // birds
    const bp = birdGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < birdCount; i++) {
      const t = elapsed * 0.12 + i * 1.7;
      const bx = Math.sin(t) * (38 + i * 3) - 4;
      const bz = 8 + Math.cos(t * 0.7) * (26 + i * 2);
      const by = 20 + Math.sin(t * 1.3 + i) * 2.2 + i * 0.8;
      const flap = Math.sin(elapsed * 4 + i * 2) * 0.5;
      const s = 0.9 + i * 0.05;
      const o = i * 12;
      bp.setXYZ(o, bx - s, by + flap * 0.3, bz);
      bp.setXYZ(o + 1, bx, by, bz + 0.2);
      bp.setXYZ(o + 2, bx, by, bz + 0.2);
      bp.setXYZ(o + 3, bx + s, by + flap * 0.3, bz);
    }
    bp.needsUpdate = true;

    // boats
    boats.forEach(({ group, phase }) => {
      group.position.y = 0.08 + Math.sin(elapsed * 0.5 + phase) * 0.08;
      group.rotation.z = Math.sin(elapsed * 0.38 + phase) * 0.02;
    });

    moteMat.uniforms.uTime.value = elapsed;
    moteMat.uniforms.uOpacity.value = 0.08 + day * 0.14;

    refreshEnvMap(Math.round(hour * 5) / 5);
    sunReport.intensity = sunLight.intensity;
    return { ...sunReport };
  };

  return {
    root,
    sunLight,
    hemi,
    sky: sky.mesh,
    water: waterBasePlane,
    windUniforms,
    update,
    reflectionEnabled: (on: boolean) => {
      waterBasePlane.visible = on;
    },
    setQuality: (quality) => {
      const high = quality === "high";
      sunLight.shadow.mapSize.set(high ? 2048 : 1024, high ? 2048 : 1024);
      sunLight.shadow.map?.dispose();
      sunLight.shadow.map = null;
      waterBasePlane.visible = quality !== "fast";
      waterUniforms.uReflect.value = quality === "high" ? 1.4 : 1.0;
      causticPlane.visible = quality !== "fast";
    },
    dispose: () => {
      scene.environment = null;
      envMaps.forEach((e) => e.rt.dispose());
      pmrem.dispose();
      headlandMats.forEach((m) => m.dispose());
      rockMats.forEach((m) => m.dispose());
      geoDispose(root);
    },
  };
}

function geoDispose(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.geometry?.dispose();
      const material = mesh.material as THREE.Material | THREE.Material[];
      const arr = Array.isArray(material) ? material : [material];
      arr.forEach((m) => {
        if (m && !(m as THREE.Material & { userData?: { shared?: boolean } }).userData?.shared) {
          // shared library materials are disposed by the library
          if (!(m as unknown as { isMeshPhysicalMaterial?: boolean })) m.dispose?.();
        }
      });
    }
  });
}

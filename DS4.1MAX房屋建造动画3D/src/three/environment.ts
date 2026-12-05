import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Materials } from "./materials";
import { rng } from "./textures";

export interface WeatherState {
  cloud: number;
  fog: number;
  wind: number;
}

export interface LightTelemetry {
  altitude: number;
  azimuth: number;
  kelvin: number;
  lux: number;
  daylight: number;
  night: number;
}

const clamp = THREE.MathUtils.clamp;
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function softDotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,.95)");
  grad.addColorStop(0.35, "rgba(255,255,255,.38)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function horizontalPlane(w: number, h: number, segments = 1) {
  const geo = new THREE.PlaneGeometry(w, h, segments, segments);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function addBox(
  parent: THREE.Object3D,
  material: THREE.Material,
  size: [number, number, number],
  position: [number, number, number],
  rotation?: [number, number, number],
  cast = true,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// ── Structured reflection water ─────────────────────────────────────────────
class ReflectiveWater {
  public mesh: THREE.Mesh;
  public target: THREE.WebGLRenderTarget;
  private material: THREE.ShaderMaterial;
  private virtualCamera = new THREE.PerspectiveCamera();
  private textureMatrix = new THREE.Matrix4();
  private waterHeight: number;
  private normal = new THREE.Vector3(0, 1, 0);
  private view = new THREE.Vector3();
  private targetPoint = new THREE.Vector3();
  private cameraPosition = new THREE.Vector3();
  private waterPosition = new THREE.Vector3();
  private rotation = new THREE.Matrix4();
  private lookAt = new THREE.Vector3();

  constructor(width: number, depth: number, center: THREE.Vector3, sunDirection: THREE.Vector3) {
    this.waterHeight = center.y;
    this.target = new THREE.WebGLRenderTarget(640, 320, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
    });
    this.material = new THREE.ShaderMaterial({
      name: "Reflection water shader",
      transparent: true,
      depthWrite: false,
      uniforms: {
        uReflection: { value: this.target.texture },
        uTime: { value: 0 },
        uSunDir: { value: sunDirection.clone().normalize() },
        uSunColor: { value: new THREE.Color(0xffddaf) },
        uWind: { value: 0.4 },
        uDeep: { value: new THREE.Color(0x0a292b) },
        uShallow: { value: new THREE.Color(0x3b7e78) },
        uTextureMatrix: { value: this.textureMatrix },
        uOpacity: { value: 0.94 },
      },
      vertexShader: /* glsl */ `
        uniform mat4 uTextureMatrix;
        uniform float uTime;
        uniform float uWind;
        varying vec4 vReflection;
        varying vec3 vWorld;
        varying vec3 vWaveNormal;
        varying float vWave;
        void main() {
          vec3 p = position;
          float wx = p.x;
          float wz = p.z;
          float waveA = sin(wx * 0.34 + uTime * 0.68 + wz * 0.11) * 0.038;
          float waveB = sin(wz * 0.79 - uTime * 0.94 + wx * 0.22) * 0.018;
          float waveC = sin((wx + wz) * 1.65 + uTime * 1.7) * 0.0075;
          float wave = (waveA + waveB + waveC) * uWind;
          p.y += wave;
          vWave = wave;
          float dx = cos(wx * 0.34 + uTime * 0.68 + wz * 0.11) * 0.34 * 0.038
                   + cos((wx + wz) * 1.65 + uTime * 1.7) * 1.65 * 0.0075;
          float dz = cos(wz * 0.79 - uTime * 0.94 + wx * 0.22) * 0.79 * 0.018
                   + cos((wx + wz) * 1.65 + uTime * 1.7) * 1.65 * 0.0075;
          vWaveNormal = normalize(vec3(-dx * uWind * 10.0, 1.0, -dz * uWind * 10.0));
          vec4 world = modelMatrix * vec4(p, 1.0);
          vWorld = world.xyz;
          vReflection = uTextureMatrix * vec4(vWorld, 1.0);
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uReflection;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform float uTime;
        uniform float uOpacity;
        varying vec4 vReflection;
        varying vec3 vWorld;
        varying vec3 vWaveNormal;
        varying float vWave;
        float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
                     mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        void main() {
          vec3 N = normalize(vWaveNormal);
          vec3 V = normalize(cameraPosition - vWorld);
          float ripple = noise(vWorld.xz * 1.8 + uTime * 0.08) - 0.5;
          vec2 distortion = vec2(
            sin(vWorld.z * 2.2 + uTime * 0.9) + sin(vWorld.x * 1.3 - uTime * 0.55),
            cos(vWorld.x * 2.01 + uTime * 0.8) + cos(vWorld.z * 1.5 + uTime * 0.43)
          ) * 0.0024 + ripple * 0.0018;
          vec2 uv = vReflection.xy / max(vReflection.w, 0.0001) + distortion;
          vec3 reflection = texture2D(uReflection, clamp(uv, vec2(0.002), vec2(0.998))).rgb;
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);
          fresnel = mix(0.38, 1.0, fresnel);
          vec3 deep = mix(uDeep, uShallow, smoothstep(-0.25, 0.42, vWave) * 0.42 + 0.16);
          float sunGlint = pow(max(dot(reflect(-normalize(uSunDir), N), V), 0.0), 520.0) * 9.0;
          float dapple = smoothstep(0.78, 1.0, noise(vWorld.xz * 4.0 + uTime * 0.2)) * 0.025;
          vec3 color = mix(deep, reflection, fresnel);
          color += uSunColor * sunGlint;
          color += uShallow * dapple;
          float alpha = mix(0.72, uOpacity, fresnel);
          gl_FragColor = vec4(color, alpha);
        }
      `,
    });
    const geo = horizontalPlane(width, depth, 72);
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.position.copy(center);
    this.mesh.receiveShadow = false;
    this.mesh.renderOrder = 2;
    this.mesh.name = "Tidal reflecting pool";
  }

  setSize(width: number, height: number) {
    this.target.setSize(Math.max(256, width), Math.max(128, height));
  }

  setSun(direction: THREE.Vector3, color: THREE.Color) {
    this.material.uniforms.uSunDir.value.copy(direction).normalize();
    this.material.uniforms.uSunColor.value.copy(color);
  }

  setWeather(time: number, wind: number) {
    this.material.uniforms.uTime.value = time;
    this.material.uniforms.uWind.value = 0.25 + wind * 1.35;
  }

  update(camera: THREE.Camera, renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.updateMatrixWorld();
    this.waterPosition.set(0, this.waterHeight, 0);
    this.cameraPosition.setFromMatrixPosition(camera.matrixWorld);
    this.view.subVectors(this.waterPosition, this.cameraPosition);
    if (this.view.dot(this.normal) > 0) return;

    this.view.reflect(this.normal).negate().add(this.waterPosition);
    this.virtualCamera.position.copy(this.view);
    this.virtualCamera.projectionMatrix.copy(camera.projectionMatrix);
    this.virtualCamera.far = camera.far;
    this.virtualCamera.near = camera.near;
    this.rotation.extractRotation(camera.matrixWorld);
    this.virtualCamera.up.set(0, 1, 0).applyMatrix4(this.rotation).reflect(this.normal);
    this.lookAt.set(0, 0, -1).applyMatrix4(this.rotation).add(this.cameraPosition);
    this.targetPoint.subVectors(this.waterPosition, this.lookAt);
    this.targetPoint.reflect(this.normal).negate().add(this.waterPosition);
    this.virtualCamera.lookAt(this.targetPoint);
    this.virtualCamera.updateMatrixWorld();
    this.virtualCamera.projectionMatrix.copy(camera.projectionMatrix);

    this.textureMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    this.textureMatrix.multiply(this.virtualCamera.projectionMatrix);
    this.textureMatrix.multiply(this.virtualCamera.matrixWorldInverse);

    const oldTarget = renderer.getRenderTarget();
    const oldXr = renderer.xr.enabled;
    renderer.xr.enabled = false;
    this.mesh.visible = false;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(scene, this.virtualCamera);
    renderer.setRenderTarget(oldTarget);
    renderer.xr.enabled = oldXr;
    this.mesh.visible = true;
  }
}

// ── Procedural botany ────────────────────────────────────────────────────────
interface TreeGeometry {
  branches: THREE.BufferGeometry;
  leaves: THREE.BufferGeometry;
}

function makeTreeGeometry(seed: number, height: number, spread: number): TreeGeometry {
  const random = rng(seed);
  const branchGeometries: THREE.BufferGeometry[] = [];
  const leafGeometries: THREE.BufferGeometry[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const tips: THREE.Vector3[] = [];

  const addCylinder = (a: THREE.Vector3, b: THREE.Vector3, radius: number) => {
    const dir = b.clone().sub(a);
    const length = dir.length();
    if (length < 0.02) return;
    const geo = new THREE.CylinderGeometry(radius * 0.68, radius, length, 6, 1, false);
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
    geo.applyMatrix4(m);
    branchGeometries.push(geo);
  };

  const grow = (start: THREE.Vector3, direction: THREE.Vector3, length: number, radius: number, depth: number) => {
    const end = start.clone().add(direction.clone().multiplyScalar(length));
    addCylinder(start, end, radius);
    if (depth >= 4) {
      tips.push(end);
      return;
    }
    const childCount = depth === 0 ? 3 : depth === 1 ? 3 : 2;
    for (let i = 0; i < childCount; i++) {
      const angle = random() * Math.PI * 2;
      const outward = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
      outward.y = 0.38 + random() * 0.28;
      outward.normalize();
      const bend = direction.clone().multiplyScalar(0.35 + random() * 0.38).add(outward.multiplyScalar(0.52 + random() * 0.22));
      bend.y += random() * 0.16;
      bend.normalize();
      grow(end, bend, length * (0.58 + random() * 0.13), radius * 0.61, depth + 1);
    }
  };

  const trunkStart = new THREE.Vector3((random() - 0.5) * 0.22, 0, (random() - 0.5) * 0.22);
  const trunkDir = new THREE.Vector3((random() - 0.5) * 0.08, 1, (random() - 0.5) * 0.08).normalize();
  grow(trunkStart, trunkDir, height * 0.38, height * 0.035, 0);

  const cardBase = new THREE.PlaneGeometry(1, 1);
  tips.forEach((tip) => {
    for (let i = 0; i < 8; i++) {
      const theta = random() * Math.PI * 2;
      const rad = Math.pow(random(), 0.55) * spread * 0.43;
      const pos = tip
        .clone()
        .add(new THREE.Vector3(Math.cos(theta) * rad, (random() - 0.44) * spread * 0.19, Math.sin(theta) * rad));
      const size = spread * (0.16 + random() * 0.2);
      const q = new THREE.Quaternion().setFromEuler(
        new THREE.Euler((random() - 0.5) * 2.4, random() * Math.PI * 2, (random() - 0.5) * 2.4),
      );
      const m = new THREE.Matrix4().compose(pos, q, new THREE.Vector3(size, size, size));
      const geo = cardBase.clone();
      geo.applyMatrix4(m);
      leafGeometries.push(geo);
    }
  });
  cardBase.dispose();
  return {
    branches: mergeGeometries(branchGeometries, false)!,
    leaves: mergeGeometries(leafGeometries, false)!,
  };
}

function createTree(parent: THREE.Object3D, materials: Materials, geometry: TreeGeometry, position: THREE.Vector3, scale: number, rot: number) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rot;
  group.scale.setScalar(scale);
  const branch = new THREE.Mesh(geometry.branches, materials.branch);
  branch.castShadow = true;
  branch.receiveShadow = true;
  branch.frustumCulled = true;
  const leaves = new THREE.Mesh(geometry.leaves, materials.foliage);
  leaves.castShadow = false;
  leaves.userData.skipReflection = true;
  leaves.receiveShadow = true;
  group.add(branch, leaves);
  parent.add(group);
  return group;
}

// ── Sky ─────────────────────────────────────────────────────────────────────
class SkyDome {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  constructor() {
    this.material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(0.3, 0.3, 0.7).normalize() },
        uSunColor: { value: new THREE.Color(0xffd8a1) },
        uDay: { value: 1 },
        uDusk: { value: 0.4 },
        uNight: { value: 0 },
        uCloud: { value: 0.32 },
        uTime: { value: 0 },
        uWarm: { value: new THREE.Color(0xf3a76a) },
        uZenith: { value: new THREE.Color(0x4f86ad) },
        uHorizon: { value: new THREE.Color(0xd6dede) },
        uGround: { value: new THREE.Color(0x28312d) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          vec4 world = modelMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uWarm;
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        uniform float uDay;
        uniform float uDusk;
        uniform float uNight;
        uniform float uCloud;
        uniform float uTime;
        varying vec3 vDir;
        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
                     mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        float fbm(vec2 p) {
          float value = 0.0;
          float amp = 0.5;
          mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);
          for (int i = 0; i < 5; i++) {
            value += amp * noise(p);
            p = rot * p * 2.02 + vec2(11.7, 3.2);
            amp *= 0.51;
          }
          return value;
        }
        void main() {
          vec3 dir = normalize(vDir);
          float elevation = max(dir.y, -0.22);
          float h = pow(clamp(elevation, 0.0, 1.0), 0.48);
          vec3 sky = mix(uHorizon, uZenith, h);
          float sunsetBelt = exp(-pow((elevation - 0.035) / 0.14, 2.0));
          sky = mix(sky, uWarm, uDusk * sunsetBelt * 0.36);
          float sd = max(dot(dir, normalize(uSunDir)), 0.0);
          sky += uSunColor * pow(sd, 7.0) * (0.08 + uDusk * 0.42);
          sky += uSunColor * pow(sd, 850.0) * 18.0;
          sky += vec3(1.0, 0.91, 0.75) * smoothstep(0.99984, 0.99996, sd) * (1.0 - uNight) * 4.0;

          // Two altitude layers of wind-advected clouds.
          float horizonMask = smoothstep(0.015, 0.14, elevation);
          vec2 cuv = dir.xz / (max(elevation, 0.035) + 0.16);
          cuv *= 1.38;
          float warp = fbm(cuv * 0.62 + uTime * 0.0035);
          float clouds = fbm(cuv * 0.86 + vec2(uTime * 0.004, warp * 0.22));
          float high = fbm(cuv * 2.3 + vec2(uTime * 0.002, 0.0));
          float cover = smoothstep(0.73 - uCloud * 0.42, 1.05 - uCloud * 0.3, clouds);
          float cirrus = smoothstep(0.64, 0.95, high) * 0.32 * (1.0 - uCloud * 0.5);
          float cloudLight = 0.45 + 0.55 * smoothstep(-0.1, 0.55, elevation);
          vec3 cloudBase = mix(vec3(0.075, 0.105, 0.125), vec3(0.7, 0.75, 0.76), uDay);
          vec3 cloudColor = mix(cloudBase, uWarm * 0.92, uDusk * 0.42);
          cloudColor = mix(cloudColor, uSunColor, pow(sd, 3.0) * 0.45);
          sky = mix(sky, cloudColor, clamp(cover * horizonMask, 0.0, 0.72));
          sky = mix(sky, cloudColor * 1.1, cirrus * horizonMask * (1.0 - uCloud * 0.35));

          // Stars: sparse and kept away from the bright horizon.
          vec2 starGrid = floor(dir.xz * 520.0 / max(dir.y + 0.75, 0.22));
          float starHash = hash21(starGrid);
          float star = smoothstep(0.9965, 0.9998, starHash) * smoothstep(0.04, 0.32, elevation);
          star *= 0.55 + 0.45 * sin(uTime * 0.22 + starHash * 90.0);
          sky += vec3(0.62, 0.74, 1.0) * star * uNight * 0.86;

          // Atmospheric haze that ties the lake to the horizon.
          float haze = exp(-max(elevation, 0.0) * 14.0) * (0.16 + uDusk * 0.14);
          sky = mix(sky, uHorizon, haze);
          sky = mix(uGround, sky, smoothstep(-0.16, 0.008, dir.y));
          // Fine dithering prevents banding in the gradient.
          sky += (hash21(gl_FragCoord.xy + uTime) - 0.5) / 420.0;
          gl_FragColor = vec4(max(sky, vec3(0.0)), 1.0);
        }
      `,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(310, 64, 38), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
    this.mesh.name = "Procedural atmosphere";
  }

  updateCameraPosition(position: THREE.Vector3) {
    this.mesh.position.copy(position);
  }
}

function createMountainRidge(width: number, height: number, seed: number, z: number, color: number, fog: boolean) {
  const random = rng(seed);
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -8);
  const segments = 30;
  for (let i = 0; i <= segments; i++) {
    const x = -width / 2 + (width / segments) * i;
    const undulation = Math.sin(i * 0.69 + seed) * 0.22 + Math.sin(i * 0.23 + seed * 0.4) * 0.4;
    const peak = height * (0.45 + 0.55 * Math.pow(Math.sin((i / segments) * Math.PI), 1.3)) + undulation * height;
    shape.lineTo(x, peak + (random() - 0.5) * height * 0.08);
  }
  shape.lineTo(width / 2, -8);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 1,
    metalness: 0,
    fog,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, -0.5, z);
  mesh.receiveShadow = false;
  return mesh;
}

export interface EnvironmentAssembly {
  root: THREE.Group;
  sun: THREE.DirectionalLight;
  moon: THREE.DirectionalLight;
  skyLight: THREE.HemisphereLight;
  rectLight: THREE.RectAreaLight;
  interiorLights: THREE.PointLight[];
  pathLights: THREE.PointLight[];
  water: ReflectiveWater;
  sky: SkyDome;
  anchors: Record<string, THREE.Object3D>;
  update(time: number, hours: number, weather: WeatherState, fog: THREE.FogExp2, quality: number): LightTelemetry;
  updateWater(camera: THREE.Camera, renderer: THREE.WebGLRenderer, scene: THREE.Scene): void;
  setReflectionSize(width: number, height: number): void;
  setEnvironmentTexture(texture: THREE.Texture): void;
}

export function createEnvironment(materials: Materials, scene: THREE.Scene): EnvironmentAssembly {
  const root = new THREE.Group();
  root.name = "Coastal site";
  const anchors: Record<string, THREE.Object3D> = {};
  const M = materials;

  // Static reflection environment (local, generated; no remote HDRIs).
  const sky = new SkyDome();
  scene.add(sky.mesh);
  const sunDirection = new THREE.Vector3(-0.72, 0.42, 0.52).normalize();
  const water = new ReflectiveWater(39.2, 25.8, new THREE.Vector3(0, 0.205, 29.39), sunDirection);
  root.add(water.mesh);

  // ── Topography and shore ──────────────────────────────────────────────────
  const terrainGeo = new THREE.PlaneGeometry(300, 300, 150, 150);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const colA = new THREE.Color(0x58614a);
  const colB = new THREE.Color(0x777761);
  const colC = new THREE.Color(0x39453b);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.sqrt(x * x + (z + 4) * (z + 4));
    const hills = smoothstep(46, 118, r);
    const ridge = Math.sin(x * 0.045 + 0.6) * 3.4 + Math.cos(z * 0.055) * 2.6 + Math.sin((x + z) * 0.021) * 5.2;
    const detail = Math.sin(x * 0.19 + z * 0.12) * 0.38 + Math.cos(z * 0.26 - x * 0.06) * 0.24;
    let y = 0.04 + hills * (ridge + 7.5) + hills * detail;
    if (x > -24 && x < 24 && z > 8 && z < 46) y -= 0.22;
    if (x > -24 && x < 24 && z > 46 && z < 62) y = Math.max(-0.8, y - smoothstep(46, 60, z) * 1.15);
    pos.setY(i, y);
    const mix = clamp(0.45 + detail * 0.7 + (Math.sin(x * 0.09) * Math.cos(z * 0.08)) * 0.25, 0, 1);
    const color = colA.clone().lerp(colB, mix * 0.5).lerp(colC, hills * 0.45);
    colors.push(color.r, color.g, color.b);
  }
  terrainGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();
  const terrainMat = M.terrain.clone();
  terrainMat.vertexColors = true;
  terrainMat.map = M.terrain.map?.clone() ?? null;
  if (terrainMat.map) {
    terrainMat.map.repeat.set(28, 28);
    terrainMat.map.needsUpdate = true;
  }
  terrainMat.color.setHex(0xbfc0a8);
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  terrain.position.y = -0.03;
  root.add(terrain);

  // Distant ridges frame the horizon, separate from the pool's near shoreline.
  root.add(createMountainRidge(320, 25, 12, -118, 0x647366, true));
  root.add(createMountainRidge(380, 34, 29, -158, 0x7a8b7c, true));
  root.add(createMountainRidge(470, 44, 47, -205, 0x9aa89a, true));

  // ── Pool vessels, coping and the wet edge ─────────────────────────────────
  const poolMinZ = 16.55;
  const poolMaxZ = 42.6;
  const poolMinX = -19.6;
  const poolMaxX = 19.6;
  const poolFloor = new THREE.Mesh(horizontalPlane(39.2, 26.0), M.pebble);
  poolFloor.position.set(0, 0.045, 29.6);
  poolFloor.receiveShadow = true;
  root.add(poolFloor);
  // Caustic light field on the pool bottom.
  const causticMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uStrength: { value: 0.55 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uStrength;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
      }
      void main() {
        vec2 uv = vUv * vec2(7.0, 4.8);
        float time = uTime * 0.22;
        float c = abs(sin(uv.x * 2.3 + noise(uv + time) * 5.0) + cos(uv.y * 2.8 - time * 0.7));
        c = pow(1.0 - clamp(c * 0.5, 0.0, 1.0), 4.0);
        float caustic = c * (0.45 + 0.55 * noise(uv * 2.0 + time));
        vec3 col = vec3(0.32, 0.74, 0.65) * caustic * uStrength;
        gl_FragColor = vec4(col, caustic * 0.45);
      }
    `,
  });
  const causticGeo = horizontalPlane(39.0, 25.8);
  const caustics = new THREE.Mesh(causticGeo, causticMat);
  caustics.position.set(0, 0.085, 29.6);
  caustics.renderOrder = 1;
  root.add(caustics);
  const poolGroup = new THREE.Group();
  addBox(poolGroup, M.waterEdge, [40.5, 0.14, 0.52], [0, 0.365, poolMinZ - 0.16], undefined, false);
  addBox(poolGroup, M.waterEdge, [40.5, 0.14, 0.52], [0, 0.365, poolMaxZ + 0.16], undefined, false);
  addBox(poolGroup, M.waterEdge, [0.52, 0.14, 26.6], [poolMinX - 0.16, 0.365, 29.58], undefined, false);
  addBox(poolGroup, M.waterEdge, [0.52, 0.14, 26.6], [poolMaxX + 0.16, 0.365, 29.58], undefined, false);
  addBox(poolGroup, M.waterEdge, [0.16, 0.34, 26.4], [poolMinX - 0.38, 0.18, 29.58], undefined, false);
  addBox(poolGroup, M.waterEdge, [0.16, 0.34, 26.4], [poolMaxX + 0.38, 0.18, 29.58], undefined, false);
  // Tidal shelf on the far edge gives a second horizon line.
  addBox(poolGroup, M.wetConcrete, [43.0, 0.32, 2.5], [0, 0.3, 44.7], undefined, false);
  addBox(poolGroup, M.wetConcrete, [43.0, 0.28, 1.8], [0, 0.14, 46.7], undefined, false);
  // A bronze tidal needle in the water, lit from below.
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 5.8, 16), M.steel);
  mast.position.set(-16.4, 3.1, 24.3);
  mast.castShadow = true;
  poolGroup.add(mast);
  for (const [h, r] of [[3.2, 0.42], [4.35, 0.62], [5.45, 0.34]] as const) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.028, 8, 36), M.brass);
    ring.position.set(-16.4, h, 24.3);
    ring.rotation.x = Math.PI / 2;
    poolGroup.add(ring);
  }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M.poolGlow);
  beacon.position.set(-16.4, 6.02, 24.3);
  poolGroup.add(beacon);
  // Stepping-stone platform and a single tree in the pool.
  addBox(poolGroup, M.travertine, [4.1, 0.32, 3.2], [-11.9, 0.36, 28.6], undefined, false);
  // A long submerged ledge gives the water depth and a readable scale line.
  addBox(poolGroup, M.wetConcrete, [26.0, 0.18, 1.1], [3.0, 0.2, 36.6], undefined, false);
  addBox(poolGroup, M.brass, [26.0, 0.018, 0.05], [3.0, 0.3, 36.08], undefined, false);
  addBox(poolGroup, M.wetConcrete, [4.35, 0.12, 3.45], [-11.9, 0.22, 28.6], undefined, false);
  const underwaterLights: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const x = -17.5 + i * 3.9;
    const z = i % 2 === 0 ? poolMinZ + 0.52 : poolMaxZ - 0.52;
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), M.poolGlow);
    lamp.rotation.x = -Math.PI / 2;
    lamp.position.set(x, 0.11, z);
    poolGroup.add(lamp);
    underwaterLights.push(lamp);
  }
  root.add(poolGroup);

  // ── Paving: real joints, per-stone variation and drainage channels ────────
  const pavingBase = new THREE.Mesh(horizontalPlane(72, 68, 1), M.stoneDark);
  pavingBase.position.set(0, 0.26, 7);
  pavingBase.receiveShadow = true;
  root.add(pavingBase);
  const pavingTransforms: Array<{ pos: [number, number, number]; rot: [number, number, number]; tone: number }> = [];
  const randomPaving = rng(4461);
  const addPaving = (x0: number, x1: number, z0: number, z1: number) => {
    const step = 1.18;
    for (let x = x0; x < x1; x += step) {
      for (let z = z0; z < z1; z += step) {
        pavingTransforms.push({
          pos: [x + step / 2 + (randomPaving() - 0.5) * 0.012, 0.31, z + step / 2 + (randomPaving() - 0.5) * 0.012],
          rot: [0, (randomPaving() - 0.5) * 0.008, 0],
          tone: 0.76 + randomPaving() * 0.24,
        });
      }
    }
  };
  addPaving(-20.5, -10.2, 9.0, 16.7);
  addPaving(10.2, 20.5, 9.0, 16.7);
  addPaving(-27.2, -20.5, 13.2, 43.2);
  addPaving(20.5, 27.2, 13.2, 43.2);
  addPaving(-20.5, -10.2, 12.3, 16.7);
  addPaving(10.2, 20.5, 12.3, 16.7);
  addPaving(-27.3, 27.3, 43.1, 47.2);
  addPaving(-22.0, 22.0, -15.4, -11.2);
  const paveGeometry = new THREE.BoxGeometry(1.12, 0.055, 1.12);
  const paveMaterial = M.paving.clone();
  paveMaterial.color.setHex(0xf0e9da);
  const pavingMesh = new THREE.InstancedMesh(paveGeometry, paveMaterial, pavingTransforms.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  pavingTransforms.forEach((item, i) => {
    dummy.position.set(...item.pos);
    dummy.rotation.set(...item.rot);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pavingMesh.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.09, 0.045, item.tone * 0.44);
    pavingMesh.setColorAt(i, color);
  });
  pavingMesh.instanceMatrix.needsUpdate = true;
  if (pavingMesh.instanceColor) pavingMesh.instanceColor.needsUpdate = true;
  pavingMesh.castShadow = false;
  pavingMesh.receiveShadow = true;
  root.add(pavingMesh);
  // Linear drainage grates and tactile strips.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 22; i++) {
      addBox(root, M.blackMetal, [0.09, 0.02, 0.48], [side * (11.4 + (i % 2) * 0.02), 0.35, 10 + i * 0.28], undefined, false);
    }
  }
  addBox(root, M.brass, [0.1, 0.012, 25.0], [0, 0.35, 29.0], undefined, false);

  // Poolside benches with shadow gaps and bronze feet.
  const benchPositions: Array<[number, number, number]> = [
    [-22.2, 0.33, 21.0],
    [-22.2, 0.33, 34.0],
    [22.2, 0.33, 23.0],
    [22.2, 0.33, 36.5],
    [-8.0, 0.33, 15.3],
    [8.0, 0.33, 15.3],
  ];
  for (const [x, y, z] of benchPositions) {
    const rotY = Math.abs(x) > 20 ? Math.PI / 2 : 0;
    addBox(root, M.wood, [3.25, 0.13, 0.54], [x, 0.76 + y, z], [0, rotY, 0]);
    addBox(root, M.wood, [3.25, 0.08, 0.48], [x, 0.94 + y, z - 0.03], [0, rotY, 0]);
    for (const d of [-1.28, 1.28]) {
      addBox(root, M.blackMetal, [0.11, 0.35, 0.4], [x + Math.cos(rotY) * d, 0.48 + y, z - Math.sin(rotY) * d]);
    }
  }
  // Bollards / low path lights.
  const bollardPositions: Array<[number, number]> = [
    [-17.0, 13.8],
    [17.0, 13.8],
    [-25.5, 20.0],
    [-25.5, 32.0],
    [25.5, 21.5],
    [25.5, 35.5],
    [-17.0, 44.9],
    [17.0, 44.9],
  ];
  for (const [x, z] of bollardPositions) {
    addBox(root, M.blackMetal, [0.16, 0.92, 0.16], [x, 0.72, z]);
    addBox(root, M.emissiveSoft, [0.11, 0.07, 0.11], [x, 1.17, z], undefined, false);
  }

  // ── Trees, shrubs, grasses and stones ─────────────────────────────────────
  const treeGeometries = [
    makeTreeGeometry(101, 7.2, 3.3),
    makeTreeGeometry(230, 8.4, 3.8),
    makeTreeGeometry(380, 6.2, 2.8),
  ];
  const treePlacements: Array<[number, number, number, number, number]> = [
    [-20.8, 0.4, 6.0, 1.15, 0.2],
    [-24.0, 0.6, 10.5, 0.86, 1.4],
    [-27.5, 0.9, 1.4, 0.93, 2.2],
    [-21.0, 0.35, -10.5, 1.15, 0.8],
    [-21.4, 0.38, 25.5, 0.7, 1],
    [23.6, 0.4, 5.2, 1.04, 2.8],
    [27.0, 0.55, 11.2, 0.8, 0.2],
    [25.3, 0.4, -5.0, 0.9, 1.2],
    [22.9, 0.38, 30.2, 0.74, 0.4],
    [12.0, 0.35, -21.0, 1.1, 2.6],
    [-2.0, 0.35, -22.5, 1.0, 1.7],
    [-13.5, 0.35, -19.5, 0.8, 0.1],
    [-11.9, 0.5, 28.6, 0.52, 2.1],
    [34.0, 1.4, -8.0, 1.15, 0.8],
    [-35.0, 1.5, 16.0, 1.1, 2.2],
    [-18.6, 0.36, 41.0, 0.82, 0.6],
    [-23.8, 0.4, 34.0, 0.98, 2.4],
    [24.5, 0.36, 38.0, 0.84, 1.6],
    [27.6, 0.42, 27.0, 0.9, 0.3],
    [-21.2, 0.38, 37.5, 0.72, 2.9],
  ];
  treePlacements.forEach(([x, y, z, s, r], index) => {
    const tree = createTree(root, M, treeGeometries[index % treeGeometries.length], new THREE.Vector3(x, y, z), s, r);
    if (index < 4) anchors[`tree${index}`] = tree;
  });
  const shrubGeo = new THREE.PlaneGeometry(1.35, 1.1);
  shrubGeo.translate(0, 0.55, 0);
  const shrubMat = M.foliage.clone();
  shrubMat.color.setHex(0x9eaa7d);
  const shrubTransforms: Array<{ x: number; z: number; s: number; r: number }> = [];
  const randomShrub = rng(1203);
  for (let i = 0; i < 72; i++) {
    const angle = randomShrub() * Math.PI * 2;
    const radius = 25 + randomShrub() * 13;
    shrubTransforms.push({
      x: Math.cos(angle) * radius + (randomShrub() - 0.5) * 4,
      z: Math.sin(angle) * radius * 0.8 - 1,
      s: 0.55 + randomShrub() * 0.8,
      r: randomShrub() * Math.PI,
    });
  }
  for (const [x0, z0, count] of [
    [-22.0, 7.0, 9],
    [23.7, 8.0, 8],
    [-25.6, 26.0, 9],
    [24.8, 30.0, 9],
  ]) {
    for (let i = 0; i < count; i++) {
      shrubTransforms.push({ x: x0 + (randomShrub() - 0.5) * 3.1, z: z0 + (randomShrub() - 0.5) * 7, s: 0.65 + randomShrub() * 0.7, r: randomShrub() * Math.PI });
    }
  }
  const shrubMesh = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubTransforms.length);
  shrubTransforms.forEach((item, i) => {
    dummy.position.set(item.x, 0.32, item.z);
    dummy.rotation.set(0, item.r, 0);
    dummy.scale.setScalar(item.s);
    dummy.updateMatrix();
    shrubMesh.setMatrixAt(i, dummy.matrix);
  });
  shrubMesh.castShadow = false;
  shrubMesh.userData.skipReflection = true;
  shrubMesh.receiveShadow = true;
  root.add(shrubMesh);

  const grassGeo = new THREE.PlaneGeometry(0.74, 1.22);
  grassGeo.translate(0, 0.61, 0);
  const grassTransforms: Array<{ x: number; z: number; s: number; r: number }> = [];
  const randomGrass = rng(8701);
  const grassClusters: Array<[number, number, number]> = [
    [-22.0, 5.5, 38],
    [23.8, 7.2, 34],
    [-26.0, 28.0, 40],
    [25.2, 32.0, 38],
    [-13.3, 29.6, 18],
    [14.1, 14.9, 16],
    [-15.0, 14.9, 18],
    [7.2, -12.2, 24],
  ];
  for (const [cx, cz, count] of grassClusters) {
    for (let i = 0; i < count; i++) {
      grassTransforms.push({
        x: cx + (randomGrass() - 0.5) * 4.2,
        z: cz + (randomGrass() - 0.5) * 2.4,
        s: 0.55 + randomGrass() * 0.9,
        r: randomGrass() * Math.PI,
      });
    }
  }
  const grassMesh = new THREE.InstancedMesh(grassGeo, M.grass, grassTransforms.length * 2);
  grassTransforms.forEach((item, i) => {
    for (let k = 0; k < 2; k++) {
      dummy.position.set(item.x, 0.3, item.z);
      dummy.rotation.set(0, item.r + k * Math.PI * 0.5, 0);
      dummy.scale.set(item.s, item.s * (0.8 + randomGrass() * 0.45), item.s);
      dummy.updateMatrix();
      grassMesh.setMatrixAt(i * 2 + k, dummy.matrix);
    }
  });
  grassMesh.castShadow = false;
  grassMesh.userData.skipReflection = true;
  grassMesh.receiveShadow = true;
  root.add(grassMesh);

  const rockGeometries: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    const rp = geo.attributes.position as THREE.BufferAttribute;
    const rand = rng(90 + i);
    for (let v = 0; v < rp.count; v++) {
      const n = 0.82 + rand() * 0.3;
      rp.setXYZ(v, rp.getX(v) * n, rp.getY(v) * n * 0.62, rp.getZ(v) * n);
    }
    geo.computeVertexNormals();
    rockGeometries.push(geo);
  }
  const rockPositions = [
    [-21.6, 0.5, 2.5],
    [-23.8, 0.5, 4.2],
    [23.0, 0.5, 9.0],
    [-25.6, 0.4, 24.4],
    [24.9, 0.4, 28.3],
    [9.0, 0.36, 16.1],
    [-7.5, 0.36, 16.0],
    [31.0, 0.7, 7.5],
    [-29.0, 0.8, 12.0],
  ];
  rockPositions.forEach(([x, y, z], i) => {
    const rock = new THREE.Mesh(rockGeometries[i % 3], M.stoneDark);
    rock.position.set(x, y, z);
    rock.scale.set(0.65 + (i % 3) * 0.23, 0.35 + (i % 2) * 0.18, 0.7 + (i % 4) * 0.13);
    rock.rotation.set(i * 0.4, i * 1.3, i * 0.2);
    rock.castShadow = true;
    rock.receiveShadow = true;
    root.add(rock);
  });

  // ── Atmosphere: ground mist and dust motes ────────────────────────────────
  const mistTexture = softDotTexture();
  const mistSprites: THREE.Sprite[] = [];
  for (let i = 0; i < 17; i++) {
    const mat = new THREE.SpriteMaterial({
      map: mistTexture,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      color: 0xbccac4,
      blending: THREE.NormalBlending,
    });
    const sprite = new THREE.Sprite(mat);
    const x = -55 + (i * 37.7) % 110;
    const z = 8 - (i * 13.3) % 45;
    sprite.position.set(x, 1.0 + (i % 3) * 0.5, z);
    sprite.scale.set(18 + (i % 4) * 8, 5 + (i % 3) * 2, 1);
    sprite.userData.phase = i * 0.73;
    root.add(sprite);
    mistSprites.push(sprite);
  }
  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 700;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustRandom = rng(311);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (dustRandom() - 0.5) * 72;
    dustPositions[i * 3 + 1] = 0.6 + Math.pow(dustRandom(), 1.7) * 14;
    dustPositions[i * 3 + 2] = 2 + dustRandom() * 35;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.06,
    color: 0xffe8c7,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    sizeAttenuation: true,
    map: mistTexture,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.userData.skipReflection = true;
  root.add(dust);

  scene.add(root);

  // ── Exterior and interior lighting rig ───────────────────────────────────
  const sun = new THREE.DirectionalLight(0xffe9c7, 3.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -45;
  sun.shadow.camera.right = 45;
  sun.shadow.camera.top = 50;
  sun.shadow.camera.bottom = -32;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 180;
  sun.shadow.bias = -0.00022;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 3.5;
  sun.target.position.set(0, 2.5, 2);
  scene.add(sun, sun.target);
  const moon = new THREE.DirectionalLight(0x87a8c7, 0.15);
  moon.position.set(35, 48, -55);
  moon.target.position.set(0, 2, 2);
  scene.add(moon, moon.target);
  const skyLight = new THREE.HemisphereLight(0xb4cbd6, 0x34372f, 0.85);
  scene.add(skyLight);
  const facadeFill = new THREE.DirectionalLight(0xb7ccd2, 0.5);
  facadeFill.position.set(18, 13, 40);
  facadeFill.target.position.set(0, 5, 2);
  scene.add(facadeFill, facadeFill.target);
  const rectLight = new THREE.RectAreaLight(0xffc78f, 2.2, 14, 3.3);
  rectLight.position.set(0, 5.2, 6.4);
  rectLight.lookAt(0, 3.2, -2);
  scene.add(rectLight);

  const interiorLights: THREE.PointLight[] = [];
  const interiorSpecs: Array<[number, number, number, number, number]> = [
    [3.1, 3.9, 2.2, 22, 13],
    [-5.2, 3.7, -2.0, 18, 11],
    [5.2, 8.6, 0.0, 15, 10],
    [-6.0, 8.8, -4.2, 16, 11],
    [1.7, 7.2, -1.8, 14, 9],
  ];
  for (const [x, y, z, intensity, distance] of interiorSpecs) {
    const light = new THREE.PointLight(0xffc584, intensity, distance, 2);
    light.position.set(x, y, z);
    light.castShadow = false;
    scene.add(light);
    interiorLights.push(light);
  }
  const pathLights: THREE.PointLight[] = [];
  for (const [x, z] of [
    [-16.9, 13.8],
    [16.9, 13.8],
    [-25.4, 21],
    [25.4, 21.3],
    [-17, 44.8],
    [17, 44.8],
  ]) {
    const light = new THREE.PointLight(0xffd19b, 4.5, 8, 2);
    light.position.set(x, 1.8, z);
    scene.add(light);
    pathLights.push(light);
  }
  const underwaterLight = new THREE.PointLight(0x7fe4d6, 0.0, 16, 2);
  underwaterLight.position.set(0, 0.12, 26);
  scene.add(underwaterLight);
  const mastLight = new THREE.PointLight(0xffbd7f, 0.0, 12, 2);
  mastLight.position.set(-16.4, 4.6, 24.3);
  scene.add(mastLight);

  let environmentTexture: THREE.Texture | null = null;
  const fogScene = scene.fog;
  const telemetry: LightTelemetry = { altitude: 0, azimuth: 0, kelvin: 5600, lux: 85000, daylight: 1, night: 0 };
  const sunDir = new THREE.Vector3();
  const sunColor = new THREE.Color();
  const horizonColor = new THREE.Color();
  const zenithColor = new THREE.Color();
  const deepSky = new THREE.Color(0x101c2b);
  const dayZenith = new THREE.Color(0x5f8fb0);
  const warmHorizon = new THREE.Color(0xf0ae7b);
  const coolHorizon = new THREE.Color(0xcdd9d8);
  const nightZenith = new THREE.Color(0x07101c);
  const nightHorizon = new THREE.Color(0x14252d);
  const dustBase = Float32Array.from(dustPositions);

  function update(time: number, hours: number, weather: WeatherState, fog: THREE.FogExp2, quality: number): LightTelemetry {
    sun.shadow.radius = 2.2 + quality * 1.8;
    const solarAngle = ((hours - 6) / 12) * Math.PI;
    const elevation = Math.sin(solarAngle) * (Math.PI / 3.05);
    const azimuthPlan = ((hours - 6) / 12) * Math.PI;
    const sunHeight = Math.sin(solarAngle);
    const day = clamp((sunHeight + 0.06) / 0.21, 0, 1);
    const night = 1 - clamp((sunHeight + 0.15) / 0.25, 0, 1);
    const dusk = Math.max(0, 1 - Math.abs(sunHeight - 0.04) / 0.25);
    sunDir.set(Math.cos(azimuthPlan) * Math.cos(elevation), sunHeight, 0.34 + Math.sin(azimuthPlan) * 0.1).normalize();
    sun.position.copy(sunDir).multiplyScalar(105);
    sun.target.position.set(0, 2.7, 2);
    const warm = clamp(1 - sunHeight / 0.55, 0, 1);
    sunColor.setRGB(1, 0.91 - warm * 0.17, 0.82 - warm * 0.31);
    horizonColor.copy(nightHorizon).lerp(coolHorizon, day).lerp(warmHorizon, dusk * 0.92);
    horizonColor.lerp(new THREE.Color(0x86a5a6), Math.max(0, dusk * 0.28));
    zenithColor.copy(nightZenith).lerp(dayZenith, day).lerp(deepSky, night * 0.2);
    zenithColor.lerp(new THREE.Color(0x3f6176), Math.max(0, dusk * 0.3));
    sun.intensity = Math.max(0, sunHeight) * 4.6 + Math.max(0, sunHeight + 0.04) * 1.8 + dusk * 0.7;
    sun.color.copy(sunColor);
    sun.castShadow = day > 0.08;
    moon.intensity = 0.06 + night * 0.36;
    skyLight.intensity = 0.95 + day * 0.45;
    facadeFill.intensity = 0.24 + day * 0.34 + dusk * 0.28;
    facadeFill.color.copy(horizonColor).lerp(new THREE.Color(0xcfe0e2), 0.55);
    skyLight.color.copy(zenithColor).lerp(new THREE.Color(0xffffff), day * 0.38);
    moon.color.setHex(0x8fb0cf);
    moon.position.set(-sunDir.x * 55, 32 + sunHeight * -22, -sunDir.z * 55);
    skyLight.groundColor.setRGB(0.13 + day * 0.12, 0.13 + day * 0.11, 0.1 + day * 0.1);
    sky.material.uniforms.uSunDir.value.copy(sunDir);
    sky.material.uniforms.uSunColor.value.copy(sunColor);
    sky.material.uniforms.uDay.value = day;
    sky.material.uniforms.uDusk.value = dusk;
    sky.material.uniforms.uNight.value = night;
    sky.material.uniforms.uCloud.value = weather.cloud;
    sky.material.uniforms.uTime.value = time;
    sky.material.uniforms.uHorizon.value.copy(horizonColor);
    sky.material.uniforms.uZenith.value.copy(zenithColor);
    sky.material.uniforms.uWarm.value.copy(warmHorizon);
    if (fogScene instanceof THREE.FogExp2) {
      fog.color.copy(horizonColor).lerp(new THREE.Color(0x233430), 0.2 + night * 0.3);
      fog.density = 0.0012 + weather.fog * 0.0055;
    }
    scene.environmentIntensity = 0.68 + day * 0.4;
    water.setSun(sunDir, sunColor);
    water.setWeather(time, weather.wind);
    causticMat.uniforms.uTime.value = time;
    causticMat.uniforms.uStrength.value = 0.35 + day * 0.38;
    const artificial = clamp(night * 0.9 + dusk * 0.42, 0, 1);
    rectLight.intensity = 0.16 + artificial * 0.65;
    interiorLights.forEach((light, i) => {
      light.intensity = (i > 2 ? 3 : 5) + artificial * (i > 2 ? 6 : 12);
    });
    pathLights.forEach((light) => {
      light.intensity = artificial * 5.5;
    });
    underwaterLight.intensity = artificial * 1.8;
    mastLight.intensity = artificial * 1.4;
    M.emissiveWarm.emissiveIntensity = 0.5 + artificial * 0.85;
    M.emissiveSoft.emissiveIntensity = 0.26 + artificial * 0.55;
    M.poolGlow.opacity = 0.55 + artificial * 0.4;
    mistSprites.forEach((sprite) => {
      const p = sprite.userData.phase as number;
      sprite.position.x += Math.sin(time * 0.07 + p) * 0.004;
      sprite.position.z += Math.cos(time * 0.05 + p) * 0.003;
      const mat = sprite.material as THREE.SpriteMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, (0.035 + dusk * 0.06 + night * 0.02) * (0.45 + weather.fog * 1.25), 0.03);
      mat.color.copy(horizonColor).lerp(new THREE.Color(0xd5ded8), 0.62);
    });
    dustMat.opacity = 0.12 + day * 0.14 + dusk * 0.08;
    dustMat.color.copy(sunColor).lerp(new THREE.Color(0xffffff), 0.35);
    const dp = dust.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < dustCount; i++) {
      const phase = i * 0.618;
      dp.setXYZ(
        i,
        dustBase[i * 3] + Math.sin(time * 0.08 + phase) * (0.25 + weather.wind * 0.5),
        dustBase[i * 3 + 1] + Math.sin(time * 0.15 + phase) * 0.16,
        dustBase[i * 3 + 2] + Math.cos(time * 0.06 + phase * 1.3) * 0.24,
      );
    }
    dp.needsUpdate = true;
    underwaterLights.forEach((lamp) => {
      (lamp.material as THREE.MeshBasicMaterial).opacity = 0.4 + artificial * 0.6;
    });
    if (environmentTexture) {
      // Keep the generated environment's physical brightness in step with dusk.
    }

    const altitudeDeg = THREE.MathUtils.radToDeg(Math.asin(clamp(sunHeight, -1, 1)));
    telemetry.altitude = altitudeDeg;
    const azimuthDeg = 90 + ((hours - 6) / 12) * 180;
    telemetry.azimuth = ((azimuthDeg % 360) + 360) % 360;
    // CCT follows atmospheric extinction near the horizon; the blue hour is cool, not amber.
    let kelvinValue: number;
    if (sunHeight > 0.05) {
      kelvinValue = 2600 + Math.min(1, sunHeight / 0.9) * 3900;
    } else if (sunHeight > -0.1) {
      kelvinValue = 2600 + Math.min(1, (sunHeight + 0.1) / 0.15) * 2400;
    } else {
      kelvinValue = 6800 + night * 1800;
    }
    telemetry.kelvin = Math.round(kelvinValue);
    telemetry.lux = Math.round(Math.max(0.4, Math.pow(Math.max(0, sunHeight), 0.72) * 105000));
    telemetry.daylight = day;
    telemetry.night = night;
    return telemetry;
  }

  function setEnvironmentTexture(texture: THREE.Texture) {
    environmentTexture = texture;
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = texture;
  }

  return {
    root,
    sun,
    moon,
    skyLight,
    rectLight,
    interiorLights,
    pathLights,
    water,
    sky,
    anchors,
    update,
    updateWater: (camera, renderer, renderScene) => {
      const hidden: THREE.Object3D[] = [];
      renderScene.traverse((object) => {
        if (object.userData.skipReflection && object.visible) {
          object.visible = false;
          hidden.push(object);
        }
      });
      water.update(camera, renderer, renderScene);
      hidden.forEach((object) => {
        object.visible = true;
      });
    },
    setReflectionSize: (width: number, height: number) => water.setSize(width, height),
    setEnvironmentTexture,
  };
}

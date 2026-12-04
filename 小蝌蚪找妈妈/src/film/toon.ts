import * as THREE from "three";

/**
 * 三渲二材质核心
 * 1. MeshToon + 三阶梯度贴图 —— 赛璐珞硬阴影
 * 2. 着色器注入硬边轮廓光 (rim light)
 * 3. 法线外扩 Back-face 描边 —— 墨线
 * 4. GPU 顶点形变：尾巴摆动 / 水草摇曳
 */

export type V3 = [number, number, number];

export const INK = new THREE.Color(0x1b2425);
export const SPHERE = new THREE.SphereGeometry(1, 48, 32);
export const LOW_SPHERE = new THREE.SphereGeometry(1, 20, 14);

/** 全局时间 uniform（水草、环境形变共享） */
export const globalTime = { value: 0 };

let grad: THREE.DataTexture | null = null;
export function gradientMap() {
  if (grad) return grad;
  const d = new Uint8Array([78, 158, 222, 255]);
  grad = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat);
  grad.minFilter = THREE.NearestFilter;
  grad.magFilter = THREE.NearestFilter;
  grad.generateMipmaps = false;
  grad.needsUpdate = true;
  return grad;
}

export type TailDeform = {
  kind: "tail";
  phase: { value: number };
  amp: { value: number };
  len: { value: number };
};
export type SwayDeform = { kind: "sway"; strength: { value: number } };
export type Deform = TailDeform | SwayDeform;

type Shader = THREE.WebGLProgramParametersWithUniforms;

function injectDeform(s: Shader, d?: Deform) {
  if (!d) return;
  if (d.kind === "tail") {
    s.uniforms.uPhase = d.phase;
    s.uniforms.uAmp = d.amp;
    s.uniforms.uLen = d.len;
    s.vertexShader =
      "uniform float uPhase;\nuniform float uAmp;\nuniform float uLen;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float bx = clamp(-transformed.x / uLen, 0.0, 1.0);
        transformed.y += sin(bx * 4.6 - uPhase) * uAmp * bx * (0.35 + bx);`,
      );
  } else {
    s.uniforms.uTime = globalTime;
    s.uniforms.uSway = d.strength;
    s.vertexShader =
      "uniform float uTime;\nuniform float uSway;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float ph = modelMatrix[3].x * 0.55 + modelMatrix[3].z * 0.9;
        #ifdef USE_INSTANCING
          ph += instanceMatrix[3].x * 0.73 + instanceMatrix[3].z * 1.31;
        #endif
        float hk = max(transformed.y, 0.0);
        transformed.x += sin(uTime * 1.15 - hk * 0.55 + ph) * uSway * (hk * 0.05 + hk * hk * 0.009);
        transformed.z += cos(uTime * 0.8 - hk * 0.4 + ph) * uSway * hk * 0.025;`,
      );
  }
}

type ToonOpts = {
  map?: THREE.Texture | null;
  rim?: number;
  deform?: Deform;
  side?: THREE.Side;
  vertexColors?: boolean;
  emissive?: number;
};

/** 赛璐珞材质（带硬边轮廓光） */
export function toon(color: THREE.ColorRepresentation, o: ToonOpts = {}) {
  const m = new THREE.MeshToonMaterial({
    color,
    gradientMap: gradientMap(),
    map: o.map ?? null,
    side: o.side ?? THREE.FrontSide,
    vertexColors: o.vertexColors ?? false,
    emissive: o.emissive ?? 0x000000,
  });
  const rim = { value: o.rim ?? 0.5 };
  m.onBeforeCompile = (s) => {
    injectDeform(s, o.deform);
    s.uniforms.uRim = rim;
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uRim;")
      .replace(
        "#include <opaque_fragment>",
        `{
          vec3 vd = normalize(vViewPosition);
          float rf = 1.0 - clamp(dot(vd, normal), 0.0, 1.0);
          float rimBand = smoothstep(0.64, 0.7, rf);
          vec3 rimCol = mix(vec3(1.0, 0.96, 0.82), diffuseColor.rgb * 2.2 + 0.15, 0.45);
          outgoingLight += rimCol * rimBand * uRim * 0.55;
        }
        #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => `toon-${o.deform?.kind ?? "none"}`;
  return m;
}

const inkCache = new Map<string, THREE.MeshBasicMaterial>();

/** 墨线材质：沿法线外扩的背面 */
export function ink(thick: number, deform?: Deform) {
  const key = `${thick.toFixed(4)}`;
  if (!deform && inkCache.has(key)) return inkCache.get(key)!;
  const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const t = { value: thick };
  m.onBeforeCompile = (s) => {
    s.uniforms.uThick = t;
    s.vertexShader =
      "uniform float uThick;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntransformed += normalize(normal) * uThick;",
      );
    injectDeform(s, deform);
  };
  m.customProgramCacheKey = () => `ink-${deform?.kind ?? "none"}`;
  if (!deform) inkCache.set(key, m);
  return m;
}

export type PartOpts = {
  s?: V3;
  p?: V3;
  r?: V3;
  /** 世界空间下的墨线粗细 */
  line?: number;
  deform?: Deform;
  shadow?: boolean;
};

/** 带墨线的部件 */
export function part(geo: THREE.BufferGeometry, mat: THREE.Material, o: PartOpts = {}) {
  const g = new THREE.Group();
  const s = o.s ?? [1, 1, 1];
  if (o.p) g.position.set(...o.p);
  if (o.r) g.rotation.set(...o.r);
  g.scale.set(...s);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = o.shadow ?? true;
  mesh.receiveShadow = true;
  g.add(mesh);
  const line = o.line ?? 0.028;
  if (line > 0) {
    const avg = (Math.abs(s[0]) + Math.abs(s[1]) + Math.abs(s[2])) / 3;
    const e = new THREE.Mesh(geo, ink(line / avg, o.deform));
    e.renderOrder = -1;
    g.add(e);
  }
  g.userData.mesh = mesh;
  return g;
}

/** 薄片挤出（尾巴、鳍、叶） */
export function extrude(shape: THREE.Shape, depth = 0.04, curve = 24) {
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.5,
    bevelSize: depth * 0.45,
    bevelSegments: 2,
    curveSegments: curve,
  }).translate(0, 0, -depth / 2);
}

export function tailShape(len: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(0.1, h * 0.55);
  s.bezierCurveTo(-len * 0.3, h * 0.75, -len * 0.7, h * 0.62, -len, h * 0.08);
  s.quadraticCurveTo(-len * 1.02, 0, -len, -h * 0.08);
  s.bezierCurveTo(-len * 0.7, -h * 0.62, -len * 0.3, -h * 0.75, 0.1, -h * 0.55);
  s.closePath();
  return s;
}

export function forkTail(len: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(0.1, h * 0.22);
  s.bezierCurveTo(-len * 0.4, h * 0.35, -len * 0.75, h * 0.9, -len, h);
  s.quadraticCurveTo(-len * 0.72, h * 0.25, -len * 0.62, 0);
  s.quadraticCurveTo(-len * 0.72, -h * 0.25, -len, -h);
  s.bezierCurveTo(-len * 0.75, -h * 0.9, -len * 0.4, -h * 0.35, 0.1, -h * 0.22);
  s.closePath();
  return s;
}

export function leafShape(len: number, w: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(len * 0.25, w, len * 0.75, w * 0.9, len, 0);
  s.bezierCurveTo(len * 0.75, -w * 0.9, len * 0.25, -w, 0, 0);
  return s;
}

export function finShape(len: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(len * 0.1, h * 0.9, len * 0.55, h, len, h * 0.2);
  s.lineTo(len * 0.95, 0);
  s.closePath();
  return s;
}

/** 卡通眼睛：眼白 + 瞳孔 + 高光 */
export function eye(r: number, look: THREE.Vector3, pupil = 0x13201f, pupilScale = 0.56) {
  const g = new THREE.Group();
  g.add(part(SPHERE, toon(0xfbf7e8, { rim: 0.1 }), { s: [r, r, r], line: 0.018, shadow: false }));
  const d = look.clone().normalize();
  const p = new THREE.Mesh(SPHERE, new THREE.MeshBasicMaterial({ color: pupil }));
  p.scale.setScalar(r * pupilScale);
  p.position.copy(d).multiplyScalar(r * (1 - pupilScale * 0.62));
  g.add(p);
  const gl = new THREE.Mesh(LOW_SPHERE, new THREE.MeshBasicMaterial({ color: 0xffffff }));
  gl.scale.setScalar(r * 0.17);
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3().crossVectors(up, d).normalize().multiplyScalar(-0.22 * r);
  gl.position.copy(d).multiplyScalar(r * 1.1).addScaledVector(up, r * 0.28).add(side);
  g.add(gl);
  return g;
}

/** 墨线弧（嘴巴） */
export function arc(radius: number, tube: number, angle: number, color: THREE.ColorRepresentation = INK) {
  const geo = new THREE.TorusGeometry(radius, tube, 8, 28, angle);
  geo.rotateZ(-Math.PI / 2 - angle / 2);
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
export const range = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
export const pulse = (t: number, a: number, b: number, f = 0.4) => range(t, a, a + f) * (1 - range(t, b - f, b));

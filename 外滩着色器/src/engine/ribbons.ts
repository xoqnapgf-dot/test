import * as THREE from "three";
import { RIBBON_VERT, RIBBON_FRAG } from "./shaders";

/**
 * Batched brush-stroke ribbons. Each ribbon is a strip of S samples (head → tail).
 * Owners (walkers / boats) push their trail into the batch every frame.
 */
export class RibbonSystem {
  readonly S: number;
  readonly max: number;
  readonly mesh: THREE.Mesh;
  private geo: THREE.BufferGeometry;
  private pos: Float32Array;
  private tan: Float32Array;
  private params: Float32Array;
  private colA: Float32Array;
  private colB: Float32Array;
  private free: number[] = [];
  private used = new Set<number>();
  private highest = 0;

  constructor(max: number, S: number, uniforms: Record<string, THREE.IUniform>) {
    this.S = S;
    this.max = max;
    const V = max * S * 2;
    this.pos = new Float32Array(V * 3);
    this.tan = new Float32Array(V * 3);
    this.params = new Float32Array(V * 4);
    this.colA = new Float32Array(V * 3);
    this.colB = new Float32Array(V * 3);
    const side = new Float32Array(V);
    const us = new Float32Array(V);
    const idx: number[] = [];
    for (let r = 0; r < max; r++) {
      for (let i = 0; i < S; i++) {
        const v = (r * S + i) * 2;
        side[v] = -1;
        side[v + 1] = 1;
        us[v] = us[v + 1] = i / (S - 1);
        if (i < S - 1) {
          idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
        }
      }
    }
    for (let r = max - 1; r >= 0; r--) this.free.push(r);
    const g = new THREE.BufferGeometry();
    const mk = (a: Float32Array, n: number, dyn = true) => {
      const at = new THREE.BufferAttribute(a, n);
      if (dyn) at.setUsage(THREE.DynamicDrawUsage);
      return at;
    };
    g.setAttribute("position", mk(this.pos, 3));
    g.setAttribute("aTangent", mk(this.tan, 3));
    g.setAttribute("aParams", mk(this.params, 4));
    g.setAttribute("aColA", mk(this.colA, 3));
    g.setAttribute("aColB", mk(this.colB, 3));
    g.setAttribute("aSide", mk(side, 1, false));
    g.setAttribute("aU", mk(us, 1, false));
    g.setIndex(idx);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 2000);
    g.setDrawRange(0, 0);
    this.geo = g;
    const mat = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERT,
      fragmentShader: RIBBON_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
  }

  alloc(): number {
    const id = this.free.pop();
    if (id === undefined) return -1;
    this.used.add(id);
    this.highest = Math.max(this.highest, id + 1);
    return id;
  }

  release(id: number) {
    if (id < 0 || !this.used.has(id)) return;
    this.used.delete(id);
    this.free.push(id);
    // zero alpha so it disappears
    const S = this.S;
    for (let i = 0; i < S * 2; i++) this.params[((id * S) * 2 + i) * 4 + 3] = 0;
    let h = 0;
    this.used.forEach((u) => (h = Math.max(h, u + 1)));
    this.highest = h;
  }

  /** pts: S*3 trail samples, head first. */
  write(id: number, pts: Float32Array, width: number, seed: number, flat: number, alpha: number, a: THREE.Color, b: THREE.Color) {
    if (id < 0) return;
    const S = this.S;
    for (let i = 0; i < S; i++) {
      const i0 = Math.max(0, i - 1);
      const i1 = Math.min(S - 1, i + 1);
      let tx = pts[i0 * 3] - pts[i1 * 3];
      let ty = pts[i0 * 3 + 1] - pts[i1 * 3 + 1];
      let tz = pts[i0 * 3 + 2] - pts[i1 * 3 + 2];
      const l = Math.hypot(tx, ty, tz);
      if (l < 1e-5) {
        tx = 1;
        ty = 0;
        tz = 0;
      } else {
        tx /= l;
        ty /= l;
        tz /= l;
      }
      for (let s = 0; s < 2; s++) {
        const v = (id * S + i) * 2 + s;
        this.pos[v * 3] = pts[i * 3];
        this.pos[v * 3 + 1] = pts[i * 3 + 1];
        this.pos[v * 3 + 2] = pts[i * 3 + 2];
        this.tan[v * 3] = tx;
        this.tan[v * 3 + 1] = ty;
        this.tan[v * 3 + 2] = tz;
        this.params[v * 4] = width;
        this.params[v * 4 + 1] = seed;
        this.params[v * 4 + 2] = flat;
        this.params[v * 4 + 3] = alpha;
        this.colA[v * 3] = a.r;
        this.colA[v * 3 + 1] = a.g;
        this.colA[v * 3 + 2] = a.b;
        this.colB[v * 3] = b.r;
        this.colB[v * 3 + 1] = b.g;
        this.colB[v * 3 + 2] = b.b;
      }
    }
  }

  commit() {
    const n = this.highest * this.S * 2;
    for (const k of ["position", "aTangent", "aParams", "aColA", "aColB"]) {
      const at = this.geo.getAttribute(k) as THREE.BufferAttribute;
      at.clearUpdateRanges();
      at.addUpdateRange(0, n * at.itemSize);
      at.needsUpdate = true;
    }
    this.geo.setDrawRange(0, this.highest * (this.S - 1) * 6);
  }

  dispose() {
    this.geo.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

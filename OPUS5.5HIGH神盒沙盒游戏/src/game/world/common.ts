import * as THREE from "three";
import type { BoxBuildCtx, Collider, Interactable } from "./types";
import type { PlinthOpts } from "./kit";

export const ease = {
  outCubic: (k: number) => 1 - Math.pow(1 - k, 3),
  inOut: (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  outBack: (k: number) => {
    const c1 = 1.70158,
      c3 = c1 + 1;
    return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
  },
  inCubic: (k: number) => k * k * k,
};

type Job = { t: number; d: number; f: (k: number) => void; done?: () => void; delay: number };
export class Anim {
  private l: Job[] = [];
  add(d: number, f: (k: number) => void, done?: () => void, delay = 0) {
    this.l.push({ t: 0, d, f, done, delay });
  }
  update(dt: number) {
    for (const a of [...this.l]) {
      if (a.delay > 0) {
        a.delay -= dt;
        continue;
      }
      a.t += dt;
      const k = Math.min(1, a.t / a.d);
      a.f(k);
      if (k >= 1) {
        this.l.splice(this.l.indexOf(a), 1);
        a.done?.();
      }
    }
  }
}

export interface Shell {
  g: THREE.Group;
  H: number;
  anim: Anim;
  colliders: Collider[];
  inter: Interactable[];
  col(x: number, z: number, r: number): void;
  ia(o: Interactable): Interactable;
}

export function shell(ctx: BoxBuildCtx, p: Omit<PlinthOpts, "half">): Shell {
  const g = new THREE.Group();
  const H = ctx.half;
  g.add(ctx.kit.plinth({ half: H, ...p }));
  const colliders: Collider[] = [];
  const inter: Interactable[] = [];
  return {
    g,
    H,
    anim: new Anim(),
    colliders,
    inter,
    col: (x, z, r) => colliders.push({ x, z, r }),
    ia: (o) => {
      inter.push(o);
      return o;
    },
  };
}

export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** HDR colour for MeshBasic/Line materials so bloom catches them. */
export const hdr = (c: THREE.ColorRepresentation, k: number) => new THREE.Color(c).multiplyScalar(k);

/** Expanding wire-cube burst (visual "box" motif). */
export function cubeBurst(parent: THREE.Object3D, anim: Anim, pos: THREE.Vector3, color: THREE.ColorRepresentation, from = 0.4, to = 4, dur = 1.1) {
  const mat = new THREE.LineBasicMaterial({ color: hdr(color, 3), transparent: true, opacity: 1, depthWrite: false });
  const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), mat);
  m.position.copy(pos);
  parent.add(m);
  const rx = Math.random() * 3,
    ry = Math.random() * 3;
  anim.add(
    dur,
    (k) => {
      const e = ease.outCubic(k);
      m.scale.setScalar(from + (to - from) * e);
      m.rotation.set(rx + e * 1.5, ry + e, 0);
      mat.opacity = 1 - k;
    },
    () => {
      parent.remove(m);
      m.geometry.dispose();
      mat.dispose();
    }
  );
}

/** Vertical light beam that fades in/out. */
export function beamColumn(kitBeamMat: THREE.ShaderMaterial, radius = 0.5, height = 6): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 24, 1, true), kitBeamMat);
  m.geometry.translate(0, height / 2, 0);
  return m;
}

/** set position on an object and return it (Object3D.position is read-only). */
export function withPos<T extends THREE.Object3D>(o: T, p: THREE.Vector3): T {
  o.position.copy(p);
  return o;
}

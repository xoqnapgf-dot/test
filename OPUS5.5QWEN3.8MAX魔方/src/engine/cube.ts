import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { AIS, ABILITIES, linkBetween, T as TAG } from "./data";
import { stickerVert, stickerFragFor } from "./stickerShader";

export interface Move {
  axis: number; // 0 x, 1 y, 2 z
  layer: number; // -1 | 1 (middle layers are fixed)
  q: number; // quarter turns, + = CCW about +axis
}

interface QueuedMove extends Move {
  dur: number;
  pause: number;
}

export interface Sticker {
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  id: number;
  home: number;
  face: number;
  row: number;
  col: number;
}

export interface FaceState {
  stickers: (Sticker | null)[]; // 9, row-major
  homes: number[];
  abilities: number[];
  hostRatio: number;
  complete: boolean;
  links: { a: number; b: number; type: number; partnerColor: THREE.Color }[]; // a,b = cell indices
}

const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const v3 = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
export const FACE_N = AIS.map((a) => v3(a.normal));
export const FACE_U = AIS.map((a) => v3(a.u));
export const FACE_V = AIS.map((a) => v3(a.v));
export const ACCENTS = [
  new THREE.Color().setRGB(0.22, 0.1, 0.07),
  new THREE.Color().setRGB(0.063, 0.64, 0.5),
  new THREE.Color().setRGB(0.98, 0.7, 0.82),
  new THREE.Color().setRGB(0.58, 0.66, 0.8),
  new THREE.Color().setRGB(0.62, 0.86, 1.0),
  new THREE.Color().setRGB(0.9, 0.74, 1.0),
];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export class Cube {
  root = new THREE.Group();
  pivot = new THREE.Object3D();
  cubies: THREE.Mesh[] = [];
  stickers: Sticker[] = [];
  faces: FaceState[] = [];
  history: Move[] = [];
  queue: QueuedMove[] = [];
  timeU = { value: 0 };
  linkVisU = { value: 1 };
  completeVal = [0, 0, 0, 0, 0, 0];
  private pauseLeft = 0;
  anim: {
    axis: number;
    layer: number;
    from: number;
    to: number;
    t: number;
    dur: number;
    sel: THREE.Object3D[];
    interactive: boolean;
    angle: number;
  } | null = null;
  onChange: (() => void) | null = null;
  movesSinceChange = 0;

  /** bevel = 0 disables the second glyph sample used for the embossed print */
  constructor(bevel = 1) {
    this.root.add(this.pivot);
    const bodyGeo = new RoundedBoxGeometry(0.98, 0.98, 0.98, 4, 0.085);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0b10,
      roughness: 0.32,
      metalness: 0.62,
      clearcoat: 1.0,
      clearcoatRoughness: 0.26,
      envMapIntensity: 1.15,
      sheen: 0.25,
      sheenColor: new THREE.Color(0x2a3550),
    });
    const plane = new THREE.PlaneGeometry(0.94, 0.94);
    const basis = new THREE.Matrix4();
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          const body = new THREE.Mesh(bodyGeo, bodyMat);
          body.position.set(x, y, z);
          body.userData.cubie = true;
          this.root.add(body);
          this.cubies.push(body);
          const pos = new THREE.Vector3(x, y, z);
          for (let f = 0; f < 6; f++) {
            const n = FACE_N[f];
            if (Math.round(pos.dot(n)) !== 1) continue;
            const col = Math.round(pos.dot(FACE_U[f])) + 1;
            const row = 1 - Math.round(pos.dot(FACE_V[f]));
            const idx = row * 3 + col;
            const id = f * 9 + idx;
            const mat = new THREE.ShaderMaterial({
              vertexShader: stickerVert,
              fragmentShader: stickerFragFor(f),
              uniforms: {
                uTime: this.timeU,
                uLinkVis: this.linkVisU,
                uAbility: { value: id },
                uHost: { value: f },
                uFacePos: { value: new THREE.Vector2(col - 1, 1 - row) },
                uToFace: { value: new THREE.Vector4(1, 0, 0, 1) },
                uLinks: { value: new THREE.Vector4() },
                uLinkType: { value: new THREE.Vector4() },
                uLinkDir: { value: new THREE.Vector4() },
                uPartner: { value: [new THREE.Color(), new THREE.Color(), new THREE.Color(), new THREE.Color()] },
                uSpeed: { value: 1 },
                uPhase: { value: id * 1.37 },
                uComplete: { value: 0 },
                uFocus: { value: 0 },
                uFuse: { value: new THREE.Color() },
                uFuseAmt: { value: 0 },
                uHostRatio: { value: 1 },
                uActive: { value: 1 },
                uBevel: { value: bevel },
              },
            });
            const mesh = new THREE.Mesh(plane, mat);
            basis.makeBasis(FACE_U[f], FACE_V[f], n);
            mesh.quaternion.setFromRotationMatrix(basis);
            mesh.position.copy(n).multiplyScalar(0.493);
            mesh.userData.sticker = id;
            body.add(mesh);
            this.stickers.push({ mesh, mat, id, home: f, face: f, row, col });
          }
        }
    this.recompute();
  }

  get busy() {
    return !!this.anim || this.queue.length > 0 || this.pauseLeft > 0;
  }

  isSolved() {
    return this.faces.every((f) => f.complete);
  }

  // ---------------- move engine ----------------
  private select(axis: number, layer: number) {
    return this.cubies.filter((c) => Math.round(c.position.getComponent(axis)) === layer);
  }

  beginInteractive(axis: number, layer: number) {
    this.finishNow();
    const sel = this.select(axis, layer);
    this.pivot.quaternion.identity();
    this.pivot.updateMatrixWorld(true);
    sel.forEach((c) => this.pivot.attach(c));
    this.anim = { axis, layer, from: 0, to: 0, t: 0, dur: 1, sel, interactive: true, angle: 0 };
    this.linkVisU.value = Math.min(this.linkVisU.value, 1);
    sel.forEach((c) => c.children.forEach((s) => this.setFocus(s, 1)));
  }

  setInteractiveAngle(a: number) {
    if (!this.anim || !this.anim.interactive) return;
    this.anim.angle = a;
    this.pivot.quaternion.setFromAxisAngle(AXES[this.anim.axis], a);
  }

  releaseInteractive(target: number) {
    if (!this.anim || !this.anim.interactive) return;
    const a = this.anim;
    a.interactive = false;
    a.from = a.angle;
    a.to = target;
    a.t = 0;
    a.dur = 0.16 + 0.22 * Math.min(1, Math.abs(target - a.angle) / (Math.PI / 2));
  }

  private setFocus(o: THREE.Object3D, v: number) {
    const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined;
    if (m && m.uniforms && m.uniforms.uFocus) m.uniforms.uFocus.value = v;
  }

  enqueue(moves: Move[], dur: number, pause = 0.12) {
    moves.forEach((m) => this.queue.push({ ...m, dur: Math.abs(m.q) === 2 ? dur * 1.45 : dur, pause }));
  }

  clearQueue() {
    this.queue.length = 0;
    this.pauseLeft = 0;
  }

  private startMove(m: QueuedMove) {
    const sel = this.select(m.axis, m.layer);
    this.pivot.quaternion.identity();
    this.pivot.updateMatrixWorld(true);
    sel.forEach((c) => this.pivot.attach(c));
    this.anim = {
      axis: m.axis,
      layer: m.layer,
      from: 0,
      to: (m.q * Math.PI) / 2,
      t: 0,
      dur: m.dur,
      sel,
      interactive: false,
      angle: 0,
    };
    this.pauseLeft = m.pause;
  }

  /** instantly complete any running animation (used when the player grabs the cube) */
  finishNow() {
    if (!this.anim) return;
    const a = this.anim;
    if (a.interactive) {
      a.to = Math.round(a.angle / (Math.PI / 2)) * (Math.PI / 2);
      if (a.layer === 0) a.to = 0;
    }
    a.angle = a.to;
    this.pivot.quaternion.setFromAxisAngle(AXES[a.axis], a.to);
    this.commit();
  }

  private commit() {
    const a = this.anim!;
    this.pivot.updateMatrixWorld(true);
    const m4 = new THREE.Matrix4();
    a.sel.forEach((c) => {
      this.root.attach(c);
      c.position.set(Math.round(c.position.x), Math.round(c.position.y), Math.round(c.position.z));
      m4.makeRotationFromQuaternion(c.quaternion);
      const e = m4.elements;
      for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) e[i] = Math.round(e[i]);
      c.quaternion.setFromRotationMatrix(m4);
      c.children.forEach((s) => this.setFocus(s, 0));
    });
    this.pivot.quaternion.identity();
    let q = Math.round(a.to / (Math.PI / 2)) % 4;
    if (q > 2) q -= 4;
    if (q < -2) q += 4;
    this.anim = null;
    if (q !== 0 && a.layer !== 0) {
      this.pushHistory({ axis: a.axis, layer: a.layer, q });
      this.recompute();
      if (this.isSolved()) this.history.length = 0;
      this.onChange && this.onChange();
    }
  }

  private pushHistory(m: Move) {
    const last = this.history[this.history.length - 1];
    if (last && last.axis === m.axis && last.layer === m.layer) {
      let q = (((last.q + m.q) % 4) + 4) % 4;
      if (q === 3) q = -1;
      if (q === 0) this.history.pop();
      else last.q = q;
    } else this.history.push({ ...m });
  }

  /** reverse the full move history at slow-to-medium speed */
  solve() {
    this.clearQueue();
    if (this.isSolved()) {
      this.history.length = 0;
      return;
    }
    const inv = this.history
      .slice()
      .reverse()
      .map((m) => ({ axis: m.axis, layer: m.layer, q: m.q === 2 ? 2 : -m.q }));
    const dur = inv.length > 40 ? 0.32 : inv.length > 22 ? 0.5 : 0.72;
    this.enqueue(inv, dur, inv.length > 40 ? 0.05 : 0.22);
  }

  scramble(mode: "full" | "axis") {
    this.clearQueue();
    const moves: Move[] = [];
    let last = -1;
    if (mode === "full") {
      const n = 14 + Math.floor(Math.random() * 7);
      for (let i = 0; i < n; i++) {
        let axis: number, layer: number, key: number;
        do {
          axis = Math.floor(Math.random() * 3);
          layer = Math.random() < 0.5 ? -1 : 1;
          key = axis * 3 + layer;
        } while (key === last);
        last = key;
        const r = Math.random();
        moves.push({ axis, layer, q: r < 0.42 ? 1 : r < 0.84 ? -1 : 2 });
      }
    } else {
      const axis = Math.floor(Math.random() * 3);
      const n = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) {
        const layer = i % 2 === 0 ? -1 : 1;
        moves.push({ axis, layer, q: Math.random() < 0.5 ? 1 : -1 });
      }
      // same-axis turns commute: make sure the net result is not the identity
      const net = (l: number) => (((moves.filter((m) => m.layer === l).reduce((s, m) => s + m.q, 0) % 4) + 4) % 4);
      if (net(-1) === 0 && net(1) === 0) moves[moves.length - 1].q = 2;
    }
    this.enqueue(moves, 0.46, 0.1);
  }

  update(dt: number, time: number) {
    this.timeU.value = time;
    if (!this.anim && this.pauseLeft > 0) this.pauseLeft = Math.max(0, this.pauseLeft - dt);
    if (!this.anim && this.pauseLeft <= 0 && this.queue.length) this.startMove(this.queue.shift()!);
    if (this.anim && !this.anim.interactive) {
      const a = this.anim;
      a.t += dt / a.dur;
      const e = ease(Math.min(1, a.t));
      a.angle = a.from + (a.to - a.from) * e;
      this.pivot.quaternion.setFromAxisAngle(AXES[a.axis], a.angle);
      if (a.t >= 1) this.commit();
    }
    // link filaments fade while any layer is turning
    const target = this.anim ? 0.15 : 1;
    this.linkVisU.value += (target - this.linkVisU.value) * Math.min(1, dt * 6);
    // completion ramp
    for (let f = 0; f < 6; f++) {
      const tgt = this.faces[f].complete ? 1 : 0;
      const k = tgt > this.completeVal[f] ? 0.55 : 2.2;
      this.completeVal[f] += (tgt - this.completeVal[f]) * Math.min(1, dt * k);
    }
    for (const s of this.stickers) s.mat.uniforms.uComplete.value = this.completeVal[s.face];
  }

  // ---------------- composition analysis ----------------
  recompute() {
    this.root.updateMatrixWorld(true);
    const grid: (Sticker | null)[][] = [0, 1, 2, 3, 4, 5].map(() => new Array(9).fill(null));
    const lx = new THREE.Vector3(),
      ly = new THREE.Vector3(),
      lz = new THREE.Vector3(),
      pos = new THREE.Vector3();
    for (const s of this.stickers) {
      const e = s.mesh.matrixWorld.elements;
      lx.set(e[0], e[1], e[2]).normalize();
      ly.set(e[4], e[5], e[6]).normalize();
      lz.set(e[8], e[9], e[10]).normalize();
      pos.set(e[12], e[13], e[14]);
      let f = 0,
        best = -2;
      for (let i = 0; i < 6; i++) {
        const d = lz.dot(FACE_N[i]);
        if (d > best) {
          best = d;
          f = i;
        }
      }
      const u = FACE_U[f],
        v = FACE_V[f];
      const col = Math.round(pos.dot(u)) + 1;
      const row = 1 - Math.round(pos.dot(v));
      s.face = f;
      s.row = row;
      s.col = col;
      grid[f][row * 3 + col] = s;
      const U = s.mat.uniforms;
      U.uHost.value = f;
      (U.uFacePos.value as THREE.Vector2).set(col - 1, 1 - row);
      (U.uToFace.value as THREE.Vector4).set(
        Math.round(lx.dot(u)),
        Math.round(lx.dot(v)),
        Math.round(ly.dot(u)),
        Math.round(ly.dot(v))
      );
    }
    this.faces = grid.map((cells, f) => {
      const homes = cells.map((c) => (c ? c.home : f));
      const abilities = cells.map((c, i) => (c ? c.id : f * 9 + i));
      const hostCount = homes.filter((h) => h === f).length;
      return {
        stickers: cells,
        homes,
        abilities,
        hostRatio: hostCount / 9,
        complete: hostCount === 9,
        links: [],
      };
    });
    // links / boosts / sync / fusion
    const DR = [
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 0],
    ]; // [drow, dcol] for right, up, left, down
    const DIRS = [
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 0],
    ];
    void DR;
    for (let f = 0; f < 6; f++) {
      const cells = this.faces[f].stickers;
      for (let i = 0; i < 9; i++) {
        const s = cells[i];
        if (!s) continue;
        const U = s.mat.uniforms;
        const links = U.uLinks.value as THREE.Vector4;
        const types = U.uLinkType.value as THREE.Vector4;
        const dirs = U.uLinkDir.value as THREE.Vector4;
        const partners = U.uPartner.value as THREE.Color[];
        const r = Math.floor(i / 3),
          c = i % 3;
        let boost = 0,
          synced = false,
          fuseN = 0;
        const fuse = U.uFuse.value as THREE.Color;
        fuse.setRGB(0, 0, 0);
        const ab = ABILITIES[s.id];
        for (let k = 0; k < 4; k++) {
          const rr = r + DIRS[k][0],
            cc = c + DIRS[k][1];
          let L = 0,
            Ty = 0,
            Dd = 0;
          if (rr >= 0 && rr < 3 && cc >= 0 && cc < 3) {
            const n = cells[rr * 3 + cc];
            if (n) {
              const nb = ABILITIES[n.id];
              const res = linkBetween(ab, nb);
              if (res.type > 0) {
                L = 1;
                Ty = res.type;
                Dd = res.dir;
                partners[k].copy(ACCENTS[n.home]);
                if (res.type === 4 && nb.tag === TAG.SCALE) boost++;
                if (res.type === 5) synced = true;
                if (res.type === 3) {
                  fuse.add(ACCENTS[n.home]);
                  fuseN++;
                }
                if (k === 0 || k === 3) {
                  const j = rr * 3 + cc;
                  this.faces[f].links.push({ a: i, b: j, type: res.type, partnerColor: ACCENTS[n.home].clone() });
                }
              }
            }
          }
          links.setComponent(k, L);
          types.setComponent(k, Ty);
          dirs.setComponent(k, Dd);
        }
        if (fuseN > 0) {
          fuse.multiplyScalar(1 / fuseN);
          U.uFuseAmt.value = 0.38;
        } else U.uFuseAmt.value = 0;
        let speed = 1 + Math.min(boost, 3) * 0.3;
        if (s.home !== f) {
          if (f === 0) speed *= 0.8; // Claude calms guests
          if (f === 3) speed *= 1.15; // Grok hurries guests
        }
        U.uSpeed.value = speed;
        U.uPhase.value = synced ? ab.tag * 3.1 : s.id * 1.37;
        U.uHostRatio.value = this.faces[f].hostRatio;
      }
    }
  }
}

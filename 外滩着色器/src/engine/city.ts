import * as THREE from "three";
import { PointBuilder, type PStyle, type StyleFn, type V3 } from "./builder";
import { type Col, lin, scale, mixc, jitterCol, hash2, mulberry32, smoothstep } from "./math";
import { BOUNDS, isWater, isPudong, riverDist, isCreek, LANDMARKS, BEND_X, BEND_CZ, BEND_R, RIVER_HALF, CREEK_X, CREEK_HALF } from "./geo";

export interface CityResult {
  geometry: THREE.BufferGeometry;
  reflTexture: THREE.DataTexture;
  labels: { name: string; en: string; pos: THREE.Vector3 }[];
  count: number;
}

/* ---------------- colour library (linear) ---------------- */
const C = {
  stone: ["#e3d4b6", "#d7c4a0", "#cdb992", "#e9ddc6", "#c4ae8a", "#dacdb2"].map(lin),
  bundGlass: lin("#4b5668"),
  copper: lin("#5fa792"),
  tileTeal: lin("#3b7f7a"),
  lead: lin("#7f9294"),
  slate: lin("#5d6470"),
  steel: lin("#6f7f8c"),
  pearlPink: lin("#e9588c"),
  pearlSilver: lin("#d8dde3"),
  concrete: lin("#d9d5cf"),
  jinmao: lin("#a9b0b4"),
  swfc: lin("#a1b7ca"),
  shTower: lin("#a9c8d8"),
  promenade: lin("#e6dccb"),
  asphalt: lin("#78777d"),
  sidewalk: lin("#cbc1b0"),
  puxiGround: lin("#cdbfa7"),
  pudongGround: lin("#c3c4b9"),
  lawn: lin("#86a86a"),
  lake: lin("#5d86a6"),
  tree: ["#5f8f55", "#4b7b4b", "#79a35e", "#6c9a5a"].map(lin),
  brick: ["#b9a48a", "#a89c8e", "#c7b9a2", "#9a8f86", "#c9a88a", "#b3a6a0"].map(lin),
  pdGlass: ["#7fa6c9", "#5f88ae", "#9bb9d0", "#b9c4cf", "#7fb0a8", "#c8b89c", "#8e9fb8"].map(lin),
  gold: scale(lin("#ffb347"), 1.0),
  warm: scale(lin("#ffcf87"), 1.0),
  green: scale(lin("#3dffb0"), 1.2),
  led: ["#3fa9ff", "#8a5cff", "#38f0e0", "#ff4fb0", "#ffffff", "#5fd0ff", "#b28cff"].map((h) => scale(lin(h), 1.1)),
  neon: ["#ff3b5c", "#3be8ff", "#ff4fd8", "#ffd23b", "#5bff8a", "#ff8a3b"].map((h) => scale(lin(h), 1.6)),
};

const REFL_W = 256;

export function buildCity(quality: number): CityResult {
  const rnd = mulberry32(20240518);
  const B = new PointBuilder(rnd, quality);
  const refl = new Float32Array(REFL_W * 2 * 3);
  const labels: CityResult["labels"] = [];
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];

  const addRefl = (bank: 0 | 1, x0: number, x1: number, c: Col, k: number) => {
    const i0 = Math.max(0, Math.floor(((x0 + 235) / 480) * REFL_W));
    const i1 = Math.min(REFL_W - 1, Math.ceil(((x1 + 235) / 480) * REFL_W));
    for (let i = i0; i <= i1; i++) {
      const o = (bank * REFL_W + i) * 3;
      refl[o] += c[0] * k;
      refl[o + 1] += c[1] * k;
      refl[o + 2] += c[2] * k;
    }
  };

  /* ---------------- facade factory ---------------- */
  interface FacadeOpts {
    wall: Col;
    glass: Col;
    floorH: number;
    colW: number;
    groundH?: number;
    winW?: number;
    winH?: number;
    lit?: number;
    seed: number;
    height: number;
    flood?: Col | null;
    floodK?: number;
    led?: Col | null;
    ledMode?: number;
    ledPattern?: "stripes" | "bands" | "full" | "crown" | "edges";
    width?: number;
    mullion?: Col | null;
  }
  const facade = (o: FacadeOpts): StyleFn => {
    const groundH = o.groundH ?? o.floorH * 1.2;
    const winW = o.winW ?? 0.55;
    const winH = o.winH ?? 0.55;
    const lit = o.lit ?? 0.6;
    return (u, v) => {
      const ci = Math.floor(u / o.colW);
      const fl = Math.floor(v / o.floorH);
      const fu = u / o.colW - ci;
      const fv = v / o.floorH - fl;
      const inWin = v > groundH && v < o.height - 0.5 && fu > (1 - winW) / 2 && fu < (1 + winW) / 2 && fv > 0.2 && fv < 0.2 + winH;
      let e: Col | null = null;
      let m = 0;
      if (o.led) {
        const lp = o.ledPattern ?? "stripes";
        let on = false;
        if (lp === "stripes") on = fu < 0.12;
        else if (lp === "bands") on = fv < 0.1;
        else if (lp === "full") on = true;
        else if (lp === "crown") on = v > o.height * 0.86;
        else if (lp === "edges") on = u < 0.6 || (o.width !== undefined && u > o.width - 0.6) || v > o.height - 0.8;
        if (on) {
          e = o.led;
          m = o.ledMode ?? 2;
        }
      }
      if (inWin) {
        const thr = hash2(ci + o.seed * 13.7, fl + o.seed * 7.1) / lit;
        return { c: o.glass, w: thr < 1.45 ? thr : 2, e, m, s: 0.95 };
      }
      if (!e && o.flood) {
        const k = (o.floodK ?? 0.6) * (0.3 + 0.9 * Math.exp(-v / (o.height * 0.32)) + 0.5 * smoothstep(o.height - 1.6, o.height, v));
        e = scale(o.flood, k);
        m = 1;
      }
      let c = o.wall;
      if (o.mullion && fu < 0.14) c = o.mullion;
      if (v < groundH) c = scale(c, 0.86);
      return { c: jitterCol(c, rnd, 0.06), e, m };
    };
  };

  const flat = (c: Col, e: Col | null = null, m = 1): StyleFn => () => ({ c: jitterCol(c, rnd, 0.06), e, m });

  /* ---------------- tube helper (inclined legs, spires) ---------------- */
  const tube = (a: V3, b: V3, r0: number, r1: number, d: number, fn: StyleFn) => {
    const ax: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const len = Math.hypot(ax[0], ax[1], ax[2]);
    const t: V3 = [ax[0] / len, ax[1] / len, ax[2] / len];
    const up: V3 = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let s: V3 = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]];
    const sl = Math.hypot(s[0], s[1], s[2]);
    s = [s[0] / sl, s[1] / sl, s[2] / sl];
    const w: V3 = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
    const k = Math.sqrt(d * B.q);
    const rows = Math.max(2, Math.round(len * k));
    const cols = Math.max(5, Math.round(Math.PI * 2 * Math.max(r0, r1) * k));
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const tv = (j + rnd()) / rows;
        const ang = ((i + rnd()) / cols) * Math.PI * 2;
        const r = r0 + (r1 - r0) * tv;
        const n: V3 = [s[0] * Math.cos(ang) + w[0] * Math.sin(ang), s[1] * Math.cos(ang) + w[1] * Math.sin(ang), s[2] * Math.cos(ang) + w[2] * Math.sin(ang)];
        const p: V3 = [a[0] + ax[0] * tv + n[0] * r, a[1] + ax[1] * tv + n[1] * r, a[2] + ax[2] * tv + n[2] * r];
        const st = fn(ang * r, tv * len, p, n);
        if (st) B.add(p, n, st);
      }
  };

  const tree = (x: number, z: number, h: number, r: number, fairy = 0) => {
    B.line([x, 0, z], [x, h * 0.55, z], 0.25, [0, 0, 1], () => ({ c: lin("#6b5a4a"), s: 0.9 }));
    const N = Math.round(r * r * 20 * B.q);
    const tc = pick(C.tree);
    for (let i = 0; i < N; i++) {
      const th = rnd() * Math.PI * 2;
      const ph = Math.acos(2 * rnd() - 1);
      const rr = r * (0.75 + 0.25 * Math.cbrt(rnd()));
      const n: V3 = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
      const p: V3 = [x + n[0] * rr, h * 0.62 + n[1] * rr * 0.8, z + n[2] * rr];
      const fl = fairy > 0 && rnd() < fairy;
      B.add(p, n, {
        c: jitterCol(scale(tc, 0.75 + 0.35 * (n[1] * 0.5 + 0.5)), rnd, 0.1),
        e: fl ? scale(lin("#ffe2a0"), 1.6) : null,
        m: 3,
        s: fl ? 0.8 : 1.15,
      });
    }
  };

  const lamp = (x: number, z: number, h = 3.4) => {
    B.line([x, 0, z], [x, h, z], 0.22, [0, 0, -1], () => ({ c: lin("#3d4048"), s: 0.8 }));
    B.sphere([x, h + 0.25, z], 0.32, 6, () => ({ c: lin("#f4ead6"), e: scale(lin("#ffd38a"), 2.2), m: 1, s: 1.1 }));
  };

  /* ================================================================== */
  /* BUND                                                               */
  /* ================================================================== */
  const BZ = 40; // facade line of the Bund buildings
  interface BundSpec {
    x: number;
    w: number;
    d: number;
    h: number;
    roof: "flat" | "mansard" | "dome" | "pyramid" | "hip" | "clock" | "towers" | "pavilion" | "villa";
    stone?: number;
    floorH?: number;
    colW?: number;
  }
  const bundSpecs: BundSpec[] = [
    { x: -97, w: 15, d: 16, h: 8, roof: "villa", stone: 3 }, // No.33 former British Consulate
    { x: -82, w: 13, d: 20, h: 15, roof: "mansard", stone: 1 }, // No.27 Jardine Matheson
    { x: -71, w: 8, d: 20, h: 14, roof: "flat", stone: 4 },
    { x: -62.5, w: 8, d: 20, h: 15.5, roof: "towers", stone: 2 },
    { x: -45, w: 18, d: 22, h: 20, roof: "hip", stone: 0 }, // Bank of China (No.23)
    { x: -26, w: 17, d: 24, h: 21, roof: "pyramid", stone: 5 }, // Peace Hotel (No.20, Sassoon House)
    { x: -2.5, w: 12, d: 20, h: 14, roof: "mansard", stone: 3 }, // Peace Hotel South (No.19)
    { x: 9, w: 9, d: 20, h: 14, roof: "flat", stone: 2 }, // No.18
    { x: 19, w: 9, d: 20, h: 17, roof: "towers", stone: 0 }, // No.17 North China Daily News
    { x: 28.5, w: 8, d: 20, h: 13, roof: "flat", stone: 4 },
    { x: 37, w: 8, d: 20, h: 13.5, roof: "mansard", stone: 1 },
    { x: 50, w: 15, d: 22, h: 16, roof: "clock", stone: 3 }, // Customs House (No.13)
    { x: 69, w: 22, d: 26, h: 14, roof: "dome", stone: 5 }, // HSBC (No.12)
    { x: 86, w: 9, d: 20, h: 12, roof: "flat", stone: 2 },
    { x: 95, w: 7, d: 20, h: 13, roof: "towers", stone: 0 },
    { x: 103.5, w: 8, d: 20, h: 13, roof: "mansard", stone: 4 }, // Shanghai Club No.2
    { x: 113, w: 9, d: 20, h: 17, roof: "pavilion", stone: 1 }, // Asia Building No.1
  ];

  let seedCounter = 1;
  for (const s of bundSpecs) {
    const seed = seedCounter++;
    const wall = C.stone[s.stone ?? 0];
    const cz = BZ + s.d / 2;
    const fh = s.floorH ?? 2.1;
    const fo: FacadeOpts = {
      wall,
      glass: C.bundGlass,
      floorH: fh,
      colW: s.colW ?? 1.6,
      groundH: fh * 1.5,
      seed,
      height: s.h,
      flood: C.gold,
      floodK: 0.55,
      lit: 0.65,
    };
    const dens = 2.4;
    B.box(s.x, cz, 0, s.w, s.d, s.h, 0, dens, (face) => facade({ ...fo, floodK: face === 0 ? 0.6 : 0.35, width: s.w }), flat(scale(wall, 0.8)), 0.8);
    addRefl(1, s.x - s.w / 2, s.x + s.w / 2, C.gold, 0.05 * s.h);
    // cornice outlines (golden light lines at night)
    const corn = [fh * 1.5, s.h * 0.78, s.h];
    for (const ch of corn) {
      B.line([s.x - s.w / 2 - 0.2, ch, BZ - 0.35], [s.x + s.w / 2 + 0.2, ch, BZ - 0.35], 0.22, [0, 0, -1], () => ({
        c: scale(wall, 1.1),
        e: scale(C.gold, 1.4),
        m: 1,
        s: 1.05,
      }));
    }
    // pilasters on the piano nobile
    for (let px = s.x - s.w / 2 + 1.2; px < s.x + s.w / 2 - 0.8; px += 2.4) {
      B.line([px, fh * 1.5, BZ - 0.3], [px, s.h * 0.78, BZ - 0.3], 0.3, [0, 0, -1], () => ({ c: scale(wall, 1.08), e: scale(C.gold, 0.5), m: 1, s: 0.95 }));
    }
    const top = s.h;
    const rx = s.x;
    switch (s.roof) {
      case "mansard":
        B.frustum(rx, cz, top, 2.6, s.w, s.d, s.w - 3, s.d - 3, 2.0, flat(C.slate, scale(C.gold, 0.25)));
        break;
      case "villa":
        B.frustum(rx, cz, top, 3.2, s.w + 0.6, s.d + 0.6, 2, s.d * 0.5, 1.8, flat(lin("#9a6a55"), scale(C.gold, 0.15)));
        // verandah arches lit softly
        for (let i = 0; i < 6; i++) lamp(s.x - s.w / 2 + 1.5 + i * 2.4, BZ - 4, 1.6);
        break;
      case "towers": {
        for (const sx of [-1, 1]) {
          const tx = rx + sx * (s.w / 2 - 1.4);
          B.cylinder(tx, BZ + 1.5, top, 2.2, 1.0, 3, flat(wall, scale(C.gold, 0.6)));
          B.sphere([tx, top + 2.2, BZ + 1.5], 1.0, 3, flat(C.lead, scale(C.gold, 0.4)), 0);
        }
        break;
      }
      case "hip": {
        // Bank of China: setback tower crowned with a blue-green Chinese hip roof
        const tw = 10;
        const td = 12;
        B.box(rx, cz, top, tw, td, 4.5, 0, dens, () => facade({ ...fo, height: 4.5, floodK: 0.5 }));
        B.frustum(rx, cz, top + 4.5, 3.6, tw + 2.4, td + 2.4, 3, 6, 2.6, flat(C.tileTeal, scale(lin("#57ffd0"), 0.55)));
        B.line([rx - 1.5, top + 8.1, cz], [rx + 1.5, top + 8.1, cz], 0.2, [0, 1, 0], () => ({ c: C.tileTeal, e: scale(C.gold, 1.2), m: 1 }));
        // eave outline
        const ey = top + 4.5;
        const ew = (tw + 2.4) / 2;
        const ed = (td + 2.4) / 2;
        const corners: V3[] = [[rx - ew, ey, cz - ed], [rx + ew, ey, cz - ed], [rx + ew, ey, cz + ed], [rx - ew, ey, cz + ed]];
        for (let i = 0; i < 4; i++) B.line(corners[i], corners[(i + 1) % 4], 0.22, [0, 0, -1], () => ({ c: C.tileTeal, e: scale(C.gold, 1.1), m: 1 }));
        labels.push({ name: "中国银行大楼", en: "Bank of China", pos: new THREE.Vector3(rx, top + 9, cz) });
        break;
      }
      case "pyramid": {
        // Peace Hotel: the famous green copper pyramid on a corner tower (facing Nanjing Road)
        const tx = rx + s.w / 2 - 4.5;
        const tz = BZ + 4.5;
        B.box(tx, tz, top, 8, 8, 4, 0, dens, () => facade({ ...fo, height: 4, floodK: 0.6 }));
        B.frustum(tx, tz, top + 4, 6.4, 8.4, 8.4, 0, 0, 3.2, (_u, v) => ({
          c: jitterCol(C.copper, rnd, 0.08),
          e: scale(C.green, 0.5 + 0.6 * (v / 6.4)),
          m: 1,
        }));
        B.line([tx, top + 10.4, tz], [tx, top + 12.5, tz], 0.15, [0, 1, 0], () => ({ c: C.copper, e: scale(C.green, 1.5), m: 3 }));
        // pyramid edges outline
        const a = 4.2;
        const apex: V3 = [tx, top + 10.4, tz];
        for (const [ox, oz] of [[-a, -a], [a, -a], [a, a], [-a, a]])
          B.line([tx + ox, top + 4, tz + oz], apex, 0.2, [0, 1, 0], () => ({ c: C.copper, e: scale(C.green, 1.4), m: 1 }));
        labels.push({ name: "和平饭店", en: "Peace Hotel", pos: new THREE.Vector3(tx, top + 13, tz) });
        break;
      }
      case "clock": {
        // Customs House: stepped clock tower with glowing clock faces
        const tz = BZ + 4;
        B.box(rx, tz, top, 7, 7, 8, 0, dens, () => facade({ ...fo, height: 8, floodK: 0.7, colW: 1.4 }));
        B.box(rx, tz, top + 8, 5, 5, 2.6, 0, dens, () => facade({ ...fo, height: 2.6, floodK: 0.9 }));
        B.frustum(rx, tz, top + 10.6, 2.6, 4.6, 4.6, 0.6, 0.6, 3, flat(C.lead, scale(C.gold, 0.9)));
        B.line([rx, top + 13.2, tz], [rx, top + 15.5, tz], 0.15, [0, 1, 0], () => ({ c: C.steel, e: scale(lin("#ff4040"), 2), m: 3 }));
        // four clock faces
        const cy = top + 5.6;
        const faces: [V3, V3, V3][] = [
          [[rx, cy, tz - 3.6], [1, 0, 0], [0, 0, -1]],
          [[rx, cy, tz + 3.6], [1, 0, 0], [0, 0, 1]],
          [[rx - 3.6, cy, tz], [0, 0, 1], [-1, 0, 0]],
          [[rx + 3.6, cy, tz], [0, 0, 1], [1, 0, 0]],
        ];
        for (const [c, U, n] of faces) {
          const N = Math.round(90 * B.q);
          for (let i = 0; i < N; i++) {
            const r = Math.sqrt(rnd()) * 2.0;
            const a = rnd() * Math.PI * 2;
            const p: V3 = [c[0] + U[0] * Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + U[2] * Math.cos(a) * r];
            const rim = r > 1.75;
            B.add(p, n, { c: rim ? lin("#c9a25a") : lin("#f3ecd8"), e: scale(lin(rim ? "#ffc65a" : "#fff3d6"), rim ? 2 : 1.4), m: 1, s: 0.9 });
          }
          // hands
          B.line(c, [c[0] + U[0] * 0.9, c[1] + 1.1, c[2] + U[2] * 0.9], 0.12, n, () => ({ c: lin("#2b2b2b"), s: 0.8 }));
          B.line(c, [c[0] - U[0] * 1.4, c[1] - 0.3, c[2] - U[2] * 1.4], 0.12, n, () => ({ c: lin("#2b2b2b"), s: 0.8 }));
        }
        labels.push({ name: "海关大楼", en: "Customs House", pos: new THREE.Vector3(rx, top + 16, tz) });
        break;
      }
      case "dome": {
        // HSBC Building: drum + dome
        const dz = BZ + 8;
        B.cylinder(rx, dz, top, 3.4, 4.6, 2.6, () => ({ c: jitterCol(wall, rnd, 0.05), e: scale(C.gold, 0.7), m: 1 }));
        B.ring([rx, top + 3.4, dz], 4.8, 0.25, () => ({ c: wall, e: scale(C.gold, 1.4), m: 1 }));
        B.sphere([rx, top + 3.4, dz], 4.6, 2.6, (_u, y) => ({ c: jitterCol(C.lead, rnd, 0.06), e: scale(C.gold, 0.35 + 0.6 * y), m: 1 }), 0);
        B.cylinder(rx, dz, top + 7.9, 1.4, 0.7, 4, flat(C.lead, scale(C.gold, 1.2)));
        // colonnade portico
        for (let i = -2; i <= 2; i++)
          B.cylinder(rx + i * 1.6, BZ - 1.0, 2.8, 6, 0.35, 5, flat(scale(wall, 1.1), scale(C.gold, 0.9)));
        B.box(rx, BZ - 1.0, 8.8, 9, 1.6, 1.4, 0, 3, () => flat(wall, scale(C.gold, 1.0)));
        labels.push({ name: "汇丰银行大楼", en: "HSBC Building", pos: new THREE.Vector3(rx, top + 10, dz) });
        break;
      }
      case "pavilion": {
        B.box(rx, BZ + 3, top, 5, 4, 3, 0, dens, () => facade({ ...fo, height: 3, floodK: 0.8 }));
        B.frustum(rx, BZ + 3, top + 3, 2, 5.4, 4.4, 1, 1, 3, flat(C.lead, scale(C.gold, 0.8)));
        break;
      }
      default:
        break;
    }
  }
  labels.push({ name: "外滩", en: "The Bund", pos: new THREE.Vector3(30, 30, 52) });

  /* ---------- Waibaidu Bridge (steel camel-back truss over Suzhou Creek) ---------- */
  {
    const zA = 6;
    const zB = 12;
    const x0 = -131;
    const x1 = -105;
    const deck = 1.3;
    const steel = lin("#5f6b74");
    const glow = scale(lin("#ffe0a8"), 1.2);
    const st: StyleFn = () => ({ c: jitterCol(steel, rnd, 0.06), e: glow, m: 1, s: 0.9 });
    for (const z of [zA, zB]) {
      B.line([x0, deck, z], [x1, deck, z], 0.2, [0, 0, -1], st);
      for (let span = 0; span < 2; span++) {
        const sx0 = x0 + span * 13;
        const prev: V3[] = [];
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const x = sx0 + t * 13;
          const y = deck + 1 + 3.2 * Math.sin(Math.PI * t);
          prev.push([x, y, z]);
          B.line([x, deck, z], [x, y, z], 0.25, [0, 0, -1], st);
        }
        for (let i = 0; i < prev.length - 1; i++) {
          B.line(prev[i], prev[i + 1], 0.2, [0, 0, -1], st);
          B.line([prev[i][0], deck, z], prev[i + 1], 0.3, [0, 0, -1], st);
        }
      }
    }
    for (let x = x0; x <= x1; x += 1.3) B.line([x, deck, zA], [x, deck, zB], 0.3, [0, 1, 0], () => ({ c: steel, s: 0.9 }));
    labels.push({ name: "外白渡桥", en: "Waibaidu Bridge", pos: new THREE.Vector3((x0 + x1) / 2, 7.5, 9) });
    // Broadway Mansions (stepped art-deco brick)
    const bm = lin("#9b6f5a");
    const tiers = [
      [16, 14, 0, 14],
      [12, 10, 14, 7],
      [8, 7, 21, 5],
    ];
    for (const [w, d, y0, h] of tiers)
      B.box(-142, 34, y0, w, d, h, 0, 1.6, () => facade({ wall: bm, glass: C.bundGlass, floorH: 2, colW: 1.4, seed: 99, height: h, flood: C.warm, floodK: 0.35 }), flat(bm), 0.6);
    addRefl(1, -150, -134, C.warm, 0.6);
  }

  /* ---------- Puxi hinterland & Nanjing Road neon ---------- */
  for (let gx = -112; gx < 120; gx += 15) {
    for (let gz = 70; gz < 165; gz += 17) {
      const x = gx + (rnd() - 0.5) * 3;
      const z = gz + (rnd() - 0.5) * 3;
      const w = 7 + rnd() * 6;
      const d = 8 + rnd() * 6;
      if (x + w / 2 > -28 && x - w / 2 < 2) continue; // Nanjing Road East corridor
      if (x + w / 2 > CREEK_X - 8 && x - w / 2 < CREEK_X + 8) continue;
      const far = (z - 70) / 95;
      let h = 6 + rnd() * 12 + far * rnd() * 14;
      if (rnd() < 0.08 + far * 0.12) h = 26 + rnd() * 26;
      const wall = pick(C.brick);
      const seed = seedCounter++;
      B.box(x, z, 0, w, d, h, (rnd() - 0.5) * 0.05, 0.85, () => facade({ wall, glass: lin("#55606e"), floorH: 2.2, colW: 1.7, seed, height: h, lit: 0.5 }), flat(scale(wall, 0.75)), 0.4);
    }
  }
  // buildings lining Nanjing Road with neon boards facing the street
  for (const side of [-1, 1]) {
    for (let z = 71; z < 160; z += 9 + rnd() * 3) {
      const w = 7;
      const x = -13 + side * (2.5 + 3.5 + w / 2 - 3.5 + 3.5);
      const h = 9 + rnd() * 10;
      const wall = pick(C.brick);
      const seed = seedCounter++;
      B.box(x, z, 0, w, 8, h, 0, 1.4, () => facade({ wall, glass: lin("#55606e"), floorH: 2.2, colW: 1.6, seed, height: h, lit: 0.85 }), flat(scale(wall, 0.75)), 0.5);
      // vertical neon signboards
      const fx = x - side * (w / 2 + 0.35);
      const nc = pick(C.neon);
      const bh = 3 + rnd() * 5;
      const by = 2.5 + rnd() * 2;
      const n: V3 = [-side, 0, 0];
      B.quad([fx, by, z - 0.7], [0, 0, 1], 1.4, [0, 1, 0], bh, n, 9, () => ({ c: scale(nc, 0.35), e: nc, m: rnd() < 0.5 ? 3 : 2, s: 0.85 }));
    }
  }
  labels.push({ name: "南京东路", en: "Nanjing Rd E.", pos: new THREE.Vector3(-13, 14, 100) });

  /* ================================================================== */
  /* PUDONG – LUJIAZUI                                                  */
  /* ================================================================== */
  const footprints: { x: number; z: number; r: number }[] = [
    { x: LANDMARKS.pearl.x, z: LANDMARKS.pearl.z, r: 18 },
    { x: LANDMARKS.jinmao.x, z: LANDMARKS.jinmao.z, r: 12 },
    { x: LANDMARKS.swfc.x, z: LANDMARKS.swfc.z, r: 13 },
    { x: LANDMARKS.shTower.x, z: LANDMARKS.shTower.z, r: 15 },
    { x: LANDMARKS.ring.x, z: LANDMARKS.ring.z, r: 13 },
    { x: LANDMARKS.green.x, z: LANDMARKS.green.z, r: 21 },
  ];

  /* ---------- Oriental Pearl Radio & TV Tower (468 m) ---------- */
  {
    const { x, z } = LANDMARKS.pearl;
    const concrete: StyleFn = () => ({ c: jitterCol(C.concrete, rnd, 0.05), e: scale(lin("#c9a6ff"), 0.35), m: 1 });
    // three vertical columns
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
      B.cylinder(x + Math.cos(a) * 3.6, z + Math.sin(a) * 3.6, 0, 92, 1.35, 3.2, concrete);
    }
    // three inclined legs
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 6 + (i * Math.PI * 2) / 3 + Math.PI;
      tube([x + Math.cos(a) * 17, 0, z + Math.sin(a) * 17], [x + Math.cos(a) * 4.8, 23, z + Math.sin(a) * 4.8], 1.25, 1.0, 3.2, concrete);
      B.sphere([x + Math.cos(a) * 17, 1.2, z + Math.sin(a) * 17], 1.6, 3, concrete, -0.1);
    }
    const pearlStyle = (r: number): StyleFn => (_u, _v, p, n) => {
      const lat = Math.asin(Math.max(-1, Math.min(1, n[1])));
      const lon = Math.atan2(n[2], n[0]);
      const grid = Math.abs(Math.sin(lat * 9)) < 0.12 || Math.abs(Math.sin(lon * 10)) < 0.1;
      void p;
      void r;
      return grid
        ? { c: C.pearlSilver, e: scale(lin("#ffd0f0"), 1.2), m: 4, s: 0.9 }
        : { c: jitterCol(C.pearlPink, rnd, 0.1), e: scale(lin("#ff3fa8"), 0.9), m: 4 };
    };
    B.sphere([x, 29, z], 7.6, 2.8, pearlStyle(7.6));
    for (let i = 0; i < 5; i++) B.sphere([x, 45 + i * 6.8, z], 2.2, 3.4, pearlStyle(2.2));
    B.sphere([x, 83, z], 6.8, 2.8, pearlStyle(6.8));
    B.cylinder(x, z, 89, 16, 1.7, 3.2, concrete);
    B.sphere([x, 106.5, z], 2.4, 3.4, pearlStyle(2.4));
    B.cylinder(x, z, 108.5, 31, 1.1, 3.6, (_u, v) => {
      const band = Math.floor(v / 2.2) % 2 === 0;
      return { c: band ? lin("#d63a3a") : lin("#f1f1f1"), e: scale(lin("#ff6a8a"), 0.6), m: 2, s: 0.9 };
    }, 0.15);
    B.sphere([x, 139.8, z], 0.35, 20, () => ({ c: lin("#ff2020"), e: scale(lin("#ff2020"), 4), m: 3, s: 1.4 }));
    // podium
    B.cylinder(x, z, 0, 2.2, 21, 1.2, flat(lin("#cfc7bb"), scale(lin("#c9a6ff"), 0.3)));
    addRefl(0, x - 8, x + 8, lin("#ff3fa8"), 3.2);
    labels.push({ name: "东方明珠", en: "Oriental Pearl · 468 m", pos: new THREE.Vector3(x, 142, z) });
  }

  /* ---------- Jin Mao Tower (420.5 m) – pagoda-like tiers ---------- */
  {
    const { x, z } = LANDMARKS.jinmao;
    const tiers = 13;
    let y = 0;
    let w = 16;
    const totalBody = 104;
    const ratio = 0.9;
    const h0 = (totalBody * (1 - ratio)) / (1 - Math.pow(ratio, tiers));
    const oct = (s: number): [number, number][] => {
      const c = s * 0.5;
      const k = s * 0.2;
      return [[-c + k, -c], [c - k, -c], [c, -c + k], [c, c - k], [c - k, c], [-c + k, c], [-c, c - k], [-c, -c + k]];
    };
    for (let i = 0; i < tiers; i++) {
      const h = h0 * Math.pow(ratio, i);
      const fo: FacadeOpts = {
        wall: C.jinmao,
        glass: lin("#6f7c88"),
        floorH: 1.25,
        colW: 0.9,
        seed: 500 + i,
        height: h,
        mullion: lin("#cfd3d2"),
        lit: 0.55,
        flood: scale(lin("#ffc768"), 0.7),
        floodK: 0.3 + i * 0.03,
        winW: 0.6,
        winH: 0.6,
        groundH: i === 0 ? 3 : 0,
      };
      B.prism(x, z, y, h, oct(w), Math.PI / 4, 2.2, () => facade(fo));
      // ledge ring
      const pts = oct(w + 0.9);
      const ca = Math.cos(Math.PI / 4);
      const sa = Math.sin(Math.PI / 4);
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k];
        const b = pts[(k + 1) % pts.length];
        B.line(
          [x + a[0] * ca - a[1] * sa, y + h, z + a[0] * sa + a[1] * ca],
          [x + b[0] * ca - b[1] * sa, y + h, z + b[0] * sa + b[1] * ca],
          0.25,
          [0, 1, 0],
          () => ({ c: lin("#d9dcd8"), e: scale(lin("#ffd27a"), 1.6), m: 1, s: 1.05 }),
        );
      }
      y += h;
      w *= 0.955;
    }
    B.frustum(x, z, y, 7, w, w, 3.2, 3.2, 2.6, () => ({ c: C.jinmao, e: scale(lin("#ffe2a0"), 1.4), m: 1 }));
    B.cylinder(x, z, y + 7, 15, 1.2, 4, () => ({ c: lin("#d9dcd8"), e: scale(lin("#ffffff"), 1.2), m: 2, s: 0.9 }), 0.15);
    B.sphere([x, y + 22.2, z], 0.3, 20, () => ({ c: lin("#ff2020"), e: scale(lin("#ff3030"), 4), m: 3, s: 1.3 }));
    addRefl(0, x - 8, x + 8, lin("#ffc768"), 2.2);
    labels.push({ name: "金茂大厦", en: "Jin Mao · 420.5 m", pos: new THREE.Vector3(x, y + 24, z) });
  }

  /* ---------- Shanghai World Financial Center (492 m) – the "bottle opener" ---------- */
  {
    const { x, z } = LANDMARKS.swfc;
    const H = 148;
    const S = 8.6;
    const D = S * Math.SQRT2; // half diagonal
    const W = (t: number) => Math.max(0.75, D * Math.cos(t * 1.47));
    const apY0 = H * 0.87;
    const apY1 = H * 0.955;
    const apHalf = (y: number) => 2.3 + ((y - apY0) / (apY1 - apY0)) * 1.4;
    const inAperture = (px: number, y: number) => y > apY0 && y < apY1 && Math.abs(px) < apHalf(y);
    const k = Math.sqrt(2.2 * B.q);
    const rows = Math.round(H * k);
    const glass = C.swfc;
    const ledC = scale(lin("#bfe3ff"), 1.4);
    const sampleStyle = (y: number, edge: boolean): PStyle => {
      const fl = Math.floor(y / 1.15);
      const fv = y / 1.15 - fl;
      if (edge) return { c: lin("#e6eef4"), e: ledC, m: 2, s: 1 };
      if (fv > 0.25 && fv < 0.75 && rnd() < 0.8) {
        const thr = hash2(fl * 3.1, Math.floor(rnd() * 8)) / 0.5;
        return { c: scale(glass, 0.85), w: thr < 1.45 ? thr : 2 };
      }
      return { c: jitterCol(glass, rnd, 0.05) };
    };
    // diamond side faces (clipped by band)
    const per = 4 * 2 * S;
    const cols = Math.round(per * k);
    for (let j = 0; j < rows; j++) {
      const t = (j + rnd()) / rows;
      const y = t * H;
      const Wt = W(t);
      for (let i = 0; i < cols; i++) {
        const sp = ((i + rnd()) / cols) * 4;
        const e = Math.floor(sp);
        const f = sp - e;
        const corners: [number, number][] = [[D, 0], [0, D], [-D, 0], [0, -D]];
        const A = corners[e];
        const Bc = corners[(e + 1) % 4];
        const px = A[0] + (Bc[0] - A[0]) * f;
        const pz = A[1] + (Bc[1] - A[1]) * f;
        if (Math.abs(pz) > Wt) continue;
        const mx = (A[0] + Bc[0]) / 2;
        const mz = (A[1] + Bc[1]) / 2;
        const nl = Math.hypot(mx, mz);
        B.add([x + px, y, z + pz], [mx / nl, 0, mz / nl], sampleStyle(y, false));
      }
      // band (slanted) faces at z = ±W
      const half = D - Wt;
      const nb = Math.max(1, Math.round(2 * half * k));
      for (const sgn of [-1, 1]) {
        for (let i = 0; i < nb; i++) {
          const px = -half + ((i + rnd()) / nb) * 2 * half;
          if (inAperture(px, y)) continue;
          B.add([x + px, y, z + sgn * Wt], [0, 0.25, sgn], sampleStyle(y, false));
        }
        // ridge edges (LED outlines)
        if (j % 2 === 0) {
          B.add([x + half, y, z + sgn * Wt], [0.7, 0, sgn * 0.7], sampleStyle(y, true));
          B.add([x - half, y, z + sgn * Wt], [-0.7, 0, sgn * 0.7], sampleStyle(y, true));
        }
      }
    }
    // aperture outline
    for (const sgn of [-1, 1]) {
      const zz = z + sgn * W(apY0 / H);
      B.line([x - apHalf(apY0), apY0, zz], [x + apHalf(apY0), apY0, zz], 0.2, [0, 0, sgn], () => ({ c: lin("#e6eef4"), e: ledC, m: 3 }));
      B.line([x - apHalf(apY1), apY1, zz], [x + apHalf(apY1), apY1, zz], 0.2, [0, 0, sgn], () => ({ c: lin("#e6eef4"), e: ledC, m: 3 }));
      B.line([x - apHalf(apY0), apY0, zz], [x - apHalf(apY1), apY1, zz], 0.2, [0, 0, sgn], () => ({ c: lin("#e6eef4"), e: ledC, m: 3 }));
      B.line([x + apHalf(apY0), apY0, zz], [x + apHalf(apY1), apY1, zz], 0.2, [0, 0, sgn], () => ({ c: lin("#e6eef4"), e: ledC, m: 3 }));
    }
    B.line([x - (D - W(1)), H, z], [x + (D - W(1)), H, z], 0.2, [0, 1, 0], () => ({ c: lin("#e6eef4"), e: ledC, m: 3 }));
    addRefl(0, x - 9, x + 9, lin("#9fd2ff"), 2.4);
    labels.push({ name: "上海环球金融中心", en: "SWFC · 492 m", pos: new THREE.Vector3(x, H + 6, z) });
  }

  /* ---------- Shanghai Tower (632 m) – twisting 120° ---------- */
  {
    const { x, z } = LANDMARKS.shTower;
    const H = 188; // crown peak ≈ 0.97H + 7 ≈ 189.4 u ≈ 632 m at 0.3 u/m
    const k = Math.sqrt(2.0 * B.q);
    const rows = Math.round(H * 1.15 * k);
    const ledC = scale(lin("#a8ecff"), 1.5);
    for (let j = 0; j < rows; j++) {
      const t = (j + rnd()) / rows;
      const y = t * H * 1.06;
      const R = 12.8 * (1 - 0.43 * Math.min(t, 1)) - 0.8 * Math.pow(Math.min(t, 1), 3);
      const tw = Math.min(t, 1) * ((Math.PI * 2) / 3);
      const cols = Math.round(Math.PI * 2 * R * k);
      for (let i = 0; i < cols; i++) {
        const th = ((i + rnd()) / cols) * Math.PI * 2;
        const rel = th - tw;
        let r = R * (1 + 0.085 * Math.cos(3 * rel));
        // spiralling notch at one vertex
        let dn = Math.atan2(Math.sin(rel), Math.cos(rel));
        dn = Math.abs(dn);
        const notch = Math.exp(-(dn * dn) / 0.0045);
        r -= notch * 1.4;
        // slanted crown cut
        const topY = H * 0.97 + 7 * Math.cos(rel + Math.PI);
        if (y > topY) continue;
        const crown = y > H * 0.9;
        if (crown && rnd() < 0.45) continue;
        const p: V3 = [x + Math.cos(th) * r, y, z + Math.sin(th) * r];
        const n: V3 = [Math.cos(th), 0.05, Math.sin(th)];
        const zone = (y % 21) < 0.7;
        const nearNotch = notch > 0.25;
        let st: PStyle;
        if (nearNotch) st = { c: lin("#e7f2f6"), e: ledC, m: 2, s: 1.05 };
        else if (zone) st = { c: lin("#eef4f6"), e: scale(lin("#cfefff"), 0.9), m: 1 };
        else if (crown) st = { c: lin("#dbe7ec"), e: scale(lin("#e8f8ff"), 1.0), m: 2 };
        else {
          const fl = Math.floor(y / 1.2);
          const thr = hash2(fl, Math.floor(th * 6)) / 0.5;
          st = (y / 1.2 - fl) > 0.3 ? { c: jitterCol(C.shTower, rnd, 0.05), w: thr < 1.45 ? thr : 2 } : { c: scale(C.shTower, 1.12) };
        }
        B.add(p, n, st);
      }
    }
    // inner core peeking through the crown
    B.cylinder(x, z, H * 0.86, H * 0.12, 4.5, 1.4, () => ({ c: lin("#c9d6dc"), e: scale(lin("#ffffff"), 0.6), m: 1 }));
    addRefl(0, x - 10, x + 10, lin("#bdf0ff"), 2.6);
    labels.push({ name: "上海中心大厦", en: "Shanghai Tower · 632 m", pos: new THREE.Vector3(x, H * 0.97 + 12, z) });
  }

  /* ---------- Lujiazui circular pedestrian bridge ---------- */
  {
    const { x, z } = LANDMARKS.ring;
    const y = 6;
    const N = Math.round(900 * B.q);
    for (let i = 0; i < N; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 9 + rnd() * 2.2;
      B.add([x + Math.cos(a) * r, y, z + Math.sin(a) * r], [0, 1, 0], { c: lin("#e9edf0") });
    }
    for (const r of [8.9, 11.3]) B.ring([x, y + 0.6, z], r, 0.22, () => ({ c: lin("#cfd8de"), e: scale(lin("#7fd8ff"), 1.4), m: 3, s: 0.9 }));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      B.line([x + Math.cos(a) * 10, 0, z + Math.sin(a) * 10], [x + Math.cos(a) * 10, y, z + Math.sin(a) * 10], 0.25, [0, 0, 1], () => ({ c: lin("#b9c2c8") }));
    }
  }

  /* ---------- Lujiazui Central Green ---------- */
  {
    const { x, z } = LANDMARKS.green;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + rnd() * 0.2;
      tree(x + Math.cos(a) * 18, z + Math.sin(a) * 18, 4 + rnd() * 2, 1.6 + rnd() * 0.8, 0.05);
    }
    for (let i = 0; i < 6; i++) tree(x + (rnd() - 0.5) * 20, z + 6 + (rnd() - 0.5) * 8, 4, 1.5);
  }

  /* ---------- Generic Lujiazui towers ---------- */
  {
    let placed = 0;
    for (let tries = 0; tries < 2600 && placed < 64; tries++) {
      const x = -95 + rnd() * 285;
      const z = -64 - rnd() * 215;
      if (!isPudong(x, z) || riverDist(x, z) < RIVER_HALF + 10) continue;
      const style = rnd();
      const w = 8 + rnd() * 9;
      const d = 8 + rnd() * 9;
      const r = Math.max(w, d) * 0.6;
      if (footprints.some((f) => Math.hypot(f.x - x, f.z - z) < f.r + r + 3)) continue;
      footprints.push({ x, z, r });
      const dc = Math.hypot(x - 50, z + 160);
      let h = 22 + 80 * Math.exp(-dc / 95) * (0.5 + rnd() * 0.7) + rnd() * 18;
      if (riverDist(x, z) < RIVER_HALF + 26) h = Math.min(h, 40 + rnd() * 25);
      if (dc > 170) h *= 0.6;
      const glass = pick(C.pdGlass);
      const ledOn = rnd() < 0.55;
      const led = ledOn ? pick(C.led) : null;
      const patterns: FacadeOpts["ledPattern"][] = ["stripes", "bands", "crown", "edges"];
      const pattern = pick(patterns);
      const seed = seedCounter++;
      const angle = (rnd() - 0.5) * 0.6;
      const fo: FacadeOpts = {
        wall: glass,
        glass: scale(glass, 0.78),
        floorH: 1.3,
        colW: 1.1,
        seed,
        height: h,
        led,
        ledPattern: pattern,
        ledMode: rnd() < 0.6 ? 2 : 1,
        winW: 0.75,
        winH: 0.6,
        lit: 0.5 + rnd() * 0.3,
        groundH: 2.4,
        mullion: scale(glass, 1.15),
        width: w,
      };
      const dens = 1.25;
      if (style < 0.5) {
        B.box(x, z, 0, w, d, h, angle, dens, () => facade(fo), flat(scale(glass, 0.7)), 0.35);
        if (rnd() < 0.4) B.box(x, z, h, w * 0.6, d * 0.6, 4 + rnd() * 5, angle, dens, () => facade({ ...fo, height: 6, ledPattern: "full", led: led ?? pick(C.led) }));
      } else if (style < 0.68) {
        const rr = Math.min(w, d) * 0.55;
        const cylFacade = facade({ ...fo, width: undefined, ledPattern: pattern === "edges" ? "bands" : pattern });
        B.cylinder(x, z, 0, h, rr, dens, cylFacade, rr * (0.85 + rnd() * 0.15));
      } else if (style < 0.85) {
        // stepped
        let yy = 0;
        let ww = w;
        let dd = d;
        const steps = 3;
        for (let s = 0; s < steps; s++) {
          const hh = (h / steps) * (s === 0 ? 1.2 : 0.9);
          B.box(x, z, yy, ww, dd, hh, angle, dens, () => facade({ ...fo, height: hh }), flat(scale(glass, 0.7)), 0.35);
          yy += hh;
          ww *= 0.75;
          dd *= 0.75;
        }
        h = yy;
      } else {
        // chamfered with crown light
        const c = w * 0.5;
        const kk = w * 0.18;
        B.prism(x, z, 0, h, [[-c + kk, -c], [c - kk, -c], [c, -c + kk], [c, c - kk], [c - kk, c], [-c + kk, c], [-c, c - kk], [-c, -c + kk]], angle, dens, () => facade({ ...fo, ledPattern: "crown", led: led ?? pick(C.led) }));
        B.frustum(x, z, h, 5, w * 0.8, w * 0.8, 0.5, 0.5, 1.6, () => ({ c: scale(glass, 1.1), e: led ?? C.warm, m: 1 }));
      }
      if (h > 60) B.sphere([x, h + 0.8, z], 0.3, 20, () => ({ c: lin("#ff2020"), e: scale(lin("#ff2020"), 3.5), m: 3, s: 1.3 }));
      addRefl(0, x - w / 2, x + w / 2, led ?? C.warm, (led ? 0.9 : 0.4) * (h / 60));
      placed++;
    }
  }
  // Riverfront tower with a giant LED screen facing the Bund
  {
    const x = -42;
    const z = -74;
    const w = 12;
    const h = 48;
    B.box(x, z, 0, w, 10, h, 0, 1.4, (face) =>
      face === 2
        ? (u, v) => {
            const on = v > 14 && v < 42 && u > 1 && u < w - 1;
            if (!on) return { c: C.pdGlass[3] };
            const band = Math.sin(u * 0.8 + v * 0.3);
            const col = band > 0.3 ? C.led[3] : band > -0.3 ? C.led[0] : C.led[2];
            return { c: scale(col, 0.4), e: scale(col, 1.2), m: 2, s: 0.9 };
          }
        : facade({ wall: C.pdGlass[3], glass: C.pdGlass[1], floorH: 1.3, colW: 1.1, seed: 777, height: h, lit: 0.6 }),
    );
    addRefl(0, x - 7, x + 7, C.led[3], 1.6);
  }
  labels.push({ name: "陆家嘴", en: "Lujiazui", pos: new THREE.Vector3(110, 60, -205) });
  labels.push({ name: "黄浦江", en: "Huangpu River", pos: new THREE.Vector3(150, 4, -20) });

  /* ================================================================== */
  /* GROUND, PROMENADES, EMBANKMENTS, TREES, LAMPS                       */
  /* ================================================================== */
  {
    const sp = 1.3 / Math.sqrt(quality);
    for (let gz = BOUNDS.z0; gz < BOUNDS.z1; gz += sp) {
      for (let gx = BOUNDS.x0; gx < BOUNDS.x1; gx += sp) {
        const x = gx + (rnd() - 0.5) * sp * 0.8;
        const z = gz + (rnd() - 0.5) * sp * 0.8;
        if (isWater(x, z)) continue;
        // diorama edge dissolves into loose particles
        const ex = Math.min(x - BOUNDS.x0, BOUNDS.x1 - x);
        const ez = Math.min(z - BOUNDS.z0, BOUNDS.z1 - z);
        const edge = Math.min(ex, ez);
        if (rnd() > smoothstep(0, 40, edge)) continue;
        const pud = isPudong(x, z);
        let c: Col;
        let e: Col | null = null;
        let s = 0.95;
        if (!pud && x > BEND_X - 4 && z > 11 && z < 26.5) {
          c = C.promenade;
          if (Math.abs(((x % 4) + 4) % 4) < 0.35) c = scale(c, 0.9);
          const lx = ((((x + 4) % 8) + 8) % 8) - 4;
          const pool = Math.exp(-(lx * lx + (z - 13.3) ** 2) / 7);
          if (pool > 0.05) e = scale(lin("#ffcf87"), pool * 0.7);
        } else if (!pud && z >= 26.5 && z < 37 && x > -150) {
          c = C.asphalt;
          if (Math.abs(z - 31.75) < 0.3 && ((x % 6) + 6) % 6 < 3) c = lin("#e9e6dc");
          const lx = ((((x - 4) % 10) + 10) % 10) - 5;
          const pool = Math.exp(-(lx * lx + (z - 36.4) ** 2) / 10);
          if (pool > 0.05) e = scale(lin("#ffcf87"), pool * 0.5);
          s = 0.9;
        } else if (!pud && z >= 37 && z < 40) {
          c = C.sidewalk;
        } else if (!pud && Math.abs(x + 13) < 3.5 && z > 40) {
          c = lin("#d8cdb9");
          const pool = Math.abs(x + 13) > 2.4 ? 0.3 : 0.12;
          e = scale(lin("#ffd9a0"), pool);
        } else if (pud) {
          const gd = Math.hypot(x - LANDMARKS.green.x, z - LANDMARKS.green.z);
          if (gd < 20) {
            const lake = Math.hypot((x - LANDMARKS.green.x) * 0.8, z - LANDMARKS.green.z + 4) < 7;
            c = lake ? C.lake : jitterCol(C.lawn, rnd, 0.12);
            if (lake) e = scale(lin("#4fa8ff"), 0.25);
          } else if (riverDist(x, z) < RIVER_HALF + 10) {
            c = rnd() < 0.3 ? jitterCol(C.lawn, rnd, 0.15) : C.promenade;
          } else {
            c = C.pudongGround;
            const rx = ((x % 22) + 22) % 22;
            const rz = ((z % 26) + 26) % 26;
            if (rx < 2.2 || rz < 2.2) {
              c = C.asphalt;
              e = scale(lin("#ffd38a"), 0.12);
            }
          }
        } else {
          c = C.puxiGround;
          const rx = (((x + 112) % 15) + 15) % 15;
          const rz = (((z - 70) % 17) + 17) % 17;
          if (z > 62 && (rx < 1.6 || rz < 1.6)) {
            c = C.asphalt;
            e = scale(lin("#ffd38a"), 0.1);
          }
        }
        B.add([x, (rnd() - 0.5) * 0.05, z], [0, 1, 0], { c: jitterCol(c, rnd, 0.07), e, m: 1, s });
      }
    }
  }
  // embankment walls + railings
  {
    const stone = lin("#bdb3a3");
    const rail = lin("#8d8c88");
    const wallStyle: StyleFn = () => ({ c: jitterCol(stone, rnd, 0.08) });
    // Bund straight bank (z=12) & Pudong straight bank (z=-52)
    B.quad([BEND_X, -1.6, 12], [1, 0, 0], BOUNDS.x1 - BEND_X, [0, 1, 0], 2.6, [0, 0, -1], 1.6, wallStyle);
    B.quad([BEND_X, -1.6, -52], [1, 0, 0], BOUNDS.x1 - BEND_X, [0, 1, 0], 2.2, [0, 0, 1], 1.6, wallStyle);
    B.line([BEND_X, 1.1, 12.2], [BOUNDS.x1 - 30, 1.1, 12.2], 0.3, [0, 0, -1], () => ({ c: rail, e: scale(lin("#ffd38a"), 0.35), m: 1 }));
    B.line([BEND_X, 0.8, -52.2], [BOUNDS.x1 - 30, 0.8, -52.2], 0.32, [0, 0, 1], () => ({ c: rail, e: scale(lin("#9fd8ff"), 0.4), m: 1 }));
    // curved banks of the bend
    const outer = BEND_R + RIVER_HALF;
    const inner = BEND_R - RIVER_HALF;
    const steps = Math.round(220 * Math.sqrt(quality));
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * (Math.PI / 2);
      for (const [r, sgn] of [[outer, 1], [inner, -1]] as [number, number][]) {
        const px = BEND_X - Math.sin(a) * r;
        const pz = BEND_CZ + Math.cos(a) * r;
        if (r === outer && isCreek(px, pz)) continue;
        const n: V3 = [Math.sin(a) * -sgn * -1, 0, -Math.cos(a) * sgn];
        for (let y = -1.6; y < 1.0; y += 0.55 / Math.sqrt(quality)) B.add([px, y, pz], n, { c: jitterCol(stone, rnd, 0.08) });
      }
    }
    // northern straight bank segments
    B.quad([BEND_X - outer, -1.6, BEND_CZ], [0, 0, -1], BEND_CZ - BOUNDS.z0, [0, 1, 0], 2.6, [1, 0, 0], 1.4, wallStyle);
    B.quad([BEND_X - inner, -1.6, BEND_CZ], [0, 0, -1], BEND_CZ - BOUNDS.z0, [0, 1, 0], 2.2, [-1, 0, 0], 1.4, wallStyle);
    // creek walls
    for (const sx of [-1, 1])
      B.quad([CREEK_X + sx * CREEK_HALF, -1.6, 0], [0, 0, 1], BOUNDS.z1, [0, 1, 0], 2.4, [-sx, 0, 0], 1.4, wallStyle);
  }
  // promenade lamps and trees
  for (let x = -56; x < 120; x += 8) lamp(x, 13.3);
  for (let x = -91; x < 120; x += 10) {
    if (Math.abs(x + 13) < 5) continue;
    lamp(x, 36.9, 4.4);
  }
  for (let x = -60; x < 168; x += 10) lamp(x, -53.3, 3.0);
  for (let x = -100; x < 120; x += 6.5) {
    if (Math.abs(x + 13) < 5) continue;
    tree(x + rnd(), 38.4, 4.8 + rnd(), 1.7 + rnd() * 0.5, 0.06);
  }
  for (let x = -55; x < 170; x += 9) tree(x + rnd() * 3, -58.5 - rnd() * 2, 3.6 + rnd(), 1.4 + rnd() * 0.4, 0.04);
  // Bund promenade lamp reflections
  addRefl(1, -60, 120, lin("#ffd38a"), 0.25);
  addRefl(0, -60, 168, lin("#9fd8ff"), 0.15);

  /* ---------- reflection texture ---------- */
  const data = new Uint8Array(REFL_W * 2 * 4);
  // gentle blur along x so streaks feel soft
  const blurred = new Float32Array(refl.length);
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < REFL_W; i++)
      for (let ch = 0; ch < 3; ch++) {
        let s = 0;
        let wsum = 0;
        for (let k = -3; k <= 3; k++) {
          const j = Math.min(REFL_W - 1, Math.max(0, i + k));
          const w = Math.exp(-(k * k) / 4);
          s += refl[(row * REFL_W + j) * 3 + ch] * w;
          wsum += w;
        }
        blurred[(row * REFL_W + i) * 3 + ch] = s / wsum;
      }
  for (let i = 0; i < REFL_W * 2; i++) {
    for (let ch = 0; ch < 3; ch++) {
      const v = blurred[i * 3 + ch];
      data[i * 4 + ch] = Math.min(255, Math.round((1 - Math.exp(-v * 0.9)) * 255));
    }
    data[i * 4 + 3] = 255;
  }
  const reflTexture = new THREE.DataTexture(data, REFL_W, 2, THREE.RGBAFormat);
  reflTexture.magFilter = THREE.LinearFilter;
  reflTexture.minFilter = THREE.LinearFilter;
  reflTexture.wrapS = THREE.ClampToEdgeWrapping;
  reflTexture.needsUpdate = true;

  void mixc;
  return { geometry: B.build(), reflTexture, labels, count: B.count };
}

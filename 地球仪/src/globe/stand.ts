import * as THREE from "three";

const SERIF_ZH = `"Songti SC","STSong","Noto Serif CJK SC","Noto Serif SC","Source Han Serif SC","SimSun",serif`;
const SERIF_EN = `"Iowan Old Style","Palatino Linotype","Book Antiqua",Palatino,Georgia,serif`;

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d")! };
}

function tex(c: HTMLCanvasElement, srgb = true, aniso = 8) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

// ───────────────────── procedural materials ─────────────────────
function walnutCanvas() {
  const W = 1024, H = 1024;
  const { c, ctx } = canvas(W, H);
  const r = rng(42);
  const img = ctx.createImageData(W, H);
  // pre-generate per-column noise for long grain lines
  const cols = new Float32Array(W);
  for (let x = 0; x < W; x++) cols[x] = r();
  const smooth = (x: number, k: number) => {
    let s = 0;
    for (let i = -k; i <= k; i++) s += cols[(x + i + W) % W];
    return s / (2 * k + 1);
  };
  const sm1 = new Float32Array(W);
  const sm2 = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    sm1[x] = smooth(x, 18);
    sm2[x] = smooth(x, 3);
  }
  for (let y = 0; y < H; y++) {
    const wob = Math.sin(y * 0.006) * 9 + Math.sin(y * 0.017 + 1.3) * 4;
    for (let x = 0; x < W; x++) {
      const xx = (Math.floor(x + wob) + W) % W;
      const ring = 0.5 + 0.5 * Math.sin(xx * 0.09 + sm1[xx] * 16.0);
      const fine = sm2[xx];
      let v = 0.42 + ring * 0.28 + (fine - 0.5) * 0.35 + (r() - 0.5) * 0.05;
      v = Math.max(0, Math.min(1, v));
      const i = (y * W + x) * 4;
      img.data[i] = 70 + v * 85;
      img.data[i + 1] = 38 + v * 50;
      img.data[i + 2] = 20 + v * 28;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function brushedCanvas(circular: boolean) {
  const S = 512;
  const { c, ctx } = canvas(S);
  const r = rng(circular ? 9 : 5);
  ctx.fillStyle = "rgb(120,120,120)";
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 2200; i++) {
    const g = 90 + r() * 90;
    ctx.strokeStyle = `rgba(${g},${g},${g},${0.15 + r() * 0.25})`;
    ctx.lineWidth = 0.5 + r() * 1.2;
    ctx.beginPath();
    if (circular) {
      const rr = r() * S * 0.71;
      const a0 = r() * Math.PI * 2;
      ctx.arc(S / 2, S / 2, rr, a0, a0 + 0.3 + r() * 1.5);
    } else {
      const y = r() * S;
      const x = r() * S;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 60 + r() * 220, y + (r() - 0.5) * 2);
    }
    ctx.stroke();
  }
  return c;
}

/** polar-engraved brass ring face (RingGeometry UVs are planar → draw in polar space) */
function meridianCanvas(inner: number, outer: number) {
  const S = 2048;
  const { c, ctx } = canvas(S);
  const cx = S / 2, cy = S / 2;
  const ro = S / 2;
  const ri = (inner / outer) * ro;
  // brass base
  const g = ctx.createRadialGradient(cx, cy, ri, cx, cy, ro);
  g.addColorStop(0, "#cfa45a");
  g.addColorStop(0.5, "#e2bd72");
  g.addColorStop(1, "#c39548");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const r = rng(3);
  for (let i = 0; i < 1500; i++) {
    const rr = ri + r() * (ro - ri);
    const a0 = r() * Math.PI * 2;
    ctx.strokeStyle = `rgba(${r() > 0.5 ? "255,240,200" : "90,60,20"},${0.05 + r() * 0.08})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, a0, a0 + 0.2 + r() * 0.9);
    ctx.stroke();
  }
  const ink = "#2b1a08";
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  const band = ro - ri;
  // border grooves
  ctx.lineWidth = 3;
  for (const rr of [ri + band * 0.08, ro - band * 0.08, ri + band * 0.52]) {
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
  }
  // degree ticks: canvas angle θ (counter-clockwise, y-up) ⇒ point (cx + r cosθ, cy − r sinθ)
  for (let d = 0; d < 360; d++) {
    const th = (d * Math.PI) / 180;
    const len = d % 10 === 0 ? 0.44 : d % 5 === 0 ? 0.3 : 0.18;
    const r0 = ro - band * 0.08;
    const r1 = r0 - band * len;
    ctx.lineWidth = d % 10 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + r0 * Math.cos(th), cy - r0 * Math.sin(th));
    ctx.lineTo(cx + r1 * Math.cos(th), cy - r1 * Math.sin(th));
    ctx.stroke();
  }
  // numerals: latitude 0 at equator (θ = 0, 180) → 90 at poles
  ctx.font = `bold ${Math.round(band * 0.27)}px ${SERIF_EN}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let d = 0; d < 360; d += 10) {
    const m = d % 180;
    const lat = m <= 90 ? m : 180 - m;
    const th = (d * Math.PI) / 180;
    const rr = ri + band * 0.3;
    ctx.save();
    ctx.translate(cx + rr * Math.cos(th), cy - rr * Math.sin(th));
    ctx.rotate(-th + Math.PI / 2);
    ctx.fillText(String(lat), 0, 0);
    ctx.restore();
  }
  return c;
}

function horizonCanvas(inner: number, outer: number) {
  const S = 4096;
  const { c, ctx } = canvas(S);
  const cx = S / 2, cy = S / 2;
  const ro = S / 2;
  const ri = (inner / outer) * ro;
  const band = ro - ri;
  ctx.fillStyle = "#2a1a0e";
  ctx.fillRect(0, 0, S, S);
  // paper
  ctx.beginPath();
  ctx.arc(cx, cy, ro - band * 0.03, 0, Math.PI * 2);
  ctx.arc(cx, cy, ri + band * 0.03, 0, Math.PI * 2, true);
  const pg = ctx.createRadialGradient(cx, cy, ri, cx, cy, ro);
  pg.addColorStop(0, "#e9d9b1");
  pg.addColorStop(0.5, "#f1e3bf");
  pg.addColorStop(1, "#e2cd9f");
  ctx.fillStyle = pg;
  ctx.fill();
  const r = rng(77);
  // foxing
  for (let i = 0; i < 260; i++) {
    const a = r() * Math.PI * 2;
    const rr = ri + r() * band;
    const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
    const s = 4 + r() * 30;
    const g = ctx.createRadialGradient(x, y, 0, x, y, s);
    g.addColorStop(0, `rgba(150,100,45,${0.05 + r() * 0.12})`);
    g.addColorStop(1, "rgba(150,100,45,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - s, y - s, s * 2, s * 2);
  }
  const ink = "#3a2414";
  const red = "#8a2b1c";
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // bands (fractions of band, from outer to inner)
  const R = (f: number) => ro - band * f;
  const rings = [0.05, 0.13, 0.25, 0.42, 0.5, 0.62, 0.75, 0.95];
  ctx.lineWidth = 2.2;
  for (const f of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, R(f), 0, Math.PI * 2);
    ctx.stroke();
  }
  // φ is clockwise from +x in canvas space (north = +x, east = down)
  const P = (rr: number, phi: number): [number, number] => [cx + rr * Math.cos(phi), cy + rr * Math.sin(phi)];
  const tangentText = (text: string, rr: number, phi: number, size: number, font = SERIF_ZH, color = ink) => {
    const [x, y] = P(rr, phi);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(phi + Math.PI / 2);
    ctx.fillStyle = color;
    ctx.font = `${Math.round(size)}px ${font}`;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  };
  // 1. degree scale 0–90 per quadrant
  for (let d = 0; d < 360; d++) {
    const phi = (d * Math.PI) / 180;
    const len = d % 10 === 0 ? 0.08 : d % 5 === 0 ? 0.055 : 0.03;
    const [x0, y0] = P(R(0.05), phi);
    const [x1, y1] = P(R(0.05 + len), phi);
    ctx.lineWidth = d % 10 === 0 ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    if (d % 10 === 0) {
      const q = d % 90;
      tangentText(String(q === 0 ? 90 : q <= 90 ? 90 - q : q), R(0.19), phi, band * 0.06, SERIF_EN);
    }
  }
  // 2. sixteen winds
  const winds = ["北", "北东北", "东北", "东东北", "东", "东东南", "东南", "南东南", "南", "南西南", "西南", "西西南", "西", "西西北", "西北", "北西北"];
  winds.forEach((w, i) => {
    const phi = (i / 16) * Math.PI * 2;
    const cardinal = i % 4 === 0;
    tangentText(w, R(0.335), phi, band * (cardinal ? 0.12 : 0.065), SERIF_ZH, cardinal ? red : ink);
  });
  // 3. calendar: 365 day ticks, month names
  const months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const mNames = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
  let day = 0;
  // start the year so that the March equinox (day 79) sits at "East" (φ = 90°) like historic horizon rings
  const off = Math.PI / 2 - (79 / 365) * Math.PI * 2;
  months.forEach((n, mi) => {
    for (let k = 0; k < n; k++) {
      const phi = off + (day / 365) * Math.PI * 2;
      const len = k === 0 ? 0.12 : k % 5 === 0 ? 0.06 : 0.035;
      const [x0, y0] = P(R(0.42), phi);
      const [x1, y1] = P(R(0.42 - len), phi);
      ctx.lineWidth = k === 0 ? 2.6 : 1.1;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      if (k % 10 === 0 && k > 0) tangentText(String(k), R(0.455), phi, band * 0.035, SERIF_EN);
      day++;
    }
    const mid = off + ((day - n / 2) / 365) * Math.PI * 2;
    tangentText(mNames[mi], R(0.56), mid, band * 0.07, SERIF_ZH, mi % 2 ? ink : red);
  });
  // 4. zodiac
  const zod = ["白羊", "金牛", "双子", "巨蟹", "狮子", "处女", "天秤", "天蝎", "射手", "摩羯", "水瓶", "双鱼"];
  zod.forEach((z, i) => {
    const phi = Math.PI / 2 + ((i + 0.5) / 12) * Math.PI * 2;
    tangentText(z + "宫", R(0.685), phi, band * 0.075, SERIF_ZH, ink);
    const p0 = Math.PI / 2 + (i / 12) * Math.PI * 2;
    const [x0, y0] = P(R(0.62), p0);
    const [x1, y1] = P(R(0.75), p0);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  });
  // 5. inner decorative rope pattern
  for (let i = 0; i < 360; i++) {
    const phi = (i / 360) * Math.PI * 2;
    const [x0, y0] = P(R(0.78), phi);
    const [x1, y1] = P(R(0.92), phi + 0.012);
    ctx.lineWidth = 2;
    ctx.strokeStyle = i % 2 ? red : ink;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  return c;
}

function hourCircleCanvas() {
  const S = 1024;
  const { c, ctx } = canvas(S);
  const cx = S / 2, cy = S / 2;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, S / 2);
  g.addColorStop(0, "#f2e6c4");
  g.addColorStop(0.62, "#ebdbb3");
  g.addColorStop(0.66, "#d9b06a");
  g.addColorStop(1, "#b98d45");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const roman = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  ctx.fillStyle = "#2a1a0e";
  ctx.strokeStyle = "#2a1a0e";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * S * 0.47 * 0.78, cy + Math.sin(a) * S * 0.47 * 0.78);
    ctx.rotate(a + Math.PI / 2);
    ctx.font = `bold ${S * 0.05}px ${SERIF_EN}`;
    ctx.fillText(roman[i % 12], 0, 0);
    ctx.restore();
  }
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const l = i % 4 === 0 ? 0.06 : 0.03;
    ctx.lineWidth = i % 4 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * S * 0.31, cy + Math.sin(a) * S * 0.31);
    ctx.lineTo(cx + Math.cos(a) * S * (0.31 - l), cy + Math.sin(a) * S * (0.31 - l));
    ctx.stroke();
  }
  return c;
}

function compassCardCanvas() {
  const S = 1024;
  const { c, ctx } = canvas(S);
  const cx = S / 2, cy = S / 2;
  ctx.fillStyle = "#efe2bf";
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = "#2a1a0e";
  ctx.lineWidth = 4;
  for (const rr of [0.48, 0.42, 0.2]) {
    ctx.beginPath();
    ctx.arc(cx, cy, S * rr, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    ctx.lineWidth = i % 9 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * S * 0.48, cy + Math.sin(a) * S * 0.48);
    ctx.lineTo(cx + Math.cos(a) * S * 0.44, cy + Math.sin(a) * S * 0.44);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const l = i % 2 === 0 ? 0.4 : 0.26;
    ctx.fillStyle = i % 2 === 0 ? "#8a2b1c" : "#2a1a0e";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a - 0.12) * S * 0.07, cy + Math.sin(a - 0.12) * S * 0.07);
    ctx.lineTo(cx + Math.cos(a) * S * l, cy + Math.sin(a) * S * l);
    ctx.lineTo(cx + Math.cos(a + 0.12) * S * 0.07, cy + Math.sin(a + 0.12) * S * 0.07);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#2a1a0e";
  ctx.font = `bold ${S * 0.06}px ${SERIF_ZH}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const names = ["北", "东", "南", "西"];
  names.forEach((n, i) => {
    const a = (i / 4) * Math.PI * 2;
    ctx.fillText(n, cx + Math.cos(a) * S * 0.455 - 0 * S, cy + Math.sin(a) * S * 0.455);
  });
  return c;
}

// ───────────────────── geometry helpers ─────────────────────
function flatRing(inner: number, outer: number, thick: number, face: THREE.Material, edge: THREE.Material, backFace?: THREE.Material) {
  const g = new THREE.Group();
  const seg = 256;
  const front = new THREE.Mesh(new THREE.RingGeometry(inner, outer, seg, 1), face);
  front.position.z = thick / 2;
  const back = new THREE.Mesh(new THREE.RingGeometry(inner, outer, seg, 1), backFace ?? face);
  back.rotation.y = Math.PI;
  back.position.z = -thick / 2;
  const oe = new THREE.Mesh(new THREE.CylinderGeometry(outer, outer, thick, seg, 1, true), edge);
  oe.rotation.x = Math.PI / 2;
  const ie = new THREE.Mesh(new THREE.CylinderGeometry(inner, inner, thick, seg, 1, true), edge);
  ie.rotation.x = Math.PI / 2;
  (ie.material as THREE.Material).side = THREE.DoubleSide;
  g.add(front, back, oe, ie);
  return g;
}

function lathe(profile: [number, number][], mat: THREE.Material, seg = 64) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, seg);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

/** smooth profile through control points using Catmull-Rom */
function smoothProfile(ctrl: [number, number][], n = 120): [number, number][] {
  // LatheGeometry needs ascending y for outward-facing normals
  const pts = ctrl[0][1] > ctrl[ctrl.length - 1][1] ? [...ctrl].reverse() : ctrl;
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y)));
  return curve.getSpacedPoints(n).map((p) => [Math.max(0.001, p.x), p.y]);
}

export interface Stand {
  root: THREE.Group; // floor-standing parts (horizon ring, legs …)
  tiltParts: THREE.Group; // parts that follow the axis tilt (meridian, pins, hour pointer)
  spinParts: THREE.Group; // parts that spin with the globe (hour dial)
  floorY: number;
  materials: THREE.Material[];
  shadowCatcher: THREE.Mesh;
}

export const MERIDIAN_IN = 1.032;
export const MERIDIAN_OUT = 1.1;

export function buildStand(aniso: number): Stand {
  const materials: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T) => (materials.push(m), m);

  const brushedLin = tex(brushedCanvas(false), false, aniso);
  const brushedCirc = tex(brushedCanvas(true), false, aniso);
  const walnut = tex(walnutCanvas(), true, aniso);

  const brass = reg(new THREE.MeshPhysicalMaterial({
    color: "#d8ad62", metalness: 1, roughness: 0.3, roughnessMap: brushedLin, clearcoat: 0.25, clearcoatRoughness: 0.2,
  }));
  const brassDark = reg(new THREE.MeshPhysicalMaterial({ color: "#a87e3c", metalness: 1, roughness: 0.38, roughnessMap: brushedCirc }));
  const meridianTex = tex(meridianCanvas(MERIDIAN_IN, MERIDIAN_OUT), true, aniso);
  const brassEngraved = reg(new THREE.MeshPhysicalMaterial({
    map: meridianTex, metalness: 1, roughness: 0.26, roughnessMap: brushedCirc, clearcoat: 0.3, clearcoatRoughness: 0.15,
  }));
  const wood = reg(new THREE.MeshPhysicalMaterial({
    map: walnut, roughness: 0.42, clearcoat: 0.85, clearcoatRoughness: 0.12, sheen: 0.2, sheenColor: new THREE.Color("#6b3d1f"),
  }));
  const woodRing = reg(new THREE.MeshPhysicalMaterial({
    map: walnut.clone(), roughness: 0.4, clearcoat: 0.85, clearcoatRoughness: 0.12,
  }));
  (woodRing.map as THREE.Texture).repeat.set(8, 1);
  (woodRing.map as THREE.Texture).needsUpdate = true;

  const HORIZON_IN = 1.155;
  const HORIZON_OUT = 1.38;
  const horizonTex = tex(horizonCanvas(HORIZON_IN, HORIZON_OUT), true, aniso);
  const paper = reg(new THREE.MeshPhysicalMaterial({ map: horizonTex, roughness: 0.58, clearcoat: 0.55, clearcoatRoughness: 0.22 }));

  const root = new THREE.Group();
  const tiltParts = new THREE.Group();
  const spinParts = new THREE.Group();

  // ── meridian ring (brass, engraved both faces)
  const meridian = flatRing(MERIDIAN_IN, MERIDIAN_OUT, 0.024, brassEngraved, brass);
  tiltParts.add(meridian);

  // ── axis pins and nuts
  const pinN = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 24), brass);
  pinN.position.y = 1.07;
  const pinS = pinN.clone();
  pinS.position.y = -1.07;
  const nutGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.018, 6);
  const nutS = new THREE.Mesh(nutGeo, brassDark);
  nutS.position.y = -1.11;
  tiltParts.add(pinN, pinS, nutS);
  const finial = lathe(smoothProfile([[0.0, 1.17], [0.018, 1.165], [0.012, 1.15], [0.022, 1.138], [0.01, 1.125]]), brass, 32);
  tiltParts.add(finial);

  // ── hour circle: dial spins with globe, pointer fixed to meridian
  const hourTex = tex(hourCircleCanvas(), true, aniso);
  const dialMat = reg(new THREE.MeshPhysicalMaterial({ map: hourTex, roughness: 0.4, metalness: 0.15, clearcoat: 0.6 }));
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.115, 96), dialMat);
  dial.rotation.x = -Math.PI / 2;
  dial.position.y = 1.104;
  spinParts.add(dial);
  const dialRim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.004, 12, 96), brass);
  dialRim.rotation.x = Math.PI / 2;
  dialRim.position.y = 1.104;
  spinParts.add(dialRim);
  const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.003, 0.008), brassDark);
  pointer.position.set(0.05, 1.112, 0);
  tiltParts.add(pointer);

  // ── horizon ring (wood + printed paper top)
  const horizon = new THREE.Group();
  const hr = flatRing(HORIZON_IN, HORIZON_OUT, 0.05, paper, woodRing, woodRing);
  hr.rotation.x = -Math.PI / 2;
  horizon.add(hr);
  // brass edging
  for (const rr of [HORIZON_IN, HORIZON_OUT]) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.006, 10, 256), brass);
    t.rotation.x = Math.PI / 2;
    t.position.y = 0.025;
    horizon.add(t);
  }
  root.add(horizon);
  // meridian notches / brackets on the horizon (meridian plane ∩ horizon = x-axis)
  for (const sx of [-1, 1]) {
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.03, 0.07), brass);
    br.position.set(sx * 1.13, 0.034, 0);
    root.add(br);
    const br2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.065, 0.016), brassDark);
    br2.position.set(sx * 1.105, 0.015, 0.02);
    root.add(br2);
    const br3 = br2.clone();
    br3.position.z = -0.02;
    root.add(br3);
  }

  // ── turned walnut legs
  const floorY = -2.05;
  const legR = 1.265;
  const legProfile = smoothProfile([
    [0.001, -0.025], [0.075, -0.03], [0.078, -0.12], [0.05, -0.16], [0.044, -0.3], [0.06, -0.42],
    [0.088, -0.62], [0.07, -0.8], [0.042, -0.95], [0.038, -1.2], [0.05, -1.32], [0.062, -1.5],
    [0.05, -1.6], [0.04, -1.72], [0.05, -1.86], [0.072, -1.95], [0.06, -2.02], [0.001, -2.025],
  ], 220);
  const legGeo = new THREE.LatheGeometry(legProfile.map(([r, y]) => new THREE.Vector2(r, y)), 64);
  legGeo.computeVertexNormals();
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const leg = new THREE.Mesh(legGeo, wood);
    leg.position.set(Math.cos(a) * legR, 0, Math.sin(a) * legR);
    root.add(leg);
    // brass collar rings
    for (const y of [-0.15, -1.31]) {
      const col = new THREE.Mesh(new THREE.TorusGeometry(y > -1 ? 0.05 : 0.048, 0.006, 10, 48), brass);
      col.rotation.x = Math.PI / 2;
      col.position.set(leg.position.x, y, leg.position.z);
      root.add(col);
    }
    // brass castor foot
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 16), brassDark);
    foot.position.set(leg.position.x, floorY + 0.045, leg.position.z);
    root.add(foot);
  }

  // ── cross stretcher and hub with compass
  const stY = -1.5;
  for (const a of [Math.PI / 4, -Math.PI / 4]) {
    const shape = new THREE.Shape();
    shape.moveTo(-legR, -0.035);
    shape.lineTo(legR, -0.035);
    shape.lineTo(legR, 0.035);
    shape.lineTo(-legR, 0.035);
    shape.closePath();
    const bar = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4 }),
      wood
    );
    bar.geometry.translate(0, 0, -0.035);
    bar.rotation.y = a;
    bar.position.y = stY;
    root.add(bar);
  }
  const hub = lathe(smoothProfile([[0.001, stY - 0.07], [0.15, stY - 0.065], [0.19, stY - 0.03], [0.2, stY + 0.02], [0.18, stY + 0.055], [0.001, stY + 0.06]], 60), wood, 96);
  root.add(hub);
  const cardTex = tex(compassCardCanvas(), true, aniso);
  const card = new THREE.Mesh(new THREE.CircleGeometry(0.13, 96), reg(new THREE.MeshPhysicalMaterial({ map: cardTex, roughness: 0.6 })));
  card.rotation.x = -Math.PI / 2;
  card.position.y = stY + 0.062;
  root.add(card);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.01, 16, 96), brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = stY + 0.066;
  root.add(rim);
  const needleMatR = reg(new THREE.MeshPhysicalMaterial({ color: "#8a1e14", metalness: 0.6, roughness: 0.3 }));
  const needleMatB = reg(new THREE.MeshPhysicalMaterial({ color: "#1d2b3f", metalness: 0.8, roughness: 0.25 }));
  const nN = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.1, 4), needleMatR);
  nN.rotation.z = -Math.PI / 2;
  nN.position.set(0.05, stY + 0.075, 0);
  nN.scale.set(1, 1, 0.3);
  const nS = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.1, 4), needleMatB);
  nS.rotation.z = Math.PI / 2;
  nS.position.set(-0.05, stY + 0.075, 0);
  nS.scale.set(1, 1, 0.3);
  root.add(nN, nS);
  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(0.135, 64, 24, 0, Math.PI * 2, 0, Math.PI * 0.32),
    reg(new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, metalness: 0, transparent: true, opacity: 0.18, clearcoat: 1, ior: 1.5 }))
  );
  glass.scale.y = 0.45;
  glass.position.y = stY + 0.062;
  root.add(glass);

  // ── brass pivot stem from hub to the meridian ring
  // twin brass struts rise from the hub (clear of the compass) to the meridian cradle
  for (const sz of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.42, 20), brass);
    strut.position.set(0, -1.32, sz * 0.12);
    strut.rotation.x = -sz * 0.38;
    root.add(strut);
  }
  const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 12, 48, Math.PI), brass);
  cradle.rotation.set(0, Math.PI / 2, Math.PI);
  cradle.position.set(0, -1.115, 0);
  root.add(cradle);
  const cradleBlock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.05), brassDark);
  cradleBlock.position.set(0, -1.115, 0);
  root.add(cradleBlock);

  // ── shadow catcher + soft contact AO
  const shadowCatcher = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.42, transparent: true })
  );
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = floorY;
  shadowCatcher.receiveShadow = true;
  root.add(shadowCatcher);
  const ao = canvas(512);
  const ag = ao.ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
  ag.addColorStop(0, "rgba(0,0,0,0.55)");
  ag.addColorStop(0.45, "rgba(0,0,0,0.3)");
  ag.addColorStop(1, "rgba(0,0,0,0)");
  ao.ctx.fillStyle = ag;
  ao.ctx.fillRect(0, 0, 512, 512);
  const aoMat = reg(new THREE.MeshBasicMaterial({ map: tex(ao.c), transparent: true, depthWrite: false }));
  const aoMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), aoMat);
  aoMesh.rotation.x = -Math.PI / 2;
  aoMesh.position.y = floorY + 0.002;
  root.add(aoMesh);

  for (const grp of [root, tiltParts, spinParts]) {
    grp.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m !== shadowCatcher && m !== aoMesh && m !== glass) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
  }
  materials.push(shadowCatcher.material as THREE.Material);
  return { root, tiltParts, spinParts, floorY, materials, shadowCatcher };
}

/** fade a set of materials, toggling transparency only while fading */
export function setMaterialsOpacity(mats: THREE.Material[], o: number) {
  for (const m of mats) {
    const base = (m.userData.baseOpacity ??= m.opacity) as number;
    const always = (m.userData.alwaysTransparent ??= m.transparent) as boolean;
    m.opacity = base * o;
    const t = always || o < 0.999;
    if (m.transparent !== t) {
      m.transparent = t;
      m.needsUpdate = true;
    }
    m.depthWrite = always ? false : o > 0.6;
  }
}

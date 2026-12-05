import * as THREE from 'three';
import { VoxelChunk, jitter, mulberry32, makeNoise2D, dummy } from './voxel';

/* ============================================================
   The bottled world: glass bottle, sea, seabed, island,
   lighthouse rock, reef, treasure and floating props.
   World units; bottle axis along X at AXIS_Y.
   ============================================================ */

export const BOTTLE_R = 5.2;
export const INNER_R = 5.0;
export const AXIS_Y = 6.6;
export const WATER_Y = 5.7;
export const BODY_X = 9.3;
export const ISLAND = new THREE.Vector3(6.4, 0, 0);
export const ROCK = new THREE.Vector3(-7.0, 0, 0);

const rng = mulberry32(9182);
const noise = makeNoise2D(77);

/**
 * Radius of the blown-glass body at axial position x.
 * Mirrors the lathe profile so water / sand never poke through the glass,
 * especially at the rounded punt (negative x) and the shoulder.
 */
export function bottleRadiusAtX(x: number): number {
  const P: Array<[number, number]> = [
    [-9.35, 4.4], [-8.6, 5.0], [-7.6, 5.2], [9.3, 5.2],
    [10.3, 4.0], [11.2, 2.5], [11.6, 1.55], [12.9, 1.55], [13.5, 1.42],
  ];
  if (x <= P[0][0]) return P[0][1];
  for (let i = 0; i < P.length - 1; i++) {
    if (x <= P[i + 1][0]) {
      const t = (x - P[i][0]) / (P[i + 1][0] - P[i][0]);
      return THREE.MathUtils.lerp(P[i][1], P[i + 1][1], t);
    }
  }
  return P[P.length - 1][1];
}

export function seabedTopY(x: number, z: number): number {
  const r = bottleRadiusAtX(x) - 0.18;
  const zz = THREE.MathUtils.clamp(z, -r, r);
  const bottom = AXIS_Y - Math.sqrt(Math.max(r * r - zz * zz, 0.25));
  const dI = Math.hypot(x - ISLAND.x, z - ISLAND.z);
  const dR = Math.hypot(x - ROCK.x, z - ROCK.z);
  const islandCone = Math.max(0, 3.4 - dI) * 1.15;
  const rockCone = Math.max(0, 2.4 - dR) * 1.5;
  let y = bottom + 0.4 + (noise(x * 0.35, z * 0.35) * 0.5 + 0.5) * 0.7 + islandCone + rockCone;
  if (islandCone < 0.01 && rockCone < 0.01) y = Math.min(y, 4.15);
  return y;
}

/* ================= canvas textures (all procedural) ================= */

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function makeLabelTexture(): THREE.CanvasTexture {
  return canvasTex(1024, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const rr = (x: number, y: number, ww: number, hh: number, r: number) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + ww, y, x + ww, y + hh, r);
      g.arcTo(x + ww, y + hh, x, y + hh, r);
      g.arcTo(x, y + hh, x, y, r);
      g.arcTo(x, y, x + ww, y, r);
      g.closePath();
    };
    // parchment
    rr(6, 6, w - 12, h - 12, 34);
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ecdcba');
    grad.addColorStop(0.5, '#e3d0a8');
    grad.addColorStop(1, '#d9c298');
    g.fillStyle = grad;
    g.fill();
    // speckles
    const r2 = mulberry32(7);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(120,90,50,${0.03 + r2() * 0.05})`;
      g.fillRect(r2() * w, r2() * h, 2, 2);
    }
    // borders
    rr(22, 22, w - 44, h - 44, 24);
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; g.stroke();
    rr(40, 40, w - 80, h - 80, 16);
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 2; g.stroke();
    const serif = '"Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", "WenQuanYi Zen Hei", serif';
    // red collector's seal, upper left
    g.save();
    g.translate(112, 112);
    g.rotate(-0.09);
    g.fillStyle = 'rgba(158,43,37,0.88)';
    g.beginPath();
    g.roundRect(-42, -42, 84, 84, 8);
    g.fill();
    g.strokeStyle = '#ecdcba'; g.lineWidth = 4;
    g.strokeRect(-33, -33, 66, 66);
    g.fillStyle = '#f4e8cd';
    g.textAlign = 'center';
    g.font = `700 34px ${serif}`;
    g.fillText('瓶', 0, -3);
    g.fillText('中', 0, 32);
    g.restore();
    // title
    g.fillStyle = '#2f2317';
    g.textAlign = 'center';
    g.font = `700 128px ${serif}`;
    g.fillText('瓶 中 沧 海', w / 2 + 20, 162);
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(150, 200); g.lineTo(w - 150, 200); g.stroke();
    g.font = `48px ${serif}`;
    g.fillStyle = '#5a4426';
    try { (g as unknown as { letterSpacing: string }).letterSpacing = '12px'; } catch { /* older canvas */ }
    g.fillText('暴 風 號 · 第 七 號', w / 2 + 20, 268);
    try { (g as unknown as { letterSpacing: string }).letterSpacing = '0px'; } catch { /* noop */ }
    // little ship sketch
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(w / 2 - 130, 380); g.quadraticCurveTo(w / 2, 415, w / 2 + 130, 380);
    g.lineTo(w / 2 + 105, 350); g.lineTo(w / 2 - 105, 350); g.closePath();
    g.stroke();
    for (const mx of [-60, 10, 75]) {
      g.beginPath(); g.moveTo(w / 2 + mx, 350); g.lineTo(w / 2 + mx, 270); g.stroke();
      g.beginPath();
      g.moveTo(w / 2 + mx - 26, 280); g.lineTo(w / 2 + mx + 26, 280);
      g.lineTo(w / 2 + mx + 20, 330); g.lineTo(w / 2 + mx - 20, 330);
      g.closePath(); g.stroke();
    }
    // waves
    g.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const wx = w / 2 - 120 + i * 55;
      g.beginPath(); g.moveTo(wx, 425); g.quadraticCurveTo(wx + 14, 415, wx + 28, 425); g.stroke();
    }
    g.font = `30px ${serif}`;
    g.fillStyle = '#5a4426';
    g.fillText('八十七門炮 · 大西洋 · 一八九七', w / 2, 472);
    // right-side vertical imprint
    g.save();
    g.translate(w - 92, h / 2);
    g.fillStyle = 'rgba(90,68,38,0.75)';
    g.font = `26px ${serif}`;
    g.textAlign = 'center';
    '微縮造境'.split('').forEach((ch, i) => g.fillText(ch, 0, -60 + i * 40));
    g.restore();
  });
}

export function makeWoodTexture(): THREE.CanvasTexture {
  const t = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#4a3320'; g.fillRect(0, 0, w, h);
    const r2 = mulberry32(31);
    for (let p = 0; p < 6; p++) {
      const y0 = (p / 6) * h;
      g.fillStyle = `rgba(${60 + r2() * 22},${40 + r2() * 14},${24 + r2() * 10},0.55)`;
      g.fillRect(0, y0, w, h / 6);
      for (let i = 0; i < 46; i++) {
        g.strokeStyle = `rgba(20,12,6,${0.08 + r2() * 0.12})`;
        g.lineWidth = 1 + r2() * 1.5;
        const gy = y0 + r2() * (h / 6);
        g.beginPath(); g.moveTo(0, gy);
        g.bezierCurveTo(w * 0.3, gy + (r2() - 0.5) * 9, w * 0.7, gy + (r2() - 0.5) * 9, w, gy);
        g.stroke();
      }
      g.fillStyle = 'rgba(12,7,4,0.85)';
      g.fillRect(0, y0, w, 3);
    }
    for (let i = 0; i < 7; i++) {
      const kx = r2() * w, ky = r2() * h;
      g.strokeStyle = 'rgba(25,15,8,0.5)'; g.lineWidth = 2;
      for (let rr = 2; rr < 12; rr += 3) {
        g.beginPath(); g.ellipse(kx, ky, rr * 1.6, rr, 0.3, 0, Math.PI * 2); g.stroke();
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

export function makeFloorTexture(): THREE.CanvasTexture {
  return canvasTex(512, 512, (g, w, h) => {
    const grad = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
    grad.addColorStop(0, '#2a323e');
    grad.addColorStop(0.45, '#1a212b');
    grad.addColorStop(1, '#0b0e14');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
  });
}

export function makePlateTexture(): THREE.CanvasTexture {
  return canvasTex(512, 128, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#a8823f'); grad.addColorStop(0.5, '#c9a45a'); grad.addColorStop(1, '#8a6a30');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5a4420'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#3a2c10';
    g.textAlign = 'center';
    g.font = '700 46px "Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", serif';
    try { (g as unknown as { letterSpacing: string }).letterSpacing = '5px'; } catch { /* noop */ }
    g.fillText('暴風號 · 一比八七', w / 2, 82);
    try { (g as unknown as { letterSpacing: string }).letterSpacing = '0px'; } catch { /* noop */ }
  });
}

export function makeTagTexture(): THREE.CanvasTexture {
  return canvasTex(256, 160, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#e3d0a8';
    g.beginPath();
    g.moveTo(20, 10); g.lineTo(w - 10, 10); g.lineTo(w - 10, h - 10); g.lineTo(20, h - 10);
    g.lineTo(45, h / 2); g.closePath(); g.fill();
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#3a2a1a'; g.textAlign = 'center';
    g.font = '700 52px "Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", serif';
    g.fillText('第 七 號', w / 2 + 10, 108);
  });
}

export function makeStreakTexture(): THREE.CanvasTexture {
  const t = canvasTex(64, 256, (g, w, h) => {
    // fade across the WIDTH of the streak (v axis), not along its length
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.65, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
  });
  return t;
}

export function makeBlobTexture(): THREE.CanvasTexture {
  return canvasTex(256, 256, (g, w, h) => {
    const grad = g.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(0,0,0,0.55)');
    grad.addColorStop(0.6, 'rgba(0,0,0,0.28)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
  });
}

/* ================= bottle ================= */

export interface BottleRefs {
  group: THREE.Group;
  glassOuterMat: THREE.MeshPhysicalMaterial;
  glassInnerMat: THREE.MeshPhysicalMaterial;
  voxelCount: number;
}

export function buildBottle(): BottleRefs {
  const group = new THREE.Group();
  // lathe profile (radius, axial) — bottom at -X after rotation
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0.02, -9.3));
  pts.push(new THREE.Vector2(1.2, -9.5));
  pts.push(new THREE.Vector2(3.0, -9.62));
  pts.push(new THREE.Vector2(4.4, -9.35));
  pts.push(new THREE.Vector2(5.0, -8.6));
  pts.push(new THREE.Vector2(5.2, -7.6));
  pts.push(new THREE.Vector2(5.2, 9.3));
  for (let i = 1; i <= 7; i++) {
    const t = i / 7;
    const s = t * t * (3 - 2 * t);
    pts.push(new THREE.Vector2(
      THREE.MathUtils.lerp(5.2, 1.55, s),
      THREE.MathUtils.lerp(9.3, 11.6, t)
    ));
  }
  pts.push(new THREE.Vector2(1.55, 12.9));
  pts.push(new THREE.Vector2(1.72, 13.05));
  pts.push(new THREE.Vector2(1.78, 13.35));
  pts.push(new THREE.Vector2(1.6, 13.5));
  pts.push(new THREE.Vector2(1.44, 13.42));
  pts.push(new THREE.Vector2(1.42, 13.1));
  const geo = new THREE.LatheGeometry(pts, 56);
  geo.rotateZ(-Math.PI / 2); // axial Y → X
  geo.translate(0, AXIS_Y, 0);

  const glassOuterMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6ecf2, transparent: true, opacity: 0.13,
    roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
    envMapIntensity: 1.5, side: THREE.FrontSide, depthWrite: false,
  });
  const glassInnerMat = new THREE.MeshPhysicalMaterial({
    color: 0xa8d4c8, transparent: true, opacity: 0.07,
    roughness: 0.08, metalness: 0, clearcoat: 1,
    envMapIntensity: 1.0, side: THREE.BackSide, depthWrite: false,
  });
  const outer = new THREE.Mesh(geo, glassOuterMat);
  outer.renderOrder = 20;
  const inner = new THREE.Mesh(geo, glassInnerMat);
  inner.renderOrder = 19;
  group.add(inner, outer);

  // glass highlight streaks
  const streakTex = makeStreakTexture();
  const streakMat = new THREE.MeshBasicMaterial({
    map: streakTex, transparent: true, opacity: 0.32,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const streakMat2 = streakMat.clone(); streakMat2.opacity = 0.14;
  const mkStreak = (len: number, wid: number, ang: number, x0: number, mat: THREE.Material) => {
    const g = new THREE.PlaneGeometry(len, wid, 24, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i);
      const a = ang + (py / wid) * 0.12;
      const R = BOTTLE_R + 0.03;
      pos.setXYZ(i, x0 + px, AXIS_Y + R * Math.sin(a), R * Math.cos(a));
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.renderOrder = 21;
    return m;
  };
  group.add(mkStreak(11, 0.55, 0.62, -1, streakMat));
  group.add(mkStreak(9, 0.4, -0.5, 0.5, streakMat2));

  // cork (voxels) + wax seal + rope
  const cork = new VoxelChunk();
  const step = 0.3;
  for (let x = 12.1; x <= 13.55; x += step) {
    const cap = x > 13.3 ? 1.5 : 1.4;
    for (let a = 0; a < Math.PI * 2; a += 0.32) {
      for (let r = 0; r <= cap; r += step) {
        if (rng() < 0.08 && r > 0.4) continue;
        const y = AXIS_Y + Math.sin(a) * r, z = Math.cos(a) * r;
        const speck = rng() < 0.14;
        cork.add(x, y, z, jitter(speck ? 0x8a6a45 : 0xc8a06a, 0.09, rng));
      }
    }
  }
  // red wax top
  for (let a = 0; a < Math.PI * 2; a += 0.3) {
    for (let r = 0; r <= 1.0; r += 0.3) {
      cork.add(13.72, AXIS_Y + Math.sin(a) * r, Math.cos(a) * r, jitter(0x8e1f2c, 0.06, rng));
    }
  }
  cork.add(13.88, AXIS_Y, 0, 0xc9973f);
  cork.add(13.88, AXIS_Y + 0.3, 0, 0xc9973f);
  cork.add(13.88, AXIS_Y - 0.3, 0, 0xc9973f);
  cork.add(13.88, AXIS_Y, 0.3, 0xc9973f);
  cork.add(13.88, AXIS_Y, -0.3, 0xc9973f);
  const corkMesh = cork.build(0.3, { roughness: 0.9 });
  group.add(corkMesh);

  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xa8895a, roughness: 0.95 });
  for (const rx of [12.35, 12.65]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.12, 8, 28), ropeMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(rx, AXIS_Y, 0);
    ring.castShadow = true;
    group.add(ring);
  }
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), ropeMat);
  knot.position.set(12.5, AXIS_Y - 1.7, 0.25);
  knot.rotation.set(0.4, 0.3, 0.2);
  group.add(knot);

  // paper label (curved to hug the glass)
  {
    // Sits low on the near flank: below the waterline, clear of the ship.
    const LW = 3.15, LH = 1.575, CENTER_X = -3.55, CENTER_A = -0.55;
    const g = new THREE.PlaneGeometry(LW, LH, 28, 10);
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i);
      const a = CENTER_A + (py / (LH / 2)) * (LH / 2 / BOTTLE_R);
      const R = BOTTLE_R + 0.055;
      pos.setXYZ(i, CENTER_X + px, AXIS_Y + R * Math.sin(a), R * Math.cos(a));
      nor.setXYZ(i, 0, Math.sin(a), Math.cos(a));
    }
    const label = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
      map: makeLabelTexture(), roughness: 0.75, metalness: 0, transparent: true,
    }));
    label.renderOrder = 22;
    group.add(label);
  }
  // hanging neck tag
  {
    const tag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 0.53),
      new THREE.MeshStandardMaterial({ map: makeTagTexture(), transparent: true, roughness: 0.8, side: THREE.DoubleSide })
    );
    tag.position.set(12.5, AXIS_Y - 2.2, 0.9);
    tag.rotation.set(0.15, 0.5, 0.08);
    group.add(tag);
    const strGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(12.5, AXIS_Y - 1.68, 0.3),
      new THREE.Vector3(12.5, AXIS_Y - 1.98, 0.78),
    ]);
    group.add(new THREE.Line(strGeo, new THREE.LineBasicMaterial({ color: 0x6a5638 })));
  }

  return { group, glassOuterMat, glassInnerMat, voxelCount: cork.count };
}

/* ================= stand, table, floor ================= */

export function buildStand(): { group: THREE.Group; voxelCount: number } {
  const group = new THREE.Group();
  const wood = new VoxelChunk();
  const S = 0.34;
  const walnut = () => jitter(0x4a3320, 0.06, rng);
  // side rails along X
  for (const s of [-1, 1]) {
    wood.box(-5.9, 0.18, s * 1.8 - 0.17, 5.9, 0.52, s * 1.8 + 0.17, S, walnut);
  }
  // two A-frames
  for (const fx of [-5.5, 5.5]) {
    wood.box(fx - 0.25, 0.0, -2.3, fx + 0.25, 0.34, 2.3, S, walnut); // foot beam
    for (const s of [-1, 1]) {
      wood.strut(fx, 0.3, s * 1.9, fx, 2.35, s * 3.05, 0.32, walnut); // angled arm
      wood.strut(fx, 0.3, s * 1.9, fx, 0.3, s * 0.6, 0.32, walnut);   // brace
      wood.add(fx, 2.45, s * 3.1, 0x6e2f26); // felt pad
      wood.add(fx, 2.45, s * 2.85, 0x6e2f26);
    }
    // brass collar detail
    wood.add(fx, 1.35, 0, 0xc9973f);
  }
  const mesh = wood.build(S, { roughness: 0.7 });
  group.add(mesh);
  // brass nameplate
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.5, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x8a6a30, metalness: 0.8, roughness: 0.35 })
  );
  plate.position.set(0, 0.42, 1.95);
  group.add(plate);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 0.42),
    new THREE.MeshStandardMaterial({ map: makePlateTexture(), metalness: 0.4, roughness: 0.4 })
  );
  face.position.set(0, 0.42, 2.0);
  group.add(face);
  return { group, voxelCount: wood.count };
}

export function buildTable(): THREE.Group {
  const group = new THREE.Group();
  const woodTex = makeWoodTexture();
  const topMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55, metalness: 0.05 });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x2e2012, roughness: 0.7 });
  const table = new THREE.Mesh(new THREE.CylinderGeometry(15, 15.4, 0.7, 64), [sideMat, topMat, sideMat]);
  table.position.y = -0.35;
  table.receiveShadow = true;
  group.add(table);
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.6, 5.4, 24),
    new THREE.MeshStandardMaterial({ color: 0x241a0e, roughness: 0.8 })
  );
  ped.position.y = -3.4;
  group.add(ped);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(5, 5.4, 0.5, 32),
    new THREE.MeshStandardMaterial({ color: 0x1d150b, roughness: 0.85 })
  );
  base.position.y = -5.9;
  group.add(base);
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(150, 48),
    new THREE.MeshStandardMaterial({ map: makeFloorTexture(), roughness: 1, metalness: 0 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -6.12;
  floor.receiveShadow = true;
  group.add(floor);
  // soft contact blob under the bottle
  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(25, 12.5),
    new THREE.MeshBasicMaterial({ map: makeBlobTexture(), transparent: true, depthWrite: false })
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.02;
  group.add(blob);
  return group;
}

/* ================= water ================= */

export function buildWaterVolume(): THREE.Mesh {
  // Build the translucent body as a series of circular-segment cross-sections.
  // Each station uses the real bottle radius, so the water hugs the glass
  // through the rounded punt and never shows a square vertical end wall.
  const M = 30, N = 40;
  const x0 = -9.0, x1 = 9.2;
  const dyW = WATER_Y - AXIS_Y; // -0.9
  const positions: number[] = [];
  const idx: number[] = [];
  const stations: Array<{ x: number; zEdge: number; arc: Array<[number, number]> }> = [];

  for (let i = 0; i <= M; i++) {
    const x = THREE.MathUtils.lerp(x0, x1, i / M);
    const r = Math.min(INNER_R - 0.02, bottleRadiusAtX(x) - 0.06);
    const th0 = Math.acos(THREE.MathUtils.clamp(dyW / r, -1, 1));
    const arc: Array<[number, number]> = [];
    for (let j = 0; j <= N; j++) {
      const th = th0 + ((Math.PI * 2 - th0 * 2) * j) / N;
      arc.push([r * Math.sin(th), AXIS_Y + r * Math.cos(th)]); // (z, y)
    }
    stations.push({ x, zEdge: Math.sqrt(Math.max(r * r - dyW * dyW, 0.01)), arc });
    for (const [z, y] of arc) positions.push(x, y, z);
  }
  // curved underwater shell
  for (let i = 0; i < M; i++) {
    for (let j = 0; j < N; j++) {
      const a = i * (N + 1) + j;
      const b = a + 1;
      const c = a + (N + 1);
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  // flat waterline chord (a strip, one quad per station pair)
  const topBase = positions.length / 3;
  for (const s of stations) {
    positions.push(s.x, WATER_Y, -s.zEdge, s.x, WATER_Y, s.zEdge);
  }
  for (let i = 0; i < M; i++) {
    const a = topBase + i * 2;
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  // end caps: fan from a point inside each section
  for (const [si, flip] of [[0, false], [M, true]] as const) {
    const s = stations[si];
    const base = positions.length / 3;
    positions.push(s.x, WATER_Y - 1.15, 0);
    for (const [z, y] of s.arc) positions.push(s.x, y, z);
    for (let j = 0; j < N; j++) {
      if (!flip) idx.push(base, base + 1 + j, base + 2 + j);
      else idx.push(base, base + 2 + j, base + 1 + j);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x0d4670, transparent: true, opacity: 0.46,
    roughness: 0.12, metalness: 0, depthWrite: false,
    side: THREE.DoubleSide, envMapIntensity: 0.6,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = 6;
  return mesh;
}

export interface WaterSurface {
  mesh: THREE.InstancedMesh;
  xs: Float32Array; zs: Float32Array; edge: Uint8Array;
  count: number; size: number;
}

export function buildWaterSurface(): WaterSurface {
  const step = 0.46;
  const xs: number[] = [], zs: number[] = [], edge: number[] = [];
  const halfW = Math.sqrt(INNER_R * INNER_R - 0.81) - 0.12;
  for (let x = -9.0; x <= 9.2 + 1e-4; x += step) {
    // width of the waterline chord at this station of the bottle
    const r = Math.min(INNER_R, bottleRadiusAtX(x) - 0.1);
    const lim = Math.min(halfW, Math.sqrt(Math.max(r * r - 0.81, 0.01)) - 0.06);
    for (let z = -halfW; z <= halfW + 1e-4; z += step) {
      if (Math.abs(z) > lim) continue;
      const dI = Math.hypot(x - ISLAND.x, z - ISLAND.z);
      const dR = Math.hypot(x - ROCK.x, z - ROCK.z);
      if (dI < 2.42 || dR < 1.68) continue;
      xs.push(x); zs.push(z);
      const isEdge = Math.abs(z) > lim - 0.5 || Math.abs(x) > 8.7 || dI < 2.85 || dR < 2.1 ? 1 : 0;
      edge.push(isEdge);
    }
  }
  const count = xs.length;
  const geo = new THREE.BoxGeometry(step * 1.0, step * 0.62, step * 1.0);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.08, envMapIntensity: 0.7 });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const c = new THREE.Color(0x14608f);
  for (let i = 0; i < count; i++) {
    dummy.position.set(xs[i], WATER_Y, zs[i]);
    dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, c);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return { mesh, xs: new Float32Array(xs), zs: new Float32Array(zs), edge: new Uint8Array(edge), count, size: step };
}

/* ================= seabed ================= */

export function buildSeabed(): { mesh: THREE.InstancedMesh; voxelCount: number } {
  const chunk = new VoxelChunk();
  const step = 0.5;
  for (let x = -9.0; x <= 9.2 + 1e-4; x += step) {
    const r = bottleRadiusAtX(x) - 0.24;
    for (let z = -4.9; z <= 4.9 + 1e-4; z += step) {
      const y = seabedTopY(x, z);
      // both voxels of this column must lie inside the circular glass section
      const dy = y - AXIS_Y;
      if (dy * dy + z * z > r * r) continue;
      const depth = WATER_Y - y;
      let col: number | THREE.Color;
      const n = noise(x * 0.5 + 9, z * 0.5);
      if (rng() < 0.035) col = jitter(0x7d7f82, 0.06, rng);
      else if (rng() < 0.02) col = jitter(0xe8c8b8, 0.06, rng);
      else if (n > 0.3) col = jitter(0x8f7a52, 0.07, rng);
      else col = jitter(depth > 3 ? 0x9a8258 : 0xc2a06b, 0.07, rng);
      chunk.add(x, y, z, col);
      // fill downward until the glass wall: a solid, curved sand bowl
      // instead of a floating two-voxel shelf with a hard vertical face.
      for (let yy = y - step; yy > AXIS_Y - Math.sqrt(Math.max(r * r - z * z, 0.01)) + 0.08; yy -= step) {
        const dyy = yy - AXIS_Y;
        if (dyy * dyy + z * z > r * r) break;
        const depthF = THREE.MathUtils.clamp((y - yy) / 3, 0, 1);
        const base = depthF > 0.6 ? 0x826b4a : depthF > 0.28 ? 0x9c8256 : 0xb59a68;
        chunk.add(x, yy, z, jitter(base, 0.07, rng));
      }
    }
  }
  const mesh = chunk.build(step, { roughness: 0.95, gap: 0.02 });
  mesh.castShadow = false;
  return { mesh, voxelCount: chunk.count };
}

/* ================= island ================= */

export interface IslandRefs {
  group: THREE.Group;
  crowns: THREE.Group[];
  fireMat: THREE.MeshStandardMaterial;
  fireLight: THREE.PointLight;
  firePos: THREE.Vector3;
  lampMat: THREE.MeshStandardMaterial;
  voxelCount: number;
}

export function buildIsland(): IslandRefs {
  const group = new THREE.Group();
  const sand = new VoxelChunk();
  const S = 0.32;
  const cx = ISLAND.x, cz = ISLAND.z;
  // beach cone
  for (let x = cx - 2.7; x <= cx + 2.7; x += S) {
    for (let z = cz - 2.7; z <= cz + 2.7; z += S) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 2.62) continue;
      const y = 6.75 - r * 0.62 + noise(x * 1.3, z * 1.3) * 0.07;
      const wet = Math.abs(y - WATER_Y) < 0.28;
      sand.add(x, y, z, jitter(wet ? 0xa8814f : 0xd9b878, 0.07, rng));
      sand.add(x, y - S, z, jitter(0xb08d5a, 0.07, rng));
      // root the beach into the seabed so the cay is not a floating disc
      const bed = seabedTopY(x, z) + S;
      for (let yy = y - 2 * S; yy > bed; yy -= S) {
        sand.add(x, yy, z, jitter(r > 1.9 ? 0xc09a63 : 0xcdae78, 0.07, rng));
      }
      if (r < 1.38) {
        const g = y + S;
        const patch = noise(x * 2.2 + 4, z * 2.2);
        sand.add(x, g, z, jitter(patch > 0.25 ? 0x4d8a3e : 0x5da24a, 0.08, rng));
        if (rng() < 0.05) {
          const fcols = [0xe86a7a, 0xf2d15c, 0xffffff, 0xe88ac0];
          sand.add(x, g + S, z, fcols[Math.floor(rng() * fcols.length)]);
        } else if (rng() < 0.08) {
          sand.add(x, g + S, z, jitter(0x6fbf5a, 0.06, rng));
        }
      }
    }
  }
  // stepping stones to the fire pit
  for (let i = 0; i < 4; i++) {
    sand.add(cx - 0.9 + i * 0.42, 6.62 + (i % 2) * 0.03, cz + 0.55 - i * 0.12, jitter(0x8d8f92, 0.05, rng));
  }
  const sandMesh = sand.build(S, { roughness: 0.95 });
  group.add(sandMesh);

  // palms
  const crowns: THREE.Group[] = [];
  const palmAt = (px: number, pz: number, leanX: number, leanZ: number, hgt: number) => {
    const trunk = new VoxelChunk();
    const baseY = 6.75 - Math.hypot(px - cx, pz - cz) * 0.62 + S;
    let tx = px, ty = baseY, tz = pz;
    for (let i = 0; i < hgt; i++) {
      tx += leanX; tz += leanZ; ty += 0.34;
      trunk.add(tx, ty, tz, i % 3 === 2 ? jitter(0x5a3d27, 0.05, rng) : jitter(0x7a5230, 0.06, rng));
    }
    group.add(trunk.build(0.32, { roughness: 0.9 }));
    const crown = new THREE.Group();
    crown.position.set(tx, ty + 0.2, tz);
    const fronds = new VoxelChunk();
    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * Math.PI * 2 + px;
      for (let k = 1; k <= 6; k++) {
        const rr = k * 0.38;
        fronds.add(Math.cos(a) * rr, 0.15 - k * k * 0.035 - k * 0.03, Math.sin(a) * rr,
          jitter(k > 4 ? 0x4da34d : 0x3f8f3f, 0.07, rng));
      }
    }
    fronds.add(0.2, -0.15, 0.1, 0x5a3a22);
    fronds.add(-0.2, -0.15, -0.1, 0x5a3a22);
    fronds.add(0, -0.2, 0.25, 0x5a3a22);
    crown.add(fronds.build(0.3, { roughness: 0.9 }));
    crown.userData.phase = px * 3 + pz;
    group.add(crown);
    crowns.push(crown);
    return trunk.count + fronds.count;
  };
  let palmVox = 0;
  palmVox += palmAt(cx - 0.55, cz + 0.55, 0.045, 0.02, 8);
  palmVox += palmAt(cx + 0.72, cz - 0.5, -0.035, 0.045, 7);

  // campfire
  const firePos = new THREE.Vector3(cx + 0.25, 7.15, cz + 0.8);
  const props = new VoxelChunk();
  for (let a = 0; a < 8; a++) {
    const an = (a / 8) * Math.PI * 2;
    props.add(firePos.x + Math.cos(an) * 0.5, firePos.y - 0.28, firePos.z + Math.sin(an) * 0.5,
      jitter(0x7d7f82, 0.06, rng));
  }
  props.add(firePos.x, firePos.y - 0.3, firePos.z, 0x55575a);
  props.strut(firePos.x - 0.35, firePos.y - 0.2, firePos.z, firePos.x + 0.35, firePos.y - 0.05, firePos.z, 0.22,
    () => jitter(0x4a2f1c, 0.05, rng));
  props.strut(firePos.x, firePos.y - 0.2, firePos.z - 0.35, firePos.x, firePos.y - 0.05, firePos.z + 0.35, 0.22,
    () => jitter(0x4a2f1c, 0.05, rng));
  // crates + barrel + signpost + lamp post
  props.box(cx - 1.3, 6.35, cz - 0.9, cx - 0.7, 6.95, cz - 0.3, 0.3, () => jitter(0x8a6238, 0.06, rng));
  props.add(cx - 1.0, 7.2, cz - 0.6, jitter(0x8a6238, 0.05, rng));
  props.add(cx + 1.15, 6.5, cz + 0.35, jitter(0x7a5230, 0.05, rng));
  props.add(cx + 1.15, 6.78, cz + 0.35, jitter(0x3a2a1c, 0.04, rng));
  props.strut(cx - 0.2, 6.7, cz - 1.0, cx - 0.2, 7.7, cz - 1.0, 0.24, () => jitter(0x5d4128, 0.05, rng));
  props.box(cx - 0.55, 7.2, cz - 1.12, cx + 0.15, 7.55, cz - 0.88, 0.3, () => jitter(0x7a5230, 0.05, rng));
  props.strut(cx + 0.9, 6.75, cz - 0.15, cx + 0.9, 7.75, cz - 0.15, 0.22, () => jitter(0x3a2a1c, 0.04, rng));
  group.add(props.build(0.3, { roughness: 0.9 }));

  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x442200, emissive: 0xffb45e, emissiveIntensity: 1.4, roughness: 0.4,
  });
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), lampMat);
  lamp.position.set(cx + 0.9, 7.9, cz - 0.15);
  group.add(lamp);

  const fireChunk = new VoxelChunk();
  fireChunk.add(firePos.x, firePos.y - 0.05, firePos.z, 0xffd23c);
  fireChunk.add(firePos.x + 0.2, firePos.y + 0.12, firePos.z, 0xff9a3c);
  fireChunk.add(firePos.x - 0.2, firePos.y + 0.1, firePos.z + 0.1, 0xff9a3c);
  fireChunk.add(firePos.x, firePos.y + 0.3, firePos.z - 0.1, 0xff7a2a);
  fireChunk.add(firePos.x + 0.05, firePos.y + 0.5, firePos.z, 0xff5a1f);
  const fireMat = new THREE.MeshStandardMaterial({
    color: 0x662200, emissive: 0xff7a2a, emissiveIntensity: 2.6, roughness: 0.5,
  });
  const fireMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), fireMat, fireChunk.count);
  fireChunk.list.forEach((v, i) => {
    dummy.position.set(v.x, v.y, v.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1);
    dummy.updateMatrix();
    fireMesh.setMatrixAt(i, dummy.matrix);
    fireMesh.setColorAt(i, v.c);
  });
  fireMesh.frustumCulled = false;
  group.add(fireMesh);
  const fireLight = new THREE.PointLight(0xff8a3a, 10, 9, 2);
  fireLight.position.copy(firePos).add(new THREE.Vector3(0, 0.7, 0));
  group.add(fireLight);

  // beached rowboat
  {
    const boat = new VoxelChunk();
    const bx = cx - 1.75, by = 6.05, bz = cz + 1.35;
    for (let ix = -2; ix <= 2; ix++) {
      const w = ix === 0 ? 0.42 : 0.3;
      boat.add(bx + ix * 0.32, by, bz, jitter(0xb08d4f, 0.05, rng));
      boat.add(bx + ix * 0.32, by + 0.28, bz - w, jitter(0xb08d4f, 0.05, rng));
      boat.add(bx + ix * 0.32, by + 0.28, bz + w, jitter(0xb08d4f, 0.05, rng));
    }
    boat.add(bx - 0.3, by + 0.28, bz, 0x7a5230);
    boat.add(bx + 0.3, by + 0.28, bz, 0x7a5230);
    boat.strut(bx - 0.8, by + 0.4, bz, bx + 0.8, by + 0.5, bz + 0.3, 0.2, () => jitter(0x7a5230, 0.05, rng));
    const m = boat.build(0.3, { roughness: 0.85 });
    const g2 = new THREE.Group();
    g2.add(m);
    g2.position.set(0, 0, 0);
    g2.rotation.set(-0.06, 0.35, 0.1);
    // rotate about boat center
    m.position.set(-bx, -by, -bz);
    g2.position.set(bx, by, bz);
    group.add(g2);
  }

  return {
    group, crowns, fireMat, fireLight, firePos, lampMat,
    voxelCount: sand.count + palmVox + props.count + fireChunk.count + 20,
  };
}

/* ================= lighthouse rock ================= */

export interface RockRefs {
  group: THREE.Group;
  beamGroup: THREE.Group;
  beamMats: THREE.MeshBasicMaterial[];
  lampMat: THREE.MeshStandardMaterial;
  lampLight: THREE.PointLight;
  voxelCount: number;
}

export function buildLighthouseRock(): RockRefs {
  const group = new THREE.Group();
  const rock = new VoxelChunk();
  const S = 0.34;
  const cx = ROCK.x, cz = ROCK.z;
  rock.blob(cx, 5.35, cz, 1.75, 1.6, 1.65, S, (x, y, z, _f, r) => {
    void _f;
    const n = noise(x * 1.1, y * 1.1 + z * 0.7);
    if (r() < 0.05) return jitter(0xd8d4c8, 0.05, r);
    if (n < -0.18) return jitter(0x4a4d52, 0.07, r);
    return jitter(0x6b6f75, 0.09, r);
  }, { rng });
  // flat platform for the tower
  rock.box(cx - 0.85, 6.55, cz - 0.85, cx + 0.85, 6.85, cz + 0.85, S, () => jitter(0x7d7f82, 0.05, rng));
  // tower: tapered, banded
  const baseY = 6.85, towerH = 2.7;
  for (let y = baseY; y <= baseY + towerH; y += 0.3) {
    const f = (y - baseY) / towerH;
    const r = THREE.MathUtils.lerp(0.72, 0.55, f);
    const band = Math.floor((y - baseY) / 0.68) % 2 === 0;
    const n = Math.max(6, Math.round(r * 22));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      rock.add(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r,
        jitter(band ? 0xe8e4da : 0xc23b2e, 0.04, rng));
    }
    rock.add(cx, y, cz, jitter(band ? 0xd8d4c8 : 0xa83226, 0.04, rng));
  }
  // door + gallery + roof
  const topY = baseY + towerH;
  rock.add(cx + 0.72, baseY + 0.3, cz, 0x2a1c12);
  rock.add(cx + 0.72, baseY + 0.6, cz, 0x2a1c12);
  for (let a = 0; a < Math.PI * 2; a += 0.4) {
    rock.add(cx + Math.cos(a) * 0.78, topY + 0.28, cz + Math.sin(a) * 0.78, 0x2f3338);
  }
  rock.blob(cx, topY + 0.05, cz, 0.8, 0.14, 0.8, 0.28, () => jitter(0x3a3e44, 0.05, rng));
  rock.blob(cx, topY + 1.35, cz, 0.62, 0.3, 0.62, 0.28, () => jitter(0xc23b2e, 0.05, rng));
  rock.add(cx, topY + 1.7, cz, 0xc9973f);
  rock.strut(cx, topY + 1.7, cz, cx, topY + 2.15, cz, 0.2, () => 0x3a3e44);
  group.add(rock.build(S, { roughness: 0.9 }));

  // lamp room glass + core
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x553a00, emissive: 0xffe2a8, emissiveIntensity: 3.0, roughness: 0.4,
  });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.55, 8), lampMat);
  core.position.set(cx, topY + 0.75, cz);
  group.add(core);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.7, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xcfe8ef, transparent: true, opacity: 0.28, roughness: 0.1, depthWrite: false })
  );
  glass.position.set(cx, topY + 0.75, cz);
  glass.renderOrder = 8;
  group.add(glass);
  const lampLight = new THREE.PointLight(0xffd9a0, 14, 12, 2);
  lampLight.position.set(cx, topY + 0.8, cz);
  group.add(lampLight);

  // rotating twin beams
  const beamGroup = new THREE.Group();
  beamGroup.position.set(cx, topY + 0.75, cz);
  const beamMats: THREE.MeshBasicMaterial[] = [];
  for (const dir of [1, -1]) {
    const bm = new THREE.MeshBasicMaterial({
      color: 0xffe6b0, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 7.5, 14, 1, true), bm);
    // tip at the lamp, widening outward
    cone.rotation.z = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    cone.position.x = dir * 3.75;
    cone.renderOrder = 9;
    beamGroup.add(cone);
    beamMats.push(bm);
  }
  group.add(beamGroup);

  // little wooden dock toward the ship
  const dock = new VoxelChunk();
  for (let x = cx + 1.7; x <= cx + 3.3; x += 0.34) {
    dock.add(x, 5.95, 0.8, jitter(0x7a5230, 0.06, rng));
    if (Math.round((x - cx) * 3) % 3 === 0) {
      dock.strut(x, 5.85, 0.55, x, 4.4, 0.55, 0.3, () => jitter(0x4a3423, 0.05, rng));
      dock.strut(x, 5.85, 1.05, x, 4.4, 1.05, 0.3, () => jitter(0x4a3423, 0.05, rng));
    }
  }
  dock.add(cx + 3.1, 6.2, 0.8, jitter(0x8a6238, 0.05, rng));
  dock.strut(cx + 3.25, 5.9, 1.0, cx + 3.25, 6.9, 1.0, 0.22, () => jitter(0x3a2a1c, 0.04, rng));
  group.add(dock.build(0.3, { roughness: 0.9 }));

  return { group, beamGroup, beamMats, lampMat, lampLight, voxelCount: rock.count + dock.count };
}

/* ================= reef: corals, weed, treasure ================= */

export interface ReefRefs {
  group: THREE.Group;
  swayMesh: THREE.InstancedMesh;
  swayBase: Float32Array;
  swayH: Float32Array;
  swayPhase: Float32Array;
  swayCount: number;
  coinMat: THREE.MeshStandardMaterial;
  voxelCount: number;
}

export function buildReef(): ReefRefs {
  const group = new THREE.Group();
  const reef = new VoxelChunk();
  const CS = 0.22;

  const coralSpots: Array<[number, number, number]> = [
    [-3.4, 2.6, 0xff7f6e], [0.8, 3.1, 0xffa53b], [3.6, 2.2, 0xb678e8],
    [-1.8, -3.0, 0xff6e9e], [2.4, -2.7, 0xff7f6e], [-4.6, -1.6, 0xffc53b],
  ];
  const grow = (x: number, y: number, z: number, dx: number, dy: number, dz: number,
    len: number, depth: number, col: number) => {
    let px = x, py = y, pz = z;
    for (let i = 0; i < len; i++) {
      px += dx * CS; py += dy * CS; pz += dz * CS;
      dx += (rng() - 0.5) * 0.7; dz += (rng() - 0.5) * 0.7; dy = Math.abs(dy) * 0.92 + 0.25;
      const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      const tip = depth === 0 && i === len - 1;
      reef.add(px, py, pz, tip ? jitter(0xfff2d8, 0.04, rng) : jitter(col, 0.07, rng));
    }
    if (depth > 0) {
      grow(px, py, pz, dx + 0.7, dy * 0.7, dz, Math.max(1, len - 1), depth - 1, col);
      grow(px, py, pz, dx - 0.7, dy * 0.7, dz + 0.4, Math.max(1, len - 1), depth - 1, col);
    }
  };
  for (const [sx, sz, col] of coralSpots) {
    const sy = seabedTopY(sx, sz) + 0.15;
    reef.add(sx, sy, sz, jitter(0x8a7a5a, 0.05, rng));
    grow(sx, sy + 0.1, sz, 0.1, 1, 0.05, 4, 2, col);
  }
  // sea fans
  for (const [sx, sz] of [[-2.6, 1.9], [1.6, -1.6]] as const) {
    const sy = seabedTopY(sx, sz) + 0.2;
    for (let ix = 0; ix < 5; ix++) for (let iy = 0; iy < 4; iy++) {
      if (rng() < 0.3) continue;
      reef.add(sx + (ix - 2) * 0.2, sy + iy * 0.2, sz, jitter(0xe87f3a, 0.06, rng));
    }
  }
  // anemone
  {
    const ax = -0.6, az = 2.2, ay = seabedTopY(ax, az) + 0.15;
    reef.blob(ax, ay, az, 0.35, 0.22, 0.35, 0.2, () => jitter(0x2e7d46, 0.06, rng));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      reef.add(ax + Math.cos(a) * 0.3, ay + 0.3, az + Math.sin(a) * 0.3, jitter(0xff8ab0, 0.05, rng));
    }
  }
  // starfish + clams
  const star = (sx: number, sz: number) => {
    const sy = seabedTopY(sx, sz) + 0.28;
    reef.add(sx, sy + 0.12, sz, jitter(0xe8862e, 0.05, rng));
    for (let a = 0; a < 5; a++) {
      const an = (a / 5) * Math.PI * 2;
      reef.add(sx + Math.cos(an) * 0.25, sy, sz + Math.sin(an) * 0.25, jitter(0xe8862e, 0.05, rng));
      reef.add(sx + Math.cos(an) * 0.45, sy, sz + Math.sin(an) * 0.45, jitter(0xd8762a, 0.05, rng));
    }
  };
  star(2.9, 0.9); star(-3.9, 0.4); star(0.2, -2.2);
  for (const [sx, sz] of [[-1.2, 3.3], [4.4, 0.2]] as const) {
    const sy = seabedTopY(sx, sz) + 0.2;
    reef.add(sx, sy, sz, 0xe8d4c8); reef.add(sx + 0.22, sy, sz, 0xe8d4c8);
    reef.add(sx + 0.1, sy + 0.2, sz, 0xd8a8b8);
  }
  group.add(reef.build(CS, { roughness: 0.8 }));

  // seaweed (dynamic sway)
  const weedSpots: Array<[number, number, number]> = [
    [-3.0, 2.2, 7], [1.2, 2.8, 6], [3.2, 1.6, 8], [-2.2, -2.5, 6],
    [1.9, -2.2, 7], [-4.2, -2.0, 5], [0.3, 3.4, 6], [4.9, -0.6, 5],
  ];
  let swayTotal = 0;
  for (const w of weedSpots) swayTotal += w[2];
  const swayMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.17, 0.2, 0.17),
    new THREE.MeshStandardMaterial({ roughness: 0.85 }), swayTotal);
  swayMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  swayMesh.frustumCulled = false;
  swayMesh.castShadow = false;
  const swayBase = new Float32Array(swayTotal * 3);
  const swayH = new Float32Array(swayTotal);
  const swayPhase = new Float32Array(swayTotal);
  {
    let i = 0;
    const c = new THREE.Color();
    for (const [sx, sz, hgt] of weedSpots) {
      const sy = seabedTopY(sx, sz) + 0.2;
      const ph = rng() * Math.PI * 2;
      for (let k = 0; k < hgt; k++) {
        swayBase[i * 3] = sx + (rng() - 0.5) * 0.14;
        swayBase[i * 3 + 1] = sy + k * 0.21;
        swayBase[i * 3 + 2] = sz + (rng() - 0.5) * 0.14;
        swayH[i] = k / hgt;
        swayPhase[i] = ph;
        c.set(0x1f5c33).lerp(new THREE.Color(0x3fa34d), k / hgt);
        swayMesh.setColorAt(i, c);
        i++;
      }
    }
  }
  if (swayMesh.instanceColor) swayMesh.instanceColor.needsUpdate = true;
  group.add(swayMesh);

  // treasure chest (open, spilling coins)
  let coinMat!: THREE.MeshStandardMaterial;
  {
    const chest = new THREE.Group();
    chest.position.set(4.6, seabedTopY(4.6, -1.9) + 0.25, -1.9);
    chest.rotation.y = 0.5;
    const box = new VoxelChunk();
    box.box(-0.5, -0.25, -0.3, 0.5, 0.15, 0.3, 0.2, (x, y) => {
      if (Math.abs(x) > 0.42) return jitter(0xc9973f, 0.04, rng);
      if (y < -0.1) return jitter(0x4a2f1c, 0.05, rng);
      return jitter(0x5a3a22, 0.05, rng);
    });
    void box;
    const coins = new VoxelChunk();
    for (let i = 0; i < 26; i++) {
      coins.add((rng() - 0.5) * 0.8, 0.15 + rng() * 0.22, (rng() - 0.5) * 0.45, jitter(0xffd23c, 0.05, rng));
    }
    for (let i = 0; i < 9; i++) {
      coins.add(0.7 + i * 0.22 + (rng() - 0.5) * 0.15, -0.22, (rng() - 0.5) * 0.7, jitter(0xffd23c, 0.05, rng));
    }
    coins.add(-0.2, 0.35, 0.05, 0xffd23c); // goblet
    coins.add(-0.2, 0.52, 0.05, 0xffe68a);
    coinMat = new THREE.MeshStandardMaterial({
      color: 0x8a6a00, emissive: 0xffd23c, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.6,
    });
    const chestMesh = box.build(0.2, { roughness: 0.8 });
    const coinMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), coinMat, coins.count);
    coins.list.forEach((v, i) => {
      dummy.position.set(v.x, v.y, v.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1);
      dummy.updateMatrix();
      coinMesh.setMatrixAt(i, dummy.matrix);
      coinMesh.setColorAt(i, v.c);
    });
    coinMesh.frustumCulled = false;
    // open lid (rotated slab on a hinge pivot)
    const lidChunk = new VoxelChunk();
    lidChunk.box(-0.5, 0, -0.28, 0.5, 0.16, 0.28, 0.2, () => jitter(0x5a3a22, 0.05, rng));
    const lid = lidChunk.build(0.2, { roughness: 0.8 });
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.15, -0.3);
    lid.position.set(0, 0, 0.3);
    lidPivot.add(lid);
    lidPivot.rotation.x = -0.85;
    chest.add(chestMesh, coinMesh, lidPivot);
    group.add(chest);
  }
  // half-buried anchor + octopus rock
  {
    const misc = new VoxelChunk();
    const ax = -5.3, az = 2.3, ay = seabedTopY(ax, az) + 0.3;
    misc.strut(ax - 0.5, ay, az, ax + 0.5, ay + 0.35, az, 0.24, () => jitter(0x2a2d33, 0.04, rng));
    misc.add(ax + 0.45, ay + 0.1, az, 0x2a2d33);
    misc.add(ax + 0.45, ay + 0.1, az + 0.25, 0x2a2d33);
    misc.add(ax + 0.45, ay + 0.1, az - 0.25, 0x2a2d33);
    misc.add(ax - 0.55, ay - 0.02, az, 0x454b54);
    // octopus
    const ox = -5.9, oz = 1.1, oy = seabedTopY(ox, oz) + 0.35;
    misc.blob(ox, oy + 0.25, oz, 0.3, 0.32, 0.3, 0.2, () => jitter(0x7a5aa8, 0.06, rng));
    misc.add(ox + 0.22, oy + 0.3, oz + 0.12, 0xffffff);
    misc.add(ox + 0.22, oy + 0.3, oz - 0.12, 0xffffff);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      misc.add(ox + Math.cos(a) * 0.32, oy, oz + Math.sin(a) * 0.32, jitter(0x6a4a98, 0.06, rng));
      misc.add(ox + Math.cos(a) * 0.48, oy - 0.08, oz + Math.sin(a) * 0.48, jitter(0x6a4a98, 0.06, rng));
      misc.add(ox + Math.cos(a + 0.3) * 0.58, oy - 0.02, oz + Math.sin(a + 0.3) * 0.58, jitter(0x7a5aa8, 0.06, rng));
    }
    group.add(misc.build(0.22, { roughness: 0.8 }));
  }

  return {
    group, swayMesh, swayBase, swayH, swayPhase, swayCount: swayTotal, coinMat,
    voxelCount: reef.count + swayTotal + 60,
  };
}

/* ================= floating props ================= */

export interface Floater {
  group: THREE.Group;
  phase: number;
  stiffness: number;
  damping: number;
  yawBase: number;
  yawAmp: number;
  voxelCount: number;
}

function floaterGroup(chunk: VoxelChunk, size: number, x: number, z: number, yaw: number): THREE.Group {
  const g = new THREE.Group();
  g.add(chunk.build(size, { roughness: 0.85 }));
  g.position.set(x, WATER_Y, z);
  g.rotation.y = yaw;
  return g;
}

export function buildFloaters(): Floater[] {
  const out: Floater[] = [];
  // barrels
  const barrelAt = (x: number, z: number, ph: number) => {
    const c = new VoxelChunk();
    c.add(0, 0.05, 0, jitter(0x7a5230, 0.05, rng));
    c.add(0, 0.3, 0, jitter(0x7a5230, 0.05, rng));
    c.add(0, 0.52, 0, jitter(0x3a2a1c, 0.04, rng));
    c.add(0, -0.18, 0, jitter(0x5a3d27, 0.05, rng));
    out.push({
      group: floaterGroup(c, 0.3, x, z, rng() * 3), phase: ph,
      stiffness: 4.2, damping: 1.9, yawBase: rng() * 3, yawAmp: 0.35, voxelCount: c.count,
    });
  };
  barrelAt(3.1, 1.2, 0.4);
  barrelAt(-3.2, -2.2, 2.2);
  // crate
  {
    const c = new VoxelChunk();
    c.box(-0.3, -0.3, -0.3, 0.3, 0.3, 0.3, 0.3, (x, y, z) => {
      const edge = Math.abs(x) > 0.2 && Math.abs(y) > 0.2 || Math.abs(z) > 0.2 && Math.abs(y) > 0.2;
      return edge ? jitter(0x5a3d27, 0.04, rng) : jitter(0x8a6238, 0.05, rng);
    });
    out.push({
      group: floaterGroup(c, 0.3, 1.8, -1.8, 0.5), phase: 1.2,
      stiffness: 3.6, damping: 1.7, yawBase: 0.5, yawAmp: 0.5, voxelCount: c.count,
    });
  }
  // life ring
  {
    const c = new VoxelChunk();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.add(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42, i % 3 === 0 ? 0xc23b2e : 0xe8e4da);
    }
    out.push({
      group: floaterGroup(c, 0.24, 0.6, 2.4, 0), phase: 2.8,
      stiffness: 5.0, damping: 2.2, yawBase: 0, yawAmp: 0.8, voxelCount: c.count,
    });
  }
  // rowboat near the island
  {
    const c = new VoxelChunk();
    for (let ix = -3; ix <= 3; ix++) {
      const w = Math.abs(ix) >= 3 ? 0.25 : 0.45;
      c.add(ix * 0.32, -0.1, 0, jitter(0x8a6238, 0.05, rng));
      c.add(ix * 0.32, 0.15, -w, jitter(0xb08d4f, 0.05, rng));
      c.add(ix * 0.32, 0.15, w, jitter(0xb08d4f, 0.05, rng));
    }
    c.add(-0.32, 0.15, 0, 0x7a5230);
    c.add(0.32, 0.15, 0, 0x7a5230);
    out.push({
      group: floaterGroup(c, 0.3, 2.8, -2.9, -0.7), phase: 4.0,
      stiffness: 2.8, damping: 1.5, yawBase: -0.7, yawAmp: 0.18, voxelCount: c.count,
    });
  }
  return out;
}

/** Tiny message-in-a-bottle bobbing beside the ship (glass + cork + note). */
export function buildMessageBottle(): Floater {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6ecf2, transparent: true, opacity: 0.35, roughness: 0.05,
    clearcoat: 1, depthWrite: false,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.55, 10), glassMat);
  body.rotation.z = Math.PI / 2 - 0.12;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.22, 8), glassMat);
  neck.rotation.z = Math.PI / 2 - 0.12;
  neck.position.set(0.36, 0.05, 0);
  const corkM = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.1, 8),
    new THREE.MeshStandardMaterial({ color: 0xc8a06a, roughness: 0.9 }));
  corkM.rotation.z = Math.PI / 2 - 0.12;
  corkM.position.set(0.48, 0.06, 0);
  const note = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xe8dcc3, roughness: 0.9 }));
  g.add(body, neck, corkM, note);
  g.position.set(-1.5, WATER_Y + 0.02, 2.9);
  return {
    group: g, phase: 5.1, stiffness: 5.2, damping: 2.4,
    yawBase: 0.8, yawAmp: 0.6, voxelCount: 0,
  };
}

/** Channel buoy with a lamp that blinks at night. */
export function buildBuoy(): { group: THREE.Group; lampMat: THREE.MeshStandardMaterial; voxelCount: number } {
  const group = new THREE.Group();
  const c = new VoxelChunk();
  c.add(0, -0.1, 0, 0xc23b2e); c.add(0.3, -0.1, 0, 0xc23b2e); c.add(-0.3, -0.1, 0, 0xc23b2e);
  c.add(0, -0.1, 0.3, 0xc23b2e); c.add(0, -0.1, -0.3, 0xc23b2e);
  c.add(0, 0.2, 0, 0xe8e4da);
  c.add(0, 0.48, 0, 0xc23b2e);
  c.strut(0, 0.6, 0, 0, 1.25, 0, 0.22, () => 0x3a2a1c);
  group.add(c.build(0.3, { roughness: 0.8 }));
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x441100, emissive: 0xff3b2e, emissiveIntensity: 0.4, roughness: 0.4,
  });
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), lampMat);
  lamp.position.set(0, 1.42, 0);
  group.add(lamp);
  group.position.set(-4.9, WATER_Y, 2.9);
  return { group, lampMat, voxelCount: c.count };
}

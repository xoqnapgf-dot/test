import * as THREE from 'three';
import { WORLD_SIZE } from './data';

export interface CircleCollider { x: number; z: number; r: number; }
export interface BoxCollider { minX: number; maxX: number; minZ: number; maxZ: number; h: number; }
export interface LootSpot { x: number; y: number; z: number; town: boolean; taken: boolean; }
export interface ChestSpot { x: number; y: number; z: number; opened: boolean; mesh?: THREE.Group; lid?: THREE.Mesh; glow?: THREE.Mesh; }

export const TOWN_CENTERS = [
  { x: -72, z: -42, name: 'Pleasant Park' },
  { x: 62, z: 34, name: 'Tilted Town' },
  { x: -18, z: 92, name: 'Salty Springs' },
  { x: 96, z: -72, name: 'Frosty Fields' },
  { x: 8, z: -8, name: 'Loot Lake' },
];

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// Analytic island height — single source of truth for mesh + physics
export function getHeight(x: number, z: number): number {
  const r = Math.sqrt(x * x + z * z);
  const falloff = 1 - smoothstep(125, 205, r);
  let base = -7 + 17 * Math.pow(Math.max(falloff, 0), 1.15);
  let hills =
    Math.sin(x * 0.045) * Math.cos(z * 0.05) * 2.1 +
    Math.sin(x * 0.013 + 1.7) * Math.cos(z * 0.017 + 0.6) * 4.6 +
    Math.sin(x * 0.11 + 0.4) * Math.sin(z * 0.09 + 1.2) * 0.65;
  // central hill + lookout bump
  const dc = Math.sqrt((x - 8) * (x - 8) + (z + 8) * (z + 8));
  hills += 6.5 * Math.exp(-(dc * dc) / (2 * 26 * 26));
  // lake dip near Loot Lake
  const dl = Math.sqrt((x - 8) * (x - 8) + (z + 26) * (z + 26));
  hills -= 7.5 * Math.exp(-(dl * dl) / (2 * 20 * 20));
  let h = base + hills * falloff;
  // flatten towns
  for (const t of TOWN_CENTERS) {
    const d = Math.sqrt((x - t.x) * (x - t.x) + (z - t.z) * (z - t.z));
    if (d < 46) {
      const f = 1 - smoothstep(20, 46, d);
      const th = townBaseHeight(t.x, t.z);
      h = h * (1 - f * 0.92) + th * f * 0.92;
    }
  }
  return h;
}

function townBaseHeight(x: number, z: number): number {
  const r = Math.sqrt(x * x + z * z);
  const falloff = 1 - smoothstep(125, 205, r);
  return -7 + 17 * Math.pow(Math.max(falloff, 0), 1.15) + 2.0;
}

export interface WorldData {
  colliders: CircleCollider[];
  boxes: BoxCollider[];
  lootSpots: LootSpot[];
  chestSpots: ChestSpot[];
  update: (dt: number, t: number) => void;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function inTown(x: number, z: number, pad = 0): boolean {
  for (const t of TOWN_CENTERS) {
    const d = Math.sqrt((x - t.x) * (x - t.x) + (z - t.z) * (z - t.z));
    if (d < 42 + pad) return true;
  }
  return false;
}

export function buildWorld(scene: THREE.Scene): WorldData {
  const colliders: CircleCollider[] = [];
  const boxes: BoxCollider[] = [];
  const lootSpots: LootSpot[] = [];
  const chestSpots: ChestSpot[] = [];

  // ---------- SKY DOME ----------
  const skyGeo = new THREE.SphereGeometry(900, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color(0x2f9df0) },
      mid: { value: new THREE.Color(0x7cc7f5) },
      bot: { value: new THREE.Color(0xd8f2ff) },
    },
    vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `varying vec3 vP; uniform vec3 top,mid,bot;
      void main(){ float h=normalize(vP).y; vec3 c=h>0.25?mix(mid,top,smoothstep(0.25,0.9,h)):mix(bot,mid,smoothstep(-0.05,0.25,h));
      gl_FragColor=vec4(c,1.0); }`,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // sun billboard
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(26, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff6c9, fog: false })
  );
  sun.position.set(-320, 260, -420);
  scene.add(sun);
  const sunGlow = new THREE.Mesh(
    new THREE.SphereGeometry(44, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff9d8, transparent: true, opacity: 0.28, fog: false })
  );
  sunGlow.position.copy(sun.position);
  scene.add(sunGlow);

  // ---------- LIGHTS ----------
  scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x7fae5a, 0.95));
  const dir = new THREE.DirectionalLight(0xfff3d6, 2.1);
  dir.position.set(-90, 140, -60);
  dir.castShadow = true;
  dir.shadow.mapSize.set(2048, 2048);
  dir.shadow.camera.left = -160; dir.shadow.camera.right = 160;
  dir.shadow.camera.top = 160; dir.shadow.camera.bottom = -160;
  dir.shadow.camera.far = 500;
  dir.shadow.bias = -0.0006;
  scene.add(dir);
  scene.add(new THREE.AmbientLight(0xffffff, 0.18));

  // ---------- TERRAIN ----------
  const SEG = 170;
  const SIZE = WORLD_SIZE + 60;
  const tg = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  tg.rotateX(-Math.PI / 2);
  const pos = tg.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cSand = new THREE.Color(0xe8d189);
  const cSandWet = new THREE.Color(0xd4b96f);
  const cGrass1 = new THREE.Color(0x62c14d);
  const cGrass2 = new THREE.Color(0x4da83b);
  const cGrass3 = new THREE.Color(0x7cd65a);
  const cRock = new THREE.Color(0x8d99a6);
  const cSnow = new THREE.Color(0xf4f8ff);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = getHeight(x, z);
    pos.setY(i, h);
    const n = (Math.sin(x * 0.35) * Math.cos(z * 0.33) + Math.sin(x * 0.08 + z * 0.11)) * 0.5;
    if (h < 0.35) tmp.copy(cSandWet).lerp(cSand, THREE.MathUtils.clamp((h + 2) / 2.4, 0, 1));
    else if (h < 1.6) tmp.copy(cSand).lerp(cGrass1, smoothstep(0.35, 1.6, h));
    else if (h < 9) tmp.copy(cGrass1).lerp(n > 0 ? cGrass3 : cGrass2, Math.abs(n) * 0.8);
    else if (h < 14) tmp.copy(cGrass2).lerp(cRock, smoothstep(9, 14, h));
    else tmp.copy(cRock).lerp(cSnow, smoothstep(14, 19, h));
    // subtle patchiness
    const p = 1 + Math.sin(x * 0.5 + z * 0.7) * 0.03;
    colors[i * 3] = tmp.r * p; colors[i * 3 + 1] = tmp.g * p; colors[i * 3 + 2] = tmp.b * p;
  }
  tg.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  tg.computeVertexNormals();
  const terrain = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ vertexColors: true }));
  terrain.receiveShadow = true;
  scene.add(terrain);

  // ---------- WATER ----------
  const waterMat = new THREE.MeshPhongMaterial({
    color: 0x1fa8e8, transparent: true, opacity: 0.82, shininess: 120, specular: 0xbfe9ff,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0;
  scene.add(water);
  const deepMat = new THREE.MeshBasicMaterial({ color: 0x0d5f96, transparent: true, opacity: 0.55 });
  const deep = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), deepMat);
  deep.rotation.x = -Math.PI / 2;
  deep.position.y = -1.6;
  scene.add(deep);

  // ---------- CLOUDS ----------
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 15; i++) {
    const g = new THREE.Group();
    const n = 3 + Math.floor(Math.random() * 3);
    for (let j = 0; j < n; j++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(rand(4, 9), 10, 8), cloudMat);
      s.position.set(j * rand(4, 7) - n * 2.5, rand(-1, 1.5), rand(-3, 3));
      s.scale.y = 0.55;
      g.add(s);
    }
    g.position.set(rand(-350, 350), rand(70, 120), rand(-350, 350));
    scene.add(g);
    clouds.push(g);
  }

  // ---------- TREES (instanced) ----------
  const treePts: { x: number; z: number; y: number; s: number; pine: boolean }[] = [];
  let guard = 0;
  while (treePts.length < 150 && guard++ < 3000) {
    const x = rand(-195, 195), z = rand(-195, 195);
    const h = getHeight(x, z);
    if (h < 1.8 || h > 13) continue;
    if (inTown(x, z, 6)) continue;
    if (Math.abs(x - 8) < 14 && Math.abs(z + 8) < 14) continue; // lookout hill top
    let ok = true;
    for (const t of treePts) { const dx = t.x - x, dz = t.z - z; if (dx * dx + dz * dz < 64) { ok = false; break; } }
    if (!ok) continue;
    treePts.push({ x, z, y: h, s: rand(0.8, 1.5), pine: Math.random() < 0.45 });
  }
  const dummy = new THREE.Object3D();
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.45, 2.6, 7);
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x7a5230 });
  const trunkIM = new THREE.InstancedMesh(trunkGeo, trunkMat, treePts.length);
  const pineGeo = new THREE.ConeGeometry(2.1, 4.6, 8);
  const pineMat = new THREE.MeshLambertMaterial({ color: 0x2f8f3a });
  const leafGeo = new THREE.IcosahedronGeometry(2.2, 1);
  const leafMat = new THREE.MeshLambertMaterial({ color: 0x45b83c });
  const leafMat2 = new THREE.MeshLambertMaterial({ color: 0x6fcf4e });
  const pines = treePts.filter(t => t.pine);
  const leafs = treePts.filter(t => !t.pine);
  const pineIM = new THREE.InstancedMesh(pineGeo, pineMat, Math.max(pines.length * 2, 1));
  const leafIM = new THREE.InstancedMesh(leafGeo, leafMat, Math.max(leafs.length * 2, 1));
  const leafIM2 = new THREE.InstancedMesh(leafGeo, leafMat2, Math.max(leafs.length, 1));
  treePts.forEach((t, i) => {
    dummy.position.set(t.x, t.y + 1.1 * t.s, t.z);
    dummy.scale.setScalar(t.s);
    dummy.rotation.y = Math.random() * 6;
    dummy.updateMatrix();
    trunkIM.setMatrixAt(i, dummy.matrix);
    colliders.push({ x: t.x, z: t.z, r: 0.7 * t.s });
  });
  pines.forEach((t, i) => {
    dummy.position.set(t.x, t.y + (2.4 + 1.6) * t.s, t.z); dummy.scale.setScalar(t.s); dummy.rotation.y = 0; dummy.updateMatrix();
    pineIM.setMatrixAt(i * 2, dummy.matrix);
    dummy.position.set(t.x, t.y + (2.4 + 3.4) * t.s, t.z); dummy.scale.setScalar(t.s * 0.65); dummy.updateMatrix();
    pineIM.setMatrixAt(i * 2 + 1, dummy.matrix);
  });
  leafs.forEach((t, i) => {
    dummy.position.set(t.x, t.y + 3.6 * t.s, t.z); dummy.scale.setScalar(t.s); dummy.rotation.set(Math.random(), Math.random(), 0); dummy.updateMatrix();
    leafIM.setMatrixAt(i * 2, dummy.matrix);
    dummy.position.set(t.x + 1.2 * t.s, t.y + 2.7 * t.s, t.z + 0.6); dummy.scale.setScalar(t.s * 0.7); dummy.updateMatrix();
    leafIM.setMatrixAt(i * 2 + 1, dummy.matrix);
    dummy.position.set(t.x - 1.1 * t.s, t.y + 2.9 * t.s, t.z - 0.5); dummy.scale.setScalar(t.s * 0.55); dummy.updateMatrix();
    leafIM2.setMatrixAt(i, dummy.matrix);
  });
  [trunkIM, pineIM, leafIM, leafIM2].forEach(m => { m.castShadow = true; m.instanceMatrix.needsUpdate = true; scene.add(m); });

  // ---------- ROCKS ----------
  const rockGeo = new THREE.DodecahedronGeometry(1.4, 0);
  const rockMat = new THREE.MeshLambertMaterial({ color: 0x93a0ad });
  const rockIM = new THREE.InstancedMesh(rockGeo, rockMat, 46);
  for (let i = 0; i < 46; i++) {
    let x = 0, z = 0, h = -10; let g2 = 0;
    do { x = rand(-190, 190); z = rand(-190, 190); h = getHeight(x, z); g2++; } while ((h < 1.2 || inTown(x, z, 2)) && g2 < 40);
    const s = rand(0.5, 1.9);
    dummy.position.set(x, h + 0.3 * s, z);
    dummy.scale.set(s, s * 0.75, s);
    dummy.rotation.set(Math.random() * 3, Math.random() * 6, 0);
    dummy.updateMatrix();
    rockIM.setMatrixAt(i, dummy.matrix);
    colliders.push({ x, z, r: 1.3 * s });
  }
  rockIM.castShadow = true; scene.add(rockIM);

  // ---------- BUSHES + FLOWERS ----------
  const bushGeo = new THREE.SphereGeometry(1.1, 8, 6);
  const bushMat = new THREE.MeshLambertMaterial({ color: 0x3f9e34 });
  const bushIM = new THREE.InstancedMesh(bushGeo, bushMat, 70);
  for (let i = 0; i < 70; i++) {
    let x = rand(-190, 190), z = rand(-190, 190), h = getHeight(x, z); let g3 = 0;
    while ((h < 1.4 || inTown(x, z, -6)) && g3++ < 30) { x = rand(-190, 190); z = rand(-190, 190); h = getHeight(x, z); }
    dummy.position.set(x, h + 0.5, z);
    dummy.scale.set(rand(0.7, 1.4), rand(0.5, 0.9), rand(0.7, 1.4));
    dummy.rotation.y = Math.random() * 6;
    dummy.updateMatrix();
    bushIM.setMatrixAt(i, dummy.matrix);
  }
  bushIM.castShadow = true; scene.add(bushIM);

  const flowerGeo = new THREE.ConeGeometry(0.16, 0.5, 5);
  const flowerMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const flowerIM = new THREE.InstancedMesh(flowerGeo, flowerMat, 160);
  const fcol = new THREE.Color();
  for (let i = 0; i < 160; i++) {
    const x = rand(-180, 180), z = rand(-180, 180);
    const h = getHeight(x, z);
    if (h < 1.2) { dummy.scale.setScalar(0.001); }
    else dummy.scale.setScalar(rand(0.8, 1.6));
    dummy.position.set(x, h + 0.2, z);
    dummy.rotation.y = 0; dummy.updateMatrix();
    flowerIM.setMatrixAt(i, dummy.matrix);
    flowerIM.setColorAt(i, fcol.set(pick([0xff6b9d, 0xffd93d, 0xffffff, 0xc084fc, 0xff8c42])));
  }
  flowerIM.instanceMatrix.needsUpdate = true;
  if (flowerIM.instanceColor) flowerIM.instanceColor.needsUpdate = true;
  scene.add(flowerIM);

  // ---------- HOUSES / TOWNS ----------
  const wallPalette = [0xf6e7c1, 0xf3c6c6, 0xc6e2f3, 0xd9f2c6, 0xf3e3c6, 0xe3d0f3, 0xf9d9a8];
  const roofPalette = [0xd94f3d, 0x3d7bd9, 0x4caf50, 0x8d6e63, 0x546e7a, 0xe8913a];
  const doorMat = new THREE.MeshLambertMaterial({ color: 0x5b3b22 });
  const winMat = new THREE.MeshLambertMaterial({ color: 0xbfe9ff, emissive: 0x9fd8ff, emissiveIntensity: 0.55 });
  const winMatWarm = new THREE.MeshLambertMaterial({ color: 0xffe6a8, emissive: 0xffc86e, emissiveIntensity: 0.7 });

  function addHouse(cx: number, cz: number, rot90: boolean, wi: number) {
    const W = 7.4, D = 6.2, H = 3.4, T = 0.45;
    const gy = getHeight(cx, cz);
    const g = new THREE.Group();
    const wallMat = new THREE.MeshLambertMaterial({ color: wallPalette[wi % wallPalette.length] });
    const roofMat = new THREE.MeshLambertMaterial({ color: pick(roofPalette) });
    const w = rot90 ? D : W, d = rot90 ? W : D;
    // floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.25, d + 0.6), new THREE.MeshLambertMaterial({ color: 0xa9805a }));
    floor.position.y = 0.12; floor.receiveShadow = true; g.add(floor);
    // walls (local space, door on +d side)
    const mkWall = (sx: number, sz: number, px: number, pz: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, H, sz), wallMat);
      m.position.set(px, H / 2 + 0.2, pz);
      m.castShadow = true; m.receiveShadow = true; g.add(m);
    };
    mkWall(w, T, 0, -d / 2); // back
    mkWall(T, d, -w / 2, 0); // left
    mkWall(T, d, w / 2, 0); // right
    const doorW = 1.9;
    const sideW = (w - doorW) / 2;
    mkWall(sideW, T, -(doorW / 2 + sideW / 2), d / 2); // front left
    mkWall(sideW, T, (doorW / 2 + sideW / 2), d / 2); // front right
    // lintel above door
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.3, 0.7, T), wallMat);
    lintel.position.set(0, H - 0.15, d / 2); lintel.castShadow = true; g.add(lintel);
    // door frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.5, 0.25, T + 0.3), doorMat);
    frame.position.set(0, 0.35, d / 2); g.add(frame);
    // roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.4, 4), roofMat);
    roof.position.y = H + 1.35; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
    // chimney
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.8, 0.8), new THREE.MeshLambertMaterial({ color: 0x9c6b52 }));
    ch.position.set(w * 0.28, H + 1.4, -d * 0.2); ch.castShadow = true; g.add(ch);
    // windows
    const mkWin = (px: number, py: number, pz: number, ry: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 0.12), Math.random() < 0.5 ? winMat : winMatWarm);
      m.position.set(px, py, pz); m.rotation.y = ry; g.add(m);
    };
    mkWin(-w / 2 - 0.02, 2.1, 0, -Math.PI / 2);
    mkWin(w / 2 + 0.02, 2.1, 0, Math.PI / 2);
    mkWin(-sideW / 2 - doorW / 2, 2.1, d / 2 + 0.02, 0);
    mkWin(sideW / 2 + doorW / 2, 2.1, d / 2 + 0.02, 0);
    mkWin(0, 2.1, -d / 2 - 0.02, Math.PI);
    g.position.set(cx, gy, cz);
    scene.add(g);
    // colliders (axis aligned since rot90 only swaps w/d, door faces +z local = world +z; rotate 180 randomly)
    const flip = Math.random() < 0.5 ? 1 : -1;
    const hz = flip > 0 ? 1 : -1;
    const t2 = T / 2 + 0.15;
    boxes.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - hz * d / 2 - t2, maxZ: cz - hz * d / 2 + t2, h: H });
    boxes.push({ minX: cx - w / 2 - t2, maxX: cx - w / 2 + t2, minZ: cz - d / 2, maxZ: cz + d / 2, h: H });
    boxes.push({ minX: cx + w / 2 - t2, maxX: cx + w / 2 + t2, minZ: cz - d / 2, maxZ: cz + d / 2, h: H });
    const fz = cz + hz * d / 2;
    boxes.push({ minX: cx - w / 2, maxX: cx - doorW / 2, minZ: fz - t2, maxZ: fz + t2, h: H });
    boxes.push({ minX: cx + doorW / 2, maxX: cx + w / 2, minZ: fz - t2, maxZ: fz + t2, h: H });
    if (flip < 0) g.rotation.y = Math.PI;
    // loot spots: inside + porch
    const inZ = cz - hz * 0.5;
    lootSpots.push({ x: cx + rand(-1.6, 1.6), y: gy + 0.35, z: inZ + rand(-1.4, 1.4), town: true, taken: false });
    lootSpots.push({ x: cx + rand(-1.6, 1.6), y: gy + 0.35, z: inZ + rand(-1.4, 1.4), town: true, taken: false });
    lootSpots.push({ x: cx + rand(-4.5, 4.5), y: 0, z: fz + hz * rand(2.5, 4.5), town: true, taken: false });
    const lp = lootSpots[lootSpots.length - 1]; lp.y = getHeight(lp.x, lp.z) + 0.35;
    // occasional chest on porch
    if (Math.random() < 0.55) {
      const chx = cx + (Math.random() < 0.5 ? -w / 2 - 1.4 : w / 2 + 1.4);
      const chz = fz + hz * 1.2;
      chestSpots.push({ x: chx, y: getHeight(chx, chz) + 0.35, z: chz, opened: false });
    }
    return g;
  }

  const houseOffsets: Array<[number, number, boolean]> = [
    [-14, -12, false], [13, -13, true], [-15, 12, true], [14, 11, false], [0, -22, false], [-1, 22, true],
  ];
  TOWN_CENTERS.forEach((t, ti) => {
    if (t.name === 'Loot Lake') return;
    houseOffsets.forEach((o, i) => {
      if (ti === 3 && i > 3) return; // smaller 4th town
      addHouse(t.x + o[0] as number, t.z + o[1] as number, o[2] as boolean, ti * 2 + i);
    });
    // plaza loot
    for (let i = 0; i < 4; i++) {
      const x = t.x + rand(-8, 8), z = t.z + rand(-8, 8);
      lootSpots.push({ x, y: getHeight(x, z) + 0.35, z, town: true, taken: false });
    }
    // lamp posts
    for (let i = 0; i < 3; i++) {
      const x = t.x + rand(-18, 18), z = t.z + rand(-18, 18);
      const y = getHeight(x, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.4, 6), new THREE.MeshLambertMaterial({ color: 0x37474f }));
      pole.position.set(x, y + 2.2, z); pole.castShadow = true; scene.add(pole);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8),
        new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffdf6b, emissiveIntensity: 0.9 }));
      lamp.position.set(x, y + 4.6, z); scene.add(lamp);
      colliders.push({ x, z, r: 0.35 });
    }
  });

  // scattered wild loot
  for (let i = 0; i < 46; i++) {
    const x = rand(-180, 180), z = rand(-180, 180);
    const h = getHeight(x, z);
    if (h < 1.3) continue;
    lootSpots.push({ x, y: h + 0.35, z, town: false, taken: false });
  }
  // wild chests
  for (let i = 0; i < 7; i++) {
    const x = rand(-160, 160), z = rand(-160, 160);
    const h = getHeight(x, z);
    if (h < 1.5 || inTown(x, z)) continue;
    chestSpots.push({ x, y: h + 0.35, z, opened: false });
  }

  // ---------- LOOKOUT TOWER (center hill) ----------
  {
    const cx = 8, cz = -8;
    const gy = getHeight(cx, cz);
    const wood = new THREE.MeshLambertMaterial({ color: 0x8d6e4a });
    const plat = new THREE.MeshLambertMaterial({ color: 0xa9805a });
    for (const [lx, lz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.55, 9, 0.55), wood);
      leg.position.set(cx + lx, gy + 4.5, cz + lz); leg.castShadow = true; scene.add(leg);
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.5, 6.6), plat);
    deck.position.set(cx, gy + 9.2, cz); deck.castShadow = true; scene.add(deck);
    const railM = new THREE.MeshLambertMaterial({ color: 0x6d4c2f });
    for (const [rx, rz, sx, sz] of [[0, -3.1, 6.6, 0.25], [0, 3.1, 6.6, 0.25], [-3.1, 0, 0.25, 6.6], [3.1, 0, 0.25, 6.6]]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(sx as number, 1.0, sz as number), railM);
      rail.position.set(cx + (rx as number), gy + 10, cz + (rz as number)); scene.add(rail);
    }
    const roofT = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 4), new THREE.MeshLambertMaterial({ color: 0xd94f3d }));
    roofT.position.set(cx, gy + 12.2, cz); roofT.rotation.y = Math.PI / 4; roofT.castShadow = true; scene.add(roofT);
    for (const [lx, lz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) colliders.push({ x: cx + lx, z: cz + lz, r: 0.6 });
    for (let i = 0; i < 3; i++) lootSpots.push({ x: cx + rand(-10, 10), y: 0, z: cz + rand(-10, 10), town: true, taken: false });
    lootSpots.slice(-3).forEach(s => s.y = getHeight(s.x, s.z) + 0.35);
    chestSpots.push({ x: cx + 4.5, y: getHeight(cx + 4.5, cz + 2) + 0.35, z: cz + 2, opened: false });
  }

  // ---------- CARS ----------
  const carColors = [0xe53935, 0x1e88e5, 0xfdd835, 0x8e24aa, 0x00acc1, 0xfb8c00];
  for (let i = 0; i < 9; i++) {
    const t = pick(TOWN_CENTERS);
    const x = t.x + rand(-24, 24), z = t.z + rand(-24, 24);
    const y = getHeight(x, z);
    if (y < 1) continue;
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.8, 1.8), new THREE.MeshLambertMaterial({ color: pick(carColors) }));
    body.position.y = 0.75; body.castShadow = true; g.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.7, 1.6), new THREE.MeshLambertMaterial({ color: 0xbfe9ff }));
    cab.position.set(-0.2, 1.45, 0); cab.castShadow = true; g.add(cab);
    const wg = new THREE.CylinderGeometry(0.42, 0.42, 0.35, 10);
    const wm = new THREE.MeshLambertMaterial({ color: 0x263238 });
    for (const [wx, wz] of [[-1.2, 0.95], [1.2, 0.95], [-1.2, -0.95], [1.2, -0.95]]) {
      const wh = new THREE.Mesh(wg, wm);
      wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.42, wz); g.add(wh);
    }
    g.position.set(x, y, z);
    g.rotation.y = Math.random() * Math.PI;
    scene.add(g);
    colliders.push({ x, z, r: 1.9 });
  }

  // ---------- CHEST MESHES ----------
  const chestBase = new THREE.BoxGeometry(1.15, 0.6, 0.75);
  const chestLidG = new THREE.BoxGeometry(1.15, 0.28, 0.75);
  const chestMat = new THREE.MeshLambertMaterial({ color: 0x8d6e2f });
  const chestTrim = new THREE.MeshLambertMaterial({ color: 0xffd54f, emissive: 0xa67c00, emissiveIntensity: 0.5 });
  chestSpots.forEach(c => {
    const g = new THREE.Group();
    const base = new THREE.Mesh(chestBase, chestMat);
    base.position.y = 0.3; base.castShadow = true; g.add(base);
    const lid = new THREE.Mesh(chestLidG, chestTrim);
    lid.position.y = 0.72; lid.castShadow = true; g.add(lid);
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 2.6, 10, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
    glow.position.y = 1.5; g.add(glow);
    g.position.set(c.x, c.y - 0.3, c.z);
    g.rotation.y = Math.random() * Math.PI * 2;
    scene.add(g);
    c.mesh = g; c.lid = lid; c.glow = glow;
  });

  // ---------- UPDATE ----------
  const update = (dt: number, t: number) => {
    water.position.y = Math.sin(t * 0.7) * 0.08;
    waterMat.color.setHSL(0.54, 0.75, 0.5 + Math.sin(t * 0.4) * 0.02);
    for (const c of clouds) {
      c.position.x += dt * 1.1;
      if (c.position.x > 380) c.position.x = -380;
    }
    for (const c of chestSpots) {
      if (!c.opened && c.glow) {
        c.glow.rotation.y += dt * 0.8;
        (c.glow.material as THREE.MeshBasicMaterial).opacity = 0.22 + Math.sin(t * 2.4 + c.x) * 0.08;
      }
    }
  };

  return { colliders, boxes, lootSpots, chestSpots, update };
}

import * as THREE from "three";
import {
  FUNICULAR,
  GOLDEN_BRIDGE,
  GROUND_Y,
  HILL,
  LIGHTHOUSE,
  RUSSKY_BRIDGE,
  STATION,
  SUB,
  WATER_Y,
  hillHeight,
} from "./layout";
import {
  PALETTE,
  beamBetween,
  mergedMesh,
  mulberry32,
  between,
} from "./helpers";

export type LandmarkParts = {
  group: THREE.Group;
  update: (time: number, night: number) => void;
  dispose?: () => void;
};

type BridgeCar = { mesh: THREE.Mesh; x: number; dir: number; speed: number };

function taperedLeg(
  a: THREE.Vector3,
  b: THREE.Vector3,
  rBottom: number,
  rTop: number,
  material: THREE.Material
) {
  const dir = b.clone().sub(a);
  const length = dir.length();
  const geo = new THREE.CylinderGeometry(rTop, rBottom, length, 5, 1);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildBridge(
  a: [number, number],
  b: [number, number],
  deckY: number,
  pylonY: number,
  width: number,
  opts: { fans: number; twinTop: boolean; deckCars: number }
) {
  const group = new THREE.Group();
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  group.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2);
  group.rotation.y = Math.atan2(-dz, dx);

  const concrete = new THREE.MeshStandardMaterial({
    color: 0xe4dbc7,
    roughness: 0.66,
    metalness: 0.03,
  });
  const pylonMat = new THREE.MeshStandardMaterial({
    color: 0xece3cf,
    roughness: 0.55,
    metalness: 0.04,
  });
  const asphalt = new THREE.MeshStandardMaterial({
    color: 0x4e5b59,
    roughness: 0.9,
  });
  const cableMat = new THREE.MeshStandardMaterial({
    color: PALETTE.cable,
    roughness: 0.4,
    metalness: 0.4,
  });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0x8a8575 });
  const redLight = new THREE.MeshBasicMaterial({ color: 0xa85843 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, width), concrete);
  deck.position.y = deckY;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  const road = new THREE.Mesh(new THREE.BoxGeometry(len - 0.15, 0.022, width * 0.66), asphalt);
  road.position.y = deckY + 0.095;
  group.add(road);

  for (const side of [-1, 1]) {
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.09, width * 0.1),
      pylonMat
    );
    parapet.position.set(0, deckY + 0.15, side * (width / 2 - width * 0.05));
    parapet.castShadow = true;
    group.add(parapet);
  }

  const pylonXs = [-len * 0.235, len * 0.235];
  const cableMeshes: THREE.Mesh[] = [];
  const lampMeshes: THREE.Mesh[] = [];

  pylonXs.forEach((px, pi) => {
    const baseY = 0.12;
    for (const side of [-1, 1]) {
      const base = new THREE.Vector3(px, baseY, side * (width * 0.62 + 0.5));
      const top = new THREE.Vector3(px, pylonY, opts.twinTop ? side * 0.18 : 0);
      const leg = taperedLeg(base, top, 0.28, 0.13, pylonMat);
      group.add(leg);
    }
    for (const h of opts.twinTop ? [0.52, 0.78] : [0.42]) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.16, width * 0.7 + 0.4),
        pylonMat
      );
      bar.position.set(px, deckY + (pylonY - deckY) * h, 0);
      bar.castShadow = true;
      group.add(bar);
    }
    // solid pier below the deck
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, deckY * 0.8, width + 0.5),
      concrete
    );
    pier.position.set(px, deckY * 0.44, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);

    const topY = pylonY - (opts.twinTop ? 0.3 : 0.4);
    const anchorTop = new THREE.Vector3(px, topY, 0);
    for (let i = 0; i < opts.fans; i++) {
      const slot = i / (opts.fans - 1);
      for (const dirSign of [-1, 1]) {
        const x = px + dirSign * (len * 0.05 + slot * len * 0.42);
        if (Math.abs(x) > len / 2 - 0.15) continue;
        for (const zSign of [-1, 1]) {
          const anchor = new THREE.Vector3(x, deckY + 0.1, zSign * width * 0.44);
          cableMeshes.push(beamBetween(anchorTop, anchor, 0.014, 3));
        }
      }
    }
    if (pi === 1) {
      const warning = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), redLight);
      warning.position.set(px, pylonY + 0.1, 0);
      group.add(warning);
    }
  });

  for (let x = -len / 2 + 0.55; x < len / 2 - 0.4; x += 0.82) {
    for (const side of [-1, 1]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.034, 6, 5), lampMat);
      lamp.position.set(x, deckY + 0.22, side * (width * 0.44));
      lampMeshes.push(lamp);
    }
  }

  const cables = mergedMesh(cableMeshes, cableMat, false, false);
  if (cables) group.add(cables);
  const lamps = mergedMesh(lampMeshes, lampMat, false, false);
  if (lamps) group.add(lamps);

  const cars: BridgeCar[] = [];
  for (let i = 0; i < opts.deckCars; i++) {
    const paint = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0xc7a26a : 0xe3dbc8,
      roughness: 0.5,
    });
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.13), paint);
    car.position.set(-len / 2 + i * 1.4, deckY + 0.16, (i % 2 === 0 ? 1 : -1) * 0.26);
    car.castShadow = true;
    group.add(car);
    cars.push({
      mesh: car,
      x: car.position.x,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 0.35 + i * 0.13,
    });
  }

  return { group, cableMat, lampMat, redLight, cars, length: len };
}

function clockTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f2ead8";
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4c5148";
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 47, 64 + Math.sin(a) * 47);
    ctx.lineTo(64 + Math.cos(a) * 53, 64 + Math.sin(a) * 53);
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(64, 28);
  ctx.moveTo(64, 64);
  ctx.lineTo(86, 78);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildStation() {
  const group = new THREE.Group();
  group.position.set(STATION.x, GROUND_Y, STATION.z);

  const cream = new THREE.MeshStandardMaterial({ color: 0xf0e5cd, roughness: 0.82 });
  const creamLight = new THREE.MeshStandardMaterial({ color: 0xf6efdd, roughness: 0.8 });
  const green = new THREE.MeshStandardMaterial({ color: 0x486a5c, roughness: 0.65 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x394640, roughness: 0.7 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xcfc3aa, roughness: 0.9 });
  const windowMat = new THREE.MeshBasicMaterial({ color: 0xf7d39a });

  const platform = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.14, 2.9), stone);
  platform.position.set(0.6, 0.06, -2.3);
  platform.receiveShadow = true;
  group.add(platform);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.28, 1.9), stone);
  plinth.position.set(0, 0.14, 0.2);
  plinth.castShadow = true;
  group.add(plinth);

  const main = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.36, 1.5), cream);
  main.position.set(0, 0.9, 0.2);
  main.castShadow = true;
  main.receiveShadow = true;
  group.add(main);

  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.94, 1.3), creamLight);
    wing.position.set(side * 1.86, 0.68, 0.28);
    wing.castShadow = true;
    wing.receiveShadow = true;
    group.add(wing);
    const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(1, 0.4, 4), green);
    wingRoof.rotation.y = Math.PI / 4;
    wingRoof.scale.set(0.72, 1, 1.05);
    wingRoof.position.set(side * 1.86, 1.34, 0.28);
    wingRoof.castShadow = true;
    group.add(wingRoof);
  }

  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.7, 4), green);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.62);
  roof.position.set(0, 1.95, 0.2);
  roof.castShadow = true;
  group.add(roof);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.56, 0.66), creamLight);
  tower.position.set(0, 2.28, 0.25);
  tower.castShadow = true;
  group.add(tower);

  const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.86, 4), green);
  towerRoof.rotation.y = Math.PI / 4;
  towerRoof.position.set(0, 3.45, 0.25);
  towerRoof.castShadow = true;
  group.add(towerRoof);

  const finial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.4, 5),
    dark
  );
  finial.position.set(0, 4.05, 0.25);
  group.add(finial);

  const clock = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.46),
    new THREE.MeshBasicMaterial({ map: clockTexture(), transparent: true })
  );
  clock.position.set(0, 2.62, 0.61);
  group.add(clock);

  // façade: north-facing entrance + window ribbons
  const entrance = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.06), dark);
  entrance.position.set(0, 0.62, -0.58);
  group.add(entrance);
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 12, 1, false, 0, Math.PI), dark);
  arch.rotation.set(0, 0, 0);
  arch.rotation.x = Math.PI / 2;
  arch.rotation.z = Math.PI;
  arch.position.set(0, 0.98, -0.585);
  group.add(arch);

  for (const x of [-1.06, -0.52, 0.52, 1.06]) {
    const lit = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.5), windowMat);
    lit.position.set(x, 0.9, -0.552);
    lit.rotation.y = Math.PI;
    group.add(lit);
  }
  for (const side of [-1, 1]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 1.3), green);
    band.position.set(side * 2.27, 0.78, 0.28);
    group.add(band);
  }

  // platform canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.08, 1.18), green);
  canopy.position.set(0.8, 1.1, -2.35);
  canopy.rotation.z = -0.03;
  canopy.castShadow = true;
  group.add(canopy);
  const canopyPosts: THREE.Mesh[] = [];
  for (const x of [-1.2, 0.3, 1.8, 3.0]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.95, 6), dark);
    post.position.set(x, 0.62, -2.3);
    post.castShadow = true;
    canopyPosts.push(post);
  }
  canopyPosts.forEach((p) => group.add(p));

  // 9288 milestone
  const mile = new THREE.Group();
  mile.position.set(3.2, 0, 1.6);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.28, 8), stone);
  base.position.y = 0.18;
  base.castShadow = true;
  mile.add(base);
  const column = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.4, 0.16), creamLight);
  column.position.y = 1.0;
  column.castShadow = true;
  mile.add(column);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 8), green);
  top.position.y = 1.74;
  mile.add(top);
  const eagle = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 4), dark);
  eagle.position.y = 1.94;
  mile.add(eagle);
  const digits = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.17),
    new THREE.MeshBasicMaterial({ color: 0x4a4b40 })
  );
  digits.position.set(0, 1.14, 0.085);
  mile.add(digits);
  group.add(mile);

  // little travelers on the platform
  const coatColors = [0x9f5949, 0x3f5662, 0xc7a66c, 0x61705d];
  const people: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.075, 0.2, 6),
      new THREE.MeshStandardMaterial({ color: coatColors[i], roughness: 0.9 })
    );
    body.position.y = 0.12;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 6, 5),
      new THREE.MeshStandardMaterial({ color: 0xd8b898, roughness: 0.9 })
    );
    head.position.y = 0.26;
    p.add(body, head);
    p.position.set(-0.2 + i * 0.62, 0.13, -2.5 + (i % 2) * 0.36);
    group.add(p);
    people.push(p);
  }

  return { group, windowMat };
}

function buildEaglesNest() {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({
    color: 0x8e9290,
    roughness: 0.45,
    metalness: 0.5,
  });
  const cream = new THREE.MeshStandardMaterial({ color: 0xeee4cc, roughness: 0.8 });
  const green = new THREE.MeshStandardMaterial({ color: 0x496b5d, roughness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3f4a44, roughness: 0.7 });
  const cabinWindowMat = new THREE.MeshBasicMaterial({ color: 0xf6d092 });

  const topY = GROUND_Y + HILL.height;
  // radio / television tower
  const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 0.32, 8), cream);
  towerBase.position.set(HILL.x, topY + 0.12, HILL.z);
  group.add(towerBase);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.09, 3.2, 6), metal);
  mast.position.set(HILL.x, topY + 1.85, HILL.z);
  mast.castShadow = true;
  group.add(mast);
  for (const h of [1.3, 2.3, 3.1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 - h * 0.05, 0.014, 4, 12), metal);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(HILL.x, topY + h, HILL.z);
    group.add(ring);
  }
  for (const [w, h] of [
    [1.1, 2.1],
    [0.8, 2.8],
  ]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(w, 0.035, 0.035), metal);
    arm.position.set(HILL.x, topY + h, HILL.z);
    group.add(arm);
  }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), cabinWindowMat);
  beacon.position.set(HILL.x, topY + 3.55, HILL.z);
  group.add(beacon);

  // viewing deck on the bay side
  const deckX = -7.7;
  const deckZ = 0.2;
  const deckY = GROUND_Y + hillHeight(deckX, deckZ);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 0.12, 20), cream);
  deck.position.set(deckX, deckY + 0.08, deckZ);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.018, 4, 24), metal);
  rail.rotation.x = Math.PI / 2;
  rail.position.set(deckX, deckY + 0.5, deckZ);
  group.add(rail);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 4), metal);
    post.position.set(deckX + Math.cos(a) * 0.9, deckY + 0.31, deckZ + Math.sin(a) * 0.9);
    group.add(post);
  }

  // funicular track
  const lowY = GROUND_Y + hillHeight(FUNICULAR.low.x, FUNICULAR.low.z);
  const highY = GROUND_Y + hillHeight(FUNICULAR.high.x, FUNICULAR.high.z);
  const low = new THREE.Vector3(FUNICULAR.low.x, lowY + 0.12, FUNICULAR.low.z);
  const high = new THREE.Vector3(FUNICULAR.high.x, highY + 0.12, FUNICULAR.high.z);
  const dir = high.clone().sub(low);
  const length = dir.length();
  const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize();

  const trackGroup = new THREE.Group();
  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.12, length + 0.5),
    new THREE.MeshStandardMaterial({ color: 0xb9ab8d, roughness: 0.9 })
  );
  bed.position.copy(low).add(high).multiplyScalar(0.5);
  bed.lookAt(high);
  bed.castShadow = true;
  bed.receiveShadow = true;
  trackGroup.add(bed);

  const railMat = new THREE.MeshStandardMaterial({
    color: 0x545b55,
    roughness: 0.45,
    metalness: 0.6,
  });
  for (const s of [-0.22, 0.22]) {
    const p1 = low.clone().add(side.clone().multiplyScalar(s));
    const p2 = high.clone().add(side.clone().multiplyScalar(s));
    const r = beamBetween(p1, p2, 0.028, 4);
    (r.material as THREE.Material) = railMat;
    trackGroup.add(r);
  }
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const p = low.clone().lerp(high, t);
    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.028, 0.12), dark);
    sleeper.position.copy(p);
    sleeper.lookAt(high);
    trackGroup.add(sleeper);
  }

  // stairway to the summit
  const stairStart = low.clone().add(side.clone().multiplyScalar(0.78));
  const stairEnd = high.clone().add(side.clone().multiplyScalar(0.78));
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const p = stairStart.clone().lerp(stairEnd, t);
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.22), cream);
    step.position.set(p.x, p.y - 0.02, p.z);
    step.lookAt(stairEnd);
    step.receiveShadow = true;
    trackGroup.add(step);
  }

  const lowStation = new THREE.Group();
  const lowBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.5, 0.6), cream);
  lowBody.position.y = 0.25;
  lowBody.castShadow = true;
  const lowRoof = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.09, 0.75), green);
  lowRoof.position.y = 0.55;
  lowStation.add(lowBody, lowRoof);
  lowStation.position.set(low.x, low.y, low.z);
  lowStation.lookAt(new THREE.Vector3(high.x, low.y, high.z));
  trackGroup.add(lowStation);

  const highStation = lowStation.clone();
  highStation.position.set(high.x, high.y, high.z);
  highStation.lookAt(new THREE.Vector3(low.x, high.y, low.z));
  trackGroup.add(highStation);

  // the two funicular cars
  const cars: THREE.Group[] = [];
  const carColors = [0xb65445, 0x41677b];
  for (let i = 0; i < 2; i++) {
    const car = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.5), new THREE.MeshStandardMaterial({
      color: carColors[i],
      roughness: 0.55,
    }));
    body.position.y = 0.21;
    body.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.54), cream);
    roof.position.y = 0.39;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.13), cabinWindowMat);
    glow.position.set(0, 0.24, 0.256);
    car.add(body, roof, glow);
    const t = i * 0.5;
    car.position.copy(low).lerp(high, t);
    car.lookAt(i === 0 ? high : low);
    car.userData.t = t;
    trackGroup.add(car);
    cars.push(car);
  }
  // cable
  trackGroup.add(beamBetween(low.clone().add(new THREE.Vector3(0, 0.5, 0)), high.clone().add(new THREE.Vector3(0, 0.5, 0)), 0.01, 3));

  group.add(trackGroup);

  // trees and benches punctuation around the viewpoint
  for (let i = 0; i < 5; i++) {
    const a = i * 1.4;
    const bx = deckX + Math.cos(a) * 1.8;
    const bz = deckZ + Math.sin(a) * 1.5;
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.12), dark);
    bench.position.set(bx, GROUND_Y + hillHeight(bx, bz) + 0.12, bz);
    bench.rotation.y = -a;
    group.add(bench);
  }

  return { group, cars, low, high, beaconMat: cabinWindowMat };
}

function buildLighthouse() {
  const group = new THREE.Group();
  group.position.set(LIGHTHOUSE.x, 0, LIGHTHOUSE.z);
  const stone = new THREE.MeshStandardMaterial({ color: 0xbdb09a, roughness: 0.94 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf5efdf, roughness: 0.7 });
  const red = new THREE.MeshStandardMaterial({ color: 0xa94f3d, roughness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x39433f, roughness: 0.6 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x6c7671, roughness: 0.4, metalness: 0.5 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffdc9a });
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffdda0,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const baseY = 0.46;
  const island = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.32, 0.42, 8), stone);
  island.position.y = baseY + 0.2;
  island.castShadow = true;
  island.receiveShadow = true;
  group.add(island);

  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.72, 0.24, 12), stone);
  gallery.position.y = baseY + 0.5;
  gallery.castShadow = true;
  group.add(gallery);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 2.15, 16), white);
  tower.position.y = baseY + 1.68;
  tower.castShadow = true;
  group.add(tower);

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.4, 0.18, 16), red);
  band.position.y = baseY + 2.35;
  group.add(band);

  const galleryDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.08, 14), white);
  galleryDeck.position.y = baseY + 2.78;
  group.add(galleryDeck);
  const railing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.014, 4, 20), metal);
  railing.rotation.x = Math.PI / 2;
  railing.position.y = baseY + 3.02;
  group.add(railing);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.26, 4), metal);
    post.position.set(Math.cos(a) * 0.5, baseY + 2.92, Math.sin(a) * 0.5);
    group.add(post);
  }

  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.42, 12), dark);
  lantern.position.y = baseY + 3.05;
  group.add(lantern);
  const glowGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.255, 0.28, 0.26, 12),
    beaconMat
  );
  glowGlass.position.y = baseY + 3.06;
  group.add(glowGlass);
  const dome = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.4, 14), red);
  dome.position.y = baseY + 3.45;
  dome.castShadow = true;
  group.add(dome);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), dark);
  finial.position.y = baseY + 3.68;
  group.add(finial);

  // lamp room door + tiny windows
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.32), dark);
  door.position.set(0, baseY + 0.78, 0.405);
  door.rotation.x = 0;
  group.add(door);
  for (const y of [1.55, 2.0]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.16), beaconMat);
    w.position.set(0.03, baseY + y, 0.37);
    group.add(w);
  }

  const beamGroup = new THREE.Group();
  beamGroup.position.y = baseY + 3.12;
  const beamGeo = new THREE.ConeGeometry(1.3, 6.4, 20, 1, true);
  const beamA = new THREE.Mesh(beamGeo, beamMat);
  beamA.rotation.z = -Math.PI / 2;
  beamA.position.x = -3.2;
  const beamB = new THREE.Mesh(beamGeo, beamMat);
  beamB.rotation.z = Math.PI / 2;
  beamB.position.x = 3.2;
  beamGroup.add(beamA, beamB);
  group.add(beamGroup);

  // rocks along the spit
  const rng = mulberry32(441);
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rocks = new THREE.InstancedMesh(
    rockGeo,
    new THREE.MeshStandardMaterial({ color: 0x8d8574, roughness: 0.98, flatShading: true }),
    64
  );
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 64; i++) {
    const t = rng();
    const spread = 1.1 + t * 4.8;
    const x = -0.5 + Math.sin(t * 8.2) * 2.4 - spread * 0.3;
    const z = 1.7 - t * 4.7 + Math.cos(t * 5.4) * 0.9;
    dummy.position.set(x + between(rng, -0.8, 0.8), 0.28 + rng() * 0.12, z + between(rng, -0.55, 0.55));
    dummy.rotation.set(rng(), rng() * Math.PI, rng());
    const s = between(rng, 0.12, 0.4);
    dummy.scale.set(s * 1.5, s * 0.7, s * 1.2);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  group.add(rocks);

  // two visitors
  const visitorColors = [0x405b66, 0xb8654c];
  for (let i = 0; i < 2; i++) {
    const p = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.062, 0.22, 6),
      new THREE.MeshStandardMaterial({ color: visitorColors[i], roughness: 0.9 })
    );
    body.position.y = 0.15;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 6, 5),
      new THREE.MeshStandardMaterial({ color: 0xd7b999, roughness: 0.9 })
    );
    head.position.y = 0.3;
    p.add(body, head);
    p.position.set(0.9 + i * 0.24, 0.42, 1.0 - i * 0.18);
    group.add(p);
  }

  return { group, beamMat, beamGroup, beaconMat };
}

function buildSubmarine() {
  const group = new THREE.Group();
  group.position.set(SUB.x, WATER_Y, SUB.z);
  group.scale.setScalar(0.64);
  group.position.y = WATER_Y + 0.16;
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x5e4a42, roughness: 0.55, metalness: 0.18 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x44514d, roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x303a37, roughness: 0.5, metalness: 0.3 });
  const white = new THREE.MeshStandardMaterial({ color: 0xe7ddc7, roughness: 0.7 });

  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.7, 6, 14), hullMat);
  hull.rotation.z = Math.PI / 2;
  hull.rotation.y = Math.PI / 2;
  hull.position.y = 0.38;
  hull.castShadow = true;
  group.add(hull);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 1.9), deckMat);
  deck.position.y = 0.66;
  deck.castShadow = true;
  group.add(deck);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.5), hullMat);
  tower.position.set(0, 0.9, 0.1);
  tower.castShadow = true;
  group.add(tower);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.32), dark);
  bridge.position.set(0, 1.14, 0.08);
  group.add(bridge);
  const periscope = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.55, 5), dark);
  periscope.position.set(0.1, 1.4, 0.06);
  group.add(periscope);
  const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.038, 0.55, 6), dark);
  gun.rotation.x = Math.PI / 2;
  gun.rotation.z = 0;
  gun.position.set(0, 0.78, -0.6);
  group.add(gun);
  const number = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.12), white);
  number.position.set(0.37, 0.92, 0.06);
  number.rotation.y = Math.PI / 2;
  group.add(number);

  // mooring pier
  const pier = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.18, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x8d7c64, roughness: 0.9 })
  );
  pier.position.set(-0.95, 0.3, -0.1);
  pier.castShadow = true;
  pier.receiveShadow = true;
  group.add(pier);
  for (let i = 0; i < 4; i++) {
    const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.6, 5), dark);
    pile.position.set(-0.6 - (i % 2) * 0.7, 0.05, -1 + i * 0.62);
    group.add(pile);
  }
  return group;
}

function buildSeagulls() {
  const group = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({
    color: 0xf4efe0,
    transparent: true,
    opacity: 0.82,
  });
  const gulls: THREE.Line[] = [];
  const rng = mulberry32(720);
  for (let i = 0; i < 6; i++) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [-0.16, 0.02, 0, 0, 0, 0, 0, 0, 0, 0.16, 0.03, 0],
        3
      )
    );
    const gull = new THREE.Line(geo, mat);
    gull.userData.phase = rng() * Math.PI * 2;
    gull.userData.radius = between(rng, 6.5, 13);
    gull.userData.height = between(rng, 7.5, 12);
    gull.userData.speed = between(rng, 0.055, 0.11) * (rng() > 0.5 ? 1 : -1);
    gull.scale.setScalar(between(rng, 0.8, 1.5));
    group.add(gull);
    gulls.push(gull);
  }
  return { group, gulls };
}

export function buildLandmarks(): LandmarkParts {
  const group = new THREE.Group();
  group.name = "landmarks";

  const golden = buildBridge(
    GOLDEN_BRIDGE.a,
    GOLDEN_BRIDGE.b,
    GOLDEN_BRIDGE.deckY,
    GOLDEN_BRIDGE.pylonY,
    GOLDEN_BRIDGE.deckWidth,
    { fans: 10, twinTop: false, deckCars: 2 }
  );
  group.add(golden.group);

  const russky = buildBridge(
    RUSSKY_BRIDGE.a,
    RUSSKY_BRIDGE.b,
    RUSSKY_BRIDGE.deckY,
    RUSSKY_BRIDGE.pylonY,
    RUSSKY_BRIDGE.deckWidth,
    { fans: 11, twinTop: true, deckCars: 2 }
  );
  group.add(russky.group);

  const station = buildStation();
  group.add(station.group);

  const nest = buildEaglesNest();
  group.add(nest.group);

  const lighthouse = buildLighthouse();
  group.add(lighthouse.group);

  const sub = buildSubmarine();
  group.add(sub);

  const gulls = buildSeagulls();
  group.add(gulls.group);

  // waterfront pier near the station
  const wood = new THREE.MeshStandardMaterial({ color: 0x8f7b60, roughness: 0.92 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x594a3b, roughness: 0.9 });
  const pier = new THREE.Group();
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 1.0), wood);
  pierDeck.position.set(0.8, GROUND_Y + 0.02, 0);
  pierDeck.castShadow = true;
  pierDeck.receiveShadow = true;
  pier.add(pierDeck);
  for (let i = 0; i < 4; i++) {
    const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.8, 5), darkWood);
    pile.position.set(-0.5 + i * 0.88, GROUND_Y - 0.34, 0.32);
    pier.add(pile);
    const pile2 = pile.clone();
    pile2.position.z = -0.32;
    pier.add(pile2);
  }
  pier.position.set(-2.4, -0.2, 1.9);
  pier.rotation.y = -0.12;
  pier.scale.setScalar(0.72);
  group.add(pier);

  const pierLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0x827c68 })
  );
  pierLamp.position.set(0.2, 1.06, 0.2);
  pier.add(pierLamp);

  // island pavilion / APEC-scale volumes (abstract)
  const pale = new THREE.MeshStandardMaterial({ color: 0xe9e0cc, roughness: 0.78 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x5e7b7b, roughness: 0.3, metalness: 0.35 });
  const campus = new THREE.Group();
  const campusBody = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.46, 0.9), pale);
  campusBody.position.y = 0.25;
  campusBody.castShadow = true;
  campus.add(campusBody);
  const campusGlass = new THREE.Mesh(new THREE.BoxGeometry(2.31, 0.2, 0.7), glass);
  campusGlass.position.y = 0.3;
  campus.add(campusGlass);
  const campusRoof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 1.05), pale);
  campusRoof.position.y = 0.53;
  campus.add(campusRoof);
  campus.position.set(16.4, GROUND_Y, 15.8);
  campus.rotation.y = -0.35;
  group.add(campus);

  const bollardMat = new THREE.MeshStandardMaterial({ color: 0x6b6354, roughness: 0.8 });
  for (const [x, z] of [
    [-3.4, 4.3],
    [-1.2, 2.2],
    [5.2, 5.6],
    [9.2, 4.9],
  ] as [number, number][]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.2, 6), bollardMat);
    bollard.position.set(x, GROUND_Y + 0.1, z);
    group.add(bollard);
  }

  function update(time: number, night: number) {
    for (const bridge of [golden, russky]) {
      bridge.lampMat.color
        .copy(new THREE.Color(0x8a8575))
        .lerp(new THREE.Color(0xffcf89), night);
      bridge.cableMat.color
        .copy(new THREE.Color(PALETTE.cable))
        .lerp(new THREE.Color(0xffe6b6), night * 0.7);
      bridge.redLight.color
        .copy(new THREE.Color(0xa85843))
        .lerp(new THREE.Color(0xff6b4a), night);
      bridge.cars.forEach((car) => {
        car.x += car.dir * car.speed * 0.016;
        if (car.x > bridge.length / 2 - 0.3) {
          car.x = -bridge.length / 2 + 0.3;
        }
        if (car.x < -bridge.length / 2 + 0.3) {
          car.x = bridge.length / 2 - 0.3;
        }
        car.mesh.position.x = car.x;
      });
      bridge.group.rotation.z = Math.sin(time * 0.25) * 0.0006;
    }

    station.windowMat.color
      .copy(new THREE.Color(0xf0dfbd))
      .lerp(new THREE.Color(0xffcf84), Math.max(0.2, night));
    nest.beaconMat.color
      .copy(new THREE.Color(0xe9dcc0))
      .lerp(new THREE.Color(0xff7d55), night);

    // funicular ping-pong
    const phase = (Math.sin(time * 0.32) + 1) / 2;
    nest.cars.forEach((car, i) => {
      const t = i === 0 ? phase : 1 - phase;
      car.position.copy(nest.low).lerp(nest.high, t);
      car.lookAt(i === 0 ? nest.high : nest.low);
    });

    lighthouse.beamMat.opacity = night * 0.23;
    lighthouse.beamGroup.rotation.y = time * 0.55;
    lighthouse.beaconMat.color
      .copy(new THREE.Color(0xf6e6c2))
      .lerp(new THREE.Color(0xffc46a), night);

    gulls.gulls.forEach((gull) => {
      const phase = time * gull.userData.speed + gull.userData.phase;
      const radius = gull.userData.radius as number;
      gull.position.set(
        Math.cos(phase) * radius - 2,
        (gull.userData.height as number) + Math.sin(time * 0.6 + phase) * 0.6,
        Math.sin(phase) * radius * 0.66 + 2
      );
      gull.rotation.y = -phase;
      gull.rotation.z = Math.sin(time * 3 + phase) * 0.08;
    });
  }

  return { group, update };
}

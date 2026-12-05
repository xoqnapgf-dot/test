import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  BASE_CENTER,
  BASE_SIZE,
  EAST_LAND,
  GROUND_Y,
  HILL,
  ISLAND_HILL,
  LIGHTHOUSE,
  RUSSKY_LAND,
  STATION,
  SUB,
  WATER_Y,
  WEST_LAND,
  hillHeight,
  islandHeight,
} from "./layout";
import {
  PALETTE,
  type Vec2,
  between,
  canopyTexture,
  compassTexture,
  inPolygon,
  mulberry32,
  pick,
  plaqueTexture,
  polygonShape,
  ribbonGeometry,
} from "./helpers";

export type Car = {
  group: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
};

export type Boat = {
  group: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
  bob: number;
};

export type CityParts = {
  group: THREE.Group;
  buildings: number;
  trees: number;
  windowMat: THREE.MeshBasicMaterial;
  lampMat: THREE.MeshBasicMaterial;
  glowMats: THREE.Material[];
  waterMat: THREE.ShaderMaterial;
  water: THREE.Mesh;
  update: (time: number, night: number) => void;
};

function makeShadowTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
  g.addColorStop(0, "rgba(44,36,28,0.5)");
  g.addColorStop(0.55, "rgba(44,36,28,0.24)");
  g.addColorStop(1, "rgba(44,36,28,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,228,168,1)");
  g.addColorStop(0.24, "rgba(255,204,124,0.6)");
  g.addColorStop(1, "rgba(255,190,110,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

/** closed Chaikin smoothing — organic shorelines without spline overshoot */
function soften(points: Vec2[], iterations = 2): Vec2[] {
  let current = points;
  for (let step = 0; step < iterations; step++) {
    const next: Vec2[] = [];
    for (let i = 0; i < current.length; i++) {
      const p = current[i];
      const q = current[(i + 1) % current.length];
      next.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25]);
      next.push([p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]);
    }
    current = next;
  }
  return current;
}

function woodTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const base = ctx.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, "#74523c");
  base.addColorStop(0.45, "#6c4b37");
  base.addColorStop(1, "#5b3f2f");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const rng = mulberry32(778);
  for (let i = 0; i < 190; i++) {
    const y = rng() * 512;
    const amp = 2 + rng() * 10;
    ctx.strokeStyle = `rgba(${rng() > 0.5 ? "42, 27, 19" : "146, 111, 79"}, ${0.05 + rng() * 0.13})`;
    ctx.lineWidth = 0.6 + rng() * 2.2;
    ctx.beginPath();
    for (let x = -20; x <= 532; x += 16) {
      const yy = y + Math.sin(x * 0.012 + i) * amp + Math.sin(x * 0.05 + i * 2.1) * 1.4;
      if (x === -20) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const r = 12 + rng() * 26;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, "rgba(42,26,17,0.26)");
    g.addColorStop(1, "rgba(42,26,17,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 1.4);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function buildCity(): CityParts {
  const group = new THREE.Group();
  group.name = "city";
  const rng = mulberry32(20260702);

  /* ------------------------------------------------------------------ */
  /* plinth, tray and table shadow                                      */
  /* ------------------------------------------------------------------ */
  const walnut = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: woodTexture(),
    roughness: 0.66,
    metalness: 0.05,
  });
  const walnutDark = new THREE.MeshStandardMaterial({
    color: PALETTE.woodDark,
    roughness: 0.68,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: PALETTE.brass,
    roughness: 0.32,
    metalness: 0.78,
  });
  const stone = new THREE.MeshStandardMaterial({
    color: 0xd8cbb4,
    roughness: 0.9,
    metalness: 0.02,
  });

  const plinth = new THREE.Mesh(
    new RoundedBoxGeometry(BASE_SIZE.w, 2.3, BASE_SIZE.d, 5, 0.55),
    walnut
  );
  plinth.position.set(BASE_CENTER.x, -2.05, BASE_CENTER.z);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const inset = new THREE.Mesh(
    new RoundedBoxGeometry(BASE_SIZE.w - 0.5, 0.2, BASE_SIZE.d - 0.5, 4, 0.5),
    walnutDark
  );
  inset.position.set(BASE_CENTER.x, -0.96, BASE_CENTER.z);
  group.add(inset);

  const trim = new THREE.Mesh(
    new RoundedBoxGeometry(BASE_SIZE.w + 0.12, 0.16, BASE_SIZE.d + 0.12, 4, 0.5),
    brass
  );
  trim.position.set(BASE_CENTER.x, -0.88, BASE_CENTER.z);
  group.add(trim);

  const tray = new THREE.Mesh(
    new RoundedBoxGeometry(BASE_SIZE.w - 0.15, 1.15, BASE_SIZE.d - 0.15, 4, 0.42),
    stone
  );
  tray.position.set(BASE_CENTER.x, -0.86, BASE_CENTER.z);
  tray.receiveShadow = true;
  tray.castShadow = true;
  group.add(tray);

  // thin brass lip around the water basin
  const lipY = 0.16;
  const lip = new THREE.Group();
  const lipH = 0.055;
  const lipW = 0.09;
  const west = new THREE.Mesh(new THREE.BoxGeometry(lipW, lipH, BASE_SIZE.d - 0.6), brass);
  west.position.set(BASE_CENTER.x - BASE_SIZE.w / 2 + 0.34, lipY, BASE_CENTER.z);
  const east = west.clone();
  east.position.x = BASE_CENTER.x + BASE_SIZE.w / 2 - 0.34;
  const north = new THREE.Mesh(new THREE.BoxGeometry(BASE_SIZE.w - 0.7, lipH, lipW), brass);
  north.position.set(BASE_CENTER.x, lipY, BASE_CENTER.z - BASE_SIZE.d / 2 + 0.34);
  const south = north.clone();
  south.position.z = BASE_CENTER.z + BASE_SIZE.d / 2 - 0.34;
  lip.add(west, east, north, south);
  group.add(lip);

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(10.6, 2.12),
    new THREE.MeshBasicMaterial({ map: plaqueTexture() })
  );
  plaque.position.set(BASE_CENTER.x, -0.48, BASE_CENTER.z + BASE_SIZE.d / 2 + 0.035);
  plaque.rotation.x = 0;
  group.add(plaque);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(72, 60),
    new THREE.MeshBasicMaterial({
      map: makeShadowTexture(),
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(BASE_CENTER.x, -3.35, BASE_CENTER.z);
  group.add(shadow);

  /* ------------------------------------------------------------------ */
  /* water                                                              */
  /* ------------------------------------------------------------------ */
  const waterMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x245b5e) },
      uLight: { value: new THREE.Color(0x79a89b) },
      uSun: { value: new THREE.Color(0xffdfae) },
      uSky: { value: new THREE.Color(0xcddcd3) },
      uNight: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorld;
      varying vec3 vViewDir;
      void main() {
        vec3 p = position;
        float wave = sin(p.x * 0.58 + uTime * 0.36) * 0.035
                   + sin(p.y * 0.85 - uTime * 0.27) * 0.022
                   + sin((p.x + p.y) * 1.5 + uTime * 0.55) * 0.008;
        p.z += wave;
        vec4 world = modelMatrix * vec4(p, 1.0);
        vWorld = world.xyz;
        vViewDir = normalize(cameraPosition - world.xyz);
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uLight;
      uniform vec3 uSun;
      uniform vec3 uSky;
      uniform float uNight;
      varying vec3 vWorld;
      varying vec3 vViewDir;
      void main() {
        vec3 n = normalize(vec3(
          sin(vWorld.x * 1.15 + uTime * 0.32) * 0.055,
          1.0,
          cos(vWorld.z * 1.35 - uTime * 0.24) * 0.055
        ));
        float fres = pow(1.0 - clamp(dot(n, normalize(vViewDir)), 0.0, 1.0), 2.3);
        float band = sin(vWorld.x * 0.75 + vWorld.z * 0.4 + uTime * 0.24) * 0.5 + 0.5;
        vec3 col = mix(uDeep, uLight, clamp(0.16 + fres * 0.85 + band * 0.06, 0.0, 1.0));
        vec3 sunDir = normalize(vec3(-0.45, 0.72, 0.4));
        vec3 h = normalize(sunDir + normalize(vViewDir));
        float spec = pow(max(dot(n, h), 0.0), 110.0);
        col += uSun * spec * 0.55;
        col = mix(col, mix(uSky, uSun, 0.24), fres * 0.2);
        col = mix(col, uDeep * 0.42, uNight * 0.62);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(47.3, 41.3, 112, 96), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(BASE_CENTER.x, WATER_Y, BASE_CENTER.z);
  water.receiveShadow = false;
  group.add(water);

  // compass printed onto the "sea"
  const compass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 3.6),
    new THREE.MeshBasicMaterial({
      map: compassTexture(),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    })
  );
  compass.rotation.x = -Math.PI / 2;
  compass.rotation.z = -0.22;
  compass.position.set(-19.2, WATER_Y + 0.035, 16.6);
  group.add(compass);

  /* ------------------------------------------------------------------ */
  /* land masses                                                        */
  /* ------------------------------------------------------------------ */
  const grassMat = new THREE.MeshStandardMaterial({
    color: PALETTE.grass,
    roughness: 0.94,
    metalness: 0,
  });
  const grassDarkMat = new THREE.MeshStandardMaterial({
    color: PALETTE.grassDark,
    roughness: 0.96,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    color: PALETTE.soil,
    roughness: 0.98,
  });
  const sandMat = new THREE.MeshStandardMaterial({
    color: PALETTE.sand,
    roughness: 0.9,
  });
  const sandSideMat = new THREE.MeshStandardMaterial({
    color: PALETTE.sandDark,
    roughness: 0.95,
  });

  const plateGroup = new THREE.Group();

  function addLand(points: Vec2[], top: THREE.Material, side: THREE.Material, height = 0.74) {
    const sand = new THREE.Mesh(
      new THREE.ExtrudeGeometry(polygonShape(points, 1.018), {
        depth: 0.2,
        bevelEnabled: true,
        bevelSize: 0.08,
        bevelThickness: 0.06,
        bevelSegments: 1,
        curveSegments: 4,
      }),
      [sandMat, sandSideMat]
    );
    sand.geometry.rotateX(-Math.PI / 2);
    sand.position.y = WATER_Y - 0.02;
    sand.receiveShadow = true;
    sand.castShadow = true;
    plateGroup.add(sand);

    const land = new THREE.Mesh(
      new THREE.ExtrudeGeometry(polygonShape(points), {
        depth: height,
        bevelEnabled: true,
        bevelSize: 0.11,
        bevelThickness: 0.08,
        bevelSegments: 2,
        curveSegments: 5,
      }),
      [top, side]
    );
    land.geometry.rotateX(-Math.PI / 2);
    land.position.y = WATER_Y + 0.12;
    land.receiveShadow = true;
    land.castShadow = true;
    plateGroup.add(land);
  }

  const westCoast = soften(WEST_LAND, 2);
  const eastCoast = soften(EAST_LAND, 2);
  const islandCoast = soften(RUSSKY_LAND, 2);

  addLand(westCoast, grassMat, soilMat, 0.75);
  addLand(eastCoast, grassMat, soilMat, 0.75);
  addLand(islandCoast, grassDarkMat, soilMat, 0.62);
  addLand(
    soften(
      [
        [-10.07, 8.66],
        [-10.85, 8.32],
        [-11.96, 9.24],
        [-13.36, 10.55],
        [-14.52, 11.57],
        [-14.88, 12.34],
        [-14.16, 12.74],
        [-13.0, 11.92],
        [-11.6, 10.6],
        [-10.4, 9.5],
      ],
      1
    ),
    sandMat,
    sandSideMat,
    0.22
  );

  // Eagle's Nest & the island hill
  const hillGeo = new THREE.SphereGeometry(1, 34, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  const hill = new THREE.Mesh(hillGeo, grassMat);
  hill.scale.set(HILL.radius, HILL.height, HILL.radius * 0.92);
  hill.position.set(HILL.x, GROUND_Y - 0.02, HILL.z);
  hill.castShadow = true;
  hill.receiveShadow = true;
  plateGroup.add(hill);

  const hillTop = new THREE.Mesh(
    new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    grassDarkMat
  );
  hillTop.scale.set(HILL.radius * 0.98, HILL.height * 0.42, HILL.radius * 0.9);
  hillTop.position.set(HILL.x + 0.2, GROUND_Y + HILL.height * 0.56, HILL.z + 0.15);
  hillTop.castShadow = true;
  plateGroup.add(hillTop);

  const islandHill = new THREE.Mesh(hillGeo, grassDarkMat);
  islandHill.scale.set(ISLAND_HILL.radius, ISLAND_HILL.height, ISLAND_HILL.radius * 0.85);
  islandHill.position.set(ISLAND_HILL.x, GROUND_Y - 0.02, ISLAND_HILL.z);
  islandHill.castShadow = true;
  islandHill.receiveShadow = true;
  plateGroup.add(islandHill);

  group.add(plateGroup);

  /* ------------------------------------------------------------------ */
  /* city blocks                                                        */
  /* ------------------------------------------------------------------ */
  const bodyPalette = [
    PALETTE.cream,
    PALETTE.ivory,
    PALETTE.blush,
    PALETTE.ochre,
    PALETTE.sage,
    0xe4d7bf,
    0xc9b8a4,
    0xe8cdb9,
  ];
  const roofPalette = [
    PALETTE.roofRed,
    PALETTE.roofRust,
    PALETTE.roofGreen,
    PALETTE.roofSlate,
    PALETTE.roofRed,
    PALETTE.roofGreen,
  ];
  const bodyGeos = new Map<number, THREE.BufferGeometry[]>();
  const roofGeos = new Map<number, THREE.BufferGeometry[]>();
  const windowGeos: THREE.BufferGeometry[] = [];
  const buildings: { x: number; z: number; w: number; d: number; h: number; base: number }[] = [];

  type Zone = { x: number; z: number; r: number; density: number; min: number; max: number };
  const zones: Zone[] = [
    { x: -9.5, z: -10, r: 4.2, density: 0.92, min: 0.55, max: 2.5 },
    { x: -15.5, z: -9.5, r: 4.2, density: 0.82, min: 0.5, max: 2.2 },
    { x: -6, z: -3, r: 3.6, density: 0.9, min: 0.65, max: 2.8 },
    { x: -16.5, z: -2.5, r: 3.8, density: 0.7, min: 0.45, max: 1.7 },
    { x: -8, z: 3.2, r: 3.0, density: 0.68, min: 0.5, max: 1.7 },
    { x: 11.5, z: -10.5, r: 5.0, density: 0.9, min: 0.6, max: 2.6 },
    { x: 13.5, z: -4, r: 4.2, density: 0.86, min: 0.55, max: 2.3 },
    { x: 10.0, z: 1.7, r: 3.2, density: 0.7, min: 0.45, max: 1.8 },
    { x: 16.2, z: 3.4, r: 2.8, density: 0.6, min: 0.4, max: 1.6 },
    { x: 14.8, z: 16.6, r: 2.9, density: 0.42, min: 0.4, max: 1.5 },
  ];

  const exclude = (x: number, z: number) => {
    if (Math.hypot(x - STATION.x, z - STATION.z) < 2.35) return true;
    if (Math.hypot(x - HILL.x, z - HILL.z) < 1.6) return true;
    if (Math.hypot(x - LIGHTHOUSE.x, z - LIGHTHOUSE.z) < 2.6) return true;
    if (Math.hypot(x - SUB.x, z - SUB.z) < 1.8) return true;
    if (Math.hypot(x - 12.0, z - 9.8) < 2.4) return true;
    return false;
  };

  for (const zone of zones) {
    for (let x = zone.x - zone.r; x <= zone.x + zone.r; x += 1.34) {
      for (let z = zone.z - zone.r; z <= zone.z + zone.r; z += 1.34) {
        const px = x + between(rng, -0.34, 0.34);
        const pz = z + between(rng, -0.34, 0.34);
        if (Math.hypot(px - zone.x, pz - zone.z) > zone.r) continue;
        const onWest = inPolygon(px, pz, westCoast);
        const onEast = inPolygon(px, pz, eastCoast);
        const onIsland = inPolygon(px, pz, islandCoast);
        if (!onWest && !onEast && !onIsland) continue;
        if (exclude(px, pz)) continue;
        if (rng() > zone.density) continue;
        const w = between(rng, 0.46, 0.94);
        const d = between(rng, 0.46, 0.94);
        const testCoast = onWest ? westCoast : onEast ? eastCoast : islandCoast;
        const margin = 0.12;
        if (
          !inPolygon(px - w / 2 - margin, pz - d / 2 - margin, testCoast) ||
          !inPolygon(px + w / 2 + margin, pz - d / 2 - margin, testCoast) ||
          !inPolygon(px - w / 2 - margin, pz + d / 2 + margin, testCoast) ||
          !inPolygon(px + w / 2 + margin, pz + d / 2 + margin, testCoast)
        )
          continue;
        let h = between(rng, zone.min, zone.max);
        if (rng() > 0.93) h += between(rng, 0.5, 1.5);
        const base =
          GROUND_Y + (onWest ? hillHeight(px, pz) * 0.96 : 0) + (onIsland ? islandHeight(px, pz) * 0.8 : 0);
        const color = pick(rng, bodyPalette);
        const box = new THREE.BoxGeometry(w, h, d);
        box.translate(px, base + h / 2, pz);
        const bin = bodyGeos.get(color) ?? [];
        bin.push(box);
        bodyGeos.set(color, bin);

        const roofColor = pick(rng, roofPalette);
        const rbin = roofGeos.get(roofColor) ?? [];
        if (rng() > 0.58) {
          const rh = between(rng, 0.16, 0.36);
          const roof = new THREE.ConeGeometry(1, 1, 4, 1);
          roof.rotateY(Math.PI / 4);
          roof.scale(w * 0.78, rh, d * 0.78);
          roof.translate(px, base + h + rh / 2, pz);
          rbin.push(roof);
        } else {
          const rim = new THREE.BoxGeometry(w + 0.08, 0.09, d + 0.08);
          rim.translate(px, base + h + 0.045, pz);
          rbin.push(rim);
        }
        roofGeos.set(roofColor, rbin);
        buildings.push({ x: px, z: pz, w, d, h, base });

        // window sheets on the sunny faces
        if (h > 0.55 && rng() > 0.18) {
          const addWindows = (side: "s" | "e" | "w") => {
            const cols = Math.max(1, Math.round((side === "s" ? w : d) * 2.4));
            const rows = Math.max(1, Math.round(h * 2.3));
            const pw = (side === "s" ? w : d) * 0.82;
            const ph = h * 0.68;
            const g = new THREE.PlaneGeometry(pw, ph);
            const uv = g.attributes.uv as THREE.BufferAttribute;
            for (let i = 0; i < uv.count; i++) {
              uv.setXY(i, uv.getX(i) * cols, uv.getY(i) * rows);
            }
            if (side === "s") {
              g.translate(px, base + h * 0.52, pz + d / 2 + 0.012);
            } else if (side === "e") {
              g.rotateY(Math.PI / 2);
              g.translate(px + w / 2 + 0.012, base + h * 0.52, pz);
            } else {
              g.rotateY(-Math.PI / 2);
              g.translate(px - w / 2 - 0.012, base + h * 0.52, pz);
            }
            windowGeos.push(g);
          };
          addWindows("s");
          addWindows(rng() > 0.4 ? "e" : "w");
          if (h > 1.8) addWindows(rng() > 0.5 ? "w" : "e");
        }
      }
    }
  }

  for (const [color, geos] of bodyGeos) {
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const mesh = new THREE.Mesh(
      merged,
      new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.01 })
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  for (const [color, geos] of roofGeos) {
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const mesh = new THREE.Mesh(
      merged,
      new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.02 })
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  const windowMat = new THREE.MeshBasicMaterial({
    map: canopyTexture(),
    color: 0x44595b,
    transparent: true,
    opacity: 0.66,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1.5,
    side: THREE.DoubleSide,
  });
  if (windowGeos.length) {
    const merged = mergeGeometries(windowGeos, false);
    windowGeos.forEach((g) => g.dispose());
    if (merged) {
      const windows = new THREE.Mesh(merged, windowMat);
      windows.renderOrder = 2;
      group.add(windows);
    }
  }

  /* ------------------------------------------------------------------ */
  /* trees                                                             */
  /* ------------------------------------------------------------------ */
  const treeSpots: { x: number; z: number; y: number; s: number }[] = [];
  const treePalette = [0x7f9765, 0x93a874, 0x6f8861, 0xa3b183];
  const tooClose = (x: number, z: number) =>
    buildings.some((b) => Math.hypot(b.x - x, b.z - z) < 0.66 + Math.max(b.w, b.d) * 0.4);

  const addTreeCluster = (
    cx: number,
    cz: number,
    radius: number,
    count: number,
    yBase?: number
  ) => {
    for (let i = 0; i < count * 3 && treeSpots.length < 360; i++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * radius;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      if (!inPolygon(x, z, westCoast) && !inPolygon(x, z, eastCoast) && !inPolygon(x, z, islandCoast))
        continue;
      if (tooClose(x, z)) continue;
      if (Math.hypot(x - STATION.x, z - STATION.z) < 1.7) continue;
      if (Math.hypot(x - LIGHTHOUSE.x, z - LIGHTHOUSE.z) < 2) continue;
      const hWest = inPolygon(x, z, westCoast) ? hillHeight(x, z) : 0;
      const hIsl = inPolygon(x, z, islandCoast) ? islandHeight(x, z) : 0;
      treeSpots.push({
        x,
        z,
        y: (yBase ?? GROUND_Y) + hWest * 0.9 + hIsl * 0.8,
        s: between(rng, 0.65, 1.35),
      });
    }
  };

  addTreeCluster(HILL.x, HILL.z, 3.4, 34);
  addTreeCluster(-17.5, 2, 3.6, 20);
  addTreeCluster(-9, -13.5, 3.2, 16);
  addTreeCluster(-18, -11.5, 2.8, 14);
  addTreeCluster(10.8, 4.8, 2.5, 12);
  addTreeCluster(16.5, -0.8, 3.2, 16);
  addTreeCluster(15.5, -13.5, 3.2, 14);
  addTreeCluster(ISLAND_HILL.x, ISLAND_HILL.z, 2.5, 24);

  if (treeSpots.length) {
    const crownGeo = new THREE.IcosahedronGeometry(0.35, 0);
    const crowns = new THREE.InstancedMesh(
      crownGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, flatShading: true }),
      treeSpots.length
    );
    const trunkGeo = new THREE.CylinderGeometry(0.035, 0.05, 0.42, 4);
    const trunks = new THREE.InstancedMesh(
      trunkGeo,
      new THREE.MeshStandardMaterial({ color: 0x6b5542, roughness: 0.95 }),
      treeSpots.length
    );
    crowns.castShadow = true;
    crowns.receiveShadow = true;
    trunks.castShadow = true;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    treeSpots.forEach((p, i) => {
      dummy.position.set(p.x, p.y + 0.42 * p.s + 0.28, p.z);
      dummy.rotation.set(0, rng() * Math.PI, 0);
      dummy.scale.set(p.s * 0.9, p.s, p.s * 0.9);
      dummy.updateMatrix();
      crowns.setMatrixAt(i, dummy.matrix);
      color.setHex(pick(rng, treePalette));
      crowns.setColorAt(i, color);
      dummy.position.set(p.x, p.y + 0.21 * p.s, p.z);
      dummy.scale.set(p.s, p.s, p.s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
    });
    crowns.instanceMatrix.needsUpdate = true;
    trunks.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    group.add(trunks, crowns);
  }

  /* ------------------------------------------------------------------ */
  /* roads + tiny traffic                                                */
  /* ------------------------------------------------------------------ */
  const asphalt = new THREE.MeshStandardMaterial({ color: 0x59635f, roughness: 0.94 });
  const kerb = new THREE.MeshStandardMaterial({ color: 0xcbbd9f, roughness: 0.9 });
  const roads: THREE.CatmullRomCurve3[] = [];
  const roadPaths: Vec2[][] = [
    [
      [-19.5, 1.2],
      [-16.4, 3.4],
      [-13.3, 5.1],
      [-9.6, 6.4],
      [-6.3, 5.0],
      [-4.3, 2.4],
      [-3.5, -0.4],
      [-3.8, -3.6],
      [-5.5, -6.4],
    ],
    [
      [-20.5, -11.8],
      [-16.4, -10.4],
      [-11.4, -9.7],
      [-6.4, -9.2],
      [-2.5, -9.2],
      [0.3, -9.5],
    ],
    [
      [-19.6, -5.5],
      [-16.6, -5.2],
      [-13.8, -6.5],
      [-10.2, -8.2],
      [-6.2, -10.0],
    ],
    [
      [8.6, 5.6],
      [9.0, 2.6],
      [8.6, -0.6],
      [9.4, -3.6],
      [10.6, -6.4],
      [13.4, -8.8],
      [16.5, -10.4],
    ],
    [
      [9.8, -13.9],
      [12.4, -13.0],
      [14.6, -10.6],
      [14.2, -7.0],
      [13.6, -3.4],
      [13.0, 0.6],
      [12.0, 3.8],
      [11.0, 6.0],
    ],
  ];

  const dashGeo: THREE.BufferGeometry[] = [];
  for (const path of roadPaths) {
    const under = ribbonGeometry(path, 0.56, GROUND_Y + 0.18);
    const underMesh = new THREE.Mesh(under.geo, kerb);
    underMesh.receiveShadow = true;
    group.add(underMesh);
    const { geo, curve } = ribbonGeometry(path, 0.42, GROUND_Y + 0.2);
    const mesh = new THREE.Mesh(geo, asphalt);
    mesh.receiveShadow = true;
    group.add(mesh);
    roads.push(curve);
    for (let i = 1; i < 27; i++) {
      const t = i / 27;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const dash = new THREE.BoxGeometry(0.055, 0.012, 0.16);
      dash.rotateY(Math.atan2(tan.x, tan.z));
      dash.translate(p.x, GROUND_Y + 0.235, p.z);
      dashGeo.push(dash);
    }
  }
  if (dashGeo.length) {
    const merged = mergeGeometries(dashGeo, false);
    dashGeo.forEach((g) => g.dispose());
    if (merged) {
      const dashes = new THREE.Mesh(
        merged,
        new THREE.MeshBasicMaterial({ color: 0xe9dfc4, transparent: true, opacity: 0.62 })
      );
      group.add(dashes);
    }
  }

  const cars: Car[] = [];
  const carColors = [0xe0d4bb, 0xad5a45, 0x39505c, 0xd2ab63, 0x7b8b7a, 0xe6dfce];
  roads.forEach((curve, ri) => {
    const amount = ri < 2 ? 2 : 1;
    for (let i = 0; i < amount; i++) {
      const g = new THREE.Group();
      const paint = new THREE.MeshStandardMaterial({
        color: carColors[(ri + i) % carColors.length],
        roughness: 0.5,
        metalness: 0.06,
      });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.36), paint);
      body.position.y = 0.06;
      body.castShadow = true;
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.075, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xd7d7c9, roughness: 0.35 })
      );
      roof.position.set(0, 0.14, -0.01);
      g.add(body, roof);
      group.add(g);
      cars.push({
        group: g,
        curve,
        speed: between(rng, 0.035, 0.065) * (rng() > 0.5 ? 1 : -1),
        offset: rng(),
      });
    }
  });

  /* ------------------------------------------------------------------ */
  /* railway + little train                                             */
  /* ------------------------------------------------------------------ */
  const railPoints: Vec2[] = [
    [-21.2, -12.8],
    [-17.4, -11.8],
    [-13.6, -11.1],
    [-9.8, -10.6],
    [-6.0, -10.3],
    [-2.6, -10.4],
    [-0.4, -10.8],
    [1.5, -11.4],
  ];
  const railCurve = new THREE.CatmullRomCurve3(
    railPoints.map(([x, z]) => new THREE.Vector3(x, GROUND_Y + 0.22, z))
  );
  const railMat = new THREE.MeshStandardMaterial({ color: 0x5a5a52, roughness: 0.4, metalness: 0.7 });
  for (const side of [-0.09, 0.09]) {
    const offsetPts = railCurve.getPoints(90).map((p, i, arr) => {
      const prev = arr[Math.max(0, i - 1)];
      const next = arr[Math.min(arr.length - 1, i + 1)];
      const tan = next.clone().sub(prev).setY(0).normalize();
      return new THREE.Vector3(p.x - tan.z * side, p.y, p.z + tan.x * side);
    });
    const curve = new THREE.CatmullRomCurve3(offsetPts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.022, 3, false), railMat);
    tube.castShadow = true;
    group.add(tube);
  }
  const sleeperGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i <= 54; i++) {
    const p = railCurve.getPointAt(i / 54);
    const tan = railCurve.getTangentAt(i / 54);
    const sl = new THREE.BoxGeometry(0.34, 0.035, 0.09);
    sl.rotateY(Math.atan2(tan.x, tan.z));
    sl.translate(p.x, GROUND_Y + 0.17, p.z);
    sleeperGeos.push(sl);
  }
  if (sleeperGeos.length) {
    const merged = mergeGeometries(sleeperGeos, false);
    sleeperGeos.forEach((g) => g.dispose());
    if (merged) {
      const sleepers = new THREE.Mesh(
        merged,
        new THREE.MeshStandardMaterial({ color: 0x8b7b64, roughness: 0.95 })
      );
      sleepers.receiveShadow = true;
      group.add(sleepers);
    }
  }

  const trainCars: THREE.Group[] = [];
  const loco = new THREE.Group();
  const locoBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.36, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x384545, roughness: 0.45, metalness: 0.35 })
  );
  locoBody.position.y = 0.28;
  locoBody.castShadow = true;
  const boiler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.19, 0.6, 12),
    new THREE.MeshStandardMaterial({ color: 0x2c3434, roughness: 0.4, metalness: 0.4 })
  );
  boiler.rotation.x = Math.PI / 2;
  boiler.position.set(0, 0.34, 0.38);
  const funnel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: 0x3e3330, roughness: 0.7 })
  );
  funnel.position.set(0, 0.62, 0.58);
  const cowcatcher = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.32, 4),
    new THREE.MeshStandardMaterial({ color: 0x8e3e33, roughness: 0.6 })
  );
  cowcatcher.rotation.x = Math.PI / 2;
  cowcatcher.rotation.z = Math.PI / 4;
  cowcatcher.scale.z = 0.22;
  cowcatcher.position.set(0, 0.2, 0.72);
  loco.add(locoBody, boiler, funnel, cowcatcher);
  trainCars.push(loco);

  for (let i = 0; i < 3; i++) {
    const car = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.32, 0.84),
      new THREE.MeshStandardMaterial({ color: 0x49695c, roughness: 0.55 })
    );
    body.position.y = 0.3;
    body.castShadow = true;
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.07, 0.88),
      new THREE.MeshStandardMaterial({ color: 0xd7cfbb, roughness: 0.7 })
    );
    roof.position.y = 0.49;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.325, 0.045, 0.855),
      new THREE.MeshStandardMaterial({ color: 0xd9c79e, roughness: 0.6 })
    );
    stripe.position.y = 0.35;
    car.add(body, roof, stripe);
    trainCars.push(car);
  }
  trainCars.forEach((c) => group.add(c));

  /* ------------------------------------------------------------------ */
  /* container wharves — the port is the reason the city exists         */
  /* ------------------------------------------------------------------ */
  const quay = new THREE.Group();
  const concreteQuay = new THREE.MeshStandardMaterial({ color: 0xcfc2a9, roughness: 0.92 });
  const craneMat = new THREE.MeshStandardMaterial({
    color: 0x4d6b6d,
    roughness: 0.55,
    metalness: 0.22,
  });
  const crateMats = [0xb45a42, 0x3c6a6c, 0xd0a259, 0x5c6f5a, 0xd9cdb4].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.72 })
  );
  const wharves: { a: Vec2; b: Vec2; angle: number }[] = [
    { a: [6.6, -14.9], b: [7.8, -12.6], angle: 0.1 },
    { a: [13.4, -13.2], b: [14.6, -10.9], angle: -0.2 },
    { a: [16.2, -6.4], b: [17.8, -5.6], angle: 0.3 },
  ];
  wharves.forEach(({ a, b }, index) => {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.16, len), concreteQuay);
    pier.position.set((a[0] + b[0]) / 2, GROUND_Y + 0.06, (a[1] + b[1]) / 2);
    pier.rotation.y = Math.atan2(dx, dz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    quay.add(pier);
    for (let c = 0; c < 5; c++) {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.17, 0.1, 0.18),
        crateMats[(c + index) % crateMats.length]
      );
      const t = 0.18 + c * 0.15;
      crate.position.set(a[0] + dx * t + 0.1, GROUND_Y + 0.21, a[1] + dz * t);
      crate.castShadow = true;
      quay.add(crate);
    }
    if (index < 2) {
      const crane = new THREE.Group();
      for (const sx of [-0.32, 0.32]) {
        for (const sz of [-0.22, 0.22]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.05, 0.055), craneMat);
          leg.position.set(sx, 0.53, sz);
          leg.castShadow = true;
          crane.add(leg);
        }
      }
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.055, 0.11), craneMat);
      arm.position.set(-0.18, 1.08, 0);
      arm.castShadow = true;
      crane.add(arm);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.16), crateMats[1]);
      cabin.position.set(0.1, 0.98, 0);
      crane.add(cabin);
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 3), craneMat);
      hook.position.set(-0.55, 0.8, 0);
      crane.add(hook);
      crane.position.set(a[0] + dx * 0.45, GROUND_Y + 0.14, a[1] + dz * 0.42);
      crane.rotation.y = index === 0 ? 0.4 : -0.3;
      quay.add(crane);
    }
  });
  group.add(quay);

  // moored freighter by the east quay
  const freighter = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x3d5359, roughness: 0.62 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.26, 2.7), hullMat);
  hull.position.y = 0.14;
  hull.castShadow = true;
  freighter.add(hull);
  const deckHouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.34, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xebe1cd, roughness: 0.7 })
  );
  deckHouse.position.set(0, 0.4, -0.92);
  deckHouse.castShadow = true;
  freighter.add(deckHouse);
  for (let i = 0; i < 6; i++) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.28), crateMats[(i + 2) % crateMats.length]);
    box.position.set(i % 2 === 0 ? -0.2 : 0.22, 0.35 + Math.floor(i / 4) * 0.2, -0.5 + (i % 3) * 0.34);
    box.castShadow = true;
    freighter.add(box);
  }
  const shipFunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.3, 8), crateMats[0]);
  shipFunnel.position.set(0.24, 0.62, -1.0);
  freighter.add(shipFunnel);
  freighter.position.set(11.4, WATER_Y + 0.02, -11.2);
  freighter.rotation.y = 0.22;
  group.add(freighter);

  /* ------------------------------------------------------------------ */
  /* boats                                                              */
  /* ------------------------------------------------------------------ */
  const boatRoute = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-7.5, WATER_Y + 0.05, 8.2),
      new THREE.Vector3(-3.8, WATER_Y + 0.05, 6.8),
      new THREE.Vector3(0.2, WATER_Y + 0.05, 7.8),
      new THREE.Vector3(4.6, WATER_Y + 0.05, 6.4),
      new THREE.Vector3(4.2, WATER_Y + 0.05, 3.4),
      new THREE.Vector3(0.6, WATER_Y + 0.05, 2.2),
      new THREE.Vector3(-1.6, WATER_Y + 0.05, 4.6),
      new THREE.Vector3(-5.6, WATER_Y + 0.05, 7.2),
    ],
    true
  );
  const boats: Boat[] = [];
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-0.28, -0.13);
  hullShape.lineTo(0.2, -0.13);
  hullShape.quadraticCurveTo(0.4, -0.02, 0.24, 0.13);
  hullShape.lineTo(-0.28, 0.13);
  hullShape.lineTo(-0.28, -0.13);
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 1,
  });
  hullGeo.rotateX(-Math.PI / 2);

  const boatDefs = [
    { color: 0xe9dfc8, sail: 0xf5edda, s: 1 },
    { color: 0x9c4d3e, sail: 0xe7d8b8, s: 1.2 },
    { color: 0x3e5e62, sail: 0xece2c9, s: 0.9 },
  ];
  boatDefs.forEach((def, i) => {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(
      hullGeo,
      new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.6 })
    );
    hull.scale.setScalar(def.s);
    hull.position.y = 0.05;
    hull.castShadow = true;
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.022, 0.85 * def.s, 6),
      new THREE.MeshStandardMaterial({ color: 0x8b7960, roughness: 0.8 })
    );
    mast.position.set(-0.02, 0.5 * def.s, 0);
    const sailShape = new THREE.Shape();
    sailShape.moveTo(0, 0);
    sailShape.lineTo(0, 0.5);
    sailShape.quadraticCurveTo(0.3, 0.16, 0.02, -0.04);
    const sail = new THREE.Mesh(
      new THREE.ShapeGeometry(sailShape),
      new THREE.MeshStandardMaterial({
        color: def.sail,
        roughness: 0.85,
        side: THREE.DoubleSide,
      })
    );
    sail.position.set(-0.01, 0.36 * def.s, 0.02);
    sail.castShadow = true;
    const wake = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, 1.25),
      new THREE.MeshBasicMaterial({
        color: 0xdcece2,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, -0.03, 0.75);
    g.add(hull, mast, sail, wake);
    group.add(g);
    boats.push({
      group: g,
      curve: boatRoute,
      speed: 0.012 + i * 0.004,
      offset: i * 0.31,
      bob: i * 1.7,
    });
  });

  /* ------------------------------------------------------------------ */
  /* street lights + glow sprites                                       */
  /* ------------------------------------------------------------------ */
  const lampMat = new THREE.MeshBasicMaterial({ color: 0x817d6b });
  const glowMat = new THREE.SpriteMaterial({
    map: makeGlowTexture(),
    color: 0xffca80,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const lampPosts: Vec2[] = [
    [-4.2, 4.6],
    [-5.4, 5.6],
    [-6.7, 6.7],
    [-8.1, 7.7],
    [-9.6, 8.8],
    [-2.9, 2.7],
    [-2.2, 0.6],
    [7.2, 3.2],
    [8.5, 4.7],
    [9.8, 5.7],
    [13.3, 6.3],
    [14.6, 4.4],
    [15.2, 1.1],
    [12.8, -1.1],
    [8.9, -7.6],
  ];
  const poleGeos: THREE.BufferGeometry[] = [];
  lampPosts.forEach(([x, z]) => {
    const pole = new THREE.CylinderGeometry(0.023, 0.03, 0.62, 6);
    pole.translate(x, GROUND_Y + 0.61, z);
    poleGeos.push(pole);
    const lamp = new THREE.SphereGeometry(0.052, 8, 6);
    lamp.translate(x, GROUND_Y + 0.94, z);
    const lampMesh = new THREE.Mesh(lamp, lampMat);
    group.add(lampMesh);
    const glow = new THREE.Sprite(glowMat);
    glow.position.set(x, GROUND_Y + 0.94, z);
    glow.scale.setScalar(0.7);
    group.add(glow);
  });
  if (poleGeos.length) {
    const merged = mergeGeometries(poleGeos, false);
    poleGeos.forEach((g) => g.dispose());
    if (merged) {
      const poles = new THREE.Mesh(
        merged,
        new THREE.MeshStandardMaterial({ color: 0x4f5852, roughness: 0.7, metalness: 0.4 })
      );
      poles.castShadow = true;
      group.add(poles);
    }
  }

  /* ------------------------------------------------------------------ */
  /* coastline punctuation                                              */
  /* ------------------------------------------------------------------ */
  const buoyMat = new THREE.MeshStandardMaterial({ color: 0xbf5c45, roughness: 0.6 });
  const buoys: THREE.Mesh[] = [];
  const buoySpots: Vec2[] = [
    [-8.4, 10.2],
    [1.2, 11.5],
    [7.4, 9.2],
    [10.2, 8.9],
    [-12.2, 7.4],
    [15.6, 10.6],
    [-6.4, 12.4],
  ];
  buoySpots.forEach(([x, z]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), buoyMat);
    b.position.set(x, WATER_Y + 0.12, z);
    b.castShadow = true;
    group.add(b);
    buoys.push(b);
  });

  /* ------------------------------------------------------------------ */
  /* animation                                                          */
  /* ------------------------------------------------------------------ */
  const dummy = new THREE.Object3D();
  function update(time: number, night: number) {
    waterMat.uniforms.uTime.value = time;
    waterMat.uniforms.uNight.value = night;
    windowMat.color.copy(new THREE.Color(0x44595b)).lerp(new THREE.Color(0xffd08a), night);
    windowMat.opacity = 0.66 + night * 0.3;
    lampMat.color.copy(new THREE.Color(0x817d6b)).lerp(new THREE.Color(0xffcc84), night);
    glowMat.opacity = night * 0.78;
    glowMat.color.setHex(0xffc97e);

    cars.forEach((car) => {
      const t = ((time * car.speed + car.offset) % 1 + 1) % 1;
      const p = car.curve.getPointAt(t);
      const tan = car.curve.getTangentAt(t);
      car.group.position.set(p.x, GROUND_Y + 0.28, p.z);
      car.group.rotation.y = Math.atan2(tan.x, tan.z) + (car.speed < 0 ? Math.PI : 0);
    });

    boats.forEach((boat) => {
      const t = ((time * boat.speed + boat.offset) % 1 + 1) % 1;
      const p = boat.curve.getPointAt(t);
      const tan = boat.curve.getTangentAt(t);
      boat.group.position.set(p.x, WATER_Y + 0.06 + Math.sin(time * 1.4 + boat.bob) * 0.025, p.z);
      boat.group.rotation.y = Math.atan2(tan.x, tan.z);
      boat.group.rotation.z = Math.sin(time * 1.1 + boat.bob) * 0.035;
    });

    trainCars.forEach((car, i) => {
      const t = ((time * 0.024 - i * 0.027) % 1 + 1) % 1;
      const p = railCurve.getPointAt(t);
      const tan = railCurve.getTangentAt(t);
      car.position.set(p.x, GROUND_Y + 0.04, p.z);
      car.rotation.y = Math.atan2(tan.x, tan.z);
    });

    buoys.forEach((b, i) => {
      b.position.y = WATER_Y + 0.1 + Math.sin(time * 1.1 + i) * 0.03;
      b.rotation.z = Math.sin(time * 1.3 + i) * 0.08;
    });

    // the compass print gets a faint glint
    dummy.position.set(0, 0, 0);
  }

  return {
    group,
    buildings: buildings.length,
    trees: treeSpots.length,
    windowMat,
    lampMat,
    glowMats: [glowMat],
    waterMat,
    water,
    update,
  };
}

export function extraHotspots() {
  return [
    {
      id: "hill-tv",
      x: HILL.x,
      y: GROUND_Y + HILL.height + 3,
      z: HILL.z,
    },
    { id: "sub", x: SUB.x, y: GROUND_Y + 1.2, z: SUB.z },
    { id: "island", x: ISLAND_HILL.x, y: GROUND_Y + 1.4, z: ISLAND_HILL.z },
    { id: "station", x: STATION.x, y: GROUND_Y + 1.5, z: STATION.z },
    { id: "lighthouse", x: LIGHTHOUSE.x, y: GROUND_Y + 2.4, z: LIGHTHOUSE.z },
  ];
}

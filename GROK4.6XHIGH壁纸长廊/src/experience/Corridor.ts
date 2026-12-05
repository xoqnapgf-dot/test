import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { HALL, COLORS } from "./constants";
import { PORTAL_FRAG, PORTAL_VERT } from "./shaders";
import type { LiveWallpaper } from "./WallpaperSystem";

function collect(geos: THREE.BufferGeometry[], mesh: THREE.Mesh) {
  mesh.updateMatrix();
  const g = mesh.geometry.clone();
  g.applyMatrix4(mesh.matrix);
  geos.push(g);
}

export function buildCorridor(
  wallpapers: LiveWallpaper[],
  maps: {
    marble: { albedo: THREE.Texture; bump: THREE.Texture; roughness: THREE.Texture };
    plaster: THREE.Texture;
    wood: THREE.Texture;
    brass: THREE.Texture;
    particle: THREE.Texture;
  },
) {
  const root = new THREE.Group();
  const W = HALL.width;
  const H = HALL.height;
  const L = HALL.length;
  const xWall = HALL.wallX;

  const plasterMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b2824,
    map: maps.plaster,
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.4,
  });
  maps.plaster.repeat.set(6, 2);
  maps.plaster.wrapS = maps.plaster.wrapT = THREE.RepeatWrapping;

  const woodMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a1c14,
    map: maps.wood,
    roughness: 0.62,
    metalness: 0.04,
    envMapIntensity: 0.4,
  });
  maps.wood.repeat.set(14, 3);
  maps.wood.wrapS = maps.wood.wrapT = THREE.RepeatWrapping;

  // 地面：磨光石材而非镜面。过去 clearcoat 太强，顶灯在地上炸出一团死白。
  const marbleMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a0a0d,
    map: maps.marble.albedo,
    bumpMap: maps.marble.bump,
    bumpScale: 0.05,
    roughnessMap: maps.marble.roughness,
    roughness: 0.62,
    metalness: 0.04,
    envMapIntensity: 0.45,
    clearcoat: 0.12,
    clearcoatRoughness: 0.55,
  });

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: COLORS.brass,
    map: maps.brass,
    metalness: 1,
    roughness: 0.3,
    envMapIntensity: 1.3,
    clearcoat: 0.45,
    clearcoatRoughness: 0.3,
  });

  const stoneMat = new THREE.MeshPhysicalMaterial({
    color: 0x16151c,
    roughness: 0.78,
    metalness: 0.08,
    envMapIntensity: 0.45,
  });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, L), marbleMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, L / 2);
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, L), plasterMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, H, L / 2);
  root.add(ceiling);

  const wallGeo: THREE.BufferGeometry[] = [];
  const woodGeo: THREE.BufferGeometry[] = [];
  const stoneGeo: THREE.BufferGeometry[] = [];
  const brassGeo: THREE.BufferGeometry[] = [];

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, H, L), plasterMat);
  leftWall.position.set(-xWall - 0.11, H / 2, L / 2);
  collect(wallGeo, leftWall);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, H, L), plasterMat);
  rightWall.position.set(xWall + 0.11, H / 2, L / 2);
  collect(wallGeo, rightWall);

  const endWall = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, H, 0.28), plasterMat);
  endWall.position.set(0, H / 2, L + 0.1);
  collect(wallGeo, endWall);

  const startWall = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, H, 0.28), plasterMat);
  startWall.position.set(0, H / 2, -0.1);
  collect(wallGeo, startWall);

  const wainscotH = 0.92;
  [-1, 1].forEach((side) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.09, wainscotH, L), woodMat);
    panel.position.set(side * (xWall - 0.02), wainscotH / 2, L / 2);
    collect(woodGeo, panel);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, L), brassMat);
    rail.position.set(side * (xWall - 0.01), wainscotH, L / 2);
    collect(brassGeo, rail);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, L), woodMat);
    base.position.set(side * (xWall - 0.0), 0.04, L / 2);
    collect(woodGeo, base);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, L), plasterMat);
    crown.position.set(side * (xWall - 0.02), H - 0.06, L / 2);
    collect(wallGeo, crown);
  });

  // 壁柱放在两幅画之间（画心间距 7.2，壁柱落在 ±3.6 的中点），绝不与画框重叠
  const pierZs: number[] = [];
  for (let i = 0; i < HALL.bays.length + 1; i++) {
    pierZs.push(HALL.bays[0] - 3.6 + i * 7.2);
  }
  pierZs.push(HALL.bays[HALL.bays.length - 1] + 3.6);

  const pierDepth = 0.26;
  const pierOut = 0.1; // 只薄薄凸出墙面，避免遮挡斜看时的画面
  pierZs.forEach((z) => {
    [-1, 1].forEach((side) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(pierOut * 2, H - 0.22, pierDepth), stoneMat);
      col.position.set(side * (xWall + pierOut * 0.1), H / 2 - 0.02, z);
      collect(stoneGeo, col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(pierOut * 2.6, 0.07, pierDepth + 0.1), brassMat);
      cap.position.set(side * (xWall + pierOut * 0.05), H - 0.26, z);
      collect(brassGeo, cap);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(pierOut * 2.6, 0.1, pierDepth + 0.1), stoneMat);
      foot.position.set(side * (xWall + pierOut * 0.05), 0.05, z);
      collect(stoneGeo, foot);
    });

    const beam = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.1, 0.2), stoneMat);
    beam.position.set(0, H - 0.07, z);
    collect(stoneGeo, beam);
  });

  // 顶灯：只在每幅画正上方的中轴一条，强度克制，避免整条走廊泛白
  const strips: { mesh: THREE.Mesh; light: THREE.RectAreaLight; seed: number }[] = [];
  const stripZs = [HALL.bays[0] - 5.4, ...HALL.bays, HALL.bays[HALL.bays.length - 1] + 4.2];
  stripZs.forEach((z, i) => {
    const trough = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.18), brassMat);
    trough.position.set(0, H - 0.03, z);
    collect(brassGeo, trough);

    const stripMat = new THREE.MeshBasicMaterial({ color: 0xcaa978 });
    const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.02, 0.1), stripMat);
    lightStrip.position.set(0, H - 0.055, z);
    root.add(lightStrip);

    // 顶灯主要起装饰与轮廓作用，不再承担主照明，避免地面被烧白
    const area = new THREE.RectAreaLight(0xffdcb0, 1.15, 2.2, 0.14);
    area.position.set(0, H - 0.1, z);
    area.lookAt(0, 0, z);
    root.add(area);
    strips.push({ mesh: lightStrip, light: area, seed: i * 1.7 });

    // 主照明改为侧向洗墙：光落在墙上，地面只接到反弹的余光
    [-1, 1].forEach((side) => {
      const wash = new THREE.RectAreaLight(0xffe2c0, 3.4, 0.5, 2.0);
      wash.position.set(side * (xWall - 0.3), H - 1.0, z);
      wash.lookAt(side * (xWall + 2.0), 1.5, z);
      root.add(wash);
    });
  });

  [-1.55, 1.55].forEach((x) => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, L - 1), stoneMat);
    runner.position.set(x, H - 0.14, L / 2);
    collect(stoneGeo, runner);
  });

  const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, L - 2), brassMat);
  inlay.position.set(0, 0.006, L / 2);
  collect(brassGeo, inlay);

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.012, 0.45), brassMat);
  plaque.position.set(0, 0.01, 2.4);
  collect(brassGeo, plaque);

  const addMerged = (geos: THREE.BufferGeometry[], mat: THREE.Material) => {
    if (!geos.length) return;
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) return;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.receiveShadow = true;
    root.add(mesh);
  };
  addMerged(wallGeo, plasterMat);
  addMerged(woodGeo, woodMat);
  addMerged(stoneGeo, stoneMat);
  addMerged(brassGeo, brassMat);

  wallpapers.forEach((wp) => root.add(wp.group));

  const portalMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: PORTAL_VERT,
    fragmentShader: PORTAL_FRAG,
    toneMapped: false,
  });
  const portal = new THREE.Mesh(new THREE.CircleGeometry(1.3, 64), portalMat);
  portal.position.set(0, 2.1, L - 0.18);
  root.add(portal);
  const portalRing = new THREE.Mesh(new THREE.TorusGeometry(1.33, 0.05, 12, 64), brassMat);
  portalRing.position.copy(portal.position);
  root.add(portalRing);
  const portalLight = new THREE.PointLight(0x7a66bb, 3.5, 9, 2);
  portalLight.position.set(0, 2.1, L - 1.1);
  root.add(portalLight);

  // 尘埃：用卷曲噪声驱动，不是一条直线上升
  const dustCount = 460;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeed = new Float32Array(dustCount * 2);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * (W - 1.0);
    dustPos[i * 3 + 1] = 0.25 + Math.random() * (H - 0.5);
    dustPos[i * 3 + 2] = Math.random() * L;
    dustSeed[i * 2] = Math.random() * 100;
    dustSeed[i * 2 + 1] = 0.6 + Math.random() * 1.2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    map: maps.particle,
    color: 0xffe2b4,
    size: 0.03,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  root.add(dust);

  const ambient = new THREE.AmbientLight(0x241f19, 0.34);
  root.add(ambient);
  const hemi = new THREE.HemisphereLight(0x2a3042, 0x1a130c, 0.42);
  root.add(hemi);
  const fill = new THREE.DirectionalLight(0xdcc6a8, 0.1);
  fill.position.set(1.6, 7, 10);
  root.add(fill);

  const baseStrip = 1.15;

  return {
    root,
    portalMat,
    dust,
    update(time: number, dt: number) {
      portalMat.uniforms.uTime.value = time;

      // 灯带极轻微的呼吸与偶发跳动，让静止画面也在活动（幅度 < 8%）
      for (let i = 0; i < strips.length; i++) {
        const s = strips[i];
        const slow = Math.sin(time * 0.5 + s.seed) * 0.035;
        const jitter = Math.sin(time * 7.3 + s.seed * 3.1) * 0.012;
        const k = 1 + slow + jitter;
        s.light.intensity = baseStrip * k;
        (s.mesh.material as THREE.MeshBasicMaterial).color.setRGB(0.79 * k, 0.66 * k, 0.47 * k);
      }

      const pos = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        const sx = dustSeed[i * 2];
        const rate = dustSeed[i * 2 + 1];
        let y = pos.getY(i) + (0.018 + rate * 0.035) * dt;
        if (y > H - 0.2) y = 0.22;
        pos.setY(i, y);
        const x = pos.getX(i) + Math.sin(time * 0.33 * rate + sx) * dt * 0.055;
        const z = pos.getZ(i) + Math.cos(time * 0.21 * rate + sx * 1.7) * dt * 0.05;
        pos.setX(i, THREE.MathUtils.clamp(x, -W / 2 + 0.3, W / 2 - 0.3));
        pos.setZ(i, THREE.MathUtils.clamp(z, 0.5, L - 0.5));
      }
      pos.needsUpdate = true;
    },
  };
}

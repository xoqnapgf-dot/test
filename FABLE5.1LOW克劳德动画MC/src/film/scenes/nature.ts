import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import type { FilmContext, Shot } from '../engine';
import { MoteMaterial, WaterReflectorShader } from '../shaders';
import { Clawd } from '../clawd';
import { ease, fbm2, lerp, rng, seg, smoothstep } from '../util';

const POND = new THREE.Vector2(6, 4);
const POND_R = 7.4;
const GROUND = 0.6; // meadow height along Clawd's path
const LAND = new THREE.Vector3(-15, GROUND, 2.5);
const EDGE = new THREE.Vector3(-4.6, GROUND, 2.8);

export function createNatureWorld(): { bloom: Shot; reflection: Shot } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf3c9a2);
  scene.fog = new THREE.FogExp2(0xf0c3a0, 0.0075);

  // Sky dome
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(180, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uSun: { value: new THREE.Vector3(-0.55, 0.28, -0.78).normalize() } },
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uSun; varying vec3 vP;
        void main(){
          vec3 d = normalize(vP); float y = d.y;
          vec3 top = vec3(0.36, 0.55, 0.85); vec3 hor = vec3(1.0, 0.78, 0.58); vec3 low = vec3(0.98, 0.62, 0.42);
          vec3 c = y > 0.0 ? mix(hor, top, pow(y, 0.55)) : mix(hor, low, pow(-y, 0.4));
          float s = max(dot(d, uSun), 0.0);
          c += vec3(1.0, 0.85, 0.6) * pow(s, 60.0) * 3.0 + vec3(1.0, 0.7, 0.45) * pow(s, 6.0) * 0.5;
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  scene.add(sky);

  // Lights
  const sun = new THREE.DirectionalLight(0xffd9b0, 3.2);
  sun.position.set(-40, 24, -50);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -45;
  sun.shadow.camera.right = 45;
  sun.shadow.camera.top = 45;
  sun.shadow.camera.bottom = -45;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 160;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.3;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xa9c6ff, 0x7a5a38, 0.75);
  scene.add(hemi);

  // ---- Terrain ----
  const N = 58;
  const CELL = 1.6;
  const half = (N * CELL) / 2;
  const heightAt = (x: number, z: number) => {
    let h = fbm2(x * 0.045 + 10, z * 0.045 + 3, 4) * 5 - 1.0;
    h += fbm2(x * 0.18, z * 0.18, 2) * 1.2;
    const dp = Math.hypot(x - POND.x, z - POND.y);
    // meadow path
    const meadow = smoothstep(16, 7, Math.abs(z - 2.5)) * smoothstep(-30, -22, x) * smoothstep(3, -1, x);
    h = lerp(h, GROUND, meadow);
    // pond basin + rim
    const rim = smoothstep(POND_R + 2.6, POND_R + 0.6, dp);
    h = lerp(h, GROUND - 0.2, rim);
    const basin = smoothstep(POND_R + 0.4, POND_R - 0.6, dp);
    h = lerp(h, -1.8, basin);
    return Math.max(h, -1.8);
  };
  const terrainGeo = new THREE.BoxGeometry(CELL, 1, CELL);
  const terrainMat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  const terrain = new THREE.InstancedMesh(terrainGeo, terrainMat, N * N);
  terrain.castShadow = true;
  terrain.receiveShadow = true;
  const tInfo: { x: number; z: number; h: number; delay: number }[] = [];
  const tr = rng(21);
  const cSand = new THREE.Color(0xd9b98a);
  const cGrass = new THREE.Color(0x7fae4f);
  const cGrass2 = new THREE.Color(0x5e8f3e);
  const cRock = new THREE.Color(0x8d7f6d);
  const cMoss = new THREE.Color(0xa8c35c);
  const col = new THREE.Color();
  let idx = 0;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x = i * CELL - half + CELL / 2;
      const z = j * CELL - half + CELL / 2;
      const h = heightAt(x, z);
      const d = Math.hypot(x - LAND.x, z - LAND.z);
      tInfo.push({ x, z, h, delay: d * 0.05 + tr() * 0.25 });
      const dp = Math.hypot(x - POND.x, z - POND.y);
      if (dp < POND_R + 1.2) col.copy(cSand).lerp(cGrass, smoothstep(POND_R - 0.5, POND_R + 1.2, dp));
      else if (h > 5.5) col.copy(cRock).lerp(cMoss, tr() * 0.5);
      else col.copy(tr() < 0.5 ? cGrass : cGrass2).lerp(cMoss, fbm2(x * 0.2, z * 0.2, 2) * 0.6);
      col.offsetHSL(0, 0, (tr() - 0.5) * 0.05);
      terrain.setColorAt(idx, col);
      idx++;
    }
  scene.add(terrain);

  // ---- Trees, shrubs, flowers (one instanced mesh of unit cubes) ----
  const deco: { pos: THREE.Vector3; size: THREE.Vector3; color: THREE.Color; tree: number; delay: number; sway: number }[] = [];
  const trees: { x: number; z: number; delay: number }[] = [];
  const dr = rng(44);
  const trunk = new THREE.Color(0x6e4a30);
  const greens = [0x3f7d3a, 0x4f9444, 0x2f6b34, 0x6aa84f].map((c) => new THREE.Color(c));
  for (let k = 0; k < 46; k++) {
    const x = (dr() - 0.5) * 80;
    const z = (dr() - 0.5) * 80;
    const dp = Math.hypot(x - POND.x, z - POND.y);
    const onPath = (Math.abs(z - 2.5) < 9 || (z > 5 && z < 32)) && x > -36 && x < 14;
    if (dp < POND_R + 4 || onPath || Math.abs(x) > 42 || Math.abs(z) > 42) continue;
    const h = heightAt(x, z);
    if (h < -0.5) continue;
    const s = 0.8 + dr() * 0.7;
    const delay = Math.hypot(x - LAND.x, z - LAND.z) * 0.05 + 0.8 + dr() * 0.6;
    const g = greens[Math.floor(dr() * greens.length)];
    trees.push({ x, z, delay });
    deco.push({ pos: new THREE.Vector3(x, h + 1.2 * s, z), size: new THREE.Vector3(0.9, 2.4 * s, 0.9), color: trunk, tree: 1, delay, sway: dr() });
    const layers = [3.8, 3.0, 2.2, 1.2];
    layers.forEach((w, li) => {
      deco.push({
        pos: new THREE.Vector3(x, h + 2.4 * s + li * 1.15 * s + 0.6 * s, z),
        size: new THREE.Vector3(w * s, 1.2 * s, w * s),
        color: g.clone().offsetHSL(0, 0, (dr() - 0.5) * 0.08),
        tree: 1,
        delay: delay + 0.12 * (li + 1),
        sway: dr(),
      });
    });
  }
  // shrubs & flowers
  const flowerCols = [0xff8d6b, 0xffc857, 0xff6f91, 0xf6f1e7, 0xda7758].map((c) => new THREE.Color(c));
  for (let k = 0; k < 220; k++) {
    const x = (dr() - 0.5) * 70;
    const z = (dr() - 0.5) * 70;
    const dp = Math.hypot(x - POND.x, z - POND.y);
    if (dp < POND_R + 0.8) continue;
    if (z > 5 && z < 30 && x > -34 && x < 12) continue;
    const h = heightAt(x, z);
    if (h < -0.4) continue;
    const isFlower = dr() < 0.55;
    const s = isFlower ? 0.28 + dr() * 0.25 : 0.6 + dr() * 0.9;
    deco.push({
      pos: new THREE.Vector3(x, h + 0.5 + s / 2, z),
      size: new THREE.Vector3(s, s, s),
      color: isFlower ? flowerCols[Math.floor(dr() * flowerCols.length)] : greens[Math.floor(dr() * greens.length)],
      tree: 0,
      delay: Math.hypot(x - LAND.x, z - LAND.z) * 0.05 + 0.5 + dr() * 1.5,
      sway: dr(),
    });
  }
  // voxel clouds
  for (let c = 0; c < 9; c++) {
    const cx = (dr() - 0.5) * 160;
    const cz = -40 - dr() * 80;
    const cy = 26 + dr() * 14;
    const n = 4 + Math.floor(dr() * 5);
    for (let k = 0; k < n; k++) {
      const w = 4 + dr() * 7;
      deco.push({
        pos: new THREE.Vector3(cx + (dr() - 0.5) * 14, cy + (dr() - 0.5) * 2.5, cz + (dr() - 0.5) * 6),
        size: new THREE.Vector3(w, 2.2 + dr() * 1.5, 3 + dr() * 3),
        color: new THREE.Color(0xfff2e6),
        tree: 2,
        delay: 0.4 + dr() * 1.2,
        sway: dr(),
      });
    }
  }
  const decoMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.85 }), deco.length);
  decoMesh.castShadow = true;
  decoMesh.receiveShadow = true;
  deco.forEach((d, i) => decoMesh.setColorAt(i, d.color));
  scene.add(decoMesh);

  // ---- Pond (planar reflection) ----
  const water = new Reflector(new THREE.CircleGeometry(POND_R + 0.9, 64), {
    clipBias: 0.003,
    textureWidth: 1024,
    textureHeight: 1024,
    color: 0x3a6f7a,
    shader: WaterReflectorShader,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.set(POND.x, -0.05, POND.y);
  scene.add(water);
  const waterU = (water.material as THREE.ShaderMaterial).uniforms;

  // Pollen motes
  const moteCount = 700;
  const mp = new Float32Array(moteCount * 3);
  const msd = new Float32Array(moteCount);
  const mr = rng(3);
  for (let i = 0; i < moteCount; i++) {
    mp[i * 3] = (mr() - 0.5) * 70;
    mp[i * 3 + 1] = 0.5 + mr() * 12;
    mp[i * 3 + 2] = (mr() - 0.5) * 60;
    msd[i] = mr();
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(msd, 1));
  const moteMat = MoteMaterial(new THREE.Color(0xffe3b0));
  scene.add(new THREE.Points(moteGeo, moteMat));

  // ---- Per-frame world growth ----
  const dummy = new THREE.Object3D();
  let lastGrow = -1;
  const growWorld = (t: number) => {
    // terrain rises 21.2 -> 25; after full growth, skip updates
    const g0 = 21.2;
    if (t > g0 + 5 && lastGrow > g0 + 5) return;
    lastGrow = t;
    for (let i = 0; i < tInfo.length; i++) {
      const c = tInfo[i];
      const u = seg(t, g0 + c.delay, g0 + c.delay + 0.75, ease.outBack);
      const h = Math.max(0.01, (c.h + 2.2) * u); // rise from -2.2 base
      dummy.position.set(c.x, -2.2 + h / 2, c.z);
      dummy.scale.set(1, h, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      terrain.setMatrixAt(i, dummy.matrix);
    }
    terrain.instanceMatrix.needsUpdate = true;
  };
  const updateDeco = (t: number) => {
    const g0 = 21.2;
    for (let i = 0; i < deco.length; i++) {
      const d = deco[i];
      const u = seg(t, g0 + d.delay, g0 + d.delay + 0.6, ease.outBack);
      const sway = d.tree === 1 ? Math.sin(t * 1.3 + d.sway * 9) * 0.02 : 0;
      dummy.position.copy(d.pos);
      if (d.tree === 2) dummy.position.x += Math.sin(t * 0.05 + d.sway) * 6 + t * 0.15;
      dummy.position.y = d.pos.y - (d.size.y / 2) * (1 - u);
      dummy.scale.copy(d.size).multiplyScalar(Math.max(0.001, u));
      dummy.rotation.set(0, 0, sway);
      dummy.updateMatrix();
      decoMesh.setMatrixAt(i, dummy.matrix);
    }
    decoMesh.instanceMatrix.needsUpdate = true;
  };
  growWorld(0);
  updateDeco(0);

  const enter = (ctx: FilmContext) => {
    scene.environment = ctx.envSky;
    scene.add(ctx.clawd.group);
    ctx.clawd.group.visible = true;
    ctx.clawd.group.rotation.set(0, 0, 0);
    ctx.clawd.group.scale.setScalar(0.5);
    ctx.clawd.assemble = 1;
    ctx.clawd.resetPose();
  };

  const tmp = new THREE.Vector3();
  let lastStep = -1;

  // ---------- Shot 3: Bloom (21 - 34) ----------
  const bloom: Shot = {
    name: 'bloom',
    start: 21,
    end: 34,
    scene,
    enter,
    update(t, lt, ctx) {
      const { camera, clawd, fx } = ctx;
      growWorld(t);
      updateDeco(t);
      waterU.uTime.value = t;
      moteMat.uniforms.uTime.value = t;
      moteMat.uniforms.uOpacity.value = 0.6;
      clawd.resetPose();

      // Clawd drifts down from the sky and lands at 25.1
      const landT = 25.1 - 21;
      let pos = LAND.clone();
      if (lt < landT) {
        const u = lt / landT;
        pos.y = lerp(34, GROUND, ease.inQuad(u));
        pos.x = LAND.x + Math.sin(u * 3.0) * 1.2 - (1 - u) * 6;
        clawd.pose.nubAngle = 1.0 - u * 0.4;
        clawd.pose.nubLift = 0.4;
        clawd.pose.legSwing = [0.35, 0.2, -0.2, -0.35].map((a, i) => a + Math.sin(t * 9 + i) * 0.12);
        clawd.pose.bodyTilt = Math.sin(t * 2.0) * 0.08;
        clawd.pose.squash = 1.08;
        clawd.pose.lookY = -0.7;
      } else if (lt < landT + 0.5) {
        const u = (lt - landT) / 0.5;
        clawd.pose.squash = lerp(0.66, 1, ease.outElastic(u));
        clawd.pose.nubAngle = lerp(0.9, 0, ease.outCubic(u));
        clawd.pose.lookY = -0.4 * (1 - u);
      } else if (lt < 9.4) {
        // walk to the pond edge 25.8 -> 30.4
        const u = seg(lt, landT + 0.7, 9.4, ease.inOutSine);
        pos.lerpVectors(LAND, EDGE, u);
        const phase = (t - 25.8) * (Math.PI / 0.5);
        const amp = smoothstep(0, 0.1, u) * smoothstep(1, 0.92, u);
        clawd.applyWalk(phase, amp);
        clawd.pose.bodyTilt += 0.05 * amp;
        // look around at the new world
        clawd.pose.lookX = Math.sin((t - 25.8) * 1.4) * 0.8;
        clawd.pose.lookY = 0.3 + Math.sin((t - 25.8) * 0.9) * 0.4;
        const step = Math.floor((t - 25.8) / 0.5);
        if (step !== lastStep) lastStep = step;
      } else {
        pos.copy(EDGE);
        clawd.idle(t);
        // curious lean toward the water
        const u = seg(lt, 9.6, 12.0, ease.inOutSine);
        clawd.pose.bodyPitch = 0.28 * u;
        clawd.pose.bodyTilt = 0.0;
        clawd.pose.lookX = lerp(0.6, 0.9, u);
        clawd.pose.lookY = lerp(0.2, -0.75, u);
        clawd.pose.nubAngle = 0.15 * u;
      }
      clawd.group.position.copy(pos);
      clawd.pose.eyeOpen = Math.min(clawd.pose.eyeOpen, Clawd.blinkAt(t, 3.6, 0.3, [25.7, 31.2]));

      // Camera
      const camA = pos.clone().add(new THREE.Vector3(-14, 5, 24)); // following the fall
      const lookA = pos.clone().add(new THREE.Vector3(2, 1, 0));
      const camB = new THREE.Vector3(LAND.x - 8, 4.2, 20); // landing medium
      const lookB = new THREE.Vector3(LAND.x + 1, 2.0, 2);
      const kB = seg(lt, 2.8, landT + 0.3, ease.inOutCubic);
      const cp = camA.lerp(camB, kB);
      const lp = lookA.lerp(lookB, kB);
      // truck with the walk, slightly ahead
      const kW = seg(lt, landT + 0.6, 9.4, ease.inOutSine);
      const camW = new THREE.Vector3(pos.x - 3, 2.8, 15);
      const lookW = new THREE.Vector3(pos.x + 3, 1.8, 2.5);
      cp.lerp(camW, kW);
      lp.lerp(lookW, kW);
      // arc round to the far side of the pond (so the water is in the foreground)
      const kArc = seg(lt, 9.2, 13.0, ease.inOutCubic);
      const ang = lerp(Math.PI * 0.5, Math.PI * 0.08, kArc);
      const camArc = new THREE.Vector3(EDGE.x + Math.cos(ang) * 16, lerp(2.8, 1.8, kArc), EDGE.z + Math.sin(ang) * 16);
      const lookArc = new THREE.Vector3(EDGE.x + 1, 1.6, EDGE.z);
      cp.lerp(camArc, kArc);
      lp.lerp(lookArc, kArc);
      camera.position.copy(cp);
      camera.lookAt(lp);
      camera.fov = lerp(50, 40, kB);
      sun.target.position.set(pos.x, 0, pos.z);

      fx.flash = seg(lt, 0, 0.9, (x) => 1 - ease.outCubic(x));
      fx.flashColor.setRGB(1, 0.97, 0.9);
      fx.bloom = 0.45;
      fx.bloomThreshold = 0.9;
      fx.vignette = 0.3;
      fx.grain = 0.035;
      fx.tint.setRGB(1.02, 0.99, 0.95);
    },
  };

  // ---------- Shot 4a: Reflection & dive (34 - 37.2) ----------
  const reflection: Shot = {
    name: 'reflection',
    start: 34,
    end: 37.2,
    scene,
    enter,
    update(t, lt, ctx) {
      const { camera, clawd, fx } = ctx;
      growWorld(t);
      updateDeco(t);
      waterU.uTime.value = t;
      moteMat.uniforms.uTime.value = t;
      clawd.resetPose();
      clawd.group.position.copy(EDGE);
      clawd.idle(t, 0.5);
      clawd.pose.bodyPitch = 0.08;
      clawd.pose.lookX = 0.9;
      clawd.pose.lookY = -0.8;
      // lift the front-right leg and dip it into the water at 35.6
      const dip = lt < 1.6 ? seg(lt, 0.4, 1.6, ease.inOutSine) : 1 - seg(lt, 1.9, 2.6, ease.inOutSine);
      clawd.pose.legSwing[3] = -0.9 * dip;
      clawd.pose.legStretch[3] = 1 + 1.1 * dip;
      clawd.pose.bodyTilt = 0.03 * dip;
      if (t >= 35.6 && t < 35.63) (waterU.uRipple.value as THREE.Vector4).set(EDGE.x + 3.6, EDGE.z, t, 1.0);
      // the surprise: eyes wide, tiny hop back as the ripple spreads
      if (t > 35.8 && t < 36.3) {
        const u = (t - 35.8) / 0.5;
        clawd.pose.bodyY = Math.sin(u * Math.PI) * 0.5;
        clawd.pose.eyeHappy = 0;
      }
      clawd.pose.eyeHappy = seg(t, 36.3, 36.9) * 0.9;
      clawd.pose.eyeOpen = Clawd.blinkAt(t, 100, 0, [34.9]);

      // Camera: low across the water, pushing toward the ripple, then plunge.
      const c0 = new THREE.Vector3(EDGE.x + 20, 1.4, EDGE.z + 4);
      const l0 = new THREE.Vector3(EDGE.x + 1, 1.6, EDGE.z);
      const c1 = new THREE.Vector3(EDGE.x + 15, 1.3, EDGE.z + 3);
      const l1 = new THREE.Vector3(EDGE.x + 4, 0.8, EDGE.z);
      const c2 = new THREE.Vector3(EDGE.x + 7.4, -0.4, EDGE.z + 0.3);
      const l2 = new THREE.Vector3(EDGE.x + 7.2, -4, EDGE.z - 0.2);
      const k1 = seg(lt, 0, 2.2, ease.inOutSine);
      const k2 = seg(lt, 2.35, 3.2, ease.inCubic);
      tmp.lerpVectors(c0, c1, k1).lerp(c2, k2);
      camera.position.copy(tmp);
      camera.lookAt(l0.clone().lerp(l1, k1).lerp(l2, k2));
      camera.fov = lerp(38, 60, k2);

      fx.bloom = 0.45;
      fx.bloomThreshold = 0.9;
      fx.flash = seg(lt, 2.95, 3.2, ease.inQuad);
      fx.flashColor.setRGB(0.75, 0.93, 1.0);
      fx.tint.setRGB(1.02, 0.99, 0.95);
    },
  };

  return { bloom, reflection };
}

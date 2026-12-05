import * as THREE from 'three';
import type { FilmContext, Shot } from '../engine';
import { BubbleMaterial, CausticsMaterial, MoteMaterial, ShaftMaterial } from '../shaders';
import { Clawd } from '../clawd';
import { ease, fbm2, lerp, rng, seg, smoothstep } from '../util';

export function createUnderwaterWorld(): { dive: Shot; ascend: Shot } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06293a);
  scene.fog = new THREE.FogExp2(0x07354a, 0.016);

  const sun = new THREE.DirectionalLight(0xbfefff, 1.3);
  sun.position.set(6, 40, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -30;
  sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30;
  sun.shadow.camera.bottom = -30;
  sun.shadow.camera.far = 120;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.3;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0x5fb8d8, 0x12303a, 0.5));
  const keyUnder = new THREE.PointLight(0xfff1e2, 45, 30, 1.8);
  keyUnder.position.set(0, 6, 6);
  scene.add(keyUnder);

  // Seabed (voxel sand)
  const N = 50;
  const CELL = 1.6;
  const half = (N * CELL) / 2;
  const seabed = new THREE.InstancedMesh(
    new THREE.BoxGeometry(CELL, 1, CELL),
    new THREE.MeshStandardMaterial({ roughness: 0.95 }),
    N * N,
  );
  seabed.receiveShadow = true;
  seabed.castShadow = true;
  const d = new THREE.Object3D();
  const c = new THREE.Color();
  const r = rng(77);
  const sandA = new THREE.Color(0xc9b48d);
  const sandB = new THREE.Color(0x9ea784);
  let k = 0;
  const bedH = (x: number, z: number) => {
    let h = fbm2(x * 0.08 + 5, z * 0.08, 3) * 3.5 - 1.5;
    h = lerp(h, 0, smoothstep(14, 6, Math.hypot(x - 4, z))); // flat arena around Clawd's path
    return h;
  };
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x = i * CELL - half + CELL / 2;
      const z = j * CELL - half + CELL / 2;
      const h = bedH(x, z);
      d.position.set(x, -3 + (h + 3) / 2, z);
      d.scale.set(1, h + 3, 1);
      d.updateMatrix();
      seabed.setMatrixAt(k, d.matrix);
      c.copy(sandA).lerp(sandB, fbm2(x * 0.15, z * 0.15, 2)).offsetHSL(0, 0, (r() - 0.5) * 0.04);
      seabed.setColorAt(k, c);
      k++;
    }
  scene.add(seabed);

  // Coral: clustered voxel columns in warm colours (Clawd's palette family)
  const coralCols = [0xff7a59, 0xff9f7a, 0xe85d8a, 0xffc16b, 0xb565d9, 0x4fd1c5].map((h) => new THREE.Color(h));
  const corals: { pos: THREE.Vector3; size: THREE.Vector3; col: THREE.Color; sway: number }[] = [];
  for (let n = 0; n < 60; n++) {
    const cx = (r() - 0.5) * 60;
    const cz = (r() - 0.5) * 60;
    if ((Math.abs(cz) < 4.5 || (cz > 4 && cz < 30)) && cx > -12 && cx < 22) continue; // keep the walkway & camera lane clear
    const base = bedH(cx, cz);
    const col = coralCols[Math.floor(r() * coralCols.length)];
    const branches = 3 + Math.floor(r() * 6);
    for (let b = 0; b < branches; b++) {
      const bx = cx + (r() - 0.5) * 3;
      const bz = cz + (r() - 0.5) * 3;
      const hgt = 1 + r() * 4.5;
      const w = 0.5 + r() * 0.8;
      corals.push({ pos: new THREE.Vector3(bx, base + hgt / 2, bz), size: new THREE.Vector3(w, hgt, w), col: col.clone().offsetHSL((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.1), sway: r() });
      if (r() < 0.6) corals.push({ pos: new THREE.Vector3(bx + (r() - 0.5) * 1.2, base + hgt + 0.4, bz + (r() - 0.5) * 1.2), size: new THREE.Vector3(w * 1.6, 0.6, w * 1.6), col: col.clone().offsetHSL(0, 0.05, 0.08), sway: r() });
    }
  }
  const coralMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), corals.length);
  coralMesh.castShadow = true;
  coralMesh.receiveShadow = true;
  corals.forEach((cc, i) => {
    d.position.copy(cc.pos);
    d.scale.copy(cc.size);
    d.rotation.set(0, 0, 0);
    d.updateMatrix();
    coralMesh.setMatrixAt(i, d.matrix);
    coralMesh.setColorAt(i, cc.col);
  });
  scene.add(coralMesh);

  // Caustics overlay
  const causticsMat = CausticsMaterial();
  const caustics = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), causticsMat);
  caustics.rotation.x = -Math.PI / 2;
  caustics.position.y = 0.52;
  scene.add(caustics);

  // Light shafts
  const shaftMat = ShaftMaterial(new THREE.Color(0x9fe3ff));
  const shafts = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const g = new THREE.CylinderGeometry(0.6 + r() * 1.2, 2.5 + r() * 3, 40, 24, 1, true);
    const m = new THREE.Mesh(g, shaftMat);
    m.position.set((r() - 0.5) * 30 + 4, 18, (r() - 0.5) * 24 - 4);
    m.rotation.z = (r() - 0.5) * 0.25;
    m.rotation.x = (r() - 0.5) * 0.25;
    shafts.add(m);
  }
  scene.add(shafts);

  // Bubbles & plankton
  const bub = 320;
  const bp = new Float32Array(bub * 3);
  const bs = new Float32Array(bub);
  for (let i = 0; i < bub; i++) {
    bp[i * 3] = (r() - 0.5) * 50 + 4;
    bp[i * 3 + 1] = r() * 24;
    bp[i * 3 + 2] = (r() - 0.5) * 40;
    bs[i] = r();
  }
  const bgeo = new THREE.BufferGeometry();
  bgeo.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  bgeo.setAttribute('aSeed', new THREE.BufferAttribute(bs, 1));
  const bubbleMat = BubbleMaterial();
  scene.add(new THREE.Points(bgeo, bubbleMat));
  const plank = 900;
  const pp = new Float32Array(plank * 3);
  const ps = new Float32Array(plank);
  for (let i = 0; i < plank; i++) {
    pp[i * 3] = (r() - 0.5) * 60 + 4;
    pp[i * 3 + 1] = r() * 26;
    pp[i * 3 + 2] = (r() - 0.5) * 50;
    ps[i] = r();
  }
  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  pgeo.setAttribute('aSeed', new THREE.BufferAttribute(ps, 1));
  const moteMat = MoteMaterial(new THREE.Color(0xa8f0ff));
  scene.add(new THREE.Points(pgeo, moteMat));

  // Fish school (flattened voxels) orbiting a moving centre
  const FISH = 140;
  const fish = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.9, 0.42, 0.18),
    new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.3 }),
    FISH,
  );
  fish.castShadow = true;
  const fishInfo: { a: number; rad: number; y: number; sp: number; seed: number }[] = [];
  const fishCols = [0xffd36b, 0x7fd7ff, 0xffffff, 0xff9c6b];
  for (let i = 0; i < FISH; i++) {
    fishInfo.push({ a: r() * Math.PI * 2, rad: 3 + r() * 5, y: 1.5 + r() * 5, sp: 0.5 + r() * 0.6, seed: r() });
    fish.setColorAt(i, new THREE.Color(fishCols[Math.floor(r() * fishCols.length)]));
  }
  scene.add(fish);
  const schoolCentre = new THREE.Vector3();
  const updateFish = (t: number, centre: THREE.Vector3) => {
    schoolCentre.lerp(centre, 0.1);
    for (let i = 0; i < FISH; i++) {
      const f = fishInfo[i];
      const a = f.a + t * f.sp;
      const rad = f.rad + Math.sin(t * 0.8 + f.seed * 9) * 0.8;
      const x = schoolCentre.x + Math.cos(a) * rad;
      const z = schoolCentre.z + Math.sin(a) * rad * 0.7;
      const y = f.y + Math.sin(t * 1.4 + f.seed * 20) * 0.5;
      d.position.set(x, y, z);
      d.rotation.set(0, -a + Math.PI, Math.sin(t * 6 + f.seed * 30) * 0.1);
      d.scale.set(0.4 + f.seed * 0.3, 0.4 + f.seed * 0.3, 0.6);
      d.updateMatrix();
      fish.setMatrixAt(i, d.matrix);
    }
    fish.instanceMatrix.needsUpdate = true;
  };

  const enter = (ctx: FilmContext) => {
    scene.environment = ctx.envSea;
    scene.add(ctx.clawd.group);
    ctx.clawd.group.visible = true;
    ctx.clawd.group.rotation.set(0, 0, 0);
    ctx.clawd.group.scale.setScalar(0.5);
    ctx.clawd.assemble = 1;
    ctx.clawd.resetPose();
  };

  const updateCommon = (t: number) => {
    causticsMat.uniforms.uTime.value = t;
    shaftMat.uniforms.uTime.value = t;
    bubbleMat.uniforms.uTime.value = t;
    moteMat.uniforms.uTime.value = t;
    moteMat.uniforms.uOpacity.value = 0.5;
    // coral sway
    for (let i = 0; i < corals.length; i++) {
      const cc = corals[i];
      d.position.copy(cc.pos);
      d.scale.copy(cc.size);
      d.rotation.set(0, 0, Math.sin(t * 0.9 + cc.sway * 10) * 0.04);
      d.updateMatrix();
      coralMesh.setMatrixAt(i, d.matrix);
    }
    coralMesh.instanceMatrix.needsUpdate = true;
  };

  const SEABED_Y = 0.5;

  // ---------- Shot 4b: Dive & scuttle (37.2 - 45) ----------
  const dive: Shot = {
    name: 'dive',
    start: 37.2,
    end: 45,
    scene,
    enter,
    update(t, lt, ctx) {
      const { camera, clawd, fx } = ctx;
      updateCommon(t);
      clawd.resetPose();
      const pos = new THREE.Vector3(0, SEABED_Y, 0);
      // Sink 37.2 -> 39.8 with a slow tumble, legs trailing
      const sinkEnd = 2.6;
      if (lt < sinkEnd) {
        const u = lt / sinkEnd;
        pos.y = lerp(20, SEABED_Y, ease.inOutSine(u));
        pos.x = Math.sin(u * 2.5) * 1.5;
        clawd.group.rotation.z = Math.sin(u * Math.PI) * 0.35;
        clawd.group.rotation.y = lerp(-0.4, 0.1, u);
        clawd.pose.legSwing = [0.5, 0.3, -0.3, -0.5].map((a, i) => a * (1 - u * 0.5) + Math.sin(t * 5 + i) * 0.1);
        clawd.pose.nubAngle = 0.8 * (1 - u) + 0.1;
        clawd.pose.nubLift = 0.3;
        clawd.pose.squash = 1.06;
        clawd.pose.eyeOpen = 1;
        clawd.pose.lookY = -0.4;
      } else if (lt < sinkEnd + 0.5) {
        const u = (lt - sinkEnd) / 0.5;
        clawd.group.rotation.set(0, 0, 0);
        clawd.pose.squash = lerp(0.7, 1, ease.outElastic(u));
        clawd.pose.lookX = -0.6;
      } else if (lt < 6.9) {
        // the crab moment: sideways scuttle along +x, facing the camera
        const u = seg(lt, sinkEnd + 0.7, 6.9, ease.inOutSine);
        pos.x = lerp(0, 11, u);
        const phase = (t - 40.5) * (Math.PI / 0.32);
        const amp = smoothstep(0, 0.1, u) * smoothstep(1, 0.9, u);
        clawd.applyWalk(phase, amp);
        clawd.pose.bodyTilt += 0.1 * amp;
        clawd.pose.eyeHappy = 0.9;
        clawd.pose.nubAngle = 0.5 + Math.sin(phase) * 0.25 * amp;
        clawd.pose.lookX = 0.8;
      } else {
        pos.x = 11;
        clawd.idle(t, 0.7);
        clawd.pose.eyeHappy = lerp(0.9, 0.0, seg(lt, 7.0, 7.6));
        // notice the light above
        const u = seg(lt, 7.0, 7.8, ease.inOutSine);
        clawd.pose.lookY = 0.95 * u;
        clawd.pose.bodyPitch = -0.22 * u;
        clawd.pose.nubAngle = 0.3 * u;
      }
      clawd.group.position.copy(pos);
      clawd.pose.eyeOpen = Math.min(clawd.pose.eyeOpen, Clawd.blinkAt(t, 3.3, 0.9, [40.1]));
      updateFish(t, pos.clone().add(new THREE.Vector3(0, 2, -3)));
      keyUnder.position.set(pos.x, pos.y + 6, pos.z + 6);
      sun.target.position.set(pos.x, 0, pos.z);

      // Camera: from just under the surface looking down at the sinking Clawd, descending with him
      const cSink = new THREE.Vector3(pos.x + 5, pos.y + 6, pos.z + 16);
      const lSink = pos.clone().add(new THREE.Vector3(0, 1, 0));
      const cLow = new THREE.Vector3(pos.x - 2, 2.2, 15); // low side shot for the scuttle
      const lLow = new THREE.Vector3(pos.x + 2, 2.0, 0);
      const kLow = seg(lt, sinkEnd - 0.4, sinkEnd + 1.2, ease.inOutCubic);
      const cp = cSink.lerp(cLow, kLow);
      const lp = lSink.lerp(lLow, kLow);
      // tilt up to the light at the end
      const kUp = seg(lt, 7.0, 7.8, ease.inOutSine);
      const cUp = new THREE.Vector3(pos.x - 5, 1.6, 13);
      const lUp = new THREE.Vector3(pos.x + 1, 8, -2);
      cp.lerp(cUp, kUp);
      lp.lerp(lUp, kUp);
      camera.position.copy(cp);
      camera.lookAt(lp);
      camera.fov = lerp(48, 42, kLow);

      fx.flash = seg(lt, 0, 0.7, (x) => 1 - ease.outCubic(x));
      fx.flashColor.setRGB(0.75, 0.93, 1.0);
      fx.bloom = 0.7;
      fx.bloomThreshold = 0.75;
      fx.vignette = 0.42;
      fx.aberration = 0.004;
      fx.tint.setRGB(1.0, 1.0, 1.0);
    },
  };

  // ---------- Shot 5a: Ascend through the surface (45 - 47.1) ----------
  const ascend: Shot = {
    name: 'ascend',
    start: 45,
    end: 47.1,
    scene,
    enter,
    update(t, lt, ctx) {
      const { camera, clawd, fx } = ctx;
      updateCommon(t);
      clawd.resetPose();
      const u = lt / 2.1;
      const pos = new THREE.Vector3(11, lerp(SEABED_Y, 30, ease.inCubic(u)), 0);
      // crouch & kick off
      if (u < 0.12) clawd.pose.squash = lerp(1, 0.78, ease.outQuad(u / 0.12));
      else clawd.pose.squash = lerp(1.2, 1.05, seg(u, 0.12, 0.5));
      const kick = Math.sin(t * 22);
      clawd.pose.legSwing = [0.5, -0.5, 0.5, -0.5].map((a) => a * kick * 0.6 * smoothstep(0.1, 0.3, u));
      clawd.pose.nubAngle = 1.3 * smoothstep(0.1, 0.4, u);
      clawd.pose.nubLift = 0.5 * smoothstep(0.1, 0.4, u);
      clawd.pose.lookY = 1;
      clawd.pose.bodyPitch = -0.35;
      clawd.group.position.copy(pos);
      updateFish(t, new THREE.Vector3(11, 3, -2));
      keyUnder.position.set(pos.x, pos.y + 3, pos.z + 6);

      // Camera: below, looking up along the rising Clawd toward the bright surface
      const cp = new THREE.Vector3(11 - 3, Math.max(SEABED_Y + 1.2, pos.y - 10), 12);
      camera.position.copy(cp);
      camera.lookAt(pos.clone().add(new THREE.Vector3(0, 3, -2)));
      camera.fov = lerp(42, 62, ease.inQuad(u));

      fx.flash = seg(lt, 1.75, 2.1, ease.inQuad);
      fx.flashColor.setRGB(1, 1, 1);
      fx.bloom = lerp(0.7, 1.4, u);
      fx.bloomThreshold = 0.7;
      fx.shake = u > 0.7 ? 0.02 * (u - 0.7) : 0;
      fx.tint.setRGB(1.0, 1.0, 1.0);
    },
  };

  return { dive, ascend };
}

import * as THREE from 'three';
import type { FilmContext, Shot } from '../engine';
import { StarMaterial, MoteMaterial } from '../shaders';
import { Clawd, clawdPixelMap } from '../clawd';
import { ease, lerp, rng, seg, smoothstep } from '../util';

export function createSkyWorld(): { constellation: Shot } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070f);
  scene.fog = new THREE.FogExp2(0x070a16, 0.004);

  const moon = new THREE.DirectionalLight(0xbcd1ff, 1.0);
  moon.position.set(-20, 30, 10);
  scene.add(moon);
  scene.add(new THREE.HemisphereLight(0x3a4a7a, 0x0a0c16, 0.6));
  const warm = new THREE.PointLight(0xffa36b, 0, 60, 1.5);
  warm.position.set(0, 4, -20);
  scene.add(warm);

  // Stars: background field + constellation members.
  const pix = clawdPixelMap();
  const PIX_SCALE = 6.5;
  const PER_PIXEL = 14;
  const BG = 5000;
  const total = BG + pix.length * PER_PIXEL;
  const pos = new Float32Array(total * 3);
  const target = new Float32Array(total * 3);
  const delay = new Float32Array(total);
  const seed = new Float32Array(total);
  const kind = new Float32Array(total);
  const r = rng(13);
  const CONST_Z = -48;
  const CONST_Y = 21;
  let i = 0;
  const putSphere = (idx: number, rad: number) => {
    const th = r() * Math.PI * 2;
    const ph = Math.acos(2 * r() - 1);
    pos[idx * 3] = Math.sin(ph) * Math.cos(th) * rad;
    pos[idx * 3 + 1] = Math.abs(Math.cos(ph)) * rad * 0.9 - 6;
    pos[idx * 3 + 2] = Math.sin(ph) * Math.sin(th) * rad;
  };
  for (; i < BG; i++) {
    putSphere(i, 90 + r() * 60);
    target[i * 3] = pos[i * 3];
    target[i * 3 + 1] = pos[i * 3 + 1];
    target[i * 3 + 2] = pos[i * 3 + 2];
    delay[i] = 1;
    seed[i] = r();
    kind[i] = 0;
  }
  for (const p of pix) {
    for (let k = 0; k < PER_PIXEL; k++, i++) {
      putSphere(i, 60 + r() * 70);
      // jitter inside the pixel cell so each pixel is a tight cluster
      const jx = (r() - 0.5) * 0.8;
      const jy = (r() - 0.5) * 0.8;
      target[i * 3] = p.x * PIX_SCALE + jx * PIX_SCALE;
      target[i * 3 + 1] = (p.y - 4) * PIX_SCALE + CONST_Y + jy * PIX_SCALE;
      target[i * 3 + 2] = CONST_Z + (r() - 0.5) * 2;
      delay[i] = r();
      seed[i] = r();
      kind[i] = p.kind === 2 ? 2 : 1;
    }
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sg.setAttribute('aTarget', new THREE.BufferAttribute(target, 3));
  sg.setAttribute('aDelay', new THREE.BufferAttribute(delay, 1));
  sg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  sg.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
  const starMat = StarMaterial();
  const stars = new THREE.Points(sg, starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  // Big soft moon
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(7, 48),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xe9eef8).multiplyScalar(1.3), fog: false }),
  );
  moonDisc.position.set(-70, 40, -120);
  moonDisc.lookAt(0, 0, 0);
  scene.add(moonDisc);

  // Falling water drops right after the surface break (short-lived)
  const DROPS = 260;
  const dp = new Float32Array(DROPS * 3);
  const ds = new Float32Array(DROPS);
  for (let k = 0; k < DROPS; k++) {
    dp[k * 3] = (r() - 0.5) * 6;
    dp[k * 3 + 1] = r() * 6;
    dp[k * 3 + 2] = (r() - 0.5) * 6;
    ds[k] = r();
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  dg.setAttribute('aSeed', new THREE.BufferAttribute(ds, 1));
  const dropMat = MoteMaterial(new THREE.Color(0xbfe4ff));
  const drops = new THREE.Points(dg, dropMat);
  scene.add(drops);

  // A thin, dark sea plane far below with a faint moon path
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    new THREE.MeshStandardMaterial({ color: 0x06111f, roughness: 0.25, metalness: 0.6 }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -40;
  scene.add(sea);

  const enter = (ctx: FilmContext) => {
    scene.environment = ctx.envDark;
    scene.add(ctx.clawd.group);
    ctx.clawd.group.visible = true;
    ctx.clawd.group.rotation.set(0, 0, 0);
    ctx.clawd.group.scale.setScalar(1);
    ctx.clawd.assemble = 1;
    ctx.clawd.resetPose();
  };

  const constellation: Shot = {
    name: 'constellation',
    start: 47.1,
    end: 55,
    scene,
    enter,
    update(t, lt, ctx) {
      const { camera, clawd, fx } = ctx;
      starMat.uniforms.uTime.value = t;
      starMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
      dropMat.uniforms.uTime.value = t;
      clawd.resetPose();

      // Clawd bursts out of the sea (bottom of frame) and decelerates to a float.
      const rise = seg(lt, 0, 2.4, ease.outCubic);
      const pos = new THREE.Vector3(0, lerp(-38, 0, rise), 0);
      pos.y += Math.sin(t * 1.1) * 0.35 * smoothstep(1.5, 2.6, lt);
      clawd.group.position.copy(pos);
      clawd.group.rotation.z = Math.sin(t * 0.7) * 0.05;
      clawd.pose.nubAngle = lerp(1.3, 0.35, seg(lt, 0.6, 2.4, ease.inOutSine)) + Math.sin(t * 1.1 + 1) * 0.05;
      clawd.pose.nubLift = 0.25;
      clawd.pose.legSwing = [0.3, 0.15, -0.15, -0.3].map((a, i) => a + Math.sin(t * 1.3 + i) * 0.08);
      clawd.pose.lookY = lerp(1.0, 0.35, seg(lt, 1.0, 2.8));
      clawd.pose.bodyPitch = lerp(-0.3, 0.0, seg(lt, 0.8, 2.6));
      // once the constellation locks in, Clawd turns to face it and shares a blink with it.
      const faceIt = seg(lt, 4.2, 5.6, ease.inOutSine);
      clawd.group.rotation.y = lerp(0, Math.PI * 0.55, faceIt);
      clawd.pose.lookY = lerp(clawd.pose.lookY, 0.5, faceIt);
      clawd.pose.eyeHappy = seg(t, 53.4, 53.9) * 0.8;
      const blink = Clawd.blinkAt(t, 100, 0, [49.3, 53.2]);
      clawd.pose.eyeOpen = blink;
      starMat.uniforms.uBlink.value = lerp(1, 0.08, 1 - Clawd.blinkAt(t, 100, 0, [53.2]));

      // Drops fall away from the breach point
      drops.position.set(pos.x, pos.y - lt * 9 + 4, pos.z);
      dropMat.uniforms.uOpacity.value = 1 - seg(lt, 0.4, 1.6);

      // Constellation forms 49.0 -> 52.0
      const morph = seg(t, 49.0, 52.2, ease.inOutSine);
      starMat.uniforms.uMorph.value = morph;
      starMat.uniforms.uGlow.value = 1 + morph * 0.6;
      warm.intensity = morph * 90;

      // Camera: from below (looking up at the breach) to a frontal shot framing Clawd against his constellation.
      const c0 = new THREE.Vector3(2, -30, 14);
      const l0 = new THREE.Vector3(0, -12, 0);
      const c1 = new THREE.Vector3(1.5, 3.5, 20);
      const l1 = new THREE.Vector3(0, 5, 0);
      const c2 = new THREE.Vector3(0, 2, 34);
      const l2 = new THREE.Vector3(0, 17, -30);
      const k1 = seg(lt, 0.1, 2.8, ease.inOutCubic);
      const k2 = seg(lt, 2.6, 6.5, ease.inOutSine);
      const cp = c0.clone().lerp(c1, k1).lerp(c2, k2);
      const lp = l0.clone().lerp(l1, k1).lerp(l2, k2);
      // final slow push toward the constellation (pre-echo of the floor glyph)
      const k3 = seg(lt, 6.6, 7.9, ease.inCubic);
      cp.lerp(new THREE.Vector3(0, 10, 8), k3);
      camera.position.copy(cp);
      camera.lookAt(lp);
      camera.fov = lerp(58, 45, k1);

      fx.flash = seg(lt, 0, 0.6, (x) => 1 - ease.outCubic(x));
      fx.flashColor.setRGB(1, 1, 1);
      if (lt > 7.5) {
        fx.flash = Math.max(fx.flash, seg(lt, 7.5, 7.9, ease.inQuad));
        fx.flashColor.setRGB(1, 0.97, 0.92);
      }
      fx.bloom = lerp(0.55, 0.8, morph);
      fx.bloomThreshold = 0.85;
      fx.vignette = 0.4;
      fx.grain = 0.05;
      fx.tint.setRGB(0.96, 0.98, 1.05);
    },
  };

  return { constellation };
}

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { FilmContext, Shot } from '../engine';
import { TerminalFloorMaterial, MoteMaterial } from '../shaders';
import { Clawd, CLAWD_ORANGE } from '../clawd';
import { clamp, ease, lerp, remap, rng, seg, smoothstep } from '../util';

const CLAWD_X = -8; // where Clawd is born
const CARET_X = 14;

export function createTerminalWorld(): { genesis: Shot; terminal: Shot; finale: Shot } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030305);
  scene.fog = new THREE.FogExp2(0x030305, 0.012);

  // Floor
  const floorMat = TerminalFloorMaterial();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 1, 1), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = false;
  scene.add(floor);
  // A separate shadow-catcher so Clawd casts a soft contact shadow onto the glass.
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.55 }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.position.y = 0.01;
  catcher.receiveShadow = true;
  scene.add(catcher);

  // Lights
  const key = new THREE.SpotLight(0xffe2c4, 0, 80, 0.55, 0.5, 1.2);
  key.position.set(CLAWD_X + 6, 18, 12);
  key.target.position.set(CLAWD_X, 2, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  key.shadow.radius = 4;
  scene.add(key, key.target);
  const rim = new THREE.SpotLight(0x6fa8ff, 0, 80, 0.7, 0.6, 1.2);
  rim.position.set(CLAWD_X - 10, 10, -14);
  rim.target.position.set(CLAWD_X, 3, 0);
  scene.add(rim, rim.target);
  const fill = new THREE.HemisphereLight(0x3a3f55, 0x0a0a0c, 0);
  scene.add(fill);
  const accent = new THREE.PointLight(CLAWD_ORANGE, 0, 40, 1.5);
  accent.position.set(CARET_X, 2, 0);
  scene.add(accent);

  // Seed cube (the very first voxel)
  const seedGeo = new RoundedBoxGeometry(0.98, 0.98, 0.98, 2, 0.09);
  const seed = new THREE.Mesh(
    seedGeo,
    new THREE.MeshPhysicalMaterial({ color: CLAWD_ORANGE, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
  );
  seed.castShadow = true;
  scene.add(seed);

  // Dust motes
  const moteCount = 500;
  const mp = new Float32Array(moteCount * 3);
  const ms = new Float32Array(moteCount);
  const r = rng(99);
  for (let i = 0; i < moteCount; i++) {
    mp[i * 3] = (r() - 0.5) * 60;
    mp[i * 3 + 1] = r() * 16;
    mp[i * 3 + 2] = (r() - 0.5) * 40;
    ms[i] = r();
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(ms, 1));
  const moteMat = MoteMaterial(new THREE.Color(0xffc9a0));
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // Terminal panes: glass slabs with abstract glowing bars (no text).
  const paneGroup = new THREE.Group();
  paneGroup.position.set(CARET_X, 0, 0);
  scene.add(paneGroup);
  const PANES = 34;
  const paneGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0c0f16,
    roughness: 0.15,
    metalness: 0.2,
    transparent: true,
    opacity: 0.82,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.5,
  });
  const barMatA = new THREE.MeshBasicMaterial({ color: new THREE.Color(CLAWD_ORANGE).multiplyScalar(2.2) });
  const barMatB = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x8fb8ff).multiplyScalar(1.6) });
  const barMatC = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xd8d2c4).multiplyScalar(0.9) });
  const paneGeo = new RoundedBoxGeometry(7, 4.2, 0.18, 2, 0.25);
  const panes: { g: THREE.Group; i: number; radius: number; angle: number; height: number; bars: THREE.Mesh[] }[] = [];
  const pr = rng(5);
  for (let i = 0; i < PANES; i++) {
    const g = new THREE.Group();
    const slab = new THREE.Mesh(paneGeo, paneGlass);
    slab.castShadow = false;
    g.add(slab);
    // Title bar dots
    const dot = new THREE.BoxGeometry(0.28, 0.28, 0.06);
    [0xff6b5e, 0xffc14a, 0x5bd67a].forEach((c, k) => {
      const d = new THREE.Mesh(dot, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.4) }));
      d.position.set(-3.0 + k * 0.45, 1.65, 0.12);
      g.add(d);
    });
    const bars: THREE.Mesh[] = [];
    const rows = 5;
    for (let rI = 0; rI < rows; rI++) {
      const w = 1.2 + pr() * 3.8;
      const indent = pr() < 0.4 ? 0.8 : 0;
      const mat = pr() < 0.25 ? barMatA : pr() < 0.6 ? barMatB : barMatC;
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 0.05), mat);
      b.position.set(-3.1 + indent + w / 2, 1.0 - rI * 0.5, 0.12);
      g.add(b);
      bars.push(b);
    }
    const radius = 7 + i * 0.32;
    const angle = i * 0.62;
    const height = 2.6 + i * 0.62;
    panes.push({ g, i, radius, angle, height, bars });
    paneGroup.add(g);
  }

  const ripples: THREE.Vector3[] = floorMat.uniforms.uRipples.value as THREE.Vector3[];
  let rippleIdx = 0;
  let lastStep = -1;
  const addRipple = (x: number, z: number, t: number) => {
    ripples[rippleIdx % 8].set(x, z, t);
    rippleIdx++;
  };

  const tmpV = new THREE.Vector3();

  const setLights = (power: number, s1: number) => {
    key.intensity = lerp(70 * s1, 90, power);
    rim.intensity = lerp(30 * s1, 45, power);
    fill.intensity = lerp(0.05, 0.6, power);
    floorMat.uniforms.uPower.value = power;
  };

  // ---------- Shared enter ----------
  const enter = (ctx: FilmContext) => {
    scene.environment = ctx.envDark;
    scene.add(ctx.clawd.group);
    ctx.clawd.group.rotation.set(0, 0, 0);
    ctx.clawd.group.scale.setScalar(1);
    ctx.clawd.resetPose();
  };

  // ---------- Shot 1: Genesis (0 - 9.5) ----------
  const genesis: Shot = {
    name: 'genesis',
    start: 0,
    end: 9.5,
    scene,
    enter,
    update(t, lt, ctx) {
      const { camera, clawd, fx } = ctx;
      paneGroup.visible = false;
      floorMat.uniforms.uTime.value = t;
      floorMat.uniforms.uGlyphMix.value = 0;
      floorMat.uniforms.uCaret.value = 0;
      moteMat.uniforms.uTime.value = t;
      moteMat.uniforms.uOpacity.value = 0.35;
      clawd.group.position.set(CLAWD_X, 0, 0);

      // Lights ramp in with the first cube
      const s1 = seg(lt, 0.2, 1.4, ease.outCubic);
      setLights(0, s1);
      key.target.position.set(CLAWD_X, 2, 0);
      accent.intensity = 0;

      // Seed cube drop & bounce
      const landing = new THREE.Vector3(CLAWD_X - 3.5, 0.49, 0.5); // matches leg0 front-bottom voxel
      let y = 14;
      let sq = 1;
      if (lt < 1.05) y = lerp(14, 0.49, ease.inQuad(lt / 1.05));
      else if (lt < 1.55) {
        const u = (lt - 1.05) / 0.5;
        y = 0.49 + Math.sin(u * Math.PI) * 1.6;
        sq = u < 0.15 ? lerp(0.6, 1.15, u / 0.15) : 1.15 - (u - 0.15) * 0.2;
      } else if (lt < 1.85) {
        const u = (lt - 1.55) / 0.3;
        y = 0.49 + Math.sin(u * Math.PI) * 0.45;
      } else if (lt < 2.05) {
        const u = (lt - 1.85) / 0.2;
        y = 0.49 + Math.sin(u * Math.PI) * 0.1;
      }
      if (lt >= 1.05 && lt < 1.08) addRipple(landing.x, landing.z, 1.05);
      if (lt >= 1.55 && lt < 1.58) addRipple(landing.x, landing.z, 1.55);
      seed.position.set(landing.x, y, landing.z);
      seed.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      seed.rotation.y = lt < 1.05 ? lt * 3 : 0;
      seed.rotation.x = lt < 1.05 ? lt * 2 : 0;

      // Assembly 2.9 -> 6.6
      const asm = seg(lt, 2.9, 6.6, ease.inOutSine);
      clawd.assemble = asm;
      seed.visible = asm <= 0;
      if (asm > 0) {
        // the seed is voxel 0 of leg0 → force its start at the landing point
        const v = clawd.voxels.find((vv) => vv.part === 'leg0' && vv.local.y < 1 && vv.local.z > 0);
        if (v) {
          v.start.set(landing.x - CLAWD_X, 0.49, landing.z);
          v.arc.set(0, 0.0, 0);
          v.delay = 0;
        }
      }
      clawd.pose.eyeOpen = Clawd.blinkAt(t, 4.1, 0.6, [7.3, 7.52]);
      // small hop at 7.3 (surprise at being alive)
      if (lt > 7.25 && lt < 7.75) {
        const u = (lt - 7.25) / 0.5;
        clawd.pose.bodyY = Math.sin(u * Math.PI) * 0.9;
        clawd.pose.squash = u < 0.1 ? lerp(0.85, 1.1, u / 0.1) : 1.1 - (u - 0.1) * 0.15;
        clawd.pose.nubAngle = Math.sin(u * Math.PI) * 0.6;
      } else if (lt >= 7.75) {
        clawd.idle(t);
        if (lt > 7.8 && lt < 7.95) addRipple(CLAWD_X - 1, 0.3, 7.8);
      }
      // look around 7.9 - 9.5
      clawd.pose.lookX = lt > 7.9 ? Math.sin((lt - 7.9) * 2.4) * 0.9 : 0;

      // Camera: low & intimate on the cube, then pull up/back as the body forms, orbit.
      const c0 = new THREE.Vector3(landing.x + 2.2, 1.0, landing.z + 5.0);
      const l0 = new THREE.Vector3(landing.x, 0.7, landing.z);
      const c1 = new THREE.Vector3(CLAWD_X + 9, 5.5, 17);
      const l1 = new THREE.Vector3(CLAWD_X, 4.2, 0);
      const c2 = new THREE.Vector3(CLAWD_X - 9, 6.5, 21);
      const l2 = new THREE.Vector3(CLAWD_X, 4.0, 0);
      const k1 = seg(lt, 2.4, 6.8, ease.inOutCubic);
      const k2 = seg(lt, 6.8, 9.5, ease.inOutSine);
      tmpV.lerpVectors(c0, c1, k1);
      const pos = tmpV.clone();
      pos.lerp(c2, k2);
      const look = l0.clone().lerp(l1, k1).lerp(l2, k2);
      camera.position.copy(pos);
      camera.lookAt(look);
      camera.fov = lerp(38, 42, k1);

      fx.fade = 1 - seg(lt, 0, 1.2, ease.outQuad);
      fx.bloom = 0.5;
      fx.vignette = 0.5;
      fx.grain = 0.06;
      fx.tint.setRGB(1.0, 0.97, 0.95);
    },
  };

  // ---------- Shot 2: Terminal (9.5 - 21) ----------
  const terminal: Shot = {
    name: 'terminal',
    start: 9.5,
    end: 21,
    scene,
    enter(ctx) {
      enter(ctx);
      ctx.clawd.assemble = 1;
      paneGroup.visible = true;
    },
    update(t, lt, ctx) {
      const { camera, clawd, fx } = ctx;
      floorMat.uniforms.uTime.value = t;
      floorMat.uniforms.uGlyphMix.value = 0;
      moteMat.uniforms.uTime.value = t;
      seed.visible = false;
      clawd.assemble = 1;
      clawd.resetPose();

      const power = seg(lt, 0, 1.1, ease.outCubic);
      setLights(power, 1);
      // caret blink 1 Hz until the jump, then solid
      const caretBlink = t < 24.4 ? (Math.sin(t * Math.PI * 2) > -0.2 ? 1 : 0.15) : 1;
      floorMat.uniforms.uCaret.value = t < 24.4 ? caretBlink : 1.0;
      accent.intensity = lerp(0, 18, power) * (t < 24.4 ? caretBlink : 1);

      // Walk 11.3 -> 14.3 from CLAWD_X to CARET_X - 3, then jump onto the caret.
      const walkStart = 11.3 - 9.5;
      const walkEnd = 14.3 - 9.5;
      const jumpEnd = 14.9 - 9.5;
      const xFrom = CLAWD_X;
      const xTo = CARET_X - 3;
      let x = xFrom;
      let yBody = 0;
      if (lt < walkStart) {
        clawd.idle(t);
        clawd.pose.lookX = lerp(0.9, 0.0, seg(lt, 0.4, 1.3));
        // turn head toward the light: slight tilt
        clawd.pose.bodyTilt = -0.04 * seg(lt, 0.8, 1.4);
      } else if (lt < walkEnd) {
        const u = (lt - walkStart) / (walkEnd - walkStart);
        x = lerp(xFrom, xTo, ease.inOutSine(u));
        const phase = (t - 11.4) * (Math.PI / 0.45);
        const amp = smoothstep(0, 0.12, u) * smoothstep(1, 0.9, u);
        clawd.applyWalk(phase, amp);
        clawd.pose.bodyTilt += 0.06 * amp; // lean into the walk
        clawd.pose.lookX = 0.5;
        // ripple at each foot contact (every 0.45 s from 11.4)
        const step = Math.floor((t - 11.4) / 0.45);
        if (step !== lastStep && t >= 11.4 && u < 0.95) {
          lastStep = step;
          const footX = x + (step % 2 === 0 ? -2.5 : 1.5);
          addRipple(footX, 0.4, t);
        }
      } else if (lt < jumpEnd) {
        // crouch & leap onto the caret
        const u = (lt - walkEnd) / (jumpEnd - walkEnd);
        if (u < 0.2) {
          clawd.pose.squash = lerp(1, 0.78, ease.outQuad(u / 0.2));
          clawd.pose.bodyY = -0.6 * ease.outQuad(u / 0.2);
          clawd.pose.nubAngle = -0.3 * (u / 0.2);
          x = xTo;
        } else {
          const v = (u - 0.2) / 0.8;
          x = lerp(xTo, CARET_X, ease.inOutSine(v));
          yBody = Math.sin(v * Math.PI) * 4.2;
          clawd.pose.squash = lerp(1.18, 1.0, v);
          clawd.pose.nubAngle = Math.sin(v * Math.PI) * 1.1;
          clawd.pose.legSwing = [0.25, 0.15, -0.15, -0.25].map((a) => a * Math.sin(v * Math.PI));
          clawd.pose.bodyPitch = -0.15 * Math.sin(v * Math.PI);
        }
        clawd.pose.lookX = 0.3;
        clawd.pose.lookY = -0.3;
      } else {
        x = CARET_X;
        const u = lt - jumpEnd;
        // landing squash & settle
        if (u < 0.35) clawd.pose.squash = lerp(0.72, 1.0, ease.outElastic(u / 0.35));
        else clawd.idle(t, 0.6);
        if (u < 0.03) {
          addRipple(CARET_X, 0, t);
          floorMat.uniforms.uBurst.value = t;
        }
        // watch the panes rise
        clawd.pose.lookY = lerp(0, 0.9, seg(u, 0.4, 1.4));
        clawd.pose.bodyPitch = -0.12 * seg(u, 0.6, 2.0);
        clawd.pose.nubAngle = 0.55 * seg(u, 0.9, 1.6, ease.outBack);
        clawd.pose.lookX = Math.sin(u * 1.6) * 0.4;
      }
      clawd.group.position.set(x, yBody, 0);
      clawd.pose.eyeOpen = Math.min(clawd.pose.eyeOpen, Clawd.blinkAt(t, 3.9, 1.1, [15.2]));

      // Panes
      const riseT = 15.05;
      const spin = (t - riseT) * 0.08;
      paneGroup.rotation.y = spin;
      panes.forEach((p) => {
        const u = seg(t, riseT + p.i * 0.085, riseT + p.i * 0.085 + 1.4, ease.outBack);
        const a = p.angle;
        const yy = lerp(-5, p.height, u) + Math.sin(t * 1.1 + p.i) * 0.12;
        p.g.position.set(Math.cos(a) * p.radius, yy, Math.sin(a) * p.radius);
        p.g.lookAt(0, yy, 0);
        p.g.rotateY(Math.PI);
        p.g.scale.setScalar(Math.max(0.001, u));
        // bars pulse like streaming output
        p.bars.forEach((b, k) => {
          const on = smoothstep(0, 0.4, (t - (riseT + p.i * 0.085 + 0.6 + k * 0.18)) * 1.0);
          b.scale.x = Math.max(0.01, on);
        });
      });
      paneGroup.visible = t > riseT - 0.1;

      // Camera
      const c0 = new THREE.Vector3(CLAWD_X - 9, 6.5, 21);
      const l0 = new THREE.Vector3(CLAWD_X, 4.0, 0);
      const c1 = new THREE.Vector3(CLAWD_X - 2, 9, 26); // reveal prompt box
      const l1 = new THREE.Vector3(2, 2, 0);
      const k0 = seg(lt, 0.0, 1.8, ease.inOutCubic);
      const pos = c0.clone().lerp(c1, k0);
      const look = l0.clone().lerp(l1, k0);
      // walking truck
      const kw = seg(lt, walkStart - 0.3, walkEnd, ease.inOutSine);
      const cw = new THREE.Vector3(x - 4, 4.5, 20);
      const lw = new THREE.Vector3(x + 4, 3.0, 0);
      pos.lerp(cw, kw);
      look.lerp(lw, kw);
      // crane up as panes rise
      const kc = seg(lt, jumpEnd - 0.2, jumpEnd + 4.2, ease.inOutCubic);
      const cc = new THREE.Vector3(CARET_X - 20, 22, 28);
      const lc = new THREE.Vector3(CARET_X, 13, 0);
      pos.lerp(cc, kc);
      look.lerp(lc, kc);
      // push through the top pane (20 -> 21)
      const kp = seg(lt, 10.4, 11.5, ease.inCubic);
      const top = panes[PANES - 1];
      const topWorld = top.g.getWorldPosition(new THREE.Vector3());
      const dir = topWorld.clone().sub(new THREE.Vector3(CARET_X, topWorld.y, 0)).normalize();
      const cp = topWorld.clone().addScaledVector(dir, 0.1);
      pos.lerp(cp, kp);
      look.lerp(topWorld.clone().addScaledVector(dir, -4), kp);
      camera.position.copy(pos);
      camera.lookAt(look);
      camera.fov = lerp(42, 52, kp);

      fx.flash = t > 14.9 && t < 15.5 ? 0.35 * (1 - (t - 14.9) / 0.6) : 0;
      fx.flashColor.setRGB(1, 0.85, 0.7);
      if (t > 20.6) {
        fx.flash = Math.max(fx.flash, seg(t, 20.6, 21.0, ease.inQuad));
        fx.flashColor.setRGB(1, 0.97, 0.9);
      }
      fx.shake = t > 14.9 && t < 15.6 ? 0.03 * (1 - (t - 14.9) / 0.7) : 0;
      fx.bloom = lerp(0.5, 0.9, power);
      fx.bloomThreshold = 0.8;
      fx.tint.setRGB(1.0, 0.98, 0.97);
    },
  };

  // ---------- Shot 6: Return (55 - 60.5) ----------
  const finale: Shot = {
    name: 'finale',
    start: 55,
    end: 60.5,
    scene,
    enter(ctx) {
      enter(ctx);
      // Clawd is "inside the terminal" now; hide the 3D body.
      ctx.clawd.group.visible = false;
      paneGroup.visible = false;
      seed.visible = true;
    },
    update(t, lt, ctx) {
      const { camera, fx, clawd } = ctx;
      clawd.group.visible = false;
      floorMat.uniforms.uTime.value = t;
      moteMat.uniforms.uTime.value = t;
      moteMat.uniforms.uOpacity.value = 0.25;
      setLights(1, 1);
      key.target.position.set(-14, 0, 0);
      key.position.set(-8, 18, 12);
      accent.intensity = 10;
      accent.position.set(-14, 3, 0);
      floorMat.uniforms.uGlyphMix.value = 1;
      floorMat.uniforms.uCaret.value = Math.sin(t * Math.PI * 1.2) > -0.2 ? 1 : 0.15;
      // glyph blinks once (match with constellation blink language)
      floorMat.uniforms.uGlyphBlink.value = Clawd.blinkAt(t, 100, 0, [57.9]);

      // The lone seed cube sits at the original landing spot, wobbles at 57.6
      const landing = new THREE.Vector3(CLAWD_X - 3.5, 0.49, 0.5);
      seed.position.copy(landing);
      seed.position.x = -1.5;
      seed.position.z = 3.5;
      const wob = lt > 2.6 && lt < 3.6 ? Math.sin((lt - 2.6) * Math.PI) : 0;
      seed.rotation.set(0, 0, wob * 0.35);
      seed.position.y = 0.49 + Math.abs(wob) * 0.55;
      seed.scale.setScalar(1);
      if (lt > 2.6 && lt < 2.63) addRipple(seed.position.x, seed.position.z, t);
      if (lt > 3.25 && lt < 3.28) addRipple(seed.position.x, seed.position.z, t);

      // Camera: start looking straight down at the glyph (matching the constellation), pull back & tilt.
      const c0 = new THREE.Vector3(-14, 16.5, 0.001);
      const l0 = new THREE.Vector3(-14, 0, 0);
      const c1 = new THREE.Vector3(-6, 14, 30);
      const l1 = new THREE.Vector3(-4, 1, 0);
      const k = seg(lt, 0.2, 3.6, ease.inOutCubic);
      camera.up.set(0, 0, -1).lerp(new THREE.Vector3(0, 1, 0), k).normalize();
      camera.position.lerpVectors(c0, c1, k);
      camera.lookAt(l0.clone().lerp(l1, k));
      camera.fov = lerp(45, 40, k);

      fx.flash = seg(lt, 0, 0.5, (x) => 1 - ease.outQuad(x));
      fx.flashColor.setRGB(1, 0.97, 0.92);
      fx.fade = seg(lt, 4.0, 5.3, ease.inQuad);
      fx.bloom = 0.8;
      fx.vignette = 0.45;
    },
  };

  return { genesis, terminal, finale };
}

export const _internal = { clamp, remap };

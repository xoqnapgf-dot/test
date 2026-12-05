import * as THREE from "three";
import type { BoxBuilder } from "./types";
import { shell, v3, withPos, hdr, ease, beamColumn, cubeBurst } from "./common";
import { makeAccretionMaterial, makeBeamMaterial, makeFabricMaterial, NOISE_GLSL } from "../core/shaders";
import { mulberry32 } from "../core/noise";
import { textTexture } from "../core/textures";
import { LORE, GUIDE_NAME } from "../data/lore";

/* ─────────────────────── 5 · 第五阶段 世界集合体 ─────────────────────── */
export const buildStage5: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "soil", topRepeat: 3, seed: 51, lanterns: 0xff8a5c });
  const { g, H } = S;
  const r = mulberry32(55);

  // void pit
  const pitRim = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.22, 12, 64), kit.pbr("basalt", 1));
  pitRim.rotation.x = Math.PI / 2;
  pitRim.position.y = 0.05;
  const pit = new THREE.Mesh(new THREE.CircleGeometry(1.72, 64), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  pit.rotation.x = -Math.PI / 2;
  pit.position.y = 0.03;
  const acc = makeAccretionMaterial();
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), acc);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.7;
  const horizon = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  horizon.position.y = 0.7;
  const lens = kit.glow(0xffa070, 4.6, 0.35);
  lens.position.y = 0.7;
  g.add(pitRim, pit, disc, horizon, lens);
  S.col(0, 0, 2.2);

  // mushrooms
  const capMat = kit.emissive(0xff9a6a, 1.2, 0x442211);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc8, roughness: 0.8 });
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2;
    const rad = 3 + r() * 4.2;
    const x = Math.cos(a) * rad,
      z = Math.sin(a) * rad;
    if (Math.abs(x) > H - 0.8 || Math.abs(z) > H - 0.8) continue;
    const s = 0.4 + r() * 0.7;
    const m = new THREE.Group();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.05 * s, 0.35 * s, 8), stemMat);
    st.position.y = 0.17 * s;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
    cap.position.y = 0.34 * s;
    m.add(st, cap);
    m.position.set(x, 0, z);
    g.add(m);
  }
  for (let i = 0; i < 10; i++) {
    const rk = kit.rock(0.3 + r() * 0.4, 500 + i);
    const a = r() * Math.PI * 2;
    rk.position.set(Math.cos(a) * (5.5 + r() * 1.5), 0.05, Math.sin(a) * (5.5 + r() * 1.5));
    g.add(rk);
  }

  // orb pool
  const CAP = ctx.quality === "low" ? 300 : ctx.quality === "medium" ? 500 : 800;
  const orbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), CAP);
  orbs.frustumCulled = false;
  const age = new Float32Array(CAP).fill(-1),
    life = new Float32Array(CAP),
    src = new Uint8Array(CAP),
    phase = new Float32Array(CAP);
  const m4 = new THREE.Matrix4();
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < CAP; i++) orbs.setMatrixAt(i, zero);
  g.add(orbs);

  const sockets = [
    { pos: v3(-5, 0, 3.4), hue: 0.05 },
    { pos: v3(5, 0, 3.4), hue: 0.55 },
    { pos: v3(4.6, 0, -4.6), hue: 0.8 },
  ];
  const planted = [false, false, false];
  const plantT = [0, 0, 0];
  const emitAcc = [0, 0, 0];
  const trees: THREE.Group[] = [];
  sockets.forEach((s, i) => {
    const ring = new THREE.Group();
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      const rk = kit.rock(0.18 + r() * 0.08, 600 + i * 10 + k);
      rk.position.set(Math.cos(a) * 0.75, 0.05, Math.sin(a) * 0.75);
      ring.add(rk);
    }
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), kit.pbr("soil", 0.6));
    mound.scale.y = 0.35;
    ring.add(mound);
    const seed = kit.crystal(new THREE.Color().setHSL(s.hue, 0.8, 0.6), 0.14, 1.5);
    seed.position.y = 0.55;
    ring.add(seed);
    ring.position.copy(s.pos);
    g.add(ring);
    S.col(s.pos.x, s.pos.z, 0.75);
    // world tree (hidden until planted)
    const tree = new THREE.Group();
    const col = new THREE.Color().setHSL(s.hue, 0.85, 0.6);
    const curve = new THREE.CatmullRomCurve3([v3(0, 0.2, 0), v3(0.3, 1.0, 0.1), v3(-0.2, 1.8, -0.1), v3(0.1, 2.6, 0)]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.07, 8), kit.emissive(col, 1.6, 0x221111));
    tree.add(trunk);
    for (let k = 0; k < 7; k++) {
      const p = curve.getPoint(0.35 + k * 0.1);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.1 + r() * 0.08, 12, 10), new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(2.5) }));
      orb.position.copy(p).add(v3((r() - 0.5) * 0.9, (r() - 0.5) * 0.3, (r() - 0.5) * 0.9));
      tree.add(orb);
    }
    tree.add(withPos(kit.glow(col, 2.2, 0.6), v3(0, 2.6, 0)));
    tree.position.copy(s.pos);
    tree.scale.setScalar(0.001);
    tree.visible = false;
    g.add(tree);
    trees.push(tree);
    S.ia({
      id: "seed" + i,
      pos: s.pos.clone(),
      radius: 1.7,
      label: "种下「宇宙之种」",
      enabled: () => !planted[i],
      mesh: ring,
      onUse: () => {
        planted[i] = true;
        plantT[i] = game.time();
        seed.visible = false;
        tree.visible = true;
        game.sfx("good");
        S.anim.add(2.2, (k) => tree.scale.setScalar(ease.outBack(k)));
        const n = planted.filter(Boolean).length;
        game.toast(`宇宙之种 ${n} / 3`, "每一个瞬间，都创造出无穷无尽的连环宇宙");
        S.anim.add(1.5, (k) => (acc.uniforms.uPower.value = 0.4 + (n - 1 + k) * 0.35));
        if (n === 3) finish();
      },
    });
  });

  let done = false;
  function finish() {
    done = true;
    setTimeout(() => {
      game.shake(0.5);
      game.sfx("gong");
      game.flash(0.4);
      game.say(["它们正在无限制地膨胀……", ...LORE[5].done], GUIDE_NAME);
      game.solve();
    }, 3800);
  }

  g.add(kit.motes(50, H, 4, 0xff9a6a, 0.07));
  const tmpC = new THREE.Color();
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(0, 0, 4.8),
    status: () => (done ? "终极虚无吞没了一切" : `种下宇宙之种 ${planted.filter(Boolean).length} / 3`),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      acc.uniforms.uTime.value = t;
      disc.rotation.z = t * 0.1;
      trees.forEach((tr, i) => {
        if (!planted[i]) return;
        tr.rotation.y = t * 0.2;
        const since = t - plantT[i];
        const rate = Math.min(70, 1.5 * Math.pow(2, since * 0.7));
        emitAcc[i] += rate * dt;
        while (emitAcc[i] >= 1) {
          emitAcc[i] -= 1;
          // find free slot
          for (let k = 0; k < CAP; k++) {
            if (age[k] < 0) {
              age[k] = 0;
              life[k] = 2.5 + Math.random() * 2;
              src[k] = i;
              phase[k] = Math.random() * Math.PI * 2;
              tmpC.setHSL(sockets[i].hue + (Math.random() - 0.5) * 0.08, 0.8, 0.6).multiplyScalar(2.6);
              orbs.setColorAt(k, tmpC);
              break;
            }
          }
        }
      });
      for (let k = 0; k < CAP; k++) {
        if (age[k] < 0) continue;
        age[k] += dt;
        const u = age[k] / life[k];
        if (u >= 1) {
          age[k] = -1;
          orbs.setMatrixAt(k, zero);
          continue;
        }
        const s = sockets[src[k]].pos;
        const a0 = Math.atan2(s.z, s.x) + phase[k] * 0.15;
        const rad = Math.hypot(s.x, s.z) * (1 - ease.inCubic(u)) + 0.2;
        const ang = a0 + u * 5 + phase[k] * 0.2;
        const y = 2.6 * (1 - u) + Math.sin(u * Math.PI) * 1.2 + 0.7 * u;
        const sc = Math.sin(Math.min(1, u * 6) * Math.PI * 0.5) * (1 - u * u);
        m4.makeScale(sc, sc, sc);
        m4.setPosition(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
        orbs.setMatrixAt(k, m4);
      }
      orbs.instanceMatrix.needsUpdate = true;
      if (orbs.instanceColor) orbs.instanceColor.needsUpdate = true;
    },
    restoreSolved() {
      done = true;
      planted.fill(true);
      trees.forEach((tr) => {
        tr.visible = true;
        tr.scale.setScalar(1);
      });
      plantT.fill(-10);
      acc.uniforms.uPower.value = 1.4;
    },
  };
};

/* ─────────────────────── 6 · 第六阶段 分析机 ─────────────────────── */
function gearGeo(r: number, teeth: number, depth = 0.14) {
  const s = new THREE.Shape();
  const inner = r * 0.84;
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const q = i % 4;
    const rr = q === 0 || q === 1 ? r : inner;
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, r * 0.22, 0, Math.PI * 2, true);
  s.holes.push(hole);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const h = new THREE.Path();
    h.absarc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.13, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 6 });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

export const buildStage6: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "metal", topRepeat: 4, topTint: 0xb0a89c, seed: 61, lanterns: 0xe0a36a });
  const { g, H } = S;
  const brass = kit.pbr("gold", 1, { tint: 0xc9a06a, roughness: 0.45 });
  const steel = kit.pbr("metal", 1, { tint: 0x8a8f96 });
  const dark = kit.pbr("metal", 1, { tint: 0x3a3c40 });

  // floor rivet plates
  for (let x = -3; x <= 3; x++) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, H * 2 - 0.8), dark);
    seam.position.set(x * 2, 0.005, 0);
    g.add(seam);
  }

  // container
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.4, 3.2), brass);
  cBase.position.y = 0.2;
  cBase.castShadow = true;
  const cTop = cBase.clone();
  cTop.position.y = 3.3;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.7, 2.8), kit.glass(0xcfe8ff, 0.12));
  glass.position.y = 1.75;
  g.add(cBase, cTop, glass);
  for (const [sx, sz] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 8), brass);
    post.position.set(sx * 1.45, 1.75, sz * 1.45);
    g.add(post);
  }
  S.col(0, 0, 2.15);
  const PN = ctx.quality === "low" ? 1200 : 3000;
  const pg = new THREE.BufferGeometry();
  const pp = new Float32Array(PN * 3);
  const pr = mulberry32(66);
  for (let i = 0; i < PN; i++) pp.set([(pr() - 0.5) * 2.5, (pr() - 0.5) * 2.4, (pr() - 0.5) * 2.5], i * 3);
  pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  const pmat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uSpeed: { value: 0.3 }, uBurst: { value: 0 }, uTex: { value: kit.glowTex } },
    vertexShader: /* glsl */ `${NOISE_GLSL}
      uniform float uTime; uniform float uSpeed; uniform float uBurst; varying float vC;
      void main(){
        vec3 p = position; float t = uTime*uSpeed;
        vec3 q = p + vec3(snoise(p*1.2+t), snoise(p*1.2+t+17.0), snoise(p*1.2+t+31.0))*0.35;
        q = mod(q + 1.25, 2.5) - 1.25;
        q *= 1.0 + uBurst*2.5*(0.5+0.5*snoise(p*3.0));
        vC = 0.5 + 0.5*snoise(p*2.0 + t*0.5);
        vec4 mv = modelViewMatrix*vec4(q,1.0);
        gl_PointSize = (2.0 + vC*3.0) * (30.0 / -mv.z);
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `uniform sampler2D uTex; varying float vC;
      void main(){ float a = texture2D(uTex, gl_PointCoord).a; vec3 c = mix(vec3(1.0,0.6,0.25), vec3(0.6,0.85,1.0), vC)*2.2; gl_FragColor = vec4(c*a, a); }`,
  });
  const parts = new THREE.Points(pg, pmat);
  parts.position.y = 1.75;
  parts.frustumCulled = false;
  g.add(parts);

  // machines
  const machinePos = [v3(-5, 0, -4), v3(5, 0, -4), v3(0, 0, 5.4)];
  const names = ["第一分析机", "第二分析机", "第三分析机"];
  const speedNames = ["0 级速度", "代入永远无法分析之数 · 构造新级别", "计算单元 · 无法企及"];
  const on = [false, false, false];
  const speeds = [0, 0, 0];
  const machines: { gears: THREE.Mesh[]; tube: THREE.MeshStandardMaterial; lever: THREE.Group; piston: THREE.Mesh; dial: THREE.Mesh }[] = [];
  machinePos.forEach((mp, i) => {
    const m = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 1.2), dark);
    body.position.y = 0.5;
    body.castShadow = true;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.3), brass);
    plate.position.y = 1.02;
    m.add(body, plate);
    const gears: THREE.Mesh[] = [];
    [
      [0.55, 14, -0.45, 1.8],
      [0.38, 10, 0.42, 1.62],
      [0.28, 8, 0.85, 2.15],
    ].forEach(([rad, teeth, x, y], k) => {
      const gm = new THREE.Mesh(gearGeo(rad, teeth), k === 1 ? steel : brass);
      gm.position.set(x, y, 0);
      gm.castShadow = true;
      gm.userData.ratio = (k % 2 ? -1 : 1) * (0.55 / rad);
      m.add(gm);
      gears.push(gm);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 10), steel);
      axle.rotation.x = Math.PI / 2;
      axle.position.copy(gm.position);
      m.add(axle);
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.6, 0.1), brass);
    frame.position.set(-1.0, 1.8, -0.2);
    m.add(frame);
    const tubeMat = kit.emissive(0xffa040, 0.2, 0x332211);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.3, 16), tubeMat);
    tube.position.set(-0.9, 1.75, 0.35);
    const tubeGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.4, 16, 1, true), kit.glass(0xffffff, 0.2));
    tubeGlass.position.copy(tube.position);
    m.add(tube, tubeGlass);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 12), steel);
    piston.position.set(0.85, 1.4, -0.35);
    m.add(piston);
    const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshStandardMaterial({ color: 0xf2e8d0, roughness: 0.4 }));
    dialFace.position.set(0.5, 0.6, 0.61);
    const dial = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.01), new THREE.MeshBasicMaterial({ color: 0x220000 }));
    dial.geometry.translate(0, 0.08, 0);
    dial.position.set(0.5, 0.6, 0.62);
    m.add(dialFace, dial);
    const nameP = kit.plate(names[i], 1.2, 0.3, "#ffd6a0");
    nameP.position.set(-0.4, 0.62, 0.62);
    m.add(nameP);
    // lever
    const lever = new THREE.Group();
    const lb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), brass);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 8), steel);
    arm.position.y = 0.4;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0x8a1f17, clearcoat: 1, roughness: 0.3 }));
    knob.position.y = 0.8;
    lever.add(lb, arm, knob);
    lever.position.set(1.35, 0.5, 0.3);
    lever.rotation.z = 0.6;
    m.add(lever);
    m.position.copy(mp);
    m.rotation.y = Math.atan2(-mp.x, -mp.z) + Math.PI;
    if (i === 2) m.rotation.y = Math.PI;
    g.add(m);
    S.col(mp.x, mp.z, 1.3);
    machines.push({ gears, tube: tubeMat, lever, piston, dial });
    S.ia({
      id: "lever" + i,
      pos: mp.clone(),
      radius: 2.2,
      label: `拉下拉杆 · ${names[i]}`,
      enabled: () => !on[i],
      mesh: m,
      onUse: () => {
        on[i] = true;
        game.sfx("lever");
        S.anim.add(0.5, (k) => (lever.rotation.z = 0.6 - 1.2 * ease.outBack(k)));
        S.anim.add(2.5, (k) => {
          speeds[i] = k * (1 + i * 1.5);
          tubeMat.emissiveIntensity = 0.2 + k * 3.5;
        });
        const n = on.filter(Boolean).length;
        S.anim.add(2, (k) => (pmat.uniforms.uSpeed.value = 0.3 + (n - 1 + k) * 0.9));
        game.toast(names[i] + " 启动", speedNames[n - 1]);
        game.shake(0.12);
        if (n === 3) finish();
      },
    });
  });

  let done = false;
  function finish() {
    done = true;
    setTimeout(() => {
      game.sfx("whoosh");
      S.anim.add(1.2, (k) => (pmat.uniforms.uBurst.value = Math.sin(k * Math.PI) * 0.8));
      cubeBurst(g, S.anim, v3(0, 1.75, 0), 0xffc080, 2.8, 9, 1.6);
      game.say(["三台机器全速运转——而容器里最低级现实的一个基本单位，依然没有被分析完。", ...LORE[6].done], GUIDE_NAME);
      game.solve();
    }, 2600);
  }

  g.add(kit.motes(40, H, 5, 0xffc080, 0.05));
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(-3.2, 0, 2.8),
    status: () => (done ? "分析无法完成" : `启动分析机 ${on.filter(Boolean).length} / 3`),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      pmat.uniforms.uTime.value = t;
      machines.forEach((m, i) => {
        const sp = speeds[i];
        m.gears.forEach((gm) => (gm.rotation.z += dt * sp * gm.userData.ratio * 2));
        m.piston.position.y = 1.4 + Math.sin(t * sp * 6) * 0.15 * Math.min(1, sp);
        m.dial.rotation.z = -Math.min(2.6, sp * 0.8) + Math.sin(t * 20) * 0.03 * sp;
      });
    },
    restoreSolved() {
      done = true;
      on.fill(true);
      machines.forEach((m, i) => {
        speeds[i] = 1 + i * 1.5;
        m.tube.emissiveIntensity = 3.7;
        m.lever.rotation.z = -0.6;
      });
      pmat.uniforms.uSpeed.value = 2.1;
    },
  };
};

/* ─────────────────────── 7 · 第七阶段 学科之阶 ─────────────────────── */
export const buildStage7: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "wood", topRepeat: 2, seed: 71, lanterns: 0xd9b3ff });
  const { g, H } = S;
  const wood = kit.pbr("wood", 0.5, { tint: 0x6a4a35 });
  const r = mulberry32(77);

  // carpet
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 9), new THREE.MeshStandardMaterial({ color: 0x5a1420, roughness: 1 }));
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.006, 2.2);
  g.add(carpet);
  const border = new THREE.Mesh(new THREE.RingGeometry(0, 1, 4), new THREE.MeshBasicMaterial({ color: hdr(0xd9b070, 0.9) }));
  void border;
  for (const [w, d, x, z] of [
    [5.3, 0.06, 0, 2.2 - 4.35],
    [5.3, 0.06, 0, 2.2 + 4.35],
    [0.06, 8.7, -2.6, 2.2],
    [0.06, 8.7, 2.6, 2.2],
  ]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.01, d), kit.pbr("gold", 1));
    b.position.set(x, 0.012, z);
    g.add(b);
  }

  // shelves (books instanced)
  const shelfDefs: { x: number; z: number; rot: number }[] = [];
  for (let k = -2; k <= 2; k++) shelfDefs.push({ x: k * 2.2, z: -H + 0.7, rot: 0 });
  for (let k = 0; k < 3; k++) {
    shelfDefs.push({ x: -H + 0.7, z: -2.2 + k * 2.6, rot: Math.PI / 2 });
    shelfDefs.push({ x: H - 0.7, z: -2.2 + k * 2.6, rot: -Math.PI / 2 });
  }
  const BOOKS_PER = 4 * 12;
  const books = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), shelfDefs.length * BOOKS_PER);
  const m4 = new THREE.Matrix4();
  const bookColors = [0x6a1e1e, 0x1e3a6a, 0x2a5a2e, 0x6a5a1e, 0x3a1e5a, 0x1e1e1e, 0x8a6a3a, 0x5a2e1e];
  let bi = 0;
  const q = new THREE.Quaternion();
  shelfDefs.forEach((sd) => {
    const sh = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.0, 0.08), wood);
    back.position.set(0, 1.5, -0.25);
    sh.add(back);
    for (const sx of [-1, 1]) {
      const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.0, 0.55), wood);
      sideP.position.set(sx * 0.98, 1.5, 0);
      sh.add(sideP);
    }
    for (let row = 0; row <= 4; row++) {
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 0.55), wood);
      board.position.set(0, 0.1 + row * 0.7, 0);
      sh.add(board);
    }
    sh.children.forEach((c) => (c.castShadow = true));
    sh.position.set(sd.x, 0, sd.z);
    sh.rotation.y = sd.rot;
    g.add(sh);
    sh.updateMatrix();
    for (let row = 0; row < 4; row++) {
      let x = -0.88;
      for (let k = 0; k < 12 && x < 0.86; k++) {
        const w = 0.08 + r() * 0.06,
          h = 0.42 + r() * 0.18,
          d = 0.32 + r() * 0.1;
        const tilt = r() < 0.1 ? 0.2 : 0;
        q.setFromEuler(new THREE.Euler(0, 0, tilt));
        m4.compose(v3(x + w / 2, 0.13 + row * 0.7 + h / 2, 0), q, v3(w, h, d));
        m4.premultiply(sh.matrix);
        books.setMatrixAt(bi, m4);
        books.setColorAt(bi, new THREE.Color(bookColors[Math.floor(r() * bookColors.length)]).multiplyScalar(0.7 + r() * 0.5));
        bi++;
        x += w + 0.01;
      }
    }
    S.col(sd.x + (sd.rot ? 0 : -0.6), sd.z, 0.6);
    S.col(sd.x, sd.z, 0.6);
    S.col(sd.x + (sd.rot ? 0 : 0.6), sd.z + (sd.rot ? 0.6 : 0), 0.6);
    if (sd.rot) S.col(sd.x, sd.z - 0.6, 0.6);
  });
  books.count = bi;
  books.castShadow = true;
  g.add(books);

  // lectern
  const lect = new THREE.Group();
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 1.0, 8), wood);
  lb.position.y = 0.5;
  const lt = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.7), wood);
  lt.position.set(0, 1.05, 0);
  lt.rotation.x = -0.35;
  lect.add(lb, lt);
  lect.children.forEach((c) => (c.castShadow = true));
  g.add(lect);
  S.col(0, 0, 0.7);
  const lectGlow = kit.glow(0xd9b3ff, 2, 0.3);
  lectGlow.position.y = 1.4;
  g.add(lectGlow);

  // discipline tomes
  const disc = [
    { n: "数学", c: 0x9fd8ff, p: v3(0, 0, 5.8) },
    { n: "哲学", c: 0xffd27a, p: v3(-4.6, 0, -4.8) },
    { n: "玄学", c: 0xd9b3ff, p: v3(4.6, 0, -4.8) },
    { n: "神学", c: 0xfff0c0, p: v3(-5.2, 0, 4.6) },
    { n: "逻辑", c: 0x8ff0d8, p: v3(5.2, 0, 4.6) },
  ];
  const got = [false, false, false, false, false];
  const tomes: THREE.Group[] = [];
  disc.forEach((d, i) => {
    const tg = new THREE.Group();
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.65), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(d.c).multiplyScalar(0.35), roughness: 0.4, clearcoat: 0.6, emissive: d.c, emissiveIntensity: 0.6 }));
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.6), new THREE.MeshStandardMaterial({ color: 0xf2e6c8 }));
    pages.position.x = 0.02;
    const label = kit.plate(d.n, 0.9, 0.3, "#fff2d0");
    label.position.y = 0.55;
    tg.add(cover, pages, label, kit.glow(d.c, 1.6, 0.6));
    tg.position.copy(d.p).setY(1.1);
    g.add(tg);
    tomes.push(tg);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.4, 12), kit.pbr("marble", 0.5));
    stand.position.copy(d.p).setY(0.2);
    g.add(stand);
    S.ia({
      id: "tome" + i,
      pos: d.p.clone(),
      radius: 0.95,
      auto: true,
      label: d.n,
      enabled: () => !got[i],
      onUse: () => {
        got[i] = true;
        game.carry(d.n, true);
        game.sfx("page");
        game.sfx("good");
        S.anim.add(0.6, (k) => tg.scale.setScalar(1 - k), () => (tg.visible = false));
        const n = got.filter(Boolean).length;
        game.toast(`寻回典籍「${d.n}」`, n === 5 ? "回到中央书台" : `${n} / 5`);
      },
    });
  });

  // spiral of books (end state)
  const SPN = 90;
  const spiral = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.12, 0.42), new THREE.MeshStandardMaterial({ roughness: 0.6 }), SPN);
  for (let i = 0; i < SPN; i++) {
    spiral.setColorAt(i, new THREE.Color(bookColors[i % bookColors.length]).multiplyScalar(1.1));
    spiral.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
  }
  spiral.frustumCulled = false;
  g.add(spiral);
  let spiralK = 0;

  let placed = false;
  S.ia({
    id: "lectern",
    pos: v3(0, 0, 0),
    radius: 1.6,
    label: () => (got.every(Boolean) ? "放上五部典籍" : `中央书台（典籍 ${got.filter(Boolean).length} / 5）`),
    enabled: () => !placed,
    mesh: lect,
    onUse: () => {
      if (!got.every(Boolean)) {
        game.sfx("ui");
        game.say(["书台上刻着五个凹槽：数学、哲学、玄学、神学、逻辑。还缺几部。"], "书台");
        return;
      }
      placed = true;
      disc.forEach((d) => game.carry(d.n, false));
      game.sfx("bridge");
      lectGlow.material.opacity = 0.9;
      S.anim.add(4, (k) => (spiralK = k), () => {
        game.say(LORE[7].done, GUIDE_NAME);
        game.solve();
      });
    },
  });

  // floating books flock
  const flock: THREE.Group[] = [];
  for (let i = 0; i < 8; i++) {
    const fb = new THREE.Group();
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xf2e6c8, side: THREE.DoubleSide });
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), pageMat);
      p.geometry.translate(0.15, 0, 0);
      p.rotation.y = s > 0 ? 0 : Math.PI;
      fb.add(p);
    }
    g.add(fb);
    flock.push(fb);
  }

  g.add(kit.motes(70, H, 6, 0xe0c8ff, 0.06));
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(0, 0, 2.6),
    status: () => (placed ? "学科之阶已升起" : got.every(Boolean) ? "回到中央书台" : `寻回典籍 ${got.filter(Boolean).length} / 5`),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      tomes.forEach((tg, i) => {
        if (!tg.visible) return;
        tg.rotation.y = t * 0.8 + i;
        tg.position.y = 1.1 + Math.sin(t * 1.6 + i) * 0.12;
      });
      flock.forEach((fb, i) => {
        const a = t * 0.25 + (i / 8) * Math.PI * 2;
        fb.position.set(Math.cos(a) * (3 + (i % 3)), 4 + Math.sin(t + i) * 0.6, Math.sin(a) * (3 + (i % 3)));
        fb.rotation.y = -a;
        const flap = Math.sin(t * 6 + i) * 0.7;
        fb.children[0].rotation.y = flap;
        fb.children[1].rotation.y = Math.PI - flap;
      });
      if (spiralK > 0) {
        for (let i = 0; i < SPN; i++) {
          const u = i / SPN;
          const vis = Math.min(1, Math.max(0, spiralK * 1.4 - u * 0.6) * 3);
          const a = u * Math.PI * 7 + t * 0.05;
          const rad = 1.1 + u * 0.6;
          m4.compose(v3(Math.cos(a) * rad, 1.3 + u * 9, Math.sin(a) * rad), q.setFromEuler(new THREE.Euler(0, -a, 0)), v3(vis, vis, vis));
          spiral.setMatrixAt(i, m4);
        }
        spiral.instanceMatrix.needsUpdate = true;
      }
    },
    restoreSolved() {
      placed = true;
      got.fill(true);
      tomes.forEach((t) => (t.visible = false));
      spiralK = 1;
    },
  };
};

/* ─────────────────────── 8 · 第八阶段 时空之外 ─────────────────────── */
export const buildStage8: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const mirror = new THREE.MeshPhysicalMaterial({
    color: 0x07080c,
    roughness: 0.12,
    metalness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    normalMap: kit.tex.slate!.normalMap,
    normalScale: new THREE.Vector2(0.15, 0.15),
  });
  const S = shell(ctx, { top: "slate", topMaterial: mirror, seed: 81, lanterns: 0x7fc4ff, sideTint: 0x9aa0b0 });
  const { g, H } = S;

  // fabric overhead
  const fab = makeFabricMaterial();
  const fabric = new THREE.Mesh(new THREE.PlaneGeometry(13, 13, 90, 90), fab);
  fabric.rotation.x = -Math.PI / 2;
  fabric.position.y = 4.4;
  g.add(fabric);

  // hourglass
  const hg = new THREE.Group();
  const brass = kit.pbr("gold", 1, { roughness: 0.3 });
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const y = (i / 24) * 2.4 - 1.2;
    const rr = 0.08 + Math.pow(Math.abs(y) / 1.2, 1.6) * 0.75;
    prof.push(new THREE.Vector2(rr, y));
  }
  const glassBulb = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), kit.glass(0xdfefff, 0.18));
  hg.add(glassBulb);
  for (const y of [-1.3, 1.3]) {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.14, 32), brass);
    d.position.y = y;
    d.castShadow = true;
    hg.add(d);
  }
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), brass);
    p.position.set(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95);
    hg.add(p);
  }
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffa040, emissiveIntensity: 0.6, roughness: 0.8 });
  const sandTop = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.6, 32), sandMat);
  sandTop.rotation.x = Math.PI;
  sandTop.position.y = 0.55;
  const sandBot = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 32), sandMat);
  sandBot.position.y = -0.95;
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), kit.emissive(0xffc070, 3));
  stream.position.y = -0.35;
  hg.add(sandTop, sandBot, stream);
  hg.position.y = 1.55;
  g.add(hg);
  const hgBase = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.35, 0.2, 32), kit.pbr("marble", 0.6, { tint: 0x444a55 }));
  hgBase.position.y = 0.1;
  g.add(hgBase);
  S.col(0, 0, 1.45);
  let sandK = 0.15;

  const prisms = [
    { n: "时间", c: 0x7fc4ff, p: v3(-5, 0, -4) },
    { n: "空间", c: 0xc9a0ff, p: v3(-5, 0, 4) },
    { n: "因果", c: 0xffb070, p: v3(1.8, 0, 5.6) },
    { n: "可能", c: 0x8ff0d8, p: v3(1.8, 0, -5.6) },
  ];
  const woke = [false, false, false, false];
  const wellK = [0, 0, 0, 0];
  const prismMeshes: THREE.Mesh[] = [];
  prisms.forEach((d, i) => {
    const ped = kit.pedestal(0.5, 0x555b66);
    ped.position.copy(d.p);
    g.add(ped);
    S.col(d.p.x, d.p.z, 0.65);
    const geo = new THREE.CylinderGeometry(0.3, 0.3, 0.9, 3);
    const pm = new THREE.Mesh(geo, kit.crystalMat(d.c, 0.15));
    pm.position.y = ped.userData.topY + 0.7;
    ped.add(pm);
    prismMeshes.push(pm);
    const pl = kit.plate(d.n, 1.0, 0.3, "#d8ecff");
    pl.position.set(0, 0.35, 0.68);
    ped.add(pl);
    fab.uniforms.uWells.value[i].set(d.p.x * 0.8, -d.p.z * 0.8, 1.4, 0);
    S.ia({
      id: "prism" + i,
      pos: d.p.clone(),
      radius: 1.6,
      label: `唤醒概念 · ${d.n}`,
      enabled: () => !woke[i],
      mesh: ped,
      onUse: () => {
        woke[i] = true;
        game.sfx("good");
        (pm.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 2.2;
        S.anim.add(2, (k) => (wellK[i] = ease.outCubic(k)));
        const n = woke.filter(Boolean).length;
        game.toast(`概念「${d.n}」`, n < 4 ? "每增加一个概念，世界观都无限扩张" : "四个概念已叠加");
        if (n === 4) finish();
      },
    });
  });

  let done = false;
  function finish() {
    done = true;
    game.sfx("whoosh");
    S.anim.add(
      2.4,
      (k) => (hg.rotation.z = ease.inOut(k) * Math.PI),
      () => {
        game.sfx("gong");
        game.say(LORE[8].done, GUIDE_NAME);
        game.solve();
      },
      0.8
    );
  }

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 0.8),
    new THREE.MeshBasicMaterial({ map: textTexture("时空 ⊂ 概念 n", { w: 1024, h: 200, size: 110, color: "#bfe0ff" }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })
  );
  label.position.set(0, 5.6, -3);
  g.add(label);

  g.add(kit.motes(50, H, 6, 0x9fd0ff, 0.05));
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(-2.4, 0, 0),
    status: () => (done ? "沙向上流" : `唤醒概念 ${woke.filter(Boolean).length} / 4`),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      fab.uniforms.uTime.value = t;
      fab.uniforms.uWells.value.forEach((w: THREE.Vector4, i: number) => (w.w = wellK[i] * (2.2 + Math.sin(t * 1.5 + i) * 0.2)));
      prismMeshes.forEach((pm, i) => {
        pm.rotation.y = t * (woke[i] ? 1.2 : 0.3);
        pm.position.y = 0.18 + 0.5 + 0.14 + 0.7 + Math.sin(t * 1.4 + i) * 0.08;
      });
      sandK = (sandK + dt * 0.03) % 1;
      const k = sandK;
      sandTop.scale.setScalar(Math.max(0.05, 1 - k));
      sandBot.scale.setScalar(Math.max(0.05, k));
      stream.scale.x = stream.scale.z = 1 + Math.sin(t * 30) * 0.2;
      label.material.opacity = 0.35 + Math.sin(t) * 0.15;
    },
    restoreSolved() {
      done = true;
      woke.fill(true);
      wellK.fill(1);
      prismMeshes.forEach((pm) => ((pm.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 2.2));
      hg.rotation.z = Math.PI;
    },
  };
};

export { beamColumn, makeBeamMaterial };

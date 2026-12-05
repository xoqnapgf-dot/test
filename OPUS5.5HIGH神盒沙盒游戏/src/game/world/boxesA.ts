import * as THREE from "three";
import type { BoxBuilder, BoxInstance } from "./types";
import { shell, v3, hdr, cubeBurst, ease, beamColumn } from "./common";
import { makeStarMaterial, makePlanetMaterial, makeWaterMaterial, makeBubbleMaterial, makeBeamMaterial } from "../core/shaders";
import { engravingTexture, textTexture } from "../core/textures";
import { mulberry32 } from "../core/noise";
import { Guide } from "../actors/characters";
import { LORE, GUIDE_NAME } from "../data/lore";

/* ───────────────────────────── 0 · 渡口 ───────────────────────────── */
export const buildHub: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "grass", topRepeat: 3, seed: 3 });
  const { g, H } = S;
  let talked = false;

  // stone path
  const pathMat = kit.pbr("stone", 0.5);
  const r = mulberry32(42);
  for (let z = 6.2; z > -H + 0.6; z -= 0.95) {
    const t = kit.rock(0.42 + r() * 0.12, Math.floor(z * 10) + 900, pathMat);
    t.scale.set(1.3, 0.18, 1.0);
    t.position.set(Math.sin(z * 0.6) * 0.25 + (r() - 0.5) * 0.2, 0.0, z);
    t.rotation.y = r() * 3;
    g.add(t);
  }

  // pond
  const water = makeWaterMaterial(new THREE.Color(0x0b3442), new THREE.Color(0x2f8f86), 0.15);
  water.uniforms.uRound.value = 1;
  const pond = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), water);
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(-4.2, 0.03, 2.8);
  g.add(pond);
  S.col(-4.2, 2.8, 2.35);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const rk = kit.rock(0.3 + r() * 0.25, 300 + i);
    rk.position.set(-4.2 + Math.cos(a) * 2.25, 0.05, 2.8 + Math.sin(a) * 2.25);
    g.add(rk);
  }
  // lotus pads
  for (let i = 0; i < 5; i++) {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.22 + r() * 0.1, 16, 0.3, Math.PI * 1.85), new THREE.MeshStandardMaterial({ color: 0x3d6b2a, roughness: 0.6, side: THREE.DoubleSide }));
    pad.rotation.x = -Math.PI / 2;
    pad.rotation.z = r() * 6;
    pad.position.set(-4.2 + (r() - 0.5) * 2.6, 0.05, 2.8 + (r() - 0.5) * 2.6);
    g.add(pad);
    if (i % 2 === 0) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), kit.emissive(0xffb6d0, 1.5, 0xffd0e0));
      fl.position.copy(pad.position).add(v3(0, 0.05, 0));
      g.add(fl);
    }
  }

  // trees
  (
    [
      [5.2, 4.6, 1.15],
      [-5.6, -4.8, 1.3],
      [5.6, -3.6, 1.0],
      [-6.3, 6.2, 0.8],
    ] as const
  ).forEach(([x, z, s], i) => {
    const tr = kit.tree(70 + i, s, i % 2 ? 0x6d8f3c : 0x7a9a44);
    tr.position.set(x, 0, z);
    g.add(tr);
    S.col(x, z, 0.45 * s);
  });

  // arch gate (toward the first bridge, -z)
  const archMat = kit.pbr("stone", 0.6, { tint: 0xd8d0c4 });
  for (const sx of [-1.7, 1.7]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.3, 0.55), archMat);
    p.position.set(sx, 1.65, -H + 1.2);
    p.castShadow = true;
    g.add(p);
    S.col(sx, -H + 1.2, 0.45);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.45, 0.75), archMat);
  lintel.position.set(0, 3.45, -H + 1.2);
  lintel.castShadow = true;
  const lintelTop = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.18, 0.95), kit.pbr("gold", 1, { roughness: 0.5 }));
  lintelTop.position.set(0, 3.76, -H + 1.2);
  g.add(lintel, lintelTop);
  const sign = kit.plate("渡 口", 1.8, 0.42, "#ffe1a0");
  sign.position.set(0, 3.45, -H + 1.2 + 0.39);
  g.add(sign);

  // guide
  const guide = new Guide(kit);
  guide.root.position.set(2.6, 0, 1.0);
  guide.root.rotation.y = Math.atan2(0 - 2.6, 5 - 1.0);
  g.add(guide.root);
  S.col(2.6, 1.0, 0.6);

  // book pedestal
  const ped = kit.pedestal(0.8);
  ped.position.set(-2.3, 0, -2.6);
  g.add(ped);
  S.col(-2.3, -2.6, 0.6);
  const pageTex = textTexture("旅行之书", { w: 512, h: 256, bg: "#e9dcc0", color: "#5a3c22", size: 52, sub: "看前须知" });
  const bookG = new THREE.Group();
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.62), kit.pbr("wood", 0.3, { tint: 0x7a2e22 }));
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.56), new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.9 }));
  pages.position.y = 0.05;
  bookG.add(cover, pages);
  bookG.position.set(0, ped.userData.topY + 0.05, 0);
  bookG.rotation.x = -0.25;
  ped.add(bookG);
  const bookGlow = kit.glow(0xffd28a, 1.6, 0.5);
  bookGlow.position.y = ped.userData.topY + 0.4;
  ped.add(bookGlow);
  const runes: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const rm = kit.plate("永无止境盒界"[i], 0.25, 0.25, "#ffd890");
    ped.add(rm);
    runes.push(rm);
  }

  g.add(kit.grass(H, 5200, (x, z) => Math.abs(x) < 0.9 || Math.hypot(x + 4.2, z - 2.8) < 2.5 || Math.hypot(x - 2.6, z - 1) < 0.6 || Math.hypot(x + 2.3, z + 2.6) < 0.8 || (Math.abs(z + H - 1.2) < 0.6 && Math.abs(x) < 2.2)) ?? new THREE.Group());
  g.add(kit.motes(70, H, 4, 0xffd27a, 0.09));

  S.ia({
    id: "guide",
    pos: v3(2.6, 0, 1.0),
    radius: 1.8,
    label: "与引路人交谈",
    mesh: guide.root,
    onUse: () => {
      game.sfx("interact");
      if (!talked) {
        talked = true;
        game.say(LORE[0].arrive.concat(["靠近发光的物件按 E（手机点按右下角的交互键）。WASD 或摇杆移动，点击地面即可前往。Q / R、右键拖拽或单指横滑可以旋转视角，滚轮或双指缩放。", "先去翻开石台上的那本「旅行之书」吧。"]), GUIDE_NAME);
        game.status("翻开石台上的「旅行之书」");
      } else if (!game.isSolved()) {
        game.say(["「旅行之书」就在左后方的石台上。"], GUIDE_NAME);
      } else {
        game.say(["十二枚碎片，十二个阶段——但它们只是一份目录的前几页。", "前方的桥是分岔的。你可以自由选择路线，地图（M）会记录你去过的盒子。"], GUIDE_NAME);
      }
    },
  });
  S.ia({
    id: "book",
    pos: v3(-2.3, 0, -2.6),
    radius: 1.6,
    label: "翻开「旅行之书」",
    onUse: () => {
      game.sfx("page");
      if (!talked) {
        game.say(["书页紧紧合着。也许该先和引路人谈谈。"], "旅行之书");
        return;
      }
      if (game.isSolved()) {
        game.openCodex(0);
        return;
      }
      game.say(
        [
          "『看前须知』本篇……仅作为“抽象世界观延伸层次的目录和基本介绍”而存在。",
          "全文的主旨，在于预设“顶点”与“终极”的概念崩塌之后，无论如何描写，都永远还有更多未补充的内容的“无力感”。",
          "神盒里任何“概念”的整体，都会随着神盒一同在各个“方向”上无限延伸，且任何概念之上都总会存在其它的概念。",
          "书页间落下一枚温热的印记。",
        ],
        "旅行之书",
        () => game.solve()
      );
    },
    mesh: ped,
  });

  const inst: BoxInstance = {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(-1.0, 0, -0.6),
    status: () => (talked ? (game.isSolved() ? "前往北方的第一阶段" : "翻开「旅行之书」") : "与引路人交谈"),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      guide.update(t);
      water.uniforms.uTime.value = t;
      runes.forEach((m, i) => {
        const a = t * 0.6 + (i / 6) * Math.PI * 2;
        m.position.set(Math.cos(a) * 0.65, ped.userData.topY + 0.6 + Math.sin(t * 1.5 + i) * 0.12, Math.sin(a) * 0.65);
        m.lookAt(m.position.clone().multiplyScalar(2).setY(m.position.y));
      });
    },
    restoreSolved() {
      talked = true;
    },
  };
  return inst;
};

/* ─────────────────────── 1 · 第一阶段 无限嵌套 ─────────────────────── */
export const buildStage1: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "basalt", topRepeat: 3, seed: 11, lanterns: 0xffb45e });
  const { g } = S;
  const lit = [false, false, false];
  let done = false;

  // Orrery
  const orrery = new THREE.Group();
  const baseMat = kit.pbr("marble", 0.8, { tint: 0x55504a });
  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(1.5 - i * 0.3, 1.6 - i * 0.3, 0.22, 40), baseMat);
    step.position.y = 0.11 + i * 0.22;
    step.castShadow = step.receiveShadow = true;
    g.add(step);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.4, 12), kit.pbr("gold", 1));
  stem.position.y = 1.35;
  g.add(stem);
  S.col(0, 0, 1.7);
  const SUNY = 2.7;
  const sunMat = makeStarMaterial(new THREE.Color(1.0, 0.55, 0.2), 2.2);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 32), sunMat);
  sun.position.y = SUNY;
  const corona = kit.glow(0xffa040, 3.4, 0.0);
  corona.position.y = SUNY;
  orrery.add(sun, corona);
  const ringMat = kit.pbr("gold", 1, { roughness: 0.35 });
  const armillary = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const ar = new THREE.Mesh(new THREE.TorusGeometry(1.05 + i * 0.08, 0.018, 8, 80), ringMat);
    ar.rotation.set(i * 1.1, i * 0.7, 0);
    armillary.add(ar);
  }
  armillary.position.y = SUNY;
  orrery.add(armillary);
  const planets: { pivot: THREE.Group; speed: number; mat: THREE.ShaderMaterial }[] = [];
  const pdefs = [
    { r: 1.7, size: 0.13, a: 0x8a5a3a, b: 0xd9a066, band: false, sp: 0.9, tilt: 0.1 },
    { r: 2.5, size: 0.28, a: 0xb07a4a, b: 0xf0d6a0, band: true, sp: 0.5, tilt: -0.12, ring: true },
    { r: 3.3, size: 0.2, a: 0x2a5a8a, b: 0x9fd8ff, band: true, sp: 0.32, tilt: 0.18 },
  ];
  for (const d of pdefs) {
    const pivot = new THREE.Group();
    pivot.position.y = SUNY;
    pivot.rotation.z = d.tilt;
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(d.r, 0.008, 6, 128), new THREE.MeshBasicMaterial({ color: hdr(0xffd9a0, 1.2), transparent: true, opacity: 0.45 }));
    orbit.rotation.x = Math.PI / 2;
    pivot.add(orbit);
    const mat = makePlanetMaterial(new THREE.Color(d.a), new THREE.Color(d.b), d.band);
    const p = new THREE.Mesh(new THREE.SphereGeometry(d.size, 32, 24), mat);
    p.position.x = d.r;
    pivot.add(p);
    if (d.ring) {
      const rg = new THREE.Mesh(new THREE.RingGeometry(d.size * 1.4, d.size * 2.2, 48), new THREE.MeshStandardMaterial({ color: 0xd9c49a, transparent: true, opacity: 0.7, side: THREE.DoubleSide, roughness: 0.8 }));
      rg.rotation.x = Math.PI / 2.4;
      p.add(rg);
    }
    orrery.add(pivot);
    planets.push({ pivot, speed: d.sp, mat });
  }
  g.add(orrery);

  // particle cloud (粒子)
  const cloudGeo = new THREE.BufferGeometry();
  const cr = mulberry32(5);
  const cp = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const u = cr() * 2 - 1,
      th = cr() * Math.PI * 2,
      rr = 0.75 + cr() * 0.55;
    const s = Math.sqrt(1 - u * u);
    cp.set([Math.cos(th) * s * rr, u * rr, Math.sin(th) * s * rr], i * 3);
  }
  cloudGeo.setAttribute("position", new THREE.BufferAttribute(cp, 3));
  const cloudMat = new THREE.PointsMaterial({ size: 0.05, color: hdr(0x9fd0ff, 2.5), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, map: kit.glowTex });
  const cloud = new THREE.Points(cloudGeo, cloudMat);
  cloud.position.y = SUNY;
  g.add(cloud);

  // galaxy (星系)
  const N = ctx.quality === "low" ? 1500 : 3500;
  const gp = new Float32Array(N * 3),
    gc = new Float32Array(N * 3);
  const c1 = new THREE.Color(1.0, 0.85, 0.55),
    c2 = new THREE.Color(0.45, 0.65, 1.0);
  for (let i = 0; i < N; i++) {
    const arm = i % 3;
    const rad = Math.pow(cr(), 0.7) * 2.4 + 0.1;
    const ang = (arm * Math.PI * 2) / 3 + rad * 2.3 + (cr() - 0.5) * (0.6 / (rad + 0.3));
    gp.set([Math.cos(ang) * rad + (cr() - 0.5) * 0.15, (cr() - 0.5) * 0.12 * (1.2 - rad / 2.5), Math.sin(ang) * rad + (cr() - 0.5) * 0.15], i * 3);
    const c = c1.clone().lerp(c2, Math.min(1, rad / 2.2)).multiplyScalar(2.2);
    gc.set([c.r, c.g, c.b], i * 3);
  }
  const galGeo = new THREE.BufferGeometry();
  galGeo.setAttribute("position", new THREE.BufferAttribute(gp, 3));
  galGeo.setAttribute("color", new THREE.BufferAttribute(gc, 3));
  const galMat = new THREE.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, map: kit.glowTex });
  const galaxy = new THREE.Points(galGeo, galMat);
  galaxy.position.y = 5.6;
  galaxy.rotation.x = 0.35;
  g.add(galaxy);

  // observatories
  const defs = [
    { name: "基本粒子", pos: v3(-4.8, 0, 2.8), color: 0x9fd0ff },
    { name: "恒星", pos: v3(4.8, 0, 2.8), color: 0xffb45e },
    { name: "星系", pos: v3(0, 0, -5.3), color: 0xc9a0ff },
  ];
  const crystals: THREE.Mesh[] = [];
  const beams: THREE.ShaderMaterial[] = [];
  defs.forEach((d, i) => {
    const ped = kit.pedestal(0.9, 0x8a8478);
    ped.position.copy(d.pos);
    g.add(ped);
    S.col(d.pos.x, d.pos.z, 0.65);
    const c = kit.crystal(d.color, 0.28, 0.08);
    c.position.y = ped.userData.topY + 0.45;
    ped.add(c);
    crystals.push(c);
    const pl = kit.plate(d.name, 1.3, 0.34, "#ffe6b0");
    pl.position.set(0, 0.5, 0.67);
    ped.add(pl);
    const bm = makeBeamMaterial(new THREE.Color(d.color), 2);
    bm.uniforms.uFade.value = 0;
    const beam = beamColumn(bm, 0.35, 7);
    beam.position.y = ped.userData.topY;
    ped.add(beam);
    beams.push(bm);
    S.ia({
      id: "obs" + i,
      pos: d.pos.clone(),
      radius: 1.7,
      label: () => (lit[i] ? `${d.name} · 已点亮` : `点亮观测台 · ${d.name}`),
      enabled: () => !lit[i],
      mesh: ped,
      onUse: () => {
        lit[i] = true;
        game.sfx("good");
        (c.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 2.5;
        S.anim.add(1.5, (k) => (bm.uniforms.uFade.value = ease.outCubic(k)));
        if (i === 0) S.anim.add(2, (k) => (cloudMat.opacity = k));
        if (i === 1)
          S.anim.add(2, (k) => {
            sunMat.uniforms.uI.value = 2.2 + k * 1.6;
            corona.material.opacity = k * 0.8;
          });
        if (i === 2) S.anim.add(2.5, (k) => (galMat.opacity = k));
        const n = lit.filter(Boolean).length;
        game.toast(`观测台 · ${d.name}`, `${n} / 3`);
        if (n === 3) finish();
      },
    });
  });

  let mini: THREE.Group | null = null;
  function finish() {
    done = true;
    game.say(["三种尺度都已点亮……现在，看向恒星的中心。"], GUIDE_NAME);
    S.anim.add(
      2.6,
      (k) => {
        const e = ease.inOut(k);
        sun.scale.setScalar(1 - e * 0.94);
        corona.scale.setScalar(3.4 * (1 - e * 0.7));
      },
      () => {
        game.flash(0.6);
        game.sfx("whoosh");
        mini = orrery.clone(true);
        mini.scale.setScalar(0.001);
        mini.position.y = SUNY - SUNY * 0.16;
        g.add(mini);
        S.anim.add(1.8, (k) => mini!.scale.setScalar(0.16 * ease.outBack(k)), () => {
          game.say(LORE[1].done, GUIDE_NAME);
          game.solve();
        });
      },
      1.2
    );
  }

  // decor crystals
  for (let i = 0; i < 10; i++) {
    const a = i * 2.39;
    const c = kit.crystal(i % 2 ? 0x8fb8ff : 0xffc27a, 0.15 + (i % 3) * 0.08, 1.4);
    c.position.set(Math.cos(a) * 6.6, 0.15, Math.sin(a) * 6.6);
    c.rotation.z = (i % 3) * 0.3 - 0.3;
    g.add(c);
  }
  g.add(kit.motes(60, ctx.half, 6, 0xffcf8a, 0.07));

  const sunW = new THREE.Vector3();
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(0, 0, 4.2),
    status: () => (done ? "嵌套已显现" : `点亮观测台 ${lit.filter(Boolean).length} / 3`),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      sunMat.uniforms.uTime.value = t;
      sun.getWorldPosition(sunW);
      planets.forEach((p, i) => {
        p.pivot.rotation.y = t * p.speed + i * 2;
        p.mat.uniforms.uTime.value = t;
        p.mat.uniforms.uSun.value.copy(sunW);
      });
      armillary.rotation.y = t * 0.2;
      armillary.rotation.x = Math.sin(t * 0.3) * 0.2;
      cloud.rotation.y = t * 0.4;
      cloud.rotation.x = t * 0.15;
      galaxy.rotation.y = t * 0.12;
      crystals.forEach((c, i) => {
        c.rotation.y = t * (lit[i] ? 1.5 : 0.3);
        c.position.y = 1.32 + 0.45 + Math.sin(t * 2 + i) * 0.06;
      });
      beams.forEach((b) => (b.uniforms.uTime.value = t));
      if (mini) {
        mini.rotation.y = -t * 0.5;
      }
    },
    restoreSolved() {
      lit.fill(true);
      done = true;
      cloudMat.opacity = 1;
      galMat.opacity = 1;
      corona.material.opacity = 0.8;
      crystals.forEach((c) => ((c.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 2.5));
      beams.forEach((b) => (b.uniforms.uFade.value = 1));
      sun.scale.setScalar(0.06);
      mini = orrery.clone(true);
      mini.scale.setScalar(0.16);
      mini.position.y = SUNY - SUNY * 0.16;
      g.add(mini);
    },
  };
};

/* ─────────────────────── 2 · 第二阶段 无限的次方 ─────────────────────── */
export const buildStage2: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "marble", topRepeat: 2, topTint: 0xd8dce4, seed: 21, lanterns: 0x9fd8ff });
  const { g, H } = S;
  // gold grid inlay
  const inlay = new THREE.Group();
  const gm = kit.pbr("gold", 1, { roughness: 0.4 });
  for (let i = -3; i <= 3; i++) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(H * 2 - 0.8, 0.012, 0.04), gm);
    a.position.set(0, 0.006, i * 2);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, H * 2 - 0.8), gm);
    b.position.set(i * 2, 0.006, 0);
    inlay.add(a, b);
  }
  g.add(inlay);

  let step = 0; // 0 none,1 line,2 plane,3 cube,4 ∞
  // beads (instanced)
  const lineN = 25,
    planeN = 11 * 11,
    cubeN = 8 * 8 * 8;
  const total = lineN + planeN + cubeN;
  const bead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), total);
  const homes: THREE.Vector3[] = [];
  const cols: THREE.Color[] = [];
  for (let i = 0; i < lineN; i++) {
    homes.push(v3(-6 + i * 0.5, 1.4, 2.6));
    cols.push(hdr(0x9fd8ff, 1.5));
  }
  for (let x = 0; x < 11; x++)
    for (let z = 0; z < 11; z++) {
      homes.push(v3(-3 + x * 0.6, 3.0, -3 + z * 0.6 + 0.5));
      cols.push(hdr(0xbfe8ff, 1.3));
    }
  for (let x = 0; x < 8; x++)
    for (let y = 0; y < 8; y++)
      for (let z = 0; z < 8; z++) {
        homes.push(v3(-2.1 + x * 0.6, 3.6 + y * 0.6, -2.1 + z * 0.6 + 0.5));
        cols.push(new THREE.Color().setHSL(0.5 + x * 0.03 + y * 0.02, 0.8, 0.6).multiplyScalar(1.4));
      }
  const scales = new Float32Array(total);
  const m4 = new THREE.Matrix4();
  homes.forEach((_, i) => bead.setColorAt(i, cols[i]));
  bead.frustumCulled = false;
  g.add(bead);

  const obDefs = [
    { name: "三维", dim: 3, pos: v3(-5, 0, -4.2) },
    { name: "一维", dim: 1, pos: v3(0, 0, -5.6) },
    { name: "二维", dim: 2, pos: v3(5, 0, -4.2) },
  ];
  const obMat = kit.pbr("marble", 0.5, { tint: 0x3a3f4a });
  const runes: THREE.MeshStandardMaterial[] = [];
  const makeObelisk = (h: number) => {
    const geo = new THREE.CylinderGeometry(0.28, 0.5, h, 4, 1);
    geo.rotateY(Math.PI / 4);
    geo.translate(0, h / 2, 0);
    const m = new THREE.Mesh(geo, obMat);
    m.castShadow = true;
    const capG = new THREE.ConeGeometry(0.4, 0.5, 4);
    capG.rotateY(Math.PI / 4);
    const cap = new THREE.Mesh(capG, kit.pbr("gold", 1));
    cap.position.y = h + 0.25;
    m.add(cap);
    const rm = kit.emissive(0x9fd8ff, 0.2);
    const rune = new THREE.Mesh(new THREE.BoxGeometry(0.06, h * 0.7, 0.06), rm);
    rune.position.set(0, h * 0.5, 0.38);
    m.add(rune);
    return { m, rm };
  };
  obDefs.forEach((d) => {
    const { m, rm } = makeObelisk(3.2);
    m.position.copy(d.pos);
    g.add(m);
    runes.push(rm);
    S.col(d.pos.x, d.pos.z, 0.6);
    const pl = kit.plate(d.name, 1.1, 0.34, "#cfeaff");
    pl.position.set(d.pos.x, 0.6, d.pos.z + 0.62);
    g.add(pl);
    S.ia({
      id: "ob" + d.dim,
      pos: d.pos.clone(),
      radius: 1.7,
      label: () => (step >= d.dim ? `${d.name} · 已展开` : `激活方尖碑 · ${d.name}`),
      enabled: () => step < d.dim && step < 3,
      mesh: m,
      onUse: () => {
        if (d.dim === step + 1) {
          step = d.dim;
          game.sfx("good");
          rm.emissiveIntensity = 3;
          expand(d.dim);
          game.toast(`${d.name}多元宇宙`, d.dim === 1 ? "无限个宇宙" : d.dim === 2 ? "无限的二次方个宇宙" : "无限的三次方个宇宙");
          if (step === 3) raiseInfinity();
        } else {
          game.sfx("wrong");
          game.shake(0.3);
          game.toast("维度坍缩", "一条坐标轴之上，才有下一条——从「一维」开始");
          step = 0;
          runes.forEach((r) => (r.emissiveIntensity = 0.2));
          scales.fill(0);
        }
      },
    });
  });

  function expand(dim: number) {
    const [a, b] = dim === 1 ? [0, lineN] : dim === 2 ? [lineN, lineN + planeN] : [lineN + planeN, total];
    S.anim.add(dim === 3 ? 3 : 1.6, (k) => {
      for (let i = a; i < b; i++) {
        const local = (i - a) / (b - a);
        scales[i] = Math.max(scales[i], ease.outBack(Math.min(1, Math.max(0, k * 1.6 - local * 0.6))));
      }
    });
  }

  // ∞ obelisk rising from the floor
  const inf = makeObelisk(4.2);
  inf.rm.color.set(0x000000);
  (inf.rm as THREE.MeshStandardMaterial).emissive.set(0xffe0a0);
  inf.m.position.set(0, -4.6, 5.0);
  inf.m.visible = false;
  g.add(inf.m);
  const infPlate = kit.plate("∞ 维", 1.1, 0.4, "#ffe6b0");
  infPlate.position.set(0, 0.7, 5.62);
  infPlate.visible = false;
  g.add(infPlate);
  let infUp = false;
  function raiseInfinity() {
    game.sfx("bridge");
    inf.m.visible = true;
    S.anim.add(2.4, (k) => (inf.m.position.y = -4.6 + 4.6 * ease.outCubic(k)), () => {
      infUp = true;
      infPlate.visible = true;
      S.col(0, 5.0, 0.6);
      game.toast("「∞ 维」方尖碑升起", "第无限维 · 无限的无穷次方");
    });
  }
  // tesseract
  const verts4: number[][] = [];
  for (let i = 0; i < 16; i++) verts4.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++)
    for (let j = i + 1; j < 16; j++) {
      const d = i ^ j;
      if ((d & (d - 1)) === 0) edges.push([i, j]);
    }
  const tg = new THREE.BufferGeometry();
  const tpos = new Float32Array(edges.length * 6);
  tg.setAttribute("position", new THREE.BufferAttribute(tpos, 3));
  const tesseract = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: hdr(0xffe0a0, 3), transparent: true, opacity: 0 }));
  tesseract.position.set(0, 5.6, 0.5);
  tesseract.frustumCulled = false;
  g.add(tesseract);
  let tessOn = 0;

  S.ia({
    id: "inf",
    pos: v3(0, 0, 5.0),
    radius: 1.8,
    label: "唤醒「∞ 维」",
    enabled: () => infUp && !game.isSolved() && tessOn === 0,
    mesh: inf.m,
    onUse: () => {
      game.sfx("gong");
      game.flash(0.5);
      inf.rm.emissiveIntensity = 4;
      S.anim.add(2.5, (k) => {
        tessOn = k;
        (tesseract.material as THREE.LineBasicMaterial).opacity = k;
      }, () => {
        game.say(LORE[2].done, GUIDE_NAME);
        game.solve();
      });
    },
  });

  g.add(kit.motes(50, H, 7, 0xbfe8ff, 0.06));
  const tmp = new THREE.Vector3();
  const proj = (v: number[], t: number) => {
    let [x, y, z, w] = v;
    const a = t * 0.5,
      b = t * 0.33;
    let x2 = x * Math.cos(a) - w * Math.sin(a);
    w = x * Math.sin(a) + w * Math.cos(a);
    x = x2;
    const y2 = y * Math.cos(b) - w * Math.sin(b);
    w = y * Math.sin(b) + w * Math.cos(b);
    y = y2;
    x2 = x * Math.cos(t * 0.2) - z * Math.sin(t * 0.2);
    z = x * Math.sin(t * 0.2) + z * Math.cos(t * 0.2);
    x = x2;
    const k = 1.6 / (2.6 - w);
    return tmp.set(x * k, y * k, z * k);
  };

  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(0, 0, 1.6),
    status: () => (step < 3 ? `展开维度 ${step} / 3` : tessOn > 0 ? "∞ 维已唤醒" : "唤醒「∞ 维」"),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      for (let i = 0; i < total; i++) {
        const s = scales[i];
        const h = homes[i];
        const fold = tessOn;
        const ang = t * 0.15 * fold;
        const x = h.x * Math.cos(ang) - (h.z - 0.5) * Math.sin(ang);
        const z = h.x * Math.sin(ang) + (h.z - 0.5) * Math.cos(ang) + 0.5;
        m4.makeScale(s, s, s);
        m4.setPosition(x, h.y + Math.sin(t * 1.5 + i * 0.37) * 0.04, z);
        bead.setMatrixAt(i, m4);
      }
      bead.instanceMatrix.needsUpdate = true;
      if (tessOn > 0) {
        edges.forEach(([i, j], e) => {
          proj(verts4[i], t);
          tpos.set([tmp.x * 1.3, tmp.y * 1.3, tmp.z * 1.3], e * 6);
          proj(verts4[j], t);
          tpos.set([tmp.x * 1.3, tmp.y * 1.3, tmp.z * 1.3], e * 6 + 3);
        });
        tg.attributes.position.needsUpdate = true;
      }
    },
    restoreSolved() {
      step = 3;
      scales.fill(1);
      runes.forEach((r) => (r.emissiveIntensity = 3));
      inf.m.visible = true;
      inf.m.position.y = 0;
      infPlate.visible = true;
      infUp = true;
      S.col(0, 5.0, 0.6);
      tessOn = 1;
      (tesseract.material as THREE.LineBasicMaterial).opacity = 1;
    },
  };
};

/* ─────────────────────── 3 · 第三阶段 无限盒子 ─────────────────────── */
export const buildStage3: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "slate", topRepeat: 3, seed: 31, lanterns: 0x8ff0d8 });
  const { g, H } = S;
  const pools: THREE.ShaderMaterial[] = [];
  const rects: { x: number; z: number; w: number; d: number }[] = [];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const w = makeWaterMaterial(new THREE.Color(0x052a30), new THREE.Color(0x26c9b0), 0.6);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), w);
      m.rotation.x = -Math.PI / 2;
      m.position.set(sx * 3.45, 0.025, sz * 3.45);
      g.add(m);
      pools.push(w);
      rects.push({ x: sx * 3.45, z: sz * 3.45, w: 4.5, d: 4.5 });
      // pool rim
      const rim = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 4.8), kit.pbr("marble", 1, { tint: 0x9fb8b4 }));
      rim.position.set(sx * 3.45, -0.02, sz * 3.45);
      g.add(rim);
    }
  const bm = makeBubbleMaterial();
  // decorative rising micro bubbles
  const micro: THREE.Mesh[] = [];
  const mr = mulberry32(8);
  for (let i = 0; i < 16; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.08 + mr() * 0.1, 16, 12), bm);
    b.userData = { x: (mr() > 0.5 ? 1 : -1) * (1.6 + mr() * 3.6), z: (mr() > 0.5 ? 1 : -1) * (1.6 + mr() * 3.6), s: 0.3 + mr() * 0.5, o: mr() * 5 };
    micro.push(b);
    g.add(b);
  }

  // interactive bubbles
  const paths: ((t: number) => [number, number])[] = [
    (t) => sq(t * 0.05),
    (t) => sq(-t * 0.045 + 0.5),
    (t) => [Math.sin(t * 0.16) * 6.2, 0],
    (t) => [0, Math.cos(t * 0.14) * 6.2],
    (t) => sq(t * 0.04 + 0.25),
  ];
  function sq(u: number): [number, number] {
    u = ((u % 1) + 1) % 1;
    const R = 6.7;
    const s = u * 4;
    const k = s % 1;
    const side = Math.floor(s);
    const a = -R + k * 2 * R;
    if (side === 0) return [a, -R];
    if (side === 1) return [R, a];
    if (side === 2) return [-a, R];
    return [-R, -a];
  }
  let popped = 0;
  const bubbles: { m: THREE.Mesh; ia: { pos: THREE.Vector3 }; alive: boolean; mat: THREE.ShaderMaterial }[] = [];
  paths.forEach((p, i) => {
    const mat = makeBubbleMaterial();
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), mat);
    const inner = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.4, 0.4, 0.4)), new THREE.LineBasicMaterial({ color: hdr(0x8ff0d8, 2) }));
    const inner2 = inner.clone();
    inner2.scale.setScalar(0.5);
    m.add(inner, inner2);
    g.add(m);
    const ia = S.ia({
      id: "bub" + i,
      pos: v3(),
      radius: 1.0,
      auto: true,
      label: "气泡",
      enabled: () => bubbles[i].alive,
      onUse: () => {
        const b = bubbles[i];
        if (!b.alive) return;
        b.alive = false;
        popped++;
        game.sfx("pop");
        cubeBurst(g, S.anim, m.position.clone(), 0x8ff0d8, 0.5, 5);
        cubeBurst(g, S.anim, m.position.clone(), 0xffffff, 0.2, 3, 0.8);
        S.anim.add(0.35, (k) => {
          mat.uniforms.uPop.value = k;
          m.scale.setScalar(1 + k * 0.6);
        }, () => (m.visible = false));
        game.toast(`穿过气泡 ${popped} / 5`, popped === 5 ? "你离开了第五个循环" : "进入一个循环，又脱离进另一个");
        if (popped === 5) finish();
      },
    });
    bubbles.push({ m, ia, alive: true, mat });
    void p;
  });

  // nested glass boxes
  const nest = new THREE.Group();
  nest.position.set(0, 3.8, 0);
  const sizes = [2.6, 2.0, 1.5, 1.05, 0.68, 0.4];
  const nestBoxes: THREE.Group[] = [];
  sizes.forEach((s, i) => {
    const bx = new THREE.Group();
    const glassM = kit.glass(0x9ff5e0, 0.08 + i * 0.02);
    bx.add(new THREE.Mesh(new THREE.BoxGeometry(s, s, s), glassM));
    bx.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s, s, s)), new THREE.LineBasicMaterial({ color: hdr(i % 2 ? 0xffffff : 0x8ff0d8, 2.2), transparent: true })));
    nest.add(bx);
    nestBoxes.push(bx);
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 2), kit.emissive(0xffffff, 6));
  nest.add(core, kit.glow(0x8ff0d8, 2.5, 0.6));
  g.add(nest);
  const nestBeam = makeBeamMaterial(new THREE.Color(0x8ff0d8), 1.4);
  const nb = beamColumn(nestBeam, 0.9, 3.8);
  g.add(nb);

  let done = false;
  function finish() {
    done = true;
    game.sfx("whoosh");
    nestBoxes.forEach((bx, i) => {
      const base = 1;
      S.anim.add(1.6, (k) => {
        const e = ease.inOut(k);
        bx.scale.setScalar(base + e * (4 - i * 0.4));
        bx.children.forEach((c) => {
          const mm = (c as THREE.Mesh).material as THREE.Material & { opacity: number };
          mm.opacity = (1 - e) * (c instanceof THREE.LineSegments ? 1 : 0.15);
        });
      }, () => {
        bx.scale.setScalar(0.001);
        S.anim.add(1.2, (k) => {
          bx.scale.setScalar(ease.outBack(k));
          bx.children.forEach((c) => {
            const mm = (c as THREE.Mesh).material as THREE.Material & { opacity: number };
            mm.opacity = c instanceof THREE.LineSegments ? 1 : 0.1;
          });
        });
      }, i * 0.18);
    });
    setTimeout(() => {
      game.say(LORE[3].done, GUIDE_NAME);
      game.solve();
    }, 2600);
  }

  g.add(kit.motes(60, H, 6, 0x8ff0d8, 0.07));
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    rects,
    fragmentPos: v3(0, 0, 0),
    status: () => (done ? "无限阶盒子已展开" : `穿过能量气泡 ${popped} / 5`),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      pools.forEach((p) => (p.uniforms.uTime.value = t));
      bm.uniforms.uTime.value = t;
      nestBeam.uniforms.uTime.value = t;
      micro.forEach((b) => {
        const u = b.userData;
        const y = ((t * u.s + u.o) % 3) as number;
        b.position.set(u.x + Math.sin(t + u.o) * 0.1, y * 0.9, u.z);
        b.scale.setScalar(Math.sin((y / 3) * Math.PI));
      });
      bubbles.forEach((b, i) => {
        b.mat.uniforms.uTime.value = t + i;
        if (!b.alive) return;
        const [x, z] = paths[i](t);
        b.m.position.set(x, 1.05 + Math.sin(t * 1.3 + i) * 0.15, z);
        b.ia.pos.set(x, 0, z);
        b.m.children[0].rotation.set(t * 0.7, t * 0.5, 0);
        b.m.children[1].rotation.set(-t, 0, t * 0.6);
      });
      nestBoxes.forEach((bx, i) => {
        bx.rotation.set(t * 0.1 * (i % 2 ? -1 : 1) * (1 + i * 0.3), t * 0.15 * (1 + i * 0.2), i * 0.3);
      });
      nest.position.y = 3.8 + Math.sin(t * 0.8) * 0.12;
    },
    restoreSolved() {
      done = true;
      popped = 5;
      bubbles.forEach((b) => {
        b.alive = false;
        b.m.visible = false;
      });
    },
  };
};

/* ─────────────────────── 4 · 第四阶段 连环宇宙 ─────────────────────── */
export const buildStage4: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "slate", topRepeat: 2.5, seed: 41, lanterns: 0xffd27a });
  const { g, H } = S;
  const eng = new THREE.Mesh(
    new THREE.PlaneGeometry(H * 2 - 0.8, H * 2 - 0.8),
    new THREE.MeshBasicMaterial({
      map: engravingTexture(["N", "ℵ0", "ω", "φ", "↑", "→", "∞", "ε0", "Γ", "ψ", "κ", "λ", "Σ", "N↑N", "N→N→N", "φ(φ(1))", "ℵ1", "Ω"], 1024, "#ffd27a"),
      color: hdr(0xffc060, 0.4),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  eng.rotation.x = -Math.PI / 2;
  eng.position.y = 0.012;
  g.add(eng);

  // tower base
  const towerMat = kit.pbr("slate", 0.8, { tint: 0x8a8f99 });
  const gold = kit.pbr("gold", 1, { roughness: 0.35 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 0.7, 7), towerMat);
  base.position.y = 0.35;
  base.castShadow = true;
  g.add(base);
  S.col(0, 0, 1.6);
  const tiers: THREE.Group[] = [];
  const tierH = 0.5;
  for (let i = 0; i < 7; i++) {
    const tg = new THREE.Group();
    const rr = 1.12 - i * 0.08;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.92, rr, tierH * 0.8, 7), towerMat);
    c.castShadow = true;
    const band = new THREE.Mesh(new THREE.TorusGeometry(rr * 0.98, 0.035, 8, 7), kit.emissive(0xffcf70, 3, 0x553311));
    band.rotation.x = Math.PI / 2;
    band.position.y = tierH * 0.42;
    const goldRing = new THREE.Mesh(new THREE.CylinderGeometry(rr * 1.0, rr * 1.0, 0.06, 7), gold);
    goldRing.position.y = -tierH * 0.4;
    tg.add(c, band, goldRing);
    tg.position.y = 0.7 + tierH * 0.4 + i * tierH;
    tg.scale.setScalar(0.001);
    tg.visible = false;
    g.add(tg);
    tiers.push(tg);
  }
  // chain universe (interlocked rings)
  const chain = new THREE.Group();
  const chainMat = kit.emissive(0xffd27a, 2.5, 0x664422);
  const links: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 12, 48), i % 2 ? chainMat : gold);
    const a = (i / 8) * Math.PI * 2;
    t.position.set(Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25);
    t.rotation.y = -a;
    if (i % 2) t.rotation.x = Math.PI / 2;
    chain.add(t);
    links.push(t);
  }
  chain.position.y = 0.7 + 7 * tierH + 1.4;
  chain.scale.setScalar(0.001);
  chain.visible = false;
  g.add(chain);

  const labels = ["N", "N+N", "N×N", "N↑N", "N↑↑N", "N→N→N", "φ(1)"];
  let next = 0;
  const plates: { ring: THREE.MeshStandardMaterial; label: THREE.Mesh; beam: THREE.ShaderMaterial }[] = [];
  labels.forEach((lab, i) => {
    const a = -Math.PI / 2 - 0.6 + i * 0.98;
    const rad = 3.3 + i * 0.5;
    const x = Math.cos(a) * rad,
      z = Math.sin(a) * rad;
    const pg = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.7, 0.08, 32), kit.pbr("basalt", 0.5));
    disc.position.y = 0.04;
    disc.receiveShadow = true;
    const ringM = kit.emissive(0xffcf70, 0.25, 0x332211);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.03, 8, 40), ringM);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.085;
    const label = kit.plate(lab, 1.15, 0.5, "#ffe2a0");
    label.rotation.x = -Math.PI / 2;
    label.position.y = 0.1;
    (label.material as THREE.MeshBasicMaterial).opacity = 0.45;
    const bmat = makeBeamMaterial(new THREE.Color(0xffd27a), 1.5);
    bmat.uniforms.uFade.value = 0;
    const beam = beamColumn(bmat, 0.5, 2.2);
    pg.add(disc, ring, label, beam);
    pg.position.set(x, 0, z);
    g.add(pg);
    plates.push({ ring: ringM, label, beam: bmat });
    S.ia({
      id: "plate" + i,
      pos: v3(x, 0, z),
      radius: 0.62,
      auto: true,
      label: lab,
      enabled: () => !game.isSolved() && next < 7,
      onUse: () => {
        if (i < next) return;
        if (i === next) {
          next++;
          ringM.emissiveIntensity = 3;
          (label.material as THREE.MeshBasicMaterial).opacity = 1;
          S.anim.add(0.8, (k) => (bmat.uniforms.uFade.value = k));
          const tg = tiers[i];
          tg.visible = true;
          game.sfx("good");
          S.anim.add(0.9, (k) => tg.scale.setScalar(ease.outBack(k)));
          game.status(`运算 ${lab}`);
          if (next === 7) finish();
        } else {
          game.sfx("wrong");
          game.shake(0.35);
          game.toast("运算失序", `下一块应是「${labels[next]}」——塔已崩塌，从 N 重来`);
          next = 0;
          plates.forEach((p) => {
            p.ring.emissiveIntensity = 0.25;
            (p.label.material as THREE.MeshBasicMaterial).opacity = 0.45;
            p.beam.uniforms.uFade.value = 0;
          });
          tiers.forEach((tg) => {
            tg.scale.setScalar(0.001);
            tg.visible = false;
          });
        }
      },
    });
  });

  let done = false;
  function finish() {
    done = true;
    chain.visible = true;
    game.sfx("bridge");
    S.anim.add(2.2, (k) => chain.scale.setScalar(ease.outBack(k)), () => {
      game.say(["从一个小循环，到巨大循环、超级循环、超巨大循环……这无限种名称的循环的总和，又是一个循环。", ...LORE[4].done], GUIDE_NAME);
      game.solve();
    });
  }

  g.add(kit.motes(50, H, 7, 0xffd27a, 0.06));
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(-4.2, 0, 3.2),
    status: () => (done ? "连环宇宙已成" : next < 7 ? `下一块石板：${labels[next]}（${next} / 7）` : ""),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      plates.forEach((p) => (p.beam.uniforms.uTime.value = t));
      tiers.forEach((tg, i) => (tg.rotation.y = t * 0.15 * (i % 2 ? -1 : 1)));
      chain.rotation.y = t * 0.35;
      chain.rotation.z = Math.sin(t * 0.4) * 0.15;
      links.forEach((l, i) => (l.rotation.z = t * (i % 2 ? 0.8 : -0.8)));
    },
    restoreSolved() {
      done = true;
      next = 7;
      plates.forEach((p) => {
        p.ring.emissiveIntensity = 3;
        (p.label.material as THREE.MeshBasicMaterial).opacity = 1;
        p.beam.uniforms.uFade.value = 1;
      });
      tiers.forEach((tg) => {
        tg.visible = true;
        tg.scale.setScalar(1);
      });
      chain.visible = true;
      chain.scale.setScalar(1);
    },
  };
};

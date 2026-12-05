import * as THREE from "three";
import type { BoxBuilder } from "./types";
import { shell, v3, withPos, hdr, ease, beamColumn, cubeBurst } from "./common";
import { makeBeamMaterial, makeMandalaMaterial, makeDataMaterial, makeStarMaterial } from "../core/shaders";
import { circuitTexture, engravingTexture, glyphAtlas, textTexture } from "../core/textures";
import { mulberry32 } from "../core/noise";
import { Guide } from "../actors/characters";
import { LORE, GUIDE_NAME } from "../data/lore";
import { LAYOUT, EDGES } from "./layout";

/* ─────────────────────── 9 · 第九阶段 无量梦境 ─────────────────────── */
export const buildStage9: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "grass", topRepeat: 3, topTint: 0xf0c8f0, seed: 91, lanterns: 0xffc2e0, sideTint: 0xf0d8e8 });
  const { g, H } = S;
  const r = mulberry32(99);

  // inverted mirror island ("每一层梦境只是更高一层梦境的投影")
  const mirrorIsland = kit.plinth({ half: H * 0.7, top: "grass", topRepeat: 2, topTint: 0xc8d0ff, seed: 93, sideTint: 0xd8e0ff, lanterns: 0xb8c8ff });
  mirrorIsland.rotation.x = Math.PI;
  mirrorIsland.position.y = 15;
  g.add(mirrorIsland);
  for (let i = 0; i < 3; i++) {
    const tr = kit.tree(930 + i, 0.9, 0xb8a0e8);
    tr.rotation.x = Math.PI;
    tr.position.set(-2 + i * 2.2, 15 - 0.0, (i - 1) * 1.6);
    g.add(tr);
  }
  // pastel trees + flowers
  (
    [
      [-5.6, -5.2],
      [-5.8, 1.5],
      [2.5, 6.0],
    ] as const
  ).forEach(([x, z], i) => {
    const tr = kit.tree(910 + i, 1.1, i % 2 ? 0xf0a8d0 : 0xffc8e0);
    tr.position.set(x, 0, z);
    g.add(tr);
    S.col(x, z, 0.5);
  });
  const flowerGeo = new THREE.SphereGeometry(0.06, 8, 6);
  const flowers = new THREE.InstancedMesh(flowerGeo, new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: 0x442233 }), 260);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 260; i++) {
    const x = (r() * 2 - 1) * (H - 0.6),
      z = (r() * 2 - 1) * (H - 0.6);
    m4.makeTranslation(x, 0.25 + r() * 0.15, z);
    flowers.setMatrixAt(i, m4);
    flowers.setColorAt(i, new THREE.Color().setHSL(0.85 + r() * 0.2, 0.6, 0.75 + r() * 0.15));
  }
  g.add(flowers);
  g.add(kit.grass(H, 4000, (x, z) => Math.hypot(x, z + 1.2) < 1.0, 0x8a6aa8, 0xffd8f0) ?? new THREE.Group());

  // clouds
  const clouds: THREE.Sprite[] = [];
  for (let i = 0; i < 18; i++) {
    const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.glowTex, color: new THREE.Color().setHSL(0.85 + r() * 0.15, 0.5, 0.9), transparent: true, opacity: 0.45, depthWrite: false }));
    c.scale.setScalar(2.5 + r() * 3);
    c.position.set((r() * 2 - 1) * 9, 6 + r() * 6, (r() * 2 - 1) * 9);
    c.userData.s = 0.1 + r() * 0.2;
    clouds.push(c);
    g.add(c);
  }
  // koi swimming in air
  const koi: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const k = new THREE.Group();
    const col = i % 2 ? 0xff8040 : 0xfff4ea;
    const bodyM = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, clearcoat: 1, sheen: 0.5 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), bodyM);
    body.scale.set(0.7, 0.6, 2.0);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 8), new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    tail.rotation.x = -Math.PI / 2;
    tail.scale.set(1, 1, 0.2);
    tail.position.z = -0.55;
    if (i % 2 === 0) {
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshStandardMaterial({ color: 0xff3020 }));
      spot.position.set(0, 0.1, 0.1);
      k.add(spot);
    }
    k.add(body, tail);
    g.add(k);
    koi.push(k);
  }

  // dream bells
  const bells = [v3(5, 0, -4.2), v3(5, 0, 3.8), v3(0, 0, -1.2)];
  const rung = [false, false, false];
  const bellMeshes: THREE.Group[] = [];
  const woodM = kit.pbr("wood", 0.3, { tint: 0xc07a6a });
  bells.forEach((p, i) => {
    const frame = new THREE.Group();
    for (const sx of [-0.7, 0.7]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.4, 8), woodM);
      post.position.set(sx, 1.2, 0);
      post.castShadow = true;
      frame.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.18), woodM);
    beam.position.y = 2.45;
    frame.add(beam);
    const bellG = new THREE.Group();
    const prof = [new THREE.Vector2(0.02, 0), new THREE.Vector2(0.12, -0.05), new THREE.Vector2(0.18, -0.25), new THREE.Vector2(0.22, -0.5), new THREE.Vector2(0.3, -0.62), new THREE.Vector2(0.28, -0.66)];
    const bell = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), kit.pbr("gold", 1, { roughness: 0.25, side: THREE.DoubleSide }));
    bell.castShadow = true;
    const clap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), kit.emissive(0xffc2e0, 2));
    clap.position.y = -0.6;
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.7), new THREE.MeshStandardMaterial({ color: 0xff6aa0, side: THREE.DoubleSide }));
    ribbon.position.y = -1.0;
    bellG.add(bell, clap, ribbon);
    bellG.position.y = 2.38;
    frame.add(bellG);
    frame.position.copy(p);
    frame.rotation.y = i === 2 ? 0 : Math.PI / 2;
    g.add(frame);
    S.col(p.x + (i === 2 ? -0.7 : 0), p.z + (i === 2 ? 0 : -0.7), 0.3);
    S.col(p.x + (i === 2 ? 0.7 : 0), p.z + (i === 2 ? 0 : 0.7), 0.3);
    bellMeshes.push(bellG);
    S.ia({
      id: "bell" + i,
      pos: p.clone(),
      radius: 1.8,
      label: "敲响梦铃",
      enabled: () => !rung[i],
      mesh: frame,
      onUse: () => {
        rung[i] = true;
        game.sfx("gong");
        game.flash(0.25);
        S.anim.add(3, (k) => (bellG.rotation.z = Math.sin(k * 18) * 0.5 * (1 - k)));
        const n = rung.filter(Boolean).length;
        S.anim.add(3, (k) => (mirrorIsland.position.y = 15 - (n - 1 + ease.inOut(k)) * 1.6));
        game.setDream(0.6 + n * 0.14);
        game.toast(`梦境第 ${n} 层`, n === 1 ? "第一层与第二层之间，差距比虚幻与现实更大" : n === 2 ? "差距的无限扩展与延伸" : "一直到无限层");
        if (n === 3) {
          setTimeout(() => {
            game.say(LORE[9].done, GUIDE_NAME);
            game.solve();
          }, 2500);
        }
      },
    });
  });

  g.add(kit.motes(80, H, 8, 0xffd0f0, 0.08));
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(-2.8, 0, 3.2),
    status: () => (rung.every(Boolean) ? "你醒在更高一层梦里" : `敲响梦铃 ${rung.filter(Boolean).length} / 3`),
    onEnter() {
      game.setDream(0.6 + rung.filter(Boolean).length * 0.14);
    },
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      mirrorIsland.rotation.y = Math.sin(t * 0.1) * 0.1;
      clouds.forEach((c) => {
        c.position.x += c.userData.s * dt;
        if (c.position.x > 10) c.position.x = -10;
      });
      koi.forEach((k, i) => {
        const a = t * (0.3 + i * 0.05) + i * 1.6;
        const rad = 3.5 + i * 0.8;
        const x = Math.cos(a) * rad,
          z = Math.sin(a) * rad,
          y = 3 + Math.sin(t * 0.8 + i) * 0.8;
        const nx = Math.cos(a + 0.05) * rad,
          nz = Math.sin(a + 0.05) * rad;
        k.position.set(x, y, z);
        k.lookAt(nx, y + Math.cos(t * 0.8 + i) * 0.05, nz);
        k.children[k.children.length - 1].rotation.y = Math.sin(t * 6 + i) * 0.5;
      });
    },
    restoreSolved() {
      rung.fill(true);
      mirrorIsland.position.y = 15 - 4.8;
    },
  };
};

/* ─────────────────────── 10 · 第十阶段 万象神域 ─────────────────────── */
export const buildStage10: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "marble", topRepeat: 2, topTint: 0xe0d0b0, seed: 101, lanterns: 0xffcf6b });
  const { g, H } = S;
  const mandala = makeMandalaMaterial();
  const md = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 13.5), mandala);
  md.rotation.x = -Math.PI / 2;
  md.position.y = 0.015;
  g.add(md);

  const lacquer = new THREE.MeshPhysicalMaterial({ color: 0x8a1f17, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 });
  const gold = kit.pbr("gold", 1, { roughness: 0.3 });
  const roofMat = kit.pbr("slate", 1, { tint: 0x30343c });
  const marble = kit.pbr("marble", 0.6);
  const shrines = [
    { n: "下梵", p: v3(-5, 0, -3.6), c: 0xffe0a0 },
    { n: "上梵", p: v3(5, 0, -3.6), c: 0xffcf6b },
    { n: "超梵", p: v3(0, 0, 5), c: 0xfff6e0 },
  ];
  const med = [false, false, false];
  const shrineOrbs: THREE.Mesh[] = [];
  const beams: THREE.ShaderMaterial[] = [];
  shrines.forEach((s, i) => {
    const sh = new THREE.Group();
    for (let k = 0; k < 2; k++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(2.4 - k * 0.3, 0.18, 2.4 - k * 0.3), marble);
      st.position.y = 0.09 + k * 0.18;
      st.receiveShadow = st.castShadow = true;
      sh.add(st);
    }
    for (const [x, z] of [
      [0.85, 0.85],
      [-0.85, 0.85],
      [0.85, -0.85],
      [-0.85, -0.85],
    ]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.9, 12), lacquer);
      c.position.set(x, 0.36 + 0.95, z);
      c.castShadow = true;
      sh.add(c);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 2.1), gold);
    lintel.position.y = 2.3;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.95, 0.9, 4, 1), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 2.82;
    roof.castShadow = true;
    const eave = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.25, 4, 1, true), gold);
    eave.rotation.y = Math.PI / 4;
    eave.position.y = 2.42;
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), gold);
    fin.position.y = 3.35;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.4, 8), gold);
    spire.position.y = 3.6;
    sh.add(lintel, roof, eave, fin, spire);
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 2), kit.emissive(s.c, 0.3, 0x332200));
    orb.position.y = 1.4;
    sh.add(orb);
    shrineOrbs.push(orb);
    const pl = kit.plate(s.n, 1.0, 0.32, "#ffe8b8");
    pl.position.set(0, 2.3, 1.07);
    sh.add(pl);
    const bm = makeBeamMaterial(new THREE.Color(s.c), 0.9);
    bm.uniforms.uFade.value = 0;
    const beam = beamColumn(bm, 0.32, 10);
    beam.position.y = 3.4;
    sh.add(beam);
    beams.push(bm);
    sh.position.copy(s.p);
    if (i === 2) sh.rotation.y = Math.PI;
    g.add(sh);
    S.col(s.p.x, s.p.z, 1.15);
    S.ia({
      id: "shrine" + i,
      pos: s.p.clone(),
      radius: 2.1,
      hold: 1.6,
      label: `长按冥想 · ${s.n}`,
      enabled: () => !med[i],
      mesh: sh,
      onUse: () => {
        med[i] = true;
        game.sfx("gong");
        (orb.material as THREE.MeshStandardMaterial).emissiveIntensity = 4;
        S.anim.add(2, (k) => (bm.uniforms.uFade.value = k));
        const n = med.filter(Boolean).length;
        S.anim.add(2, (k) => (mandala.uniforms.uPower.value = 0.2 + (n - 1 + k) * 0.3));
        game.toast(`冥想 · ${s.n}`, ["不可规范、不可判断、不可思议", "无限超越性亦是它的一部分", "而超梵之上，仍有无尽类别"][n - 1]);
        if (n === 3) finish();
      },
    });
  });

  // lotus
  const lotus = new THREE.Group();
  const petals: THREE.Mesh[] = [];
  const petalGeo = new THREE.SphereGeometry(0.5, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  petalGeo.scale(0.45, 1.3, 0.18);
  petalGeo.translate(0, 0, 0);
  const petalMat = new THREE.MeshPhysicalMaterial({ color: 0xffe2ea, roughness: 0.4, sheen: 1, sheenColor: new THREE.Color(0xffa0c0), emissive: 0xff8ab0, emissiveIntensity: 0.15, side: THREE.DoubleSide });
  for (let layer = 0; layer < 2; layer++) {
    const n = layer ? 8 : 10;
    for (let k = 0; k < n; k++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      const a = (k / n) * Math.PI * 2 + layer * 0.3;
      const piv = new THREE.Group();
      piv.rotation.y = a;
      p.position.z = 0.35 - layer * 0.12;
      p.userData.layer = layer;
      piv.add(p);
      lotus.add(piv);
      petals.push(p);
    }
  }
  const lotusCore = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), kit.emissive(0xffd27a, 0.8, 0x553300));
  lotusCore.position.y = 0.3;
  lotus.add(lotusCore);
  const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.3, 32), marble);
  lotusBase.position.y = 0.15;
  g.add(lotusBase);
  lotus.position.y = 0.3;
  g.add(lotus);
  S.col(0, 0, 1.45);
  let bloom = 0;
  const halos = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(1.6 + k * 0.7, 0.03, 8, 96), new THREE.MeshBasicMaterial({ color: hdr(0xffd27a, 1.6 - k * 0.3), transparent: true, opacity: 0 }));
    halos.add(t);
  }
  halos.position.y = 5;
  g.add(halos);

  let done = false;
  function finish() {
    done = true;
    S.anim.add(3.5, (k) => {
      bloom = ease.inOut(k);
      halos.children.forEach((h) => (((h as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = k));
      (lotusCore.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8 + k * 4;
    }, () => {
      game.say(LORE[10].done, GUIDE_NAME);
      game.solve();
    });
  }

  g.add(kit.motes(60, H, 8, 0xffe0a0, 0.06));
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(0, 0, 2.5),
    status: () => (done ? "莲华已开" : `冥想 ${med.filter(Boolean).length} / 3`),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      mandala.uniforms.uTime.value = t;
      beams.forEach((b) => (b.uniforms.uTime.value = t));
      shrineOrbs.forEach((o, i) => {
        o.rotation.y = t * (med[i] ? 1.5 : 0.3);
        o.position.y = 1.4 + Math.sin(t * 1.3 + i) * 0.08;
      });
      petals.forEach((p) => {
        const l = p.userData.layer;
        const closed = 0.15 + l * 0.05;
        const open = l ? 0.9 : 1.25;
        p.rotation.x = -(closed + (open - closed) * bloom) + Math.sin(t * 1.2) * 0.02;
      });
      lotus.rotation.y = t * 0.08;
      halos.children.forEach((h, k) => {
        h.rotation.x = Math.PI / 2 + Math.sin(t * 0.4 + k) * 0.25;
        h.rotation.y = t * (0.2 + k * 0.1) * (k % 2 ? -1 : 1);
      });
    },
    restoreSolved() {
      done = true;
      med.fill(true);
      bloom = 1;
      beams.forEach((b) => (b.uniforms.uFade.value = 1));
      shrineOrbs.forEach((o) => ((o.material as THREE.MeshStandardMaterial).emissiveIntensity = 4));
      halos.children.forEach((h) => (((h as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 1));
      mandala.uniforms.uPower.value = 1.1;
    },
  };
};

/* ─────────────────────── 11 · 第十一阶段 超级电脑 ─────────────────────── */
export const buildStage11: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const blackGlass = new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.15, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
  const S = shell(ctx, { top: "slate", topMaterial: blackGlass, seed: 111, lanterns: 0x5fe6ff, sideTint: 0x8a96a8 });
  const { g, H } = S;
  const circ = new THREE.Mesh(
    new THREE.PlaneGeometry(H * 2 - 0.8, H * 2 - 0.8),
    new THREE.MeshBasicMaterial({ map: circuitTexture(1024), color: hdr(0x5fe6ff, 0.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  circ.rotation.x = -Math.PI / 2;
  circ.position.y = 0.012;
  g.add(circ);

  // server racks
  const rackMat = kit.pbr("metal", 1, { tint: 0x22262c });
  const dataMats: THREE.ShaderMaterial[] = [];
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const z = -5.6 + k * 2.8;
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.4, 1.6), rackMat);
      rack.position.set(sx * 6.6, 1.7, z);
      rack.castShadow = true;
      g.add(rack);
      S.col(sx * 6.6, z - 0.4, 0.6);
      S.col(sx * 6.6, z + 0.4, 0.6);
      const dm = makeDataMaterial(new THREE.Color(k % 2 ? 0x5fe6ff : 0x8fffc8));
      dataMats.push(dm);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.0), dm);
      face.position.set(sx * 6.6 - sx * 0.51, 1.7, z);
      face.rotation.y = -sx * Math.PI / 2;
      g.add(face);
    }
  }

  // core hologram
  const core = new THREE.Group();
  const ico = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.0, 1)), new THREE.LineBasicMaterial({ color: hdr(0x5fe6ff, 2.5) }));
  const ico2 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.6, 0)), new THREE.LineBasicMaterial({ color: hdr(0xffffff, 2) }));
  const coreStar = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), makeStarMaterial(new THREE.Color(0.3, 0.9, 1.0), 2.4));
  core.add(ico, ico2, coreStar, kit.glow(0x5fe6ff, 3, 0.5));
  core.position.y = 3;
  g.add(core);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.25, 6), kit.pbr("metal", 1, { tint: 0x3a4048 }));
  pad.position.y = 0.12;
  g.add(pad);
  const padBeam = makeBeamMaterial(new THREE.Color(0x5fe6ff), 1.2);
  const pb = beamColumn(padBeam, 0.9, 3);
  pb.position.y = 0.25;
  g.add(pb);
  S.col(0, 0, 1.35);

  // permutations: 5! = 120 tiny cubes
  const perm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff }), 120);
  perm.frustumCulled = false;
  for (let i = 0; i < 120; i++) perm.setColorAt(i, new THREE.Color().setHSL(0.45 + (i / 120) * 0.25, 0.9, 0.6).multiplyScalar(2.4));
  g.add(perm);
  let permK = 0;
  const m4 = new THREE.Matrix4();

  const names = ["盒子", "学科", "概念", "想象", "无法想象"];
  const angles = [0, 55, 125, 180, 300].map((d) => (d * Math.PI) / 180);
  const seq: string[] = [];
  const screens: THREE.MeshBasicMaterial[] = [];
  const links: THREE.Mesh[] = [];
  names.forEach((n, i) => {
    const a = angles[i];
    const p = v3(Math.cos(a) * 4.3, 0, Math.sin(a) * 4.3);
    const term = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.6), rackMat);
    base.position.y = 0.45;
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.8), kit.pbr("metal", 1, { tint: 0x5a6068 }));
    top.position.y = 0.94;
    top.rotation.x = -0.4;
    const scrM = new THREE.MeshBasicMaterial({ map: textTexture(n, { w: 512, h: 256, size: n.length > 2 ? 90 : 120, color: "#bff8ff", bg: "#02131a" }), color: hdr(0xffffff, 0.5) });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.55), scrM);
    scr.position.set(0, 1.0, 0.04);
    scr.rotation.x = -0.4 - Math.PI / 2 + Math.PI / 2;
    scr.rotation.x = -0.4;
    scr.position.y = 1.0;
    scr.translateZ(0.0);
    term.add(base, top, scr);
    term.children.forEach((c) => (c.castShadow = true));
    term.position.copy(p);
    term.lookAt(0, 0, 0);
    term.rotateY(0);
    g.add(term);
    // screen faces outward (toward player approaching from outside): flip
    term.rotation.y += Math.PI;
    screens.push(scrM);
    S.col(p.x, p.z, 0.65);
    // data link to core
    const len = 4.3;
    const link = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 6), new THREE.MeshBasicMaterial({ color: hdr(0x5fe6ff, 3), transparent: true, opacity: 0 }));
    const mid = p.clone().multiplyScalar(0.5).setY(2);
    link.position.copy(mid);
    link.lookAt(0, 3, 0);
    link.rotateX(Math.PI / 2);
    link.scale.y = Math.hypot(len, 2);
    g.add(link);
    links.push(link);
    S.ia({
      id: "term" + i,
      pos: p.clone(),
      radius: 1.7,
      label: `启动终端 · ${n}`,
      enabled: () => !seq.includes(n),
      mesh: term,
      onUse: () => {
        seq.push(n);
        game.sfx("good");
        scrM.color.copy(hdr(0xffffff, 1.6));
        (link.material as THREE.MeshBasicMaterial).opacity = 0.9;
        game.status("序列：" + seq.join(" → "));
        if (seq.length === 5) finish();
      },
    });
  });

  let done = false;
  function finish() {
    done = true;
    game.sfx("bridge");
    game.toast("序列：" + seq.join(" → "), "这是 120 种排列中的一种");
    S.anim.add(3, (k) => (permK = ease.outCubic(k)), () => {
      game.say([`你的序列是「${seq.join("→")}」。`, ...LORE[11].done], GUIDE_NAME);
      game.solve();
    });
  }

  g.add(kit.motes(40, H, 5, 0x5fe6ff, 0.05));
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(0, 0, 2.6),
    status: () => (done ? "集体已构成" : seq.length ? "序列：" + seq.join(" → ") : "以任意顺序启动五台终端"),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      dataMats.forEach((d) => (d.uniforms.uTime.value = t));
      padBeam.uniforms.uTime.value = t;
      (coreStar.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
      ico.rotation.set(t * 0.3, t * 0.4, 0);
      ico2.rotation.set(-t * 0.5, 0, t * 0.6);
      core.position.y = 3 + Math.sin(t) * 0.1;
      (circ.material as THREE.MeshBasicMaterial).opacity = 0.7 + Math.sin(t * 2) * 0.3;
      if (permK > 0) {
        for (let i = 0; i < 120; i++) {
          const u = i / 120;
          const phi = Math.acos(1 - 2 * ((i + 0.5) / 120));
          const th = Math.PI * (1 + Math.sqrt(5)) * i + t * 0.3;
          const rad = (1.5 + Math.sin(t * 2 + i) * 0.1) * permK;
          m4.makeRotationY(t + u * 10);
          m4.setPosition(Math.sin(phi) * Math.cos(th) * rad, 3 + Math.cos(phi) * rad, Math.sin(phi) * Math.sin(th) * rad);
          perm.setMatrixAt(i, m4);
        }
        perm.instanceMatrix.needsUpdate = true;
      } else {
        for (let i = 0; i < 120; i++) perm.setMatrixAt(i, m4.makeScale(0, 0, 0));
        perm.instanceMatrix.needsUpdate = true;
      }
    },
    restoreSolved() {
      done = true;
      names.forEach((n) => seq.push(n));
      screens.forEach((s) => s.color.copy(hdr(0xffffff, 1.6)));
      links.forEach((l) => ((l.material as THREE.MeshBasicMaterial).opacity = 0.9));
      permK = 1;
    },
  };
};

/* ─────────────────────── 12 · 第十二阶段 无限结合点 ─────────────────────── */
export const buildStage12: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const S = shell(ctx, { top: "marble", topRepeat: 2, seed: 121, lanterns: 0xe8e4ff });
  const { g, H } = S;
  const CH = "永无止境盒界言字道理数梦神梵概念学科想象无限循环宇宙维度气泡阶段世界集合机器时空因果可能形式法则深渊旅行者一切ΑΩαωφψΣΛ∞あいうえおかきくけこ한국어가나다";
  const eng = new THREE.Mesh(
    new THREE.PlaneGeometry(H * 2 - 0.8, H * 2 - 0.8),
    new THREE.MeshBasicMaterial({ map: engravingTexture([...CH], 1024, "#d8d0ff"), color: hdr(0xc8c0ff, 0.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  eng.rotation.x = -Math.PI / 2;
  eng.position.y = 0.012;
  g.add(eng);

  // glyph rain (points sampling an atlas)
  const atlas = glyphAtlas(CH.slice(0, 64), 64);
  const RN = ctx.quality === "low" ? 500 : 1400;
  const rg = new THREE.BufferGeometry();
  const rp = new Float32Array(RN * 3);
  const rgi = new Float32Array(RN);
  const rs = new Float32Array(RN);
  const rr = mulberry32(12);
  for (let i = 0; i < RN; i++) {
    rp.set([(rr() * 2 - 1) * (H + 1), rr() * 14, (rr() * 2 - 1) * (H + 1)], i * 3);
    rgi[i] = Math.floor(rr() * 64);
    rs[i] = rr();
  }
  rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  rg.setAttribute("gi", new THREE.BufferAttribute(rgi, 1));
  rg.setAttribute("seed", new THREE.BufferAttribute(rs, 1));
  const rainMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uAtlas: { value: atlas }, uSwirl: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float gi; attribute float seed; uniform float uTime; uniform float uSwirl; varying float vGi; varying float vA;
      void main(){
        vec3 p = position;
        float fall = mod(p.y - uTime*(0.6+seed*1.2), 14.0);
        p.y = fall;
        float a = uSwirl * (14.0 - fall) * 0.4 + uTime*uSwirl*0.5;
        float r = length(p.xz) * (1.0 - uSwirl*0.75*(1.0 - fall/14.0));
        float ang = atan(p.z, p.x) + a;
        p.xz = vec2(cos(ang), sin(ang)) * r;
        vGi = floor(gi + floor(uTime*0.5 + seed*7.0)*step(0.85, seed));
        vA = smoothstep(0.0, 1.5, fall) * (1.0 - smoothstep(11.0, 14.0, fall));
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        gl_PointSize = (0.28 + seed*0.25) * (420.0 / -mv.z);
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas; varying float vGi; varying float vA;
      void main(){
        float idx = mod(vGi, 64.0);
        vec2 cell = vec2(mod(idx, 8.0), floor(idx/8.0));
        vec2 uv = (cell + vec2(gl_PointCoord.x, gl_PointCoord.y)) / 8.0;
        float a = texture2D(uAtlas, uv).a * vA;
        gl_FragColor = vec4(vec3(0.85,0.82,1.0)*1.8*a, a);
      }`,
  });
  const rain = new THREE.Points(rg, rainMat);
  rain.frustumCulled = false;
  g.add(rain);

  // singularity
  const sing = new THREE.Mesh(new THREE.SphereGeometry(0.45, 40, 30), makeStarMaterial(new THREE.Color(0.75, 0.65, 1.0), 2.6));
  sing.position.y = 2.8;
  const singGlow = kit.glow(0xc8b8ff, 4, 0.6);
  singGlow.position.y = 2.8;
  const ringG = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.9 + k * 0.35, 0.012, 6, 96), new THREE.MeshBasicMaterial({ color: hdr(0xd8d0ff, 2) }));
    t.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    ringG.add(t);
  }
  ringG.position.y = 2.8;
  const ped = kit.pedestal(0.6, 0xe8e4ff);
  g.add(sing, singGlow, ringG, ped);
  S.col(0, 0, 0.75);

  const chars = [
    { c: "永", p: v3(-5, 0, -4.2) },
    { c: "无", p: v3(5, 0, -4.2) },
    { c: "止", p: v3(-5, 0, 4.4) },
    { c: "境", p: v3(5, 0, 4.4) },
  ];
  const got = [false, false, false, false];
  const stones: THREE.Group[] = [];
  const placedGlyphs: THREE.Mesh[] = [];
  chars.forEach((d, i) => {
    const sg = new THREE.Group();
    const stone = kit.rock(0.42, 1200 + i, kit.pbr("marble", 0.5, { tint: 0xd8d4e8 }));
    stone.position.y = 0.3;
    const glyph = kit.plate(d.c, 0.9, 0.9, "#efe8ff");
    glyph.position.y = 1.4;
    sg.add(stone, glyph, withPos(kit.glow(0xc8b8ff, 1.8, 0.5), v3(0, 1.4, 0)));
    sg.position.copy(d.p);
    g.add(sg);
    stones.push(sg);
    const pg = kit.plate(d.c, 1.0, 1.0, "#ffffff");
    pg.position.set(-1.65 + i * 1.1, 5.0, 0);
    pg.visible = false;
    g.add(pg);
    placedGlyphs.push(pg);
    S.ia({
      id: "glyph" + i,
      pos: d.p.clone(),
      radius: 1.0,
      auto: true,
      label: d.c,
      enabled: () => !got[i],
      onUse: () => {
        got[i] = true;
        game.carry(d.c, true);
        game.sfx("good");
        S.anim.add(0.6, (k) => sg.scale.setScalar(1 - k), () => (sg.visible = false));
        const n = got.filter(Boolean).length;
        game.toast(`拾起字石「${d.c}」`, n === 4 ? "回到中央的奇点" : `${n} / 4`);
      },
    });
  });
  let placed = false;
  S.ia({
    id: "sing",
    pos: v3(0, 0, 0),
    radius: 1.7,
    label: () => (got.every(Boolean) ? "将四字献给奇点" : `无限结合点（字石 ${got.filter(Boolean).length} / 4）`),
    enabled: () => !placed,
    mesh: ped,
    onUse: () => {
      if (!got.every(Boolean)) {
        game.sfx("ui");
        game.say(["奇点在等待四个字。它们散落在四角。"], "无限结合点");
        return;
      }
      placed = true;
      chars.forEach((d) => game.carry(d.c, false));
      game.sfx("bridge");
      placedGlyphs.forEach((pg, i) => {
        pg.visible = true;
        pg.scale.setScalar(0.001);
        S.anim.add(0.8, (k) => pg.scale.setScalar(ease.outBack(k)), undefined, i * 0.35);
      });
      S.anim.add(2.5, (k) => (rainMat.uniforms.uSwirl.value = k), undefined, 1.8);
      setTimeout(() => {
        cubeBurst(g, S.anim, v3(0, 2.8, 0), 0xd8d0ff, 0.5, 10, 2);
        game.flash(0.5);
        game.say(["「永无止境」——一切语言的一切排列之中，这四个字也只是其中之一。", ...LORE[12].done], GUIDE_NAME);
        game.solve();
      }, 3800);
    },
  });

  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(0, 0, 2.6),
    status: () => (placed ? "语言全文本组合" : got.every(Boolean) ? "回到中央的奇点" : `拾起字石 ${got.filter(Boolean).length} / 4`),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      rainMat.uniforms.uTime.value = t;
      (sing.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
      ringG.children.forEach((c, k) => {
        c.rotation.x += dt * (0.3 + k * 0.2);
        c.rotation.y += dt * 0.2;
      });
      stones.forEach((s, i) => {
        if (s.visible) s.children[1].position.y = 1.4 + Math.sin(t * 1.5 + i) * 0.1;
        s.children[1].lookAt(s.position.clone().add(v3(0, 1.4, 10)));
      });
      placedGlyphs.forEach((p, i) => (p.position.y = 5 + Math.sin(t * 1.2 + i * 0.7) * 0.1));
    },
    restoreSolved() {
      placed = true;
      got.fill(true);
      stones.forEach((s) => (s.visible = false));
      placedGlyphs.forEach((p) => (p.visible = true));
      rainMat.uniforms.uSwirl.value = 1;
    },
  };
};

/* ─────────────────────── 13 · 「？」 ─────────────────────── */
export const buildStageQ: BoxBuilder = (ctx) => {
  const { kit, game } = ctx;
  const obs = new THREE.MeshPhysicalMaterial({ color: 0x030304, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02 });
  const S = shell(ctx, { top: "basalt", topMaterial: obs, seed: 131, lanterns: 0xffffff, sideTint: 0x707078 });
  const { g, H } = S;
  // faint grid
  const grid = new THREE.GridHelper(H * 2 - 0.8, 16, new THREE.Color(0.5, 0.5, 0.6), new THREE.Color(0.18, 0.18, 0.22));
  grid.position.y = 0.01;
  g.add(grid);

  // mini world inside a glass box
  const holder = new THREE.Group();
  const ped = kit.pedestal(0.7, 0xb8b8c8);
  holder.add(ped);
  const mini = new THREE.Group();
  const minX = Math.min(...LAYOUT.map((p) => p.x)),
    maxX = Math.max(...LAYOUT.map((p) => p.x));
  const minZ = Math.min(...LAYOUT.map((p) => p.z)),
    maxZ = Math.max(...LAYOUT.map((p) => p.z));
  const sc = 1.3 / Math.max(maxX - minX, maxZ - minZ);
  const cx = (minX + maxX) / 2,
    cz = (minZ + maxZ) / 2;
  LAYOUT.forEach((p, i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(16 * sc, 0.05, 16 * sc), new THREE.MeshBasicMaterial({ color: hdr(new THREE.Color(LORE[i].accent), i === 13 ? 3 : 1.6) }));
    b.position.set((p.x - cx) * sc, p.y * sc * 1.5, (p.z - cz) * sc);
    mini.add(b);
  });
  const lp: number[] = [];
  EDGES.forEach(([a, b]) => {
    const A = LAYOUT[a],
      B = LAYOUT[b];
    lp.push((A.x - cx) * sc, A.y * sc * 1.5, (A.z - cz) * sc, (B.x - cx) * sc, B.y * sc * 1.5, (B.z - cz) * sc);
  });
  const lg = new THREE.BufferGeometry();
  lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
  mini.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: hdr(0xffffff, 1.5) })));
  mini.position.y = ped.userData.topY + 0.75;
  holder.add(mini);
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.2, 1.7), kit.glass(0xffffff, 0.08));
  glassBox.position.y = ped.userData.topY + 0.65;
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.7, 1.2, 1.7)), new THREE.LineBasicMaterial({ color: hdr(0xffffff, 2) }));
  edges.position.copy(glassBox.position);
  holder.add(glassBox, edges);
  g.add(holder);
  S.col(0, 0, 0.75);

  // endless stair of boxes rising into the sky
  const STN = 70;
  const stair = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), kit.pbr("marble", 0.5, { tint: 0x9a9aa8 }), STN);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < STN; i++) {
    const u = i / STN;
    const a = u * Math.PI * 9;
    const rad = 22 + u * 30;
    const s = 1.4 * (1 - u * 0.6);
    m4.compose(v3(Math.cos(a) * rad, 9 + u * 90, Math.sin(a) * rad - 30 * u), new THREE.Quaternion().setFromEuler(new THREE.Euler(u * 3, a, 0)), v3(s, s * 0.4, s));
    stair.setMatrixAt(i, m4);
  }
  g.add(stair);

  // giant floating question mark
  const qm = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshBasicMaterial({ map: textTexture("？", { w: 512, h: 512, size: 420, color: "#ffffff", glow: "#ffffff" }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hdr(0xffffff, 1.2), fog: false })
  );
  qm.position.set(0, 9, -5);
  g.add(qm);

  const guide = new Guide(kit);
  guide.root.position.set(-2.6, 0, -1.6);
  guide.root.rotation.y = 0.9;
  g.add(guide.root);
  S.col(-2.6, -1.6, 0.6);

  let ended = false;
  S.ia({
    id: "guideQ",
    pos: v3(-2.6, 0, -1.6),
    radius: 1.8,
    label: "与引路人交谈",
    mesh: guide.root,
    onUse: () => {
      game.sfx("interact");
      game.say(["你收集了十二枚碎片。", "可你要知道：在十二个阶段之上，还有第十三阶段、第十四阶段……以及无穷无尽更强大的阶段。", "中央那只小盒子里，装着你走过的一切。去碰碰它吧。"], GUIDE_NAME);
    },
  });
  S.ia({
    id: "mini",
    pos: v3(0, 0, 0),
    radius: 1.7,
    label: "触碰微缩神盒",
    mesh: holder,
    onUse: () => {
      ended = true;
      game.sfx("gong");
      game.ending();
    },
  });

  g.add(kit.motes(90, H, 10, 0xffffff, 0.06));
  return {
    group: g,
    colliders: S.colliders,
    interactables: S.inter,
    fragmentPos: v3(0, 0, 3),
    status: () => (ended ? "旅程继续" : "触碰中央的微缩神盒"),
    update(t, dt, active) {
      S.anim.update(dt);
      if (!active) return;
      guide.update(t);
      mini.rotation.y = t * 0.2;
      qm.position.y = 9 + Math.sin(t * 0.5) * 0.3;
      (qm.material as THREE.MeshBasicMaterial).opacity = 0.55 + Math.sin(t * 0.7) * 0.2;
      stair.rotation.y = t * 0.01;
    },
  };
};

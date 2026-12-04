import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import crowdUrl from "../assets/crowd.jpg";
import { HALF_L, HALF_W, NET_H, NET_HALF, R, TABLE_Y } from "./physics";
import * as T from "./textures";

export interface World {
  scene: THREE.Scene;
  ball: THREE.Mesh;
  ballMat: THREE.MeshPhysicalMaterial;
  blob: THREE.Mesh;
  playerPaddle: THREE.Group;
  aiPaddle: THREE.Group;
  aiBlob: THREE.Mesh;
  spot: THREE.SpotLight;
  screen: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture };
  flash: THREE.Sprite;
  ring: THREE.Mesh;
}

function remapUV(geo: THREE.BufferGeometry, w: number, h: number) {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  }
  uv.needsUpdate = true;
}

function bladeShape(scale = 1) {
  const s = new THREE.Shape();
  const a = 0.075 * scale,
    b = 0.079 * scale;
  // ellipse with a throat at the bottom
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = -Math.PI / 2 + 0.36 + (i / steps) * (Math.PI * 2 - 0.72);
    const x = Math.cos(t) * a;
    const y = Math.sin(t) * b;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

export function makePaddle(rubberFront: THREE.Texture, rubberBack: THREE.Texture) {
  const g = new THREE.Group();
  const woodTex = T.woodTexture();
  const wood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55, metalness: 0 });
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape(1.0), {
    depth: 0.0058,
    bevelEnabled: true,
    bevelThickness: 0.0004,
    bevelSize: 0.0004,
    bevelSegments: 2,
    curveSegments: 32,
  });
  bladeGeo.translate(0, 0, -0.0029);
  remapUV(bladeGeo, 0.16, 0.17);
  const blade = new THREE.Mesh(bladeGeo, wood);
  blade.castShadow = true;
  g.add(blade);

  const rough = T.roughNoiseTexture(256, 170, 70);
  const mk = (map: THREE.Texture, z: number) => {
    const geo = new THREE.ExtrudeGeometry(bladeShape(0.992), {
      depth: 0.002,
      bevelEnabled: false,
      curveSegments: 32,
    });
    remapUV(geo, 0.16, 0.17);
    const m = new THREE.MeshPhysicalMaterial({
      map,
      roughness: 0.62,
      roughnessMap: rough,
      bumpMap: rough,
      bumpScale: 0.6,
      sheen: 0.4,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xffffff),
      clearcoat: 0.15,
    });
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.z = z;
    mesh.castShadow = true;
    return mesh;
  };
  g.add(mk(rubberFront, 0.0029)); // front (+z) = red
  const back = mk(rubberBack, -0.0029 - 0.002);
  g.add(back);

  // handle
  const hGeo = new RoundedBoxGeometry(0.026, 0.1, 0.03, 4, 0.008);
  const hp = hGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const y = hp.getY(i);
    const f = 1 + Math.max(0, -y / 0.05) * 0.18; // flare at the butt
    hp.setX(i, hp.getX(i) * f);
  }
  hGeo.computeVertexNormals();
  const handleMat = new THREE.MeshStandardMaterial({ map: T.handleTexture(), roughness: 0.45 });
  const handle = new THREE.Mesh(hGeo, handleMat);
  handle.position.y = -0.079 - 0.046;
  handle.castShadow = true;
  g.add(handle);
  const throat = new THREE.Mesh(new RoundedBoxGeometry(0.024, 0.03, 0.012, 2, 0.004), wood);
  throat.position.y = -0.074;
  g.add(throat);
  return g;
}

function makeTable(scene: THREE.Scene) {
  const top = new THREE.Group();
  const topTex = T.tableTopTexture();
  const sideTex = T.tableSideTexture();
  const topMat = new THREE.MeshPhysicalMaterial({
    map: topTex,
    roughness: 0.52,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
  });
  const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.5 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xf0f2f4, roughness: 0.4 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(HALF_W * 2, 0.025, HALF_L * 2), [
    sideMat,
    sideMat,
    topMat,
    sideMat,
    sideMat,
    sideMat,
  ]);
  box.position.y = TABLE_Y - 0.0125;
  box.receiveShadow = true;
  box.castShadow = true;
  top.add(box);
  // white edge strips on the side faces (top 4 mm)
  const strips: [number, number, number, number, number][] = [
    [HALF_W * 2, 0.004, 0.002, 0, HALF_L + 0.001],
    [HALF_W * 2, 0.004, 0.002, 0, -HALF_L - 0.001],
  ];
  for (const [w, h, d, x, z] of strips) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), edgeMat);
    s.position.set(x, TABLE_Y - 0.002, z);
    top.add(s);
  }
  for (const sx of [-1, 1]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.004, HALF_L * 2), edgeMat);
    s.position.set(sx * (HALF_W + 0.001), TABLE_Y - 0.002, 0);
    top.add(s);
  }

  // undercarriage
  const metal = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.35, metalness: 0.85 });
  const apron = new THREE.MeshStandardMaterial({ color: 0x0e1626, roughness: 0.6, metalness: 0.2 });
  const apronH = 0.05;
  for (const sx of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.03, apronH, HALF_L * 2 - 0.1), apron);
    a.position.set(sx * (HALF_W - 0.06), TABLE_Y - 0.025 - apronH / 2, 0);
    a.castShadow = true;
    top.add(a);
  }
  for (const sz of [-1, 1]) {
    // leg frames (one per half)
    const zc = sz * (HALF_L - 0.38);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, TABLE_Y - 0.09, 0.05), metal);
      leg.position.set(sx * (HALF_W - 0.14), (TABLE_Y - 0.09) / 2 + 0.06, zc);
      leg.castShadow = true;
      top.add(leg);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 20), metal);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx * (HALF_W - 0.14), 0.04, zc);
      top.add(wheel);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.32), metal);
      foot.position.set(sx * (HALF_W - 0.14), 0.07, zc);
      top.add(foot);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(HALF_W * 2 - 0.28, 0.04, 0.04), metal);
    cross.position.set(0, 0.32, zc);
    top.add(cross);
    const cross2 = cross.clone();
    cross2.position.y = TABLE_Y - 0.1;
    top.add(cross2);
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.75), metal);
    diag.position.set(0, 0.5, sz * 0.62);
    diag.rotation.x = sz * 0.42;
    top.add(diag);
  }
  scene.add(top);

  // net
  const netTex = T.netTexture();
  const netMat = new THREE.MeshStandardMaterial({
    map: netTex,
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.9,
  });
  const net = new THREE.Mesh(new THREE.PlaneGeometry(NET_HALF * 2, NET_H), netMat);
  net.position.set(0, TABLE_Y + NET_H / 2, 0);
  net.castShadow = true;
  scene.add(net);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x14171c, metalness: 0.8, roughness: 0.3 });
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, NET_H + 0.01, 16), postMat);
    post.position.set(sx * NET_HALF, TABLE_Y + NET_H / 2, 0);
    post.castShadow = true;
    scene.add(post);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(NET_HALF - HALF_W + 0.04, 0.02, 0.03), postMat);
    arm.position.set(sx * (HALF_W + (NET_HALF - HALF_W) / 2 - 0.01), TABLE_Y + 0.01, 0);
    scene.add(arm);
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.05), postMat);
    clamp.position.set(sx * (HALF_W + 0.005), TABLE_Y - 0.02, 0);
    scene.add(clamp);
  }
}

function makeArena(scene: THREE.Scene, aniso: number) {
  // outer floor
  const outer = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: 0x07080c, roughness: 0.85 })
  );
  outer.rotation.x = -Math.PI / 2;
  outer.position.y = -0.002;
  outer.receiveShadow = true;
  scene.add(outer);

  // court floor (sports vinyl)
  const ft = T.floorTexture();
  ft.repeat.set(6, 3.5);
  ft.anisotropy = aniso;
  const rough = T.roughNoiseTexture(256, 120, 40);
  rough.repeat.set(12, 7);
  const court = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 7),
    new THREE.MeshStandardMaterial({ map: ft, roughness: 0.42, roughnessMap: rough, metalness: 0.0 })
  );
  court.rotation.x = -Math.PI / 2;
  court.rotation.z = Math.PI / 2;
  court.receiveShadow = true;
  scene.add(court);

  // barriers around court (7 wide x 14 long)
  const ads = [
    T.barrierTexture("APEX", "PRO TABLE TENNIS", "#22d3ee"),
    T.barrierTexture("WORLD TOUR", "GRAND FINALS 2026", "#f43f5e"),
    T.barrierTexture("SPINFORCE", "OFFICIAL BALL", "#facc15"),
    T.barrierTexture("NOVA", "SPORTS ENERGY", "#a78bfa"),
  ];
  const adMats = ads.map(
    (t) =>
      new THREE.MeshStandardMaterial({
        map: t,
        emissiveMap: t,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.55,
        roughness: 0.5,
      })
  );
  const backMat = new THREE.MeshStandardMaterial({ color: 0x050914, roughness: 0.7 });
  const segW = 2,
    segH = 0.72;
  const geo = new THREE.BoxGeometry(segW - 0.02, segH, 0.04);
  let k = 0;
  const place = (x: number, z: number, ry: number) => {
    const m = new THREE.Mesh(geo, [backMat, backMat, backMat, backMat, adMats[k++ % adMats.length], backMat]);
    m.position.set(x, segH / 2, z);
    m.rotation.y = ry;
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  };
  for (let i = 0; i < 3; i++) {
    const x = -2 + i * 2;
    place(x, -7, 0);
    place(x, 7, Math.PI);
  }
  for (let i = 0; i < 7; i++) {
    const z = -6 + i * 2;
    place(-3.5, z, Math.PI / 2);
    place(3.5, z, -Math.PI / 2);
  }

  // stands (crowd photo wrapped on a cylinder)
  const loader = new THREE.TextureLoader();
  const crowd = loader.load(crowdUrl);
  crowd.colorSpace = THREE.SRGBColorSpace;
  crowd.wrapS = THREE.MirroredRepeatWrapping;
  crowd.repeat.set(4, 1);
  crowd.anisotropy = aniso;
  const stands = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 13, 11, 96, 1, true),
    new THREE.MeshBasicMaterial({ map: crowd, side: THREE.BackSide, color: new THREE.Color(0.5, 0.5, 0.55), fog: true })
  );
  stands.position.y = 5.0;
  scene.add(stands);
  // dark gap ring between barriers & stands
  const ringFloor = new THREE.Mesh(
    new THREE.RingGeometry(8, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.9 })
  );
  ringFloor.rotation.x = -Math.PI / 2;
  ringFloor.position.y = -0.001;
  scene.add(ringFloor);

  // ceiling light panels (bloom)
  const panelTex = T.lightPanelTexture();
  const panelMat = new THREE.MeshBasicMaterial({ map: panelTex, color: new THREE.Color(3.2, 3.1, 2.9), toneMapped: false });
  for (let i = 0; i < 3; i++)
    for (const sx of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), panelMat);
      p.rotation.x = Math.PI / 2;
      p.position.set(sx * 1.4, 7.5, -2.5 + i * 2.5);
      scene.add(p);
    }
  // volumetric light shafts
  const shaftMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uCol: { value: new THREE.Color(0.55, 0.62, 0.8) } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uCol; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(abs(dot(vN,vV)),2.0); float a = smoothstep(0.0,1.0,vUv.y)*0.045*f; gl_FragColor=vec4(uCol*a,1.0); }`,
  });
  for (const sx of [-1, 1]) {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 2.1, 7.4, 48, 1, true), shaftMat);
    cone.position.set(sx * 1.1, 3.75, 0);
    scene.add(cone);
  }

  // big LED screen behind the opponent
  const sc = document.createElement("canvas");
  sc.width = 1024;
  sc.height = 384;
  const sctx = sc.getContext("2d")!;
  const stex = new THREE.CanvasTexture(sc);
  stex.colorSpace = THREE.SRGBColorSpace;
  stex.anisotropy = aniso;
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 2.6, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x0a0b0f, metalness: 0.6, roughness: 0.4 })
  );
  frame.position.set(0, 4.6, -11.2);
  scene.add(frame);
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(6.3, 2.36),
    new THREE.MeshBasicMaterial({ map: stex, toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25) })
  );
  scr.position.set(0, 4.6, -11.09);
  scene.add(scr);

  // umpire table + chair silhouettes
  const umpMat = new THREE.MeshStandardMaterial({ color: 0x0d1424, roughness: 0.6 });
  const ump = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.9), umpMat);
  ump.position.set(-2.4, 0.375, 0);
  ump.castShadow = true;
  scene.add(ump);
  const flip = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.28, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.5 })
  );
  flip.position.set(-2.18, 0.89, 0);
  scene.add(flip);
  // towel boxes
  for (const sz of [-1, 1]) {
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.3), umpMat);
    tb.position.set(2.6, 0.25, sz * 5.5);
    tb.castShadow = true;
    scene.add(tb);
  }

  return { canvas: sc, ctx: sctx, tex: stex };
}

export function buildWorld(renderer: THREE.WebGLRenderer, quality: "high" | "medium" | "low", ballColor: string): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030409);
  scene.fog = new THREE.Fog(0x030409, 10, 26);
  const aniso = Math.min(renderer.capabilities.getMaxAnisotropy(), quality === "low" ? 4 : 16);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.32;

  scene.add(new THREE.HemisphereLight(0x8fa3c8, 0x2a0f12, 0.35));
  const spot = new THREE.SpotLight(0xfff4e6, 40, 0, 0.42, 0.6, 1.25);
  spot.position.set(0.2, 6.8, 0.6);
  spot.target.position.set(0, TABLE_Y, 0);
  spot.castShadow = true;
  const sm = quality === "high" ? 2048 : 1024;
  spot.shadow.mapSize.set(sm, sm);
  spot.shadow.bias = -0.0002;
  spot.shadow.normalBias = 0.015;
  spot.shadow.camera.near = 4;
  spot.shadow.camera.far = 9;
  spot.shadow.radius = 3;
  scene.add(spot, spot.target);
  const fill1 = new THREE.SpotLight(0xbfd4ff, 15, 0, 0.6, 0.8, 1.4);
  fill1.position.set(-4, 5.5, 4);
  fill1.target.position.set(0, TABLE_Y, 0);
  scene.add(fill1, fill1.target);
  const fill2 = new THREE.SpotLight(0xffe2c6, 13, 0, 0.6, 0.8, 1.4);
  fill2.position.set(4, 5.5, -4);
  fill2.target.position.set(0, TABLE_Y, 0);
  scene.add(fill2, fill2.target);
  const rim = new THREE.DirectionalLight(0x6688ff, 0.25);
  rim.position.set(0, 3, -8);
  scene.add(rim);

  makeTable(scene);
  const screen = makeArena(scene, aniso);

  // ball
  const ballMat = new THREE.MeshPhysicalMaterial({
    map: T.ballTexture(ballColor),
    roughness: 0.38,
    clearcoat: 0.6,
    clearcoatRoughness: 0.3,
    emissive: new THREE.Color(ballColor),
    emissiveIntensity: 0.08,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 24), ballMat);
  ball.castShadow = true;
  scene.add(ball);

  const blobTex = T.radialTexture("rgba(0,0,0,0.75)", "rgba(0,0,0,0)");
  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  blob.rotation.x = -Math.PI / 2;
  scene.add(blob);
  const aiBlob = blob.clone();
  aiBlob.material = (blob.material as THREE.MeshBasicMaterial).clone();
  scene.add(aiBlob);

  const red = T.rubberTexture("#c4141c");
  const black = T.rubberTexture("#121214");
  const playerPaddle = makePaddle(red, black);
  scene.add(playerPaddle);
  const aiPaddle = makePaddle(T.rubberTexture("#c4141c"), T.rubberTexture("#121214"));
  scene.add(aiPaddle);

  const flash = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: T.radialTexture("rgba(255,255,255,1)", "rgba(255,255,255,0)"),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    })
  );
  flash.scale.setScalar(0.15);
  scene.add(flash);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 1, 48),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);

  return { scene, ball, ballMat, blob, playerPaddle, aiPaddle, aiBlob, spot, screen, flash, ring };
}

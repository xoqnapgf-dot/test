// Procedural night pit lane: wet asphalt with planar reflection, garages, pit wall, grandstands,
// floodlights, haze, crowd bokeh. All textures are generated on canvases at start-up.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { GARAGE_Z, WALL_Z, GANTRY_X } from './timeline';
import { mulberry32 } from './math';
import { carbonTexture } from './car';

const V3 = THREE.Vector3;

function cvs(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}
function ctex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function asphaltTextures() {
  const [c, g] = cvs(1024, 1024);
  const rnd = mulberry32(7);
  g.fillStyle = '#3a3c40';
  g.fillRect(0, 0, 1024, 1024);
  const img = g.getImageData(0, 0, 1024, 1024);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rnd() - 0.5) * 46 + (rnd() > 0.985 ? 40 : 0);
    img.data[i] = Math.max(0, Math.min(255, img.data[i] + n));
    img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n));
    img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n * 1.05));
  }
  g.putImageData(img, 0, 0);
  // soft low-frequency mottling
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 1024;
    const y = rnd() * 1024;
    const r = 40 + rnd() * 140;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const dark = rnd() > 0.5;
    gr.addColorStop(0, dark ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.05)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const map = ctex(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(70, 18);
  // rough map: wet patches (dark = glossy)
  const [c2, g2] = cvs(512, 512);
  g2.fillStyle = '#9a9a9a';
  g2.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const r = 30 + rnd() * 110;
    const gr = g2.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(20,20,20,0.85)');
    gr.addColorStop(1, 'rgba(20,20,20,0)');
    g2.fillStyle = gr;
    g2.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const rough = ctex(c2, false);
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;
  rough.repeat.set(70, 18);
  return { map, rough, wet: c2 };
}

function glowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const [c, g] = cvs(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return ctex(c);
}
function signTexture(text: string, bg: string, fg: string, sub = '', w = 1024, h = 256) {
  const [c, g] = cvs(w, h);
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, bg);
  gr.addColorStop(1, '#05070b');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.font = `italic 900 ${sub ? 130 : 150}px "Arial Black", Impact, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, w / 2, sub ? h * 0.42 : h * 0.52);
  if (sub) {
    g.font = '600 38px Arial, sans-serif';
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.fillText(sub, w / 2, h * 0.84);
  }
  g.fillStyle = fg;
  g.fillRect(0, h - 10, w, 10);
  return ctex(c);
}
function screenTexture(kind: number) {
  const [c, g] = cvs(512, 288);
  g.fillStyle = '#04070c';
  g.fillRect(0, 0, 512, 288);
  g.strokeStyle = 'rgba(80,200,255,.35)';
  g.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 288);
    g.stroke();
  }
  for (let y = 0; y < 288; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
  }
  const rnd = mulberry32(kind * 31 + 5);
  const cols = ['#ff5a14', '#38ffa0', '#58b8ff', '#ffd21f'];
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = cols[(k + kind) % 4];
    g.lineWidth = 3;
    g.beginPath();
    let y = 120 + k * 40;
    for (let x = 0; x < 512; x += 8) {
      y += (rnd() - 0.5) * 22;
      y = Math.max(40, Math.min(250, y));
      x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
  }
  g.fillStyle = '#e8f2ff';
  g.font = 'bold 30px monospace';
  g.fillText(['LAP 27 / 57', 'TYRE  C3  SOFT', 'GAP  +1.482', 'PIT WINDOW OPEN'][kind % 4], 18, 40);
  g.font = '20px monospace';
  g.fillStyle = '#7fe0ff';
  g.fillText('BRAKE FL 812C  FR 806C', 18, 270);
  return ctex(c);
}

export interface WorldRig {
  group: THREE.Group;
  reflector: Reflector;
  keyLight: THREE.DirectionalLight;
  gantryLight: THREE.PointLight;
  brakeLights: THREE.PointLight[];
  mist: THREE.Points;
  crowd: THREE.Points;
  flares: THREE.Sprite[];
  setReflection(on: boolean, w: number, h: number): void;
  update(time: number): void;
  envScene: THREE.Scene;
}

export function buildWorld(): WorldRig {
  RectAreaLightUniformsLib.init();
  const group = new THREE.Group();
  const rnd = mulberry32(2024);
  const glow = glowTexture();
  const std = (color: number, rough = 0.7, metal = 0.1) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const emissive = (color: number, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });

  // ------------------------------------------------ sky dome
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      void main(){
        float y = clamp(vP.y,-0.2,1.0);
        vec3 top = vec3(0.004,0.010,0.028);
        vec3 mid = vec3(0.025,0.045,0.085);
        vec3 hor = vec3(0.16,0.12,0.14);
        vec3 c = mix(hor, mid, smoothstep(0.0,0.28,y));
        c = mix(c, top, smoothstep(0.2,0.9,y));
        vec2 uv = vec2(atan(vP.z,vP.x)*40.0, vP.y*80.0);
        vec2 id = floor(uv); float r = h(id);
        float star = step(0.9965,r) * smoothstep(0.1,0.5,y) * (0.5+0.5*h(id+3.0));
        c += star*vec3(0.8,0.85,1.0)*0.6;
        gl_FragColor = vec4(c,1.0);
      }`,
    })
  );
  sky.renderOrder = -10;
  group.add(sky);

  // ------------------------------------------------ ground
  const asp = asphaltTextures();
  const groundMat = new THREE.MeshStandardMaterial({ map: asp.map, roughnessMap: asp.rough, roughness: 0.75, metalness: 0.0, bumpMap: asp.map, bumpScale: 0.6, color: 0x7d828c, envMapIntensity: 0.35 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 230), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // reflection layer (additive, blurred, masked by wet patches)
  const wetTex = new THREE.CanvasTexture(asp.wet);
  wetTex.wrapS = wetTex.wrapT = THREE.RepeatWrapping;
  const reflShader = {
    name: 'WetReflect',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, tWet: { value: wetTex }, uStrength: { value: 0.32 } },
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vW;
      void main(){ vUv = textureMatrix*vec4(position,1.0); vW=(modelMatrix*vec4(position,1.0)).xz;
      gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tWet; uniform float uStrength; varying vec4 vUv; varying vec2 vW;
      void main(){
        vec2 uv = vUv.xy/vUv.w;
        float wet = texture2D(tWet, vW*vec2(0.0155,0.0155*3.8)).r;
        float gloss = smoothstep(0.78,0.28,wet);
        float b = 0.0016 + 0.010*(1.0-gloss);
        vec3 acc = vec3(0.0);
        vec2 off[9];
        off[0]=vec2(0.,0.); off[1]=vec2(1.,0.); off[2]=vec2(-1.,0.); off[3]=vec2(0.,1.); off[4]=vec2(0.,-1.);
        off[5]=vec2(.7,.7); off[6]=vec2(-.7,.7); off[7]=vec2(.7,-.7); off[8]=vec2(-.7,-.7);
        for(int i=0;i<9;i++){ acc += texture2D(tDiffuse, uv + off[i]*b*vec2(0.6,1.7)).rgb; }
        acc /= 9.0;
        acc = min(acc, vec3(6.0));
        gl_FragColor = vec4(acc * uStrength * (0.12 + 0.88*gloss), 1.0);
      }`,
  };
  const reflector = new Reflector(new THREE.PlaneGeometry(900, 230), { textureWidth: 960, textureHeight: 540, clipBias: 0.002, shader: reflShader, multisample: 0 });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = 0.004;
  const rm = reflector.material as THREE.ShaderMaterial;
  rm.transparent = true;
  rm.blending = THREE.AdditiveBlending;
  rm.depthWrite = false;
  reflector.renderOrder = 1;
  group.add(reflector);

  // ------------------------------------------------ painted markings
  const paint = (w: number, d: number, x: number, z: number, color: number, rot = 0, rough = 0.5) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color, roughness: rough, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rot;
    m.position.set(x, 0.003, z);
    m.receiveShadow = true;
    group.add(m);
    return m;
  };
  // fast lane line + working lane edge along the whole lane
  paint(900, 0.16, 0, 3.15, 0xe8ecf2);
  paint(900, 0.12, 0, -3.55, 0xf2c230);
  for (let k = -9; k <= 9; k++) {
    const bx = k * 14;
    // team box outline
    const col = k === 0 ? 0xff5a14 : 0x9aa4b8;
    paint(8.4, 0.1, bx + 0.1, -2.45, col);
    paint(8.4, 0.1, bx + 0.1, 2.05, col);
    paint(0.1, 4.5, bx - 4.1, -0.2, col);
    paint(0.1, 4.5, bx + 4.3, -0.2, col);
    paint(0.12, 14, bx + 7, -9.2, 0x555b66, 0, 0.8); // bay dividers on floor
  }
  paint(0.12, 1.2, 3.15, 0, 0xffffff); // nose stop line
  paint(0.9, 0.12, 3.15, 0, 0xffffff);
  // wheel guide marks
  for (const [mx, mz] of [[1.8, 0.0], [-1.8, 0.0]]) paint(0.5, 0.05, mx, mz, 0x6b7280);
  // speed-limit marking
  {
    const [c, g] = cvs(256, 128);
    g.fillStyle = '#e8ecf2';
    g.font = '900 120px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('80', 128, 70);
    const t = ctex(c);
    for (const x of [-26, -54, 40]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -3 }));
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = -Math.PI / 2;
      m.position.set(x, 0.004, 1.0);
      group.add(m);
    }
  }

  // ------------------------------------------------ garages (-z)
  const teams = [
    ['NORDIK', '#0b3a6b', '#6fd0ff'],
    ['SOLARIS', '#6b2a05', '#ffb347'],
    ['VANTA', '#1a1a1d', '#e8ecf2'],
    ['MERIDIAN', '#0c4a3a', '#7dffd0'],
    ['KESTREL', '#4a0c1f', '#ff7a9a'],
    ['ORION', '#2a1a5a', '#c1a8ff'],
  ];
  const wallMat = std(0x16181d, 0.8, 0.3);
  const trimMat = std(0x0a0b0e, 0.5, 0.8);
  const floorIn = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.35, metalness: 0.2 });
  const carbonT = carbonTexture();
  carbonT.repeat.set(6, 2);
  const ceilMat = new THREE.MeshStandardMaterial({ map: carbonT, roughness: 0.6 });
  const stripMat = emissive(0xdfeaff, 2.2);
  const stripWarm = emissive(0xffb070, 2.0);
  const spectators: THREE.Vector3[] = [];
  for (let k = -9; k <= 9; k++) {
    const bx = k * 14;
    const home = k === 0;
    const team = teams[((k + 18) % teams.length + teams.length) % teams.length];
    // pillars
    for (const sx of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.4, 1.4), wallMat);
      p.position.set(bx + sx * 5.7, 2.7, GARAGE_Z - 0.7);
      p.castShadow = true;
      p.receiveShadow = true;
      group.add(p);
    }
    // header + sign
    const head = new THREE.Mesh(new THREE.BoxGeometry(14, 1.4, 1.4), trimMat);
    head.position.set(bx, 4.7, GARAGE_Z - 0.7);
    head.castShadow = true;
    group.add(head);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.4, 1.1),
      new THREE.MeshBasicMaterial({ map: home ? signTexture('APEX VELOCE', '#0a1530', '#ff5a14', 'TEAM 27 · PIT BOX 07') : signTexture(team[0], team[1], team[2], 'PIT BOX ' + String(10 + k).padStart(2, '0')), toneMapped: true })
    );
    sign.position.set(bx, 4.7, GARAGE_Z + 0.015);
    group.add(sign);
    sign.material.color.setScalar(home ? 1.6 : 1.1);
    // upper facade + roof overhang with LED strip
    const upper = new THREE.Mesh(new THREE.BoxGeometry(14, 1.4, 1.4), wallMat);
    upper.position.set(bx, 6.1, GARAGE_Z - 0.7);
    group.add(upper);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 4.2), ceilMat);
    roof.position.set(bx, 5.45, GARAGE_Z + 1.4);
    roof.castShadow = true;
    roof.receiveShadow = true;
    group.add(roof);
    for (const dz of [0.6, 1.9, 3.1]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(11, 0.04, 0.12), home ? stripMat : stripWarm);
      strip.position.set(bx, 5.28, GARAGE_Z + dz);
      group.add(strip);
    }
    // interior
    const depth = 12;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 5.5), new THREE.MeshStandardMaterial({ color: home ? 0x222a38 : 0x20242c, roughness: 0.7, emissive: home ? 0x0a1426 : 0x0a0c10 }));
    back.position.set(bx, 2.75, GARAGE_Z - depth);
    group.add(back);
    for (const sx of [-1, 1]) {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(depth, 5.5), wallMat);
      sw.position.set(bx + sx * 7, 2.75, GARAGE_Z - depth / 2);
      sw.rotation.y = -sx * Math.PI / 2;
      group.add(sw);
    }
    const flo = new THREE.Mesh(new THREE.PlaneGeometry(14, depth), floorIn);
    flo.rotation.x = -Math.PI / 2;
    flo.position.set(bx, 0.01, GARAGE_Z - depth / 2);
    flo.receiveShadow = true;
    group.add(flo);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, depth), ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(bx, 5.3, GARAGE_Z - depth / 2);
    group.add(ceil);
    for (let i = 0; i < 4; i++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(11, 0.04, 0.2), home ? stripMat : stripWarm);
      st.position.set(bx, 5.25, GARAGE_Z - 2 - i * 2.6);
      group.add(st);
    }
    // back screens / banner
    const screens = home ? 3 : 2;
    for (let i = 0; i < screens; i++) {
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.46), new THREE.MeshBasicMaterial({ map: screenTexture(i + k + 20) }));
      sc.position.set(bx - 4 + i * 4, 3.1, GARAGE_Z - depth + 0.02);
      sc.material.color.setScalar(1.3);
      group.add(sc);
    }
    // tyre stacks + tool chests
    const tyreG = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 24);
    const tyreM = std(0x0c0c0d, 0.9, 0);
    const bandMs = [new THREE.MeshBasicMaterial({ color: 0xff2a2a }), new THREE.MeshBasicMaterial({ color: 0xffd21f }), new THREE.MeshBasicMaterial({ color: 0xeeeeee })];
    const nStacks = home ? 5 : 3;
    for (let i = 0; i < nStacks; i++) {
      const sxp = bx - 6.1 + i * 0.85;
      const sz = GARAGE_Z - 2.2 - (i % 2) * 0.6;
      for (let j = 0; j < 4; j++) {
        const t = new THREE.Mesh(tyreG, tyreM);
        t.position.set(sxp, 0.16 + j * 0.31, sz);
        t.castShadow = true;
        group.add(t);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.3612, 0.3612, 0.02, 24), bandMs[(i + k + 30) % 3]);
        band.position.set(sxp, 0.16 + j * 0.31 + 0.1, sz);
        group.add(band);
      }
    }
    for (let i = 0; i < 3; i++) {
      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 0.7), new THREE.MeshStandardMaterial({ color: home ? 0xff5a14 : 0x9aa4b8, roughness: 0.4, metalness: 0.5 }));
      chest.position.set(bx + 2 + i * 1.5, 0.55, GARAGE_Z - 9.5);
      chest.castShadow = true;
      group.add(chest);
    }
    if (home) spectators.push(new V3(bx, 0, GARAGE_Z));
  }
  void spectators;

  // ------------------------------------------------ pit wall (+z)
  const wall = new THREE.Mesh(new THREE.BoxGeometry(900, 1.15, 0.6), std(0x6b7078, 0.85, 0.05));
  wall.position.set(0, 0.575, WALL_Z);
  wall.castShadow = true;
  wall.receiveShadow = true;
  group.add(wall);
  const wallCap = new THREE.Mesh(new THREE.BoxGeometry(900, 0.08, 0.7), std(0xe8ecf2, 0.5));
  wallCap.position.set(0, 1.19, WALL_Z);
  group.add(wallCap);
  const wallLed = new THREE.Mesh(new THREE.BoxGeometry(900, 0.04, 0.04), emissive(0x8fd0ff, 1.5));
  wallLed.position.set(0, 1.1, WALL_Z - 0.32);
  group.add(wallLed);
  // pit wall command stand (timing screens) in front of our box
  const stand = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.1, 1.8), std(0x14161a, 0.5, 0.6));
  deck.position.set(0, 1.25, WALL_Z + 1.0);
  stand.add(deck);
  for (let i = 0; i < 3; i++) {
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.07), new THREE.MeshBasicMaterial({ map: screenTexture(i) }));
    sc.position.set(-2.1 + i * 2.1, 2.05, WALL_Z + 0.75);
    sc.rotation.y = Math.PI;
    sc.material.color.setScalar(1.5);
    stand.add(sc);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.17, 0.06), trimMat);
    fr.position.set(-2.1 + i * 2.1, 2.05, WALL_Z + 0.79);
    stand.add(fr);
  }
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.12, 2.2), std(0x101216, 0.5, 0.6));
  canopy.position.set(0, 3.3, WALL_Z + 1.0);
  stand.add(canopy);
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.1, 10), trimMat);
    post.position.set(sx * 3.7, 2.25, WALL_Z + 1.8);
    stand.add(post);
  }
  group.add(stand);

  // overhead hose rails (crew guns hang from here)
  for (const sz of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9, 0.14, 0.14), std(0x2a2d33, 0.4, 0.8));
    beam.position.set(0, 3.02, sz * 4.15);
    beam.castShadow = true;
    group.add(beam);
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.0, 0.12), std(0x2a2d33, 0.4, 0.8));
      post.position.set(sx * 4.5, 1.5, sz * 4.15);
      post.castShadow = true;
      group.add(post);
    }
    const lampBar = new THREE.Mesh(new THREE.BoxGeometry(6, 0.05, 0.16), stripMat);
    lampBar.position.set(0, 2.94, sz * 3.95);
    group.add(lampBar);
  }

  // ------------------------------------------------ track side: fence + barrier + kerbs
  const track = new THREE.Mesh(new THREE.PlaneGeometry(900, 14), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.8 }));
  track.rotation.x = -Math.PI / 2;
  track.position.set(0, 0.002, 13.5);
  group.add(track);
  const kerbCv = cvs(256, 32);
  for (let i = 0; i < 8; i++) {
    kerbCv[1].fillStyle = i % 2 ? '#e8ecf2' : '#d1262a';
    kerbCv[1].fillRect(i * 32, 0, 32, 32);
  }
  const kerbT = ctex(kerbCv[0]);
  kerbT.wrapS = THREE.RepeatWrapping;
  kerbT.repeat.set(220, 1);
  const kerb = new THREE.Mesh(new THREE.PlaneGeometry(900, 0.9), new THREE.MeshStandardMaterial({ map: kerbT, roughness: 0.6 }));
  kerb.rotation.x = -Math.PI / 2;
  kerb.position.set(0, 0.012, 7.3);
  group.add(kerb);
  const barrier = new THREE.Mesh(new THREE.BoxGeometry(900, 1.0, 0.3), std(0x9aa0aa, 0.5, 0.7));
  barrier.position.set(0, 0.5, 20.6);
  group.add(barrier);
  const fenceG = new THREE.CylinderGeometry(0.05, 0.05, 4.5, 6);
  const fences = new THREE.InstancedMesh(fenceG, std(0x20242a, 0.5, 0.8), 150);
  const mtx = new THREE.Matrix4();
  for (let i = 0; i < 150; i++) {
    mtx.makeTranslation(-450 + i * 6, 2.25, 21.2);
    fences.setMatrixAt(i, mtx);
  }
  group.add(fences);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 4),
    new THREE.MeshBasicMaterial({ color: 0x2d3340, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
  );
  mesh.position.set(0, 3.2, 21.2);
  group.add(mesh);

  // ------------------------------------------------ grandstand + crowd
  const standMat = std(0x0e1015, 0.9, 0.1);
  for (let tier = 0; tier < 8; tier++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(700, 2.2, 3.6), standMat);
    b.position.set(0, 1.1 + tier * 2.2, 55 + tier * 3.6);
    group.add(b);
  }
  const roofS = new THREE.Mesh(new THREE.BoxGeometry(700, 0.6, 24), standMat);
  roofS.position.set(0, 24, 66);
  group.add(roofS);
  // crowd points
  const CN = 9000;
  const cp = new Float32Array(CN * 3);
  const cc = new Float32Array(CN * 3);
  const cs = new Float32Array(CN);
  const cph = new Float32Array(CN);
  for (let i = 0; i < CN; i++) {
    const tier = Math.floor(rnd() * 8);
    cp[i * 3] = (rnd() - 0.5) * 520;
    cp[i * 3 + 1] = 2.8 + tier * 2.2 + rnd() * 0.5;
    cp[i * 3 + 2] = 54 + tier * 3.6 - 1.7 + rnd() * 0.3;
    const k = rnd();
    const col = k < 0.55 ? [1, 0.82, 0.55] : k < 0.8 ? [0.75, 0.88, 1] : k < 0.92 ? [1, 0.35, 0.2] : [0.5, 1, 0.8];
    const inten = 0.3 + rnd() * 1.4;
    cc.set([col[0] * inten, col[1] * inten, col[2] * inten], i * 3);
    cs[i] = 0.5 + rnd() * 2.0;
    cph[i] = rnd() * 100;
  }
  const crowdGeo = new THREE.BufferGeometry();
  crowdGeo.setAttribute('position', new THREE.BufferAttribute(cp, 3));
  crowdGeo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  crowdGeo.setAttribute('size', new THREE.BufferAttribute(cs, 1));
  crowdGeo.setAttribute('phase', new THREE.BufferAttribute(cph, 1));
  const pointVS = `attribute float size; attribute float phase; attribute vec3 color; uniform float uTime; uniform float uScale; varying vec3 vC;
    void main(){
      vec4 mv = modelViewMatrix*vec4(position,1.0);
      float tw = 0.65+0.35*sin(uTime*(1.0+fract(phase)*3.0)+phase);
      float flash = step(0.9985, fract(sin(floor(uTime*3.0+phase)*12.9898+phase)*43758.5453))*5.0;
      vC = color*(tw+flash);
      gl_PointSize = size*uScale*(1.0+flash*0.6)*(60.0/ -mv.z);
      gl_Position = projectionMatrix*mv; }`;
  const pointFS = `varying vec3 vC; void main(){ vec2 p = gl_PointCoord-0.5; float d = length(p); float a = smoothstep(0.5,0.0,d); gl_FragColor = vec4(vC*a*a*1.8, a); }`;
  const crowdMat = new THREE.ShaderMaterial({ vertexShader: pointVS, fragmentShader: pointFS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { uTime: { value: 0 }, uScale: { value: 1.0 } }, fog: false });
  const crowd = new THREE.Points(crowdGeo, crowdMat);
  crowd.frustumCulled = false;
  group.add(crowd);

  // ------------------------------------------------ floodlight towers + lamps
  const flares: THREE.Sprite[] = [];
  const spriteMat = (c: number, o = 1) => new THREE.SpriteMaterial({ map: glow, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, fog: false });
  for (let i = -4; i <= 4; i++) {
    const tx = i * 70;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 38, 8), std(0x15181d, 0.5, 0.8));
    pole.position.set(tx, 19, 34);
    group.add(pole);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(9, 5, 0.5), emissive(0xdfeaff, 3));
    panel.position.set(tx, 38, 33.2);
    group.add(panel);
    const fl = new THREE.Sprite(spriteMat(0xcfe0ff, 0.9));
    fl.scale.set(60, 40, 1);
    fl.position.set(tx, 38, 32);
    group.add(fl);
    flares.push(fl);
  }
  // lamp posts along the pit wall
  const lampPosts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.1, 7.5, 8), std(0x15181d, 0.5, 0.8), 40);
  const lampHeads = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.12, 0.5), emissive(0xe6f1ff, 3.5), 40);
  for (let i = 0; i < 40; i++) {
    const x = -280 + i * 14 + 7;
    mtx.makeTranslation(x, 3.75, WALL_Z + 0.5);
    lampPosts.setMatrixAt(i, mtx);
    mtx.makeTranslation(x, 7.4, WALL_Z - 0.3);
    lampHeads.setMatrixAt(i, mtx);
    const sp = new THREE.Sprite(spriteMat(0xcfe4ff, 0.7));
    sp.scale.set(10, 10, 1);
    sp.position.set(x, 7.2, WALL_Z - 0.3);
    group.add(sp);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(7, 24), new THREE.MeshBasicMaterial({ map: glow, color: 0x8ab4ff, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.16, depthWrite: false, fog: false }));
    pool.rotation.x = -Math.PI / 2;
    pool.scale.set(1.5, 1, 1);
    pool.position.set(x, 0.01, 0.8);
    group.add(pool);
  }
  group.add(lampPosts, lampHeads);
  // garage glow spill on the lane (warm)
  for (let k = -9; k <= 9; k++) {
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshBasicMaterial({ map: glow, color: k === 0 ? 0xff9a4a : 0xffb27a, blending: THREE.AdditiveBlending, transparent: true, opacity: k === 0 ? 0.1 : 0.07, depthWrite: false, fog: false }));
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(k * 14, 0.012, GARAGE_Z + 2.4);
    group.add(spill);
  }

  // ------------------------------------------------ light shafts from garage roof
  const shaftMat = new THREE.MeshBasicMaterial({ color: 0xaecbff, transparent: true, opacity: 0.014, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (const sx of [-2.6, 0, 2.6]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.2, 24, 1, true), shaftMat);
    cone.position.set(sx, 2.7, -2.7 + 0.4);
    group.add(cone);
  }

  // ------------------------------------------------ mist (drifting low-lying haze points)
  const MN = 700;
  const mp = new Float32Array(MN * 3);
  const mph = new Float32Array(MN);
  const ms = new Float32Array(MN);
  for (let i = 0; i < MN; i++) {
    mp[i * 3] = (rnd() - 0.5) * 120;
    mp[i * 3 + 1] = 0.2 + rnd() * 3.2;
    mp[i * 3 + 2] = (rnd() - 0.5) * 24;
    mph[i] = rnd() * 100;
    ms[i] = 4 + rnd() * 9;
  }
  const mistGeo = new THREE.BufferGeometry();
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  mistGeo.setAttribute('phase', new THREE.BufferAttribute(mph, 1));
  mistGeo.setAttribute('size', new THREE.BufferAttribute(ms, 1));
  const mist = new THREE.Points(
    mistGeo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uScale: { value: 1 } },
      vertexShader: `attribute float phase; attribute float size; uniform float uTime; varying float vA; varying float vH;
        void main(){
          vec3 p = position; p.x += sin(uTime*0.15+phase)*2.0 + uTime*0.35; p.x = mod(p.x+60.0,120.0)-60.0;
          p.z += cos(uTime*0.12+phase*1.3)*1.2; p.y += sin(uTime*0.2+phase)*0.2;
          vec4 mv = modelViewMatrix*vec4(p,1.0);
          vA = 0.05; vH = p.y;
          gl_PointSize = size*(260.0/ -mv.z);
          gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying float vA; varying float vH; void main(){ vec2 p = gl_PointCoord-0.5; float d=length(p); float a = smoothstep(0.5,0.0,d)*vA; gl_FragColor = vec4(vec3(0.42,0.5,0.62)*0.55, a); }`,
    })
  );
  mist.frustumCulled = false;
  mist.renderOrder = 3;
  group.add(mist);

  // ------------------------------------------------ lights
  const hemi = new THREE.HemisphereLight(0x6f8fc9, 0x1a1410, 0.3);
  group.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xffe2c4, 2.0);
  keyLight.position.set(7, 14, -8.5);
  keyLight.target.position.set(0, 0.3, 0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  const sc = keyLight.shadow.camera;
  sc.left = -9;
  sc.right = 9;
  sc.top = 9;
  sc.bottom = -9;
  sc.near = 4;
  sc.far = 34;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  group.add(keyLight, keyLight.target);

  const fill = new THREE.RectAreaLight(0x9cc4ff, 3.2, 9, 1.4);
  fill.position.set(1.5, 4.9, 4.4);
  fill.lookAt(0, 0.4, -0.5);
  group.add(fill);
  const warm = new THREE.RectAreaLight(0xff9a50, 3.0, 9, 1.2);
  warm.position.set(0.5, 5.1, -3.2);
  warm.lookAt(0, 0.3, 1.2);
  group.add(warm);
  const back = new THREE.SpotLight(0x7fb0ff, 180, 40, 0.5, 0.7, 1.6);
  back.position.set(-9, 6.5, 3.5);
  back.target.position.set(1, 0.4, 0);
  group.add(back, back.target);
  const rim = new THREE.SpotLight(0xffb070, 140, 36, 0.55, 0.8, 1.6);
  rim.position.set(10, 4.5, -3.8);
  rim.target.position.set(-0.5, 0.5, 0.2);
  group.add(rim, rim.target);

  const gantryLight = new THREE.PointLight(0xff2010, 18, 12, 2);
  gantryLight.position.set(GANTRY_X - 0.6, 2.7, 0);
  group.add(gantryLight);
  const brakeLights: THREE.PointLight[] = [];
  for (const [bx, bz] of [[1.8, 1.3], [1.8, -1.3], [-1.8, 1.3], [-1.8, -1.3]]) {
    const l = new THREE.PointLight(0xff6a10, 0, 3.5, 2);
    l.position.set(bx, 0.35, bz);
    group.add(l);
    brakeLights.push(l);
  }

  // environment scene for reflections (soft boxes)
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x03050a);
  const ebox = (w: number, h: number, d: number, x: number, y: number, z: number, color: number, k: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }));
    m.position.set(x, y, z);
    envScene.add(m);
  };
  ebox(20, 0.3, 2, 0, 9, 0, 0xffffff, 14);
  ebox(20, 0.3, 2, 0, 9, 6, 0xdfeaff, 9);
  ebox(2, 7, 14, -12, 4, 0, 0xffb070, 8);
  ebox(2, 7, 14, 12, 4, 0, 0x7fb0ff, 8);
  ebox(16, 3, 0.3, 0, 3, -11, 0xff7a30, 4);
  ebox(16, 3, 0.3, 0, 3, 11, 0x9cc4ff, 5);
  ebox(60, 0.2, 60, 0, -3, 0, 0x0a0c12, 1);

  const worldRig: WorldRig = {
    group,
    reflector,
    keyLight,
    gantryLight,
    brakeLights,
    mist,
    crowd,
    flares,
    envScene,
    setReflection(on, w, h) {
      reflector.visible = on;
      if (on) reflector.getRenderTarget().setSize(Math.max(256, Math.floor(w * 0.55)), Math.max(144, Math.floor(h * 0.55)));
    },
    update(time) {
      (crowd.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
      (mist.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
    },
  };
  return worldRig;
}

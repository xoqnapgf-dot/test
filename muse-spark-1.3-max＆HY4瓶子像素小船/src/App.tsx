import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { WaveField, Spring3, beaufortLabel } from './waves';
import { ParticleSystem, CannonballPool } from './particles';
import { buildShip } from './ship';
import {
  AXIS_Y, WATER_Y, ISLAND, ROCK, INNER_R,
  buildBottle, buildStand, buildTable, buildWaterVolume, buildWaterSurface,
  buildSeabed, buildIsland, buildLighthouseRock, buildReef,
  buildFloaters, buildMessageBottle, buildBuoy, seabedTopY,
  type Floater,
} from './world';
import {
  buildClouds, Gull, buildPerchedGull, FishSchool, Dolphin, Turtle,
  buildSpindrift, buildDust, buildStars, buildDome,
} from './creatures';
import { SeaAmbience } from './audio';
import { dummy, tmpColor } from './voxel';

/* ================= params ================= */

interface Params {
  sea: number; wind: number; glass: number;
  showGlass: boolean; autoOrbit: boolean; orbitSpeed: number;
  paused: boolean; timePlaying: boolean;
  foam: boolean; birds: boolean; sealife: boolean; labels: boolean;
}
const DEFAULTS: Params = {
  sea: 0.42, wind: 0.45, glass: 0.13,
  showGlass: true, autoOrbit: true, orbitSpeed: 0.7,
  paused: false, timePlaying: false,
  foam: true, birds: true, sealife: true, labels: false,
};

interface Telemetry {
  pitch: number; roll: number; heave: number; waveH: number;
  fps: number; balls: number; time: number; voxels: number;
}

interface Fly { active: boolean; t: number; dur: number; fp: THREE.Vector3; tp: THREE.Vector3; ft: THREE.Vector3; tt: THREE.Vector3 }

/* ================= icons ================= */

const I = {
  waves: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 8c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4-2 5 0"/><path d="M2 13c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4-2 5 0"/><path d="M2 18c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4-2 5 0"/></svg>),
  wind: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 8h9a3 3 0 1 0-3-3"/><path d="M3 12h13a3 3 0 1 1-3 3"/><path d="M3 16h6"/></svg>),
  sun: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>),
  moon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>),
  flame: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22c4.4 0 7-2.8 7-6.5 0-4-3.5-6-4.5-9.5-2.5 1.5-4 4-4.2 6.5-.9-.5-1.6-1.4-1.9-2.7C6.4 11.6 5 13.6 5 15.5 5 19.2 7.6 22 12 22z"/></svg>),
  play: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>),
  pause: (<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>),
  sound: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>),
  mute: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/></svg>),
  help: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4"/><circle cx="12" cy="17.5" r="0.5" fill="currentColor"/></svg>),
  camera: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>),
  reset: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>),
  eye: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>),
  tag: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.2" fill="currentColor"/></svg>),
  sliders: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>),
  anchor: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="3"/><path d="M12 8v13M5 13a7 7 0 0 0 14 0M5 13l-2 1m2-1 2 1m10-1 2 1m-2-1-2 1"/></svg>),
  bird: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 12c3-1 5-3 6-6 2 2 4 3 6 3s4-1 6-3c-1 3-3 5-6 6-2 1-4 1-6 0s-5-1-6 0z"/></svg>),
  fish: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 12c3-4.5 8-6.5 12-6.5 0 0-.5 3-1.5 6.5.5 2 1 4 1.5 6.5-4 0-9-2-12-6.5z"/><path d="M6 12 2 8.5v7L6 12z"/><circle cx="14" cy="11" r="0.6" fill="currentColor"/></svg>),
  x: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>),
  chev: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>),
};

function fmtTime(h: number): string {
  const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/* ================= component ================= */

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const paramsRef = useRef<Params>({ ...DEFAULTS });
  const timeRef = useRef(10.2);
  const [params, setParams] = useState<Params>({ ...DEFAULTS });
  const [tele, setTele] = useState<Telemetry>({ pitch: 0, roll: 0, heave: 0, waveH: 0, fps: 60, balls: 0, time: 10.2, voxels: 0 });
  const [loading, setLoading] = useState(true);
  const [loadMsg, setLoadMsg] = useState('正在生火熔砂…');
  const [panelOpen, setPanelOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth > 820);
  const [helpOpen, setHelpOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [coolUntil, setCoolUntil] = useState(0);
  const [webglError, setWebglError] = useState<string | null>(null);
  const apiRef = useRef<{
    fire: (side: 'port' | 'starboard' | 'both') => void;
    flyTo: (name: string) => void;
    screenshot: () => void;
    resetCam: () => void;
  } | null>(null);
  const labelRefs = useRef<Array<HTMLDivElement | null>>([]);

  paramsRef.current = params;

  const set = <K extends keyof Params>(k: K, v: Params[K]) => {
    setParams((p) => ({ ...p, [k]: v }));
  };

  useEffect(() => {
    let renderer: THREE.WebGLRenderer | null = null;
    let raf = 0;
    let bootCleanup: (() => void) | null = null;
    let disposed = false;
    const mount = mountRef.current!;

    const boot = () => {
      try {
        /* ---------- renderer / scene / camera ---------- */
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      } catch {
        setWebglError('当前浏览器没有可用的 WebGL，这片海暂时倒不进瓶子里。请用 Chrome、Edge、Firefox 或 Safari，并开启硬件加速后重试。');
        setLoading(false);
        return;
      }
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x232c3a, 48, 135);
      const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 400);
      camera.position.set(8.2, 10.8, 25.5); // a three-quarter side view: the whole bottle reads at once

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0.5, 5.6, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minDistance = 3.5;
      controls.maxDistance = 60;
      controls.maxPolarAngle = 1.53;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.7;

      // environment reflections (tiny procedural room → PMREM, no HDR files)
      {
        const pmrem = new THREE.PMREMGenerator(renderer);
        const env = new THREE.Scene();
        const top = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ color: 0xfff4e0 }));
        top.position.y = 5; top.rotation.x = Math.PI / 2; env.add(top);
        const warm = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
        warm.position.set(-5, 2, 2); warm.rotation.y = Math.PI / 2; env.add(warm);
        const cool = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ color: 0x9fc4e8 }));
        cool.position.set(5, 2, -2); cool.rotation.y = -Math.PI / 2; env.add(cool);
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ color: 0x2a2620 }));
        floor.rotation.x = -Math.PI / 2; floor.position.y = -3; env.add(floor);
        scene.environment = pmrem.fromScene(env, 0.08).texture;
        pmrem.dispose();
      }

      /* ---------- lights ---------- */
      const hemi = new THREE.HemisphereLight(0xbcd4ee, 0x3a2f24, 0.7);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight(0xfff4e0, 2.4);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = -17; sun.shadow.camera.right = 17;
      sun.shadow.camera.top = 17; sun.shadow.camera.bottom = -17;
      sun.shadow.camera.near = 10; sun.shadow.camera.far = 130;
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.02;
      scene.add(sun, sun.target);
      const rim = new THREE.DirectionalLight(0x9fc4e8, 0.5);
      rim.position.set(-25, 14, -18);
      scene.add(rim);
      // warm camera-side bounce so canvas sails never fall into silhouette
      const fill = new THREE.DirectionalLight(0xffe6c4, 0.75);
      fill.position.set(10, 13, 26);
      scene.add(fill);
      const muzzleLight = new THREE.PointLight(0xffa53b, 0, 14, 2);
      scene.add(muzzleLight);

      /* ---------- world build ---------- */
      setLoadMsg('正在吹制玻璃…');
      const bottle = buildBottle();
      scene.add(bottle.group);
      setLoadMsg('正在铺设龙骨…');
      const ship = buildShip();
      const SHIP_SCALE = 0.62;
      ship.group.scale.setScalar(SHIP_SCALE);
      ship.group.rotation.order = 'YZX';
      const SHIP_BASE = new THREE.Vector3(-0.6, WATER_Y, 0);
      ship.group.position.copy(SHIP_BASE);
      ship.group.rotation.y = Math.PI;
      scene.add(ship.group);
      const stand = buildStand(); scene.add(stand.group);
      scene.add(buildTable());
      setLoadMsg('正在灌入海水…');
      scene.add(buildWaterVolume());
      const water = buildWaterSurface(); scene.add(water.mesh);
      const seabed = buildSeabed(); scene.add(seabed.mesh);
      const island = buildIsland(); scene.add(island.group);
      const rockL = buildLighthouseRock(); scene.add(rockL.group);
      const reef = buildReef(); scene.add(reef.group);
      const floaters: Floater[] = [...buildFloaters(), buildMessageBottle()];
      for (const f of floaters) scene.add(f.group);
      const buoy = buildBuoy(); scene.add(buoy.group);
      const buoyState = { heave: new Spring3(3.4, 1.6), pitch: new Spring3(2.6, 1.7), roll: new Spring3(2.6, 1.7) };
      setLoadMsg('正在唤醒海中生灵…');
      const cloudRefs = buildClouds();
      const clouds = cloudRefs.clouds;
      for (const c of clouds) scene.add(c.group);
      const gulls = [
        new Gull({ cx: -0.5, cz: 0, rx: 3.4, rz: 2.0, y: 8.8, speed: 0.42, phase: 0, flap: 9, bob: 0.25 }),
        new Gull({ cx: 0.5, cz: -0.3, rx: 2.6, rz: 1.6, y: 9.4, speed: -0.34, phase: 2.4, flap: 8, bob: 0.2 }),
        new Gull({ cx: -2.5, cz: 0.5, rx: 2.0, rz: 1.4, y: 8.4, speed: 0.5, phase: 4.4, flap: 10, bob: 0.3 }),
      ];
      for (const g of gulls) scene.add(g.group);
      scene.add(buildPerchedGull(ROCK.x + 1.15, 6.06, 0.75, 2.2));
      scene.add(buildPerchedGull(ROCK.x + 3.25, 6.94, 1.0, -0.8));
      const fish = new FishSchool(14); scene.add(fish.mesh);
      const dolphins = [
        new Dolphin({ cx: 0.5, cz: 2.3, rx: 3.2, rz: 0.8, speed: 0.5, phase: 0, jump: 2.5 }),
        new Dolphin({ cx: -1.5, cz: -2.4, rx: 2.6, rz: 0.7, speed: -0.42, phase: 3.1, jump: 2.2 }),
      ];
      for (const d of dolphins) scene.add(d.group);
      const turtle = new Turtle(1.2); scene.add(turtle.group);
      const spindrift = buildSpindrift(); scene.add(spindrift.points);
      scene.add(buildDust());
      const stars = buildStars(); scene.add(stars.points);
      const dome = buildDome(); scene.add(dome.mesh);

      // foam patches (dynamic white caps)
      const FOAM_N = 130;
      const foamMesh = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.16, 0.09, 0.16),
        new THREE.MeshStandardMaterial({ roughness: 0.9 }), FOAM_N);
      foamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      foamMesh.frustumCulled = false;
      foamMesh.castShadow = false;
      scene.add(foamMesh);
      const foamState = new Float32Array(FOAM_N * 4); // x, z, life, maxLife
      for (let i = 0; i < FOAM_N; i++) {
        foamState[i * 4] = (Math.random() - 0.5) * 18;
        foamState[i * 4 + 1] = (Math.random() - 0.5) * 9;
        foamState[i * 4 + 2] = Math.random() * 3;
        foamState[i * 4 + 3] = 2 + Math.random() * 3;
        foamMesh.setColorAt(i, tmpColor.set(0xeaf6fb).offsetHSL(0, 0, (Math.random() - 0.5) * 0.08));
      }
      if (foamMesh.instanceColor) foamMesh.instanceColor.needsUpdate = true;

      const particles = new ParticleSystem(1100, 0.11);
      particles.mesh.renderOrder = 7;
      scene.add(particles.mesh);
      particles.waterKillY = WATER_Y - 0.15;
      const balls = new CannonballPool(24);
      scene.add(balls.mesh);

      const amb = new SeaAmbience();
      (window as unknown as { __amb: SeaAmbience }).__amb = amb;

      /* ---------- helpers ---------- */
      const waves = new WaveField();
      const shipHeave = new Spring3(3.2, 1.7);
      const shipPitch = new Spring3(2.6, 1.8);
      const shipRoll = new Spring3(2.3, 1.6);
      const floaterSprings = floaters.map(() => ({ h: new Spring3(4, 2), p: new Spring3(3, 1.8), r: new Spring3(3, 1.8) }));

      const waveAt = (x: number, z: number, t: number, sea: number) => WATER_Y + waves.height(x, z, t, sea);
      balls.waveHeightAt = (x, z) => waveAt(x, z, tPhys, paramsRef.current.sea);
      balls.boundsCheck = (x, y, z) => {
        if (x < -9.4 || x > 11.5) return false;
        return Math.hypot(y - AXIS_Y, z) < INNER_R - 0.15;
      };
      balls.onSplash = (x, y, z) => {
        particles.burst(x, y + 0.1, z, 14, { vy: 3.2, spread: 3.4, life: 0.9, gravity: 9, size: 1.1, color: 0xeaf6fb, colorJitter: 0.1 });
        particles.burst(x, y + 0.05, z, 8, { vy: 1.6, spread: 2.4, life: 0.7, gravity: 9, size: 0.9, color: 0x2ea8c7 });
        amb.splash();
      };
      for (const d of dolphins) {
        d.onBreach = (x, z, entering) => {
          const n = entering ? 12 : 8;
          particles.burst(x, WATER_Y + 0.15, z, n, { vy: 2.6, spread: 2.6, life: 0.8, gravity: 9, size: 1.0, color: 0xeaf6fb });
          if (entering) amb.splash();
        };
      }

      // voxel census
      const voxelTotal = ship.voxelCount + bottle.voxelCount + stand.voxelCount + water.count +
        seabed.voxelCount + island.voxelCount + rockL.voxelCount + reef.voxelCount +
        floaters.reduce((n, f) => n + f.voxelCount, 0) + buoy.voxelCount + FOAM_N +
        cloudRefs.voxelCount + 140; // +140 ≈ gulls, fish, dolphins, turtle, perched birds
      setTele((p) => ({ ...p, voxels: voxelTotal }));

      /* ---------- time of day ---------- */
      interface Key { h: number; top: number; mid: number; bot: number; fog: number; sun: number; sunI: number; hemi: number; exp: number }
      const KEYS: Key[] = [
        { h: 0, top: 0x060a14, mid: 0x141d30, bot: 0x05070c, fog: 0x0b0e14, sun: 0x8aa8d0, sunI: 0.45, hemi: 0.25, exp: 0.95 },
        { h: 5, top: 0x0d1626, mid: 0x2c3a52, bot: 0x0a0d13, fog: 0x141a26, sun: 0xb08a70, sunI: 0.3, hemi: 0.3, exp: 1.0 },
        { h: 7, top: 0x3a5a8c, mid: 0xe8a06a, bot: 0x2a2a33, fog: 0x9a7a63, sun: 0xffb36b, sunI: 1.7, hemi: 0.5, exp: 1.05 },
        { h: 12, top: 0x27436b, mid: 0x8fb4d8, bot: 0x1a2230, fog: 0x27313f, sun: 0xfff4e0, sunI: 2.6, hemi: 0.75, exp: 1.1 },
        { h: 17, top: 0x2c4a78, mid: 0xe8b478, bot: 0x232030, fog: 0x5a4c46, sun: 0xffc27a, sunI: 2.0, hemi: 0.6, exp: 1.08 },
        { h: 19, top: 0x1a2440, mid: 0xc96a5a, bot: 0x14141c, fog: 0x3a2e38, sun: 0xff7a4d, sunI: 0.9, hemi: 0.4, exp: 1.0 },
        { h: 21, top: 0x080d18, mid: 0x1c2740, bot: 0x07090e, fog: 0x10141c, sun: 0x8aa8d0, sunI: 0.5, hemi: 0.28, exp: 0.95 },
        { h: 24, top: 0x060a14, mid: 0x141d30, bot: 0x05070c, fog: 0x0b0e14, sun: 0x8aa8d0, sunI: 0.45, hemi: 0.25, exp: 0.95 },
      ];
      const cA = new THREE.Color(), cB = new THREE.Color();
      let nightF = 0, dayF = 1, sunBaseI = 2;
      const applyTime = (h: number) => {
        let i = 0;
        while (i < KEYS.length - 2 && h > KEYS[i + 1].h) i++;
        const a = KEYS[i], b = KEYS[i + 1];
        const f = THREE.MathUtils.clamp((h - a.h) / (b.h - a.h), 0, 1);
        (dome.uniforms.topColor.value as THREE.Color).set(a.top).lerp(cB.set(b.top), f);
        (dome.uniforms.midColor.value as THREE.Color).set(a.mid).lerp(cB.set(b.mid), f);
        (dome.uniforms.botColor.value as THREE.Color).set(a.bot).lerp(cB.set(b.bot), f);
        (scene.fog as THREE.Fog).color.set(a.fog).lerp(cB.set(b.fog), f);
        cA.set(a.sun).lerp(cB.set(b.sun), f);
        sun.color.copy(cA);
        sunBaseI = THREE.MathUtils.lerp(a.sunI, b.sunI, f);
        hemi.intensity = THREE.MathUtils.lerp(a.hemi, b.hemi, f);
        if (renderer) renderer.toneMappingExposure = THREE.MathUtils.lerp(a.exp, b.exp, f);
        const ang = ((h - 6) / 12) * Math.PI; // sunrise→sunset
        const el = Math.sin(ang);
        if (el > -0.06) {
          sun.position.set(Math.cos(ang) * 55, Math.max(el, 0.04) * 48 + 6, 24);
        } else {
          sun.position.set(-28, 42, -18); // moonlight
        }
        (dome.uniforms.lightDir.value as THREE.Vector3).copy(sun.position).normalize();
        dome.uniforms.isNight.value = nightF;
        nightF = THREE.MathUtils.clamp(-el * 2.4, 0, 1);
        dome.uniforms.isNight.value = nightF;
        dayF = THREE.MathUtils.clamp(el * 3 + 0.25, 0.12, 1);
        stars.mat.opacity = nightF * 0.95;
        for (const bm of rockL.beamMats) bm.opacity = 0.04 + nightF * 0.3;
        rockL.lampMat.emissiveIntensity = 1.4 + nightF * 2.4;
        rockL.lampLight.intensity = 6 + nightF * 14;
        ship.lanternMat.emissiveIntensity = 1.1 + nightF * 1.8;
        ship.windowMat.emissiveIntensity = 0.9 + nightF * 1.4;
        island.lampMat.emissiveIntensity = 0.9 + nightF * 1.2;
      };

      /* ---------- camera flights ---------- */
      const fly: Fly = {
        active: false, t: 0, dur: 1.6,
        fp: new THREE.Vector3(), tp: new THREE.Vector3(),
        ft: new THREE.Vector3(), tt: new THREE.Vector3(),
      };
      const PRESETS: Record<string, [number[], number[]]> = {
        showcase: [[8.2, 10.8, 25.5], [0.5, 5.6, 0]],
        lighthouse: [[-11.5, 8.8, 15.0], [-4.6, 6.2, 0]],
        deck: [[4.6, 8.2, 7.6], [-0.6, 6.1, 0]],
        island: [[11.5, 9.4, 12.0], [5.8, 6.5, 0]],
        top: [[0.5, 27, 7], [0.5, 5.4, 0]],
        inside: [[3.8, 7.7, 3.5], [-3.0, 5.9, -0.6]],
      };
      const flyTo = (name: string) => {
        const p = PRESETS[name];
        if (!p) return;
        fly.fp.copy(camera.position); fly.tp.set(...(p[0] as [number, number, number]));
        fly.ft.copy(controls.target); fly.tt.set(...(p[1] as [number, number, number]));
        fly.t = 0; fly.active = true;
      };
      renderer.domElement.addEventListener('pointerdown', () => { fly.active = false; });

      /* ---------- cannon fire ---------- */
      interface Queued { at: number; obj: THREE.Object3D }
      const queue: Queued[] = [];
      const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpD = new THREE.Vector3();
      const coolRef = { current: 0 };
      const fire = (side: 'port' | 'starboard' | 'both') => {
        const now = performance.now();
        if (now < coolRef.current) return;
        coolRef.current = now + 1100;
        setCoolUntil(now + 1100);
        window.setTimeout(() => setCoolUntil(0), 1150);
        const list = side === 'both'
          ? [...ship.muzzlesStarboard, ...ship.muzzlesPort]
          : side === 'port' ? ship.muzzlesPort : ship.muzzlesStarboard;
        list.forEach((m, i) => queue.push({ at: tPhys + i * 0.09, obj: m }));
      };
      const doFireOne = (m: THREE.Object3D) => {
        m.getWorldPosition(tmpV);
        ship.group.getWorldQuaternion(tmpQ);
        const s = (m.userData.side as number) || 1;
        tmpD.set(0, 0, s).applyQuaternion(tmpQ).normalize();
        // muzzle flash + smoke + flame
        muzzleLight.position.copy(tmpV);
        muzzleLight.intensity = 60;
        particles.burst(tmpV.x, tmpV.y, tmpV.z, 6, { vx: tmpD.x * 2, vy: 1.2, vz: tmpD.z * 2, spread: 1.4, life: 1.6, gravity: -1.4, drag: 1.6, size: 1.3, grow: 2.2, color: 0x9a9da2, colorJitter: 0.08 });
        particles.burst(tmpV.x, tmpV.y, tmpV.z, 4, { vx: tmpD.x * 3, vy: 0.8, vz: tmpD.z * 3, spread: 1.0, life: 0.28, gravity: -2, size: 1.6, color: 0xffb53b });
        // ball
        balls.fire(tmpV.x, tmpV.y, tmpV.z, tmpD.x * 8.5, 2.5, tmpD.z * 8.5);
        shipRoll.kick(-s * 0.22);
        amb.boom(0.2);
      };

      apiRef.current = {
        fire,
        flyTo,
        resetCam: () => flyTo('showcase'),
        screenshot: () => {
          if (!renderer) return;
          renderer.render(scene, camera);
          const url = renderer.domElement.toDataURL('image/png');
          const a = document.createElement('a');
          a.href = url;
          a.download = '瓶中沧海.png';
          a.click();
        },
      };

      /* ---------- annotations ---------- */
      const labelDefs = [
        { title: '暴风号', sub: '八十七门炮 · 满帆', get: (out: THREE.Vector3) => out.set(ship.group.position.x, ship.group.position.y + 3.9, ship.group.position.z) },
        { title: '棕榈屿', sub: '淡水 · 椰子 · 篝火', get: (out: THREE.Vector3) => out.set(ISLAND.x, 9.6, ISLAND.z) },
        { title: '鸥岩灯塔', sub: '每两秒旋照一次', get: (out: THREE.Vector3) => out.set(ROCK.x, 11.6, ROCK.z) },
        { title: '沉没的金币', sub: '有人在此发了财', get: (out: THREE.Vector3) => out.set(4.6, seabedTopY(4.6, -1.9) + 1.0, -1.9) },
      ];
      const labelV = new THREE.Vector3();

      /* ---------- main loop ---------- */
      let tPhys = 0;
      let lastFrame = performance.now();
      let fpsEma = 60, teleAcc = 0, slowAcc = 0, adaptAcc = 0;
      let lightningTimer = 6, flash = 0;
      let bubbleAcc = 0, fireAcc = 0, bowAcc = 0;
      const waterDeep = new THREE.Color(0x082f57);
      const waterMid = new THREE.Color(0x10527f);
      const waterLight = new THREE.Color(0x228fae);
      const waterFoam = new THREE.Color(0xdceef5);
      const bubbleVents: Array<[number, number]> = [[-5.9, 1.1], [3.6, 2.2], [-0.6, -0.4]];

      applyTime(timeRef.current);
      setLoading(false);

      const animate = () => {
        if (disposed || !renderer) return;
        raf = requestAnimationFrame(animate);
        const now = performance.now();
        const dt = Math.min((now - lastFrame) / 1000, 0.05);
        lastFrame = now;
        const P = paramsRef.current;
        if (!P.paused) tPhys += dt;
        const sea = P.sea, wind = P.wind;
        fpsEma = fpsEma * 0.95 + (1 / Math.max(dt, 1e-4)) * 0.05;

        // time advance (applied every frame so slider/preset jumps take effect instantly)
        if (P.timePlaying && !P.paused) {
          timeRef.current = (timeRef.current + dt * 0.12) % 24;
        }
        applyTime(timeRef.current);

        /* ----- water surface ----- */
        {
          const sc = waves.scale(sea);
          const amp = waves.maxAmp * sc;
          const bright = 0.35 + 0.65 * dayF;
          const foamT = amp * 0.62;
          for (let i = 0; i < water.count; i++) {
            const x = water.xs[i], z = water.zs[i];
            const s = waves.sample(x, z, tPhys, sea);
            dummy.position.set(x, WATER_Y + s.h, z);
            dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
            water.mesh.setMatrixAt(i, dummy.matrix);
            const hn = THREE.MathUtils.clamp((s.h / (amp + 1e-4)) * 0.5 + 0.5, 0, 1);
            if (hn < 0.5) tmpColor.copy(waterDeep).lerp(waterMid, hn * 2);
            else tmpColor.copy(waterMid).lerp(waterLight, (hn - 0.5) * 2);
            if (P.foam) {
              if (s.h > foamT) {
                const f = THREE.MathUtils.smoothstep(s.h, foamT, amp * 1.05);
                tmpColor.lerp(waterFoam, f * 0.72);
              }
              if (water.edge[i]) tmpColor.lerp(waterFoam, 0.2 + 0.14 * Math.sin(tPhys * 2 + x * 2 + z));
            }
            tmpColor.multiplyScalar(bright);
            water.mesh.setColorAt(i, tmpColor);
          }
          water.mesh.instanceMatrix.needsUpdate = true;
          if (water.mesh.instanceColor) water.mesh.instanceColor.needsUpdate = true;
        }

        /* ----- foam patches ----- */
        foamMesh.visible = P.foam;
        if (P.foam) {
          for (let i = 0; i < FOAM_N; i++) {
            let fx = foamState[i * 4], fz = foamState[i * 4 + 1];
            let life = foamState[i * 4 + 2] - (P.paused ? 0 : dt);
            const maxLife = foamState[i * 4 + 3];
            fx += (0.25 + wind * 1.1) * dt;
            if (fx > 9.0) fx = -9.0;
            fz += Math.sin(tPhys * 0.8 + i) * 0.1 * dt;
            if (life <= 0) {
              life = maxLife;
              fx = -9 + Math.random() * 18;
              fz = (Math.random() - 0.5) * 9;
            }
            foamState[i * 4] = fx; foamState[i * 4 + 1] = fz; foamState[i * 4 + 2] = life;
            const h = waves.height(fx, fz, tPhys, sea);
            const on = THREE.MathUtils.smoothstep(h, waves.maxAmp * waves.scale(sea) * 0.25, waves.maxAmp * waves.scale(sea) * 0.9);
            const fade = Math.min(1, life / (maxLife * 0.3), (maxLife - life) / (maxLife * 0.2) + 0.2);
            dummy.position.set(fx, WATER_Y + h + 0.14, fz);
            dummy.rotation.set(0, i, 0);
            dummy.scale.setScalar(Math.max(0.001, on * fade));
            dummy.updateMatrix();
            foamMesh.setMatrixAt(i, dummy.matrix);
          }
          foamMesh.instanceMatrix.needsUpdate = true;
        }

        /* ----- ship motion ----- */
        const yawOsc = Math.sin(tPhys * 0.09 + 2) * 0.055;
        const yaw = Math.PI + yawOsc;
        const surge = Math.sin(tPhys * 0.11) * 0.4;
        const sway = Math.sin(tPhys * 0.07 + 1) * 0.25;
        const fwdX = Math.cos(yaw), fwdZ = -Math.sin(yaw);
        const latX = Math.sin(yaw), latZ = Math.cos(yaw);
        const shipX = SHIP_BASE.x + fwdX * surge + latX * sway;
        const shipZ = SHIP_BASE.z + fwdZ * surge + latZ * sway;
        // wave samples at hull corners (local offsets rotated by yaw)
        const cs = Math.cos(yaw), sn = Math.sin(yaw);
        const L = 3.0 * SHIP_SCALE, B = 1.1 * SHIP_SCALE;
        const samp = (lx: number, lz: number) => {
          const wx = shipX + (lx * cs + lz * sn);
          const wz = shipZ + (-lx * sn + lz * cs);
          return waves.height(wx, wz, tPhys, sea);
        };
        const hC = samp(0, 0), hBow = samp(L / SHIP_SCALE, 0), hStern = samp(-L / SHIP_SCALE, 0);
        const hPort = samp(0, -B / SHIP_SCALE), hStar = samp(0, B / SHIP_SCALE);
        if (!P.paused) {
          shipHeave.step(hC, dt);
          shipPitch.step(Math.atan2(hBow - hStern, L * 2) * 0.9, dt);
          shipRoll.step(Math.atan2(hPort - hStar, B * 2) * 0.85 + wind * 0.055, dt);
        }
        ship.group.position.set(shipX, WATER_Y + shipHeave.x, shipZ);
        ship.group.rotation.set(shipRoll.x, yaw, shipPitch.x);
        for (const f of ship.flags) f.update(tPhys, wind);

        // bow foam + wake
        if (!P.paused) {
          bowAcc += dt * (2 + sea * 14);
          if (bowAcc > 1) {
            bowAcc = 0;
            const bx = shipX + fwdX * 3.6 * SHIP_SCALE, bz = shipZ + fwdZ * 3.6 * SHIP_SCALE;
            const by = waveAt(bx, bz, tPhys, sea);
            particles.spawn({
              x: bx + (Math.random() - 0.5) * 0.5, y: by + 0.1, z: bz + (Math.random() - 0.5) * 0.5,
              vx: -fwdX * 0.8 + (Math.random() - 0.5), vy: 1.2 + Math.random() * sea * 2, vz: -fwdZ * 0.8 + (Math.random() - 0.5),
              life: 0.7, gravity: 8, size: 0.9, color: 0xeaf6fb,
            });
          }
        }

        /* ----- floaters + buoy ----- */
        floaters.forEach((f, i) => {
          const sp = floaterSprings[i];
          const px = f.group.position.x, pz = f.group.position.z;
          const h = waves.height(px, pz, tPhys, sea);
          const hx = waves.height(px + 0.6, pz, tPhys, sea);
          const hz = waves.height(px, pz + 0.6, tPhys, sea);
          if (!P.paused) {
            sp.h.step(h, dt);
            sp.p.step(Math.atan2(h - hx, 0.6) * 0.7, dt);
            sp.r.step(Math.atan2(hz - h, 0.6) * 0.7, dt);
          }
          f.group.position.y = WATER_Y + sp.h.x * 0.95 + Math.sin(tPhys * 1.3 + f.phase) * 0.02;
          f.group.rotation.x = sp.p.x;
          f.group.rotation.z = sp.r.x;
          f.group.rotation.y = f.yawBase + Math.sin(tPhys * 0.25 + f.phase) * f.yawAmp;
        });
        {
          const bx = buoy.group.position.x, bz = buoy.group.position.z;
          const h = waves.height(bx, bz, tPhys, sea);
          if (!P.paused) {
            buoyState.heave.step(h, dt);
            buoyState.pitch.step(Math.atan2(h - waves.height(bx + 0.7, bz, tPhys, sea), 0.7), dt);
            buoyState.roll.step(Math.atan2(waves.height(bx, bz + 0.7, tPhys, sea) - h, 0.7), dt);
          }
          buoy.group.position.y = WATER_Y + buoyState.heave.x;
          buoy.group.rotation.x = buoyState.pitch.x;
          buoy.group.rotation.z = buoyState.roll.x;
          buoy.group.rotation.y = Math.sin(tPhys * 0.3) * 0.4;
          buoy.lampMat.emissiveIntensity = nightF > 0.35 ? ((tPhys % 2 < 0.3) ? 3.2 : 0.15) : 0.35;
        }

        /* ----- seaweed ----- */
        for (let i = 0; i < reef.swayCount; i++) {
          const hf = reef.swayH[i];
          const off = Math.sin(tPhys * 1.6 + reef.swayPhase[i]) * 0.26 * hf * hf;
          dummy.position.set(reef.swayBase[i * 3] + off, reef.swayBase[i * 3 + 1], reef.swayBase[i * 3 + 2] + off * 0.6);
          dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
          reef.swayMesh.setMatrixAt(i, dummy.matrix);
        }
        reef.swayMesh.instanceMatrix.needsUpdate = true;

        /* ----- creatures ----- */
        for (const c of clouds) {
          if (!P.paused) {
            c.group.position.x += (0.15 + wind * 1.5) * c.speed * dt;
            if (c.group.position.x > 4.8) c.group.position.x = -4.8;
          }
          c.group.position.y = c.baseY + Math.sin(tPhys * 0.5 + c.phase) * 0.15;
        }
        for (const g of gulls) { g.group.visible = P.birds; if (P.birds) g.update(tPhys, wind); }
        fish.mesh.visible = P.sealife;
        if (P.sealife && !P.paused) fish.update(tPhys);
        for (const d of dolphins) { d.group.visible = P.sealife; if (P.sealife && !P.paused) d.update(tPhys); }
        turtle.group.visible = P.sealife;
        if (P.sealife && !P.paused) turtle.update(tPhys);

        /* ----- fire, lamps, beams, palms ----- */
        const flick = Math.sin(tPhys * 11) * 0.5 + Math.sin(tPhys * 23 + 1.7) * 0.3 + Math.sin(tPhys * 5.3) * 0.2;
        island.fireMat.emissiveIntensity = 2.3 + flick * 0.55;
        island.fireLight.intensity = (8 + nightF * 8) * (0.88 + flick * 0.12);
        rockL.beamGroup.rotation.y += (P.paused ? 0 : dt) * 0.55;
        for (const crown of island.crowns) {
          crown.rotation.x = Math.sin(tPhys * 1.2 + (crown.userData.phase as number)) * (0.02 + wind * 0.09);
          crown.rotation.z = Math.cos(tPhys * 0.9 + (crown.userData.phase as number)) * (0.02 + wind * 0.09);
        }
        if (!P.paused) {
          fireAcc += dt;
          if (fireAcc > 0.12) {
            fireAcc = 0;
            particles.spawn({
              x: island.firePos.x + (Math.random() - 0.5) * 0.3, y: island.firePos.y + 0.6, z: island.firePos.z + (Math.random() - 0.5) * 0.3,
              vx: 0.3 + wind, vy: 1.1 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.3,
              life: 2.4, gravity: -1.1, drag: 0.8, size: 0.8, grow: 2.4, color: 0x8a8d92, colorJitter: 0.06,
            });
            if (Math.random() < 0.5) {
              particles.spawn({
                x: island.firePos.x, y: island.firePos.y + 0.4, z: island.firePos.z,
                vy: 2.2, spread: 0.8, life: 0.9, gravity: 3.2, size: 0.55, color: 0xff9a3c,
              });
            }
          }
          // bubbles
          bubbleAcc += dt * (3 + sea * 10);
          while (bubbleAcc > 1) {
            bubbleAcc -= 1;
            const v = bubbleVents[Math.floor(Math.random() * bubbleVents.length)];
            const vy0 = v[0] === -0.6 ? WATER_Y - 1.2 : seabedTopY(v[0], v[1]) + 0.3;
            particles.spawn({
              x: v[0] + (Math.random() - 0.5) * 0.4, y: vy0, z: v[1] + (Math.random() - 0.5) * 0.4,
              vy: 0.9 + Math.random() * 0.5, life: 2.6, gravity: -0.6, drag: 1.2,
              ceiling: WATER_Y - 0.12,
              size: 0.4 + Math.random() * 0.5, wobble: 0.12, color: 0xbfe4f2,
            });
          }
        }

        /* ----- storm lightning ----- */
        if (sea > 0.76 && !P.paused) {
          lightningTimer -= dt;
          if (lightningTimer <= 0) {
            lightningTimer = 3.5 + Math.random() * 8;
            flash = 0.8 + Math.random() * 0.4;
            amb.thunder();
          }
        }
        flash *= Math.exp(-dt * 5);
        (dome.uniforms.flash.value as number) = flash;
        sun.intensity = sunBaseI + flash * 5;

        /* ----- spindrift / dust ----- */
        {
          const op = THREE.MathUtils.clamp((wind - 0.5) / 0.4, 0, 1) * 0.75;
          spindrift.mat.opacity += (op - spindrift.mat.opacity) * Math.min(1, dt * 3);
          if (spindrift.mat.opacity > 0.01) {
            const pos = spindrift.pos;
            for (let i = 0; i < pos.length / 3; i++) {
              let x = pos[i * 3] + (5 + wind * 12) * dt;
              if (x > 9.2) x = -9.2;
              pos[i * 3] = x;
              pos[i * 3 + 1] = WATER_Y + waves.height(x, pos[i * 3 + 2], tPhys, sea) + 0.25 + (i % 5) * 0.13;
            }
            spindrift.points.geometry.attributes.position.needsUpdate = true;
          }
        }

        /* ----- queued cannon shots ----- */
        for (let i = queue.length - 1; i >= 0; i--) {
          if (queue[i].at <= tPhys) {
            doFireOne(queue[i].obj);
            queue.splice(i, 1);
          }
        }
        muzzleLight.intensity *= Math.exp(-dt * 9);

        if (!P.paused) {
          particles.update(dt, tPhys);
          balls.update(dt);
        }

        /* ----- glass fade when camera goes inside ----- */
        {
          const r = Math.hypot(camera.position.y - AXIS_Y, camera.position.z);
          const inside = r < BOTTLE_R_SAFE && camera.position.x > -9.6 && camera.position.x < 11.5;
          const target = !P.showGlass ? 0 : inside ? 0.015 : P.glass;
          bottle.glassOuterMat.opacity += (target - bottle.glassOuterMat.opacity) * Math.min(1, dt * 4);
          bottle.glassInnerMat.opacity = bottle.glassOuterMat.opacity * 0.55;
          const vis = bottle.glassOuterMat.opacity > 0.004;
          bottle.group.children[0].visible = vis;
          bottle.group.children[1].visible = vis;
        }

        /* ----- camera flight ----- */
        if (fly.active) {
          fly.t += dt / fly.dur;
          const k = fly.t >= 1 ? 1 : (fly.t < 0.5 ? 4 * fly.t ** 3 : 1 - Math.pow(-2 * fly.t + 2, 3) / 2);
          camera.position.lerpVectors(fly.fp, fly.tp, k);
          controls.target.lerpVectors(fly.ft, fly.tt, k);
          if (fly.t >= 1) fly.active = false;
        }
        controls.autoRotate = P.autoOrbit && !fly.active;
        controls.autoRotateSpeed = P.orbitSpeed;
        controls.update();

        /* ----- annotations ----- */
        const showLabels = P.labels;
        labelDefs.forEach((L, i) => {
          const el = labelRefs.current[i];
          if (!el) return;
          if (!showLabels) { el.style.display = 'none'; return; }
          L.get(labelV);
          labelV.project(camera);
          const behind = labelV.z > 1;
          if (behind) { el.style.display = 'none'; return; }
          el.style.display = 'flex';
          el.style.left = `${(labelV.x * 0.5 + 0.5) * 100}%`;
          el.style.top = `${(-labelV.y * 0.5 + 0.5) * 100}%`;
        });

        renderer.render(scene, camera);

        /* ----- slow sync: telemetry / audio / adaptive quality ----- */
        teleAcc += dt; slowAcc += dt; adaptAcc += dt;
        if (teleAcc > 0.25) {
          teleAcc = 0;
          setTele({
            pitch: THREE.MathUtils.radToDeg(shipPitch.x),
            roll: THREE.MathUtils.radToDeg(shipRoll.x),
            heave: shipHeave.x,
            waveH: waves.height(shipX, shipZ, tPhys, sea),
            fps: Math.round(fpsEma),
            balls: balls.activeCount,
            time: timeRef.current,
            voxels: voxelTotal,
          });
        }
        if (slowAcc > 0.5) {
          slowAcc = 0;
          amb.sea = sea; amb.wind = wind;
          amb.applyLevels();
        }
        if (adaptAcc > 2.5) {
          adaptAcc = 0;
          const maxPR = Math.min(window.devicePixelRatio || 1, 2);
          if (fpsEma < 26 && pixelRatio > 1) {
            pixelRatio = Math.max(1, pixelRatio - 0.25);
            renderer.setPixelRatio(pixelRatio);
          } else if (fpsEma > 55 && pixelRatio < maxPR) {
            pixelRatio = Math.min(maxPR, pixelRatio + 0.25);
            renderer.setPixelRatio(pixelRatio);
          }
        }
      };
      const BOTTLE_R_SAFE = 5.5;
      animate();

      /* ---------- resize ---------- */
      const onResize = () => {
        if (!renderer) return;
        camera.aspect = mount.clientWidth / mount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mount.clientWidth, mount.clientHeight);
      };
      window.addEventListener('resize', onResize);

      // apply initial time once more after first frames settle
      applyTime(timeRef.current);

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', onResize);
        controls.dispose();
        renderer?.dispose();
        if (renderer?.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
        amb.stop();
      };
    };

    // let the loading overlay paint before the heavy build
    const timer = window.setTimeout(() => { bootCleanup = boot() ?? null; }, 60);
    return () => {
      window.clearTimeout(timer);
      bootCleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSound = () => {
    const amb = (window as unknown as { __amb?: SeaAmbience }).__amb;
    if (!amb) return;
    if (soundOn) { amb.stop(); setSoundOn(false); }
    else { amb.sea = params.sea; amb.wind = params.wind; amb.start(); setSoundOn(true); }
  };

  const cooling = Date.now() < coolUntil;
  const P = params;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0b0e14] text-white select-none" style={{ fontFamily: '"VoxelHan", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif' }}>
      <div ref={mountRef} className="absolute inset-0" />
      {/* vignette */}
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(4,6,10,0.5) 100%)' }} />

      {/* annotations */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {['暴风号|八十七门炮 · 满帆', '棕榈屿|淡水 · 椰子 · 篝火', '鸥岩灯塔|每两秒旋照一次', '沉没的金币|有人在此发了财'].map((s, i) => {
          const [title, sub] = s.split('|');
          return (
            <div key={title} ref={(el) => { labelRefs.current[i] = el; }}
              className="absolute hidden -translate-x-1/2 -translate-y-full items-end gap-2 pb-3"
              style={{ display: 'none' }}>
              <div className="flex flex-col items-center">
                <div className="whitespace-nowrap rounded-lg border border-amber-100/20 bg-[#0d1420]/85 px-3 py-1.5 text-center shadow-xl backdrop-blur-md">
                  <div className="text-[13px] font-bold tracking-[0.14em] text-amber-100">{title}</div>
                  <div className="mt-0.5 text-[10px] tracking-[0.12em] text-slate-300/80">{sub}</div>
                </div>
                <div className="h-3 w-px bg-amber-200/70" />
                <div className="h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(252,211,77,0.8)]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* header */}
      <header className="pointer-events-none absolute top-0 left-0 p-6 max-md:p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-red-300/50 bg-[#9e2b25]/70 text-[13px] font-bold leading-none text-amber-50 shadow-lg">藏</span>
          <span className="text-[10px] font-semibold tracking-[0.34em] text-amber-200/80">体素微缩造境 · 第七号</span>
        </div>
        <h1 className="mt-2 text-[42px] leading-none font-bold tracking-[0.14em] text-amber-50 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] max-md:text-[27px]" style={{ fontFamily: '"VoxelHan", "Songti SC", "STSong", "SimSun", serif' }}>
          瓶中沧海
        </h1>
        <div className="mt-3 h-px w-32 bg-gradient-to-r from-amber-200/70 to-transparent max-md:w-20" />
        <p className="mt-2.5 text-[11px] tracking-[0.16em] text-slate-300/85 max-md:hidden">
          暴风号 · 全帆航行&nbsp;&nbsp;|&nbsp;&nbsp;{tele.voxels.toLocaleString()} 枚体素&nbsp;&nbsp;|&nbsp;&nbsp;实时波浪物理
        </p>
      </header>

      {/* top-right cluster */}
      <div className="absolute top-5 right-5 flex items-center gap-2 max-md:top-4 max-md:right-4">
        <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-[11px] tracking-wider text-slate-200 backdrop-blur-md sm:flex">
          <span className="h-4 w-4 text-amber-200">{tele.time > 6 && tele.time < 18.5 ? I.sun : I.moon}</span>
          {fmtTime(tele.time)} · {tele.fps} 帧/秒
        </div>
        <button onClick={toggleSound} title={soundOn ? '静音 · 关闭海声' : '聆听 · 打开海声'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-slate-200 backdrop-blur-md transition hover:border-amber-200/50 hover:text-amber-100">
          <span className="block h-[18px] w-[18px]">{soundOn ? I.sound : I.mute}</span>
        </button>
        <button onClick={() => setHelpOpen(true)} title="策展手记 · 关于这件作品"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-slate-200 backdrop-blur-md transition hover:border-amber-200/50 hover:text-amber-100">
          <span className="block h-[18px] w-[18px]">{I.help}</span>
        </button>
      </div>

      {/* control panel */}
      <aside className={`absolute z-20 flex flex-col rounded-2xl border border-white/10 bg-[#0d1420]/82 shadow-2xl backdrop-blur-xl transition-all duration-300
        max-md:inset-x-3 max-md:bottom-20 max-md:max-h-[52vh]
        md:top-1/2 md:right-5 md:w-[326px] md:-translate-y-1/2 md:max-h-[88vh]
        ${panelOpen ? 'opacity-100' : 'pointer-events-none opacity-0 md:translate-x-4'}`}
        style={{ background: 'linear-gradient(160deg, rgba(20,30,45,0.90), rgba(9,14,23,0.88))' }}>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-200/50 to-transparent" />
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2 text-[12px] font-bold tracking-[0.22em] text-amber-100/95">
            <span className="block h-4 w-4">{I.sliders}</span> 航海控制台
          </div>
          <button onClick={() => setPanelOpen(false)} title="收起面板" className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white">
            <span className="block h-4 w-4">{I.x}</span>
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-3" style={{ scrollbarWidth: 'thin' }}>
          {/* SEA */}
          <Section icon={I.waves} title="海况与风">
            <Slider label="海况" value={P.sea} min={0} max={1} step={0.01} onChange={(v) => set('sea', v)} hint={beaufortLabel(P.sea)} />
            <Slider label="风力" value={P.wind} min={0} max={1} step={0.01} onChange={(v) => set('wind', v)} hint={`${Math.round(4 + P.wind * 34)} 节 · ${P.wind < 0.33 ? '轻风' : P.wind < 0.66 ? '劲风' : '烈风'}`} />
          </Section>
          {/* SKY */}
          <Section icon={I.sun} title="天光与时刻">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs text-slate-300">此刻船钟</span>
              <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] text-amber-100">{fmtTime(tele.time)}</span>
            </div>
            <input type="range" min={0} max={24} step={0.1} value={tele.time}
              onChange={(e) => { timeRef.current = parseFloat(e.target.value); setTele((t) => ({ ...t, time: timeRef.current })); }}
              className="vox-slider w-full" />
            <div className="mt-2 flex items-center gap-1.5">
              {([['破晓', 6.6], ['正午', 12], ['黄昏', 18.3], ['夜航', 23.6]] as const).map(([n, h]) => (
                <button key={n} onClick={() => { timeRef.current = h; setTele((t) => ({ ...t, time: h })); }}
                  className="flex-1 rounded-md border border-white/10 bg-white/5 px-1 py-1 text-[10px] tracking-wider text-slate-300 uppercase transition hover:border-amber-200/40 hover:text-amber-100">{n}</button>
              ))}
              <button onClick={() => set('timePlaying', !P.timePlaying)} title="让昼夜自行流转"
                className={`flex h-7 w-7 items-center justify-center rounded-md border transition ${P.timePlaying ? 'border-amber-200/60 bg-amber-200/15 text-amber-100' : 'border-white/10 bg-white/5 text-slate-300 hover:text-amber-100'}`}>
                <span className="block h-3.5 w-3.5">{P.timePlaying ? I.pause : I.play}</span>
              </button>
            </div>
          </Section>
          {/* BOTTLE */}
          <Section icon={I.eye} title="瓶身与视角">
            <Slider label="玻璃厚度" value={P.glass} min={0} max={0.35} step={0.01} onChange={(v) => set('glass', v)} hint={P.glass < 0.05 ? '几近无物' : P.glass < 0.2 ? '手工吹制' : '厚重老玻璃'} />
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              <Toggle label="玻璃" on={P.showGlass} onClick={() => set('showGlass', !P.showGlass)} />
              <Toggle label="自动环绕" on={P.autoOrbit} onClick={() => set('autoOrbit', !P.autoOrbit)} />
              <Toggle label="浪沫" on={P.foam} onClick={() => set('foam', !P.foam)} />
              <Toggle label="标注" on={P.labels} onClick={() => set('labels', !P.labels)} />
              <Toggle label="海鸥" on={P.birds} onClick={() => set('birds', !P.birds)} />
              <Toggle label="海洋生物" on={P.sealife} onClick={() => set('sealife', !P.sealife)} />
            </div>
          </Section>
          {/* ACTION */}
          <Section icon={I.flame} title="操船 · 火炮">
            <div className="grid grid-cols-3 gap-1.5">
              <button disabled={cooling} onClick={() => apiRef.current?.fire('port')}
                className="rounded-lg border border-red-300/25 bg-red-500/15 px-1 py-2 text-[11px] font-semibold tracking-wide text-red-100 tracking-[0.18em] transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40">左舷</button>
              <button disabled={cooling} onClick={() => apiRef.current?.fire('both')}
                className="rounded-lg border border-amber-200/30 bg-amber-400/15 px-1 py-2 text-[11px] font-semibold tracking-wide text-amber-100 tracking-[0.18em] transition hover:bg-amber-400/30 disabled:cursor-not-allowed disabled:opacity-40">全舷齐射</button>
              <button disabled={cooling} onClick={() => apiRef.current?.fire('starboard')}
                className="rounded-lg border border-red-300/25 bg-red-500/15 px-1 py-2 text-[11px] font-semibold tracking-wide text-red-100 tracking-[0.18em] transition hover:bg-red-500/30 disabled:cursor-not-allowed disabled:opacity-40">右舷</button>
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              <button onClick={() => set('paused', !P.paused)}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-1 py-1.5 text-[10px] tracking-wider text-slate-300 uppercase transition hover:border-amber-200/40 hover:text-amber-100">
                <span className="block h-3 w-3">{P.paused ? I.play : I.pause}</span>{P.paused ? '启航' : '停航'}
              </button>
              <button onClick={() => apiRef.current?.resetCam()}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-1 py-1.5 text-[10px] tracking-wider text-slate-300 uppercase transition hover:border-amber-200/40 hover:text-amber-100">
                <span className="block h-3 w-3">{I.reset}</span>复位
              </button>
              <button onClick={() => apiRef.current?.screenshot()}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-1 py-1.5 text-[10px] tracking-wider text-slate-300 uppercase transition hover:border-amber-200/40 hover:text-amber-100">
                <span className="block h-3 w-3">{I.camera}</span>留影
              </button>
            </div>
          </Section>
          {/* TELEMETRY */}
          <Section icon={I.anchor} title="航行日志 · 实时">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
              <Tele label="纵摇" value={`${tele.pitch >= 0 ? '+' : ''}${tele.pitch.toFixed(1)}°`} frac={tele.pitch / 12} />
              <Tele label="横摇" value={`${tele.roll >= 0 ? '+' : ''}${tele.roll.toFixed(1)}°`} frac={tele.roll / 12} />
              <Tele label="垂荡" value={`${tele.heave >= 0 ? '+' : ''}${tele.heave.toFixed(2)} 米`} frac={tele.heave / 1.2} />
              <Tele label="波高" value={`${tele.waveH >= 0 ? '+' : ''}${tele.waveH.toFixed(2)} 米`} frac={tele.waveH / 1.2} />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
              <span>空中炮弹：{tele.balls} 发</span>
              <span>{tele.fps} 帧/秒</span>
            </div>
          </Section>
        </div>
      </aside>

      {/* camera presets */}
      <nav className="absolute bottom-4 left-1/2 z-10 flex max-w-[96vw] -translate-x-1/2 items-center gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-black/45 p-1.5 backdrop-blur-md max-md:bottom-3">
        {([['全景', 'showcase'], ['灯塔', 'lighthouse'], ['甲板', 'deck'], ['小岛', 'island'], ['俯瞰', 'top'], ['瓶内', 'inside']] as const).map(([label, key]) => (
          <button key={key} onClick={() => apiRef.current?.flyTo(key)}
            className="rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] whitespace-nowrap text-slate-300 transition hover:bg-amber-200/15 hover:text-amber-100 max-md:px-2.5">{label}</button>
        ))}
        {!panelOpen && (
          <button onClick={() => setPanelOpen(true)}
            className="flex items-center gap-1 rounded-full bg-amber-200/20 px-3 py-1.5 text-[11px] font-semibold tracking-wider whitespace-nowrap text-amber-100 uppercase transition hover:bg-amber-200/35">
            <span className="block h-3.5 w-3.5">{I.sliders}</span>控制台
          </button>
        )}
      </nav>

      {/* hint */}
      <div className="pointer-events-none absolute right-5 bottom-4 hidden text-[11px] tracking-widest text-slate-400/80 uppercase lg:block">
        拖动 · 旋转&ensp;/&ensp;滚轮 · 缩放&ensp;/&ensp;右键拖动 · 平移
      </div>

      {/* help modal */}
      {helpOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setHelpOpen(false)}>
          <div className="max-h-[85vh] w-[520px] overflow-y-auto rounded-2xl border border-amber-100/20 bg-[#0d1420] p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-1 text-[10px] font-bold tracking-[0.3em] text-amber-200/70">策 展 手 记</div>
            <h2 className="text-2xl font-bold tracking-[0.14em] text-amber-50" style={{ fontFamily: '"VoxelHan", "Songti SC", "STSong", serif' }}>瓶中沧海</h2>
            <div className="mt-3 h-px w-full bg-gradient-to-r from-amber-200/60 via-amber-200/20 to-transparent" />
            <p className="mt-3 text-[13px] leading-[1.9] text-slate-300">
              一只手工吹制的玻璃瓶，封着一整片会呼吸的海。船板、船帆、珊瑚、卵石、藤壶，
              全是一枚枚真实的体素，没有扫描模型，也没有外部贴图——除了那张手绘瓶贴。
              海面由四组方向波叠加而成；船以弹簧—阻尼解算垂荡、纵摇与横摇，随风倾斜，
              开炮时还会后座。炮弹走带空气阻尼的弹道，落水时炸开浪花。
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-[1.8] text-slate-300">
              <li><b className="text-amber-100">扬帆：</b>把海况推到「风暴」，等一道闪电，再按「全舷齐射」。</li>
              <li><b className="text-amber-100">入瓶：</b>切到「瓶内」机位，镜头穿过玻璃时瓶壁会自动淡出。</li>
              <li><b className="text-amber-100">夜航：</b>把时刻拖到 23:00——灯塔、船灯、篝火与浮标会接替太阳。</li>
              <li><b className="text-amber-100">细看：</b>棕榈屿外沉着金币，旧锚旁藏着章鱼，海豚会按自己的节奏跃出水面。</li>
            </ul>
            <p className="mt-4 border-t border-white/10 pt-3 text-[12px] leading-[1.8] text-slate-400">
              浪声、风声、船板吱呀与炮响都是实时合成的波形，没有一段采样音频；
              整件作品离线运行在这一个 HTML 文件里。
            </p>
            <button onClick={() => setHelpOpen(false)}
              className="mt-5 w-full rounded-lg border border-amber-200/40 bg-amber-200/10 py-2 text-sm font-semibold tracking-[0.3em] text-amber-100 transition hover:bg-amber-200/25">回到海上</button>
          </div>
        </div>
      )}

      {/* loading */}
      <div className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0e14] transition-opacity duration-700 ${loading ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        <svg width="120" height="120" viewBox="0 0 120 120" className="animate-pulse">
          <g transform="rotate(90 60 60)">
            <path d="M45 15 h30 v10 c8 3 13 9 13 18 v52 a12 12 0 0 1-12 12 H44 a12 12 0 0 1-12-12 V43 c0-9 5-15 13-18 z"
              fill="none" stroke="#d8b26a" strokeWidth="3" opacity="0.9" />
            <rect x="50" y="4" width="20" height="12" rx="2" fill="#c8a06a" />
            <path d="M38 78 q11-4 22 0 t22 0 t22 0" fill="none" stroke="#2ea8c7" strokeWidth="3" strokeLinecap="round">
              <animate attributeName="d" dur="1.6s" repeatCount="indefinite"
                values="M38 78 q11-4 22 0 t22 0 t22 0;M38 78 q11 4 22 0 t22 0 t22 0;M38 78 q11-4 22 0 t22 0 t22 0" />
            </path>
            <path d="M52 74 l4-14 4 14 z M60 74 l4-18 4 18 z M68 74 l4-12 4 12 z" fill="#e8dcc3" />
            <path d="M50 76 h24 l-4 6 h-16 z" fill="#6e4a2f" />
          </g>
        </svg>
        <div className="mt-5 text-[26px] font-bold tracking-[0.32em] text-amber-50" style={{ fontFamily: '"VoxelHan", "Songti SC", "STSong", serif' }}>瓶中沧海</div>
        <div className="mt-2 text-[11px] tracking-[0.3em] text-slate-400">{loadMsg}</div>
        <div className="mt-4 h-1 w-48 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-[loadslide_1.2s_ease-in-out_infinite] rounded-full bg-amber-200/80" />
        </div>
      </div>

      {/* webgl error */}
      {webglError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0b0e14] p-6">
          <div className="max-w-md rounded-2xl border border-red-300/30 bg-red-950/40 p-6 text-center">
            <h2 className="text-xl font-bold tracking-widest text-red-100">瓶子还是空的</h2>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= small components ================= */

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 last:mb-1">
      <div className="mb-2.5 flex items-center gap-2 text-[10px] font-bold tracking-[0.24em] text-slate-400">
        <span className="block h-3.5 w-3.5 text-amber-200/70">{icon}</span>
        <span>{title}</span>
        <span className="ml-1 h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
      </div>
      {children}
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, hint }: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; hint: string;
}) {
  return (
    <div className="mb-2">
      <div className="mb-0.5 flex items-center justify-between">
        <span className="text-xs tracking-[0.1em] text-slate-300">{label}</span>
        <span className="text-[11px] tracking-[0.08em] text-amber-100/90">{hint}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="vox-slider w-full" />
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={`flex items-center justify-between rounded-lg border px-2 py-1.5 text-[11px] font-medium tracking-[0.08em] transition ${on ? 'border-amber-200/50 bg-amber-200/10 text-amber-100' : 'border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'}`}>
      {label}
      <span className={`relative h-4 w-7 rounded-full transition ${on ? 'bg-amber-200/70' : 'bg-white/15'}`}>
        <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-all ${on ? 'left-3.5' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

function Tele({ label, value, frac }: { label: string; value: string; frac: number }) {
  const f = Math.max(-1, Math.min(1, frac));
  return (
    <div>
      <div className="flex justify-between text-slate-400"><span>{label}</span><span className="text-slate-200">{value}</span></div>
      <div className="relative mt-0.5 h-1 overflow-hidden rounded-full bg-white/10">
        <div className="absolute top-0 h-full rounded-full bg-amber-200/80"
          style={f >= 0
            ? { left: '50%', width: `${f * 50}%` }
            : { right: '50%', width: `${-f * 50}%` }} />
      </div>
    </div>
  );
}

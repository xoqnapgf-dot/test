import * as THREE from "three";
import { createMaterials, type MaterialLibrary } from "./materials";
import { createArchitecture, type ArchitectureSystem } from "./architecture";
import { createEnvironment, type EnvironmentSystem, type SunReport } from "./environment";
import { CameraRig, sampleCamera, type CameraMode } from "./camera";
import { createPost, type PostPipeline } from "./postprocessing";
import { CHAPTERS, FILM_DURATION, HOTSPOTS, chapterAt, chapterIndexAt } from "../data/chapters";

const DEBUG =
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).has("debug");

/* ──────────────────────────────────────────────────────────────────────── */
/* Types                                                                   */
/* ──────────────────────────────────────────────────────────────────────── */

export interface ExperienceParams {
  playing: boolean;
  speed: number;
  cameraMode: CameraMode;
  sunAuto: boolean;
  sunTime: number;
  wind: number;
  cloud: number;
  fog: number;
  exposure: number;
  sectionAxis: "off" | "x" | "y" | "z";
  sectionPos: number;
  explode: number;
  callouts: boolean;
  quality: "high" | "balanced" | "fast";
}

export const DEFAULT_PARAMS: ExperienceParams = {
  playing: true,
  speed: 1,
  cameraMode: "cinematic",
  sunAuto: true,
  sunTime: 8.2,
  wind: 0.36,
  cloud: 0.34,
  fog: 0.3,
  exposure: 1.04,
  sectionAxis: "off",
  sectionPos: 0.1,
  explode: 0,
  callouts: true,
  quality: "high",
};

export interface CalloutFrame {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  side: "left" | "right";
}

export interface FrameReport {
  time: number;
  playing: boolean;
  ended: boolean;
  chapter: number;
  mode: CameraMode;
  sun: SunReport;
  camera: { x: number; y: number; z: number; heading: number };
  fps: number;
  callouts: CalloutFrame[];
  night: number;
  quality: "high" | "balanced" | "fast";
  sectionAxis: "off" | "x" | "y" | "z";
}

export interface ExperienceCallbacks {
  onReport: (report: FrameReport) => void;
  onReady: () => void;
  onError: (message: string) => void;
  onChapter: (index: number) => void;
  onEnded: () => void;
  onProgress: (label: string, value: number) => void;
}

export interface ExperienceHandle {
  setParams: (patch: Partial<ExperienceParams>) => void;
  seek: (time: number) => void;
  dispose: () => void;
  report: () => FrameReport | null;
}

/* ──────────────────────────────────────────────────────────────────────── */
/* Material library clone                                                  */
/* ──────────────────────────────────────────────────────────────────────── */

function cloneLibrary(mats: MaterialLibrary): {
  lib: MaterialLibrary;
  materials: THREE.Material[];
} {
  const cloneMap = new Map<THREE.Material, THREE.Material>();
  const all: THREE.Material[] = [];
  const lib = { ...mats } as MaterialLibrary;
  for (const key of Object.keys(mats) as (keyof MaterialLibrary)[]) {
    const value = mats[key];
    if (value instanceof THREE.Material) {
      const c = value.clone();
      cloneMap.set(value, c);
      all.push(c);
      (lib as unknown as Record<string, unknown>)[key] = c;
    }
  }
  lib.all = all;
  lib.clippables = all.filter(
    (m) =>
      m !== cloneMap.get(mats.grass) &&
      m !== cloneMap.get(mats.foliage) &&
      m !== cloneMap.get(mats.terrain) &&
      m !== cloneMap.get(mats.rock) &&
      m !== cloneMap.get(mats.poolFloor),
  );
  lib.dispose = () => {
    all.forEach((m) => m.dispose());
  };
  return { lib, materials: all };
}

/* ──────────────────────────────────────────────────────────────────────── */
/* Cine-hour helper                                                        */
/* ──────────────────────────────────────────────────────────────────────── */

function cineHour(time: number) {
  const idx = chapterIndexAt(time);
  const ch = CHAPTERS[idx];
  const next = CHAPTERS[Math.min(CHAPTERS.length - 1, idx + 1)];
  const local = THREE.MathUtils.clamp(
    (time - ch.start) / Math.max(1, ch.end - ch.start),
    0,
    1,
  );
  const endHour =
    idx === CHAPTERS.length - 1 ? ch.sunTime + 0.65 : next.sunTime;
  const eased = local * local * (3 - 2 * local);
  return THREE.MathUtils.lerp(ch.sunTime, endHour, eased);
}

/* ──────────────────────────────────────────────────────────────────────── */
/* Main entry                                                              */
/* ──────────────────────────────────────────────────────────────────────── */

export function createExperience(
  container: HTMLElement,
  initial: ExperienceParams,
  callbacks: ExperienceCallbacks,
): ExperienceHandle {
  const params: ExperienceParams = { ...initial };
  let disposed = false;
  let time = 0;
  let playing = initial.playing;
  let ended = false;
  let explode = 0;
  let currentChapter = -1;
  let raf = 0;
  let last = performance.now();
  let elapsed = 0;
  let reportAccum = 0;
  let fps = 60;
  let fpsAccum = 0;
  let fpsFrames = 0;
  let lastReport: FrameReport | null = null;

  /* ── canvas & renderer ────────────────────────────────────────────── */

  const width = () => Math.max(320, container.clientWidth);
  const height = () => Math.max(320, container.clientHeight);

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(
    38,
    width() / height(),
    0.08,
    1600,
  );
  camera.position.set(46, 14, 72);

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
    stencil: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(width(), height());
  renderer.setClearColor(0xa9b7b2, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = params.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // Shadows MUST update continuously: the sun moves through the whole film
  // and the construction chapters animate clipping planes every frame.
  // A frozen shadow map goes stale against the moving light and reads as
  // dark/black patches that jump around — exactly the flicker we must avoid.
  renderer.shadowMap.autoUpdate = true;
  renderer.localClippingEnabled = true;
  renderer.domElement.className = "webgl-canvas";
  renderer.domElement.setAttribute(
    "aria-label",
    "Real-time three dimensional architectural film",
  );
  container.appendChild(renderer.domElement);

  /* ── build scene ──────────────────────────────────────────────────── */

  let mats: MaterialLibrary;
  let archMats: MaterialLibrary;
  let arch: ArchitectureSystem;
  let env: EnvironmentSystem;
  let rig: CameraRig;
  let post: PostPipeline;

  try {
    callbacks.onProgress("Formulating materials", 0.22);
    mats = createMaterials();
    const cloned = cloneLibrary(mats);
    archMats = cloned.lib;

    callbacks.onProgress("Raising the tectonic frame", 0.44);
    arch = createArchitecture(archMats);
    scene.add(arch.root);

    callbacks.onProgress("Flooding the tidal basin", 0.62);
    env = createEnvironment(renderer, scene, mats);

    rig = new CameraRig(camera, renderer.domElement);

    post = createPost(renderer, scene, camera);
    post.resize(width(), height(), renderer.getPixelRatio());
    post.setQuality(params.quality);
    if (params.quality === "fast") renderer.shadowMap.enabled = false;
  } catch (err) {
    console.error(err);
    callbacks.onError(
      err instanceof Error
        ? err.message
        : "The realtime renderer could not be initialised.",
    );
    renderer.dispose();
    renderer.domElement.remove();
    return {
      setParams: () => undefined,
      seek: () => undefined,
      dispose: () => undefined,
      report: () => null,
    };
  }

  /* ── clipping planes ──────────────────────────────────────────────── */

  const growthPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000);
  const sectionPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 1000);
  const clippables = [
    ...archMats.all.filter(
      (m) => m !== archMats.grass && m !== archMats.foliage,
    ),
    // locally built materials (soffit, sedum trays, figures, basin water…)
    // must respect the same planes or they float unclipped mid-air while
    // the construction/section chapters cut everything else away.
    ...arch.localClippables,
  ];
  clippables.forEach((m) => {
    m.clippingPlanes = [growthPlane, sectionPlane];
    m.clipShadows = true;
  });

  /* ── construction scan glow ───────────────────────────────────────── */

  const scanMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uOpacity: { value: 0 },
      uColor: { value: new THREE.Color(0xffca8e) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv;
      void main(){
        vec2 p = abs(vUv - 0.5) * 2.0;
        float edge = smoothstep(0.68, 0.985, max(p.x, p.y));
        float gridX = smoothstep(0.86, 1.0, abs(sin(vUv.x * 180.0))) * 0.16;
        float gridY = smoothstep(0.86, 1.0, abs(sin(vUv.y * 130.0))) * 0.16;
        float a = (0.035 + edge * 0.32 + gridX + gridY) * uOpacity;
        gl_FragColor = vec4(uColor, a);
      }`,
  });
  // sized just inside the roof plan (49.6 × 30.4) so the scan reads as a
  // survey line on the building, not a floating canopy over the whole site
  const scanPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 28),
    scanMat,
  );
  scanPlane.rotation.x = -Math.PI / 2;
  scanPlane.renderOrder = 4;
  scene.add(scanPlane);

  /* ── pier shadow ──────────────────────────────────────────────────── */

  const shadowMat = new THREE.MeshBasicMaterial({
    map: mats.glowSprite,
    color: 0x050b0b,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    colorWrite: true,
  });
  const underShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(84, 58),
    shadowMat,
  );
  underShadow.rotation.x = -Math.PI / 2;
  underShadow.position.set(0, 0.06, 1);
  scene.add(underShadow);

  /* ── resize ───────────────────────────────────────────────────────── */

  const resize = () => {
    const w = width();
    const h = height();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // delegate pixel-ratio + size entirely to the composer; it owns the
    // render-target and resizes the renderer through its internal path.
    post.resize(w, h, renderer.getPixelRatio());
  };
  const ro = new ResizeObserver(() => window.requestAnimationFrame(resize));
  ro.observe(container);

  /* ── webgl context loss ───────────────────────────────────────────── */

  const onContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onError(
      "WebGL context was lost. Reload the frame to resume the film.",
    );
  };
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);

  /* ── callout projection ───────────────────────────────────────────── */

  const projectCallouts = (): CalloutFrame[] => {
    const chapter = chapterAt(time).id;
    const result: CalloutFrame[] = [];
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    for (const hs of HOTSPOTS) {
      const visible =
        params.callouts &&
        hs.chapters.includes(chapter) &&
        params.cameraMode === "cinematic";
      const v = new THREE.Vector3(...hs.anchor);
      const toAnchor = v.clone().sub(camera.position);
      const ahead = toAnchor.dot(dir) > 0.5;
      const p = v.project(camera);
      const x = (p.x * 0.5 + 0.5) * 100;
      const y = (-p.y * 0.5 + 0.5) * 100;
      const onScreen = ahead && x > 3 && x < 97 && y > 4 && y < 94;
      result.push({
        id: hs.id,
        x,
        y,
        visible: visible && onScreen,
        side: hs.align,
      });
    }
    return result;
  };

  /* ── sun report & buildReport ─────────────────────────────────────── */

  let currentSun: SunReport = {
    elevation: 20,
    azimuth: 140,
    kelvin: 5500,
    intensity: 2,
    hour: 9,
  };
  let currentNight = 0;

  const buildReport = (): FrameReport => ({
    time,
    playing,
    ended,
    chapter: Math.max(0, chapterIndexAt(time)),
    mode: params.cameraMode,
    sun: currentSun,
    camera: {
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
      heading: rig.heading(),
    },
    fps,
    callouts: projectCallouts(),
    night: currentNight,
    quality: params.quality,
    sectionAxis: params.sectionAxis,
  });

  /* ── apply quality ────────────────────────────────────────────────── */

  const applyQuality = () => {
    const high = params.quality === "high";
    const fast = params.quality === "fast";
    // higher device-pixel caps = finer edges = less shimmer on thin members
    const cap = high ? 1.75 : fast ? 0.9 : 1.25;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    renderer.shadowMap.enabled = !fast;
    post.setQuality(params.quality);
    env.setQuality(params.quality);
    resize();
  };

  /* ── public handle ────────────────────────────────────────────────── */

  const handle: ExperienceHandle = {
    setParams: (patch) => {
      const prevMode = params.cameraMode;
      const prevQuality = params.quality;
      Object.assign(params, patch);
      if (patch.playing !== undefined) {
        playing = patch.playing;
        if (playing) ended = false;
      }
      if (patch.cameraMode && patch.cameraMode !== prevMode) {
        rig.setMode(patch.cameraMode, time);
      }
      if (patch.quality && patch.quality !== prevQuality) {
        applyQuality();
      }
      if (patch.exposure !== undefined) {
        renderer.toneMappingExposure = patch.exposure;
      }
    },
    seek: (target) => {
      time = THREE.MathUtils.clamp(target, 0, FILM_DURATION - 0.001);
      ended = false;
      if (rig.mode !== "cinematic") rig.setMode("cinematic", time);
      const s = sampleCamera(time);
      camera.position.copy(s.position);
      camera.fov = s.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(s.target);
      rig.initialized = false;
    },
    report: () => lastReport,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      rig.dispose();
      post.dispose();
      arch.dispose();
      archMats.dispose();
      env.dispose();
      mats.dispose();
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.isMesh && m.geometry) m.geometry.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };

  applyQuality();
  rig.setMode(params.cameraMode, time);

  if (DEBUG) {
    (
      window as unknown as {
        __setCam?: (p: number[], t: number[], fov?: number) => void;
      }
    ).__setCam = (p, t, fov = 38) => {
      params.cameraMode = "orbit";
      rig.controls.enabled = true;
      camera.position.set(p[0], p[1], p[2]);
      rig.controls.target.set(t[0], t[1], t[2]);
      camera.fov = fov;
      camera.updateProjectionMatrix();
      rig.controls.update();
    };
    (window as unknown as { __clipInfo?: () => unknown }).__clipInfo = () => {
      let total = 0;
      let missing = 0;
      const missingNames: string[] = [];
      arch.root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          total++;
          const m = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material;
          if (!m.clippingPlanes || m.clippingPlanes.length === 0) {
            missing++;
            if (missingNames.length < 8) missingNames.push(`${mesh.parent?.name || "?"}/${m.type}`);
          }
        }
      });
      return {
        localClipping: renderer.localClippingEnabled,
        clippableCount: clippables.length,
        samplePlanes: clippables[0]?.clippingPlanes?.length ?? -1,
        sectionConstant: sectionPlane.constant,
        growthConstant: growthPlane.constant,
        sectionAxis: params.sectionAxis,
        meshTotal: total,
        meshMissingPlanes: missing,
        missingNames,
        time,
      };
    };
  }

  /* ── render loop ──────────────────────────────────────────────────── */

  const cycle = (now: number) => {
    if (disposed) return;
    raf = requestAnimationFrame(cycle);

    const dtRaw = (now - last) / 1000;
    last = now;
    const dt = Math.min(0.05, Math.max(0.001, dtRaw));

    if (DEBUG) {
      (window as unknown as { __frames?: number }).__frames =
        ((window as unknown as { __frames?: number }).__frames ?? 0) + 1;
      (window as unknown as { __lastFrameMs?: number }).__lastFrameMs =
        dtRaw * 1000;
    }

    elapsed += dt;

    // fps rolling average
    fpsAccum += dtRaw;
    fpsFrames++;
    if (fpsAccum > 0.5) {
      fps = fpsFrames / fpsAccum;
      fpsAccum = 0;
      fpsFrames = 0;
    }

    // advance film time
    if (playing && !ended) {
      time += dt * params.speed;
      if (time >= FILM_DURATION) {
        time = FILM_DURATION;
        playing = false;
        ended = true;
        params.playing = false;
        callbacks.onEnded();
      }
    }

    // ── sun / atmosphere ──
    const hour = params.sunAuto ? cineHour(time) : params.sunTime;
    currentSun = env.update(elapsed, {
      hour,
      wind: params.wind,
      cloud: params.cloud,
      fog: params.fog,
    });
    currentNight = THREE.MathUtils.smoothstep(currentSun.elevation, -5, 8);

    // ── interior lights ──
    const interiorLevel = THREE.MathUtils.clamp(
      0.02 + THREE.MathUtils.smoothstep(hour, 16.8, 19.8) * 1.15,
      0,
      1.15,
    );
    arch.setInterior(interiorLevel);
    // exposure: gently lift at night so warm lights read, but keep shadows deep
    renderer.toneMappingExposure =
      params.exposure * (1.0 + currentNight * 0.18);

    // ── construction growth ──
    let level = 1000;
    let scan = 0;
    if (time >= 20 && time < 36) {
      const t = THREE.MathUtils.clamp((time - 20) / 16, 0, 1);
      const e = 1 - Math.pow(1 - t, 2.1);
      level = 9.0 + e * 5.4;
      scan = Math.sin(Math.PI * t) * 0.85;
    } else if (time >= 36 && time < 50) {
      const t = THREE.MathUtils.clamp((time - 36) / 14, 0, 1);
      const e = 1 - Math.pow(1 - t, 2.4);
      level = 14.4 + e * 8.6;
      scan = Math.sin(Math.PI * t) * 0.7;
    }
    growthPlane.constant = level;
    // the survey scan only reads while it is slicing the main body of the
    // building — once the clip plane rises past the roof it would float in
    // the sky as a huge translucent grid
    const scanInBuilding = 1 - THREE.MathUtils.smoothstep(level, 14.5, 16.5);
    scanPlane.position.y = Math.min(level, 15.5);
    scanMat.uniforms.uOpacity.value = scan * 0.3 * scanInBuilding;
    scanPlane.visible = scan * scanInBuilding > 0.015;
    arch.setEnvelope(THREE.MathUtils.smoothstep(time, 43, 55));

    // ── section cut ──
    let autoSection = 0;
    if (
      params.sectionAxis === "off" &&
      time > 56.5 &&
      time < 72
    ) {
      const e =
        THREE.MathUtils.smoothstep(time, 58, 62.5) *
        (1 - THREE.MathUtils.smoothstep(time, 68.5, 71.6));
      autoSection = e;
    }
    if (params.sectionAxis === "off" && autoSection > 0.002) {
      sectionPlane.normal.set(1, 0, 0);
      sectionPlane.constant = -THREE.MathUtils.lerp(30, -2.6, autoSection);
    } else if (params.sectionAxis === "off") {
      sectionPlane.constant = 1000;
    } else {
      const s = params.sectionPos;
      if (params.sectionAxis === "x") {
        sectionPlane.normal.set(1, 0, 0);
        sectionPlane.constant = -THREE.MathUtils.lerp(-30, 30, (s + 1) / 2);
      } else if (params.sectionAxis === "y") {
        sectionPlane.normal.set(0, 1, 0);
        sectionPlane.constant = -THREE.MathUtils.lerp(-1, 19, (s + 1) / 2);
      } else {
        sectionPlane.normal.set(0, 0, 1);
        sectionPlane.constant = -THREE.MathUtils.lerp(-20, 20, (s + 1) / 2);
      }
    }

    // ── exploded view ──
    const autoExplode =
      THREE.MathUtils.smoothstep(time, 59.5, 65) *
      (1 - THREE.MathUtils.smoothstep(time, 69.5, 72.5)) *
      0.16;
    explode = THREE.MathUtils.damp(
      explode,
      Math.min(1, params.explode + autoExplode),
      3.2,
      dt,
    );
    arch.setExplode(explode);
    shadowMat.opacity = 0.24 + currentNight * 0.1;

    // ── camera ──
    rig.update(dt, elapsed, time);
    camera.updateMatrixWorld();

    // ── render ──
    // Always go through the post composer — even for "fast" quality — because
    // alternating between composer.render() and renderer.render() flickers
    // the canvas back to the clear colour for one frame when the render target
    // sizes disagree.  For fast quality we just disable the expensive passes.
    post.render(dt);

    // ── bookkeeping ──
    const chapter = chapterIndexAt(time);
    if (chapter !== currentChapter) {
      currentChapter = chapter;
      callbacks.onChapter(chapter);
    }

    reportAccum += dt;
    if (reportAccum > 0.11) {
      reportAccum = 0;
      lastReport = buildReport();
      callbacks.onReport(lastReport);
    }
  };

  /* ── warm-up: draw a few hidden frames before showing the canvas ──── */

  let warmFrames = 0;

  // Draw one hidden warm-up frame so every shader is compiled and the
  // shadow atlas is built before the canvas is revealed.
  renderer.render(scene, camera);

  raf = requestAnimationFrame((t) => {
    last = t;
    cycle(t);

    const waitForFrames = () => {
      if (disposed) return;
      warmFrames++;
      if (warmFrames >= 4) {
        callbacks.onReady();
      } else {
        raf = requestAnimationFrame(waitForFrames);
      }
    };
    raf = requestAnimationFrame(waitForFrames);
  });

  lastReport = buildReport();
  callbacks.onReport(lastReport);
  return handle;
}
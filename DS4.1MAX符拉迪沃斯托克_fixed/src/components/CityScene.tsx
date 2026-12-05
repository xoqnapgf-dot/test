import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildDiorama } from "../three/diorama";
import { EXTRA_LANDMARKS, TOUR, type NightMode } from "../data/tour";

type SceneProps = {
  stopIndex: number;
  playing: boolean;
  speed: number;
  mode: NightMode;
  labels: boolean;
  resetTick: number;
  onAdvance: () => void;
  onProgress: (value: number) => void;
  onInteract: () => void;
  onReady: (stats: { buildings: number; trees: number }) => void;
  onUnsupported: () => void;
  onSelectStop: (index: number) => void;
  onOpenArchive: () => void;
};

type Engine = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  target: THREE.Vector3;
  offset: THREE.Vector3;
  desiredTarget: THREE.Vector3;
  desiredOffset: THREE.Vector3;
  keyOffset: THREE.Vector3;
  stop: number;
  elapsed: number;
  playing: boolean;
  speed: number;
  manual: boolean;
  intro: number;
  zoom: number;
  night: number;
  nightTarget: number;
  dragging: boolean;
  lastX: number;
  lastY: number;
  pointers: Map<number, { x: number; y: number }>;
  pinch: number;
  lastProgress: number;
  lastProgressAt: number;
  sun: THREE.DirectionalLight;
  fill: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  warm: THREE.PointLight;
};

const nightTarget = (mode: NightMode) => (mode === "day" ? 0 : mode === "dusk" ? 0.46 : 1);

const modeLight = (mode: NightMode) => {
  if (mode === "dusk") {
    return {
      sun: 2.05,
      sunColor: new THREE.Color(0xffb373),
      sunPos: new THREE.Vector3(25, 21, 12),
      hemi: 0.72,
      sky: new THREE.Color(0xe5c7b2),
      ground: new THREE.Color(0x7e6552),
      fill: 0.28,
      exposure: 1.08,
      warm: 0,
    };
  }
  if (mode === "night") {
    return {
      sun: 0.72,
      sunColor: new THREE.Color(0x9fbbe0),
      sunPos: new THREE.Vector3(-24, 30, -18),
      hemi: 0.3,
      sky: new THREE.Color(0x3e5478),
      ground: new THREE.Color(0x1d2a33),
      fill: 0.16,
      exposure: 1.2,
      warm: 16,
    };
  }
  return {
    sun: 3.15,
    sunColor: new THREE.Color(0xffefcf),
    sunPos: new THREE.Vector3(23, 34, 20),
    hemi: 0.78,
    sky: new THREE.Color(0xdfeaf0),
    ground: new THREE.Color(0x9c8468),
    fill: 0.34,
    exposure: 1.0,
    warm: 0,
  };
};

export default function CityScene(props: SceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const extraRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const propsRef = useRef(props);
  propsRef.current = props;

  const engineRef = useRef<Engine | null>(null);
  const [epoch, setEpoch] = useState(0);
  const [lost, setLost] = useState(false);

  const stopRef = useRef(props.stopIndex);
  const playingRef = useRef(props.playing);
  const speedRef = useRef(props.speed);
  const modeRef = useRef(props.mode);
  const labelsRef = useRef(props.labels);

  useEffect(() => {
    stopRef.current = props.stopIndex;
    const engine = engineRef.current;
    if (!engine) return;
    const stop = TOUR[props.stopIndex];
    if (!stop) return;
    engine.stop = props.stopIndex;
    engine.elapsed = 0;
    engine.manual = false;
    engine.zoom = 1;
    engine.intro = 0;
    engine.desiredTarget.set(...stop.camera.target);
    engine.keyOffset
      .set(...stop.camera.position)
      .sub(new THREE.Vector3(...stop.camera.target));
    propsRef.current.onProgress(0);
  }, [props.stopIndex]);

  useEffect(() => {
    playingRef.current = props.playing;
    const engine = engineRef.current;
    if (!engine) return;
    engine.playing = props.playing;
    if (props.playing) {
      engine.manual = false;
      engine.elapsed = 0;
      const stop = TOUR[stopRef.current];
      if (stop) {
        engine.desiredTarget.set(...stop.camera.target);
        engine.keyOffset
          .set(...stop.camera.position)
          .sub(new THREE.Vector3(...stop.camera.target));
        engine.zoom = 1;
      }
    }
  }, [props.playing]);

  useEffect(() => {
    speedRef.current = props.speed;
    if (engineRef.current) engineRef.current.speed = props.speed;
  }, [props.speed]);

  useEffect(() => {
    modeRef.current = props.mode;
    if (engineRef.current) {
      engineRef.current.nightTarget = nightTarget(props.mode);
      engineRef.current.scene.environmentIntensity =
        props.mode === "night" ? 0.2 : props.mode === "dusk" ? 0.3 : 0.42;
    }
  }, [props.mode]);

  useEffect(() => {
    labelsRef.current = props.labels;
  }, [props.labels]);

  useEffect(() => {
    if (!props.resetTick) return;
    const engine = engineRef.current;
    if (!engine) return;
    const stop = TOUR[engine.stop] ?? TOUR[0];
    engine.manual = false;
    engine.zoom = 1;
    engine.keyOffset.set(...stop.camera.position).sub(new THREE.Vector3(...stop.camera.target));
    engine.desiredTarget.set(...stop.camera.target);
  }, [props.resetTick]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let raf = 0;
    let resizeObserver: ResizeObserver | null = null;
    let envTexture: THREE.Texture | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let onContextLost: ((event: Event) => void) | null = null;
    let onContextRestored: (() => void) | null = null;
    let renderer: THREE.WebGLRenderer;

    const stop = TOUR[propsRef.current.stopIndex] ?? TOUR[0];
    const initialTarget = new THREE.Vector3(...stop.camera.target);
    const initialOffset = new THREE.Vector3(...stop.camera.position).sub(initialTarget);

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      propsRef.current.onUnsupported();
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "city-canvas";
    renderer.domElement.setAttribute("aria-label", "符拉迪沃斯托克微缩城市三维沙盘");
    host.appendChild(renderer.domElement);
    setLost(false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 400);
    camera.position.copy(initialTarget).add(initialOffset.clone().multiplyScalar(1.55));
    camera.lookAt(initialTarget);

    pmrem = new THREE.PMREMGenerator(renderer);
    envTexture = pmrem.fromScene(new RoomEnvironment(), 0.045).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.4;

    const hemi = new THREE.HemisphereLight(0xe1ebf1, 0xa89176, 1.0);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1d3, 2.6);
    sun.position.set(28, 39, 25);
    sun.target.position.set(-1, 0, 1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(window.innerWidth < 760 ? 1024 : 2048, window.innerWidth < 760 ? 1024 : 2048);
    sun.shadow.camera.left = -31;
    sun.shadow.camera.right = 31;
    sun.shadow.camera.top = 31;
    sun.shadow.camera.bottom = -31;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 120;
    sun.shadow.bias = -0.00035;
    sun.shadow.normalBias = 0.035;
    scene.add(sun, sun.target);
    const fill = new THREE.DirectionalLight(0xc9dbeb, 0.4);
    fill.position.set(-24, 17, -20);
    scene.add(fill);
    const warm = new THREE.PointLight(0xffb56f, 0, 34, 1.8);
    warm.position.set(-0.5, 8, 2);
    scene.add(warm);

    let diorama: ReturnType<typeof buildDiorama>;
    try {
      diorama = buildDiorama();
    } catch (error) {
      console.error("diorama build failed", error);
      propsRef.current.onUnsupported();
      renderer.dispose();
      renderer.domElement.remove();
      return;
    }
    scene.add(diorama.root);

    const engine: Engine = {
      renderer,
      scene,
      camera,
      target: initialTarget.clone(),
      offset: initialOffset.clone().multiplyScalar(1.55),
      desiredTarget: initialTarget.clone(),
      desiredOffset: initialOffset.clone(),
      keyOffset: initialOffset.clone(),
      stop: propsRef.current.stopIndex,
      elapsed: 0,
      playing: propsRef.current.playing,
      speed: propsRef.current.speed,
      manual: false,
      intro: 1,
      zoom: 1,
      night: nightTarget(propsRef.current.mode),
      nightTarget: nightTarget(propsRef.current.mode),
      dragging: false,
      lastX: 0,
      lastY: 0,
      pointers: new Map(),
      pinch: 0,
      lastProgress: -1,
      lastProgressAt: 0,
      sun,
      fill,
      hemi,
      warm,
    };
    engineRef.current = engine;

    const applySize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 40 : 34;
      camera.updateProjectionMatrix();
    };
    applySize();
    resizeObserver = new ResizeObserver(applySize);
    resizeObserver.observe(host);

    const rendererCanvas = renderer.domElement;
    onContextLost = (event: Event) => {
      event.preventDefault();
      if (cancelled) return;
      setLost(true);
      window.setTimeout(() => {
        if (!cancelled) setEpoch((value) => value + 1);
      }, 1200);
    };
    onContextRestored = () => {
      if (!cancelled) setLost(false);
    };
    rendererCanvas.addEventListener("webglcontextlost", onContextLost);
    rendererCanvas.addEventListener("webglcontextrestored", onContextRestored);

    const clock = new THREE.Clock();
    const camPos = new THREE.Vector3();
    const driftQ = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const tempSpherical = new THREE.Spherical();
    const projected = new THREE.Vector3();
    const markerVec = new THREE.Vector3();

    const zoomAtPointer = (deltaY: number) => {
      const target = engine.manual ? engine.offset : engine.desiredOffset;
      tempSpherical.setFromVector3(target);
      tempSpherical.radius = THREE.MathUtils.clamp(
        tempSpherical.radius * (1 + deltaY * 0.0011),
        7,
        90
      );
      target.setFromSpherical(tempSpherical);
      if (engine.manual) engine.offset.copy(target);
    };

    const orbit = (dx: number, dy: number) => {
      engine.manual = true;
      tempSpherical.setFromVector3(engine.offset);
      tempSpherical.theta -= dx * 0.0052;
      tempSpherical.phi = THREE.MathUtils.clamp(
        tempSpherical.phi - dy * 0.0042,
        0.16,
        1.42
      );
      engine.offset.setFromSpherical(tempSpherical);
      engine.desiredOffset.copy(engine.offset);
      engine.desiredTarget.copy(engine.target);
    };

    const onPointerDown = (event: PointerEvent) => {
      rendererCanvas.setPointerCapture?.(event.pointerId);
      engine.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (engine.pointers.size === 1) {
        engine.dragging = true;
        engine.lastX = event.clientX;
        engine.lastY = event.clientY;
      } else if (engine.pointers.size === 2) {
        const [a, b] = Array.from(engine.pointers.values());
        engine.pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
      host.classList.add("is-grabbing");
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!engine.pointers.has(event.pointerId)) return;
      engine.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (engine.pointers.size >= 2) {
        const [a, b] = Array.from(engine.pointers.values());
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (!engine.manual) propsRef.current.onInteract();
        engine.playing = false;
        engine.manual = true;
        if (engine.pinch > 0) {
          zoomAtPointer((engine.pinch - dist) * 1.35);
        }
        engine.pinch = dist;
        return;
      }
      if (!engine.dragging) return;
      const dx = event.clientX - engine.lastX;
      const dy = event.clientY - engine.lastY;
      if (Math.abs(dx) + Math.abs(dy) > 1.5) {
        orbit(dx, dy);
        if (!engine.manual || engine.playing) propsRef.current.onInteract();
        engine.playing = false;
      }
      engine.lastX = event.clientX;
      engine.lastY = event.clientY;
    };

    const endPointer = (event: PointerEvent) => {
      engine.pointers.delete(event.pointerId);
      if (engine.pointers.size === 0) {
        engine.dragging = false;
        host.classList.remove("is-grabbing");
      }
      engine.pinch = 0;
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      propsRef.current.onInteract();
      engine.manual = true;
      engine.playing = false;
      zoomAtPointer(event.deltaY);
    };

    const onDoubleClick = () => {
      const currentStop = TOUR[engine.stop] ?? TOUR[0];
      engine.manual = false;
      engine.zoom = 1;
      engine.keyOffset
        .set(...currentStop.camera.position)
        .sub(new THREE.Vector3(...currentStop.camera.target));
      engine.desiredTarget.set(...currentStop.camera.target);
    };

    rendererCanvas.addEventListener("pointerdown", onPointerDown);
    rendererCanvas.addEventListener("pointermove", onPointerMove);
    rendererCanvas.addEventListener("pointerup", endPointer);
    rendererCanvas.addEventListener("pointercancel", endPointer);
    rendererCanvas.addEventListener("wheel", onWheel, { passive: false });
    rendererCanvas.addEventListener("dblclick", onDoubleClick);
    rendererCanvas.addEventListener("contextmenu", (e) => e.preventDefault());

    let firstFrame = true;
    let readyTimer = 0;

    const animate = () => {
      if (cancelled) return;
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.06);
      const time = clock.elapsedTime;
      const p = propsRef.current;

      engine.playing = playingRef.current && !engine.manual;
      engine.speed = speedRef.current;
      engine.nightTarget = nightTarget(modeRef.current);
      engine.night += (engine.nightTarget - engine.night) * Math.min(1, dt * 2.2);

      const light = modeLight(modeRef.current);
      engine.sun.intensity += (light.sun - engine.sun.intensity) * Math.min(1, dt * 1.8);
      engine.sun.color.lerp(light.sunColor, Math.min(1, dt * 1.8));
      engine.sun.position.lerp(light.sunPos, Math.min(1, dt * 1.3));
      engine.hemi.intensity += (light.hemi - engine.hemi.intensity) * Math.min(1, dt * 1.8);
      engine.hemi.color.lerp(light.sky, Math.min(1, dt * 1.8));
      engine.hemi.groundColor.lerp(light.ground, Math.min(1, dt * 1.8));
      engine.fill.intensity += (light.fill - engine.fill.intensity) * Math.min(1, dt * 1.8);
      engine.warm.intensity += (light.warm - engine.warm.intensity) * Math.min(1, dt * 1.8);
      engine.renderer.toneMappingExposure +=
        (light.exposure - engine.renderer.toneMappingExposure) * Math.min(1, dt * 1.6);

      const currentStop = TOUR[engine.stop] ?? TOUR[0];
      if (engine.playing) {
        engine.elapsed += dt * engine.speed;
        if (engine.elapsed >= currentStop.duration) {
          engine.elapsed = 0;
          p.onAdvance();
        }
      }
      const progress = THREE.MathUtils.clamp(engine.elapsed / currentStop.duration, 0, 1);
      if (
        Math.abs(progress - engine.lastProgress) > 0.004 ||
        time - engine.lastProgressAt > 0.25
      ) {
        engine.lastProgress = progress;
        engine.lastProgressAt = time;
        p.onProgress(progress);
      }

      if (engine.intro > 0) {
        engine.intro = Math.max(0, engine.intro - dt / 3.1);
      }

      if (!engine.manual) {
        const aspect = camera.aspect;
        const fit =
          aspect < 1.3 ? Math.min(1.9, 1 + (1.3 - aspect) * 0.78) : 1;
        const angle =
          Math.sin(time * 0.115 + engine.stop * 0.9) * 0.055 +
          progress * 0.045;
        driftQ.setFromAxisAngle(up, angle);
        const introScale = 1 + Math.pow(engine.intro, 2) * 0.55;
        const wantedOffset = engine.keyOffset
          .clone()
          .multiplyScalar(fit * introScale)
          .applyQuaternion(driftQ);
        engine.desiredTarget.set(...currentStop.camera.target);
        if (aspect < 0.9) {
          engine.desiredTarget.y -= 1.15;
          engine.desiredTarget.z -= 0.5;
        }
        engine.desiredOffset.copy(wantedOffset);
        engine.target.lerp(engine.desiredTarget, 1 - Math.exp(-dt * 2.3));
        engine.offset.lerp(engine.desiredOffset, 1 - Math.exp(-dt * 2.0));
      }

      diorama.update(dt, time, engine.night);

      camPos.copy(engine.target).add(engine.offset);
      camera.position.lerp(camPos, 1 - Math.exp(-dt * 8));
      camera.lookAt(engine.target);

      // hotspots — projected each frame, written straight to DOM transforms
      const w = host.clientWidth;
      const h = host.clientHeight;
      TOUR.forEach((item, index) => {
        const el = markerRefs.current[index];
        if (!el) return;
        markerVec.set(...item.marker);
        projected.copy(markerVec).project(camera);
        const inView =
          projected.z < 1 &&
          projected.x > -1.06 &&
          projected.x < 1.06 &&
          projected.y > -1.05 &&
          projected.y < 1.05;
        const x = (projected.x * 0.5 + 0.5) * w;
        const y = (-projected.y * 0.5 + 0.5) * h;
        if (!inView) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
        } else {
          el.style.opacity = "1";
          el.style.pointerEvents = "auto";
          el.classList.toggle("is-under-header", y < 156);
          el.classList.toggle("is-edge", x < 74 || x > w - 74);
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        }
      });
      EXTRA_LANDMARKS.forEach((item, index) => {
        const el = extraRefs.current[index];
        if (!el) return;
        markerVec.set(...item.marker);
        projected.copy(markerVec).project(camera);
        const inView =
          projected.z < 1 &&
          projected.x > -1.05 &&
          projected.x < 1.05 &&
          projected.y > -1.04 &&
          projected.y < 1.04;
        const x = (projected.x * 0.5 + 0.5) * w;
        const y = (-projected.y * 0.5 + 0.5) * h;
        if (!inView) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
        } else {
          el.style.opacity = "1";
          el.style.pointerEvents = "auto";
          el.classList.toggle("is-under-header", y < 150);
          el.classList.toggle("is-edge", x < 58 || x > w - 58);
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      });

      renderer.render(scene, camera);

      if (firstFrame) {
        firstFrame = false;
        propsRef.current.onReady(diorama.stats);
      }
    };

    animate();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(readyTimer);
      resizeObserver?.disconnect();
      rendererCanvas.removeEventListener("webglcontextlost", onContextLost!);
      rendererCanvas.removeEventListener("webglcontextrestored", onContextRestored!);
      rendererCanvas.removeEventListener("pointerdown", onPointerDown);
      rendererCanvas.removeEventListener("pointermove", onPointerMove);
      rendererCanvas.removeEventListener("pointerup", endPointer);
      rendererCanvas.removeEventListener("pointercancel", endPointer);
      rendererCanvas.removeEventListener("wheel", onWheel);
      rendererCanvas.removeEventListener("dblclick", onDoubleClick);
      engineRef.current = null;
      diorama.dispose();
      scene.environment = null;
      envTexture?.dispose();
      pmrem?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [epoch]);

  return (
    <div
      ref={hostRef}
      className="scene-host"
      data-labels={props.labels ? "on" : "off"}
      data-mode={props.mode}
    >
      <div className="scene-atmosphere" aria-hidden="true" />
      <div className="hotspot-layer" aria-label="地标标记">
        {TOUR.map((stop, index) => (
          <button
            key={stop.id}
            ref={(el) => {
              markerRefs.current[index] = el;
            }}
            type="button"
            className={`hotspot ${index === props.stopIndex ? "is-active" : ""}`}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => props.onSelectStop(index)}
            aria-label={`前往 ${stop.name}`}
          >
            <span className="hotspot__pin">
              <span className="hotspot__dot" />
              <span className="hotspot__num">{stop.numeral}</span>
            </span>
            <span className="hotspot__label">
              <span className="hotspot__cn">{stop.name}</span>
              <span className="hotspot__ru">{stop.ru}</span>
            </span>
          </button>
        ))}
        {EXTRA_LANDMARKS.map((extra, index) => (
          <button
            key={extra.id}
            ref={(el) => {
              extraRefs.current[index] = el;
            }}
            type="button"
            className="hotspot hotspot--extra"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => props.onOpenArchive()}
            aria-label={`${extra.name}，打开地标档案`}
            title={extra.name}
          >
            <span className="hotspot__little" />
            <span className="hotspot__label">
              <span className="hotspot__cn">{extra.name}</span>
              <span className="hotspot__ru">{extra.ru}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="scene-hint" aria-hidden="true">
        <span className="scene-hint__icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M12 3v18M3 12h18" opacity=".25" />
            <circle cx="12" cy="12" r="8" />
            <path d="M12 8v8M8 12h8" />
          </svg>
        </span>
        拖动环视 · 滚轮缩放 · 双击归位
      </div>
      {lost && (
        <div className="scene-lost">
          <div className="scene-lost__card">
            <span className="scene-lost__eyebrow">沙盘维护中</span>
            <p>正在重新铺设灯光与地形，请稍候。</p>
            <button type="button" onClick={() => setEpoch((value) => value + 1)}>
              重新载入
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { createProduct } from "./model";
import { createStudio, studioScene } from "./studio";
import { cueEvents, audioState } from "./audio";
import { FILM_LENGTH, ramp } from "./timeline";

export type FilmHandle = {
  play: () => void;
  pause: () => void;
  seek: (t: number) => void;
  time: () => number;
};

type Props = {
  onReady: () => void;
  onTime: (t: number) => void;
  onState: (playing: boolean) => void;
  onEnd: () => void;
};

const GRADE = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uTime;
    varying vec2 vUv;
    float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
    float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.0,1.0); }
    void main(){
      vec2 uv=vUv;
      float ar=uResolution.x/uResolution.y;
      vec3 c=aces(texture2D(tDiffuse,uv).rgb*1.04);
      vec3 n=texture2D(tDiffuse,uv+vec2(0.0,1.0/uResolution.y)).rgb;
      vec3 s=texture2D(tDiffuse,uv-vec2(0.0,1.0/uResolution.y)).rgb;
      vec3 e=texture2D(tDiffuse,uv+vec2(1.0/uResolution.x,0.0)).rgb;
      vec3 w=texture2D(tDiffuse,uv-vec2(1.0/uResolution.x,0.0)).rgb;
      float edge=abs(lum(n)-lum(s))+abs(lum(e)-lum(w));
      float ink=smoothstep(.07,.34,edge);
      c=mix(c,c*vec3(.5,.59,.58),ink*.31);
      float l=lum(c);
      c=mix(vec3(l),c,1.08);
      c*=mix(vec3(.90,1.0,1.02),vec3(1.04,1.0,.91),smoothstep(.35,.92,l));
      float vign=1.0-smoothstep(.28,.92,length((uv-.5)*vec2(ar*.78,1.0)));
      c*=mix(.71,1.0,vign);
      c+=(hash(uv*uResolution+fract(uTime*8.0)*83.0)-.5)*.014;
      gl_FragColor=vec4(c,1.0);
    }
  `,
};

type PathKey = [number, number];
const ORBIT: PathKey[] = [
  [0, -0.36],
  [5.5, 0.05],
  [12.8, 0.57],
  [20.4, 1.2],
  [28.2, 2.82],
  [36.8, 3.72],
  [45.2, 4.72],
  [53, 5.48],
  [60, Math.PI * 2 - 0.36],
];
const DIST: PathKey[] = [
  [0, 13.4], [5.5, 11.8], [12.8, 8.9], [20.4, 7.5], [28.2, 10.8],
  [36.8, 8.3], [45.2, 10.9], [53, 8.9], [60, 13.2],
];
const ELEV: PathKey[] = [
  [0, 3.15], [5.5, 2.65], [12.8, 1.5], [20.4, 0.38], [28.2, -2.4],
  [36.8, -1.12], [45.2, 2.3], [53, 1.25], [60, 3.5],
];
const TARGET_Y: PathKey[] = [
  [0, 0.05], [5.5, 0.05], [12.8, 0.05], [20.4, 0], [28.2, -0.08],
  [36.8, 0], [45.2, 0.06], [53, 0.08], [60, 0.05],
];

function pathValue(keys: PathKey[], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[keys.length - 1][0]) return keys[keys.length - 1][1];
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const p = (t - a[0]) / (b[0] - a[0]);
  const prev = keys[Math.max(0, i - 1)];
  const next = keys[Math.min(keys.length - 1, i + 2)];
  const m0 = (b[1] - prev[1]) / (b[0] - prev[0]);
  const m1 = (next[1] - a[1]) / (next[0] - a[0]);
  const h = b[0] - a[0];
  const p2 = p * p;
  const p3 = p2 * p;
  return (2 * p3 - 3 * p2 + 1) * a[1] + (p3 - 2 * p2 + p) * h * m0 + (-2 * p3 + 3 * p2) * b[1] + (p3 - p2) * h * m1;
}

const Film = forwardRef<FilmHandle, Props>(function Film({ onReady, onTime, onState, onEnd }, ref) {
  const host = useRef<HTMLDivElement | null>(null);
  const time = useRef(0);
  const playing = useRef(false);
  const callbacks = useRef({ onReady, onTime, onState, onEnd });
  callbacks.current = { onReady, onTime, onState, onEnd };

  useImperativeHandle(ref, () => ({
    play() {
      if (time.current >= FILM_LENGTH) time.current = 0;
      playing.current = true;
      audioState(true);
      callbacks.current.onState(true);
    },
    pause() {
      playing.current = false;
      audioState(false);
      callbacks.current.onState(false);
    },
    seek(t: number) {
      const previous = time.current;
      time.current = THREE.MathUtils.clamp(t, 0, FILM_LENGTH);
      if (time.current < previous) cueEvents(previous, time.current);
      callbacks.current.onTime(time.current);
    },
    time: () => time.current,
  }), []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: false, stencil: false });
    } catch {
      callbacks.current.onReady();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = "film-canvas";
    el.appendChild(renderer.domElement);

    const scene = studioScene();
    const studio = createStudio(scene);
    const product = createProduct();
    product.root.position.y = 0.08;
    scene.add(product.root);

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const roomTarget = pmrem.fromScene(room, 0.04);
    scene.environment = roomTarget.texture;
    room.dispose();

    const camera = new THREE.PerspectiveCamera(39, 16 / 9, 0.1, 160);
    const sceneTarget = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      depthBuffer: true,
      stencilBuffer: false,
      samples: window.innerWidth < 760 ? 0 : 2,
    });
    const composer = new EffectComposer(renderer, sceneTarget);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.55, 0.9);
    composer.addPass(bloom);
    const grade = new ShaderPass(GRADE);
    composer.addPass(grade);
    composer.addPass(new OutputPass());

    let width = 1;
    let height = 1;
    const ratios = window.innerWidth < 760 ? [1.3, 1.1, 0.9, 0.75] : [1.65, 1.35, 1.1, 0.9];
    let ratioIndex = 0;
    const resize = () => {
      width = Math.max(1, el.clientWidth);
      height = Math.max(1, el.clientHeight);
      renderer.setPixelRatio(ratios[ratioIndex]);
      renderer.setSize(width, height, false);
      composer.setPixelRatio(ratios[ratioIndex]);
      composer.setSize(width, height);
      const portrait = width / height < 0.8;
      camera.aspect = width / height;
      camera.fov = portrait ? 63 : width / height < 1.15 ? 49 : 39;
      // Rotate the landscape product in-frame on a portrait phone, rather than shrinking it away.
      camera.up.set(portrait ? 1 : 0, portrait ? 0 : 1, 0);
      camera.updateProjectionMatrix();
      grade.uniforms.uResolution.value.set(width * ratios[ratioIndex], height * ratios[ratioIndex]);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(el);

    const pm = new THREE.Vector2();
    const pointer = (e: PointerEvent) => {
      pm.set((e.clientX / window.innerWidth - 0.5) * 2, (e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", pointer, { passive: true });

    let raf = 0;
    let previous = performance.now();
    let ambient = 0;
    let report = 0;
    let perfFrames = 0;
    let perfSpan = 0;
    const target = new THREE.Vector3();
    const viewDirection = new THREE.Vector3();
    const portraitUp = new THREE.Vector3();

    const renderFilm = (t: number) => {
      const angle = pathValue(ORBIT, t);
      const distance = pathValue(DIST, t);
      const elevation = pathValue(ELEV, t);
      const ty = pathValue(TARGET_Y, t);
      const portrait = width / height < 0.8;
      target.set(
        (portrait ? 0.72 : 0) + Math.sin(t * 0.09) * 0.1 + pm.x * 0.13,
        ty + pm.y * -0.08,
        Math.cos(t * 0.065) * 0.06,
      );

      camera.position.set(
        target.x + Math.sin(angle) * distance,
        target.y + elevation,
        target.z + Math.cos(angle) * distance,
      );
      if (portrait) {
        // Project the controller's long axis onto the camera plane. Fall back to world-up at profile views.
        viewDirection.copy(target).sub(camera.position).normalize();
        portraitUp.set(1, 0, 0).addScaledVector(viewDirection, -viewDirection.x);
        if (portraitUp.lengthSq() < 0.08) {
          portraitUp.set(0, 1, 0).addScaledVector(viewDirection, -viewDirection.y);
        }
        camera.up.copy(portraitUp.normalize());
      } else {
        camera.up.set(0, 1, 0);
      }
      camera.lookAt(target);
      camera.rotation.z += Math.sin(t * 0.08) * 0.004;

      const assembly = ramp(t, 5.5, 12.8);
      const finale = ramp(t, 53, 60);
      product.update(t, ambient);
      product.root.rotation.y = Math.sin(ambient * 0.14) * 0.018;
      product.root.rotation.x = Math.sin(ambient * 0.18 + 1) * 0.009;
      product.root.position.y = 0.08 + Math.sin(ambient * 0.58) * 0.045 + assembly * (1 - assembly) * 0.025;
      studio.update(t, ambient, target);
      grade.uniforms.uTime.value = ambient;
      bloom.strength = 0.27 + Math.max(0, Math.sin(ambient * 0.75)) * 0.035 + finale * 0.09;

      composer.render();
    };

    renderFilm(0);
    callbacks.current.onReady();
    raf = requestAnimationFrame(function frame(now) {
      raf = requestAnimationFrame(frame);
      const elapsed = Math.max(0, (now - previous) / 1000);
      const dt = Math.min(0.05, elapsed);
      previous = now;
      ambient += dt;
      if (playing.current) {
        const before = time.current;
        time.current = Math.min(FILM_LENGTH, time.current + elapsed);
        cueEvents(before, time.current);
        if (time.current >= FILM_LENGTH) {
          playing.current = false;
          audioState(false);
          callbacks.current.onState(false);
          callbacks.current.onEnd();
        }
      }

      renderFilm(time.current);
      perfFrames++;
      perfSpan += dt;
      if (perfSpan > 3) {
        const fps = perfFrames / perfSpan;
        if (fps < 34 && ratioIndex < ratios.length - 1) resizeDown();
        perfFrames = 0;
        perfSpan = 0;
      }
      if (now - report > 60) {
        callbacks.current.onTime(time.current);
        report = now;
      }
    });

    function resizeDown() {
      ratioIndex++;
      resize();
    }

    const onVisibility = () => {
      previous = performance.now();
      if (document.hidden && playing.current) {
        playing.current = false;
        audioState(false);
        callbacks.current.onState(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", onVisibility);
      resizeObserver.disconnect();
      composer.dispose();
      product.dispose();
      studio.dispose();
      roomTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="film-host" aria-label="LÁN ARC-01 60-second 3D product film" />;
});

export default Film;
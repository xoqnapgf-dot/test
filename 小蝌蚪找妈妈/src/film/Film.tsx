import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { PondWorld } from "./world";
import { DURATION } from "./script";
import { audioPlaying, audioSync, sfxBubble, sfxCroak, sfxPop, sfxSplash } from "./audio";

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

/* ------------------------------------------------------------------ */
/* 后期：色调映射 · 墨线 · 宣纸 · 墨晕转场 · 水下折射 · 湿镜头 · 辉光     */
/* ------------------------------------------------------------------ */
const POST_VS = `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const POST_FS = `
  precision highp float;
  uniform sampler2D tScene;
  uniform vec2 uRes;
  uniform float uTime, uAir, uWet, uReveal, uExposure;
  varying vec2 vUv;

  vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float vnoise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
  }
  float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*vnoise(p); p*=2.03; a*=0.5; } return v; }
  float lum(vec3 c){ return dot(c, vec3(0.299,0.587,0.114)); }
  vec3 grade(vec3 c){ return pow(aces(c*uExposure), vec3(1.0/2.2)); }

  void main(){
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;
    float under = 1.0 - uAir;

    // 水下折射晃动
    uv += under * 0.0018 * vec2(sin(uv.y*22.0 + uTime*1.3), cos(uv.x*17.0 + uTime*1.05));
    // 出水后镜头水滴
    if (uWet > 0.002) {
      float n = fbm(uv*vec2(5.0*aspect, 5.0) + vec2(0.0, uTime*0.35));
      float drops = smoothstep(0.62, 0.72, fbm(uv*vec2(9.0*aspect, 9.0) + 3.1));
      uv += ((n-0.5)*0.035 + drops*0.02) * uWet;
    }

    vec3 raw = texture2D(tScene, uv).rgb;
    vec3 c = grade(raw);

    // 墨线：亮度 Sobel
    vec2 px = 1.0 / uRes;
    float tl = lum(texture2D(tScene, uv + px*vec2(-1.0, 1.0)).rgb);
    float  t = lum(texture2D(tScene, uv + px*vec2( 0.0, 1.0)).rgb);
    float tr = lum(texture2D(tScene, uv + px*vec2( 1.0, 1.0)).rgb);
    float  l = lum(texture2D(tScene, uv + px*vec2(-1.0, 0.0)).rgb);
    float  r = lum(texture2D(tScene, uv + px*vec2( 1.0, 0.0)).rgb);
    float bl = lum(texture2D(tScene, uv + px*vec2(-1.0,-1.0)).rgb);
    float  b = lum(texture2D(tScene, uv + px*vec2( 0.0,-1.0)).rgb);
    float br = lum(texture2D(tScene, uv + px*vec2( 1.0,-1.0)).rgb);
    float gx = -tl - 2.0*l - bl + tr + 2.0*r + br;
    float gy = -tl - 2.0*t - tr + bl + 2.0*b + br;
    float edge = smoothstep(0.1, 0.42, sqrt(gx*gx + gy*gy) / (lum(raw) + 0.25));
    c = mix(c, c * vec3(0.3, 0.36, 0.36), edge * 0.5);

    // 柔光辉光
    vec3 glow = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.785398;
      vec2 o = vec2(cos(a), sin(a));
      glow += max(grade(texture2D(tScene, uv + o*px*7.0).rgb) - 0.72, 0.0);
      glow += max(grade(texture2D(tScene, uv + o*px*16.0).rgb) - 0.72, 0.0) * 0.6;
    }
    c += glow * 0.09;

    // 调色：暖高光 / 青绿阴影 / 轻度增饱和
    float L = lum(c);
    c = mix(vec3(L), c, 1.1);
    c = mix(c, c*vec3(0.9, 1.02, 1.05), (1.0-L)*0.28);
    c = mix(c, c*vec3(1.05, 1.0, 0.9), L*0.22);

    // 宣纸肌理
    vec2 pp = vUv * uRes / 260.0;
    float paper = fbm(pp);
    float fiber = fbm(vUv * uRes / 14.0);
    c *= 0.94 + 0.09 * paper;
    c -= (fiber - 0.5) * 0.04;

    // 暗角 & 颗粒
    float vig = smoothstep(1.15, 0.35, length((vUv - 0.5) * vec2(aspect*0.75, 1.0)));
    c *= mix(0.74, 1.0, vig);
    c += (hash(vUv*uRes + fract(uTime*7.1)*97.0) - 0.5) * 0.028;

    // 墨晕转场：宣纸 ↔ 画面
    vec3 paperCol = vec3(0.953, 0.93, 0.87) * (0.95 + 0.07*paper) - (fiber-0.5)*0.035;
    float d = length((vUv - vec2(0.5, 0.52)) * vec2(aspect, 1.0)) / max(aspect, 1.0);
    float field = 1.0 - d*1.5 + (fbm(vUv*vec2(3.0*aspect,3.0) + 1.7) - 0.5)*0.9 + (fbm(vUv*14.0) - 0.5)*0.18;
    float th = mix(1.25, -1.1, uReveal);
    float mask = smoothstep(th - 0.04, th + 0.04, field);
    float bleed = smoothstep(th - 0.02, th + 0.16, field) * (1.0 - smoothstep(th + 0.16, th + 0.4, field));
    vec3 outC = mix(paperCol, c, mask);
    outC = mix(outC, vec3(0.12, 0.2, 0.2), bleed * 0.55 * (1.0 - mask*0.6) * step(0.001, uReveal) * step(uReveal, 0.999));

    gl_FragColor = vec4(outC, 1.0);
  }
`;

const EVENTS: { t: number; f: () => void }[] = [
  { t: 8.7, f: sfxPop },
  { t: 13.9, f: () => sfxBubble(1.2) },
  { t: 18.0, f: () => sfxBubble(1.1) },
  { t: 22.0, f: () => sfxBubble(0.8) },
  { t: 29.6, f: () => sfxBubble(1.3) },
  { t: 33.2, f: () => sfxBubble(0.7) },
  { t: 45.9, f: () => sfxCroak(1, 0.08) },
  { t: 50.05, f: () => sfxCroak(1, 0.12) },
  { t: 50.45, f: () => sfxCroak(0.96, 0.1) },
  ...Array.from({ length: 7 }, (_, i) => ({ t: 53.9 + i * 0.36, f: () => sfxBubble(0.6 + i * 0.05) })),
  { t: 57.5, f: () => sfxCroak(1, 0.12) },
  { t: 57.9, f: () => sfxCroak(1.45, 0.07) },
  { t: 58.2, f: () => sfxCroak(1.55, 0.07) },
  { t: 58.6, f: () => sfxCroak(1.4, 0.07) },
  { t: 59.0, f: () => sfxCroak(1, 0.12) },
];

const Film = forwardRef<FilmHandle, Props>(function Film({ onReady, onTime, onState, onEnd }, ref) {
  const host = useRef<HTMLDivElement | null>(null);
  const time = useRef(0);
  const playing = useRef(false);
  const cb = useRef({ onReady, onTime, onState, onEnd });
  cb.current = { onReady, onTime, onState, onEnd };

  useImperativeHandle(
    ref,
    () => ({
      play() {
        if (time.current >= DURATION - 0.01) time.current = 0;
        playing.current = true;
        audioPlaying(true);
        cb.current.onState(true);
      },
      pause() {
        playing.current = false;
        audioPlaying(false);
        cb.current.onState(false);
      },
      seek(t: number) {
        time.current = THREE.MathUtils.clamp(t, 0, DURATION);
        cb.current.onTime(time.current);
      },
      time: () => time.current,
    }),
    [],
  );

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance", stencil: false });
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x2c6a64);
    renderer.domElement.className = "film-canvas";
    el.appendChild(renderer.domElement);

    const world = new PondWorld();

    const rt = new THREE.WebGLRenderTarget(2, 2, { samples: 4, type: THREE.HalfFloatType });
    const postU = {
      tScene: { value: rt.texture },
      uRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uAir: { value: 0 },
      uWet: { value: 0 },
      uReveal: { value: 0 },
      uExposure: { value: 0.92 },
    };
    const post = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ uniforms: postU, vertexShader: POST_VS, fragmentShader: POST_FS, depthTest: false, depthWrite: false }),
    );
    post.frustumCulled = false;
    const postScene = new THREE.Scene();
    postScene.add(post);
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const tiers = [Math.min(window.devicePixelRatio, 2), 1.5, 1.25, 1, 0.8].filter((v, i, a) => i === 0 || v < a[0]);
    let tier = 0;
    const resize = () => {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      const pr = tiers[tier];
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      rt.setSize(Math.floor(w * pr), Math.floor(h * pr));
      postU.uRes.value.set(Math.floor(w * pr), Math.floor(h * pr));
      world.resize(w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let raf = 0;
    let prev = performance.now();
    let amb = 0;
    let lastReport = 0;
    let perfAcc = 0;
    let perfN = 0;
    const splashT = world.cross;

    const render = (t: number) => {
      const info = world.update(t, amb);
      audioSync(t, info.air);
      postU.uTime.value = amb;
      postU.uAir.value = info.air;
      postU.uWet.value = info.wet;
      const reveal = THREE.MathUtils.smoothstep(t, 0.15, 2.8) * (1 - THREE.MathUtils.smoothstep(t, 58.3, 59.95));
      postU.uReveal.value = reveal;
      renderer.setRenderTarget(rt);
      renderer.render(world.scene, world.camera);
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCam);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      amb += dt;

      if (playing.current) {
        const t0 = time.current;
        const t1 = Math.min(DURATION, t0 + dt);
        time.current = t1;
        for (const e of EVENTS) if (t0 < e.t && t1 >= e.t) e.f();
        if (t0 < splashT && t1 >= splashT) sfxSplash();
        if (t1 >= DURATION) {
          playing.current = false;
          audioPlaying(false);
          cb.current.onState(false);
          cb.current.onEnd();
        }
      }

      const s = performance.now();
      render(time.current);
      const cost = performance.now() - s + dt * 1000 * 0;

      // 自适应画质：持续高帧耗时则降低像素比
      perfAcc += dt;
      perfN += 1;
      if (perfAcc > 2.5) {
        const fps = perfN / perfAcc;
        if (fps < 42 && tier < tiers.length - 1) {
          tier += 1;
          resize();
        }
        perfAcc = 0;
        perfN = 0;
      }
      void cost;

      if (now - lastReport > 50) {
        lastReport = now;
        cb.current.onTime(time.current);
      }
    };

    render(0);
    cb.current.onReady();
    raf = requestAnimationFrame(frame);

    const vis = () => {
      prev = performance.now();
      if (document.hidden && playing.current) {
        playing.current = false;
        audioPlaying(false);
        cb.current.onState(false);
      }
    };
    document.addEventListener("visibilitychange", vis);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", vis);
      ro.disconnect();
      world.dispose();
      rt.dispose();
      post.geometry.dispose();
      (post.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="film-host" aria-label="小蝌蚪找妈妈 · 实时三渲二动画" />;
});

export default Film;

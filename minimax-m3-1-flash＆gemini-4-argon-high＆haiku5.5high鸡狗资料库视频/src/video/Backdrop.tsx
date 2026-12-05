import { useEffect, useRef } from 'react';

/* ------------------------------------------------------------------ *
 * 全屏大气着色器：
 * 1. 体积光束（Volumetric God Rays）
 * 2. 雨夜雨丝与水面涟漪（MyGO 情绪母题 uRain）
 * 3. Voronoi 彩窗 / 碎镜晶格（Ave Mujica & 墨缇丝母题 uFacet）
 * 4. 双团声波谐振光带（uWave）
 * 5. 漂浮星尘 + 散景 + 档案横纹 + 胶片颗粒 + 暗角 + 闪白
 * ------------------------------------------------------------------ */

const VERT = `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform float uMood;      // 0 = MyGO 明亮澄澈, 1 = Ave Mujica 哥特绯金
uniform float uShafts;    // 光束强度
uniform float uMotes;     // 星尘强度
uniform float uBokeh;     // 散景强度
uniform float uFlash;     // 闪白 / 绯红冲击
uniform float uLines;     // 档案横纹
uniform float uScroll;    // 横纹滚动
uniform float uGrain;     // 胶片颗粒
uniform float uVig;       // 暗角
uniform float uZoom;      // 呼吸缩放
uniform float uRain;      // 雨丝与涟漪强度
uniform float uFacet;     // 碎镜 / 玫瑰窗晶格强度
uniform float uWave;      // 双团声波丝带强度

float hash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
vec2 hash22(vec2 p){
  float n = hash21(p);
  return vec2(n, hash21(p + n));
}
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++){ v += a * vnoise(p); p *= 2.03; a *= 0.5; }
  return v;
}

/* Voronoi 晶格：返回 vec2(最近距离, 次近距离与最近距离之差 = 晶格边缘) */
vec2 voronoi(vec2 x){
  vec2 n = floor(x);
  vec2 f = fract(x);
  float md1 = 8.0;
  float md2 = 8.0;
  for (int j = -1; j <= 1; j++){
    for (int i = -1; i <= 1; i++){
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
      o = 0.5 + 0.42 * sin(uTime * 0.28 + 6.2831 * o);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md1){
        md2 = md1;
        md1 = d;
      } else if (d < md2){
        md2 = d;
      }
    }
  }
  return vec2(sqrt(md1), sqrt(md2) - sqrt(md1));
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  float ar = uRes.x / max(uRes.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(ar, 1.0);
  vec2 q = p / max(uZoom, 0.2);

  float m = clamp(uMood, 0.0, 1.0);

  /* ---------- 底色渐变 ---------- */
  vec3 topC = mix(vec3(0.045, 0.095, 0.165), vec3(0.110, 0.018, 0.052), m);
  vec3 botC = mix(vec3(0.008, 0.018, 0.036), vec3(0.018, 0.006, 0.018), m);
  vec3 col = mix(botC, topC, pow(1.0 - uv.y, 0.85));

  /* ---------- 体积光束 ---------- */
  vec2 L = mix(vec2(-0.48, 0.72), vec2(0.52, 0.68), m);
  vec2 d = q - L;
  float dist = length(d);
  float ang = atan(d.y, d.x);
  float n = fbm(vec2(ang * 2.6, uTime * 0.048)) - 0.5;
  float rays = 0.0;
  rays += pow(max(0.0, 0.5 + 0.5 * sin(ang * 15.0 + n * 7.0)), 8.5);
  rays += 0.55 * pow(max(0.0, 0.5 + 0.5 * sin(ang * 29.0 - n * 5.0 + 1.7)), 13.0);
  rays += 0.38 * pow(max(0.0, 0.5 + 0.5 * sin(ang * 7.0 + n * 3.0 + 4.1)), 5.0);
  float falloff = exp(-dist * 1.12);
  vec3 shaftC = mix(vec3(0.467, 0.733, 0.867), vec3(0.86, 0.42, 0.52), m);
  col += shaftC * rays * falloff * uShafts * 0.78;
  col += mix(vec3(0.467, 0.733, 0.867), vec3(0.733, 0.60, 0.333), m) * exp(-dist * 3.9) * uShafts * 0.22;

  /* ---------- 雨丝与水面涟漪（MyGO 雨夜与星象） ---------- */
  if (uRain > 0.01){
    vec2 rp = q * vec2(18.0, 3.2);
    rp.x += rp.y * 0.22;
    rp.y += uTime * 4.2;
    vec2 rid = floor(rp);
    vec2 rf = fract(rp);
    float rnd = hash21(rid);
    float streak = smoothstep(0.09, 0.0, abs(rf.x - 0.5)) * smoothstep(0.0, 0.35, rf.y) * smoothstep(1.0, 0.55, rf.y);
    streak *= step(0.76, rnd);
    // 地面涟漪环
    float rip = 0.0;
    for (int i = 0; i < 3; i++){
      float fi = float(i);
      vec2 cPos = vec2(sin(fi * 2.3 + uTime * 0.35) * 0.55, -0.28 - fi * 0.07);
      float rDist = length((q - cPos) * vec2(1.0, 2.8));
      float wave = fract(uTime * 0.45 + fi * 0.33);
      float ring = smoothstep(0.035, 0.0, abs(rDist - wave * 0.38)) * (1.0 - wave);
      rip += ring;
    }
    col += vec3(0.52, 0.78, 0.96) * (streak * 0.28 + rip * 0.22) * uRain;
  }

  /* ---------- Voronoi 碎镜 / 玫瑰彩窗晶格（Ave Mujica & 墨缇丝） ---------- */
  if (uFacet > 0.01){
    vec2 vp = q * 4.4 + vec2(sin(uTime * 0.08) * 0.15, cos(uTime * 0.06) * 0.15);
    vec2 vr = voronoi(vp);
    float edge = smoothstep(0.065, 0.008, vr.y);
    float sheen = pow(max(0.0, 1.0 - vr.x), 3.0);
    vec3 edgeCol = mix(vec3(0.467, 0.60, 0.80), vec3(0.85, 0.68, 0.32), m);
    vec3 shardCol = mix(vec3(0.467, 0.60, 0.467), vec3(0.667, 0.267, 0.467), m);
    col += edgeCol * edge * 0.34 * uFacet;
    col += shardCol * sheen * 0.16 * uFacet;
  }

  /* ---------- 双团声波谐振光带 ---------- */
  if (uWave > 0.01){
    float w1 = q.y + 0.12 * sin(q.x * 3.8 + uTime * 1.15) + 0.05 * cos(q.x * 7.2 - uTime * 0.8);
    float w2 = q.y - 0.11 * sin(q.x * 3.4 - uTime * 1.05 + 1.2) + 0.04 * sin(q.x * 6.5 + uTime * 0.9);
    float b1 = exp(-abs(w1) * 18.0);
    float b2 = exp(-abs(w2) * 18.0);
    col += vec3(0.467, 0.733, 0.867) * b1 * 0.32 * uWave;
    col += vec3(0.75, 0.32, 0.52) * b2 * 0.32 * uWave;
  }

  /* ---------- 漂浮星尘 ---------- */
  float mote = 0.0;
  float sparkle = 0.0;
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float scale = 11.0 * pow(1.85, fi);
    float spd = 0.010 + fi * 0.008;
    vec2 uvs = q * scale + vec2(uTime * 0.012 * (1.0 + fi), -uTime * spd);
    vec2 cell = floor(uvs);
    vec2 rnd = hash22(cell);
    vec2 pos = vec2(0.18) + rnd * 0.64;
    float dd = length(fract(uvs) - pos);
    float sz = mix(0.055, 0.018, fi / 2.0);
    float m2 = smoothstep(sz, 0.0, dd);
    float tw = 0.45 + 0.55 * sin(uTime * (0.7 + rnd.x * 2.2) + rnd.y * 12.5);
    mote += m2 * tw * (0.5 - fi * 0.13);
    sparkle += m2 * pow(max(0.0, sin(uTime * (1.1 + rnd.y * 3.0) + rnd.x * 9.0)), 14.0) * 0.5;
  }
  vec3 moteC = mix(vec3(0.72, 0.88, 1.0), vec3(1.0, 0.74, 0.48), m);
  col += moteC * mote * uMotes * 0.58;
  col += vec3(1.0) * sparkle * uMotes * 0.20;

  /* ---------- 散景 ---------- */
  float bok = 0.0;
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    vec2 bp = vec2(hash21(vec2(fi, 3.0)) * 2.4 - 1.2, hash21(vec2(fi, 9.0)) * 1.6 - 0.8);
    bp += vec2(sin(uTime * (0.06 + fi * 0.03) + fi), cos(uTime * (0.05 + fi * 0.025))) * 0.16;
    float br = mix(0.10, 0.26, fi / 2.0);
    float bd = length((q - bp) * vec2(1.0, 1.25));
    bok += smoothstep(br, br * 0.25, bd) * (0.16 - fi * 0.035);
  }
  vec3 bokC = mix(vec3(0.55, 0.78, 0.95), vec3(0.92, 0.45, 0.58), m);
  col += bokC * bok * uBokeh;

  /* ---------- 档案横纹（资料库的“纸张与代码”母题） ---------- */
  float band = smoothstep(0.62, 0.18, abs(p.y + 0.02));
  float ly = (p.y * 30.0) + uScroll * uTime * 0.55;
  float rule = smoothstep(0.055, 0.0, abs(fract(ly) - 0.5) - 0.44);
  float textish = step(0.55, hash21(vec2(floor(p.x * 26.0), floor(ly))));
  float line = rule * band * (0.35 + 0.65 * textish);
  col += mix(vec3(0.40, 0.62, 0.85), vec3(0.85, 0.62, 0.30), m) * line * uLines * 0.11;

  /* ---------- 颗粒 ---------- */
  float g = hash21(gl_FragCoord.xy + fract(uTime) * 431.0);
  col += (g - 0.5) * uGrain;

  /* ---------- 暗角 + 闪白 ---------- */
  float vig = 1.0 - uVig * smoothstep(0.34, 1.02, length(p * vec2(0.85, 1.0)) * 1.45);
  col *= vig;
  vec3 flashCol = mix(vec3(0.92, 0.97, 1.0), vec3(1.0, 0.88, 0.92), m);
  col = mix(col, flashCol, clamp(uFlash, 0.0, 1.0));

  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn('shader error', gl.getShaderInfoLog(sh));
    return null;
  }
  return sh;
}

export type BackdropState = {
  mood: number;
  shafts: number;
  motes: number;
  bokeh: number;
  flash: number;
  lines: number;
  scroll: number;
  grain: number;
  vig: number;
  zoom: number;
  rain: number;
  facet: number;
  wave: number;
};

export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = {
      res: gl.getUniformLocation(prog, 'uRes'),
      time: gl.getUniformLocation(prog, 'uTime'),
      mood: gl.getUniformLocation(prog, 'uMood'),
      shafts: gl.getUniformLocation(prog, 'uShafts'),
      motes: gl.getUniformLocation(prog, 'uMotes'),
      bokeh: gl.getUniformLocation(prog, 'uBokeh'),
      flash: gl.getUniformLocation(prog, 'uFlash'),
      lines: gl.getUniformLocation(prog, 'uLines'),
      scroll: gl.getUniformLocation(prog, 'uScroll'),
      grain: gl.getUniformLocation(prog, 'uGrain'),
      vig: gl.getUniformLocation(prog, 'uVig'),
      zoom: gl.getUniformLocation(prog, 'uZoom'),
      rain: gl.getUniformLocation(prog, 'uRain'),
      facet: gl.getUniformLocation(prog, 'uFacet'),
      wave: gl.getUniformLocation(prog, 'uWave'),
    };

    const state: BackdropState = {
      mood: 0.15,
      shafts: 0.75,
      motes: 0.65,
      bokeh: 0.55,
      flash: 0,
      lines: 0.2,
      scroll: 0.04,
      grain: 0.03,
      vig: 0.78,
      zoom: 1.02,
      rain: 0.35,
      facet: 0.0,
      wave: 0.45,
    };

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      const maxW = 1800;
      const cw = Math.min(window.innerWidth, maxW);
      const ch = Math.round((cw * window.innerHeight) / Math.max(window.innerWidth, 1));
      const nw = Math.max(2, Math.round(cw * dpr));
      const nh = Math.max(2, Math.round(ch * dpr));
      if (nw === w && nh === h) return;
      w = nw;
      h = nh;
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener('resize', resize);

    (window as unknown as { __backdrop?: { set: (p: Partial<BackdropState>) => void } }).__backdrop = {
      set(patch) {
        Object.assign(state, patch);
      },
    };

    const t0 = performance.now();
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const now = (performance.now() - t0) / 1000;
      gl.uniform2f(U.res, w, h);
      gl.uniform1f(U.time, now);
      gl.uniform1f(U.mood, state.mood);
      gl.uniform1f(U.shafts, state.shafts);
      gl.uniform1f(U.motes, state.motes);
      gl.uniform1f(U.bokeh, state.bokeh);
      gl.uniform1f(U.flash, state.flash);
      gl.uniform1f(U.lines, state.lines);
      gl.uniform1f(U.scroll, state.scroll);
      gl.uniform1f(U.grain, state.grain);
      gl.uniform1f(U.vig, state.vig);
      gl.uniform1f(U.zoom, state.zoom);
      gl.uniform1f(U.rain, state.rain);
      gl.uniform1f(U.facet, state.facet);
      gl.uniform1f(U.wave, state.wave);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      delete (window as unknown as { __backdrop?: unknown }).__backdrop;
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}

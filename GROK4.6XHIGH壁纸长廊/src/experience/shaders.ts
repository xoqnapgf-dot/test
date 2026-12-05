export const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/**
 * 公共部分。
 * 原则：底图保持稳定，不做整幅正弦扭曲。
 * 所有效果要么是叠加层（粒子/光），要么是由图像自身推导的遮罩驱动的局部位移
 * （水面只在水里起伏，热浪只在火焰上方，霓虹只闪在霓虹上）。
 */
const COMMON = /* glsl */ `
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uInteract;
uniform float uImageAspect;
uniform sampler2D uMap;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float hash11(float n) {
  return fract(sin(n * 78.233) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float sat(vec3 c) {
  float mx = max(c.r, max(c.g, c.b));
  float mn = min(c.r, min(c.g, c.b));
  return (mx - mn) / max(mx, 0.0001);
}
// 暖度：火光、霓虹暖色、灯笼都落在这里
float warmth(vec3 c) { return clamp((c.r - c.b) * 1.6, 0.0, 1.0); }

vec2 coverUV(vec2 uv) {
  float ia = max(uImageAspect, 0.1);
  float sa = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = uv;
  if (sa > ia) p.y = (uv.y - 0.5) * (ia / sa) + 0.5;
  else p.x = (uv.x - 0.5) * (sa / ia) + 0.5;
  return p;
}

// 底图取样坐标：静止。只有用户移动鼠标时才有轻微视差，是可解释的交互反馈。
vec2 frameUV(vec2 uv) {
  vec2 p = coverUV(uv);
  p = (p - 0.5) * 0.982 + 0.5;
  p += uMouse * 0.010 * uInteract;
  return clamp(p, 0.0015, 0.9985);
}
// 叠加层走更大的视差，形成前后景深度
vec2 layerUV(vec2 uv, float depth) {
  return uv + uMouse * 0.026 * depth * uInteract;
}
vec3 grab(vec2 p) { return texture2D(uMap, clamp(p, 0.0015, 0.9985)).rgb; }

vec3 finish(vec3 col, vec2 uv) {
  float vig = smoothstep(1.42, 0.26, length((uv - 0.5) * vec2(1.16, 1.0)));
  col *= mix(0.78, 1.0, vig);
  col += (hash(uv * uResolution + fract(uTime) * 60.0) - 0.5) * 0.022;
  return col;
}
`;

/* 潮金 —— 水面在水里起伏，闪点只长在图像自身的高光带上 */
const ocean = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime;

  float horizon = 0.53;
  float water = smoothstep(horizon + 0.04, horizon - 0.06, p.y);
  float near = clamp((horizon - p.y) / max(horizon, 0.001), 0.0, 1.0);

  float swell =
    sin(p.y * 30.0 - t * 0.85) * 0.5 +
    sin(p.y * 47.0 - t * 1.25 + p.x * 2.6) * 0.3;
  float chop = fbm(vec2(p.x * 7.0, p.y * 22.0 - t * 0.45)) - 0.5;
  vec2 disp = vec2(chop * 0.0038, swell * 0.0014) * water * (0.22 + near * 0.95);

  vec3 col = grab(p + disp);

  float specBand = smoothstep(0.42, 0.92, luma(col));
  float sparkle = pow(noise(vec2(p.x * 150.0, p.y * 380.0 - t * 1.9)), 16.0);
  sparkle += pow(noise(vec2(p.x * 90.0 + 31.0, p.y * 260.0 - t * 1.2)), 20.0) * 0.6;
  col += sparkle * specBand * water * vec3(1.0, 0.84, 0.48) * (1.5 + uInteract * 0.8);

  vec2 sl = layerUV(uv, 0.4);
  float haze = exp(-length((sl - vec2(0.62, 0.52)) * vec2(1.0, 1.7)) * 3.6);
  col += haze * vec3(1.0, 0.62, 0.28) * (0.045 + 0.02 * sin(t * 0.3));

  float foam = smoothstep(0.26, 0.0, p.y) * (noise(vec2(p.x * 24.0, p.y * 40.0 - t * 1.1)) - 0.45);
  col += max(foam, 0.0) * 0.08;

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

/* 花見 —— 底图不扭曲，只有树冠随风轻摆 + 花瓣飘落 */
const sakura = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime;

  float canopy = smoothstep(0.42, 0.95, p.y);
  float gust = 0.55 + 0.45 * sin(t * 0.22) * sin(t * 0.09 + 1.3);
  float sway = (fbm(vec2(p.x * 2.2, t * 0.14)) - 0.5) * 0.0045 * canopy * gust;
  vec3 col = grab(p + vec2(sway, sway * 0.25));

  for (int i = 0; i < 26; i++) {
    float fi = float(i);
    float seed = hash11(fi + 0.5);
    float depth = 0.35 + seed * 0.65;
    vec2 lp = layerUV(uv, depth);
    float fall = fract(hash11(fi * 1.7) + t * (0.018 + seed * 0.03));
    float x = hash11(fi * 3.1);
    vec2 pos = vec2(
      x + sin(t * (0.3 + seed * 0.5) + fi) * 0.045 * gust + fall * 0.06 * gust,
      1.06 - fall * 1.18
    );
    vec2 d = lp - pos;
    float a = t * (0.5 + seed) + fi;
    d = vec2(cos(a) * d.x - sin(a) * d.y, sin(a) * d.x + cos(a) * d.y);
    float flutter = 0.45 + 0.55 * abs(sin(t * (1.6 + seed * 2.0) + fi));
    d.x /= max(flutter, 0.18);
    float r = (0.0055 + seed * 0.005) * depth;
    float petal = smoothstep(r, r * 0.25, length(d * vec2(0.65, 1.25)));
    vec3 pc = mix(vec3(1.0, 0.82, 0.88), vec3(1.0, 0.68, 0.80), seed);
    col = mix(col, pc, petal * (0.35 + 0.5 * depth));
  }

  float bloomGlow = smoothstep(0.55, 0.95, luma(col)) * (0.5 + 0.5 * sin(t * 0.25));
  col += bloomGlow * vec3(0.05, 0.02, 0.035);

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

/* 霓虹雨 —— 闪烁只作用在图像里真正的霓虹像素上；水坑只在画面下缘 */
const cyberpunk = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime;

  float puddle = smoothstep(0.26, 0.0, p.y);
  float ripple = sin(p.y * 90.0 - t * 2.2) * 0.0012 + (fbm(vec2(p.x * 9.0, p.y * 30.0 - t * 0.5)) - 0.5) * 0.002;
  vec3 col = grab(p + vec2(ripple, 0.0) * puddle);

  float neon = smoothstep(0.3, 0.85, luma(col)) * smoothstep(0.18, 0.6, sat(col));
  float f1 = step(0.12, hash(vec2(floor(t * 9.0), 3.1)));
  float f2 = 0.82 + 0.18 * noise(vec2(t * 5.5, 7.0));
  col *= mix(1.0, mix(0.55, 1.12, f1) * f2, neon * 0.75);
  col += neon * vec3(0.05, 0.1, 0.14) * (0.5 + 0.5 * sin(t * 1.3));

  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float depth = 0.3 + fi * 0.35;
    vec2 rp = layerUV(uv, depth);
    vec2 st = rp * vec2(58.0 + fi * 26.0, 15.0 + fi * 7.0);
    st.x += st.y * 0.12;
    st.y -= t * (3.4 + fi * 1.6);
    vec2 cell = floor(st);
    vec2 f = fract(st);
    float on = step(0.52, hash(cell + fi * 13.0));
    float drop = smoothstep(0.045, 0.0, abs(f.x - 0.5)) * smoothstep(0.42, 0.0, f.y) * on;
    col += drop * vec3(0.62, 0.8, 1.0) * (0.14 - fi * 0.03) * (0.8 + 0.4 * uInteract);
  }

  float strikeSeed = hash(vec2(floor(t * 0.7), 11.0));
  float strike = step(0.93, strikeSeed) * pow(max(0.0, 1.0 - fract(t * 0.7) * 7.0), 2.0);
  col += strike * vec3(0.4, 0.55, 0.85) * 0.5;

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

/* 极光幕 —— 帘幕只生在天空区域，星点避开地面 */
const aurora = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime;
  vec3 col = grab(p);

  float dark = 1.0 - smoothstep(0.08, 0.42, luma(col));
  float sky = smoothstep(0.34, 0.62, p.y) * mix(0.35, 1.0, dark);

  vec2 ap = layerUV(uv, 0.25);
  float warp = fbm(vec2(ap.x * 2.4 + t * 0.045, ap.y * 1.1));
  float curtain = fbm(vec2(ap.x * 3.1 - t * 0.03 + warp * 1.3, ap.y * 1.6 + warp * 0.6));
  float strands = pow(smoothstep(0.42, 0.86, curtain), 1.35);
  float drape = strands * smoothstep(0.0, 0.5, 1.0 - abs(ap.y - 0.78) * 1.6);
  vec3 aCol = mix(vec3(0.22, 0.95, 0.6), vec3(0.5, 0.3, 1.0), noise(vec2(ap.x * 2.5, t * 0.06)));
  col += aCol * (strands * 0.16 + drape * 0.2) * sky * (0.85 + 0.35 * uInteract);

  // 冰湖倒影
  float lake = smoothstep(0.3, 0.06, p.y);
  col += aCol * strands * lake * 0.07;

  vec2 sp = layerUV(uv, 0.1);
  float grid = hash(floor(sp * uResolution / 2.4));
  float star = pow(grid, 90.0) * smoothstep(0.45, 0.75, p.y) * dark;
  col += star * (0.4 + 0.6 * sin(t * 2.4 + grid * 40.0)) * 1.2;

  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float seed = hash11(fi * 4.2);
    vec2 lp = layerUV(uv, 0.4 + seed * 0.6);
    float fall = fract(hash11(fi * 8.1) + t * (0.012 + seed * 0.02));
    vec2 pos = vec2(hash11(fi * 2.3) + sin(t * 0.3 + fi) * 0.02, 1.04 - fall * 1.15);
    col += smoothstep(0.0045 + seed * 0.003, 0.0, length(lp - pos)) * 0.45;
  }

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

/* 炉心 —— 火焰由暖色遮罩找出来：火上闪烁，火上方才有热浪，火星从火里升起 */
const hearth = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime;

  // 向下取样：若下方是火，则此处空气被加热
  vec3 below = grab(p - vec2(0.0, 0.10));
  float heatSrc = warmth(below) * smoothstep(0.2, 0.7, luma(below));
  float shimmer = (fbm(vec2(p.x * 16.0, p.y * 12.0 - t * 1.6)) - 0.5);
  vec2 disp = vec2(shimmer * 0.006, abs(shimmer) * 0.003) * heatSrc * (0.8 + 0.4 * uInteract);

  vec3 col = grab(p + disp);

  float fire = warmth(col) * smoothstep(0.25, 0.85, luma(col));
  float flicker = 0.80 + 0.20 * fbm(vec2(t * 4.5, 2.0)) + 0.08 * sin(t * 11.0);
  col *= mix(1.0, flicker, fire * 0.85);
  col += fire * vec3(1.0, 0.34, 0.07) * 0.10 * flicker;

  // 房间被火映亮的部分同步呼吸
  float spill = smoothstep(0.05, 0.4, luma(col)) * (1.0 - fire);
  col *= mix(1.0, 0.92 + 0.12 * flicker, spill * 0.5);

  for (int i = 0; i < 20; i++) {
    float fi = float(i);
    float seed = hash11(fi * 2.7);
    vec2 lp = layerUV(uv, 0.5 + seed * 0.5);
    float life = fract(hash11(fi * 6.1) + t * (0.08 + seed * 0.14));
    float x = 0.3 + hash11(fi) * 0.4 + sin(t * (0.8 + seed) + fi) * 0.035 * life;
    vec2 pos = vec2(x, 0.30 + life * 0.55);
    float r = (0.0035 + seed * 0.0035) * (1.0 - life * 0.5);
    float em = smoothstep(r, 0.0, length(lp - pos));
    col += em * (1.0 - life) * vec3(1.0, 0.45 + seed * 0.2, 0.12) * 1.5;
  }

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

/* 深空花 —— 极慢的气体漂移（星云本就在流动），星点闪烁，鼠标带深度视差 */
const nebula = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime * 0.35;

  float gas = smoothstep(0.06, 0.45, luma(grab(p)));
  vec2 w = vec2(
    fbm(p * 1.8 + vec2(t * 0.05, 0.0)),
    fbm(p * 1.8 + vec2(5.2, t * 0.04))
  ) - 0.5;
  vec3 col = grab(p + w * 0.014 * gas);

  float swirl = fbm(p * 2.6 + t * 0.03);
  col = mix(col, col * vec3(1.06, 0.96, 1.08), swirl * 0.14);
  col += gas * vec3(0.06, 0.02, 0.1) * (0.5 + 0.5 * sin(uTime * 0.18));

  vec2 sp = layerUV(uv, 0.12);
  float g = hash(floor(sp * uResolution / 1.8));
  col += pow(g, 70.0) * (0.55 + 0.45 * sin(uTime * 2.0 + g * 55.0)) * 1.1;

  vec2 dp = layerUV(uv, 0.75);
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float seed = hash11(fi * 1.9);
    vec2 pos = vec2(hash11(fi * 1.3), hash11(fi * 4.8));
    pos += vec2(sin(uTime * 0.05 + fi), cos(uTime * 0.04 + fi * 1.3)) * 0.03;
    col += smoothstep(0.004 + seed * 0.003, 0.0, length(dp - pos)) * vec3(0.8, 0.7, 1.0) * 0.6;
  }

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

/* 锦鲤镜 —— 涟漪只在水面（由暗部+下半幅推出），带折射与焦散 */
const koi = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime;

  vec3 probe = grab(p);
  float green = clamp((probe.g - probe.r) * 2.0, 0.0, 1.0);
  float water = clamp(smoothstep(0.86, 0.2, p.y) * (0.45 + 0.55 * (1.0 - green)), 0.0, 1.0);

  vec2 off = vec2(0.0);
  float crest = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 c = vec2(0.18 + hash11(fi * 2.1) * 0.64, 0.18 + hash11(fi * 5.5) * 0.42);
    float phase = fract(t * 0.085 + hash11(fi * 8.0));
    float rad = phase * 0.5;
    vec2 d = p - c;
    float dist = length(d);
    float ring = smoothstep(0.016, 0.0, abs(dist - rad)) * (1.0 - phase) * (1.0 - smoothstep(0.0, 0.5, dist));
    off += normalize(d + 0.0001) * ring * 0.009;
    crest += ring;
  }
  off += vec2(
    sin(p.y * 26.0 + t * 0.9),
    cos(p.x * 20.0 + t * 0.7)
  ) * 0.0022;

  vec3 col = grab(p + off * water);
  col += crest * water * vec3(0.8, 0.92, 1.0) * 0.1;

  float caust = pow(max(0.0, noise(p * 11.0 + t * 0.18) * noise(p * 15.0 - t * 0.14)), 2.2);
  col += caust * water * vec3(0.4, 0.68, 0.52) * 0.16 * (0.7 + 0.4 * uInteract);

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

/* 夜窗 —— 水珠折射背景并缓慢下滑，拖出痕迹；背景散景随雨脉动 */
const rain = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime;
  vec3 col = grab(p);

  // 玻璃上的薄雾
  float mist = fbm(uv * 4.5 + vec2(0.0, t * 0.02));
  col = mix(col, col * 0.92 + 0.03, mist * 0.25);

  float wet = 0.0;
  for (int i = 0; i < 22; i++) {
    float fi = float(i);
    float seed = hash11(fi * 1.9);
    float col0 = hash11(fi * 3.7);
    float slide = fi > 14.0 ? fract(hash11(fi * 5.1) + t * (0.03 + seed * 0.05)) : hash11(fi * 5.1);
    vec2 pos = vec2(col0 * 0.94 + 0.03, 1.0 - slide * 0.98);
    vec2 d = uv - pos;
    d.x *= 1.1;
    float r = 0.010 + seed * 0.026;
    float drop = smoothstep(r, r * 0.4, length(d));
    if (drop > 0.001) {
      vec2 refr = p - d * 2.6 * drop;
      vec3 s = grab(refr);
      col = mix(col, s * 1.15 + 0.03, drop);
      col += drop * vec3(0.55, 0.72, 0.95) * 0.1;
      wet += drop;
    }
    // 下滑拖痕
    float trailMask = smoothstep(0.0, 0.14, pos.y - uv.y) * smoothstep(0.14, 0.0, pos.y - uv.y + 0.0);
    float trail = smoothstep(r * 0.55, 0.0, abs(d.x)) * trailMask * step(14.0, fi);
    col = mix(col, grab(p + vec2(0.0, 0.006)) * 1.06, trail * 0.4);
  }

  float bokeh = smoothstep(0.4, 0.95, luma(col)) * smoothstep(0.1, 0.5, sat(col));
  col += bokeh * vec3(0.12, 0.16, 0.26) * (0.5 + 0.5 * sin(t * 0.9)) * 0.35;
  col *= 1.0 - wet * 0.03;

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

/* 神林 —— 光轴沿已有的亮区缓慢呼吸，尘埃在光里浮游 */
const forest = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime;

  float top = smoothstep(0.55, 1.0, p.y);
  float sway = (fbm(vec2(p.x * 2.6, t * 0.1)) - 0.5) * 0.003 * top;
  vec3 col = grab(p + vec2(sway, 0.0));

  vec2 sp = layerUV(uv, 0.2);
  vec2 sun = vec2(0.42, 0.92);
  vec2 dir = sp - sun;
  float dist = length(dir);
  float ang = atan(dir.y, dir.x);
  float shafts = pow(max(0.0, sin(ang * 11.0 + fbm(vec2(ang * 2.0, t * 0.05)) * 2.4)), 6.0);
  shafts *= exp(-dist * 1.5);
  float bright = smoothstep(0.12, 0.6, luma(col));
  col += shafts * bright * vec3(1.0, 0.93, 0.68) * (0.14 + 0.06 * sin(t * 0.22) + 0.1 * uInteract);

  for (int i = 0; i < 22; i++) {
    float fi = float(i);
    float seed = hash11(fi * 2.2);
    vec2 dp = layerUV(uv, 0.3 + seed * 0.7);
    vec2 pos = vec2(
      fract(hash11(fi * 3.1) + sin(t * 0.08 + fi) * 0.02),
      fract(hash11(fi * 7.1) + t * 0.008 + sin(t * 0.3 + fi) * 0.004)
    );
    float d = length(dp - pos);
    float mote = smoothstep(0.004 + seed * 0.002, 0.0, d);
    float lit = exp(-length(pos - sun) * 1.2);
    col += mote * (0.2 + lit) * vec3(1.0, 0.95, 0.78) * 0.5;
  }

  float fog = fbm(vec2(p.x * 2.0 + t * 0.02, p.y * 1.4));
  col = mix(col, col * vec3(0.94, 0.97, 0.92) + 0.03, fog * smoothstep(0.75, 0.1, p.y) * 0.18);

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

/* 白雪 —— 灯笼位置由暖色遮罩自动找出并呼吸，三层降雪带景深 */
const temple = COMMON + /* glsl */ `
void main() {
  vec2 uv = vUv;
  vec2 p = frameUV(uv);
  float t = uTime;
  vec3 col = grab(p);

  float lantern = warmth(col) * smoothstep(0.32, 0.9, luma(col));
  float breath = 0.82 + 0.18 * sin(t * 1.3 + p.x * 6.0) + 0.06 * noise(vec2(t * 3.0, p.x * 4.0));
  col += lantern * vec3(1.0, 0.58, 0.2) * 0.22 * breath;
  col *= mix(1.0, breath, lantern * 0.5);

  // 灯笼周围的光晕
  float halo = 0.0;
  for (int i = 0; i < 5; i++) {
    float o = (float(i) + 1.0) * 0.012;
    vec3 a = grab(p + vec2(o, 0.0));
    vec3 b = grab(p - vec2(o, 0.0));
    vec3 c = grab(p + vec2(0.0, o));
    vec3 d = grab(p - vec2(0.0, o));
    halo += (warmth(a) * luma(a) + warmth(b) * luma(b) + warmth(c) * luma(c) + warmth(d) * luma(d)) * 0.25;
  }
  col += (halo / 5.0) * vec3(1.0, 0.6, 0.26) * 0.28 * breath;

  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    float depth = 0.25 + fl * 0.38;
    vec2 lp = layerUV(uv, depth);
    for (int i = 0; i < 14; i++) {
      float fi = float(i) + fl * 23.0;
      float seed = hash11(fi * 1.4);
      float fall = fract(hash11(fi * 3.9) + t * (0.018 + fl * 0.014 + seed * 0.01));
      vec2 pos = vec2(
        hash11(fi * 5.3) + sin(t * (0.25 + fl * 0.15) + fi) * (0.016 + fl * 0.012),
        1.05 - fall * 1.18
      );
      float r = (0.0028 + fl * 0.0022 + seed * 0.0024);
      col += smoothstep(r, 0.0, length(lp - pos)) * (0.38 + fl * 0.14);
    }
  }

  float mist = fbm(vec2(uv.x * 2.2 + t * 0.02, uv.y * 1.6));
  col = mix(col, col + vec3(0.05, 0.08, 0.13), mist * smoothstep(0.1, 0.6, p.y) * 0.2);

  gl_FragColor = vec4(finish(col, uv), 1.0);
}
`;

const portal = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.05; a *= 0.5; }
  return v;
}
void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  float r = length(uv);
  float t = uTime * 0.05;
  float n = fbm(uv * 2.0 + t);
  vec3 col = mix(vec3(0.015, 0.02, 0.05), vec3(0.22, 0.14, 0.4), n);
  col = mix(col, vec3(0.55, 0.38, 0.18), pow(fbm(uv * 2.6 - t), 3.0) * 0.4);
  col += pow(hash(floor((vUv + t * 0.02) * 70.0)), 45.0) * 0.8;
  col *= smoothstep(1.02, 0.25, r);
  col += exp(-r * 3.2) * vec3(0.16, 0.12, 0.28);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const FRAG: Record<string, string> = {
  ocean,
  sakura,
  cyberpunk,
  aurora,
  hearth,
  nebula,
  koi,
  rain,
  forest,
  temple,
};

export const PORTAL_FRAG = portal;
export const PORTAL_VERT = VERT;

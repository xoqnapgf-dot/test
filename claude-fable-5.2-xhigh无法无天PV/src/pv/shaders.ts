/**
 * GLSL — 两遍渲染
 *   A. 场景：读距离场，画喷漆 / 等距线 / 隧道 / 旗 / 落款，再叠上 Canvas 2D 图层
 *   B. 后期：震屏、错版（RGB 分离）、横向撕裂、闪白、颗粒、暗角
 */
import { MARK } from "./glyphs";
import { SDF_PAD } from "./sdf";

const fl = (n: number) => n.toFixed(4);

export const VERT = `#version 300 es
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const SCENE_FRAG = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;
out vec4 outColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uLocal;
uniform float uBeatPh;
uniform int uScene;
uniform int uPal;
uniform vec3 uBg;
uniform sampler2D uSdf;
uniform sampler2D uLayer;
uniform vec4 uG[4];
uniform vec4 uRev;
uniform vec4 uAge;
uniform vec4 uMark;
uniform vec4 uP;
uniform vec3 uCut;
uniform vec3 uMouse;
uniform float uBurn;

const vec3 INK = vec3(0.043, 0.039, 0.035);
const vec3 BONE = vec3(0.925, 0.898, 0.835);
const vec3 RED = vec3(0.898, 0.102, 0.063);
const float PAD = ${fl(SDF_PAD)};
const int GI[4] = int[4](0, 1, 0, 2);

const vec2 MK_O1 = vec2(${fl(MARK.o1[0])}, ${fl(MARK.o1[1])});
const vec2 MK_O2 = vec2(${fl(MARK.o2[0])}, ${fl(MARK.o2[1])});
const float MK_R1 = ${fl(MARK.r1)};
const float MK_R2 = ${fl(MARK.r2)};
const float MK_RM = ${fl((MARK.r1 + MARK.r2) / 2 + 8)};
const float MK_AT = ${fl(MARK.slit.at)};
const float MK_TILT = ${fl(MARK.slit.tilt)};
const float MK_HW = ${fl(MARK.slit.half)};
const float MK_LEN = ${fl(MARK.slit.len)};
const vec2 MK_GO = vec2(${fl(MARK.gx)}, ${fl(MARK.gy)});
const float MK_GS = ${fl(MARK.gs)};

float hash11(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453123); }
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float amp = 0.5;
  float sum = 0.0;
  for (int i = 0; i < 5; i++) {
    sum += amp * vnoise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    amp *= 0.5;
  }
  return sum;
}
vec2 rot(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}
float fill(float d, float px) { return smoothstep(px, -px, d); }

// ---- distance field lookups ------------------------------------------------
// e: em coordinates (0..1 box, y down). Outside the atlas cell the distance is extrapolated.
float glyphSd(int idx, vec2 e) {
  vec2 q = clamp(e, vec2(-PAD + 0.012), vec2(1.0 + PAD - 0.012));
  vec2 cuv = (q + PAD) / (1.0 + 2.0 * PAD);
  vec2 cell = vec2(float(idx - (idx / 2) * 2), float(idx / 2));
  // explicit LOD: no implicit derivatives, so this is safe inside loops and branches on every backend
  float d = textureLod(uSdf, (cell + cuv) * 0.5, 0.0).r;
  return d + length(e - q);
}
float glyphAt(int i, vec2 P) {
  vec4 g = uG[i];
  vec2 e = rot(P - g.xy, -g.w) / g.z + 0.5;
  return glyphSd(GI[i], e) * g.z;
}
float lockup(vec2 P) {
  float d = 1e5;
  for (int i = 0; i < 4; i++) d = min(d, glyphAt(i, P));
  return d;
}
void palette(int p, out vec3 bg, out vec3 ln, out vec3 fg) {
  if (p == 0) { bg = RED; ln = INK; fg = BONE; }
  else if (p == 1) { bg = INK; ln = RED; fg = BONE; }
  else { bg = BONE; ln = INK; fg = RED; }
}

// ---- 1 · 喷漆 SPRAY ---------------------------------------------------------
float sprayField(vec2 P) {
  float dm = 1e5;
  for (int i = 0; i < 4; i++) {
    float r = uRev[i];
    if (r <= 0.0) continue;
    vec4 g = uG[i];
    vec2 e = rot(P - g.xy, -g.w) / g.z + 0.5;
    float d = glyphSd(GI[i], e);
    // stencil bridges: thin diagonal ties cut through the strokes
    float tie = abs(fract((e.x * 0.8 + e.y) * 1.6 + 0.18) - 0.5) / 2.05;
    d = max(d, 0.0105 - tie);
    // the can sweeps left to right
    float front = e.x + 0.10 * sin(e.y * 7.0 + float(i)) + 0.08 * (vnoise(e * 5.0 + float(i) * 3.1) - 0.5);
    float edge = r * 1.75 - 0.3;
    float m = smoothstep(edge, edge - 0.12, front);
    dm = min(dm, d * g.z + (1.0 - m) * 0.25);
  }
  return dm;
}
float sprayedSd(vec2 P, out float age) {
  float dm = 1e5;
  age = 0.0;
  for (int i = 0; i < 4; i++) {
    if (uAge[i] <= 0.0) continue;
    float d = glyphAt(i, P);
    if (d < dm) { dm = d; age = uAge[i]; }
  }
  return dm;
}
float drips(vec2 P, float px) {
  float cw = 0.0125;
  float ci = floor(P.x / cw);
  float h = hash11(ci * 1.37 + 3.1);
  if (h < 0.68) return 0.0;
  float cx = (ci + 0.5) * cw;
  float maxLen = 0.03 + 0.24 * hash11(ci * 7.7 + 1.3) * hash11(ci * 2.9 + 0.4);
  // march upward on a lattice fixed in wall space (not relative to this pixel),
  // so every pixel of a column agrees on where the paint above it ends
  const int N = 14;
  float stp = maxLen / float(N);
  float yb = floor(P.y / stp) * stp;
  float foundY = 1e5;
  float age = 0.0;
  for (int k = 0; k <= N; k++) {
    float ys = yb - float(k) * stp;
    float a;
    float d = sprayedSd(vec2(cx, ys), a);
    if (d < -0.004) { foundY = ys; age = a; break; }
  }
  if (foundY > 1e4) return 0.0;
  float inY = foundY;
  float outY = foundY + stp;
  for (int k = 0; k < 5; k++) {
    float mid = 0.5 * (inY + outY);
    float a;
    float d = sprayedSd(vec2(cx, mid), a);
    if (d < -0.004) inY = mid; else outY = mid;
  }
  float len = maxLen * (1.0 - exp(-age * (0.45 + h * 0.8)));
  float tipDist = len - (P.y - inY);
  if (tipDist < 0.0) return 0.0;
  float wd = cw * (0.15 + 0.13 * h);
  float bulb = wd * (1.0 + 0.55 * smoothstep(0.03, 0.0, tipDist));
  float dx = abs(P.x - cx);
  float dd = tipDist < bulb ? length(vec2(dx, bulb - tipDist)) - bulb : dx - bulb;
  return smoothstep(px, -px, dd);
}
vec3 sceneSpray(vec2 P, float px) {
  float n = fbm(P * 2.6 + 4.0);
  float n2 = fbm(P * vec2(46.0, 11.0) + 9.0);
  vec3 wall = mix(vec3(0.085, 0.08, 0.075), vec3(0.215, 0.203, 0.188), n);
  wall *= 0.88 + 0.24 * n2;
  wall *= 0.9 + 0.2 * vnoise(vec2(P.x * 58.0, P.y * 1.7 + 3.0));
  wall *= 1.0 - 0.3 * smoothstep(0.0022, 0.0, abs(fract(P.y * 2.1 + 0.27) - 0.5) / 2.1);
  wall *= 1.0 - 0.35 * step(0.992, hash21(floor(P * uRes.y * 0.5)));
  float spot = smoothstep(1.15, 0.15, length(P * vec2(0.8, 1.25)));
  wall *= 0.42 + 0.78 * spot;

  float d = sprayField(P);
  float g1 = hash21(floor((P + 3.0) * uRes.y));
  float rough = (fbm(P * 80.0) - 0.5) * 0.0045;
  float solid = smoothstep(0.0022, -0.0012, d + rough);
  float mist = exp(-max(d, 0.0) * 80.0) * 0.4 * step(d, 0.07);
  float speck = step(1.0 - mist, g1);
  float paint = max(solid * (0.9 + 0.1 * step(0.07, g1)), speck);
  paint = max(paint, drips(P, px));
  vec3 pc = RED * (0.84 + 0.26 * n2);
  return mix(wall, pc, paint);
}

// ---- 2 · 等距线冲击波 ISO-CONTOUR SHOCKWAVE ---------------------------------
vec2 slice(vec2 P) {
  vec2 t = vec2(cos(uCut.x), sin(uCut.x));
  vec2 nn = vec2(-t.y, t.x);
  float side = (dot(P, nn) - uCut.y) > 0.0 ? 1.0 : -1.0;
  return P - t * side * uCut.z;
}
vec3 sceneContour(vec2 P, float px) {
  vec3 bg; vec3 ln; vec3 fg;
  palette(uPal, bg, ln, fg);
  vec2 Q = slice(P);
  float d = lockup(Q);
  vec3 col = bg;
  float dd = max(d, 0.0);
  float ph = dd * 44.0 - uLocal * 4.0;
  float band = abs(fract(ph) - 0.5);
  float wv = (dd - uBeatPh * 1.1) * 6.0;
  float wave = exp(-wv * wv) * (1.0 - uBeatPh * 0.7);
  float duty = clamp(0.25 * exp(-dd * 2.6) + 0.3 * wave, 0.02, 0.48);
  float fw = clamp(fwidth(ph), 0.0, 0.5);
  float line = smoothstep(duty + fw, duty - fw, band);
  col = mix(col, ln, line * step(0.0, d));
  float dsh = lockup(Q - vec2(0.011, 0.012));
  col = mix(col, ln, fill(dsh, px));
  col = mix(col, fg, fill(d, px));
  return col;
}

// ---- 3 · 回声隧道 ECHO TUNNEL ----------------------------------------------
vec3 sceneTunnel(vec2 P, float px) {
  vec3 col = INK;
  float ang = atan(P.y, P.x);
  float r = length(P);
  float ra = floor(ang / 6.2831853 * 96.0);
  float rh = hash11(ra);
  float dash = step(fract(r * 1.4 - uLocal * (1.2 + rh * 2.5) + rh * 7.0), 0.3);
  col += RED * 0.3 * step(0.78, rh) * smoothstep(0.12, 0.6, r) * dash;

  const int N = 10;
  float phi = uLocal * 1.5;
  float fl0 = floor(phi);
  float fr = phi - fl0;
  for (int k = 0; k < N; k++) {
    float f = (float(k) + fr) / float(N);
    float s = exp(mix(-2.4, 2.7, f));
    float a = (f - 0.47) * 1.1 + uP.x;
    vec2 q = rot(P, -a) / s;
    float d = lockup(q) * s;
    float lw = 0.0022 * s + 0.0012;
    float fade = smoothstep(0.0, 0.12, f) * (1.0 - smoothstep(0.82, 1.0, f));
    float id = mod(float(k) - fl0, 2.0);
    vec3 lc = id < 0.5 ? RED : BONE;
    col = mix(col, lc, smoothstep(px, -px, abs(d) - lw) * fade);
  }
  vec2 q0 = rot(P, -uP.x);
  float d0 = lockup(q0);
  col = mix(col, INK, fill(d0 - 0.014, px));
  col = mix(col, BONE, fill(d0, px));
  return col;
}

// ---- 4 · 旗 FLAG -----------------------------------------------------------
vec3 sceneFlag(vec2 P, float px) {
  float t = uLocal;
  float a1 = P.x * 5.2 - t * 3.4 + P.y * 1.6;
  float a2 = P.x * 9.5 - t * 5.0 - P.y * 3.2 + 1.7;
  float a3 = P.x * 2.1 - t * 2.0 + 0.6;
  float amp = 0.6 + 0.4 * smoothstep(-0.9, 0.9, P.x);
  vec2 Q = P + amp * vec2(0.010 * sin(a2) + 0.012 * sin(a3), 0.032 * sin(a1) + 0.014 * sin(a2));
  float shade = 0.62 * cos(a1) + 0.38 * cos(a2);
  float asp = uRes.x / uRes.y;
  float e = smoothstep(-px, px, Q.x / asp + Q.y);
  vec3 col = mix(RED, vec3(0.085, 0.08, 0.076), e);
  float d = lockup(Q);
  float dsh = lockup(Q - vec2(0.013, 0.015));
  col = mix(col, mix(INK, RED, e), fill(dsh, px));
  col = mix(col, BONE, fill(d, px));
  col *= 0.84 + 0.24 * shade * amp;
  col += 0.045 * max(shade, 0.0) * amp;
  col *= 0.97 + 0.03 * sin(Q.x * uRes.y * 0.9) * sin(Q.y * uRes.y * 0.9);
  return col;
}

// ---- 5 · 落款 MARK ---------------------------------------------------------
float markRing(vec2 m) {
  float d = max(length(m - MK_O1) - MK_R1, MK_R2 - length(m - MK_O2));
  vec2 pc = MK_O1 + MK_RM * vec2(cos(MK_AT), sin(MK_AT));
  vec2 dv = vec2(cos(MK_AT + MK_TILT), sin(MK_AT + MK_TILT));
  vec2 nv = vec2(-dv.y, dv.x);
  vec2 v = m - pc;
  float sl = max(abs(dot(v, nv)) - MK_HW, abs(dot(v, dv)) - MK_LEN);
  return max(d, -sl);
}
vec3 sceneEnd(vec2 P, float px) {
  vec2 mv = P - uMouse.xy;
  float md = length(mv);
  vec2 Q = P + (mv / (md + 0.0001)) * 0.04 * exp(-md * md * 26.0) * uMouse.z;
  vec3 col = INK + RED * 0.045 * exp(-dot(P, P) * 2.5);

  vec2 m = rot(Q - uMark.xy, -uMark.w) / uMark.z * 1000.0 + 500.0;
  float k = uMark.z / 1000.0;
  float dr = markRing(m) * k;
  float th = atan(m.y - MK_O1.y, m.x - MK_O1.x);
  float sweep = fract((th - MK_AT) / 6.2831853 + 1.0);
  float ringOn = step(sweep, uP.z * 1.001) * step(0.0005, uP.z);
  if (ringOn < 0.5) dr = 1e5; // (never mix() against a huge constant: float32 cancels the small term away)
  vec2 e = (m - MK_GO) / MK_GS;
  float dg = glyphSd(0, e) * MK_GS * k + (1.0 - uP.w) * 10.0;
  float dl = lockup(Q);
  float dAll = min(min(dg, dl), dr);

  // breathing contour lines + a shock ring on every beat while playing
  float dd = max(dAll, 0.0);
  float ph = dd * 52.0 - uTime * 0.55;
  float fw = clamp(fwidth(ph), 0.0, 0.5);
  float line = smoothstep(0.07 + fw, 0.07 - fw, abs(fract(ph) - 0.5));
  float wv = (dd - uBeatPh * 0.5) * 9.0;
  float wave = exp(-wv * wv) * (1.0 - uBeatPh) * uP.x;
  float mwv = (md - 0.12) * 14.0;
  float mring = exp(-mwv * mwv) * uMouse.z;
  float glow = 0.3 * exp(-dd * 3.0) + 0.45 * wave + 0.4 * mring;
  col = mix(col, RED, line * glow * step(0.0, dAll) * uP.y);

  col = mix(col, RED, fill(dr, px));
  col = mix(col, INK, fill(dg - 0.0117 * uMark.z, px));
  col = mix(col, BONE, fill(dg, px));
  col = mix(col, BONE, fill(dl, px));
  return col;
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 P = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float px = 1.0 / uRes.y;
  vec3 col = uBg;
  if (uScene == 1) col = sceneSpray(P, px);
  else if (uScene == 2) col = sceneContour(P, px);
  else if (uScene == 3) col = sceneTunnel(P, px);
  else if (uScene == 4) col = sceneFlag(P, px);
  else if (uScene == 5) col = sceneEnd(P, px);

  vec4 L = texture(uLayer, uv);
  col = L.rgb + col * (1.0 - L.a);

  // 烧纸转场：骨白的纸被烧穿，露出下面的画面
  if (uBurn >= 0.0 && uBurn < 1.0) {
    float n = fbm(P * 2.4 + 7.0) * 0.78 + fbm(P * 11.0 + 2.0) * 0.22;
    float th = uBurn * 1.05 - 0.05;
    float sheet = smoothstep(th, th + 0.01, n);
    float glow = smoothstep(th + 0.11, th, n);
    vec3 pc = mix(BONE, RED, glow);
    pc = mix(pc, INK, smoothstep(th + 0.03, th, n) * 0.9);
    col = mix(col, pc, sheet);
  }
  outColor = vec4(col, 1.0);
}`;

export const POST_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uTex;
uniform float uTime;
uniform vec2 uShake;
uniform float uRgb;
uniform float uGlitch;
uniform float uFlash;
uniform float uPunch;
uniform float uGrain;
uniform float uSeed;

const vec3 BONE = vec3(0.925, 0.898, 0.835);

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 c = vUv - 0.5;
  c *= 0.988 - 0.035 * uPunch;
  c *= 1.0 + 0.018 * dot(c, c);
  vec2 uv = c + 0.5 + uShake;

  if (uGlitch > 0.002) {
    float rows = mix(5.0, 26.0, hash21(vec2(uSeed, 1.7)));
    float row = floor(uv.y * rows);
    float h = hash21(vec2(row, uSeed));
    float on = step(1.0 - uGlitch * 0.55, h);
    uv.x += on * (hash21(vec2(row + 3.0, uSeed)) - 0.5) * 0.22 * uGlitch;
  }

  float amt = uRgb * 0.0055;
  vec2 dir = vec2(1.0, 0.0) + c * 1.6;
  vec3 col;
  col.r = texture(uTex, uv + dir * amt).r;
  col.g = texture(uTex, uv).g;
  col.b = texture(uTex, uv - dir * amt).b;

  col = mix(col, BONE, clamp(uFlash, 0.0, 1.0));

  float g = hash21(gl_FragCoord.xy + fract(uTime * 7.31) * 517.0);
  col += (g - 0.5) * uGrain;
  float v = smoothstep(0.98, 0.35, length(c * vec2(1.0, 1.15)));
  col *= 0.84 + 0.16 * v;
  outColor = vec4(col, 1.0);
}`;

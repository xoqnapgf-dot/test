// One shared shader program renders all 54 ability cells.
// Each sticker has its own uniforms (ability id, host face, links...).

export const stickerVert = /* glsl */ `
varying vec2 vUv;
varying vec3 vN;
varying vec3 vV;
varying vec3 vT;
varying vec3 vB;
void main(){
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  mat3 nm = mat3(modelMatrix);
  vN = normalize(nm * normal);
  vT = normalize(nm * vec3(1.0, 0.0, 0.0));
  vB = normalize(nm * vec3(0.0, 1.0, 0.0));
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const helpers = /* glsl */ `
#define PI 3.14159265
#define TAU 6.28318531
float AA;
float fillS(float d){ return 1.0 - smoothstep(-AA, AA, d); }
float lineS(float d, float w){ return 1.0 - smoothstep(w - AA, w + AA, d); }
float ringS(float d, float w){ return lineS(abs(d), w); }
float sdC(vec2 p, float r){ return length(p) - r; }
float sdB(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdRB(vec2 p, vec2 b, float r){ return sdB(p, b - vec2(r)) - r; }
float sdSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0); return length(pa - ba * h); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float h11(float n){ return fract(sin(n * 91.3458) * 47453.5453); }
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = h21(i), b = h21(i + vec2(1.0, 0.0)), c = h21(i + vec2(0.0, 1.0)), d = h21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float sdTri(vec2 p, vec2 p0, vec2 p1, vec2 p2){
  vec2 e0 = p1 - p0, e1 = p2 - p1, e2 = p0 - p2;
  vec2 v0 = p - p0, v1 = p - p1, v2 = p - p2;
  vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)),
                   vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))),
                   vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
float sdHeart(vec2 p){
  p.x = abs(p.x);
  if (p.y + p.x > 1.0) return sqrt(dot(p - vec2(0.25, 0.75), p - vec2(0.25, 0.75))) - sqrt(2.0) / 4.0;
  vec2 q = p - 0.5 * max(p.x + p.y, 0.0);
  return sqrt(min(dot(p - vec2(0.0, 1.0), p - vec2(0.0, 1.0)), dot(q, q))) * sign(p.x - p.y);
}
float sdStar4(vec2 p, float r){
  p = abs(p) / r;
  float k = pow(p.x + 1e-4, 0.55) + pow(p.y + 1e-4, 0.55);
  return (k - 1.0) * r * 0.32;
}
float sdGear(vec2 p, float r, float n, float ang){
  float a = atan(p.y, p.x) + ang;
  float teeth = smoothstep(-0.3, 0.3, cos(a * n));
  return length(p) - (r + 0.04 * teeth);
}
// A tiny procedural studio: one warm key, one cool rim, one soft top,
// plus a broad band of light where the six worlds sit. Evaluated on the
// reflection vector so the lacquer picks up believable highlights.
vec3 envLight(vec3 d){
  float top  = pow(max(dot(d, vec3(0.0, 1.0, 0.0)), 0.0), 3.0);
  float key  = pow(max(dot(d, normalize(vec3(0.45, 0.70, 0.55))), 0.0), 14.0);
  float fill = pow(max(dot(d, normalize(vec3(-0.30, 0.85, -0.25))), 0.0), 26.0);
  float rim  = pow(max(dot(d, normalize(vec3(-0.72, -0.18, -0.62))), 0.0), 7.0);
  vec3 c = vec3(0.085, 0.105, 0.175) * top;
  c += vec3(1.00, 0.94, 0.86) * key * 0.50;
  c += vec3(0.86, 0.92, 1.00) * fill * 0.26;
  c += vec3(0.24, 0.34, 0.56) * rim * 0.22;
  c += vec3(0.15, 0.13, 0.21) * exp(-pow(d.y * 3.4, 2.0)) * 0.5;
  return c;
}
float braceL(vec2 p){
  float d = sdSeg(p, vec2(0.09, 0.36), vec2(0.03, 0.32));
  d = min(d, sdSeg(p, vec2(0.03, 0.32), vec2(0.02, 0.08)));
  d = min(d, sdSeg(p, vec2(0.02, 0.08), vec2(-0.06, 0.0)));
  d = min(d, sdSeg(p, vec2(-0.06, 0.0), vec2(0.02, -0.08)));
  d = min(d, sdSeg(p, vec2(0.02, -0.08), vec2(0.03, -0.32)));
  d = min(d, sdSeg(p, vec2(0.03, -0.32), vec2(0.09, -0.36)));
  return d;
}
`;

// ---------------------------------------------------------------
// 54 ability glyphs. Each returns vec3(ink, accent, gold).
// ---------------------------------------------------------------
const claude = /* glsl */ `
vec3 ab0(vec2 p, float t){
  float cyc = mod(t * 0.45, 4.6);
  float m = 0.0, a = 0.0;
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float y = 0.30 - fi * 0.30;
    float len = (i == 2) ? 0.72 : 1.1;
    float pr = clamp(cyc - fi * 1.1, 0.0, 1.0);
    float xe = -0.55 + len * pr;
    float wav = 0.03 * sin(p.x * 15.0 + fi * 2.3);
    float d = abs(p.y - y - wav);
    float w = 0.018 + 0.010 * sin(p.x * 7.0 + fi * 4.0);
    float seg = smoothstep(-0.57, -0.55, p.x) * (1.0 - smoothstep(xe - 0.005, xe + 0.005, p.x));
    m = max(m, lineS(d, w) * seg * step(0.001, pr));
    float ty = y + 0.03 * sin(xe * 15.0 + fi * 2.3);
    float tip = (pr > 0.0 && pr < 1.0) ? 1.0 : 0.0;
    a = max(a, tip * fillS(length(p - vec2(xe, ty)) - 0.04));
  }
  float fade = 1.0 - smoothstep(4.0, 4.5, cyc);
  return vec3(m * fade, a, 0.0);
}
vec3 ab1(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 c = vec2(-0.52, 0.30);
  float ch = min(sdSeg(p, c + vec2(-0.06, 0.08), c + vec2(0.04, 0.0)), sdSeg(p, c + vec2(0.04, 0.0), c + vec2(-0.06, -0.08)));
  a = max(a, lineS(ch, 0.03));
  float cyc = mod(t * 0.6, 5.0);
  for (int i = 0; i < 4; i++){
    float fi = float(i);
    float y = 0.30 - fi * 0.21;
    float x0 = (i == 0) ? -0.38 : (-0.52 + ((i == 2) ? 0.12 : 0.0));
    float L = 0.40 + 0.45 * h11(fi + 3.0);
    float pr = clamp(cyc - fi, 0.0, 1.0);
    float xe = x0 + L * pr;
    float word = smoothstep(0.08, 0.14, fract((p.x - x0) * 4.0 + h11(fi)));
    float d = sdSeg(p, vec2(x0, y), vec2(max(xe, x0 + 0.001), y));
    m = max(m, lineS(d, 0.028) * step(0.001, pr) * mix(1.0, word, 0.85));
    if (cyc >= fi && cyc < fi + 1.0){
      float bl = step(0.5, fract(t * 1.6));
      a = max(a, fillS(sdB(p - vec2(xe + 0.05, y), vec2(0.025, 0.045))) * bl);
    }
  }
  float fade = 1.0 - smoothstep(4.5, 5.0, cyc);
  return vec3(m * fade, a, 0.0);
}
vec3 ab2(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float ph = fract(t * 0.12);
  float slide = smoothstep(0.0, 0.25, ph) - smoothstep(0.75, 1.0, ph);
  for (int i = 2; i >= 0; i--){
    float fi = float(i);
    vec2 o = vec2(-0.13, 0.13) * fi * (0.35 + 0.65 * slide) + vec2(0.05, -0.05);
    float d = sdRB(p - o, vec2(0.36, 0.28), 0.06);
    float inside = fillS(d);
    m *= (1.0 - inside);
    a *= (1.0 - inside);
    m = max(m, ringS(d, 0.018));
    if (i == 0){
      a = max(a, fillS(sdRB(p - o - vec2(0.0, 0.19), vec2(0.30, 0.035), 0.03)));
      m = max(m, fillS(sdC(p - o - vec2(-0.17, -0.04), 0.07 + 0.015 * sin(t * 2.0))));
      m = max(m, lineS(sdSeg(p - o, vec2(-0.02, 0.0), vec2(0.24, 0.0)), 0.02));
      m = max(m, lineS(sdSeg(p - o, vec2(-0.02, -0.12), vec2(0.16 + 0.06 * sin(t * 1.3), -0.12)), 0.02));
    }
  }
  return vec3(m, a, 0.0);
}
vec3 ab3(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float win = sdRB(p, vec2(0.6, 0.46), 0.07);
  m = max(m, ringS(win, 0.018));
  m = max(m, lineS(abs(p.y - 0.32), 0.012) * step(abs(p.x), 0.58));
  for (int i = 0; i < 3; i++) m = max(m, fillS(sdC(p - vec2(-0.5 + float(i) * 0.08, 0.39), 0.022)));
  float T = t * 0.35;
  float k = floor(T);
  float f = fract(T);
  vec2 P0 = vec2(h11(k) * 0.8 - 0.4, h11(k + 7.1) * 0.45 - 0.3);
  vec2 P1 = vec2(h11(k + 1.0) * 0.8 - 0.4, h11(k + 8.1) * 0.45 - 0.3);
  vec2 cp = mix(P0, P1, smoothstep(0.0, 0.6, f));
  m = max(m, ringS(sdRB(p - P1, vec2(0.08, 0.05), 0.02), 0.012) * 0.7);
  float rp = smoothstep(0.6, 1.0, f);
  a = max(a, ringS(sdC(p - P1, 0.03 + rp * 0.14), 0.012) * (1.0 - rp) * step(0.6, f));
  vec2 q = p - cp;
  a = max(a, fillS(sdTri(q, vec2(0.0, 0.0), vec2(0.0, -0.16), vec2(0.11, -0.11))));
  return vec3(m, a, 0.0);
}
vec3 ab4(vec2 p, float t){
  float m = 0.0;
  float br = 1.0 + 0.04 * sin(t * 1.1);
  vec2 q = rot(t * 0.07) * p;
  for (int i = 0; i < 11; i++){
    float fi = float(i);
    float ang = fi * TAU / 11.0 + 0.15 * (h11(fi) - 0.5);
    vec2 dir = vec2(cos(ang), sin(ang));
    float len = (0.40 + 0.18 * h11(fi + 2.0)) * br + 0.02 * sin(t * 1.7 + fi);
    float d = sdSeg(q, dir * 0.06, dir * len);
    float along = clamp(dot(q, dir) / len, 0.0, 1.0);
    m = max(m, lineS(d, mix(0.06, 0.028, along)));
  }
  return vec3(m, 0.0, 0.0);
}
vec3 ab5(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float r = length(p);
  m = max(m, ringS(r - 0.58, 0.016));
  float ang = atan(p.y, p.x);
  float fa = abs(fract(ang / TAU * 12.0) - 0.5);
  m = max(m, (1.0 - smoothstep(0.05, 0.09, fa)) * step(0.62, r) * step(r, 0.68));
  float st = mod(t, 8.0);
  float tilt = 0.22 * sin(st * 2.2) * exp(-st * 0.55);
  vec2 c = vec2(0.0, 0.12);
  vec2 q = rot(tilt) * (p - c);
  m = max(m, lineS(sdSeg(q, vec2(-0.34, 0.0), vec2(0.34, 0.0)), 0.02));
  m = max(m, lineS(sdSeg(p, c, vec2(0.0, -0.32)), 0.02));
  m = max(m, lineS(sdSeg(p, vec2(-0.14, -0.32), vec2(0.14, -0.32)), 0.02));
  for (int i = 0; i < 2; i++){
    float sx = (i == 0) ? -0.34 : 0.34;
    vec2 e = c + rot(-tilt) * vec2(sx, 0.0);
    vec2 pc = e + vec2(0.0, -0.16);
    a = max(a, lineS(sdSeg(p, e, pc + vec2(-0.08, 0.0)), 0.008));
    a = max(a, lineS(sdSeg(p, e, pc + vec2(0.08, 0.0)), 0.008));
    vec2 pp = p - pc;
    float bowl = ringS(length(pp) - 0.08, 0.014) * step(pp.y, 0.0);
    a = max(a, bowl);
    a = max(a, lineS(sdSeg(p, pc + vec2(-0.08, 0.0), pc + vec2(0.08, 0.0)), 0.012));
  }
  return vec3(m, a, 0.0);
}
vec3 ab6(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 q = p - vec2(0.0, 0.0);
  float L = sdB(q - vec2(-0.28, 0.0), vec2(0.27, 0.36));
  float R = sdB(q - vec2(0.28, 0.0), vec2(0.27, 0.36));
  m = max(m, ringS(L, 0.014));
  m = max(m, ringS(R, 0.014));
  float dl = abs(fract((q.y + 0.24) / 0.12 + 0.5) - 0.5) * 0.12;
  float lines = lineS(dl, 0.009) * step(abs(q.y), 0.27) * step(0.07, abs(q.x)) * step(abs(q.x), 0.48);
  m = max(m, lines * 0.55);
  m = max(m, lineS(abs(q.y + 0.40), 0.008) * step(abs(q.x), 0.54) * 0.7);
  m = max(m, lineS(abs(q.y + 0.44), 0.008) * step(abs(q.x), 0.5) * 0.5);
  float ph = fract(t * 0.18);
  float ang = smoothstep(0.1, 0.9, ph) * PI;
  float w = 0.54 * cos(ang);
  float lift = 0.03 * sin(ang);
  float fp = sdB(q - vec2(w * 0.5, lift * 0.5), vec2(abs(w) * 0.5 + 0.002, 0.36 + lift));
  float inside = fillS(fp);
  m *= (1.0 - inside * 0.85);
  a = max(a, ringS(fp, 0.014));
  return vec3(m, a, 0.0);
}
vec3 ab7(vec2 p, float t){
  float r = length(p);
  float u = atan(p.y, p.x) / TAU + 0.5;
  float s = 0.10;
  float k = floor(r / s - u + 0.5);
  float rr = s * (u + k);
  float d = abs(r - rr);
  float grow = mod(t * 0.08, 1.3);
  float lim = grow * 0.62;
  float vis = 1.0 - smoothstep(lim - 0.02, lim, rr);
  float fade = 1.0 - smoothstep(1.1, 1.3, grow);
  float m = lineS(d, 0.016) * vis * step(0.0, k) * fade * (1.0 - smoothstep(0.6, 0.66, r));
  float hr = min(lim, 0.6);
  float hu = fract(hr / s);
  float ha = (hu - 0.5) * TAU;
  vec2 hp = vec2(cos(ha), sin(ha)) * hr;
  float a = fillS(length(p - hp) - 0.04) * fade;
  return vec3(m, a, 0.0);
}
vec3 ab8(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float ph = fract(t * 0.16);
  float gap = 0.2 * (1.0 - smoothstep(0.05, 0.4, ph) + smoothstep(0.75, 0.98, ph));
  vec2 L = vec2(-0.02 - gap, 0.0), R = vec2(0.12 + gap, 0.0);
  m = max(m, ringS(sdRB(p - L - vec2(-0.13, 0.0), vec2(0.14, 0.16), 0.05), 0.018));
  m = max(m, lineS(sdSeg(p, L + vec2(0.01, 0.07), L + vec2(0.13, 0.07)), 0.022));
  m = max(m, lineS(sdSeg(p, L + vec2(0.01, -0.07), L + vec2(0.13, -0.07)), 0.022));
  m = max(m, lineS(sdSeg(p, L + vec2(-0.27, 0.0), vec2(-0.7, 0.0)), 0.018));
  m = max(m, ringS(sdRB(p - R - vec2(0.12, 0.0), vec2(0.13, 0.18), 0.05), 0.018));
  m = max(m, fillS(sdC(p - R - vec2(0.06, 0.07), 0.025)));
  m = max(m, fillS(sdC(p - R - vec2(0.06, -0.07), 0.025)));
  m = max(m, lineS(sdSeg(p, R + vec2(0.25, 0.0), vec2(0.7, 0.0)), 0.018));
  float on = smoothstep(0.38, 0.45, ph) * (1.0 - smoothstep(0.72, 0.78, ph));
  a = on * lineS(abs(p.y), 0.016) * step(0.4, abs(p.x)) * step(abs(p.x), 0.68) * (0.5 + 0.5 * sin(p.x * 30.0 - t * 8.0));
  a = max(a, on * fillS(sdC(p - vec2(0.11, 0.0), 0.05)));
  return vec3(m, a, 0.0);
}
`;

const gpt = /* glsl */ `
vec3 ab9(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 q = p - vec2(0.0, 0.06);
  float b = sdRB(q, vec2(0.52, 0.34), 0.2);
  float tail = sdTri(p, vec2(-0.30, -0.22), vec2(-0.42, -0.50), vec2(-0.08, -0.25));
  m = max(m, ringS(min(b, tail), 0.022));
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float j = max(0.0, sin(t * 4.0 - fi * 0.9));
    a = max(a, fillS(sdC(q - vec2(-0.2 + fi * 0.2, 0.08 * j * j), 0.055)));
  }
  return vec3(m, a, 0.0);
}
vec3 ab10(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float prog = mod(t * 0.7, 7.0);
  vec2 prev = vec2(0.0);
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    vec2 c = vec2(-0.5 + fi * 0.25, (mod(fi, 2.0) < 0.5 ? -0.18 : 0.2) + 0.05 * sin(fi * 2.1));
    if (i > 0){
      m = max(m, lineS(sdSeg(p, prev, c), 0.012));
      float ef = clamp(prog - fi, 0.0, 1.0);
      a = max(a, lineS(sdSeg(p, prev, mix(prev, c, ef)), 0.02) * step(0.001, ef));
    }
    float lit = smoothstep(fi + 0.9, fi + 1.0, prog);
    m = max(m, ringS(sdC(p - c, 0.075), 0.016));
    a = max(a, fillS(sdC(p - c, 0.05)) * lit);
    prev = c;
  }
  a *= 1.0 - smoothstep(6.4, 7.0, prog);
  return vec3(m, a, 0.0);
}
vec3 ab11(vec2 p, float t){
  float m = 0.0, a = 0.0;
  m = max(m, ringS(sdRB(p, vec2(0.56), 0.05), 0.016));
  float ph = fract(t * 0.1);
  float pr = smoothstep(0.05, 0.6, ph) * (1.0 - smoothstep(0.9, 1.0, ph));
  vec2 g = floor((p + 0.5) * 10.0);
  vec2 gc = (g + 0.5) / 10.0 - 0.5;
  float inside = step(abs(p.x), 0.5) * step(abs(p.y), 0.5);
  float sun = 1.0 - step(0.13, length(gc - vec2(0.2, 0.22)));
  float mount = step(gc.y, -0.1 + 0.25 * (1.0 - abs(gc.x + 0.12) * 2.2));
  float target = max(sun, mount);
  float nz = h21(g + floor(t * 5.0) * 1.37);
  float v = mix(nz, target, pr);
  vec2 fc = abs(fract((p + 0.5) * 10.0) - 0.5);
  float cell = step(max(fc.x, fc.y), 0.42);
  float on = step(0.55, v) * inside * cell;
  m = max(m, on * mix(0.55, 1.0, mount));
  a = max(a, on * sun * pr);
  return vec3(m, a, 0.0);
}
vec3 ab12(vec2 p, float t){
  float m = 0.0, a = 0.0;
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float x = -0.36 + fi * 0.18;
    float h = 0.06 + 0.26 * pow(abs(sin(t * 2.2 + fi * 1.3) * sin(t * 0.9 + fi * 0.7)), 0.8) * (1.0 - abs(fi - 2.0) * 0.18);
    float d = sdSeg(p, vec2(x, -h), vec2(x, h));
    if (i == 2) a = max(a, lineS(d, 0.065)); else m = max(m, lineS(d, 0.065));
  }
  return vec3(m, a, 0.0);
}
vec3 ab13(vec2 p, float t){
  float m = 0.0;
  vec2 q0 = rot(t * 0.12) * p;
  for (int i = 0; i < 6; i++){
    vec2 q = rot(float(i) * PI / 3.0) * q0;
    float d = sdRB(q - vec2(0.0, 0.2), vec2(0.12, 0.29), 0.12);
    m = max(m, ringS(d, 0.022));
  }
  float a = ringS(length(p) - 0.11 - 0.01 * sin(t * 1.5), 0.012);
  return vec3(m, a * 0.8, 0.0);
}
vec3 ab14(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float ef = 1.0 - smoothstep(0.48, 0.62, abs(p.x));
  m = max(m, (lineS(abs(p.y - 0.34), 0.014) + lineS(abs(p.y + 0.34), 0.014)) * ef);
  float xs = p.x + t * 0.12;
  float fw = 0.38;
  float n = floor(xs / fw);
  float fx = (fract(xs / fw) - 0.5) * fw;
  float hx = (fract(xs / 0.1) - 0.5) * 0.1;
  m = max(m, fillS(sdRB(vec2(hx, abs(p.y) - 0.28), vec2(0.022, 0.018), 0.008)) * ef);
  m = max(m, ringS(sdRB(vec2(fx, p.y), vec2(fw * 0.42, 0.2), 0.02), 0.012) * ef);
  float by = -0.12 + 0.22 * abs(sin(n * 0.55));
  float bx = -0.05 + 0.1 * sin(n * 0.8);
  a = max(a, fillS(sdC(vec2(fx - bx, p.y - by), 0.05)) * ef);
  return vec3(m, a, 0.0);
}
vec3 ab15(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float cyc = mod(t * 0.55, 7.0);
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    float y = 0.38 - fi * 0.15;
    float ind = (i == 0 || i == 5) ? 0.0 : ((i == 2 || i == 3) ? 0.24 : 0.12);
    float x0 = -0.38 + ind;
    float L = 0.22 + 0.4 * h11(fi * 3.3 + 1.0);
    float pr = clamp((cyc - fi * 0.8) * 1.5, 0.0, 1.0);
    m = max(m, lineS(sdSeg(p, vec2(x0, y), vec2(x0 + L * pr + 0.001, y)), 0.024) * step(0.001, pr));
    float added = (i >= 2 && i <= 3) ? 1.0 : 0.0;
    a = max(a, added * step(0.001, pr) * fillS(sdB(p - vec2(-0.54, y), vec2(0.03, 0.05))));
  }
  m = max(m, lineS(abs(p.x + 0.3), 0.006) * step(-0.25, p.y) * step(p.y, 0.25) * 0.6);
  float fade = 1.0 - smoothstep(6.3, 7.0, cyc);
  return vec3(m * fade, a * fade, 0.0);
}
vec3 ab16(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 lc = vec2(cos(t * 0.5), sin(t * 0.7)) * vec2(0.26, 0.2);
  float lr = 0.2;
  m = max(m, ringS(length(p - lc) - lr, 0.02));
  vec2 hd = normalize(vec2(1.0, -1.0));
  m = max(m, lineS(sdSeg(p, lc + hd * (lr + 0.02), lc + hd * (lr + 0.18)), 0.035));
  for (int i = 0; i < 10; i++){
    float fi = float(i);
    vec2 dp = vec2(h11(fi * 1.7) - 0.5, h11(fi * 2.9 + 4.0) - 0.5) * 1.05;
    float inL = 1.0 - smoothstep(lr - 0.03, lr, length(dp - lc));
    float dd = sdC(p - dp, 0.028 + 0.012 * inL);
    m = max(m, fillS(dd) * (1.0 - inL) * 0.75);
    a = max(a, fillS(dd) * inL);
    a = max(a, lineS(sdSeg(p, dp, lc), 0.006) * inL * 0.7);
  }
  return vec3(m, a, 0.0);
}
vec3 ab17(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float T = mod(t * 0.5, 4.0);
  for (int i = 0; i < 3; i++){
    vec2 c = (i == 0) ? vec2(-0.36, 0.26) : ((i == 1) ? vec2(0.30, 0.10) : vec2(-0.10, -0.32));
    float fi = float(i);
    float done = smoothstep(fi + 0.8, fi + 1.0, T);
    m = max(m, ringS(sdRB(p - c, vec2(0.11), 0.03), 0.016));
    vec2 q = p - c;
    float ck = min(sdSeg(q, vec2(-0.06, 0.0), vec2(-0.015, -0.05)), sdSeg(q, vec2(-0.015, -0.05), vec2(0.07, 0.06)));
    a = max(a, lineS(ck, 0.022) * done);
  }
  float k = clamp(floor(T), 0.0, 2.0);
  vec2 A = (k < 0.5) ? vec2(0.55, 0.5) : ((k < 1.5) ? vec2(-0.36, 0.26) : vec2(0.30, 0.10));
  vec2 B = (k < 0.5) ? vec2(-0.36, 0.26) : ((k < 1.5) ? vec2(0.30, 0.10) : vec2(-0.10, -0.32));
  float f = (T < 3.0) ? smoothstep(0.0, 0.7, fract(T)) : 1.0;
  vec2 cp = mix(A, B, f) + vec2(0.03, -0.03);
  m = max(m, fillS(sdTri(p - cp, vec2(0.0), vec2(0.0, -0.13), vec2(0.09, -0.09))));
  return vec3(m, a * (1.0 - smoothstep(3.6, 4.0, T)), 0.0);
}
`;

const gemini = /* glsl */ `
vec3 ab18(vec2 p, float t){
  float T = mod(t * 0.25, 4.0);
  float k = floor(T);
  float f = smoothstep(0.55, 1.0, fract(T));
  vec2 q = rot(t * 0.1) * p;
  float d0 = sdC(q, 0.38);
  float d1 = sdTri(q, vec2(0.0, 0.44), vec2(-0.4, -0.26), vec2(0.4, -0.26));
  float d2 = sdRB(q, vec2(0.33), 0.06);
  float d3 = max(abs(q.y - 0.12 * sin(q.x * 9.0 + t * 2.0)) - 0.07, abs(q.x) - 0.42);
  float da = (k < 0.5) ? d0 : ((k < 1.5) ? d1 : ((k < 2.5) ? d2 : d3));
  float db = (k < 0.5) ? d1 : ((k < 1.5) ? d2 : ((k < 2.5) ? d3 : d0));
  float d = mix(da, db, f);
  return vec3(ringS(d, 0.02), fillS(d) * 0.35, 0.0);
}
vec3 ab19(vec2 p, float t){
  float m = 0.0, a = 0.0;
  m = max(m, ringS(sdRB(p - vec2(0.46, 0.0), vec2(0.07, 0.42), 0.06), 0.016));
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float y = -0.32 + fi * 0.16;
    float sp = 0.25 + 0.12 * h11(fi);
    float xs = p.x - t * sp + fi * 0.37;
    float cx = (fract(xs / 0.11) - 0.5) * 0.11;
    float tok = fillS(sdRB(vec2(cx, p.y - y), vec2(0.035, 0.035), 0.012));
    float fadeIn = smoothstep(-0.62, -0.35, p.x) * (1.0 - smoothstep(0.30, 0.39, p.x));
    m = max(m, tok * fadeIn * (0.55 + 0.45 * h11(floor(xs / 0.11) + fi * 13.0)));
  }
  float lvl = -0.38 + 0.76 * fract(t * 0.05);
  a = max(a, fillS(sdRB(p - vec2(0.46, 0.0), vec2(0.045, 0.39), 0.04)) * step(p.y, lvl));
  return vec3(m, a, 0.0);
}
vec3 ab20(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float chosen = mod(floor(t * 0.25), 5.0);
  float x = clamp(p.x, -0.55, 0.55);
  float ph = PI * (x + 0.55) / 1.1;
  float s = sin(ph);
  float on = step(abs(p.x), 0.55);
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float A = (fi - 2.0) * 0.17;
    float y = A * s;
    float slope = A * PI / 1.1 * cos(ph);
    float d = abs(p.y - y) / sqrt(1.0 + slope * slope);
    float isC = 1.0 - step(0.5, abs(fi - chosen));
    m = max(m, lineS(d, 0.012) * on * (1.0 - isC) * 0.8);
    a = max(a, lineS(d, 0.02) * on * isC);
    float pp = fract(t * (0.3 + 0.1 * fi) + h11(fi));
    vec2 pt = vec2(-0.55 + 1.1 * pp, A * sin(PI * pp));
    m = max(m, fillS(sdC(p - pt, 0.03)));
  }
  m = max(m, fillS(sdC(p - vec2(-0.55, 0.0), 0.05)));
  a = max(a, fillS(sdC(p - vec2(0.55, 0.0), 0.06)));
  return vec3(m, a, 0.0);
}
vec3 ab21(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 q = p - vec2(0.0, 0.12);
  m = max(m, ringS(sdRB(q, vec2(0.48, 0.3), 0.06), 0.016));
  a = max(a, fillS(sdTri(q, vec2(-0.08, 0.12), vec2(-0.08, -0.12), vec2(0.13, 0.0))) * (0.7 + 0.3 * sin(t * 2.0)));
  m = max(m, lineS(sdSeg(q, vec2(-0.42, -0.26), vec2(-0.26, 0.26)), 0.006) * 0.5);
  m = max(m, lineS(sdSeg(q, vec2(0.26, -0.26), vec2(0.42, 0.26)), 0.006) * 0.5);
  float w = 0.06 * sin(p.x * 18.0 - t * 4.0) * sin(p.x * 3.0 + t);
  m = max(m, lineS(abs(p.y + 0.36 - w), 0.014) * (1.0 - smoothstep(0.45, 0.6, abs(p.x))));
  return vec3(m, a, 0.0);
}
vec3 ab22(vec2 p, float t){
  float br = 1.0 + 0.05 * sin(t * 1.3);
  float m = fillS(sdStar4(p, 0.5 * br)) * 0.9;
  float a = fillS(sdStar4(p - vec2(0.38, 0.36), 0.12 * (0.6 + 0.4 * sin(t * 2.0))));
  a = max(a, fillS(sdStar4(p - vec2(-0.40, -0.36), 0.08 * (0.6 + 0.4 * sin(t * 1.6 + 2.0)))));
  return vec3(m, a, 0.0);
}
vec3 ab23(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 q = rot(-0.5 + 0.06 * sin(t)) * (p - vec2(0.0, 0.12));
  float outer = sdC(q - vec2(0.0, 0.10), 0.42);
  float inner = sdC(q - vec2(0.0, 0.27), 0.42);
  float ban = max(outer, -inner);
  float g = fillS(ban) * 0.9;
  m = max(m, ringS(ban, 0.012));
  m = max(m, lineS(sdSeg(q, vec2(-0.36, -0.12), vec2(-0.44, -0.06)), 0.025));
  vec2 cell = floor(p * 11.0);
  vec2 cc = (cell + 0.5) / 11.0;
  float hc = h21(cell + floor(t * 2.0) * 3.1);
  float near = 1.0 - smoothstep(0.02, 0.14, abs(ban));
  vec2 fc = abs(fract(p * 11.0) - 0.5);
  a = max(a, step(0.9, hc) * near * step(max(fc.x, fc.y), 0.38) * step(length(cc), 0.7));
  return vec3(m, a, g);
}
vec3 ab24(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 q = p - vec2(0.0, -0.08);
  float r = length(q);
  float ang = atan(q.y, q.x);
  float open = step(0.04, ang) * step(ang, 0.85);
  m = max(m, ringS(r - 0.34, 0.04) * (1.0 - open));
  m = max(m, lineS(sdSeg(q, vec2(0.02, 0.0), vec2(0.34, 0.0)), 0.04));
  float ph = fract(t * 0.2);
  float fall = smoothstep(0.0, 0.35, ph);
  float bounce = 0.05 * sin(clamp((ph - 0.35) * 12.0, 0.0, PI)) * step(0.35, ph);
  vec2 pc = vec2(0.0, mix(0.62, 0.12, fall) + bounce) + vec2(0.0, -0.08);
  float pin = min(sdC(p - pc, 0.075), sdTri(p, pc + vec2(-0.065, -0.035), pc + vec2(0.065, -0.035), pc + vec2(0.0, -0.17)));
  pin = max(pin, -sdC(p - pc, 0.03));
  a = max(a, fillS(pin) * (1.0 - smoothstep(0.9, 1.0, ph)));
  float rp = clamp((ph - 0.35) * 2.0, 0.0, 1.0);
  a = max(a, ringS(length(q) - rp * 0.5, 0.01) * (1.0 - rp) * step(0.35, ph));
  return vec3(m, a, 0.0);
}
vec3 ab25(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float bl = 1.0 - 0.9 * (1.0 - smoothstep(0.0, 0.08, abs(mod(t, 5.0) - 2.5)));
  vec2 q = vec2(p.x, p.y / max(bl, 0.1));
  float e = max(sdC(q - vec2(0.0, -0.36), 0.56), sdC(q - vec2(0.0, 0.36), 0.56));
  m = max(m, ringS(e, 0.018));
  vec2 look = vec2(sin(t * 0.7) * 0.15, cos(t * 0.53) * 0.04);
  float inEye = fillS(e);
  m = max(m, ringS(sdC(p - look, 0.13), 0.014) * inEye);
  a = max(a, fillS(sdC(p - look, 0.055)) * inEye);
  float sy = sin(t * 1.2) * 0.35;
  a = max(a, lineS(abs(p.y - sy), 0.006) * (1.0 - smoothstep(0.5, 0.62, abs(p.x))) * 0.6);
  return vec3(m, a, 0.0);
}
vec3 ab26(vec2 p, float t){
  float m = 0.0, a = 0.0;
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float y = 0.26 - fi * 0.26;
    float sp = 0.10 + 0.07 * h11(fi + 5.0);
    float pr = fract(t * sp + h11(fi));
    m = max(m, ringS(sdRB(p - vec2(-0.05, y), vec2(0.42, 0.065), 0.065), 0.014));
    float fillx = -0.47 + 0.84 * pr;
    m = max(m, fillS(sdRB(p - vec2(-0.05, y), vec2(0.40, 0.045), 0.045)) * step(p.x, fillx) * 0.75);
    float done = smoothstep(0.92, 0.96, pr);
    vec2 q = p - vec2(0.5, y);
    float ck = min(sdSeg(q, vec2(-0.04, 0.0), vec2(-0.01, -0.035)), sdSeg(q, vec2(-0.01, -0.035), vec2(0.05, 0.04)));
    a = max(a, lineS(ck, 0.018) * done);
  }
  return vec3(m, a, 0.0);
}
`;

const grok = /* glsl */ `
vec3 ab27(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float ys = p.y - t * 0.12;
  float h = 0.24;
  float n = floor(ys / h);
  float fy = (fract(ys / h) - 0.5) * h;
  float card = sdRB(vec2(p.x, fy), vec2(0.5, 0.085), 0.03);
  float clip = 1.0 - smoothstep(0.45, 0.58, abs(p.y));
  float hi = step(0.82, h11(n * 3.1));
  m = max(m, ringS(card, 0.010) * clip * (1.0 - hi));
  a = max(a, ringS(card, 0.014) * clip * hi);
  m = max(m, fillS(sdC(vec2(p.x + 0.4, fy), 0.04)) * clip);
  float L = 0.2 + 0.5 * h11(n * 7.7);
  m = max(m, lineS(sdSeg(vec2(p.x, fy), vec2(-0.3, 0.025), vec2(-0.3 + L, 0.025)), 0.012) * clip);
  m = max(m, lineS(sdSeg(vec2(p.x, fy), vec2(-0.3, -0.025), vec2(-0.3 + L * 0.6, -0.025)), 0.012) * clip * 0.6);
  return vec3(m, a, 0.0);
}
vec3 ab28(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 g = floor((p + 0.56) / 0.28);
  vec2 c = (fract((p + 0.56) / 0.28) - 0.5) * 0.28;
  float inside = step(abs(p.x), 0.56) * step(abs(p.y), 0.56);
  float wave = 0.5 + 0.5 * sin((g.x + g.y) * 0.9 - t * 2.2);
  float hot = step(0.93, h21(g + floor(t * 0.7)));
  m = max(m, ringS(sdRB(c, vec2(0.1), 0.02), 0.01) * inside * 0.7);
  float core = fillS(sdRB(c, vec2(0.06), 0.015)) * inside;
  m = max(m, core * wave * 0.8);
  a = max(a, core * hot);
  return vec3(m, a, 0.0);
}
vec3 ab29(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float r = length(p);
  m = max(m, ringS(r - 0.56, 0.012));
  m = max(m, ringS(r - 0.38, 0.008) * 0.6);
  m = max(m, ringS(r - 0.2, 0.008) * 0.5);
  m = max(m, max(lineS(abs(p.x), 0.005), lineS(abs(p.y), 0.005)) * step(r, 0.56) * 0.35);
  float sw = t * 1.2;
  float ang = atan(p.y, p.x);
  float da = mod(sw - ang, TAU);
  m = max(m, exp(-da * 2.5) * step(r, 0.56) * 0.45);
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float ba = h11(fi * 4.1) * TAU;
    float br = 0.12 + 0.4 * h11(fi * 9.3);
    vec2 bp = vec2(cos(ba), sin(ba)) * br;
    float age = mod(sw - ba, TAU);
    a = max(a, fillS(sdC(p - bp, 0.035)) * exp(-age * 0.9));
  }
  return vec3(m, a, 0.0);
}
vec3 ab30(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 q = rot(0.18 * sin(t * 0.9)) * p;
  m = max(m, ringS(length(q) - 0.48, 0.02));
  float wink = step(0.7, fract(t * 0.25));
  m = max(m, fillS(sdC(q - vec2(-0.17, 0.13), 0.055)));
  float re = mix(sdC(q - vec2(0.17, 0.13), 0.055), sdSeg(q, vec2(0.10, 0.13), vec2(0.24, 0.15)) - 0.022, wink);
  m = max(m, fillS(re));
  float arc = abs(length(q - vec2(0.0, 0.08)) - 0.3);
  float sel = step(q.y, -0.02) * step(-0.24, q.x) * step(q.x, 0.27);
  a = max(a, lineS(arc, 0.025) * sel);
  return vec3(m, a, 0.0);
}
vec3 ab31(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float r = length(p);
  float ring = ringS(r - 0.36, 0.045);
  float sl = sdSeg(p, vec2(-0.5, -0.56), vec2(0.52, 0.56));
  m = max(m, ring * (1.0 - lineS(sl, 0.09)));
  m = max(m, lineS(sl, 0.045));
  float ang = atan(p.y, p.x);
  float acc = ringS(r - 0.52 - 0.015 * sin(ang * 3.0 + t), 0.008) * (0.5 + 0.5 * sin(ang * 2.0 - t * 1.4));
  a = max(a, acc * 0.8);
  return vec3(m, a, 0.0);
}
vec3 ab32(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float ef = 1.0 - smoothstep(0.45, 0.62, abs(p.x));
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float y0 = 0.25 - fi * 0.2 + 0.08 * sin(p.x * 3.0 + t * 0.6 + fi * 1.7) + 0.04 * sin(p.x * 7.0 - t * 0.9 + fi);
    float dy = y0 - p.y;
    float below = smoothstep(0.0, 0.02, dy) * exp(-max(dy, 0.0) * 5.5);
    float streak = 0.55 + 0.45 * sin(p.x * 40.0 + fi * 3.0 + sin(t * 0.5 + p.x * 5.0) * 2.0);
    float band = below * streak * ef;
    if (i == 1) a = max(a, band * 0.8); else m = max(m, band * 0.6);
    m = max(m, lineS(abs(dy), 0.008) * ef * 0.8);
  }
  return vec3(m, a, 0.0);
}
vec3 ab33(vec2 p, float t){
  float T = mod(t * 0.4, 2.0);
  float pr = smoothstep(0.0, 0.5, T);
  float fade = 1.0 - smoothstep(0.9, 1.6, T);
  float seed = floor(t * 0.2);
  float m = 0.0, a = 0.0;
  vec2 prev = vec2(0.05, 0.5);
  for (int i = 1; i <= 5; i++){
    float fi = float(i);
    float y = 0.5 - fi * 0.2;
    vec2 c = vec2((h11(fi + seed * 7.0) - 0.5) * 0.45 * ((i == 5) ? 0.2 : 1.0), y);
    float vis = clamp((pr - (fi - 1.0) / 5.0) * 5.0, 0.0, 1.0);
    if (vis > 0.0){
      float d = sdSeg(p, prev, mix(prev, c, vis));
      a = max(a, lineS(d, 0.022) * fade);
      m = max(m, lineS(d, 0.06) * fade * 0.25);
    }
    prev = c;
  }
  m = max(m, lineS(abs(p.y - 0.52), 0.012) * (1.0 - smoothstep(0.2, 0.45, abs(p.x))));
  return vec3(m, a, 0.0);
}
vec3 ab34(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float beat = 1.0 + 0.06 * pow(max(0.0, sin(t * 3.0)), 8.0);
  float sc = 0.62 * beat;
  float h = sdHeart((p - vec2(0.0, -0.36)) / sc) * sc;
  a = max(a, ringS(h, 0.02));
  float u = fract(p.x * 1.2 - t * 0.5);
  float spike = (smoothstep(0.42, 0.46, u) - smoothstep(0.46, 0.5, u)) * 0.22 - (smoothstep(0.5, 0.53, u) - smoothstep(0.53, 0.56, u)) * 0.1;
  m = max(m, lineS(abs(p.y - spike), 0.012) * (1.0 - smoothstep(0.5, 0.62, abs(p.x))));
  return vec3(m, a, 0.0);
}
vec3 ab35(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float r = length(p);
  m = max(m, ringS(r - 0.5, 0.016));
  float ang = atan(p.y, p.x);
  float tk = 1.0 - smoothstep(0.03, 0.07, abs(fract(ang / TAU * 16.0) - 0.5));
  m = max(m, tk * step(0.42, r) * step(r, 0.47));
  float st = mod(t, 9.0);
  float na = PI * 0.5 + 0.9 * exp(-st * 0.7) * sin(st * 5.0);
  vec2 nd = vec2(cos(na), sin(na));
  vec2 nn = vec2(-nd.y, nd.x);
  a = max(a, fillS(sdTri(p, nd * 0.38, nn * 0.06, -nn * 0.06)));
  m = max(m, ringS(sdTri(p, -nd * 0.3, -nn * 0.06, nn * 0.06), 0.012));
  m = max(m, fillS(sdC(p, 0.035)));
  return vec3(m, a, 0.0);
}
`;

const deepseek = /* glsl */ `
vec3 ab36(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float st = floor(t * 0.8);
  float e1 = floor(h11(st) * 8.0);
  float e2 = mod(e1 + 1.0 + floor(h11(st + 3.3) * 7.0), 8.0);
  float f = fract(t * 0.8);
  float on = smoothstep(0.0, 0.15, f) * (1.0 - smoothstep(0.85, 1.0, f));
  for (int i = 0; i < 8; i++){
    float fi = float(i);
    float ang = fi * TAU / 8.0 + PI / 8.0;
    vec2 c = vec2(cos(ang), sin(ang)) * 0.42;
    float act = (abs(fi - e1) < 0.5 || abs(fi - e2) < 0.5) ? 1.0 : 0.0;
    float d = sdRB(p - c, vec2(0.075), 0.025);
    m = max(m, ringS(d, 0.014));
    a = max(a, fillS(d) * act * on);
    a = max(a, lineS(sdSeg(p, vec2(0.0), c * 0.78), 0.012) * act * on);
  }
  m = max(m, ringS(sdC(p, 0.09), 0.016));
  m = max(m, fillS(sdC(p, 0.04)));
  return vec3(m, a, 0.0);
}
vec3 ab37(vec2 p, float t){
  float m = 0.0, a = 0.0;
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    float y = -0.4 + fi * 0.16;
    vec2 L = vec2(-0.6, y), R = vec2(0.6, y);
    vec2 C1 = vec2(-0.09, (fi - 2.5) * 0.02), C2 = vec2(0.09, (fi - 2.5) * 0.02);
    m = max(m, lineS(sdSeg(p, L, C1), 0.009) * 0.8);
    m = max(m, lineS(sdSeg(p, C2, R), 0.009) * 0.8);
    float u = fract(t * 0.35 + fi * 0.13);
    vec2 pp = (u < 0.5) ? mix(L, C1, u * 2.0) : mix(C2, R, (u - 0.5) * 2.0);
    a = max(a, fillS(sdC(p - pp, 0.024)));
  }
  m = max(m, ringS(sdRB(p, vec2(0.09), 0.03), 0.016));
  a = max(a, fillS(sdRB(p, vec2(0.05), 0.015)) * (0.6 + 0.4 * sin(t * 3.0)));
  return vec3(m, a, 0.0);
}
vec3 ab38(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float T = fract(t * 0.22);
  float conv = smoothstep(0.45, 0.65, T) * (1.0 - smoothstep(0.82, 0.98, T));
  for (int i = 0; i < 9; i++){
    float fi = float(i);
    vec2 w = vec2(sin(t * 0.7 + fi * 2.1 + sin(t * 0.3 + fi)), cos(t * 0.6 + fi * 1.3)) * 0.45;
    vec2 tgt = vec2(cos(fi * TAU / 9.0), sin(fi * TAU / 9.0)) * 0.1;
    vec2 c = mix(w, tgt, conv);
    m = max(m, fillS(sdC(p - c, 0.03)) * (1.0 - conv * 0.6));
  }
  float flash = smoothstep(0.6, 0.7, T) * (1.0 - smoothstep(0.75, 0.95, T));
  float r = length(p);
  a = max(a, fillS(sdC(p, 0.1 * flash + 0.001)) * flash);
  float ang = atan(p.y, p.x);
  float rays = lineS(abs(fract(ang / TAU * 8.0) - 0.5) * r * 0.8, 0.012) * step(0.16, r) * step(r, 0.16 + 0.18 * flash);
  a = max(a, rays * flash);
  return vec3(m, a, 0.0);
}
vec3 ab39(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float box = sdB(p - vec2(0.0, -0.22), vec2(0.34, 0.22));
  m = max(m, ringS(box, 0.018) * step(p.y, -0.02));
  float ph = fract(t * 0.12);
  float open = smoothstep(0.0, 0.3, ph) * (1.0 - smoothstep(0.8, 1.0, ph));
  float ang = open * 1.9;
  vec2 H = vec2(-0.34, 0.0);
  m = max(m, lineS(sdSeg(p, H, H + vec2(cos(ang), sin(ang)) * 0.68), 0.02));
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    float x = (h11(fi) - 0.5) * 0.5;
    float y = -0.1 + fract(t * 0.18 + h11(fi + 3.0)) * 0.75;
    float vis = smoothstep(0.5, 0.8, open) * step(-0.02, y) * (1.0 - smoothstep(0.45, 0.62, y));
    a = max(a, fillS(sdRB(p - vec2(x, y), vec2(0.035), 0.008)) * vis);
  }
  return vec3(m, a, 0.0);
}
vec3 ab40(vec2 p, float t){
  vec2 q = p - vec2(0.0, 0.03 * sin(t * 0.9));
  q = rot(0.05 * sin(t * 0.9 + 1.0)) * q;
  vec2 e = q - vec2(-0.06, 0.0);
  float body = (length(e / vec2(0.42, 0.22)) - 1.0) * 0.22;
  float tailSw = 0.06 * sin(t * 1.8);
  vec2 tq = q - vec2(0.42, 0.05 + tailSw);
  float stalk = sdSeg(q, vec2(0.25, 0.02), vec2(0.42, 0.08 + tailSw)) - 0.05;
  float fl1 = sdC(tq - vec2(0.04, 0.12), 0.07);
  float fl2 = sdC(tq - vec2(0.1, -0.02), 0.06);
  float d = min(body, min(stalk, min(fl1, fl2)));
  float eye = fillS(sdC(q - vec2(-0.3, 0.04), 0.03));
  float m = fillS(d) * 0.95 * (1.0 - eye);
  float a = 0.0;
  float sp = fract(t * 0.3);
  a = max(a, fillS(sdC(q - vec2(-0.2, 0.3 + sp * 0.2), 0.025 * (1.0 - sp) + 0.001)));
  float wv = abs(p.y + 0.42 - 0.03 * sin(p.x * 10.0 - t * 1.5));
  a = max(a, lineS(wv, 0.012) * (1.0 - smoothstep(0.4, 0.6, abs(p.x))));
  return vec3(m, a, 0.0);
}
vec3 ab41(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float ph = fract(t * 0.1);
  float shrink = smoothstep(0.1, 0.6, ph) * (1.0 - smoothstep(0.85, 1.0, ph));
  for (int i = 0; i < 4; i++){
    float fi = float(i);
    float x = -0.42 + fi * 0.24;
    float h = 0.62 * pow(0.42, fi * shrink);
    float bar = sdRB(p - vec2(x, -0.45 + h * 0.5), vec2(0.07, h * 0.5), 0.02);
    m = max(m, ringS(bar, 0.014));
    m = max(m, fillS(bar) * 0.35);
  }
  float ly = 0.3 + 0.03 * sin(p.x * 6.0 + t);
  a = max(a, lineS(abs(p.y - ly), 0.016) * (1.0 - smoothstep(0.5, 0.6, abs(p.x))));
  a = max(a, fillS(sdC(p - vec2(0.5, 0.3 + 0.03 * sin(3.0 + t)), 0.04)));
  return vec3(m, a, 0.0);
}
vec3 ab42(vec2 p, float t){
  float T = mod(t * 0.3, 1.6);
  float pr = clamp(T * 1.25, 0.0, 1.0) * 4.0;
  vec2 P0 = vec2(0.26, 0.38), P1 = vec2(-0.26, 0.38), P2 = vec2(0.04, 0.0), P3 = vec2(-0.26, -0.38), P4 = vec2(0.26, -0.38);
  float d = sdSeg(p, P0, mix(P0, P1, clamp(pr, 0.0, 1.0)));
  if (pr > 1.0) d = min(d, sdSeg(p, P1, mix(P1, P2, clamp(pr - 1.0, 0.0, 1.0))));
  if (pr > 2.0) d = min(d, sdSeg(p, P2, mix(P2, P3, clamp(pr - 2.0, 0.0, 1.0))));
  if (pr > 3.0) d = min(d, sdSeg(p, P3, mix(P3, P4, clamp(pr - 3.0, 0.0, 1.0))));
  float fade = 1.0 - smoothstep(1.35, 1.6, T);
  float m = lineS(d, 0.035) * fade * step(0.002, pr);
  float a = fillS(sdB(p - vec2(0.44, -0.4), vec2(0.05))) * smoothstep(0.85, 0.95, T) * fade;
  return vec3(m, a, 0.0);
}
vec3 ab43(vec2 p, float t){
  float sp = 0.06 * sin(t * 1.1);
  float m = lineS(braceL(p - vec2(-0.32 - sp, 0.0)), 0.03);
  m = max(m, lineS(braceL(vec2(-p.x, p.y) - vec2(-0.32 - sp, 0.0)), 0.03));
  float a = 0.0;
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float y = 0.14 - fi * 0.14;
    float L = 0.12 + 0.18 * (0.5 + 0.5 * sin(t * 0.9 + fi * 1.7));
    a = max(a, lineS(sdSeg(p, vec2(-0.16, y), vec2(-0.16 + L, y)), 0.022));
  }
  return vec3(m, a, 0.0);
}
vec3 ab44(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 tc = vec2(0.28, 0.0);
  float r = length(p - tc);
  m = max(m, ringS(r - 0.3, 0.012));
  m = max(m, ringS(r - 0.19, 0.012));
  a = max(a, fillS(r - 0.07));
  float rd = floor(t * 0.3);
  float f = fract(t * 0.3);
  float spread = 0.26 * pow(0.55, mod(rd, 5.0));
  for (int i = 0; i < 4; i++){
    float fi = float(i);
    vec2 land = tc + vec2((h11(fi + rd * 5.1) - 0.5) * 0.4, (h11(fi * 3.0 + rd * 2.3) - 0.5) * 2.0) * spread;
    vec2 start = vec2(-0.62, (fi - 1.5) * 0.2);
    float u = smoothstep(0.0, 0.5, f - fi * 0.08);
    vec2 head = mix(start, land, u);
    vec2 dir = normalize(land - start);
    m = max(m, lineS(sdSeg(p, head - dir * 0.16, head), 0.012));
    vec2 nn = vec2(-dir.y, dir.x);
    m = max(m, fillS(sdTri(p, head + dir * 0.02, head - dir * 0.06 + nn * 0.035, head - dir * 0.06 - nn * 0.035)));
  }
  return vec3(m, a, 0.0);
}
`;

const qwen = /* glsl */ `
vec3 ab45(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float grow = mod(t * 0.3, 5.5);
  m = max(m, lineS(sdSeg(p, vec2(0.0, -0.62), vec2(0.0, -0.48)), 0.022));
  for (int l = 0; l < 4; l++){
    float fl = float(l);
    float cnt = pow(2.0, fl);
    float vis = clamp(grow - fl - 0.3, 0.0, 1.0);
    for (int j = 0; j < 8; j++){
      float fj = float(j);
      if (fj >= cnt) break;
      vec2 P = vec2((fj + 0.5) / cnt - 0.5, -0.48 + fl * 0.27);
      for (int c = 0; c < 2; c++){
        float cc = fj * 2.0 + float(c);
        vec2 C = vec2((cc + 0.5) / (cnt * 2.0) - 0.5, -0.48 + (fl + 1.0) * 0.27);
        if (vis > 0.0) m = max(m, lineS(sdSeg(p, P, mix(P, C, vis)), 0.02 - fl * 0.0035));
        if (l == 3) a = max(a, fillS(sdC(p - C, 0.03)) * smoothstep(4.2, 4.5, grow));
      }
    }
  }
  float fade = 1.0 - smoothstep(5.0, 5.5, grow);
  return vec3(m * fade, a * fade, 0.0);
}
vec3 ab46(vec2 p, float t){
  float m = 0.0, a = 0.0;
  m = max(m, ringS(length(p) - 0.14, 0.016));
  m = max(m, lineS(abs(p.y), 0.008) * step(length(p), 0.14));
  m = max(m, ringS(length(p / vec2(0.065, 0.14)) - 1.0, 0.12) * 0.8);
  for (int i = 0; i < 8; i++){
    float fi = float(i);
    float ang = fi * TAU / 8.0 + t * 0.25;
    vec2 q = p - vec2(cos(ang), sin(ang)) * 0.44;
    float k = mod(fi, 4.0);
    float d;
    if (k < 0.5) d = abs(sdC(q, 0.045)) - 0.012;
    else if (k < 1.5) d = sdTri(q, vec2(0.0, 0.06), vec2(-0.055, -0.045), vec2(0.055, -0.045));
    else if (k < 2.5) d = min(sdSeg(q, vec2(-0.05, 0.045), vec2(0.05, 0.045)), min(sdSeg(q, vec2(0.0, 0.06), vec2(0.0, -0.06)), sdSeg(q, vec2(-0.05, -0.05), vec2(0.05, -0.05)))) - 0.012;
    else d = min(sdSeg(q, vec2(-0.045, 0.045), vec2(0.045, -0.045)), sdSeg(q, vec2(-0.045, -0.045), vec2(0.045, 0.045))) - 0.012;
    if (mod(fi, 2.0) < 0.5) m = max(m, fillS(d)); else a = max(a, fillS(d));
  }
  for (int i = 0; i < 6; i++){
    float ang = float(i) * TAU / 6.0 - t * 0.4;
    m = max(m, fillS(sdC(p - vec2(cos(ang), sin(ang)) * 0.27, 0.018)));
  }
  return vec3(m, a, 0.0);
}
vec3 ab47(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 ap = abs(p);
  float corner = min(sdSeg(ap, vec2(0.36, 0.5), vec2(0.5, 0.5)), sdSeg(ap, vec2(0.5, 0.36), vec2(0.5, 0.5)));
  m = max(m, lineS(corner, 0.022));
  vec2 obj = vec2(0.14 * sin(t * 0.5), 0.1 * cos(t * 0.37));
  m = max(m, fillS(sdC(p - obj, 0.1)));
  m = max(m, ringS(sdC(p - obj, 0.16), 0.008) * 0.5);
  float lock = smoothstep(0.0, 0.6, fract(t * 0.25));
  float sz = mix(0.42, 0.15, lock);
  vec2 bc = mix(vec2(0.0), obj, lock);
  a = max(a, ringS(sdB(p - bc, vec2(sz)), 0.012));
  return vec3(m, a, 0.0);
}
vec3 ab48(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float sw = smoothstep(0.4, 0.6, abs(fract(t * 0.12) * 2.0 - 1.0));
  vec2 q = p - vec2(0.0, -0.18);
  m = max(m, ringS(sdRB(q, vec2(0.34, 0.15), 0.15), 0.018));
  a = max(a, fillS(sdC(q - vec2(mix(-0.19, 0.19, sw), 0.0), 0.11)));
  m = max(m, lineS(abs(p.y - 0.24 - 0.05 * sin(p.x * 14.0 - t * 2.0)), 0.012) * sw * (1.0 - smoothstep(0.3, 0.45, abs(p.x))));
  m = max(m, lineS(abs(p.y - 0.38 - 0.04 * sin(p.x * 11.0 - t * 1.6 + 1.0)), 0.01) * sw * (1.0 - smoothstep(0.2, 0.35, abs(p.x))) * 0.7);
  float dash = lineS(sdSeg(p, vec2(-0.3, 0.28), vec2(0.3, 0.28)), 0.016) * step(0.5, fract(p.x * 4.0 - t * 3.0));
  m = max(m, dash * (1.0 - sw));
  m = max(m, fillS(sdTri(p, vec2(0.44, 0.28), vec2(0.34, 0.35), vec2(0.34, 0.21))) * (1.0 - sw));
  return vec3(m, a, 0.0);
}
vec3 ab49(vec2 p, float t){
  float m = 0.0;
  vec2 q0 = rot(t * 0.1) * p;
  for (int i = 0; i < 3; i++){
    vec2 q = rot(float(i) * TAU / 3.0) * q0;
    float d = min(sdSeg(q, vec2(0.0, 0.48), vec2(0.416, 0.24)), min(sdSeg(q, vec2(0.416, 0.24), vec2(0.416, -0.12)), sdSeg(q, vec2(0.416, -0.12), vec2(0.10, 0.06))));
    m = max(m, lineS(d, 0.045));
  }
  float a = fillS(sdC(p, 0.05 + 0.01 * sin(t * 2.0)));
  return vec3(m, a, 0.0);
}
vec3 ab50(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float pulse = 0.5 + 0.5 * sin(t * 1.5);
  vec2 q = p - vec2(-0.12, 0.0);
  float r = length(q);
  float ang = atan(q.y, q.x);
  float sector = step(PI - 0.7, abs(ang));
  for (int i = 0; i < 3; i++){
    float fi = float(i);
    float rr = 0.14 + fi * 0.12 + 0.02 * sin(t * 3.0 - fi);
    m = max(m, ringS(r - rr, 0.016) * sector * (1.0 - pulse * 0.25 * fi));
  }
  float scr = sdRB(p - vec2(0.3, 0.0), vec2(0.17, 0.13), 0.03);
  a = max(a, ringS(scr, 0.016) * (0.5 + 0.5 * (1.0 - pulse)));
  a = max(a, fillS(sdC(p - vec2(0.3, 0.0), 0.04)) * (1.0 - pulse));
  m = max(m, fillS(sdC(q, 0.06)));
  m = max(m, lineS(sdSeg(p, vec2(-0.06, 0.0), vec2(0.13, 0.0)), 0.008) * 0.6);
  return vec3(m, a, 0.0);
}
vec3 ab51(vec2 p, float t){
  float T = mod(t * 0.5, 7.0);
  vec2 q = p * 1.05;
  float d = 1e3;
  float s1 = clamp(T, 0.0, 1.0), s2 = clamp(T - 1.0, 0.0, 1.0), s3 = clamp(T - 2.0, 0.0, 1.0), s4 = clamp(T - 3.0, 0.0, 1.0), s5 = clamp(T - 4.0, 0.0, 1.0);
  if (s1 > 0.0) d = min(d, sdSeg(q, vec2(-0.30, 0.46), mix(vec2(-0.30, 0.46), vec2(-0.20, 0.36), s1)));
  if (s2 > 0.0) d = min(d, sdSeg(q, vec2(-0.36, 0.28), mix(vec2(-0.36, 0.28), vec2(-0.36, -0.46), s2)));
  if (s3 > 0.0){
    vec2 a0 = vec2(-0.18, 0.42), a1 = vec2(0.38, 0.42), a2 = vec2(0.38, -0.40), a3 = vec2(0.28, -0.46);
    float u = s3 * 3.0;
    d = min(d, sdSeg(q, a0, mix(a0, a1, clamp(u, 0.0, 1.0))));
    if (u > 1.0) d = min(d, sdSeg(q, a1, mix(a1, a2, clamp(u - 1.0, 0.0, 1.0))));
    if (u > 2.0) d = min(d, sdSeg(q, a2, mix(a2, a3, clamp(u - 2.0, 0.0, 1.0))));
  }
  if (s4 > 0.0) d = min(d, sdSeg(q, vec2(-0.14, 0.12), mix(vec2(-0.14, 0.12), vec2(-0.14, -0.2), s4)));
  if (s5 > 0.0){
    vec2 c0 = vec2(-0.14, 0.12), c1 = vec2(0.16, 0.12), c2 = vec2(0.16, -0.2), c3 = vec2(-0.14, -0.2);
    float u = s5 * 3.0;
    d = min(d, sdSeg(q, c0, mix(c0, c1, clamp(u, 0.0, 1.0))));
    if (u > 1.0) d = min(d, sdSeg(q, c1, mix(c1, c2, clamp(u - 1.0, 0.0, 1.0))));
    if (u > 2.0) d = min(d, sdSeg(q, c2, mix(c2, c3, clamp(u - 2.0, 0.0, 1.0))));
  }
  float fade = 1.0 - smoothstep(6.3, 7.0, T);
  float w = 0.032 + 0.008 * sin(q.x * 20.0 + q.y * 13.0);
  float m = lineS(d, w) * fade;
  float a = fillS(sdRB(p - vec2(0.47, -0.47), vec2(0.06), 0.012)) * smoothstep(5.2, 5.5, T) * fade;
  return vec3(m, a, 0.0);
}
vec3 ab52(vec2 p, float t){
  float m = 0.0, a = 0.0;
  float bl = 1.0 - 0.85 * (1.0 - smoothstep(0.0, 0.08, abs(mod(t, 4.0) - 3.0)));
  for (int i = 0; i < 2; i++){
    float sx = (i == 0) ? -0.24 : 0.24;
    vec2 q = p - vec2(sx, 0.1);
    vec2 qs = vec2(q.x, q.y / bl);
    float e = abs(length(qs) - 0.11) - 0.022;
    float tail = sdSeg(q, vec2(0.05, -0.06 * bl), vec2(0.14, -0.15 * bl)) - 0.02;
    m = max(m, fillS(min(e, tail)));
  }
  vec2 w0 = vec2(-0.14, -0.16), w1 = vec2(-0.07, -0.26), w2 = vec2(0.0, -0.18), w3 = vec2(0.07, -0.26), w4 = vec2(0.14, -0.16);
  float d = min(min(sdSeg(p, w0, w1), sdSeg(p, w1, w2)), min(sdSeg(p, w2, w3), sdSeg(p, w3, w4)));
  m = max(m, lineS(d, 0.02));
  a = max(a, fillS(sdC(p - vec2(0.40, -0.1), 0.06)) * 0.55);
  a = max(a, fillS(sdC(p - vec2(-0.40, -0.1), 0.06)) * 0.55);
  return vec3(m, a, 0.0);
}
vec3 ab53(vec2 p, float t){
  float m = 0.0, a = 0.0;
  vec2 c1 = vec2(-0.16, 0.12), c2 = vec2(0.19, -0.16);
  float g1 = sdGear(p - c1, 0.22, 10.0, t * 0.6);
  float g2 = sdGear(p - c2, 0.15, 7.0, -t * 0.6 * 10.0 / 7.0 + 0.22);
  m = max(m, ringS(g1, 0.016));
  m = max(m, ringS(sdC(p - c1, 0.06), 0.014));
  a = max(a, ringS(g2, 0.016));
  a = max(a, fillS(sdC(p - c2, 0.04)));
  return vec3(m, a, 0.0);
}
`;

// split all glyph functions into individually addressable chunks
const CHUNKS: string[] = [];
(claude + gpt + gemini + grok + deepseek + qwen).split(/(?=vec3 ab\d+\(vec2 p, float t\))/).forEach((c) => {
  const m = c.match(/^vec3 ab(\d+)\(/);
  if (m) CHUNKS[Number(m[1])] = c;
});
const EMBLEMS = [4, 13, 22, 31, 40, 49];
function dispatchFor(ids: number[]) {
  let s = "vec3 ability(int id, vec2 p, float t){\n  switch(id){\n";
  for (const i of ids) s += `    case ${i}: return ab${i}(p, t);\n`;
  s += "  }\n  return vec3(0.0);\n}\n";
  return s;
}

const palettes = /* glsl */ `
vec3 palBase(int h){
  if (h == 0) return vec3(0.60, 0.29, 0.20);
  if (h == 1) return vec3(0.84, 0.86, 0.84);
  if (h == 2) return vec3(0.16, 0.20, 0.47);
  if (h == 3) return vec3(0.045, 0.05, 0.062);
  if (h == 4) return vec3(0.06, 0.13, 0.44);
  return vec3(0.17, 0.11, 0.47);
}
vec3 palMid(int h){
  if (h == 0) return vec3(0.85, 0.47, 0.34);
  if (h == 1) return vec3(0.97, 0.97, 0.955);
  if (h == 2) return vec3(0.42, 0.50, 0.86);
  if (h == 3) return vec3(0.15, 0.16, 0.185);
  if (h == 4) return vec3(0.30, 0.42, 0.99);
  return vec3(0.43, 0.36, 0.94);
}
vec3 palInk(int h){
  if (h == 0) return vec3(0.97, 0.93, 0.88);
  if (h == 1) return vec3(0.08, 0.085, 0.09);
  if (h == 2) return vec3(0.96, 0.965, 1.0);
  if (h == 3) return vec3(0.92, 0.93, 0.95);
  if (h == 4) return vec3(0.93, 0.95, 1.0);
  return vec3(0.95, 0.94, 1.0);
}
vec3 palAcc(int h){
  if (h == 0) return vec3(0.22, 0.10, 0.07);
  if (h == 1) return vec3(0.063, 0.64, 0.50);
  if (h == 2) return vec3(0.98, 0.70, 0.82);
  if (h == 3) return vec3(0.58, 0.66, 0.80);
  if (h == 4) return vec3(0.62, 0.86, 1.0);
  return vec3(0.90, 0.74, 1.0);
}
vec3 gemGrad(vec2 p, float t){
  float k = clamp(0.5 + 0.45 * (p.x * 0.6 - p.y * 0.5) + 0.08 * sin(t * 0.3), 0.0, 1.0);
  vec3 b = vec3(0.25, 0.43, 0.86), v = vec3(0.52, 0.41, 0.80), r = vec3(0.82, 0.47, 0.60);
  vec3 c = k < 0.5 ? mix(b, v, k * 2.0) : mix(v, r, k * 2.0 - 1.0);
  return c * 0.82;
}
`;

const FRAG_HEAD = /* glsl */ `
uniform float uTime;
uniform float uAbility;
uniform float uHost;
uniform vec2 uFacePos;
uniform vec4 uToFace;
uniform vec4 uLinks;
uniform vec4 uLinkType;
uniform vec4 uLinkDir;
uniform vec3 uPartner[4];
uniform float uSpeed;
uniform float uPhase;
uniform float uComplete;
uniform float uFocus;
uniform vec3 uFuse;
uniform float uFuseAmt;
uniform float uHostRatio;
uniform float uLinkVis;
uniform float uActive;
uniform float uBevel;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vV;
varying vec3 vT;
varying vec3 vB;
`;

const FRAG_MAIN = /* glsl */ `
float completeArt(int host, vec2 fp, float t){
  float keep = AA;
  float m = 0.0;
  if (host == 0){ AA = keep / 2.3; m = ab4(fp / 2.3, t).x; }
  else if (host == 1){ AA = keep / 2.5; m = ab13(fp / 2.5, t).x; }
  else if (host == 2){ AA = keep / 2.4; m = ab22(fp / 2.4, t).x; }
  else if (host == 3){ AA = keep / 2.5; vec3 g = ab31(fp / 2.5, t); m = max(g.x, g.y); }
  else if (host == 4){ AA = keep / 2.4; vec2 q = fp / 2.4 + vec2(0.18 * sin(t * 0.2), 0.0); vec3 g = ab40(q, t); m = max(g.x, g.y * 0.6); }
  else { AA = keep / 2.5; m = ab49(fp / 2.5, t).x; }
  AA = keep;
  return m;
}

void main(){
  vec2 p = vUv * 2.0 - 1.0;
  AA = length(fwidth(p)) * 0.85;
  int id = int(uAbility + 0.5);
  int home = id / 9;
  int host = int(uHost + 0.5);
  float seed = fract(uPhase * 0.6180339);

  // the key light expressed in this sticker's own UV frame
  vec3 Lw = normalize(vec3(0.45, 0.80, 0.55));
  vec2 luv = vec2(dot(Lw, vT), dot(Lw, vB));
  luv = length(luv) > 0.05 ? normalize(luv) : vec2(0.7, 0.7);

  float tileD = sdRB(p, vec2(0.93), 0.24);
  float eAA = max(fwidth(tileD), 1e-4);
  float tileMask = 1.0 - smoothstep(-eAA, eAA, tileD);

  // ---------- base material ----------
  float grad = clamp(0.5 + 0.35 * p.y - 0.15 * p.x, 0.0, 1.0);
  vec3 col = mix(palBase(home), palMid(home), grad);
  if (home == 2) col = gemGrad(p, uTime);
  if (home == 0) col *= 0.958 + 0.085 * vnoise(p * 38.0 + seed * 11.0);            // laid paper
  if (home == 1) col *= 0.985 + 0.03 * vnoise(p * 60.0 + seed * 7.0);               // fine porcelain
  if (home == 2) col += 0.02 * (vnoise(p * 22.0 + seed * 5.0) - 0.5);               // crystal striae
  if (home == 3) col += 0.02 * vnoise(vec2(p.x * 2.0 + seed, p.y * 150.0));         // brushed anodised
  if (home == 4) col += vec3(0.02, 0.05, 0.09) * pow(vnoise(p * 4.0 + seed * 3.0 + uTime * 0.15), 3.0) * 2.0;
  if (home == 5) col += 0.03 * sin(p.x * 3.0 + p.y * 2.0 + seed * 6.0 + uTime * 0.3);
  if (host != home) col = mix(col, palMid(host), 0.10);

  float bevel = smoothstep(-0.12, 0.0, tileD);
  float side = dot(normalize(p + 1e-4), normalize(vec2(-0.6, 0.8)));
  col *= 1.0 + bevel * 0.20 * side;
  col *= 1.0 - (1.0 - smoothstep(-0.022, -0.002, tileD)) * 0.5;                     // crisp seam between cells

  // ---------- host face mechanism (field in face space) ----------
  vec2 q = mat2(uToFace.xy, uToFace.zw) * p;
  vec2 fp = uFacePos + q * 0.465;
  float hr = (0.35 + 0.65 * uHostRatio) * (1.0 - 0.5 * uComplete);
  float T = uTime;
  if (host == 0){
    float b = 0.5 + 0.5 * sin(T * 0.5 - length(fp) * 1.8);
    col = mix(col, vec3(1.0, 0.86, 0.68), b * 0.07 * hr);
  } else if (host == 1){
    float sx = mod(T * 0.35, 4.6) - 2.3;
    float band = exp(-pow((fp.x + fp.y * 0.3 - sx) * 2.4, 2.0));
    col = mix(col, vec3(1.0), band * 0.09 * hr);
  } else if (host == 2){
    float k = fract(fp.x * 0.22 + fp.y * 0.18 + T * 0.04);
    vec3 ir = 0.5 + 0.5 * cos(TAU * (k + vec3(0.0, 0.33, 0.67)));
    col = mix(col, ir, 0.07 * hr);
  } else if (host == 3){
    float tt = T * 0.3 + h21(uFacePos + 7.0) * 10.0;
    float f = fract(tt);
    float pick = step(0.55, h21(uFacePos + floor(tt)));
    float flash = exp(-f * 7.0) * pick;
    col = mix(col, vec3(0.95), ringS(tileD + 0.035, 0.008) * flash * 0.8 * hr);
  } else if (host == 4){
    float ph = T / 3.0;
    float a0 = step(0.62, h21(uFacePos + floor(ph) * 1.7));
    float a1 = step(0.62, h21(uFacePos + (floor(ph) + 1.0) * 1.7));
    float act = mix(a0, a1, smoothstep(0.8, 1.0, fract(ph)));
    col *= mix(1.0, mix(0.95, 1.12, act), hr);
  } else {
    float rr = fract(length(fp) * 0.45 - T * 0.18);
    float ring = lineS(abs(rr - 0.5) * 2.2, 0.07);
    col = mix(col, vec3(0.86, 0.80, 1.0), ring * 0.08 * hr);
  }

  // ---------- the ability glyph: raised print under lacquer ----------
  float tt = uTime * uSpeed + uPhase;
  vec3 g = ability(id, p, tt);
  vec3 gL = g;
  if (uBevel > 0.5) gL = ability(id, p + luv * 0.018, tt);
  float glyphK = 1.0 - 0.5 * uComplete;
  vec3 ink = palInk(home);
  vec3 acc = mix(palAcc(home), uFuse, uFuseAmt);
  float gi = clamp(g.x, 0.0, 1.0), ga = clamp(g.y, 0.0, 1.0), gz = clamp(g.z, 0.0, 1.0);
  col = mix(col, ink, gi * 0.9 * glyphK);
  col = mix(col, acc, ga * glyphK);
  col = mix(col, vec3(0.98, 0.82, 0.36), gz);
  // emboss: the edge facing the key light catches it, the far edge drops into shadow
  float emb = max(max(gi, ga), gz);
  float embL = max(max(clamp(gL.x, 0.0, 1.0), clamp(gL.y, 0.0, 1.0)), clamp(gL.z, 0.0, 1.0));
  float hiE = clamp(emb - embL, 0.0, 1.0) * uBevel;
  float shE = clamp(embL - emb, 0.0, 1.0) * uBevel;
  col = mix(col, mix(ink, vec3(1.0), 0.4), hiE * 0.5);
  col *= 1.0 - shE * 0.45;

  // ---------- combo links ----------
  for (int k = 0; k < 4; k++){
    float s = uLinks[k];
    if (s < 0.01) continue;
    vec2 dir = (k == 0) ? vec2(1.0, 0.0) : ((k == 1) ? vec2(0.0, 1.0) : ((k == 2) ? vec2(-1.0, 0.0) : vec2(0.0, -1.0)));
    float al = dot(q, dir);
    float pe = dot(q, vec2(-dir.y, dir.x));
    float zone = smoothstep(0.58, 0.70, al);
    int ty = int(uLinkType[k] + 0.5);
    vec3 pc = uPartner[k];
    vec3 lc = acc;
    float lm = 0.0;
    if (ty == 1){
      lm = lineS(abs(pe), 0.02) * (0.55 + 0.45 * sin(al * 14.0 - T * 1.5));
      lc = mix(acc, ink, 0.35);
    } else if (ty == 2){
      float sg = uLinkDir[k];
      float u1 = fract(al * 3.5 - T * 0.8 * (abs(sg) > 0.5 ? sg : 1.0));
      float d1 = length(vec2((u1 - 0.5) / 3.5, pe));
      lm = lineS(d1, 0.035);
      if (abs(sg) < 0.5){
        float u2 = fract(al * 3.5 + T * 0.8 + 0.5);
        lm = max(lm, lineS(length(vec2((u2 - 0.5) / 3.5, pe)), 0.03));
      }
      lm = max(lm, lineS(abs(pe), 0.006) * 0.5);
      lc = mix(acc, pc, smoothstep(0.7, 1.0, al));
    } else if (ty == 3){
      float w = 0.055 * sin(al * 16.0 - T * 2.0);
      float l1 = lineS(abs(pe - w), 0.014);
      float l2 = lineS(abs(pe + w), 0.014);
      lm = max(l1, l2);
      lc = mix(acc, pc, l2 / max(l1 + l2, 1e-3));
    } else if (ty == 4){
      float v = fract(al * 5.0 - abs(pe) * 4.0 - T * 1.2);
      lm = lineS(abs(v - 0.5) * 0.2, 0.02) * step(abs(pe), 0.13);
      lc = mix(acc, pc, 0.5);
    } else if (ty == 5){
      float d = length(q - dir * 1.0);
      lm = lineS(abs(fract(d * 5.0 - T * 0.6) - 0.5) * 0.2, 0.014) * (1.0 - smoothstep(0.2, 0.4, d));
      lc = mix(acc, pc, 0.5);
    }
    col = mix(col, lc, clamp(lm * zone * s * 0.85 * uLinkVis, 0.0, 1.0));
  }

  // ---------- completion: unified face art ----------
  float crest = 0.0;
  if (uComplete > 0.001){
    float cm = completeArt(host, fp, T);
    vec3 cc = mix(palInk(host), palAcc(host), host == 1 ? 0.0 : 0.25);
    col = mix(col, cc, clamp(cm, 0.0, 1.0) * uComplete * 0.72);
    float sheen = exp(-pow((fp.x - fp.y - (mod(T * 0.25, 7.0) - 3.5)) * 1.4, 2.0));
    col = mix(col, palMid(host) * 1.1, sheen * 0.06 * uComplete);
    // the moment of completion: a single soft ripple travels outward from the core
    float rr = length(fp) - uComplete * 2.6;
    float wave = exp(-rr * rr * 30.0) * smoothstep(0.0, 0.08, uComplete) * (1.0 - smoothstep(0.75, 0.98, uComplete));
    col = mix(col, mix(palInk(host), palMid(host), 0.5), wave * 0.22);
    crest = wave;
  }

  // ---------- lacquer lighting ----------
  vec3 N = normalize(vN);
  vec3 V = normalize(vV);
  float ndl = max(dot(N, Lw), 0.0);
  col *= 0.76 + 0.34 * ndl;
  vec3 R = reflect(-V, N);
  vec3 envC = envLight(R);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  float matte = 1.0 - 0.62 * max(max(gi, ga), gz);      // the print is matte, the lacquer is not
  col += envC * (0.055 + 0.34 * fres) * matte;          // reflected studio, strongest at grazing angles
  vec3 H = normalize(Lw + V);
  col += vec3(1.0, 0.98, 0.93) * pow(max(dot(N, H), 0.0), 190.0) * 0.42;   // tight clearcoat spark
  col += envC * pow(max(dot(N, normalize(H + R)), 0.0), 26.0) * 0.10;       // broad sheen
  col *= 1.0 + 0.06 * uFocus;
  col = clamp(col, 0.0, 1.0);
  // only the crest of completion is allowed past white, so it can catch the bloom
  col += mix(palInk(host), vec3(1.0), 0.35) * crest * 0.55;

  vec3 body = vec3(0.030, 0.033, 0.043);
  col = mix(body, col, tileMask);
  gl_FragColor = vec4(pow(col, vec3(2.2)), 1.0);
}
`;

const FRAG_CACHE = new Map<number, string>();
/** Fragment shader for stickers whose home AI is `home` (0..5): its 9 glyphs + the 6 face emblems. */
export function stickerFragFor(home: number): string {
  let s = FRAG_CACHE.get(home);
  if (s) return s;
  const ids = Array.from({ length: 9 }, (_, i) => home * 9 + i);
  const inc = Array.from(new Set([...ids, ...EMBLEMS])).sort((a, b) => a - b);
  const fns = inc.map((i) => CHUNKS[i]).join("\n");
  s = FRAG_HEAD + helpers + fns + dispatchFor(ids) + palettes + FRAG_MAIN;
  FRAG_CACHE.set(home, s);
  return s;
}

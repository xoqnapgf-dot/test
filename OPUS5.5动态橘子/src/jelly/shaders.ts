// WGSL shaders. Each pass is its own module so that auto bind-group layouts are exact.

const COMMON = /* wgsl */ `
struct U {
  viewProj: mat4x4f,
  invViewProj: mat4x4f,
  lightVP: mat4x4f,
  camPos: vec4f,     // xyz, time
  flesh: vec4f,      // linear rgb, density
  pith: vec4f,
  rind: vec4f,
  res: vec4f,        // w, h, 1/w, 1/h
  params: vec4f,     // exposure, debug, frame, shadow strength
  lightDir: vec4f,   // dir toward key light, ortho half size
  shadowInfo: vec4f, // map size, depth range, light size ratio, 0
};

const PI = 3.14159265;
const SLICE_R = 1.0;
const SLICE_H = 0.27;
const BEVEL = 0.11;
const RIND_W = 0.042;
const PITH_W = 0.07;

// Studio
const SB_C = vec3f(0.0, 4.4, 0.7);
const SB_E = vec3f(1.0, 0.975, 0.94) * 7.5;
const ST_C = vec3f(-3.3, 2.1, -2.0);
const ST_E = vec3f(0.9, 0.96, 1.06) * 9.0;
const FC_C = vec3f(3.1, 1.15, 2.9);
const FC_E = vec3f(1.0, 0.95, 0.88) * 1.25;

fn hash13(p3i: vec3f) -> f32 {
  var p3 = fract(p3i * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
fn hash33(p3i: vec3f) -> vec3f {
  var p3 = fract(p3i * vec3f(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yxx) * p3.zyx);
}
fn ign(p: vec2f) -> f32 {
  return fract(52.9829189 * fract(dot(p, vec2f(0.06711056, 0.00583715))));
}
fn vnoise3(p: vec3f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let w = f * f * (3.0 - 2.0 * f);
  let a = hash13(i);
  let b = hash13(i + vec3f(1.0, 0.0, 0.0));
  let c = hash13(i + vec3f(0.0, 1.0, 0.0));
  let d = hash13(i + vec3f(1.0, 1.0, 0.0));
  let e = hash13(i + vec3f(0.0, 0.0, 1.0));
  let g = hash13(i + vec3f(1.0, 0.0, 1.0));
  let h = hash13(i + vec3f(0.0, 1.0, 1.0));
  let k = hash13(i + vec3f(1.0, 1.0, 1.0));
  return mix(mix(mix(a, b, w.x), mix(c, d, w.x), w.y), mix(mix(e, g, w.x), mix(h, k, w.x), w.y), w.z);
}

fn stripN() -> vec3f { return normalize(vec3f(3.3, 0.0, 2.0)); }
fn fillN() -> vec3f { return normalize(vec3f(-3.1, -0.35, -2.9)); }

// Soft rectangle hit: returns (mask, a, b) with a,b in [-1,1] across the panel.
fn rectHit(ro: vec3f, rd: vec3f, c: vec3f, n: vec3f, u: vec3f, hu: f32, hv: f32) -> vec3f {
  let den = dot(rd, n);
  if (den > -1e-4) { return vec3f(0.0); }
  let t = dot(c - ro, n) / den;
  if (t < 0.0) { return vec3f(0.0); }
  let v = normalize(cross(n, u));
  let p = ro + rd * t - c;
  let a = dot(p, u) / hu;
  let b = dot(p, v) / hv;
  let m = (1.0 - smoothstep(0.86, 1.0, abs(a))) * (1.0 - smoothstep(0.86, 1.0, abs(b)));
  return vec3f(m, a, b);
}

// Analytic studio environment as seen from ro along rd.
fn envStudio(ro: vec3f, rd: vec3f) -> vec3f {
  let up = rd.y;
  let wall = mix(vec3f(0.5, 0.495, 0.49), vec3f(0.66, 0.65, 0.64), smoothstep(-0.05, 0.5, up));
  let flo = vec3f(0.52, 0.51, 0.49) * (0.55 + 0.45 * smoothstep(-1.0, -0.15, up));
  var col = mix(flo, wall, smoothstep(-0.14, 0.04, up));
  col *= mix(1.0, 0.35, smoothstep(0.45, 0.95, up));
  // overhead softbox: diffusion panel with hot centre and dark frame
  let sb = rectHit(ro, rd, SB_C, vec3f(0.0, -1.0, 0.0), vec3f(1.0, 0.0, 0.0), 1.5, 1.0);
  if (sb.x > 0.0) {
    let hot = 0.78 + 0.22 * (1.0 - sb.y * sb.y) * (1.0 - sb.z * sb.z);
    col = mix(col, SB_E * hot, sb.x);
  }
  let st = rectHit(ro, rd, ST_C, stripN(), vec3f(0.0, 1.0, 0.0), 1.9, 0.3);
  if (st.x > 0.0) {
    col = mix(col, ST_E * (0.85 + 0.15 * (1.0 - st.z * st.z)), st.x);
  }
  let fc = rectHit(ro, rd, FC_C, fillN(), vec3f(0.0, 1.0, 0.0), 1.3, 1.1);
  if (fc.x > 0.0) {
    col = mix(col, FC_E, fc.x);
  }
  return col;
}

fn areaLight(p: vec3f, n: vec3f, c: vec3f, ln: vec3f, area: f32, e: vec3f) -> vec3f {
  let l = c - p;
  let d2 = dot(l, l);
  let L = l * inverseSqrt(d2);
  return e * max(dot(n, L), 0.0) * max(dot(ln, -L), 0.0) * area / (PI * d2 + area);
}

fn ggx(NoH: f32, a: f32) -> f32 {
  let a2 = a * a;
  let d = NoH * NoH * (a2 - 1.0) + 1.0;
  return a2 / (PI * d * d);
}

fn pbrNeutral(cin: vec3f) -> vec3f {
  var color = cin;
  let startCompression = 0.8 - 0.04;
  let desaturation = 0.15;
  let x = min(color.r, min(color.g, color.b));
  let offset = select(0.04, x - 6.25 * x * x, x < 0.08);
  color -= offset;
  let peak = max(color.r, max(color.g, color.b));
  if (peak < startCompression) { return color; }
  let d = 1.0 - startCompression;
  let newPeak = 1.0 - d * d / (peak + d - startCompression);
  color *= newPeak / peak;
  let g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
  return mix(color, vec3f(newPeak), g);
}

fn fullscreen(vi: u32) -> vec4f {
  let p = vec2f(f32((vi << 1u) & 2u), f32(vi & 2u));
  return vec4f(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

// ---------------------------------------------------------------------------
export const SHADOW_WGSL = COMMON + /* wgsl */ `
@group(0) @binding(0) var<uniform> u: U;
@vertex fn vs(@location(0) pos: vec3f) -> @builtin(position) vec4f {
  return u.lightVP * vec4f(pos, 1.0);
}
`;

// ---------------------------------------------------------------------------
export const BACKGROUND_WGSL = COMMON + /* wgsl */ `
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var shadowMap: texture_depth_2d;
@group(0) @binding(2) var cmpSamp: sampler_comparison;

struct VO { @builtin(position) pos: vec4f, @location(0) world: vec3f, @location(1) n: vec3f };

@vertex fn vs(@location(0) pos: vec3f, @location(1) nrm: vec3f) -> VO {
  var o: VO;
  o.pos = u.viewProj * vec4f(pos, 1.0);
  o.world = pos;
  o.n = nrm;
  return o;
}

fn shadowPCSS(p: vec3f, fc: vec2f) -> f32 {
  let lp = u.lightVP * vec4f(p, 1.0);
  let uv = vec2f(lp.x * 0.5 + 0.5, 0.5 - lp.y * 0.5);
  let z = lp.z;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0 || z >= 1.0) { return 0.0; }
  let size = u.shadowInfo.x;
  let bias = 0.0015;
  let ang = ign(fc) * 2.0 * PI;
  let cs = cos(ang);
  let sn = sin(ang);
  // blocker search
  let searchR = 0.07;
  var sum = 0.0;
  var cnt = 0.0;
  for (var i = 0; i < 20; i++) {
    let fi = f32(i) + 0.5;
    let r = sqrt(fi / 20.0);
    let th = fi * 2.39996;
    let o = vec2f(cos(th), sin(th)) * r;
    let ro = vec2f(o.x * cs - o.y * sn, o.x * sn + o.y * cs) * searchR;
    let tc = clamp(vec2i((uv + ro) * size), vec2i(0), vec2i(i32(size) - 1));
    let d = textureLoad(shadowMap, tc, 0);
    if (d < z - bias) { sum += d; cnt += 1.0; }
  }
  if (cnt < 0.5) { return 0.0; }
  let avgD = sum / cnt;
  let penWorld = (z - avgD) * u.shadowInfo.y * u.shadowInfo.z;
  let rad = clamp(penWorld / (2.0 * u.lightDir.w), 1.5 / size, 0.09);
  var lit = 0.0;
  for (var i = 0; i < 28; i++) {
    let fi = f32(i) + 0.5;
    let r = sqrt(fi / 28.0);
    let th = fi * 2.39996;
    let o = vec2f(cos(th), sin(th)) * r;
    let ro = vec2f(o.x * cs - o.y * sn, o.x * sn + o.y * cs) * rad;
    lit += textureSampleCompareLevel(shadowMap, cmpSamp, uv + ro, z - bias);
  }
  return 1.0 - lit / 28.0;
}

@fragment fn fs(vin: VO) -> @location(0) vec4f {
  let n = normalize(vin.n);
  let p = vin.world;
  // pale cyclorama paper with faint tooth
  var albedo = vec3f(0.80, 0.79, 0.765);
  let grain = vnoise3(p * 110.0) * 0.6 + vnoise3(p * 37.0) * 0.4;
  albedo *= 0.975 + 0.05 * grain;
  let key = areaLight(p, n, SB_C, vec3f(0.0, -1.0, 0.0), 6.0, SB_E);
  let strip = areaLight(p, n, ST_C, stripN(), 2.3, ST_E) * 0.6;
  let fill = areaLight(p, n, FC_C, fillN(), 5.7, FC_E) * 2.0;
  let sh = shadowPCSS(p, vin.pos.xy) * u.params.w;
  // jelly-tinted shadow: light through the slice keeps the flesh colour
  let f = max(u.flesh.rgb, vec3f(0.001));
  let tint = pow(f, vec3f(0.55)) * 0.5 + vec3f(0.05);
  let keyT = mix(vec3f(1.0), tint, sh);
  let amb = vec3f(0.40, 0.40, 0.41) * (0.85 + 0.15 * n.y) * mix(vec3f(1.0), tint * 0.6 + vec3f(0.35), sh * 0.8);
  var col = albedo * (amb + key * keyT + strip + fill);
  // soft photographic falloff toward the far sweep
  col *= 1.0 - 0.1 * smoothstep(3.0, 10.0, length(p.xz - vec2f(0.0, 0.5)));
  return vec4f(col, 1.0);
}
`;

// ---------------------------------------------------------------------------
const JELLY_VS = /* wgsl */ `
struct JO { @builtin(position) pos: vec4f, @location(0) world: vec3f, @location(1) n: vec3f, @location(2) rest: vec3f };
@vertex fn vs(@location(0) pos: vec3f, @location(1) nrm: vec3f, @location(2) rest: vec3f) -> JO {
  var o: JO;
  o.pos = u.viewProj * vec4f(pos, 1.0);
  o.world = pos;
  o.n = nrm;
  o.rest = rest;
  return o;
}
`;

export const BACKFACE_WGSL = COMMON + /* wgsl */ `
@group(0) @binding(0) var<uniform> u: U;
` + JELLY_VS + /* wgsl */ `
@fragment fn fs(vin: JO) -> @location(0) vec4f {
  return vec4f(vin.rest, distance(u.camPos.xyz, vin.world));
}
`;

export const JELLY_WGSL = COMMON + /* wgsl */ `
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var backTex: texture_2d<f32>;
@group(0) @binding(2) var sceneTex: texture_2d<f32>;
@group(0) @binding(3) var samp: sampler;
` + JELLY_VS + /* wgsl */ `

// radial skin depth below the arc surface (follows the rounded bevel)
fn skinDepth(p: vec3f) -> f32 {
  let hz = SLICE_H - BEVEL;
  let az = abs(p.z);
  var rs = SLICE_R;
  if (az > hz) {
    let dz = min(az - hz, BEVEL);
    rs = SLICE_R - BEVEL + sqrt(max(BEVEL * BEVEL - dz * dz, 0.0));
  }
  return rs - length(p.xy);
}

struct Med { sa: vec3f, ss: f32, alb: vec3f, wf: f32 };

fn fleshSigma() -> vec3f {
  return -log(clamp(u.flesh.rgb, vec3f(0.015), vec3f(0.98))) * u.flesh.w;
}

fn medium(p: vec3f) -> Med {
  let rr = length(p.xy);
  let ang = atan2(max(p.y, 0.0), p.x);
  let d = skinDepth(p);
  let wR = 1.0 - smoothstep(RIND_W - 0.012, RIND_W + 0.004, d);
  var wP = (1.0 - smoothstep(RIND_W + PITH_W - 0.02, RIND_W + PITH_W + 0.012, d)) * (1.0 - wR);
  let core = 1.0 - smoothstep(0.045, 0.1, rr);
  wP = max(wP, core * (1.0 - wR));
  let wF = clamp(1.0 - wR - wP, 0.0, 1.0);
  // juice vesicles: elongated radial cells
  let ves = vnoise3(vec3f(ang * 30.0, rr * 7.5, p.z * 11.0));
  let ves2 = vnoise3(vec3f(ang * 63.0, rr * 15.0, p.z * 23.0));
  let v = ves * 0.65 + ves2 * 0.35;
  let sF = fleshSigma() * (0.8 + 0.45 * v);
  var m: Med;
  m.sa = sF * wF + (-log(clamp(u.pith.rgb, vec3f(0.05), vec3f(0.99))) * 1.5) * wP + (-log(clamp(u.rind.rgb, vec3f(0.01), vec3f(0.99))) * 7.0 + vec3f(1.0)) * wR;
  m.ss = (0.9 + 3.2 * v * v) * wF + 26.0 * wP + 46.0 * wR;
  m.alb = u.flesh.rgb * wF + u.pith.rgb * wP + u.rind.rgb * wR;
  m.wf = wF;
  return m;
}

// light reaching the interior (overhead key + ambient + strip rim)
fn inLight(p: vec3f) -> vec3f {
  let top = smoothstep(-0.1, 1.05, p.y);
  return vec3f(1.0, 0.98, 0.95) * (0.42 + 1.05 * top) + vec3f(0.12, 0.13, 0.15) * smoothstep(0.0, 1.0, -p.x);
}

fn seedHit(ro: vec3f, rd: vec3f, ang: f32, rr: f32, z: f32, tBest: ptr<function, f32>, nOut: ptr<function, vec3f>) {
  let e1 = vec3f(cos(ang), sin(ang), 0.0);
  let e2 = vec3f(-sin(ang), cos(ang), 0.0);
  let e3 = vec3f(0.0, 0.0, 1.0);
  let c = e1 * rr + e3 * z;
  let ax = vec3f(0.074, 0.036, 0.03);
  let oc = ro - c;
  let o = vec3f(dot(oc, e1), dot(oc, e2), dot(oc, e3)) / ax;
  let d = vec3f(dot(rd, e1), dot(rd, e2), dot(rd, e3)) / ax;
  let a = dot(d, d);
  let b = dot(o, d);
  let cc = dot(o, o) - 1.0;
  let disc = b * b - a * cc;
  if (disc <= 0.0) { return; }
  let t = (-b - sqrt(disc)) / a;
  if (t > 0.0 && t < *tBest) {
    *tBest = t;
    let nl = (o + d * t) / ax;
    *nOut = normalize(nl.x * e1 + nl.y * e2 + nl.z * e3);
  }
}

@fragment fn fs(vin: JO) -> @location(0) vec4f {
  let camP = u.camPos.xyz;
  let time = u.camPos.w;
  let V = normalize(camP - vin.world);
  var N = normalize(vin.n);
  let ndv0 = dot(N, V);
  if (ndv0 < 0.02) { N = normalize(N + V * (0.02 - ndv0)); }
  let NoV = clamp(dot(N, V), 0.0, 1.0);
  let fc = vin.pos.xy;
  let frontD = distance(camP, vin.world);
  let back = textureLoad(backTex, vec2i(fc), 0);
  var thick = 0.025;
  var restB = vin.rest;
  if (back.w > frontD + 0.002) { thick = back.w - frontD; restB = back.xyz; }
  thick = min(thick, 3.0);

  // --- volume integration through the slice (rest space ray, world-space lengths)
  let STEPS = 20;
  let ds = thick / f32(STEPS);
  let jit = ign(fc);
  let dirR = restB - vin.rest;
  let segR = max(length(dirR), 1e-5);
  let dn = dirR / segR;
  var T = vec3f(1.0);
  var Ls = vec3f(0.0);
  for (var i = 0; i < STEPS; i++) {
    let t = (f32(i) + jit) / f32(STEPS);
    let p = vin.rest + dirR * t;
    let m = medium(p);
    let st = m.sa + vec3f(m.ss);
    let tr = exp(-st * ds);
    let lin = inLight(p);
    Ls += T * (m.ss * m.alb * lin) * (vec3f(1.0) - tr) / max(st, vec3f(1e-4));
    // sugar-crystal glints suspended in the flesh
    let cell = floor(p * 30.0);
    let hv = hash33(cell);
    if (hv.x > 0.982 && m.wf > 0.6) {
      let cp = (cell + vec3f(0.2) + 0.6 * hv) / 30.0;
      let dd = length(cross(cp - vin.rest, dn));
      let spark = exp(-dd * dd / (0.0055 * 0.0055));
      let tw = pow(max(sin(hv.y * 70.0 + dot(V, hv * 2.0 - 1.0) * 26.0 + time * 1.3), 0.0), 10.0);
      Ls += T * spark * (0.06 + 1.5 * tw) * vec3f(1.0, 0.97, 0.9);
    }
    T *= tr;
  }

  let sigEff = (fleshSigma() + vec3f(1.6)) * thick;

  // --- membranes between segments (inset from both faces)
  let milk = mix(u.pith.rgb, vec3f(0.95, 0.93, 0.88), 0.5);
  for (var k = 1; k < 5; k++) {
    let th = f32(k) * PI / 5.0 + 0.03 * sin(f32(k) * 3.7);
    let dk = vec2f(cos(th), sin(th));
    let nk = vec2f(-dk.y, dk.x);
    let den = dot(dirR.xy, nk);
    if (abs(den) > 1e-6) {
      let t = -dot(vin.rest.xy, nk) / den;
      if (t > 0.0 && t < 1.0) {
        let mp = vin.rest + dirR * t;
        let along = dot(mp.xy, dk);
        let rlim = SLICE_R - RIND_W - PITH_W * 0.5;
        let fadeR = smoothstep(0.04, 0.1, along) * (1.0 - smoothstep(rlim - 0.06, rlim, along));
        let fadeZ = 1.0 - smoothstep(SLICE_H - 0.095, SLICE_H - 0.05, abs(mp.z));
        let cosi = abs(dot(dn, vec3f(nk, 0.0)));
        var a = min(0.085 / max(cosi, 0.1), 0.7) * fadeR * fadeZ;
        a *= 0.65 + 0.5 * vnoise3(mp * vec3f(16.0, 16.0, 22.0));
        let att = exp(-sigEff * t);
        Ls += att * a * milk * inLight(mp) * 0.9;
        T *= 1.0 - a * 0.5;
      }
    }
  }

  // --- seeds
  var tS = 1.0;
  var nS = vec3f(0.0, 1.0, 0.0);
  seedHit(vin.rest, dirR, 0.95, 0.30, 0.05, &tS, &nS);
  seedHit(vin.rest, dirR, 2.17, 0.36, -0.06, &tS, &nS);
  seedHit(vin.rest, dirR, 1.60, 0.21, -0.02, &tS, &nS);
  seedHit(vin.rest, dirR, 0.36, 0.42, 0.07, &tS, &nS);
  if (tS < 1.0) {
    let seedCol = vec3f(0.95, 0.91, 0.76);
    let lam = 0.45 + 0.55 * max(dot(nS, normalize(vec3f(0.0, 1.0, 0.25))), 0.0);
    let rimS = pow(1.0 - abs(dot(nS, dn)), 2.0);
    let sc = seedCol * lam * (1.0 - 0.45 * rimS) * inLight(vin.rest + dirR * tS);
    let att = exp(-sigEff * tS);
    let op = 0.78;
    Ls = mix(Ls, Ls * tS + att * sc, op);
    T *= 1.0 - op;
  }

  // --- air bubbles: dark refraction ring, faint bright rim, pin-point highlight
  let Lr = normalize(vec3f(0.0, 1.0, 0.18));
  for (var b = 0; b < 11; b++) {
    let fb = f32(b);
    let hb = hash33(vec3f(fb * 7.13, 3.1, 1.7));
    let ang = 0.22 + hb.x * 2.7;
    let rr = 0.14 + hb.y * 0.62;
    let c = vec3f(cos(ang) * rr, sin(ang) * rr, (hb.z - 0.5) * 0.3);
    let rad = 0.011 + 0.022 * hash13(vec3f(fb, 9.2, 4.4));
    let oc = vin.rest - c;
    let bb = dot(oc, dn);
    let tc = -bb;
    if (tc > 0.0 && tc < segR) {
      let q2 = dot(oc, oc) - bb * bb;
      if (q2 < rad * rad) {
        let q = sqrt(q2) / rad;
        let hitP = vin.rest + dn * (tc - sqrt(rad * rad - q2));
        let nb = (hitP - c) / rad;
        let att = exp(-sigEff * (tc / segR));
        let ring = smoothstep(0.55, 0.92, q);
        let rim = smoothstep(0.86, 0.97, q) * (1.0 - smoothstep(0.97, 1.0, q));
        let spec = pow(max(dot(reflect(dn, nb), Lr), 0.0), 220.0);
        T *= 1.0 - 0.55 * ring;
        Ls *= 1.0 - 0.25 * ring;
        Ls += att * (vec3f(rim * 0.5) + vec3f(spec * 9.0) + vec3f(0.06) * (1.0 - q));
      }
    }
  }

  // --- refraction of the studio through the slice (per-channel IOR)
  let res = u.res.xy;
  let uv0 = fc * u.res.zw;
  let far = thick + 0.7;
  let pStraight = u.viewProj * vec4f(vin.world - V * far, 1.0);
  let sS = pStraight.xy / pStraight.w;
  var bg = vec3f(0.0);
  for (var c = 0; c < 3; c++) {
    let ior = 1.355 + 0.018 * f32(c);
    let rd = refract(-V, N, 1.0 / ior);
    let pR = u.viewProj * vec4f(vin.world + rd * far, 1.0);
    let sR = pR.xy / pR.w;
    let off = (sR - sS) * vec2f(0.5, -0.5);
    let uv = clamp(uv0 + off, vec2f(0.001), vec2f(0.999));
    let s = textureSampleLevel(sceneTex, samp, uv, 0.0).rgb;
    bg[c] = s[c];
  }

  // --- surface: Fresnel studio reflections + key highlight
  let R = reflect(-V, N);
  let F0 = 0.035;
  let F = F0 + (1.0 - F0) * pow(1.0 - NoV, 5.0);
  let refl = envStudio(vin.world, R);
  let Lk = normalize(SB_C - vin.world);
  let Hk = normalize(Lk + V);
  let specK = ggx(max(dot(N, Hk), 0.0), 0.045) * 0.06 * F;

  var jelly = (bg * T + Ls) * (1.0 - F) + refl * F + SB_E * specK;

  // --- glossy rind on the arc (and its thin ring on the faces)
  let dS = skinDepth(vin.rest);
  let rindM = 1.0 - smoothstep(RIND_W - 0.012, RIND_W + 0.003, dS);
  if (rindM > 0.001) {
    let pp = vin.rest * 34.0;
    let e = 0.35;
    let n0 = vnoise3(pp);
    let gx = vnoise3(pp + vec3f(e, 0.0, 0.0)) - n0;
    let gy = vnoise3(pp + vec3f(0.0, e, 0.0)) - n0;
    let gz = vnoise3(pp + vec3f(0.0, 0.0, e)) - n0;
    var g = vec3f(gx, gy, gz) / e;
    g -= N * dot(g, N);
    let Nr = normalize(N - g * 0.05);
    let pores = 0.5 + 0.5 * smoothstep(0.2, 0.8, n0);
    let alb = u.rind.rgb * (0.86 + 0.18 * pores);
    let L1 = Lk;
    let wrap = max((dot(Nr, L1) + 0.35) / 1.35, 0.0);
    let lightK = SB_E * 0.11 * wrap + vec3f(0.42, 0.42, 0.44) * (0.55 + 0.45 * Nr.y)
      + ST_E * 0.03 * max(dot(Nr, normalize(ST_C - vin.world)), 0.0)
      + FC_E * 0.25 * max(dot(Nr, normalize(FC_C - vin.world)), 0.0);
    let NoVr = clamp(dot(Nr, V), 0.0, 1.0);
    let Fr = 0.04 + 0.96 * pow(1.0 - NoVr, 5.0);
    let Rr = reflect(-V, Nr);
    let reflR = envStudio(vin.world, Rr) * mix(0.35, 1.0, pores);
    let H = normalize(L1 + V);
    let spR = ggx(max(dot(Nr, H), 0.0), 0.16) * 0.05;
    let sss = u.rind.rgb * u.rind.rgb * 0.25 * inLight(vin.rest);
    let rindCol = (alb * lightK + sss) * (1.0 - Fr) + reflR * Fr * 1.2 + SB_E * spR * (0.4 + 0.6 * pores);
    jelly = mix(jelly, rindCol, rindM * 0.94);
  }

  return vec4f(jelly, 1.0);
}
`;

// ---------------------------------------------------------------------------
export const BLIT_WGSL = COMMON + /* wgsl */ `
@group(0) @binding(0) var src: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f { return fullscreen(vi); }
@fragment fn fs(@builtin(position) p: vec4f) -> @location(0) vec4f {
  return vec4f(textureLoad(src, vec2i(p.xy), 0).rgb, 1.0);
}
`;

export const LINES_WGSL = COMMON + /* wgsl */ `
@group(0) @binding(0) var<uniform> u: U;
@vertex fn vs(@location(0) pos: vec3f) -> @builtin(position) vec4f { return u.viewProj * vec4f(pos, 1.0); }
@fragment fn fs() -> @location(0) vec4f { return vec4f(0.05, 0.05, 0.06, 0.55); }
`;

export const POST_WGSL = COMMON + /* wgsl */ `
@group(0) @binding(0) var hdr: texture_2d<f32>;
@group(0) @binding(1) var<uniform> u: U;
@vertex fn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4f { return fullscreen(vi); }
fn toSRGB(c: vec3f) -> vec3f {
  let lo = c * 12.92;
  let hi = 1.055 * pow(c, vec3f(1.0 / 2.4)) - 0.055;
  return select(hi, lo, c <= vec3f(0.0031308));
}
@fragment fn fs(@builtin(position) p: vec4f) -> @location(0) vec4f {
  var c = textureLoad(hdr, vec2i(p.xy), 0).rgb * u.params.x;
  let uv = p.xy * u.res.zw;
  let vg = 1.0 - 0.1 * pow(length((uv - 0.5) * vec2f(1.0, 0.85)) * 1.25, 2.4);
  c *= vg;
  c = pbrNeutral(max(c, vec3f(0.0)));
  var s = toSRGB(clamp(c, vec3f(0.0), vec3f(1.0)));
  // triangular dither
  let n = ign(p.xy) + ign(p.xy + vec2f(17.3, 41.7)) - 1.0;
  s += vec3f(n / 255.0);
  return vec4f(s, 1.0);
}
`;

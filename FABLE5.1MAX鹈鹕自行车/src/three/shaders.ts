export const NOISE_GLSL = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(13.7, 7.1);
    a *= 0.5;
  }
  return v;
}
`;

/* ------------------------------------------------------------------ */
/*  Sky dome                                                           */
/* ------------------------------------------------------------------ */
export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = wp.xyz - cameraPosition;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const SKY_FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform float uTime;
uniform float uCloudAmount;
varying vec3 vDir;
${NOISE_GLSL}
void main() {
  vec3 d = normalize(vDir);
  float y = d.y;
  float sd = dot(d, uSunDir);
  float sdp = max(sd, 0.0);

  vec3 zenith  = vec3(0.10, 0.27, 0.60);
  vec3 mid     = vec3(0.50, 0.66, 0.88);
  vec3 horizon = vec3(1.00, 0.70, 0.46);

  float h = clamp(y, 0.0, 1.0);
  vec3 col = mix(horizon, mid, smoothstep(0.0, 0.16, h));
  col = mix(col, zenith, smoothstep(0.12, 0.75, h));
  // warm wash toward the sun, strongest near the horizon
  col = mix(col, vec3(1.0, 0.58, 0.30), pow(sdp, 3.0) * (1.0 - smoothstep(0.0, 0.4, h)) * 0.65);
  col = mix(col, vec3(0.95, 0.72, 0.62), pow(sdp, 1.5) * (1.0 - smoothstep(0.0, 0.7, h)) * 0.25);
  // below the horizon keep the horizon colour (matches the fog)
  col = mix(col, horizon * 0.98, smoothstep(0.0, -0.05, y));

  // sun
  float disc = smoothstep(0.99930, 0.99965, sd);
  float glow = pow(sdp, 80.0) * 1.4 + pow(sdp, 12.0) * 0.30 + pow(sdp, 3.0) * 0.06;
  col += vec3(1.0, 0.82, 0.55) * glow;
  col += vec3(1.0, 0.92, 0.78) * disc * 9.0;

  // clouds
  if (y > 0.005) {
    vec2 p = d.xz / (y + 0.09);
    p = p * 0.55 + vec2(uTime * 0.0035, uTime * 0.0012);
    float f = fbm(p * 1.1);
    float f2 = fbm(p * 2.9 + 4.0);
    float cov = smoothstep(0.56 - uCloudAmount * 0.12, 0.75, f + 0.18 * (f2 - 0.5));
    float fade = smoothstep(0.01, 0.16, y) * (1.0 - smoothstep(0.45, 0.95, y));
    cov *= fade;
    vec3 shade = vec3(0.52, 0.47, 0.60);
    vec3 lit = vec3(1.05, 0.86, 0.70);
    float litness = 0.3 + 0.7 * pow(sdp, 2.0) + 0.35 * (1.0 - cov);
    vec3 cloudCol = mix(shade, lit, clamp(litness, 0.0, 1.0));
    // silver lining
    cloudCol += vec3(1.0, 0.8, 0.6) * pow(sdp, 8.0) * (1.0 - cov) * 0.6;
    col = mix(col, cloudCol, cov * 0.92);
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

/* ------------------------------------------------------------------ */
/*  Ocean                                                              */
/* ------------------------------------------------------------------ */
export const OCEAN_VERT = /* glsl */ `
uniform float uTime;
uniform float uShore;
varying vec3 vWorld;
varying vec3 vNormal;
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float t = uTime;
  float near = smoothstep(0.0, 8.0, uShore - wp.z); // 0 at the shoreline, 1 further out
  float amp = 0.15 + 0.85 * near;
  float p1 = wp.x * 0.9 + t * 1.1;
  float p2 = (wp.x * 0.4 + wp.z * 0.7) + t * 0.8;
  float p3 = (wp.z * 1.7 - wp.x * 0.5) - t * 1.6;
  float p4 = (wp.x * 0.15 - wp.z * 0.25) + t * 0.45;
  float a1 = 0.045 * amp, a2 = 0.07 * amp, a3 = 0.025 * amp, a4 = 0.12 * amp;
  wp.y += sin(p1) * a1 + sin(p2) * a2 + sin(p3) * a3 + sin(p4) * a4;
  float dx = cos(p1) * a1 * 0.9 + cos(p2) * a2 * 0.4 - cos(p3) * a3 * 0.5 + cos(p4) * a4 * 0.15;
  float dz = cos(p2) * a2 * 0.7 + cos(p3) * a3 * 1.7 - cos(p4) * a4 * 0.25;
  vNormal = normalize(vec3(-dx, 1.0, -dz));
  vWorld = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

export const OCEAN_FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform float uTime;
uniform float uShore;
varying vec3 vWorld;
varying vec3 vNormal;
#include <fog_pars_fragment>
${NOISE_GLSL}
void main() {
  float t = uTime;
  vec3 n = normalize(vNormal);
  float r1 = vnoise(vWorld.xz * 5.0 + vec2(t * 0.5, -t * 0.3));
  float r2 = vnoise(vWorld.xz * 9.0 - vec2(t * 0.7, t * 0.4));
  n = normalize(n + vec3(r1 - 0.5, 0.0, r2 - 0.5) * 0.28);
  vec3 v = normalize(cameraPosition - vWorld);
  float ndv = max(dot(n, v), 0.0);
  float fres = 0.03 + 0.97 * pow(1.0 - ndv, 5.0);

  vec3 r = reflect(-v, n);
  float ry = clamp(r.y, 0.0, 1.0);
  vec3 skyH = vec3(1.0, 0.68, 0.45);
  vec3 skyZ = vec3(0.30, 0.52, 0.85);
  vec3 sky = mix(skyH, skyZ, smoothstep(0.0, 0.45, ry));
  float sdr = max(dot(r, uSunDir), 0.0);
  sky += vec3(1.0, 0.72, 0.45) * pow(sdr, 10.0) * 0.8;

  float depth = smoothstep(uShore, uShore - 30.0, vWorld.z);
  vec3 shallow = vec3(0.09, 0.42, 0.46);
  vec3 deep = vec3(0.015, 0.11, 0.24);
  vec3 water = mix(shallow, deep, depth);
  vec3 col = mix(water, sky, fres);

  // sun glitter
  vec3 hv = normalize(uSunDir + v);
  float ndh = max(dot(n, hv), 0.0);
  float spec = pow(ndh, 900.0) * 7.0 + pow(ndh, 80.0) * 0.35;
  col += vec3(1.0, 0.86, 0.66) * spec;

  // foam & shoreline
  float out_ = uShore - vWorld.z;            // metres out from the shoreline
  float band = 1.0 - smoothstep(0.0, 3.0, out_);
  float fn = vnoise(vWorld.xz * vec2(0.7, 1.8) + vec2(0.0, t * 0.5));
  float fn2 = vnoise(vWorld.xz * vec2(2.5, 5.0) - vec2(t * 0.3, 0.0));
  float foam = band * smoothstep(0.30, 0.70, fn * 0.7 + fn2 * 0.3 + band * 0.45);
  col = mix(col, vec3(0.96, 0.95, 0.92), foam * 0.9);

  float alpha = smoothstep(-0.2, 1.4, out_);
  gl_FragColor = vec4(col, alpha);
  #include <fog_fragment>
}
`;

/* ------------------------------------------------------------------ */
/*  Lighthouse beam (soft volumetric cone)                              */
/* ------------------------------------------------------------------ */
export const BEAM_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;
export const BEAM_FRAG = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vec3 v = normalize(cameraPosition - vWorld);
  float edge = pow(abs(dot(normalize(vNormalW), v)), 1.5);
  float along = 1.0 - vUv.y;           // cone geometry: v=1 at the tip
  float a = edge * (1.0 - along) * along * 4.0 * 0.22;
  gl_FragColor = vec4(uColor, a);
}
`;

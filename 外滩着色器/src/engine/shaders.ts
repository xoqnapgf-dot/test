/* All GLSL used by the particle-illustration renderer. */

export const NOISE = /* glsl */ `
float hash11(float p){ p = fract(p*0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y)*p3.z); }
float vnoise2(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  float a = hash21(i), b = hash21(i+vec2(1.0,0.0)), c = hash21(i+vec2(0.0,1.0)), d = hash21(i+vec2(1.0,1.0));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}
float vnoise3(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  float n = dot(i, vec3(1.0, 57.0, 113.0));
  return mix(mix(mix(hash11(n), hash11(n+1.0), f.x), mix(hash11(n+57.0), hash11(n+58.0), f.x), f.y),
             mix(mix(hash11(n+113.0), hash11(n+114.0), f.x), mix(hash11(n+170.0), hash11(n+171.0), f.x), f.y), f.z);
}
float fbm2(vec2 p){ float s = 0.0, a = 0.5; for(int i=0;i<4;i++){ s += a*vnoise2(p); p = p*2.03 + 17.1; a *= 0.5; } return s; }
`;

export const LIGHT = /* glsl */ `
uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSunInt;
uniform vec3 uMoonDir; uniform vec3 uMoonColor; uniform float uMoonInt;
uniform vec3 uAmbSky; uniform vec3 uAmbGround; uniform float uAmbInt;
uniform vec3 uFogColor; uniform float uFogDensity;
vec3 shade(vec3 albedo, vec3 n, float ao){
  float hemi = n.y*0.5 + 0.5;
  vec3 amb = mix(uAmbGround, uAmbSky, hemi) * uAmbInt * ao;
  float ndl = dot(n, uSunDir);
  float ds = max(ndl, 0.0);
  float wrap = clamp(ndl*0.5 + 0.5, 0.0, 1.0) * 0.16;
  vec3 sun = uSunColor * uSunInt * (ds*0.9 + wrap);
  vec3 moon = uMoonColor * uMoonInt * (max(dot(n, uMoonDir), 0.0)*0.8 + 0.1);
  return albedo * (amb + sun + moon);
}
float fogF(float d){ float f = d*uFogDensity; return clamp(1.0 - exp(-f*f), 0.0, 1.0); }
`;

/* ------------------------------------------------------------------ */
/* City / boat particles                                               */
/* ------------------------------------------------------------------ */
export const CITY_VERT = /* glsl */ `
attribute vec3 aColor;
attribute vec3 aEmit;
attribute vec4 aAux; // seed, windowThreshold(>=1.5 none), emitMode, sizeMul
uniform float uTime; uniform float uScale; uniform float uSize; uniform float uAssemble;
uniform float uNight; uniform float uWindows;
varying vec3 vColor; varying float vAlpha; varying float vGlow;
${NOISE}
${LIGHT}
void main(){
  float seed = aAux.x;
  vec3 p = position;
  // --- assembly: particles stream in from a scattered cloud ---
  float delay = clamp(p.y/240.0*0.55 + hash11(seed*91.3)*0.3 + (p.x + 235.0)/480.0*0.15, 0.0, 1.0);
  float k = clamp((uAssemble*1.65 - delay)/0.65, 0.0, 1.0);
  k = k*k*(3.0 - 2.0*k);
  vec3 rnd = vec3(hash11(seed*13.1), hash11(seed*7.7), hash11(seed*3.3)) - 0.5;
  vec3 scatter = p + rnd*vec3(180.0, 140.0, 180.0) + vec3(0.0, 70.0 + 40.0*rnd.y, 0.0);
  p = mix(scatter, p, k);
  // --- living shimmer: every grain breathes a little ---
  float t = uTime;
  p += (1.0 - k*0.85) * 0.09 * vec3(sin(t*0.7 + seed*40.0), sin(t*0.9 + seed*31.0), cos(t*0.6 + seed*23.0));

  vec4 world = modelMatrix * vec4(p, 1.0);
  vec3 n = normalize(mat3(modelMatrix) * normal);
  float ao = mix(0.62, 1.0, smoothstep(0.0, 22.0, position.y));
  vec3 col = shade(aColor, n, ao);

  float mode = aAux.z;
  vec3 em = vec3(0.0);
  if (mode > 0.5 && mode < 1.5) {
    em = aEmit * (0.9 + 0.1*sin(t*0.6 + seed*6.0));
  } else if (mode > 1.5 && mode < 2.5) {
    float w = 0.5 + 0.5*sin(world.y*0.085 - t*1.5 + world.x*0.045 + world.z*0.03);
    em = aEmit * (0.3 + 1.0*w*w);
  } else if (mode > 2.5 && mode < 3.5) {
    em = aEmit * (0.65 + 0.35*sin(t*2.6 + seed*50.0));
  } else if (mode > 3.5) {
    // slow chasing light ring (Pearl spheres)
    float w = 0.5 + 0.5*sin(world.y*0.35 + atan(world.z + 94.0, world.x + 9.0)*3.0 + t*2.2);
    em = aEmit * (0.35 + 0.9*w);
  }
  float glow = 0.0;
  if (aAux.y < 1.5) {
    float lit = smoothstep(aAux.y - 0.05, aAux.y + 0.05, uWindows);
    float cool = step(0.82, fract(seed*7.31));
    vec3 warm = mix(vec3(1.0, 0.66, 0.32), vec3(0.72, 0.86, 1.0), cool);
    float flick = 0.9 + 0.1*sin(t*1.3 + seed*120.0);
    em += warm * lit * 1.25 * flick;
    glow += lit;
  }
  vec4 mv = viewMatrix * world;
  float dist = max(-mv.z, 0.1);
  float f = fogF(dist);
  col = mix(col, uFogColor, f*0.92);
  col += em * uNight * (1.0 - f*0.55);
  glow += length(em) * uNight;

  float tw = 0.86 + 0.14*sin(t*2.1 + seed*90.0);
  vColor = col * tw;
  vGlow = glow;
  float size = uSize * aAux.w * (0.72 + 0.56*hash11(seed*57.7));
  float px = size * uScale / dist;
  vAlpha = clamp(px/1.2, 0.18, 1.0) * mix(0.0, 1.0, smoothstep(0.0, 0.08, uAssemble));
  gl_PointSize = clamp(px, 1.2, 30.0);
  gl_Position = projectionMatrix * mv;
}
`;

export const POINT_FRAG = /* glsl */ `
uniform float uAdd;
varying vec3 vColor; varying float vAlpha; varying float vGlow;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.28, d) * vAlpha;
  float core = 1.0 + (0.25 + 0.5*clamp(vGlow,0.0,1.0)) * (1.0 - smoothstep(0.0, 0.32, d));
  vec3 col = vColor * core;
  gl_FragColor = vec4(col * a, a * (1.0 - uAdd*0.86));
}
`;

/* ------------------------------------------------------------------ */
/* People (instanced point figures)                                    */
/* ------------------------------------------------------------------ */
export const PEOPLE_VERT = /* glsl */ `
attribute float aPart; attribute float aSeed;
attribute vec3 iOffset; attribute float iHeading; attribute float iPhase; attribute vec3 iColor; attribute float iMove; attribute float iScale;
uniform float uTime; uniform float uScale; uniform float uSize; uniform float uNight;
varying vec3 vColor; varying float vAlpha; varying float vGlow;
${NOISE}
${LIGHT}
vec3 rotX(vec3 p, float py, float a){ p.y -= py; float c = cos(a), s = sin(a); p = vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); p.y += py; return p; }
void main(){
  vec3 p = position;
  float sw = sin(iPhase) * 0.62 * iMove;
  if (aPart > 0.5 && aPart < 1.5) p = rotX(p, 0.98, sw);
  else if (aPart > 1.5 && aPart < 2.5) p = rotX(p, 0.98, -sw);
  else if (aPart > 2.5 && aPart < 3.5) p = rotX(p, 1.52, -sw*0.8);
  else if (aPart > 3.5 && aPart < 4.5) p = rotX(p, 1.52, sw*0.8);
  p.y += abs(cos(iPhase)) * 0.07 * iMove;
  p *= iScale;
  float ch = cos(iHeading), sh = sin(iHeading);
  vec3 r = vec3(p.x*ch + p.z*sh, p.y, -p.x*sh + p.z*ch);
  vec3 world = r + iOffset;
  vec3 n = normalize(vec3(normal.x*ch + normal.z*sh, normal.y, -normal.x*sh + normal.z*ch));

  vec3 albedo = iColor;
  if (aPart > 5.5) albedo = vec3(0.07, 0.055, 0.05);
  else if (aPart > 4.5) albedo = vec3(0.86, 0.62, 0.48);
  else if (aPart > 0.5 && aPart < 2.5) albedo = iColor*0.32 + vec3(0.04, 0.045, 0.06);
  else if (aPart > 2.5) albedo = iColor*0.9;
  vec3 col = shade(albedo, n, 1.0);
  // night: figures pick up a soft rim of city light so they read against the dark promenade
  col += (iColor*0.55 + vec3(0.25, 0.22, 0.3)) * uNight * 0.55;
  vec4 mv = viewMatrix * vec4(world, 1.0);
  float dist = max(-mv.z, 0.1);
  col = mix(col, uFogColor, fogF(dist)*0.9);
  vColor = col;
  vGlow = uNight*0.4;
  float px = uSize * (0.75 + 0.5*hash11(aSeed*33.1)) * iScale * uScale / dist;
  vAlpha = clamp(px/1.2, 0.2, 1.0);
  gl_PointSize = clamp(px, 1.2, 26.0);
  gl_Position = projectionMatrix * mv;
}
`;

/* ------------------------------------------------------------------ */
/* Flowing brush ribbons                                                */
/* ------------------------------------------------------------------ */
export const RIBBON_VERT = /* glsl */ `
attribute vec3 aTangent; attribute float aSide; attribute float aU; attribute vec4 aParams; // width, seed, flat, alpha
attribute vec3 aColA; attribute vec3 aColB;
uniform float uTime;
varying vec2 vUv; varying vec3 vColA; varying vec3 vColB; varying float vSeed; varying float vAlpha; varying float vFog; varying float vFlat;
uniform vec3 uFogColor; uniform float uFogDensity;
void main(){
  float u = aU;
  vec3 c = position;
  float seed = aParams.y;
  float flatM = aParams.z;
  float ph = seed*6.2831;
  // the band keeps flowing: travelling waves ride from head to tail
  float amp = u * (1.0 - flatM);
  c.y += sin(u*7.5 - uTime*4.2 + ph) * 0.34 * amp;
  vec3 tang = normalize(aTangent + vec3(1e-4, 0.0, 0.0));
  vec3 lateral = normalize(cross(tang, vec3(0.0, 1.0, 0.0)) + vec3(0.0, 0.0, 1e-4));
  c += lateral * sin(u*5.0 - uTime*3.1 + ph*1.7) * 0.28 * amp;
  vec3 viewDir = normalize(cameraPosition - c);
  vec3 sideBill = normalize(cross(tang, viewDir) + vec3(0.0, 1e-4, 0.0));
  vec3 side = mix(sideBill, lateral, flatM);
  float w = aParams.x * smoothstep(0.0, 0.14, u) * pow(max(1.0 - u, 0.0), 0.65);
  w *= 1.0 + flatM * u * 2.2; // boat wakes spread
  w *= 0.85 + 0.3*sin(u*11.0 + ph - uTime*2.0);
  vec3 pos = c + side * aSide * w;
  vUv = vec2(u, aSide*0.5 + 0.5);
  vColA = aColA; vColB = aColB; vSeed = seed; vAlpha = aParams.w; vFlat = flatM;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float f = -mv.z * uFogDensity; vFog = clamp(1.0 - exp(-f*f), 0.0, 1.0);
  gl_Position = projectionMatrix * mv;
}
`;

export const RIBBON_FRAG = /* glsl */ `
uniform float uTime; uniform float uAdd; uniform float uNight; uniform vec3 uFogColor;
varying vec2 vUv; varying vec3 vColA; varying vec3 vColB; varying float vSeed; varying float vAlpha; varying float vFog; varying float vFlat;
${NOISE}
void main(){
  float u = vUv.x; float v = vUv.y;
  float across = abs(v*2.0 - 1.0);
  // bristle fibres running along the stroke
  float fib = vnoise2(vec2(u*5.0 - uTime*0.7 + vSeed*9.0, v*34.0 + vSeed*21.0));
  float fib2 = vnoise2(vec2(u*16.0 - uTime*1.1, v*70.0 - vSeed*13.0));
  float fibers = fib*0.65 + fib2*0.35;
  // ragged dry-brush edge
  float edgeN = vnoise2(vec2(u*22.0 + vSeed*5.0, vSeed*3.0 + v*2.0));
  float edge = 1.0 - smoothstep(0.55 + 0.35*edgeN, 1.0, across);
  float dry = smoothstep(0.18, 0.62, fibers + (1.0 - across)*0.35 - u*0.25);
  // the tail dissolves into loose grains — stroke becomes particles
  float grain = hash21(floor(vec2(u*110.0, v*9.0)) + vSeed*31.0);
  float dissolve = step(smoothstep(0.35, 1.0, u)*0.95, grain);
  float headFade = smoothstep(0.0, 0.08, u);
  float a = edge * mix(0.35, 1.0, dry) * dissolve * headFade * vAlpha;
  a *= mix(0.92, 0.55, vFlat);
  vec3 col = mix(vColA, vColB, clamp(u*1.15 + (fibers-0.5)*0.35, 0.0, 1.0));
  col *= 0.8 + 0.5*fibers;
  col += vec3(1.0) * pow(1.0 - across, 6.0) * 0.18 * (1.0 + uNight);
  col *= 1.0 + uNight*0.9;
  col = mix(col, uFogColor, vFog*0.85);
  a *= (1.0 - vFog*0.6);
  if (a < 0.003) discard;
  gl_FragColor = vec4(col * a, a * (1.0 - uAdd*0.7));
}
`;

/* ------------------------------------------------------------------ */
/* Water                                                               */
/* ------------------------------------------------------------------ */
export const WATER_VERT = /* glsl */ `
attribute float aSeed;
uniform float uTime; uniform float uScale; uniform float uSize; uniform float uNight;
uniform vec3 uWaterDeep; uniform vec3 uWaterShallow; uniform vec3 uSkyTop; uniform vec3 uSkyHorizon;
uniform sampler2D uRefl; uniform float uAssemble;
varying vec3 vColor; varying float vAlpha; varying float vGlow;
${NOISE}
${LIGHT}
void main(){
  vec3 p = position;
  float t = uTime;
  float flowX = t*2.2;
  float w1 = sin(p.x*0.16 + flowX*0.12 + p.z*0.05);
  float w2 = sin(p.z*0.23 - t*0.9 + p.x*0.07);
  float nn = vnoise3(vec3(p.x*0.07 + t*0.25, p.z*0.09, t*0.2));
  p.y += (w1*0.22 + w2*0.18 + (nn-0.5)*0.7);
  vec3 n = normalize(vec3(-0.16*cos(p.x*0.16 + flowX*0.12 + p.z*0.05)*0.6 - (nn-0.5)*0.35,
                          1.0,
                          -0.23*cos(p.z*0.23 - t*0.9 + p.x*0.07)*0.6 + (vnoise3(vec3(p.z*0.11, t*0.3, p.x*0.05))-0.5)*0.35));
  vec3 V = normalize(cameraPosition - p);
  float fres = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  vec3 base = mix(uWaterDeep, uWaterShallow, 0.15 + fres*0.75);
  vec3 R = reflect(-V, n);
  vec3 sky = mix(uSkyHorizon, uSkyTop, clamp(R.y*1.4, 0.0, 1.0));
  vec3 col = mix(base, sky, fres*0.55);
  col *= mix(0.6, 1.0, uAmbInt);
  float spec = pow(max(dot(R, uSunDir), 0.0), 90.0) * uSunInt;
  float specM = pow(max(dot(R, uMoonDir), 0.0), 160.0) * uMoonInt;
  float glint = step(0.55, hash11(aSeed*17.0 + floor(t*6.0)));
  col += uSunColor * spec * (2.0 + 4.0*glint) + uMoonColor * specM * (3.0 + 5.0*glint);
  // city-light reflections: broken vertical streaks that shimmer
  float wob = n.x*30.0 + (vnoise3(vec3(p.z*0.6, t*1.4, p.x*0.2))-0.5)*6.0;
  float u = clamp((p.x + wob + 235.0)/480.0, 0.0, 1.0);
  vec3 lp = texture2D(uRefl, vec2(u, 0.25)).rgb;
  vec3 lb = texture2D(uRefl, vec2(u, 0.75)).rgb;
  float lookEast = smoothstep(-20.0, 20.0, cameraPosition.z - p.z);
  float nearP = exp(-max(p.z - (-52.0), 0.0)/38.0);
  float nearB = exp(-max(12.0 - p.z, 0.0)/30.0);
  vec3 refl = lp * mix(0.35, 1.0, lookEast) * (0.25 + nearP*1.2) + lb * mix(1.0, 0.3, lookEast) * (0.25 + nearB*1.2);
  float shimmer = 0.35 + 0.9*vnoise3(vec3(p.x*0.5, p.z*1.6 - t*1.8, t*0.8));
  vec3 em = refl * shimmer * uNight * 2.2;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 0.1);
  float f = fogF(dist);
  col = mix(col, uFogColor, f*0.85);
  col += em * (1.0 - f*0.5);
  vColor = col;
  vGlow = length(em);
  float px = uSize * (0.7 + 0.6*hash11(aSeed*7.0)) * uScale / dist;
  vAlpha = clamp(px/1.2, 0.2, 0.95) * smoothstep(0.0, 0.25, uAssemble);
  gl_PointSize = clamp(px, 1.1, 18.0);
  gl_Position = projectionMatrix * mv;
}
`;

/* ------------------------------------------------------------------ */
/* Sky dome                                                            */
/* ------------------------------------------------------------------ */
export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

export const SKY_FRAG = /* glsl */ `
uniform vec3 uSkyTop; uniform vec3 uSkyMid; uniform vec3 uSkyHorizon; uniform vec3 uFogColor;
uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSunInt; uniform vec3 uMoonDir; uniform float uMoonInt;
uniform float uTime; uniform float uNight;
varying vec3 vDir;
${NOISE}
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.28, h));
  col = mix(col, uSkyTop, smoothstep(0.22, 0.95, h));
  col = mix(col, uFogColor, 1.0 - smoothstep(-0.02, 0.06, h));
  // horizon haze band
  col += uSkyHorizon * exp(-abs(h)*22.0) * 0.18;
  // sun
  float s = max(dot(d, uSunDir), 0.0);
  float aboveH = smoothstep(-0.03, 0.025, h);
  float sunVis = smoothstep(-0.12, 0.05, uSunDir.y) * aboveH;
  col += uSunColor * (pow(s, 6.0)*0.28 + pow(s, 48.0)*0.55) * sunVis * (0.4 + 0.6*min(uSunInt, 1.0));
  col += uSunColor * smoothstep(0.99935, 0.99965, s) * 5.0 * sunVis;
  // moon with soft crescent
  float m = max(dot(d, uMoonDir), 0.0);
  float moonVis = smoothstep(-0.05, 0.1, uMoonDir.y) * clamp(uNight*1.2, 0.0, 1.0) * aboveH;
  float disc = smoothstep(0.99955, 0.99975, m);
  vec3 off = normalize(uMoonDir + vec3(0.012, 0.006, 0.0));
  float shadow = smoothstep(0.99962, 0.99982, max(dot(d, off), 0.0));
  col += vec3(0.95, 0.93, 0.85) * disc * (1.0 - shadow*0.85) * 3.0 * moonVis;
  col += vec3(0.5, 0.6, 0.9) * pow(m, 60.0) * 0.25 * moonVis;
  // particle-like stipple: the sky is built from grains too
  vec2 cell = floor(gl_FragCoord.xy / 3.0);
  float g = hash21(cell);
  float lum = dot(col, vec3(0.3, 0.55, 0.15));
  float stip = step(g, 0.5 + 0.4*sin(uTime*0.3 + g*30.0)*0.2);
  col *= 0.94 + 0.1*stip;
  // drifting mist in upper sky
  float mist = fbm2(d.xz/(0.3 + max(h, 0.02))*2.0 + vec2(uTime*0.01, 0.0));
  col += col * (mist - 0.5) * 0.12 * (1.0 - lum*0.2);
  gl_FragColor = vec4(col, 1.0);
}
`;

/* ------------------------------------------------------------------ */
/* Stars / clouds / dust                                               */
/* ------------------------------------------------------------------ */
export const STAR_VERT = /* glsl */ `
attribute float aSeed;
uniform float uTime; uniform float uStars; uniform float uPixelRatio;
varying float vA; varying vec3 vC;
${NOISE}
void main(){
  vec3 d = normalize(position);
  float tw = 0.55 + 0.45*sin(uTime*(1.0 + hash11(aSeed)*3.0) + aSeed*40.0);
  vA = uStars * tw * smoothstep(0.02, 0.2, d.y);
  vC = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.86, 0.7), hash11(aSeed*3.7));
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
  gl_PointSize = (1.0 + 2.2*pow(hash11(aSeed*9.1), 3.0)) * uPixelRatio * 1.3;
}
`;
export const STAR_FRAG = /* glsl */ `
varying float vA; varying vec3 vC;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vA;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vC * a * 1.6, 0.0);
}
`;

export const CLOUD_VERT = /* glsl */ `
attribute vec3 aCenter; attribute float aSeed;
uniform float uTime; uniform float uScale; uniform vec3 uSunDir; uniform float uSunInt;
uniform vec3 uCloudLit; uniform vec3 uCloudShadow; uniform vec3 uSunColor; uniform vec3 uFogColor; uniform float uNight;
varying vec3 vColor; varying float vAlpha;
${NOISE}
void main(){
  vec3 c = aCenter;
  c.x = mod(c.x + uTime*1.6 + 900.0, 1800.0) - 900.0;
  vec3 local = position - aCenter;
  vec3 p = c + local + vec3(0.0, sin(uTime*0.2 + aSeed*10.0)*0.8, 0.0);
  vec3 dir = normalize(local + vec3(0.0, 2.0, 0.0));
  float lit = clamp(dot(dir, normalize(uSunDir + vec3(0.0, 0.25, 0.0)))*0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(uCloudShadow, uCloudLit, lit);
  float rim = pow(clamp(1.0 - abs(dot(dir, uSunDir)), 0.0, 1.0), 4.0);
  col += uSunColor * rim * 0.15 * min(uSunInt, 1.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 1.0);
  float edgeFade = 1.0 - smoothstep(600.0, 900.0, abs(c.x));
  vColor = col;
  vAlpha = (0.16 + 0.22*hash11(aSeed*3.1)) * edgeFade;
  gl_PointSize = clamp((4.0 + 7.0*hash11(aSeed*5.3)) * uScale / dist, 1.0, 64.0);
  gl_Position = projectionMatrix * mv;
}
`;
export const CLOUD_FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d) * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor * a, a);
}
`;

export const DUST_VERT = /* glsl */ `
attribute float aSeed;
uniform float uTime; uniform float uScale; uniform vec3 uDustColor; uniform float uDustAlpha; uniform float uNight;
varying vec3 vColor; varying float vAlpha;
${NOISE}
void main(){
  vec3 p = position;
  float t = uTime*0.12;
  p.x += sin(t*1.3 + aSeed*20.0)*6.0 + t*8.0;
  p.y += sin(t*0.9 + aSeed*13.0)*3.0 + (vnoise3(vec3(p.xz*0.02, t))-0.5)*8.0;
  p.z += cos(t*1.1 + aSeed*17.0)*6.0;
  p.x = mod(p.x + 240.0, 480.0) - 240.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 0.5);
  float tw = 0.4 + 0.6*pow(0.5 + 0.5*sin(uTime*(0.8 + hash11(aSeed)*2.5) + aSeed*50.0), 2.0);
  vColor = uDustColor * (1.0 + uNight*0.8);
  vAlpha = uDustAlpha * tw * smoothstep(4.0, 30.0, dist) * (1.0 - smoothstep(260.0, 420.0, dist));
  gl_PointSize = clamp((0.35 + 0.5*hash11(aSeed*2.3)) * uScale / dist, 1.0, 9.0);
  gl_Position = projectionMatrix * mv;
}
`;
export const DUST_FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor * a, 0.0);
}
`;

/* ------------------------------------------------------------------ */
/* Fireworks                                                           */
/* ------------------------------------------------------------------ */
export const FIRE_VERT = /* glsl */ `
attribute vec3 aOrigin; attribute vec3 aVel; attribute vec4 aInfo; // start, type(0 spark,1 rocket), trailLag, seed
attribute vec3 aColor;
uniform float uTime; uniform float uScale; uniform float uNight;
varying vec3 vColor; varying float vAlpha;
${NOISE}
void main(){
  float start = aInfo.x; float type = aInfo.y; float lag = aInfo.z; float seed = aInfo.w;
  float t = uTime - start - lag;
  vec3 p = aOrigin;
  float alpha = 0.0; vec3 col = aColor;
  float size = 0.6;
  if (type < 0.5) {
    if (t > 0.0 && t < 3.2) {
      float k = 1.6;
      vec3 disp = aVel * (1.0 - exp(-k*t)) / k;
      disp.y -= 2.6 * t * t;
      p = aOrigin + disp;
      float life = 1.0 - smoothstep(1.4, 3.2, t + hash11(seed)*0.5);
      float crackle = 0.6 + 0.4*step(0.5, hash11(seed*7.0 + floor(uTime*14.0)));
      alpha = life * mix(1.0, crackle, smoothstep(1.0, 2.0, t)) * (1.0 - lag*3.0);
      col = mix(vec3(1.0, 0.95, 0.85), aColor, smoothstep(0.0, 0.35, t)) * (2.2 + 1.2*(1.0 - smoothstep(0.0, 0.3, t)));
      size = 0.75 * (1.0 - lag*2.5);
    }
  } else {
    float tr = t + 1.1; // rocket rises during [-1.1, 0]
    if (tr > 0.0 && tr < 1.1) {
      float e = 1.0 - pow(1.0 - tr/1.1, 2.0);
      p = vec3(aOrigin.x, mix(0.5, aOrigin.y, e), aOrigin.z) + vec3(sin(tr*20.0 + seed)*0.15, 0.0, 0.0);
      alpha = (1.0 - lag*3.0);
      col = vec3(1.0, 0.8, 0.5) * 2.4;
      size = 0.55;
    }
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 0.5);
  vColor = col * (0.55 + 0.45*uNight);
  vAlpha = alpha;
  gl_PointSize = alpha > 0.0 ? clamp(size * uScale / dist, 1.0, 22.0) : 0.0;
  gl_Position = projectionMatrix * mv;
}
`;
export const FIRE_FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor * a, 0.0);
}
`;

/* ------------------------------------------------------------------ */
/* Cars on Zhongshan East 1st Road                                     */
/* ------------------------------------------------------------------ */
export const CAR_VERT = /* glsl */ `
attribute vec4 aCar;   // laneZ, dir, speed, x0
attribute vec4 aLocal; // lx, ly, lz, type (0 body, 1 head, 2 tail, 3 streak)
attribute vec3 aColor; attribute float aSeed;
uniform float uTime; uniform float uScale; uniform float uSize; uniform float uNight; uniform float uAssemble;
varying vec3 vColor; varying float vAlpha; varying float vGlow;
${NOISE}
${LIGHT}
void main(){
  float dir = aCar.y;
  float L = 250.0;
  float x = mod(aCar.w + dir*aCar.z*uTime + L*10.0, L) - 125.0;
  vec3 p = vec3(x + aLocal.x*dir, aLocal.y, aCar.x + aLocal.z);
  float type = aLocal.w;
  vec3 col = shade(aColor, vec3(0.0, 1.0, 0.0), 1.0);
  float a = 1.0;
  float glow = 0.0;
  if (type > 0.5 && type < 1.5) { col += vec3(1.0, 0.95, 0.85) * (0.4 + 2.2*uNight); glow = uNight; }
  else if (type > 1.5 && type < 2.5) { col += vec3(1.0, 0.12, 0.08) * (0.3 + 2.0*uNight); glow = uNight; }
  else if (type > 2.5) {
    // long-exposure light streak trailing behind (night only)
    float k = aLocal.x; // negative offset
    a = uNight * smoothstep(-9.0, -1.5, k) * 0.8;
    col = (dir > 0.0 ? vec3(1.0, 0.18, 0.1) : vec3(1.0, 0.9, 0.75)) * 1.8;
    glow = uNight;
  }
  float edge = 1.0 - smoothstep(110.0, 125.0, abs(x));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 0.1);
  col = mix(col, uFogColor, fogF(dist)*0.85);
  vColor = col; vGlow = glow;
  float px = uSize * uScale / dist;
  vAlpha = a * edge * clamp(px/1.2, 0.2, 1.0) * smoothstep(0.5, 1.0, uAssemble);
  gl_PointSize = clamp(px, 1.0, 20.0);
  gl_Position = projectionMatrix * mv;
}
`;

/* ------------------------------------------------------------------ */
/* Final grade: vignette, film grain, time-of-day tint                 */
/* ------------------------------------------------------------------ */
export const GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRes: { value: [1, 1] },
    uTint: { value: [1, 1, 1] },
    uGrain: { value: 0.035 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes; uniform vec3 uTint; uniform float uGrain;
    varying vec2 vUv;
    float h(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y)*p3.z); }
    void main(){
      vec2 q = vUv - 0.5;
      // very light chromatic fringe toward the corners
      float r2 = dot(q, q);
      vec3 c;
      c.r = texture2D(tDiffuse, vUv + q*r2*0.006).r;
      c.g = texture2D(tDiffuse, vUv).g;
      c.b = texture2D(tDiffuse, vUv - q*r2*0.006).b;
      float vig = smoothstep(0.98, 0.22, length(q*vec2(1.0, 0.9)));
      c *= mix(0.74, 1.0, vig);
      c = mix(c, c*uTint, 0.22);
      float g = h(vUv*uRes + fract(uTime*7.0)*311.0) - 0.5;
      c += g * uGrain;
      gl_FragColor = vec4(c, 1.0);
    }
  `,
};

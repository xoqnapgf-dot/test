// ───────────────────────────────── shared GLSL ─────────────────────────────────
export const NOISE_GLSL = /* glsl */ `
float hash13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vnoise(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  float n000 = hash13(i), n100 = hash13(i+vec3(1,0,0)), n010 = hash13(i+vec3(0,1,0)), n110 = hash13(i+vec3(1,1,0));
  float n001 = hash13(i+vec3(0,0,1)), n101 = hash13(i+vec3(1,0,1)), n011 = hash13(i+vec3(0,1,1)), n111 = hash13(i+vec3(1,1,1));
  return mix(mix(mix(n000,n100,f.x),mix(n010,n110,f.x),f.y), mix(mix(n001,n101,f.x),mix(n011,n111,f.x),f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for(int i=0;i<5;i++){ s += a*vnoise(p); p = p*2.03+vec3(1.7,9.2,3.1); a *= 0.5; } return s; }
float fbm3(vec3 p){ float a = 0.5, s = 0.0; for(int i=0;i<3;i++){ s += a*vnoise(p); p = p*2.03+vec3(1.7,9.2,3.1); a *= 0.5; } return s / 0.875; }
`;

// ───────────────────────────────── Earth surface ─────────────────────────────────
export const EARTH_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vN;
varying vec3 vObjN;
varying vec3 vPos;
void main(){
  vUv = uv;
  vObjN = normalize(position);
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const EARTH_FRAG = /* glsl */ `
uniform sampler2D uDay;
uniform sampler2D uNight;
uniform sampler2D uWater;
uniform sampler2D uTopo;
uniform sampler2D uClouds;
uniform sampler2D uOverlay;
uniform sampler2D uVintage;
uniform sampler2D uIdMap;
uniform vec3 uSunDir;
uniform vec3 uAxis;
uniform vec3 uKeyDir;
uniform vec3 uFillDir;
uniform vec2 uTopoTexel;
uniform float uMix;        // 0 = satellite planet, 1 = antique globe
uniform float uTime;
uniform float uCloudOffset;
uniform float uShowBorders;
uniform float uShowGrid;
uniform float uShowNight;
uniform float uShowClouds;
uniform float uHover;
uniform float uSelected;
uniform float uRelief;

varying vec2 vUv;
varying vec3 vN;
varying vec3 vObjN;
varying vec3 vPos;

${NOISE_GLSL}

float topo(vec2 uv){ return texture2D(uTopo, uv).r; }

void main(){
  vec2 uv = vUv;
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vPos);
  float lat = (uv.y - 0.5) * 3.14159265;
  float coslat = max(cos(lat), 0.08);

  // local tangent frame (east / north) in world space
  vec3 T = cross(uAxis, N);
  T = length(T) < 1e-4 ? vec3(1.0,0.0,0.0) : normalize(T);
  vec3 B = normalize(cross(N, T));

  // ── terrain gradient from SRTM-derived topology ──
  vec2 d = uTopoTexel;
  float hL = topo(uv - vec2(d.x, 0.0)), hR = topo(uv + vec2(d.x, 0.0));
  float hD = topo(uv - vec2(0.0, d.y)), hU = topo(uv + vec2(0.0, d.y));
  float h0 = topo(uv);
  vec2 grad = vec2((hR - hL) / coslat, (hU - hD));
  // high-frequency micro relief so close-ups never look flat
  float micro = fbm3(vObjN * 180.0) - 0.5;
  float microB = fbm3(vObjN * 180.0 + vec3(0.0, 0.004, 0.0)) - 0.5;
  float microE = fbm3(vObjN * 180.0 + vec3(0.004, 0.0, 0.0)) - 0.5;

  float water = texture2D(uWater, uv).r;
  float land = 1.0 - water;

  vec3 Nb = normalize(N - (grad.x * T + grad.y * B) * 2.6 * uRelief - land * (vec3(microE - micro) * T + vec3(microB - micro) * B) * 0.35);

  // ═══════════════════ SATELLITE PLANET ═══════════════════
  vec3 L = normalize(uSunDir);
  float ndl = dot(N, L);
  float ndlB = dot(Nb, L);
  float dayF = smoothstep(-0.08, 0.20, ndl);

  vec3 day = texture2D(uDay, uv).rgb;
  // gentle grading: richer oceans, crisper land, less muddy deserts
  float lum = dot(day, vec3(0.2126, 0.7152, 0.0722));
  day = mix(vec3(lum), day, 1.18);
  day = mix(day, day * vec3(0.78, 0.98, 1.22) + vec3(0.0, 0.004, 0.012), water);
  day *= 1.0 + land * micro * 0.18;

  float cloudsHere = texture2D(uClouds, uv + vec2(uCloudOffset, 0.0)).r;
  vec2 sunUV = vec2(dot(L, T) / coslat, dot(L, B));
  float cloudShadow = texture2D(uClouds, uv + vec2(uCloudOffset, 0.0) + sunUV * 0.0045).r;

  vec3 sunCol = mix(vec3(1.0, 0.42, 0.18), vec3(1.0, 0.97, 0.92), smoothstep(-0.02, 0.38, ndl));
  float lambert = clamp(ndlB * 1.05 + 0.02, 0.0, 1.0) * dayF;
  vec3 planet = day * sunCol * lambert * 2.55;
  planet *= 1.0 - smoothstep(0.1, 0.9, cloudShadow) * 0.5 * uShowClouds * dayF;

  // ocean specular glint with procedural wave normals
  vec3 waveN = normalize(N + (vec3(fbm3(vObjN * 420.0 + uTime * 0.05), fbm3(vObjN * 420.0 + 7.1 - uTime * 0.04), fbm3(vObjN * 420.0 + 3.3)) - 0.5) * 0.10);
  vec3 H = normalize(L + V);
  float nh = max(dot(waveN, H), 0.0);
  float nv = max(dot(N, V), 0.0);
  float fres = 0.02 + 0.98 * pow(1.0 - nv, 5.0);
  float spec = pow(nh, 260.0) * 6.0 + pow(nh, 32.0) * 0.28 + pow(nh, 6.0) * 0.05;
  planet += sunCol * spec * water * smoothstep(-0.02, 0.15, ndl) * (1.0 - cloudsHere * uShowClouds * 0.85) * (0.6 + fres);
  // ocean sky reflection (Fresnel)
  planet += vec3(0.10, 0.22, 0.45) * fres * water * dayF * 0.35;

  // city lights (Black Marble) on the night side, dimmed under cloud
  vec3 night = texture2D(uNight, uv).rgb;
  float lights = smoothstep(0.03, 0.9, dot(night, vec3(0.3, 0.5, 0.2)));
  vec3 cityCol = mix(vec3(1.0, 0.55, 0.22), vec3(1.0, 0.86, 0.62), lights);
  vec3 nightCol = cityCol * pow(lights, 1.25) * 2.6 + night * 0.04;
  planet += nightCol * (1.0 - dayF) * uShowNight * (1.0 - cloudsHere * uShowClouds * 0.7);
  // faint moon/airglow so the night side is not pure black
  planet += day * vec3(0.10, 0.14, 0.24) * 0.05 * (1.0 - dayF);

  // atmospheric rim + aerial perspective
  float rim = pow(1.0 - nv, 2.6);
  vec3 atmoCol = mix(vec3(1.0, 0.36, 0.12), vec3(0.32, 0.58, 1.0), smoothstep(-0.12, 0.42, ndl));
  float atmoLit = smoothstep(-0.32, 0.25, ndl);
  planet = mix(planet, atmoCol * 0.9 * atmoLit, rim * 0.55);
  planet += atmoCol * pow(1.0 - nv, 5.0) * atmoLit * 0.9;
  // twilight band
  planet += vec3(1.0, 0.35, 0.12) * exp(-pow(ndl / 0.06, 2.0)) * 0.05;

  // overlays (borders / coast / graticule)
  vec4 ov = texture2D(uOverlay, uv);
  float nightness = 1.0 - dayF;
  planet += vec3(1.0, 0.80, 0.48) * ov.r * uShowBorders * (0.22 + 0.55 * nightness);
  planet += vec3(0.62, 0.80, 1.0) * ov.g * uShowBorders * (0.06 + 0.14 * nightness);
  planet += vec3(0.55, 0.75, 1.0) * ov.b * uShowGrid * (0.10 + 0.16 * nightness);

  // ═══════════════════ ANTIQUE LIBRARY GLOBE ═══════════════════
  vec3 vint = texture2D(uVintage, uv).rgb;
  vec3 Nv = normalize(N - (grad.x * T + grad.y * B) * 5.0 * land);   // raised-relief print
  vec3 K = normalize(uKeyDir);
  vec3 F = normalize(uFillDir);
  float kd = max(dot(Nv, K), 0.0);
  float fd = max(dot(Nv, F), 0.0);
  float hemi = 0.5 + 0.5 * dot(Nv, vec3(0.0, 1.0, 0.0));
  vec3 globe = vint * (vec3(0.16, 0.14, 0.12) + vec3(0.20, 0.18, 0.16) * hemi + vec3(1.0, 0.92, 0.80) * kd * 1.05 + vec3(0.55, 0.62, 0.75) * fd * 0.32);
  // lacquer / varnish clear-coat
  float vf = 0.04 + 0.96 * pow(1.0 - nv, 5.0);
  vec3 Hk = normalize(K + V);
  vec3 Hf = normalize(F + V);
  float ks = pow(max(dot(N, Hk), 0.0), 700.0) * 5.0 + pow(max(dot(N, Hk), 0.0), 70.0) * 0.16;
  float fs = pow(max(dot(N, Hf), 0.0), 400.0) * 1.2;
  vec3 R = reflect(-V, N);
  vec3 env = mix(vec3(0.05, 0.035, 0.025), vec3(0.42, 0.38, 0.34), smoothstep(-0.25, 0.7, R.y));
  env += vec3(1.0, 0.95, 0.88) * smoothstep(0.90, 0.97, dot(R, normalize(vec3(-0.5, 0.75, 0.45)))) * 1.6; // softbox
  env += vec3(0.7, 0.8, 1.0) * smoothstep(0.93, 0.985, dot(R, normalize(vec3(0.85, 0.25, -0.4)))) * 0.6; // window
  globe += vec3(1.0, 0.95, 0.86) * ks + vec3(0.8, 0.86, 1.0) * fs + env * vf * 0.85;
  globe *= 1.0 - 0.08 * h0 * land; // ink pools in valleys slightly

  // ═══════════════════ country highlight ═══════════════════
  float id = floor(texture2D(uIdMap, uv).r * 255.0 + 0.5);
  float hov = (uHover > 0.5 && abs(id - uHover) < 0.5) ? 1.0 : 0.0;
  float sel = (uSelected > 0.5 && abs(id - uSelected) < 0.5) ? 1.0 : 0.0;
  float pulse = 0.65 + 0.35 * sin(uTime * 3.2);
  planet = mix(planet, planet * 1.25 + vec3(0.05, 0.09, 0.14) * (0.4 + nightness), hov * 0.8);
  planet = mix(planet, planet * 1.15 + vec3(0.22, 0.15, 0.04) * pulse, sel * 0.75);
  globe = mix(globe, globe * 1.12 + vec3(0.06, 0.05, 0.02), hov * 0.9);
  globe = mix(globe, globe * vec3(1.15, 1.02, 0.80) + vec3(0.10, 0.05, 0.0) * pulse, sel);

  // ═══════════════════ burning-paper dissolve between styles ═══════════════════
  float reveal = uMix;
  float edge = 0.0;
  if (uMix > 0.001 && uMix < 0.999) {
    float field = 0.62 * (0.5 - 0.5 * vObjN.y) + 0.38 * fbm(vObjN * 3.2 + 4.0);
    float m = uMix * 1.24 - 0.12;
    reveal = 1.0 - smoothstep(m - 0.035, m + 0.035, field);
    edge = 1.0 - abs(reveal * 2.0 - 1.0);
  }
  vec3 col = mix(planet, globe, reveal);
  col += vec3(1.0, 0.55, 0.16) * pow(edge, 1.6) * 3.2;

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ───────────────────────────────── Clouds ─────────────────────────────────
export const CLOUD_FRAG = /* glsl */ `
uniform sampler2D uClouds;
uniform vec3 uSunDir;
uniform vec3 uAxis;
uniform float uOpacity;
uniform vec2 uTexel;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vObjN;
varying vec3 vPos;
void main(){
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vPos);
  vec3 L = normalize(uSunDir);
  float c = texture2D(uClouds, vUv).r;
  float a = smoothstep(0.06, 0.85, c);
  float lat = (vUv.y - 0.5) * 3.14159265;
  vec3 T = cross(uAxis, N); T = length(T) < 1e-4 ? vec3(1,0,0) : normalize(T);
  vec3 B = normalize(cross(N, T));
  float cx = texture2D(uClouds, vUv + vec2(uTexel.x, 0.0)).r - texture2D(uClouds, vUv - vec2(uTexel.x, 0.0)).r;
  float cy = texture2D(uClouds, vUv + vec2(0.0, uTexel.y)).r - texture2D(uClouds, vUv - vec2(0.0, uTexel.y)).r;
  vec3 Nc = normalize(N - (cx / max(cos(lat), 0.1) * T + cy * B) * 1.6);
  float ndl = dot(N, L);
  float lit = clamp(dot(Nc, L) * 0.8 + 0.25, 0.0, 1.0) * smoothstep(-0.12, 0.14, ndl);
  vec3 sunCol = mix(vec3(1.0, 0.45, 0.22), vec3(1.0), smoothstep(-0.02, 0.35, ndl));
  vec3 col = sunCol * lit * 1.32 * mix(0.80, 1.0, c);
  col += vec3(0.05, 0.07, 0.12) * 0.12; // night ambient
  float nv = max(dot(N, V), 0.0);
  a *= smoothstep(0.0, 0.25, nv) * 0.94 + 0.06;
  gl_FragColor = vec4(col, a * uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ───────────────────────────────── Atmosphere shell ─────────────────────────────────
export const ATMO_VERT = /* glsl */ `
varying vec3 vPos;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;
export const ATMO_FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform float uOpacity;
uniform float uPlanetR;
uniform float uAtmoR;
varying vec3 vPos;
void main(){
  vec3 rd = normalize(vPos - cameraPosition);
  float tca = dot(-cameraPosition, rd);
  vec3 cp = cameraPosition + rd * tca;
  float dist = length(cp);
  float h = clamp((dist - uPlanetR) / (uAtmoR - uPlanetR), 0.0, 1.0);
  float dens = exp(-h * 5.2) * (1.0 - h);
  vec3 L = normalize(uSunDir);
  float mu = dot(normalize(cp), L);
  float lit = smoothstep(-0.42, 0.32, mu);
  vec3 col = mix(vec3(1.0, 0.34, 0.10), vec3(0.30, 0.56, 1.0), smoothstep(-0.18, 0.45, mu));
  col = mix(col, vec3(0.62, 0.80, 1.0), smoothstep(0.5, 1.0, mu) * 0.4);
  float forward = pow(max(dot(rd, L), 0.0), 12.0);
  col += vec3(1.0, 0.72, 0.42) * forward * 1.6 * smoothstep(-0.3, 0.2, mu);
  vec3 outc = col * dens * lit * 1.9;
  gl_FragColor = vec4(outc * uOpacity, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ───────────────────────────────── Sky / studio backdrop ─────────────────────────────────
export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
varying vec2 vUv;
void main(){
  vDir = normalize(position);
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * wp;
  gl_Position.z = gl_Position.w; // push to far plane
}
`;
export const SKY_FRAG = /* glsl */ `
uniform sampler2D uSky;
uniform float uMix;
uniform vec3 uSunDir;
varying vec3 vDir;
varying vec2 vUv;
${NOISE_GLSL}
void main(){
  vec3 d = normalize(vDir);
  vec3 stars = texture2D(uSky, vUv).rgb;
  stars = pow(stars, vec3(1.35)) * 0.85;
  // faint nebular dust band
  float neb = fbm(d * 2.4 + 3.0);
  float band = exp(-pow(dot(d, normalize(vec3(0.3, 0.9, 0.3))) / 0.32, 2.0));
  vec3 space = stars + vec3(0.12, 0.08, 0.20) * pow(neb, 3.0) * band * 0.6 + vec3(0.006, 0.008, 0.016);
  // sun-side glow in space
  space += vec3(1.0, 0.75, 0.5) * pow(max(dot(d, normalize(uSunDir)), 0.0), 64.0) * 0.12;

  // warm dark studio backdrop (paper-sweep look)
  float y = d.y;
  vec3 top = vec3(0.115, 0.098, 0.085);
  vec3 mid = vec3(0.075, 0.060, 0.050);
  vec3 bot = vec3(0.028, 0.022, 0.019);
  vec3 studio = mix(bot, mid, smoothstep(-0.6, 0.0, y));
  studio = mix(studio, top, smoothstep(0.0, 0.8, y));
  studio += vec3(0.07, 0.05, 0.035) * pow(max(dot(d, normalize(vec3(-0.4, 0.35, 0.85))), 0.0), 6.0);
  studio *= 0.94 + 0.06 * vnoise(d * 300.0);
  gl_FragColor = vec4(mix(space, studio, uMix), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// ───────────────────────────────── Point stars ─────────────────────────────────
export const STAR_VERT = /* glsl */ `
attribute float aSize;
attribute vec3 aColor;
attribute float aPhase;
uniform float uTime;
uniform float uPixelRatio;
varying vec3 vColor;
varying float vTw;
void main(){
  vColor = aColor;
  vTw = 0.7 + 0.3 * sin(uTime * (0.6 + aPhase * 2.0) + aPhase * 40.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_Position.z = gl_Position.w * 0.99999;
  gl_PointSize = aSize * uPixelRatio;
}
`;
export const STAR_FRAG = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
varying float vTw;
void main(){
  vec2 p = gl_PointCoord - 0.5;
  float r = length(p);
  float core = exp(-r * r * 60.0);
  float halo = exp(-r * r * 12.0) * 0.25;
  float a = (core + halo) * vTw * uOpacity;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vColor * a, a);
}
`;

// ───────────────────────────────── Final grade (vignette / grain / CA) ─────────────────────────────────
export const GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.32 },
    uGrain: { value: 0.035 },
    uRes: { value: [1, 1] },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 off = c * r2 * 0.006;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv - off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv + off).b;
      col *= 1.0 - uVignette * smoothstep(0.08, 0.62, r2 * 1.6);
      float g = h(vUv * 1000.0 + fract(uTime) * 91.7) - 0.5;
      col += g * uGrain * (0.4 + 0.6 * (1.0 - dot(col, vec3(0.333))));
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

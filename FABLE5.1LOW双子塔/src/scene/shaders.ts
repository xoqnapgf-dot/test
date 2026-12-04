// All GLSL for the scene. Everything reads from a shared set of "day" uniforms so
// the whole picture shifts together as the hour changes.

export const COMMON = /* glsl */ `
  float hash11(float p){ p = fract(p*0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
  float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
  float vnoise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
    float a = hash12(i), b = hash12(i+vec2(1.0,0.0)), c = hash12(i+vec2(0.0,1.0)), d = hash12(i+vec2(1.0,1.0));
    return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
  }
  float fbm(vec2 p){
    float v = 0.0; float a = 0.5;
    for(int i=0;i<4;i++){ v += a*vnoise(p); p = p*2.03 + 17.1; a *= 0.5; }
    return v;
  }
`;

/* ------------------------------------------------------------------ SKY */
export const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main(){
    vDir = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

export const SKY_FRAG = /* glsl */ `
  precision highp float;
  ${COMMON}
  varying vec3 vDir;
  uniform vec3 uTop, uMid, uBottom, uGlow, uSunColor, uSunDir, uMoonDir;
  uniform float uSunI, uStars, uTime;
  void main(){
    vec3 d = normalize(vDir);
    float y = d.y;
    vec3 col = mix(uBottom, uMid, smoothstep(0.0, 0.22, y));
    col = mix(col, uTop, smoothstep(0.18, 0.7, y));
    // below the horizon fades into the bottom tone (ground covers most of it)
    col = mix(uBottom * 0.75, col, smoothstep(-0.25, 0.0, y));

    // horizon glow leaning toward the sun's azimuth, strongest when sun is low
    vec2 dh = normalize(d.xz + 1e-4);
    vec2 sh = normalize(uSunDir.xz + 1e-4);
    float toSun = dot(dh, sh) * 0.5 + 0.5;
    float lowSun = 1.0 - smoothstep(0.15, 0.6, uSunDir.y);
    float glow = pow(toSun, 4.0) * exp(-max(y, 0.0) * 5.5) * lowSun * smoothstep(-0.35, 0.0, uSunDir.y);
    col += uGlow * glow * 0.55;

    // painterly cloud-wash in the upper sky (very subtle, keeps gradient from being flat)
    float wash = fbm(vec2(atan(d.z, d.x) * 3.0 + uTime * 0.01, y * 6.0));
    col *= 1.0 + (wash - 0.5) * 0.08;

    // sun disc + halo
    float sd = dot(d, uSunDir);
    float disc = smoothstep(0.99935, 0.99975, sd);
    float halo = pow(max(sd, 0.0), 90.0) * 0.55 + pow(max(sd, 0.0), 10.0) * 0.14;
    float sunVis = smoothstep(-0.1, 0.04, uSunDir.y);
    col += uSunColor * (disc * 1.8 + halo) * sunVis * (0.4 + 0.6 * uSunI);

    // moon
    float md = dot(d, uMoonDir);
    float moon = smoothstep(0.99915, 0.99945, md);
    float mhalo = pow(max(md, 0.0), 70.0) * 0.22;
    float moonVis = smoothstep(-0.05, 0.1, uMoonDir.y) * uStars;
    col += vec3(0.85, 0.9, 1.0) * (moon * 1.3 + mhalo) * moonVis;

    // dithering against banding
    col += (hash12(gl_FragCoord.xy + uTime) - 0.5) * (1.5 / 255.0);
    gl_FragColor = vec4(col, 1.0);
  }
`;

/* ------------------------------------------------------------- PARTICLES */
// Shared "day" uniform block declaration
export const DAY_UNIFORMS = /* glsl */ `
  uniform float uTime, uDpr, uSize;
  uniform vec3 uSunDir, uSunColor, uAmbientColor, uSkyTop, uFogColor, uWaterTint;
  uniform float uSunI, uAmbient, uWindows, uFogNear, uFogFar, uNight;
`;

export const PARTICLE_VERT = /* glsl */ `
  precision highp float;
  ${COMMON}
  ${DAY_UNIFORMS}
  attribute vec3 aNormal;
  attribute vec3 aColor;
  attribute float aSeed;
  attribute vec4 aData; // x: kind (0 building, 1 land, 2 water, 3 emissive), y: height frac, z: window flag, w: size scale
  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlow;

  void main(){
    vec3 pos = position;
    vec3 n = aNormal;
    float kind = aData.x;
    float spec = 0.0;

    if (kind < 0.5) {
      // facade particle: tiny breathing drift along normal so the surface shimmers
      pos += n * sin(uTime * 1.3 + aSeed * 6.2831) * 0.05;
    } else if (kind > 1.5 && kind < 2.5) {
      // water: layered waves
      float w1 = sin(pos.x * 0.35 + uTime * 0.9 + aSeed * 2.0);
      float w2 = sin(pos.z * 0.27 - uTime * 0.7 + pos.x * 0.11);
      float w3 = vnoise(pos.xz * 0.08 + uTime * 0.12);
      pos.y += (w1 * 0.35 + w2 * 0.3 + w3 * 0.6) * 0.5;
      n = normalize(vec3(-0.25 * cos(pos.x * 0.35 + uTime * 0.9), 1.0, -0.2 * cos(pos.z * 0.27 - uTime * 0.7)));
    }

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    float dist = -mv.z;
    gl_Position = projectionMatrix * mv;
    float ps = uSize * aData.w * uDpr * (420.0 / max(dist, 1.0));
    gl_PointSize = clamp(ps, 1.6 * uDpr, 11.0 * uDpr);

    // lighting
    vec3 viewDir = normalize(cameraPosition - pos);
    float diff = max(dot(n, uSunDir), 0.0);
    float skyF = n.y * 0.5 + 0.5;
    vec3 ambient = uAmbientColor * uAmbient * (0.65 + 0.45 * skyF);
    vec3 direct = uSunColor * diff * uSunI;
    // a touch of sky fill on the top-facing side
    ambient += uSkyTop * skyF * 0.15 * uAmbient;
    vec3 col = aColor * (ambient * 1.0 + direct * 0.72);

    if (kind > 1.5 && kind < 2.5) {
      // water: reflect sky colour + sun glitter
      vec3 r = reflect(-viewDir, n);
      spec = pow(max(dot(r, uSunDir), 0.0), 140.0) * uSunI * 0.9 * step(0.55, fract(aSeed * 5.3));
      float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 2.0);
      col = mix(uWaterTint, uSkyTop, fres * 0.5) * (0.5 + 0.6 * uAmbient) + uSunColor * spec;
      col += uSunColor * diff * 0.08;
    }

    // windows (night emissive)
    float flick = 0.85 + 0.15 * sin(uTime * (0.4 + fract(aSeed * 7.13) * 1.6) + aSeed * 41.0);
    float warm = step(0.3, fract(aSeed * 13.7));
    vec3 winCol = mix(vec3(0.72, 0.86, 1.0), vec3(1.0, 0.80, 0.52), warm);
    float win = aData.z * uWindows * flick;
    col += winCol * win * 0.8;

    if (kind > 2.5) {
      // pure emissive particles (sphere sculpture highlights, antenna beacon…)
      col = aColor * (0.6 + 1.4 * uNight) + aColor * 0.5;
    }

    // orientation fade: back-facing particles vanish (gives the cloud a solid read)
    float facing = dot(n, viewDir);
    float fa = mix(0.0, 1.0, smoothstep(-0.05, 0.25, facing));
    if (kind > 0.5) fa = 1.0; // ground / water always visible

    // distance fog
    float fog = smoothstep(uFogNear, uFogFar, dist);
    vColor = min(mix(col, uFogColor, fog * 0.9), vec3(1.6));
    vAlpha = fa * (1.0 - fog * 0.55);
    vGlow = win + spec * 0.5;
  }
`;

export const PARTICLE_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlow;
  void main(){
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float core = smoothstep(0.5, 0.12, d);
    float a = core * vAlpha;
    if (a < 0.32) discard;
    vec3 c = vColor * (1.0 + vGlow * smoothstep(0.32, 0.0, d) * 0.3);
    gl_FragColor = vec4(c, 1.0);
  }
`;

/* ---------------------------------------------------------------- FIGURES */
export const FIGURE_VERT = /* glsl */ `
  precision highp float;
  ${COMMON}
  uniform float uTime, uDpr, uSize, uNight;
  uniform vec4 uFig[12];   // xyz position, w heading
  uniform vec4 uAnim[12];  // x gait phase, y scale, z type (0 walker 1 bird), w colour id
  attribute float aFig;
  attribute float aPart; // 0 body, 1 L leg, 2 R leg, 3 L arm, 4 R arm, 5 head, 6 L wing, 7 R wing
  attribute float aSeed;
  varying vec3 vColor;
  varying float vAlpha;

  mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.0,0.0,0.0, 0.0,c,-s, 0.0,s,c); }
  mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.0,s, 0.0,1.0,0.0, -s,0.0,c); }
  mat3 rotZ(float a){ float c = cos(a), s = sin(a); return mat3(c,-s,0.0, s,c,0.0, 0.0,0.0,1.0); }

  void main(){
    int i = int(aFig + 0.5);
    vec4 f = uFig[i];
    vec4 an = uAnim[i];
    vec3 p = position;
    float ph = an.x;
    float type = an.z;

    if (type < 0.5) {
      float sw = sin(ph) * 0.55;
      vec3 hip = vec3(0.0, 1.0, 0.0);
      vec3 sh = vec3(0.0, 1.55, 0.0);
      if (aPart == 1.0) p = rotX(sw) * (p - hip) + hip;
      if (aPart == 2.0) p = rotX(-sw) * (p - hip) + hip;
      if (aPart == 3.0) p = rotX(-sw * 0.8) * (p - sh) + sh;
      if (aPart == 4.0) p = rotX(sw * 0.8) * (p - sh) + sh;
      p.y += abs(cos(ph)) * 0.06;
    } else {
      float flap = sin(ph) * 0.9;
      if (aPart == 6.0) p = rotZ(-flap) * p;
      if (aPart == 7.0) p = rotZ(flap) * p;
      p.y += sin(ph) * 0.05;
    }
    p *= an.y;
    p = rotY(f.w) * p;
    vec3 world = f.xyz + p;

    vec4 mv = modelViewMatrix * vec4(world, 1.0);
    float dist = -mv.z;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(uSize * uDpr * (300.0 / max(dist, 1.0)) * an.y * 0.9, 1.6 * uDpr, 9.0 * uDpr);

    vec3 palette[4];
    palette[0] = vec3(1.0, 0.92, 0.78);
    palette[1] = vec3(0.86, 0.95, 1.0);
    palette[2] = vec3(1.0, 0.82, 0.88);
    palette[3] = vec3(0.9, 1.0, 0.86);
    int ci = int(an.w + 0.5);
    vec3 tint = ci == 0 ? palette[0] : ci == 1 ? palette[1] : ci == 2 ? palette[2] : palette[3];
    // daytime: ink-dark silhouettes with warm core; night: luminous
    vec3 day = mix(vec3(0.12, 0.13, 0.2), tint * 0.6, hash11(aSeed) * 0.5);
    vec3 night = tint * (1.2 + 0.6 * hash11(aSeed * 3.1));
    vColor = mix(day, night, uNight);
    vAlpha = 1.0 - smoothstep(260.0, 520.0, dist);
  }
`;

export const FIGURE_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vColor;
  varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.15, d) * vAlpha;
    if (a < 0.3) discard;
    gl_FragColor = vec4(vColor, 1.0);
  }
`;

/* ---------------------------------------------------------------- RIBBONS */
export const RIBBON_VERT = /* glsl */ `
  precision highp float;
  attribute float aT;
  attribute float aSide;
  varying float vT;
  varying float vSide;
  void main(){
    vT = aT; vSide = aSide;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const RIBBON_FRAG = /* glsl */ `
  precision highp float;
  ${COMMON}
  uniform vec3 uColor;
  uniform float uTime, uSeed, uOpacity;
  varying float vT;
  varying float vSide;
  void main(){
    // bristle streaks running along the stroke
    float streak = vnoise(vec2(vSide * 3.0 + uSeed * 7.0, vT * 14.0 - uTime * 2.2));
    float streak2 = vnoise(vec2(vSide * 9.0 - uSeed * 3.0, vT * 30.0 - uTime * 3.5));
    float bristle = smoothstep(0.25, 0.85, streak * 0.65 + streak2 * 0.35);
    float edge = 1.0 - pow(abs(vSide), 1.8);
    float head = smoothstep(0.0, 0.06, vT);
    float tail = pow(1.0 - vT, 1.4);
    // broken, dry-brush gaps toward the tail
    float gaps = smoothstep(0.2, 0.6, vnoise(vec2(vT * 6.0 + uSeed * 11.0, uTime * 0.6)) + (1.0 - vT) * 0.6);
    float a = edge * head * tail * (0.35 + 0.65 * bristle) * gaps * uOpacity;
    vec3 col = uColor * (1.15 + 0.6 * (1.0 - vT)) + vec3(0.25) * bristle * (1.0 - vT);
    gl_FragColor = vec4(col * a, a);
  }
`;

/* ------------------------------------------------------------------ STARS */
export const STAR_VERT = /* glsl */ `
  precision highp float;
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime, uDpr, uStars;
  varying float vA;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.65 + 0.35 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 60.0);
    float horizon = smoothstep(0.0, 0.18, normalize(position).y);
    vA = uStars * tw * horizon;
    gl_PointSize = aSize * uDpr * (0.6 + 0.4 * tw);
  }
`;
export const STAR_FRAG = /* glsl */ `
  precision highp float;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d) * vA;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(0.9, 0.94, 1.0) * a, a);
  }
`;

/* ----------------------------------------------------------------- CLOUDS */
export const CLOUD_VERT = /* glsl */ `
  precision highp float;
  attribute float aSeed;
  attribute float aSize;
  attribute vec3 aOffset; // offset from clump centre (for shading)
  uniform float uTime, uDpr, uAmbient, uSunI;
  uniform vec3 uSunDir, uSunColor, uCloudTint, uFogColor;
  varying vec3 vColor;
  varying float vA;
  void main(){
    vec3 p = position;
    p.x += mod(uTime * 1.2 + aSeed * 50.0, 1400.0) - 700.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = -mv.z;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aSize * uDpr * (420.0 / max(dist, 1.0)), 4.0, 64.0);
    vec3 n = normalize(aOffset + vec3(0.0, 0.3, 0.0));
    float l = dot(n, uSunDir) * 0.5 + 0.5;
    vec3 lit = uCloudTint * (0.55 + 0.45 * uAmbient) + uSunColor * pow(l, 2.0) * uSunI * 0.55;
    float fog = smoothstep(400.0, 1200.0, dist);
    vColor = mix(lit, uFogColor, fog * 0.7);
    vA = (0.028 + 0.025 * aSeed) * (1.0 - fog * 0.5);
  }
`;
export const CLOUD_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vColor;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vA;
    gl_FragColor = vec4(vColor, a);
  }
`;

/* ------------------------------------------------------------- POST GRAIN */
export const GRAIN_SHADER = {
  uniforms: {
    tDiffuse: { value: null as unknown },
    uTime: { value: 0 },
    uAmount: { value: 0.045 },
    uVignette: { value: 0.35 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    ${COMMON}
    uniform sampler2D tDiffuse;
    uniform float uTime, uAmount, uVignette;
    varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float g = hash12(vUv * vec2(1920.0, 1080.0) + fract(uTime) * 100.0) - 0.5;
      c.rgb += g * uAmount * (0.4 + 0.6 * (1.0 - dot(c.rgb, vec3(0.333))));
      vec2 q = vUv - 0.5;
      float v = 1.0 - smoothstep(0.35, 1.05, length(q) * 1.4) * uVignette;
      c.rgb *= v;
      gl_FragColor = c;
    }
  `,
};

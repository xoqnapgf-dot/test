import * as THREE from 'three';

/** Final grade pass: vignette, grain, chromatic aberration, flash & fade, letterbox. */
export const FinalShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uVignette: { value: 0.35 },
    uGrain: { value: 0.045 },
    uAberration: { value: 0.0025 },
    uFlash: { value: 0 },
    uFlashColor: { value: new THREE.Color(1, 1, 1) },
    uFade: { value: 0 }, // 1 = black
    uLetterbox: { value: 0.0 },
    uTint: { value: new THREE.Color(1, 1, 1) },
    uAspect: { value: 1.777 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime, uVignette, uGrain, uAberration, uFlash, uFade, uLetterbox, uAspect;
    uniform vec3 uFlashColor, uTint;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv;
      vec2 c = uv - 0.5;
      float r2 = dot(c, c);
      // radial chromatic aberration, stronger at edges
      float ab = uAberration * (0.4 + r2 * 3.0);
      vec3 col;
      col.r = texture2D(tDiffuse, uv + c * ab).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - c * ab).b;
      // vignette
      float v = smoothstep(0.95, 0.25, r2 * (1.0 + uVignette * 2.0));
      col *= mix(1.0, v, uVignette * 1.6);
      col *= uTint;
      // film grain (temporal)
      float g = hash(uv * vec2(1920.0, 1080.0) + fract(uTime * 7.31) * 100.0) - 0.5;
      col += g * uGrain * (0.6 + 0.4 * (1.0 - clamp(dot(col, vec3(0.33)), 0.0, 1.0)));
      // flash & fade
      col = mix(col, uFlashColor, clamp(uFlash, 0.0, 1.0));
      col = mix(col, vec3(0.0), clamp(uFade, 0.0, 1.0));
      // letterbox
      float lb = step(uLetterbox, uv.y) * step(uv.y, 1.0 - uLetterbox);
      col *= lb;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

/** Water surface used with Reflector (reflection + animated ripples + fresnel tint). */
export const WaterReflectorShader = {
  name: 'ClawdWater',
  uniforms: {
    color: { value: new THREE.Color(0x3a6f7a) },
    tDiffuse: { value: null as THREE.Texture | null },
    textureMatrix: { value: new THREE.Matrix4() },
    uTime: { value: 0 },
    uRipple: { value: new THREE.Vector4(0, 0, -10, 0) }, // x,z origin, start time, strength
    uDeep: { value: new THREE.Color(0x0b2a33) },
    uSky: { value: new THREE.Color(0xffd7a8) },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorld;
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    void main(){
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorld = wp.xyz;
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vViewDir = normalize(cameraPosition - wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 color, uDeep, uSky;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec4 uRipple;
    varying vec4 vUv;
    varying vec3 vWorld;
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
    }
    void main(){
      vec2 p = vWorld.xz;
      // layered moving ripples
      float n = noise(p * 0.9 + vec2(uTime * 0.25, uTime * 0.17)) * 0.6
              + noise(p * 2.1 - vec2(uTime * 0.31, -uTime * 0.21)) * 0.3
              + noise(p * 4.7 + vec2(-uTime * 0.5, uTime * 0.4)) * 0.1;
      vec2 grad = vec2(dFdx(n), dFdy(n)) * 40.0;
      // impact ripple ring
      float age = uTime - uRipple.z;
      float d = length(p - uRipple.xy);
      float ring = 0.0;
      if (age > 0.0 && age < 4.0) {
        float rr = age * 2.2;
        float w = 0.35 + age * 0.15;
        ring = exp(-pow((d - rr) / w, 2.0)) * (1.0 - age / 4.0) * uRipple.w;
        ring *= sin((d - rr) * 6.0);
      }
      vec2 dist = (grad + vec2(ring) * 3.0) * 0.012;
      vec4 proj = vUv;
      proj.xy += dist * proj.w;
      vec3 refl = texture2DProj(tDiffuse, proj).rgb;
      vec3 N = normalize(vNormalW + vec3(grad.x, 0.0, grad.y) * 0.15 + vec3(ring) * 0.3);
      float fres = pow(1.0 - clamp(dot(N, normalize(vViewDir)), 0.0, 1.0), 3.0);
      float fr = mix(0.25, 1.0, fres);
      vec3 base = mix(uDeep, color, 0.5 + 0.5 * n);
      vec3 col = mix(base, refl, fr);
      // sun sparkle
      float sp = pow(max(0.0, noise(p * 9.0 + uTime * 1.3) - 0.72) * 3.5, 2.0);
      col += uSky * sp * 0.6;
      col += vec3(1.0, 0.95, 0.85) * abs(ring) * 0.25;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
};

/** Caustic light projected onto the seabed & objects (used as an emissive-ish overlay plane). */
export const CausticsMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0x7fd7ff) },
      uStrength: { value: 0.3 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uStrength; uniform vec3 uColor; varying vec3 vWorld;
      vec2 hash2(vec2 p){ p = vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
      float voronoi(vec2 x){
        vec2 n = floor(x), f = fract(x); float md = 8.0;
        for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
          vec2 g = vec2(i,j); vec2 o = hash2(n+g); o = 0.5 + 0.5*sin(uTime*0.9 + 6.2831*o);
          vec2 r = g + o - f; float d = dot(r,r); md = min(md, d);
        }
        return sqrt(md);
      }
      void main(){
        vec2 p = vWorld.xz * 0.45;
        float c1 = voronoi(p + uTime * 0.08);
        float c2 = voronoi(p * 1.7 - uTime * 0.05 + 3.1);
        float c = pow(1.0 - c1, 5.0) * 0.8 + pow(1.0 - c2, 6.0) * 0.5;
        float falloff = smoothstep(60.0, 10.0, length(vWorld.xz));
        gl_FragColor = vec4(uColor * c * uStrength * falloff, c * 0.9 * falloff);
      }
    `,
  });

/** Star particles with a per-point target (constellation) position, interpolated by uMorph. */
export const StarMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 0 }, // 0 scattered, 1 constellation
      uSize: { value: 1.3 },
      uPixelRatio: { value: 1 },
      uGlow: { value: 1 },
      uBlink: { value: 1 }, // eye-star brightness multiplier
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aTarget; attribute float aDelay; attribute float aSeed; attribute float aKind;
      uniform float uTime, uMorph, uSize, uPixelRatio, uBlink;
      varying float vA; varying float vKind; varying float vSeed;
      void main(){
        float p = clamp((uMorph - aDelay * 0.55) / 0.45, 0.0, 1.0);
        float e = 1.0 - pow(1.0 - p, 3.0);
        vec3 pos = mix(position, aTarget, e);
        // arc out a little while travelling
        vec3 mid = normalize(position + aTarget + 0.001) * 6.0 * sin(p * 3.14159);
        pos += mid * (aKind > 0.5 ? 1.0 : 0.3);
        // twinkle
        float tw = 0.65 + 0.35 * sin(uTime * (1.5 + aSeed * 3.0) + aSeed * 40.0);
        float size = uSize * (aKind > 0.5 ? 1.6 : 0.6 + aSeed * 0.9) * tw;
        if (aKind > 1.5) size *= uBlink;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * uPixelRatio * (300.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
        vA = tw * (aKind > 0.5 ? mix(0.5, 1.0, e) : 0.75);
        vKind = aKind; vSeed = aSeed;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uGlow; varying float vA; varying float vKind; varying float vSeed;
      void main(){
        vec2 c = gl_PointCoord - 0.5; float d = length(c);
        float core = smoothstep(0.5, 0.0, d);
        float halo = exp(-d * d * 18.0);
        vec3 warm = vec3(1.0, 0.72, 0.5);
        vec3 cool = vec3(0.75, 0.85, 1.0);
        vec3 col = vKind > 0.5 ? warm : mix(cool, vec3(1.0), vSeed);
        if (vKind > 1.5) col = vec3(0.6, 0.8, 1.0);
        gl_FragColor = vec4(col * (core * 1.2 + halo * 0.6) * uGlow, vA * (core + halo * 0.5));
      }
    `,
  });

/** Rising bubble particles. */
export const BubbleMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uOpacity: { value: 1 } },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aSeed; uniform float uTime, uPixelRatio; varying float vS;
      void main(){
        vec3 p = position;
        float sp = 0.6 + aSeed * 1.2;
        p.y = mod(position.y + uTime * sp, 24.0) - 2.0;
        p.x += sin(uTime * (1.0 + aSeed) + aSeed * 20.0) * 0.4;
        p.z += cos(uTime * (0.8 + aSeed) + aSeed * 13.0) * 0.4;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (0.7 + aSeed * 2.2) * uPixelRatio * (220.0 / -mv.z);
        gl_Position = projectionMatrix * mv; vS = aSeed;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; varying float vS;
      void main(){
        vec2 c = gl_PointCoord - 0.5; float d = length(c);
        float rim = smoothstep(0.5, 0.42, d) * smoothstep(0.3, 0.44, d);
        float hl = smoothstep(0.16, 0.0, length(c - vec2(-0.14, 0.16)));
        float a = (rim * 0.7 + hl * 0.9) * uOpacity;
        gl_FragColor = vec4(vec3(0.8, 0.95, 1.0), a);
      }
    `,
  });

/** Soft dust / pollen / firefly motes. */
export const MoteMaterial = (color: THREE.Color) =>
  new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uColor: { value: color }, uOpacity: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSeed; uniform float uTime, uPixelRatio; varying float vA;
      void main(){
        vec3 p = position;
        p.x += sin(uTime * 0.4 * (0.5 + aSeed) + aSeed * 30.0) * 1.5;
        p.y += sin(uTime * 0.3 * (0.5 + aSeed) + aSeed * 11.0) * 0.8;
        p.z += cos(uTime * 0.35 * (0.5 + aSeed) + aSeed * 7.0) * 1.5;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float pulse = 0.5 + 0.5 * sin(uTime * (2.0 + aSeed * 4.0) + aSeed * 50.0);
        gl_PointSize = (0.8 + aSeed * 1.6) * uPixelRatio * (260.0 / -mv.z) * (0.6 + pulse * 0.6);
        gl_Position = projectionMatrix * mv; vA = pulse;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = exp(-d*d*14.0) * uOpacity * (0.4 + vA * 0.8); gl_FragColor = vec4(uColor * (0.6 + vA), a); }
    `,
  });

/** Volumetric-ish light shaft (additive, soft edged cone). */
export const ShaftMaterial = (color: THREE.Color) =>
  new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: color }, uOpacity: { value: 0.5 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position,1.0); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity, uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.5);
        float band = 0.7 + 0.3 * sin(vUv.x * 40.0 + uTime * 0.7) * sin(vUv.x * 17.0 - uTime * 0.4);
        float a = edge * band * uOpacity * smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
  });

/** Glowing floor "terminal" plane: dark glass with a rounded prompt box and caret + ripple rings. */
export const TerminalFloorMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPower: { value: 0 }, // 0 dark, 1 lit
      uCaret: { value: 1 }, // caret blink
      uBurst: { value: -10 }, // shockwave start time
      uRipples: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0, 0, -100)) },
      uAccent: { value: new THREE.Color(0xda7758) },
      uEnvColor: { value: new THREE.Color(0x0a0b0f) },
      uGlyphMix: { value: 0 },
      uGlyphBlink: { value: 1 },
      uGlyphPos: { value: new THREE.Vector2(-14, 0) },
      uGlyphCell: { value: 1.2 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld; varying vec3 vV;
      void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vWorld = wp.xyz; vV = cameraPosition - wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uPower, uCaret, uBurst, uGlyphMix, uGlyphBlink, uGlyphCell; uniform vec3 uRipples[8]; uniform vec3 uAccent, uEnvColor; uniform vec2 uGlyphPos;
      varying vec3 vWorld; varying vec3 vV;
      float sdRoundBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return min(max(q.x,q.y),0.0) + length(max(q,0.0)) - r; }
      // Procedural pixel Clawd: returns 0 empty, 1 body, 2 eye. g in cell coords, x in [-6,6), y in [0,8)
      float clawdPixel(vec2 g){
        float gx = floor(g.x), gy = floor(g.y);
        bool body = gx >= -4.0 && gx < 4.0 && gy >= 2.0 && gy < 8.0;
        bool nub = (gx >= -6.0 && gx < -4.0 || gx >= 4.0 && gx < 6.0) && gy >= 4.0 && gy < 6.0;
        bool leg = gy >= 0.0 && gy < 2.0 && (gx == -4.0 || gx == -2.0 || gx == 1.0 || gx == 3.0);
        bool eye = gy == 6.0 && (gx == -3.0 || gx == 2.0);
        if (eye) return 2.0;
        return (body || nub || leg) ? 1.0 : 0.0;
      }
      void main(){
        vec2 p = vWorld.xz;
        vec3 col = uEnvColor;
        // subtle brushed micro-grid (very faint, not text)
        float g = (sin(p.x * 3.14159) * sin(p.y * 3.14159)) * 0.5 + 0.5;
        col += vec3(0.02) * smoothstep(0.985, 1.0, g) * uPower;
        // prompt box outline: long rounded rect
        float d = sdRoundBox(p - vec2(0.0, 0.0), vec2(26.0, 5.0), 1.6);
        float line = smoothstep(0.35, 0.0, abs(d)) ;
        float glow = exp(-max(d, 0.0) * 0.6) * 0.25 + exp(-abs(d) * 2.5) * 0.5;
        col += uAccent * (line * 1.6 + glow) * uPower;
        // the block caret inside the box
        vec2 cp = p - vec2(14.0, 0.0);
        float cd = sdRoundBox(cp, vec2(1.2, 2.2), 0.2);
        float caret = smoothstep(0.1, -0.1, cd) * uCaret;
        col += uAccent * caret * 2.4 * uPower + uAccent * exp(-max(cd,0.0) * 1.5) * 0.35 * uCaret * uPower;
        // step ripples
        for (int i = 0; i < 8; i++) {
          float age = uTime - uRipples[i].z;
          if (age > 0.0 && age < 1.6) {
            float r = age * 3.2; float dd = length(p - uRipples[i].xy);
            float ring = exp(-pow((dd - r) / 0.25, 2.0)) * (1.0 - age / 1.6);
            col += uAccent * ring * 0.9 * uPower;
          }
        }
        // shockwave burst from caret
        float bage = uTime - uBurst;
        if (bage > 0.0 && bage < 5.0) {
          float r = bage * 14.0; float dd = length(cp);
          float ring = exp(-pow((dd - r) / (1.0 + bage), 2.0)) * (1.0 - bage / 5.0);
          col += uAccent * ring * 1.6;
        }
        // reflection-like sheen toward the camera
        float fres = pow(1.0 - clamp(normalize(vV).y, 0.0, 1.0), 4.0);
        col += vec3(0.08, 0.09, 0.12) * fres * uPower;
        // final glyph (the constellation, now living in the terminal). Cell grid with up = -z.
        if (uGlyphMix > 0.0) {
          vec2 g = vec2((p.x - uGlyphPos.x) / uGlyphCell, (uGlyphPos.y - p.y) / uGlyphCell + 4.0);
          float k = clawdPixel(g);
          // soft inner bevel per cell so pixels read as tiles
          vec2 cf = fract(g); float bevel = smoothstep(0.0, 0.08, cf.x) * smoothstep(1.0, 0.92, cf.x) * smoothstep(0.0, 0.08, cf.y) * smoothstep(1.0, 0.92, cf.y);
          if (k > 1.5) {
            // eye tile: dark when open, orange when blinking (closed)
            col = mix(col, uAccent * 2.0 * bevel * uGlyphMix, 1.0 - uGlyphBlink);
            col = mix(col, vec3(0.01, 0.01, 0.012), uGlyphBlink * uGlyphMix);
          } else if (k > 0.5) {
            col += uAccent * 2.0 * bevel * uGlyphMix;
          }
          // ambient glow around glyph
          vec2 gc = abs(g - vec2(0.0, 4.0)) - vec2(6.0, 4.0);
          float gd = length(max(gc, 0.0)) * uGlyphCell;
          col += uAccent * exp(-gd * 0.5) * 0.12 * uGlyphMix;
        }
        // distance fade to darkness
        col *= smoothstep(140.0, 30.0, length(p));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

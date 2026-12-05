import * as THREE from 'three';
import { BuildMaterialType } from './types';

const GLSL_NOISE_COMMON = /* glsl */ `
vec2 fnHash2(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
}

float fnGNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(fnHash2(i), f);
  float b = dot(fnHash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(fnHash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(fnHash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 1.45;
}

float fnFbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * fnGNoise(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return v;
}
`;

export function createFortniteSkyMaterial(sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: sunDir.clone().normalize() },
      uStormTint: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = wp.xyz - cameraPosition;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uStormTint;
      varying vec3 vWorldDir;
      ${GLSL_NOISE_COMMON}

      void main() {
        vec3 dir = normalize(vWorldDir);
        float y = clamp(dir.y, -0.2, 1.0);

        // Saturated Fortnite sky gradient: deep royal azure zenith -> vibrant sky blue -> sunlit horizon
        vec3 zenithCol = vec3(0.04, 0.28, 0.78);
        vec3 midCol    = vec3(0.16, 0.56, 0.96);
        vec3 horizCol  = vec3(0.62, 0.88, 1.00);

        vec3 sky = mix(horizCol, midCol, smoothstep(0.0, 0.26, max(y, 0.0)));
        sky = mix(sky, zenithCol, smoothstep(0.22, 0.86, max(y, 0.0)));

        // Warm golden horizon glow toward sun
        float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);
        sky += vec3(1.0, 0.74, 0.36) * pow(sunCos, 6.0) * 0.28;

        // Crisp sun disc + soft Mie halo
        float sunDisc = smoothstep(0.9983, 0.9994, sunCos);
        sky += vec3(1.0, 0.96, 0.84) * sunDisc * 2.0;
        sky += vec3(1.0, 0.84, 0.48) * pow(sunCos, 40.0) * 0.45;

        // Puffy stylized Fortnite cumulus clouds with soft lavender-blue undersides & bright tops
        if (dir.y > 0.04) {
          vec2 cuv = dir.xz / (dir.y + 0.22) * 0.38 + vec2(uTime * 0.0035, uTime * 0.0016);
          float baseLobe = fnFbm(cuv * 1.6);
          float puffDetail = abs(fnGNoise(cuv * 3.8 + 4.2)) * 0.32;
          float density = baseLobe * 0.85 + puffDetail + 0.18;

          float hFade = smoothstep(0.04, 0.22, dir.y);
          float cloudMask = smoothstep(0.22, 0.46, density) * hFade;
          float topShade = smoothstep(0.26, 0.62, density);

          vec3 cloudBottom = vec3(0.74, 0.85, 0.98);
          vec3 cloudTop    = vec3(1.00, 0.99, 0.98);
          vec3 cCol = mix(cloudBottom, cloudTop, topShade);
          cCol += vec3(1.0, 0.90, 0.68) * pow(sunCos, 4.0) * 0.18;

          sky = mix(sky, cCol, cloudMask * 0.92);
        }

        // Crisp Fortnite Zero-Point Sky Rift high overhead
        vec3 riftCenter = normalize(vec3(-0.32, 0.84, -0.42));
        vec3 tangent1 = normalize(cross(riftCenter, vec3(0.0, 0.0, 1.0)));
        vec3 tangent2 = cross(riftCenter, tangent1);
        float rx = dot(dir - riftCenter, tangent1);
        float ry = dot(dir - riftCenter, tangent2);
        float jag = fnGNoise(vec2(rx * 42.0, uTime * 0.4)) * 0.008;
        float riftMask = smoothstep(0.11, 0.0, abs(rx));
        float riftCore = exp(-abs(ry - jag) * 280.0) * riftMask;
        float riftHalo = exp(-abs(ry - jag) * 55.0) * riftMask;
        sky += vec3(0.65, 0.95, 1.0) * riftCore * 1.3 + vec3(0.58, 0.25, 0.98) * riftHalo * 0.35;

        // Tint sky ominous violet when player is inside the Storm
        vec3 stormSky = mix(vec3(0.26, 0.07, 0.42), vec3(0.55, 0.14, 0.72), clamp(y * 1.5, 0.0, 1.0));
        sky = mix(sky, stormSky, uStormTint * 0.78);

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

export function createOceanMaterial(sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: sunDir.clone().normalize() },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float wave = sin(wp.x * 0.12 + uTime * 1.6) * 0.12 + cos(wp.z * 0.10 - uTime * 1.3) * 0.10;
        wp.y += wave;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      ${GLSL_NOISE_COMMON}

      void main() {
        float distFromCenter = length(vWorldPos.xz);
        vec2 uv1 = vWorldPos.xz * 0.085 + vec2(uTime * 0.035, uTime * 0.022);
        vec2 uv2 = vWorldPos.xz * 0.14 - vec2(uTime * 0.028, uTime * 0.041);
        float n1 = fnGNoise(uv1);
        float n2 = fnGNoise(uv2);
        float ripple = (n1 + n2) * 0.5;

        // Stylized turquoise shallows -> rich sapphire ocean
        float shallowMask = 1.0 - smoothstep(138.0, 195.0, distFromCenter);
        vec3 shallowCol = vec3(0.08, 0.78, 0.86);
        vec3 deepCol    = vec3(0.04, 0.34, 0.72);
        vec3 waterCol   = mix(deepCol, shallowCol, shallowMask);

        // Cartoon caustics / wave highlights
        float crest = smoothstep(0.28, 0.52, ripple);
        waterCol += vec3(0.24, 0.52, 0.65) * crest * 0.35;

        // Specular sun sparkle
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 nrm = normalize(vec3(n1 * 0.18, 1.0, n2 * 0.18));
        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(nrm, halfVec), 0.0), 72.0);
        waterCol += vec3(1.0, 0.95, 0.80) * spec * 0.95;

        // Animated shoreline foam ring where waves meet beach
        float shoreBand = smoothstep(132.0, 152.0, distFromCenter) * (1.0 - smoothstep(154.0, 172.0, distFromCenter));
        float foamWave = sin(distFromCenter * 1.4 - uTime * 2.8 + ripple * 3.0);
        float foam = shoreBand * smoothstep(0.35, 0.78, foamWave);
        waterCol = mix(waterCol, vec3(0.95, 0.99, 1.0), foam * 0.65);

        gl_FragColor = vec4(waterCol, 0.92);
      }
    `,
  });
}

export function createIslandTerrainMaterial(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    roughness: 0.84,
    metalness: 0.02,
    vertexColors: true,
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vTerrainWorldPos;
        varying vec3 vTerrainWorldNorm;
        `
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vTerrainWorldNorm = normalize(mat3(modelMatrix) * objectNormal);
        `
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vTerrainWorldPos;
        varying vec3 vTerrainWorldNorm;
        ${GLSL_NOISE_COMMON}
        `
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        // Vertex color encodes: R = roadFactor, G = poiPlazaFactor, B = biomeVariation
        float roadMask = diffuseColor.r;
        float plazaMask = diffuseColor.g;

        float macroPatch = fnFbm(vTerrainWorldPos.xz * 0.032) * 0.5 + 0.5;
        float microBlade = fnGNoise(vTerrainWorldPos.xz * 0.55) * 0.5 + 0.5;

        // Signature Fortnite Chapter 1/4 lush emerald-to-sunlit-lime grass
        vec3 grassRich = vec3(0.16, 0.56, 0.16);
        vec3 grassLime = vec3(0.34, 0.74, 0.19);
        vec3 grassCol  = mix(grassRich, grassLime, smoothstep(0.28, 0.74, macroPatch));
        grassCol *= (0.93 + microBlade * 0.14);

        // Sandy shoreline
        float beachMask = 1.0 - smoothstep(0.65, 2.25, vTerrainWorldPos.y);
        vec3 sandCol = mix(vec3(0.84, 0.72, 0.46), vec3(0.93, 0.85, 0.62), microBlade);

        // Steep cliff slate rock
        float slope = 1.0 - clamp(vTerrainWorldNorm.y, 0.0, 1.0);
        float cliffMask = smoothstep(0.24, 0.45, slope) * (1.0 - beachMask * 0.8);
        vec3 rockCol = mix(vec3(0.35, 0.38, 0.43), vec3(0.50, 0.53, 0.57), microBlade);

        // Dirt country road & town cobblestone sidewalks
        vec3 dirtCol = mix(vec3(0.58, 0.44, 0.28), vec3(0.69, 0.55, 0.37), microBlade);
        float cobbleGrid = abs(fract(vTerrainWorldPos.x * 0.8) - 0.5) * abs(fract(vTerrainWorldPos.z * 0.8) - 0.5);
        vec3 plazaCol = mix(vec3(0.56, 0.58, 0.62), vec3(0.68, 0.70, 0.73), smoothstep(0.02, 0.12, cobbleGrid));

        vec3 finalAlbedo = grassCol;
        finalAlbedo = mix(finalAlbedo, dirtCol, clamp(roadMask, 0.0, 1.0));
        finalAlbedo = mix(finalAlbedo, plazaCol, clamp(plazaMask, 0.0, 1.0));
        finalAlbedo = mix(finalAlbedo, rockCol, cliffMask);
        finalAlbedo = mix(finalAlbedo, sandCol, beachMask);

        // Convert sRGB palette colors to Linear space for MeshStandardMaterial PBR lighting!
        diffuseColor.rgb = pow(clamp(finalAlbedo, 0.0, 1.0), vec3(2.2));
        `
      );
  };

  mat.customProgramCacheKey = () => 'fortstrike_island_terrain_v1';
  return mat;
}

export function createGrassFieldMaterial(sunDir: THREE.Vector3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uPlayerPos: { value: new THREE.Vector3(0, 5, 0) },
      uSunDir: { value: sunDir.clone().normalize() },
    },
    vertexShader: /* glsl */ `
      attribute float aPhase;
      attribute float aTint;
      uniform float uTime;
      uniform vec3 uPlayerPos;
      varying float vHeightFrac;
      varying float vTint;
      varying float vGust;

      void main() {
        vHeightFrac = clamp(position.y / 0.85, 0.0, 1.0);
        vTint = aTint;

        vec4 worldBase = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec3 localPos = position;

        // Travelling coherent wind waves across the hills
        float gustWave = sin(worldBase.x * 0.085 + worldBase.z * 0.065 + uTime * 2.1 + aPhase);
        float microFlutter = cos(worldBase.x * 0.25 - uTime * 3.6 + aPhase * 2.3) * 0.35;
        float bend = (gustWave * 0.24 + microFlutter * 0.08 + 0.06) * vHeightFrac * vHeightFrac;
        vGust = gustWave * 0.5 + 0.5;

        vec4 wp = modelMatrix * instanceMatrix * vec4(localPos, 1.0);
        wp.x += bend;
        wp.z += bend * 0.65;

        // Player trample bend when running through meadow
        vec2 toBlade = wp.xz - uPlayerPos.xz;
        float pDist = length(toBlade);
        if (pDist < 1.8 && pDist > 0.01) {
          float push = (1.0 - pDist / 1.8) * 0.48 * vHeightFrac;
          wp.xz += normalize(toBlade) * push;
          wp.y -= push * 0.35;
        }

        // Distance fade shrink beyond 115m for crisp silhouette & zero pop
        float camDist = distance(cameraPosition.xz, worldBase.xz);
        float distScale = 1.0 - smoothstep(95.0, 130.0, camDist);
        wp.xyz = mix(worldBase.xyz, wp.xyz, distScale);

        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vHeightFrac;
      varying float vTint;
      varying float vGust;

      void main() {
        vec3 baseCol = mix(vec3(0.06, 0.30, 0.07), vec3(0.10, 0.36, 0.09), vTint);
        vec3 tipCol  = mix(vec3(0.24, 0.66, 0.14), vec3(0.42, 0.76, 0.16), vTint);
        vec3 col = mix(baseCol, tipCol, pow(vHeightFrac, 0.82));
        // Sunlit gust shimmer on tips
        col += vec3(0.08, 0.13, 0.02) * vGust * vHeightFrac;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createStormWallMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vLocalDir;
      varying vec3 vWorldPos;
      varying vec3 vNormalW;
      void main() {
        vUv = uv;
        vLocalDir = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vLocalDir;
      varying vec3 vWorldPos;
      varying vec3 vNormalW;
      ${GLSL_NOISE_COMMON}

      void main() {
        // Seamless 360-degree cylindrical coordinates from unit circle (zero UV seam!)
        vec2 circleDir = normalize(vLocalDir.xz);
        vec2 seamFreeCoord = vec2(circleDir.x * 4.5 + circleDir.y * 4.5, vUv.y * 5.2);
        vec2 seamFreeCoord2 = vec2(circleDir.x * 7.2 - circleDir.y * 6.4, vUv.y * 6.8);

        float warp = fnGNoise(seamFreeCoord + vec2(uTime * 0.22, -uTime * 0.28));
        float clouds = fnGNoise(seamFreeCoord * 1.9 + warp * 1.1 + vec2(-uTime * 0.15, uTime * 0.35)) * 0.5 + 0.5;

        // Sharp electric ridge lightning veins (zero seam + 3x faster!)
        float boltNoise = fnGNoise(seamFreeCoord2 * 1.7 + warp * 1.6 - vec2(0.0, uTime * 1.55));
        float lightning = pow(clamp(1.0 - abs(boltNoise), 0.0, 1.0), 13.0);
        float flashPulse = 0.68 + 0.32 * sin(uTime * 5.2 + circleDir.x * 6.0);

        vec3 deepViolet = vec3(0.38, 0.06, 0.76);
        vec3 neonMagenta = vec3(0.88, 0.18, 0.98);
        vec3 arcCyanWhite = vec3(0.96, 0.82, 1.0);

        vec3 col = mix(deepViolet, neonMagenta, smoothstep(0.22, 0.74, clouds));
        col += arcCyanWhite * lightning * flashPulse * 2.2;

        // Bright ground energy ring + smooth upper sky fade
        float bottomGlow = exp(-vUv.y * 22.0);
        col += vec3(0.98, 0.42, 1.0) * bottomGlow * 1.1;

        float topFade = 1.0 - smoothstep(0.62, 0.98, vUv.y);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = 0.62 + 0.38 * pow(1.0 - abs(dot(normalize(vNormalW), viewDir)), 1.5);

        float alpha = (0.48 + clouds * 0.26 + lightning * 0.38 + bottomGlow * 0.38) * topFade * fresnel;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
      }
    `,
  });
}

export function createBlueprintGhostMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uValid: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uValid;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;

      void main() {
        vec3 validCol   = vec3(0.05, 0.74, 1.0);
        vec3 invalidCol = vec3(1.0, 0.18, 0.26);
        vec3 baseCol    = mix(invalidCol, validCol, uValid);

        // Blueprint architectural grid + outer border highlight
        vec2 grid = abs(fract(vUv * 6.0 - 0.5) - 0.5) / 0.06;
        float line = 1.0 - min(min(grid.x, grid.y), 1.0);

        float borderX = step(vUv.x, 0.04) + step(0.96, vUv.x);
        float borderY = step(vUv.y, 0.04) + step(0.96, vUv.y);
        float border = clamp(borderX + borderY, 0.0, 1.0);

        float scan = 0.5 + 0.5 * sin(vWorldPos.y * 5.0 - uTime * 6.5);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float rim = pow(1.0 - abs(dot(normalize(vNormalW), viewDir)), 2.0);

        vec3 col = baseCol * (0.75 + line * 0.55 + border * 0.8 + scan * 0.22);
        float alpha = clamp(0.26 + line * 0.28 + border * 0.42 + rim * 0.28, 0.22, 0.86);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

const buildTextureCache: Partial<Record<BuildMaterialType, THREE.CanvasTexture>> = {};

export function getBuildMaterialTexture(matType: BuildMaterialType): THREE.CanvasTexture {
  const cached = buildTextureCache[matType];
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  if (matType === 'wood') {
    ctx.fillStyle = '#c4864b';
    ctx.fillRect(0, 0, 256, 256);
    const plankCount = 6;
    const ph = 256 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const shade = i % 2 === 0 ? '#cc8e52' : '#b87a42';
      ctx.fillStyle = shade;
      ctx.fillRect(0, i * ph + 2, 256, ph - 4);
      // Wood grain lines
      ctx.strokeStyle = 'rgba(92, 52, 20, 0.32)';
      ctx.lineWidth = 2;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        const gy = i * ph + 8 + g * 10;
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(85, gy + (g % 2 ? 4 : -4), 170, gy - 3, 256, gy + 2);
        ctx.stroke();
      }
      // Gap between planks
      ctx.fillStyle = '#5e3717';
      ctx.fillRect(0, i * ph, 256, 3);
      // Nail heads
      ctx.fillStyle = '#3b2410';
      const seamX = (i * 97 + 44) % 220;
      ctx.fillRect(seamX, i * ph, 3, ph);
      ctx.beginPath();
      ctx.arc(seamX + 8, i * ph + 10, 2.5, 0, Math.PI * 2);
      ctx.arc(seamX + 8, i * ph + ph - 10, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (matType === 'brick') {
    ctx.fillStyle = '#cfc6bc'; // mortar
    ctx.fillRect(0, 0, 256, 256);
    const rows = 8;
    const cols = 4;
    const rh = 256 / rows;
    const cw = 256 / cols;
    const palettes = ['#bd5740', '#ad4c36', '#c8644c', '#9e432f'];
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = palettes[(r * 3 + c + 4) % palettes.length];
        ctx.fillRect(c * cw + offset + 3, r * rh + 3, cw - 6, rh - 6);
        ctx.fillStyle = 'rgba(255,220,200,0.14)';
        ctx.fillRect(c * cw + offset + 3, r * rh + 3, cw - 6, 4);
      }
    }
  } else {
    // Metal reinforced panels
    ctx.fillStyle = '#738598';
    ctx.fillRect(0, 0, 256, 256);
    for (let p = 0; p < 2; p++) {
      for (let q = 0; q < 2; q++) {
        const px = p * 128;
        const py = q * 128;
        const grad = ctx.createLinearGradient(px, py, px + 128, py + 128);
        grad.addColorStop(0, '#8ea1b5');
        grad.addColorStop(0.5, '#76899d');
        grad.addColorStop(1, '#5e7082');
        ctx.fillStyle = grad;
        ctx.fillRect(px + 4, py + 4, 120, 120);
        ctx.strokeStyle = '#3f4d5c';
        ctx.lineWidth = 4;
        ctx.strokeRect(px + 4, py + 4, 120, 120);
        // Corner rivets
        ctx.fillStyle = '#b9cadb';
        for (const [rx, ry] of [
          [14, 14],
          [114, 14],
          [14, 114],
          [114, 114],
        ]) {
          ctx.beginPath();
          ctx.arc(px + rx, py + ry, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  buildTextureCache[matType] = tex;
  return tex;
}

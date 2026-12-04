import * as THREE from "three";
import noiseGLSL from "../../shaders/noise.glsl?raw";
import ceramicGLSL from "../../shaders/ceramic.glsl?raw";
import bronzeGLSL from "../../shaders/bronze.glsl?raw";
import saltGLSL from "../../shaders/salt.glsl?raw";
import hideGLSL from "../../shaders/hide.glsl?raw";
import skyGLSL from "../../shaders/sky.glsl?raw";
import waterGLSL from "../../shaders/water.glsl?raw";
import emberGLSL from "../../shaders/ember.glsl?raw";

/** Global section plane: clips x > constant. constant = 1000 → disabled. */
export const cutPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1000);

/** Shared uniforms driven once per frame from the scene */
export const sharedUniforms = {
  uTime: { value: 0 },
  uDust: { value: 1.0 },
  uWet: { value: 0.0 },
  uPatina: { value: 0.5 },
};

function splitVF(src: string) {
  const i = src.indexOf("// ---- FRAGMENT ----");
  return { vertex: src.slice(0, i), fragment: src.slice(i) };
}

type ProcKind = "ceramic" | "bronze" | "salt" | "hide";
const chunks: Record<ProcKind, string> = { ceramic: ceramicGLSL, bronze: bronzeGLSL, salt: saltGLSL, hide: hideGLSL };

const VARYING_DECL = `
varying vec3 vWorldPos;
varying vec3 vObjPos;
varying vec3 vWorldNormal;
`;

/**
 * Build a MeshPhysicalMaterial whose colour / roughness / metalness are computed by a
 * procedural GLSL chunk anchored to object space (never slides on the surface).
 */
export function makeProcMaterial(
  kind: ProcKind,
  opts: { scale?: number; rimBias?: number; pleatFreq?: number; clip?: boolean; side?: THREE.Side; extra?: Partial<THREE.MeshPhysicalMaterialParameters> } = {}
) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.6,
    metalness: kind === "bronze" ? 1 : 0,
    side: opts.side ?? THREE.FrontSide,
    clippingPlanes: opts.clip ? [cutPlane] : null,
    clipShadows: true,
    ...(kind === "ceramic" ? { clearcoat: 0.6, clearcoatRoughness: 0.35 } : {}),
    ...(kind === "hide" ? { sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color(0x6b4a3a) } : {}),
    ...(opts.extra ?? {}),
  });
  const local = {
    uScale: { value: opts.scale ?? 1 },
    uRimBias: { value: opts.rimBias ?? 0 },
    uPleatFreq: { value: opts.pleatFreq ?? 8 },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sharedUniforms, local);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VARYING_DECL}`)
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        {
          vec4 wp4 = vec4(transformed, 1.0);
          vec3 on = objectNormal;
          #ifdef USE_INSTANCING
            wp4 = instanceMatrix * wp4;
            on = mat3(instanceMatrix) * on;
          #endif
          vObjPos = wp4.xyz;
          wp4 = modelMatrix * wp4;
          vWorldPos = wp4.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * on);
        }`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        ${VARYING_DECL}
        uniform float uTime; uniform float uDust; uniform float uWet; uniform float uPatina;
        uniform float uScale; uniform float uRimBias; uniform float uPleatFreq;
        ${noiseGLSL}
        float procRough = -1.0; float procMetal = -1.0;`
      )
      .replace("#include <color_fragment>", `#include <color_fragment>\n${chunks[kind]}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n if(procRough >= 0.0) roughnessFactor = procRough;`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n if(procMetal >= 0.0) metalnessFactor = procMetal;`);
  };
  mat.customProgramCacheKey = () => `proc-${kind}-${opts.clip ? 1 : 0}-${opts.side ?? 0}`;
  return mat;
}

export function makeSkyMaterial() {
  const { vertex, fragment } = splitVF(skyGLSL);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uDay: { value: 1 },
      uSunDir: { value: new THREE.Vector3(0.5, 0.7, 0.4) },
      uMoonDir: { value: new THREE.Vector3(-0.5, 0.5, -0.6) },
      uTime: sharedUniforms.uTime,
    },
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
}

export function makeWaterMaterial() {
  const { vertex, fragment } = splitVF(waterGLSL);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: sharedUniforms.uTime,
      uFlow: { value: 0 },
      uDay: { value: 1 },
      uSunDir: { value: new THREE.Vector3(0.5, 0.7, 0.4) },
      uSunColor: { value: new THREE.Color(1, 0.9, 0.7) },
      uDeep: { value: new THREE.Color(0.12, 0.18, 0.17) },
      uShallow: { value: new THREE.Color(0.35, 0.42, 0.36) },
    },
    transparent: true,
  });
}

export function makeEmberMaterial() {
  const { vertex, fragment } = splitVF(emberGLSL);
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { uTime: sharedUniforms.uTime, uHeat: { value: 0.4 } },
    clippingPlanes: [cutPlane],
  });
}

/** Clear blown glass for the gill rings, flue and veins */
export function makeGlassMaterial(clip = true) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xd8eeea,
    roughness: 0.06,
    metalness: 0,
    transmission: 1,
    thickness: 0.6,
    ior: 1.5,
    attenuationColor: new THREE.Color(0x9fd8cc),
    attenuationDistance: 3.5,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    specularIntensity: 1,
    envMapIntensity: 1.2,
    side: THREE.DoubleSide,
    clippingPlanes: clip ? [cutPlane] : null,
  });
}

/** Sandstone for terraces / ruins — simple physical material with vertex-anchored noise via onBeforeCompile */
export function makeStoneMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0x9c8a74, roughness: 0.92, metalness: 0 });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sharedUniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VARYING_DECL}`)
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        { vec4 wp4 = vec4(transformed,1.0); vec3 on = objectNormal;
          #ifdef USE_INSTANCING
            wp4 = instanceMatrix*wp4; on = mat3(instanceMatrix)*on;
          #endif
          vObjPos = wp4.xyz; wp4 = modelMatrix*wp4; vWorldPos = wp4.xyz; vWorldNormal = normalize(mat3(modelMatrix)*on); }`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${VARYING_DECL}\nuniform float uWet; uniform float uDust;\n${noiseGLSL}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          float strata = smoothstep(0.3,0.7, sin(vWorldPos.y*5.0 + fbm(vWorldPos*0.6)*4.0)*0.5+0.5);
          float n = fbm(vObjPos*2.5);
          vec3 c = mix(vec3(0.58,0.50,0.40), vec3(0.70,0.62,0.50), n);
          c = mix(c, c*0.82, strata*0.5);
          // salt efflorescence near the waterline (y around 0) and in crevices
          float salt = smoothstep(1.2, 0.0, abs(vWorldPos.y - 0.2)) * smoothstep(0.35,0.75, fbm(vWorldPos*3.0));
          c = mix(c, vec3(0.93,0.90,0.84), salt*0.85);
          float wet = uWet * smoothstep(1.5, 0.0, vWorldPos.y);
          c *= 1.0 - wet*0.45;
          float up = clamp(vWorldNormal.y,0.0,1.0);
          c = mix(c, vec3(0.82,0.76,0.66), uDust*up*0.35*fbm(vWorldPos*1.3));
          diffuseColor.rgb = c;
        }`
      );
  };
  mat.customProgramCacheKey = () => "stone";
  return mat;
}

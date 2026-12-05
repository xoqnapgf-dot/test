import * as THREE from "three";
import {
  createBrushedMetalMaps,
  createConcreteMaps,
  createGrassTexture,
  createLeafTexture,
  createPavingTexture,
  createPebbleTexture,
  createSignTexture,
  createTravertineMaps,
  createWoodMaps,
} from "./textures";

const windUniforms = {
  uTime: { value: 0 },
  uWind: { value: 0.55 },
};

export function updateWind(time: number, strength: number) {
  windUniforms.uTime.value = time;
  windUniforms.uWind.value = 0.3 + strength * 1.35;
}

function injectWind(material: THREE.Material, amount = 1) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.uniforms.uWind = windUniforms.uWind;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <common>",
      "#include <common>\nuniform float uTime;\nuniform float uWind;",
    );
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      float windWeight = smoothstep(0.15, 4.2, position.y) * ${amount.toFixed(3)};
      float primary = sin(uTime * 1.05 + position.x * 0.26 + position.z * 0.17);
      float secondary = sin(uTime * 2.35 + position.y * 0.78 + position.x * 0.65) * 0.33;
      float micro = sin(uTime * 5.7 + position.z * 4.1 + position.x * 3.8) * 0.09;
      transformed.x += (primary + secondary + micro) * windWeight * uWind * 0.085;
      transformed.z += (cos(uTime * 0.88 + position.z * 0.31) + micro) * windWeight * uWind * 0.055;
      transformed.y += sin(uTime * 2.1 + position.x * 0.8) * windWeight * uWind * 0.018;
      `,
    );
  };
  material.customProgramCacheKey = () => `wind-${amount.toFixed(2)}`;
}

export interface Materials {
  concrete: THREE.MeshPhysicalMaterial;
  concreteLight: THREE.MeshPhysicalMaterial;
  travertine: THREE.MeshPhysicalMaterial;
  stoneDark: THREE.MeshStandardMaterial;
  wood: THREE.MeshPhysicalMaterial;
  woodDark: THREE.MeshPhysicalMaterial;
  glass: THREE.MeshPhysicalMaterial;
  glassClear: THREE.MeshPhysicalMaterial;
  glassSmoked: THREE.MeshPhysicalMaterial;
  aluminum: THREE.MeshPhysicalMaterial;
  blackMetal: THREE.MeshStandardMaterial;
  steel: THREE.MeshPhysicalMaterial;
  corten: THREE.MeshStandardMaterial;
  brass: THREE.MeshPhysicalMaterial;
  white: THREE.MeshStandardMaterial;
  paint: THREE.MeshStandardMaterial;
  paving: THREE.MeshStandardMaterial;
  pavingLight: THREE.MeshStandardMaterial;
  terrain: THREE.MeshStandardMaterial;
  pebble: THREE.MeshPhysicalMaterial;
  foliage: THREE.MeshStandardMaterial;
  branch: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  emissiveWarm: THREE.MeshStandardMaterial;
  emissiveSoft: THREE.MeshStandardMaterial;
  poolGlow: THREE.MeshBasicMaterial;
  darkVoid: THREE.MeshBasicMaterial;
  signage: THREE.MeshBasicMaterial;
  wetConcrete: THREE.MeshPhysicalMaterial;
  fabric: THREE.MeshStandardMaterial;
  art: THREE.MeshStandardMaterial;
  waterEdge: THREE.MeshPhysicalMaterial;
}

export function createMaterials(): Materials {
  const concreteMaps = createConcreteMaps();
  const travertineMaps = createTravertineMaps();
  const woodMaps = createWoodMaps(false);
  const darkWood = createWoodMaps(true);
  const metalMaps = createBrushedMetalMaps();
  const pavingTexture = createPavingTexture();
  const pebbleTexture = createPebbleTexture();

  const concrete = new THREE.MeshPhysicalMaterial({
    name: "Fair-faced concrete",
    color: 0xd2cfc5,
    map: concreteMaps.albedo,
    roughnessMap: concreteMaps.roughness,
    bumpMap: concreteMaps.bump,
    bumpScale: 0.06,
    roughness: 0.82,
    metalness: 0.01,
    envMapIntensity: 0.75,
    side: THREE.DoubleSide,
    dithering: true,
  });
  const concreteLight = concrete.clone();
  concreteLight.color.setHex(0xe2dfd5);
  concreteLight.map = null;
  concreteLight.roughness = 0.74;
  concreteLight.bumpMap = concreteMaps.bump;
  concreteLight.bumpScale = 0.025;

  const travertine = new THREE.MeshPhysicalMaterial({
    name: "Travertine",
    color: 0xd4c9b4,
    map: travertineMaps.albedo,
    bumpMap: travertineMaps.bump,
    bumpScale: 0.045,
    roughness: 0.62,
    metalness: 0,
    envMapIntensity: 0.95,
    side: THREE.DoubleSide,
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
  });

  const wood = new THREE.MeshPhysicalMaterial({
    name: "Oiled oak",
    color: 0xb07b4d,
    map: woodMaps.albedo,
    roughnessMap: woodMaps.roughness,
    roughness: 0.38,
    metalness: 0,
    clearcoat: 0.58,
    clearcoatRoughness: 0.26,
    envMapIntensity: 1.05,
    anisotropy: 0.32,
    anisotropyRotation: Math.PI / 2,
    side: THREE.DoubleSide,
  });
  const woodDark = new THREE.MeshPhysicalMaterial({
    name: "Thermally treated ash",
    color: 0x7e5637,
    map: darkWood.albedo,
    roughnessMap: darkWood.roughness,
    roughness: 0.42,
    metalness: 0,
    clearcoat: 0.32,
    clearcoatRoughness: 0.36,
    envMapIntensity: 0.86,
    side: THREE.DoubleSide,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    name: "Low-iron laminated glass",
    color: 0x9fb8b4,
    metalness: 0.12,
    roughness: 0.055,
    transparent: true,
    opacity: 0.24,
    ior: 1.52,
    clearcoat: 0.72,
    clearcoatRoughness: 0.04,
    envMapIntensity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false,
    specularIntensity: 1.25,
  });
  const glassClear = glass.clone();
  glassClear.color.setHex(0xbdd2ce);
  glassClear.opacity = 0.13;
  const glassSmoked = glass.clone();
  glassSmoked.color.setHex(0x5d716f);
  glassSmoked.opacity = 0.42;
  glassSmoked.roughness = 0.095;

  const aluminum = new THREE.MeshPhysicalMaterial({
    name: "Anodised aluminium",
    color: 0xaaa79d,
    metalness: 1,
    roughness: 0.3,
    roughnessMap: metalMaps.roughness,
    normalMap: metalMaps.normal,
    normalScale: new THREE.Vector2(0.12, 0.12),
    anisotropy: 0.54,
    anisotropyRotation: 0,
    envMapIntensity: 1.2,
  });
  const blackMetal = new THREE.MeshStandardMaterial({
    name: "Patinated bronze",
    color: 0x222422,
    metalness: 0.78,
    roughness: 0.4,
    roughnessMap: metalMaps.roughness,
    envMapIntensity: 0.8,
    side: THREE.DoubleSide,
  });
  const steel = new THREE.MeshPhysicalMaterial({
    name: "Brushed stainless steel",
    color: 0x8a8b87,
    metalness: 1,
    roughness: 0.27,
    roughnessMap: metalMaps.roughness,
    normalMap: metalMaps.normal,
    normalScale: new THREE.Vector2(0.08, 0.08),
    anisotropy: 0.4,
    clearcoat: 0.2,
    envMapIntensity: 1.25,
  });
  const corten = new THREE.MeshStandardMaterial({
    name: "Weathering steel",
    color: 0x82452f,
    metalness: 0.58,
    roughness: 0.78,
    roughnessMap: concreteMaps.roughness,
    map: concreteMaps.albedo,
    envMapIntensity: 0.65,
    side: THREE.DoubleSide,
  });
  const brass = new THREE.MeshPhysicalMaterial({
    name: "Brushed brass",
    color: 0xb98b52,
    metalness: 1,
    roughness: 0.31,
    anisotropy: 0.42,
    envMapIntensity: 1.2,
    clearcoat: 0.22,
  });
  const white = new THREE.MeshStandardMaterial({
    name: "Off-white plaster",
    color: 0xe7e2d5,
    roughness: 0.84,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  const paint = new THREE.MeshStandardMaterial({
    name: "Charcoal lacquer",
    color: 0x252925,
    roughness: 0.55,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });

  const paving = new THREE.MeshPhysicalMaterial({
    name: "Honed limestone paving",
    color: 0xb6ad9d,
    map: pavingTexture,
    roughness: 0.71,
    metalness: 0,
    clearcoat: 0.08,
    clearcoatRoughness: 0.7,
    envMapIntensity: 0.72,
  });
  const pavingLight = paving.clone();
  pavingLight.color.setHex(0xc9c0b0);
  const stoneDark = new THREE.MeshStandardMaterial({
    name: "Basalt",
    color: 0x4b4a43,
    roughness: 0.9,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  const terrain = new THREE.MeshStandardMaterial({
    name: "Coastal grass",
    color: 0x5f664b,
    map: pavingTexture,
    roughness: 0.98,
    metalness: 0,
  });
  const pebble = new THREE.MeshPhysicalMaterial({
    name: "River pebble bed",
    map: pebbleTexture,
    color: 0x8b9590,
    roughness: 0.45,
    metalness: 0.02,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.6,
  });

  const leafTexture = createLeafTexture();
  const foliage = new THREE.MeshStandardMaterial({
    name: "Backlit foliage",
    color: 0xb6c891,
    map: leafTexture,
    transparent: false,
    alphaTest: 0.34,
    alphaToCoverage: true,
    side: THREE.DoubleSide,
    roughness: 0.78,
    metalness: 0,
    emissive: 0x152705,
    emissiveIntensity: 0.28,
    envMapIntensity: 0.55,
  });
  injectWind(foliage, 1.25);
  const grassTex = createGrassTexture();
  const grass = new THREE.MeshStandardMaterial({
    name: "Ornamental grasses",
    color: 0xc5c393,
    map: grassTex,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
    roughness: 0.9,
    emissive: 0x1e2410,
    emissiveIntensity: 0.25,
  });
  injectWind(grass, 0.85);
  const branch = new THREE.MeshStandardMaterial({
    name: "Tree bark",
    color: 0x4c4639,
    roughness: 0.94,
    metalness: 0,
  });
  const fabric = new THREE.MeshStandardMaterial({
    name: "Wool upholstery",
    color: 0x5f685f,
    roughness: 0.96,
  });
  const art = new THREE.MeshStandardMaterial({
    name: "Pigment on linen",
    color: 0xb98058,
    roughness: 0.88,
    emissive: 0x2b1408,
    emissiveIntensity: 0.08,
  });

  const emissiveWarm = new THREE.MeshStandardMaterial({
    name: "2700K linear light",
    color: 0xfff1d5,
    emissive: 0xffd19a,
    emissiveIntensity: 1.35,
    toneMapped: false,
  });
  const emissiveSoft = new THREE.MeshStandardMaterial({
    name: "Diffused wall wash",
    color: 0xffe5c2,
    emissive: 0xffbd7c,
    emissiveIntensity: 0.8,
    toneMapped: false,
  });
  const poolGlow = new THREE.MeshBasicMaterial({
    color: 0x8fe4df,
    toneMapped: false,
    transparent: true,
    opacity: 0.92,
  });
  const darkVoid = new THREE.MeshBasicMaterial({ color: 0x070a09 });
  const wetConcrete = concrete.clone();
  wetConcrete.color.setHex(0x747570);
  wetConcrete.roughness = 0.27;
  wetConcrete.clearcoat = 0.8;
  wetConcrete.clearcoatRoughness = 0.16;
  wetConcrete.envMapIntensity = 1.2;
  const waterEdge = new THREE.MeshPhysicalMaterial({
    name: "Wet pool coping",
    color: 0x5c5c52,
    map: concreteMaps.albedo,
    roughness: 0.22,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.3,
  });
  const signage = new THREE.MeshBasicMaterial({
    name: "Cast bronze lettering",
    map: createSignTexture(),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: true,
  });

  return {
    concrete,
    concreteLight,
    travertine,
    stoneDark,
    wood,
    woodDark,
    glass,
    glassClear,
    glassSmoked,
    aluminum,
    blackMetal,
    steel,
    corten,
    brass,
    white,
    paint,
    paving,
    pavingLight,
    terrain,
    pebble,
    foliage,
    branch,
    grass,
    emissiveWarm,
    emissiveSoft,
    poolGlow,
    darkVoid,
    wetConcrete,
    fabric,
    art,
    waterEdge,
    signage,
  };
}

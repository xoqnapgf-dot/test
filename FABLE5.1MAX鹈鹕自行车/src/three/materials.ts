import * as THREE from "three";
import { chainTexture, featherBump, gradientTexture } from "./textures";

/* Shared material singletons: cheap to render, trivial to restyle ("look" modes). */

let _m: ReturnType<typeof build> | null = null;

function build() {
  const fb = featherBump();
  fb.repeat.set(6, 4);

  const feather = new THREE.MeshPhysicalMaterial({
    color: "#f6f1e6",
    roughness: 0.78,
    metalness: 0,
    sheen: 0.6,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color("#ffe9c9"),
    bumpMap: fb,
    bumpScale: 0.012,
  });
  const featherSoft = new THREE.MeshPhysicalMaterial({
    color: "#f8f3ea",
    roughness: 0.85,
    sheen: 0.5,
    sheenColor: new THREE.Color("#ffe5c0"),
  });
  const featherDark = new THREE.MeshPhysicalMaterial({
    color: "#17171c",
    roughness: 0.55,
    sheen: 0.4,
    sheenColor: new THREE.Color("#5a5a70"),
  });
  const beakMap = gradientTexture("beak", [
    [0, "#f6c04a"],
    [0.45, "#f3a23a"],
    [0.8, "#ef8a3c"],
    [1, "#f0665a"],
  ]);
  const beak = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    map: beakMap,
    roughness: 0.38,
    clearcoat: 0.5,
    clearcoatRoughness: 0.3,
  });
  const pouchMap = gradientTexture("pouch", [
    [0, "#f6b37d"],
    [0.5, "#f7a977"],
    [1, "#f08d6a"],
  ]);
  const pouch = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    map: pouchMap,
    roughness: 0.55,
    sheen: 0.8,
    sheenColor: new THREE.Color("#ffb08a"),
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
  });
  const eyeSkin = new THREE.MeshPhysicalMaterial({ color: "#f3b43f", roughness: 0.5, clearcoat: 0.3 });
  const eyeWhite = new THREE.MeshPhysicalMaterial({ color: "#f4e9c8", roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
  const pupil = new THREE.MeshPhysicalMaterial({ color: "#070709", roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02 });
  const legSkin = new THREE.MeshPhysicalMaterial({ color: "#ee8d3c", roughness: 0.62, sheen: 0.3, sheenColor: new THREE.Color("#ffd0a0") });
  const claw = new THREE.MeshStandardMaterial({ color: "#3b2a1e", roughness: 0.5 });

  const paint = new THREE.MeshPhysicalMaterial({
    color: "#157f7a",
    roughness: 0.28,
    metalness: 0.35,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });
  const paintCream = new THREE.MeshPhysicalMaterial({ color: "#efe3c8", roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const chrome = new THREE.MeshStandardMaterial({ color: "#e6e9ee", roughness: 0.18, metalness: 1 });
  const chromeDull = new THREE.MeshStandardMaterial({ color: "#b8bcc4", roughness: 0.4, metalness: 0.9 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: "#2b2d33", roughness: 0.45, metalness: 0.85 });
  const rubber = new THREE.MeshStandardMaterial({ color: "#1c1c1e", roughness: 0.92, metalness: 0 });
  const rubberWall = new THREE.MeshStandardMaterial({ color: "#c9b58f", roughness: 0.85 });
  const leather = new THREE.MeshPhysicalMaterial({ color: "#6a3b1f", roughness: 0.55, sheen: 0.3, sheenColor: new THREE.Color("#a0603a") });
  const cork = new THREE.MeshStandardMaterial({ color: "#8a5a34", roughness: 0.8 });
  const chainTex = chainTexture();
  chainTex.repeat.set(100, 1);
  const chain = new THREE.MeshStandardMaterial({ map: chainTex, roughness: 0.4, metalness: 0.9, color: "#ffffff" });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#9fd3e0",
    roughness: 0.05,
    transmission: 0.9,
    thickness: 0.2,
    ior: 1.4,
    transparent: true,
  });
  const clay = new THREE.MeshStandardMaterial({ color: "#d9cfc1", roughness: 0.9, metalness: 0 });
  const wire = new THREE.MeshBasicMaterial({ color: "#6ff5e3", wireframe: true, transparent: true, opacity: 0.55 });

  return {
    feather,
    featherSoft,
    featherDark,
    beak,
    pouch,
    eyeSkin,
    eyeWhite,
    pupil,
    legSkin,
    claw,
    paint,
    paintCream,
    chrome,
    chromeDull,
    darkMetal,
    rubber,
    rubberWall,
    leather,
    cork,
    chain,
    glass,
    clay,
    wire,
  };
}

export function mats() {
  if (!_m) _m = build();
  return _m;
}

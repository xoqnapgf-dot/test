import * as THREE from "three";
import { buildCity } from "./city";
import { buildLandmarks } from "./landmarks";
import { disposeObject, mulberry32 } from "./helpers";

export type Diorama = {
  root: THREE.Group;
  update: (dt: number, time: number, night: number) => void;
  stats: { buildings: number; trees: number };
  dispose: () => void;
};

function radialTexture(inner: string, outer: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
  g.addColorStop(0, inner);
  g.addColorStop(0.5, outer);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(canvas);
  t.needsUpdate = true;
  return t;
}

export function buildDiorama(): Diorama {
  const root = new THREE.Group();
  root.name = "vladivostok-diorama";

  const city = buildCity();
  root.add(city.group);

  const landmarks = buildLandmarks();
  root.add(landmarks.group);

  // soft sun / moon halo behind the model (cheap and very stable)
  const haloMat = new THREE.SpriteMaterial({
    map: radialTexture("rgba(255,242,205,0.95)", "rgba(255,196,124,0.3)"),
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.setScalar(36);
  halo.position.set(-26, 22, -25);
  root.add(halo);

  // dust motes drifting over the miniature
  const rng = mulberry32(6060);
  const count = 170;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = -24 + rng() * 48;
    positions[i * 3 + 1] = 1.2 + rng() * 16;
    positions[i * 3 + 2] = -20 + rng() * 42;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xfff1d0,
    size: 0.13,
    map: radialTexture("rgba(255,255,255,0.9)", "rgba(255,255,255,0.33)"),
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  root.add(dust);

  const sunColor = new THREE.Color(0xffd6a0);
  const moonColor = new THREE.Color(0xb9cce2);
  const targetColor = new THREE.Color();
  let currentNight = 0;

  function update(_dt: number, time: number, night: number) {
    currentNight += (night - currentNight) * 0.045;
    city.update(time, currentNight);
    landmarks.update(time, currentNight);

    dust.rotation.y = time * 0.008;
    dust.position.y = Math.sin(time * 0.18) * 0.25;
    dustMat.opacity = 0.18 + currentNight * 0.28;

    targetColor.copy(sunColor).lerp(moonColor, currentNight);
    haloMat.color.copy(targetColor);
    haloMat.opacity = 0.52 - currentNight * 0.22;
    halo.position.set(
      -26 + currentNight * 52,
      22 + currentNight * 5,
      -25 + currentNight * 6
    );
  }

  return {
    root,
    update,
    stats: { buildings: city.buildings, trees: city.trees },
    dispose: () => disposeObject(root),
  };
}

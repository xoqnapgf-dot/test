import * as THREE from "three";

let shadowTex: THREE.Texture | null = null;

/** Soft radial contact-shadow sprite, generated on a canvas — no external files. */
export function softShadowTexture(): THREE.Texture {
  if (shadowTex) return shadowTex;
  const s = 128;
  const cv = document.createElement("canvas");
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext("2d")!;
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0.0, "rgba(0,0,0,0.92)");
  g.addColorStop(0.32, "rgba(0,0,0,0.52)");
  g.addColorStop(0.62, "rgba(0,0,0,0.16)");
  g.addColorStop(0.85, "rgba(0,0,0,0.03)");
  g.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  shadowTex = t;
  return t;
}

let shadowGeo: THREE.PlaneGeometry | null = null;
export function softShadowGeo(): THREE.PlaneGeometry {
  if (!shadowGeo) shadowGeo = new THREE.PlaneGeometry(1, 1);
  return shadowGeo;
}

/** A flat, unlit shadow decal. `opacity` is baked into the material. */
export function shadowDecal(opacity: number, size: number): THREE.Mesh {
  const m = new THREE.Mesh(
    softShadowGeo(),
    new THREE.MeshBasicMaterial({ map: softShadowTexture(), transparent: true, opacity, depthWrite: false, toneMapped: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.setScalar(size);
  m.renderOrder = -1;
  return m;
}

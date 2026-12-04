import * as THREE from "three";
import { SVGRenderer } from "three/examples/jsm/renderers/SVGRenderer.js";
import { riderRef } from "./Rider";
import { SUN_DIR } from "./World";
import type { SvgResult } from "../state";

let cameraRef: THREE.PerspectiveCamera | null = null;
export function registerCamera(cam: THREE.Camera) {
  cameraRef = cam as THREE.PerspectiveCamera;
}

/** colours for textured materials that the SVG renderer cannot sample */
function flatColour(mat: THREE.Material): THREE.Color {
  const m = mat as THREE.MeshStandardMaterial;
  if (m.map) {
    if (m.metalness > 0.6) return new THREE.Color("#9ea3aa"); // chain
    if (m.transparent) return new THREE.Color("#f3a77a"); // pouch gradient
    return new THREE.Color("#f2a23a"); // beak gradient
  }
  if (m.color) {
    const c = m.color.clone();
    // metals look black without specular; brighten them
    if (m.metalness > 0.6) c.lerp(new THREE.Color("#ffffff"), 0.5);
    return c;
  }
  return new THREE.Color("#999999");
}

export function exportSvg(width = 1600, height = 1000): SvgResult {
  const t0 = performance.now();
  const src = riderRef.current;
  const camera = cameraRef;
  if (!src || !camera) throw new Error("scene not ready");
  src.updateWorldMatrix(true, true);

  const scene = new THREE.Scene();
  const disposables: THREE.Material[] = [];
  src.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    // always export the realistic colours, even while the clay / wireframe look is active
    const raw = (mesh.userData.orig as THREE.Material | undefined) ?? mesh.material;
    const srcMat = (Array.isArray(raw) ? raw[0] : raw) as THREE.MeshStandardMaterial;
    if ((srcMat as unknown as { wireframe?: boolean }).wireframe) return;
    const mat = new THREE.MeshLambertMaterial({
      color: flatColour(srcMat),
      side: srcMat.side,
      opacity: srcMat.opacity ?? 1,
      transparent: !!srcMat.transparent,
    });
    disposables.push(mat);
    const m = new THREE.Mesh(mesh.geometry, mat);
    m.matrixAutoUpdate = false;
    m.matrix.copy(mesh.matrixWorld);
    m.matrixWorld.copy(mesh.matrixWorld);
    scene.add(m);
  });

  const sun = new THREE.DirectionalLight("#fff0da", 0.95);
  sun.position.copy(SUN_DIR).multiplyScalar(10);
  const fill = new THREE.DirectionalLight("#dbe6ff", 0.4);
  fill.position.set(2, 3, 8);
  const rim = new THREE.DirectionalLight("#ffd9b0", 0.25);
  rim.position.set(-4, 1, -6);
  const amb = new THREE.AmbientLight("#8c8a96");
  scene.add(sun, fill, rim, amb);
  scene.updateMatrixWorld(true);

  const cam = camera.clone() as THREE.PerspectiveCamera;
  cam.aspect = width / height;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  cam.matrixWorldInverse.copy(cam.matrixWorld).invert();

  const renderer = new SVGRenderer();
  renderer.setSize(width, height);
  renderer.setPrecision(1);
  renderer.overdraw = 0.6;
  renderer.setQuality("high");
  renderer.render(scene, cam);
  const paths = renderer.domElement.innerHTML;
  const faces = renderer.info.render.faces;

  // 2D backdrop: sky gradient above the horizon, sand below, soft contact shadow under the rider
  const hz = new THREE.Vector3();
  cam.getWorldDirection(hz);
  const far = new THREE.Vector3(cam.position.x + hz.x * 400, 0, cam.position.z + hz.z * 400).project(cam);
  const horizonY = THREE.MathUtils.clamp(-far.y * (height / 2), -height / 2, height / 2);
  const shadowPt = new THREE.Vector3(0.1, 0.0, 0).project(cam);
  const sx = shadowPt.x * (width / 2);
  const sy = -shadowPt.y * (height / 2);
  const dist = cam.position.length();
  const shadowRx = THREE.MathUtils.clamp((1.1 / dist) * (width / 2) * 0.7, 20, width);
  const shadowRy = THREE.MathUtils.clamp(shadowRx * 0.22 * Math.max(0.15, Math.abs(hz.y) * 2 + 0.1), 6, 200);
  const x0 = -width / 2;
  const y0 = -height / 2;

  const markup =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${width} ${height}" width="${width}" height="${height}">\n` +
    `<title>A pelican riding a bicycle</title>\n` +
    `<desc>Generated from a real-time three.js scene – the "pelican riding a bicycle" benchmark, 3D edition.</desc>\n` +
    `<defs>\n` +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a79b8"/><stop offset="0.55" stop-color="#9dbde0"/><stop offset="1" stop-color="#ffd1a3"/></linearGradient>\n` +
    `<linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2cda4"/><stop offset="1" stop-color="#cdb283"/></linearGradient>\n` +
    `<radialGradient id="sun" cx="0.72" cy="0.9" r="0.5"><stop offset="0" stop-color="#fff2cf" stop-opacity="0.95"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient>\n` +
    `<radialGradient id="shadow"><stop offset="0" stop-color="#4a3a2a" stop-opacity="0.45"/><stop offset="1" stop-color="#4a3a2a" stop-opacity="0"/></radialGradient>\n` +
    `</defs>\n` +
    `<rect x="${x0}" y="${y0}" width="${width}" height="${(horizonY - y0).toFixed(1)}" fill="url(#sky)"/>\n` +
    `<rect x="${x0}" y="${y0}" width="${width}" height="${(horizonY - y0).toFixed(1)}" fill="url(#sun)"/>\n` +
    `<rect x="${x0}" y="${horizonY.toFixed(1)}" width="${width}" height="${(height / 2 - horizonY).toFixed(1)}" fill="url(#sand)"/>\n` +
    `<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="${shadowRx.toFixed(1)}" ry="${shadowRy.toFixed(1)}" fill="url(#shadow)"/>\n` +
    `<g stroke-linejoin="round">${paths}</g>\n` +
    `</svg>`;

  disposables.forEach((m) => m.dispose());
  const blob = new Blob([markup], { type: "image/svg+xml" });
  return { url: URL.createObjectURL(blob), bytes: blob.size, faces, ms: performance.now() - t0, markup };
}

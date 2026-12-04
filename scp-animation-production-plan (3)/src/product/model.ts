import * as THREE from "three";
import {
  ACCENT,
  anodized,
  ceramic,
  line3,
  outlined,
  roundedExtrude,
  rubber,
  softBox,
  toon,
  torus,
} from "./materials";
import { createDisplay } from "./display";
import { ramp } from "./timeline";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const circleGeo = (r: number, n = 48) => new THREE.CylinderGeometry(r, r, 0.08, n, 1);
const zAxis = [Math.PI / 2, 0, 0] as [number, number, number];

function gripShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.13, 1.04);
  s.bezierCurveTo(0.42, 1.23, 1.12, 0.91, 1.38, 0.29);
  s.bezierCurveTo(1.63, -0.31, 1.38, -1.27, 0.91, -1.61);
  s.bezierCurveTo(0.46, -1.91, -0.13, -1.58, -0.24, -1.04);
  s.bezierCurveTo(-0.39, -0.37, -0.37, 0.55, -0.13, 1.04);
  return s;
}

function gripInsetShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.06, 0.72);
  s.bezierCurveTo(0.42, 0.86, 0.97, 0.63, 1.12, 0.18);
  s.bezierCurveTo(1.3, -0.34, 1.07, -1.06, 0.7, -1.31);
  s.bezierCurveTo(0.37, -1.53, -0.02, -1.3, -0.08, -0.88);
  s.bezierCurveTo(-0.19, -0.3, -0.22, 0.34, -0.06, 0.72);
  return s;
}

function radialBlade() {
  const s = new THREE.Shape();
  s.moveTo(0.12, 0.08);
  s.bezierCurveTo(0.28, 0.24, 0.7, 0.35, 0.96, 0.19);
  s.bezierCurveTo(0.81, 0.04, 0.7, -0.12, 0.31, -0.15);
  s.quadraticCurveTo(0.16, -0.06, 0.12, 0.08);
  return s;
}

function addPart(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: [number, number, number],
  options: { line?: number; rotation?: [number, number, number]; scale?: [number, number, number]; shadow?: boolean } = {},
) {
  const g = outlined(geometry, material, {
    position,
    rotation: options.rotation,
    scale: options.scale,
    width: options.line ?? 0.018,
    castShadow: options.shadow,
    receiveShadow: true,
  });
  parent.add(g);
  return g;
}

function addLabel(parent: THREE.Object3D, text: string, position: [number, number, number], size: number, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d")!;
  c.clearRect(0, 0, 128, 128);
  c.fillStyle = color;
  c.font = "600 54px Arial, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, 64, 67);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function makeJoystick(parent: THREE.Object3D, x: number, y: number, materials: ProductMaterials) {
  const root = new THREE.Group();
  root.position.set(x, y, 0.38);
  parent.add(root);

  addPart(root, circleGeo(0.405), materials.darkMetal, [0, 0, 0], { rotation: zAxis, line: 0.012 });
  const ring = torus(0.345, 0.025, materials.glow);
  ring.position.z = 0.065;
  root.add(ring);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.294, 0.335, 0.15, 40, 1), materials.rubber);
  cup.rotation.x = Math.PI / 2;
  cup.position.z = 0.08;
  cup.castShadow = true;
  root.add(cup);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.22, 24), materials.metal);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.15;
  root.add(shaft);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.29, 32, 20), materials.rubber);
  cap.scale.set(1, 1, 0.33);
  cap.position.z = 0.22;
  cap.castShadow = true;
  root.add(cap);

  const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.225, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), materials.rubberLight);
  capTop.rotation.x = Math.PI / 2;
  capTop.scale.set(1, 1, 0.5);
  capTop.position.z = 0.24;
  root.add(capTop);

  // Concentric tactile grooves on the thumb cup.
  for (let i = 0; i < 3; i++) {
    const r = 0.1 + i * 0.052;
    const groove = torus(r, 0.0055, materials.groove);
    groove.position.z = 0.285;
    root.add(groove);
  }

  return root;
}

function makeDpad(parent: THREE.Object3D, x: number, y: number, materials: ProductMaterials) {
  const root = new THREE.Group();
  root.position.set(x, y, 0.4);
  parent.add(root);
  const shape = roundedExtrude(0.245, 0.295, 0.075, 0.1, 0.025);
  const pieces: THREE.Group[] = [];
  const dirs: [number, number, number][] = [
    [0, 0.26, 0],
    [0.26, 0, Math.PI / 2],
    [0, -0.26, Math.PI],
    [-0.26, 0, -Math.PI / 2],
  ];
  dirs.forEach(([dx, dy, r]) => {
    const p = addPart(root, shape, materials.dpad, [dx, dy, 0], { rotation: [0, 0, r], line: 0.012 });
    pieces.push(p);
    const arrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.12, 3),
      materials.arrow,
    );
    arrow.rotation.z = r;
    arrow.position.set(dx, dy, 0.084);
    root.add(arrow);
  });
  const center = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.14, 0.06, 24), materials.darkMetal);
  center.rotation.x = Math.PI / 2;
  center.position.z = 0.02;
  root.add(center);
  return { root, pieces };
}

function makeFaceButtons(parent: THREE.Object3D, x: number, y: number, materials: ProductMaterials) {
  const root = new THREE.Group();
  root.position.set(x, y, 0.4);
  parent.add(root);
  const buttons: THREE.Group[] = [];
  const layout = [
    { l: "Y", x: 0, y: 0.3 },
    { l: "B", x: 0.3, y: 0 },
    { l: "A", x: 0, y: -0.3 },
    { l: "X", x: -0.3, y: 0 },
  ];
  const colors: Record<string, string> = { A: "#83e4d0", B: "#e0a983", X: "#a8b5e9", Y: "#e5d095" };
  layout.forEach((item) => {
    const g = new THREE.Group();
    g.position.set(item.x, item.y, 0);
    addPart(g, circleGeo(0.17, 40), materials.buttonBase, [0, 0, 0], { rotation: zAxis, line: 0.013 });
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.15, 0.11, 40), materials.button);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.083;
    cap.castShadow = true;
    g.add(cap);
    const ring = torus(0.149, 0.009, materials.glow);
    ring.position.z = 0.085;
    g.add(ring);
    addLabel(g, item.l, [0, 0, 0.145], 0.105, colors[item.l]);
    root.add(g);
    buttons.push(g);
  });
  return { root, buttons };
}

export type ProductMaterials = {
  chassis: THREE.Material;
  metal: THREE.Material;
  darkMetal: THREE.Material;
  ceramic: THREE.Material;
  ceramicLight: THREE.Material;
  rubber: THREE.Material;
  rubberLight: THREE.Material;
  dpad: THREE.Material;
  buttonBase: THREE.Material;
  button: THREE.Material;
  groove: THREE.Material;
  glow: THREE.Material;
  warmGlow: THREE.Material;
  arrow: THREE.Material;
  glass: THREE.Material;
  badge: THREE.Material;
  bridge: THREE.Material;
};

export type ProductRig = {
  root: THREE.Group;
  chassis: THREE.Group;
  phone: THREE.Group;
  leftGrip: THREE.Group;
  rightGrip: THREE.Group;
  fanRotor: THREE.Group;
  leftStick: THREE.Group;
  rightStick: THREE.Group;
  leftTriggers: THREE.Group[];
  rightTriggers: THREE.Group[];
  faceButtons: THREE.Group[];
  dpad: THREE.Group[];
  ledRings: THREE.Mesh[];
  display: ReturnType<typeof createDisplay>;
  update: (t: number, ambient: number) => void;
  dispose: () => void;
};

function roundedPanel(w: number, h: number, r: number, d: number, bevel: number) {
  return roundedExtrude(w, h, r, d, bevel);
}

export function createProduct(): ProductRig {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const materials: ProductMaterials = {
    chassis: ceramic(0x242c2e, 0.24),
    metal: anodized(0xb5c0c1),
    darkMetal: anodized(0x4e5a5e),
    ceramic: ceramic(0x1d2528, 0.3),
    ceramicLight: ceramic(0x303a3c, 0.32),
    rubber: rubber(0x151a1c),
    rubberLight: rubber(0x242b2d),
    dpad: toon(0x333d3e),
    buttonBase: anodized(0x657172),
    button: ceramic(0x30393a, 0.2),
    groove: new THREE.MeshBasicMaterial({ color: 0x596668 }),
    glow: new THREE.MeshBasicMaterial({ color: ACCENT, toneMapped: false, transparent: true, opacity: 0.72 }),
    warmGlow: new THREE.MeshBasicMaterial({ color: 0xe5bd78, toneMapped: false, transparent: true, opacity: 0.72 }),
    arrow: new THREE.MeshBasicMaterial({ color: 0xa5b1ae }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x10171b, metalness: 0.22, roughness: 0.13, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5 }),
    badge: new THREE.MeshBasicMaterial({ color: 0xd4e4df, transparent: true, opacity: 0.78, toneMapped: false }),
    bridge: ceramic(0x303a3b, 0.22),
  };

  // Sculpted magnesium bridge: twin beams float beneath the glass slab.
  addPart(chassis, roundedPanel(6.7, 0.4, 0.16, 0.4, 0.07), materials.bridge, [0, -1.49, -0.12], { line: 0.018 });
  addPart(chassis, roundedPanel(6.5, 0.3, 0.13, 0.32, 0.06), materials.bridge, [0, 1.51, -0.12], { line: 0.016 });
  addPart(chassis, roundedPanel(6.2, 0.2, 0.08, 0.22, 0.04), materials.metal, [0, -1.71, -0.1], { line: 0.012 });

  // The phone itself: separate floating magnetic dock with a live game simulation.
  const phone = new THREE.Group();
  chassis.add(phone);
  addPart(phone, roundedPanel(6.25, 3.33, 0.34, 0.35, 0.075), materials.metal, [0, 0, 0], { line: 0.024 });
  addPart(phone, roundedPanel(6.13, 3.22, 0.31, 0.27, 0.045), materials.chassis, [0, 0, 0.045], { line: 0.009 });

  const screenShape = roundedPanel(5.83, 2.9, 0.25, 0.035, 0.015);
  addPart(phone, screenShape, materials.glass, [0, 0, 0.205], { line: 0.004, shadow: false });
  const display = createDisplay();
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(5.72, 2.79),
    new THREE.MeshBasicMaterial({ map: display.texture, toneMapped: false }),
  );
  screen.position.set(0, 0, 0.229);
  phone.add(screen);

  // Ultra-thin camera glass + optical pair, deliberately away from the thumb area.
  const cameraPlate = new THREE.Mesh(new THREE.CircleGeometry(0.075, 32), materials.glass);
  cameraPlate.position.set(2.78, 1.25, 0.24);
  phone.add(cameraPlate);
  const cameraLens = new THREE.Mesh(new THREE.CircleGeometry(0.027, 24), materials.glow);
  cameraLens.position.set(2.78, 1.25, 0.245);
  phone.add(cameraLens);

  // Small fasteners along the phone's precision-machined rim.
  const screwGeo = new THREE.CylinderGeometry(0.047, 0.047, 0.022, 24);
  const screwPositions: [number, number, number][] = [
    [-2.96, 1.48, 0.2], [2.96, 1.48, 0.2], [-2.96, -1.48, 0.2], [2.96, -1.48, 0.2],
  ];
  screwPositions.forEach((p, i) => {
    const screw = new THREE.Mesh(screwGeo, materials.darkMetal);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(...p);
    phone.add(screw);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.006), materials.groove);
    slot.position.set(p[0], p[1], p[2] + (i < 2 ? 0.012 : -0.012));
    phone.add(slot);
  });

  // Rear graphite thermal loop and micro-turbine, visible during the rear orbit.
  const backPanel = addPart(phone, roundedPanel(5.98, 3.05, 0.28, 0.11, 0.035), materials.ceramic, [0, 0, -0.235], { line: 0.012 });
  backPanel.rotation.y = Math.PI;
  const thermal = addPart(phone, roundedPanel(2.15, 2.1, 0.42, 0.045, 0.02), materials.rubber, [-0.58, 0.03, -0.31], { line: 0.008 });
  thermal.rotation.y = Math.PI;
  const fanRotor = new THREE.Group();
  fanRotor.position.set(-0.58, 0.03, -0.39);
  phone.add(fanRotor);
  const fanRing1 = torus(0.79, 0.035, materials.metal);
  fanRing1.position.z = -0.006;
  fanRotor.add(fanRing1);
  const fanRing2 = torus(0.64, 0.013, materials.glow);
  fanRing2.position.z = 0.002;
  fanRotor.add(fanRing2);
  const bladeShape = radialBlade();
  for (let i = 0; i < 9; i++) {
    addPart(fanRotor, new THREE.ExtrudeGeometry(bladeShape, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }), materials.darkMetal, [0, 0, 0.01], { rotation: [0, 0, (i / 9) * Math.PI * 2 + 0.22], line: 0.009, shadow: false });
  }
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.26, 0.06, 36), materials.ceramicLight);
  fanHub.rotation.x = Math.PI / 2;
  fanHub.position.z = 0.045;
  fanRotor.add(fanHub);
  const fanCore = new THREE.Mesh(new THREE.CircleGeometry(0.09, 32), materials.glow);
  fanCore.position.z = 0.081;
  fanRotor.add(fanCore);

  // Backside graphite airflow ribs and graphite heat-pipe inlay.
  const backRibs: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i++) {
    const rib = new THREE.Mesh(softBox(0.055, 0.58 + (i % 3) * 0.12, 0.025, 0.025, 2), i % 6 === 0 ? materials.metal : materials.darkMetal);
    rib.position.set(1.35 + (i % 6) * 0.22, -0.98 + Math.floor(i / 6) * 0.56, -0.315);
    phone.add(rib);
    backRibs.push(rib);
  }
  const heatPath = line3(
    [V(0.35, 0.55, -0.315), V(0.92, 0.52, -0.32), V(1.05, 0.25, -0.32), V(1.07, -0.28, -0.32), V(1.45, -0.42, -0.32)],
    0.035,
    materials.warmGlow,
    40,
  );
  phone.add(heatPath);

  // Rear insignia / engraved production mark.
  const badgeCanvas = document.createElement("canvas");
  badgeCanvas.width = 640;
  badgeCanvas.height = 160;
  const bc = badgeCanvas.getContext("2d")!;
  bc.clearRect(0, 0, 640, 160);
  bc.fillStyle = "rgba(201,220,211,.82)";
  bc.font = "500 46px Arial, sans-serif";
  bc.letterSpacing = "11px";
  bc.fillText("LÁN   /   ARC—01", 12, 72);
  bc.fillStyle = "rgba(201,220,211,.44)";
  bc.font = "16px monospace";
  bc.letterSpacing = "5px";
  bc.fillText("ENGINEERED FOR YOUR PHONE", 16, 116);
  const badgeTex = new THREE.CanvasTexture(badgeCanvas);
  badgeTex.colorSpace = THREE.SRGBColorSpace;
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.56), new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true, depthWrite: false, toneMapped: false }));
  badge.position.set(1.24, 0.78, -0.316);
  badge.rotation.y = Math.PI;
  phone.add(badge);

  // Side-mounted buttons, USB-C, and acoustic/thermal apertures.
  for (let i = 0; i < 5; i++) {
    const grill = new THREE.Mesh(softBox(0.055, 0.13, 0.025, 0.025, 2), materials.darkMetal);
    grill.position.set(-1.5 + i * 0.37, -1.64, 0.08);
    phone.add(grill);
  }
  const usb = addPart(phone, softBox(0.42, 0.12, 0.05, 0.055, 3), materials.darkMetal, [0, -1.66, 0.05], { line: 0.01 });
  usb.rotation.z = 0;

  // Twin split palm-shells with flowing grip insets.
  const gripOuterGeo = new THREE.ExtrudeGeometry(gripShape(), { depth: 0.78, bevelEnabled: true, bevelThickness: 0.105, bevelSize: 0.09, bevelSegments: 4, curveSegments: 20 });
  gripOuterGeo.translate(0, 0, -0.39);
  gripOuterGeo.computeVertexNormals();
  const gripInsetGeo = new THREE.ExtrudeGeometry(gripInsetShape(), { depth: 0.075, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.024, bevelSegments: 3, curveSegments: 20 });
  gripInsetGeo.translate(0, 0, -0.037);
  gripInsetGeo.computeVertexNormals();

  const gripGroups: THREE.Group[] = [];
  const sticks: THREE.Group[] = [];
  const triggers: THREE.Group[][] = [];
  const buttons: THREE.Group[] = [];
  const dpadParts: THREE.Group[] = [];
  const ledRings: THREE.Mesh[] = [];
  const gripGrooveM = new THREE.MeshBasicMaterial({ color: 0x505a5a });

  [-1, 1].forEach((side) => {
    const grip = new THREE.Group();
    grip.position.set(side * 2.85, -0.02, -0.035);
    if (side < 0) grip.scale.x = -1;
    chassis.add(grip);
    gripGroups.push(grip);

    addPart(grip, gripOuterGeo, materials.ceramic, [0, 0, 0], { line: 0.031 });
    addPart(grip, gripInsetGeo, materials.rubber, [0.55, -0.08, 0.42], { line: 0.009, shadow: false });

    // Satin grip spine and hairline seam follow the shell's outer contour.
    const seam = line3(
      [V(0.12, 0.79, 0.405), V(0.53, 0.9, 0.408), V(1.08, 0.56, 0.408), V(1.2, 0.1, 0.408), V(1.13, -0.72, 0.408), V(0.78, -1.38, 0.408)],
      0.012,
      gripGrooveM,
      52,
    );
    grip.add(seam);

    // 42 mm telescopic rail, exposed only as the arc locks into its play position.
    const rail = new THREE.Group();
    rail.position.set(0.02, 0.84, -0.02);
    grip.add(rail);
    addPart(rail, softBox(0.98, 0.2, 0.19, 0.09, 3), materials.metal, [0.17, 0, 0], { line: 0.012 });
    addPart(rail, softBox(0.58, 0.07, 0.075, 0.03, 3), materials.darkMetal, [0.18, 0.015, 0.122], { line: 0.008 });
    const railLED = new THREE.Mesh(softBox(0.32, 0.022, 0.012, 0.01, 2), materials.glow);
    railLED.position.set(0.19, 0.016, 0.166);
    rail.add(railLED);

    // Hall-effect thumbstick pair, one on the left arc, one on the right.
    const stick = makeJoystick(grip, 0.49, -0.1, materials);
    sticks.push(stick);
    const stickGlow = torus(0.41, 0.012, materials.glow);
    stickGlow.position.set(0.49, -0.1, 0.478);
    grip.add(stickGlow);
    ledRings.push(stickGlow);

    if (side < 0) {
      const dp = makeDpad(grip, 0.55, -0.88, materials);
      dpadParts.push(...dp.pieces);
    } else {
      const face = makeFaceButtons(grip, 0.54, 0.16, materials);
      buttons.push(...face.buttons);
      const rs = makeJoystick(grip, 0.57, -0.78, materials);
      sticks.push(rs);
      const glow = torus(0.41, 0.012, materials.glow);
      glow.position.set(0.57, -0.78, 0.478);
      grip.add(glow);
      ledRings.push(glow);
    }

    // Two-stage shoulder triggers with satin knurling.
    const trigGroup: THREE.Group[] = [];
    [0, 1].forEach((i) => {
      const trigger = new THREE.Group();
      trigger.position.set(0.36 + i * 0.54, 1.03, 0.38);
      grip.add(trigger);
      addPart(trigger, roundedPanel(0.48, 0.23, 0.1, 0.18, 0.055), i === 0 ? materials.metal : materials.ceramicLight, [0, 0, 0], { line: 0.013 });
      for (let k = 0; k < 4; k++) {
        const knurl = new THREE.Mesh(softBox(0.022, 0.11, 0.01, 0.008, 2), materials.groove);
        knurl.position.set(-0.105 + k * 0.07, 0, 0.105);
        trigger.add(knurl);
      }
      trigGroup.push(trigger);
    });
    triggers.push(trigGroup);

    // Precision screws and underside grip scallops.
    [[0.14, 0.64], [0.97, 0.43], [0.92, -1.25], [0.05, -0.98]].forEach(([x, y]) => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.018, 20), materials.darkMetal);
      s.rotation.x = Math.PI / 2;
      s.position.set(x, y, 0.397);
      grip.add(s);
      const slit = new THREE.Mesh(softBox(0.045, 0.008, 0.006, 0.004, 2), materials.groove);
      slit.position.set(x, y, 0.409);
      grip.add(slit);
    });

    // Outer palm pressure capacitive bars.
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(softBox(0.42, 0.026, 0.012, 0.012, 2), i === 1 ? materials.glow : materials.darkMetal);
      bar.position.set(0.67, -1.49 + i * 0.1, 0.408);
      bar.rotation.z = -0.08;
      grip.add(bar);
    }
  });

  // Machined bridge rails and recessed spring tracks.
  const rails: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const rail = new THREE.Group();
    rail.position.set(side * 2.63, 0.02, 0.12);
    if (side < 0) rail.scale.x = -1;
    chassis.add(rail);
    addPart(rail, softBox(0.86, 0.3, 0.31, 0.11, 4), materials.metal, [0.27, 0, 0], { line: 0.018 });
    addPart(rail, softBox(0.56, 0.1, 0.09, 0.04, 3), materials.darkMetal, [0.29, 0, 0.196], { line: 0.008 });
    rails.push(rail);
  });

  // Front spine: a restrained logo plate and a floating cyan status glyph.
  const spineBadge = addPart(chassis, roundedPanel(1.0, 0.21, 0.09, 0.035, 0.014), materials.ceramicLight, [0, -1.49, 0.24], { line: 0.005, shadow: false });
  spineBadge.rotation.z = 0;
  const logCanvas = document.createElement("canvas");
  logCanvas.width = 512;
  logCanvas.height = 128;
  const lc = logCanvas.getContext("2d")!;
  lc.clearRect(0, 0, 512, 128);
  lc.fillStyle = "#bdd1cc";
  lc.font = "500 44px Arial, sans-serif";
  lc.letterSpacing = "10px";
  lc.textAlign = "center";
  lc.textBaseline = "middle";
  lc.fillText("LÁN  /  ARC—01", 256, 66);
  const logoTexture = new THREE.CanvasTexture(logCanvas);
  logoTexture.colorSpace = THREE.SRGBColorSpace;
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.83, 0.18), new THREE.MeshBasicMaterial({ map: logoTexture, transparent: true, toneMapped: false, depthWrite: false }));
  logo.position.set(0, -1.49, 0.264);
  chassis.add(logo);

  // A pair of magnetic phone fingers: soft titanium jaws over the edge.
  const jaws: THREE.Group[] = [];
  [-1, 1].forEach((side) => {
    const jaw = new THREE.Group();
    jaw.position.set(side * 3.12, 0, 0.18);
    chassis.add(jaw);
    addPart(jaw, softBox(0.2, 2.76, 0.22, 0.085, 4), materials.metal, [0, 0, 0], { line: 0.012 });
    addPart(jaw, softBox(0.14, 0.48, 0.15, 0.055, 3), materials.ceramic, [0, 0.79, 0.15], { line: 0.009 });
    addPart(jaw, softBox(0.14, 0.48, 0.15, 0.055, 3), materials.ceramic, [0, -0.79, 0.15], { line: 0.009 });
    const glow = new THREE.Mesh(softBox(0.025, 0.58, 0.016, 0.012, 2), materials.glow);
    glow.position.set(-side * 0.11, 0, 0.13);
    jaw.add(glow);
    jaws.push(jaw);
  });

  // Camera-side seam graphics, non-emissive engraved rather than printed.
  const seam = new THREE.Mesh(
    new THREE.TorusGeometry(0.04, 0.009, 6, 18),
    materials.warmGlow,
  );
  seam.position.set(0, -1.49, 0.27);
  chassis.add(seam);

  const leftGrip = gripGroups[0];
  const rightGrip = gripGroups[1];
  const leftTriggers = triggers[0];
  const rightTriggers = triggers[1];
  const leftStick = sticks[0];
  const rightStick = sticks[1];
  const fanPulse = materials.glow as THREE.MeshBasicMaterial;
  let displayTick = -1;

  const update = (t: number, ambient: number) => {
    const launch = ramp(t, 0.2, 2.4);
    root.scale.setScalar(0.93 + 0.07 * launch);
    root.position.y = -0.16 + 0.16 * launch + Math.sin(ambient * 0.55) * 0.045;
    root.rotation.z = Math.sin(ambient * 0.28) * 0.008;

    // The magnetic arc opens mechanically; independent shells follow the rail, no morphing.
    const extension = 0.18 * ramp(t, 5.5, 12.2);
    leftGrip.position.x = -(2.85 + extension);
    rightGrip.position.x = 2.85 + extension;
    rails.forEach((r) => {
      const side = r.scale.x < 0 ? -1 : 1;
      r.position.x = side * (2.63 + extension * 0.35);
    });

    // Mag-lock jaws breathe outward during the assembly reveal.
    const jawGap = 1 + 0.16 * ramp(t, 5.5, 9.6) * (1 - ramp(t, 10.8, 12.8));
    jaws.forEach((j, i) => {
      const side = i === 0 ? -1 : 1;
      j.position.x = side * 3.12 * jawGap;
    });

    // Trigger squeeze / tactile demo.
    const triggerPress = Math.max(
      ramp(t, 38.7, 39.15) * (1 - ramp(t, 39.35, 39.8)),
      ramp(t, 41.2, 41.65) * (1 - ramp(t, 41.88, 42.3)),
      ramp(t, 43.5, 43.9) * (1 - ramp(t, 44.1, 44.5)),
    );
    [...leftTriggers, ...rightTriggers].forEach((g, i) => {
      g.rotation.x = (i % 2 ? -1 : 1) * triggerPress * 0.13;
      g.position.z = 0.38 - triggerPress * 0.045;
    });

    // Independent Hall sticks: quiet calibration drift while the camera inspects them.
    const scan = ramp(t, 20.5, 21.3) * (1 - ramp(t, 26.5, 27.5));
    [leftStick, rightStick].forEach((g, i) => {
      const phase = ambient * (i ? 0.8 : 0.62) + i * 1.8;
      g.rotation.x = Math.sin(phase) * (0.055 + scan * 0.075);
      g.rotation.y = Math.cos(phase * 0.82) * (0.052 + scan * 0.068);
    });

    buttons.forEach((g, i) => {
      const press = Math.max(0, 1 - Math.abs(t - (38.4 + (i % 4) * 0.38)) / 0.12);
      g.position.z = press * 0.035;
      g.rotation.z = Math.sin(ambient * 0.48 + i) * 0.01;
    });
    dpadParts.forEach((g, i) => {
      const press = Math.max(0, 1 - Math.abs(t - (40.3 + (i % 3) * 0.17)) / 0.11);
      g.position.z = press * 0.035;
    });

    const backView = Math.max(ramp(t, 27.4, 31), 1 - ramp(t, 35.4, 39.2));
    fanRotor.rotation.z = ambient * (0.7 + backView * 4.8);
    fanPulse.color.setHex(ACCENT);
    fanRing2.material = materials.glow;
    ledRings.forEach((r, i) => {
      const halo = 0.5 + Math.sin(ambient * 2 + i * 1.2) * 0.17;
      (r.material as THREE.MeshBasicMaterial).opacity = halo;
    });

    // Phone remains mechanically seated; tiny camera-side Z excursion unveils the mag dock.
    const dockDemo = ramp(t, 46.4, 48.4) * (1 - ramp(t, 50.8, 52.5));
    phone.position.z = dockDemo * 0.25;
    phone.position.y = Math.sin(ambient * 0.55) * 0.012;
    if (ambient - displayTick > 1 / 24) {
      display.draw(t + ambient * 0.16);
      displayTick = ambient;
    }
  };

  const dispose = () => {
    display.dispose();
    logoTexture.dispose();
    badgeTex.dispose();
    chassis.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach((m) => m.dispose());
      }
    });
  };

  return {
    root,
    chassis,
    phone,
    leftGrip,
    rightGrip,
    fanRotor,
    leftStick,
    rightStick,
    leftTriggers,
    rightTriggers,
    faceButtons: buttons,
    dpad: dpadParts,
    ledRings,
    display,
    update,
    dispose,
  };
}
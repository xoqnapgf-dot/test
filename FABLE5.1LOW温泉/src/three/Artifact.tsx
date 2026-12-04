import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { makeProcMaterial, makeGlassMaterial, makeEmberMaterial, makeStoneMaterial } from "./materials";
import { makeShellGeometry, makeBellowsGeometry, makeLatheFromProfile, makeVeinCurve, ringPoints } from "./geometry";
import { sim } from "./sim";
import { useStore } from "../store";

const SHELLS = 12;
const BELLOWS = 6;
const VEINS = 8;
const HINGE_Y = 8.6;
const HINGE_R = 6.2;
const DROPS = 420;

const tmpO = new THREE.Object3D();
const tmpV = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

/** Orient a unit-height cylinder (centred) between two points */
function placeRod(o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number) {
  tmpV.subVectors(b, a);
  const len = tmpV.length();
  o.position.copy(a).addScaledVector(tmpV, 0.5);
  o.quaternion.setFromUnitVectors(UP, tmpV.normalize());
  o.scale.set(r, len, r);
}

export function Artifact() {
  const markReady = useStore((s) => s.markReady);
  const focus = useStore((s) => s.focus);

  // ---------- materials ----------
  const mats = useMemo(() => ({
    ceramic: makeProcMaterial("ceramic", { scale: 1.4, rimBias: 0.09, clip: true, side: THREE.DoubleSide }),
    ceramicCrown: makeProcMaterial("ceramic", { scale: 2.2, clip: true, side: THREE.DoubleSide }),
    bronze: makeProcMaterial("bronze", { scale: 1.2, clip: true }),
    bronzeFine: makeProcMaterial("bronze", { scale: 4, clip: true }),
    hide: makeProcMaterial("hide", { pleatFreq: 7, clip: true, side: THREE.DoubleSide }),
    glass: makeGlassMaterial(true),
    glassVein: makeGlassMaterial(false),
    ember: makeEmberMaterial(),
    stone: makeStoneMaterial(),
    drop: new THREE.MeshPhysicalMaterial({ color: 0xeafaf7, roughness: 0.02, metalness: 0, transmission: 0.6, thickness: 0.2, ior: 1.4, envMapIntensity: 2, clearcoat: 1 }),
  }), []);

  // ---------- geometries ----------
  const geo = useMemo(() => ({
    shell: makeShellGeometry({ height: 16, baseR: HINGE_R, bellyR: 8.6, topR: 2.7, halfAngle: (Math.PI / SHELLS) * 0.94, thickness: 0.34, ribs: 7 }),
    bellows: makeBellowsGeometry(1.05, 7, 0.22),
    crown: makeLatheFromProfile([[2.0, 0], [2.3, 0.3], [2.1, 1.0], [2.4, 1.6], [3.1, 2.6], [3.9, 3.4], [4.2, 3.8], [3.9, 3.95], [3.3, 3.5], [2.6, 2.8], [2.2, 2.0], [1.9, 1.0], [1.8, 0.2], [0, 0.2]]),
    funnel: makeLatheFromProfile([[0, 0], [0.9, 0], [3.6, 2.2], [3.7, 2.4], [1.0, 0.25], [0, 0.25]]),
    manifold: makeLatheFromProfile([[4.9, 0], [5.9, 0], [6.1, 0.3], [6.1, 0.9], [5.8, 1.1], [4.9, 1.1]]),
    sphere: new THREE.SphereGeometry(1, 12, 10),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 16),
    box: new THREE.BoxGeometry(1, 1, 1),
    torus: new THREE.TorusGeometry(1, 0.12, 12, 96),
  }), []);

  const veinCurves = useMemo(() => Array.from({ length: VEINS }, (_, i) => makeVeinCurve((i / VEINS) * Math.PI * 2 + Math.PI / VEINS, 5.9, 3.5, 16.6, 0.4)), []);
  const veinGeos = useMemo(() => veinCurves.map((c) => new THREE.TubeGeometry(c, 64, 0.2, 14, false)), [veinCurves]);

  // ---------- refs ----------
  const shellRefs = useRef<THREE.Group[]>([]);
  const bellowRefs = useRef<THREE.Mesh[]>([]);
  const topPlateRefs = useRef<THREE.Mesh[]>([]);
  const rockerRefs = useRef<THREE.Group[]>([]);
  const rodRefs = useRef<THREE.Mesh[]>([]);
  const pinRefs = useRef<THREE.Mesh[]>([]);
  const crankRef = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Group>(null);
  const vaneRef = useRef<THREE.Group>(null);
  const dropsRef = useRef<THREE.InstancedMesh>(null);
  const emberLight = useRef<THREE.PointLight>(null);
  const emberLight2 = useRef<THREE.PointLight>(null);
  const mistRef = useRef<THREE.Group>(null);

  // droplet seeds
  const drops = useMemo(() => Array.from({ length: DROPS }, () => ({ a: Math.random() * Math.PI * 2, t: Math.random(), s: 0.6 + Math.random() * 0.8, r: 0.6 + Math.random() * 0.7 })), []);

  // rivets (instanced) around hearth bands and shell hinges
  const rivets = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    [0.6, 2.2, 3.1].forEach((y) => pts.push(...ringPoints(48, 5.08, y)));
    pts.push(...ringPoints(36, 6.25, HINGE_Y - 0.25));
    pts.push(...ringPoints(36, 2.35, 24.1));
    return pts;
  }, []);
  const rivetRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = rivetRef.current; if (!m) return;
    rivets.forEach((p, i) => {
      tmpO.position.copy(p);
      tmpO.lookAt(0, p.y, 0);
      tmpO.scale.setScalar(0.09);
      tmpO.updateMatrix();
      m.setMatrixAt(i, tmpO.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [rivets]);

  // copper lattice struts between gill rings (instanced)
  const RINGS = 9;
  const ringY = (k: number) => 9.4 + k * 1.2;
  const ringR = (k: number) => 4.3 - k * 0.27;
  const struts = useMemo(() => {
    const out: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];
    for (let k = 0; k < RINGS - 1; k++)
      for (let j = 0; j < 20; j++) {
        const ang = (j / 20) * Math.PI * 2 + (k % 2) * (Math.PI / 20);
        const ang2 = ang + Math.PI / 20;
        out.push({ a: new THREE.Vector3(Math.cos(ang) * ringR(k), ringY(k), Math.sin(ang) * ringR(k)), b: new THREE.Vector3(Math.cos(ang2) * ringR(k + 1), ringY(k + 1), Math.sin(ang2) * ringR(k + 1)) });
      }
    return out;
  }, []);
  const strutRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = strutRef.current; if (!m) return;
    struts.forEach((s, i) => { placeRod(tmpO, s.a, s.b, 0.045); tmpO.updateMatrix(); m.setMatrixAt(i, tmpO.matrix); });
    m.instanceMatrix.needsUpdate = true;
  }, [struts]);

  // mist sprite texture (runtime canvas, no external file)
  const mistTex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "rgba(220,235,235,0.55)"); g.addColorStop(0.5, "rgba(210,225,228,0.18)"); g.addColorStop(1, "rgba(200,220,225,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const mistSeeds = useMemo(() => Array.from({ length: 28 }, (_, i) => ({ a: (i / 28) * Math.PI * 2 + Math.random(), r: 6 + Math.random() * 11, y: 0.6 + Math.random() * 3, s: 5 + Math.random() * 7, p: Math.random() * 10 })), []);

  // world side-effects of focus points. Only the "core" point needs a section cut — every other
  // point, and clearing the focus entirely, must explicitly restore the full (uncut) artifact so
  // Section mode can never get left on "by accident" with no way back.
  useEffect(() => {
    const st = useStore.getState();
    if (!focus) { st.setCutaway(false); return; }
    const fp = st.artifact;
    switch (focus) {
      case "shells": st.setCutaway(false); if (fp === "sealed") st.setArtifact("breathing"); break;
      case "core": st.setCutaway(true); if (fp === "sealed") st.setArtifact("breathing"); break;
      case "bellows": st.setCutaway(false); if (fp === "sealed") st.setArtifact("breathing"); break;
      case "hearth": st.setCutaway(false); sim.flare = 0.6; break;
      case "veins": st.setCutaway(false); st.setArtifact("bloom"); break;
      case "crown": st.setCutaway(false); if (fp === "sealed") st.setArtifact("breathing"); break;
    }
  }, [focus]);

  useEffect(() => { markReady("artifact"); }, [markReady]);

  // ---------- per-frame animation ----------
  useFrame(() => {
    const t = sim.time;
    // shells unfurl: each with slight stagger so the pod opens like a breath, not a switch
    shellRefs.current.forEach((g, i) => {
      if (!g) return;
      const stagger = 0.5 + 0.5 * Math.sin(i * 2.3);
      const o = THREE.MathUtils.clamp(sim.open * 1.15 - stagger * 0.15, 0, 1);
      const eased = o * o * (3 - 2 * o);
      g.rotation.z = -eased * THREE.MathUtils.degToRad(68);
      // breathing micro-motion while active
      g.rotation.z -= Math.sin(t * 1.25 * 1.0 + i * 0.5) * 0.012 * sim.breath * eased;
    });
    // bellows rocker train — crank first so the pins have fresh world matrices
    if (crankRef.current) { crankRef.current.rotation.y = sim.crank; crankRef.current.updateMatrixWorld(true); }
    for (let i = 0; i < BELLOWS; i++) {
      const phase = (i / BELLOWS) * Math.PI * 2;
      const a = sim.crank + phase;
      const amp = 0.95 * sim.breath + 0.03;
      const rockAng = Math.asin(THREE.MathUtils.clamp(0.28 * amp * Math.sin(a), -0.99, 0.99));
      const rocker = rockerRefs.current[i];
      if (rocker) { rocker.rotation.z = rockAng; rocker.updateMatrixWorld(); }
      // outer end (bellows side) at local x=+2.0 from pivot: height offset
      const pivotY = 7.1, L = 2.0;
      const topY = pivotY + L * Math.sin(rockAng) - 0.1; // bellows hang from the outer (+L) arm
      const baseY = 3.35;
      const h = THREE.MathUtils.clamp(topY - baseY, 2.2, 4.8);
      const b = bellowRefs.current[i];
      if (b) b.scale.set(1, h, 1);
      const tp = topPlateRefs.current[i];
      if (tp) tp.position.y = baseY + h + 0.08;
      // connecting rod: from crank pin (inner) to rocker inner end
      const rod = rodRefs.current[i];
      const pin = pinRefs.current[i];
      if (rod && pin && crankRef.current) {
        pin.getWorldPosition(tmpV2);
        // rocker inner end world pos
        rocker?.localToWorld(tmpV.set(-L, 0, 0));
        placeRod(rod, tmpV2.clone(), tmpV.clone(), 0.07);
      }
    }
    // crown yaw into the wind, vane trails
    if (crownRef.current) crownRef.current.rotation.y = Math.sin(sim.crownYaw * 0.6) * 0.8 + sim.crownYaw * 0.15;
    if (vaneRef.current) vaneRef.current.rotation.y = sim.crownYaw * 1.6;
    // hearth
    (mats.ember.uniforms.uHeat as { value: number }).value = sim.heat;
    const glow = Math.max(0, sim.heat - 0.25) * (1 - sim.day * 0.75);
    if (emberLight.current) emberLight.current.intensity = 60 * glow * (0.9 + 0.1 * Math.sin(t * 7.3) * Math.sin(t * 3.1));
    if (emberLight2.current) emberLight2.current.intensity = 180 * glow * sim.open;
    // droplets along the gill helix, then falling through the flue
    const dm = dropsRef.current;
    if (dm) {
      const vis = sim.flow;
      for (let i = 0; i < DROPS; i++) {
        const d = drops[i];
        d.t += 0.016 * 0.09 * d.s * (0.25 + vis);
        if (d.t > 1.3) { d.t = 0; d.a = Math.random() * Math.PI * 2; }
        let x: number, y: number, z: number, sc: number;
        if (d.t < 1) {
          const k = d.t * (RINGS - 1);
          const yy = ringY(RINGS - 1) - d.t * (ringY(RINGS - 1) - ringY(0));
          const rr = ringR(RINGS - 1 - k) + 0.16;
          const ang = d.a + d.t * Math.PI * 3.5;
          x = Math.cos(ang) * rr; y = yy; z = Math.sin(ang) * rr;
          sc = 0.07 + 0.05 * Math.sin(d.t * 40 + d.a);
        } else {
          const f = (d.t - 1) / 0.3;
          x = Math.cos(d.a) * 0.5 * d.r; z = Math.sin(d.a) * 0.5 * d.r; y = 9.2 - f * 5.5; sc = 0.1;
        }
        const show = vis > 0.02 && (d.t < 1 ? (i / DROPS) < vis * 1.1 : true);
        tmpO.position.set(x, y, z);
        tmpO.scale.setScalar(show ? sc * (0.3 + 0.7 * vis) : 0.0001);
        tmpO.updateMatrix();
        dm.setMatrixAt(i, tmpO.matrix);
      }
      dm.instanceMatrix.needsUpdate = true;
    }
    // mist in the basin at night bloom
    if (mistRef.current) {
      const strength = sim.flow * (1 - sim.day * 0.7);
      mistRef.current.children.forEach((c, i) => {
        const s = mistSeeds[i];
        const a = s.a + t * 0.05;
        c.position.set(Math.cos(a) * s.r, s.y + Math.sin(t * 0.3 + s.p) * 0.3, Math.sin(a) * s.r);
        const m = (c as THREE.Sprite).material as THREE.SpriteMaterial;
        m.opacity = strength * (0.35 + 0.25 * Math.sin(t * 0.5 + s.p));
        c.scale.setScalar(s.s * (0.7 + 0.3 * strength));
      });
    }
    // vein glass cools / wets with flow
    mats.glassVein.attenuationDistance = THREE.MathUtils.lerp(6, 1.6, sim.flow);
  });

  const shellHinges = useMemo(() => Array.from({ length: SHELLS }, (_, i) => (i / SHELLS) * Math.PI * 2), []);

  return (
    <group>
      {/* ───── Pedestal: octagonal stone plinth ───── */}
      <mesh geometry={geo.cyl} material={mats.stone} position={[0, -0.6, 0]} scale={[7.4, 1.2, 7.4]} receiveShadow castShadow />
      <mesh material={mats.stone} position={[0, 0.15, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[6.4, 6.9, 0.5, 8]} />
      </mesh>

      {/* ───── Hearth drum: 24 bronze staves with vent gaps, ember core inside ───── */}
      <group position={[0, 0.4, 0]}>
        <mesh geometry={geo.cyl} material={mats.ember} position={[0, 1.4, 0]} scale={[4.5, 2.6, 4.5]} />
        <pointLight ref={emberLight} position={[0, 1.6, 0]} color={0xff7a2a} distance={40} decay={2} castShadow={false} />
        <pointLight ref={emberLight2} position={[0, 15, 0]} color={0xff9a4a} distance={30} decay={2} />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return (
            <mesh key={i} geometry={geo.box} material={mats.bronze} position={[Math.cos(a) * 4.85, 1.45, Math.sin(a) * 4.85]} rotation={[0, -a, 0]} scale={[0.32, 2.9, 1.0]} castShadow receiveShadow />
          );
        })}
        {/* bands */}
        {[0.2, 1.8, 2.7].map((y, i) => (
          <mesh key={i} geometry={geo.torus} material={mats.bronze} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[5.05, 5.05, 1.3]} castShadow />
        ))}
        {/* top plate */}
        <mesh geometry={geo.cyl} material={mats.bronze} position={[0, 2.95, 0]} scale={[5.3, 0.3, 5.3]} castShadow receiveShadow />
        {/* vein manifold ring */}
        <mesh geometry={geo.manifold} material={mats.bronzeFine} position={[0, 2.6, 0]} castShadow />
      </group>

      {/* ───── Bellows train ───── */}
      <group ref={crankRef} position={[0, 5.0, 0]}>
        <mesh geometry={geo.torus} material={mats.bronzeFine} rotation={[Math.PI / 2, 0, 0]} scale={[3.2, 3.2, 1.2]} castShadow />
        {Array.from({ length: BELLOWS }, (_, i) => {
          const a = (i / BELLOWS) * Math.PI * 2;
          return <mesh key={i} ref={(el) => { if (el) pinRefs.current[i] = el; }} geometry={geo.cyl} material={mats.bronzeFine} position={[Math.cos(a) * 3.2, 0, Math.sin(a) * 3.2]} scale={[0.14, 0.5, 0.14]} />;
        })}
        {/* spokes */}
        {Array.from({ length: 3 }, (_, i) => (
          <mesh key={i} geometry={geo.box} material={mats.bronzeFine} rotation={[0, (i / 3) * Math.PI, 0]} scale={[6.4, 0.12, 0.2]} />
        ))}
        <mesh geometry={geo.cyl} material={mats.bronzeFine} scale={[0.5, 0.5, 0.5]} />
      </group>
      {Array.from({ length: BELLOWS }, (_, i) => {
        const a = (i / BELLOWS) * Math.PI * 2;
        const R = 7.6;
        return (
          <group key={i} rotation={[0, -a, 0]}>
            {/* base plate + bellows body + top plate, at radius R */}
            <mesh geometry={geo.cyl} material={mats.bronze} position={[R, 3.2, 0]} scale={[1.35, 0.3, 1.35]} castShadow receiveShadow />
            <mesh ref={(el) => { if (el) bellowRefs.current[i] = el; }} geometry={geo.bellows} material={mats.hide} position={[R, 3.35, 0]} castShadow receiveShadow />
            <mesh ref={(el) => { if (el) topPlateRefs.current[i] = el; }} geometry={geo.cyl} material={mats.bronze} position={[R, 7.2, 0]} scale={[1.3, 0.22, 1.3]} castShadow />
            {/* inboard column standing on the manifold ring, carrying the rocker pivot */}
            <mesh geometry={geo.cyl} material={mats.bronze} position={[R - 2.0, 5.25, 0]} scale={[0.26, 3.7, 0.26]} castShadow />
            <mesh geometry={geo.cyl} material={mats.bronze} position={[R - 2.0, 3.55, 0]} scale={[0.6, 0.3, 0.6]} />
            <group ref={(el) => { if (el) rockerRefs.current[i] = el; }} position={[R - 2.0, 7.1, 0]}>
              {/* rocker arm: bellows hang from +2, crank link at -2 — a cast bronze beam */}
              <mesh geometry={geo.box} material={mats.bronzeFine} scale={[4.4, 0.28, 0.24]} castShadow />
              <mesh geometry={geo.cyl} material={mats.bronzeFine} rotation={[Math.PI / 2, 0, 0]} scale={[0.32, 0.5, 0.32]} />
              <mesh geometry={geo.cyl} material={mats.bronzeFine} position={[2.0, -0.55, 0]} scale={[0.1, 1.1, 0.1]} />
              <mesh geometry={geo.cyl} material={mats.bronzeFine} position={[-2.0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.16, 0.4, 0.16]} />
            </group>
            {/* air duct: hide hose from the bellows base into the shell ring plenum */}
            <mesh geometry={geo.cyl} material={mats.hide} position={[R - 0.9, 4.6, 0.9]} rotation={[0.25, 0, Math.PI / 2 - 0.9]} scale={[0.3, 2.6, 0.3]} castShadow />
          </group>
        );
      })}

      {/* connecting rods (world-space, oriented each frame) */}
      {Array.from({ length: BELLOWS }, (_, i) => (
        <mesh key={i} ref={(el) => { if (el) rodRefs.current[i] = el; }} geometry={geo.cyl} material={mats.bronzeFine} castShadow />
      ))}

      {/* ───── Hinge collar and gill shells ───── */}
      <mesh geometry={geo.torus} material={mats.bronze} position={[0, HINGE_Y - 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[HINGE_R, HINGE_R, 2.2]} castShadow receiveShadow />
      <mesh geometry={geo.cyl} material={mats.ceramic} position={[0, HINGE_Y - 0.5, 0]} scale={[6.0, 0.5, 6.0]} castShadow receiveShadow />
      {shellHinges.map((a, i) => (
        <group key={i} rotation={[0, -a, 0]}>
          <group position={[HINGE_R, HINGE_Y, 0]} ref={(el) => { if (el) shellRefs.current[i] = el; }}>
            <mesh geometry={geo.shell} material={mats.ceramic} castShadow receiveShadow />
            {/* hinge knuckles */}
            <mesh geometry={geo.cyl} material={mats.bronzeFine} rotation={[Math.PI / 2, 0, 0]} position={[0.15, 0.1, 0]} scale={[0.22, 2.4, 0.22]} castShadow />
          </group>
        </group>
      ))}

      {/* ───── Condensation stack: glass gill rings + copper lattice + flue ───── */}
      {Array.from({ length: RINGS }, (_, k) => (
        <mesh key={k} geometry={geo.torus} material={mats.glass} position={[0, ringY(k), 0]} rotation={[Math.PI / 2, 0, 0]} scale={[ringR(k), ringR(k), 1.5]} castShadow />
      ))}
      <instancedMesh ref={strutRef} args={[geo.cyl, mats.bronzeFine, struts.length]} castShadow />
      <mesh geometry={geo.cyl} material={mats.glass} position={[0, 15, 0]} scale={[0.95, 14, 0.95]} />
      <mesh geometry={geo.cyl} material={mats.bronzeFine} position={[0, 8.4, 0]} scale={[1.25, 0.8, 1.25]} castShadow />
      <mesh geometry={geo.funnel} material={mats.glass} position={[0, 7.2, 0]} />
      <mesh geometry={geo.cyl} material={mats.bronzeFine} position={[0, 5.4, 0]} scale={[1.15, 4.0, 1.15]} castShadow />
      <mesh geometry={geo.cyl} material={mats.bronzeFine} position={[0, 22.0, 0]} scale={[1.3, 0.6, 1.3]} castShadow />
      <instancedMesh ref={dropsRef} args={[geo.sphere, mats.drop, DROPS]} frustumCulled={false} />

      {/* ───── Crown: wind scoop + vane ───── */}
      <mesh geometry={geo.cyl} material={mats.bronze} position={[0, 24.0, 0]} scale={[2.4, 0.9, 2.4]} castShadow />
      <group ref={crownRef} position={[0, 24.4, 0]}>
        <mesh geometry={geo.crown} material={mats.ceramicCrown} castShadow receiveShadow />
        {/* scoop opening is asymmetric: a cut hood faces the wind */}
        <mesh geometry={geo.box} material={mats.ceramicCrown} position={[2.9, 3.6, 0]} rotation={[0, 0, 0.5]} scale={[2.6, 0.3, 3.4]} castShadow />
        <group ref={vaneRef} position={[0, 4.2, 0]}>
          <mesh geometry={geo.cyl} material={mats.bronzeFine} scale={[0.12, 2.6, 0.12]} position={[0, 0.8, 0]} />
          <mesh geometry={geo.box} material={mats.bronzeFine} position={[0, 1.9, -1.4]} scale={[0.06, 1.1, 2.4]} castShadow />
          <mesh geometry={geo.sphere} material={mats.bronzeFine} position={[0, 2.15, 0]} scale={0.22} />
        </group>
      </group>

      {/* ───── Glass veins to the cisterns ───── */}
      {veinGeos.map((g, i) => (
        <mesh key={i} geometry={g} material={mats.glassVein} castShadow />
      ))}
      {veinCurves.map((c, i) => {
        const p0 = c.getPoint(0), p1 = c.getPoint(1);
        return (
          <group key={i}>
            <mesh geometry={geo.torus} material={mats.bronzeFine} position={p0.toArray()} rotation={[0, -Math.atan2(p0.z, p0.x), Math.PI / 2]} scale={[0.32, 0.32, 1.5]} />
            <mesh geometry={geo.torus} material={mats.bronzeFine} position={p1.toArray()} rotation={[0, -Math.atan2(p1.z, p1.x), Math.PI / 2]} scale={[0.32, 0.32, 1.5]} />
          </group>
        );
      })}

      {/* ───── rivets & mist ───── */}
      <instancedMesh ref={rivetRef} args={[geo.sphere, mats.bronzeFine, rivets.length]} />
      <group ref={mistRef}>
        {mistSeeds.map((_, i) => (
          <sprite key={i}>
            <spriteMaterial map={mistTex} transparent depthWrite={false} opacity={0} color={0xdfeeee} />
          </sprite>
        ))}
      </group>
    </group>
  );
}

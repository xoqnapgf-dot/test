import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useStore, FOCUS_POINTS } from "../store";
import { sim } from "./sim";

export const HOME_POS = new THREE.Vector3(46, 17, 40);
export const HOME_TGT = new THREE.Vector3(0, 11, 0);

type V3 = [number, number, number];
interface Shot { t0: number; t1: number; from: V3; to: V3; tgtFrom: V3; tgtTo: V3; cut?: boolean; label: string; cn: string }

/** 66 s cinematic tour. Positions are interpolated in cylindrical space around the Lung so the camera orbits rather than cuts through it. */
const SHOTS: Shot[] = [
  { t0: 0, t1: 9.5, from: [150, 7, 190], to: [105, 12, 135], tgtFrom: [-40, 10, -60], tgtTo: [0, 12, 0], cut: true, label: "Ashkelen Pan. A dead lake, a living machine.", cn: "阿什凯伦盐原" },
  { t0: 9.5, t1: 18, from: [36, 1.4, 22], to: [27, 3.2, 17], tgtFrom: [0, 15, 0], tgtTo: [0, 13, 0], cut: true, label: "The Aquifer Lung — sealed since dawn, holding the day's heat.", cn: "息泉 · 封闭" },
  { t0: 18, t1: 26.5, from: [15, 7.5, 9], to: [12.2, 6.2, 5.2], tgtFrom: [6, 5.5, 0], tgtTo: [6.5, 5.2, 0], cut: true, label: "Dusk. The hearth's stored heat drives the bellows train.", cn: "黄昏 · 风箱启动" },
  { t0: 26.5, t1: 34, from: [10.2, 9.6, 3.4], to: [9.1, 10.6, 2.6], tgtFrom: [7.2, 10.5, 1.4], tgtTo: [6.8, 11.4, 1.2], cut: true, label: "Thrown stoneware. Glaze crackled by ten thousand cold nights.", cn: "鳃瓣 · 釉裂" },
  { t0: 34, t1: 43, from: [9.5, 15.5, 1.5], to: [7.4, 13.8, -2.2], tgtFrom: [0, 14.5, 0], tgtTo: [0, 13.5, 0], cut: true, label: "Inside: dew beads on the glass gills and runs the spiral to the flue.", cn: "剖面 · 凝露栈" },
  { t0: 43, t1: 53, from: [13, 12, 11], to: [31, 17, 25], tgtFrom: [0, 13, 0], tgtTo: [0, 13, 0], label: "Full bloom. Twelve shells open to the night wind.", cn: "全开 · 呼吸" },
  { t0: 53, t1: 61.5, from: [31, 17, 25], to: [72, 24, 60], tgtFrom: [0, 13, 0], tgtTo: [0, 10, 0], label: "Eight veins. Twelve cisterns. One night's water for a city that is gone.", cn: "玻璃脉 · 蓄水池" },
  { t0: 61.5, t1: 66, from: [72, 24, 60], to: [HOME_POS.x, HOME_POS.y, HOME_POS.z], tgtFrom: [0, 10, 0], tgtTo: [HOME_TGT.x, HOME_TGT.y, HOME_TGT.z], label: "", cn: "" },
];

/** world-state events along the tour timeline */
const EVENTS: { t: number; run: () => void }[] = [
  { t: 0, run: () => { const s = useStore.getState(); s.setLight("day"); s.setArtifact("sealed"); s.setCutaway(false); } },
  { t: 17, run: () => useStore.getState().setLight("night") },
  { t: 19.5, run: () => useStore.getState().setArtifact("breathing") },
  { t: 34, run: () => useStore.getState().setCutaway(true) },
  { t: 42.5, run: () => useStore.getState().setCutaway(false) },
  { t: 43.5, run: () => useStore.getState().setArtifact("bloom") },
];

const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10); // smootherstep
const cyl = (p: THREE.Vector3) => ({ a: Math.atan2(p.z, p.x), r: Math.hypot(p.x, p.z), y: p.y });
function lerpCyl(a: THREE.Vector3, b: THREE.Vector3, k: number, out: THREE.Vector3) {
  const A = cyl(a), B = cyl(b);
  let da = B.a - A.a;
  while (da > Math.PI) da -= Math.PI * 2;
  while (da < -Math.PI) da += Math.PI * 2;
  const ang = A.a + da * k;
  const r = THREE.MathUtils.lerp(A.r, B.r, k);
  out.set(Math.cos(ang) * r, THREE.MathUtils.lerp(A.y, B.y, k), Math.sin(ang) * r);
  return out;
}

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _ta = new THREE.Vector3(), _tb = new THREE.Vector3();

export function Director() {
  const { camera } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const phase = useStore((s) => s.phase);
  const tourKey = useStore((s) => s.tourKey);
  const resetKey = useStore((s) => s.resetKey);
  const focus = useStore((s) => s.focus);

  const tour = useRef<{ t: number; fired: Set<number> } | null>(null);
  const flight = useRef<{ p0: THREE.Vector3; t0: THREE.Vector3; p1: THREE.Vector3; t1: THREE.Vector3; d: number; t: number } | null>(null);
  const lookTarget = useRef(new THREE.Vector3().copy(HOME_TGT));
  const first = useRef(true);

  useEffect(() => { camera.userData.lookTarget = lookTarget.current; }, [camera]);

  // start / restart tour
  useEffect(() => {
    if (phase === "tour") { tour.current = { t: 0, fired: new Set() }; flight.current = null; }
    else tour.current = null;
  }, [phase, tourKey]);

  // initial camera (intro screen behind the title)
  useEffect(() => {
    if (first.current) { camera.position.set(150, 7, 190); lookTarget.current.set(-40, 10, -60); camera.lookAt(lookTarget.current); first.current = false; }
  }, [camera]);

  const startFlight = (p1: THREE.Vector3, t1: THREE.Vector3, d: number) => {
    flight.current = { p0: camera.position.clone(), t0: lookTarget.current.clone(), p1: p1.clone(), t1: t1.clone(), d, t: 0 };
  };

  useEffect(() => { if (resetKey > 0 && phase === "free") startFlight(HOME_POS, HOME_TGT, 2.2); }, [resetKey]); // eslint-disable-line
  useEffect(() => {
    if (!focus || phase !== "free") return;
    const fp = FOCUS_POINTS.find((f) => f.id === focus);
    if (fp) startFlight(new THREE.Vector3(...fp.pos), new THREE.Vector3(...fp.target), 2.6);
  }, [focus]); // eslint-disable-line

  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05);
    const c = controls.current;
    const st = useStore.getState();

    if (tour.current) {
      const T = tour.current;
      T.t += dt;
      EVENTS.forEach((e, i) => { if (!T.fired.has(i) && T.t >= e.t) { T.fired.add(i); e.run(); } });
      const shot = SHOTS.find((s) => T.t >= s.t0 && T.t < s.t1) ?? SHOTS[SHOTS.length - 1];
      const k = ease(THREE.MathUtils.clamp((T.t - shot.t0) / (shot.t1 - shot.t0), 0, 1));
      _a.set(...shot.from); _b.set(...shot.to); _ta.set(...shot.tgtFrom); _tb.set(...shot.tgtTo);
      lerpCyl(_a, _b, k, camera.position);
      lookTarget.current.lerpVectors(_ta, _tb, k);
      camera.lookAt(lookTarget.current);
      if (st.tourStep !== shot.label) st.setTourStep(shot.label + (shot.cn ? "|" + shot.cn : ""));
      if (c) { c.enabled = false; c.target.copy(lookTarget.current); }
      if (T.t >= SHOTS[SHOTS.length - 1].t1) {
        tour.current = null;
        camera.position.copy(HOME_POS); lookTarget.current.copy(HOME_TGT);
        if (c) { c.target.copy(HOME_TGT); c.enabled = true; c.update(); }
        st.setTourStep("");
        st.setPhase("free");
      }
      return;
    }

    if (flight.current) {
      const F = flight.current;
      F.t += dt;
      const k = ease(THREE.MathUtils.clamp(F.t / F.d, 0, 1));
      lerpCyl(F.p0, F.p1, k, camera.position);
      lookTarget.current.lerpVectors(F.t0, F.t1, k);
      camera.lookAt(lookTarget.current);
      if (c) { c.enabled = false; c.target.copy(lookTarget.current); }
      if (F.t >= F.d) { flight.current = null; if (c) { c.enabled = true; c.update(); } }
      return;
    }

    if (phase === "intro" || phase === "loading") {
      // slow drift behind the title
      const t = sim.time;
      camera.position.set(150 + Math.sin(t * 0.05) * 6, 7 + Math.sin(t * 0.08) * 0.6, 190 + Math.cos(t * 0.05) * 6);
      lookTarget.current.set(-40, 10, -60);
      camera.lookAt(lookTarget.current);
      if (c) c.enabled = false;
      return;
    }

    if (c) {
      if (!c.enabled) { c.enabled = true; c.target.copy(lookTarget.current); c.update(); }
      lookTarget.current.copy(c.target);
      // never go under the salt
      if (camera.position.y < 0.7) camera.position.y = 0.7;
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3.5}
      maxDistance={220}
      maxPolarAngle={Math.PI / 2 - 0.02}
      rotateSpeed={0.6}
      zoomSpeed={0.8}
      panSpeed={0.6}
      target={HOME_TGT}
      enabled={false}
      onStart={() => { const s = useStore.getState(); if (s.focus) s.setFocus(null); }}
    />
  );
}

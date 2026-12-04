import * as THREE from "three";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BIKE, rig, useApp } from "../state";
import { Bicycle } from "./Bicycle";
import { Pelican } from "./Pelican";
import { mats } from "./materials";

export const riderRef: { current: THREE.Group | null } = { current: null };

/** Drives the shared rig state – mounted before the bike & pelican so they read fresh numbers. */
function Driver() {
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { speed: target, paused } = useApp.getState();
    const goal = paused ? 0 : target;
    rig.speed += (goal - rig.speed) * (1 - Math.exp(-dt * 1.4));
    if (Math.abs(rig.speed) < 1e-3) rig.speed = 0;
    rig.time += dt;
    rig.distance += rig.speed * dt;
    rig.wheelAngle = rig.distance / BIKE.R;
    rig.crankAngle = -rig.wheelAngle * BIKE.ratio;
    rig.cadence = (rig.speed / (2 * Math.PI * BIKE.R)) * BIKE.ratio * 60;
    const t = rig.time;
    const s = THREE.MathUtils.clamp(rig.speed / 4, 0, 1);
    rig.steer = (Math.sin(t * 0.9) * 0.03 + Math.sin(t * 2.3) * 0.012) * s + Math.sin(rig.crankAngle) * 0.012 * s;
    rig.lean = -Math.sin(rig.crankAngle) * 0.028 * s + rig.steer * 0.3;
    rig.wind = s;
    rig.steerQuat.setFromAxisAngle(BIKE.steerAxis, rig.steer);
    const c = Math.cos(rig.crankAngle);
    const sn = Math.sin(rig.crankAngle);
    rig.pedalR.set(BIKE.bb.x + BIKE.crank * c, BIKE.bb.y + BIKE.crank * sn, BIKE.pedalZ);
    rig.pedalL.set(BIKE.bb.x - BIKE.crank * c, BIKE.bb.y - BIKE.crank * sn, -BIKE.pedalZ);
    rig.gripR.copy(BIKE.gripCenter).sub(BIKE.headBottom).applyQuaternion(rig.steerQuat).add(BIKE.headBottom);
    rig.gripL.copy(BIKE.gripCenter).setZ(-BIKE.gripCenter.z).sub(BIKE.headBottom).applyQuaternion(rig.steerQuat).add(BIKE.headBottom);
    if (riderRef.current) riderRef.current.rotation.x = rig.lean;
  });
  return null;
}

/** Applies the "look" mode (realistic / wireframe / clay) to every mesh of the rider. */
function useLook(group: React.RefObject<THREE.Group | null>) {
  const look = useApp((s) => s.look);
  useEffect(() => {
    const g = group.current;
    if (!g) return;
    const m = mats();
    g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (!mesh.userData.orig) mesh.userData.orig = mesh.material;
      if (look === "realistic") mesh.material = mesh.userData.orig;
      else if (look === "clay") mesh.material = m.clay;
      else mesh.material = m.wire;
    });
  }, [look, group]);
}

export function Rider() {
  const ref = useRef<THREE.Group>(null);
  useEffect(() => {
    riderRef.current = ref.current;
    return () => {
      riderRef.current = null;
    };
  }, []);
  useLook(ref);
  return (
    <group ref={ref}>
      <Driver />
      <Bicycle />
      <Pelican />
    </group>
  );
}

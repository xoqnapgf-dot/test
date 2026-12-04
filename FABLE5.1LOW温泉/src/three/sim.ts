import * as THREE from "three";
import { cutPlane, sharedUniforms } from "./materials";
import { useStore } from "../store";

/** Continuous, frame-smoothed world state shared by every 3D subsystem (not React state). */
export const sim = {
  open: 0,        // shell unfurl 0..1
  breath: 0,      // bellows amplitude 0..1
  heat: 0.35,     // hearth heat 0..1
  flow: 0,        // dew flow 0..1
  day: 1,         // 1 day, 0 night
  cut: 0,         // cutaway 0..1
  crank: 0,       // crank angle (rad) — integrates with breath
  crownYaw: 0,
  flare: 0,       // transient hearth flare
  time: 0,
  sunDir: new THREE.Vector3(0.55, 0.62, 0.45).normalize(),
  moonDir: new THREE.Vector3(-0.45, 0.5, -0.65).normalize(),
  /** current key light direction (lerp of sun/moon) */
  keyDir: new THREE.Vector3(),
  targets: { open: 0, breath: 0, heat: 0.35, flow: 0, day: 1, cut: 0 },
};

const damp = THREE.MathUtils.damp;

/** Call once per frame from the scene root. */
export function stepSim(dt: number) {
  const s = useStore.getState();
  const t = sim.targets;
  switch (s.artifact) {
    case "sealed": t.open = 0; t.breath = 0; t.flow = 0; t.heat = s.light === "day" ? 0.3 : 0.45; break;
    case "breathing": t.open = 0.55; t.breath = 1; t.flow = 0.35; t.heat = 0.75; break;
    case "bloom": t.open = 1; t.breath = 1; t.flow = 1; t.heat = 1; break;
  }
  t.day = s.light === "day" ? 1 : 0;
  t.cut = s.cutaway ? 1 : 0;

  sim.time += dt;
  sim.open = damp(sim.open, t.open, 1.1, dt);
  sim.breath = damp(sim.breath, t.breath, 1.4, dt);
  sim.heat = damp(sim.heat, t.heat + sim.flare, 1.6, dt);
  sim.flow = damp(sim.flow, t.flow, 1.0, dt);
  sim.day = damp(sim.day, t.day, 0.9, dt);
  sim.cut = damp(sim.cut, t.cut, 3.4, dt);
  sim.flare = damp(sim.flare, 0, 0.8, dt);
  // crank turns only while breathing; speed eases with amplitude
  sim.crank += dt * 1.25 * sim.breath;
  sim.crownYaw += dt * (0.12 + 0.35 * sim.breath);

  sim.keyDir.copy(sim.moonDir).lerp(sim.sunDir, sim.day).normalize();

  sharedUniforms.uTime.value = sim.time;
  sharedUniforms.uDust.value = 0.55 + 0.45 * sim.day;
  sharedUniforms.uWet.value = (1 - sim.day) * (0.3 + 0.7 * sim.flow);
  cutPlane.constant = THREE.MathUtils.lerp(1000, 0.35, sim.cut);
}

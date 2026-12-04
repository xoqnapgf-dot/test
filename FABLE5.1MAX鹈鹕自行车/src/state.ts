import { create } from "zustand";
import * as THREE from "three";

export type CameraMode = "cinematic" | "orbit";
export type Quality = "ultra" | "high" | "low";
export type Look = "realistic" | "wireframe" | "clay";

export interface FlyTo {
  id: number;
  pos: [number, number, number];
  target: [number, number, number];
}

export interface SvgResult {
  url: string;
  bytes: number;
  faces: number;
  ms: number;
  markup: string;
}

interface AppState {
  ready: boolean;
  speed: number; // target speed m/s
  paused: boolean;
  cameraMode: CameraMode;
  shotIndex: number;
  flyTo: FlyTo | null;
  quality: Quality;
  look: Look;
  showInfo: boolean;
  showControls: boolean;
  svgOpen: boolean;
  svgBusy: boolean;
  svg: SvgResult | null;
  set: (p: Partial<AppState>) => void;
  nextShot: () => void;
  fly: (pos: [number, number, number], target: [number, number, number]) => void;
}

let flyId = 0;

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  speed: 5.2,
  paused: false,
  cameraMode: "cinematic",
  shotIndex: 0,
  flyTo: null,
  quality: "high",
  look: "realistic",
  showInfo: typeof window !== "undefined" ? window.innerWidth > 1100 : true,
  showControls: typeof window !== "undefined" ? window.innerWidth > 768 : true,
  svgOpen: false,
  svgBusy: false,
  svg: null,
  set: (p) => set(p),
  nextShot: () => set({ cameraMode: "cinematic", shotIndex: get().shotIndex + 1 }),
  fly: (pos, target) => set({ cameraMode: "orbit", flyTo: { id: ++flyId, pos, target } }),
}));

/* ------------------------------------------------------------------ */
/*  Bicycle constants (metres). Ground y=0, forward +X, right side +Z  */
/* ------------------------------------------------------------------ */
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const seatDir = V(-Math.cos(THREE.MathUtils.degToRad(72)), Math.sin(THREE.MathUtils.degToRad(72)));

export const BIKE = (() => {
  const R = 0.33;
  const bb = V(0, 0.27);
  const seatCluster = bb.clone().addScaledVector(seatDir, 0.4);
  const saddle = bb.clone().addScaledVector(seatDir, 0.47);
  const headBottom = V(0.5, 0.6);
  const headTop = V(0.455, 0.76);
  const steerAxis = headTop.clone().sub(headBottom).normalize();
  const stemTop = headTop.clone().addScaledVector(steerAxis, 0.06);
  const barClamp = V(stemTop.x + 0.065, stemTop.y + 0.015);
  const gripA = V(barClamp.x - 0.13, barClamp.y + 0.05, 0.3);
  const gripB = V(barClamp.x - 0.24, barClamp.y + 0.055, 0.32);
  const gripCenter = gripA.clone().lerp(gripB, 0.5);
  return {
    R,
    rimR: 0.285,
    tireTube: 0.024,
    bb,
    rearAxle: V(-0.44, R),
    frontAxle: V(0.6, R),
    seatDir,
    seatCluster,
    saddle,
    headBottom,
    headTop,
    steerAxis,
    stemTop,
    barClamp,
    gripA,
    gripB,
    gripCenter,
    crank: 0.17,
    crankZ: 0.095,
    pedalZ: 0.15,
    chainZ: 0.072,
    chainringR: 0.085,
    chainringTeeth: 42,
    cogR: 0.032,
    cogTeeth: 16,
    get ratio() {
      return this.cogTeeth / this.chainringTeeth;
    },
  };
})();

/* ------------------------------------------------------------------ */
/*  Pelican constants (rider frame)                                    */
/* ------------------------------------------------------------------ */
export const PELICAN = {
  bodyCenter: V(BIKE.saddle.x + 0.1, BIKE.saddle.y + 0.265),
  bodyRadii: V(0.37, 0.25, 0.235),
  bodyTilt: -0.2,
  neckBaseLocal: V(0.31, 0.1, 0),
  shoulderLocal: V(0.1, 0.1, 0.215),
  hipLocal: V(-0.06, -0.2, 0.1),
  headRest: V(BIKE.saddle.x + 0.52, BIKE.saddle.y + 0.76),
  headRadius: 0.105,
  thigh: 0.33,
  shank: 0.36,
  upperWing: 0.24,
  hand: 0.22,
};

/* ------------------------------------------------------------------ */
/*  Live rig (mutated every frame, never triggers React renders)       */
/* ------------------------------------------------------------------ */
export const rig = {
  time: 0,
  speed: 0,
  distance: 0,
  wheelAngle: 0,
  crankAngle: 0,
  cadence: 0,
  steer: 0,
  lean: 0,
  bob: 0,
  wind: 0,
  pedalR: new THREE.Vector3(),
  pedalL: new THREE.Vector3(),
  gripR: new THREE.Vector3(),
  gripL: new THREE.Vector3(),
  steerQuat: new THREE.Quaternion(),
  cameraPos: new THREE.Vector3(),
  cameraRiderLocal: new THREE.Vector3(),
  headWorld: new THREE.Vector3(),
};

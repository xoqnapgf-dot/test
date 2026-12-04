/**
 * Every gameplay number lives here so it can be tuned live (TUNE panel) and ported 1:1 to a
 * Unity ScriptableObject. Units: metres, seconds, radians.
 */
export const DEFAULT_TUNING = {
  acceleration: 17, // m/s² auto-throttle
  maxSpeed: 27, // m/s (~97 km/h)
  turnSpeed: 3.4, // rad/s peak yaw rate
  turnCurve: 0.55, // 0..1 how much turn rate is lost at top speed
  lateralGrip: 9.5, // 1/s lateral velocity decay at low speed
  driftFactor: 0.3, // fraction of grip kept when sliding at speed with full steer
  mass: 1, // player mass (cruiser = 3.2)
  collisionForce: 1.35, // arcade bounce multiplier
  drag: 0.12, // 1/s linear drag
  angularDrag: 9, // 1/s how fast yaw rate follows input
  recoverySpeed: 4.5, // 1/s how fast impact spin dies out
  copSpeed: 21, // m/s base cruiser top speed (scaled by wanted level)
  copPrediction: 0.6, // seconds of player-velocity look-ahead (scaled)
  copTurn: 2.15, // rad/s cruiser yaw rate
};

export type Tuning = typeof DEFAULT_TUNING;
export type TuningKey = keyof Tuning;

export const TUNING_META: { key: TuningKey; label: string; min: number; max: number; step: number; group: "Bike" | "Police" }[] = [
  { key: "acceleration", label: "Acceleration", min: 6, max: 40, step: 0.5, group: "Bike" },
  { key: "maxSpeed", label: "Maximum Speed", min: 14, max: 40, step: 0.5, group: "Bike" },
  { key: "turnSpeed", label: "Turn Speed", min: 1.5, max: 6, step: 0.05, group: "Bike" },
  { key: "turnCurve", label: "Turn Curve", min: 0, max: 1, step: 0.01, group: "Bike" },
  { key: "lateralGrip", label: "Lateral Grip", min: 2, max: 20, step: 0.1, group: "Bike" },
  { key: "driftFactor", label: "Drift Factor", min: 0.05, max: 1, step: 0.01, group: "Bike" },
  { key: "mass", label: "Vehicle Mass", min: 0.4, max: 3, step: 0.05, group: "Bike" },
  { key: "collisionForce", label: "Collision Force", min: 0.3, max: 3, step: 0.05, group: "Bike" },
  { key: "drag", label: "Drag", min: 0, max: 0.6, step: 0.01, group: "Bike" },
  { key: "angularDrag", label: "Angular Drag", min: 2, max: 20, step: 0.1, group: "Bike" },
  { key: "recoverySpeed", label: "Recovery Speed", min: 1, max: 12, step: 0.1, group: "Bike" },
  { key: "copSpeed", label: "Cop Speed", min: 10, max: 32, step: 0.5, group: "Police" },
  { key: "copPrediction", label: "Cop Prediction", min: 0, max: 1.5, step: 0.05, group: "Police" },
  { key: "copTurn", label: "Cop Turn Rate", min: 1, max: 4, step: 0.05, group: "Police" },
];

export const SCORE = {
  survivePerSecond: 10,
  smashChain: [250, 600, 1000, 2000], // single, double, triple, pileup(4+)
  nearMiss: 100,
  driftRate: 7, // points per (m/s · rad · s)
  driftMin: 40,
  longDriftSeconds: 2.2,
  bigAir: 150,
  barrel: 50,
  prop: 25,
  chainWindow: 2.8,
};

export const WANTED = {
  thresholds: [0, 20, 45, 80, 120],
  copCounts: [2, 4, 6, 8, 11],
  eliteChance: [0, 0, 0, 0.25, 0.45],
  scoreToHeat: 0.004,
  overtimeStep: 30, // seconds of heat past level 5 per extra escalation step
  maxCops: 12,
  maxElites: 4,
};

export const PLAYER_HP = 100;
export const ARENA_HALF = 75;
export const GRAVITY = 28;

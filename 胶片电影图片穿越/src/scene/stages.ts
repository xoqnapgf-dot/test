import type { ExtraKey, LandscapeKey, ObjectKey } from "./assets";

// ---- Timing constants -----------------------------------------------------
// 96 BPM, 4 beats/bar, 8 bars => exactly 20s. The zoom loop is cut into 8
// equal stages (one per bar) that alternate "arrive in a world" and
// "zoom through its vintage object into the next world".
export const BPM = 96;
export const BEATS_PER_BAR = 4;
export const BARS = 8;
export const BEAT_SEC = 60 / BPM; // 0.625s
export const BAR_SEC = BEAT_SEC * BEATS_PER_BAR; // 2.5s
export const LOOP_SEC = BAR_SEC * BARS; // 20s exactly

export type StageKind = "world" | "portal";

export interface Stage {
  index: number;
  kind: StageKind;
  start: number; // seconds from loop start
  duration: number; // seconds
  landscape: LandscapeKey; // the landscape visible behind this stage
  nextLandscape: LandscapeKey; // what the portal reveals / what comes next
  object: ObjectKey; // the vintage object associated with this world
  label: string;
  extra?: ExtraKey; // a floating extra introduced in this stage
  man?: boolean;
  whale?: boolean;
}

const WORLD_ORDER: LandscapeKey[] = [
  "snowyMountains",
  "seaCliffs",
  "desertDunes",
  "mistyLake",
];

const OBJECT_ORDER: ObjectKey[] = [
  "pocketWatch",
  "cameraLens",
  "magnifyingGlass",
  "handMirror",
];

const EXTRA_ORDER: ExtraKey[] = ["hat", "phone", "umbrella", "gramophone", "key", "hat", "phone", "key"];

const WORLD_LABEL: Record<LandscapeKey, string> = {
  snowyMountains: "Snowy Mountains",
  seaCliffs: "Sea Cliffs",
  desertDunes: "Desert Dunes",
  mistyLake: "Misty Lake",
};

const OBJECT_LABEL: Record<ObjectKey, string> = {
  pocketWatch: "Pocket Watch",
  cameraLens: "Camera Lens",
  magnifyingGlass: "Magnifying Glass",
  handMirror: "Hand Mirror",
};

export function buildStages(): Stage[] {
  const stages: Stage[] = [];
  for (let i = 0; i < 4; i++) {
    const world = WORLD_ORDER[i];
    const nextWorld = WORLD_ORDER[(i + 1) % WORLD_ORDER.length];
    const obj = OBJECT_ORDER[i];
    const worldIndex = i * 2;
    const portalIndex = i * 2 + 1;

    stages.push({
      index: worldIndex,
      kind: "world",
      start: worldIndex * BAR_SEC,
      duration: BAR_SEC,
      landscape: world,
      nextLandscape: world,
      object: obj,
      label: WORLD_LABEL[world],
      extra: EXTRA_ORDER[worldIndex],
      man: world === "snowyMountains",
      whale: world === "seaCliffs",
    });

    stages.push({
      index: portalIndex,
      kind: "portal",
      start: portalIndex * BAR_SEC,
      duration: BAR_SEC,
      landscape: world,
      nextLandscape: nextWorld,
      object: obj,
      label: OBJECT_LABEL[obj],
      extra: EXTRA_ORDER[portalIndex],
      man: world === "snowyMountains",
      whale: world === "seaCliffs",
    });
  }
  return stages;
}

export const STAGES = buildStages();

export function stageAt(timeSec: number): { stage: Stage; localT: number } {
  const t = ((timeSec % LOOP_SEC) + LOOP_SEC) % LOOP_SEC;
  const idx = Math.min(STAGES.length - 1, Math.floor(t / BAR_SEC));
  const stage = STAGES[idx];
  const localT = Math.min(1, Math.max(0, (t - stage.start) / stage.duration));
  return { stage, localT };
}

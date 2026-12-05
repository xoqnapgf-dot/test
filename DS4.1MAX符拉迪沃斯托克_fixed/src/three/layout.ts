import type { Vec2 } from "./helpers";

/** world constants — all model coordinates are expressed in the same scale */
export const GROUND_Y = 0.92;
export const WATER_Y = 0.12;
export const BASE_CENTER = { x: -1.4, z: 1.5 };
export const BASE_SIZE = { w: 48.6, d: 42.6 };

export const WEST_LAND: Vec2[] = [
  [-22.4, -13.0],
  [-22.9, -8.0],
  [-22.1, -3.0],
  [-21.2, 1.6],
  [-19.4, 5.6],
  [-17.2, 8.2],
  [-15.3, 9.0],
  [-13.8, 8.2],
  [-13.1, 6.2],
  [-11.7, 5.2],
  [-10.9, 7.2],
  [-10.2, 9.4],
  [-8.8, 10.4],
  [-7.4, 9.0],
  [-7.2, 6.9],
  [-5.4, 5.4],
  [-3.8, 4.0],
  [-2.6, 1.6],
  [-1.6, -1.4],
  [-1.0, -4.8],
  [-1.2, -7.6],
  [-2.4, -10.4],
  [-1.6, -13.2],
  [-4.6, -15.4],
  [-9.0, -16.2],
  [-14.0, -16.6],
  [-19.0, -15.6],
];

export const EAST_LAND: Vec2[] = [
  [2.8, -16.0],
  [8.0, -16.4],
  [14.0, -15.8],
  [18.4, -14.0],
  [19.4, -10.0],
  [18.6, -6.0],
  [17.6, -2.0],
  [16.4, 1.6],
  [15.0, 5.4],
  [13.4, 7.8],
  [11.2, 8.0],
  [9.4, 6.8],
  [8.2, 4.4],
  [6.6, 2.4],
  [5.4, 0.4],
  [4.6, -2.4],
  [3.6, -5.4],
  [2.8, -8.6],
  [3.2, -11.8],
  [3.0, -14.2],
];

export const RUSSKY_LAND: Vec2[] = [
  [8.4, 15.2],
  [9.8, 13.4],
  [12.6, 12.2],
  [15.8, 12.4],
  [18.6, 13.8],
  [20.0, 16.0],
  [19.0, 18.4],
  [16.2, 19.6],
  [12.8, 19.4],
  [9.8, 18.0],
  [8.0, 16.6],
];

export const LIGHTHOUSE_SPIT: Vec2[] = [
  [-10.0, 8.6],
  [-10.8, 8.2],
  [-12.0, 9.2],
  [-13.4, 10.6],
  [-14.6, 11.6],
  [-15.0, 12.5],
  [-14.0, 13.0],
  [-12.8, 12.0],
  [-11.4, 10.6],
  [-10.2, 9.6],
];

export const HILL = { x: -12, z: -2, radius: 5.2, height: 3.15 };
export const ISLAND_HILL = { x: 13.8, z: 16.2, radius: 2.8, height: 1.1 };

export const hillHeight = (x: number, z: number) => {
  const d = Math.hypot(x - HILL.x, z - HILL.z);
  return HILL.height * Math.exp(-Math.pow(d / 4.35, 2));
};

export const islandHeight = (x: number, z: number) => {
  const d = Math.hypot(x - ISLAND_HILL.x, z - ISLAND_HILL.z);
  return ISLAND_HILL.height * Math.exp(-Math.pow(d / 2.3, 2));
};

export const GOLDEN_BRIDGE = {
  a: [-3.2, 1.7] as Vec2,
  b: [6.4, 2.05] as Vec2,
  deckY: 3.2,
  pylonY: 9.2,
  deckWidth: 1.15,
};

export const RUSSKY_BRIDGE = {
  a: [11.6, 7.6] as Vec2,
  b: [12.4, 12.1] as Vec2,
  deckY: 4.1,
  pylonY: 13.2,
  deckWidth: 1.2,
};

export const STATION = { x: -4.7, z: -7.2 };
export const LIGHTHOUSE = { x: -14.35, z: 12.35 };
export const SUB = { x: -2.4, z: 4.3 };
export const FUNICULAR = {
  low: { x: -6.9, z: 0.7 },
  high: { x: -10.2, z: -2.6 },
};

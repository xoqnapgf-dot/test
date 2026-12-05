// World layout: sandbox positions (centre of top surface) and the bridge graph.
export interface BoxPos {
  x: number;
  y: number;
  z: number;
}
export const HALF = 8;

export const LAYOUT: BoxPos[] = [
  { x: 0, y: 0, z: 0 }, // 0 hub
  { x: 0, y: 2, z: -28 }, // 1
  { x: -26, y: 4, z: -50 }, // 2
  { x: 26, y: 4, z: -50 }, // 3
  { x: -34, y: 6, z: -80 }, // 4
  { x: 34, y: 6, z: -80 }, // 5
  { x: 0, y: 8, z: -100 }, // 6
  { x: 0, y: 10, z: -130 }, // 7
  { x: -28, y: 12, z: -152 }, // 8
  { x: 28, y: 12, z: -152 }, // 9
  { x: 0, y: 14, z: -176 }, // 10
  { x: 0, y: 16, z: -206 }, // 11
  { x: 0, y: 18, z: -236 }, // 12
  { x: 0, y: 22, z: -272 }, // 13 「？」
];

/** [from, to] — bridge appears when `from` is solved (and for 12→13, when all 12 are solved). */
export const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 6],
  [5, 6],
  [6, 7],
  [7, 8],
  [7, 9],
  [8, 10],
  [9, 10],
  [10, 11],
  [11, 12],
  [12, 13],
];

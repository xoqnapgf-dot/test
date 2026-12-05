import {
  applyRotation,
  type PlaneTuple,
  type Vec4,
} from "./math4d";

export type ObjectId = "tesseract" | "cell16" | "cell24" | "cell5";

export interface PolytopeStats {
  vertices: number;
  edges: number;
  faces: number;
  cells: number;
}

export interface Polytope {
  id: ObjectId;
  name: string;
  shortName: string;
  schlafli: string;
  family: string;
  cellName: string;
  tagline: string;
  description: string;
  stats: PolytopeStats;
  symmetryGroup: string;
  symmetryOrder: number;
  dual: string;
  vertexFigure: string;
  vertices: Vec4[];
  edges: [number, number][];
  faces: number[][];
  faceGroups: number[];
  modelScale: number;
  accent: string;
}

const squaredDistance = (a: Vec4, b: Vec4) =>
  (a[0] - b[0]) ** 2 +
  (a[1] - b[1]) ** 2 +
  (a[2] - b[2]) ** 2 +
  (a[3] - b[3]) ** 2;

const hammingDistance = (a: number, b: number) => {
  let value = a ^ b;
  let count = 0;
  while (value) {
    count += value & 1;
    value >>= 1;
  }
  return count;
};

function createTesseract(): Polytope {
  const vertices: Vec4[] = [];
  for (let i = 0; i < 16; i += 1) {
    vertices.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1,
    ]);
  }

  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i += 1) {
    for (let j = i + 1; j < 16; j += 1) {
      if (hammingDistance(i, j) === 1) edges.push([i, j]);
    }
  }

  const faces: number[][] = [];
  const faceGroups: number[] = [];
  const axisPairs: [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ];
  for (let pair = 0; pair < axisPairs.length; pair += 1) {
    const [a, b] = axisPairs[pair];
    const fixed = [0, 1, 2, 3].filter((axis) => axis !== a && axis !== b);
    for (const signA of [0, 1]) {
      for (const signB of [0, 1]) {
        const base = (signA << fixed[0]) | (signB << fixed[1]);
        // Walk the four corners in cyclic order to keep the square non-crossed.
        faces.push([
          base,
          base | (1 << a),
          base | (1 << a) | (1 << b),
          base | (1 << b),
        ]);
        faceGroups.push(pair);
      }
    }
  }

  return {
    id: "tesseract",
    name: "Tesseract",
    shortName: "8-cell",
    schlafli: "{4,3,3}",
    family: "Hypercube family",
    cellName: "cubic cell",
    tagline: "A cube, extended beyond itself.",
    description:
      "The four-dimensional analogue of the cube. Sixteen vertices frame eight cubic cells, and every cell meets the others across a square face. In three dimensions, only its shadow survives.",
    stats: { vertices: 16, edges: 32, faces: 24, cells: 8 },
    symmetryGroup: "B₄",
    symmetryOrder: 384,
    dual: "16-cell",
    vertexFigure: "tetrahedron",
    vertices,
    edges,
    faces,
    faceGroups,
    modelScale: 1.02,
    accent: "#f0c08e",
  };
}

function createCell16(): Polytope {
  const vertices: Vec4[] = [];
  for (let axis = 0; axis < 4; axis += 1) {
    for (const sign of [-1, 1]) {
      const value: Vec4 = [0, 0, 0, 0];
      value[axis] = sign;
      vertices.push(value);
    }
  }

  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      if (Math.abs(squaredDistance(vertices[i], vertices[j]) - 2) < 0.0001) {
        edges.push([i, j]);
      }
    }
  }

  const faces: number[][] = [];
  const faceGroups: number[] = [];
  const edgesOf = new Set(edges.map(([a, b]) => `${a}-${b}`));
  const connected = (a: number, b: number) =>
    edgesOf.has(`${Math.min(a, b)}-${Math.max(a, b)}`);
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      for (let k = j + 1; k < vertices.length; k += 1) {
        if (connected(i, j) && connected(j, k) && connected(i, k)) {
          faces.push([i, j, k]);
          const axes = new Set(
            [i, j, k].map((index) => Math.floor(index / 2))
          );
          faceGroups.push([...axes].reduce((sum, n) => sum + n, 0) % 4);
        }
      }
    }
  }

  return {
    id: "cell16",
    name: "16-cell",
    shortName: "orthoplex",
    schlafli: "{3,3,4}",
    family: "Cross-polytope family",
    cellName: "tetrahedral cell",
    tagline: "Four axes, held in opposition.",
    description:
      "The four-dimensional cross-polytope. Eight vertices sit in opposite pairs along four axes. Each cell takes one endpoint from every axis, giving 2⁴ = 16 regular tetrahedral cells.",
    stats: { vertices: 8, edges: 24, faces: 32, cells: 16 },
    symmetryGroup: "B₄",
    symmetryOrder: 384,
    dual: "tesseract",
    vertexFigure: "octahedron",
    vertices,
    edges,
    faces,
    faceGroups,
    modelScale: 1.42,
    accent: "#a9e5da",
  };
}

function createCell24(): Polytope {
  const vertices: Vec4[] = [];
  for (let a = 0; a < 4; a += 1) {
    for (let b = a + 1; b < 4; b += 1) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const value: Vec4 = [0, 0, 0, 0];
          value[a] = sa;
          value[b] = sb;
          vertices.push(value);
        }
      }
    }
  }

  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      if (Math.abs(squaredDistance(vertices[i], vertices[j]) - 2) < 0.0001) {
        edges.push([i, j]);
      }
    }
  }

  const edgeSet = new Set(edges.map(([a, b]) => `${a}-${b}`));
  const connected = (a: number, b: number) =>
    edgeSet.has(`${Math.min(a, b)}-${Math.max(a, b)}`);
  const faces: number[][] = [];
  const faceGroups: number[] = [];
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      for (let k = j + 1; k < vertices.length; k += 1) {
        if (connected(i, j) && connected(j, k) && connected(i, k)) {
          faces.push([i, j, k]);
          const signs =
            vertices[i][0] + vertices[i][1] + vertices[i][2] + vertices[i][3];
          faceGroups.push(Math.abs(Math.round(signs)) % 5);
        }
      }
    }
  }

  return {
    id: "cell24",
    name: "24-cell",
    shortName: "octaplex",
    schlafli: "{3,4,3}",
    family: "Exceptional to four dimensions",
    cellName: "octahedral cell",
    tagline: "The polytope that exists here alone.",
    description:
      "A regular form with no three-dimensional equivalent. Twenty-four vertices form ninety-six triangular faces, grouped into twenty-four octahedral cells. It is self-dual, and uniquely four-dimensional.",
    stats: { vertices: 24, edges: 96, faces: 96, cells: 24 },
    symmetryGroup: "F₄",
    symmetryOrder: 1152,
    dual: "self-dual",
    vertexFigure: "cube",
    vertices,
    edges,
    faces,
    faceGroups,
    modelScale: 1.04,
    accent: "#a8c6f2",
  };
}

function createCell5(): Polytope {
  const dot = (a: number[], b: number[]) =>
    a.reduce((sum, value, index) => sum + value * b[index], 0);
  const raw: number[][] = [];
  for (let i = 0; i < 5; i += 1) {
    const point = [0, 0, 0, 0, 0].map((_, j) => (i === j ? 1 : 0) - 0.2);
    raw.push(point);
  }
  const basis: number[][] = [];
  for (const point of raw) {
    const vector = point.slice();
    for (const axis of basis) {
      const projection = dot(vector, axis);
      for (let i = 0; i < vector.length; i += 1) {
        vector[i] -= projection * axis[i];
      }
    }
    const length = Math.sqrt(dot(vector, vector));
    if (length > 0.00001) basis.push(vector.map((value) => value / length));
  }
  let vertices: Vec4[] = raw.map(
    (point) =>
      basis.map((axis) => dot(point, axis)) as Vec4
  );
  const extent = Math.max(
    ...vertices.map((v) => Math.sqrt(v.reduce((s, n) => s + n * n, 0)))
  );
  const scale = 1.42 / extent;
  vertices = vertices.map(
    (v) => v.map((value) => value * scale) as Vec4
  );

  const edges: [number, number][] = [];
  const faces: number[][] = [];
  const faceGroups: number[] = [];
  for (let i = 0; i < 5; i += 1) {
    for (let j = i + 1; j < 5; j += 1) {
      edges.push([i, j]);
      for (let k = j + 1; k < 5; k += 1) {
        faces.push([i, j, k]);
        faceGroups.push((i + j + k) % 5);
      }
    }
  }

  return {
    id: "cell5",
    name: "Pentachoron",
    shortName: "5-cell",
    schlafli: "{3,3,3}",
    family: "Simplex family",
    cellName: "tetrahedral cell",
    tagline: "Five points. Every one touches every other.",
    description:
      "The five-cell is the simplest four-dimensional polytope: a regular four-simplex. Its five vertices are all mutually joined, and its boundary consists of five regular tetrahedra.",
    stats: { vertices: 5, edges: 10, faces: 10, cells: 5 },
    symmetryGroup: "A₄",
    symmetryOrder: 120,
    dual: "self-dual",
    vertexFigure: "tetrahedron",
    vertices,
    edges,
    faces,
    faceGroups,
    modelScale: 1.14,
    accent: "#ddb3ee",
  };
}

export const POLYTOPES: Record<ObjectId, Polytope> = {
  tesseract: createTesseract(),
  cell16: createCell16(),
  cell24: createCell24(),
  cell5: createCell5(),
};

export const OBJECT_ORDER: ObjectId[] = [
  "tesseract",
  "cell16",
  "cell24",
  "cell5",
];

export interface SliceSegment {
  a: Vec4;
  b: Vec4;
  group: number;
}

export interface SliceResult {
  segments: SliceSegment[];
  points: Vec4[];
}

const roundKey = (v: Vec4) =>
  v.map((n) => (Math.abs(n) < 0.00001 ? 0 : n).toFixed(4)).join(",");

const mix4 = (a: Vec4, b: Vec4, t: number): Vec4 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
  a[3] + (b[3] - a[3]) * t,
];

/**
 * Cuts every 2-face of the polytope with the world-space hyperplane w = cut.
 * The unique intersection segments are the edges of the 3D cross-section.
 */
export function slicePolytope(
  polytope: Polytope,
  angles: PlaneTuple,
  cut: number
): SliceResult {
  const transformed: Vec4[] = polytope.vertices.map((vertex) =>
    applyRotation(
      vertex.map(
        (value) => value * polytope.modelScale
      ) as Vec4,
      angles
    )
  );
  const segments: SliceSegment[] = [];
  const segmentKeys = new Set<string>();
  const pointMap = new Map<string, Vec4>();

  for (let f = 0; f < polytope.faces.length; f += 1) {
    const face = polytope.faces[f];
    const intersections: Vec4[] = [];
    for (let i = 0; i < face.length; i += 1) {
      const a = transformed[face[i]];
      const b = transformed[face[(i + 1) % face.length]];
      const da = a[3] - cut;
      const db = b[3] - cut;
      if (Math.abs(da) < 0.000001 && Math.abs(db) < 0.000001) {
        intersections.push(a, b);
      } else if (Math.abs(da) < 0.000001) {
        intersections.push(a);
      } else if (Math.abs(db) < 0.000001) {
        intersections.push(b);
      } else if (da * db < 0) {
        intersections.push(mix4(a, b, da / (da - db)));
      }
    }

    const unique: Vec4[] = [];
    const localKeys = new Set<string>();
    for (const point of intersections) {
      const key = roundKey(point);
      if (!localKeys.has(key)) {
        unique.push(point);
        localKeys.add(key);
      }
    }
    if (unique.length < 2) continue;
    // A convex 2-face meets a hyperplane in a single segment. If a face lies
    // in the cut plane, use its longest diagonal as a stable representative.
    let a = unique[0];
    let b = unique[1];
    if (unique.length > 2) {
      let maxDistance = 0;
      for (let i = 0; i < unique.length; i += 1) {
        for (let j = i + 1; j < unique.length; j += 1) {
          const distance = squaredDistance(unique[i], unique[j]);
          if (distance > maxDistance) {
            maxDistance = distance;
            a = unique[i];
            b = unique[j];
          }
        }
      }
    }
    const key =
      roundKey(a) < roundKey(b)
        ? `${roundKey(a)}|${roundKey(b)}`
        : `${roundKey(b)}|${roundKey(a)}`;
    if (!segmentKeys.has(key)) {
      segmentKeys.add(key);
      segments.push({ a, b, group: polytope.faceGroups[f] ?? 0 });
      pointMap.set(roundKey(a), a);
      pointMap.set(roundKey(b), b);
    }
  }

  return { segments, points: [...pointMap.values()] };
}

export function getPolytope(id: ObjectId) {
  return POLYTOPES[id];
}

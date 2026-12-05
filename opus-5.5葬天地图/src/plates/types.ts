import type React from "react";
import type { PlateCtx } from "../art/prims";
import type { Pt } from "../art/gen";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlateDef {
  W: number;
  H: number;
  /** 子域在本图中的框（深入时子图放置于此） */
  regions: Record<string, Box>;
  Render: React.FC<{ ctx: PlateCtx }>;
}

export function bboxOf(pts: Pt[], pad = 0): Box {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
  return { x: x0, y: y0, w: Math.max(...xs) + pad - x0, h: Math.max(...ys) + pad - y0 };
}

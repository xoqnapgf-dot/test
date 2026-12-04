import { Suspense, memo, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Grid, Html, Lightformer, OrbitControls } from "@react-three/drei";
import {
  DOOR_H,
  F1,
  F2,
  HOUSE,
  findRoomAt,
  isHorizontal,
  roomArea,
  wallPieces,
  type FloorData,
  type Furniture,
  type Vec2,
  type Wall,
} from "@/data/house";

/* ------------------------------------------------------------------ */
/* 类型                                                                */
/* ------------------------------------------------------------------ */
export type FloorView = "all" | "f1" | "f2";
export interface View3DOptions {
  floorView: FloorView;
  exploded: boolean;
  cut: boolean;
  autoRotate: boolean;
  inferred: boolean;
  labels: boolean;
}
export interface HoverInfo {
  floorId: "f1" | "f2";
  roomId: string;
}

/* ------------------------------------------------------------------ */
/* 材质                                                                */
/* ------------------------------------------------------------------ */
const C = {
  wallExt: "#f4efe5",
  wallInt: "#f8f4ec",
  slabSide: "#d6cab4",
  frame: "#8f877b",
  glass: "#b7d3e0",
  door: "#b9906a",
  railing: "#6b655c",
  sofa: "#a4b09f",
  cushion: "#c8d0c2",
  wood: "#c79f70",
  woodDark: "#8d6b48",
  seat: "#e2cea8",
  tv: "#2a2826",
  tvStand: "#6e5d4a",
  rug: "#d5c5a4",
  rugInner: "#e6dcc6",
  stairs: "#dcd2bf",
  hatch: "#7f6146",
  bed: "#bfa98a",
  mattress: "#f5f0e7",
  blanket: "#a9b9ca",
  pillow: "#ffffff",
  pot: "#b97350",
  leaf: "#6f9c66",
  counter: "#e8e3da",
  counterTop: "#faf8f3",
  steel: "#9aa1a6",
  fridge: "#ebebe8",
  ceramic: "#fcfcfa",
  water: "#cde3ea",
  shelf: "#a9855f",
  wardrobe: "#dbcfba",
  metal: "#5f5a53",
};

const matCache = new Map<string, THREE.MeshStandardMaterial>();
function getMat(color: string, ghost = false, o: { roughness?: number; metalness?: number; opacity?: number; side?: THREE.Side } = {}) {
  const roughness = o.roughness ?? 0.9;
  const metalness = o.metalness ?? 0;
  const opacity = ghost ? Math.min(o.opacity ?? 1, 0.55) : o.opacity ?? 1;
  const side = o.side ?? THREE.FrontSide;
  const key = `${color}|${roughness}|${metalness}|${opacity}|${side}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness, metalness, opacity, transparent: opacity < 1, side });
    matCache.set(key, m);
  }
  return m;
}

/* ------------------------------------------------------------------ */
/* 基础体                                                              */
/* ------------------------------------------------------------------ */
function Box({
  size,
  position,
  rotation,
  material,
  cast = true,
  receive = true,
}: {
  size: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  material: THREE.Material;
  cast?: boolean;
  receive?: boolean;
}) {
  return (
    <mesh position={position} rotation={rotation} material={material} castShadow={cast} receiveShadow={receive}>
      <boxGeometry args={size} />
    </mesh>
  );
}

function toShape(poly: Vec2[], holes: Vec2[][] = []) {
  const s = new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x, -y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, -y))));
  return s;
}

/* ------------------------------------------------------------------ */
/* 楼板                                                                */
/* ------------------------------------------------------------------ */
function Slab({ poly, holes, color }: { poly: Vec2[]; holes?: Vec2[][]; color: string }) {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(toShape(poly, holes), { depth: HOUSE.slab, bevelEnabled: false }), [poly, holes]);
  const mat = getMat(color, false, { roughness: 0.95 });
  return <mesh geometry={geo} material={mat} rotation-x={-Math.PI / 2} position-y={-HOUSE.slab} castShadow receiveShadow />;
}

function RoomPatch({ poly, color, hovered, onMove }: { poly: Vec2[]; color: string; hovered: boolean; onMove?: (e: ThreeEvent<PointerEvent>) => void }) {
  const geo = useMemo(() => new THREE.ShapeGeometry(toShape(poly)), [poly]);
  const base = useMemo(() => new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.25), [color]);
  const hot = useMemo(() => new THREE.Color("#e4a898"), []);
  const ref = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.color.lerp(hovered ? hot : base, 1 - Math.exp(-dt * 10));
  });
  return (
    <mesh geometry={geo} rotation-x={-Math.PI / 2} position-y={0.006} receiveShadow onPointerMove={onMove}>
      <meshStandardMaterial ref={ref} color={base} roughness={0.95} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* 墙体、门窗、护栏                                                     */
/* ------------------------------------------------------------------ */
function useWallMats(plane: THREE.Plane) {
  return useMemo(() => {
    const clip = { clippingPlanes: [plane], clipShadows: true, side: THREE.DoubleSide };
    return {
      ext: new THREE.MeshStandardMaterial({ color: C.wallExt, roughness: 0.95, ...clip }),
      int: new THREE.MeshStandardMaterial({ color: C.wallInt, roughness: 0.95, ...clip }),
      glass: new THREE.MeshPhysicalMaterial({ color: C.glass, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.42, ...clip }),
      frame: new THREE.MeshStandardMaterial({ color: C.frame, roughness: 0.7, ...clip }),
      door: new THREE.MeshStandardMaterial({ color: C.door, roughness: 0.6, ...clip }),
      handle: new THREE.MeshStandardMaterial({ color: C.metal, roughness: 0.35, metalness: 0.6, ...clip }),
      rail: new THREE.MeshStandardMaterial({ color: C.railing, roughness: 0.6, metalness: 0.2 }),
    };
  }, [plane]);
}

function Leaf({
  horiz,
  len,
  leafH,
  thick,
  dir,
  mat,
  frameMat,
  handleMat,
  glass,
}: {
  horiz: boolean;
  len: number;
  leafH: number;
  thick: number;
  dir: 1 | -1;
  mat: THREE.Material;
  frameMat: THREE.Material;
  handleMat: THREE.Material;
  glass: boolean;
}) {
  const c = (dir * len) / 2;
  const along = (v: number): [number, number, number] => (horiz ? [v, leafH / 2, 0] : [0, leafH / 2, v]);
  const sizeV: [number, number, number] = horiz ? [0.06, leafH, thick + 0.02] : [thick + 0.02, leafH, 0.06];
  const sizeH: [number, number, number] = horiz ? [len, 0.06, thick + 0.02] : [thick + 0.02, 0.06, len];
  return (
    <group>
      <Box size={horiz ? [len, leafH, thick] : [thick, leafH, len]} position={along(c)} material={mat} cast={!glass} />
      {glass && (
        <>
          <Box size={sizeV} position={along(dir * 0.03)} material={frameMat} />
          <Box size={sizeV} position={along(dir * (len - 0.03))} material={frameMat} />
          <Box size={sizeH} position={horiz ? [c, 0.03, 0] : [0, 0.03, c]} material={frameMat} />
          <Box size={sizeH} position={horiz ? [c, leafH - 0.03, 0] : [0, leafH - 0.03, c]} material={frameMat} />
        </>
      )}
      <Box
        size={horiz ? [0.12, 0.02, 0.02] : [0.02, 0.02, 0.12]}
        position={horiz ? [dir * (len - 0.12), 1.02, thick / 2 + 0.02] : [thick / 2 + 0.02, 1.02, dir * (len - 0.12)]}
        material={handleMat}
      />
    </group>
  );
}

const WallMesh = memo(function WallMesh({ wall, mats }: { wall: Wall; mats: ReturnType<typeof useWallMats> }) {
  const horiz = isHorizontal(wall);
  const H = HOUSE.floorHeight;

  if (wall.railing) {
    const len = Math.hypot(wall.to[0] - wall.from[0], wall.to[1] - wall.from[1]);
    const cx = (wall.from[0] + wall.to[0]) / 2;
    const cz = (wall.from[1] + wall.to[1]) / 2;
    const n = Math.max(2, Math.round(len / 0.55) + 1);
    return (
      <group>
        <Box size={horiz ? [len + 0.05, 0.05, 0.06] : [0.06, 0.05, len + 0.05]} position={[cx, 1.0, cz]} material={mats.rail} />
        <Box size={horiz ? [len, 0.025, 0.025] : [0.025, 0.025, len]} position={[cx, 0.55, cz]} material={mats.rail} />
        {Array.from({ length: n }, (_, i) => {
          const t = n === 1 ? 0.5 : i / (n - 1);
          const x = wall.from[0] + (wall.to[0] - wall.from[0]) * t;
          const z = wall.from[1] + (wall.to[1] - wall.from[1]) * t;
          return <Box key={i} size={[0.035, 1.0, 0.035]} position={[x, 0.5, z]} material={mats.rail} />;
        })}
      </group>
    );
  }

  const pieces = wallPieces(wall, H);
  const t = wall.t;
  const fixed = horiz ? wall.from[1] : wall.from[0];
  const pt = (v: number): Vec2 => (horiz ? [v, fixed] : [fixed, v]);
  const solidMat = wall.exterior ? mats.ext : mats.int;

  return (
    <group>
      {pieces.map((p, i) => {
        const len = Math.abs(horiz ? p.b[0] - p.a[0] : p.b[1] - p.a[1]);
        if (len <= 0.0001) return null;
        const cx = (p.a[0] + p.b[0]) / 2;
        const cz = (p.a[1] + p.b[1]) / 2;
        const h = p.h1 - p.h0;
        const cy = p.h0 + h / 2;
        if (p.kind === "glass") {
          const g = 0.03;
          const fr = 0.05;
          return (
            <group key={i}>
              <Box size={horiz ? [len, h, g] : [g, h, len]} position={[cx, cy, cz]} material={mats.glass} cast={false} />
              {/* 窗框 */}
              <Box size={horiz ? [len, fr, t * 0.7] : [t * 0.7, fr, len]} position={[cx, p.h0 + fr / 2, cz]} material={mats.frame} />
              <Box size={horiz ? [len, fr, t * 0.7] : [t * 0.7, fr, len]} position={[cx, p.h1 - fr / 2, cz]} material={mats.frame} />
              <Box size={horiz ? [fr, h, t * 0.7] : [t * 0.7, h, fr]} position={horiz ? [p.a[0] + fr / 2, cy, cz] : [cx, cy, p.a[1] + fr / 2]} material={mats.frame} />
              <Box size={horiz ? [fr, h, t * 0.7] : [t * 0.7, h, fr]} position={horiz ? [p.b[0] - fr / 2, cy, cz] : [cx, cy, p.b[1] - fr / 2]} material={mats.frame} />
              {len > 1.1 && <Box size={horiz ? [0.04, h, t * 0.5] : [t * 0.5, h, 0.04]} position={[cx, cy, cz]} material={mats.frame} />}
            </group>
          );
        }
        return <Box key={i} size={horiz ? [len, h, t] : [t, h, len]} position={[cx, cy, cz]} material={solidMat} />;
      })}

      {/* 门扇 */}
      {(wall.openings ?? [])
        .filter((o) => o.kind !== "window")
        .map((o, i) => {
          const L = o.end - o.start;
          const swing = o.swing ?? 1;
          const open = o.kind === "glass" ? 0.35 : 0.62;
          const leafH = DOOR_H - 0.05;
          const thick = o.kind === "glass" ? 0.03 : 0.045;
          const mat = o.kind === "glass" ? mats.glass : mats.door;
          const leaves = o.kind === "double" ? 2 : 1;
          const len = L / leaves;
          const phiA = horiz ? -swing * open : swing * open;
          const [ax, az] = pt(o.start);
          const [bx, bz] = pt(o.end);
          return (
            <group key={`d${i}`}>
              {/* 门框 */}
              <Box size={horiz ? [0.06, DOOR_H, t + 0.02] : [t + 0.02, DOOR_H, 0.06]} position={[ax, DOOR_H / 2, az]} material={mats.frame} />
              <Box size={horiz ? [0.06, DOOR_H, t + 0.02] : [t + 0.02, DOOR_H, 0.06]} position={[bx, DOOR_H / 2, bz]} material={mats.frame} />
              <Box size={horiz ? [L, 0.06, t + 0.02] : [t + 0.02, 0.06, L]} position={[(ax + bx) / 2, DOOR_H - 0.03, (az + bz) / 2]} material={mats.frame} />
              {/* 扇 A */}
              <group position={[ax, 0, az]} rotation-y={phiA}>
                <Leaf horiz={horiz} len={len} leafH={leafH} thick={thick} dir={1} mat={mat} frameMat={mats.frame} handleMat={mats.handle} glass={o.kind === "glass"} />
              </group>
              {leaves === 2 && (
                <group position={[bx, 0, bz]} rotation-y={-phiA}>
                  <Leaf horiz={horiz} len={len} leafH={leafH} thick={thick} dir={-1} mat={mat} frameMat={mats.frame} handleMat={mats.handle} glass={o.kind === "glass"} />
                </group>
              )}
            </group>
          );
        })}
    </group>
  );
});

/* ------------------------------------------------------------------ */
/* 家具                                                                */
/* ------------------------------------------------------------------ */
const FurnitureMesh = memo(function FurnitureMesh({ f }: { f: Furniture }) {
  const ghost = !!f.inferred;
  const m = (c: string, o?: Parameters<typeof getMat>[2]) => getMat(c, ghost, o);
  const { w, d } = f;
  const hw = w / 2;
  const hd = d / 2;
  const rotY = (-(f.rot ?? 0) * Math.PI) / 180;

  let body: React.ReactNode = null;
  switch (f.kind) {
    case "sofa": {
      const n = Math.max(2, Math.round(w / 0.8));
      const innerW = w - 0.4;
      const cw = innerW / n - 0.03;
      body = (
        <>
          <Box size={[w, 0.36, d]} position={[0, 0.18, 0]} material={m(C.sofa)} />
          <Box size={[w, 0.42, 0.22]} position={[0, 0.57, -hd + 0.11]} material={m(C.sofa)} />
          <Box size={[0.2, 0.22, d]} position={[-hw + 0.1, 0.47, 0]} material={m(C.sofa)} />
          <Box size={[0.2, 0.22, d]} position={[hw - 0.1, 0.47, 0]} material={m(C.sofa)} />
          {Array.from({ length: n }, (_, i) => (
            <Box key={i} size={[cw, 0.12, d - 0.34]} position={[-hw + 0.2 + innerW / n / 2 + (innerW / n) * i, 0.42, 0.06]} material={m(C.cushion)} />
          ))}
        </>
      );
      break;
    }
    case "table":
      body = (
        <>
          <Box size={[w, 0.05, d]} position={[0, 0.735, 0]} material={m(C.wood, { roughness: 0.55 })} />
          {[-1, 1].map((sx) =>
            [-1, 1].map((sz) => <Box key={`${sx}${sz}`} size={[0.07, 0.71, 0.07]} position={[sx * (hw - 0.12), 0.355, sz * (hd - 0.12)]} material={m(C.woodDark)} />)
          )}
        </>
      );
      break;
    case "coffee":
      body = (
        <>
          <Box size={[w, 0.04, d]} position={[0, 0.42, 0]} material={m(C.wood, { roughness: 0.55 })} />
          <Box size={[w - 0.2, 0.03, d - 0.2]} position={[0, 0.16, 0]} material={m(C.woodDark)} />
          {[-1, 1].map((sx) => [-1, 1].map((sz) => <Box key={`${sx}${sz}`} size={[0.05, 0.4, 0.05]} position={[sx * (hw - 0.08), 0.2, sz * (hd - 0.08)]} material={m(C.woodDark)} />))}
        </>
      );
      break;
    case "chair":
      body = (
        <>
          <Box size={[0.42, 0.05, 0.42]} position={[0, 0.45, 0]} material={m(C.seat)} />
          <Box size={[0.42, 0.42, 0.04]} position={[0, 0.68, -0.19]} material={m(C.woodDark)} />
          {[-1, 1].map((sx) => [-1, 1].map((sz) => <Box key={`${sx}${sz}`} size={[0.035, 0.45, 0.035]} position={[sx * 0.18, 0.225, sz * 0.18]} material={m(C.woodDark)} />))}
        </>
      );
      break;
    case "desk":
      body = (
        <>
          <Box size={[w, 0.04, d]} position={[0, 0.74, 0]} material={m(C.wood, { roughness: 0.55 })} />
          <Box size={[0.04, 0.72, d - 0.08]} position={[-hw + 0.04, 0.36, 0]} material={m(C.woodDark)} />
          <Box size={[0.04, 0.72, d - 0.08]} position={[hw - 0.04, 0.36, 0]} material={m(C.woodDark)} />
          <Box size={[0.36, 0.3, d - 0.1]} position={[hw - 0.24, 0.45, 0]} material={m(C.woodDark)} />
          <Box size={[0.2, 0.03, 0.14]} position={[0, 0.775, -hd + 0.22]} material={m(C.tv)} />
          <Box size={[0.03, 0.14, 0.03]} position={[0, 0.85, -hd + 0.22]} material={m(C.tv)} />
          <Box size={[0.56, 0.34, 0.025]} position={[0, 1.08, -hd + 0.2]} material={m(C.tv, { roughness: 0.4 })} />
          <Box size={[0.4, 0.015, 0.14]} position={[0, 0.77, hd - 0.28]} material={m(C.counterTop)} />
        </>
      );
      break;
    case "tv":
      body = (
        <>
          <Box size={[w, 0.45, d]} position={[0, 0.225, 0]} material={m(C.tvStand, { roughness: 0.6 })} />
          <Box size={[w * 0.82, 0.02, 0.18]} position={[0, 0.46, 0]} material={m(C.tv)} />
          <Box size={[w * 0.82, 0.55, 0.03]} position={[0, 0.76, 0.02]} material={m(C.tv, { roughness: 0.35, metalness: 0.1 })} />
          <Box size={[w * 0.78, 0.5, 0.005]} position={[0, 0.76, 0.04]} material={m("#3b4a55", { roughness: 0.2, metalness: 0.2 })} cast={false} />
        </>
      );
      break;
    case "rug":
      body = (
        <>
          <Box size={[w, 0.015, d]} position={[0, 0.0075, 0]} material={m(C.rug)} cast={false} />
          <Box size={[w - 0.5, 0.016, d - 0.5]} position={[0, 0.008, 0]} material={m(C.rugInner)} cast={false} />
        </>
      );
      break;
    case "stairs": {
      const n = 15;
      const H = HOUSE.floorHeight;
      const sd = d / n;
      const Lr = Math.hypot(d, H);
      body = (
        <>
          {Array.from({ length: n }, (_, i) => {
            const top = (H * (i + 1)) / n;
            const z = -hd + sd * (i + 0.5);
            return (
              <group key={i}>
                <Box size={[w, top, sd]} position={[0, top / 2, z]} material={m(C.stairs)} />
                <Box size={[w, 0.035, sd + 0.03]} position={[0, top + 0.017, z + 0.015]} material={m(C.wood, { roughness: 0.55 })} />
              </group>
            );
          })}
          <Box size={[0.045, 0.045, Lr - 0.2]} position={[-hw + 0.05, H / 2 + 0.92, 0]} rotation={[-Math.atan2(H, d), 0, 0]} material={m(C.metal, { metalness: 0.3, roughness: 0.5 })} />
          {Array.from({ length: 6 }, (_, j) => {
            const z = -hd + 0.2 + (j * (d - 0.4)) / 5;
            const base = (H * (z + hd)) / d;
            return <Box key={j} size={[0.03, 0.9, 0.03]} position={[-hw + 0.05, base + 0.45, z]} material={m(C.metal, { metalness: 0.3, roughness: 0.5 })} />;
          })}
        </>
      );
      break;
    }
    case "hatch":
      body = (
        <>
          <Box size={[w + 0.08, 0.02, d + 0.08]} position={[0, 0.01, 0]} material={m(C.woodDark)} cast={false} />
          <Box size={[w, 0.03, d]} position={[0, 0.015, 0]} material={m(C.hatch, { roughness: 0.7 })} cast={false} />
          <mesh position={[0, 0.035, 0]} rotation-x={Math.PI / 2} material={m(C.metal, { metalness: 0.6, roughness: 0.4 })}>
            <torusGeometry args={[0.08, 0.012, 10, 28]} />
          </mesh>
        </>
      );
      break;
    case "bed":
      body = (
        <>
          <Box size={[w, 0.3, d]} position={[0, 0.15, 0]} material={m(C.bed)} />
          <Box size={[w - 0.08, 0.18, d - 0.08]} position={[0, 0.39, 0]} material={m(C.mattress)} />
          <Box size={[w, 0.85, 0.06]} position={[0, 0.425, -hd + 0.03]} material={m(C.woodDark)} />
          <Box size={[hw - 0.16, 0.1, 0.4]} position={[-hw / 2 + 0.02, 0.53, -hd + 0.36]} material={m(C.pillow)} />
          <Box size={[hw - 0.16, 0.1, 0.4]} position={[hw / 2 - 0.02, 0.53, -hd + 0.36]} material={m(C.pillow)} />
          <Box size={[w - 0.04, 0.07, d * 0.56]} position={[0, 0.51, hd - d * 0.28 - 0.04]} material={m(C.blanket)} />
        </>
      );
      break;
    case "plant":
      body = (
        <>
          <mesh position={[0, 0.16, 0]} material={m(C.pot, { roughness: 0.8 })} castShadow receiveShadow>
            <cylinderGeometry args={[hw * 0.6, hw * 0.45, 0.32, 18]} />
          </mesh>
          <mesh position={[0, 0.58, 0]} material={m(C.leaf)} castShadow>
            <icosahedronGeometry args={[hw * 0.95, 1]} />
          </mesh>
          <mesh position={[hw * 0.4, 0.78, -hw * 0.2]} material={m(C.leaf)} castShadow>
            <icosahedronGeometry args={[hw * 0.55, 1]} />
          </mesh>
          <mesh position={[-hw * 0.35, 0.72, hw * 0.3]} material={m(C.leaf)} castShadow>
            <icosahedronGeometry args={[hw * 0.5, 1]} />
          </mesh>
        </>
      );
      break;
    case "counter":
      body = (
        <>
          <Box size={[w, 0.86, d]} position={[0, 0.43, 0]} material={m(C.counter)} />
          <Box size={[w + 0.02, 0.04, d + 0.02]} position={[0, 0.88, 0]} material={m(C.counterTop, { roughness: 0.35 })} />
          <Box size={[0.5, 0.02, 0.38]} position={[-w / 4, 0.905, 0]} material={m(C.steel, { metalness: 0.7, roughness: 0.3 })} cast={false} />
          <Box size={[0.03, 0.22, 0.03]} position={[-w / 4, 1.01, -hd + 0.12]} material={m(C.steel, { metalness: 0.7, roughness: 0.3 })} />
          {[
            [-0.14, -0.12],
            [0.14, -0.12],
            [-0.14, 0.12],
            [0.14, 0.12],
          ].map(([x, z], i) => (
            <mesh key={i} position={[w / 4 + x, 0.905, z]} material={m(C.tv)} receiveShadow>
              <cylinderGeometry args={[0.08, 0.08, 0.01, 16]} />
            </mesh>
          ))}
          {Array.from({ length: Math.max(2, Math.round(w / 0.6)) }, (_, i) => {
            const count = Math.max(2, Math.round(w / 0.6));
            return <Box key={`h${i}`} size={[0.14, 0.015, 0.015]} position={[-hw + (w / count) * (i + 0.5), 0.7, hd + 0.01]} material={m(C.metal, { metalness: 0.5 })} />;
          })}
        </>
      );
      break;
    case "fridge":
      body = (
        <>
          <Box size={[w, 1.8, d]} position={[0, 0.9, 0]} material={m(C.fridge, { roughness: 0.35 })} />
          <Box size={[w + 0.01, 0.01, 0.01]} position={[0, 1.15, hd]} material={m(C.metal)} />
          <Box size={[0.02, 0.3, 0.02]} position={[hw - 0.08, 1.4, hd + 0.02]} material={m(C.metal, { metalness: 0.5 })} />
          <Box size={[0.02, 0.3, 0.02]} position={[hw - 0.08, 0.9, hd + 0.02]} material={m(C.metal, { metalness: 0.5 })} />
        </>
      );
      break;
    case "toilet":
      body = (
        <>
          <Box size={[w, 0.4, 0.18]} position={[0, 0.55, -hd + 0.09]} material={m(C.ceramic, { roughness: 0.3 })} />
          <Box size={[w - 0.04, 0.38, d - 0.22]} position={[0, 0.19, 0.08]} material={m(C.ceramic, { roughness: 0.3 })} />
          <mesh position={[0, 0.4, 0.1]} material={m(C.ceramic, { roughness: 0.3 })} castShadow>
            <cylinderGeometry args={[0.19, 0.19, 0.04, 20]} />
          </mesh>
        </>
      );
      break;
    case "sink":
      body = (
        <>
          <Box size={[0.18, 0.72, 0.18]} position={[0, 0.36, -0.04]} material={m(C.ceramic, { roughness: 0.3 })} />
          <Box size={[w, 0.14, d]} position={[0, 0.79, 0]} material={m(C.ceramic, { roughness: 0.3 })} />
          <Box size={[w - 0.12, 0.02, d - 0.12]} position={[0, 0.865, 0.02]} material={m(C.water)} cast={false} />
          <Box size={[0.025, 0.18, 0.025]} position={[0, 0.95, -hd + 0.06]} material={m(C.steel, { metalness: 0.7, roughness: 0.3 })} />
        </>
      );
      break;
    case "bathtub":
      body = (
        <>
          <Box size={[w, 0.55, d]} position={[0, 0.275, 0]} material={m(C.ceramic, { roughness: 0.3 })} />
          <Box size={[w - 0.14, 0.02, d - 0.16]} position={[0, 0.5, 0]} material={m(C.water, { roughness: 0.15 })} cast={false} />
          <Box size={[0.025, 0.25, 0.025]} position={[0, 0.65, -hd + 0.1]} material={m(C.steel, { metalness: 0.7, roughness: 0.3 })} />
        </>
      );
      break;
    case "shower":
      body = (
        <>
          <Box size={[w, 0.06, d]} position={[0, 0.03, 0]} material={m(C.ceramic, { roughness: 0.3 })} />
          <Box size={[w, 1.9, 0.02]} position={[0, 1.0, hd]} material={m(C.glass, { opacity: 0.32, roughness: 0.1, side: THREE.DoubleSide })} cast={false} />
          <Box size={[0.02, 1.9, d]} position={[-hw, 1.0, 0]} material={m(C.glass, { opacity: 0.32, roughness: 0.1, side: THREE.DoubleSide })} cast={false} />
          <Box size={[0.03, 1.1, 0.03]} position={[hw - 0.08, 1.4, -hd + 0.06]} material={m(C.steel, { metalness: 0.7, roughness: 0.3 })} />
          <Box size={[0.18, 0.02, 0.18]} position={[hw - 0.18, 1.95, -hd + 0.16]} material={m(C.steel, { metalness: 0.7, roughness: 0.3 })} />
        </>
      );
      break;
    case "bookshelf": {
      const shelves = 5;
      const H = 1.85;
      const colors = ["#b9543f", "#4e6b8a", "#c9a24a", "#5f7f5a", "#8a6a9a", "#d07a4b", "#3f4f5f"];
      body = (
        <>
          <Box size={[0.03, H, d]} position={[-hw, H / 2, 0]} material={m(C.shelf)} />
          <Box size={[0.03, H, d]} position={[hw, H / 2, 0]} material={m(C.shelf)} />
          <Box size={[w, H, 0.02]} position={[0, H / 2, -hd + 0.01]} material={m(C.shelf)} />
          {Array.from({ length: shelves }, (_, i) => {
            const y = 0.02 + (i * (H - 0.04)) / (shelves - 1);
            return (
              <group key={i}>
                <Box size={[w, 0.03, d]} position={[0, y, 0]} material={m(C.shelf)} />
                {i < shelves - 1 &&
                  Array.from({ length: 7 }, (_, k) => {
                    const bw = 0.06 + ((k * 7 + i * 3) % 4) * 0.015;
                    const bh = 0.22 + ((k * 5 + i) % 3) * 0.04;
                    const x = -hw + 0.08 + k * ((w - 0.16) / 7) + bw / 2;
                    return <Box key={k} size={[bw, bh, d - 0.12]} position={[x, y + 0.015 + bh / 2, 0.02]} material={m(colors[(k + i) % colors.length], { roughness: 0.8 })} />;
                  })}
              </group>
            );
          })}
        </>
      );
      break;
    }
    case "wardrobe":
      body = (
        <>
          <Box size={[w, 2.2, d]} position={[0, 1.1, 0]} material={m(C.wardrobe, { roughness: 0.7 })} />
          <Box size={[0.012, 2.1, 0.01]} position={[0, 1.1, hd + 0.005]} material={m(C.woodDark)} />
          <Box size={[0.02, 0.24, 0.02]} position={[-0.06, 1.1, hd + 0.02]} material={m(C.metal, { metalness: 0.5 })} />
          <Box size={[0.02, 0.24, 0.02]} position={[0.06, 1.1, hd + 0.02]} material={m(C.metal, { metalness: 0.5 })} />
        </>
      );
      break;
    default:
      body = <Box size={[w, 0.5, d]} position={[0, 0.25, 0]} material={m("#cccccc")} />;
  }
  return (
    <group position={[f.x, 0, f.y]} rotation-y={rotY}>
      {body}
    </group>
  );
});

/* ------------------------------------------------------------------ */
/* 单层                                                                */
/* ------------------------------------------------------------------ */
function FloorModel({
  floor,
  plane,
  showInferred,
  hoveredRoom,
  showLabels,
  onHover,
}: {
  floor: FloorData;
  plane: THREE.Plane;
  showInferred: boolean;
  hoveredRoom: string | null;
  showLabels: boolean;
  onHover: (roomId: string | null) => void;
}) {
  const mats = useWallMats(plane);
  const groupRef = useRef<THREE.Group>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  const handleMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!groupRef.current) return;
    tmp.copy(e.point);
    groupRef.current.worldToLocal(tmp);
    const r = findRoomAt(floor, tmp.x, tmp.z);
    onHover(r ? r.id : null);
  };

  const furniture = floor.furniture.filter((f) => showInferred || !f.inferred);
  const labelRooms = floor.rooms.filter((r) => (showLabels ? true : r.id === hoveredRoom));

  return (
    <group ref={groupRef} onPointerMove={handleMove}>
      <Slab poly={floor.outline} holes={floor.holes} color={C.slabSide} />
      {floor.extraSlabs?.map((s, i) => (
        <Slab key={i} poly={s} color={C.slabSide} />
      ))}
      {floor.rooms
        .filter((r) => !(r.kind === "stairs" && floor.holes?.length))
        .map((r) => (
          <RoomPatch key={r.id} poly={r.poly} color={r.color} hovered={hoveredRoom === r.id} />
        ))}
      {floor.walls.map((w, i) => (
        <WallMesh key={i} wall={w} mats={mats} />
      ))}
      {furniture.map((f) => (
        <FurnitureMesh key={f.id} f={f} />
      ))}
      {labelRooms.map((r) => {
        const hot = r.id === hoveredRoom;
        return (
          <Html key={r.id} position={[r.label[0], hot ? 1.2 : 0.35, r.label[1]]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
            <div
              className={
                hot
                  ? "flex items-baseline gap-2 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-paper shadow-xl ring-1 ring-white/20"
                  : "whitespace-nowrap rounded-full bg-paper/85 px-2 py-0.5 text-[10px] text-ink-2 shadow ring-1 ring-ink/10 backdrop-blur"
              }
              style={{ fontFamily: "var(--font-sans)", transform: "translateZ(0)" }}
            >
              <span className={hot ? "text-[12px] font-semibold tracking-wider" : ""}>{r.name}</span>
              {hot && <span className="font-mono text-[10px] text-paper/70">{roomArea(r).toFixed(1)} m²</span>}
            </div>
          </Html>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 整栋                                                                */
/* ------------------------------------------------------------------ */
function Building({ options, hovered, onHover }: { options: View3DOptions; hovered: HoverInfo | null; onHover: (h: HoverInfo | null) => void }) {
  const f2Ref = useRef<THREE.Group>(null);
  const plane1 = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 100), []);
  const plane2 = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 100), []);
  const cutRef = useRef(HOUSE.floorHeight + 0.6);
  const y2Ref = useRef(HOUSE.floorHeight + HOUSE.slab + 4.6);
  const { gl } = useThree();

  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 4.5);
    const cutTarget = options.cut ? 1.15 : HOUSE.floorHeight + 0.6;
    cutRef.current += (cutTarget - cutRef.current) * k;
    const stacked = HOUSE.floorHeight + HOUSE.slab;
    const y2Target = options.floorView === "f2" ? 0 : stacked + (options.exploded ? 4.6 : 0);
    y2Ref.current += (y2Target - y2Ref.current) * k;
    if (f2Ref.current) f2Ref.current.position.y = y2Ref.current;
    plane1.constant = cutRef.current;
    plane2.constant = y2Ref.current + cutRef.current;
  });

  return (
    <group position={[-HOUSE.width / 2, 0, -HOUSE.depth / 2]}>
      <group visible={options.floorView !== "f2"}>
        <FloorModel
          floor={F1}
          plane={plane1}
          showInferred={options.inferred}
          showLabels={options.labels}
          hoveredRoom={hovered?.floorId === "f1" ? hovered.roomId : null}
          onHover={(id) => onHover(id ? { floorId: "f1", roomId: id } : null)}
        />
      </group>
      <group ref={f2Ref} visible={options.floorView !== "f1"} position-y={y2Ref.current}>
        <FloorModel
          floor={F2}
          plane={plane2}
          showInferred={options.inferred}
          showLabels={options.labels}
          hoveredRoom={hovered?.floorId === "f2" ? hovered.roomId : null}
          onHover={(id) => onHover(id ? { floorId: "f2", roomId: id } : null)}
        />
      </group>
    </group>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.32} />
      <hemisphereLight args={["#fff8ee", "#b5a993", 0.55]} />
      <directionalLight
        position={[14, 22, 10]}
        intensity={2.1}
        color="#fff3e2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.00035}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-18, 18, 18, -18, 1, 70]} />
      </directionalLight>
      <directionalLight position={[-12, 9, -10]} intensity={0.55} color="#dbe6f2" />
      <Environment resolution={128} environmentIntensity={0.45}>
        <Lightformer intensity={1.6} rotation-x={Math.PI / 2} position={[0, 8, 0]} scale={[14, 14, 1]} color="#fff6ea" />
        <Lightformer intensity={0.8} rotation-y={Math.PI / 2} position={[-10, 3, 0]} scale={[12, 4, 1]} color="#dfe7f0" />
        <Lightformer intensity={0.6} rotation-y={-Math.PI / 2} position={[10, 3, 0]} scale={[12, 4, 1]} color="#f6e9d8" />
      </Environment>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 导出                                                                */
/* ------------------------------------------------------------------ */
export function House3D({ options, hovered, onHover }: { options: View3DOptions; hovered: HoverInfo | null; onHover: (h: HoverInfo | null) => void }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [17, 15, 21], fov: 32, near: 0.1, far: 220 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.02 }}
      onPointerMissed={() => onHover(null)}
      style={{ touchAction: "none" }}
    >
      <color attach="background" args={["#ebe5d9"]} />
      <fog attach="fog" args={["#ebe5d9", 55, 110]} />
      <Suspense fallback={null}>
        <Lights />
        <Building options={options} hovered={hovered} onHover={onHover} />
        {/* 地面捕获面：鼠标离开建筑即取消悬停 */}
        <mesh rotation-x={-Math.PI / 2} position-y={-HOUSE.slab - 0.5} onPointerMove={() => onHover(null)}>
          <planeGeometry args={[400, 400]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <ContactShadows position={[0, -HOUSE.slab - 0.012, 0]} opacity={0.45} scale={38} blur={2.4} far={14} resolution={768} color="#3b3227" frames={Infinity} />
        <Grid
          position={[0, -HOUSE.slab - 0.03, 0]}
          args={[80, 80]}
          cellSize={1}
          cellThickness={0.6}
          cellColor="#cfc5b3"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#b8ac95"
          fadeDistance={48}
          fadeStrength={1.3}
          infiniteGrid
        />
      </Suspense>
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.07}
        target={[0, 2.4, 0]}
        minDistance={9}
        maxDistance={48}
        maxPolarAngle={Math.PI / 2.05}
        autoRotate={options.autoRotate}
        autoRotateSpeed={0.55}
      />
    </Canvas>
  );
}

export default House3D;

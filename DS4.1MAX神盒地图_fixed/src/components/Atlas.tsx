import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Info,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  entries,
  mapNodes,
  platforms,
  type WorldEntry,
} from "../data/world";
import { Reveal, SectionHeading, Glyph, variantForCategory } from "./Primitives";

type View = { yaw: number; pitch: number; zoom: number };
type Size = { w: number; h: number };
type FilterKey = "全部" | "十二阶段" | "上层结构" | "终末与要素";

const DEFAULT_VIEW: View = { yaw: -0.66, pitch: 0.55, zoom: 1 };
const TIER_RADII = [318, 300, 282, 264, 246];
const TIER_HEIGHTS = [0, 136, 272, 408, 544];
const TIER_THICKNESS = 14;
const TERMINAL_HEIGHT = 706;
const FILTERS: FilterKey[] = ["全部", "十二阶段", "上层结构", "终末与要素"];

function tierRadius(tier: number) {
  return TIER_RADII[tier] ?? TIER_RADII[TIER_RADII.length - 1];
}
function tierHeight(tier: number) {
  return TIER_HEIGHTS[tier] ?? TIER_HEIGHTS[TIER_HEIGHTS.length - 1];
}
function shortName(entry: WorldEntry) {
  if (entry.id === "e12") return "太上超然界";
  const parts = entry.name.split(" · ");
  return parts[parts.length - 1];
}
function nodeOrdinal(entry: WorldEntry) {
  if (entry.category === "终末") return "？";
  return String(entry.order).padStart(2, "0");
}
function isUpper(entry: WorldEntry) {
  return ["结构", "存在"].includes(entry.category);
}

export function Atlas({ onOpenEntry }: { onOpenEntry: (entry: WorldEntry) => void }) {
  const [view, setView] = useState<View>(DEFAULT_VIEW);
  const [size, setSize] = useState<Size>({ w: 960, h: 660 });
  const [auto, setAuto] = useState(() => {
    if (typeof window === "undefined") return false;
    return (
      window.innerWidth >= 1024 &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  });
  const [interacting, setInteracting] = useState(false);
  const [inView, setInView] = useState(true);
  const [filter, setFilter] = useState<FilterKey>("全部");
  const [selectedId, setSelectedId] = useState("s01");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    view: View;
  } | null>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      setSize({ w: Math.max(rect.width, 240), h: Math.max(rect.height, 300) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (records) => setInView(records[0]?.isIntersecting ?? true),
      { rootMargin: "80px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !inView || interacting) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = 0;
    const tick = (time: number) => {
      if (time - last > 42) {
        last = time;
        setView((current) => ({ ...current, yaw: current.yaw + 0.0027 }));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto, inView, interacting]);

  const selected =
    mapNodes.find((entry) => entry.id === selectedId) ?? mapNodes[0] ?? entries[0];
  const orderedNodes = useMemo(
    () => [...mapNodes].sort((a, b) => a.order - b.order),
    [],
  );
  const selectedIndex = orderedNodes.findIndex((entry) => entry.id === selected.id);

  const matchesFilter = useCallback(
    (entry: WorldEntry) => {
      if (filter === "全部") return true;
      if (filter === "十二阶段") return entry.category === "阶段";
      if (filter === "上层结构") return isUpper(entry);
      return entry.category === "要素" || entry.category === "终末";
    },
    [filter],
  );

  const project = useCallback(
    (x: number, y: number, z: number) => {
      const cos = Math.cos(view.yaw);
      const sin = Math.sin(view.yaw);
      const X = x * cos - z * sin;
      const Z = x * sin + z * cos;
      const fit = Math.min(size.w / 930, size.h / 870);
      const scale = fit * view.zoom;
      const cx = size.w / 2;
      const cy = size.h * 0.79;
      return {
        x: cx + X * scale,
        y: cy - y * scale * 0.84 + Z * Math.sin(view.pitch) * scale,
        z: Z,
        scale,
      };
    },
    [size, view],
  );

  const rawPositions = useMemo(
    () =>
      mapNodes.map((entry) => {
        const placement = entry.map!;
        if (placement.tier >= 5) {
          if (entry.id === "q02") {
            const p = project(190, TERMINAL_HEIGHT - 8, -74);
            return { entry, p, preferred: "right" as const };
          }
          const p = project(0, TERMINAL_HEIGHT, 0);
          return { entry, p, preferred: "center" as const };
        }
        const radius = tierRadius(placement.tier) * 0.7;
        const angle = (placement.angle * Math.PI) / 180;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const p = project(x, tierHeight(placement.tier) + 40, z);
        const preferred: "left" | "right" = p.x > size.w / 2 + 2 ? "right" : "left";
        return { entry, p, preferred };
      }),
    [project, size.w],
  );

  // Estimate label boxes and resolve collisions so captions never pile up.
  const nodePositions = useMemo(() => {
    const placed: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const pad = 7;
    const results: {
      entry: WorldEntry;
      p: { x: number; y: number; z: number; scale: number };
      side: "left" | "right" | "center";
      dy: number;
    }[] = [];
    const overlaps = (box: { x1: number; y1: number; x2: number; y2: number }) =>
      placed.some(
        (other) =>
          box.x1 < other.x2 + pad &&
          box.x2 > other.x1 - pad &&
          box.y1 < other.y2 + pad &&
          box.y2 > other.y1 - pad,
      );
    const ordered = [...rawPositions].sort((a, b) => {
      if (a.entry.map?.tier !== b.entry.map?.tier) {
        return (b.entry.map?.tier ?? 0) - (a.entry.map?.tier ?? 0);
      }
      return a.p.x - b.p.x;
    });
    for (const item of ordered) {
      const isTerminal = item.entry.map!.tier >= 5;
      const label = shortName(item.entry);
      const width = isTerminal
        ? Math.max(74, label.length * 15 + 44)
        : Math.min(168, label.length * 11.4 + 38);
      const height = isTerminal ? 22 : 16;
      const candidates: { side: "left" | "right" | "center"; dy: number }[] = [];
      const sides: ("left" | "right" | "center")[] =
        item.preferred === "center"
          ? ["center", "right", "left"]
          : item.preferred === "right"
            ? ["right", "left"]
            : ["left", "right"];
      for (const side of sides) {
        for (const dy of [0, -16, 16, -32, 32, -48, 48]) {
          candidates.push({ side, dy });
        }
      }
      let chosen = { side: item.preferred, dy: 0 } as {
        side: "left" | "right" | "center";
        dy: number;
      };
      for (const candidate of candidates) {
        const cy = item.p.y + candidate.dy;
        let x1: number;
        let x2: number;
        if (candidate.side === "right") {
          x1 = item.p.x + 15;
          x2 = x1 + width;
        } else if (candidate.side === "left") {
          x2 = item.p.x - 15;
          x1 = x2 - width;
        } else {
          x1 = item.p.x - width / 2;
          x2 = item.p.x + width / 2;
        }
        const box = { x1, y1: cy - height / 2, x2, y2: cy + height / 2 };
        const inBounds =
          box.x1 > 8 && box.x2 < size.w - 8 && box.y1 > 6 && box.y2 < size.h - 22;
        if (!inBounds) continue;
        if (overlaps(box)) continue;
        chosen = candidate;
        placed.push(box);
        break;
      }
      results.push({ entry: item.entry, p: item.p, side: chosen.side, dy: chosen.dy });
    }
    return results;
  }, [rawPositions, size.h, size.w]);

  const filteredPositions = nodePositions.filter(({ entry }) => matchesFilter(entry));

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest("button")) return;
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      view: { ...view },
    };
    setInteracting(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag?.active) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) + Math.abs(dy) < 2) return;
    setView({
      ...drag.view,
      yaw: drag.view.yaw + dx * 0.0068,
      pitch: Math.min(0.92, Math.max(0.18, drag.view.pitch - dy * 0.0032)),
    });
  };
  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) dragRef.current = null;
    setInteracting(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };
  const nudgeZoom = (direction: number) => {
    setView((current) => ({
      ...current,
      zoom: Math.min(1.42, Math.max(0.66, current.zoom + direction * 0.09)),
    }));
  };
  const resetView = () => setView(DEFAULT_VIEW);

  const chooseFilter = (next: FilterKey) => {
    setFilter(next);
    const test = (entry: WorldEntry) => {
      if (next === "全部") return true;
      if (next === "十二阶段") return entry.category === "阶段";
      if (next === "上层结构") return isUpper(entry);
      return entry.category === "要素" || entry.category === "终末";
    };
    if (!test(selected) && mapNodes.find(test)) {
      setSelectedId(mapNodes.find(test)!.id);
    }
  };

  const moveSelection = (direction: -1 | 1) => {
    const next = (selectedIndex + direction + orderedNodes.length) % orderedNodes.length;
    setSelectedId(orderedNodes[next].id);
  };

  const platformPolys = platforms.map((platform, tier) => {
    const radius = tierRadius(tier);
    const topY = tierHeight(tier);
    const corners: [number, number][] = [
      [-radius, -radius],
      [radius, -radius],
      [radius, radius],
      [-radius, radius],
    ];
    const top = corners.map(([x, z]) => project(x, topY, z));
    const bottom = corners.map(([x, z]) =>
      project(x, topY - TIER_THICKNESS, z),
    );
    const rings = [0.34, 0.62, 0.9].map((ratio) => {
      const points = Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2;
        return project(Math.cos(a) * radius * ratio, topY + 1.5, Math.sin(a) * radius * ratio);
      });
      return points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ") + "Z";
    });
    const spokes = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const inner = project(Math.cos(a) * radius * 0.18, topY + 1.5, Math.sin(a) * radius * 0.18);
      const outer = project(Math.cos(a) * radius * 0.94, topY + 1.5, Math.sin(a) * radius * 0.94);
      return { inner, outer };
    });
    const numeralPosition = project(-radius * 0.74, topY + 3, -radius * 0.74);
    return { platform, tier, radius, topY, corners, top, bottom, rings, spokes, numeralPosition };
  });

  const terminalScreen = project(0, TERMINAL_HEIGHT, 0);
  const spineTop = project(0, TERMINAL_HEIGHT + 26, 0);
  const spineBottom = project(0, -30, 0);

  return (
    <section className="section atlas" id="atlas" aria-labelledby="atlas-title">
      <div className="container-wide">
        <Reveal>
          <SectionHeading
            eyebrow="THE ATLAS · 层级总图"
            title={
              <>
                <span id="atlas-title">
                  五座台座，
                  <br />
                  一条<span className="gold-text">没有顶点</span>的轴。
                </span>
              </>
            }
            english="DRAG TO ORBIT · SELECT TO READ"
            intro={
              <p>
                这是本档案对原文层级的一次视觉编排，不是原作图。十二阶段沿叙述顺序向上，越过「第一扇门」之后进入永恒之核与更高的体系，最终停在一个拒绝被当作终点的「？」之前。
              </p>
            }
            side={
              <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[9px] tracking-[0.16em] text-[rgba(200,169,110,0.65)]">
                <span>{mapNodes.length} MAP NODES</span>
                <span className="opacity-40">/</span>
                <span>5 PLATFORMS</span>
                <span className="opacity-40">/</span>
                <span>∞ OPEN END</span>
              </div>
            }
          />
        </Reveal>

        <Reveal>
          <div className="atlas-layout">
            <div className="map-panel">
              <div className="map-toolbar">
                <div className="map-toolbar-left">
                  <span className="live-dot" aria-hidden="true" />
                  <h3>无尽回廊 · 层级总图</h3>
                  <span className="coords" aria-live="polite">
                    YAW {Math.round((((view.yaw * 180) / Math.PI) % 360 + 360) % 360)
                      .toString()
                      .padStart(3, "0")}
                    ° · PITCH {Math.round((view.pitch * 180) / Math.PI)}° · ZOOM{" "}
                    {view.zoom.toFixed(2)}×
                  </span>
                </div>
                <div className="map-tools">
                  <button type="button" className="map-tool" aria-label="缩小地图" onClick={() => nudgeZoom(-1)}>
                    <ZoomOut size={13} strokeWidth={1.4} />
                  </button>
                  <button type="button" className="map-tool" aria-label="放大地图" onClick={() => nudgeZoom(1)}>
                    <ZoomIn size={13} strokeWidth={1.4} />
                  </button>
                  <button type="button" className="map-tool" aria-label="复位视角" onClick={resetView}>
                    <RotateCcw size={12} strokeWidth={1.4} />
                  </button>
                  <button
                    type="button"
                    className="map-tool"
                    aria-label={auto ? "暂停自动巡游" : "开始自动巡游"}
                    aria-pressed={auto}
                    onClick={() => setAuto(!auto)}
                  >
                    {auto ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                    <span className="map-tool-label" style={{ marginLeft: 5 }}>
                      巡游
                    </span>
                  </button>
                </div>
              </div>

              <div className="map-filters">
                {FILTERS.map((key) => (
                  <button
                    type="button"
                    className="chip"
                    key={key}
                    aria-pressed={filter === key}
                    onClick={() => chooseFilter(key)}
                  >
                    {key}
                  </button>
                ))}
                <span className="ml-auto hidden text-[9px] tracking-[0.14em] text-[rgba(150,174,161,0.43)] sm:inline">
                  拖动旋转 · 方向键切换 · 点击节点
                </span>
              </div>

              <div
                ref={containerRef}
                className="map-canvas"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onDoubleClick={resetView}
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                    event.preventDefault();
                    moveSelection(1);
                  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                    event.preventDefault();
                    moveSelection(-1);
                  } else if (event.key === "Enter") {
                    onOpenEntry(selected);
                  }
                }}
                aria-label="可交互的三维层级地图。拖动以旋转，方向键切换节点，回车打开档案。"
              >
                <svg
                  viewBox={`0 0 ${size.w} ${size.h}`}
                  role="img"
                  aria-label="五层台座构成的神盒世界层级总图"
                  style={{ touchAction: "pan-y" }}
                >
                  <defs>
                    <radialGradient id="atlas-halo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#c8a96e" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#c8a96e" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="atlas-plate" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#152e26" stopOpacity="0.96" />
                      <stop offset="100%" stopColor="#07110e" stopOpacity="0.97" />
                    </linearGradient>
                    <linearGradient id="atlas-side" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0d1f19" />
                      <stop offset="100%" stopColor="#030806" />
                    </linearGradient>
                    <linearGradient id="atlas-spine" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#86c2b3" stopOpacity="0.04" />
                      <stop offset="42%" stopColor="#c8a96e" stopOpacity="0.42" />
                      <stop offset="100%" stopColor="#ecdcb4" stopOpacity="0.78" />
                    </linearGradient>
                    <filter id="atlas-soft-glow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="9" />
                    </filter>
                    <filter id="atlas-soft-shadow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="12" />
                    </filter>
                  </defs>

                  <circle
                    cx={terminalScreen.x}
                    cy={terminalScreen.y}
                    r={Math.max(70, 120 * terminalScreen.scale)}
                    fill="url(#atlas-halo)"
                    opacity="0.85"
                  />

                  <g>
                    {[...platformPolys].reverse().map((plate) => {
                      const topPath = plate.top.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + "Z";
                      const bottomPath = plate.bottom.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") + "Z";
                      return (
                        <g key={plate.platform.roman}>
                          <path
                            d={bottomPath}
                            fill="#020605"
                            opacity="0.5"
                            filter="url(#atlas-soft-shadow)"
                            transform={`translate(0 ${12 + plate.tier * 1.5})`}
                          />
                          {plate.corners.map((_, edge) => {
                            const a = plate.top[edge];
                            const b = plate.top[(edge + 1) % 4];
                            const c = plate.bottom[(edge + 1) % 4];
                            const d = plate.bottom[edge];
                            return (
                              <path
                                key={edge}
                                d={`M${a.x} ${a.y}L${b.x} ${b.y}L${c.x} ${c.y}L${d.x} ${d.y}Z`}
                                fill="url(#atlas-side)"
                                opacity={0.92}
                                stroke="rgba(200,169,110,0.14)"
                                strokeWidth="0.6"
                              />
                            );
                          })}
                          <path
                            d={topPath}
                            fill="url(#atlas-plate)"
                            stroke="rgba(200,169,110,0.4)"
                            strokeWidth={plate.tier === 4 ? 1.1 : 0.8}
                          />
                          <path
                            d={topPath}
                            fill="none"
                            stroke="rgba(141,194,178,0.1)"
                            strokeWidth={5}
                            transform={`translate(0 ${-plate.tier * 0.2})`}
                          />
                          {plate.rings.map((ring, index) => (
                            <path
                              key={index}
                              d={ring}
                              fill="none"
                              stroke={
                                index === 2
                                  ? "rgba(200,169,110,0.22)"
                                  : "rgba(159,196,182,0.12)"
                              }
                              strokeWidth={index === 2 ? 0.8 : 0.55}
                              strokeDasharray={index === 1 ? "2 6" : undefined}
                            />
                          ))}
                          {plate.spokes.map((spoke, index) => (
                            <line
                              key={index}
                              x1={spoke.inner.x}
                              y1={spoke.inner.y}
                              x2={spoke.outer.x}
                              y2={spoke.outer.y}
                              stroke="rgba(160,197,183,0.08)"
                              strokeWidth="0.5"
                            />
                          ))}
                          <path
                            d={`M${plate.top[0].x} ${plate.top[0].y}L${plate.top[2].x} ${plate.top[2].y}M${plate.top[1].x} ${plate.top[1].y}L${plate.top[3].x} ${plate.top[3].y}`}
                            stroke="rgba(200,169,110,0.07)"
                            strokeWidth="0.6"
                            fill="none"
                          />
                          <circle
                            cx={project(0, plate.topY + 2, 0).x}
                            cy={project(0, plate.topY + 2, 0).y}
                            r={Math.max(2.2, 3.2 * project(0, 0, 0).scale)}
                            fill="#c8a96e"
                            opacity="0.8"
                          />
                        </g>
                      );
                    })}
                  </g>

                  {platformPolys.map((plate) => (
                    <g key={`plate-label-${plate.platform.roman}`} aria-hidden="true">
                      <text
                        x={plate.numeralPosition.x}
                        y={plate.numeralPosition.y}
                        fill="rgba(200,169,110,0.55)"
                        fontFamily="Shenho Latin, Times New Roman, serif"
                        fontSize={12}
                        letterSpacing="2.5"
                        textAnchor="middle"
                      >
                        {plate.platform.roman}
                      </text>
                      <line
                        x1={plate.numeralPosition.x - 13}
                        y1={plate.numeralPosition.y - 3}
                        x2={plate.numeralPosition.x + 13}
                        y2={plate.numeralPosition.y - 3}
                        stroke="rgba(200,169,110,0.24)"
                        strokeWidth="0.6"
                      />
                    </g>
                  ))}

                  <line
                    x1={spineBottom.x}
                    y1={spineBottom.y}
                    x2={spineTop.x}
                    y2={spineTop.y}
                    stroke="url(#atlas-spine)"
                    strokeWidth="1"
                    strokeDasharray="2 8"
                  />
                  <line
                    x1={project(0, 0, 0).x}
                    y1={project(0, 0, 0).y}
                    x2={terminalScreen.x}
                    y2={terminalScreen.y}
                    stroke="#ecdcb4"
                    strokeWidth="0.55"
                    opacity="0.22"
                  />

                  {filteredPositions
                    .filter(({ entry }) => entry.category === "阶段")
                    .map(({ entry, p }) => {
                      const placement = entry.map!;
                      const angle = (placement.angle * Math.PI) / 180;
                      const radius = tierRadius(placement.tier) * 0.7;
                      const base = project(
                        Math.cos(angle) * radius,
                        tierHeight(placement.tier) + 2,
                        Math.sin(angle) * radius,
                      );
                      return (
                        <line
                          key={`drop-${entry.id}`}
                          x1={p.x}
                          y1={p.y}
                          x2={base.x}
                          y2={base.y}
                          stroke="rgba(200,169,110,0.18)"
                          strokeWidth="0.6"
                        />
                      );
                    })}

                  {filteredPositions
                    .filter(({ entry }) => entry.category === "阶段")
                    .sort((a, b) => a.entry.order - b.entry.order)
                    .map(({ entry, p }, index, list) => {
                      if (index === 0) return null;
                      const previous = list[index - 1];
                      const midX = (previous.p.x + p.x) / 2 + (p.x - previous.p.x) * 0.08;
                      const midY = (previous.p.y + p.y) / 2 - 24;
                      return (
                        <path
                          key={`link-${entry.id}`}
                          d={`M${previous.p.x} ${previous.p.y} Q${midX} ${midY} ${p.x} ${p.y}`}
                          fill="none"
                          stroke="rgba(200,169,110,0.2)"
                          strokeWidth="0.7"
                          strokeDasharray="1 5"
                        />
                      );
                    })}

                  {nodePositions
                    .filter(({ dy }) => Math.abs(dy) > 9)
                    .map(({ entry, p, side, dy }) => {
                      const ax = p.x + (side === "right" ? 15 : side === "left" ? -15 : 0);
                      return (
                        <line
                          key={`leader-${entry.id}`}
                          x1={p.x}
                          y1={p.y}
                          x2={ax}
                          y2={p.y + dy}
                          stroke="rgba(200,169,110,0.24)"
                          strokeWidth="0.6"
                        />
                      );
                    })}

                  <path
                    d={`M${terminalScreen.x - 34 * terminalScreen.scale} ${terminalScreen.y}
                        a${34 * terminalScreen.scale} ${12 * terminalScreen.scale} 0 1 0 ${68 * terminalScreen.scale} 0
                        a${34 * terminalScreen.scale} ${12 * terminalScreen.scale} 0 1 0 ${-68 * terminalScreen.scale} 0`}
                    fill="none"
                    stroke="rgba(200,169,110,0.28)"
                    strokeWidth="0.8"
                  />
                  <circle
                    cx={terminalScreen.x}
                    cy={terminalScreen.y}
                    r={26 * Math.min(1.4, Math.max(0.8, terminalScreen.scale))}
                    fill="none"
                    stroke="rgba(200,169,110,0.22)"
                    strokeWidth="0.7"
                    strokeDasharray="3 7"
                  />
                </svg>



                {nodePositions.map(({ entry, p, side, dy }) => {
                  const dim = !matchesFilter(entry);
                  const active = entry.id === selected.id;
                  return (
                    <button
                      type="button"
                      key={entry.id}
                      className={`map-node side-${side} ${active ? "is-active" : ""} ${
                        dim ? "is-dim" : ""
                      } ${entry.category === "终末" ? "is-terminal" : ""} cat-${
                        entry.category === "阶段" ? "stage" : entry.category === "要素" ? "element" : "upper"
                      }`}
                      style={{
                        left: `${(p.x / size.w) * 100}%`,
                        top: `${(p.y / size.h) * 100}%`,
                        zIndex: active ? 40 : Math.min(30, Math.max(2, Math.round(20 + p.z / 12))),
                      }}
                      onClick={() => setSelectedId(entry.id)}
                      aria-label={`${entry.name}，${entry.category}，点击查看`}
                      aria-pressed={active}
                    >
                      <span className="node-dot" aria-hidden="true" />
                      <span className="node-label" style={{ transform: `translateY(calc(-50% + ${dy}px))` }}>
                        {entry.category !== "终末" && <span className="node-ord">{nodeOrdinal(entry)}</span>}
                        <span className="node-name">{shortName(entry)}</span>
                      </span>
                    </button>
                  );
                })}

                <div className="map-hint">拖动 · 旋转 / 双指缩放页面</div>
              </div>

              <div className="platform-key" aria-label="台座图例">
                {platforms.map((platform) => (
                  <span key={platform.roman}>
                    <i>{platform.roman}</i>
                    {platform.title}
                  </span>
                ))}
              </div>

              <label className="mobile-node-select">
                <span className="sr-only">选择层级节点</span>
                <select
                  value={selected.id}
                  onChange={(event) => setSelectedId(event.target.value)}
                  aria-label="选择层级节点"
                >
                  {orderedNodes.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {nodeOrdinal(entry)} · {shortName(entry)}（{entry.category}）
                    </option>
                  ))}
                </select>
              </label>

              <div className="map-legend">
                <span>
                  <i className="legend-mark solid" /> 十二阶段
                </span>
                <span>
                  <i className="legend-mark" style={{ borderColor: "#86c2b3" }} /> 上层结构
                </span>
                <span>
                  <i className="legend-mark" style={{ borderColor: "#d8c8a2" }} /> 要素 / 终末
                </span>
                <span style={{ marginLeft: "auto" }}>
                  框选顺序 = 原文叙述顺序 · 节点大小不等于强度
                </span>
              </div>
            </div>

            <aside className="detail-panel" aria-live="polite" key={selected.id}>
              <div className="detail-top">
                <span className="detail-kicker">
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{ background: selected.category === "要素" ? "#86c2b3" : "#c8a96e" }}
                  />
                  当前节点 · {selected.category}
                </span>
                <span className="detail-ordinal">{nodeOrdinal(selected)}</span>
              </div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <Glyph
                  variant={selected.map?.glyph ?? variantForCategory(selected.category)}
                  className="h-11 w-11 shrink-0 text-[rgba(200,169,110,0.7)]"
                />
                <span className="font-latin text-[10px] tracking-[0.2em] text-[rgba(200,169,110,0.38)]">
                  {String(selectedIndex + 1).padStart(2, "0")} / {String(orderedNodes.length).padStart(2, "0")}
                </span>
              </div>
              <h2>{selected.name}</h2>
              <div className="detail-latin">{selected.latin}</div>
              <p className="detail-summary">{selected.summary}</p>
              <div className="detail-quote">
                「{selected.quote}」
                <span>原文摘录 · {selected.chapter}</span>
              </div>
              <div className="detail-tags">
                {selected.tags.slice(0, 4).map((tag) => (
                  <span className="detail-tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <div className="detail-progress" aria-hidden="true">
                <i style={{ width: `${((selectedIndex + 1) / orderedNodes.length) * 100}%` }} />
              </div>
              <div className="detail-nav">
                <button type="button" onClick={() => moveSelection(-1)} aria-label="上一个节点">
                  <ArrowLeft size={12} /> 上一节点
                </button>
                <button type="button" onClick={() => moveSelection(1)} aria-label="下一个节点">
                  下一节点 <ArrowRight size={12} />
                </button>
              </div>
              <button
                type="button"
                className="btn btn-primary mt-3 w-full !min-h-10 !text-[11px]"
                onClick={() => onOpenEntry(selected)}
              >
                查看完整档案
                <ArrowUpRight size={13} />
              </button>
              <span className="detail-index" aria-hidden="true">
                {nodeOrdinal(selected)}
              </span>
            </aside>
          </div>
        </Reveal>

        <div className="map-footnote">
          <Info size={12} strokeWidth={1.4} aria-hidden="true" />
          <span>
            关于这张图：五座台座是编辑性的视觉分组，对应原文第一至第四阶段、第五至第八阶段、第九至第十二阶段、越过「第一扇门」之后的结构，以及「错位性 / 容纳性 / 轮回性」三要素。分组不代表原文给出了这些世界之间的可计算强弱关系。上层节点只是从原文目录中被选出的代表，并非穷举。
          </span>
        </div>
      </div>
    </section>
  );
}

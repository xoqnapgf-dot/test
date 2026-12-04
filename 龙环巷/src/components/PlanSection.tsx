import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ghost, PenLine, Ruler } from "lucide-react";
import { FLOORS, ROOM_KIND_LABEL, floorStats, roomArea, type FloorData } from "@/data/house";
import Plan2D, { roomById, type PlanMode } from "./Plan2D";
import { SectionHeader, Segmented, ToggleChip } from "./ui";
import { cn } from "@/utils/cn";

export function PlanSection() {
  const [floorId, setFloorId] = useState<"f1" | "f2">("f1");
  const [mode, setMode] = useState<PlanMode>("clean");
  const [inferred, setInferred] = useState(true);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const floor = useMemo(() => FLOORS.find((f) => f.id === floorId) as FloorData, [floorId]);
  const stats = floorStats(floor);
  const active = roomById(floor, hovered) ?? roomById(floor, selected);
  const rooms = floor.rooms;

  return (
    <section id="plan" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            index="02"
            eyebrow="Drawings · 图纸"
            title="平面图纸 —— 手稿与精绘之间一键切换"
            desc="精绘模式按建筑制图习惯重绘：墙体涂黑、门弧、窗线、尺寸标注与指北针；手稿模式则回到那页横线纸。浅色虚线的家具是手稿未绘、由复原推测补全的部分。"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              id="plan-floor"
              value={floorId}
              onChange={(v) => {
                setFloorId(v);
                setHovered(null);
                setSelected(null);
              }}
              options={FLOORS.map((f) => ({ value: f.id, label: `${f.name} · ${f.area}m²` }))}
            />
            <Segmented
              id="plan-mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "clean", label: "精绘", icon: <Ruler className="h-3.5 w-3.5" /> },
                { value: "sketch", label: "手稿", icon: <PenLine className="h-3.5 w-3.5" /> },
              ]}
            />
            <ToggleChip on={inferred} onChange={setInferred} icon={<Ghost className="h-3.5 w-3.5" />}>
              推测家具
            </ToggleChip>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          {/* -------- 图纸 -------- */}
          <motion.div layout className={cn("relative overflow-hidden rounded-3xl ring-1 ring-ink/10 shadow-paper", mode === "clean" ? "blueprint" : "bg-[#f7f3ea]")}>
            <AnimatePresence mode="wait">
              <motion.div key={`${floor.id}-${mode}`} initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.985 }} transition={{ duration: 0.35 }}>
                <Plan2D floor={floor} mode={mode} page={mode === "sketch"} showInferred={inferred} hovered={hovered} onHover={setHovered} selected={selected} onSelect={setSelected} />
              </motion.div>
            </AnimatePresence>

            {/* 图签 */}
            {mode === "clean" && (
              <div className="pointer-events-none absolute bottom-4 left-4 hidden rounded-xl border border-ink/15 bg-paper/85 px-4 py-3 font-mono text-[10px] leading-relaxed tracking-wider text-ink-2 backdrop-blur sm:block">
                <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
                  <span className="text-muted">PROJECT</span>
                  <span>龙环巷 107 号 · 手稿复原</span>
                  <span className="text-muted">SHEET</span>
                  <span>
                    {floor.short} PLAN · {floor.name}平面
                  </span>
                  <span className="text-muted">AREA</span>
                  <span>{floor.area} m² · 外轮廓 9.0 × 12.6</span>
                  <span className="text-muted">SOURCE</span>
                  <span>Notebook p.{floor.page} · Date {"10.24"}</span>
                </div>
              </div>
            )}
          </motion.div>

          {/* -------- 右侧面板 -------- */}
          <div className="flex flex-col gap-5">
            <div className="rounded-3xl border border-line bg-paper-2/60 p-6">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.3em] text-muted uppercase">Floor</div>
                  <div className="mt-1 font-serif text-3xl font-semibold">
                    {floor.name}
                    <span className="ml-2 font-mono text-base font-normal text-muted">{floor.short}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-serif text-3xl font-semibold">
                    {floor.area}
                    <span className="ml-1 text-sm font-normal text-muted">m²</span>
                  </div>
                  <div className="font-mono text-[10px] tracking-wider text-muted">Page {floor.page}</div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-4 gap-2 border-t border-line pt-4 text-center">
                {[
                  ["房间", stats.rooms],
                  ["窗", stats.windows],
                  ["门", stats.doors],
                  ["椅子", stats.chairs],
                ].map(([k, v]) => (
                  <div key={k as string}>
                    <div className="font-serif text-xl font-semibold">{v}</div>
                    <div className="text-[10px] tracking-widest text-muted">{k}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 房间列表 */}
            <div className="rounded-3xl border border-line bg-paper/70 p-3">
              <ul className="max-h-[360px] space-y-1 overflow-auto pr-1 no-scrollbar">
                {rooms.map((r) => {
                  const on = hovered === r.id || selected === r.id;
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setHovered(r.id)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => setSelected(selected === r.id ? null : r.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors",
                          on ? "bg-ink text-paper" : "hover:bg-paper-2"
                        )}
                      >
                        <span className="h-3.5 w-3.5 shrink-0 rounded-sm ring-1 ring-ink/15" style={{ background: r.color }} />
                        <span className="flex-1 truncate text-sm font-medium">{r.name}</span>
                        <span className={cn("rounded-full px-1.5 py-0.5 font-mono text-[9px] tracking-wider", on ? "bg-paper/15 text-paper/80" : "bg-paper-2 text-muted")}>
                          {r.zone ? "分区" : ROOM_KIND_LABEL[r.kind]}
                        </span>
                        <span className={cn("font-mono text-xs", on ? "text-paper/80" : "text-muted")}>{roomArea(r).toFixed(1)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* 详情 */}
            <div className="relative min-h-[150px] rounded-3xl border border-dashed border-line p-6">
              <AnimatePresence mode="wait">
                {active ? (
                  <motion.div key={active.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                    <div className="flex items-center gap-3">
                      <span className="font-hand text-2xl text-seal">{active.sketchName || "—"}</span>
                      <span className="text-muted">→</span>
                      <span className="font-serif text-xl font-semibold">{active.name}</span>
                      <span className="ml-auto font-mono text-xs text-muted">{active.en}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink-2">{active.desc}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {active.features.map((ft) => (
                        <li key={ft} className="rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] text-ink-2">
                          {ft}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ) : (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-full flex-col justify-center text-sm text-muted">
                    <span className="font-hand text-2xl text-ink/60">把鼠标放到图纸上……</span>
                    <span className="mt-2">悬停查看房间说明，点击可固定选择。</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PlanSection;

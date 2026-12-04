import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Ghost, Layers, Move3D, RotateCw, Scissors, Tag } from "lucide-react";
import { FLOORS, roomArea } from "@/data/house";
import { House3D, type HoverInfo, type View3DOptions } from "./House3D";
import { roomById } from "./Plan2D";
import { Hint, SectionHeader, Segmented, ToggleChip } from "./ui";

export function ModelSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "600px 0px" });
  const [opt, setOpt] = useState<View3DOptions>({
    floorView: "all",
    exploded: true,
    cut: true,
    autoRotate: true,
    inferred: true,
    labels: false,
  });
  const [hover, setHoverRaw] = useState<HoverInfo | null>(null);
  const setHover = useCallback((h: HoverInfo | null) => {
    setHoverRaw((prev) => (prev?.roomId === h?.roomId && prev?.floorId === h?.floorId ? prev : h));
  }, []);
  const set = <K extends keyof View3DOptions>(k: K, v: View3DOptions[K]) => setOpt((o) => ({ ...o, [k]: v }));

  const hFloor = hover ? FLOORS.find((f) => f.id === hover.floorId) : undefined;
  const hRoom = hFloor && hover ? roomById(hFloor, hover.roomId) : undefined;

  return (
    <section id="model" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          index="03"
          eyebrow="Model · 三维"
          title="三维复原 —— 可分层、可剖切、可旋转"
          desc="所有几何体都由同一份手稿数据自动生成：楼板与楼梯洞口、带门扇的门、带玻璃的窗、护栏、地毯与家具。开启「剖切」会用裁剪平面把墙体平滑削到 1.15 m，像看一座建筑模型那样看进屋里。"
        />

        <div
          ref={ref}
          className="relative mt-12 h-[72vh] min-h-[560px] overflow-hidden rounded-[28px] bg-[#ebe5d9] shadow-lift ring-1 ring-ink/10"
          onPointerLeave={() => setHover(null)}
        >
          {inView ? (
            <House3D options={opt} hovered={hover} onHover={setHover} />
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-xs tracking-[0.3em] text-muted">LOADING MODEL…</div>
          )}

          {/* 顶部左：标题 */}
          <div className="pointer-events-none absolute left-5 top-5 z-10 flex flex-col gap-1">
            <div className="flex items-center gap-2 rounded-full bg-paper/85 px-3 py-1.5 font-mono text-[10px] tracking-[0.25em] text-ink-2 uppercase shadow-sm ring-1 ring-ink/10 backdrop-blur">
              <Move3D className="h-3.5 w-3.5 text-seal" />
              3D · 龙环巷 107 号
            </div>
            <div className="ml-1 mt-1 hidden items-center gap-1.5 text-[10px] text-muted md:flex">
              <Hint>拖拽</Hint> 旋转 <Hint>滚轮</Hint> 缩放 <Hint>右键</Hint> 平移
            </div>
          </div>

          {/* 顶部右：控制 */}
          <div className="absolute right-4 top-4 z-10 flex max-w-[calc(100%-2rem)] flex-wrap items-center justify-end gap-2">
            <Segmented
              id="model-floor"
              size="sm"
              value={opt.floorView}
              onChange={(v) => set("floorView", v)}
              options={[
                { value: "all", label: "全楼" },
                { value: "f1", label: "一楼" },
                { value: "f2", label: "二楼" },
              ]}
            />
            <ToggleChip size="sm" on={opt.exploded} onChange={(v) => set("exploded", v)} icon={<Layers className="h-3.5 w-3.5" />}>
              分层
            </ToggleChip>
            <ToggleChip size="sm" on={opt.cut} onChange={(v) => set("cut", v)} icon={<Scissors className="h-3.5 w-3.5" />}>
              剖切
            </ToggleChip>
            <ToggleChip size="sm" on={opt.autoRotate} onChange={(v) => set("autoRotate", v)} icon={<RotateCw className="h-3.5 w-3.5" />}>
              旋转
            </ToggleChip>
            <ToggleChip size="sm" on={opt.inferred} onChange={(v) => set("inferred", v)} icon={<Ghost className="h-3.5 w-3.5" />}>
              推测家具
            </ToggleChip>
            <ToggleChip size="sm" on={opt.labels} onChange={(v) => set("labels", v)} icon={<Tag className="h-3.5 w-3.5" />}>
              标注
            </ToggleChip>
          </div>

          {/* 底部左：悬停信息 */}
          <div className="pointer-events-none absolute bottom-5 left-5 z-10 w-[min(360px,calc(100%-2.5rem))]">
            <AnimatePresence mode="wait">
              {hRoom && hFloor ? (
                <motion.div
                  key={hRoom.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-2xl bg-paper/90 p-4 shadow-lift ring-1 ring-ink/10 backdrop-blur"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm ring-1 ring-ink/15" style={{ background: hRoom.color }} />
                    <span className="font-serif text-lg font-semibold">{hRoom.name}</span>
                    <span className="font-mono text-[10px] tracking-wider text-muted">{hRoom.en}</span>
                    <span className="ml-auto rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] text-paper">{hFloor.short}</span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-seal">{roomArea(hRoom).toFixed(1)} m²</div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-2">{hRoom.desc}</p>
                </motion.div>
              ) : (
                <motion.div key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2 rounded-full bg-paper/80 px-3 py-1.5 text-[11px] text-muted ring-1 ring-ink/10 backdrop-blur">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-seal" />
                  把鼠标移到模型上，查看房间信息
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 底部右：图例 */}
          <div className="pointer-events-none absolute bottom-5 right-5 z-10 hidden items-center gap-3 rounded-full bg-paper/80 px-3 py-1.5 text-[10px] text-ink-2 ring-1 ring-ink/10 backdrop-blur md:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#c79f70]" /> 实木
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#b7d3e0]" /> 玻璃
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#e4a898]" /> 悬停
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-ink/30" /> 半透明 = 推测
            </span>
          </div>
        </div>

        {/* 说明 */}
        <div className="mt-8 grid grid-cols-1 gap-6 text-sm leading-relaxed text-ink-2 md:grid-cols-3">
          {[
            ["分层爆炸", "二楼整体抬升 4.6 m，两层的楼梯与洞口上下对齐，一眼看出竖向关系。"],
            ["剖切模式", "并非缩放墙体，而是用世界坐标的裁剪平面切割：窗框、玻璃、门扇都会被同一刀切开。"],
            ["推测补全", "床、橱柜、卫浴、书架等手稿未绘的家具以半透明呈现，可随时关闭，只看手稿所画。"],
          ].map(([t, d]) => (
            <div key={t} className="border-t border-line pt-4">
              <div className="font-serif text-base font-semibold text-ink">{t}</div>
              <p className="mt-1.5 text-[13px]">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ModelSection;

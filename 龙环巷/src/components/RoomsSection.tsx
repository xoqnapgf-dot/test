import { motion } from "framer-motion";
import { FLOORS, ROOM_KIND_LABEL, pointInPoly, roomArea, type FloorData, type Furniture, type Room } from "@/data/house";
import { SectionHeader } from "./ui";

const KIND_NAME: Record<Furniture["kind"], string> = {
  sofa: "沙发",
  table: "桌子",
  chair: "椅子",
  desk: "办公桌",
  tv: "TV",
  rug: "地毯",
  stairs: "楼梯",
  hatch: "地窖入口",
  coffee: "茶几",
  bed: "床",
  plant: "盆栽",
  counter: "橱柜",
  fridge: "冰箱",
  toilet: "马桶",
  sink: "洗手盆",
  bathtub: "浴缸",
  shower: "淋浴",
  bookshelf: "书架",
  wardrobe: "衣柜",
};

function furnitureIn(floor: FloorData, room: Room) {
  const items = floor.furniture.filter((f) => pointInPoly(f.x, f.y, room.poly));
  const counts = new Map<string, { n: number; inferred: boolean }>();
  for (const f of items) {
    const key = KIND_NAME[f.kind];
    const cur = counts.get(key) ?? { n: 0, inferred: true };
    counts.set(key, { n: cur.n + 1, inferred: cur.inferred && !!f.inferred });
  }
  return [...counts.entries()].map(([name, v]) => ({ name, ...v }));
}

export function RoomsSection() {
  return (
    <section id="rooms" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader index="04" eyebrow="Inventory · 清单" title="房间清单 —— 每一处空间与其中之物" desc="面积由复原后的多边形计算得出（手稿无尺寸，仅作相对参考）。家具按落点归入房间，半透明标签为推测补全。" />

        <div className="mt-14 space-y-20">
          {FLOORS.map((floor) => {
            const solid = floor.rooms.filter((r) => !r.zone);
            const zones = floor.rooms.filter((r) => r.zone);
            const ordered = [...solid, ...zones];
            return (
              <div key={floor.id}>
                <div className="flex items-end justify-between border-b border-ink/80 pb-3">
                  <div className="flex items-baseline gap-4">
                    <span className="font-serif text-5xl font-black leading-none">{floor.short}</span>
                    <span className="font-serif text-xl">{floor.name}</span>
                    <span className="font-hand text-xl text-muted">{floor.sketchTitle}</span>
                  </div>
                  <div className="font-mono text-xs tracking-widest text-muted">
                    p.{floor.page} · {floor.area} m²
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {ordered.map((r, i) => {
                    const items = furnitureIn(floor, r);
                    return (
                      <motion.article
                        key={r.id}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-40px" }}
                        transition={{ duration: 0.55, delay: (i % 4) * 0.06 }}
                        className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-paper/70 p-5 transition-all hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-paper"
                      >
                        <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: r.color }} />
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-mono text-[10px] tracking-[0.25em] text-muted uppercase">{r.zone ? "Zone" : ROOM_KIND_LABEL[r.kind]}</div>
                            <h3 className="mt-1 font-serif text-lg font-semibold leading-tight">{r.name}</h3>
                            <div className="text-[11px] text-muted">{r.en}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-serif text-2xl font-semibold leading-none">{roomArea(r).toFixed(1)}</div>
                            <div className="font-mono text-[10px] text-muted">m²</div>
                          </div>
                        </div>
                        {r.sketchName && (
                          <div className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-paper-2 px-2.5 py-1">
                            <span className="text-[10px] text-muted">手稿</span>
                            <span className="font-hand text-base leading-none text-ink">{r.sketchName}</span>
                          </div>
                        )}
                        <ul className="mt-4 space-y-1 text-[12px] text-ink-2">
                          {r.features.map((f) => (
                            <li key={f} className="flex gap-2">
                              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-seal/70" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                        {items.length > 0 && (
                          <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                            {items.map((it) => (
                              <span
                                key={it.name}
                                className={
                                  it.inferred
                                    ? "rounded-md border border-dashed border-line px-2 py-0.5 text-[10px] text-muted"
                                    : "rounded-md bg-ink px-2 py-0.5 text-[10px] text-paper"
                                }
                              >
                                {it.name}
                                {it.n > 1 && <span className="ml-1 opacity-70">×{it.n}</span>}
                              </span>
                            ))}
                          </div>
                        )}
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default RoomsSection;

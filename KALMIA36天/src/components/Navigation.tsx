import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, List, X } from "lucide-react";
import { HEAVENS, REALMS, CN_NUM, heavenAnchor, type RealmId } from "../data/heavens";
import { IMAGES } from "../data/images";
import { HeavenIcon } from "./Ornaments";

const ORDER: RealmId[] = ["yujie", "sejie", "wuse", "sifan", "taiqing", "shangqing", "yuqing", "daluo"];

function jump(id: number) {
  document.getElementById(heavenAnchor(id))?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** 顶部金线进度 */
export function ProgressThread() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  return (
    <motion.div
      className="fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left"
      style={{
        scaleX,
        background: "linear-gradient(90deg,#7a2c1e,#c8973f 45%,#e8cf8e 80%,#fdf6dd)",
        boxShadow: "0 0 8px rgba(220,180,100,0.7)",
      }}
      aria-hidden
    />
  );
}

/** 桌面右侧天梯 —— 悬停名牌独立于境界明暗，恒为深色乌木牌金字，保证任何背景下皆可读 */
export function SideRail({ active, light, realmId, phase }: { active: number; light: boolean; realmId: RealmId; phase: "intro" | "gate" | "heaven" }) {
  const [hover, setHover] = useState(0); // 0 = 未悬停
  const inside = useRef(false); // 指针是否仍在天梯上
  // 指针已离开天梯后若发生滚动，解除悬停，避免名牌停在已离开的天
  useEffect(() => {
    const clear = () => { if (!inside.current) setHover((v) => (v ? 0 : v)); };
    window.addEventListener("scroll", clear, { passive: true });
    return () => window.removeEventListener("scroll", clear);
  }, []);
  const ink = light ? "#5a4a28" : "#cdbf9e";
  const shown = hover || active; // 悬停优先，否则显示当前所在之天
  const cur = shown > 0 ? HEAVENS[shown - 1] : null;
  const curRealm = cur ? REALMS[cur.realm] : REALMS[realmId];
  // 界门处无「某重天」，改挂界名牌，悬于该界首重之侧
  const gateRealm = !cur && phase === "gate" ? REALMS[realmId] : null;
  const gateTop = gateRealm
    ? (36 - HEAVENS.filter((h) => h.realm === gateRealm.id)[0].id) * 14 - 5
    : 0;

  return (
    <nav
      className="fixed right-2 top-1/2 z-40 hidden -translate-y-1/2 items-center lg:flex xl:right-5"
      aria-label="三十六重天天梯"
      onPointerEnter={() => { inside.current = true; }}
      onPointerLeave={() => { inside.current = false; setHover(0); }}
    >
      {/* 名牌：单一实例，随悬停位置平滑滑动；lg 宽度不足时只留梯点，xl 起才挂牌，避免压到正文 */}
      <div className="pointer-events-none relative mr-2 hidden h-[504px] w-[152px] xl:block">
        <AnimatePresence>
          {gateRealm && (
            <motion.div
              key="rail-gate"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8, transition: { duration: 0.12 } }}
              transition={{ duration: 0.28 }}
              className="absolute right-0 flex w-full justify-end"
              style={{ top: gateTop }}
            >
              <span
                className="flex items-center gap-2 whitespace-nowrap border py-1 pl-2.5 pr-3 font-serifcn text-[11px] tracking-widest"
                style={{
                  color: "#f2e7c9",
                  borderColor: `${gateRealm.accent}66`,
                  background: "rgba(14,11,9,0.92)",
                  boxShadow: "0 4px 18px rgba(0,0,0,0.45)",
                }}
              >
                <span className="h-3 w-[2px]" style={{ background: gateRealm.accent }} />
                <span style={{ color: gateRealm.accent }}>界门</span>
                {gateRealm.name}
              </span>
            </motion.div>
          )}
          {cur && curRealm && (
            <motion.div
              key="rail-plaque"
              layout
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8, transition: { duration: 0.12 } }}
              transition={{ type: "spring", stiffness: 420, damping: 36, mass: 0.6 }}
              className="absolute right-0 flex w-full justify-end"
              style={{ top: (36 - cur.id) * 14 - 5 }}
            >
              <span
                className="flex items-center gap-2 whitespace-nowrap border py-1 pl-2.5 pr-3 font-serifcn text-[11px] tracking-widest"
                style={{
                  color: "#f2e7c9",
                  borderColor: `${curRealm.accent}66`,
                  background: "rgba(14,11,9,0.92)",
                  boxShadow: "0 4px 18px rgba(0,0,0,0.45)",
                }}
              >
                <span className="h-3 w-[2px]" style={{ background: curRealm.accent }} />
                <span style={{ color: curRealm.accent }}>第{CN_NUM[cur.id - 1]}重</span>
                {cur.name}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 梯身 */}
      <div className="relative flex flex-col-reverse items-end">
        <span
          className="pointer-events-none absolute bottom-1 right-[7px] top-1 w-px"
          style={{ background: `linear-gradient(180deg, transparent, ${ink}${light ? "4d" : "33"} 10%, ${ink}${light ? "4d" : "33"} 90%, transparent)` }}
          aria-hidden
        />
        {HEAVENS.map((h) => {
          const on = active === h.id;
          const hot = hover === h.id;
          const passed = active >= h.id && active > 0;
          const r = REALMS[h.realm];
          return (
            <button
              key={h.id}
              onClick={() => jump(h.id)}
              onPointerEnter={() => setHover(h.id)}
              onFocus={() => setHover(h.id)}
              className="relative flex h-[14px] w-8 items-center justify-end pr-[1px] outline-none"
              aria-label={`第${CN_NUM[h.id - 1]}重 ${h.name}`}
              aria-current={on ? "true" : undefined}
            >
              <span
                className="block transition-all duration-300"
                style={{
                  width: on ? 24 : hot ? 18 : passed ? 12 : 8,
                  height: on ? 5 : 3,
                  borderRadius: 3,
                  background: on || hot ? r.accent : passed ? `${r.accent}cc` : `${ink}${light ? "80" : "55"}`,
                  boxShadow: on ? `0 0 10px ${r.accent}` : "none",
                }}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** 移动端底部状态 + 天梯抽屉（lg 以下） */
export function MobilePilot({ active, light, realmId, phase }: { active: number; light: boolean; realmId: RealmId; phase: "intro" | "gate" | "heaven" }) {
  const [open, setOpen] = useState(false);
  const h = active > 0 ? HEAVENS[active - 1] : null;
  const r = h ? REALMS[h.realm] : REALMS[realmId];
  const atGate = !h && phase === "gate";
  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden">
        <div
          className="mx-3 mb-3 flex items-center justify-between gap-3 border px-4 py-2.5 backdrop-blur-md transition-colors duration-700"
          style={{
            borderColor: light ? "rgba(120,90,30,0.35)" : "rgba(205,180,120,0.28)",
            background: light ? "rgba(250,244,228,0.88)" : "rgba(10,9,8,0.78)",
            boxShadow: "0 6px 24px rgba(0,0,0,0.35)",
          }}
        >
          <div className="min-w-0 leading-tight">
            {h ? (
              <>
                <div className="text-[10px] tracking-[0.25em] transition-colors duration-700" style={{ color: r.accent }}>
                  {r.name} · 第{CN_NUM[h.id - 1]}重
                </div>
                <div
                  className="truncate font-brush text-lg transition-colors duration-700"
                  style={{ color: light ? "#3c2f12" : "#efe3c2" }}
                >
                  {h.name}
                </div>
              </>
            ) : atGate ? (
              <>
                <div className="text-[10px] tracking-[0.25em] transition-colors duration-700" style={{ color: r.accent }}>
                  界门 · {r.span}
                </div>
                <div
                  className="truncate font-brush text-lg transition-colors duration-700"
                  style={{ color: light ? "#3c2f12" : "#efe3c2" }}
                >
                  {r.name} · {r.sub}
                </div>
              </>
            ) : (
              <div
                className="font-brush text-lg transition-colors duration-700"
                style={{ color: light ? "#3c2f12" : "#efe3c2" }}
              >
                天梯未启 · 在下界
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="回到凡间（页首）"
              className="grid h-9 w-9 place-items-center border transition-colors duration-700"
              style={{ borderColor: light ? "rgba(120,90,30,0.35)" : "rgba(205,180,120,0.3)", color: light ? "#6b5322" : "#cdbf9e" }}
            >
              <ArrowUp size={15} strokeWidth={1.8} />
            </button>
            <button
              onClick={() => setOpen(true)}
              className="flex h-9 items-center gap-1.5 border px-3 text-xs tracking-[0.2em] transition-colors duration-700"
              style={{ borderColor: light ? "rgba(120,90,30,0.4)" : "rgba(205,180,120,0.35)", color: light ? "#4a3a17" : "#e8d9ae" }}
            >
              <List size={14} strokeWidth={1.8} /> 天梯
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="三十六重天天梯"
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ y: "12%" }}
              animate={{ y: 0 }}
              exit={{ y: "12%" }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
              className="absolute inset-x-0 bottom-0 top-10 overflow-hidden border-t border-[#c8973f66] bg-[#0d0b09] paper-dark"
              style={{ backgroundImage: `url("${IMAGES.paper}")`, backgroundBlendMode: "soft-light" }}
            >
              <div className="flex items-center justify-between border-b border-[#c8973f2e] px-5 py-3.5">
                <div>
                  <div className="font-brush text-xl text-[#efe3c2]">三十六重天 · 天梯</div>
                  <div className="mt-0.5 text-[10px] tracking-[0.3em] text-[#9c8d68]">点选一重 · 即刻登临</div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="关闭天梯"
                  className="grid h-9 w-9 place-items-center border border-[#c8973f44] text-[#cdbf9e]"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="h-full overflow-y-auto px-5 pb-40 pt-4">
                {ORDER.map((rid) => {
                  const realm = REALMS[rid];
                  const list = HEAVENS.filter((x) => x.realm === rid).slice().reverse();
                  return (
                    <div key={rid} className="mb-5">
                      <div className="mb-2 flex items-baseline gap-2">
                        <span className="font-brush text-base" style={{ color: realm.accent }}>{realm.name}</span>
                        <span className="text-[10px] tracking-[0.2em] text-[#8a7c5e]">{realm.span}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {list.map((x) => {
                          const on = active === x.id;
                          return (
                            <button
                              key={x.id}
                              onClick={() => { setOpen(false); setTimeout(() => jump(x.id), 60); }}
                              className="flex items-center gap-2 border px-2.5 py-2 text-left transition-colors"
                              style={{
                                borderColor: on ? realm.accent : "rgba(160,140,95,0.22)",
                                background: on ? `${realm.accent}18` : "rgba(255,255,255,0.02)",
                              }}
                            >
                              <span className="shrink-0" style={{ color: realm.accent }}>
                                <HeavenIcon name={x.icon} size={14} />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate font-serifcn text-[13px] text-[#e8dcbc]">{x.name}</span>
                                <span className="block text-[9px] tracking-[0.2em] text-[#8a7c5e]">第{CN_NUM[x.id - 1]}重</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HEAVENS, REALMS, type RealmId } from "./data/heavens";
import { IMAGES } from "./data/images";
import Intro from "./components/Intro";
import RealmGate from "./components/RealmGate";
import HeavenCard from "./components/HeavenCard";
import Sanctums from "./components/Sanctum";
import DaLuo from "./components/DaLuo";
import StarField from "./components/StarField";
import { ProgressThread, SideRail, MobilePilot } from "./components/Navigation";

const GATE_IDS: RealmId[] = ["yujie", "sejie", "wuse", "sifan"];

export default function App() {
  const [active, setActive] = useState(0); // 0 = 未入天（卷首或界门）
  const [phase, setPhase] = useState<"intro" | "gate" | "heaven">("intro");
  const [realmId, setRealmId] = useState<RealmId>("yujie");
  const realm = REALMS[realmId];
  const light = !!realm.light;

  // 追踪视口中线所在之天 / 界门：唯一命中，不会在交界处来回跳变
  useEffect(() => {
    let els: HTMLElement[] = [];
    const collect = () => {
      els = Array.from(
        document.querySelectorAll<HTMLElement>('[id^="tian-"], [id^="gate-"]')
      );
    };
    collect();

    let raf = 0;
    const measure = () => {
      raf = 0;
      if (!els.length) collect();
      const line = window.innerHeight * 0.45; // 判定中线
      let hit: HTMLElement | null = null;
      let best = Infinity;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) {
          hit = el; // 中线落在其内，直接命中
          break;
        }
        // 未命中则取距中线最近者（首尾留白处）
        const d = r.top > line ? r.top - line : line - r.bottom;
        if (d < best) { best = d; hit = el; }
      }
      // 卷首仍在凡间
      if (window.scrollY < window.innerHeight * 0.55) {
        setActive(0);
        setPhase("intro");
        setRealmId("yujie");
        return;
      }
      if (!hit) return;
      const id = hit.id;
      if (id.startsWith("tian-")) {
        const n = parseInt(id.slice(5), 10);
        setActive(n);
        setPhase("heaven");
        setRealmId(HEAVENS[n - 1].realm);
      } else {
        const r = id.slice(5) as RealmId;
        setRealmId(r);
        setActive(0);
        setPhase("gate");
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="relative font-serifcn" style={{ color: light ? "#2c313a" : "#efe3c2" }}>
      {/* 环境底色 */}
      <div
        className="fixed inset-0 z-0 transition-colors duration-[1400ms]"
        style={{ backgroundColor: active === 0 ? "#12090a" : realm.base }}
        aria-hidden
      />
      <AnimatePresence>
        <motion.div
          key={realmId + (active === 0 ? "-intro" : "")}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4 }}
          className="fixed inset-0 z-[1]"
          style={{
            background: `radial-gradient(75% 55% at 50% 12%, ${realm.glow}, transparent 70%), radial-gradient(60% 45% at 50% 100%, ${realm.glow.replace(/[\d.]+\)$/, "0.18)")}, transparent 75%)`,
          }}
          aria-hidden
        />
      </AnimatePresence>

      <StarField accent={realm.accent} light={light} />

      {/* 宣纸纹理 */}
      <div
        className="pointer-events-none fixed inset-0 z-[4] opacity-[0.07] mix-blend-overlay"
        style={{ backgroundImage: `url("${IMAGES.paper}")`, backgroundSize: "720px" }}
        aria-hidden
      />

      <ProgressThread />
      <SideRail active={active} light={light} realmId={realmId} phase={phase} />
      <MobilePilot active={active} light={light} realmId={realmId} phase={phase} />

      <main className="relative z-[5]">
        <Intro />
        {/* 欲界 */}
        <RealmGate realm={REALMS.yujie} />
        {HEAVENS.slice(0, 6).map((h) => <HeavenCard key={h.id} heaven={h} />)}
        {/* 色界 */}
        <RealmGate realm={REALMS.sejie} />
        {HEAVENS.slice(6, 24).map((h) => <HeavenCard key={h.id} heaven={h} />)}
        {/* 无色界 */}
        <RealmGate realm={REALMS.wuse} />
        {HEAVENS.slice(24, 28).map((h) => <HeavenCard key={h.id} heaven={h} />)}
        {/* 四梵天 */}
        <RealmGate realm={REALMS.sifan} />
        {HEAVENS.slice(28, 32).map((h) => <HeavenCard key={h.id} heaven={h} />)}
        {/* 三清境 */}
        <Sanctums />
        {/* 大罗天 */}
        <DaLuo />
      </main>
    </div>
  );
}

export { GATE_IDS };
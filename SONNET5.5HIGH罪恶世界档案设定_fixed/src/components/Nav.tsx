import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useCtx } from "../ctx";
import { downloadDocx } from "../assets";
import Doodle from "./Doodle";

export const NAV_ITEMS: [string, string][] = [
  ["overview", "总览"],
  ["world", "世界"],
  ["cast", "人物"],
  ["board", "关系"],
  ["house", "107号"],
  ["volume", "第一卷"],
  ["timeline", "时间线"],
  ["series", "续写"],
  ["ref", "速查"],
];

export default function Nav() {
  const { spoiler, setSpoiler } = useCtx();
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState("");
  const [menu, setMenu] = useState(false);
  const { scrollYProgress } = useScroll();
  const prog = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = NAV_ITEMS.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (ents) => {
        ents.forEach((en) => {
          if (en.isIntersecting) setActive(en.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[60] transition-all duration-500 ${
          solid ? "bg-night/80 shadow-[0_10px_30px_-12px_rgba(0,0,0,.9)] backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-4 px-4 md:h-16 md:px-8">
          <a href="#top" className="group flex items-center gap-2.5" onClick={() => setMenu(false)}>
            <Doodle name="duck" animate={false} className="h-7 w-7 text-duck transition-transform duration-500 group-hover:-rotate-12" stroke={2.6} />
            <span className="text-[17px] font-black tracking-[0.22em] text-paper">罪恶世界</span>
            <span className="typed hidden text-[10px] uppercase tracking-[0.3em] text-fog/60 sm:inline">/ series bible</span>
          </a>

          <nav className="ml-auto hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className={`relative px-3 py-2 text-[13px] tracking-[0.18em] transition-colors ${
                  active === id ? "text-paper" : "text-fog/70 hover:text-paper"
                }`}
              >
                {label}
                {active === id && <motion.span layoutId="navdot" className="absolute inset-x-3 -bottom-0.5 h-[2px] bg-blood" />}
              </a>
            ))}
          </nav>

          <button
            onClick={() => setSpoiler(!spoiler)}
            className="ml-auto flex items-center gap-2 text-[12px] tracking-[0.12em] text-fog/80 transition-colors hover:text-paper lg:ml-3"
            aria-pressed={spoiler}
            title="打开后,真相类内容会被涂黑,点一下才显示"
          >
            <span className={`relative h-[18px] w-8 rounded-full border transition-colors ${spoiler ? "border-blood bg-blood/70" : "border-fog/40 bg-white/5"}`}>
              <span className={`absolute top-[2px] h-3 w-3 rounded-full bg-paper transition-all ${spoiler ? "left-[17px]" : "left-[2px]"}`} />
            </span>
            <span className="hidden sm:inline">剧透遮蔽</span>
          </button>

          <button
            onClick={downloadDocx}
            className="hidden items-center gap-2 rounded-sm border border-amber/50 bg-amber/10 px-3.5 py-1.5 text-[12px] font-bold tracking-[0.16em] text-amber transition-all hover:bg-amber hover:text-night md:flex"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12M7 11l5 5 5-5M5 20h14" />
            </svg>
            DOCX
          </button>

          <button className="grid h-9 w-9 place-items-center lg:hidden" onClick={() => setMenu(!menu)} aria-label="菜单">
            <span className="relative block h-3.5 w-5">
              <span className={`absolute left-0 top-0 h-[2px] w-5 bg-paper transition-all ${menu ? "top-[6px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[6px] h-[2px] w-5 bg-paper transition-opacity ${menu ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 top-3 h-[2px] w-5 bg-paper transition-all ${menu ? "top-[6px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
        <motion.div className="h-[2px] origin-left bg-gradient-to-r from-blood via-amber to-blood" style={{ scaleX: prog }} />
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            className="fixed inset-0 z-[55] flex flex-col justify-center bg-night/96 px-8 backdrop-blur-xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ul className="space-y-1">
              {NAV_ITEMS.map(([id, label], i) => (
                <motion.li key={id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.045 }}>
                  <a href={`#${id}`} onClick={() => setMenu(false)} className="flex items-baseline gap-4 py-2.5">
                    <span className="typed text-xs text-amber/70">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-3xl font-black tracking-[0.12em] text-paper">{label}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <button
              onClick={() => {
                downloadDocx();
                setMenu(false);
              }}
              className="mt-8 w-full rounded-sm border border-amber/60 bg-amber/10 py-3 text-sm font-bold tracking-[0.2em] text-amber"
            >
              下载 DOCX 档案
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

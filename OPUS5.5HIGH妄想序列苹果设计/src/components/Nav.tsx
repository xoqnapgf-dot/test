import { useEffect, useRef, useState } from "react";
import { Glass, Spring, useFrame, type GlassHandle } from "../glass/Glass";
import { engine, type Quality } from "../glass/engine";
import { SECTIONS } from "../content";

export function Nav() {
  const [active, setActive] = useState(0);
  const [cc, setCc] = useState(false);
  const [menu, setMenu] = useState(false);
  const [light, setLight] = useState(false);
  const lightRef = useRef(false);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pill = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const px = useRef(new Spring(0, 260, 26));
  const pw = useRef(new Spring(60, 260, 26));
  const activeRef = useRef(0);

  useFrame((f) => {
    const a = Math.min(SECTIONS.length - 1, Math.max(0, Math.round(f.scene)));
    if (a !== activeRef.current) {
      activeRef.current = a;
      setActive(a);
    }
    const el = itemRefs.current[a];
    const p = pill.current;
    if (el && p) {
      px.current.target = el.offsetLeft;
      pw.current.target = el.offsetWidth;
      const x = px.current.step(f.dt);
      const w = pw.current.step(f.dt);
      const st = Math.min(18, Math.abs(px.current.v) * 0.02);
      p.style.transform = `translate3d(${x - st / 2}px, 0, 0)`;
      p.style.width = `${w + st}px`;
    }
    const l = Math.abs(f.scene - 4) < 0.45;
    if (l !== lightRef.current) {
      lightRef.current = l;
      setLight(l);
    }
    if (progress.current) {
      const t = f.scrollMax > 0 ? f.scroll / f.scrollMax : 0;
      progress.current.style.transform = `scaleX(${t})`;
    }
  });

  // 菜单打开时：Escape 关闭；拉宽到桌面自动收起
  useEffect(() => {
    if (!menu) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    const r = () => window.innerWidth >= 1024 && setMenu(false);
    window.addEventListener("keydown", k);
    window.addEventListener("resize", r);
    return () => {
      window.removeEventListener("keydown", k);
      window.removeEventListener("resize", r);
    };
  }, [menu]);

  const go = (i: number) => {
    setMenu(false);
    engine.scrollTo(`#${SECTIONS[i].id}`);
  };

  return (
    <>
      {/* 阅读进度（Hud 隐藏的中小屏上提供方位感） */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] min-[1700px]:hidden" aria-hidden>
        <div id="read-progress" ref={progress} className="h-full w-full" />
      </div>
      <nav className={`fixed left-1/2 safe-top z-40 -translate-x-1/2 flex items-center gap-2.5 transition-[filter] duration-700 ${light ? "nav-light" : ""}`} aria-label="主导航">
        <Glass className="flex h-12 items-center rounded-full pl-2 pr-2 glass-glow" glass={{ radius: 999, bezel: 16, refraction: 24, frost: 3, merge: 16, order: 50, light }}>
          <button onClick={() => go(0)} className="flex h-9 items-center gap-2 rounded-full pl-2 pr-3 text-[13px] font-semibold tracking-wide whitespace-nowrap" aria-label="回到原点">
            <Logo />
            <span className="t-serif text-[14px]">妄想序列</span>
          </button>
          <div className="mx-1 hidden h-5 w-px bg-white/15 lg:block" />
          <div className="relative hidden h-8 items-center lg:flex">
            <div ref={pill} className="pointer-events-none absolute left-0 top-0 h-8 rounded-full bg-white/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,.25)]" style={{ width: 60 }} />
            {SECTIONS.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                onClick={() => go(i)}
                className={`relative z-10 h-8 whitespace-nowrap rounded-full px-3.5 text-[13.5px] transition-colors duration-500 md:px-5 ${active === i ? "text-white" : "text-white/70 hover:text-white/85"}`}
              >
                {s.name}
              </button>
            ))}
          </div>
          <button
            onClick={() => setMenu((m) => !m)}
            className="flex h-10 items-center gap-2 rounded-full px-3.5 text-[13.5px] text-white/85 lg:hidden whitespace-nowrap"
            aria-label="章节菜单"
            aria-expanded={menu}
            aria-haspopup="menu"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#9fa8ff] shadow-[0_0_10px_#9fa8ff]" />
            {SECTIONS[active].name}
            <svg width="10" height="10" viewBox="0 0 10 10" className={`transition-transform duration-500 ${menu ? "rotate-180" : ""}`}>
              <path d="M1 3l4 4 4-4" stroke="currentColor" fill="none" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </Glass>
        <Glass
          as="button"
          interactive
          aria-label="控制中心"
          onClick={() => setCc((c) => !c)}
          className="flex h-12 w-12 items-center justify-center rounded-full glass-glow"
          glass={{ radius: 999, bezel: 18, refraction: 26, frost: 3, merge: 16, order: 51, light }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className={`transition-transform duration-700 ${cc ? "rotate-90" : ""}`}>
            <circle cx="5" cy="5" r="2.2" stroke="white" strokeWidth="1.4" />
            <circle cx="13" cy="13" r="2.2" stroke="white" strokeWidth="1.4" />
            <path d="M9 5h7M2 13h7" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </Glass>
      </nav>
      {/* 点击空白处关闭浮层 */}
      {(cc || menu) && (
        <div
          className="fixed inset-0 z-30"
          aria-hidden
          onClick={() => {
            setCc(false);
            setMenu(false);
          }}
        />
      )}
      <ControlCenter open={cc} onClose={() => setCc(false)} />
      <MobileMenu open={menu} active={active} go={go} />
    </>
  );
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
      <defs>
        <linearGradient id="lg-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c9c2ff" />
          <stop offset=".5" stopColor="#7fd8ff" />
          <stop offset="1" stopColor="#ffb3d9" />
        </linearGradient>
      </defs>
      <circle cx="11" cy="11" r="9.5" fill="none" stroke="url(#lg-logo)" strokeWidth="1.3" />
      <circle cx="11" cy="11" r="5.5" fill="none" stroke="url(#lg-logo)" strokeWidth="1" opacity=".7" />
      <circle cx="11" cy="11" r="1.8" fill="#fff" />
    </svg>
  );
}

function useMaterialize(open: boolean) {
  const g = useRef<GlassHandle>(null);
  const s = useRef(new Spring(0, 200, 24));
  const [mounted, setMounted] = useState(open);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    s.current.target = open ? 1 : 0;
    if (open) setMounted(true);
  }, [open]);
  useFrame((f) => {
    if (!mounted) return;
    const v = s.current.step(f.dt);
    const c = Math.max(0, Math.min(1, v));
    g.current?.set({ opacity: c });
    if (box.current) {
      box.current.style.transform = `translateX(${Math.min(0, (1 - v) * -20)}px) scale(${0.6 + 0.4 * v})`;
      box.current.style.opacity = String(Math.max(0, Math.min(1, (v - 0.35) / 0.65)));
    }
    if (!open && v < 0.01) setMounted(false);
  });
  return { g, box, mounted };
}

function ControlCenter({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { g, box, mounted } = useMaterialize(open);
  const [q, setQ] = useState<Quality>(engine.settings.quality);
  const [refr, setRefr] = useState(engine.settings.refraction);
  const [irid, setIrid] = useState(engine.settings.irid > 0);
  const [follow, setFollow] = useState(engine.settings.followLight);
  const [calm, setCalm] = useState(engine.settings.motion < 1);
  useEffect(() => {
    const h = (e: Event) => setQ((e as CustomEvent).detail);
    window.addEventListener("glass-quality", h);
    return () => window.removeEventListener("glass-quality", h);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!mounted) return null;
  
  const btn = document.querySelector<HTMLElement>('[aria-label="控制中心"]');
  const br = btn?.getBoundingClientRect();
  const right = br ? Math.max(16, window.innerWidth - br.right) : 16;
  
  return (
    <div className="fixed z-40 w-[300px] max-w-[calc(100vw-32px)]" style={{ right, top: "calc(max(16px, env(safe-area-inset-top)) + 60px)" }}>
      <div>
        <Glass ref={g} className="rounded-[30px] p-5 glass-glow" glass={{ radius: 30, bezel: 22, refraction: 34, frost: 3.6, merge: 16, order: 52, opacity: 0, tint: [0.04, 0.045, 0.09, 0.55] }}>
          <div aria-hidden className="pointer-events-none absolute -inset-[17px] -z-10 rounded-[27px] bg-[rgba(10,10,24,0.74)] backdrop-blur-2xl" />
          <div ref={box} className="relative origin-top-right">
            <div className="flex items-center justify-between">
              <span className="t-kicker !tracking-[0.25em]">控制中心</span>
              <span className="t-mono text-[10px] text-white/40">GLASS · 26</span>
            </div>
            <div className="mt-5">
              <div className="flex justify-between text-[13px] text-white/80">
                <span>折射强度</span>
                <span className="t-mono text-white/50">{refr.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={0.01}
                value={refr}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setRefr(v);
                  engine.settings.refraction = v;
                }}
                className="cc-range mt-3 w-full"
                aria-label="折射强度"
              />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Toggle label="虹彩色散" on={irid} set={(v) => { setIrid(v); engine.settings.irid = v ? 1 : 0; }} />
              <Toggle label="光源跟随" on={follow} set={(v) => { setFollow(v); engine.settings.followLight = v; }} />
              <Toggle label="减弱动效" on={calm} set={(v) => { setCalm(v); engine.settings.motion = v ? 0.25 : 1; }} />
              <div className="rounded-2xl bg-white/[0.07] p-3">
                <div className="text-[12px] text-white/60">渲染</div>
                <div className="mt-2 text-[13px]">{engine.supported ? "WebGL2" : "降级模式"}</div>
              </div>
            </div>
            <div className="mt-5 text-[13px] text-white/80">画质</div>
            <div className="mt-2 grid grid-cols-3 rounded-full bg-white/[0.07] p-1">
              {(["high", "medium", "low"] as Quality[]).map((k) => (
                <button
                  key={k}
                  onClick={() => {
                    setQ(k);
                    engine.setQuality(k);
                  }}
                  className={`h-8 rounded-full text-[12px] transition-all duration-500 ${q === k ? "bg-white text-black shadow" : "text-white/70"}`}
                >
                  {{ high: "高", medium: "中", low: "低" }[k]}
                </button>
              ))}
            </div>
          </div>
        </Glass>
      </div>
    </div>
  );
}

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button onClick={() => set(!on)} className={`rounded-2xl p-3 text-left transition-colors duration-500 ${on ? "bg-white/[0.86] text-black" : "bg-white/[0.07] text-white"}`} aria-pressed={on}>
      <div className={`relative h-5 w-9 rounded-full transition-colors duration-500 ${on ? "bg-[#5b6cff]" : "bg-white/20"}`}>
        <span className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-500" style={{ left: on ? 18 : 2, transitionTimingFunction: "var(--spring)" }} />
      </div>
      <div className="mt-2 text-[12px] font-medium">{label}</div>
    </button>
  );
}

function MobileMenu({ open, active, go }: { open: boolean; active: number; go: (i: number) => void }) {
  const { g, box, mounted } = useMaterialize(open);
  if (!mounted) return null;
  return (
    <div
      className="fixed left-1/2 z-40 w-[min(340px,calc(100vw-32px))] -translate-x-1/2 lg:hidden"
      style={{ top: "calc(max(16px, env(safe-area-inset-top)) + 60px)" }}
      role="menu"
      aria-label="章节"
    >
      <Glass ref={g} className="rounded-[28px] p-2" glass={{ radius: 28, bezel: 20, refraction: 30, frost: 3.6, merge: 16, order: 52, opacity: 0, tint: [0.04, 0.045, 0.09, 0.55] }}>
        <div aria-hidden className="pointer-events-none absolute -inset-[5px] -z-10 rounded-[25px] bg-[rgba(10,10,24,0.74)] backdrop-blur-2xl" />
        <div ref={box} className="relative origin-top grid grid-cols-2 gap-1">
          {SECTIONS.map((s, i) => (
            <button
              key={s.id}
              role="menuitem"
              onClick={() => go(i)}
              aria-current={i === active ? "true" : undefined}
              className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-left transition-colors ${i === active ? "bg-white/15" : "hover:bg-white/10 active:bg-white/10"}`}
            >
              <span className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full transition-all ${i === active ? "bg-[#9fa8ff] shadow-[0_0_8px_#9fa8ff]" : "bg-white/15"}`} />
                <span className="t-serif text-[16px]">{s.name}</span>
              </span>
              <span className="t-mono text-[9px] text-white/40">{s.en}</span>
            </button>
          ))}
        </div>
      </Glass>
    </div>
  );
}

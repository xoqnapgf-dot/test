import { useEffect, useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { IMG, downloadDocx } from "../assets";
import { OVERVIEW } from "../data/world";
import { HAND } from "../data/hand";
import { Typed, reduced } from "./ui";

/* 雨 + 灯下的尘埃(Canvas 2D,不可见时暂停) */
function Rain() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let w = 0,
      h = 0,
      raf = 0,
      visible = true;
    type Drop = { x: number; y: number; l: number; v: number; a: number };
    type Mote = { x: number; y: number; r: number; ph: number; s: number };
    const drops: Drop[] = [];
    const motes: Mote[] = [];
    const mk = (): Drop => ({ x: Math.random() * (w + 260) - 130, y: Math.random() * h, l: 12 + Math.random() * 26, v: 11 + Math.random() * 12, a: 0.07 + Math.random() * 0.2 });
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops.length = 0;
      const n = Math.min(220, Math.floor((w * h) / 9500));
      for (let i = 0; i < n; i++) drops.push(mk());
      motes.length = 0;
      for (let i = 0; i < 34; i++) motes.push({ x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.8, ph: Math.random() * 6.28, s: 0.15 + Math.random() * 0.35 });
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      for (const d of drops) {
        ctx.strokeStyle = `rgba(190,215,238,${d.a})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.l * 0.2, d.y + d.l);
        ctx.stroke();
        d.y += d.v;
        d.x -= d.v * 0.2;
        if (d.y > h) {
          d.y = -d.l;
          d.x = Math.random() * (w + 260) - 130;
        }
      }
      for (const m of motes) {
        const gx = m.x + Math.sin(t / 2400 * m.s + m.ph) * 22;
        const gy = ((m.y - t * 0.006 * m.s * 4) % h + h) % h;
        const a = 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t / 900 + m.ph));
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, m.r * 4);
        g.addColorStop(0, `rgba(246,200,120,${a})`);
        g.addColorStop(1, "rgba(246,200,120,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, m.r * 4, 0, 6.283);
        ctx.fill();
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver((es) => (visible = es[0].isIntersecting));
    io.observe(cv);
    if (reduced()) frame(0), cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

/* 前景香樟叶(虚化,视差最快,制造景深) */
function Leaves({ className }: { className?: string }) {
  const leaf = "M0 0 C 18 -34 66 -34 92 0 C 66 34 18 34 0 0Z";
  const items = [
    { x: 8, y: 6, s: 1.5, r: 28, o: 0.95 },
    { x: 24, y: -2, s: 1.15, r: 62, o: 0.9 },
    { x: 40, y: 12, s: 1.7, r: 14, o: 0.96 },
    { x: 62, y: 0, s: 1.25, r: 84, o: 0.9 },
    { x: 78, y: 14, s: 1.9, r: 38, o: 0.97 },
    { x: 92, y: 2, s: 1.4, r: 108, o: 0.92 },
  ];
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="xMaxYMin slice" className={className} aria-hidden>
      <defs>
        <filter id="leafblur"><feGaussianBlur stdDeviation="0.5" /></filter>
        <linearGradient id="leafg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b1812" />
          <stop offset="1" stopColor="#14281c" />
        </linearGradient>
      </defs>
      <g filter="url(#leafblur)">
        {items.map((l, i) => (
          <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.s * 0.09})`} opacity={l.o}>
            <path d={leaf} fill="url(#leafg)" />
            <path d="M0 0 H88" stroke="#1f3a2a" strokeWidth="1.4" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const sBg = useTransform(scrollYProgress, [0, 1], [1.06, 1.2]);
  const yFg = useTransform(scrollYProgress, [0, 1], ["0%", "-38%"]);
  const yTx = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const oTx = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 18 });
  const sy = useSpring(my, { stiffness: 50, damping: 18 });
  const bgX = useTransform(sx, (v) => v * -26);
  const bgY = useTransform(sy, (v) => v * -14);
  const fgX = useTransform(sx, (v) => v * 54);

  const title = ["罪", "恶", "世", "界"];

  return (
    <section
      id="top"
      ref={ref}
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-night md:items-center"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      {/* L0 照片 */}
      <motion.div className="absolute inset-[-4%] -z-10" style={{ y: yBg, scale: sBg, x: bgX }}>
        <motion.img src={IMG.hero} alt="" className="h-full w-full object-cover object-[62%_50%]" style={{ y: bgY }} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 2.2, ease: "easeOut" }} />
      </motion.div>
      {/* 调色 */}
      <div className="absolute inset-0 -z-[9] bg-gradient-to-r from-night via-night/70 to-night/5 md:via-night/55" />
      <div className="absolute inset-0 -z-[9] bg-gradient-to-t from-night via-transparent to-night/70" />
      <div className="absolute inset-0 -z-[9] mix-blend-multiply" style={{ background: "radial-gradient(70% 70% at 70% 45%, transparent 40%, rgba(2,6,12,.75))" }} />
      {/* 雾 */}
      <div className="pointer-events-none absolute -bottom-10 -left-[10%] -z-[8] h-[60%] w-[120%] opacity-60 blur-3xl" style={{ background: "radial-gradient(40% 55% at 30% 60%, rgba(120,150,170,.35), transparent 70%), radial-gradient(35% 50% at 75% 70%, rgba(150,170,180,.28), transparent 70%)", animation: "drift 26s ease-in-out infinite" }} />
      <div className="absolute inset-0 -z-[7]"><Rain /></div>
      {/* 灯光呼吸 */}
      <div className="flicker pointer-events-none absolute right-[16%] top-[44%] -z-[6] h-56 w-56 rounded-full blur-3xl" style={{ background: "radial-gradient(circle, rgba(255,184,92,.34), transparent 68%)" }} />
      {/* 前景香樟叶 */}
      <motion.div className="pointer-events-none absolute -right-[4%] -top-[2%] z-[5] h-[46%] w-[70%] opacity-90 md:w-[50%]" style={{ y: yFg, x: fgX }}>
        <Leaves className="h-full w-full" />
      </motion.div>

      {/* 内容 */}
      <motion.div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 pb-28 pt-28 md:px-8 md:pb-24" style={{ y: yTx, opacity: oTx }}>
        <div className="typed mb-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.32em] text-amber/90 md:text-xs">
          <span className="h-px w-10 bg-amber/70" />
          <Typed text="渡州 · 城南老城区 · 龙环巷" speed={70} delay={400} className="normal-case tracking-[0.4em]" />
        </div>

        <h1 className="relative flex font-black leading-[0.95] text-paper" aria-label="罪恶世界">
          {title.map((ch, i) => (
            <motion.span
              key={ch}
              className="block text-[clamp(72px,17vw,208px)] tracking-[0.04em]"
              style={{ textShadow: "0 0 40px rgba(230,169,87,.18), 0 6px 30px rgba(0,0,0,.7)" }}
              initial={{ opacity: 0, y: 50, filter: "blur(16px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 1.1, delay: 0.5 + i * 0.16, ease: [0.2, 0.7, 0.2, 1] }}
            >
              {ch}
            </motion.span>
          ))}
        </h1>

        <motion.div className="mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-1" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.4, duration: 0.9 }}>
          <span className="text-[22px] font-bold tracking-[0.3em] text-blood md:text-[34px]" style={{ filter: "brightness(1.45)" }}>
            {OVERVIEW.subtitle}
          </span>
          <span className="typed text-xs tracking-[0.3em] text-fog/70">{OVERVIEW.volume}</span>
        </motion.div>

        <motion.div className="relative mt-7 max-w-[560px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9, duration: 1 }}>
          <div className="border-l-2 border-blood/80 pl-4 text-[19px] leading-relaxed tracking-[0.12em] text-paper/95 md:text-[24px]">
            <Typed text={OVERVIEW.quote} delay={2000} speed={90} />
          </div>
          <div className="hand mt-3 -rotate-2 pl-5 text-[22px] text-amber/90">{HAND.hero}</div>
        </motion.div>

        <motion.div className="mt-9 flex flex-wrap items-center gap-3" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.3, duration: 0.8 }}>
          <a href="#overview" className="group relative overflow-hidden rounded-sm bg-blood px-7 py-3 text-sm font-bold tracking-[0.3em] text-paper shadow-[0_10px_30px_-8px_rgba(176,42,33,.8)] transition-transform hover:-translate-y-0.5">
            <span className="relative z-10">翻开档案</span>
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          </a>
          <button onClick={downloadDocx} className="rounded-sm border border-paper/40 bg-night/40 px-6 py-3 text-sm font-bold tracking-[0.24em] text-paper backdrop-blur transition-colors hover:border-amber hover:text-amber">
            下载 DOCX
          </button>
        </motion.div>
      </motion.div>

      {/* 黄铜门牌 */}
      <motion.a
        href="#house"
        className="brass absolute bottom-6 right-4 z-10 hidden w-[132px] px-3 pb-3 pt-2 text-center sm:block md:bottom-12 md:right-12 md:w-[240px] md:px-5 md:pb-4 md:pt-3"
        initial={{ opacity: 0, y: 30, rotate: 4 }}
        animate={{ opacity: 1, y: 0, rotate: -1.5 }}
        transition={{ delay: 2.6, duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }}
        whileHover={{ rotate: 0, scale: 1.04 }}
        aria-label="龙环巷107号"
      >
        <span className="screw left-1.5 top-1.5" />
        <span className="screw right-1.5 top-1.5" />
        <span className="screw bottom-1.5 left-1.5" />
        <span className="screw bottom-1.5 right-1.5" />
        <div className="text-[11px] font-black tracking-[0.42em] md:text-[13px]">龙环巷</div>
        <div className="mt-0.5 whitespace-nowrap text-[22px] font-black tracking-[0.12em] md:text-[34px]">一〇七号</div>
      </motion.a>

      <div className="bob absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
        <span className="typed text-[10px] uppercase tracking-[0.4em] text-fog/60">scroll</span>
        <span className="h-9 w-px bg-gradient-to-b from-fog/70 to-transparent" />
      </div>
    </section>
  );
}

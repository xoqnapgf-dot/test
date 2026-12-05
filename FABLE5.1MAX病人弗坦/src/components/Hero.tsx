import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

const NAV = [
  { id: "verdict", label: "结论" },
  { id: "dossier", label: "档案" },
  { id: "dimensions", label: "七维" },
  { id: "vectors", label: "交手推演" },
  { id: "lab", label: "情景实验室" },
  { id: "strict", label: "严格 vs 细读" },
  { id: "caveats", label: "争议" },
  { id: "sources", label: "来源" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", scrolled ? "border-b border-line/80 bg-paper/85 backdrop-blur-md" : "bg-transparent")}>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2 text-sm font-bold tracking-wider text-ink">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-ink/60 text-[11px]">⊙</span>
          <span>衡天 · 跨作品推演</span>
        </a>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="rounded-full px-3 py-1.5 text-[13px] text-ink-2 transition hover:bg-paper-3 hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>
        <button aria-label="菜单" onClick={() => setOpen((v) => !v)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/60 md:hidden">
          <span className="relative block h-3 w-4">
            <span className={cn("absolute left-0 top-0 h-px w-4 bg-ink transition", open && "top-1.5 rotate-45")} />
            <span className={cn("absolute left-0 top-1.5 h-px w-4 bg-ink transition", open && "opacity-0")} />
            <span className={cn("absolute left-0 top-3 h-px w-4 bg-ink transition", open && "top-1.5 -rotate-45")} />
          </span>
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-paper/95 px-5 py-3 backdrop-blur-md md:hidden">
          <div className="grid grid-cols-2 gap-1">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-ink-2 hover:bg-paper-3">
                {n.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------- 粒子画布：左灰烬，右气泡 ---------- */
function Particles({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true;
    type P = { x: number; y: number; r: number; vx: number; vy: number; a: number; kind: 0 | 1; ph: number };
    let ps: P[] = [];
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const n = Math.max(30, Math.min(90, Math.floor(w / 14)));
      ps = Array.from({ length: n }, (_, i) => spawn(i % 2 === 0 ? 0 : 1, true));
    };
    const spawn = (kind: 0 | 1, anywhere = false): P => {
      const left = kind === 0;
      const x = left ? Math.random() * w * 0.55 : w * 0.45 + Math.random() * w * 0.55;
      return {
        x,
        y: anywhere ? Math.random() * h : h + 10,
        r: left ? 0.8 + Math.random() * 1.6 : 1.2 + Math.random() * 3,
        vx: left ? -0.12 - Math.random() * 0.25 : (Math.random() - 0.5) * 0.15,
        vy: left ? -0.25 - Math.random() * 0.4 : -0.3 - Math.random() * 0.5,
        a: 0.25 + Math.random() * 0.45,
        kind,
        ph: Math.random() * Math.PI * 2,
      };
    };
    const draw = (t: number) => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.x += p.vx + Math.sin(t / 1400 + p.ph) * 0.12;
        p.y += p.vy;
        if (p.y < -12 || p.x < -12 || p.x > w + 12) ps[i] = spawn(p.kind);
        ctx.beginPath();
        if (p.kind === 0) {
          ctx.fillStyle = `rgba(165,114,43,${p.a})`;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = `rgba(45,107,122,${p.a * 0.8})`;
          ctx.lineWidth = 0.8;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = `rgba(94,154,168,${p.a * 0.18})`;
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    if (reduce) {
      draw(0);
      running = false;
    } else {
      raf = requestAnimationFrame(draw);
    }
    const io = new IntersectionObserver(([e]) => {
      if (reduce) return;
      if (e.isIntersecting && !running) {
        running = true;
        raf = requestAnimationFrame(draw);
      } else if (!e.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(canvas);
    window.addEventListener("resize", resize);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

export function Hero() {
  return (
    <div id="top" className="relative overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(./images/hero-bg.jpg)" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-paper/40 via-paper/10 to-paper" />
      <Particles className="absolute inset-0 h-full w-full" />

      <div className="relative mx-auto flex min-h-[92svh] max-w-6xl flex-col justify-center px-5 pb-16 pt-28 sm:px-8 sm:pt-32">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          {/* 左：铜棺之主 */}
          <figure className="reveal is-visible order-2 mx-auto w-full max-w-[420px] lg:order-1 lg:justify-self-end">
            <div className="drift relative overflow-hidden rounded-[22px] border border-[#e3d2ad] bg-white/50 p-2 shadow-[var(--shadow-card)]">
              <img src="./images/tongguan.jpg" alt="三世铜棺之主：月下小院里面色苍白的病人，大道树下煮茶，远处九龙拉棺" className="aspect-[3/2] w-full rounded-[16px] object-cover" loading="eager" />
              <figcaption className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/85 px-3 py-1 text-xs font-bold tracking-widest text-bronze backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-bronze" /> 遮天三部曲
              </figcaption>
            </div>
          </figure>

          {/* 中：标题 */}
          <div className="order-1 text-center lg:order-2 lg:w-[400px]">
            <p className="text-xs tracking-[0.4em] text-ink-3">衡天⊙跨作品推演 · 细读版</p>
            <h1 className="mt-4 text-[40px] font-bold leading-[1.15] tracking-tight text-ink sm:text-5xl">
              <span className="block">三世铜棺之主</span>
              <span className="my-1 flex items-center justify-center gap-3" aria-hidden>
                <span className="h-px w-10 bg-ink/25" />
                <span className="text-2xl font-normal leading-none text-ink-3 sm:text-3xl">×</span>
                <span className="h-px w-10 bg-ink/25" />
              </span>
              <span className="block">弗坦</span>
            </h1>
            <p className="mt-5 text-[15px] leading-7 text-ink-2">
              《圣墟：番外》里自焚入棺的「病人」，
              <br />
              对上《诡秘地海》里从未醒来的 003。
              <br />
              谁更强、交手谁会赢、什么情况下会是什么结果。
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[13px]">
              <span className="rounded-full border border-[#e3d2ad] bg-bronze-soft px-3 py-1 font-bold text-bronze">⊙宇◆〔实〕</span>
              <span className="text-ink-3">vs</span>
              <span className="rounded-full border border-[#bfd6db] bg-sea-soft px-3 py-1 font-bold text-sea">⊙宇△（元·多）〔下〕</span>
            </div>
            <div className="mt-7 flex justify-center">
              <span className="seal text-sm">病人胜 · 弗坦不死但沉寂</span>
            </div>
            <a href="#verdict" className="mt-9 inline-flex items-center gap-2 text-sm text-ink-2 transition hover:text-ink">
              先看结论 <span aria-hidden>↓</span>
            </a>
          </div>

          {/* 右：弗坦 */}
          <figure className="reveal is-visible order-3 mx-auto w-full max-w-[420px] lg:justify-self-start">
            <div className="breathe relative overflow-hidden rounded-[22px] border border-[#bfd6db] bg-white/50 p-2 shadow-[var(--shadow-card)]">
              <img src="./images/futan.jpg" alt="弗坦：像塔又像山的黑色物质沉睡在苍白深渊中，旁边一艘蒸汽船小如玩具" className="aspect-[3/2] w-full rounded-[16px] object-cover object-[50%_35%]" loading="eager" />
              <figcaption className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white/85 px-3 py-1 text-xs font-bold tracking-widest text-sea backdrop-blur">
                诡秘地海 <span className="h-1.5 w-1.5 rounded-full bg-sea" />
              </figcaption>
            </div>
          </figure>
        </div>
      </div>
    </div>
  );
}

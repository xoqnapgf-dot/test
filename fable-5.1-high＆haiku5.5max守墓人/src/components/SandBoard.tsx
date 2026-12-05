import { useEffect, useRef, useState } from "react";

/**
 * 可交互的沙画板：按住并移动指针，往木板上「倒沙」。
 *  - 五种矿物色（绿青 / 群青 / 朱 / 黄土 / 岩柱白）
 *  - 番手滑块：越细的番手，沙粒越小、颜色越白（真实的岩绘具物理）
 *  - 「吹散」：整幅画化作尘埃向下坍落
 */

const PIGMENTS = [
  { name: "绿青", jp: "孔雀石", rgb: [63, 122, 108] as const },
  { name: "群青", jp: "蓝铜矿", rgb: [58, 78, 140] as const },
  { name: "朱", jp: "辰砂", rgb: [196, 76, 54] as const },
  { name: "黄土", jp: "来待石", rgb: [196, 150, 84] as const },
  { name: "岩柱白", jp: "日御碕", rgb: [225, 216, 200] as const },
];

export default function SandBoard() {
  const boardRef = useRef<HTMLCanvasElement | null>(null);
  const fxRef = useRef<HTMLCanvasElement | null>(null);
  const [pig, setPig] = useState(2);
  const [grade, setGrade] = useState(7); // 5 ～ 13 番 + 白(14)
  const [blown, setBlown] = useState(false);
  const stateRef = useRef({ pig, grade, down: false, lastX: 0, lastY: 0 });
  stateRef.current.pig = pig;
  stateRef.current.grade = grade;
  const dustRef = useRef<{ x: number; y: number; vx: number; vy: number; c: string; r: number }[]>([]);

  useEffect(() => {
    const board = boardRef.current, fx = fxRef.current;
    if (!board || !fx) return;
    const bctx = board.getContext("2d", { willReadFrequently: true })!;
    const fctx = fx.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const setup = () => {
      const w = board.clientWidth, h = board.clientHeight;
      const img = bctx.getImageData(0, 0, board.width || 1, board.height || 1);
      board.width = w * dpr; board.height = h * dpr; fx.width = w * dpr; fx.height = h * dpr;
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (img.width > 1) bctx.putImageData(img, 0, 0);
    };
    setup();
    window.addEventListener("resize", setup);

    const pour = (x: number, y: number) => {
      const { pig, grade } = stateRef.current;
      const p = PIGMENTS[pig];
      const fine = (grade - 5) / 9; // 0 粗 → 1 白
      const n = 10 + Math.round(fine * 30);
      const spread = 14 + fine * 6;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.sqrt(Math.random()) * spread;
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        const r = 1.9 - fine * 1.5 + Math.random() * 0.6;
        const wh = fine * 0.75;
        const jitter = (Math.random() - 0.5) * 30;
        const cr = Math.round(p.rgb[0] + (240 - p.rgb[0]) * wh + jitter);
        const cg = Math.round(p.rgb[1] + (236 - p.rgb[1]) * wh + jitter);
        const cb = Math.round(p.rgb[2] + (226 - p.rgb[2]) * wh + jitter);
        bctx.fillStyle = `rgba(${cr},${cg},${cb},${0.55 + Math.random() * 0.4})`;
        bctx.beginPath();
        bctx.arc(px, py, r, 0, Math.PI * 2);
        bctx.fill();
      }
    };
    const getXY = (e: PointerEvent) => {
      const rct = board.getBoundingClientRect();
      return { x: e.clientX - rct.left, y: e.clientY - rct.top };
    };
    const down = (e: PointerEvent) => {
      stateRef.current.down = true;
      board.setPointerCapture(e.pointerId);
      const { x, y } = getXY(e);
      stateRef.current.lastX = x; stateRef.current.lastY = y;
      pour(x, y);
    };
    const move = (e: PointerEvent) => {
      if (!stateRef.current.down) return;
      const { x, y } = getXY(e);
      const lx = stateRef.current.lastX, ly = stateRef.current.lastY;
      const dist = Math.hypot(x - lx, y - ly);
      const steps = Math.max(1, Math.floor(dist / 6));
      for (let i = 1; i <= steps; i++) pour(lx + ((x - lx) * i) / steps, ly + ((y - ly) * i) / steps);
      stateRef.current.lastX = x; stateRef.current.lastY = y;
    };
    const up = () => { stateRef.current.down = false; };
    board.addEventListener("pointerdown", down);
    board.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);

    // 吹散粒子动画
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const ds = dustRef.current;
      if (!ds.length) return;
      const w = fx.clientWidth, h = fx.clientHeight;
      fctx.clearRect(0, 0, w, h);
      for (let i = ds.length - 1; i >= 0; i--) {
        const d = ds[i];
        d.vy += 0.015; d.vx *= 0.995;
        d.x += d.vx; d.y += d.vy;
        if (d.y > h + 4) { ds.splice(i, 1); continue; }
        fctx.fillStyle = d.c;
        fctx.beginPath(); fctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); fctx.fill();
      }
      if (!ds.length) fctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", setup);
      board.removeEventListener("pointerdown", down);
      board.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      cancelAnimationFrame(raf);
    };
  }, []);

  const blow = () => {
    const board = boardRef.current;
    if (!board) return;
    const ctx = board.getContext("2d", { willReadFrequently: true })!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const img = ctx.getImageData(0, 0, board.width, board.height);
    const ds: typeof dustRef.current = [];
    const stepPx = Math.max(3, Math.round(3 * dpr));
    for (let y = 0; y < img.height; y += stepPx) {
      for (let x = 0; x < img.width; x += stepPx) {
        const i = (y * img.width + x) * 4;
        const a = img.data[i + 3];
        if (a > 40 && Math.random() < 0.8) {
          ds.push({
            x: x / dpr, y: y / dpr,
            vx: (Math.random() - 0.5) * 0.9,
            vy: -Math.random() * 0.6,
            c: `rgba(${img.data[i]},${img.data[i + 1]},${img.data[i + 2]},0.8)`,
            r: 0.8 + Math.random() * 1.2,
          });
        }
      }
    }
    dustRef.current = ds.slice(0, 9000);
    ctx.clearRect(0, 0, board.width, board.height);
    setBlown(true);
    window.setTimeout(() => setBlown(false), 2200);
  };

  const gradeLabel = grade >= 14 ? "白" : `${grade}番`;

  return (
    <div className="card overflow-hidden rounded-2xl">
      <div className="grid md:grid-cols-[1fr_280px]">
        <div
          className="relative aspect-[4/3] touch-none select-none"
          style={{
            background:
              "repeating-linear-gradient(92deg, rgba(0,0,0,0) 0 14px, rgba(0,0,0,.08) 14px 16px), linear-gradient(180deg,#5a4a3b,#4a3c30 60%,#3f3328)",
          }}
        >
          <div className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay" style={{ background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='0.015 0.4' numOctaves='3'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.6'/></svg>\")" }} />
          <canvas ref={boardRef} className="absolute inset-0 h-full w-full cursor-crosshair" aria-label="沙画板：按住拖动倒沙" />
          <canvas ref={fxRef} className="pointer-events-none absolute inset-0 h-full w-full" />
          <div className={`pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs tracking-[0.3em] text-sand/60 transition-opacity ${blown ? "opacity-0" : "opacity-100"}`}>
            按住并拖动 · 往木板上倒沙
          </div>
        </div>

        <div className="flex flex-col gap-5 border-t border-sand/10 p-5 md:border-l md:border-t-0">
          <div>
            <div className="mb-2 text-[11px] tracking-[0.3em] text-fog">矿物色</div>
            <div className="grid grid-cols-5 gap-2 md:grid-cols-1">
              {PIGMENTS.map((p, i) => (
                <button
                  key={p.name}
                  onClick={() => setPig(i)}
                  className={`flex items-center gap-3 rounded-lg border px-2 py-2 text-left transition ${pig === i ? "border-gold/60 bg-white/5" : "border-transparent hover:border-sand/20"}`}
                >
                  <span className="h-6 w-6 shrink-0 rounded-full ring-1 ring-black/40" style={{ background: `rgb(${p.rgb.join(",")})` }} />
                  <span className="hidden md:block">
                    <span className="block text-sm text-sand">{p.name}</span>
                    <span className="block text-[11px] text-fog">{p.jp}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-[11px] tracking-[0.3em] text-fog">番手（细度）</span>
              <span className="text-sm text-gold">{gradeLabel}</span>
            </div>
            <input type="range" min={5} max={14} step={1} value={grade} onChange={(e) => setGrade(Number(e.target.value))} className="ladder" aria-label="番手：5番粗到白最细" />
            <p className="mt-2 text-[12px] leading-6 text-fog">同一块矿石，磨得越细，乱反射越多，颜色越浅——到「白」几乎只剩灰白。</p>
          </div>
          <div className="mt-auto flex gap-2">
            <button onClick={blow} className="flex-1 rounded-lg border border-rose/50 bg-rose/10 px-3 py-2 text-sm tracking-widest text-rose transition hover:bg-rose/20">
              吹散
            </button>
            <button
              onClick={() => { const b = boardRef.current; b?.getContext("2d")?.clearRect(0, 0, b.width, b.height); }}
              className="rounded-lg border border-sand/20 px-3 py-2 text-sm tracking-widest text-ash transition hover:bg-white/5"
            >
              清空
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

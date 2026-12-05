import { useEffect, useRef } from "react";
import { IMAGES, ANNOTATIONS, SOURCES } from "../content/meta";
import { useElementProgress, type Theme } from "../hooks";
import Seal from "./Seal";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
}

/** 收尾：樊笼弯折、断裂，曙光显现 */
export function Finale({ theme, closing }: { theme: Theme; closing: string }) {
  const [ref, p] = useElementProgress<HTMLElement>("sticky");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pRef = useRef(0);
  const themeRef = useRef(theme);
  const kick = useRef<() => void>(() => {});
  pRef.current = p;
  themeRef.current = theme;

  useEffect(() => {
    kick.current();
  }, [p, theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let W = 0,
      H = 0,
      dpr = 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      draw();
    };
    let particles: Particle[] = [];
    let spawned = false;
    let raf = 0;
    let last = performance.now();
    const rnd = (s: number) => {
      const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const draw = () => {
      raf = 0;
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const pr = pRef.current;
      const dark = themeRef.current === "dark";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const leak = smooth(0.02, 0.3, pr);
      const bend = smooth(0.18, 0.6, pr);
      const snap = smooth(0.58, 0.82, pr);
      const cx = W / 2;

      // 光从缝隙渗入
      if (dark && snap < 1) {
        const g = ctx.createRadialGradient(cx, H * 0.55, 0, cx, H * 0.55, Math.max(W, H) * 0.6);
        g.addColorStop(0, `rgba(255,140,70,${0.32 * leak * (1 - snap)})`);
        g.addColorStop(1, "rgba(255,140,70,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      const n = Math.max(7, Math.min(22, Math.round(W / 64)));
      const th = W < 640 ? 7 : 11;
      const breakY = H * 0.5;
      for (let i = 0; i < n; i++) {
        const bx = ((i + 0.5) * W) / n;
        const dir = bx < cx ? -1 : 1;
        const fall = Math.exp(-Math.pow((bx - cx) / (W * 0.32), 2));
        const maxB = W * 0.09 * fall;
        const jitter = (rnd(i) - 0.5) * H * 0.12;
        const by = breakY + jitter;
        const s0x = (x: number, y: number) => x + dir * bend * maxB * Math.sin((Math.PI * y) / H);
        const seg = (y0: number, y1: number, piece: 0 | 1) => {
          ctx.save();
          if (snap > 0) {
            const pivotY = piece === 0 ? 0 : H;
            const ang = dir * snap * (piece === 0 ? 0.55 : -0.35) * (0.6 + rnd(i + 3) * 0.6);
            const ty = piece === 0 ? -snap * H * 0.25 : snap * snap * H * 0.7;
            ctx.translate(bx, pivotY + ty);
            ctx.rotate(ang);
            ctx.translate(-bx, -pivotY);
            ctx.globalAlpha = Math.max(0, 1 - snap * 1.15);
          }
          const steps = 26;
          const left: [number, number][] = [];
          const right: [number, number][] = [];
          for (let k = 0; k <= steps; k++) {
            const y = y0 + ((y1 - y0) * k) / steps;
            const s = Math.sin((Math.PI * y) / H);
            const dx = dir * bend * maxB * s;
            let w = th;
            if (!dark) {
              const taper = Math.min(1, Math.min(y, H - y) / (H * 0.08) + 0.35);
              w = th * 1.25 * taper * (0.62 + 0.6 * rnd(i * 31 + Math.floor(y / 22)) * (0.55 + 0.45 * s));
            }
            left.push([bx + dx - w / 2, y]);
            right.push([bx + dx + w / 2, y]);
          }
          ctx.beginPath();
          left.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          for (let k = right.length - 1; k >= 0; k--) ctx.lineTo(right[k][0], right[k][1]);
          ctx.closePath();
          if (dark) {
            const g = ctx.createLinearGradient(bx - th, 0, bx + th, 0);
            const rim = `rgba(255,120,60,${0.25 + 0.6 * leak})`;
            g.addColorStop(0, dir > 0 ? rim : "#120e0b");
            g.addColorStop(0.5, "#231b16");
            g.addColorStop(1, dir > 0 ? "#120e0b" : rim);
            ctx.fillStyle = g;
            ctx.shadowColor = `rgba(255,110,50,${0.35 * leak})`;
            ctx.shadowBlur = 18 * leak;
          } else {
            ctx.fillStyle = `rgba(${22 + (i % 3) * 6},${20 + (i % 3) * 4},${18 + (i % 2) * 8},${0.78 + rnd(i + 9) * 0.17})`;
          }
          ctx.fill();
          if (!dark) {
            // 飞白
            ctx.globalCompositeOperation = "destination-out";
            for (let k = 0; k < 22; k++) {
              const yy = y0 + rnd(i * 7 + k) * (y1 - y0);
              const xs = s0x(bx, yy);
              ctx.fillRect(xs - th * 0.4 + rnd(k * 3 + i) * th * 0.5, yy, th * (0.15 + rnd(k + i * 5) * 0.5), 6 + rnd(k + i) * 40);
            }
            ctx.globalCompositeOperation = "source-over";
          }
          ctx.restore();
        };
        if (snap <= 0) seg(0, H, 0);
        else {
          seg(0, by, 0);
          seg(by, H, 1);
        }
      }

      // 断裂瞬间的碎屑：暗色为火星，亮色为墨点
      if (snap > 0.02 && !spawned) {
        spawned = true;
        particles = [];
        for (let i = 0; i < n; i++) {
          const bx = ((i + 0.5) * W) / n;
          for (let k = 0; k < 9; k++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 40 + Math.random() * 220;
            particles.push({
              x: bx,
              y: breakY + (Math.random() - 0.5) * H * 0.14,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp - (dark ? 60 : 0),
              life: 0,
              max: 1.2 + Math.random() * 1.8,
              r: dark ? 0.8 + Math.random() * 1.8 : 1 + Math.random() * 3.2,
            });
          }
        }
      }
      if (snap < 0.01 && spawned) {
        spawned = false;
        particles = [];
      }
      if (particles.length) {
        ctx.save();
        if (dark) ctx.globalCompositeOperation = "lighter";
        particles = particles.filter((q) => q.life < q.max);
        for (const q of particles) {
          q.life += dt;
          q.vx *= 0.985;
          q.vy = q.vy * 0.985 + (dark ? -30 : 260) * dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          const a = 1 - q.life / q.max;
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
          ctx.fillStyle = dark ? `rgba(255,${140 + Math.round(80 * a)},80,${a})` : `rgba(26,23,20,${a * 0.8})`;
          ctx.fill();
        }
        ctx.restore();
      }
      if (particles.length) raf = requestAnimationFrame(draw);
    };
    kick.current = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  const reveal = smooth(0.5, 0.95, p);
  const cage = 1 - smooth(0.55, 0.7, p);
  const word = smooth(0.66, 0.86, p);
  const quote = smooth(0.78, 0.96, p);

  return (
    <section ref={ref} className="finale" aria-label="终章：恢复">
      <div className="finale-stage">
        <img
          src={IMAGES.dawn}
          alt="曙光照进被折断的铁栏，远处是辽阔的原野"
          className="finale-img"
          loading="lazy"
          decoding="async"
          style={{ transform: `scale(${1.22 - 0.22 * reveal})`, opacity: 0.25 + 0.75 * reveal }}
        />
        <div className="finale-veil" style={{ opacity: 1 - 0.78 * reveal }} />
        <canvas ref={canvasRef} className="finale-canvas" aria-hidden="true" />
        <div className="finale-text">
          <p className="finale-cage" style={{ opacity: cage * 0.9, transform: `scale(${1 + (1 - cage) * 0.15})` }} aria-hidden="true">
            樊笼
          </p>
          <p className="finale-word" style={{ opacity: word, transform: `translateY(${(1 - word) * 30}px)`, filter: `blur(${(1 - word) * 10}px)` }} aria-hidden="true">
            恢复
          </p>
          <p className="finale-quote" style={{ opacity: quote, transform: `translateY(${(1 - quote) * 18}px)` }}>
            “{closing}”
          </p>
        </div>
        <div className="finale-hint label-sm" style={{ opacity: 1 - smooth(0.05, 0.2, p) }}>
          继续下滑 · 打破樊笼
        </div>
      </div>
    </section>
  );
}

export function Afterword({ author }: { author: string }) {
  const notes = ANNOTATIONS.map((a, i) => ({ ...a, n: i + 1 }));
  return (
    <section id="afterword" className="afterword" aria-labelledby="aw-title">
      <div className="aw-inner">
        <div className="aw-head">
          <span className="aw-glyph" aria-hidden="true">
            跋
          </span>
          <div>
            <p className="kicker">Editor's Note</p>
            <h2 id="aw-title">编者附记</h2>
          </div>
        </div>

        <div className="aw-grid">
          <article>
            <h3>原文照录</h3>
            <p>正文直接读取原始文本文件逐字排印，未作任何删改；仅依原文空行分为六节。文中观点属于原作者，本页只负责呈现。</p>
          </article>
          <article>
            <h3>分节与题引</h3>
            <p>“壹”至“陆”的序号、小标题与拉丁副题为编者所加；每节标题下的引语均摘自该节原文。</p>
          </article>
          <article>
            <h3>图解与图版</h3>
            <p>十幅图解为编者据原文论证结构整理，引号内文字均为原文原句；曲线与河道只是示意，不代表量化数据。五幅图版为 AI 生成的意象插图，并非文物或历史照片。</p>
          </article>
          <article className="aw-wide">
            <h3>关于署名“{author.replace(/[—\s]/g, "")}”</h3>
            <p>
              胡适（1891—1962）字“适之”。但文中讨论的“互不侵犯原则”，其作为自由意志主义“基本公理”的经典表述出自罗斯巴德 1963 年的文章；“安那其资本主义”一词则通常认为最早见于 1969—1971 年的文献——两者均晚于胡适 1962 年 2 月 24 日逝世。因此本页仅照录署名，不将此文认定为胡适作品。
            </p>
          </article>
        </div>

        <div className="aw-notes">
          <h3>注释</h3>
          <ol>
            {notes.map((a) => (
              <li key={a.n}>
                <span className="note-n">{a.n}</span>
                <div>
                  <b>{a.title}</b>
                  <p>{a.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="aw-sources">
          <h3>核查来源</h3>
          <ul>
            {SOURCES.map((s) => (
              <li key={s.label}>
                <b>{s.label}</b>
                <span>{s.detail}</span>
              </li>
            ))}
          </ul>
          <p className="aw-unsure">
            存疑之处：“安那其资本主义”一词的确切首创年代，各资料说法不一（1950 年代中期 / 1969 / 1971），注释中已并列说明。
          </p>
        </div>

        <footer className="colophon">
          <Seal size={44} />
          <div>
            <p>适之选集 · 《自由不绝对，即绝对不自由》</p>
            <p className="label-sm">排印：思源宋体 · 志莽行书 · Cormorant Garamond · 思源黑体 ｜ 两种版式：夜 · 火 ／ 纸 · 墨</p>
          </div>
          <a href="#top" className="to-top">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" />
            </svg>
            回到卷首
          </a>
        </footer>
      </div>
    </section>
  );
}

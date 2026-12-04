import { useLayoutEffect, useRef } from "react";
import { BAR, beatPulse, clamp, hash, lerp, prog, smoothstep } from "../lib/anim";

const W = 1920;
const H = 1080;

type Pal = {
  top: string;
  bot: string;
  sun: number;
  grid: number;
  gridC: string;
  streaks: number;
  sky: number; // skyline + palms
  glow: string;
};

type RGB = [number, number, number];
/** resolved palette: colours kept as components so alpha can be applied */
type PalR = Omit<Pal, "top" | "bot" | "gridC" | "glow"> & {
  top: RGB;
  bot: RGB;
  gridC: RGB;
  glow: RGB;
};
const css = (c: RGB, a = 1) =>
  a >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;

const P: Record<string, Pal> = {
  hook: { top: "#1a0220", bot: "#5c0a3a", sun: 0.15, grid: 0.1, gridC: "#ff2d84", streaks: 0.25, sky: 0.0, glow: "#ff2d84" },
  title: { top: "#17022c", bot: "#ff3d6e", sun: 1.0, grid: 0.75, gridC: "#ff2d84", streaks: 0.3, sky: 0.9, glow: "#ff7a2d" },
  heist: { top: "#0a0710", bot: "#2a0a16", sun: 0.0, grid: 0.18, gridC: "#ffb020", streaks: 0.15, sky: 0.0, glow: "#ffb020" },
  cars: { top: "#02070f", bot: "#0b2436", sun: 0.0, grid: 0.55, gridC: "#19e3ff", streaks: 1.0, sky: 0.25, glow: "#19e3ff" },
  district: { top: "#12021f", bot: "#3b0a52", sun: 0.25, grid: 0.3, gridC: "#c56bff", streaks: 0.2, sky: 0.75, glow: "#c56bff" },
  quick: { top: "#07030c", bot: "#14081e", sun: 0.0, grid: 0.22, gridC: "#c9ff3d", streaks: 0.3, sky: 0.0, glow: "#c9ff3d" },
  end: { top: "#19022e", bot: "#ff5a2d", sun: 1.0, grid: 0.6, gridC: "#ff2d84", streaks: 0.2, sky: 1.0, glow: "#ffb020" },
};

const ORDER = ["hook", "title", "heist", "cars", "district", "quick", "end"];
const BOUNDS = [0, BAR * 1, BAR * 3, BAR * 5, BAR * 7, BAR * 9, BAR * 11, 25];

const hex2rgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const mixRGB = (a: string, b: string, t: number): RGB => {
  const A = hex2rgb(a), B = hex2rgb(b);
  return [
    Math.round(lerp(A[0], B[0], t)),
    Math.round(lerp(A[1], B[1], t)),
    Math.round(lerp(A[2], B[2], t)),
  ];
};
const shade = (c: RGB, k: number): RGB => [
  Math.round(c[0] * k),
  Math.round(c[1] * k),
  Math.round(c[2] * k),
];

function palAt(t: number): PalR {
  let i = 0;
  for (let k = 0; k < ORDER.length; k++) if (t >= BOUNDS[k]) i = k;
  const cur = P[ORDER[i]];
  const prev = P[ORDER[Math.max(0, i - 1)]];
  const k = smoothstep(0, 0.22, t - BOUNDS[i]);
  const m = (a: number, b: number) => lerp(a, b, k);
  return {
    top: mixRGB(prev.top, cur.top, k),
    bot: mixRGB(prev.bot, cur.bot, k),
    gridC: mixRGB(prev.gridC, cur.gridC, k),
    glow: mixRGB(prev.glow, cur.glow, k),
    sun: m(prev.sun, cur.sun),
    grid: m(prev.grid, cur.grid),
    streaks: m(prev.streaks, cur.streaks),
    sky: m(prev.sky, cur.sky),
  };
}

type Streak = { y: number; sp: number; len: number; w: number; o: number };

/** the skyline never changes, so bake it once into an offscreen canvas */
let skylineCache: HTMLCanvasElement | null = null;
function skyline(horizon: number): HTMLCanvasElement {
  if (skylineCache) return skylineCache;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d")!;
  let x = -40;
  let i = 0;
  while (x < W + 40) {
    const w = 40 + hash(i * 4.7) * 110;
    const h = 60 + hash(i * 9.1) * 300 * (0.5 + 0.9 * Math.abs(0.5 - x / W));
    c.fillStyle = "rgba(8,2,16,0.94)";
    c.fillRect(x, horizon - h, w, h + 8);
    // antenna
    if (hash(i * 6.3) > 0.78) c.fillRect(x + w / 2 - 2, horizon - h - 36, 4, 36);
    // lit windows
    c.fillStyle = `rgba(255,190,90,${0.16 + 0.14 * hash(i * 2.2)})`;
    for (let wy = horizon - h + 14; wy < horizon - 12; wy += 22) {
      for (let wx = x + 8; wx < x + w - 10; wx += 16) {
        if (hash(wx * 0.37 + wy * 0.11 + i) > 0.74) c.fillRect(wx, wy, 6, 9);
      }
    }
    x += w + 6 + hash(i * 3.1) * 18;
    i++;
  }
  skylineCache = cv;
  return cv;
}

export default function BackgroundFX({ t }: { t: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const streaks = useRef<Streak[]>([]);

  if (streaks.current.length === 0) {
    streaks.current = Array.from({ length: 90 }, (_, i) => ({
      y: hash(i * 3.3) * H,
      sp: 900 + hash(i * 7.7) * 2600,
      len: 90 + hash(i * 1.9) * 620,
      w: 1 + hash(i * 5.1) * 3.2,
      o: 0.1 + hash(i * 2.3) * 0.6,
    }));
  }

  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const c = cv.getContext("2d");
    if (!c) return;
    const pal = palAt(t);
    const horizon = H * 0.615;

    c.clearRect(0, 0, W, H);

    // --- sky -------------------------------------------------------------
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, css(pal.top));
    g.addColorStop(0.55, css(shade(pal.bot, 0.45)));
    g.addColorStop(0.78, css(pal.bot));
    g.addColorStop(1, css(shade(pal.bot, 0.18)));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    // --- sun with scanline slats -----------------------------------------
    if (pal.sun > 0.01) {
      const r = 300 + beatPulse(t, 2) * 10;
      const cx = W * 0.5;
      const cy = horizon - 40;
      c.save();
      c.globalAlpha = pal.sun;
      const sg = c.createLinearGradient(0, cy - r, 0, cy + r);
      sg.addColorStop(0, "#fff3c4");
      sg.addColorStop(0.42, "#ffc531");
      sg.addColorStop(0.72, "#ff4d8d");
      sg.addColorStop(1, "#8d1bd6");
      c.fillStyle = sg;
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();
      // slats — clipped to the disc so the sky behind is untouched
      c.save();
      c.clip();
      c.fillStyle = css(shade(pal.bot, 0.22), 0.9);
      for (let i = 0; i < 16; i++) {
        const yy = cy + r * 0.1 + i * 22 + ((t * 26) % 22);
        const hgt = clamp(i * 1.5 + 2, 2, 20);
        c.fillRect(cx - r, yy, r * 2, hgt);
      }
      c.restore();
      // bloom
      const bg = c.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.3);
      bg.addColorStop(0, "rgba(255,150,60,0.45)");
      bg.addColorStop(1, "rgba(255,80,160,0)");
      c.globalAlpha = pal.sun * 0.85;
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);
      c.restore();
    }

    // --- skyline + palms ---------------------------------------------------
    if (pal.sky > 0.01) {
      c.save();
      c.globalAlpha = pal.sky;
      c.drawImage(skyline(horizon), 0, 0);
      // palms
      const palms = [
        [180, 1.25], [330, 0.85], [1640, 1.35], [1500, 0.9], [860, 0.6],
      ];
      for (const [px, sc] of palms) {
        drawPalm(c, px, horizon + 20, sc * 1.1, t);
      }
      c.restore();
    }

    // --- perspective grid --------------------------------------------------
    if (pal.grid > 0.01) {
      c.save();
      c.globalAlpha = pal.grid;
      c.strokeStyle = css(pal.gridC);
      c.lineWidth = 2;
      c.shadowColor = css(pal.gridC);
      c.shadowBlur = 16;
      const rows = 26;
      const scroll = (t * 0.55) % 1;
      for (let i = 1; i <= rows; i++) {
        const p = (i - scroll) / rows;
        const y = horizon + (H - horizon) * p * p;
        c.globalAlpha = pal.grid * clamp(p * 1.6, 0, 1) * 0.9;
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(W, y);
        c.stroke();
      }
      c.globalAlpha = pal.grid * 0.55;
      for (let k = -14; k <= 14; k++) {
        c.beginPath();
        c.moveTo(W / 2 + k * 18, horizon);
        c.lineTo(W / 2 + k * 290, H + 40);
        c.stroke();
      }
      c.restore();
    }

    // --- speed streaks -----------------------------------------------------
    if (pal.streaks > 0.01) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < streaks.current.length; i++) {
        const s = streaks.current[i];
        const x = W + 400 - ((t * s.sp + i * 377) % (W + 1400));
        const a = pal.streaks * s.o * (0.4 + 0.6 * beatPulse(t, 1, 3));
        if (a < 0.01) continue;
        const grad = c.createLinearGradient(x, 0, x + s.len, 0);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.5, i % 3 === 0 ? css(pal.gridC) : "rgba(255,255,255,0.9)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        c.globalAlpha = a;
        c.fillStyle = grad;
        c.fillRect(x, s.y, s.len, s.w);
      }
      c.restore();
    }

    // --- beat bloom + vignette --------------------------------------------
    const pulse = beatPulse(t, 1, 6);
    const rg = c.createRadialGradient(W / 2, H * 0.58, 60, W / 2, H * 0.58, W * 0.72);
    rg.addColorStop(0, css(pal.glow, 0.1 + pulse * 0.15));
    rg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = rg;
    c.fillRect(0, 0, W, H);

    // cut flash — only for cuts that have already happened
    let fl = 0;
    for (const b of BOUNDS.slice(1, -1))
      if (t >= b) fl = Math.max(fl, 1 - prog(t, b, b + 0.14));
    if (t < 0.12) fl = Math.max(fl, 1 - prog(t, 0, 0.12));
    if (fl > 0.01) {
      c.fillStyle = `rgba(255,255,255,${fl * 0.5})`;
      c.fillRect(0, 0, W, H);
    }
  }, [t]);

  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      className="absolute inset-0 h-full w-full"
    />
  );
}

function drawPalm(
  c: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  scale: number,
  t: number
) {
  const h = 230 * scale;
  const sway = Math.sin(t * 0.9 + x) * 6 * scale;
  c.save();
  c.translate(x, baseY);
  c.strokeStyle = "rgba(6,1,12,0.95)";
  c.lineWidth = 11 * scale;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(10 * scale, -h * 0.55, 26 * scale + sway, -h);
  c.stroke();
  const tipX = 26 * scale + sway;
  const tipY = -h;
  for (let i = 0; i < 9; i++) {
    const a = (-Math.PI * 0.95) + (i / 8) * Math.PI * 1.25 + Math.sin(t + i) * 0.03;
    const len = (62 + (i % 3) * 26) * scale;
    c.lineWidth = 7 * scale;
    c.beginPath();
    c.moveTo(tipX, tipY);
    c.quadraticCurveTo(
      tipX + Math.cos(a) * len * 0.6,
      tipY + Math.sin(a) * len * 0.6 - 18 * scale,
      tipX + Math.cos(a) * len,
      tipY + Math.sin(a) * len + 26 * scale
    );
    c.stroke();
  }
  c.restore();
}

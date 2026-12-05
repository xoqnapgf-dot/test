/**
 * Frame compositor. Plates are the far city; Pip's ledge, gags and UI
 * are drawn so the ground can scroll under a locked camera.
 * The ending is one dolly-out: the frame becomes a phone on a bench.
 */
import { palette } from "../theme/palette";
import {
  FRAMES,
  M,
  fxFrame,
  getState,
  hash,
  lerp,
  smooth,
  type FilmState,
  type WorldId,
} from "../film/timeline";
import { drawPip, styleFor, type Style } from "./pip";

export interface Plates {
  base: HTMLImageElement;
  anime: HTMLImageElement;
  clay: HTMLImageElement;
  medieval: HTMLImageElement;
  brick: HTMLImageElement;
  water: HTMLImageElement;
  sketch: HTMLImageElement;
  bench: HTMLImageElement;
}

export const W = 1920;
export const H = 1080;
const GROUND = 808;
const PIP_X = 470;
const PIP_H = 490;

const FOCUS: Record<WorldId, number> = {
  base: 0.58,
  anime: 0.7,
  clay: 0.66,
  medieval: 0.62,
  brick: 0.7,
  water: 0.68,
  sketch: 0.6,
};

const WASH: Record<WorldId, string> = {
  base: "rgba(255, 150, 70, 0.08)",
  anime: "rgba(80, 20, 120, 0.12)",
  clay: "rgba(255, 140, 50, 0.1)",
  medieval: "rgba(40, 24, 10, 0.16)",
  brick: "rgba(255, 244, 220, 0.06)",
  water: "rgba(20, 80, 110, 0.18)",
  sketch: "rgba(80, 70, 55, 0.05)",
};

let grain: HTMLCanvasElement | null = null;

function ensureGrain() {
  if (grain) return grain;
  grain = document.createElement("canvas");
  grain.width = 256;
  grain.height = 256;
  const g = grain.getContext("2d");
  if (!g) return grain;
  const img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = Math.floor(hash(i) * 255);
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 28;
  }
  g.putImageData(img, 0, 0);
  return grain;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawPlate(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  world: WorldId,
  parallax: number,
  alpha: number,
) {
  if (!img || alpha <= 0.01) return;
  const iw = img.naturalWidth || img.width;
  if (!iw) return;
  const cover = Math.max(W / iw, H / img.height) * 1.18;
  const dw = iw * cover;
  const dh = img.height * cover;
  let dy = GROUND - 36 - FOCUS[world] * dh;
  if (dy > 0) dy = 0;
  if (dy + dh < H) dy = H - dh;
  const dx = (W - dw) / 2 + parallax;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawLedge(ctx: CanvasRenderingContext2D, state: FilmState, world: WorldId) {
  const scroll = state.dist * (PIP_H / 280);
  const top = GROUND - 16;
  ctx.save();
  // fade the plate into a physical parapet so Pip has a surface
  const fade = ctx.createLinearGradient(0, top - 50, 0, top + 10);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, ledgeTop(world));
  ctx.fillStyle = fade;
  ctx.fillRect(0, top - 50, W, 70);
  const face = ctx.createLinearGradient(0, top, 0, H);
  face.addColorStop(0, ledgeTop(world));
  face.addColorStop(0.35, ledgeFace(world));
  face.addColorStop(1, "#1A120C");
  ctx.fillStyle = face;
  ctx.fillRect(0, top + 8, W, H - top);
  // highlight on the lip
  ctx.fillStyle = "rgba(255,236,200,0.35)";
  ctx.fillRect(0, top + 4, W, 3);
  if (world === "base" || world === "medieval") {
    ctx.fillStyle = world === "base" ? "rgba(96,122,62,0.85)" : "rgba(70,60,40,0.5)";
    for (let i = 0; i < 14; i++) {
      const x = ((i * 160 - scroll) % (W + 180)) - 30;
      ctx.beginPath();
      ctx.ellipse(x, top + 2, 26 + hash(i) * 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (world === "brick") {
    for (let i = 0; i < 18; i++) {
      const x = ((i * 96 - scroll) % (W + 100)) - 10;
      ctx.fillStyle = i % 2 ? "#E7C79A" : "#F3D7AE";
      rr(ctx, x, top - 2, 72, 22, 3);
      ctx.fill();
      ctx.fillStyle = "rgba(120,80,40,0.45)";
      ctx.beginPath();
      ctx.arc(x + 16, top + 6, 4, 0, Math.PI * 2);
      ctx.arc(x + 36, top + 6, 4, 0, Math.PI * 2);
      ctx.arc(x + 54, top + 6, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (world === "anime") {
    ctx.strokeStyle = "rgba(255,120,200,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, top + 18);
    ctx.lineTo(W, top + 18);
    ctx.stroke();
  }
  if (world === "sketch") {
    ctx.strokeStyle = "rgba(50,44,36,0.55)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 18; i++) {
      const x = ((i * 90 - scroll) % (W + 40)) - 10;
      ctx.beginPath();
      ctx.moveTo(x, top + 12);
      ctx.lineTo(x + 30, top + 28);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function ledgeTop(world: WorldId): string {
  if (world === "anime") return "#2A2148";
  if (world === "clay") return "#E0A15A";
  if (world === "medieval") return "#6A5340";
  if (world === "brick") return "#E8CBA0";
  if (world === "water") return "#C9D4C0";
  if (world === "sketch") return "#E7DCC8";
  return "#C4A36E";
}
function ledgeFace(world: WorldId): string {
  if (world === "anime") return "#161028";
  if (world === "clay") return "#C47E40";
  if (world === "medieval") return "#3E2E22";
  if (world === "brick") return "#C9A67A";
  if (world === "water") return "#8AA898";
  if (world === "sketch") return "#D9CDB8";
  return "#8C6844";
}

function drawGround(ctx: CanvasRenderingContext2D, state: FilmState, world: WorldId) {
  const scroll = state.dist * (PIP_H / 280);
  ctx.save();
  // A thin contact strip only — the painted plate is the world.
  if (world === "sketch") {
    ctx.fillStyle = "rgba(239, 228, 210, 0.55)";
    ctx.fillRect(0, GROUND - 8, W, H - GROUND + 8);
    ctx.strokeStyle = "rgba(60,52,42,0.4)";
    ctx.beginPath();
    ctx.moveTo(0, GROUND);
    for (let x = 0; x <= W; x += 18) ctx.lineTo(x, GROUND + Math.sin((x + scroll) * 0.04) * 2);
    ctx.stroke();
  } else if (world === "brick") {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 16; i++) {
      const x = ((i * 110 - scroll) % (W + 120)) - 20;
      ctx.fillStyle = "#E7C79A";
      rr(ctx, x, GROUND - 6, 64, 18, 3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (world === "water") {
    ctx.strokeStyle = "rgba(180, 240, 255, 0.28)";
    ctx.lineWidth = 2;
    const t = state.frame * 0.08;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const y = GROUND - 20 + i * 18 + Math.sin(x * 0.02 + t + i) * 5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  if (state.skid > 0.05) {
    ctx.strokeStyle = `rgba(30,20,10,${0.4 * state.skid})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PIP_X - 160, GROUND - 4);
    ctx.lineTo(PIP_X + 8, GROUND);
    ctx.stroke();
  }
  // soft darken under the horizon so the macro foreground has weight
  const g = ctx.createLinearGradient(0, GROUND - 10, 0, H);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(12,8,6,0.28)");
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND - 10, W, H - GROUND + 10);
  ctx.restore();
}

function drawForeground(ctx: CanvasRenderingContext2D, state: FilmState, world: WorldId) {
  const scroll = state.dist * (PIP_H / 280) * 1.35;
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 9; i++) {
    const x = ((i * 240 - scroll) % (W + 300)) - 80;
    const h = 70 + hash(i + 2) * 80;
    ctx.fillStyle = world === "water" ? "rgba(20,60,70,0.35)" : world === "anime" ? "rgba(255,160,190,0.28)" : "rgba(40,60,30,0.32)";
    ctx.beginPath();
    ctx.ellipse(x, H - 10, 18, h, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDandelion(ctx: CanvasRenderingContext2D, state: FilmState) {
  const ppm = PIP_H / 280;
  const x = PIP_X + (1280 - state.dist) * ppm;
  if (x < -80 || x > W + 80) return;
  ctx.save();
  ctx.translate(x, GROUND);
  ctx.strokeStyle = "#6E8A48";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(10, -80, -4, -168);
  ctx.stroke();
  ctx.fillStyle = "rgba(245, 240, 220, 0.92)";
  ctx.beginPath();
  ctx.arc(-4, -180, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#E7A23A";
  ctx.beginPath();
  ctx.arc(-4, -180, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBoot(ctx: CanvasRenderingContext2D, state: FilmState) {
  if (state.seg !== "med") return;
  const t = state.local / 50;
  if (t < 0.1 || t > 0.85) return;
  const x = lerp(W + 200, -400, smooth((t - 0.1) / 0.7));
  ctx.save();
  ctx.translate(x, GROUND - 20);
  ctx.fillStyle = "rgba(40,32,24,0.2)";
  ctx.beginPath();
  ctx.ellipse(80, 18, 120, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#6A6248";
  rr(ctx, 0, -150, 210, 78, 18);
  ctx.fill();
  ctx.fillStyle = "#4E4632";
  rr(ctx, 150, -210, 90, 160, 20);
  ctx.fill();
  ctx.fillStyle = "#8A7A48";
  ctx.fillRect(20, -78, 160, 10);
  ctx.fillStyle = "#3A3428";
  for (let i = 0; i < 4; i++) ctx.fillRect(30 + i * 28, -68, 16, 8);
  ctx.restore();
}

function drawPetals(ctx: CanvasRenderingContext2D, frame: number) {
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const x = (hash(i * 3) * W + frame * (0.6 + hash(i) * 1.4)) % (W + 80) - 40;
    const y = (hash(i + 5) * H * 0.7 + frame * (0.4 + hash(i + 2))) % (H * 0.75);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(frame * 0.02 + i);
    ctx.fillStyle = i % 2 ? "rgba(255,170,196,0.85)" : "rgba(255,210,220,0.75)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawFish(ctx: CanvasRenderingContext2D, state: FilmState) {
  if (state.world !== "water" && state.nextWorld !== "water") return;
  const t = state.seg === "water" ? state.local / 42 : 0.2;
  const x = lerp(-80, W + 80, t);
  const y = 430 + Math.sin(state.frame * 0.1) * 16;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(255, 150, 90, 0.9)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 36, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(-52, -14);
  ctx.lineTo(-52, 14);
  ctx.fill();
  ctx.fillStyle = "#1C1814";
  ctx.beginPath();
  ctx.arc(16, -3, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMotes(ctx: CanvasRenderingContext2D, frame: number, slow: number) {
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const sp = (0.25 + hash(i) * 0.8) * slow;
    const x = (hash(i * 5) * W + frame * sp) % W;
    const y = (hash(i + 8) * H * 0.8 + Math.sin(frame * 0.02 + i) * 10) % (H * 0.85);
    ctx.fillStyle = `rgba(255,236,200,${0.15 + hash(i + 3) * 0.3})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + hash(i + 1) * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPrompt(ctx: CanvasRenderingContext2D, state: FilmState, box: { x: number; y: number; w: number; h: number }) {
  if (state.promptOp < 0.02 && !state.prompt) return;
  ctx.save();
  ctx.globalAlpha = state.promptOp;
  ctx.shadowColor = palette.mint;
  ctx.shadowBlur = 28;
  rr(ctx, box.x, box.y, box.w, box.h, 28);
  ctx.fillStyle = "rgba(16, 26, 30, 0.8)";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(158, 196, 185, 0.9)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // glass highlight
  const g = ctx.createLinearGradient(box.x, box.y, box.x, box.y + 40);
  g.addColorStop(0, "rgba(255,255,255,0.16)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  rr(ctx, box.x + 2, box.y + 2, box.w - 4, 36, 26);
  ctx.fill();
  // original mark — a mint sprout-spark, not a brand
  ctx.strokeStyle = palette.mint;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(box.x + 28, box.y + 28, 7, 0.4, Math.PI * 1.7);
  ctx.stroke();
  ctx.fillStyle = palette.mint;
  ctx.font = "500 16px Inter, sans-serif";
  ctx.fillText("compose", box.x + 44, box.y + 34);

  const long = state.prompt.length > 26;
  const size = Math.round((long ? 78 : 92) * state.promptScale);
  ctx.font = `600 ${size}px Inter, sans-serif`;
  ctx.fillStyle = "#F4F7F4";
  ctx.textBaseline = "middle";
  const maxW = box.w - 150;
  const lines = wrap(ctx, state.prompt, maxW);
  const blockH = lines.length * (size + 8);
  let ty = box.y + box.h * 0.58 - blockH / 2 + size / 2;
  for (const line of lines) {
    ctx.fillText(line, box.x + 36, ty);
    ty += size + 8;
  }
  const last = lines[lines.length - 1] || "";
  const caretX = box.x + 36 + ctx.measureText(last).width + 6;
  if (state.cursorOn) {
    ctx.fillStyle = palette.mint;
    ctx.fillRect(caretX, ty - size - 4, 4, size * 0.72);
  }
  // enter key
  const kx = box.x + box.w - 92;
  const ky = box.y + box.h - 64;
  const pressed = state.enterPulse > 0.05;
  ctx.save();
  ctx.translate(kx + 28, ky + 20);
  ctx.scale(pressed ? 0.9 : 1, pressed ? 0.9 : 1);
  rr(ctx, -28, -20, 56, 40, 10);
  ctx.fillStyle = pressed ? palette.mint : "rgba(158,196,185,0.18)";
  ctx.fill();
  ctx.strokeStyle = palette.mint;
  ctx.stroke();
  ctx.strokeStyle = pressed ? "#16302C" : palette.mint;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(10, 0);
  ctx.lineTo(4, -6);
  ctx.moveTo(10, 0);
  ctx.lineTo(4, 6);
  ctx.moveTo(-8, 0);
  ctx.lineTo(-8, -8);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  if (!text) return [""];
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const trial = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && cur) {
      lines.push(cur);
      cur = word;
    } else cur = trial;
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}

function drawBooms(ctx: CanvasRenderingContext2D, state: FilmState) {
  const hold = state.seg === "deadpan" || state.seg === "recoil" || state.seg === "typeBoom";
  if (state.booms <= 0 && state.closeBoom <= 0 && !hold) return;
  const seeds = [0.12, 0.34, 0.55, 0.78];
  seeds.forEach((s, i) => {
    const life = hold ? 0.72 : smooth(clamp01((state.booms - s) / 0.28));
    if (life <= 0.02) return;
    const x = 860 + i * 160;
    const y = 390 - i * 18;
    burst(ctx, x, y, 90 + life * 150, Math.min(life, 0.82), i);
  });
  if (state.closeBoom > 0) burst(ctx, 1240, 520, 90 + state.closeBoom * 380, 1, 9);
}

function burst(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, life: number, seed: number) {
  ctx.save();
  ctx.globalAlpha = 0.85 * (1 - Math.max(0, life - 0.65) / 0.35);
  const g = ctx.createRadialGradient(x, y, 10, x, y, r);
  g.addColorStop(0, "#FFF1C4");
  g.addColorStop(0.35, "#FF8A2A");
  g.addColorStop(0.7, "#E2471A");
  g.addColorStop(1, "rgba(80,20,10,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5A341C";
  for (let i = 0; i < 6; i++) {
    const a = hash(seed * 10 + i) * Math.PI * 2;
    const d = r * (0.4 + hash(i + seed) * 0.5);
    ctx.save();
    ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d);
    ctx.rotate(a);
    ctx.fillRect(-8, -5, 16 + life * 10, 8);
    ctx.restore();
  }
  ctx.restore();
}

function drawLeaf(ctx: CanvasRenderingContext2D, state: FilmState) {
  if (state.leaf <= 0.01 || state.leaf >= 0.99) return;
  const x = lerp(1500, 380, state.leaf);
  const y = lerp(80, 470, smooth(state.leaf));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.8 + state.leaf);
  ctx.fillStyle = "#C45A2A";
  ctx.beginPath();
  ctx.ellipse(0, 0, 36, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7A3018";
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(30, 0);
  ctx.stroke();
  ctx.restore();
}

function drawConfetti(ctx: CanvasRenderingContext2D, frame: number, amount: number) {
  if (amount <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = amount;
  const cols = ["#FF8AAE", "#FFE08A", "#9EE7C2", "#8FD0FF", "#F1E6D4"];
  for (let i = 0; i < 28; i++) {
    const x = hash(i * 4) * W;
    const y = (hash(i + 2) * H + frame * (1.2 + hash(i) * 1.6) * amount) % (H + 40) - 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(frame * 0.05 + i);
    ctx.fillStyle = cols[i % cols.length];
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-5, -5, 10, 10);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawRegen(ctx: CanvasRenderingContext2D, state: FilmState) {
  const p = Math.max(state.regen, state.loopFlicker * 0.45);
  if (p <= 0.01) return;
  const amp = Math.sin(Math.min(1, p) * Math.PI);
  const rngSeed = state.regenSeed * 100 + state.frame;
  ctx.save();
  const cols = ["#F1E6D4", "#F5CA59", "#DF753C", "#9EC4B9", "#2A2A28", "#7B6555", "#E7F2EF"];
  const cell = 28;
  for (let y = 0; y < H; y += cell) {
    for (let x = 0; x < W; x += cell) {
      const n = hash(rngSeed + x * 0.17 + y * 0.13);
      const edge = Math.min(x / W, 1 - x / W, y / H, 1 - y / H);
      const gate = p * 1.25 - edge * 0.8;
      if (n > 0.42 && gate > 0) {
        ctx.globalAlpha = Math.min(0.78, amp * (0.25 + n * 0.55) * smooth(gate));
        ctx.fillStyle = cols[Math.floor(hash(n * 50) * cols.length) % cols.length];
        const drift = (p - 0.5) * 18 * (hash(x + y) - 0.5);
        ctx.fillRect(x + drift, y, cell + 1, cell + 1);
      }
    }
  }
  ctx.restore();
}

function drawGrade(ctx: CanvasRenderingContext2D, state: FilmState) {
  if (state.grade > 0.02) {
    ctx.save();
    ctx.globalAlpha = 0.45 * state.grade;
    const teal = ctx.createLinearGradient(0, H, 0, H * 0.3);
    teal.addColorStop(0, "rgba(8, 60, 70, 0.55)");
    teal.addColorStop(1, "rgba(8,60,70,0)");
    ctx.fillStyle = teal;
    ctx.fillRect(0, 0, W, H);
    const sun = ctx.createRadialGradient(260, 120, 20, 260, 120, 700);
    sun.addColorStop(0, "rgba(255, 170, 60, 0.55)");
    sun.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    // anamorphic streak
    ctx.save();
    ctx.globalAlpha = 0.35 * state.grade;
    const streak = ctx.createLinearGradient(0, 150, W, 170);
    streak.addColorStop(0, "rgba(255,255,255,0)");
    streak.addColorStop(0.45, "rgba(255, 220, 160, 0.85)");
    streak.addColorStop(0.55, "rgba(120, 230, 255, 0.45)");
    streak.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = streak;
    ctx.fillRect(0, 138, W, 28);
    ctx.restore();
    // god rays
    ctx.save();
    ctx.translate(280, 40);
    ctx.globalAlpha = 0.16 * state.grade;
    ctx.fillStyle = "#FFD7A0";
    for (let i = 0; i < 7; i++) {
      ctx.rotate(0.18);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(1100, -30);
      ctx.lineTo(1100, 30);
      ctx.fill();
    }
    ctx.restore();
  }
  if (state.pastel > 0.05) {
    ctx.save();
    ctx.globalAlpha = 0.22 * state.pastel;
    ctx.fillStyle = "#FFD0E0";
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  if (state.letterbox > 0.01) {
    const bh = 78 * state.letterbox;
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, W, bh);
    ctx.fillRect(0, H - bh, W, bh);
  }
  // vignette + grain
  const v = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 900);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.38)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  const g = ensureGrain();
  ctx.save();
  ctx.globalAlpha = 0.22;
  for (let y = 0; y < H; y += 256) {
    for (let x = 0; x < W; x += 256) ctx.drawImage(g, x, y);
  }
  ctx.restore();
}

function activeWorld(state: FilmState): WorldId {
  return state.regen > 0.62 ? state.nextWorld : state.world;
}

function renderInner(ctx: CanvasRenderingContext2D, state: FilmState, plates: Plates) {
  const world = activeWorld(state);
  const parallax = clamp(-140, 140, -state.dist * 0.035);
  ctx.fillStyle = "#1A120C";
  ctx.fillRect(0, 0, W, H);
  const curA = state.regen > 0 ? 1 - smooth((state.regen - 0.4) / 0.45) : 1;
  drawPlate(ctx, plates[state.world], state.world, parallax, curA);
  if (state.regen > 0.3) {
    drawPlate(ctx, plates[state.nextWorld], state.nextWorld, parallax + 12, smooth((state.regen - 0.3) / 0.5));
  }
  ctx.fillStyle = WASH[world];
  ctx.fillRect(0, 0, W, H);
  drawLedge(ctx, state, world);
  drawGround(ctx, state, world);
  if (world === "base" && state.frame < M.regenBase) drawDandelion(ctx, state);
  if (world === "medieval" || state.seg === "med") drawBoot(ctx, state);
  if (world === "anime") {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    for (let i = 0; i < 8; i++) {
      const y = 180 + i * 28;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y - 20);
      ctx.stroke();
    }
    ctx.restore();
    drawPetals(ctx, state.frame);
  }
  if (world === "water") drawFish(ctx, state);
  drawMotes(ctx, fxFrame(state.frame), state.grade > 0.4 ? 0.35 : 1);
  drawBooms(ctx, state);
  drawConfetti(ctx, fxFrame(state.frame), state.confetti);

  const box = {
    x: lerp(640, 140, state.onBox),
    y: lerp(18, 340, state.onBox),
    w: lerp(1240, 1640, state.onBox),
    h: lerp(250, 500, state.onBox),
  };
  if (state.promptOp > 0.02) drawPrompt(ctx, state, box);

  const pipH = lerp(PIP_H, 236, state.climb);
  const pipX = lerp(PIP_X, box.x + 250, state.climb);
  const pipY = lerp(GROUND - state.air * 0.15, box.y + 4, state.climb);
  const style = styleFor(world, state.cute, state.frame);
  const prev = styleFor(state.world, 0, state.frame);

  ctx.save();
  ctx.translate((hash(state.frame) - 0.5) * state.shake, (hash(state.frame + 4) - 0.5) * state.shake);
  if (state.speed > 200) {
    ctx.save();
    ctx.globalAlpha = 0.14;
    drawPip(ctx, { x: pipX - 18, y: pipY, h: pipH, state, style });
    ctx.restore();
  }
  if (state.half > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, pipX, H);
    ctx.clip();
    drawPip(ctx, { x: pipX, y: pipY, h: pipH, state, style: prev, reflectText: state.prompt });
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(pipX, 0, W, H);
    ctx.clip();
    drawPip(ctx, { x: pipX, y: pipY, h: pipH, state, style, reflectText: state.prompt });
    ctx.restore();
  } else {
    drawPip(ctx, { x: pipX, y: pipY, h: pipH, state, style, reflectText: state.onBox > 0.6 ? state.prompt : "" });
  }
  ctx.restore();

  drawLeaf(ctx, state);
  drawForeground(ctx, state, world);
  if (state.shatter > 0.05) drawShards(ctx, state);
  if (state.grade > 0.2 && state.seg === "stage1") drawPuddle(ctx, state, style);
  drawRegen(ctx, state);
  drawGrade(ctx, state);
}

function drawShards(ctx: CanvasRenderingContext2D, state: FilmState) {
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const a = hash(i) * Math.PI * 2;
    const d = (1 - state.shatter) * 280 + 20;
    ctx.fillStyle = i % 2 ? "rgba(255,200,220,0.8)" : "rgba(255,255,255,0.7)";
    ctx.save();
    ctx.translate(PIP_X + Math.cos(a) * d, GROUND - 200 + Math.sin(a) * d * 0.6);
    ctx.rotate(a + state.frame);
    ctx.fillRect(-6, -4, 12, 7);
    ctx.restore();
  }
  ctx.restore();
}

function drawPuddle(ctx: CanvasRenderingContext2D, state: FilmState, style: Style) {
  ctx.save();
  ctx.translate(PIP_X + 150, GROUND + 8);
  ctx.fillStyle = "rgba(180, 200, 210, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 70, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.scale(0.28, 0.12);
  const mini = { ...state, expression: "shy" as const, cute: 1, headTurn: 1, facing: 1, lean: 0, bounce: 0 };
  drawPip(ctx, { x: 0, y: 40, h: 300, state: mini, style, view: "front" });
  ctx.restore();
  ctx.restore();
}



function renderReveal(ctx: CanvasRenderingContext2D, state: FilmState, plates: Plates, inner: HTMLCanvasElement) {
  const t = state.reveal;
  // One camera pulling back from the screen. At t=0 the screen fills the frame.
  const phone = { x: 470, y: 118, w: 980, h: 551 };
  const zoom = lerp(2.22, 1.02, easeOutSoft(t));
  const focusX = lerp(phone.x + phone.w / 2, 1000, t);
  const focusY = lerp(phone.y + phone.h / 2, 560, t);

  ctx.fillStyle = "#1A100C";
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusX, -focusY);

  if (plates.bench.width) {
    const ir = plates.bench.width / plates.bench.height;
    const dr = W / H;
    let sx = 0, sy = 0, sw = plates.bench.width, sh = plates.bench.height;
    if (ir > dr) {
      sw = sh * dr;
      sx = (plates.bench.width - sw) * 0.45;
    }
    ctx.drawImage(plates.bench, sx, sy, sw, sh, -40, -20, W + 80, H + 40);
  }
  // warm practical
  ctx.fillStyle = "rgba(255, 150, 60, 0.08)";
  ctx.fillRect(0, 0, W, H);

  // phone body — original, no brand marks
  const pad = 22;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 28;
  rr(ctx, phone.x - pad, phone.y - pad, phone.w + pad * 2, phone.h + pad * 2, 36);
  ctx.fillStyle = "#2A2926";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#4A4844";
  ctx.lineWidth = 3;
  ctx.stroke();
  // screen
  ctx.save();
  rr(ctx, phone.x, phone.y, phone.w, phone.h, 18);
  ctx.clip();
  ctx.drawImage(inner, phone.x, phone.y, phone.w, phone.h);
  // glass
  const glass = ctx.createLinearGradient(phone.x, phone.y, phone.x + phone.w, phone.y + phone.h);
  glass.addColorStop(0, `rgba(255,255,255,${0.05 + t * 0.08})`);
  glass.addColorStop(0.4, "rgba(255,255,255,0)");
  glass.addColorStop(1, "rgba(255,255,255,0.04)");
  ctx.fillStyle = glass;
  ctx.fillRect(phone.x, phone.y, phone.w, phone.h);
  ctx.restore();
  // mint standby dot, not a logo
  ctx.fillStyle = palette.mint;
  ctx.beginPath();
  ctx.arc(phone.x + phone.w + 8, phone.y + 36, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // second Pip, same scuffs, watching
  if (t > 0.28) {
    const vis = smooth((t - 0.28) / 0.28);
    ctx.save();
    ctx.globalAlpha = vis;
    const s2 = getState(0);
    const watch: FilmState = {
      ...s2,
      frame: state.frame,
      expression: state.secondGaze > 0.4 ? "wonder" : "soft",
      gazeX: -0.1,
      gazeY: lerp(-0.35, -0.7, state.secondGaze),
      antenna: state.secondAnt,
      headTilt: -0.12 - state.secondGaze * 0.16,
      headTurn: 0.15,
      blink: state.secondBlink,
      bounce: Math.sin(state.frame * 0.08) * 0.8,
      lean: 0,
      cute: 0,
      furious: 0,
      hatch: 0,
      sprout: 1,
      armMode: "idle",
      facing: -1,
      pop: "",
      popK: 0,
      speed: 0,
      glitch: 0,
      dist: 40,
    };
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(1010, 900, 70, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    drawPip(ctx, {
      x: 1020,
      y: 888,
      h: 196,
      state: watch,
      style: styleFor("base", 0, state.frame),
      view: "threequarter",
    });
    // a screw in front of a wheel, so he sits in the clutter
    ctx.fillStyle = "#C9CCD0";
    ctx.beginPath();
    ctx.ellipse(940, 892, 10, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    
    // diegetic scrap, not a title
    ctx.save();
    ctx.globalAlpha = 0.8 * vis;
    ctx.translate(250, 820);
    ctx.rotate(-0.08);
    ctx.fillStyle = "#F3E6C8";
    ctx.fillRect(0, 0, 150, 70);
    ctx.fillStyle = "#7B6555";
    ctx.font = "600 28px Caveat, cursive";
    ctx.fillText("water daily", 16, 44);
    ctx.restore();
  }
  ctx.restore();

  if (state.loopT > 0.08) {
    const op = smooth((state.loopT - 0.08) / 0.3);
    ctx.save();
    ctx.globalAlpha = op;
    drawPrompt(
      ctx,
      {
        ...state,
        prompt: state.secondText,
        promptOp: 1,
        promptScale: 1,
        cursorOn: true,
        enterPulse: state.frame > FRAMES - 8 ? 1 : 0,
      },
      { x: 280, y: 28, w: 1360, h: 210 },
    );
    ctx.restore();
  }

  const v = ctx.createRadialGradient(W / 2, H / 2, 400, W / 2, H / 2, 980);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

function easeOutSoft(t: number) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function clamp01(t: number) {
  return Math.max(0, Math.min(1, t));
}
function clamp(a: number, b: number, v: number) {
  return Math.max(a, Math.min(b, v));
}

let innerCanvas: HTMLCanvasElement | null = null;

export function renderFrame(ctx: CanvasRenderingContext2D, frame: number, plates: Plates) {
  const f = ((frame % FRAMES) + FRAMES) % FRAMES;
  const state = getState(f);
  const poseFrame = f >= M.enter + 6 ? M.enter + 5 : f;
  const pose = f >= M.enter + 6 ? getState(poseFrame) : state;
  if (!innerCanvas) {
    innerCanvas = document.createElement("canvas");
    innerCanvas.width = W;
    innerCanvas.height = H;
  }
  const ictx = innerCanvas.getContext("2d");
  if (!ictx) return;
  renderInner(ictx, pose, plates);
  if (f >= M.reveal) {
    renderReveal(ctx, state, plates, innerCanvas);
  } else {
    ctx.drawImage(innerCanvas, 0, 0);
  }
}

export function renderLineup(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#E7E1D8";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = palette.graphiteDeep;
  ctx.font = "600 28px Inter, sans-serif";
  ctx.fillText("PIP  —  turnaround and expressions", 48, 56);
  const base = getState(20);
  const views = ["front", "threequarter", "side", "back"] as const;
  views.forEach((view, i) => {
    drawPip(ctx, {
      x: 180 + i * 250,
      y: 430,
      h: 300,
      state: { ...base, facing: 1, lean: 0, bounce: 0, headTurn: view === "front" ? 1 : 0 },
      style: styleFor("base", 0, 10),
      view,
    });
  });
  const exprs = ["curious", "shy", "excited", "worried", "determined", "delighted"] as const;
  exprs.forEach((expression, i) => {
    const st = { ...base, expression, headTurn: 1, facing: 1, pop: expression === "curious" ? "?" : expression === "delighted" ? "heart" : "", popK: 1 } as FilmState;
    drawPip(ctx, {
      x: 160 + i * 280,
      y: 860,
      h: 240,
      state: st,
      style: styleFor("base", 0, 4),
      view: "front",
    });
  });
  const swatches = [palette.cream, palette.softYellow, palette.mutedOrange, palette.graphite, palette.dustyBrown, palette.mint];
  swatches.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(1500, 80 + i * 48, 80, 36);
  });
}



/**
 * Pip rig, drawn in local y-down space.
 * Origin is the antenna tip; y=300 is the ground under the wheels.
 * The caller places that ground point on the ledge.
 *
 * Identity lock: wide cream helmet, yellow rim, black visor-screen eyes,
 * orange antenna flag, claw arms, four wheels. Style skins change finish,
 * not the silhouette.
 */
import { palette } from "../theme/palette";
import type { FilmState, WorldId } from "../film/timeline";
import { hash } from "../film/timeline";

export interface Style {
  world: WorldId;
  outline: number;
  outlineColor: string;
  cream: string;
  yellow: string;
  graphite: string;
  rim: string;
  sketch: boolean;
  clay: boolean;
  anime: boolean;
  plastic: boolean;
  grime: number;
  boil: number;
  fur: number;
  fluff: number;
  water: number;
}

export function styleFor(world: WorldId, cute: number, frame: number): Style {
  const pastel = cute > 1.15 ? Math.min(1, (cute - 1.15) / 1.1) : 0;
  return {
    world,
    outline: world === "anime" ? 4 : world === "sketch" ? 1.8 : world === "clay" ? 0 : 1.4,
    outlineColor: world === "sketch" ? "#3A342C" : "#1A1A18",
    cream: mix(palette.cream, "#FFE4EF", pastel * 0.7),
    yellow: mix(palette.softYellow, "#FFD0E6", pastel * 0.55),
    graphite: world === "sketch" ? "#4A453E" : palette.graphiteDeep,
    rim: rimFor(world),
    sketch: world === "sketch",
    clay: world === "clay",
    anime: world === "anime",
    plastic: world === "brick" || cute > 1.5,
    grime: world === "medieval" ? 1.25 : Math.max(0.25, 0.75 - cute * 0.3),
    boil: world === "sketch" ? 1.2 + (frame % 2) * 0.4 : 0,
    fur: cute > 2.3 ? Math.min(1, (cute - 2.3) / 0.7) : 0,
    fluff: cute > 1.4 ? Math.min(1, (cute - 1.4) / 0.9) : 0,
    water: world === "water" ? 1 : 0,
  };
}

function rimFor(world: WorldId): string {
  if (world === "anime") return "#FF7AD4";
  if (world === "water") return "#9AE8FF";
  if (world === "medieval") return "#E6C89A";
  if (world === "brick") return "#FFFFFF";
  if (world === "sketch") return "#8A847A";
  return "#FFB07A";
}

function mix(a: string, b: string, t: number): string {
  const pa = rgb(a);
  const pb = rgb(b);
  const m = (i: number) => Math.round(pa[i] + (pb[i] - pa[i]) * t);
  return `rgb(${m(0)},${m(1)},${m(2)})`;
}
function rgb(h: string): [number, number, number] {
  const s = h.replace("#", "");
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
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

export interface DrawOpts {
  x: number;
  y: number;
  h: number;
  state: FilmState;
  style: Style;
  view?: "threequarter" | "front" | "side" | "back";
  reflectText?: string;
}

const HGT = 300;

export function drawPip(ctx: CanvasRenderingContext2D, o: DrawOpts) {
  const view = o.view ?? "threequarter";
  const s = o.h / HGT;
  const frame = o.style.clay ? o.state.frame & ~1 : o.state.frame;
  const boil = o.style.boil ? (hash(frame * 9 + 3) - 0.5) * o.style.boil * 2 : 0;
  ctx.save();
  ctx.translate(o.x + boil, o.y);
  ctx.scale(o.state.facing * s, s);
  ctx.translate(0, -HGT);
  ctx.rotate(o.state.lean * 0.35);

  if (view === "back") drawBack(ctx, o.state, o.style, frame);
  else if (view === "side") drawSide(ctx, o.state, o.style, frame);
  else if (view === "front") drawBody(ctx, o.state, o.style, frame, 1, o.reflectText ?? "");
  else drawBody(ctx, o.state, o.style, frame, o.state.headTurn, o.reflectText ?? "");

  ctx.restore();
  if (o.state.pop && o.state.popK > 0.05 && view !== "back") {
    drawPop(ctx, o.x + o.h * 0.22, o.y - o.h * 0.96, o.state);
  }
}

function drawBody(
  ctx: CanvasRenderingContext2D,
  state: FilmState,
  style: Style,
  frame: number,
  turn: number,
  reflect: string,
) {
  const bounce = state.bounce * 0.35;
  const rot = state.dist / 34;
  // shadow
  ctx.save();
  ctx.fillStyle = "rgba(30,20,10,0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 296, 62, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(0, -bounce);
  // one rear wheel peeking, so he still reads as four-wheeled without a pile
  drawWheel(ctx, -8, 278, 18, rot, style, 0);
  drawArm(ctx, -48, 168, -1, state, style, frame, false);
  torso(ctx, -52, 156, 104, 86, style, frame, turn < 0.7, state.hatch);
  if (state.sprout > 0.45 && state.hatch > 0.35) {
    ctx.save();
    ctx.translate(0, 188);
    drawSprout(ctx, style, 1);
    ctx.restore();
  }
  drawWheel(ctx, -36, 266, 30, rot + 0.2, style, style.fluff);
  drawWheel(ctx, 36, 266, 32, rot, style, style.fluff);
  spring(ctx, -36, 228, 240, style);
  spring(ctx, 36, 230, 240, style);

  if (state.sprout < 0.4) {
    ctx.save();
    ctx.translate(34, 214);
    drawSprout(ctx, style, 1);
    ctx.restore();
  }
  drawArm(ctx, 46, 164, 1, state, style, frame, true);

  ctx.fillStyle = style.graphite;
  rr(ctx, -9, 146, 18, 14, 4);
  ctx.fill();

  drawHead(ctx, state, style, frame, turn, reflect);
  if (style.fur > 0.05) fur(ctx, style.fur);
  // visor light on the chest
  ctx.fillStyle = state.furious > 0.45 ? "rgba(223,117,60,0.2)" : "rgba(247,232,198,0.14)";
  ctx.beginPath();
  ctx.ellipse(6, 176, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHead(
  ctx: CanvasRenderingContext2D,
  state: FilmState,
  style: Style,
  frame: number,
  turn: number,
  reflect: string,
) {
  ctx.save();
  ctx.translate(0, state.headTilt * 10);
  // ear caps. Front view: antenna on screen-right (his left).
  ctx.fillStyle = style.graphite;
  ctx.beginPath();
  ctx.arc(-62, 78, 13, 0, Math.PI * 2);
  ctx.arc(62, 78, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = style.yellow;
  ctx.lineWidth = 2;
  ctx.stroke();

  const hx = -68 + (1 - turn) * 4;
  helmet(ctx, hx, 28, 136, 108, style, frame);
  const shift = (1 - turn) * 8;
  visor(ctx, hx + 16 + shift, 46, 104, 68, state, style, frame, reflect);
  scratches(ctx, style);

  // antenna
  const ax = lerpN(-8, 46, turn);
  ctx.save();
  ctx.translate(ax, 26);
  ctx.rotate((state.antenna * Math.PI) / 180);
  ctx.strokeStyle = style.graphite;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, -22);
  ctx.stroke();
  ctx.translate(0, -22);
  ctx.rotate(state.flag * 0.4);
  ctx.fillStyle = palette.mutedOrange;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(22, 5);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  if (state.cute > 0.5) {
    ctx.fillStyle = "#F3A4C4";
    ctx.beginPath();
    ctx.arc(-2, 4, 3.4, 0, Math.PI * 2);
    ctx.arc(3, 4, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (state.halo > 0.04) {
    const cols = ["#FF8AA8", "#FFE08A", "#9EE7A8", "#8FD4FF", "#D0A8FF"];
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = cols[i];
      ctx.globalAlpha = 0.4 * state.halo;
      ctx.beginPath();
      ctx.arc(0, 70, 78 + i * 4, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function helmet(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, style: Style, frame: number) {
  const b = style.boil ? (hash(frame + 4) - 0.5) * 1.5 : 0;
  rr(ctx, x + b, y, w, h, 28);
  if (style.sketch) {
    ctx.strokeStyle = style.outlineColor;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    hatch(ctx, x, y, w, h);
    return;
  }
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, palette.creamHi);
  g.addColorStop(0.55, style.cream);
  g.addColorStop(1, palette.creamShadow);
  ctx.fillStyle = style.clay ? style.cream : g;
  ctx.fill();
  if (style.outline) {
    ctx.lineWidth = style.outline;
    ctx.strokeStyle = style.outlineColor;
    ctx.stroke();
  }
  ctx.strokeStyle = style.yellow;
  ctx.lineWidth = style.anime ? 7 : 6;
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 22);
  ctx.stroke();
  // rim light
  ctx.strokeStyle = style.rim;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w - 6, y + 18);
  ctx.quadraticCurveTo(x + w - 2, y + h * 0.5, x + w - 8, y + h - 16);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function visor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  state: FilmState,
  style: Style,
  frame: number,
  reflect: string,
) {
  ctx.save();
  if (state.glitch) ctx.translate((frame % 2 ? 4 : -4), 0);
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = palette.visor;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = palette.mint;
  for (let i = 4; i < h; i += 4) ctx.fillRect(x, y + i, w, 1);
  ctx.globalAlpha = 1;
  const gloss = ctx.createLinearGradient(x, y, x + w, y + h);
  gloss.addColorStop(0, "rgba(255,255,255,0.2)");
  gloss.addColorStop(0.42, "rgba(255,255,255,0)");
  ctx.fillStyle = gloss;
  ctx.fillRect(x, y, w, h * 0.55);

  const cute = state.cute;
  const scale = 1 + cute * 0.16;
  const gap = w * 0.23;
  const ey = y + h * 0.52;
  eye(ctx, x + w * 0.5 - gap, ey, scale, state, style, frame);
  eye(ctx, x + w * 0.5 + gap, ey, scale, state, style, frame);

  if (state.expression === "shy" || cute > 0.4) {
    ctx.strokeStyle = palette.blush;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.8;
    for (const sx of [x + 12, x + w - 24]) {
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(sx, y + h * 0.72 + k * 4);
        ctx.lineTo(sx + 10, y + h * 0.72 + k * 4);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  if ((state.expression === "worried" || state.expression === "horrified") && cute < 1.6) {
    ctx.fillStyle = "#D7F1FA";
    ctx.beginPath();
    ctx.ellipse(x + w - 8, y + 6, 3.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (reflect) {
    ctx.globalAlpha = 0.33;
    ctx.fillStyle = palette.mint;
    ctx.font = "9px Inter, sans-serif";
    ctx.fillText(reflect.slice(-16), x + 8, y + h - 8);
    ctx.globalAlpha = 1;
  }
  if (state.glitch) {
    ctx.fillStyle = "rgba(158,196,185,0.55)";
    ctx.fillRect(x, y + h * 0.4, w, 3);
  }
  ctx.restore();
  ctx.restore();
}

function eye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  state: FilmState,
  style: Style,
  frame: number,
) {
  const expr = state.expression;
  const cute = state.cute;
  const horrifiedCute = cute > 0.7 && (expr === "horrified" || expr === "shy");
  let w = 18 * scale;
  let h = 22 * scale;
  if (expr === "worried") {
    w *= 0.78;
    h *= 0.72;
  }
  if (expr === "deadpan") h *= 0.55;
  if (expr === "determined" || expr === "furious") h *= 0.8;
  if (horrifiedCute) {
    w = 24 + cute * 4;
    h = 28 + cute * 5;
  }
  h *= 1 - state.blink * 0.92;
  if (h < 1.4) {
    ctx.strokeStyle = palette.eye;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - w, cy);
    ctx.lineTo(cx + w, cy);
    ctx.stroke();
    return;
  }
  const shake = expr === "horrified" ? Math.sin(frame * 1.9) * 1.3 : 0;
  ctx.save();
  ctx.translate(cx + shake, cy);
  if ((expr === "delighted" || expr === "excited") && cute < 0.4) {
    if (style.anime || expr === "delighted") {
      star(ctx, 0, 0, w, palette.eye);
    } else {
      ctx.strokeStyle = palette.eye;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 4, w * 0.55, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
      return;
    }
  } else {
    ctx.fillStyle = palette.eye;
    ctx.shadowColor = state.furious > 0.4 ? palette.mutedOrange : palette.eye;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  if (expr === "determined" || expr === "furious" || expr === "squint" || expr === "deadpan") {
    ctx.fillStyle = palette.visor;
    const cut = expr === "squint" ? 0.7 : expr === "deadpan" ? 0.5 : 0.38;
    ctx.fillRect(-w - 1, -h - 1, w * 2 + 2, h * cut);
  }
  const pr = horrifiedCute ? 3.2 : expr === "horrified" ? 4.4 : expr === "wonder" ? 7 : 7.2;
  const px = state.gazeX * w * 0.4;
  const py = state.gazeY * h * 0.35;
  ctx.fillStyle = palette.pupil;
  ctx.beginPath();
  ctx.arc(px, py, Math.min(pr, w * 0.42), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(px - pr * 0.32, py - pr * 0.32, Math.max(1.4, pr * 0.28), 0, Math.PI * 2);
  ctx.fill();
  if (cute > 1.8 || style.anime) {
    ctx.beginPath();
    ctx.arc(px + 3, py + 2, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 ? r * 0.38 : r;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function torso(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  style: Style,
  frame: number,
  showPip: boolean,
  hatchOpen = 0,
) {
  const b = style.boil ? (hash(frame + 8) - 0.5) : 0;
  rr(ctx, x + b, y, w, h, 16);
  if (style.sketch) {
    ctx.strokeStyle = style.outlineColor;
    ctx.lineWidth = 1.7;
    ctx.stroke();
    hatch(ctx, x, y, w, h);
  } else {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, palette.creamHi);
    g.addColorStop(0.5, style.cream);
    g.addColorStop(1, palette.creamShadow);
    ctx.fillStyle = g;
    ctx.fill();
    if (style.outline) {
      ctx.strokeStyle = style.outlineColor;
      ctx.lineWidth = style.outline;
      ctx.stroke();
    }
  }
  ctx.strokeStyle = style.yellow;
  ctx.lineWidth = 3.5;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 12);
  ctx.stroke();
  ctx.fillStyle = style.graphite;
  for (const [rx, ry] of [
    [10, 10],
    [w - 10, 10],
    [10, h - 10],
    [w - 10, h - 10],
  ]) {
    ctx.beginPath();
    ctx.arc(x + rx, y + ry, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // warning triangle
  ctx.fillStyle = style.yellow;
  ctx.beginPath();
  ctx.moveTo(x + w - 16, y + 18);
  ctx.lineTo(x + w - 8, y + 32);
  ctx.lineTo(x + w - 24, y + 32);
  ctx.closePath();
  ctx.fill();
  // hatch
  ctx.save();
  ctx.translate(0, -hatchOpen * 18);
  rr(ctx, x + w * 0.5 - 16, y + 28, 32, 26, 5);
  ctx.fillStyle = mix(style.cream, palette.creamDeep, 0.25);
  ctx.fill();
  ctx.strokeStyle = style.yellow;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
  if (showPip) {
    ctx.fillStyle = palette.graphiteDeep;
    ctx.font = "700 13px Inter, sans-serif";
    ctx.fillText("PIP", x + 12, y + 24);
    ctx.save();
    ctx.translate(x + 46, y + 16);
    ctx.rotate(-0.6);
    ctx.fillStyle = palette.mutedOrange;
    ctx.fillRect(0, 0, 2.2, 14);
    ctx.fillRect(5, 0, 2.2, 14);
    ctx.fillRect(10, 0, 2.2, 14);
    ctx.restore();
  }
  if (style.grime > 0.2 && !style.sketch) {
    ctx.fillStyle = palette.dustyBrown;
    ctx.globalAlpha = 0.4 * style.grime;
    for (let i = 0; i < 8; i++) ctx.fillRect(x + hash(i + 2) * w, y + h - 8 - hash(i) * 6, 4, 2);
    ctx.globalAlpha = 1;
  }
}

function drawWheel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, style: Style, fluff: number) {
  ctx.save();
  ctx.translate(x, y);
  if (fluff > 0.05) {
    ctx.fillStyle = `rgba(255, 214, 228, ${0.9 * fluff})`;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, r * 0.48 * fluff, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = style.sketch ? "#2A2622" : palette.tire;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  if (style.outline) {
    ctx.strokeStyle = style.outlineColor;
    ctx.lineWidth = Math.max(1, style.outline * 0.6);
    ctx.stroke();
  }
  ctx.save();
  ctx.rotate(rot);
  ctx.strokeStyle = "#3A3A38";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, (i / 6) * Math.PI * 2, (i / 6) * Math.PI * 2 + 0.4);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = style.plastic ? "#FFE9A0" : style.yellow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  if (style.plastic) {
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.08, -r * 0.08, r * 0.14, r * 0.07, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = palette.graphiteDeep;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function spring(ctx: CanvasRenderingContext2D, x: number, y0: number, y1: number, style: Style) {
  ctx.save();
  ctx.strokeStyle = style.yellow;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const yy = y0 + (y1 - y0) * t;
    const xx = x + Math.sin(t * Math.PI * 5) * 4;
    if (i === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  }
  ctx.stroke();
  ctx.restore();
}

function drawArm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: number,
  state: FilmState,
  style: Style,
  frame: number,
  near: boolean,
) {
  const mode = state.armMode;
  const swing = Math.sin(frame * 0.3 + side) * (state.speed > 40 ? 0.25 : 0.05);
  let sh = 0.15 + swing;
  let el = 0.4;
  let claw: Claw = "open";
  if (mode === "hold" && near) {
    sh = -0.9;
    el = 1.2;
    claw = "pinch";
  } else if (mode === "shield") {
    sh = -1.5;
    el = 0.7;
    claw = "closed";
  } else if (mode === "reach") {
    sh = -2.2;
    el = 0.2;
    claw = "grip";
  } else if (mode === "poke" && near) {
    sh = 0.55;
    el = 0.2;
    claw = "poke";
  } else if (mode === "tuck" && near) {
    sh = -0.4;
    el = 1.1;
    claw = "pinch";
  } else if (mode === "smash" && near) {
    sh = 0.2 + state.enterPulse * 0.8;
    el = 0.15;
    claw = "closed";
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sh);
  limb(ctx, 0, 0, 0, 36, 5, style.graphite);
  joint(ctx, 0, 36, style);
  ctx.translate(0, 36);
  ctx.rotate(el);
  limb(ctx, 0, 0, 0, 30, 4.2, style.graphite);
  joint(ctx, 0, 30, style);
  ctx.translate(0, 30);
  drawClaw(ctx, claw, style);
  ctx.restore();
}

type Claw = "open" | "closed" | "pinch" | "poke" | "grip";

function limb(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, r: number, color: string) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  const len = Math.hypot(x1 - x0, y1 - y0);
  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  rr(ctx, 0, -r, len, r * 2, r);
  ctx.fill();
  ctx.restore();
}
function joint(ctx: CanvasRenderingContext2D, x: number, y: number, style: Style) {
  ctx.fillStyle = style.yellow;
  ctx.beginPath();
  ctx.arc(x, y, 4.2, 0, Math.PI * 2);
  ctx.fill();
}
function drawClaw(ctx: CanvasRenderingContext2D, mode: Claw, style: Style) {
  const spread = mode === "open" ? 0.5 : mode === "pinch" ? 0.14 : mode === "poke" ? 0.05 : 0.28;
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.rotate(i * spread);
    limb(ctx, 0, 0, 14, 2, 2.3, style.graphite);
    ctx.restore();
  }
}

function drawSprout(ctx: CanvasRenderingContext2D, style: Style, glow: number) {
  ctx.save();
  if (glow) {
    ctx.fillStyle = `rgba(198,232,168,${0.35 * glow})`;
    ctx.beginPath();
    ctx.arc(0, -6, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  const world = style.world;
  if (world === "medieval") {
    ctx.fillStyle = style.cream;
    rr(ctx, -7, -2, 14, 10, 3);
    ctx.fill();
    ctx.strokeStyle = style.yellow;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  if (world === "brick") {
    ctx.fillStyle = "#7CBF55";
    rr(ctx, -6, -12, 12, 10, 2);
    ctx.fill();
    ctx.fillStyle = "#B6E38A";
    ctx.beginPath();
    ctx.arc(-2, -12, 2.2, 0, Math.PI * 2);
    ctx.arc(3, -12, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  ctx.strokeStyle = style.sketch ? "#5C564C" : palette.sproutDeep;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(2, -4, 0, -14);
  ctx.stroke();
  ctx.fillStyle = style.sketch ? "#6A645A" : world === "anime" ? "#8BE06C" : palette.sprout;
  ctx.beginPath();
  ctx.ellipse(-6, -6, 6, 3, -0.6, 0, Math.PI * 2);
  ctx.ellipse(6, -8, 5.5, 2.8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  if (world === "water") {
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(8, -16, 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function fur(ctx: CanvasRenderingContext2D, amount: number) {
  ctx.save();
  ctx.globalAlpha = 0.85 * amount;
  ctx.strokeStyle = "#FFF6EE";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const a = Math.PI + (i / 15) * Math.PI;
    const x = Math.cos(a) * 70;
    const y = 80 + Math.sin(a) * 50;
    ctx.beginPath();
    ctx.moveTo(x * 0.85, y);
    ctx.quadraticCurveTo(x, y - 8, x * 0.9, y - 16);
    ctx.stroke();
  }
  ctx.restore();
}

function scratches(ctx: CanvasRenderingContext2D, style: Style) {
  if (style.sketch) return;
  ctx.save();
  ctx.strokeStyle = palette.dustyBrown;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(40, 40);
  ctx.lineTo(52, 48);
  ctx.moveTo(-48, 100);
  ctx.lineTo(-36, 108);
  ctx.stroke();
  ctx.restore();
}

function hatch(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.beginPath();
  rr(ctx, x, y, w, h, 16);
  ctx.clip();
  ctx.strokeStyle = "rgba(60,54,46,0.4)";
  ctx.lineWidth = 1;
  for (let i = -h; i < w + h; i += 6) {
    ctx.beginPath();
    ctx.moveTo(x + i, y + h);
    ctx.lineTo(x + i + h * 0.6, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSide(ctx: CanvasRenderingContext2D, state: FilmState, style: Style, frame: number) {
  const rot = state.dist / 34;
  drawWheel(ctx, -8, 268, 26, rot + 1, style, 0);
  drawWheel(ctx, 24, 266, 32, rot, style, style.fluff);
  ctx.save();
  ctx.translate(0, -state.bounce * 0.3);
  torso(ctx, -30, 156, 78, 84, style, frame, true);
  drawArm(ctx, 16, 168, 1, state, style, frame, true);
  helmet(ctx, -28, 40, 90, 100, style, frame);
  visor(ctx, 8, 58, 46, 60, state, style, frame, "");
  ctx.restore();
}

function drawBack(ctx: CanvasRenderingContext2D, state: FilmState, style: Style, frame: number) {
  const rot = state.dist / 34;
  drawWheel(ctx, -32, 266, 30, rot, style, 0);
  drawWheel(ctx, 32, 266, 30, rot, style, 0);
  ctx.save();
  ctx.translate(0, -state.bounce * 0.3);
  torso(ctx, -50, 156, 100, 86, style, frame, false);
  ctx.strokeStyle = style.graphite;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-18, 176 + i * 7);
    ctx.lineTo(18, 176 + i * 7);
    ctx.stroke();
  }
  ctx.fillStyle = palette.mutedOrange;
  rr(ctx, 16, 168, 18, 24, 3);
  ctx.fill();
  ctx.fillStyle = palette.sprout;
  ctx.beginPath();
  ctx.ellipse(-20, 196, 7, 3.2, -0.4, 0, Math.PI * 2);
  ctx.fill();
  helmet(ctx, -64, 36, 128, 100, style, frame);
  ctx.strokeStyle = style.graphite;
  ctx.strokeRect(-18, 70, 36, 28);
  ctx.restore();
}

function drawPop(ctx: CanvasRenderingContext2D, x: number, y: number, state: FilmState) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.7 + state.popK * 0.45, 0.7 + state.popK * 0.45);
  ctx.font = "700 48px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 6;
  ctx.strokeStyle = palette.graphiteDeep;
  ctx.fillStyle = state.pop === "heart" ? "#F2A0C0" : palette.softYellow;
  const text = state.pop === "heart" ? "♥" : state.pop;
  ctx.strokeText(text, 0, 0);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function lerpN(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

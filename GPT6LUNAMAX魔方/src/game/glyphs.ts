import { CanvasTexture, SRGBColorSpace } from "three";
import type { Ability, AiFace } from "../data/lore";

const SIZE = 160;
const recipes: Record<string, number> = {
  dialog: 0,
  branch: 1,
  code: 2,
  repair: 3,
  toolchain: 4,
  schema: 5,
  lens: 6,
  memory: 7,
  beacon: 8,
  folios: 7,
  quill: 9,
  architecture: 10,
  trace: 1,
  eddy: 11,
  shield: 12,
  slides: 13,
  alignment: 14,
  terminal: 2,
  scan: 6,
  filmstrip: 15,
  waveform: 16,
  horizon: 8,
  pixelcode: 5,
  constellation: 17,
  contour: 18,
  duet: 16,
  relay: 4,
  proof: 19,
  repository: 1,
  sparse: 20,
  toolloop: 4,
  balance: 21,
  openweights: 22,
  distill: 23,
  bilingual: 24,
  moe: 25,
  polyglot: 24,
  visiongrid: 5,
  gui: 26,
  coder: 2,
  scaling: 25,
  grafting: 10,
  sonic: 16,
  index: 8,
  swarm: 17,
  longroute: 18,
  contextvault: 7,
  pipeline: 4,
  shellagent: 26,
  dial: 21,
  projectmap: 10,
  caliper: 14,
  aperture: 6,
  weightsphere: 22,
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function hash(value: string) {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r = 3.1) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function line(ctx: CanvasRenderingContext2D, points: Array<[number, number]>) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function arc(ctx: CanvasRenderingContext2D, radius: number, start = 0, end = Math.PI * 2) {
  ctx.beginPath();
  ctx.arc(0, 0, radius, start, end);
  ctx.stroke();
}

function drawGlyph(ctx: CanvasRenderingContext2D, glyph: string, tone: string) {
  const seed = hash(glyph);
  const variant = (seed % 7) - 3;
  const form = recipes[glyph] ?? 0;
  ctx.save();
  ctx.translate(80 + variant * 1.2, 84);
  ctx.strokeStyle = tone;
  ctx.fillStyle = tone;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = 0.93;

  switch (form) {
    case 0:
      roundRect(ctx, -31, -21, 62, 42, 13);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-9, 20);
      ctx.lineTo(-19, 31);
      ctx.lineTo(-18, 18);
      ctx.stroke();
      dot(ctx, -12, 0, 2.3);
      dot(ctx, 0, 0, 2.3);
      dot(ctx, 12, 0, 2.3);
      break;
    case 1:
      line(ctx, [[-30, 0], [-8, 0], [13, -19]]);
      line(ctx, [[-8, 0], [14, 19]]);
      line(ctx, [[11, -19], [27, -19]]);
      line(ctx, [[11, 19], [27, 19]]);
      dot(ctx, -30, 0, 4);
      dot(ctx, -8, 0, 4);
      dot(ctx, 14, -19, 4);
      dot(ctx, 14, 19, 4);
      break;
    case 2:
      line(ctx, [[-19, -26], [-31, -26], [-31, 26], [-19, 26]]);
      line(ctx, [[19, -26], [31, -26], [31, 26], [19, 26]]);
      line(ctx, [[-11, 0], [12, 0]]);
      dot(ctx, -5, 0, 3.2);
      dot(ctx, 7, 0, 3.2);
      break;
    case 3:
      line(ctx, [[-34, -10], [-15, -10], [-7, 10], [6, 10], [16, -9], [34, -9]]);
      ctx.beginPath();
      ctx.arc(0, -1, 19, Math.PI * 0.1, Math.PI * 0.88);
      ctx.stroke();
      dot(ctx, -34, -10, 3);
      dot(ctx, 34, -9, 3);
      break;
    case 4:
      arc(ctx, 24, -2.35, 0.2);
      arc(ctx, 24, 0.82, 3.35);
      line(ctx, [[-20, -10], [0, -26], [20, -10]]);
      line(ctx, [[-20, 10], [0, 26], [20, 10]]);
      dot(ctx, 0, 0, 4);
      break;
    case 5:
      roundRect(ctx, -29, -29, 58, 58, 8);
      ctx.stroke();
      line(ctx, [[-9, -29], [-9, 29]]);
      line(ctx, [[10, -29], [10, 29]]);
      line(ctx, [[-29, -9], [29, -9]]);
      line(ctx, [[-29, 10], [29, 10]]);
      dot(ctx, variant * 5, -18, 3.4);
      break;
    case 6:
      ctx.beginPath();
      ctx.ellipse(0, 0, 33, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 8 + Math.abs(variant), 0, Math.PI * 2);
      ctx.stroke();
      dot(ctx, 0, 0, 3.5);
      line(ctx, [[-27, 27], [27, -27]]);
      break;
    case 7:
      for (let index = 0; index < 3; index += 1) {
        const y = -22 + index * 22;
        roundRect(ctx, -28 + index * 4, y, 56 - index * 8, 15, 5);
        ctx.stroke();
        line(ctx, [[-17 + index * 3, y + 8], [6, y + 8]]);
      }
      break;
    case 8:
      arc(ctx, 12, -2.2, 2.15);
      arc(ctx, 24, -2.55, 2.5);
      arc(ctx, 34, -2.75, 2.7);
      dot(ctx, 0, 0, 4);
      break;
    case 9:
      ctx.beginPath();
      ctx.moveTo(-24, 27);
      ctx.bezierCurveTo(-33, -9, 7, -39, 25, -27);
      ctx.bezierCurveTo(20, -8, 4, 14, -24, 27);
      ctx.stroke();
      line(ctx, [[-23, 26], [21, -25]]);
      line(ctx, [[-14, 12], [2, 15]]);
      break;
    case 10:
      line(ctx, [[-30, 26], [-30, -2], [-12, -2], [-12, 26]]);
      line(ctx, [[-6, 26], [-6, -21], [13, -21], [13, 26]]);
      line(ctx, [[19, 26], [19, 7], [31, 7], [31, 26]]);
      line(ctx, [[-33, 27], [34, 27]]);
      dot(ctx, 3, -31, 3.4);
      break;
    case 11:
      ctx.beginPath();
      for (let index = 0; index < 86; index += 1) {
        const t = index / 85;
        const radius = 2 + t * 30;
        const angle = t * Math.PI * 4.1 + variant * 0.08;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      dot(ctx, -30, -6, 3.2);
      break;
    case 12:
      line(ctx, [[0, -34], [30, -11], [23, 17], [0, 33], [-23, 17], [-30, -11], [0, -34]]);
      line(ctx, [[-17, -6], [-5, 7], [17, -14]]);
      break;
    case 13:
      roundRect(ctx, -32, -29, 64, 42, 5);
      ctx.stroke();
      line(ctx, [[-23, -17], [-4, -17]]);
      line(ctx, [[-23, -4], [19, -4]]);
      line(ctx, [[-23, 9], [8, 9]]);
      line(ctx, [[-18, 24], [26, 24]]);
      break;
    case 14:
      line(ctx, [[-29, -23], [29, -23]]);
      line(ctx, [[-29, -8], [29, -8]]);
      line(ctx, [[-29, 8], [29, 8]]);
      line(ctx, [[-29, 24], [29, 24]]);
      dot(ctx, -14, -23, 3.5);
      dot(ctx, 14, 8, 3.5);
      break;
    case 15:
      for (let index = -1; index <= 1; index += 1) {
        const x = index * 21;
        roundRect(ctx, x - 8, -28, 16, 56, 3);
        ctx.stroke();
        dot(ctx, x, 0, 3.2);
      }
      line(ctx, [[-37, -36], [37, -36]]);
      line(ctx, [[-37, 36], [37, 36]]);
      break;
    case 16:
      ctx.beginPath();
      for (let index = 0; index <= 60; index += 1) {
        const x = -34 + (index / 60) * 68;
        const y = Math.sin(index * 0.26 + variant * 0.3) * (12 + (index % 4) * 1.2);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      line(ctx, [[-34, 27], [34, 27]]);
      dot(ctx, 0, 0, 3.5);
      break;
    case 17:
      line(ctx, [[0, -32], [9, -9], [33, -8], [14, 7], [21, 31], [0, 17], [-21, 31], [-14, 7], [-33, -8], [-9, -9], [0, -32]]);
      dot(ctx, 0, -32, 3.5);
      dot(ctx, 33, -8, 3.5);
      dot(ctx, -21, 31, 3.5);
      break;
    case 18:
      arc(ctx, 10, 0.1, 5.8);
      arc(ctx, 21, 0.1, 5.8);
      arc(ctx, 32, 0.1, 5.8);
      line(ctx, [[-4, -34], [4, 34]]);
      break;
    case 19:
      line(ctx, [[-28, 24], [0, -28], [29, 24], [-28, 24]]);
      line(ctx, [[-15, 1], [15, 1]]);
      line(ctx, [[-7, -14], [8, 18]]);
      dot(ctx, 0, -28, 4);
      break;
    case 20:
      for (let row = -1; row <= 1; row += 1) {
        for (let column = -1; column <= 1; column += 1) {
          const keep = (row * 7 + column * 3 + seed) % 3 !== 0;
          if (keep) dot(ctx, column * 24, row * 22, row === 0 && column === variant % 2 ? 5 : 3.2);
        }
      }
      roundRect(ctx, -34, -31, 68, 62, 5);
      ctx.stroke();
      break;
    case 21:
      line(ctx, [[0, -28], [0, 18]]);
      line(ctx, [[-26, -10], [26, -10]]);
      line(ctx, [[-22, -10], [-31, 8], [-13, 8], [-22, -10]]);
      line(ctx, [[22, -10], [13, 8], [31, 8], [22, -10]]);
      line(ctx, [[-17, 22], [17, 22], [0, 31], [-17, 22]]);
      dot(ctx, 0, -28, 3.5);
      break;
    case 22:
      line(ctx, [[-20, -30], [-24, -11], [-17, 9], [-15, 30], [15, 30], [17, 9], [24, -11], [20, -30]]);
      line(ctx, [[-16, 5], [-9, 13], [8, 13], [16, 5]]);
      line(ctx, [[-28, -29], [-15, -29]]);
      line(ctx, [[15, -29], [28, -29]]);
      dot(ctx, 0, -1, 3.5);
      break;
    case 23:
      line(ctx, [[-31, -20], [-8, -20], [7, 0], [31, 0]]);
      line(ctx, [[-31, 20], [-8, 20], [7, 0]]);
      roundRect(ctx, -34, -27, 13, 13, 4);
      ctx.stroke();
      roundRect(ctx, -34, 14, 13, 13, 4);
      ctx.stroke();
      dot(ctx, 31, 0, 4);
      break;
    case 24:
      line(ctx, [[-28, -23], [0, -23], [27, -3], [0, 18], [-28, 18]]);
      line(ctx, [[-28, -3], [27, -3]]);
      dot(ctx, -28, -23, 3.5);
      dot(ctx, 27, -3, 4.5);
      dot(ctx, -28, 18, 3.5);
      break;
    case 25:
      dot(ctx, -27, 0, 4.5);
      dot(ctx, 0, -24, 4.5);
      dot(ctx, 0, 24, 4.5);
      dot(ctx, 27, 0, 4.5);
      line(ctx, [[-23, -2], [-4, -22]]);
      line(ctx, [[-23, 2], [-4, 22]]);
      line(ctx, [[4, -22], [23, -2]]);
      line(ctx, [[4, 22], [23, 2]]);
      break;
    case 26:
      roundRect(ctx, -31, -25, 62, 48, 7);
      ctx.stroke();
      line(ctx, [[-18, 15], [-6, -1], [1, 7], [12, -11], [19, -2]]);
      line(ctx, [[9, -21], [23, -21]]);
      dot(ctx, 14, 1, 4);
      break;
    default:
      arc(ctx, 25);
      dot(ctx, 0, 0, 4);
  }

  const marks = 1 + (seed % 3);
  for (let index = 0; index < marks; index += 1) {
    const x = -30 + ((seed >>> (index * 5)) % 60);
    const y = 31 + index * 4;
    dot(ctx, x, y, 1.7);
  }
  ctx.globalAlpha = 0.46;
  ctx.lineWidth = 1.25;
  const tickCount = 2 + (seed % 4);
  const tickOffset = ((seed >>> 9) % 100) / 100 * Math.PI * 2;
  for (let index = 0; index < tickCount; index += 1) {
    const angle = tickOffset + (index / tickCount) * Math.PI * 2;
    const inner = 39;
    const outer = 43;
    line(ctx, [
      [Math.cos(angle) * inner, Math.sin(angle) * inner],
      [Math.cos(angle) * outer, Math.sin(angle) * outer],
    ]);
  }
  ctx.restore();
}

function drawFaceMark(ctx: CanvasRenderingContext2D, faceIndex: number, color: string) {
  ctx.save();
  ctx.translate(80, 27);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (faceIndex === 0) {
    arc(ctx, 6, 0, Math.PI);
    arc(ctx, 6, Math.PI, Math.PI * 2);
    arc(ctx, 10, Math.PI / 2, Math.PI * 1.5);
  } else if (faceIndex === 1) {
    line(ctx, [[0, -9], [3, -3], [9, 0], [3, 3], [0, 9], [-3, 3], [-9, 0], [-3, -3], [0, -9]]);
    dot(ctx, 0, 0, 1.5);
  } else if (faceIndex === 2) {
    line(ctx, [[0, -10], [2, -2], [10, 0], [2, 2], [0, 10], [-2, 2], [-10, 0], [-2, -2], [0, -10]]);
    dot(ctx, 0, 0, 1.6);
  } else if (faceIndex === 3) {
    ctx.beginPath();
    ctx.moveTo(-9, 3);
    ctx.bezierCurveTo(-12, -6, -3, -9, 2, -4);
    ctx.bezierCurveTo(9, -7, 12, 0, 7, 6);
    ctx.bezierCurveTo(2, 10, -5, 8, -9, 3);
    ctx.stroke();
    dot(ctx, 0, 0, 1.4);
  } else if (faceIndex === 4) {
    const gradientMarks = ["#e7a86d", "#d88e8d", "#b19acb", "#8ab2c4"];
    for (let index = 0; index < gradientMarks.length; index += 1) {
      ctx.save();
      ctx.rotate((index / gradientMarks.length) * Math.PI * 2);
      ctx.strokeStyle = gradientMarks[index];
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.bezierCurveTo(2, -6, 6, -3, 9, 0);
      ctx.bezierCurveTo(6, 3, 2, 6, 0, 10);
      ctx.stroke();
      ctx.restore();
    }
    dot(ctx, 0, 0, 1.8);
  } else {
    line(ctx, [[0, -10], [8, -5], [8, 5], [0, 10], [-8, 5], [-8, -5], [0, -10]]);
    line(ctx, [[-8, -5], [8, 5]]);
    line(ctx, [[-8, 5], [8, -5]]);
  }

  ctx.restore();
}

export function createAbilityTexture(face: AiFace, ability: Ability, faceIndex: number) {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is unavailable");

  const shade = face.palette.light;
  const accent = face.palette.accent;
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.strokeStyle = shade;
  ctx.globalAlpha = 0.48;
  ctx.lineWidth = 1.15;
  roundRect(ctx, 8, 8, SIZE - 16, SIZE - 16, 13);
  ctx.stroke();
  ctx.globalAlpha = 0.24;
  line(ctx, [[24, 42], [136, 42]]);
  line(ctx, [[24, 129], [136, 129]]);
  ctx.globalAlpha = 0.9;
  drawFaceMark(ctx, faceIndex, accent);
  drawGlyph(ctx, ability.glyph, shade);
  ctx.globalAlpha = 0.7;
  dot(ctx, 26, 27, 2.1);
  dot(ctx, 134, 27, 2.1);
  ctx.globalAlpha = 1;

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
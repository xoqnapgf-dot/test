export const DURATION = 24;

export type Plate = {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
};

export type Letter = Plate & { opacity: number; reveal: number };

export type Frame = ReturnType<typeof compose>;

const { sin, cos, PI, min, max, exp } = Math;
const clamp = (n: number) => min(1, max(0, n));
const mix = (a: number, b: number, fraction: number) => a + (b - a) * fraction;

function ramp(t: number, start: number, end: number) {
  const n = clamp((t - start) / (end - start));
  return n * n * (3 - 2 * n);
}

function ring(t: number, hits: number[], decay: number) {
  let value = 0;
  for (const hit of hits) {
    if (t >= hit && t - hit < 1) value = exp(-decay * (t - hit));
  }
  return value;
}

function plate(x: number, y: number, width: number, height: number, angle = 0): Plate {
  return { x, y, width, height, angle };
}

function chain(x: number, y: number, length: number, angle: number) {
  return plate(x, y, length, length * (278 / 2720), angle);
}

// The stencils have a 400-unit body inside a 640-unit square. Placement includes
// the margins so a flying stroke can extend past the next character's origin.
export function compose(w: number, h: number, t: number, mouseX: number, mouseY: number) {
  const portrait = w < h * 0.98;
  const unit = min(w, h);
  const beat = ring(t % 4, [0, 0.375, 0.875, 1.25, 1.77, 2, 2.75, 3, 3.25], 11);
  const impact = ring(t, [0, 4, 8, 8.5, 9, 9.5, 10, 14, 16, 20], 7);
  const tear = ring(t, [0, 2.74, 3.95, 6, 7.86, 9.92, 11.74, 13.82, 15.92, 18.75, 19.87, 22.75], 17);
  const solo = t >= 8 && t < 10;
  const soloStep = Math.floor((t - 8) * 2);
  const elapsed = (t % 0.5) * 2;
  const seal = t >= 14 && t < 16;
  const red = ramp(t, 9.84, 10.18) * (1 - ramp(t, 13.79, 14.04));
  const sweepIn = ramp(t, 3.78, 4.16);
  const sweepOut = ramp(t, 4.61, 5.03);
  const sweep = sweepIn - sweepOut;
  const split = ramp(t, 18.66, 18.93) * (1 - ramp(t, 19.83, 20.06));
  const push = ramp(t, 7.5, 8.01) * (1 - ramp(t, 8, 8.23)) +
    ramp(t, 13.58, 14) * (1 - ramp(t, 14, 14.55)) +
    ramp(t, 19.56, 20) * (1 - ramp(t, 20, 20.28));

  const driftX = unit * (0.007 * sin(t * 1.11) + 0.012 * mouseX);
  const driftY = unit * (0.005 * cos(t * 1.73) + 0.009 * mouseY);
  const shake = unit * (0.004 * impact + 0.006 * tear);
  const cx = 0.5 * w + shake * sin(t * 211);
  const cy = 0.478 * h + shake * cos(t * 173);
  const tilt = 0.011 * sin(t * 0.82) - 0.013 * push - 0.043 * sweep;
  const zoom = 0.981 + 0.035 * sin(1.02 * t - 0.85) + 0.012 * beat + 0.059 * impact + 0.031 * sweep;

  const paper = plate(cx - driftX * 0.6, 0.5 * h - driftY * 0.72, 1.05 * w, 1.05 * h);
  const inkZoom = 1.067 + 0.044 * sin(t * 1.76) + impact * 0.15 + 0.13 * push;
  const spatter = plate(cx + driftX * 0.25, 0.5 * h + driftY * 0.5, w * inkZoom, h * inkZoom);
  const travel = (sweepIn + sweepOut - 1) * 1.5 + .16 * (t - 4.37);
  const slash = plate(cx + travel * w, cy - (.012 + travel * .28) * h,
    w * 1.57, h * .842, -Math.atan2(.28 * h, w));

  const chainAngle = Math.atan2((portrait ? 0.24 : 0.34) * h, 0.32 * w);
  const swing = 0.038 * sin(0.98 * t) + 0.03 * impact;
  const depth = Math.hypot(w, h) * (portrait ? 0.48 : 0.59) * (1 + 0.14 * push);
  const pull = unit * (0.015 * sin(1.44 * t) + 0.053 * push + (solo ? 0.072 : 0));
  const links = [
    chain(w * (portrait ? 0.796 : 0.847) + driftX * 1.8, h * (portrait ? 0.087 : 0.117) + driftY * 1.4 - pull,
      depth, chainAngle + swing),
    chain(w * (portrait ? 0.144 : 0.134) + driftX * 1.6, h * (portrait ? 0.873 : 0.881) + driftY * 1.9 + pull,
      depth * 1.15, chainAngle - swing + PI + 0.055),
  ];

  const markUnit = portrait ? min(h * .946, w * 1.409) : min(h * 1.022, w * .963);
  const markScale = markUnit * (solo ? 1.35 - 0.27 * elapsed : seal ? 0.91 + 0.25 * exp(-3 * (t - 14)) :
    0.997 + 0.021 * cos(1.19 * t) + 0.011 * beat + 0.055 * push + 0.1 * impact + 0.36 * split);
  const markY = cy + h * (portrait ? -.016 : .021);
  const mark = plate(cx - driftX, markY - driftY, markScale, markScale * (portrait ? 1.088 : 1),
    (solo ? 0.14 * (1.5 - soloStep) - 0.05 * elapsed : 0.039 * sin(0.91 * t) - 0.024 * mouseX) +
      (seal ? -0.36 * exp(-3 * (t - 14)) : 0.058 * impact) - .28 * split + .16 * sweep);
  const drawMark = seal ? clamp((t - 14) / 1.48) : 1;

  const body = portrait ? min(w * 0.548, h * 0.416) : min(w * 0.272, h * 0.506);
  const tall = portrait ? min(w * 0.656, h * 0.394) : min(w * 0.325, h * 0.516);
  const width = body * (zoom + 0.14 * push + split * .081);
  const height = tall * (zoom + 0.14 * push - split * (portrait ? 0 : .167));
  const letters: Letter[] = [];

  for (let i = 0; i < 4; i++) {
    const step = i - 1.5;
    if (solo) {
      // A two-second run of four single-beat cut-ins, with the previous and
      // next drawings still traveling across the edges of the frame.
      const index = (i - soloStep + 4) % 4;
      const lane = index === 3 ? -1 : index;
      const punch = 0.91 + exp(-8 * elapsed) * 0.32 + 0.085 * elapsed;
      const size = (portrait ? w : unit * 0.86) * (lane === 0 ? punch : 1.38);
      const travel = (lane - 0.32 * ramp(elapsed, 0.72, 1)) * min(w * 0.55, size * 0.76);
      const position = plate(cx + (portrait ? 0 : travel), cy + (portrait ? travel * 1.85 : -travel * 0.1),
        size, size * 1.08, tilt + 0.075 * (0.48 - elapsed));
      letters.push({ ...position, reveal: 1, opacity: lane === 0 ? 1 : 0.09 });
      continue;
    }
    const age = t < 1.5 ? t - i * 0.125 : t >= 16 && t < 17.5 ? t - 16 - Math.floor(i / 2) * 0.25 : 2;
    const reveal = clamp(age / (t < 1.5 ? .425 : .73));
    const entry = exp(-11 * max(0, age));
    const wave = ring(t - i * 0.0625, [4, 6, 10, 12, 18, 20, 22], 7);
    const leave = ramp(t, 23.59 + i * 0.056, 23.927 + i * 0.023);
    const vanish = ramp(t, 13.72 + i * 0.035, 14);
    const flip = seal ? 1 : t < 14 ? vanish : leave;
    const scale = 1 + 0.48 * entry + 0.063 * wave + 0.67 * flip;
    const row = i < 2 ? -1 : 1;
    const inlineX = portrait ? (i % 2 - 0.5) * 0.691 - row * .038 : step * 0.688;
    const inlineY = portrait ? row * 0.376 - (i % 2 - 0.5) * 0.066 : -step * 0.032;
    const hShift = mix(inlineX, (i % 2 - .5) * .686 + row * (portrait ? 0 : .51), split);
    const vShift = mix(inlineY, row * .369 - (i % 2 - .5) * .056, split);
    const pos = plate(
      cx + driftX + (hShift + 0.01 + step * flip * 0.7 - 0.26 * entry) * width,
      cy + driftY - 0.02 * h + (vShift + tilt * hShift + 0.12 * entry - 0.027 * wave) * height,
      width * scale, height * scale,
      tilt - 0.07 * entry + 0.04 * wave * step + 0.13 * flip * step,
    );
    letters.push({ ...pos, reveal, opacity: 1 - flip });
  }

  const tagY = cy + (portrait ? min(h * .377, markUnit * .456) : min(0.23 * h, tall * 0.486));
  const tagIn = t < 8 ? ramp(t, 0.63, 1.24) * (1 - ramp(t, 7.57, 7.93)) :
    t < 14 ? ramp(t, 10.11, 10.61) * (1 - ramp(t, 13.55, 13.88)) :
      ramp(t, 16.82, 17.32) * (1 - ramp(t, 23.46, 23.82)) *
        (1 - ramp(t, 18.54, 18.7) + ramp(t, 20.12, 20.48));

  return {
    w, h, t, beat, red, impact, tear, push, paper, spatter, links, mark, drawMark, letters, sweep, slash,
    tag: { x: cx - driftX * 0.18, y: tagY + driftY * 0.24, opacity: tagIn * (1 - sweep) },
  };
}
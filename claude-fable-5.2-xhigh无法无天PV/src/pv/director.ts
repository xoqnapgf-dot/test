/**
 * 导演 / director — 给定时间 t，算出这一帧的一切：
 * 哪一场、字放在哪、着色器参数、后期强度。
 */
import {
  ADV,
  BAR,
  BEAT,
  HIDDEN,
  SCENES,
  clamp01,
  easeInOutCubic,
  fxAt,
  gridLayout,
  rowLayout,
  sceneIndexAt,
  type Fx,
  type GT,
  type SceneDef,
} from "./timeline";

export interface EndLayout {
  mark: GT;
  G: GT[];
  S: number;
  left: number;
  right: number;
  textY: number;
  wide: boolean;
}

/** final lock-up: [圈无] 无法无天 */
export function endLayout(asp: number): EndLayout {
  const rowK = 1 + 3 * ADV;
  if (asp >= 1.25) {
    const S = Math.min(0.25, (0.9 * asp) / (1.7 + 0.35 + rowK));
    const M = 1.7 * S;
    const rowW = S * rowK;
    const total = M + 0.35 * S + rowW;
    const x0 = -total / 2;
    const cy = -0.085;
    const left = x0 + M + 0.35 * S;
    return {
      mark: { x: x0 + M / 2, y: cy, s: M, r: 0 },
      G: rowLayout(S, left + rowW / 2, cy - 0.17 * S, 0),
      S,
      left,
      right: x0 + total,
      textY: cy + 0.66 * S,
      wide: true,
    };
  }
  const S = Math.min(0.14, (asp * 0.88) / rowK);
  const M = Math.min(0.36, asp * 0.66);
  const my = -0.2;
  const cy = my + M * 0.5 + S * 0.74;
  const rowW = S * rowK;
  return {
    mark: { x: 0, y: my, s: M, r: 0 },
    G: rowLayout(S, 0, cy, 0),
    S,
    left: -rowW / 2,
    right: rowW / 2,
    textY: cy + 0.84 * S,
    wide: false,
  };
}

export interface FrameInput {
  t: number;
  clock: number;
  w: number;
  h: number;
  dpr: number;
  mouseX: number;
  mouseY: number;
  mouseAct: number;
  noGL: boolean;
  reduce: boolean;
  playing: boolean;
}

export interface Frame extends FrameInput {
  asp: number;
  si: number;
  scene: SceneDef;
  /** seconds since scene start */
  lt: number;
  prog: number;
  beatPh: number;
  fx: Fx;
  // ---- shader side
  sh: number;
  pal: number;
  bg: number[];
  G: GT[];
  rev: number[];
  age: number[];
  mark: GT;
  P: number[];
  cut: number[];
  burn: number;
  end: EndLayout | null;
}

const V_INK = [0.043, 0.039, 0.035];
const V_BONE = [0.925, 0.898, 0.835];

export function buildFrame(inp: FrameInput): Frame {
  const { t, w, h } = inp;
  const asp = w / h;
  const si = sceneIndexAt(t);
  const scene = SCENES[si];
  const lt = t - scene.startBar * BAR;
  const prog = clamp01(lt / (scene.bars * BAR));
  const beatF = t / BEAT;
  const beatPh = beatF - Math.floor(beatF);
  const fx = fxAt(t);
  if (inp.reduce) {
    fx.shake *= 0.15;
    fx.glitch *= 0.15;
    fx.flash *= 0.3;
    fx.punch *= 0.35;
    fx.rgb = Math.min(fx.rgb, 0.4);
  }

  const wide = asp >= 1.2;
  const fitRow = (max: number, margin = 0.9) => Math.min(max, (asp * margin) / (1 + 3 * ADV));
  const fitGrid = (max: number) => Math.min(max, asp * 0.44);

  let sh = 0;
  let pal = 0;
  let bg = V_INK;
  let G: GT[] = [HIDDEN, HIDDEN, HIDDEN, HIDDEN];
  const rev = [1, 1, 1, 1];
  const age = [9, 9, 9, 9];
  const P = [0, 0, 0, 0];
  const cut = [0, 0, 0];
  let burn = -1;
  let mark: GT = HIDDEN;
  let end: EndLayout | null = null;

  switch (scene.id) {
    case "law":
      bg = V_BONE;
      break;

    case "spray": {
      sh = 1;
      const zoom = 1 + 0.06 * prog;
      G = wide ? rowLayout(fitRow(0.36) * zoom, 0, -0.035, -0.07) : gridLayout(fitGrid(0.38) * zoom, 0, -0.03, -0.07);
      for (let i = 0; i < 4; i++) {
        const st = i * 3 * BEAT;
        rev[i] = clamp01((lt - st) / 0.7);
        age[i] = Math.max(0, lt - st - 0.55);
      }
      break;
    }

    case "riot": {
      const lb = Math.min(7, Math.floor(lt / BAR));
      const q = lt - lb * BAR;
      if (lb < 2 || lb === 7) {
        // 等距线冲击波
        sh = 2;
        pal = lb === 0 ? 0 : lb === 1 ? 1 : 2;
        const zoom = lb === 7 ? 1 + 0.14 * (q / BAR) : 1 + 0.05 * (lt / (2 * BAR));
        G = wide ? rowLayout(fitRow(0.33) * zoom, 0, -0.025, -0.07) : gridLayout(fitGrid(0.38) * zoom, 0, -0.02, -0.07);
        const unit = lb === 7 ? BEAT : BAR / 2;
        const kf = lt / unit;
        const kb = Math.floor(kf);
        const ph = kf - kb;
        cut[0] = lb % 2 ? 0.42 : -0.5;
        cut[1] = 0;
        cut[2] = (kb % 2 ? 1 : -1) * (0.012 + 0.07 * Math.exp(-ph * 6));
      } else if (lb < 4) {
        // 回声隧道
        sh = 3;
        G = wide ? rowLayout(fitRow(0.2), 0, -0.008, 0) : gridLayout(fitGrid(0.26), 0, 0, 0);
        P[0] = -0.05;
      } else if (lb < 6) {
        // 旗
        sh = 4;
        G = gridLayout(Math.min(0.4, asp * 0.44), 0, -0.02, -0.08);
      }
      break;
    }

    case "end": {
      sh = 5;
      end = endLayout(asp);
      burn = lt < 1.5 ? clamp01(lt / 1.5) : -1;
      P[2] = easeInOutCubic(clamp01((lt - 0.5) / 1.1));
      const mg = lt - BAR;
      P[3] = mg >= 0 ? 1 : 0;
      mark = { ...end.mark, s: end.mark.s * (1 + (mg >= 0 ? 0.16 * Math.exp(-mg * 9) : 0)) };
      G = end.G.map((g, i) => {
        const a = lt - (2 * BAR + i * BEAT);
        return a < 0 ? HIDDEN : { ...g, s: g.s * (1 + 0.3 * Math.exp(-a * 10)) };
      });
      P[0] = inp.playing ? 1 : 0;
      P[1] = clamp01((lt - 2.2) / 2.5);
      break;
    }

    default:
      break;
  }

  return { ...inp, asp, si, scene, lt, prog, beatPh, fx, sh, pal, bg, G, rev, age, mark, P, cut, burn, end };
}

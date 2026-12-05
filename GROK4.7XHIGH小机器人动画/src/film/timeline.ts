/**
 * Frame-accurate shot list for a 50.000s / 30fps / 1500-frame loop.
 * 120 BPM, 25 bars of 4/4. Picture hard-cuts; the musical pad is
 * phase-locked so the seam can loop.
 *
 * Camera intent (from the shot, not from a move list):
 * Acts 1–2 stay on a locked low track so the only change is the world.
 * The deadpan is a held reaction. The climb is a tilt-up that keeps
 * Pip and the box in one shot. The ending is a dolly-out whose
 * destination is a specific place: a phone, a bench, another Pip.
 */

export const FPS = 30;
export const FRAMES = 1500;
export const DURATION = FRAMES / FPS;

export const SEGS = [
  ["roll", 66],
  ["regenAnime", 11],
  ["anime", 40],
  ["regenClay", 11],
  ["clay", 40],
  ["regenMed", 11],
  ["med", 50],
  ["regenBrick", 11],
  ["brick", 40],
  ["regenWater", 11],
  ["water", 42],
  ["regenSketch", 11],
  ["sketch", 70],
  ["regenBase", 11],
  ["lookup", 46],
  ["typeCine", 72],
  ["cine", 109],
  ["typeBoom", 48],
  ["boom", 36],
  ["deadpan", 30],
  ["recoil", 48],
  ["typeCute", 86],
  ["stage1", 48],
  ["stage2", 36],
  ["stage3", 72],
  ["shatter", 26],
  ["tuck", 64],
  ["race", 74],
  ["typeOut", 64],
  ["enter", 14],
  ["freeze", 30],
  ["reveal", 130],
  ["loop", 42],
] as const;

export type SegName = (typeof SEGS)[number][0];

export type WorldId =
  | "base"
  | "anime"
  | "clay"
  | "medieval"
  | "brick"
  | "water"
  | "sketch";

export type Expression =
  | "curious"
  | "shy"
  | "excited"
  | "worried"
  | "determined"
  | "delighted"
  | "deadpan"
  | "horrified"
  | "furious"
  | "wonder"
  | "squint"
  | "soft";

export type ArmMode =
  | "hold"
  | "shield"
  | "reach"
  | "poke"
  | "tuck"
  | "smash"
  | "idle";

export interface Markers {
  end: number;
  roll: number;
  regenAnime: number;
  anime: number;
  regenClay: number;
  clay: number;
  regenMed: number;
  med: number;
  regenBrick: number;
  brick: number;
  regenWater: number;
  water: number;
  regenSketch: number;
  sketch: number;
  regenBase: number;
  lookup: number;
  typeCine: number;
  cine: number;
  typeBoom: number;
  boom: number;
  deadpan: number;
  recoil: number;
  typeCute: number;
  stage1: number;
  stage2: number;
  stage3: number;
  shatter: number;
  tuck: number;
  race: number;
  typeOut: number;
  enter: number;
  freeze: number;
  reveal: number;
  loop: number;
}

export function markers(): Markers {
  const m = { end: 0 } as Markers;
  let f = 0;
  for (const [name, dur] of SEGS) {
    (m as unknown as Record<string, number>)[name] = f;
    f += dur;
  }
  m.end = f;
  return m;
}

export const M = markers();
/** Prompt box finishes fading in a little after Pip looks up. */
export const BOX_IN = M.lookup + 18;

export function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smooth(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function easeOut(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) * (1 - x);
}

export function easeInOut(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export function segAt(frame: number): { name: SegName; start: number; local: number; dur: number } {
  let f = 0;
  for (const [name, dur] of SEGS) {
    if (frame < f + dur) return { name, start: f, local: frame - f, dur };
    f += dur;
  }
  const last = SEGS[SEGS.length - 1];
  return { name: last[0], start: f - last[1], local: last[1] - 1, dur: last[1] };
}

const REGENS: { at: number; from: WorldId; to: WorldId; dur: number; seed: number }[] = [
  { at: M.regenAnime, from: "base", to: "anime", dur: 11, seed: 3 },
  { at: M.regenClay, from: "anime", to: "clay", dur: 11, seed: 11 },
  { at: M.regenMed, from: "clay", to: "medieval", dur: 11, seed: 19 },
  { at: M.regenBrick, from: "medieval", to: "brick", dur: 11, seed: 29 },
  { at: M.regenWater, from: "brick", to: "water", dur: 11, seed: 41 },
  { at: M.regenSketch, from: "water", to: "sketch", dur: 11, seed: 53 },
  { at: M.regenBase, from: "sketch", to: "base", dur: 11, seed: 67 },
];

export interface FilmState {
  frame: number;
  seg: SegName;
  local: number;
  world: WorldId;
  nextWorld: WorldId;
  regen: number;
  regenSeed: number;
  glitch: number;
  half: number;
  loopFlicker: number;

  dist: number;
  speed: number;
  bounce: number;
  skid: number;
  air: number;
  climb: number;
  onBox: number;

  facing: number;
  lean: number;
  headTilt: number;
  headTurn: number;
  blink: number;
  expression: Expression;
  gazeX: number;
  gazeY: number;
  antenna: number;
  flag: number;
  cute: number;
  furious: number;
  hatch: number;
  sprout: number;
  armMode: ArmMode;
  pop: "" | "?" | "!!" | "heart";
  popK: number;

  shake: number;
  zoom: number;
  look: number;
  letterbox: number;
  grade: number;
  pastel: number;

  prompt: string;
  promptOp: number;
  promptScale: number;
  cursorOn: boolean;
  enterPulse: number;

  flare: number;
  leaf: number;
  booms: number;
  closeBoom: number;
  confetti: number;
  shatter: number;
  halo: number;
  freeze: number;
  reveal: number;
  loopT: number;
  secondText: string;
  secondGaze: number;
  secondAnt: number;
  secondBlink: number;
}

const ANT: Record<Expression, number> = {
  curious: 16,
  delighted: 24,
  excited: 20,
  wonder: 30,
  worried: -18,
  determined: 8,
  deadpan: -30,
  horrified: -6,
  furious: 2,
  squint: 18,
  shy: -4,
  soft: 3,
};

function expressionFor(name: SegName, local: number): Expression {
  switch (name) {
    case "roll":
      return "curious";
    case "regenAnime":
    case "regenClay":
    case "regenMed":
    case "regenBrick":
    case "regenWater":
    case "regenSketch":
      return "worried";
    case "anime":
      return "delighted";
    case "clay":
      return local < 18 ? "excited" : "curious";
    case "med":
      return "curious";
    case "brick":
    case "water":
      return "worried";
    case "sketch":
      return local < 36 ? "worried" : "determined";
    case "regenBase":
    case "lookup":
    case "typeCine":
      return "wonder";
    case "cine":
      return "squint";
    case "typeBoom":
      return local < 24 ? "curious" : "deadpan";
    case "boom":
    case "deadpan":
      return "deadpan";
    case "recoil":
      return "horrified";
    case "typeCute":
      return "worried";
    case "stage1":
      return local < 26 ? "shy" : "horrified";
    case "stage2":
    case "stage3":
      return "horrified";
    case "shatter":
      return "furious";
    case "tuck":
      return "soft";
    default:
      return "determined";
  }
}

function armFor(name: SegName, local: number): ArmMode {
  if (name === "recoil") return "shield";
  if (name === "tuck") return local < 40 ? "tuck" : "idle";
  if (name === "race") return local > 36 ? "reach" : "idle";
  if (name === "typeOut") return "poke";
  if (name === "enter") return local < 8 ? "smash" : "poke";
  if (
    name === "shatter" ||
    name === "freeze" ||
    name === "reveal" ||
    name === "loop" ||
    name === "deadpan" ||
    name === "boom"
  ) {
    return "idle";
  }
  if (name === "cine" || name === "lookup" || name === "typeCine") return "hold";
  return "hold";
}

function delaysFor(script: string, slow: boolean): number[] {
  return [...script].map((ch, i) => {
    if (ch === "\b") return slow ? 4 : 3;
    if (ch === " ") return slow ? 8 : 5;
    if (ch === ".") return 6;
    const jitter = i % 4 === 0 ? 2 : i % 4 === 2 ? 1 : 0;
    return (slow ? 5 : 2) + jitter;
  });
}

function stepsAt(frame: number, start: number, script: string, slow: boolean): number {
  const ds = delaysFor(script, slow);
  let f = start;
  let steps = 0;
  for (const d of ds) {
    if (frame < f + d) break;
    f += d;
    steps++;
  }
  return steps;
}

function applyScript(base: string, script: string, steps: number): string {
  let s = base;
  const n = Math.max(0, Math.min(script.length, steps));
  for (let i = 0; i < n; i++) {
    const ch = script[i];
    if (ch === "\b") s = s.slice(0, -1);
    else s += ch;
  }
  return s;
}

const CINE_SCRIPT = "make it more cinematci\b\bic";
const BOOM_SCRIPT = "add explosions";
const CUTE_SCRIPT = "make the protagonist more adorable";
const MORE_SCRIPT = "more.";
const MORE2 = "MORE.";
const OUT_SCRIPT = "\b\b\b\b\blet me out";

function promptAt(frame: number): { text: string; scale: number } {
  if (frame < BOX_IN) return { text: "", scale: 1 };
  if (frame < M.cine) {
    return { text: applyScript("", CINE_SCRIPT, stepsAt(frame, M.typeCine, CINE_SCRIPT, false)), scale: 1 };
  }
  if (frame < M.typeBoom) return { text: "make it more cinematic", scale: 1 };
  if (frame < M.boom) {
    return { text: applyScript("", BOOM_SCRIPT, stepsAt(frame, M.typeBoom, BOOM_SCRIPT, false)), scale: 1 };
  }
  if (frame < M.typeCute) return { text: "add explosions", scale: 1 };
  if (frame < M.stage1) {
    return { text: applyScript("", CUTE_SCRIPT, stepsAt(frame, M.typeCute, CUTE_SCRIPT, false)), scale: 1 };
  }
  if (frame < M.stage2) return { text: "make the protagonist more adorable", scale: 1 };
  if (frame < M.stage3) {
    const text = applyScript("", MORE_SCRIPT, stepsAt(frame, M.stage2, MORE_SCRIPT, false));
    return { text: text || "more.", scale: 1.22 };
  }
  if (frame < M.typeOut) return { text: MORE2, scale: 1.55 };
  const typed = applyScript(MORE2, OUT_SCRIPT, stepsAt(frame, M.typeOut, OUT_SCRIPT, true));
  return { text: typed, scale: 1.15 };
}

function blinkAt(frame: number): number {
  const starts = [18, 96, 154, 214, 268, 336, 402, 470, 610, 804, 892, 1040, 1110, 1188, 1260, 1410];
  for (const s of starts) {
    const d = frame - s;
    if (d >= 0 && d < 5) {
      if (d < 2) return d / 2;
      if (d < 3) return 1;
      return 1 - (d - 3) / 2;
    }
  }
  return 0;
}

function worldAt(frame: number): { world: WorldId; next: WorldId; regen: number; seed: number; glitch: number; half: number } {
  let world: WorldId = "base";
  let next: WorldId = "base";
  let regen = 0;
  let seed = 1;
  for (const r of REGENS) {
    if (frame >= r.at + r.dur) {
      world = r.to;
      next = r.to;
      regen = 0;
    } else if (frame >= r.at) {
      world = r.from;
      next = r.to;
      regen = (frame - r.at) / r.dur;
      seed = r.seed;
    }
  }
  const glitch = regen > 0.72 && regen < 0.95 ? 1 : 0;
  const half = regen > 0.48 && regen < 0.78 ? 1 : 0;
  return { world, next, regen, seed, glitch, half };
}

function cuteAt(name: SegName, local: number): number {
  if (name === "stage1") return smooth(local / 18);
  if (name === "stage2") return 1 + smooth(local / 14);
  if (name === "stage3") return 2 + smooth(local / 16);
  if (name === "shatter") return 3 * (1 - easeOut(local / 10));
  return 0;
}

let CACHE: FilmState[] | null = null;

export function getState(frame: number): FilmState {
  if (!CACHE) CACHE = build();
  const f = ((frame % FRAMES) + FRAMES) % FRAMES;
  return CACHE[f];
}

function build(): FilmState[] {
  if (M.end !== FRAMES) {
    throw new Error(`Timeline is ${M.end} frames, expected ${FRAMES}`);
  }
  const out: FilmState[] = [];
  let dist = 380;
  let bounce = 0;
  let bvel = 0;
  let ant = 12;
  let antV = 0;
  let turn = 0;
  let lean = 0;
  let leanV = 0;

  for (let frame = 0; frame < FRAMES; frame++) {
    const seg = segAt(frame);
    const w = worldAt(frame);
    const expr = expressionFor(seg.name, seg.local);

    let speed = 0;
    if (frame < M.sketch + 36) {
      speed = 540 + Math.sin(frame * 0.17) * 24;
    } else if (frame < M.sketch + 56) {
      const t = (frame - (M.sketch + 36)) / 20;
      speed = 540 * (1 - easeOut(t));
    } else if (frame >= M.race && frame < M.race + 28) {
      speed = 200 + easeOut((frame - M.race) / 28) * 760;
    } else if (frame >= M.race + 28 && frame < M.race + 52) {
      const t = (frame - M.race - 28) / 24;
      speed = 960 * (1 - t);
    }
    dist += speed / FPS;

    if (frame === M.sketch + 52) bvel = -7.5;
    if (frame === M.race + 50) bvel = -5;
    const breathe = speed > 40 ? Math.sin(frame * 0.45) * 2.2 : Math.sin(frame * 0.12) * 1.1;
    const targetB = breathe + (seg.name === "sketch" && seg.local > 36 && seg.local < 52 ? -4 : 0);
    bvel += (targetB - bounce) * 0.2;
    bvel *= 0.74;
    bounce += bvel;

    let antTarget = ANT[expr];
    if (seg.name === "med" && seg.local > 14 && seg.local < 36) antTarget = -32;
    if (seg.name === "cine") antTarget = 20 + Math.sin(frame * 0.8) * 10;
    if (seg.name === "shatter" || expr === "furious") antTarget = 6;
    const twitch = frame % 113 === 0 ? 6 : 0;
    antV += (antTarget - ant) * 0.14 + twitch * 0.15;
    if (expr === "furious" || seg.name === "shatter") antV += Math.sin(frame * 1.7) * 1.4;
    antV *= 0.78;
    ant += antV;
    const flag = Math.sin(frame * (seg.name === "water" ? 0.08 : 0.35) + ant) * (seg.name === "cine" ? 0.7 : 0.28) + ant * 0.02;

    const turnTarget = frame >= M.boom + 18 && frame < M.recoil + 4 ? 1 : 0;
    turn += (turnTarget - turn) * (turnTarget > turn ? 0.16 : 0.28);

    const leanTarget = speed > 500 ? 0.06 : seg.name === "recoil" ? -0.14 : seg.name === "race" ? 0.1 : 0;
    leanV += (leanTarget - lean) * 0.12;
    leanV *= 0.8;
    lean += leanV;

    const pop =
      seg.name === "med" && seg.local > 16 && seg.local < 42
        ? "?"
        : seg.name === "anime" && seg.local > 6 && seg.local < 28
          ? "heart"
          : seg.name === "recoil" && seg.local > 2 && seg.local < 34
            ? "!!"
            : "";
    const popK = pop === "?" ? smooth((seg.local - 16) / 6) : pop === "!!" ? smooth((seg.local - 2) / 4) : pop === "heart" ? smooth((seg.local - 6) / 5) : 0;

    let air = 0;
    if (seg.name === "race" && seg.local >= 24 && seg.local <= 50) {
      const t = (seg.local - 24) / 26;
      air = Math.sin(t * Math.PI) * 150;
    }
    const climb = seg.name === "race" ? smooth(clamp((seg.local - 36) / 34, 0, 1)) : frame >= M.typeOut ? 1 : 0;
    const onBox = frame < M.race + 40 ? 0 : frame >= M.typeOut ? 1 : smooth((frame - (M.race + 40)) / 30);

    const look =
      frame < M.lookup
        ? 0
        : frame < M.cine
          ? smooth((frame - M.lookup) / 30) * 0.42
          : frame < M.race
            ? 0.42
            : 0.42 + smooth(clamp((frame - M.race) / 50, 0, 1)) * 0.7;

    const letterbox =
      frame < M.cine
        ? 0
        : frame < M.cine + 8
          ? easeOut((frame - M.cine) / 8)
          : frame < M.typeBoom
            ? 1
            : frame < M.typeBoom + 14
              ? 1 - easeOut((frame - M.typeBoom) / 14)
              : 0;

    const grade =
      frame < M.cine ? 0 : frame < M.typeBoom ? smooth((frame - M.cine) / 10) : frame < M.boom ? 1 - (frame - M.typeBoom) / (M.boom - M.typeBoom) : 0;

    const cute = cuteAt(seg.name, seg.local);
    const pastel = cute > 1 ? smooth((cute - 1) / 1.2) : 0;
    const furious = seg.name === "shatter" || seg.name === "tuck" ? (seg.name === "shatter" ? 1 : 0.4) : seg.name === "race" || seg.name === "typeOut" || seg.name === "enter" ? 0.85 : 0;
    const hatch =
      seg.name === "tuck"
        ? seg.local < 16
          ? smooth(seg.local / 16)
          : seg.local < 44
            ? 1
            : 1 - smooth((seg.local - 44) / 16)
        : 0;
    const sprout = frame < M.tuck + 28 ? 0 : frame < M.tuck + 46 ? smooth((frame - (M.tuck + 28)) / 18) : 1;

    let gazeX = 0;
    let gazeY = expr === "wonder" || expr === "curious" ? -0.28 : expr === "deadpan" ? 0.02 : expr === "worried" ? -0.08 : 0;
    if (seg.name === "stage1" && seg.local > 18) {
      gazeY = 0.42;
      gazeX = 0.05;
    }
    if (seg.name === "cine") gazeY = -0.05;
    if (expr === "shy") {
      gazeX = -0.34;
      gazeY = 0.2;
    }
    if (seg.name === "typeOut" || seg.name === "enter") gazeY = 0.22;

    const pr = promptAt(frame);
    const promptOp = frame < BOX_IN ? 0 : frame < BOX_IN + 16 ? smooth((frame - BOX_IN) / 16) : 1;
    const typing = seg.name === "typeCine" || seg.name === "typeBoom" || seg.name === "typeCute" || seg.name === "stage2" || seg.name === "typeOut";
    const cursorOn = typing ? true : Math.floor(frame / 8) % 2 === 0;

    let enterPulse = 0;
    for (const ef of [M.cine, M.boom, M.stage1, M.enter + 8]) {
      const d = frame - ef;
      if (d >= 0 && d < 10) enterPulse = Math.max(enterPulse, 1 - d / 10);
    }

    const flare = grade;
    const leaf = seg.name === "cine" ? clamp((seg.local - 18) / 70, 0, 1) : 0;
    const booms = seg.name === "boom" ? seg.local / 36 : seg.name === "deadpan" ? 1 : seg.name === "recoil" ? 1 : 0;
    const closeBoom = seg.name === "recoil" && seg.local < 16 ? seg.local / 16 : 0;
    const confetti = seg.name === "stage3" ? smooth(seg.local / 12) : seg.name === "shatter" ? 1 - seg.local / 26 : 0;
    const shatter = seg.name === "shatter" ? 1 - smooth(seg.local / 18) : 0;
    const halo = cute > 2.2 ? smooth((cute - 2.2) / 0.8) : 0;

    const freeze = frame >= M.freeze ? 1 : 0;
    const reveal = frame < M.reveal ? 0 : frame < M.loop ? smooth((frame - M.reveal) / (M.loop - M.reveal)) : 1;
    const loopT = frame < M.loop ? 0 : (frame - M.loop) / (FRAMES - M.loop);

    let secondText = "";
    if (frame >= M.loop + 4) {
      secondText = applyScript("", "make it more cinematic", stepsAt(frame, M.loop + 4, "make it more cinematic", false));
    }
    const secondGaze = frame < M.loop + 14 ? 0 : smooth((frame - (M.loop + 14)) / 16);
    const secondAnt = frame < M.loop + 18 ? -12 : lerp(-12, 22, smooth((frame - (M.loop + 18)) / 12));
    const sb = frame - (M.reveal + 70);
    const secondBlink = sb >= 0 && sb < 6 ? (sb < 2 ? sb / 2 : sb < 3 ? 1 : 1 - (sb - 3) / 3) : 0;

    const skid = seg.name === "sketch" && seg.local > 34 ? clamp((seg.local - 34) / 18, 0, 1) * (1 - clamp((seg.local - 56) / 14, 0, 1)) : 0;

    const shake =
      freeze && frame < M.reveal
        ? 0
        : (seg.name === "boom" ? 5 : 0) +
          (closeBoom > 0 ? 12 * (1 - closeBoom) : 0) +
          (seg.name === "stage3" && seg.local < 8 ? 7 : 0) +
          (seg.name === "shatter" && seg.local < 8 ? 9 : 0) +
          (enterPulse > 0.6 ? 4 : 0) +
          (w.regen > 0 ? 2.2 : 0) +
          (seg.name === "tuck" || seg.name === "freeze" || seg.name === "reveal" ? 0.25 : 0.7);

    const zoom =
      seg.name === "deadpan"
        ? 1.08
        : seg.name === "typeOut" || seg.name === "enter"
          ? 1.12
          : seg.name === "recoil"
            ? 1.04
            : 1;

    out.push({
      frame,
      seg: seg.name,
      local: seg.local,
      world: w.world,
      nextWorld: w.next,
      regen: w.regen,
      regenSeed: w.seed,
      glitch: w.glitch,
      half: w.half,
      loopFlicker: frame < 7 ? 1 - frame / 7 : 0,
      dist,
      speed,
      bounce,
      skid,
      air,
      climb,
      onBox,
      facing: 1,
      lean,
      headTilt: -lean * 0.8 + (expr === "wonder" ? -0.18 : expr === "deadpan" ? 0.02 : gazeY * 0.08),
      headTurn: turn,
      blink: blinkAt(frame),
      expression: expr,
      gazeX,
      gazeY,
      antenna: ant,
      flag,
      cute,
      furious,
      hatch,
      sprout,
      armMode: frame < M.tuck + 40 && armFor(seg.name, seg.local) === "idle" ? "hold" : armFor(seg.name, seg.local),
      pop,
      popK,
      shake,
      zoom,
      look,
      letterbox,
      grade: clamp(grade, 0, 1),
      pastel,
      prompt: pr.text,
      promptOp,
      promptScale: pr.scale,
      cursorOn,
      enterPulse,
      flare,
      leaf,
      booms,
      closeBoom,
      confetti,
      shatter,
      halo,
      freeze,
      reveal,
      loopT,
      secondText,
      secondGaze,
      secondAnt,
      secondBlink,
    });
  }
  return out;
}

export function fxFrame(frame: number): number {
  return frame >= M.freeze ? M.freeze : frame;
}

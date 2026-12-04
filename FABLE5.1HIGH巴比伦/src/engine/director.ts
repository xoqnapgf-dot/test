import { Group, Item } from "./core";
import { easeInOut, lerp } from "./math";

export interface Act {
  id: string;
  t0: number;
  t1: number;
  /** lead-in silence before first stroke */
  lead: number;
}

// Timeline (seconds). Total 152 s.
export const ACTS: Act[] = [
  { id: "construct", t0: 2.5, t1: 13.5, lead: 0.4 },
  { id: "ziggurat", t0: 13.5, t1: 27.5, lead: 0.5 },
  { id: "gate", t0: 27.5, t1: 42.5, lead: 0.5 },
  { id: "gardens", t0: 42.5, t1: 53.5, lead: 0.5 },
  { id: "foreground", t0: 53.5, t1: 64.5, lead: 0.4 },
  { id: "transition", t0: 64.5, t1: 68.5, lead: 0 },
  { id: "wash-sky", t0: 68.5, t1: 79.5, lead: 0.6 },
  { id: "wash-ground", t0: 79.5, t1: 88.5, lead: 0.3 },
  { id: "wash-buildings", t0: 88.5, t1: 100.5, lead: 0.3 },
  { id: "wash-foreground", t0: 100.5, t1: 107.5, lead: 0.3 },
  { id: "detail-gate", t0: 107.5, t1: 120.5, lead: 0.8 },
  { id: "detail-left", t0: 120.5, t1: 129.5, lead: 0.6 },
  { id: "detail-fore", t0: 129.5, t1: 138.5, lead: 0.5 },
  { id: "finale", t0: 138.5, t1: 152, lead: 1.2 },
];
export const TOTAL = 152;
export const actById = (id: string) => ACTS.find((a) => a.id === id)!;

export const PHASE = {
  sketchEnd: actById("foreground").t1,
  transitionEnd: actById("transition").t1,
  washEnd: actById("wash-foreground").t1,
  detailEnd: actById("detail-fore").t1,
};

/** assign t0/t1 for all groups and items */
export function schedule(groups: Group[]): Item[] {
  const all: Item[] = [];
  for (const act of ACTS) {
    const gs = groups.filter((g) => g.act === act.id && g.items.length > 0);
    if (gs.length === 0) continue;
    const rests = gs.reduce((s, g) => s + g.rest, 0) - gs[gs.length - 1].rest * 0.5;
    const tail = act.id === "finale" ? 9 : 0.3; // finale: seal is quick, rest is music
    const avail = Math.max(1, act.t1 - act.t0 - act.lead - rests - tail);
    const weights = gs.map((g) => g.cost / g.speed);
    const sumW = weights.reduce((s, w) => s + w, 0) || 1;
    let t = act.t0 + act.lead;
    gs.forEach((g, gi) => {
      const dur = (avail * weights[gi]) / sumW;
      g.t0 = t;
      g.t1 = t + dur;
      // items sequential within the group, proportional to cost, tiny gaps between strokes
      const n = g.items.length;
      const gap = Math.min(0.06, (dur * 0.12) / Math.max(1, n));
      const inner = dur - gap * (n - 1);
      const sumC = g.items.reduce((s, it) => s + it.cost, 0) || 1;
      let tt = t;
      for (const it of g.items) {
        const d = Math.max(0.02, (inner * it.cost) / sumC);
        it.t0 = tt;
        it.t1 = tt + d;
        tt += d + gap;
        all.push(it);
      }
      t = g.t1 + g.rest;
    });
  }
  all.sort((a, b) => a.t0 - b.t0);
  return all;
}

// ---------- camera ----------
export interface CamKey {
  t: number;
  cx: number;
  cy: number;
  z: number;
}
// Every move has an object and a landing point (see SOP notes).
export const CAMERA: CamKey[] = [
  { t: 0, cx: 960, cy: 540, z: 1 },
  { t: 14.5, cx: 960, cy: 540, z: 1 },
  { t: 20, cx: 760, cy: 400, z: 1.24 }, // push in to Etemenanki
  { t: 27, cx: 760, cy: 400, z: 1.24 },
  { t: 31.5, cx: 1330, cy: 470, z: 1.32 }, // truck right to the Ishtar gate
  { t: 42, cx: 1330, cy: 470, z: 1.32 },
  { t: 46.5, cx: 620, cy: 540, z: 1.18 }, // truck left to gardens & river
  { t: 53.5, cx: 620, cy: 540, z: 1.18 },
  { t: 58, cx: 960, cy: 540, z: 1.0 }, // pull out: foreground framing
  { t: 108, cx: 960, cy: 540, z: 1.0 },
  { t: 112.5, cx: 1330, cy: 450, z: 1.5 }, // push in: glazed bricks & animals
  { t: 120.5, cx: 1330, cy: 450, z: 1.5 },
  { t: 125, cx: 660, cy: 520, z: 1.22 }, // truck left: ziggurat, gardens, water
  { t: 129.5, cx: 660, cy: 520, z: 1.22 },
  { t: 134, cx: 960, cy: 540, z: 1.0 }, // final pull out
  { t: 152, cx: 960, cy: 540, z: 1.0 },
];

export function cameraAt(t: number): { cx: number; cy: number; z: number } {
  if (t <= CAMERA[0].t) return CAMERA[0];
  for (let i = 1; i < CAMERA.length; i++) {
    if (t <= CAMERA[i].t) {
      const a = CAMERA[i - 1],
        b = CAMERA[i];
      const k = easeInOut((t - a.t) / (b.t - a.t || 1));
      return { cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), z: lerp(a.z, b.z, k) };
    }
  }
  return CAMERA[CAMERA.length - 1];
}

// ---------- captions ----------
export interface Caption {
  t0: number;
  t1: number;
  zh: string;
  en: string;
}
export const CAPTIONS: Caption[] = [
  { t0: 3.2, t1: 12.5, zh: "先定地平线与灭点。两河平原一马平川，这里所有的高度都是人用砖垒起来的。", en: "Horizon and vanishing point first. The Mesopotamian plain is flat — every height here was raised by hand, brick by brick." },
  { t0: 14.5, t1: 26.5, zh: "埃特曼安吉塔庙 Etemenanki ——“天地基石之屋”。据埃萨吉拉泥板记载，七层，高约 91 米。", en: "Etemenanki, “House of the Foundation of Heaven and Earth”: seven stages, about 91 m high according to the Esagila tablet." },
  { t0: 28.5, t1: 41.5, zh: "伊什塔尔门。尼布甲尼撒二世（前 605–562 在位）约前 575 年建成，门高约 15 米，蓝釉砖仿青金石。", en: "The Ishtar Gate, completed c. 575 BCE under Nebuchadnezzar II (r. 605–562). About 15 m high, glazed to imitate lapis lazuli." },
  { t0: 43.5, t1: 52.5, zh: "空中花园——七大奇迹里唯一连位置都仍有争议的一座；河上是尼布甲尼撒架起的石墩桥。", en: "The Hanging Gardens — the only Wonder whose very location is still disputed. On the river, Nebuchadnezzar’s bridge on stone piers." },
  { t0: 54.5, t1: 63.5, zh: "前景：枣椰、芦苇船、圆皮筏。幼发拉底河穿城而过，城是靠它活的。", en: "Foreground: date palms, reed boats, round coracles. The Euphrates ran through the city; the city lived on it." },
  { t0: 65, t1: 68.2, zh: "起稿完成。放下铅笔，蘸水。", en: "Sketch done. Pencil down; wet the brush." },
  { t0: 69.5, t1: 79, zh: "湿画法铺天空：纸先打湿，颜料自己流动，边缘留给水去决定。", en: "Wet-on-wet sky: the paper is soaked first; the pigment moves on its own and the water decides the edges." },
  { t0: 80.5, t1: 88, zh: "远处的沙土、椰林与河水。一层一层叠，等上一层半干再上。", en: "Distant sand, groves and the river. Layer over layer, each one laid when the last is half dry." },
  { t0: 89.5, t1: 100, zh: "塔庙是烧砖的赭色，城门是钴与铜烧出的蓝。阴影面先压重。", en: "Fired-brick ochre for the ziggurat; cobalt-and-copper blue for the gate. Shadow sides go down darker first." },
  { t0: 101.5, t1: 107, zh: "最后是近景的棕榈与船，颜色最饱和，拉开空间。", en: "Finally the nearest palms and boats — the most saturated colour, to push the distance back." },
  { t0: 109, t1: 120, zh: "刻画：门上交替排列阿达德的原牛与马尔杜克的蛇龙 mušḫuššu；游行大道两侧约 120 头伊什塔尔的狮子。", en: "Detail: rows of Adad’s aurochs and Marduk’s dragons (mušḫuššu) alternate on the gate; about 120 of Ishtar’s lions line the Processional Way." },
  { t0: 121.5, t1: 129, zh: "砖缝、拱廊的暗影、水里的倒影——倒影永远比实物更松。", en: "Brick courses, shadows in the arcades, reflections — a reflection is always looser than the thing itself." },
  { t0: 130.5, t1: 138, zh: "勾人物与船，点水面高光。最亮的地方是纸本身。", en: "Ink the figures and boats; flick in the highlights. The brightest thing is the paper itself." },
  { t0: 140, t1: 151, zh: "巴比伦 Bāb-ilim，“神之门”。苏美尔语写作 KÁ.DINGIR.RA。", en: "Babylon — Bāb-ilim, “Gate of the God”; written KÁ.DINGIR.RA in Sumerian." },
];

export interface Chapter {
  t: number;
  zh: string;
  en: string;
}
export const CHAPTERS: Chapter[] = [
  { t: 0, zh: "起稿", en: "Blocking in" },
  { t: 13.5, zh: "塔庙", en: "Ziggurat" },
  { t: 27.5, zh: "城门", en: "Ishtar Gate" },
  { t: 42.5, zh: "花园与河", en: "Gardens & river" },
  { t: 53.5, zh: "前景", en: "Foreground" },
  { t: 68.5, zh: "铺色", en: "Washes" },
  { t: 107.5, zh: "刻画", en: "Detail" },
  { t: 138.5, zh: "落款", en: "Signature" },
];

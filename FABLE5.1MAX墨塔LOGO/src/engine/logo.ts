import type {
  Action,
  Chapter,
  InkMode,
  Pt,
  Script,
  StrokeAction,
} from "./types";
import {
  P,
  arc,
  blob,
  cubic,
  deg,
  rect,
  scanFill,
  smooth,
  spiral,
  pointInPoly,
} from "./geometry";

export const CX = 512;
/** 毛笔搁置处（纸外右下） */
export const REST = P(1128, 1072);
/** 砚台墨池位置（纸外右侧） */
export const INK = P(1196, 930);
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;

type SOpts = Partial<
  Omit<StrokeAction, "kind" | "chapter" | "pts" | "width" | "seed">
> & { angle?: number };

export function buildScript(): Script {
  const actions: Action[] = [];
  const chapters: Chapter[] = [];
  let seed = 11;
  let ch = "";

  const chapter = (
    id: string,
    title: string,
    sub: string,
    fx: number,
    fy: number,
    zoom: number,
    follow = 0.16,
    minor = false,
  ) => {
    ch = id;
    chapters.push({ id, title, sub, focus: P(fx, fy), zoom, follow, minor });
  };
  /** 蘸墨：镜头拉回全景，毛笔到砚台蘸墨 */
  let dipN = 0;
  const dip = () => {
    chapter(`dip${++dipN}`, "蘸墨", "Loading the brush", 600, 600, 0.98, 0.22, true);
    actions.push({ kind: "hold", chapter: ch, dur: 0.42, at: INK });
  };

  const stroke = (pts: Pt[], width: number, o: SOpts = {}) => {
    actions.push({
      kind: "stroke",
      chapter: ch,
      pts,
      width,
      brush: o.brush ?? "wet",
      mode: o.mode ?? "ink",
      profile: o.profile ?? "taper",
      alpha: o.alpha ?? 0.92,
      speed: o.speed ?? 520,
      clip: o.clip,
      jitter: o.jitter ?? 1,
      dryEnd: o.dryEnd,
      seed: seed++,
    });
  };
  const outline = (poly: Pt[], w = 4.5, o: SOpts = {}) =>
    stroke([...poly, poly[0], poly[1]], w, {
      brush: "fine",
      profile: "flat",
      speed: 760,
      jitter: 0.8,
      ...o,
    });
  const fill = (poly: Pt[], w = 30, o: SOpts = {}) => {
    const path = scanFill(poly, w * 0.5, w * 0.3, o.angle ?? 0);
    stroke(path, w, {
      brush: "wet",
      profile: "flat",
      speed: 1200,
      jitter: 0.5,
      alpha: 0.95,
      clip: [poly],
      ...o,
    });
  };
  const shape = (poly: Pt[], w = 30, ow = 4.5, o: SOpts = {}) => {
    outline(poly, ow);
    fill(poly, w, o);
  };
  const carve = (pts: Pt[], w = 3, o: SOpts = {}) =>
    stroke(pts, w, {
      brush: "fine",
      mode: "erase",
      profile: "flat",
      speed: 640,
      alpha: 1,
      jitter: 0.6,
      ...o,
    });
  const stipple = (
    poly: Pt[],
    count: number,
    size: number,
    alpha: number,
    dur: number,
    mode: InkMode = "ink",
    falloff?: { from: Pt; to: Pt },
  ) =>
    actions.push({
      kind: "stipple",
      chapter: ch,
      poly,
      count,
      size,
      alpha,
      dur,
      seed: seed++,
      mode,
      falloff,
    });
  const splatter = (
    origin: Pt,
    dir: Pt,
    count: number,
    spread: number,
    reach: number,
    size: number,
    dur: number,
  ) =>
    actions.push({
      kind: "splatter",
      chapter: ch,
      origin,
      dir,
      count,
      spread,
      reach,
      size,
      dur,
      seed: seed++,
    });
  const hold = (dur: number, at?: Pt) =>
    actions.push({ kind: "hold", chapter: ch, dur, at });

  // ───────────────────────── 一、圆相 ─────────────────────────
  chapter("enso", "圆相", "Ensō · one breath, one circle", 512, 512, 1.0, 0.05);
  hold(0.6, REST);
  // 起笔于左上，顺时针一气呵成，收笔飞白与起笔重叠 → 左侧最厚
  stroke(arc(CX, 512, 478, deg(232), deg(232 + 372), 280), 23, {
    profile: "enso",
    speed: 780,
    dryEnd: 0.84,
    alpha: 0.95,
    jitter: 0.9,
  });
  stroke(arc(CX, 512, 452, deg(224), deg(224 + 358), 240), 8, {
    profile: "enso",
    speed: 860,
    jitter: 0.7,
  });

  // ───────────────────────── 二、塔刹 ─────────────────────────
  dip();
  chapter("spire", "塔刹", "Spire & finial", 512, 165, 2.3, 0.08);
  // 相轮（锥体）
  stroke([P(512, 176), P(512, 132)], 21, {
    profile: "press",
    speed: 170,
    jitter: 0.4,
  });
  // 刹座横条
  stroke([P(497, 172), P(527, 172)], 11, {
    profile: "flat",
    speed: 300,
    jitter: 0.4,
  });
  // 宝珠
  stroke([P(507, 124), P(517, 124)], 15, {
    profile: "dab",
    speed: 120,
    jitter: 0.3,
  });
  // 刹杆（针尖）
  stroke([P(512, 120), P(512, 70)], 7.5, {
    profile: "needle",
    brush: "fine",
    speed: 220,
    jitter: 0.5,
  });
  carve([P(501, 146), P(523, 146)], 2.4);
  carve([P(499, 160), P(525, 160)], 2.4);

  // ───────────────────────── 塔身构件 ─────────────────────────
  /**
   * 屋檐轮廓。flatHW>0 时上缘在 ±flatHW 内平直（被上层栏杆平台遮住的屋脊），
   * 两端再以内凹曲线翘起到檐角；flatHW=0 时为带尖顶的顶层屋面。
   */
  function roofGeom(
    ridgeY: number,
    eaveY: number,
    hw: number,
    tipLift: number,
    flatHW = 0,
  ) {
    const H = eaveY - ridgeY,
      W = hw;
    const TL = P(CX - W, eaveY - tipLift),
      TR = P(CX + W, eaveY - tipLift);
    const RL = P(CX - flatHW, ridgeY),
      RR = P(CX + flatHW, ridgeY);
    const upL = cubic(
      TL,
      P(lerpN(TL.x, RL.x, 0.45), TL.y + H * 0.1),
      P(lerpN(TL.x, RL.x, 0.78), ridgeY + H * 0.35),
      RL,
      18,
    );
    const upR = cubic(
      RR,
      P(lerpN(TR.x, RR.x, 0.78), ridgeY + H * 0.35),
      P(lerpN(TR.x, RR.x, 0.45), TR.y + H * 0.1),
      TR,
      18,
    );
    const lowR = cubic(
      TR,
      P(CX + W * 0.88, eaveY - tipLift * 0.25),
      P(CX + W * 0.72, eaveY),
      P(CX + W * 0.52, eaveY),
      12,
    );
    const lowL = cubic(
      P(CX - W * 0.52, eaveY),
      P(CX - W * 0.72, eaveY),
      P(CX - W * 0.88, eaveY - tipLift * 0.25),
      TL,
      12,
    );
    const poly = [...upL, ...upR.slice(1), ...lowR.slice(1), ...lowL];
    // 檐口白线：沿下缘上移，两端修短
    const lower = [...lowL.slice().reverse(), ...lowR.slice().reverse().slice(1)];
    const n = lower.length;
    const i0 = Math.floor(n * 0.08),
      i1 = Math.ceil(n * 0.92);
    const eave = lower.slice(i0, i1).map((p) => P(p.x, p.y - 10));
    return { poly, eave };
  }

  const paintRoof = (g: { poly: Pt[]; eave: Pt[] }) => {
    outline(g.poly, 4.6);
    fill(g.poly, 34);
    carve(g.eave, 3.4, { brush: "dry", alpha: 0.95, speed: 720 });
    stipple(g.poly, 22, 1.7, 1, 0.35, "erase");
  };

  const paintBody = (top: number, bottom: number, bw: number, cols: number) => {
    const poly = rect(CX - bw, top, CX + bw, bottom);
    shape(poly, 28, 4);
    const midY = top + (bottom - top) * 0.5;
    for (let i = 1; i < cols; i++) {
      const x = CX - bw + ((2 * bw) * i) / cols;
      carve([P(x, top + 3), P(x, bottom - 2)], 3.2);
    }
    carve([P(CX - bw + 4, midY), P(CX + bw - 4, midY)], 2.8);
  };

  const paintRail = (
    railTop: number,
    railH: number,
    rw: number,
    floorBottom: number,
  ) => {
    const plat = rect(CX - rw, railTop - 4, CX + rw, floorBottom);
    shape(plat, 16, 3.5);
    carve(
      [P(CX - rw + 3, railTop + railH / 2), P(CX + rw - 3, railTop + railH / 2)],
      railH - 1,
      { speed: 900 },
    );
    const n = Math.round((2 * rw) / 24);
    for (let i = 0; i <= n; i++) {
      const x = CX - rw + 5 + ((2 * rw - 10) * i) / n;
      stroke([P(x, railTop - 1), P(x, railTop + railH + 1)], 3.6, {
        brush: "fine",
        profile: "flat",
        speed: 320,
        jitter: 0.4,
      });
    }
  };

  // ───────────────────────── 三～六、重檐 ─────────────────────────
  chapter("tier1", "一重檐", "First eave", 512, 268, 1.75);
  paintRoof(roofGeom(172, 262, 182, 42));
  paintBody(262, 320, 84, 3);
  paintRail(318, 13, 114, 342);

  chapter("tier2", "二重檐", "Second eave", 512, 405, 1.65);
  paintRoof(roofGeom(340, 398, 188, 30, 104));
  paintBody(398, 450, 116, 4);
  paintRail(448, 13, 146, 472);

  dip();
  chapter("tier3", "三重檐", "Third eave", 512, 538, 1.55);
  paintRoof(roofGeom(470, 532, 214, 34, 136));
  paintBody(532, 586, 146, 5);
  paintRail(584, 14, 180, 608);

  chapter("tier4", "四重檐", "Fourth eave", 512, 652, 1.45);
  paintRoof(roofGeom(606, 680, 244, 40, 170));

  // ───────────────────────── 七、台基 ─────────────────────────
  chapter("base", "台基", "Hall & gate", 512, 738, 1.6);
  shape(rect(322, 680, 702, 802), 36, 4.5);
  carve([P(330, 694), P(694, 694)], 3, { brush: "dry" });
  carve([P(442, 801), P(442, 704), P(582, 704), P(582, 801)], 3.4);
  carve([P(512, 704), P(512, 801)], 3);
  carve([P(442, 740), P(582, 740)], 3);
  for (const x0 of [338, 606]) {
    carve([P(x0, 766), P(x0, 704), P(x0 + 80, 704), P(x0 + 80, 766)], 3.2);
    carve([P(x0 + 40, 704), P(x0 + 40, 766)], 2.6);
    carve([P(x0, 735), P(x0 + 80, 735)], 2.6);
  }

  // ───────────────────────── 八、云雾（留白）─────────────────────────
  chapter("mist", "云雾", "Mist swallows the base", 560, 790, 1.3, 0.12);
  const puff = (x: number, y: number, r: number) =>
    stroke(arc(x, y, r * 0.42, 0, Math.PI * 2.4, 24), r * 1.15, {
      brush: "soft",
      mode: "erase",
      profile: "dab",
      alpha: 0.85,
      speed: 680,
      jitter: 0.3,
    });
  const puffs: [number, number, number][] = [
    [346, 772, 36],
    [388, 756, 30],
    [430, 782, 40],
    [470, 766, 28],
    [516, 794, 32],
    [560, 780, 36],
    [606, 764, 38],
    [650, 786, 38],
    [692, 768, 30],
    [346, 802, 28],
    [600, 812, 30],
    [660, 806, 28],
    // 右侧圆相被云雾断开
    [918, 772, 36],
    [944, 812, 34],
    [906, 840, 40],
    [866, 868, 36],
    [932, 862, 26],
  ];
  for (const [x, y, r] of puffs) puff(x, y, r);

  // ───────────────────────── 九、松石 ─────────────────────────
  dip();
  chapter("pine", "松石", "Pine & rocks", 262, 745, 1.65, 0.12);
  stroke(
    smooth([P(236, 748), P(230, 716), P(238, 686), P(228, 656), P(234, 626), P(228, 600)]),
    14,
    { brush: "dry", profile: "press", speed: 380, alpha: 0.95 },
  );
  stroke(smooth([P(232, 664), P(206, 654), P(178, 644), P(160, 636)]), 7, {
    brush: "dry",
    profile: "press",
    speed: 420,
  });
  stroke(smooth([P(236, 640), P(262, 634), P(288, 642), P(304, 650)]), 6, {
    brush: "dry",
    profile: "press",
    speed: 420,
  });
  stroke(smooth([P(230, 610), P(252, 598), P(276, 592)]), 5, {
    brush: "dry",
    profile: "press",
    speed: 420,
  });

  const cluster = (x: number, y: number, rx: number, ry: number, s: number) => {
    const poly = blob(x, y, rx, ry, 36, 0.16, s);
    fill(poly, ry * 1.3, { brush: "dry", alpha: 0.9, speed: 1000 });
    outline(poly, 3.2, { brush: "dry", alpha: 0.85 });
    // 松针
    for (let i = 0; i < 5; i++) {
      const a = deg(-160 + (140 * i) / 4);
      const bx = x + Math.cos(a) * rx * 0.86,
        by = y + Math.sin(a) * ry * 0.86;
      const len = 9 + (i % 3) * 3;
      stroke([P(bx, by), P(bx + Math.cos(a) * len, by + Math.sin(a) * len)], 2.4, {
        brush: "fine",
        profile: "needle",
        speed: 260,
        jitter: 0.5,
      });
    }
  };
  cluster(230, 590, 58, 15, 1);
  cluster(186, 630, 44, 12, 2);
  cluster(270, 638, 40, 12, 3);
  cluster(205, 672, 50, 13, 4);
  cluster(262, 692, 34, 10, 5);

  // 山石
  const rock = smooth(
    [
      P(158, 760), P(192, 742), P(232, 750), P(266, 738), P(304, 752), P(344, 762),
      P(374, 782), P(394, 812), P(388, 852), P(362, 882), P(322, 898), P(272, 902),
      P(220, 892), P(180, 872), P(150, 842), P(140, 802), P(146, 774),
    ],
    true,
    5,
  );
  shape(rock, 40, 5);
  // 鳞状石纹
  const rows = [798, 834, 868];
  rows.forEach((y, ri) => {
    for (let x = 176 + (ri % 2) * 18; x <= 366; x += 36) {
      if (pointInPoly(P(x, y - 8), rock) && pointInPoly(P(x, y + 4), rock))
        carve(arc(x, y, 16, deg(200), deg(340), 10), 3.2, { profile: "taper" });
    }
  });
  carve(spiral(300, 804, 2, 20, 1.4, 40), 3.4, { profile: "taper" });
  carve(spiral(214, 790, 2, 13, 1.2, 30), 3);

  const rock2 = smooth(
    [P(380, 912), P(418, 900), P(458, 908), P(484, 928), P(476, 956), P(446, 968), P(406, 964), P(380, 944)],
    true,
    5,
  );
  shape(rock2, 24, 4);
  carve(arc(430, 938, 14, deg(200), deg(340), 10), 3);
  stroke([P(446, 898), P(442, 866)], 6, { brush: "dry", profile: "press", speed: 300 });
  cluster(446, 854, 30, 9, 6);
  cluster(430, 878, 22, 7, 7);

  // ───────────────────────── 十、浪涛 ─────────────────────────
  chapter("wave", "浪涛", "The great wave", 705, 880, 1.85, 0.1);
  const wave = smooth(
    [
      P(612, 872), P(628, 838), P(658, 814), P(698, 802), P(740, 806), P(772, 824),
      P(794, 854), P(798, 894), P(782, 930), P(750, 952), P(708, 960), P(668, 952),
      P(636, 930), P(616, 902),
    ],
    true,
    5,
  );
  shape(wave, 40, 5);
  carve(spiral(700, 882, 3, 34, 1.7, 60, deg(-90)), 7, { profile: "taper", speed: 520 });
  carve(smooth([P(770, 842), P(748, 826), P(722, 828), P(704, 840)]), 6, { profile: "needle" });
  carve(smooth([P(790, 878), P(772, 858), P(748, 848)]), 5, { profile: "needle" });
  stipple(blob(740, 834, 40, 16, 24, 0.1, 3), 14, 3.2, 1, 0.5, "erase");
  carve(spiral(742, 934, 2, 20, 1.5, 40, deg(120)), 5, { profile: "taper" });
  carve(smooth([P(640, 924), P(690, 944), P(736, 934)]), 4.5, { profile: "taper" });
  stipple(blob(700, 950, 50, 12, 24, 0.1, 4), 10, 2.8, 1, 0.4, "erase");

  // ───────────────────────── 十一、祥云 ─────────────────────────
  dip();
  chapter("cloud", "祥云", "Auspicious cloud", 200, 480, 1.8, 0.1);
  const cap = smooth(
    [
      P(134, 446), P(148, 426), P(184, 416), P(216, 422), P(242, 416), P(264, 428),
      P(274, 448), P(258, 464), P(226, 470), P(196, 472), P(166, 468), P(144, 462),
    ],
    true,
    5,
  );
  shape(cap, 22, 4);
  carve(spiral(236, 444, 2, 12, 1.2, 30, deg(180)), 3);
  stroke(
    smooth([
      P(272, 452), P(294, 468), P(304, 492), P(292, 516), P(264, 522), P(240, 510),
      P(220, 522), P(196, 530), P(172, 524), P(150, 532), P(124, 522), P(104, 500),
      P(102, 478), P(114, 462), P(136, 452),
    ]),
    7,
    { profile: "taper", speed: 480 },
  );
  stroke(spiral(160, 490, 2, 22, 1.3, 44, deg(-60)), 5.5, { profile: "press", speed: 420 });
  stroke(smooth([P(200, 500), P(222, 490), P(246, 496)]), 4, { profile: "taper" });
  stipple(blob(286, 506, 36, 26, 24, 0.1, 5), 160, 1.6, 0.35, 0.9, "ink", {
    from: P(262, 500),
    to: P(322, 512),
  });

  // ───────────────────────── 十二、飞鸟 ─────────────────────────
  chapter("birds", "飞鸟", "A flock takes wing", 212, 318, 1.95, 0.1);
  const bird = (x: number, y: number, s: number) => {
    const pts = smooth(
      [
        P(x - s * 0.5, y - s * 0.3), P(x - s * 0.3, y - s * 0.1), P(x - s * 0.12, y + s * 0.02),
        P(x, y + s * 0.08), P(x + s * 0.12, y + s * 0.02), P(x + s * 0.3, y - s * 0.12),
        P(x + s * 0.5, y - s * 0.34),
      ],
      false,
      4,
    );
    stroke(pts, s * 0.14 + 1.2, { profile: "taper", speed: 380, jitter: 0.6 });
    if (s >= 26)
      stroke([P(x, y + s * 0.05), P(x + s * 0.1, y + s * 0.22)], 3, {
        brush: "fine",
        profile: "needle",
        speed: 200,
      });
  };
  const birds: [number, number, number][] = [
    [213, 257, 34], [183, 297, 26], [240, 300, 22], [205, 330, 30], [270, 318, 24],
    [160, 340, 20], [141, 330, 17], [177, 352, 22], [255, 348, 20], [217, 378, 24],
    [276, 370, 18], [150, 372, 15], [290, 292, 13],
  ];
  for (const [x, y, s] of birds) bird(x, y, s);

  // ───────────────────────── 十三、枯枝·泼墨 ─────────────────────────
  dip();
  chapter("branch", "枯枝 · 泼墨", "Bare branch & ink splash", 830, 560, 1.55, 0.12);
  const rc = smooth(
    [P(696, 502), P(708, 480), P(734, 470), P(760, 478), P(774, 500), P(764, 522), P(742, 534), P(716, 530), P(700, 518)],
    true,
    5,
  );
  shape(rc, 22, 4);
  carve(spiral(734, 502, 2, 15, 1.2, 30, 0), 3.2);
  carve(smooth([P(704, 506), P(716, 520), P(734, 526)]), 2.6, { profile: "taper" });
  stroke(smooth([P(750, 490), P(788, 484), P(826, 490), P(866, 500), P(900, 518), P(916, 540)]), 9, {
    brush: "dry",
    profile: "press",
    speed: 420,
  });
  stroke(smooth([P(812, 489), P(832, 470), P(856, 460)]), 5, { brush: "dry", profile: "press", speed: 440 });
  stroke(smooth([P(862, 499), P(882, 480), P(896, 474)]), 4, { brush: "dry", profile: "press", speed: 440 });
  stroke(smooth([P(898, 520), P(908, 550), P(904, 586), P(912, 612)]), 6, { brush: "dry", profile: "press", speed: 420 });
  stroke(smooth([P(906, 560), P(926, 572), P(940, 590)]), 4, { brush: "dry", profile: "press" });
  stroke(smooth([P(884, 512), P(872, 536), P(876, 552)]), 3.5, { brush: "dry", profile: "press" });
  splatter(P(900, 556), P(0.42, 0.9), 70, 60, 150, 6, 0.9);
  splatter(P(930, 620), P(0.1, 1), 40, 60, 90, 5, 0.6);
  splatter(P(880, 500), P(1, 0.2), 24, 28, 60, 3.5, 0.4);
  const rc2 = smooth(
    [P(690, 614), P(704, 590), P(730, 580), P(758, 588), P(772, 612), P(762, 638), P(738, 650), P(708, 644), P(692, 630)],
    true,
    5,
  );
  shape(rc2, 22, 4);
  carve(spiral(730, 614, 2, 16, 1.3, 30, deg(90)), 3.2);
  stipple(blob(800, 628, 40, 30, 24, 0.1, 6), 120, 1.6, 0.32, 0.7, "ink", {
    from: P(772, 620),
    to: P(850, 640),
  });

  // ───────────────────────── 十四、烘染 ─────────────────────────
  chapter("shade", "烘染", "Soft shading in the mist", 560, 780, 1.2, 0.1);
  stipple(blob(330, 792, 60, 40, 28, 0.1, 7), 220, 1.5, 0.28, 1.0, "ink", { from: P(330, 770), to: P(330, 842) });
  stipple(blob(640, 822, 80, 40, 28, 0.1, 8), 260, 1.5, 0.26, 1.1, "ink", { from: P(640, 800), to: P(640, 870) });
  stipple(blob(470, 832, 70, 34, 28, 0.1, 9), 200, 1.4, 0.24, 0.9, "ink", { from: P(470, 806), to: P(470, 872) });
  stipple(blob(870, 500, 46, 46, 28, 0.1, 10), 180, 1.6, 0.3, 0.9, "ink", { from: P(840, 500), to: P(922, 500) });
  stipple(blob(905, 812, 46, 60, 28, 0.1, 11), 160, 1.5, 0.26, 0.8, "ink", { from: P(905, 780), to: P(905, 882) });

  // ───────────────────────── 十五、钤印 ─────────────────────────
  chapter("seal", "钤印", "The vermilion seal", 300, 760, 1.4, 0);
  hold(0.5, REST);
  actions.push({ kind: "seal", chapter: ch, x: 96, y: 914, size: 74, dur: 1.5 });

  // ───────────────────────── 终 ─────────────────────────
  chapter("fin", "完成", "Ink Pagoda — finished", 512, 512, 1.0, 0);
  hold(3.2, REST);

  return { actions, chapters };
}

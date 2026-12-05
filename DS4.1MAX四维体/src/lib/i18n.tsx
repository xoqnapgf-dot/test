import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ObjectId, Polytope } from "./geometry";
import type { SandboxPreset } from "./presets";

export type Lang = "zh" | "en";

const STORAGE_KEY = "parallax.lang";

const en = {
  "brand.subtitle": "Fourth-dimension instrument",
  "brand.subtitleMobile": "D⁴ / SANDBOX",
  "header.live": "Simulation live",
  "header.held": "Held",
  "header.planes": "6 planes",
  "header.pause": "Pause drift",
  "header.resume": "Resume drift",
  "header.pauseAria": "Pause automatic drift",
  "header.resumeAria": "Resume automatic drift",
  "header.notes": "Field notes",
  "header.notesAria": "Open field notes",
  "header.capture": "Capture",
  "header.captureAria": "Capture a PNG frame",
  "header.fullscreenEnter": "Enter full screen",
  "header.fullscreenExit": "Exit full screen",
  "header.langAria": "Interface language",

  "form.index": "Form index",
  "form.count": "04 regular",
  "form.railAria": "Regular four-dimensional forms",
  "form.panelAria": "Form and vertex inspector",
  "form.geometry": "Measured geometry",
  "form.exact": "exact",
  "form.boundedBy": "Bounded by {n} regular {cell}s",
  "form.symmetry": "Symmetry",
  "form.order": "Group order",
  "form.dual": "Dual",
  "form.vertexFigure": "Vertex figure",
  "form.probe": "Vertex probe",
  "form.active": "active",
  "form.idle": "idle",
  "form.noteTitle": "Projection note",
  "form.noteBody":
    "You are seeing a double perspective shadow. W is not a screen axis: it rescales the form and shifts its colour from distant teal toward near amber.",

  "stat.vertices": "vertices",
  "stat.edges": "edges",
  "stat.faces": "faces",
  "stat.cells": "cells",

  "probe.none": "No vertex selected",
  "probe.hint":
    "Click any node in the projection to inspect its source 4-vector.",
  "probe.locked": "locked",
  "probe.source": "source vector / R⁴",
  "probe.clear": "Clear selected vertex",
  "probe.wTitle": "Current position in the fourth coordinate after rotation",
  "probe.wAfter": "w′ after rotation",
  "probe.release": "Release vertex",
  "probe.tap": "tap a projected node",

  "ctrl.title": "Instrument",
  "ctrl.aria": "Simulation controls",
  "ctrl.drifting": "drifting",
  "ctrl.manual": "manual",
  "ctrl.orientation": "Orientation",
  "ctrl.scramble": "scramble",
  "ctrl.scrambleTitle": "Randomize all six rotation planes",
  "ctrl.tensor": "SO(4) rotation tensor",
  "ctrl.tensorMeta": "6 planes · 4 axes",
  "ctrl.planeAria": "Rotation in the {plane} plane",
  "ctrl.autoDrift": "Auto drift",
  "ctrl.speedAria": "Auto rotation speed",
  "ctrl.projection": "Projection",
  "ctrl.perspective": "perspective",
  "ctrl.eye": "4D eye distance",
  "ctrl.eyeAria": "Distance of the four-dimensional eye",
  "ctrl.scale": "Scale",
  "ctrl.scaleAria": "Projection scale",
  "ctrl.veil": "Cell veil",
  "ctrl.veilAria": "Cell veil opacity",
  "ctrl.ortho": "Orthographic 4D",
  "ctrl.orthoAria": "Orthographic fourth dimension",
  "ctrl.orthoOn": "no foreshortening",
  "ctrl.orthoOff": "foreshortened",
  "ctrl.cells": "Cells",
  "ctrl.nodes": "Nodes",
  "ctrl.field": "Field",
  "ctrl.hyperplane": "Hyperplane",
  "ctrl.sliceAria": "Enable W hyperplane cut",
  "ctrl.slicePosAria": "Position of the W hyperplane",
  "ctrl.cutEdges": "{n} cut edges",
  "ctrl.surfaceHidden": "surface hidden",
  "ctrl.sliceNote":
    "Cuts the {short} with a 3-space. The amber boundary is the exact 3D cross-section.",
  "ctrl.reset": "Reset instrument",

  "stage.aria": "Four-dimensional observation stage",
  "stage.canvasAria":
    "Interactive four-dimensional polytope projection. Drag to rotate in four dimensions.",
  "stage.observation": "Observation / 001",
  "stage.schlafli": "Schläfli {s}",
  "stage.evolving": "Evolving",
  "stage.held": "Held",
  "stage.perspective": "4D perspective",
  "stage.flat": "Flat W",
  "stage.axisAria": "Axis colour legend",
  "stage.cutEdges": "{n} cut edges",
  "stage.cueTitle": "Take the fourth dimension in hand",
  "stage.cueSub": "drag to rotate · shift-drag for 3-space",
  "stage.cueSubTouch": "one finger rotates · pinch to scale",
  "stage.drag": "Drag",
  "stage.shiftDrag": "Shift-drag",
  "stage.space3": "3-space",
  "stage.scroll": "Scroll",
  "stage.scale": "scale",
  "stage.orbit": "ORBIT",
  "stage.view": "View",
  "stage.presetsAria": "View presets",

  "guide.eyebrow": "Field notes / instrument protocol",
  "guide.titlePre": "Reading the ",
  "guide.titleEm": "fourth",
  "guide.titlePost": " dimension",
  "guide.close": "Close field notes",
  "guide.lede":
    "Your screen has two axes. The room has three. This instrument rotates an object through six independent planes of a four-dimensional space, then projects what a four-dimensional eye would see onto your display. Nothing here is decorative: every vertex is computed in R⁴ before it reaches the screen.",
  "guide.c1Index": "01 / Axes",
  "guide.c1Title": "One coordinate beyond reach",
  "guide.c1BodyA": "A point here is a 4-vector ",
  "guide.c1BodyB": ". The first three are familiar. The fourth, ",
  "guide.c1BodyC":
    ", has no visible direction. In the projection it changes scale and colour instead.",
  "guide.visible": "visible",
  "guide.hidden": "hidden",
  "guide.c2Index": "02 / Rotation",
  "guide.c2Title": "Six planes, not four axes",
  "guide.c2BodyA":
    "Rotation in 4D is not described by one angle per axis. It happens in six independent coordinate planes. Drag the form and you are changing ",
  "guide.and": " and ",
  "guide.c2BodyB": " at once; the six sliders let you isolate any one.",
  "guide.c3Index": "03 / Projection",
  "guide.c3Title": "The shadow is honest",
  "guide.c3BodyA": "A four-dimensional camera at w = d₄ produces ",
  "guide.c3BodyB":
    ". Points nearer to the camera enlarge and appear warm amber; farther points recede into teal. The result is then projected through a normal 3D camera to the screen.",
  "guide.doublePerspective": "double perspective",
  "guide.c4Index": "04 / Slice",
  "guide.c4Title": "What a 3-space cuts open",
  "guide.c4Body":
    "The hyperplane control fixes a value of w. Every 2-face of the polytope that crosses that hyperplane leaves a segment; together, those segments are the exact edges of a 3D cross-section. An unrotated tesseract, cut anywhere between its two ends, yields a cube. A 24-cell, cut from one cell toward its centre, passes from an octahedron through a truncated octahedron to a cuboctahedron. Enable the hyperplane and sweep it to watch the section appear, grow and vanish.",
  "guide.forms": "Four regular forms",
  "guide.formStats": "{v}v · {e}e · {f}f · {c}c",
  "guide.tips":
    "Try: shift-drag to turn the 3-space camera · click a node to read w′ · Space pauses · S slices · R resets · 1–4 switch forms",
  "guide.enter": "Enter the sandbox",

  "app.record": "Form record",
  "app.footer": "PARALLAX / FOURTH DIMENSION",
  "toast.view": "View changed — {label}",
  "toast.scrambled": "Rotation tensor scrambled",
  "toast.reset": "Instrument returned to origin",
  "toast.loaded": "{name} loaded · {n} vertices",
  "toast.fullscreen": "Full screen is unavailable in this browser",
  "toast.captureFail": "Could not compose the capture",
  "toast.captured": "Frame captured as PNG",
  "toast.lang": "Interface language: English",
} as const;

export type MessageKey = keyof typeof en;

const zh: Record<MessageKey, string> = {
  "brand.subtitle": "第四维度观测仪",
  "brand.subtitleMobile": "四维 / 沙盒",
  "header.live": "模拟运行中",
  "header.held": "已暂停",
  "header.planes": "6 个旋转平面",
  "header.pause": "暂停漂移",
  "header.resume": "继续漂移",
  "header.pauseAria": "暂停自动漂移",
  "header.resumeAria": "恢复自动漂移",
  "header.notes": "观测手记",
  "header.notesAria": "打开观测手记",
  "header.capture": "截取画面",
  "header.captureAria": "把当前画面导出为 PNG",
  "header.fullscreenEnter": "进入全屏",
  "header.fullscreenExit": "退出全屏",
  "header.langAria": "界面语言",

  "form.index": "形体索引",
  "form.count": "4 种正多胞体",
  "form.railAria": "四维正多胞体",
  "form.panelAria": "形体与顶点检视",
  "form.geometry": "几何量",
  "form.exact": "精确值",
  "form.boundedBy": "由 {n} 个{cell}围成",
  "form.symmetry": "对称群",
  "form.order": "群阶",
  "form.dual": "对偶",
  "form.vertexFigure": "顶点图形",
  "form.probe": "顶点探针",
  "form.active": "已锁定",
  "form.idle": "待命",
  "form.noteTitle": "投影说明",
  "form.noteBody":
    "你看到的是一个双重透视的影子。W 不是屏幕上的任何一条轴：它改变形体的大小，并让颜色从远处的青色过渡到近处的琥珀色。",

  "stat.vertices": "顶点",
  "stat.edges": "棱",
  "stat.faces": "面",
  "stat.cells": "胞",

  "probe.none": "未选中顶点",
  "probe.hint": "点击投影中的任意节点，查看它在四维空间里的原始坐标。",
  "probe.locked": "锁定",
  "probe.source": "原始向量 / R⁴",
  "probe.clear": "取消选中顶点",
  "probe.wTitle": "旋转后在第四坐标上的当前位置",
  "probe.wAfter": "旋转后的 w′",
  "probe.release": "释放顶点",
  "probe.tap": "点按投影中的节点",

  "ctrl.title": "仪器",
  "ctrl.aria": "模拟控制",
  "ctrl.drifting": "漂移中",
  "ctrl.manual": "手动",
  "ctrl.orientation": "姿态",
  "ctrl.scramble": "随机打乱",
  "ctrl.scrambleTitle": "随机设置全部六个旋转平面",
  "ctrl.tensor": "SO(4) 旋转张量",
  "ctrl.tensorMeta": "6 个平面 · 4 条轴",
  "ctrl.planeAria": "{plane} 平面内的旋转",
  "ctrl.autoDrift": "自动漂移",
  "ctrl.speedAria": "自动旋转速度",
  "ctrl.projection": "投影",
  "ctrl.perspective": "透视",
  "ctrl.eye": "四维视点距离",
  "ctrl.eyeAria": "四维视点到原点的距离",
  "ctrl.scale": "缩放",
  "ctrl.scaleAria": "投影缩放",
  "ctrl.veil": "胞面明度",
  "ctrl.veilAria": "胞面透明度",
  "ctrl.ortho": "四维正交投影",
  "ctrl.orthoAria": "第四维使用正交投影",
  "ctrl.orthoOn": "无近大远小",
  "ctrl.orthoOff": "近大远小",
  "ctrl.cells": "胞面",
  "ctrl.nodes": "节点",
  "ctrl.field": "粒子",
  "ctrl.hyperplane": "超平面",
  "ctrl.sliceAria": "启用 W 超平面切片",
  "ctrl.slicePosAria": "W 超平面的位置",
  "ctrl.cutEdges": "{n} 条截棱",
  "ctrl.surfaceHidden": "未切片",
  "ctrl.sliceNote": "用一个三维空间切开{name}。琥珀色轮廓就是精确的三维截面。",
  "ctrl.reset": "复位仪器",

  "stage.aria": "四维观测台",
  "stage.canvasAria": "可交互的四维多胞体投影。拖拽即可在四维空间中旋转。",
  "stage.observation": "观测 / 001",
  "stage.schlafli": "施莱夫利符号 {s}",
  "stage.evolving": "运转中",
  "stage.held": "已暂停",
  "stage.perspective": "四维透视",
  "stage.flat": "W 正交",
  "stage.axisAria": "坐标轴颜色图例",
  "stage.cutEdges": "{n} 条截棱",
  "stage.cueTitle": "亲手转动第四个维度",
  "stage.cueSub": "拖拽旋转 · Shift+拖拽转动三维视角",
  "stage.cueSubTouch": "单指拖动旋转 · 双指捏合缩放",
  "stage.drag": "拖拽",
  "stage.shiftDrag": "Shift+拖拽",
  "stage.space3": "三维视角",
  "stage.scroll": "滚轮",
  "stage.scale": "缩放",
  "stage.orbit": "漫游",
  "stage.view": "视角",
  "stage.presetsAria": "视角预设",

  "guide.eyebrow": "观测手记 / 仪器使用说明",
  "guide.titlePre": "读懂",
  "guide.titleEm": "第四个维度",
  "guide.titlePost": "",
  "guide.close": "关闭观测手记",
  "guide.lede":
    "屏幕有两条轴，房间有三条。这台仪器把一个物体放进四维空间，让它在六个彼此独立的平面里转动，再把一只「四维眼睛」看到的景象投到你的显示器上。这里没有任何装饰性的东西：每一个顶点都先在 R⁴ 里算出来，然后才到达屏幕。",
  "guide.c1Index": "01 / 坐标轴",
  "guide.c1Title": "一条够不着的坐标",
  "guide.c1BodyA": "这里的一个点是四维向量 ",
  "guide.c1BodyB": "。前三个坐标你很熟悉；第四个坐标 ",
  "guide.c1BodyC": " 没有任何可见的方向——在投影里，它改变的是大小与颜色。",
  "guide.visible": "可见",
  "guide.hidden": "不可见",
  "guide.c2Index": "02 / 旋转",
  "guide.c2Title": "六个平面，而不是四条轴",
  "guide.c2BodyA":
    "四维旋转无法用「每条轴一个角度」来描述——它发生在六个相互独立的坐标平面里。拖拽形体时，你同时在改变 ",
  "guide.and": " 与 ",
  "guide.c2BodyB": "；六个滑杆可以把任意一个平面单独拎出来。",
  "guide.c3Index": "03 / 投影",
  "guide.c3Title": "影子是诚实的",
  "guide.c3BodyA": "一台位于 w = d₄ 的四维相机给出 ",
  "guide.c3BodyB":
    "。离相机近的点被放大并呈暖琥珀色，远处的点缩小并退入青色。得到的三维形体再经一台普通的三维相机投到屏幕上。",
  "guide.doublePerspective": "双重透视",
  "guide.c4Index": "04 / 切片",
  "guide.c4Title": "一个三维空间切开了什么",
  "guide.c4Body":
    "超平面控制把 w 固定在一个值上。多胞体里每一个穿过这个超平面的二维面都会留下一条线段，这些线段合起来，正是三维截面的全部棱。未经旋转的超立方体，在两端之间任何位置切开都是一个立方体；正二十四胞体从一个胞向中心切去，则会依次经过正八面体、截角八面体和立方八面体。打开超平面并来回扫动，看截面出现、长大、消失。",
  "guide.forms": "四种正多胞体",
  "guide.formStats": "{v} 顶点 · {e} 棱 · {f} 面 · {c} 胞",
  "guide.tips":
    "试试：Shift+拖拽转动三维视角 · 点击节点查看 w′ · 空格暂停 · S 切片 · R 复位 · 1–4 切换形体",
  "guide.enter": "进入沙盒",

  "app.record": "形体档案",
  "app.footer": "PARALLAX / 第四维度",
  "toast.view": "视角已切换 · {label}",
  "toast.scrambled": "旋转姿态已随机打乱",
  "toast.reset": "仪器已复位",
  "toast.loaded": "已载入{name} · {n} 个顶点",
  "toast.fullscreen": "当前浏览器不支持全屏",
  "toast.captureFail": "画面导出失败",
  "toast.captured": "画面已导出为 PNG",
  "toast.lang": "界面语言：中文",
};

const DICTS: Record<Lang, Record<MessageKey, string>> = { en, zh };

export type Vars = Record<string, string | number>;

export function translate(lang: Lang, key: MessageKey, vars?: Vars): string {
  let text = DICTS[lang][key] ?? en[key];
  if (vars) {
    text = text.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in vars ? String(vars[name]) : match
    );
  }
  return text;
}

/* ── Localised data ────────────────────────────────────────────────────── */

export interface PolytopeText {
  name: string;
  shortName: string;
  family: string;
  cellName: string;
  tagline: string;
  description: string;
  dual: string;
  vertexFigure: string;
}

const POLYTOPE_ZH: Record<ObjectId, PolytopeText> = {
  tesseract: {
    name: "超立方体",
    shortName: "8-cell",
    family: "超立方体家族",
    cellName: "立方体胞",
    tagline: "一个立方体，向自身之外延伸。",
    description:
      "立方体的四维类比。16 个顶点围成 8 个立方体胞，每个胞都隔着一个正方形面与相邻的胞相接。在三维里，我们只能见到它的影子。",
    dual: "正十六胞体",
    vertexFigure: "正四面体",
  },
  cell16: {
    name: "正十六胞体",
    shortName: "16-cell",
    family: "正轴形家族",
    cellName: "正四面体胞",
    tagline: "四条轴，两两相对。",
    description:
      "四维的正轴形（交叉多胞体）。8 个顶点沿四条坐标轴两两相对；每个胞从四条轴上各取一个端点围成，共得到 2⁴ = 16 个正四面体胞。",
    dual: "超立方体",
    vertexFigure: "正八面体",
  },
  cell24: {
    name: "正二十四胞体",
    shortName: "24-cell",
    family: "四维特有 · 无三维对应",
    cellName: "正八面体胞",
    tagline: "只属于四维的多胞体。",
    description:
      "一个没有三维对应物的正多胞体。24 个顶点连成 96 条棱、96 个三角形面，组成 24 个正八面体胞。它是自对偶的，而且只存在于四维空间。",
    dual: "自对偶",
    vertexFigure: "立方体",
  },
  cell5: {
    name: "正五胞体",
    shortName: "5-cell",
    family: "单纯形家族",
    cellName: "正四面体胞",
    tagline: "五个点，两两相连。",
    description:
      "最简单的四维正多胞体：正四维单纯形。5 个顶点两两相连，边界由 5 个正四面体组成。",
    dual: "自对偶",
    vertexFigure: "正四面体",
  },
};

export function polytopeText(lang: Lang, polytope: Polytope): PolytopeText {
  if (lang === "zh") return POLYTOPE_ZH[polytope.id];
  return {
    name: polytope.name,
    shortName: polytope.shortName,
    family: polytope.family,
    cellName: polytope.cellName,
    tagline: polytope.tagline,
    description: polytope.description,
    dual: polytope.dual,
    vertexFigure: polytope.vertexFigure,
  };
}

const PRESET_ZH: Record<string, { label: string; caption: string }> = {
  atlas: { label: "全景", caption: "六个平面缓慢漂移" },
  unfold: { label: "展开", caption: "打开 W 平面" },
  close: { label: "近场", caption: "低视点，深透视" },
  section: { label: "截面", caption: "W = +0.18 超平面" },
};

export function presetText(lang: Lang, preset: SandboxPreset) {
  if (lang === "zh" && PRESET_ZH[preset.id]) return PRESET_ZH[preset.id];
  return { label: preset.label, caption: preset.caption };
}

const PLANE_TITLES: Record<Lang, string[]> = {
  en: [
    "3-space · fixes Z, W",
    "3-space · fixes Y, W",
    "4-space · fixes Y, Z",
    "3-space · fixes X, W",
    "4-space · fixes X, Z",
    "4-space · fixes X, Y",
  ],
  zh: [
    "三维 · 固定 Z、W",
    "三维 · 固定 Y、W",
    "四维 · 固定 Y、Z",
    "三维 · 固定 X、W",
    "四维 · 固定 X、Z",
    "四维 · 固定 X、Y",
  ],
};

export function planeTitle(lang: Lang, index: number) {
  return PLANE_TITLES[lang][index] ?? "";
}

export const DOCUMENT_TITLE: Record<Lang, string> = {
  zh: "四维沙盒 · Parallax",
  en: "Parallax — Fourth Dimension Sandbox",
};

/* ── React binding ─────────────────────────────────────────────────────── */

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MessageKey, vars?: Vars) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

function readStoredLang(): Lang {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "zh" || stored === "en") return stored;
  } catch {
    /* storage can be unavailable in private contexts */
  }
  return "zh";
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readStoredLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang === "zh" ? "zh-CN" : "en";
    root.classList.toggle("lang-zh", lang === "zh");
    root.classList.toggle("lang-en", lang === "en");
    document.title = DOCUMENT_TITLE[lang];
  }, [lang]);

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang, setLang]
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const value = useContext(LangContext);
  if (!value) {
    throw new Error("useLang must be used inside <LangProvider>.");
  }
  return value;
}

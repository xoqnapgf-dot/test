// 图片装载策略（三级，保证任何环境都能构建、都能显示）：
// 1) src/assets/images/*.webp 存在 → 构建时内联为 data URI（单文件/离线最优）
//    这里用 import.meta.glob 而不是静态 import：文件缺失时构建不会失败。
// 2) 内联缺失 → 运行时退回 public/images/<name>.jpg 的相对路径（文件夹部署可用）。
// 3) 两者都取不到 → 用程序生成的渐变占位图，绝不白图、绝不 404 报错。
//
// 若 webp 缺失，可用 `node scripts/build-images.mjs`（需 npm i -D sharp）
// 或任何工具把 public/images/*.jpg 转成 1600w / 800w 两档 webp 放回 src/assets/images/。

const inlined = import.meta.glob<string>("./assets/images/*.webp", {
  eager: true,
  import: "default",
});

const NAMES = [
  "abyss-god",
  "dream-layers",
  "dyson-spheres",
  "grape-vine",
  "luo-chenxi",
  "prism-tower",
  "star-abyss",
  "grey-mist",
  "math-board",
  "far-shore",
] as const;

export type ImgName = (typeof NAMES)[number];

/** 每个主题一组占位渐变色，兜底时也保持画面气质 */
const PLACEHOLDER_HUES: Record<ImgName, [string, string, string]> = {
  "abyss-god": ["#050810", "#0c1b33", "#1b3a5c"],
  "dream-layers": ["#0a0614", "#241440", "#4a2a6e"],
  "dyson-spheres": ["#070505", "#2a1608", "#5c3a14"],
  "grape-vine": ["#060a06", "#14281a", "#2a4a30"],
  "luo-chenxi": ["#0a0a12", "#2a2440", "#5c5080"],
  "prism-tower": ["#06080c", "#142433", "#2a4a5c"],
  "star-abyss": ["#04040a", "#101c38", "#243a6e"],
  "grey-mist": ["#08090b", "#1c2024", "#343a40"],
  "math-board": ["#070709", "#1a1a20", "#2e2e38"],
  "far-shore": ["#050709", "#0c1a24", "#1a3344"],
};

function placeholder(name: ImgName): string {
  const [a, b, c] = PLACEHOLDER_HUES[name];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900">` +
    `<defs><radialGradient id="g" cx="50%" cy="38%" r="85%">` +
    `<stop offset="0%" stop-color="${c}"/><stop offset="55%" stop-color="${b}"/>` +
    `<stop offset="100%" stop-color="${a}"/></radialGradient></defs>` +
    `<rect width="1600" height="900" fill="url(#g)"/></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

/** 相对当前文档解析 public/ 里的真实文件（文件夹部署形态） */
function publicUrl(file: string): string {
  try {
    const base = (document.baseURI || location.href).replace(/[?#].*$/, "").replace(/[^/]*$/, "");
    return new URL("images/" + file, base).href;
  } catch {
    return "./images/" + file;
  }
}

function pick(name: ImgName, suffix: "" | "-sm"): string {
  const key = `./assets/images/${name}${suffix}.webp`;
  const hit = inlined[key];
  if (hit) return hit;
  // -sm 缺失时退回全尺寸内联
  if (suffix === "-sm") {
    const full = inlined[`./assets/images/${name}.webp`];
    if (full) return full;
  }
  if (typeof document !== "undefined") return publicUrl(`${name}.jpg`);
  return placeholder(name);
}

/** 图片加载失败时的兜底（挂到 <img onError>）：相对路径 404 → 占位渐变 */
export function imgFallback(e: { currentTarget: HTMLImageElement }, name: ImgName) {
  const el = e.currentTarget;
  if (el.dataset.fb === "1") return;
  el.dataset.fb = "1";
  el.src = placeholder(name);
}

export const IMG: Record<string, { full: string; sm: string }> = Object.fromEntries(
  NAMES.map((n) => [n, { full: pick(n, ""), sm: pick(n, "-sm") }])
);

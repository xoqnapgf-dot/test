/**
 * 素材路径一律为相对路径，素材文件位于 public/ → 构建后位于 dist/ 同级目录。
 * 这样 dist 可以放在任意静态托管的任意子目录，也可以直接用 file:// 打开。
 */
export const asset = (p: string): string => `./${p}`;

/** 需要写入 CSS 自定义属性时，相对文档地址解析为运行时 URL（不含任何写死的绝对路径） */
export const absAsset = (p: string): string =>
  new URL(`./${p}`, document.baseURI).href;

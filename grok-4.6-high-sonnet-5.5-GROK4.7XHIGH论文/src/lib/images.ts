/**
 * dist 部署为独立文件（不内联）：运行时按 document.baseURI 解析 ./images/ 相对路径，
 * file:// 双击与任意子目录静态托管均可显示。
 */
const img = (name: string) =>
  new URL(`./images/${name}`, typeof document !== "undefined" ? document.baseURI : "/").href;

export const images = {
  far: img("ink-peaks-far.jpg"),
  near: img("ink-peaks-near.jpg"),
  wash: img("ink-wash.jpg"),
  paper: img("paper-fiber.jpg"),
};

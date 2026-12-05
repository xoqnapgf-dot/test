import hero from "./assets/img/hero.webp";
import house from "./assets/img/house.webp";
import office from "./assets/img/office.webp";
import fu from "./assets/img/fu.webp";
import hong from "./assets/img/hong.webp";
import liu from "./assets/img/liu.webp";
import twins from "./assets/img/twins.webp";
import eraser from "./assets/img/eraser.webp";
import vending from "./assets/img/vending.webp";
import garage from "./assets/img/garage.webp";
import { docxBase64 } from "./assets/bible-docx";

/**
 * 所有图片与 DOCX 都以 import 方式进入构建,由 vite-plugin-singlefile 内联,
 * 因此只拿到 dist/index.html 也不会出现 404 / 白屏。
 * 原图保存在 public/images/,DOCX 同时保存在 public/。
 */
export const IMG = { hero, house, office, fu, hong, liu, twins, eraser, vending, garage };
export const DOCX_NAME = "罪恶世界_人设与基础设定档案_v1.docx";
const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export interface Portrait {
  src: string;
  pos: string;
  scale?: number;
  origin?: string;
}
export const PORTRAIT: Record<string, Portrait> = {
  fu: { src: fu, pos: "50% 16%" },
  hong: { src: hong, pos: "42% 14%", scale: 1.24, origin: "0% 16%" },
  liu: { src: liu, pos: "50% 12%" },
  jinyh: { src: twins, pos: "10% 28%" },
  jinyx: { src: twins, pos: "94% 28%" },
};

export function downloadDocx() {
  const bin = atob(docxBase64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: DOCX_MIME }));
  const a = document.createElement("a");
  a.href = url;
  a.download = DOCX_NAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

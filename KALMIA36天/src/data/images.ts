// 全部画作内联进产物：直接引用包内 public/img 原件（相对路径导入，构建时转 base64）
// 不依赖任何生成脚本或外部链接，下载即可构建。
import daluo from "../../public/img/daluo.jpg?inline";
import hero from "../../public/img/hero.jpg?inline";
import paper from "../../public/img/paper.jpg?inline";
import sejie from "../../public/img/sejie.jpg?inline";
import shangqing from "../../public/img/shangqing.jpg?inline";
import sifan from "../../public/img/sifan.jpg?inline";
import taiqing from "../../public/img/taiqing.jpg?inline";
import wuse from "../../public/img/wuse.jpg?inline";
import yujie from "../../public/img/yujie.jpg?inline";
import yuqing from "../../public/img/yuqing.jpg?inline";

export const IMAGES = {
  daluo,
  hero,
  paper,
  sejie,
  shangqing,
  sifan,
  taiqing,
  wuse,
  yujie,
  yuqing,
};

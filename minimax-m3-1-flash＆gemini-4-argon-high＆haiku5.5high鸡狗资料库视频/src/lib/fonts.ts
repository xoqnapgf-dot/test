import { FONT_FACE_CSS } from './fontFaces';
import { INLINE_ASSETS } from './inlineAssets';

let initialized = false;

function resolveInlineFallback(img: HTMLImageElement) {
  const raw = img.getAttribute('src') || '';
  if (!raw || raw.startsWith('data:')) return;
  const clean = raw.replace(/^\.?\//, '');
  const fallback = INLINE_ASSETS[clean];
  if (fallback && img.src !== fallback) {
    img.dataset.relativeSrc = clean;
    img.src = fallback;
  }
}

export function useFonts() {
  if (typeof document === 'undefined' || initialized) return;
  initialized = true;

  // 1. 注入双模 @font-face（优先 ./fonts/xxx.woff2 相对路径，回退 data:font/woff2;base64）
  const el = document.createElement('style');
  el.id = 'arch-font-faces';
  el.setAttribute('data-fonts', 'subset-dual');
  el.textContent = FONT_FACE_CSS;
  document.head.appendChild(el);

  // 2. 全局 <img> 相对路径守护：若处于单文件无静态目录环境，自动回退内联 Data URI
  window.addEventListener(
    'error',
    (ev) => {
      const target = ev.target;
      if (target instanceof HTMLImageElement) {
        resolveInlineFallback(target);
      }
    },
    true,
  );
}

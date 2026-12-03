/* Small, shared exit sign for opening any work on its own. */
(() => {
  'use strict';
  const mount = () => {
    if (document.getElementById('gallery-return')) return;
    const style = document.createElement('style');
    style.textContent = `#gallery-return{all:initial;position:fixed;z-index:2147483647;bottom:max(12px,env(safe-area-inset-bottom));left:max(12px,env(safe-area-inset-left));top:auto;display:inline-flex;align-items:center;gap:8px;padding:9px 13px;border:1px solid #d8b87d77;border-radius:999px;background:rgba(16,17,21,.84);color:#f0eee8;box-shadow:0 5px 22px #0005;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font:600 12px/1.2 system-ui,-apple-system,sans-serif;letter-spacing:.02em;text-decoration:none;cursor:pointer;transition:background .18s ease,border-color .18s ease}#gallery-return:hover{background:rgba(39,35,30,.96);border-color:#e3c894}#gallery-return:focus-visible{outline:3px solid #e3c894;outline-offset:3px}#gallery-return .gallery-return-mark{color:#e0c48f;font-size:15px}`;
    document.head.append(style);
    const link = document.createElement('a');
    link.id = 'gallery-return';
    link.href = '../index.html';
    link.setAttribute('aria-label', '返回 AI 作品展厅');
    link.title = '返回作品展厅';
    const mark = document.createElement('span');
    mark.className = 'gallery-return-mark';
    mark.textContent = '←';
    const label = document.createElement('span');
    label.textContent = '作品展厅';
    link.append(mark, label);
    link.addEventListener('click', event => {
      if (window.parent !== window) {
        event.preventDefault();
        window.parent.postMessage({ type: 'gallery-close-preview' }, '*');
      }
    });
    document.body.append(link);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();

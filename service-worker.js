/* Cache the gallery shell and self-contained works; projects may cache their own assets. */
const CACHE_NAME = 'ai-works-gallery-v5';
const SHELL_FILES = [
  "./",
  "./index.html",
  "./gallery.css",
  "./gallery.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./apple-touch-icon.png",
  "./ai-constellation-cube/preview.jpg",
  "./ai-orbit-cube/preview.jpg",
  "./bandori-review-vol1/preview.jpg",
  "./bandori-review-vol2/preview.jpg",
  "./destruction-energy-explainer/preview.jpg",
  "./infinite-monkey-lab/preview.jpg",
  "./kaminare-pv/preview.jpg",
  "./power-scale-general-rules/preview.jpg",
  "./ruguo-mingtian-mv/preview.jpg",
  "./shader-seascape-render/preview.jpg",
  "./suno-v6-remaster/preview.jpg",
  "./suno-v6-remaster/index.html",
  "./suno-v6-remaster/src/app.js",
  "./suno-v6-remaster/src/style.css",
  "./suno-v6-remaster/data/songs.js",
  "./standalone/gpt-6-sol-max鹈鹕自行车我就是.html",
  "./standalone/match_p5brush.html",
  "./standalone/opus5.5high一纸为证.html",
  "./standalone/opus5.5午前二時の留守電_手書きPV.html",
  "./standalone/opus5.5天尊无名.html",
  "./standalone/opus55_intro.html",
  "./standalone/pelican-bike.html",
  "./standalone/sonnect5.5甲骨文视频会卡死.html",
  "./standalone/sonnet5high做的Claude-Opus-5.5-intro.html",
  "./standalone/葬天殇·界域全图.html",
  "./standalone/道家三十六天-v5.html",
  "./standalone/previews/pelican-infinite.jpg",
  "./standalone/previews/match-p5brush.jpg",
  "./standalone/previews/yizhi-weizheng.jpg",
  "./standalone/previews/gozen-niji-pv.jpg",
  "./standalone/previews/tianzun-wuming.jpg",
  "./standalone/previews/opus55-intro.jpg",
  "./standalone/previews/pelican-bike.jpg",
  "./standalone/previews/jiaguwen.jpg",
  "./standalone/previews/claude-opus-50s.jpg",
  "./standalone/previews/zangtianshang-map.jpg",
  "./standalone/previews/daojia-36-heavens.jpg"
];
const CACHE_PATHS = new Set(SHELL_FILES.map(path => new URL(path, self.registration.scope).pathname));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith('ai-works-gallery-') || key.startsWith('gallery-ciphertext-')) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !CACHE_PATHS.has(url.pathname)) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
    return response;
  })));
});

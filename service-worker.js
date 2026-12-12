/* Cache the gallery shell and self-contained works; projects may cache their own assets. */
/* Strategy split:
   - NETWORK_FIRST_FILES: the gallery shell and Suno works — always try the network first
     (with a short timeout) so published updates reach every visitor, including iPhone
     home-screen web apps; falls back to the cached copy when offline.
   - Everything else in SHELL_FILES is immutable (standalone works, preview .jpg files) and
     stays cache-first for maximum speed and offline support. */
const CACHE_NAME = 'ai-works-gallery-v10';
const NETWORK_FIRST_FILES = [
  "./",
  "./index.html",
  "./gallery.css",
  "./gallery.js",
  "./manifest.webmanifest",
  "./suno-v6-remaster/index.html",
  "./suno-v6-remaster/src/app.js",
  "./suno-v6-remaster/src/style.css",
  "./suno-v6-remaster/data/songs.js"
];
const CACHE_FIRST_FILES = [
  "./showroom-fonts/fonts.css",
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
const SHELL_FILES = [...NETWORK_FIRST_FILES, ...CACHE_FIRST_FILES];
const toPath = path => new URL(path, self.registration.scope).pathname;
const NETWORK_FIRST_PATHS = new Set(NETWORK_FIRST_FILES.map(toPath));
const CACHE_FIRST_PATHS = new Set(CACHE_FIRST_FILES.map(toPath));
const NETWORK_TIMEOUT_MS = 3500;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith('ai-works-gallery-') || key.startsWith('gallery-ciphertext-')) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const networkPromise = fetch(request).then(response => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  });
  const timeout = new Promise(resolve => setTimeout(() => resolve(null), NETWORK_TIMEOUT_MS));
  const winner = await Promise.race([networkPromise.catch(() => null), timeout]);
  if (winner) return winner;
  const cached = await cache.match(request);
  if (cached) return cached; // slow network — serve stale, network keeps updating the cache in the background
  return networkPromise; // nothing cached yet — wait for the network
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (NETWORK_FIRST_PATHS.has(url.pathname)) {
    event.respondWith(networkFirst(request));
    return;
  }
  // Shared font files are cached on first use instead of preloading the full (40 MB) bundle.
  // This keeps the exact face/subset available for subsequent offline openings without making
  // the service-worker install download thousands of unused font shards.
  if (url.pathname.startsWith(toPath('./showroom-fonts/'))) {
    event.respondWith(caches.match(request).then(async cached => {
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    }));
    return;
  }
  if (CACHE_FIRST_PATHS.has(url.pathname)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    })));
  }
});

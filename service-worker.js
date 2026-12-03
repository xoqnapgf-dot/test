/* Shell-only offline cache. Project pages keep their own storage and offline rules. */
const CACHE_NAME = 'ai-works-gallery-v2';
const SHELL_FILES = [
  './',
  './index.html',
  './gallery.css',
  './gallery.js',
  './gallery-return.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './apple-touch-icon.png',
  './bandori-review-vol1/preview.jpg',
  './bandori-review-vol2/preview.jpg',
  './destruction-energy-explainer/preview.jpg',
  './kaminare-pv/preview.jpg',
  './power-scale-general-rules/preview.jpg',
  './standalone/config.json',
  './standalone/gpt-6-sol-max鹈鹕自行车我就是.html.enc',
  './standalone/match_p5brush.html.enc',
  './standalone/opus5.5high一纸为证.html.enc',
  './standalone/opus5.5午前二時の留守電_手書きPV.html.enc',
  './standalone/opus5.5天尊无名.html.enc',
  './standalone/opus55_intro.html.enc',
  './standalone/pelican-bike.html.enc',
  './standalone/sonnect5.5甲骨文视频会卡死.html.enc',
  './standalone/sonnet5high做的Claude-Opus-5.5-intro.html.enc',
  './standalone/葬天殇·界域全图.html.enc',
  './standalone/道家三十六天-v5.html.enc'
];
const CACHE_PATHS = new Set(SHELL_FILES.map(path => new URL(path, self.registration.scope).pathname));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('ai-works-gallery-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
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

/* Optional encrypted static deployment. Never cache decrypted responses. */
const PROJECT_CACHE_NAME = 'gallery-ciphertext-v1';
let galleryKey = null;
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('gallery-ciphertext-') && key !== PROJECT_CACHE_NAME).map(key => caches.delete(key)))));
});
self.addEventListener('message', event => {
  if (event.data?.type === 'gallery-key' && event.data.key) galleryKey = event.data.key;
});
async function obtainKey() {
  if (galleryKey) return galleryKey;
  const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true});
  for (const client of windows) {
    const key = await new Promise(resolve => {
      const channel = new MessageChannel();
      const timer = setTimeout(() => { channel.port1.close(); resolve(null); }, 800);
      channel.port1.onmessage = event => { clearTimeout(timer); channel.port1.close(); resolve(event.data?.key || null); };
      client.postMessage({type:'gallery-request-key'}, [channel.port2]);
    });
    if (key) return (galleryKey = key);
  }
  return null;
}
const types = {html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', mjs:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8', json:'application/json', webmanifest:'application/manifest+json', svg:'image/svg+xml', jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp', gif:'image/gif', mp3:'audio/mpeg', wav:'audio/wav', ogg:'audio/ogg', mp4:'video/mp4', webm:'video/webm', woff:'font/woff', woff2:'font/woff2', ttf:'font/ttf', wasm:'application/wasm', txt:'text/plain; charset=utf-8', md:'text/plain; charset=utf-8', zip:'application/zip'};
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const prefix = new URL('protected/', self.registration.scope).pathname;
  if (url.origin !== self.location.origin || !url.pathname.startsWith(prefix)) return;
  event.respondWith((async () => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', {status:405});
    let name;
    try { name = decodeURIComponent(url.pathname.slice(prefix.length)); } catch { return new Response('Bad path', {status:400}); }
    if (!name || name.split('/').some(part => !part || part === '.' || part === '..')) return new Response('Bad path', {status:400});
    // The project's own service worker must not install: it would cache plaintext
    // and take control away from the encrypted resource handler.
    if (name === 'infinite-monkey-lab/sw.js') return new Response('Unavailable in encrypted deployment', {status:403});
    const key = await obtainKey();
    if (!key) return new Response('请先打开展厅并输入密码，再进入作品。', {status:401, headers:{'Content-Type':'text/plain; charset=utf-8', 'Cache-Control':'no-store'}});
    const encoded = new TextEncoder().encode(name);
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', encoded)), b => b.toString(16).padStart(2,'0')).join('');
    const ciphertextURL = new URL(`vault-files/${hash}.enc`, self.registration.scope);
    const cache = await caches.open(PROJECT_CACHE_NAME);
    let response = await cache.match(ciphertextURL);
    if (!response) {
      response = await fetch(ciphertextURL);
      if (!response.ok) return new Response('Resource not found', {status:404});
      await cache.put(ciphertextURL, response.clone());
    }
    try {
      const input = new Uint8Array(await response.arrayBuffer());
      const plain = await crypto.subtle.decrypt({name:'AES-GCM', iv:input.slice(0,12), additionalData:encoded}, key, input.slice(12));
      const size = plain.byteLength;
      const headers = {'Content-Type': types[name.split('.').pop().toLowerCase()] || 'application/octet-stream', 'Cache-Control':'no-store', 'Accept-Ranges':'bytes'};
      const range = request.headers.get('Range');
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!match || (!match[1] && !match[2])) return new Response(null, {status:416, headers:{'Content-Range':`bytes */${size}`}});
        let start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
        let end = match[1] && match[2] ? Number(match[2]) : size - 1;
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || start > end) return new Response(null, {status:416, headers:{'Content-Range':`bytes */${size}`}});
        end = Math.min(end, size - 1);
        headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
        headers['Content-Length'] = String(end - start + 1);
        return new Response(request.method === 'HEAD' ? null : plain.slice(start, end + 1), {status:206, headers});
      }
      headers['Content-Length'] = String(size);
      return new Response(request.method === 'HEAD' ? null : plain, {headers});
    } catch { return new Response('无法解密作品，请重新进入展厅。', {status:403, headers:{'Content-Type':'text/plain; charset=utf-8', 'Cache-Control':'no-store'}}); }
  })());
});

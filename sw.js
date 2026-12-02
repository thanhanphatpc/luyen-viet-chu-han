// Service worker: giữ DUY NHẤT một bản trang trong máy; có mạng thì tải bản mới và ghi đè bản cũ.
const CACHE = 'lvch-current';          // tên cố định -> luôn chỉ có 1 bản
const KEY = './index.html';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  const isPage = r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('/index.html');
  if (!isPage) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(KEY, { cache: 'no-cache' }); // hỏi lại máy chủ; không đổi thì nhận 304, rất nhẹ
      if (res.ok) { await cache.put(KEY, res.clone()); return res; } // ghi đè bản cũ
    } catch (_) {}
    return (await cache.match(KEY)) || Response.error();   // mất mạng -> dùng bản đã lưu
  })());
});

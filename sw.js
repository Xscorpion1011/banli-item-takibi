// İnternet yokken de açılsın diye sayfayı ve yazı tiplerini saklar. Itemler burada tutulmaz.
const DEPO = 'banli-item-3';
const TEMEL = ['./', 'takvim.html', 'itemler.txt', 'turkce.txt', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(DEPO).then(d => d.addAll(TEMEL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(k => k.startsWith('banli-item-') && k !== DEPO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;

  // Sayfa: önce internet (güncel sürüm), olmazsa saklanan kopya
  if (r.mode === 'navigate') {
    if (u.origin !== location.origin) return;
    const ad = u.pathname.endsWith('/takvim.html') ? 'takvim.html' : './';
    e.respondWith(fetch(r).then(c => {
      if (c.ok) { const k = c.clone(); e.waitUntil(caches.open(DEPO).then(d => d.put(ad, k))); }
      return c;
    }).catch(() => caches.match(ad)));
    return;
  }

  // Yazı tipleri ve simgeler: önce saklanan kopya
  if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(s => s || fetch(r).then(c => {
      if (c.ok || c.type === 'opaque') { const k = c.clone(); e.waitUntil(caches.open(DEPO).then(d => d.put(r, k))); }
      return c;
    })));
  }
});

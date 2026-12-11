/* MyMusic service worker — tampilan aplikasi disimpan supaya cepat dibuka.
   Lagu tidak lewat sini (lagu ada di IndexedDB).
   Naikkan angka versi setiap kali ada perubahan kode. */
const CACHE = 'mymusic-v1';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'tema/pulse.css', 'tema/pulse.js', 'tema/orbit.css', 'tema/orbit.js', 'tema/grid.css', 'tema/grid.js', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// ambil versi terbaru dari internet dulu, kalau offline pakai simpanan
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html')))
  );
});

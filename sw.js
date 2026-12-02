// 오프라인에서도 열리도록 앱 파일을 저장해 두는 서비스 워커
// 인터넷이 되면 항상 최신 파일을 먼저 받고, 안 되면 저장해 둔 파일을 써요.
const VERSION = 'v0.2.4';
const CACHE = 'workout-app-' + VERSION;
const FILES = ['./', './index.html', './css/style.css', './js/app.js', './js/store.js', './js/exercises.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (e) => {
  // 브라우저에 남아 있는 예전 파일 말고 서버의 최신 파일을 받아요
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => {
  if (e.data === 'skip-waiting') self.skipWaiting();
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});

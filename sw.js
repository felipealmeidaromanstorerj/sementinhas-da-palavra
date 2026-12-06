/* Sementinhas da Palavra — service worker (funciona sem internet) */
const VERSAO = 'sementinhas-v2';
const IMG = 'sementinhas-img-v1';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css?v=2', 'data/cards.js?v=2', 'data/guia.js?v=2', 'data/audio.js?v=2', 'js/srs.js?v=2', 'js/app.js?v=2',
  'fonts/fredoka-latin-500-normal.woff2', 'fonts/fredoka-latin-600-normal.woff2', 'fonts/fredoka-latin-700-normal.woff2',
  'fonts/nunito-latin-600-normal.woff2', 'fonts/nunito-latin-700-normal.woff2', 'fonts/nunito-latin-800-normal.woff2',
  'img/ui/icon-192.png', 'img/ui/icon-180.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSAO && k !== IMG).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Figuras, vozes e PDFs: do cache primeiro (guardados conforme aparecem)
  if (/\/img\/cards\/|\/audio\/|\/docs\//.test(url.pathname)) {
    e.respondWith(
      caches.open(IMG).then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => {
        if (r.ok && r.status === 200 && /\/img\/|\/audio\//.test(url.pathname)) c.put(req, r.clone());
        return r;
      })))
    );
    return;
  }

  // App: rede primeiro (para pegar atualizações) e cache se estiver sem internet
  e.respondWith(
    fetch(req).then((r) => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then((c) => c.put(req, copia)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then((hit) => hit || caches.match('index.html')))
  );
});

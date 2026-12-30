const CACHE_NAME = 'it005-uit-pwa-v3';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './assets/css/app.css?v=3',
  './assets/js/sync.js?v=3',
  './assets/js/lessons.js?v=3',
  './assets/js/slides.js?v=3',
  './assets/js/visuals-ch123.js?v=3',
  './assets/js/visuals-ch45.js?v=3',
  './assets/js/visuals.js?v=3',
  './assets/js/quiz.js?v=3',
  './assets/js/app.js?v=3',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './data/course.json',
  './data/questions.json',
  './data/slides.json',
  './assets/img/ch4-mindmap.png',
  './assets/img/ch5-mindmap.png',
  './assets/img/ck05-sr-q14.png',
  './assets/img/ck05-udp-demux-q20.png',
  './assets/img/ck05-wireshark-q30.png',
  './assets/img/ck05-reno-q38.png',
  './assets/img/ck22-switch-q7.png',
  './assets/img/ck22-nat-q9.png',
  './assets/img/ck22-dijkstra-q13.png',
  './assets/img/ck22-ospf-rip-q17.png',
  './assets/img/ck22-2switch-q20.png',
  './assets/img/ck22-mac-ip-q33.png',
  './assets/img/ck22-arb-q39.png',
  './assets/img/ckde1-switch-q16.png',
  './assets/img/ckde1-nat-q18.png',
  './assets/img/ckde1-reno-q28.png',
  './assets/img/ckde1-dijkstra-q32.png',
  './assets/img/ckde1-mac-ip-q38.png',
  './assets/img/ckde2-nat-q12.png',
  './assets/img/ckde2-2switch-q20.png',
  './assets/img/ckde2-dijkstra-q23.png',
  './assets/img/ckde2-reno-q26.png',
  './assets/img/ckde2-subnet-q29.png',
  './assets/img/ckde2-ipcount-q39.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept YouTube embeds or GitHub API sync calls
  if (
    url.hostname.includes('youtube') ||
    url.hostname.includes('ytimg.com') ||
    url.hostname.includes('api.github.com')
  ) {
    return;
  }

  // Network-first for HTML, JS, CSS & JSON so app code + data stay 100% version-matched when online
  const isAppCodeOrData =
    url.origin === self.location.origin &&
    (url.pathname.endsWith('.json') ||
      url.pathname.endsWith('.html') ||
      url.pathname.endsWith('.js') ||
      url.pathname.endsWith('.css') ||
      url.pathname.endsWith('/'));

  if (isAppCodeOrData) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Cache-first for heavy static media (images, PDFs, KaTeX/PDF.js CDN)
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && (url.origin === self.location.origin || url.hostname.includes('jsdelivr.net'))) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});

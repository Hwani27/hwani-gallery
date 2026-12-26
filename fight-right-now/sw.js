/* 지금 바로 파이트 서비스 워커.
   BUILD 는 index.html / en.html 의 <meta name="ba-version"> 과 같은 값이어야 합니다.
   sw.js?v=BUILD 로 등록되므로 BUILD 가 바뀌면 새 워커로 갱신됩니다. */
const BUILD = 'v6.5.0';
const CACHE = 'fight-right-now-' + BUILD;
const CORE = [
  './',
  './index.html',
  './lib/bf-camfx.js',
  './lib/GLTFLoader.js',
  './lib/bf-cc0.js',
  './icons/apple-touch-icon.png',
  './icons/favicon-64.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png'
];
/* en.html(약 3.8MB)과 캐릭터 .glb(각 1.3MB)는 미리 받지 않습니다.
   처음 쓰는 순간 fetch 핸들러가 캐시에 넣으므로 설치 용량은 가볍게 유지됩니다. */

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u =>
    fetch(new Request(u, { cache: 'reload' }))
      .then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return c.put(u, r) })
      .catch(() => null)
  ))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.indexOf('fight-right-now-') === 0 && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
  if (e.data === 'build') {
    const msg = { build: BUILD };
    if (e.ports && e.ports[0]) e.ports[0].postMessage(msg);
    else if (e.source) e.source.postMessage(msg);
  }
});
const put = (req, res) => { if (res && res.ok && res.type === 'basic') caches.open(CACHE).then(c => c.put(req, res.clone())); };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.slice(-6) === '/sw.js') return;
  if (req.mode === 'navigate') {
    /* 문서는 항상 네트워크 우선 → 새 버전 즉시 반영, 오프라인일 때만 캐시 */
    e.respondWith(fetch(req).then(r => { put(req, r); return r; })
      .catch(() => caches.open(CACHE).then(c => c.match(req).then(hit => hit || c.match('./index.html')))));
    return;
  }
  /* 정적 파일은 캐시 우선 + 뒤에서 갱신(다음 방문에 최신). ?v= 로 캐시 버스터를 걸면 캐시 키가 달라져 새로 받습니다. */
  e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => {
    const net = fetch(req).then(r => { put(req, r); return r; }).catch(() => null);
    return hit || net.then(r => r || new Response('', { status: 504, statusText: 'offline' }));
  })));
});

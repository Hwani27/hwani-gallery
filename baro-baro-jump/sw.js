/* 지금 바로 점프 오프라인 서비스 워커. BUILD는 index.html 의 <meta name="ba-version"> 과 같은 값이어야 합니다. */
const BUILD = 'v6.9.91';
const CACHE = 'baro-jump-' + BUILD;
// index/en 두 페이지를 모두 선받지 않습니다. three.js 는 두 페이지가 함께 쓰므로 한 번만,
// en.html 은 영어 사용자가 처음 열 때 navigate 핸들러가 캐시합니다(설치 용량 5.4MB → 3.4MB).
const CORE = ['./',
  './index.html',
  './js/three.min.js',
  './js/jump-game.ko.js',
  './js/play-admob-ads.js',
  './js/toss-bridge.js',
  './js/toss-jump-ads.js',
  './js/jump-boost1512.js',
  './js/jump-visual-polish.js',
  './js/jump-starcoin-p2.js',
  './js/jump-stage-fx.js',
  './js/pad-kit.js',
  './js/jump-pad.js',
  './js/jump-glguard.js',
  './js/jump-jp3.js',
  './js/jump-legal.js',
  './js/jump-play-games.js',
  './js/jump-insets.js',
  './js/jump-star-look.js',
  './js/jump-star-look-w2.js',
  './js/jump-star-look-w2-2.js',
  './js/jump-star-look-w2-3.js',
  './js/jump-star-look-w4.js',
  './js/jump-star-look-w2-4.js',
  './js/jump-star-look-w4-2.js',
  './js/jump-star-look-w4-3.js',
  './js/jump-star-look-w5.js',
  './js/jump-star-look-w4-4.js',
  './js/jump-star-look-w5-2.js',
  './js/jump-star-look-w5-3.js',
  './js/jump-star-look-w5-4.js',
  './js/jump-star-look-s1.js',
  './js/jump-star-look-e5.js',
  './js/jump-star-look-e1.js',
  './js/jump-star-look-e2.js',
  './js/jump-star-look-w3.js',
  './js/jump-star-look-w6-1.js',
  './js/jump-star-look-w6-2.js',
  './js/jump-star-look-w6-4.js',
  './js/jump-star-look-w6-3.js',
  './js/jump-star-look-e4.js',
  './js/jump-star-look-e3.js',
  './js/jump-star-look-s2-m1.js',
  './fonts/Pretendard-Bold.subset.woff2',
  './fonts/Pretendard-Medium.subset.woff2',
  './icons/apple-touch-icon.png',
  './icons/favicon-64.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u =>
    fetch(new Request(u, { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return c.put(u, r); })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('baro-jump-') && k !== CACHE).map(k => caches.delete(k))))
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
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
      return r;
    }).catch(() => caches.open(CACHE).then(c => c.match(req).then(hit => hit || c.match('./index.html')))));
    return;
  }
  // (v6.9.31) 갱신 엇갈림 막기: 새 화면(HTML)이 옛 서비스 워커 아래에서 열리면 ?v= 가 이 저장본(BUILD)과 달라요.
  // 그때 옛 js 를 주면 새 화면과 옛 코드가 섞이므로 먼저 새 파일을 받고, 끊겨 있을 때만 저장본을 줘요.
  const want = url.searchParams.get('v');
  if (want && 'v' + want !== BUILD) {
    e.respondWith(fetch(req).then(r => { if (r && r.ok) return r; throw new Error('status'); })
      .catch(() => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(hit => hit || new Response('', { status: 504 }))));
    return;
  }
  // 정적 파일은 캐시를 먼저 주되, 뒤에서 새 파일을 받아 둔다(다음 방문에 최신). BUILD 가 바뀌면 통째로 새로 받는다.
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(r => { if (r && r.ok && r.type === 'basic') c.put(req, r.clone()); return r; }).catch(() => null);
    if (hit) return hit;
    return net.then(r => r || new Response('', { status: 504 }));
  })));
});

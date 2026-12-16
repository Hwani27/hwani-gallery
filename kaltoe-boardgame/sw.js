/* 칼퇴 보드게임 웹/PWA 서비스 워커 (빌드 2026-12-15T07:08:09.677Z) */
const CACHE = "kaltoe-web-20261217-castfix";
/* 첫 설치 때 전부 내려받지 않는다: 홈 화면에 필요한 것만 미리 캐시하고,
   게임·퍼즐·three.min.js·폰트·효과음은 처음 쓸 때 아래 fetch 핸들러가 런타임 캐시에 넣는다.
   (예전에는 네 게임 전체 + 589KB three + 폰트 539KB까지 첫 방문에 받았다) */
const FILES = ["./index.html","./home.css","./quick.css","./manifest.webmanifest","./icons/icon-192.png","./js/i18n.js","./js/toss-bridge.js","./js/three-loader.js","./js/cast3d.js","./js/office.js","./js/settings-ui.js","./js/quick.js","./js/home.js"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;              // 외부 요청은 건드리지 않는다
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res && res.status === 200) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return res;
  })));
});

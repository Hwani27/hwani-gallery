/* 칼퇴 보드게임 웹/PWA 서비스 워커 (2026-12-19 캐시 버전 표기 통일) */
const CACHE = "kaltoe-web-20261219b";
/* 첫 설치 때 전부 내려받지 않는다: 홈 화면에 필요한 것만 미리 캐시하고,
   게임·퍼즐·three.min.js·폰트·효과음은 처음 쓸 때 아래 fetch 핸들러가 런타임 캐시에 넣는다. */
const FILES = ["./index.html","./home.css","./quick.css","./manifest.webmanifest","./icons/icon-192.png","./js/i18n.js","./js/toss-bridge.js","./js/three-loader.js","./js/cast3d.js","./js/office.js","./js/office-bg.js","./office-bg/still-p.webp","./office-bg/still-l.webp","./js/settings-ui.js","./js/quick.js","./js/home.js","./main.css","./omok/index.html","./js/game-uno.js","./sfx/select.mp3","./sfx/pop.mp3","./sfx/win.mp3","./sfx/lose.mp3"];
self.addEventListener('install', e => {
  /* cache:'reload' 가 핵심이다. 그냥 addAll(FILES) 하면 HTTP 캐시(GitHub Pages max-age=600)에
     남아 있던 옛 파일이 새 캐시에 그대로 다시 들어가서, 캐시 버전을 올려도 옛 코드가 계속 돈다.
     아이폰에서 cast3d 수정본이 안 내려가던 원인이 이것이다. */
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  /* 같은 origin(hwani27.github.io)의 다른 게임 캐시까지 지우지 않게 내 접두사만 정리한다 */
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.indexOf('kaltoe-') === 0 && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
function putCache(req, res) {
  if (res && res.status === 200) {
    const cp = res.clone();
    caches.open(CACHE).then(c => c.put(req, cp)).catch(() => {});
  }
  return res;
}
function cacheFallback(req) {
  return caches.open(CACHE)
    .then(c => c.match(req, { ignoreSearch: true }))
    .then(hit => hit || caches.open(CACHE).then(c => c.match('./index.html', { ignoreSearch: true })));
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;              // 외부 요청은 건드리지 않는다
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => putCache(req, res)).catch(() => cacheFallback(req)));
    return;
  }
  /* 코드(JS/CSS/HTML)는 네트워크 우선 + ETag 재검증(no-cache).
     예전 캐시 우선 방식은 배포해도 옛 코드가 무기한 남아 있었다. 오프라인일 때만 캐시로 떨어진다. */
  if (/\.(js|css|html|webmanifest)$/.test(url.pathname)) {
    e.respondWith(
      fetch(new Request(req, { cache: 'no-cache' }))
        .catch(() => fetch(req))
        .then(res => putCache(req, res))
        .catch(() => cacheFallback(req))
    );
    return;
  }
  /* 폰트·이미지·효과음은 캐시 우선 */
  e.respondWith(caches.open(CACHE).then(c => c.match(req)).then(hit => hit || fetch(req).then(res => putCache(req, res))));
});

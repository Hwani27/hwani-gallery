/* 지금 바로 쏴! 오프라인 서비스 워커 (v131)
 * - 페이지(HTML): 네트워크 먼저, 안 되면 저장본 → 새 버전은 온라인이면 바로 받아요.
 * - 그 밖의 같은 출처 파일(js·css·모델·텍스처·소리): 저장본 먼저, 없으면 받아서 저장.
 *   js·css는 ?v=N 이 바뀌면 다른 주소라 새로 받아요.
 * - 버전을 올릴 때 CACHE 이름도 같이 올리면 지난 저장본이 지워져요.
 * - 다른 출처(광고 SDK 등)는 손대지 않아요. */
const CACHE = "srn-v192";
const CORE = ["./", "./index.html", "./en.html", "./ja.html"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("srn-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    e.respondWith(fetch(req).then((r) => { if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((m) => m || caches.match("./index.html"))));
    return;
  }
  if (req.headers.get("range")) return; // 소리 부분 요청은 그대로
  e.respondWith(caches.match(req).then((m) => m || fetch(req).then((r) => {
    if (r && r.ok && r.type === "basic") { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)).catch(() => {}); }
    return r;
  })));
});

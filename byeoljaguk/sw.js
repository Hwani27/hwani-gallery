/*
 * 별자국 웹판: 인터넷이 끊겨도 마지막에 놀던 곳까지 다시 열리게(2026-12-23, 31차).
 *
 * - 온라인일 때는 늘 인터넷에서 먼저 받아요. 그래서 새 버전이 늦게 보이는 일이 없어요.
 *   이름에 해시가 붙은 assets/ 파일만(내용이 바뀌면 이름도 바뀜) 남겨 둔 것을 바로 써요.
 * - 인터넷에서 못 받으면 남겨 둔 파일을 꺼내요.
 * - 새 버전이 나오면(index.html 이 달라지면) 예전 assets/ 는 지워요.
 */
const CACHE = "byeoljaguk-offline-v1";
const BASE = new URL("./", self.location.href).href;
const INDEX = BASE + "index.html";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const strip = (url) => {
  const u = new URL(url);
  u.hash = "";
  u.search = "";
  return u.href;
};

async function keepIndex(response) {
  const cache = await caches.open(CACHE);
  const next = await response.text();
  const old = await cache.match(INDEX);
  if (old && (await old.text()) !== next) {
    for (const req of await cache.keys()) if (req.url.startsWith(BASE + "assets/")) await cache.delete(req);
  }
  await cache.put(INDEX, new Response(next, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
}

async function keep(url, response) {
  if (!response || response.status !== 200 || response.type === "opaque") return;
  try {
    const cache = await caches.open(CACHE);
    await cache.put(url, response);
  } catch {
    // 공간이 모자라면 남기지 않아요(온라인에서는 상관없어요).
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  // 소리 파일의 조각 요청(Range)은 그대로 두어요.
  if (req.method !== "GET" || !req.url.startsWith(BASE) || req.headers.has("range")) return;
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res.ok && strip(req.url).replace(/index\.html$/, "") === BASE) event.waitUntil(keepIndex(res.clone()));
          return res;
        } catch (error) {
          const kept = await (await caches.open(CACHE)).match(INDEX);
          if (kept) return kept;
          throw error;
        }
      })(),
    );
    return;
  }
  const url = strip(req.url);
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (url.startsWith(BASE + "assets/")) {
        const hit = await cache.match(url);
        if (hit) return hit;
      }
      try {
        const res = await fetch(req);
        if (res.status === 200) event.waitUntil(keep(url, res.clone()));
        return res;
      } catch (error) {
        const kept = await cache.match(url);
        if (kept) return kept;
        throw error;
      }
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "keep" || !Array.isArray(data.urls)) return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      if (!(await cache.match(INDEX))) {
        const res = await fetch(BASE).catch(() => null);
        if (res && res.ok) await keepIndex(res);
      }
      for (const raw of data.urls.slice(0, 1500)) {
        if (typeof raw !== "string" || !raw.startsWith(BASE)) continue;
        const url = strip(raw);
        if (url === BASE || url === BASE + "sw.js" || (await cache.match(url))) continue;
        // 방금 받은 파일이라 브라우저가 갖고 있는 것을 그대로 써요.
        const res = await fetch(url, { cache: "force-cache" }).catch(() => null);
        if (res) await keep(url, res);
      }
    })(),
  );
});

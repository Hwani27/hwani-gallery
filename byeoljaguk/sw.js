/*
 * 별자국 웹판: 인터넷이 끊겨도 마지막에 놀던 곳까지 다시 열리게(2026-12-23, 31차).
 *
 * - 온라인일 때는 늘 인터넷에서 먼저 받아요. 그래서 새 버전이 늦게 보이는 일이 없어요.
 *   이름에 해시가 붙은 assets/ 파일만(내용이 바뀌면 이름도 바뀜) 남겨 둔 것을 바로 써요.
 * - 인터넷에서 못 받으면 남겨 둔 파일을 꺼내요.
 * - 새 버전이 나오면(index.html 이 달라지면) 예전 assets/ 는 지워요.
 *
 * 2027-01-02 (v2): "Importing a module script failed" 재발 방지
 * - Cache Storage 에는 코드만 남겨요(해시 붙은 assets/ 모듈·CSS 와 첫 화면의 작은 스크립트).
 *   models/·textures/·audio/ 같은 큰 자산(약 66MB)은 넣지 않아요. iOS 저장 압박·쿼터 축출로
 *   모듈 청크가 사라지던 문제를 막고, 큰 자산은 브라우저 HTTP 캐시에 맡겨요.
 * - 캐시 이름을 v2 로 올리고, activate 때 예전 버전 캐시(큰 자산이 들어 있던 v1)를 지워요.
 * - 오프라인 첫 화면(캐시된 INDEX)은 그 index 가 가리키는 진입 모듈이 캐시에 있을 때만 내줘요.
 *   캐시에 없는(해시가 바뀐) 청크를 가리키는 구 index 를 내주면 모듈 import 가 404 로 실패해요.
 */
const CACHE_PREFIX = "byeoljaguk-offline-";
const CACHE = CACHE_PREFIX + "v2";
const BASE = new URL("./", self.location.href).href;
const INDEX = BASE + "index.html";
// index.html 이 바로 읽는 해시 없는 작은 코드만 함께 남겨요.
const EXTRA_CODE = new Set([BASE + "graphics-grade.js", BASE + "dino-vehicle.js"]);

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      // 버전이 바뀌면 예전 캐시를 모두 지워요(예전 캐시에 남은 큰 자산·구 청크 포함).
      try {
        const keys = await caches.keys();
        await Promise.all(keys.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE).map((name) => caches.delete(name)));
      } catch {
        // 예전 캐시를 못 지워도 새 캐시로 동작해요.
      }
      await self.clients.claim();
    })(),
  ),
);

const strip = (url) => {
  const u = new URL(url);
  u.hash = "";
  u.search = "";
  return u.href;
};

// Cache Storage 에 남길 것은 코드뿐이에요(해시 붙은 assets/ 와 첫 화면의 작은 스크립트).
function shouldKeep(url) {
  return url.startsWith(BASE + "assets/") || EXTRA_CODE.has(url);
}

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
  if (!shouldKeep(url)) return;
  try {
    const cache = await caches.open(CACHE);
    await cache.put(url, response);
  } catch {
    // 공간이 모자라면 남기지 않아요(온라인에서는 상관없어요).
  }
}

// 캐시에 남긴 첫 화면이 지금도 쓸 수 있는지: index.html 이 가리키는 진입 모듈이 캐시에 있어야 해요.
async function cachedIndex(cache) {
  const kept = await cache.match(INDEX);
  if (!kept) return null;
  let entry = null;
  try {
    const html = await kept.clone().text();
    const m =
      /<script\b[^>]*\btype\s*=\s*["']module["'][^>]*\bsrc\s*=\s*["']([^"']+)["']/i.exec(html) ||
      /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*\btype\s*=\s*["']module["']/i.exec(html);
    if (m) entry = new URL(m[1], INDEX).href;
  } catch {
    entry = null;
  }
  // 진입 모듈을 알 수 있으면 캐시에 실제로 있는지 확인해요. 없으면 구 index 를 내주지 않아요.
  if (entry && !(await cache.match(strip(entry)))) return null;
  return kept;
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
          const kept = await cachedIndex(await caches.open(CACHE));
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
        if (res.status === 200 && shouldKeep(url)) event.waitUntil(keep(url, res.clone()));
        return res;
      } catch (error) {
        if (shouldKeep(url)) {
          const kept = await cache.match(url);
          if (kept) return kept;
        }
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
        if (!shouldKeep(url) || url === BASE || url === BASE + "sw.js" || (await cache.match(url))) continue;
        // 방금 받은 파일이라 브라우저가 갖고 있는 것을 그대로 써요.
        const res = await fetch(url, { cache: "force-cache" }).catch(() => null);
        if (res) await keep(url, res);
      }
    })(),
  );
});

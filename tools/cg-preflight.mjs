#!/usr/bin/env node
/* CrazyGames Basic Launch 자동 점검 — dist-crazygames/<game>/ + <game>.zip
 * =============================================================================
 *   node tools/cg-preflight.mjs [--dir dist-crazygames] [--game all|jump|shoot|star]
 *
 * dist-crazygames/ 를 직접 읽어 아래를 검사한다. 하나라도 실패면 exit 1.
 *   1. 구조      루트 index.html · zip 존재 · zip == dist (파일 수·CRC 무결성) · 파일 ≤ 1,500
 *   2. 용량      총량 ≤ 50 MiB(52,428,800 B) 및 십진 50 MB(50,000,000 B) · 첫 로드 ≤ 20 MiB(모바일 홈 목표)
 *   3. 금지 문자열 0건 (대소문자 구분): intoss:// · play.google.com · AndroidAds · playAdmobAds · TossAds ·
 *                apps-in-toss · window.Toss · hwani27.github.io · board-games · AdMob  (+ 대소문자 무시 admob)
 *   4. 절대경로 0건   html/css/js 에서 src|href="/… · url(/…  및 '/assets/ · "/assets/ · (/assets/
 *   5. 포털 잔존 0    sw.js · ads.js · toss-bridge.js · toss-jump-ads.js · play-admob-ads.js · jump-play-games.js ·
 *                es/ja/pt/zh-TW.html · ja.js · *.md · tools/ · thumb.png · serviceWorker 참조
 *   6. 참조 무결성     index.html · ko.html 이 부르는 로컬 파일이 dist 안에 모두 존재
 *   7. 어댑터      crazygames-adapter.js 동봉 · index.html<head> 에서 config → 어댑터 → 게임 스크립트 순서 ·
 *                SDK v3 URL · requestAd('midgame'|'rewarded') · loadingStart/Stop · gameplayStart/Stop ·
 *                muteAudio · data API · hasAdblock · banner · ads:false(Basic)
 *   8. 게임별      점프: window.CGToss 셰임 · gc7/딥링크 제거 · jump-legal.js→./privacy.html · privacy.html
 *                쏴:   window.MGAds(available/show/showInterstitial/syncBanner/mode) · ads.js 없음 ·
 *                      platform.js isToss false + ./privacy.html · rail.js CDN 플래그 false 고정 · privacy.html
 *                별자국(star): 로케일 = 영어만 동봉·나머지 en 폴백 · 파티 mp3 4곡 제외 · 실브랜드/도박성 모델·문자열 0 ·
 *                      B안 구역 표기(코리아타운/재팬타운/픽셀마을) · 광고 모듈 Basic(ads=off) no-op · 어댑터 star 드라이버
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LIMIT_TOTAL_MIB = 50 * 1048576;      // 52,428,800 (≒50 MB 십진 50,000,000 보다 엄격)
const LIMIT_TOTAL_MB = 50 * 1000000;
const LIMIT_FIRST_MIB = 20 * 1048576;      // 모바일 홈 후보 목표
const LIMIT_FILES = 1500;

const FORBIDDEN = ["intoss://", "play.google.com", "AndroidAds", "playAdmobAds", "TossAds", "apps-in-toss", "window.Toss", "hwani27.github.io", "board-games", "AdMob"];
const TEXT_EXT = new Set([".html", ".js", ".mjs", ".css", ".json", ".txt", ".svg", ".webmanifest", ".xml"]);
const BINARY_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".glb", ".gltf", ".woff2", ".woff", ".ttf", ".mp3", ".ogg", ".wav", ".zip"]);

const GAME_DIRS = { jump: "baro-baro-jump", shoot: "shoot-right-now", star: "byeoljaguk" };

/* ── 유틸 ── */
function walk(dir, base = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, base, out);
    else if (ent.isFile()) out.push({ rel: path.relative(base, full).split(path.sep).join("/"), full });
  }
  return out;
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/* ZIP 읽기 (central directory 파싱 + 각 항목 inflate + CRC 검증) */
function readZip(zipPath) {
  const buf = fs.readFileSync(zipPath);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("EOCD 없음");
  const count = buf.readUInt16LE(eocd + 10);
  const cdSize = buf.readUInt32LE(eocd + 12);
  const cdOff = buf.readUInt32LE(eocd + 16);
  if (cdOff + cdSize > eocd) throw new Error("central directory 범위 이상");
  const entries = [];
  let p = cdOff;
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("central directory 서명 불일치 @" + p);
    const method = buf.readUInt16LE(p + 10);
    const crc = buf.readUInt32LE(p + 16);
    const csize = buf.readUInt32LE(p + 20);
    const usize = buf.readUInt32LE(p + 24);
    const nlen = buf.readUInt16LE(p + 28);
    const elen = buf.readUInt16LE(p + 30);
    const clen = buf.readUInt16LE(p + 32);
    const lho = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nlen).toString("utf8");
    p += 46 + nlen + elen + clen;
    // local header
    if (buf.readUInt32LE(lho) !== 0x04034b50) throw new Error("local header 서명 불일치: " + name);
    const ln = buf.readUInt16LE(lho + 26);
    const le = buf.readUInt16LE(lho + 28);
    const dataStart = lho + 30 + ln + le;
    const comp = buf.subarray(dataStart, dataStart + csize);
    let data;
    if (method === 0) data = comp;
    else if (method === 8) data = zlib.inflateRawSync(comp);
    else throw new Error("지원하지 않는 압축 방식 " + method + ": " + name);
    const crcOk = crc32(data) === crc && data.length === usize;
    entries.push({ name, usize, csize, crcOk });
  }
  return { entries, zipBytes: buf.length };
}

/* ── 검사기 ── */
function createReport(name) {
  const rows = [];
  return {
    name,
    rows,
    check(label, ok, detail) { rows.push({ label, ok: !!ok, detail: detail || "" }); return !!ok; },
    get failed() { return rows.filter((r) => !r.ok); }
  };
}
function countOccurrences(hay, needle) {
  let n = 0, i = 0;
  while ((i = hay.indexOf(needle, i)) >= 0) { n++; i += needle.length; }
  return n;
}

function preflight(gameId, outRoot) {
  const dirName = GAME_DIRS[gameId];
  const distDir = path.join(outRoot, dirName);
  const zipPath = path.join(outRoot, dirName + ".zip");
  const R = createReport(dirName);
  const P = (label, ok, detail) => R.check(label, ok, detail);

  if (!fs.existsSync(distDir)) { P("dist 폴더 존재", false, distDir); return R; }
  const files = walk(distDir);
  const byRel = new Map(files.map((f) => [f.rel, f]));
  const read = (rel) => fs.readFileSync(path.join(distDir, rel), "utf8");
  const textFiles = files.filter((f) => TEXT_EXT.has(path.extname(f.rel).toLowerCase()) && !BINARY_EXT.has(path.extname(f.rel).toLowerCase()));

  /* 1. 구조 */
  P("루트 index.html 존재", byRel.has("index.html"), byRel.has("index.html") ? `${fs.statSync(path.join(distDir, "index.html")).size.toLocaleString("en-US")} B` : "없음");
  P(`파일 수 ≤ ${LIMIT_FILES}`, files.length <= LIMIT_FILES, `${files.length} files`);
  let zipInfo = null;
  try { zipInfo = readZip(zipPath); } catch (e) { zipInfo = { error: String(e && e.message || e) }; }
  if (zipInfo && !zipInfo.error) {
    const zipNames = zipInfo.entries.map((e) => e.name).sort();
    const distNames = files.map((f) => f.rel).sort();
    const same = zipNames.length === distNames.length && zipNames.every((n, i) => n === distNames[i]);
    P("zip 존재 · 항목 == dist 파일 목록", same, `zip ${zipInfo.entries.length} entries · zip ${zipInfo.zipBytes.toLocaleString("en-US")} B`);
    P("zip 내용 CRC 무결성", zipInfo.entries.every((e) => e.crcOk), zipInfo.entries.filter((e) => !e.crcOk).map((e) => e.name).slice(0, 5).join(", ") || "all ok");
    P("zip 루트에 index.html", zipNames.includes("index.html"), "");
  } else {
    P("zip 존재 · 읽기 가능", false, zipPath + " — " + (zipInfo && zipInfo.error));
  }

  /* 2. 용량 */
  const totalBytes = files.reduce((n, f) => n + fs.statSync(f.full).size, 0);
  P("총량 ≤ 50 MiB (52,428,800 B)", totalBytes <= LIMIT_TOTAL_MIB, `${totalBytes.toLocaleString("en-US")} B = ${(totalBytes / 1048576).toFixed(2)} MiB = ${(totalBytes / 1e6).toFixed(2)} MB`);
  P("총량 ≤ 십진 50 MB (50,000,000 B)", totalBytes <= LIMIT_TOTAL_MB, `${(totalBytes / 1e6).toFixed(2)} MB`);

  /* 첫 로드 = index.html + index.html 이 직접 참조하는 로컬 파일(src/href/preload) */
  let firstBytes = 0; const firstSeen = new Set(); const missingRefs = [];
  const indexHtml = byRel.has("index.html") ? read("index.html") : "";
  function scanRefs(html, htmlRel) {
    firstSeen.add(htmlRel);
    const re = /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
    let m;
    while ((m = re.exec(html))) {
      let v = m[1].trim();
      if (!v || /^(?:[a-z]+:)?\/\//i.test(v) || /^(?:data|blob|mailto|tel|javascript):/i.test(v) || v.startsWith("#")) continue;
      v = v.split("#")[0].split("?")[0];
      if (!v) continue;
      const rel = path.posix.normalize(v.replace(/^\.\//, "").replace(/^\//, ""));
      const f = byRel.get(rel);
      if (!f) { missingRefs.push(`${htmlRel} → ${m[1]}`); continue; }
      if (!firstSeen.has(rel)) { firstSeen.add(rel); firstBytes += fs.statSync(f.full).size; }
    }
  }
  if (indexHtml) { firstBytes += fs.statSync(path.join(distDir, "index.html")).size; scanRefs(indexHtml, "index.html"); }
  if (byRel.has("ko.html")) scanRefs(read("ko.html"), "ko.html");
  P("첫 로드(정적 참조 합) ≤ 20 MiB 모바일 홈 목표", firstBytes <= LIMIT_FIRST_MIB, `${firstBytes.toLocaleString("en-US")} B = ${(firstBytes / 1048576).toFixed(2)} MiB (index.html + 직접 참조 ${firstSeen.size - 1}개)`);
  P("html 이 부르는 로컬 파일 모두 존재", missingRefs.length === 0, missingRefs.slice(0, 8).join(" | ") || "ok");

  /* 3. 금지 문자열 */
  {
    const hits = [];
    for (const f of textFiles) {
      const s = fs.readFileSync(f.full, "utf8");
      for (const pat of FORBIDDEN) {
        const n = countOccurrences(s, pat);
        if (n > 0) {
          const ln = s.slice(0, s.indexOf(pat)).split("\n").length;
          hits.push(`${f.rel}:${ln} '${pat}' ×${n}`);
        }
      }
      if (/admob/i.test(s) && !FORBIDDEN.some((p) => /admob/i.test(p) && s.includes(p))) hits.push(`${f.rel} 'admob'(대소문자 무시)`);
    }
    P(`금지 문자열 ${FORBIDDEN.length}종 + admob(대소문자 무시) 0건`, hits.length === 0, hits.slice(0, 10).join(" | ") || "0 hits");
  }

  /* 4. 절대경로 */
  {
    const hits = [];
    const re1 = /(?:src|href)\s*=\s*["']\/(?!\/)/g;
    const re2 = /url\(\s*["']?\/(?!\/)/g;
    const re3 = /["'(`]\/assets\//g;
    for (const f of textFiles) {
      if (!/\.(html|css|js|mjs)$/.test(f.rel)) continue;
      const s = fs.readFileSync(f.full, "utf8");
      const add = (re, tag) => { let m; re.lastIndex = 0; while ((m = re.exec(s))) { const ln = s.slice(0, m.index).split("\n").length; hits.push(`${f.rel}:${ln} ${tag} ${m[0].slice(0, 40)}`); if (hits.length > 20) return; } };
      add(re1, "abs-src/href"); add(re2, "abs-url()"); add(re3, "/assets");
    }
    P("절대경로(/…) · /assets 참조 0건", hits.length === 0, hits.slice(0, 8).join(" | ") || "0 hits");
  }

  /* 5. 포털 잔존 */
  {
    const absentFiles = ["sw.js", "ads.js", "js/toss-bridge.js", "js/toss-jump-ads.js", "js/play-admob-ads.js", "js/jump-play-games.js", "es.html", "ja.html", "pt.html", "zh-TW.html", "ja.js"];
    const present = absentFiles.filter((r) => byRel.has(r));
    P("포털 전용 파일 없음 (sw.js·ads.js·toss-*·play-admob·ja/es/pt/zh-TW)", present.length === 0, present.join(", ") || "none");
    const docs = files.filter((f) => f.rel.endsWith(".md") || f.rel.startsWith("tools/") || f.rel === "thumb.png");
    P("문서·도구 잔존 0 (*.md · tools/ · thumb.png)", docs.length === 0, docs.slice(0, 8).map((f) => f.rel).join(", ") || "none");
    const swRefs = [];
    for (const f of textFiles) {
      if (!/\.(html|js)$/.test(f.rel)) continue;
      const s = fs.readFileSync(f.full, "utf8");
      if (/serviceWorker/.test(s)) swRefs.push(f.rel);
    }
    P("서비스워커 등록 코드 없음", swRefs.length === 0, swRefs.join(", ") || "none");
  }

  /* 7. 어댑터 */
  const adapterPath = path.join(distDir, "crazygames-adapter.js");
  const hasAdapter = fs.existsSync(adapterPath);
  P("crazygames-adapter.js 동봉", hasAdapter, hasAdapter ? `${fs.statSync(adapterPath).size.toLocaleString("en-US")} B` : "없음");
  if (hasAdapter) {
    const ad = fs.readFileSync(adapterPath, "utf8");
    P("SDK v3 스크립트 로드 (sdk.crazygames.com/crazygames-sdk-v3.js)", ad.includes("https://sdk.crazygames.com/crazygames-sdk-v3.js"), "");
    P("SDK.init() await/타임아웃 처리", /\.init\(\)/.test(ad) && /initTimeoutMs/.test(ad), "");
    P("requestAd 타입 'midgame' | 'rewarded' (요청에 'midroll' 없음)", /runAd\("rewarded"/.test(ad) && /runAd\("midgame"/.test(ad) && /S\.ad\.requestAd\(type,/.test(ad) && !/requestAd\(\s*["']midroll/.test(ad), "");
    P("loadingStart/Stop · gameplayStart/Stop", ["loadingStart", "loadingStop", "gameplayStart", "gameplayStop"].every((k) => ad.includes(`Portal.${k}`) || ad.includes(`"${k}"`)), "");
    P("muteAudio 설정 + 변경 리스너", /muteAudio/.test(ad) && /addSettingsChangeListener/.test(ad), "");
    P("data 모듈 (getItem/setItem/removeItem)", /getItem/.test(ad) && /setItem/.test(ad) && /removeItem/.test(ad), "");
    P("adblock · banner · systemInfo 지원", /hasAdblock/.test(ad) && /requestBanner/.test(ad) && /systemInfo/.test(ad), "");
    P("Basic 기본 ads=false (adEnabled = active && CFG.ads)", /ads:\s*false/.test(ad) && /adEnabled:\s*!!\(active && CFG\.ads\)/.test(ad), "");
    if (gameId === "jump") {
      P("점프: window.CGToss 셰임 (inToss:false · ads=off 면 showRewarded 미제공)", /window\.CGToss\s*=\s*shim/.test(ad) && /inToss:\s*false/.test(ad) && /if \(Portal\.adEnabled\) \{\s*shim\.showRewarded/.test(ad), "");
      P("점프: GC7 최소 셰임(share/stats) — gc7 순위표 블록 대체", /window\.GC7\s*=\s*\{/.test(ad) && /share:\s*gShare/.test(ad), "");
      P("점프: ads=off 광고 버튼 CSS 숨김(.lb7-ad, [data-jb=\"2x\"])", /\.lb7-ad/.test(ad) && /data-jb=/.test(ad), "");
      P("점프: watchState(window.__baApp.state) — play/dying/cut/talk/intro/clear", /window\.__baApp && typeof window\.__baApp\.state === "function"/.test(ad) && /"play", "dying", "cut", "talk", "intro", "clear"/.test(ad), "");
      P("점프: dataPrefixes ba_/gq_mode", /dataPrefixes:\["ba_","gq_mode"\]/.test(indexHtml), "");
    } else if (gameId === "shoot") {
      P("쏴: window.MGAds 구현 (available·show·showInterstitial·syncBanner·mode)", /window\.MGAds\s*=\s*\{/.test(ad) && /available: function/.test(ad) && /showInterstitial: function/.test(ad) && /syncBanner: function/.test(ad) && /get mode\(\)/.test(ad), "");
      P("쏴: available() = adEnabled && !adBusy → ads=off 면 false", /available: function \(\) \{ return !!\(Portal\.adEnabled && !Portal\.adBusy\); \}/.test(ad), "");
      P("쏴: watchState(MG.state + 일시정지/결과/스토리/광고)", /railPauseMenu/.test(ad) && /railResult/.test(ad) && /mgStoryOn/.test(ad), "");
    }
    if (gameId === "star") {
      P("별자국: 어댑터 star 드라이버 (DOM 상태 watchState · AudioContext/HTMLMediaElement 음소거 게이트)", ad.includes("function installStarDriver") && ad.includes('scr === "home"') && ad.includes("HTMLMediaElement.prototype.play") && ad.includes("_applyAudioGate"), "");
      P("별자국: dataPrefixes byeoljaguk./lumen.cg", /dataPrefixes:\["byeoljaguk\.","lumen\.cg"\]/.test(indexHtml), "");
    }
  }
  {
    const html = indexHtml;
    const iCfg = html.indexOf("window.CG_PORTAL_CONFIG=");
    const iAd = html.indexOf('<script src="./crazygames-adapter.js"></script>');
    const mFirstGame = html.match(/<script\s+(?:defer\s+)?src="(?!\.\/crazygames-adapter\.js)([^"]+)"/);
    const iGame = mFirstGame ? html.indexOf(mFirstGame[0]) : -1;
    P("index.html: config → adapter → 게임 스크립트 순서", iCfg >= 0 && iAd > iCfg && iGame > iAd, `cfg@${iCfg} adapter@${iAd} game@${iGame} (${mFirstGame ? mFirstGame[1] : "?"})`);
    const cfgName = `game:"${gameId}"`;
    P(`index.html: CG_PORTAL_CONFIG ${cfgName}, ads:false`, html.includes(cfgName) && /ads:false/.test(html.slice(iCfg, iCfg + 220)), (html.match(/CG_PORTAL_CONFIG=\{[^}]*\}/) || [""])[0]);
    if (gameId !== "star") {
      P('index.html: <html lang="en"> (영어 기본)', /<html lang="en">/.test(html), "");
      P("index.html: GC7/gc7-js 블록 없음", !/gc7-js/.test(html), "");
      P("ko.html 존재 (한국어 보조)", byRel.has("ko.html"), "");
    } else {
      P('index.html: <html lang="ko"> (한국어 기본 + 기기 언어 부팅 스크립트)', /<html lang="ko">/.test(html) && html.includes("__bootText"), "");
      P("index.html: GC7/gc7-js 블록 없음", !/gc7-js/.test(html), "");
    }
    P("privacy.html 동봉", byRel.has("privacy.html"), byRel.has("privacy.html") ? `${fs.statSync(path.join(distDir, "privacy.html")).size.toLocaleString("en-US")} B` : "없음");
  }

  /* 8. 게임별 추가 확인 */
  if (gameId === "star") {
    /* 8-star. 별자국(CrazyGames 2단계) */
    const adMod = byRel.has("assets/chunk-65PWUV2I.js") ? read("assets/chunk-65PWUV2I.js") : "";
    P("별자국: 광고 모듈 Basic(ads=off) — L()·V() 거짓 · 전면/보상형/사전로드 no-op", adMod.includes("function L(){return!1}") && adMod.includes("function V(){return!1}") && adMod.includes("async function z(e){return!1;") && adMod.includes("function W(){return Promise.resolve(!1);") && adMod.includes("function I(){return Promise.resolve(!1);"), "");
    P("별자국: 광고 테스트(simulate) 보상 차단", byRel.has("assets/chunk-ALFBIKHX.js") && read("assets/chunk-ALFBIKHX.js").includes('else{return{ok:!1,why:"unsupported"}}'), "");
    P("별자국: AndroidAds/__admobResult 브리지 제거", adMod.includes("window.__cgNativeAds") && !/AndroidAds|__admobResult/.test(adMod), "");
    const core = byRel.has("assets/chunk-CSTKNWC5.js") ? read("assets/chunk-CSTKNWC5.js") : "";
    P("별자국: intoss/플레이스토어/intent 링크 빌더 무력화", core.includes('var PE="";') && core.includes('var Tk="byeoljaguk",DE="";') && core.includes('function FF(e){return`?save=${e}`}') && core.includes('if(t==="toss")return`?save=${e}`;'), "");
    const share = byRel.has("assets/chunk-XKACUIS7.js") ? read("assets/chunk-XKACUIS7.js") : "";
    P("별자국: 공유 링크가 현재 주소 기준", share.includes('var p="byeoljaguk";') && share.includes("location.origin+location.pathname"), "");
    const legal = byRel.has("assets/chunk-PGZGIRDR.js") ? read("assets/chunk-PGZGIRDR.js") : "";
    P("별자국: 개인정보 창 → 로컬 ./privacy.html", legal.includes('J="./privacy.html"') && !/AndroidAds/.test(legal), "");
    P("별자국: QR '토스로 열기'·'구글 플레이 앱에서 불러오기' 버튼 제거", legal.includes('[["web",e("웹으로 열기")]]') && byRel.has("assets/WalkRoomPanel-SOCHXUBQ.js") && read("assets/WalkRoomPanel-SOCHXUBQ.js").includes('[["web",e("웹으로 열기")]]') && read("assets/App-ZPAGS5L5.js").includes("!1&&/Android/i.test(navigator.userAgent)?"), "");
    P("별자국: 공유 카드 문구 CrazyGames", ["assets/chunk-GZQVFDN7.js", "assets/ChroniclePanel-6WBAFMTX.js"].every((f) => byRel.has(f) && read(f).includes("CrazyGames에서")), "");
    P("별자국: 서비스워커 등록 함수 Z() 비움", byRel.has("assets/index-3TQC2R6G.js") && read("assets/index-3TQC2R6G.js").includes("function Z(){}"), "");
    const loc = byRel.has("assets/chunk-NT7LV27T.js") ? read("assets/chunk-NT7LV27T.js") : "";
    const localeFiles = files.filter((f) => /^assets\/(en|ja|es|fr|de|it|nl|pt|zh-TW)-[A-Z0-9]+\.js$/.test(f.rel)).map((f) => f.rel);
    P("별자국: 로케일 청크는 영어만 동봉(비영어 8종 제외)", localeFiles.length === 1 && localeFiles[0].startsWith("assets/en-") && loc.includes('ja:()=>import("./en-DMXHFMHM.js")') && loc.includes('"zh-TW":()=>import("./en-DMXHFMHM.js")'), localeFiles.join(", ") || "none");
    P("별자국: 비영어 기기는 en 으로 고정", loc.includes('if(r!=="ko"&&r!=="en")r="en";'), "");
    const partyLeft = files.filter((f) => /^audio\/party-/.test(f.rel)).map((f) => f.rel);
    P("별자국: party-1~4.mp3 제외 · count-*.mp3 유지", partyLeft.length === 0 && ["audio/count-one.mp3", "audio/count-two.mp3", "audio/count-three.mp3", "audio/count-liftoff.mp3"].every((r) => byRel.has(r)), "");
    const brandFiles = ["models/tesla-roadster.glb", "models/car/roadster.glb", "models/truck/cybertruck.glb", "models/bike/vespa.glb", "models/bike/LICENSE-vespa-cc0.txt", "models/arcade/gambling-machine.glb"];
    P("별자국: 실브랜드 모델·도박성 모델 파일 0", brandFiles.every((r) => !byRel.has(r)), brandFiles.filter((r) => byRel.has(r)).join(", ") || "none");
    const allText = textFiles.map((f) => fs.readFileSync(f.full, "utf8")).join("\n");
    const brandHits = ["tesla-roadster", "cybertruck.glb", "car/roadster.glb", "bike/vespa.glb", "gambling-machine", "gambling", "intent://"].filter((p) => allText.includes(p));
    P("별자국: 실브랜드/도박성 모델 참조·intent:// 문자열 0", brandHits.length === 0, brandHits.join(", ") || "0 hits");
    const veh = byRel.has("assets/chunk-62DYFPBS.js") ? read("assets/chunk-62DYFPBS.js") : "";
    P("별자국: 탈것 교체 — CT→Kenney truck-flat · TR→Kenney race-future · 스카이 바이크→redbike", veh.includes('url:"models/kenney/truck-flat.glb",length:5.2') && veh.includes('id:"roadster",label:l("TR"),url:"models/kenney/race-future.glb"') && veh.includes('label:l("스카이 바이크"),url:"models/bike/redbike.glb"'), "");
    const space = byRel.has("assets/space-VVDFVXRO.js") ? read("assets/space-VVDFVXRO.js") : "";
    P("별자국: 로드스터 이스터에그 로더 제거 · 오락실 배치는 arcade-machine", space.includes('function sle(){return Promise.reject(new Error("roadster removed"))}') && !space.includes("gambling-machine"), "");
    const zone = { "코리아타운": 0, "재팬타운": 0, "픽셀마을": 0, "Korea Town": 0, "Japan Town": 0, "Pixel Village": 0 };
    for (const k of Object.keys(zone)) { let n = 0; let i = 0; while ((i = allText.indexOf(k, i)) >= 0) { n++; i += k.length; } zone[k] = n; }
    P("별자국: 구역 표기 B안 (코리아타운/재팬타운/픽셀마을 + 영문), 다른 옛 표기 없음", Object.values(zone).every((n) => n > 0) && !/(차이나타운|일본마을|중국마을|한국마을|Chinatown|China Town)/.test(allText), Object.entries(zone).map(([k, v]) => `${k}×${v}`).join(" "));
    P("별자국: privacy.html = CrazyGames SDK 포함 짧은 방침", byRel.has("privacy.html") && read("privacy.html").includes("CrazyGames SDK") && read("privacy.html").includes("StarTread"), "");
  } else if (gameId === "jump") {
    for (const f of ["js/jump-game.en.js", "js/jump-game.ko.js"]) {
      const ok = byRel.has(f) && /window\.CGToss/.test(read(f)) && !/window\.Toss/.test(read(f));
      P(`${f}: window.CGToss 참조 · window.Toss 없음`, ok, byRel.has(f) ? "" : "missing");
    }
    const legal = byRel.has("js/jump-legal.js") ? read("js/jump-legal.js") : "";
    P("jump-legal.js: 로컬 ./privacy.html (외부 iframe 없음)", legal.includes('"./privacy.html"') && !/https?:\/\//.test(legal.replace(/https?:\/\/(github\.com|www\.adobe\.com|scripts\.sil\.org)/g, "")), "");
    const boost = byRel.has("js/jump-boost1512.js") ? read("js/jump-boost1512.js") : "";
    P("jump-boost1512.js: linkFor 현재 URL 기준", boost.includes("base = location.origin + location.pathname") && !boost.includes("intoss://"), "");
    const insets = byRel.has("js/jump-insets.js") ? read("js/jump-insets.js") : "";
    P("jump-insets.js: 네이티브 브리지 이름 목록 제거", insets.includes("var names = [];"), "");
    P("index.html: SFX.isOn 음소거 패치", indexHtml.includes("isOn(){return on&&!window.__cgMuteAudio}"), "");
    P("jump-game: BGM.isOn 음소거 패치", read("js/jump-game.en.js").includes("isOn:()=>musicOn&&!window.__cgMuteAudio"), "");
    P("저장 코드 앱 식별자 jump-right-now · LIVE 자사 URL 제거", indexHtml.includes('LIVE=""') && !indexHtml.includes("hwani27"), "");
  } else if (gameId === "shoot") {
    const plat = byRel.has("platform.js") ? read("platform.js") : "";
    P("platform.js: isToss() → false", plat.includes("function isToss() { return false; }"), "");
    P("platform.js: PRIVACY = ./privacy.html", plat.includes('var PRIVACY = "./privacy.html";'), "");
    P("platform.js: 라이선스 URL 링크(<a href>) 대신 텍스트", !/var name = l\[2\] \? '<a href=/.test(plat) && /word-break:break-all/.test(plat), "");
    P("platform.js: 언어 전환 ko.html ↔ index.html (ja 없음)", plat.includes('{ ko: "ko.html", en: "index.html" }[l]'), "");
    P("engine.js: SFX.isOn && !window.__cgMute", read("engine.js").includes("window.__mgSound !== false && !window.__cgMute"), "");
    P("profile.js: !window.CGToss (Toss 분기 제거)", /!window\.CGToss/.test(read("profile.js")), "");
    const rail = read("rail.js");
    P("rail.js: 외부 CDN 플래그 false 고정 (BLDG_EXT_CDN · GLB_EXT_CDN)", rail.includes("const BLDG_EXT_CDN = false;") && rail.includes("const GLB_EXT_CDN = false;"), "");
  }

  return R;
}

/* ── CLI ── */
function main() {
  const args = process.argv.slice(2);
  let dir = "dist-crazygames", game = "all";
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--dir") dir = args[++i];
    else if (args[i] === "--game") game = args[++i];
    else if (args[i] === "-h" || args[i] === "--help") { console.log("usage: node tools/cg-preflight.mjs [--dir dist-crazygames] [--game all|jump|shoot|star]"); return; }
    else throw new Error("unknown arg: " + args[i]);
  }
  const ids = game === "all" ? ["jump", "shoot", "star"] : [game];
  const outRoot = path.resolve(ROOT, dir);
  let failTotal = 0;
  for (const id of ids) {
    const R = preflight(id, outRoot);
    console.log(`\n=== ${R.name} (${path.relative(ROOT, path.join(outRoot, GAME_DIRS[id]))}) ===`);
    for (const r of R.rows) {
      console.log(`  ${r.ok ? "PASS" : "FAIL"}  ${r.label}${r.detail ? "  — " + r.detail : ""}`);
    }
    console.log(`  → ${R.failed.length === 0 ? "ALL PASS" : R.failed.length + " FAIL"} (${R.rows.length} checks)`);
    failTotal += R.failed.length;
  }
  console.log(`\n[cg-preflight] ${failTotal === 0 ? "ALL PASS (0 errors)" : failTotal + " error(s)"} — ${ids.map((id) => GAME_DIRS[id]).join(" + ")}`);
  process.exit(failTotal === 0 ? 0 : 1);
}
main();

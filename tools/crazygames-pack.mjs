#!/usr/bin/env node
/* CrazyGames Basic Launch 패키저 — 《지금 바로 점프!》 · 《지금 바로 쏴!》 · 《별자국》
 * =============================================================================
 *   node tools/crazygames-pack.mjs [--game all|jump|shoot|star] [--out dist-crazygames]
 *
 * 원본 폴더(baro-baro-jump/ · shoot-right-now/ · byeoljaguk/)는 그대로 두고, 웹 갤러리 동작은 100% 보존한다.
 * 별자국(star)은 2단계: 용량(50 MiB 이하)·상표권(실브랜드 모델 제외+CC0 교체)·도박성 에셋 제외·
 * 외부 링크/광고(ads=off) 분기를 이 패키저의 CG 빌드에만 적용한다.
 * CG 전용 변형은 dist-crazygames/<game>/ 사본에만 적용하고, 같은 내용을 dist-crazygames/<game>.zip
 * (루트에 index.html)으로 묶는다. zip 쓰기는 Node 내장 zlib 만 쓴다(외부 패키지 없음).
 *
 * 산출물 (기본 out=dist-crazygames):
 *   dist-crazygames/baro-baro-jump/   · dist-crazygames/baro-baro-jump.zip
 *   dist-crazygames/shoot-right-now/  · dist-crazygames/shoot-right-now.zip
 *   dist-crazygames/byeoljaguk/       · dist-crazygames/byeoljaguk.zip
 *
 * 변환 요약 (자세한 근거: downloads/crazygames-3games-20261230/{README,checklist,sdk-integration-plan}.md)
 * [공통]
 *   · 모든 *.md · tools/ · thumb.png · sw.js 제외 (문서·도구 잔존 0)
 *   · tools/crazygames-adapter.js 를 루트에 동봉, <head> 맨 앞에
 *       <script>window.CG_PORTAL_CONFIG={game,ads:false,dataPrefixes}</script>
 *       <script src="./crazygames-adapter.js"></script>
 *     주입 (Basic = ads:false)
 *   · 짧은 CG용 privacy.html 로컬 동봉 (외부 링크·상표·스토어 문구 없음)
 *   · index.html = 영어판, ko.html = 한국어판(보조). 비핵심 언어 4종(es/ja/pt/zh-TW) 제외
 *   · 서비스워커 등록 코드 제거 (CG iframe 캐시 간섭 방지)
 * [점프]
 *   · toss-bridge.js · play-admob-ads.js · toss-jump-ads.js · jump-play-games.js 태그 제거 + 파일 제외
 *   · <script id="gc7-js">(Toss 게임센터 순위표·intoss:// 공유) 블록 제거
 *   · window.Toss → window.CGToss 치환(어댑터가 inToss:false 셰임 설치), intoss:// 링크 제거
 *   · jump-legal.js: 외부 hwani27.github.io iframe → 로컬 privacy.html / 라이선스만 유지
 *   · jump-insets.js: 네이티브 브리지 이름 목록 제거(AndroidAds·AdMob 등)
 *   · 저장 코드 앱 식별자 hwani27-board-games → jump-right-now, LIVE(hwani27.github.io) 제거
 *   · 음소거 1줄 패치: SFX.isOn · BGM.isOn 에 && !window.__cgMuteAudio
 * [쏴]
 *   · ads.js 태그 제거 + 파일 제외 → 어댑터가 window.MGAds 동일 API 구현(ads=off → available()=false)
 *   · platform.js: isToss() → false, PRIVACY → ./privacy.html, 라이선스 URL 은 링크 대신 텍스트,
 *     언어 전환 ko.html ↔ index.html 만
 *   · engine.js SFX.isOn 에 && !window.__cgMute, profile.js 의 !window.Toss 제거
 * [별자국(star)]
 *   · 제외: *.md(CREDITS.md 등) · sw.js · thumb.png · apple-touch-icon.png · icon-256.png · 원본 privacy.html(CG용으로 교체)
 *   · 용량: audio/party-1~4.mp3 (4.7 MiB, 파티 음악 — 게임은 fetch 실패 시 무음 시계 모드로 폴백하도록 원래 구현됨)
 *           비영어 로케일 8종(ja·es·fr·de·it·nl·pt·zh-TW, 6.3 MiB) 제외 + 로케일 로더를 en 폴백으로 패치 (ko 기본 문자열은 인라인 유지)
 *   · 상표권: models/tesla-roadster.glb · models/car/roadster.glb(테슬라 로드스터 파생) · models/truck/cybertruck.glb ·
 *           models/bike/vespa.glb(+LICENSE-vespa-cc0.txt) 제외. 탈것은 자사 CC0 모델(Kenney truck-flat / race-future /
 *           redbike)로 교체하고 라벨·설명·크레딧 문구도 일반명으로 바꿈. 달/우주 이스터에그 로드스터는 로더를 reject 로 바꿔 숨김.
 *   · 도박성: models/arcade/gambling-machine.glb 제외, 오락실 배치는 arcade-machine 으로 교체.
 *   · 외부 링크·광고(ads=off): intoss:// · play.google.com · intent:// · hwani27.github.io · AndroidAds · admob 제거,
 *           로컬스토리지 키 접두사 lumen.apps-in-toss → lumen.cg, 토스 SDK 문구의 apps-in-toss/Admob 정리,
 *           광고 모듈(chunk-65PWUV2I)의 보상형/전면/배너·테스트 보상을 전부 no-op(항상 false)로 고정,
 *           저장 코드 QR 의 '토스로 열기'·'구글 플레이 앱에서 불러오기' 버튼 제거, 공유 카드 문구 CrazyGames 로 변경,
 *           서비스워커 등록 함수 Z() 제거, 개인정보 창 iframe → 로컬 ./privacy.html
 *
 * 실패 시: 기대한 원문 스니펫이 없으면(=게임 소스가 바뀐 것) 조용히 넘기지 않고 예외로 멈춘다.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ADAPTER_SRC = path.join(ROOT, "tools", "crazygames-adapter.js");

const TEXT_EXT = new Set([".html", ".js", ".mjs", ".css", ".json", ".txt", ".svg", ".webmanifest", ".xml"]);

/* ─────────────────────────── 파일 도우미 ─────────────────────────── */
function walk(dir, base = dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, base, out);
    else if (ent.isFile()) out.push({ rel: path.relative(base, full).split(path.sep).join("/"), full });
  }
  return out;
}
function mustFind(text, needle, label) {
  if (!text.includes(needle)) throw new Error(`[crazygames-pack] 원문 스니펫을 찾지 못했습니다: ${label}`);
  return text;
}
function replaceMust(text, from, to, label, expectedCount = null) {
  const n = text.split(from).length - 1;
  if (n === 0) throw new Error(`[crazygames-pack] 원문 스니펫을 찾지 못했습니다: ${label}`);
  if (expectedCount !== null && n !== expectedCount) {
    throw new Error(`[crazygames-pack] '${label}' 치환 횟수가 예상과 다릅니다: ${n} (expected ${expectedCount})`);
  }
  return text.split(from).join(to);
}
function cutOnce(text, startMarker, endMarker, label, afterStart = startMarker) {
  const i = text.indexOf(startMarker);
  if (i < 0) throw new Error(`[crazygames-pack] 시작 마커 없음: ${label}`);
  const j = text.indexOf(endMarker, i + afterStart.length - startMarker.length);
  if (j < 0) throw new Error(`[crazygames-pack] 끝 마커 없음: ${label}`);
  return text.slice(0, i) + text.slice(j + endMarker.length);
}
function cutBlock(text, startMarker, endMarker, replacement, label) {
  const i = text.indexOf(startMarker);
  if (i < 0) throw new Error(`[crazygames-pack] 시작 마커 없음: ${label}`);
  const j = text.indexOf(endMarker, i + startMarker.length);
  if (j < 0) throw new Error(`[crazygames-pack] 끝 마커 없음: ${label}`);
  return text.slice(0, i) + replacement + text.slice(j + endMarker.length);
}

/* ─────────────────────────── ZIP 작성 (무의존) ─────────────────────────── */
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
function dosDateTime(d) {
  const time = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((Math.floor(d.getSeconds() / 2)) & 31);
  const date = (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
  return { time, date };
}
function buildZip(entries) {
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, "utf8");
    const crc = crc32(e.data);
    let comp = zlib.deflateRawSync(e.data, { level: 9 });
    let method = 8;
    if (comp.length >= e.data.length) { comp = e.data; method = 0; }
    const { time, date } = dosDateTime(e.mtime);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0x0800, 6);            // UTF-8 파일명
    lh.writeUInt16LE(method, 8);
    lh.writeUInt16LE(time, 10);
    lh.writeUInt16LE(date, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(comp.length, 18);
    lh.writeUInt32LE(e.data.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);
    chunks.push(lh, nameBuf, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(method, 10);
    ch.writeUInt16LE(time, 12);
    ch.writeUInt16LE(date, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(e.data.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt16LE(0, 30);
    ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34);
    ch.writeUInt16LE(0, 36);
    ch.writeUInt32LE(0, 38);
    ch.writeUInt32LE(offset, 42);
    central.push(ch, nameBuf);
    offset += lh.length + nameBuf.length + comp.length;
  }
  const cdSize = central.reduce((n, b) => n + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...chunks, ...central, eocd]);
}

/* ─────────────────────────── 공통조각 ─────────────────────────── */
function privacyHtml(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Privacy Policy — ${title}</title>
<style>
  :root{color-scheme:dark}
  *{box-sizing:border-box}
  body{margin:0;padding:22px 18px 40px;background:#14110e;color:#f4efe6;
    font:500 15px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif;word-break:keep-all}
  main{max-width:720px;margin:0 auto}
  h1{margin:0 0 4px;font-size:22px;line-height:1.25}
  h2{margin:26px 0 6px;font-size:16.5px}
  .eff{margin:0 0 16px;font-size:12.5px;opacity:.65}
  p{margin:0 0 8px}
  hr{margin:34px 0 22px;border:0;border-top:1px solid rgba(255,255,255,.14)}
  ul{margin:0 0 8px;padding-left:20px}
  a{color:#ffd25a}
</style>
</head>
<body><main>
<h1>Privacy Policy — ${title}</h1>
<p class="eff">Effective 31 December 2026</p>
${body}
</main></body>
</html>
`;
}

function privacyBodyEnKo(gameEn, gameKo, progressEn, progressKo) {
  return `<p>${gameEn} ("the Game") is a browser game played on the CrazyGames platform. This policy explains what the Game and the platform do with your information.</p>
<h2>1. Information the Game collects</h2>
<p>The Game does not ask for your name, email address or phone number and has no account or login. It does not use the camera, microphone, contacts, photos or precise location, and it has no server of its own that stores your records.</p>
<p>${progressEn} are kept in your browser's local storage. On CrazyGames the platform SDK may also keep a copy of this save data in your CrazyGames account so that your progress can follow you between devices.</p>
<h2>2. Platform services and advertising</h2>
<p>The Game includes the CrazyGames SDK (loading and gameplay events, optional cloud save, audio mute setting, advertising). Ads, when they appear, are delivered only through the CrazyGames SDK. CrazyGames may process technical data such as device type, approximate location derived from IP address, ad views and gameplay events to deliver ads and measure the game. That processing follows the CrazyGames Privacy Policy. The Game itself includes no other advertising or analytics SDK.</p>
<h2>3. Sharing</h2>
<p>If you press a share button, the text or image is handed to the share sheet or app you choose. Nothing is sent anywhere else.</p>
<h2>4. Children</h2>
<p>The Game is not directed at children under 13.</p>
<h2>5. Changes</h2>
<p>If this policy changes, the new version is posted on this page with a new effective date.</p>
<h2>6. Contact</h2>
<p>papalog27@gmail.com</p>
<hr>
<h1 lang="ko">개인정보처리방침 — ${gameKo}</h1>
<p class="eff" lang="ko">시행일 2026년 12월 31일</p>
<div lang="ko">
<p>${gameKo}(이하 "게임")는 CrazyGames 플랫폼에서 즐기는 브라우저 게임입니다. 이 방침은 게임과 플랫폼이 이용자의 정보를 어떻게 다루는지 설명합니다.</p>
<h2>1. 게임이 직접 수집하는 정보</h2>
<p>게임은 이름·이메일·전화번호를 묻지 않으며 회원가입이나 로그인이 없습니다. 카메라·마이크·연락처·사진·정확한 위치를 쓰지 않고, 기록을 보관하는 개발자 서버도 없습니다.</p>
<p>${progressKo}은(는) 브라우저의 로컬 저장소에 보관됩니다. CrazyGames 에서는 플랫폼 SDK 가 이 저장 값의 사본을 CrazyGames 계정에 보관해 기기를 옮겨도 진행 상황이 이어지게 할 수 있습니다.</p>
<h2>2. 플랫폼 서비스와 광고</h2>
<p>게임에는 CrazyGames SDK 가 포함되어 있습니다(로딩·플레이 이벤트, 선택적 클라우드 저장, 음소거 설정, 광고). 광고가 표시되는 경우 그 광고는 CrazyGames SDK 를 통해서만 제공됩니다. CrazyGames 는 광고 게재와 게임 측정을 위해 기기 종류, IP 주소로부터 추정되는 대략적인 위치, 광고 노출과 게임 플레이 이벤트 같은 기술 정보를 처리할 수 있으며, 그 처리는 CrazyGames 의 개인정보처리방침을 따릅니다. 게임 자체에는 다른 광고·분석 SDK 가 들어 있지 않습니다.</p>
<h2>3. 공유</h2>
<p>공유 버튼을 누르면 기록 문구나 이미지가 이용자가 고른 공유 창이나 앱으로 전달됩니다. 그 밖의 다른 곳으로는 보내지 않습니다.</p>
<h2>4. 아동</h2>
<p>게임은 만 13세 미만 아동을 대상으로 하지 않습니다.</p>
<h2>5. 방침의 변경</h2>
<p>방침이 바뀌면 새 시행일과 함께 이 페이지에 게시합니다.</p>
<h2>6. 문의</h2>
<p>papalog27@gmail.com</p>
</div>`;
}

/* ─────────────────────────── 게임 정의 ─────────────────────────── */
const GAMES = {
  jump: {
    id: "jump",
    outName: "baro-baro-jump",
    srcDir: "baro-baro-jump",
    htmlEn: "en.html",          // → index.html
    htmlKo: "index.html",       // → ko.html
    isExcluded(rel) {
      if (rel.endsWith(".md")) return true;
      if (rel.startsWith("tools/")) return true;
      if (rel === "thumb.png" || rel === "sw.js") return true;
      if (rel === "en.html" || rel === "index.html") return true;   // rename 단계에서 새로 쓴다
      // 포털 전용 스크립트
      if (["js/toss-bridge.js", "js/toss-jump-ads.js", "js/play-admob-ads.js", "js/jump-play-games.js"].includes(rel)) return true;
      // 비핵심 언어 4종 (ko · en 유지)
      if (["es.html", "ja.html", "pt.html", "zh-TW.html"].includes(rel)) return true;
      if (/^js\/jump-game\.(es|ja|pt|zh-TW)\.js$/.test(rel)) return true;
      if (/^js\/jump-l10n\.(es|ja|pt|zh-TW)\.js$/.test(rel)) return true;
      return false;
    },
    configJs: `window.CG_PORTAL_CONFIG={game:"jump",ads:false,dataPrefixes:["ba_","gq_mode"]};`,
    privacyTitle: "Jump Right Now",
    privacy: () => privacyHtml("Jump Right Now", privacyBodyEnKo(
      "Jump Right Now", "지금 바로 점프",
      "Your game progress and settings (cleared stages, best records and stars, coins and items, wardrobe, controls, sound and display options)",
      "게임 진행 상황과 설정(클리어한 스테이지, 스테이지별 최고 기록·별, 코인·아이템, 옷장, 조작·소리·화면 설정)"
    )),
    postHtml(html, lang) { return transformJumpHtml(html, lang); },
    postCopy(distDir) { patchJumpJs(distDir); }
  },
  shoot: {
    id: "shoot",
    outName: "shoot-right-now",
    srcDir: "shoot-right-now",
    htmlEn: "en.html",
    htmlKo: "index.html",
    isExcluded(rel) {
      if (rel.endsWith(".md")) return true;
      if (rel.startsWith("tools/")) return true;
      if (rel === "thumb.png" || rel === "sw.js") return true;
      if (rel === "en.html" || rel === "index.html") return true;
      if (rel === "ja.html" || rel === "ja.js") return true;       // 비핵심 언어
      if (rel === "ads.js") return true;                            // 어댑터가 MGAds 구현
      return false;
    },
    configJs: `window.CG_PORTAL_CONFIG={game:"shoot",ads:false,dataPrefixes:["srn_","mgGfx","myeolgong_"]};`,
    privacyTitle: "Shoot Right Now",
    privacy: () => privacyHtml("Shoot Right Now", privacyBodyEnKo(
      "Shoot Right Now", "지금 바로 쏴!",
      "Your game progress and settings (cleared missions, stars and best scores, rank and points, supply items, outfits, controls, sound and display options)",
      "게임 진행 상황과 설정(클리어한 작전, 별·최고 점수, 계급·포인트, 보급품, 군복, 조작·소리·화면 설정)"
    )),
    postHtml(html, lang) { return transformShootHtml(html, lang); },
    postCopy(distDir) { patchShootJs(distDir); }
  },
  star: {
    id: "star",
    outName: "byeoljaguk",
    srcDir: "byeoljaguk",
    htmlEn: "index.html",
    htmlKo: null,               // 한국어 기본 문자열이 index.html 안에 있고, 로케일은 동적 청크로 붙는다
    htmlJobs: [["default", "index.html", "index.html"]],
    isExcluded(rel) {
      if (rel.endsWith(".md")) return true;
      if (rel === "thumb.png" || rel === "sw.js" || rel === "apple-touch-icon.png" || rel === "icon-256.png") return true;
      if (rel === "privacy.html") return true;                       // CG용 짧은 privacy.html 로 교체
      if (rel === "index.html") return true;                         // 변환 단계에서 새로 쓴다
      if (/^audio\/party-[1-4]\.mp3$/.test(rel)) return true;        // 4.7 MiB 파티 음악 4곡 — 게임은 fetch 실패 시 무음 시계 모드로 폴백
      if (/^assets\/(ja|es|fr|de|it|nl|pt|zh-TW)-[A-Z0-9]+\.js$/.test(rel)) return true;  // 비영어 로케일 8종 (6.3 MiB) → 영어 폴백
      if (rel === "models/tesla-roadster.glb") return true;          // 상표: 테슬라 로드스터
      if (rel === "models/car/roadster.glb") return true;            // 상표: 테슬라 로드스터에서 파생한 모델
      if (rel === "models/truck/cybertruck.glb") return true;       // 상표: 사이버트럭
      if (rel === "models/bike/vespa.glb" || rel === "models/bike/LICENSE-vespa-cc0.txt") return true;  // 상표: 베스파
      if (rel === "models/arcade/gambling-machine.glb") return true; // 도박성: 슬롯 오락기
      return false;
    },
    configJs: `window.CG_PORTAL_CONFIG={game:"star",ads:false,dataPrefixes:["byeoljaguk.","lumen.cg"]};`,
    privacyTitle: "StarTread",
    privacy: () => privacyHtml("StarTread", privacyBodyEnKo(
      "StarTread", "별자국",
      "Your game progress and settings (village buildings and decorations, stars and stardust, vehicles, pets, outfits, controls, sound and display options)",
      "게임 진행 상황과 설정(마을 건물·꾸미기, 별·별가루, 탈것, 반려동물, 옷, 조작·소리·화면 설정)"
    )),
    postHtml(html) { return transformStarHtml(html); },
    postCopy(distDir) { patchStarJs(distDir); }
  }
};

/* ─────────────────────────── 점프 변환 ─────────────────────────── */
function jumpLangBlock(lang) {
  const sel = lang === "ko"
    ? '<option value="ko" selected>한국어</option><option value="en">English</option>'
    : '<option value="ko">한국어</option><option value="en" selected>English</option>';
  const js = '(function(){var K="ba_lang",C="' + lang + '";var P={ko:"ko.html",en:"index.html"};' +
    'var pref=null;try{pref=localStorage.getItem(K)}catch(e){}' +
    'if(pref&&pref!==C&&P[pref]&&!/[?&]stay/.test(location.search)){location.replace(P[pref]+location.search);return}' +
    'var a=document.getElementById("lang7");if(a){a.value=C;' +
    'a.addEventListener("change",function(){var v=a.value==="ko"?"ko":"en";try{localStorage.setItem(K,v)}catch(e){}if(v!==C)location.href=P[v]+location.search})}' +
    'setInterval(function(){if(a)a.style.display=document.querySelector("#launcher.active")?"block":"none"},500)})();';
  return '<select id="lang7" aria-label="Language" autocomplete="off">' + sel + "</select><script>" + js + "</script>";
}

function transformJumpHtml(src, lang) {
  let html = src;

  // 1) <head> 맨 앞에 config + 어댑터 주입
  mustFind(html, "<head>", "jump <head>");
  html = html.replace("<head>", "<head><script>" + GAMES.jump.configJs + '</script><script src="./crazygames-adapter.js"></script>');

  // 2) 포털 전용 스크립트 태그 제거
  for (const f of ["js/toss-bridge.js", "js/play-admob-ads.js", "js/toss-jump-ads.js", "js/jump-play-games.js"]) {
    const re = new RegExp('<script\\s+(?:defer\\s+)?src="\\./' + f.replace(/[.]/g, "\\.") + '[^"]*"\\s*><\\/script>\\r?\\n?', "g");
    const n = (html.match(re) || []).length;
    if (n !== 1) throw new Error(`[crazygames-pack] jump: <script src="./${f}"> 태그가 ${n}개 (1개여야 함)`);
    html = html.replace(re, "");
  }

  // 3) Toss 게임센터(gc7) 인라인 블록 제거
  {
    const i = html.indexOf('<script id="gc7-js">');
    if (i < 0) throw new Error("[crazygames-pack] jump: gc7-js 블록 없음");
    const j = html.indexOf("</script>", i);
    if (j < 0) throw new Error("[crazygames-pack] jump: gc7-js 닫는 태그 없음");
    html = html.slice(0, i) + html.slice(j + "</script>".length);
  }

  // 4) 서비스워커 등록 블록 제거 (if(!M.app&&"serviceWorker"in navigator ... ).catch(e=>console.warn("SW",e))})} )
  {
    const startMarker = 'if(!M.app&&"serviceWorker"in navigator';
    const endMarker = ').catch(e=>console.warn("SW",e))})}';
    const i = html.indexOf(startMarker);
    if (i < 0) throw new Error("[crazygames-pack] jump: serviceWorker 등록 블록 없음");
    const j = html.indexOf(endMarker, i);
    if (j < 0) throw new Error("[crazygames-pack] jump: serviceWorker 등록 블록 끝 없음");
    html = html.slice(0, i) + html.slice(j + endMarker.length);
  }

  // 5) 언어 선택기 + 자동 이동 스크립트 → ko.html / index.html 두 개만
  {
    const i = html.indexOf('<select id="lang7"');
    if (i < 0) throw new Error("[crazygames-pack] jump: lang7 선택기 없음");
    const k = html.indexOf("var K='ba_lang'", i);
    if (k < 0) throw new Error("[crazygames-pack] jump: ba_lang 스크립트 없음");
    const j = html.indexOf("</script>", k);
    if (j < 0) throw new Error("[crazygames-pack] jump: ba_lang 스크립트 끝 없음");
    html = html.slice(0, i) + jumpLangBlock(lang) + html.slice(j + "</script>".length);
  }

  // 6) 저장 코드의 자사 URL / 앱 식별자 정리
  html = replaceMust(html, 'LIVE="https://hwani27.github.io/board-games/"', 'LIVE=""', "jump LIVE 상수", 1);
  html = replaceMust(html, '"hwani27-board-games"', '"jump-right-now"', "jump 저장 코드 app 식별자", 3);

  // 7) 음소거 1줄 패치 (SFX.isOn)
  html = replaceMust(html, "isOn(){return on}", "isOn(){return on&&!window.__cgMuteAudio}", "jump SFX.isOn", 1);

  return html;
}

function patchJumpJs(distDir) {
  const rd = (rel) => fs.readFileSync(path.join(distDir, rel), "utf8");
  const wr = (rel, s) => fs.writeFileSync(path.join(distDir, rel), s);

  // 게임 본체: window.Toss → window.CGToss (어댑터 셰임), BGM.isOn 음소거 1줄
  for (const f of ["js/jump-game.en.js", "js/jump-game.ko.js"]) {
    let s = rd(f);
    s = replaceMust(s, "window.Toss", "window.CGToss", f + " window.Toss", 4);
    s = replaceMust(s, "isOn:()=>musicOn", "isOn:()=>musicOn&&!window.__cgMuteAudio", f + " BGM.isOn", 1);
    wr(f, s);
  }

  // 부스트(도전장 공유) — intoss:// 딥링크 제거, Toss → CGToss
  {
    const f = "js/jump-boost1512.js";
    let s = rd(f);
    s = replaceMust(
      s,
      '    try { base = (window.Toss && window.Toss.inToss) ? "intoss://jump-right-now" : (location.origin + location.pathname); } catch (e) { base = "intoss://jump-right-now"; }',
      '    try { base = location.origin + location.pathname; } catch (e) { base = ""; }',
      f + " linkFor", 1
    );
    s = replaceMust(s, "        var Toss = window.Toss;", "        var Toss = window.CGToss;", f + " share Toss", 1);
    wr(f, s);
  }

  // 인셋 대비책 — 네이티브 브리지 이름 목록(AndroidAds·playAdmobAds·AdMob …) 제거, Toss → CGToss
  {
    const f = "js/jump-insets.js";
    let s = rd(f);
    s = replaceMust(s, 'var names = ["AndroidAds", "playAdmobAds", "MGAdsNative", "AndroidAdMob", "AdMob", "Android"];', "var names = [];", f + " native names", 1);
    s = replaceMust(s, "window.Toss && window.Toss.inToss", "window.CGToss && window.CGToss.inToss", f + " inToss", 1);
    wr(f, s);
  }

  // 개인정보·약관·라이선스 창 — 외부 hwani27.github.io iframe 대신 로컬 privacy.html
  {
    const f = "js/jump-legal.js";
    let s = rd(f);
    s = replaceMust(
      s,
      " * 래퍼가 window.AndroidAds.openUrl(url) 을 내주면 그쪽(외부 브라우저)을 먼저 쓴다.\n",
      " * 브리지가 openUrl(url) 을 내주면 그쪽(외부 브라우저)을 먼저 쓴다.\n",
      f + " 헤더 주석", 1
    );
    s = replaceMust(
      s,
      '  var BASE = "https://hwani27.github.io/hwani-gallery/";\n' +
      '  var URL_PLAY = BASE + "baro-baro-jump-privacy/" + ((EN || !/^ko/i.test(document.documentElement.lang || "ko")) ? "#en" : "");\n' +
      '  var URL_TOSS = BASE + "jump-privacy/toss.html";\n' +
      '  var URL_TERMS = BASE + "jump-terms/";',
      '  var URL_PRIVACY = "./privacy.html";',
      f + " URL 상수", 1
    );
    s = replaceMust(
      s,
      "  function inToss() { try { return !!(window.Toss && window.Toss.inToss === true); } catch (e) { return false; } }",
      "  function inToss() { return false; }",
      f + " inToss()", 1
    );
    s = replaceMust(
      s,
      '    var names = ["AndroidAds", "PlayAdmobAds", "playAdmobAds", "AndroidAdMob", "AdMob", "Android"];',
      "    var names = [];",
      f + " native names", 1
    );
    s = replaceMust(
      s,
      '      var toss = inToss();\n' +
      '      add(T.privacy, function () { openPage(T.privacy.replace(/^\\S+\\s/, ""), toss ? URL_TOSS : URL_PLAY); });\n' +
      '      if (toss) add(T.terms, function () { openPage(T.terms.replace(/^\\S+\\s/, ""), URL_TERMS); });\n' +
      '      if (adPrivacyAvailable()) add(T.adPrivacy, openAdPrivacy);\n' +
      '      add(T.licenses, openLicenses);',
      '      add(T.privacy, function () { openPage(T.privacy.replace(/^\\S+\\s/, ""), URL_PRIVACY); });\n' +
      '      add(T.licenses, openLicenses);',
      f + " mapButtons", 1
    );
    s = replaceMust(
      s,
      '    openPrivacy: function () { openPage(T.privacy.replace(/^\\S+\\s/, ""), inToss() ? URL_TOSS : URL_PLAY); },',
      '    openPrivacy: function () { openPage(T.privacy.replace(/^\\S+\\s/, ""), URL_PRIVACY); },',
      f + " openPrivacy", 1
    );
    if (/window\.Toss|intoss:\/\/|AndroidAds|playAdmobAds|AdMob|hwani27/.test(s)) {
      throw new Error("[crazygames-pack] jump-legal.js 에 금지 문자열이 남아 있습니다");
    }
    wr(f, s);
  }
}

/* ─────────────────────────── 쏴 변환 ─────────────────────────── */
function transformShootHtml(src, lang) {
  let html = src;

  // 1) <head> 맨 앞에 config + 어댑터 주입
  mustFind(html, "<head>", "shoot <head>");
  html = html.replace("<head>", "<head><script>" + GAMES.shoot.configJs + '</script><script src="./crazygames-adapter.js"></script>');

  // 2) ads.js 태그 제거 (어댑터가 MGAds 구현)
  {
    const re = /<script src="ads\.js\?[^"]*"><\/script>\r?\n?/g;
    const n = (html.match(re) || []).length;
    if (n !== 1) throw new Error(`[crazygames-pack] shoot: ads.js 태그가 ${n}개 (1개여야 함)`);
    html = html.replace(re, "");
  }

  // 3) 서비스워커 등록 인라인 스크립트 제거
  {
    const marker = "<script>/* (v131) offline: web/Play builds only, never inside the Toss app */";
    const i = html.indexOf(marker);
    if (i < 0) throw new Error("[crazygames-pack] shoot: 서비스워커 인라인 스크립트 없음");
    const j = html.indexOf("</script>", i);
    if (j < 0) throw new Error("[crazygames-pack] shoot: 서비스워커 인라인 스크립트 끝 없음");
    html = html.slice(0, i) + html.slice(j + "</script>".length);
  }

  // 4) 한국어판(index.html)의 언어 자동 이동 스크립트 → ko.html 에서는 srn_lang==="en" 일 때만 index.html 로
  if (lang === "ko") {
    const marker = "<script>/* (v188) 설정에서 고른 언어판을 연다.";
    const i = html.indexOf(marker);
    if (i < 0) throw new Error("[crazygames-pack] shoot: v188 언어 스크립트 없음");
    const j = html.indexOf("</script>", i);
    if (j < 0) throw new Error("[crazygames-pack] shoot: v188 언어 스크립트 끝 없음");
    const boot =
      '<script>(function(){try{var l=null;try{l=localStorage.getItem("srn_lang")}catch(e){}' +
      'if(l==="en")location.replace("index.html"+location.search+location.hash)}catch(e){}})()</script>';
    html = html.slice(0, i) + boot + html.slice(j + "</script>".length);
  }

  return html;
}

function patchShootJs(distDir) {
  const rd = (rel) => fs.readFileSync(path.join(distDir, rel), "utf8");
  const wr = (rel, s) => fs.writeFileSync(path.join(distDir, rel), s);

  {
    const f = "platform.js";
    let s = rd(f);

    // isToss() → 항상 false
    {
      const i = s.indexOf("  function isToss() {");
      if (i < 0) throw new Error("[crazygames-pack] platform.js: isToss 없음");
      const endMarker = "    return false;\n  }\n";
      const j = s.indexOf(endMarker, i);
      if (j < 0) throw new Error("[crazygames-pack] platform.js: isToss 끝 없음");
      s = s.slice(0, i) + "  function isToss() { return false; }\n" + s.slice(j + endMarker.length);
    }

    // 방침 → 로컬 privacy.html
    s = replaceMust(s, 'var PRIVACY = KO ? "../shoot-right-now-privacy/" : "../shoot-right-now-privacy/#en";', 'var PRIVACY = "./privacy.html";', f + " PRIVACY", 1);

    // 라이선스 URL 은 링크(<a>) 대신 텍스트로
    s = replaceMust(
      s,
      `      var name = l[2] ? '<a href="' + l[2] + '" target="_blank" rel="noopener">' + l[0] + "</a>" : l[0];`,
      `      var name = l[2] ? l[0] + ' <small style="opacity:.62;word-break:break-all">' + l[2] + "</small>" : l[0];`,
      f + " 라이선스 링크",
      1
    );

    // 언어 전환: ko.html ↔ index.html (ja 제외)
    s = replaceMust(
      s,
      'location.href = { ko: "index.html", en: "en.html", ja: "ja.html" }[l] + location.search;',
      'location.href = { ko: "ko.html", en: "index.html" }[l] + location.search;',
      f + " setLang",
      1
    );
    s = replaceMust(
      s,
      '[["ko", "한국어"], ["en", "English"], ["ja", "日本語"]]',
      '[["ko", "한국어"], ["en", "English"]]',
      f + " 언어 버튼",
      1
    );
    wr(f, s);
  }

  {
    const f = "profile.js";
    let s = rd(f);
    s = replaceMust(s, "&& !window.Toss && !window.__nativeApp;", "&& !window.CGToss && !window.__nativeApp;", f + " window.Toss", 1);
    wr(f, s);
  }

  {
    const f = "engine.js";
    let s = rd(f);
    s = replaceMust(s, "window.SFX.isOn = function () { return window.__mgSound !== false; };", "window.SFX.isOn = function () { return window.__mgSound !== false && !window.__cgMute; };", f + " SFX.isOn", 1);
    wr(f, s);
  }
}

/* ─────────────────────────── 별자국 변환 ─────────────────────────── */
function transformStarHtml(src) {
  let html = src;
  mustFind(html, "<head>", "star <head>");
  html = html.replace("<head>", "<head><script>" + GAMES.star.configJs + '</script><script src="./crazygames-adapter.js"></script>');
  // 부팅 오류 감시가 "/assets/" 절대경로를 봤다 → 상대경로 "assets/" 로 (CG 배포 경로·preflight 절대경로 0건)
  html = replaceMust(html, 'src.indexOf("/assets/") !== -1', 'src.indexOf("assets/") !== -1', "star boot /assets/ 검사", 1);
  return html;
}

function starPatch(distDir, rel, edits) {
  const p = path.join(distDir, rel);
  let s = fs.readFileSync(p, "utf8");
  for (const e of edits) {
    const n = s.split(e.from).length - 1;
    if (n === 0) throw new Error(`[crazygames-pack] star: 원문 스니펫 없음 — ${rel} :: ${e.label}`);
    if (e.count !== undefined && n !== e.count) throw new Error(`[crazygames-pack] star: '${e.label}' 횟수 ${n} (기대 ${e.count}) — ${rel}`);
    s = s.split(e.from).join(e.to);
  }
  fs.writeFileSync(p, s);
}

function starReplaceAllText(distDir, from, to, label) {
  let hits = 0;
  for (const { rel, full } of walk(distDir)) {
    if (!TEXT_EXT.has(path.extname(rel).toLowerCase())) continue;
    const s = fs.readFileSync(full, "utf8");
    const n = s.split(from).length - 1;
    if (!n) continue;
    hits += n;
    fs.writeFileSync(full, s.split(from).join(to));
  }
  if (hits === 0) throw new Error(`[crazygames-pack] star: 전역 치환 대상 없음 — ${label}`);
  return hits;
}

function patchStarJs(distDir) {
  /* 1) 서비스워커 등록 함수 Z() 통째로 제거 (index 엔트리) */
  {
    const rel = "assets/index-3TQC2R6G.js";
    let s = fs.readFileSync(path.join(distDir, rel), "utf8");
    const a = s.indexOf('function Z(){if(typeof navigator>"u"');
    if (a < 0) throw new Error("[crazygames-pack] star: 서비스워커 함수 Z 시작 없음");
    const endMark = "window.setTimeout(i,6e3)}";
    const b = s.indexOf(endMark, a);
    if (b < 0) throw new Error("[crazygames-pack] star: 서비스워커 함수 Z 끝 없음");
    s = s.slice(0, a) + "function Z(){}" + s.slice(b + endMark.length);
    fs.writeFileSync(path.join(distDir, rel), s);
  }

  /* 2) 로케일: 비영어 8종 제외 → 모두 영어 청크로, 지원 밖 언어는 en 으로 고정 */
  starPatch(distDir, "assets/chunk-NT7LV27T.js", [
    {
      label: "locale dynamic import map → en fallback",
      count: 1,
      from: 'ja:()=>import("./ja-7LZ2MTNQ.js"),es:()=>import("./es-ZHB2JBF5.js"),fr:()=>import("./fr-KWGTIKZ4.js"),de:()=>import("./de-HK7FYCVZ.js"),it:()=>import("./it-FAC4HVY4.js"),nl:()=>import("./nl-2RBFSXOD.js"),pt:()=>import("./pt-HKGYDUUU.js"),"zh-TW":()=>import("./zh-TW-QZICP2VX.js")',
      to: 'ja:()=>import("./en-DMXHFMHM.js"),es:()=>import("./en-DMXHFMHM.js"),fr:()=>import("./en-DMXHFMHM.js"),de:()=>import("./en-DMXHFMHM.js"),it:()=>import("./en-DMXHFMHM.js"),nl:()=>import("./en-DMXHFMHM.js"),pt:()=>import("./en-DMXHFMHM.js"),"zh-TW":()=>import("./en-DMXHFMHM.js")',
    },
    {
      label: "locale 강제 en 폴백",
      count: 1,
      from: 'var O=y()??"auto",r=y()??z(),d=r==="ko";',
      to: 'var O=y()??"auto",r=y()??z(),d=r==="ko";if(r!=="ko"&&r!=="en")r="en";',
    },
  ]);

  /* 3) 광고 모듈 — Basic Launch(ads=off): 보상형·전면·배너·사전로드를 전부 no-op */
  starPatch(distDir, "assets/chunk-65PWUV2I.js", [
    { label: "AndroidAds 브리지 제거", count: 1, from: "window.AndroidAds", to: "window.__cgNativeAds" },
    { label: "__admobResult 제거", count: 1, from: "window.__admobResult", to: "window.__cgAdResult" },
    { label: "L() 배너 사용 불가", count: 1, from: "function L(){return l?!0:g(v)&&m(y.attachBanner)}", to: "function L(){return!1}" },
    { label: "V() 보상형 사용 불가", count: 1, from: "function V(){return l?!0:g(A)&&m(p)&&m(P)}", to: "function V(){return!1}" },
    { label: "z() 전면 no-op", count: 1, from: 'async function z(e){if(!B())return a("interstitial_skipped",e),!1;', to: 'async function z(e){return!1;if(!B())return a("interstitial_skipped",e),!1;' },
    { label: "W() 전면 사전로드 no-op", count: 1, from: 'function W(){if(!B())return Promise.resolve(!1);', to: 'function W(){return Promise.resolve(!1);if(!B())return Promise.resolve(!1);' },
    { label: "I() 보상형 사전로드 no-op", count: 1, from: 'function I(){if(l)return Promise.resolve(!0);', to: 'function I(){return Promise.resolve(!1);if(l)return Promise.resolve(!0);' },
  ]);

  /* 4) 광고 보상 테스트(무음 시뮬레이션) 차단 — CG 에서는 어떤 보상형 경로도 열리지 않는다 */
  starPatch(distDir, "assets/chunk-ALFBIKHX.js", [
    {
      label: "simulate 보상 차단",
      count: 1,
      from: 'else{if(!t.simulate)return{ok:!1,why:"unsupported"};await new Promise(R=>window.setTimeout(R,650))}',
      to: 'else{return{ok:!1,why:"unsupported"}}',
    },
  ]);

  /* 5) 토스 딥링크·공유 링크 빌더 */
  starPatch(distDir, "assets/chunk-XKACUIS7.js", [
    { label: "intoss:// 링크 상수", count: 1, from: 'var p="intoss://byeoljaguk";', to: 'var p="byeoljaguk";' },
    { label: "m() 공유 링크 기준 URL", count: 1, from: 'return n?`${g}?${n}`:g}', to: 'return n?`${location.origin+location.pathname}?${n}`:location.origin+location.pathname}' },
    { label: "U() 공유 링크 기준(플레이 스토어 → 현재 주소)", count: 1, from: "else i=S;", to: "else i=location.origin+location.pathname;" },
  ]);
  starPatch(distDir, "assets/chunk-CSTKNWC5.js", [
    { label: "PE 자사 URL", count: 1, from: 'var PE="https://hwani27.github.io/hwani-gallery/byeoljaguk/";', to: 'var PE="";' },
    { label: "UF() intoss 링크", count: 1, from: 'if(t==="toss")return`intoss://byeoljaguk?save=${e}`;', to: 'if(t==="toss")return`?save=${e}`;' },
    { label: "Tk·DE 플레이 스토어 URL", count: 1, from: 'var Tk="com.hwani27.byeoljaguk",DE=`https://play.google.com/store/apps/details?id=${Tk}`;', to: 'var Tk="byeoljaguk",DE="";' },
    { label: "FF() intent 링크", count: 1, from: 'function FF(e){return`intent://open?save=${e}#Intent;scheme=byeoljaguk;package=${Tk};S.browser_fallback_url=${encodeURIComponent(DE)};end`}', to: 'function FF(e){return`?save=${e}`}' },
    { label: "채팅 금지어 목록의 intoss://", count: 1, from: '"www.","intoss://",', to: '"www.",' },
  ]);

  /* 6) 개인정보 창 · 저장 코드 QR · 공유 카드 */
  starPatch(distDir, "assets/chunk-PGZGIRDR.js", [
    { label: "개인정보 URL → 로컬", count: 1, from: 'J="https://hwani27.github.io/hwani-gallery/byeoljaguk-privacy/"', to: 'J="./privacy.html"' },
    { label: "pt() AndroidAds 브리지 제거", count: 1, from: 'function pt(a){let o=window.AndroidAds;if(o&&typeof o.openUrl=="function")try{o.openUrl(a);return}catch{}window.open(a,"_blank","noopener")}', to: 'function pt(a){window.open(a,"_blank","noopener")}' },
    { label: "QR '토스로 열기' 버튼 제거", count: 1, from: '[["toss",e("토스로 열기")],["web",e("웹으로 열기")]]', to: '[["web",e("웹으로 열기")]]' },
  ]);
  starPatch(distDir, "assets/WalkRoomPanel-SOCHXUBQ.js", [
    { label: "같이 걷기 QR '토스로 열기' 버튼 제거", count: 1, from: '[["toss",e("토스로 열기")],["web",e("웹으로 열기")]]', to: '[["web",e("웹으로 열기")]]' },
  ]);
  starPatch(distDir, "assets/App-ZPAGS5L5.js", [
    { label: "'구글 플레이 앱에서 불러오기' 숨김", count: 1, from: '!!1&&!_i()&&/Android/i.test(navigator.userAgent)?', to: '!1&&/Android/i.test(navigator.userAgent)?' },
  ]);
  starPatch(distDir, "assets/chunk-GZQVFDN7.js", [
    {
      label: "공유 카드 문구 CrazyGames",
      count: 1,
      from: "$()?h(\"토스에서 '별자국'을 검색해 보세요\"):h(\"Google Play에서 '별자국'을 검색해 보세요\")",
      to: "h(\"CrazyGames에서 '별자국'을 검색해 보세요\")",
    },
  ]);
  starPatch(distDir, "assets/ChroniclePanel-6WBAFMTX.js", [
    {
      label: "연대기 공유 카드 문구 CrazyGames",
      count: 1,
      from: "j()?a(\"토스에서 '별자국'을 검색해 보세요\"):a(\"Google Play에서 '별자국'을 검색해 보세요\")",
      to: "a(\"CrazyGames에서 '별자국'을 검색해 보세요\")",
    },
  ]);

  /* 7) 문자열 표(한국어 인라인 키 + 영어 값) — 스토어/토스 유도 문구·교체 차량 이름·크레딧 */
  starPatch(distDir, "assets/chunk-42YX6IN2.js", [
    { label: "ko Google Play 검색 문구", count: 1, from: "\"Google Play에서 '별자국'을 검색해 보세요\"", to: "\"CrazyGames에서 '별자국'을 검색해 보세요\"" },
    { label: "ko 토스 검색 문구", count: 1, from: "\"토스에서 '별자국'을 검색해 보세요\"", to: "\"CrazyGames에서 '별자국'을 검색해 보세요\"" },
    { label: "ko 베스파 이름", count: 1, from: '"베스파"', to: '"스카이 바이크"' },
    { label: "ko 베스파 설명", count: 1, from: '"하늘색 레트로 스쿠터. 앞바퀴가 핸들을 따라 꺾이고, 별빛마을 길을 나긋나긋 달려요."', to: '"별빛마을 길을 나긋나긋 달리는 빨간 미니 바이크. 앞바퀴가 핸들을 따라 꺾여요."' },
    { label: "ko CT 설명", count: 1, from: '"각진 강철 몸체의 전기 픽업트럭. 조용하게 쭉 나가요."', to: '"네모진 전기 픽업트럭. 조용하게 쭉 나가요."' },
    { label: "ko 저장 QR 캡션", count: 1, from: '"다른 휴대폰이나 PC 카메라로 찍으면 웹(깃허브) 별자국이 열리며 기록을 불러와요. 안드로이드에서는 그 화면에서 구글 플레이 앱으로도 옮길 수 있어요."', to: '"다른 휴대폰이나 PC 카메라로 찍으면 이 게임 주소로 별자국이 열리며 기록을 불러와요."' },
    { label: "ko 크레딧(실브랜드 모델 문구 제거)", count: 2, from: "CT Mobolaji(CC BY 4.0, poly.pizza) · SUV·우주선 Grab3D(CC0). 우주를 나는 TR: Michael(CC BY 4.0) · ", to: "SUV·우주선 Grab3D(CC0) · " },
  ]);
  starPatch(distDir, "assets/en-DMXHFMHM.js", [
    { label: "en Google Play 검색 문구", count: 1, from: ' on Google Play"', to: ' on CrazyGames"' },
    { label: "en 토스 검색 문구", count: 1, from: ' on Toss"', to: ' on CrazyGames"' },
    { label: "en Vespa 이름", count: 1, from: '"Vespa"', to: '"Sky Bike"' },
    { label: "en Vespa 설명", count: 1, from: '"A sky-blue retro scooter. The front wheel turns with the handlebars as it glides down the Starlight Village roads."', to: '"A red mini bike that glides along the Starlight Village roads. The front wheel turns with the handlebars."' },
    { label: "en CT 설명", count: 1, from: '"An electric pickup with an angular steel body. It glides along quietly."', to: '"A boxy electric pickup. It glides along quietly."' },
    { label: "en 저장 QR 캡션", count: 1, from: '"Scan with another phone or PC camera to open StarTread on the web (GitHub) and load your records. On Android you can also send them to the Google Play app from there."', to: '"Scan with another phone or PC camera to open StarTread at this address and load your records."' },
    { label: "en 크레딧(실브랜드 모델 문구 제거)", count: 2, from: "CT by Mobolaji (CC BY 4.0, poly.pizza) · SUV & spaceship by Grab3D (CC0). TR in space: Michael (CC BY 4.0) · ", to: "SUV & spaceship by Grab3D (CC0) · " },
  ]);

  /* 8) 탈것 — 실브랜드 모델을 자사 CC0 모델로 교체 */
  starPatch(distDir, "assets/chunk-5X2TAWQN.js", [
    { label: "상점 베스파 이름", count: 1, from: 'name:()=>i("베스파")', to: 'name:()=>i("스카이 바이크")' },
    { label: "상점 베스파 설명", count: 1, from: 'note:()=>i("하늘색 레트로 스쿠터. 앞바퀴가 핸들을 따라 꺾이고, 별빛마을 길을 나긋나긋 달려요.")', to: 'note:()=>i("별빛마을 길을 나긋나긋 달리는 빨간 미니 바이크. 앞바퀴가 핸들을 따라 꺾여요.")' },
    { label: "상점 CT 설명", count: 1, from: 'note:()=>i("각진 강철 몸체의 전기 픽업트럭. 조용하게 쭉 나가요.")', to: 'note:()=>i("네모진 전기 픽업트럭. 조용하게 쭉 나가요.")' },
  ]);
  starPatch(distDir, "assets/chunk-62DYFPBS.js", [
    {
      label: "cybertruck → Kenney truck-flat",
      count: 1,
      from: '{id:"cybertruck",label:l("CT"),url:"models/truck/cybertruck.glb",length:5.6,yaw:-Math.PI/2,triangles:19268,sound:"ev",exhaustY:.62,exhaustZ:.55,restyle:"steel",drive:e.cybertruck}',
      to: '{id:"cybertruck",label:l("CT"),url:"models/kenney/truck-flat.glb",length:5.2,yaw:Math.PI/2,triangles:2488,sound:"ev",exhaustY:.45,exhaustZ:.6,restyle:"keep",noPaint:!0,drive:e.cybertruck}',
    },
    {
      label: "roadster → Kenney race-future",
      count: 1,
      from: '{id:"roadster",label:l("TR"),url:"models/car/roadster.glb",length:4.4,yaw:Math.PI/2,triangles:44999,mergeParts:!0,sound:"ev",exhaustY:.5,exhaustZ:.5,restyle:"keep",flying:!0,opaqueFix:!0,drive:e.roadster}',
      to: '{id:"roadster",label:l("TR"),url:"models/kenney/race-future.glb",length:4.2,yaw:Math.PI/2,triangles:2068,sound:"ev",exhaustY:.3,exhaustZ:.45,restyle:"keep",noPaint:!0,flying:!0,drive:e.roadster}',
    },
    {
      label: "vespa → redbike(CC0)",
      count: 1,
      from: '{id:"vespa",label:l("베스파"),url:"models/bike/vespa.glb",length:1.85,yaw:Math.PI/2,triangles:2883,sound:"ice",exhaustY:.24,exhaustZ:.1,restyle:"keep",noPaint:!0,bike:{steerNode:/^SteeringWheel$/i,seat:{x:-.26,y:.76,z:0},lean:.4},drive:e.vespa}',
      to: '{id:"vespa",label:l("스카이 바이크"),url:"models/bike/redbike.glb",length:1.89,yaw:Math.PI/2,triangles:1428,sound:"ice",exhaustY:.26,exhaustZ:.1,restyle:"keep",noPaint:!0,bike:{steerNode:/^SteerFront$/i,seat:{x:-.34,y:.86,z:0},lean:.44},drive:e.vespa}',
    },
  ]);
  starPatch(distDir, "assets/chunk-JP42NBLN.js", [
    { label: "사운드 프로필 라벨 Cybertruck", count: 1, from: 'label:"Cybertruck tri-motor EV"', to: 'label:"EV pickup — tri-motor"' },
    { label: "사운드 프로필 라벨 Roadster", count: 1, from: 'label:"Roadster electric supercar"', to: 'label:"Sky Roadster electric"' },
    { label: "기본 차종 cybertruck → suv", count: 1, from: 'function sh(e,t,n="cybertruck",o={})', to: 'function sh(e,t,n="suv",o={})' },
  ]);
  starPatch(distDir, "assets/space-VVDFVXRO.js", [
    { label: "테슬라 로드스터 로더 제거(reject)", count: 1, from: 'function sle(){return hOe??=SOe().loadAsync(`${zOe}tesla-roadster.glb`).then(e=>(xct(e.scene),e.scene)),hOe}', to: 'function sle(){return Promise.reject(new Error("roadster removed"))}' },
    { label: "오락실 gambling-machine → arcade-machine", count: 4, from: "gambling-machine", to: "arcade-machine" },
    { label: "테슬라 텍스처 예외 제거", count: 1, from: '||e.includes("tesla-roadster")', to: "" },
  ]);

  /* 9) 임베드 미니게임 slacking-off — 자사 URL 제거 */
  starPatch(distDir, "slacking-off/js/viral.js", [
    { label: "viral BASE", count: 1, from: "var BASE = 'https://hwani27.github.io/hwani-gallery/slacking-off/';", to: "var BASE = (function(){try{return location.origin + location.pathname.replace(/[^/]*$/, '')}catch(e){return ''}})();" },
    { label: "viral 푸터 1", count: 1, from: "ctx.fillText('hwani27.github.io/hwani-gallery/slacking-off/', W / 2, 1222);", to: "ctx.fillText(String(BASE).replace(/^https?:\\/\\//, ''), W / 2, 1222);" },
    { label: "viral 푸터 2", count: 1, from: "ctx.fillText('선생님 몰래 딴짓하기 · hwani27.github.io/hwani-gallery/slacking-off/', W / 2, 1252);", to: "ctx.fillText('선생님 몰래 딴짓하기 · ' + String(BASE).replace(/^https?:\\/\\//, ''), W / 2, 1252);" },
  ]);

  /* 10) 전역 정리: 토스 SDK 저장 키 접두사·문구(admob 포함) */
  starReplaceAllText(distDir, "apps-in-toss", "cg", "apps-in-toss → cg");
  starReplaceAllText(distDir, "Admob", "Promo", "Admob → Promo");
}

/* ─────────────────────────── 빌드 ─────────────────────────── */
function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }

function buildGame(id, outRoot) {
  const G = GAMES[id];
  const srcDir = path.join(ROOT, G.srcDir);
  const outDir = path.join(outRoot, G.outName);
  const zipPath = path.join(outRoot, G.outName + ".zip");

  if (!fs.existsSync(srcDir)) throw new Error(`[crazygames-pack] 원본 폴더 없음: ${srcDir}`);
  if (!fs.existsSync(ADAPTER_SRC)) throw new Error(`[crazygames-pack] 어댑터 없음: ${ADAPTER_SRC}`);

  rmrf(outDir);
  fs.mkdirSync(outDir, { recursive: true });

  // 1) 허용 파일 복사
  let copied = 0;
  for (const { rel, full } of walk(srcDir)) {
    if (G.isExcluded(rel)) continue;
    const dest = path.join(outDir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(full, dest);
    copied++;
  }

  // 2) html: 영어판 → index.html, 한국어판 → ko.html (변환 후 기록) — star 는 단일 index.html
  const jobs = G.htmlJobs || [["en", G.htmlEn, "index.html"], ["ko", G.htmlKo, "ko.html"]];
  for (const [lang, srcName, dstName] of jobs) {
    const src = fs.readFileSync(path.join(srcDir, srcName), "utf8");
    const out = G.postHtml(src, lang);
    fs.writeFileSync(path.join(outDir, dstName), out);
  }

  // 3) 어댑터 · privacy.html
  fs.copyFileSync(ADAPTER_SRC, path.join(outDir, "crazygames-adapter.js"));
  fs.writeFileSync(path.join(outDir, "privacy.html"), G.privacy());

  // 4) JS 패치
  G.postCopy(outDir);

  // 5) 통계 + zip
  const files = walk(outDir);
  let total = 0;
  const entries = [];
  for (const { rel, full } of files) {
    const st = fs.statSync(full);
    total += st.size;
    entries.push({ name: rel, data: fs.readFileSync(full), mtime: st.mtime });
  }
  entries.sort((a, b) => a.name.localeCompare(b.name));
  const zipBuf = buildZip(entries);
  fs.writeFileSync(zipPath, zipBuf);

  return { id, outName: G.outName, outDir, zipPath, fileCount: files.length, totalBytes: total, zipBytes: zipBuf.length, copied };
}

/* ─────────────────────────── CLI ─────────────────────────── */
function main() {
  const args = process.argv.slice(2);
  let game = "all";
  let out = "dist-crazygames";
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--game") game = args[++i];
    else if (args[i] === "--out") out = args[++i];
    else if (args[i] === "-h" || args[i] === "--help") { console.log("usage: node tools/crazygames-pack.mjs [--game all|jump|shoot|star] [--out dist-crazygames]"); return; }
    else throw new Error("unknown arg: " + args[i]);
  }
  const ids = game === "all" ? ["jump", "shoot", "star"] : [game];
  for (const id of ids) { if (!GAMES[id]) throw new Error("unknown game: " + id); }
  const outRoot = path.resolve(ROOT, out);
  fs.mkdirSync(outRoot, { recursive: true });

  console.log(`[crazygames-pack] out = ${path.relative(ROOT, outRoot) || "."}`);
  for (const id of ids) {
    const r = buildGame(id, outRoot);
    const mib = (r.totalBytes / 1048576).toFixed(2);
    const mb = (r.totalBytes / 1e6).toFixed(2);
    const zmib = (r.zipBytes / 1048576).toFixed(2);
    console.log(
      `[crazygames-pack] ${r.id.padEnd(5)} → ${path.relative(ROOT, r.outDir)}  ·  ${r.fileCount} files  ·  ${r.totalBytes.toLocaleString("en-US")} B (${mib} MiB / ${mb} MB)  ·  zip ${r.zipBytes.toLocaleString("en-US")} B (${zmib} MiB) → ${path.relative(ROOT, r.zipPath)}`
    );
  }
  console.log("[crazygames-pack] done.");
}

main();

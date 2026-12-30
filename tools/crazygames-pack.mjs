#!/usr/bin/env node
/* CrazyGames Basic Launch 패키저 — 《지금 바로 점프!》 · 《지금 바로 쏴!》
 * =============================================================================
 *   node tools/crazygames-pack.mjs [--game all|jump|shoot] [--out dist-crazygames]
 *
 * 원본 폴더(baro-baro-jump/ · shoot-right-now/)는 그대로 두고, 웹 갤러리 동작은 100% 보존한다.
 * CG 전용 변형은 dist-crazygames/<game>/ 사본에만 적용하고, 같은 내용을 dist-crazygames/<game>.zip
 * (루트에 index.html)으로 묶는다. zip 쓰기는 Node 내장 zlib 만 쓴다(외부 패키지 없음).
 *
 * 산출물 (기본 out=dist-crazygames):
 *   dist-crazygames/baro-baro-jump/   · dist-crazygames/baro-baro-jump.zip
 *   dist-crazygames/shoot-right-now/  · dist-crazygames/shoot-right-now.zip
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

  // 2) html: 영어판 → index.html, 한국어판 → ko.html (변환 후 기록)
  for (const [lang, srcName, dstName] of [["en", G.htmlEn, "index.html"], ["ko", G.htmlKo, "ko.html"]]) {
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
    else if (args[i] === "-h" || args[i] === "--help") { console.log("usage: node tools/crazygames-pack.mjs [--game all|jump|shoot] [--out dist-crazygames]"); return; }
    else throw new Error("unknown arg: " + args[i]);
  }
  const ids = game === "all" ? ["jump", "shoot"] : [game];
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

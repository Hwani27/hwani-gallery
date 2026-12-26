#!/usr/bin/env node
/* 지금 바로 점프 — 다국어 drift guard (ko · en · ja · zh-TW · es · pt).
 *
 * 본체 코드는 js/jump-game.ko.js 하나가 원본이고 나머지 언어 본체는
 * tools/i18n/make-lang.mjs 가 ko 본체 + tools/i18n/<언어>.json 으로 만든다 (en 은 예전부터 쓰던 en.json 규격 그대로).
 * 페이지는 index.html(ko) 이 원본이고 en.html 은 손으로, ja·zh-TW·es·pt 페이지는
 * tools/i18n/make-html.mjs 가 index.html + tools/i18n/html.<언어>.json 으로 만든다.
 * 언어별 공용 스크립트 사전 js/jump-l10n.<언어>.js 는 tools/i18n/l10n.json 에서 만든다.
 *
 * 이 검사는 6개 페이지가 코드 구조(ids · function names · script srcs · css classes · script/style 태그 수)와
 * 버전 연결을 똑같이 유지하는지 본다. 번역 글자는 달라도 된다.
 *
 * Usage: node baro-baro-jump/tools/check-i18n-drift.mjs [repo-root]
 * Exit 0 = in sync, 1 = drift (details on stdout).
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const gameDir = process.argv[2]
  ? join(resolve(process.argv[2]), "baro-baro-jump")
  : join(here, "..");

/* [언어, 페이지 파일] — ko/en 이 원본, 나머지는 생성 */
const PAGES = [
  ["ko", "index.html"],
  ["en", "en.html"],
  ["ja", "ja.html"],
  ["zh-TW", "zh-TW.html"],
  ["es", "es.html"],
  ["pt", "pt.html"],
];

function page(lang, name) {
  const p = join(gameDir, name);
  if (!existsSync(p)) {
    console.log(`DRIFT ${name} is missing`);
    process.exit(1);
  }
  const html = readFileSync(p, "utf8");
  const tag = new RegExp(`<script src="\\./js/jump-game\\.${lang}\\.js\\?v=[\\d.]+"[^>]*></script>`);
  if (!tag.test(html)) {
    console.log(`DRIFT ${name} does not load js/jump-game.${lang}.js`);
    process.exit(1);
  }
  const codePath = join(gameDir, "js", `jump-game.${lang}.js`);
  if (!existsSync(codePath)) {
    console.log(`DRIFT js/jump-game.${lang}.js is missing`);
    process.exit(1);
  }
  const code = readFileSync(codePath, "utf8");
  return html.replace(tag, () => `<script>${code}</script>`);
}

/* src 의 언어 조각은 비교 전에 자리표시자로 바꾼다: jump-game.ja.js → jump-game.LANG.js, jump-l10n.zh-TW.js → jump-l10n.LANG.js */
function normSrc(s) {
  return s
    .replace(/jump-game\.[^.]+\.js/, "jump-game.LANG.js")
    .replace(/jump-l10n\.[^.]+\.js/, "jump-l10n.LANG.js");
}

function fingerprint(html) {
  const grab = (re, f) => new Set([...html.matchAll(re)].map((m) => (f ? f(m[1]) : m[1])));
  return {
    "element ids": grab(/id="([^"]+)"/g),
    "function names": grab(/function\s+([A-Za-z_$][\w$]*)/g),
    /* 언어별 l10n 팩(jump-l10n.<언어>.js)은 새 언어 페이지에만 있는 한 줄이라 구조 비교에서 뺀다 (따로 아래에서 검사) */
    "script srcs": new Set([...grab(/<script[^>]*src="([^"]+)"/g, normSrc)].filter((x) => !/jump-l10n\.LANG\.js/.test(x))),
    "css classes": grab(/\.([A-Za-z][\w-]*)\s*[,{]/g),
    "script tags": new Set([String((html.match(/<script/g) || []).length - (/js\/jump-l10n\./.test(html) ? 1 : 0))]),
    "style tags": new Set([String((html.match(/<style/g) || []).length)]),
  };
}

let drift = 0;
const pages = PAGES.map(([lang, name]) => ({ lang, name, html: page(lang, name) }));
const ko = pages[0].html;
const sw = readFileSync(join(gameDir, "sw.js"), "utf8");
const a = fingerprint(ko);

for (const p of pages.slice(1)) {
  const b = fingerprint(p.html);
  let bad = 0;
  for (const key of Object.keys(a)) {
    const koOnly = [...a[key]].filter((x) => !b[key].has(x)).sort();
    const otherOnly = [...b[key]].filter((x) => !a[key].has(x)).sort();
    if (koOnly.length || otherOnly.length) {
      bad++;
      drift++;
      console.log(`DRIFT ${p.lang} ${key}:`);
      if (koOnly.length) console.log(`  ko only: ${koOnly.slice(0, 20).join(", ")}`);
      if (otherOnly.length) console.log(`  ${p.lang} only: ${otherOnly.slice(0, 20).join(", ")}`);
    }
  }
  if (!bad) console.log(`ok    ${p.lang} page structure matches ko (${a["element ids"].size} ids, ${a["script srcs"].size} script srcs)`);
}

/* version wiring: meta, cache busters and the service worker must agree across all pages */
function versionOf(html) {
  const m = html.match(/<meta name="ba-version" content="v([\d.]+)">/);
  return m ? m[1] : null;
}
const vKo = versionOf(ko);
const vSw = (sw.match(/const BUILD = 'v([\d.]+)'/) || [])[1] || null;
const versions = Object.fromEntries(pages.map((p) => [p.lang, versionOf(p.html)]));
const badV = Object.entries(versions).filter(([, v]) => !v || v !== vKo).map(([l, v]) => `${l}=${v}`);
if (!vKo || badV.length || vKo !== vSw) {
  drift++;
  console.log(`DRIFT version: ko=${vKo} ${badV.join(" ")} sw=${vSw}`);
} else {
  console.log(`ok    version v${vKo} (${pages.length} pages + sw agree)`);
  for (const p of pages) {
    const stale = [...p.html.matchAll(/\?v=([\d.]+)/g)].map((m) => m[1]).filter((v) => v !== vKo);
    if (stale.length) {
      drift++;
      console.log(`DRIFT ${p.lang} cache busters not at v${vKo}: ${[...new Set(stale)].join(", ")}`);
    }
  }
}

/* 공용 스크립트 연결: 모든 페이지가 jump-visual-polish.js · jump-play-games.js 를 싣는다.
   새 언어 페이지는 자기 jump-l10n.<언어>.js 를 싣고, ko/en 은 싣지 않는다. */
for (const p of pages) {
  for (const s of ["js/jump-visual-polish.js", "js/jump-play-games.js"]) {
    if (!p.html.includes(s)) {
      drift++;
      console.log(`DRIFT ${p.lang} (${p.name}) does not load ${s}`);
    }
  }
  const hasL10n = p.html.includes(`js/jump-l10n.${p.lang}.js`);
  if (p.lang === "ko" || p.lang === "en") {
    if (p.html.includes("js/jump-l10n.")) {
      drift++;
      console.log(`DRIFT ${p.name} must not load a jump-l10n pack`);
    }
  } else if (!hasL10n) {
    drift++;
    console.log(`DRIFT ${p.name} does not load js/jump-l10n.${p.lang}.js`);
  }
  /* 언어 선택칸에 6개 언어가 다 있어야 한다 */
  const sel = (p.html.match(/<select id="lang7"[\s\S]*?<\/select>/) || [""])[0];
  for (const l of PAGES.map((x) => x[0])) {
    if (!sel.includes(`<option value="${l}"`)) {
      drift++;
      console.log(`DRIFT ${p.name} language select is missing option ${l}`);
    }
  }
  if (!sel.includes(`<option value="${p.lang}" selected>`)) {
    drift++;
    console.log(`DRIFT ${p.name} language select does not mark ${p.lang} selected`);
  }
}

/* 서비스 워커 CORE: ko 본체와 공용 스크립트만 선받는다. 언어별 본체·l10n 팩·추가 페이지는 설치 용량을 위해 넣지 않는다. */
for (const s of ["./js/jump-game.ko.js", "./js/jump-visual-polish.js", "./js/jump-play-games.js"]) {
  if (!sw.includes(s)) {
    drift++;
    console.log(`DRIFT sw.js CORE does not precache ${s}`);
  }
}
for (const bad of ["jump-game.en.js", "jump-game.ja.js", "jump-game.zh-TW.js", "jump-game.es.js", "jump-game.pt.js", "jump-l10n."]) {
  if (sw.includes(bad)) {
    drift++;
    console.log(`DRIFT sw.js CORE must not precache ${bad}`);
  }
}

if (drift) {
  console.log(`\n${drift} drift item(s). Fix the source (index.html / tools/i18n/*) and regenerate, or move the change into a shared js/ file.`);
  process.exit(1);
}
console.log(`\n${pages.length} language pages in sync.`);

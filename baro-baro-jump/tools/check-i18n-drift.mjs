#!/usr/bin/env node
/* 지금 바로 점프 — ko/en drift guard.
 *
 * The game body has one source: js/jump-game.ko.js. js/jump-game.en.js is generated
 * from it by games/jump-right-now/i18n/make-en.mjs (toss-boardgames), so never edit
 * the English body by hand. index.html and en.html are still two pages, and this
 * check guards them: ids, function names, script/style wiring and CSS class names
 * must stay identical. Translated text may differ freely.
 *
 * New shared behaviour belongs in js/jump-visual-polish.js (loaded by both
 * pages), not pasted into each copy.
 *
 * Usage: node baro-baro-jump/tools/check-i18n-drift.mjs [repo-root]
 * Exit 0 = in sync, 1 = drift (details on stdout).
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const gameDir = process.argv[2]
  ? join(resolve(process.argv[2]), "baro-baro-jump")
  : join(here, "..");

/* v6.9.68부터 본체 코드는 js/jump-game.{ko,en}.js 에 있다. 비교할 때는 페이지 안에 도로 넣어 함께 본다. */
function page(name, lang) {
  const html = readFileSync(join(gameDir, name), "utf8");
  const tag = new RegExp(`<script src="\\./js/jump-game\\.${lang}\\.js\\?v=[\\d.]+"[^>]*></script>`);
  if (!tag.test(html)) {
    console.log(`DRIFT ${name} does not load js/jump-game.${lang}.js`);
    process.exit(1);
  }
  const code = readFileSync(join(gameDir, "js", `jump-game.${lang}.js`), "utf8");
  return html.replace(tag, () => `<script>${code}</script>`);
}
const ko = page("index.html", "ko");
const en = page("en.html", "en");
const sw = readFileSync(join(gameDir, "sw.js"), "utf8");

function fingerprint(html) {
  const grab = (re) => new Set([...html.matchAll(re)].map((m) => m[1]));
  return {
    "element ids": grab(/id="([^"]+)"/g),
    "function names": grab(/function\s+([A-Za-z_$][\w$]*)/g),
    "script srcs": grab(/<script[^>]*src="([^"]+)"/g),
    "css classes": grab(/\.([A-Za-z][\w-]*)\s*[,{]/g),
    "script tags": new Set([String((html.match(/<script/g) || []).length)]),
    "style tags": new Set([String((html.match(/<style/g) || []).length)]),
  };
}

let drift = 0;
const a = fingerprint(ko);
const b = fingerprint(en);
for (const key of Object.keys(a)) {
  const koOnly = [...a[key]].filter((x) => !b[key].has(x)).sort();
  const enOnly = [...b[key]].filter((x) => !a[key].has(x)).sort();
  if (koOnly.length || enOnly.length) {
    drift++;
    console.log(`DRIFT ${key}:`);
    if (koOnly.length) console.log(`  ko only: ${koOnly.slice(0, 20).join(", ")}`);
    if (enOnly.length) console.log(`  en only: ${enOnly.slice(0, 20).join(", ")}`);
  } else {
    console.log(`ok    ${key} (${a[key].size})`);
  }
}

/* version wiring: meta, cache busters and the service worker must agree,
   and the shared polish script must be loaded + precached by both pages */
function versionOf(html) {
  const m = html.match(/<meta name="ba-version" content="v([\d.]+)">/);
  return m ? m[1] : null;
}
const vKo = versionOf(ko);
const vEn = versionOf(en);
const vSw = (sw.match(/const BUILD = 'v([\d.]+)'/) || [])[1] || null;
if (!vKo || vKo !== vEn || vKo !== vSw) {
  drift++;
  console.log(`DRIFT version: ko=${vKo} en=${vEn} sw=${vSw}`);
} else {
  console.log(`ok    version v${vKo} (ko/en/sw agree)`);
  for (const [name, html] of [["ko", ko], ["en", en]]) {
    const stale = [...html.matchAll(/\?v=([\d.]+)/g)].map((m) => m[1]).filter((v) => v !== vKo);
    if (stale.length) {
      drift++;
      console.log(`DRIFT ${name} cache busters not at v${vKo}: ${[...new Set(stale)].join(", ")}`);
    }
  }
}
for (const [name, html] of [["ko", ko], ["en", en]]) {
  if (!html.includes("js/jump-visual-polish.js")) {
    drift++;
    console.log(`DRIFT ${name} does not load js/jump-visual-polish.js`);
  }
}
if (!sw.includes("./js/jump-game.ko.js")) {
  drift++;
  console.log("DRIFT sw.js CORE does not precache ./js/jump-game.ko.js");
}
if (!sw.includes("./js/jump-visual-polish.js")) {
  drift++;
  console.log("DRIFT sw.js CORE does not precache ./js/jump-visual-polish.js");
}

if (drift) {
  console.log(`\n${drift} drift item(s). Fix both pages together, or move the change into a shared js/ file.`);
  process.exit(1);
}
console.log("\nko/en in sync.");

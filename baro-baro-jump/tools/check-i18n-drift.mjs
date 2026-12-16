#!/usr/bin/env node
/* 지금 바로 점프 — ko/en drift guard.
 *
 * index.html (ko) and en.html (en) are near-identical copies: same code,
 * translated strings. They cannot be merged into one file without a risky
 * rewrite of ~1.2 MB of minified game code, so this check guards the copy:
 * the *structure* of both pages must stay identical. Translated text may
 * differ freely; ids, function names, script/style wiring and CSS class
 * names may not.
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

const ko = readFileSync(join(gameDir, "index.html"), "utf8");
const en = readFileSync(join(gameDir, "en.html"), "utf8");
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
if (!sw.includes("./js/jump-visual-polish.js")) {
  drift++;
  console.log("DRIFT sw.js CORE does not precache ./js/jump-visual-polish.js");
}

if (drift) {
  console.log(`\n${drift} drift item(s). Fix both pages together, or move the change into a shared js/ file.`);
  process.exit(1);
}
console.log("\nko/en in sync.");

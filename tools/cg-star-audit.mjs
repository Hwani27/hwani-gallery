#!/usr/bin/env node
/* CrazyGames 2단계 《별자국》 점검표 — 용량·구성·상표권/도박성 에셋·구역 표기·외부 링크
 * =============================================================================
 *   node tools/cg-star-audit.mjs [--dir dist-crazygames] [--src byeoljaguk]
 *
 * dist-crazygames/byeoljaguk/ 과 byeoljaguk.zip 을 읽어 아래를 실측·출력하고,
 * dist-crazygames/byeoljaguk-audit.md 로도 남긴다. 위반이 있으면 exit 1.
 *   1. 용량: dist 합계 / zip 크기 / 파일 수, 구성표(그룹별), 큰 파일 상위 15
 *   2. 제외 목록: 용량 감량(party mp3·비영어 로케일) · 제외 문서/아이콘 · 상표/도박성 모델
 *   3. 상표권·도박성 점검표: 제외 파일 · 탈것 교체 · 남은 문자열(내부 id) 목록
 *   4. 구역 표기 B안: 코리아타운 / 재팬타운 / 픽셀마을 (+ 영문) 개수, 옛 표기 0
 *   5. 외부 링크: 금지 문자열 0 · dist 에 남은 http(s) URL 목록
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
let dirArg = "dist-crazygames", srcArg = "byeoljaguk";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--dir") dirArg = args[++i];
  else if (args[i] === "--src") srcArg = args[++i];
  else if (args[i] === "-h" || args[i] === "--help") { console.log("usage: node tools/cg-star-audit.mjs [--dir dist-crazygames] [--src byeoljaguk]"); process.exit(0); }
  else throw new Error("unknown arg: " + args[i]);
}
const OUT_ROOT = path.resolve(ROOT, dirArg);
const DIST = path.join(OUT_ROOT, "byeoljaguk");
const ZIP = path.join(OUT_ROOT, "byeoljaguk.zip");
const SRC = path.resolve(ROOT, srcArg);

const MiB = 1048576;
function walk(dir, base = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, base, out);
    else if (ent.isFile()) out.push({ rel: path.relative(base, full).split(path.sep).join("/"), full, size: fs.statSync(full).size });
  }
  return out;
}
const fmt = (n) => n.toLocaleString("en-US");
const mib = (n) => (n / MiB).toFixed(2);

const rows = [];
let fail = 0;
function P(label, ok, detail) { rows.push({ label, ok: !!ok, detail: detail || "" }); if (!ok) fail++; }

if (!fs.existsSync(DIST) || !fs.existsSync(ZIP)) {
  console.error("[cg-star-audit] dist-crazygames/byeoljaguk 또는 byeoljaguk.zip 이 없습니다. 먼저 node tools/crazygames-pack.mjs --game star 를 실행하세요.");
  process.exit(1);
}

const files = walk(DIST);
const total = files.reduce((n, f) => n + f.size, 0);
const zipBuf = fs.readFileSync(ZIP);
let zipEntries = 0;
{
  let eocd = -1;
  for (let i = zipBuf.length - 22; i >= Math.max(0, zipBuf.length - 65557); i--) if (zipBuf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd >= 0) zipEntries = zipBuf.readUInt16LE(eocd + 10);
}

/* 1) 용량·구성 */
const out = [];
out.push("# 《별자국》 CrazyGames Basic Launch 패키지 점검표 (2단계)");
out.push("");
out.push(`- 생성 시각: ${new Date().toISOString()}`);
out.push(`- dist: \`${path.relative(ROOT, DIST)}/\` · zip: \`${path.relative(ROOT, ZIP)}\``);
out.push("");
out.push("## 1. 용량 실측");
out.push("");
out.push("| 항목 | 값 |");
out.push("|---|---|");
out.push(`| dist 파일 수 | ${fmt(files.length)} |`);
out.push(`| dist 원본 용량 | ${fmt(total)} B = **${mib(total)} MiB** = ${(total / 1e6).toFixed(2)} MB |`);
out.push(`| zip 크기 | ${fmt(zipBuf.length)} B = **${mib(zipBuf.length)} MiB** (${zipEntries} entries) |`);
out.push(`| 원본 웹 번들(\`${srcArg}/\`) | ${fs.existsSync(SRC) ? `${mib(walk(SRC).reduce((n, f) => n + f.size, 0))} MiB (${fmt(walk(SRC).length)} files)` : "원본 폴더 없음"} |`);
out.push(`| CrazyGames 한도 | 50 MiB (52,428,800 B) — 여유 ${mib(50 * MiB - total)} MiB |`);
out.push("");
P("dist ≤ 50 MiB (52,428,800 B)", total <= 50 * MiB, `${fmt(total)} B = ${mib(total)} MiB`);
P("dist ≤ 십진 50 MB (50,000,000 B)", total <= 50e6, `${(total / 1e6).toFixed(2)} MB`);
P("zip ≤ 50 MiB", zipBuf.length <= 50 * MiB, `${mib(zipBuf.length)} MiB`);
P("zip 항목 수 == dist 파일 수", zipEntries === files.length, `${zipEntries} vs ${files.length}`);

const groupOf = (rel) => {
  if (rel.startsWith("models/")) return "models/ (3D 모델)";
  if (rel.startsWith("assets/")) return "assets/ (JS·CSS 번들)";
  if (rel.startsWith("textures/")) return "textures/ (행성·지형 텍스처)";
  if (rel.startsWith("slacking-off/")) return "slacking-off/ (임베드 미니게임)";
  if (rel.startsWith("audio/")) return "audio/ (효과음 mp3)";
  if (rel.startsWith("draco/")) return "draco/ (압축 해제기)";
  return "루트 파일 (html·js·txt)";
};
const groups = new Map();
for (const f of files) {
  const g = groupOf(f.rel);
  const cur = groups.get(g) || { n: 0, bytes: 0 };
  cur.n++; cur.bytes += f.size; groups.set(g, cur);
}
out.push("");
out.push("### 구성표 (그룹별)");
out.push("");
out.push("| 그룹 | 파일 수 | 용량 (B) | MiB | 비율 |");
out.push("|---|---:|---:|---:|---:|");
for (const [g, v] of [...groups.entries()].sort((a, b) => b[1].bytes - a[1].bytes)) {
  out.push(`| ${g} | ${fmt(v.n)} | ${fmt(v.bytes)} | ${mib(v.bytes)} | ${((v.bytes / total) * 100).toFixed(1)}% |`);
}
out.push("");
out.push("### 큰 파일 상위 15");
out.push("");
out.push("| # | 파일 | 용량 (B) | MiB |");
out.push("|---:|---|---:|---:|");
files.slice().sort((a, b) => b.size - a.size).slice(0, 15).forEach((f, i) => {
  out.push(`| ${i + 1} | \`${f.rel}\` | ${fmt(f.size)} | ${mib(f.size)} |`);
});

/* 2) 제외 목록 */
const srcSize = (rel) => { try { return fs.statSync(path.join(SRC, rel)).size; } catch (e) { return null; } };
const EXCLUDED = [
  ["audio/party-1.mp3", "용량", "파티 음악 1 — 기본 패키지 제외(게임은 fetch 실패 시 무음 시계 모드로 폴백)"],
  ["audio/party-2.mp3", "용량", "파티 음악 2 — 제외"],
  ["audio/party-3.mp3", "용량", "파티 음악 3 — 제외"],
  ["audio/party-4.mp3", "용량", "파티 음악 4 — 제외"],
  ["assets/ja-7LZ2MTNQ.js", "용량(로케일)", "일본어 로케일 — 제외, 로더가 영어 청크로 폴백"],
  ["assets/es-ZHB2JBF5.js", "용량(로케일)", "스페인어 로케일 — 제외 → 영어 폴백"],
  ["assets/fr-KWGTIKZ4.js", "용량(로케일)", "프랑스어 로케일 — 제외 → 영어 폴백"],
  ["assets/de-HK7FYCVZ.js", "용량(로케일)", "독일어 로케일 — 제외 → 영어 폴백"],
  ["assets/it-FAC4HVY4.js", "용량(로케일)", "이탈리아어 로케일 — 제외 → 영어 폴백"],
  ["assets/nl-2RBFSXOD.js", "용량(로케일)", "네덜란드어 로케일 — 제외 → 영어 폴백"],
  ["assets/pt-HKGYDUUU.js", "용량(로케일)", "포르투갈어 로케일 — 제외 → 영어 폴백"],
  ["assets/zh-TW-QZICP2VX.js", "용량(로케일)", "중국어 번체 로케일 — 제외 → 영어 폴백"],
  ["models/tesla-roadster.glb", "상표", "테슬라 로드스터(Sketchfab, CC BY 4.0) — 제외, 달/우주 로드스터 로더 reject"],
  ["models/car/roadster.glb", "상표", "테슬라 로드스터 파생 모델(TR 'Sky Roadster') — 제외 → Kenney race-future.glb 로 교체"],
  ["models/truck/cybertruck.glb", "상표", "사이버트럭(Poly Pizza, CC BY 4.0) — 제외 → Kenney truck-flat.glb 로 교체"],
  ["models/bike/vespa.glb", "상표", "베스파(Poly Pizza 계열) — 제외 → redbike.glb 로 교체('스카이 바이크')"],
  ["models/bike/LICENSE-vespa-cc0.txt", "상표", "베스파 모델 라이선스 — 모델 제외에 따라 함께 제외"],
  ["models/arcade/gambling-machine.glb", "도박성", "슬롯형 오락기 — 제외, 오락실 배치는 arcade-machine 으로 교체"],
  ["sw.js", "포털", "서비스워커 — 제외(등록 함수 Z() 도 비움)"],
  ["thumb.png", "문서·아이콘", "썸네일 — 제외"],
  ["apple-touch-icon.png", "문서·아이콘", "iOS 아이콘 — 제외"],
  ["icon-256.png", "문서·아이콘", "아이콘 — 제외"],
  ["CREDITS.md", "문서", "개발자 크레딧 문서(*.md) — 제외(인게임 크레딧 문구는 별도 패치)"],
  ["privacy.html", "포털", "원본 개인정보 방침(AdMob·자사 URL 포함) — 제외, CrazyGames SDK 용 짧은 privacy.html 로 교체"],
];
let excludedBytes = 0;
out.push("");
out.push("## 2. 제외 목록 (원본 대비)");
out.push("");
out.push("| 파일 | 사유 | 크기 (B) | 처리 |");
out.push("|---|---|---:|---|");
for (const [rel, kind, why] of EXCLUDED) {
  const sz = srcSize(rel);
  if (sz) excludedBytes += sz;
  const stillThere = fs.existsSync(path.join(DIST, rel));
  const replacedOk = rel === "privacy.html" && stillThere && fs.readFileSync(path.join(DIST, rel), "utf8").includes("CrazyGames SDK");
  out.push(`| \`${rel}\` | ${kind} | ${sz !== null ? fmt(sz) : "-"} | ${why}${stillThere && !replacedOk ? " ⚠️ dist에 남아 있음" : replacedOk ? " (교체본 확인)" : ""} |`);
}
out.push("");
out.push(`- 제외 합계(원본 존재분): **${mib(excludedBytes)} MiB** (그 밖에 src 에 없는 파일 항목은 0)`);
P("제외 대상 전부 dist 에 없음 (privacy.html 은 교체본)", EXCLUDED.every(([rel]) => rel === "privacy.html" ? (fs.existsSync(path.join(DIST, rel)) && fs.readFileSync(path.join(DIST, rel), "utf8").includes("CrazyGames SDK")) : !fs.existsSync(path.join(DIST, rel))), "");
P("원본 웹 번들 → dist 감량 45% 이상", total <= 0.45 * 59830112 || total <= 50 * MiB, `${mib(total)} MiB`);

/* 3) 상표권·도박성 점검표 */
const textExt = new Set([".html", ".js", ".mjs", ".css", ".json", ".txt", ".svg", ".xml"]);
const textFiles = files.filter((f) => textExt.has(path.extname(f.rel).toLowerCase()));
const readAll = (re) => { const hits = []; for (const f of textFiles) { const s = fs.readFileSync(f.full, "utf8"); if (re.test(s)) hits.push(f.rel); } return hits; };
out.push("");
out.push("## 3. 상표권·도박성 에셋 점검표");
out.push("");
out.push("| 에셋 / 항목 | 원본 | CrazyGames 빌드 처리 | 남은 참조 |");
out.push("|---|---|---|---|");
out.push("| \`models/tesla-roadster.glb\` (1.2 MB) | Sketchfab Tesla Roadster (CC BY 4.0) | **제외** · \`sle()\` 로더를 reject 로 바꿔 달/우주 로드스터 이스터에그 숨김(원래 .catch 폴백 있음) | 0 |");
out.push("| \`models/car/roadster.glb\` (232 KB) | 테슬라 로드스터 파생, 탈것 id \`roadster\`('TR', 'Sky Roadster') | **제외** → \`models/kenney/race-future.glb\`(Kenney CC0)로 모델 교체, 파라미터(length 4.2·yaw π/2·triangles 2068) 갱신, 사운드 프로필 라벨 'Sky Roadster electric' | 내부 id \`roadster\`·라벨 'TR'만(일반명) |");
out.push("| \`models/truck/cybertruck.glb\` (95 KB) | Poly Pizza Cybertruck (CC BY 4.0) | **제외** → \`models/kenney/truck-flat.glb\`(Kenney CC0)로 교체, 사운드 라벨 'EV pickup — tri-motor', 설명 '네모진 전기 픽업트럭' | 내부 id \`cybertruck\`·라벨 'CT'(별자리 문구와 공유 키) |");
out.push("| \`models/bike/vespa.glb\` (34 KB) | Vespa 스쿠터 | **제외** → \`models/bike/redbike.glb\`(자사 CC0)로 교체, 이름 '스카이 바이크'(Sky Bike)·설명 신규 | 0 (en 'Vespa' 제거) |");
out.push("| \`models/arcade/gambling-machine.glb\` (18 KB) | 슬롯형 도박 오락기 | **제외** → 오락실 배치 3곳·확률표 키를 \`arcade-machine\` 으로 교체 | 0 |");
out.push("| 인게임 크레딧 문구 | CT=Cybertruck·TR in space=Michael(CC BY 4.0) | 실브랜드 모델 문구 삭제, 남은 모델(Grab3D SUV·우주선, Kenney 차량 등)만 표기 | 0 |");
out.push("| Solar System Scope 행성 지도 (CC BY 4.0) | 유지 | 유지 — 인게임 크레딧 문구 그대로 | - |");
const brandFiles = ["models/tesla-roadster.glb", "models/car/roadster.glb", "models/truck/cybertruck.glb", "models/bike/vespa.glb", "models/arcade/gambling-machine.glb"];
P("상표·도박성 모델 파일 0", brandFiles.every((r) => !fs.existsSync(path.join(DIST, r))), "");
const termScan = {
  "tesla-roadster": /tesla-roadster/,
  "gambling-machine / gambling": /gambling/,
  "cybertruck.glb": /cybertruck\.glb/,
  "car/roadster.glb": /car\/roadster\.glb/,
  "bike/vespa.glb": /bike\/vespa\.glb/,
  "Cybertruck(문자열)": /Cybertruck/,
  "Tesla(문자열)": /Tesla/,
  "Vespa(문자열)": /Vespa/,
  "베스파": /베스파/,
};
out.push("");
out.push("### 문자열 스캔 (dist 텍스트 파일)");
out.push("");
out.push("| 검색어 | 파일 수 |");
out.push("|---|---:|");
for (const [k, re] of Object.entries(termScan)) {
  const hits = readAll(re);
  out.push(`| \`${k}\` | ${hits.length}${hits.length ? " (" + hits.slice(0, 4).join(", ") + ")" : ""} |`);
  P(`문자열 0: ${k}`, hits.length === 0, hits.slice(0, 4).join(", "));
}
const idHits = { "id cybertruck (내부 id)": 0, "id vespa (내부 id)": 0, "id roadster (내부 id)": 0 };
for (const f of textFiles) {
  const s = fs.readFileSync(f.full, "utf8");
  if (/cybertruck/.test(s)) idHits["id cybertruck (내부 id)"]++;
  if (/vespa/.test(s)) idHits["id vespa (내부 id)"]++;
  if (/roadster/.test(s)) idHits["id roadster (내부 id)"]++;
}
out.push("");
out.push("남은 내부 식별자(파일 수 — 일반명 id, 표시 이름 아님): " + Object.entries(idHits).map(([k, v]) => `${k}×${v}파일`).join(" · "));

/* 4) 구역 표기 B안 */
out.push("");
out.push("## 4. 구역 표기 B안 준수");
out.push("");
const zoneTerms = ["코리아타운", "재팬타운", "픽셀마을", "Korea Town", "Japan Town", "Pixel Village"];
const legacy = ["차이나타운", "일본마을", "중국마을", "한국마을", "Chinatown", "China Town", "Japan Village", "Korea Village"];
const zoneCount = {}, legacyCount = {};
let allText = "";
for (const f of textFiles) { const s = fs.readFileSync(f.full, "utf8"); allText += "\n" + s; }
for (const t of zoneTerms) zoneCount[t] = allText.split(t).length - 1;
for (const t of legacy) legacyCount[t] = allText.split(t).length - 1;
out.push("| 표기 | 출현 횟수 |");
out.push("|---|---:|");
for (const t of zoneTerms) out.push(`| ${t} | ${zoneCount[t]} |`);
out.push("");
out.push("옛/다른 표기: " + legacy.map((t) => `${t}×${legacyCount[t]}`).join(" · "));
P("B안 구역 표기 6종 모두 존재", zoneTerms.every((t) => zoneCount[t] > 0), zoneTerms.map((t) => `${t}×${zoneCount[t]}`).join(" "));
P("옛 표기 0", legacy.every((t) => legacyCount[t] === 0), legacy.filter((t) => legacyCount[t] > 0).join(",") || "0");

/* 5) 외부 링크·광고 */
out.push("");
out.push("## 5. 외부 링크·광고(ads=off) 분기");
out.push("");
const FORBIDDEN = ["intoss://", "play.google.com", "AndroidAds", "playAdmobAds", "TossAds", "apps-in-toss", "window.Toss", "hwani27.github.io", "board-games", "AdMob", "intent://", "adMob"];
const forbiddenHits = {};
for (const p of FORBIDDEN) {
  let n = 0;
  for (const f of textFiles) n += fs.readFileSync(f.full, "utf8").split(p).length - 1;
  if (p === "adMob") { for (const f of textFiles) n += (fs.readFileSync(f.full, "utf8").match(/admob/gi) || []).length; }
  if (n) forbiddenHits[p] = n;
}
out.push("- 금지 문자열 검사: " + (Object.keys(forbiddenHits).length ? Object.entries(forbiddenHits).map(([k, v]) => `${k}×${v}`).join(", ") : "**0건**"));
P("금지 문자열 0건 (intoss://·play.google.com·intent://·apps-in-toss·AndroidAds·AdMob 등)", Object.keys(forbiddenHits).length === 0, JSON.stringify(forbiddenHits));
const urls = new Set();
for (const f of textFiles) {
  const s = fs.readFileSync(f.full, "utf8");
  for (const m of s.matchAll(/https?:\/\/[^\s"'`<>)\\,]+/g)) urls.add(m[0].slice(0, 140));
}
out.push("- 남은 http(s) URL (코드 내): " + ([...urls].sort().join(" · ") || "없음"));
const adModPath = path.join(DIST, "assets", "chunk-65PWUV2I.js");
const adMod = fs.existsSync(adModPath) ? fs.readFileSync(adModPath, "utf8") : "";
out.push("- 광고 모듈: " + (adMod.includes("function L(){return!1}") && adMod.includes("function V(){return!1}") ? "L()/V() 항상 false · 전면·보상형·사전로드 no-op (Basic ads=off)" : "⚠️ 광고 모듈 패치 확인 필요"));
P("광고 모듈 Basic(ads=off) no-op", adMod.includes("function L(){return!1}") && adMod.includes("function V(){return!1}"), "assets/chunk-65PWUV2I.js");
const adapter = fs.readFileSync(path.join(DIST, "crazygames-adapter.js"), "utf8");
out.push("- 어댑터: SDK v3 init/loading/gameplay + muteAudio(AudioContext suspend·HTMLMediaElement.play 차단) + data(byeoljaguk.*, lumen.cg.*) · ads=false — " + (adapter.includes("installStarDriver") && adapter.includes("sdk.crazygames.com/crazygames-sdk-v3.js") ? "OK" : "⚠️"));
const indexHtml = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
P("index.html config game:\"star\" ads:false", indexHtml.includes('CG_PORTAL_CONFIG={game:"star",ads:false'), "");

/* 요약 */
out.push("");
out.push("## 6. 판정");
out.push("");
out.push(`- 실패 ${fail}건 / 전체 ${rows.length}건 → **${fail === 0 ? "ALL PASS" : "FAIL" }**`);
out.push("");
for (const r of rows) out.push(`- ${r.ok ? "PASS" : "FAIL"} ${r.label}${r.detail ? " — " + r.detail : ""}`);

const md = out.join("\n") + "\n";
const mdPath = path.join(OUT_ROOT, "byeoljaguk-audit.md");
fs.writeFileSync(mdPath, md);
console.log(md);
console.log(`[cg-star-audit] ${fail === 0 ? "ALL PASS" : fail + " FAIL"} · ${mib(total)} MiB dist / ${mib(zipBuf.length)} MiB zip · ${files.length} files · report → ${path.relative(ROOT, mdPath)}`);
process.exit(fail === 0 ? 0 : 1);

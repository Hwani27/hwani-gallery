#!/usr/bin/env node
/* 지금 바로 점프 — 다국어 본체 만들기 (3단계: ja · zh-TW · es · pt 추가)
 *
 * 게임 본체는 js/jump-game.ko.js 한 벌만 고친다.
 *   tools/i18n/en.json     (toss-boardgames 의 games/jump-right-now/i18n/en.json 과 같은 내용)
 *   tools/i18n/ja.json · zh-TW.json · es.json · pt.json
 * 를 넣고 이 도구를 돌리면 js/jump-game.<언어>.js 가 나온다.
 *
 *   words   한국어 문자열(raw, 따옴표까지 원문 그대로) → 번역 문자열(raw)
 *   context 같은 한국어라도 자리에 따라 다르게 옮길 때 (before = 바로 앞 글자들, endsWith)
 *   chunks  어순이 달라 문자열만 바꿔서는 안 되는 대목 (통째로 한 번 바꿈)
 *   same    번역하지 않고 한글 그대로 두는 문자열 (코드 안에서 이미 언어를 가르는 자리·내부 키)
 * 한글이 든 문자열인데 번역이 없으면 멈추고 어디인지 알려 준다.
 *
 *   node baro-baro-jump/tools/i18n/make-lang.mjs            ja·zh-TW·es·pt 만들기
 *   node baro-baro-jump/tools/i18n/make-lang.mjs --check    저장된 파일과 같은지만 확인 (다르면 1)
 *   node baro-baro-jump/tools/i18n/make-lang.mjs en         en 도 같은 도구로 다시 만들기/확인
 *
 * @babel/parser 가 필요하다(toss-boardgames node_modules 또는 NODE_PATH).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const jsDir = path.join(here, '../../js');
const KO = path.join(jsDir, 'jump-game.ko.js');
const LANGS = ['ja', 'zh-TW', 'es', 'pt'];

let parse;
try {
  ({ parse } = createRequire(import.meta.url)('@babel/parser'));
} catch (e) {
  console.error('@babel/parser 를 찾지 못했어요. NODE_PATH 로 node_modules 가 있는 곳을 알려 주세요.');
  process.exit(1);
}

/* 문자열·템플릿 조각만 골라낸다 (주석 안의 한글은 건드리지 않는다) */
export function strings(code) {
  const out = [];
  for (const t of parse(code, { tokens: true, sourceType: 'script', errorRecovery: true, allowReturnOutsideFunction: true }).tokens) {
    if (/Comment/.test(t.type)) continue;
    const raw = code.slice(t.start, t.end);
    if (raw && (raw[0] === '"' || raw[0] === "'" || /template/.test((t.type && t.type.label) || ''))) out.push({ raw, start: t.start, end: t.end });
  }
  return out;
}

export function makeLang(code, dict) {
  for (const [a, b] of dict.chunks || []) {
    if (code.split(a).length !== 2) throw new Error('chunks 의 한국어 대목이 정확히 한 번 나오지 않아요: ' + a.slice(0, 80));
    code = code.replace(a, () => b);
  }
  const words = new Map(Object.entries(dict.words)), ctx = new Map();
  for (const c of dict.context || []) { if (!ctx.has(c.ko)) ctx.set(c.ko, []); ctx.get(c.ko).push(c); }
  const miss = [];
  let out = '', at = 0;
  for (const s of strings(code)) {
    const c = (ctx.get(s.raw) || []).find(x => code.slice(0, s.start).endsWith(x.before));
    let t = c ? (c.text !== undefined ? c.text : c.en) : words.get(s.raw);
    if (t === undefined) { if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(s.raw) && !(dict.same || []).includes(s.raw)) miss.push(s.raw.slice(0, 120)); t = s.raw; }
    out += code.slice(at, s.start) + t; at = s.end;
  }
  if (miss.length) throw new Error('번역이 없는 문자열 ' + miss.length + '개 (i18n/<언어>.json 의 words 에 넣어 주세요):\n  ' + miss.slice(0, 30).join('\n  '));
  return out + code.slice(at);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const want = args.filter(a => !a.startsWith('--'));
  const langs = want.length ? want : LANGS;
  const ko = fs.readFileSync(KO, 'utf8');
  let bad = 0;
  for (const lang of langs) {
    const dictPath = path.join(here, lang + '.json');
    if (!fs.existsSync(dictPath)) { console.error('사전이 없어요: ' + dictPath); bad++; continue; }
    const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
    const src = path.join(jsDir, 'jump-game.' + lang + '.js');
    let made;
    try { made = makeLang(ko, dict); } catch (e) { console.error('[' + lang + '] ' + e.message); bad++; continue; }
    if (check) {
      if (!fs.existsSync(src) || made !== fs.readFileSync(src, 'utf8')) { console.error('[' + lang + '] jump-game.' + lang + '.js 가 한국어판과 달라요. make-lang.mjs 를 돌려 주세요.'); bad++; }
      else console.log('[' + lang + '] 한국어판과 맞아요.');
    } else { fs.writeFileSync(src, made); console.log('만들었어요: js/jump-game.' + lang + '.js (' + made.length + '자)'); }
  }
  process.exit(bad ? 1 : 0);
}

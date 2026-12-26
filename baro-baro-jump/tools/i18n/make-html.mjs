#!/usr/bin/env node
/* 지금 바로 점프 — 다국어 페이지(ja · zh-TW · es · pt) 만들기 (3단계)
 *
 * 쪽의 원본은 index.html (한국어) 하나다. en.html 은 영어판 원본으로 손으로 관리한다.
 * 이 도구는 index.html 을 읽어
 *   - <html lang>, <title>, preload·본체 스크립트(jump-game.<언어>.js), 언어 선택칸(selected), 언어 게이트 C
 *   - 글자(마크업)  : tools/i18n/html.<언어>.json 의 markup (index.html 안의 한국어 원문 → 번역)
 *   - 인라인 스크립트 글자 : tools/i18n/html.<언어>.json 의 strings (문자열 토큰 원문 → 번역)
 *   - 언어별 공용 스크립트 사전 jump-l10n.<언어>.js 불러오기 한 줄
 * 를 바꿔 <언어>.html 로 저장한다. 번역이 없는 한글 문자열은 남기지 않고 멈춘다.
 *
 *   node baro-baro-jump/tools/i18n/make-html.mjs           ja·zh-TW·es·pt 만들기
 *   node baro-baro-jump/tools/i18n/make-html.mjs --check   저장된 파일과 같은지만 확인
 *
 * @babel/parser 가 필요하다 (make-lang.mjs 와 같음).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const gameDir = path.join(here, '../..');
const SRC = path.join(gameDir, 'index.html');
const LANGS = ['ja', 'zh-TW', 'es', 'pt'];
const ALLOW_HANGUL = ['한국어'];            // 언어 선택칸의 고유 이름
const ALLOW_RUNS = new Set(ALLOW_HANGUL);

let parse;
try { ({ parse } = createRequire(import.meta.url)('@babel/parser')); }
catch (e) { console.error('@babel/parser 를 찾지 못했어요. NODE_PATH 로 node_modules 가 있는 곳을 알려 주세요.'); process.exit(1); }

const scriptRe = /(<script\b([^>]*)>)([\s\S]*?)(<\/script>)/g;

function build(tpl, dict, lang) {
  const ver = (tpl.match(/<meta name="ba-version" content="v([\d.]+)">/) || [])[1];
  if (!ver) throw new Error('ba-version 을 찾지 못했어요');
  let s = tpl;
  const must = (a, b, what) => {
    if (!s.includes(a)) throw new Error('바꿀 자리를 찾지 못했어요: ' + what);
    s = s.split(a).join(b);
  };
  must('<html lang="ko">', '<html lang="' + lang + '">', 'html lang');
  must('jump-game.ko.js', 'jump-game.' + lang + '.js', 'jump-game.ko.js');
  must("var K='ba_lang',C='ko'", "var K='ba_lang',C='" + lang + "'", '게이트 C');
  must('<option value="ko" selected>', '<option value="ko">', 'oa selected');
  must('<option value="' + lang + '">', '<option value="' + lang + '" selected>', 'lang selected');
  must('<script src="./js/jump-boost1512.js?v=' + ver + '"></script>',
       '<script src="./js/jump-l10n.' + lang + '.js?v=' + ver + '"></script>\n<script src="./js/jump-boost1512.js?v=' + ver + '"></script>', 'l10n pack');

  // 1) 인라인 스크립트 글자 바꾸기
  s = s.replace(scriptRe, (all, open, attrs, body, close) => {
    if (/\bsrc=/.test(attrs) || !body.trim()) return all;
    const toks = [];
    try {
      const ast = parse(body, { tokens: true, sourceType: 'script', errorRecovery: true, allowReturnOutsideFunction: true });
      for (const t of ast.tokens) {
        if (/Comment/.test(t.type)) continue;
        const raw = body.slice(t.start, t.end);
        if (raw && (raw[0] === '"' || raw[0] === "'" || /template/.test((t.type && t.type.label) || ''))) toks.push({ start: t.start, end: t.end, raw });
      }
    } catch (e) { throw new Error('인라인 스크립트를 읽지 못했어요: ' + e.message); }
    const miss = [];
    let out = '', at = 0;
    for (const tk of toks) {
      let v = dict.strings[tk.raw];
      if (v === undefined) { if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(tk.raw)) miss.push(tk.raw.slice(0, 90)); v = tk.raw; }
      out += body.slice(at, tk.start) + v; at = tk.end;
    }
    out += body.slice(at);
    if (miss.length) throw new Error('[' + lang + '] 번역 없는 스크립트 문자열 ' + miss.length + '개: ' + miss.slice(0, 12).join(' | '));
    return open + out + close;
  });

  // 2) 마크업(스크립트 밖) 한국어 원문 → 번역
  const parts = s.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->)/);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.startsWith('<script') || p.startsWith('<style') || p.startsWith('<!--')) continue;
    for (const [ko, t] of Object.entries(dict.markup)) {
      if (p.includes(ko)) parts[i] = parts[i].split(ko).join(t);
    }
    // 남은 한글 확인 (언어 선택칸의 고유 이름만 허용)
    const runs = parts[i].match(/[가-힣]+/g) || [];
    const bad = runs.filter(r => !ALLOW_RUNS.has(r));
    if (bad.length) throw new Error('[' + lang + '] 마크업에 번역 없는 한글이 남았어요: ' + bad.slice(0, 12).join(', '));
  }
  return parts.join('');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const want = args.filter(a => !a.startsWith('--'));
  const langs = want.length ? want : LANGS;
  const tpl = fs.readFileSync(SRC, 'utf8');
  let bad = 0;
  for (const lang of langs) {
    const dictPath = path.join(here, 'html.' + lang + '.json');
    if (!fs.existsSync(dictPath)) { console.error('사전이 없어요: ' + dictPath); bad++; continue; }
    const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
    let made;
    try { made = build(tpl, dict, lang); } catch (e) { console.error(e.message); bad++; continue; }
    const dst = path.join(gameDir, lang + '.html');
    if (check) {
      if (!fs.existsSync(dst) || made !== fs.readFileSync(dst, 'utf8')) { console.error('[' + lang + '] ' + lang + '.html 이 index.html 과 달라요. make-html.mjs 를 돌려 주세요.'); bad++; }
      else console.log('[' + lang + '] index.html 과 맞아요.');
    } else { fs.writeFileSync(dst, made); console.log('만들었어요: ' + lang + '.html (' + made.length + '자)'); }
  }
  process.exit(bad ? 1 : 0);
}

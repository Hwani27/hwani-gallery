#!/usr/bin/env node
/* 지금 바로 점프 — 공용 스크립트 언어 사전 js/jump-l10n.<언어>.js 만들기 (3단계)
 *
 * tools/i18n/l10n.json (언어별 stageFx · jp3 · legal · starcoin · boost · glguard · pad 글자)을 읽어
 * 각 언어 페이지에서만 불러오는 window.JPL10N 사전 파일을 만든다. ko/en 페이지는 이 팩을 쓰지 않는다.
 *
 *   node baro-baro-jump/tools/i18n/make-l10n.mjs           ja·zh-TW·es·pt 만들기
 *   node baro-baro-jump/tools/i18n/make-l10n.mjs --check   저장된 파일과 같은지만 확인
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const gameDir = path.join(here, '../..');
const SRC = path.join(here, 'l10n.json');
const LANGS = ['ja', 'zh-TW', 'es', 'pt'];
const ver = ((fs.readFileSync(path.join(gameDir, 'index.html'), 'utf8').match(/<meta name="ba-version" content="v([\d.]+)">/) || [])[1]) || '?';

function js(v, ind = 1) {
  const pad = '  '.repeat(ind);
  if (typeof v === 'string' && v.startsWith('function')) return v;       /* 함수는 코드 그대로 */
  if (v && typeof v === 'object') {
    return '{\n' + Object.keys(v).map(k => pad + '  ' + JSON.stringify(k) + ': ' + js(v[k], ind + 1)).join(',\n') + '\n' + pad + '}';
  }
  return JSON.stringify(v);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const want = args.filter(a => !a.startsWith('--'));
  const langs = want.length ? want : LANGS;
  const all = JSON.parse(fs.readFileSync(SRC, 'utf8'));
  /* 게임패드 안내 문구는 pad-kit 이 cfg.hint[언어] 로 고른다: 6개 언어를 모두 넣는다 */
  const HINT = { ko: 'A 점프 · X 달리기 · Start 일시정지', en: 'A jump · X run · Start pause' };
  for (const l of Object.keys(all)) HINT[l] = all[l].pad.hint;
  let bad = 0;
  for (const lang of langs) {
    const v = all[lang];
    if (!v) { console.error('사전에 없는 언어: ' + lang); bad++; continue; }
    const pad = Object.assign({}, v.pad, { code: lang, hint: HINT });
    const obj = { stageFx: v.stageFx, jp3: v.jp3, legal: v.legal, starcoin: v.starcoin, boost: v.boost, glguard: v.glguard, pad, playGames: v.playGames };
    const body = '/* 지금 바로 점프 — ' + lang + ' 공용 스크립트 사전 (v' + ver + ' · tools/i18n/make-l10n.mjs 로 생성).\n * 이 페이지에서만 불러옵니다. ko·en 페이지는 이 파일을 쓰지 않습니다. */\nwindow.JPL10N = ' + js(obj, 0) + ';\n';
    const dst = path.join(gameDir, 'js', 'jump-l10n.' + lang + '.js');
    if (check) {
      if (!fs.existsSync(dst) || fs.readFileSync(dst, 'utf8') !== body) { console.error('[' + lang + '] jump-l10n.' + lang + '.js 가 l10n.json 과 달라요.'); bad++; }
      else console.log('[' + lang + '] l10n.json 과 맞아요.');
    } else { fs.writeFileSync(dst, body); console.log('만들었어요: js/jump-l10n.' + lang + '.js (' + body.length + '자)'); }
  }
  process.exit(bad ? 1 : 0);
}

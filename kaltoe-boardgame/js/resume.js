/* ===== 대국 저장 · 이어하기 (게임별 분리 저장) =====
   미니앱·웹앱은 자주 나갔다 들어오므로, 진행 중인 대국을 수순(moves)만 남겨 저장한다.
   - 저장 키는 게임마다 따로다 (resume_game_omok / _janggi / _baduk / _chess).
     오목 대국을 둔 채 장기를 시작해도 오목 이어하기가 덮이지 않고, 한 게임이
     끝나도(meta.js onGameEnd → Resume.clear) 그 게임의 저장본만 지워진다.
   - 예전 공용 키(resume_game)는 처음 읽을 때 해당 게임 키로 옮기고 지운다.
   - 착수할 때마다(game 모듈이 Resume.touch() 호출) + 앱이 가려질 때(visibilitychange/pagehide) 저장.
     단, 이 세션에서 아직 한 수도 두지 않았다면(모드 화면만 열어 본 경우) 저장본을 건드리지 않는다.
   - 홈 화면(가장 최근 대국 + 게임 카드 배지)과 게임의 모드 화면에 "이어서 두기" 카드
   복원은 그 게임의 기존 재생 경로(startMail 방식)를 그대로 써서 수순을 다시 둔다 —
   보드 상태를 따로 직렬화하지 않으므로 무르기·기보·복기가 저장 전과 똑같이 동작한다. */
const Resume = (function () {
  const LEGACY_KEY = 'resume_game';                 // 예전 공용 키 — 게임별 키로 옮긴 뒤 지운다
  const keyFor = g => 'resume_game_' + g;
  const MAX_AGE = 7 * 864e5;                 // 일주일 지난 대국은 이어두지 않는다
  const NAMES = { omok: '오목', othello: '오셀로', janggi: '장기', baduk: '바둑', chess: '체스' };
  const MODES = { cpu: 'CPU', arcade: '스테이지', pvp: '2인', training: '트레이닝', puzzle: '문제' };
  let saved = null, resuming = false;
  let sessionActive = false;                        // 이 세션에서 실제로 둔 대국이 있는가
  let queue = Promise.resolve();                    // 저장/삭제가 겹쳐 옛 상태가 새 상태를 덮지 않게 직렬화
  const enqueue = fn => { queue = queue.then(fn, fn); return queue; };

  function api() {
    try {
      switch (window.GAME_ID) {
        case 'omok': return typeof Omok !== 'undefined' ? Omok : null;
        case 'janggi': return typeof Janggi !== 'undefined' ? Janggi : null;
        case 'baduk': return typeof Baduk !== 'undefined' ? Baduk : null;
        case 'othello': return typeof Othello !== 'undefined' ? Othello : null;
        case 'chess': return typeof ChessApp !== 'undefined' ? ChessApp : null;
      }
    } catch (e) {}
    return null;
  }

  const fresh = s => !!s && s.v === 1 && !!s.at && (Date.now() - s.at) < MAX_AGE && Array.isArray(s.moves);

  // 예전 공용 키에 남은 대국을 그 게임의 키로 옮긴다. 다른 게임의 대국이어도 버리지 않는다.
  async function migrateLegacy() {
    let legacy = null;
    try { legacy = await Store.get(LEGACY_KEY); } catch (e) { return; }
    if (!legacy) return;
    try {
      if (fresh(legacy) && NAMES[legacy.g]) {
        const cur = await Store.get(keyFor(legacy.g));
        if (!fresh(cur) || (legacy.at || 0) > (cur.at || 0)) await Store.set(keyFor(legacy.g), legacy);
      }
      await Store.set(LEGACY_KEY, null);
    } catch (e) {}
  }

  async function loadGame(g) {
    if (!NAMES[g]) return null;
    try {
      const s = await Store.get(keyFor(g));
      if (fresh(s) && s.g === g) return s;
      if (s) await Store.set(keyFor(g), null);        // 만료·손상된 저장본은 그 게임 것만 정리
    } catch (e) {}
    return null;
  }

  // load(): 지금 게임의 저장본. load('omok')처럼 게임을 지정할 수도 있다.
  async function load(g) {
    const game = NAMES[g] ? g : window.GAME_ID;
    await migrateLegacy();
    return loadGame(game);
  }

  // 홈 화면용: 네 게임의 저장본을 한 번에 (없는 게임은 null)
  async function loadAll() {
    await migrateLegacy();
    const out = {};
    for (const g of Object.keys(NAMES)) out[g] = await loadGame(g);
    return out;
  }

  // clear(): 지금 게임만. clear('omok')처럼 지정하면 그 게임만 지운다.
  function clear(g) {
    const game = NAMES[g] ? g : window.GAME_ID;
    if (!NAMES[game]) return Promise.resolve();
    if (game === window.GAME_ID) { saved = null; sessionActive = false; }
    return enqueue(async () => { try { await Store.set(keyFor(game), null); } catch (e) {} });
  }

  function touch() {
    if (resuming) return Promise.resolve();           // 복원 재생 중에는 저장본을 지우지 않는다
    const A = api(); if (!A || !A.resumeState || !A.resume) return Promise.resolve();
    let s = null;
    try { s = A.resumeState(); } catch (e) { s = null; }
    if (!s || !s.moves || !s.moves.length) {
      // 모드 화면만 열어 본 상태(아직 안 둔 세션)에서는 이어둔 대국을 지우지 않는다.
      // 실제로 두던 대국이 비워진 경우(무르기로 처음까지·다시 시작)에만 이 게임 것을 정리한다.
      if (sessionActive) return clear();
      return Promise.resolve();
    }
    if (s.g && s.g !== window.GAME_ID) return Promise.resolve();   // 다른 게임 상태는 이 게임 키에 쓰지 않는다
    s.g = window.GAME_ID;
    s.v = 1; s.at = Date.now();
    sessionActive = true;
    saved = s;
    const snapshot = s;
    return enqueue(async () => { try { await Store.set(keyFor(snapshot.g), snapshot); } catch (e) {} });
  }

  function describe(s) {
    if (!s) return { title: '이어서 두기', sub: '' };
    const mode = (x => x.mode === 'arcade' ? '승진 도전 ' + (x.stage || 1) + '단계' : x.mode === 'pvp' ? '같이 두기' : x.mode === 'cpu' ? (x.level > 10 ? 'CPU ' + (x.level - 10) + '단계' : 'CPU ' + ({ 1: '쉬움', 2: '보통', 3: '어려움' }[x.level] || '')).trim() : x.mode === 'training' ? '트레이닝' : '')(s) || MODES[s.mode] || '';
    const plies = (s.moves || []).length;
    return { title: '이어서 두기 · ' + (NAMES[s.g] || ''), sub: [mode, plies + '수 진행'].filter(Boolean).join(' · ') };
  }

  async function doResume() {
    const s = saved || (await load());
    if (!s || s.g !== window.GAME_ID) { Meta.toast('이어둔 대국이 없어요'); return false; }
    const A = api(); if (!A || !A.resume) return false;
    let ok = false;
    resuming = true;
    try { ok = !!A.resume(s); } catch (e) { console.error('[resume]', e); ok = false; }
    finally { resuming = false; }
    if (ok) { sessionActive = true; try { Meta.renderHub(); } catch (e) {} }
    else Meta.toast('이어둔 대국을 불러오지 못했어요');
    return ok;
  }

  function cardHTML() {
    if (!saved || saved.g !== window.GAME_ID) return '';
    const d = describe(saved);
    return `<button type="button" class="tg-resumebar" data-act="resume"><span>▶</span><b>${d.title}</b><small>${d.sub}</small></button>`;
  }

  function boot() {
    // 앱이 가려지거나 페이지를 떠날 때 마지막 상태를 남긴다
    document.addEventListener('visibilitychange', function () { if (document.hidden) touch(); });
    window.addEventListener('pagehide', function () { touch(); });

    const ready = (window.Monetize && Monetize.ready) ? Monetize.ready : Promise.resolve();
    ready.then(async function () {
      saved = await load();                           // 지금 게임의 저장본만 (다른 게임 것은 그대로 남는다)
      try {
        if (window.Meta && Meta.addHubPart) Meta.addHubPart({ act: 'resume', top: true, html: cardHTML, click: doResume });
        if (window.Meta && Meta.renderHub) Meta.renderHub();
      } catch (e) {}
      if (saved && /[?&]resume=1/.test(location.search)) { try { await doResume(); } catch (e) {} }
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  return { touch, load, loadAll, clear, doResume, describe, keyFor, get saved() { return saved; }, get busy() { return resuming; } };
})();
window.Resume = Resume;

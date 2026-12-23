/* ===== Phase 4 코치 — 한 수 무르기 한도 · 초보자 추천 수 힌트 · 첫 판 잼인턴 튜토리얼 =====
   1) 한 수 무르기: 판당 기본 1회. 다 쓰면 보상형 광고(Monetize.reward)로 이 판에서 한 번 더(추가 1회).
      문제 풀이·친구 대국·트레이닝, 휴게실 빠른 한 판(자체 사원 찬스)은 기존 방식을 그대로 둔다.
   2) AI 추천 수 힌트: 게임이 이미 판 위에 추천 수를 표시하므로(초록 링·화살표·카드),
      그 위에 잼인턴의 '초보자 추천 수' 말풍선을 띄워 어디를 보면 되는지·왜 그런지 한 줄로 알려 준다.
   3) 첫 판 튜토리얼: 처음 대국을 시작한 사람에게 잼인턴이 첫 수 자리를 판 위에 직접 초록빛으로 찍어 주고
      말풍선으로 안내한다. [건너뛰기] · [다시 보지 않기](저장). 처음 두면 자동 완료. */
(function () {
  'use strict';
  if (window.Coach) return;
  var ID = window.GAME_ID || '';
  function mod() {
    try {
      switch (ID) {
        case 'omok': return typeof Omok !== 'undefined' ? Omok : null;
        case 'othello': return typeof Othello !== 'undefined' ? Othello : null;
        case 'janggi': return typeof Janggi !== 'undefined' ? Janggi : null;
        case 'baduk': return typeof Baduk !== 'undefined' ? Baduk : null;
        case 'chess': return typeof ChessApp !== 'undefined' ? ChessApp : null;
        case 'uno': return typeof Uno !== 'undefined' ? Uno : null;
      }
    } catch (e) {}
    return null;
  }

  /* ---------------- 첫 수 튜토리얼 설정 ---------------- */
  // move = 각 게임의 markHint() 가 받는 첫 수 (오목·오셀로·바둑 r*N+c · 장기 from|to<<7 · 체스 from|to<<6)
  var TUT = {
    omok:    { move: 7 * 15 + 7, text: '선배님, 첫 수는 판 한가운데(천원)예요! 초록빛으로 빛나는 자리를 눌러 보세요.' },
    othello: { move: 2 * 8 + 3,  text: '선배님, 첫 수는 초록빛으로 빛나는 자리예요! 그곳에 두면 상대 돌을 하나 뒤집을 수 있어요.' },
    janggi:  { move: (6 * 9 + 4) | ((5 * 9 + 4) << 7), text: '선배님, 첫 수는 졸(卒)을 한 칸 앞으로! 초록 화살표가 가리키는 자리에 두면 돼요.' },
    baduk:   { move: 4 * 9 + 4,  text: '선배님, 첫 수는 판 가운데(천원)! 초록 동그라미 자리를 눌러 보세요.' },
    chess:   { move: (6 * 8 + 4) | ((4 * 8 + 4) << 6), text: '선배님, 첫 수는 은색 폰을 두 칸 앞으로! 초록 화살표가 정답 자리예요.' },
    uno:     { glow: true, text: '선배님, 초록색으로 빛나는 카드부터 내 보세요! 낼 카드가 없으면 카드 뽑기를 눌러요.' }
  }[ID];

  var HINT_TIP = {
    omok: '초록 기둥이 서 있는 자리에 두면 돼요.',
    othello: '초록 기둥 자리에 두면 상대 돌을 뒤집어요.',
    janggi: '초록 화살표가 가리키는 칸으로 옮기면 돼요.',
    baduk: '초록 동그라미 자리에 돌을 놓아 보세요.',
    chess: '초록 화살표대로 말을 옮겨 보세요.',
    uno: '초록색으로 빛나는 카드를 내 보세요.'
  }[ID] || '초록색으로 표시한 곳이 지금 가장 좋은 수예요.';

  var CSS = ''
    + '.coach-card{position:fixed;left:50%;z-index:8460;width:min(92vw,430px);display:flex;gap:10px;align-items:flex-start;padding:11px 12px 11px 10px;border-radius:20px;background:linear-gradient(180deg,rgba(44,35,24,.97),rgba(22,17,12,.98));border:1px solid rgba(240,207,122,.5);color:#f6eedb;font-family:var(--ux-font,Pretendard,system-ui);box-shadow:0 16px 40px rgba(0,0,0,.55),0 0 24px rgba(240,207,122,.14);transform:translateX(-50%) translateY(14px);opacity:0;pointer-events:none;transition:opacity .22s,transform .28s cubic-bezier(.2,1.2,.4,1)}'
    + '.coach-card.show{opacity:1;transform:translateX(-50%) translateY(0);pointer-events:auto}'
    + '#coachTut{bottom:calc(' + (ID === 'uno' ? 176 : 86) + 'px + var(--ux-sb, var(--sab, env(safe-area-inset-bottom,0px))))}'
    + '#coachHint{bottom:calc(92px + var(--ux-sb, var(--sab, env(safe-area-inset-bottom,0px))))}'
    + '.coach-av{width:46px;height:58px;flex:0 0 46px;border-radius:12px;overflow:hidden;background:radial-gradient(circle at 50% 30%,rgba(240,207,122,.28),rgba(0,0,0,.4));display:flex;align-items:center;justify-content:center;font-size:26px}'
    + '.coach-av canvas{width:100%;height:100%;display:block}'
    + '.coach-body{flex:1;min-width:0}'
    + '.coach-k{display:flex;align-items:center;gap:6px;font-size:11px;color:#c8b48a;font-weight:800;margin-bottom:2px}'
    + '.coach-k b{color:#ffe39a;font-size:12px}'
    + '.coach-k span{padding:1px 7px;border-radius:99px;background:rgba(240,207,122,.16);color:#ffe39a;border:1px solid rgba(240,207,122,.3)}'
    + '.coach-tx{margin:0;font-size:13.5px;line-height:1.42;font-weight:700;color:#f6eedb;word-break:keep-all}'
    + '.coach-pick{display:inline-block;margin-bottom:3px;padding:1px 8px;border-radius:8px;background:rgba(47,217,74,.16);color:#b8f5c4;font-weight:900}'
    + '.coach-acts{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}'
    + '.coach-skip{appearance:none;height:32px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,226,170,.3);background:rgba(255,255,255,.05);color:#d5c8ad;font:800 12px/1 var(--ux-font,Pretendard,system-ui);cursor:pointer}'
    + '.coach-never{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#c8b48a;font-weight:700;cursor:pointer;user-select:none}'
    + '.coach-never input{width:15px;height:15px;accent-color:#f0cf7a}'
    + '@keyframes coachGlow{0%,100%{filter:drop-shadow(0 0 2px rgba(47,217,74,.6))}50%{filter:drop-shadow(0 0 10px rgba(47,217,74,1))}}'
    + '#uno.tut-glow #unoHand .uc.ok{outline:3px solid #2fd94a;outline-offset:2px;box-shadow:0 0 18px rgba(47,217,74,.9)!important;animation:coachGlow 1s ease-in-out infinite}';

  function injectCss() { if (document.getElementById('coachCss')) return; var s = document.createElement('style'); s.id = 'coachCss'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function stNow() { var G = mod(); try { return G && G.state ? G.state() : {}; } catch (e) { return {}; } }
  function isQuick() { return document.documentElement.classList.contains('kaltoe-quick'); }
  function toast(t) { try { if (window.Meta && Meta.toast) Meta.toast(t); } catch (e) {} }

  /* ---------------- 1) 한 수 무르기 (판당 1회 + 광고 1회) ---------------- */
  var undoLeft = 1, undoAdUsed = false;
  function resetUndo() { undoLeft = 1; undoAdUsed = false; }
  function doUndo(run, viaAd) {
    var before = stNow().plies | 0;
    var r;
    try { r = run(); } catch (e) { console.warn('[coach] undo', e); return; }
    var after = stNow().plies | 0;
    if (after >= before) { if (!viaAd) undoLeft++; return r; }     // 실제로 물러지지 않았으면 횟수를 돌려준다
    if (viaAd) { undoAdUsed = true; undoLeft = 0; toast('🎬 광고 보상으로 한 번 더 물렀어요'); }
    else {
      undoLeft--;
      if (undoLeft > 0) toast('↩ 무르기 사용 · ' + undoLeft + '회 남음');
      else toast('↩ 무르기 사용 · 이 판의 무료 무르기를 다 썼어요 (광고로 1회 더)');
    }
    try { if (window.SFX && SFX.select) SFX.select(); } catch (e) {}
    return r;
  }
  function offerUndo(run) {
    var hasAd = !!(window.Monetize && Monetize.adsOK && Monetize.adsOK());
    if (window.Meta && Meta.modal) {
      Meta.modal({
        icon: '↩️', kicker: '한 수 무르기', title: '이 판의 무르기를 다 썼어요',
        sub: '이 판에서 무를 수 있는 한 번은 다 썼어요.\n광고를 끝까지 보면 이 판에서 한 번 더 무를 수 있어요.',
        actions: [
          { label: (hasAd ? '🎬 광고 보고 한 번 더 무르기' : '✨ 한 번 더 무르기'), fn: function () {
            var p = (window.Monetize && Monetize.reward) ? Monetize.reward('undo') : true;
            Promise.resolve(p).then(function (ok) {
              if (!ok) { toast('광고를 끝까지 보지 않았거나 지금 볼 수 있는 광고가 없어요'); return; }
              undoLeft = 1;
              doUndo(run, true);
            });
          } },
          { label: '닫기', fn: function () {} }
        ]
      });
    } else toast('이 판에서는 더 무를 수 없어요');
  }
  function wrappedUndo(run) {
    var st = stNow();
    if (st.mode === 'puzzle' || st.mode === 'mail' || st.mode === 'training') return run();
    if (isQuick()) return run();
    if (undoLeft > 0) { if (!(st.plies > 0)) return run(); return doUndo(run, false); }  // 아직 물릴 수가 없으면 횟수를 쓰지 않는다
    if (undoAdUsed) { toast('이 판에서는 더 무를 수 없어요'); return; }
    if (!(st.plies > 0)) return run();
    offerUndo(run);
  }
  function wrapUndo() {
    var G = mod(); if (!G) return;
    if (typeof G.undo === 'function' && !G.undo.__cwo) {
      var o = G.undo;
      var w = function () { return wrappedUndo(function () { return o.apply(G, arguments); }); };
      w.__cwo = 1; G.undo = w;
    }
    var btn = document.getElementById('undoBtn');       // 체스는 버튼 onclick 이 무르기 진입점
    if (btn && !btn.__cwo) {
      var oc = btn.onclick; btn.__cwo = 1;
      btn.onclick = function () { var self = this, args = arguments; return wrappedUndo(function () { return typeof oc === 'function' ? oc.apply(self, args) : undefined; }); };
    }
  }

  /* ---------------- 2) 초보자 추천 수 힌트 말풍선 ---------------- */
  var hintEl = null, hintT = 0;
  function hideHint() { if (hintEl) { hintEl.classList.remove('show'); var e = hintEl; setTimeout(function () { try { if (e && !e.classList.contains('show') && e.parentNode) e.parentNode.removeChild(e); } catch (x) {} }, 260); hintEl = null; } clearTimeout(hintT); }
  function coachAvatar(box) {
    try {
      if (window.Cast3D && Cast3D.draw2d) { var c = document.createElement('canvas'); c.width = 46; c.height = 58; box.appendChild(c); Cast3D.draw2d(c, 2); return; }   // 잼인턴 = 2단계
    } catch (e) {}
    box.textContent = '🧑‍🎓';
  }
  function showHint(pick) {
    injectCss(); hideHint();
    hintEl = el('div', 'coach-card', '');
    hintEl.id = 'coachHint'; hintEl.setAttribute('role', 'status');
    var av = el('div', 'coach-av'); coachAvatar(av);
    var body = el('div', 'coach-body');
    var k = el('div', 'coach-k', '<b>잼인턴</b><span>초보자 추천 수</span>');
    var tx = el('p', 'coach-tx');
    if (pick) { var pk = el('b', 'coach-pick'); pk.textContent = pick; tx.appendChild(pk); tx.appendChild(document.createElement('br')); }
    tx.appendChild(document.createTextNode(HINT_TIP));
    body.appendChild(k); body.appendChild(tx);
    hintEl.appendChild(av); hintEl.appendChild(body);
    document.body.appendChild(hintEl);
    requestAnimationFrame(function () { if (hintEl) hintEl.classList.add('show'); });
    clearTimeout(hintT); hintT = setTimeout(hideHint, 6000);
  }
  function wrapHint() {
    var G = mod(); if (!G || typeof G.hint !== 'function' || G.hint.__cwh) return;
    var o = G.hint;
    var w = function () {
      var args = arguments, self = this, st = stNow();
      var r = o.apply(G, args);
      if (st.mode === 'puzzle' || st.mode === 'mail' || st.over) return r;
      Promise.resolve(r).then(function () {
        if (isQuick()) return;
        var st2 = stNow(); if (st2.over) return;
        var src = ID === 'chess' ? document.getElementById('msg') : document.getElementById(ID + 'Win');
        var line = src && src.style.display !== 'none' ? (src.textContent || '') : '';
        line = line.replace(/\s*·\s*예상 승률.*$/, '').trim();
        if (/읽는 중/.test(line)) line = '';
        if (/문제에서는/.test(line)) return;
        // 한국어는 앞의 💡 를 떼고, 다른 언어는 사전 치환이 되도록 원문 그대로 둔다 ("💡 추천:" 이 번역 키)
        if (!window.I18N || !I18N.lang || I18N.lang === 'ko') line = line.replace(/^💡\s*/, '');
        showHint(line);
      }).catch(function () {});
      return r;
    };
    w.__cwh = 1; G.hint = w;
  }

  /* ---------------- 3) 첫 판 인터랙티브 튜토리얼 ---------------- */
  var tutDone = false, tutEl = null, tutAt = 0, tutTimer = 0, tutTry = 0, tutBase0 = 0, tutCards0 = 0, tutTurn0 = null;
  try { var cached = localStorage.getItem('coach_tut_' + ID); if (cached === '1') tutDone = true; } catch (e) {}
  (function loadTut() {
    try { if (window.Store && Store.get) Store.get('coach_tut_' + ID).then(function (v) { if (v) tutDone = true; }); } catch (e) {}
  })();
  function saveTut() {
    tutDone = true; try { localStorage.setItem('coach_tut_' + ID, '1'); } catch (e) {}
    try { if (window.Store && Store.set) Store.set('coach_tut_' + ID, true); } catch (e) {}
  }
  function clearGlow() { try { var u = document.getElementById('uno'); if (u) u.classList.remove('tut-glow'); } catch (e) {} }
  function hideTut(completed) {
    clearTimeout(tutTimer); tutTimer = 0;
    if (completed) saveTut();
    if (tutEl) { var e = tutEl; tutEl = null; e.classList.remove('show'); setTimeout(function () { try { if (e.parentNode) e.parentNode.removeChild(e); } catch (x) {} }, 260); }
    clearGlow();
  }
  function showTut() {
    if (tutEl || !TUT) return;
    injectCss();
    tutEl = el('div', 'coach-card', '');
    tutEl.id = 'coachTut'; tutEl.setAttribute('role', 'dialog');
    var av = el('div', 'coach-av'); coachAvatar(av);
    var body = el('div', 'coach-body');
    body.appendChild(el('div', 'coach-k', '<b>잼인턴</b><span>첫 수 안내</span>'));
    var tx = el('p', 'coach-tx'); if (ID === 'baduk') {   // 13·19줄: 9줄 기준 자리 번호를 그대로 쓰면 엉뚱한 곳을 가리켰다 — 큰 판의 첫 수는 귀의 화점
      var bz = 9; try { bz = mod().size() || 9; } catch (e) {}
      if (bz > 9) { TUT.move = 3 * bz + (bz - 4); TUT.text = '선배님, 큰 판은 귀퉁이부터예요! 초록 동그라미가 있는 화점에 두어 보세요.'; }
      else { TUT.move = 40; TUT.text = '선배님, 첫 수는 판 가운데(천원)! 초록 동그라미 자리를 눌러 보세요.'; }
    }
    tx.textContent = TUT.text; body.appendChild(tx);
    var acts = el('div', 'coach-acts');
    var skip = el('button', 'coach-skip', '건너뛰기'); skip.type = 'button';
    var lab = el('label', 'coach-never', '<input type="checkbox"><span>다시 보지 않기</span>');
    var cb = lab.querySelector('input');
    cb.addEventListener('change', function () { if (cb.checked) saveTut(); });
    skip.onclick = function () { hideTut(false); try { var G = mod(); if (G && G.markHint && !TUT.glow) G.markHint(-2); } catch (e) {} };
    acts.appendChild(skip); acts.appendChild(lab); body.appendChild(acts);
    tutEl.appendChild(av); tutEl.appendChild(body);
    document.body.appendChild(tutEl);
    requestAnimationFrame(function () { if (tutEl) tutEl.classList.add('show'); });
    // 판 위에 첫 수 자리를 직접 하이라이트
    try {
      var st0 = stNow(); tutBase0 = st0.plies | 0; tutCards0 = st0.cards && st0.cards[0] || 0; tutTurn0 = st0.turn;
      if (TUT.glow) { var u = document.getElementById('uno'); if (u) u.classList.add('tut-glow'); }
      else { var G = mod(); if (G && G.markHint) G.markHint(TUT.move); }
    } catch (e) {}
  }
  function maybeTut() {
    if (tutDone || tutEl || isQuick() || !TUT) return;
    if (ID === 'chess') { var G = mod(); try { if (G && G.isScene && !G.isScene()) { if (tutTry++ < 12) tutTimer = setTimeout(maybeTut, 350); return; } } catch (e) {} }
    var st = stNow();
    if (st.mode !== 'cpu' && st.mode !== 'pvp' && st.mode !== 'arcade') return;
    if (st.over || (st.plies | 0) > 0) return;
    if (ID === 'uno' && !(st.cards && st.cards.length)) return;
    if (ID === 'uno' && st.turn !== 0) return;         // 원카드는 내 차례(=0번 자리)일 때만
    showTut();
  }
  function scheduleTut() {
    clearTimeout(tutTimer); tutTry = 0;
    if (tutDone || isQuick() || !TUT) return;
    tutTimer = setTimeout(maybeTut, 1050);
  }

  /* ---------------- 연결 ---------------- */
  var TICK = setInterval(function () {
    if (tutEl) {
      var st = stNow();
      var doneNow = ID === 'uno' ? (st.over || st.turn !== tutTurn0 || (st.cards && st.cards[0] < tutCards0)) : ((st.plies | 0) > tutBase0 || st.over);
      if (st.mode !== 'cpu' && st.mode !== 'pvp' && st.mode !== 'arcade') hideTut(false);
      else if (doneNow) hideTut(true);      // 첫 수를 두면 완료
    }
    if (hintEl) { var st2 = stNow(); if (st2.over || st2.mode === 'puzzle' || st2.mode === 'mail') hideHint(); }
  }, 220);

  function hook() {
    var G = mod(); if (!G) return;
    injectCss(); wrapUndo(); wrapHint();
    ['start', 'restart', 'startStage', 'resume', 'startLocal'].forEach(function (k) {
      var o = G[k]; if (typeof o !== 'function' || o.__cwr) return;
      var run = function (args) {
        resetUndo(); hideHint(); if (tutEl) hideTut(false);
        var r = o.apply(G, args);
        scheduleTut();
        return r;
      };
      var w;
      if (k === 'restart') {
        // Phase 5: 대국 중에 [다시]를 잘못 눌러도 판이 곧바로 날아가지 않게 확인 창을 띄운다 (끝난 판·문제 풀이·친구 대국은 바로 다시)
        w = function () {
          var args = arguments, st = stNow();
          // 테이블탑 2인 대전의 중앙 바 [↺ 다시] 는 Phase 4부터 확인 없이 바로 새 판(기존 동작 유지)
          var tt = false; try { tt = !!(window.Tabletop && Tabletop.isOn && Tabletop.isOn()); } catch (e) {}
          if (!tt && st && !st.over && (st.plies | 0) > 0 && st.mode !== 'puzzle' && st.mode !== 'mail') {
            if (window.Meta && Meta.modal) {
              Meta.modal({ icon: '🔁', kicker: (window.Meta.NAME || ''), title: '판을 새로 시작할까요?', sub: '지금 두던 판은 사라지고 처음부터 다시 시작해요.',
                actions: [{ label: '계속 두기', fn: function () {} }, { label: '새로 시작', fn: function () { run(args); } }] });
              return;
            }
          }
          return run(args);
        };
      } else {
        w = function () { return run(arguments); };
      }
      w.__cwr = 1; G[k] = w;
    });
    var os = G.openSetup;
    if (typeof os === 'function' && !os.__cwo2) {
      var w2 = function () { hideHint(); if (tutEl) hideTut(false); return os.apply(G, arguments); };
      w2.__cwo2 = 1; G.openSetup = w2;
    }
  }
  hook();
  window.Coach = { undoLeft: function () { return undoLeft; }, undoAdUsed: function () { return !!undoAdUsed; }, hint: showHint, tutDone: function () { return tutDone; } };
})();

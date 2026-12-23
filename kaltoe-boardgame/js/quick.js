/* ===== 칼퇴 보드게임 — ☕ 휴게실 빠른 한판 (자유 대국) + 👔 칼퇴 찬스 =====
   · 홈: 「승진 도전」 옆에 「휴게실 빠른 한판」 카드. 종목(오목·장기·바둑·체스)과
         난이도(신입·대리·부장)를 고르면 시나리오·대사 없이 바로 3D 판으로 들어간다.
   · 대국: 3분 자유 대국. 게임마다 딱 한 번씩 쓰는 직장인 특수 스킬 두 개
         ① 사원 찬스  — "잠깐만요!"  한 수 무르기
         ② 결재 반려  — "부장님 출장 중!"  상대 한 턴 쉬기
         무료 1회를 다 쓰면 보상형 광고를 보고 한 번 더 충전한다 (광고가 없는 웹 빌드는 안내만).
   · 결과: 「칼퇴 성공」 사원증 카드 + 3D 명패 연출 (그림으로 저장/공유)
   판 규칙·AI·three.js 는 그대로 두고, 각 게임이 내어 준 start/undo/quickPass 만 쓴다. */
(function () {
  'use strict';
  if (window.Quick && window.Quick.__v) return;
  var Q = window.Quick = { __v: 1 };

  var GAMES = {
    omok:   { name: '오목', ic: '⚫', sub: '5개 먼저 잇기' },
    janggi: { name: '장기', ic: '將', sub: '궁을 잡아라' },
    baduk:  { name: '바둑', ic: '◍', sub: '9줄 빠른 판' },
    chess:  { name: '체스', ic: '♛', sub: '킹을 체크메이트' },
    othello:{ name: '리버시', ic: '⚪', sub: '뒤집어서 더 많이' }
  };
  var ORDER = ['omok', 'othello', 'janggi', 'baduk', 'chess'];
  var LV = {
    1: { name: '신입', sub: '쉬움', ic: '🌱' },
    2: { name: '대리', sub: '보통', ic: '☕' },
    3: { name: '부장', sub: '어려움', ic: '🔥' }
  };
  var MATCH_SEC = 180;                        // 3분 빠른 대국
  var LS = 'kaltoe_quick_v1';

  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) { return ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(patch) { var d = load(); for (var k in patch) d[k] = patch[k]; try { localStorage.setItem(LS, JSON.stringify(d)); } catch (e) {} return d; }
  function nick() {
    try { var g = window.Meta && Meta.data && Meta.data.growth; return (g && g.nick) || '신입'; } catch (e) { return '신입'; }
  }
  function rankName() {
    try { var g = window.Meta && Meta.data && Meta.data.growth; return (g && g.title) || ''; } catch (e) { return ''; }
  }
  function mod(gid) {
    try {
      switch (gid) {
        case 'omok': return typeof Omok !== 'undefined' ? Omok : null;
        case 'janggi': return typeof Janggi !== 'undefined' ? Janggi : null;
        case 'baduk': return typeof Baduk !== 'undefined' ? Baduk : null;
        case 'chess': return typeof ChessApp !== 'undefined' ? ChessApp : null;
        case 'othello': return typeof Othello !== 'undefined' ? Othello : null;
      }
    } catch (e) {}
    return null;
  }
  function stateOf() { var G = mod(S && S.gid); try { return (G && G.state && G.state()) || {}; } catch (e) { return {}; } }
  function haptic(kind) { var t = window.Toss; try { if (t && t.haptic) t.haptic(kind || 'tickWeak'); } catch (e) {} }
  function sfx(kind) { try { if (typeof SFX !== 'undefined' && SFX && SFX[kind]) SFX[kind](); } catch (e) {} }

  /* ========================================================
     홈 화면 — 「승진 도전」 옆에 「휴게실 빠른 한판」
     ======================================================== */
  var sheetEl = null;
  function homeInit() {
    var grid = document.getElementById('hGrid');
    if (!grid) return;
    var tries = 0;
    (function wait() {
      var promo = document.getElementById('hPromo');
      if (!promo) { if (tries++ < 150) return setTimeout(wait, 100); return; }
      if (promo.parentNode && promo.parentNode.className === 'qkrow') return;
      var row = el('div', 'qkrow');
      promo.parentNode.insertBefore(row, promo);
      row.appendChild(promo);
      var d = load();
      var q = el('button', 'qk-tile');
      q.type = 'button';
      q.id = 'hQuick';
      q.innerHTML = '<span class="qi">☕</span><span class="qt"><small>휴게실</small><b>빠른 한판</b><em>' +
        (d.game && GAMES[d.game] ? GAMES[d.game].name + ' · ' + LV[d.lv || 2].name : '5종 · 3분 자유 대국') + '</em></span>';
      q.onclick = openSheet;
      row.appendChild(q);
    })();
  }

  function openSheet() {
    if (sheetEl) sheetEl.parentNode.removeChild(sheetEl);
    var d = load();
    var g = GAMES[d.game] ? d.game : 'omok';
    var lv = LV[d.lv] ? d.lv : 2;
    sheetEl = el('div', 'qk-sheet');
    sheetEl.innerHTML =
      '<div class="qk-box" role="dialog" aria-label="휴게실 빠른 한판">' +
        '<div class="qk-grab"></div>' +
        '<h3>☕ 휴게실 빠른 한판</h3>' +
        '<p class="qk-note">시나리오도 대사도 없이 · 3분 자유 대국</p>' +
        '<h4>종목</h4>' +
        '<div class="qk-games">' + ORDER.map(function (id) {
          var G = GAMES[id], on = id === g;
          return '<button type="button" data-g="' + id + '"' + (on ? ' class="on"' : '') + '>' +
            '<i>' + ((window.HOME_ICONS && HOME_ICONS[id]) || G.ic) + '</i><b>' + G.name + '</b><small>' + G.sub + '</small></button>';
        }).join('') + '</div>' +
        '<h4>난이도</h4>' +
        '<div class="qk-lv">' + [1, 2, 3].map(function (n) {
          var L = LV[n], on = n === lv;
          return '<button type="button" data-lv="' + n + '"' + (on ? ' class="on"' : '') + '>' +
            '<i>' + L.ic + '</i><b>' + L.name + '</b><small>' + L.sub + '</small></button>';
        }).join('') + '</div>' +
        '<button type="button" class="qk-go" id="qkGo">🏃 ' + GAMES[g].name + ' · ' + LV[lv].name + '로 한 판</button>' +
        '<button type="button" class="qk-close" id="qkClose">닫기</button>' +
      '</div>';
    document.body.appendChild(sheetEl);
    requestAnimationFrame(function () { sheetEl.classList.add('show'); });

    function pick() {
      var A = $('.qk-go', sheetEl);
      A.textContent = '🏃 ' + GAMES[g].name + ' · ' + LV[lv].name + '로 한 판';
    }
    sheetEl.querySelectorAll('[data-g]').forEach(function (b) {
      b.onclick = function () {
        if (!sheetEl) return;   // 닫히는 동안 눌린 단추
        g = b.dataset.g; save({ game: g });
        sheetEl.querySelectorAll('[data-g]').forEach(function (x) { x.classList.toggle('on', x === b); });
        pick(); haptic();
      };
    });
    sheetEl.querySelectorAll('[data-lv]').forEach(function (b) {
      b.onclick = function () {
        if (!sheetEl) return;   // 닫히는 동안 눌린 단추
        lv = +b.dataset.lv; save({ lv: lv });
        sheetEl.querySelectorAll('[data-lv]').forEach(function (x) { x.classList.toggle('on', x === b); });
        pick(); haptic();
      };
    });
    $('#qkGo', sheetEl).onclick = function () {
      save({ game: g, lv: lv });
      try { var t = window.Toss; if (t && t.log) t.log('quick_start', { game: g, level: lv }); } catch (e) {}
      location.href = './' + g + '/index.html?quick=' + lv;
    };
    $('#qkClose', sheetEl).onclick = closeSheet;
    sheetEl.onclick = function (e) { if (e.target === sheetEl) closeSheet(); };
  }
  function closeSheet() {
    if (!sheetEl) return;
    var s = sheetEl; sheetEl = null;
    s.classList.remove('show');
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 260);
  }

  /* ========================================================
     대국 — 3분 빠른 한판 + 칼퇴 찬스
     ======================================================== */
  var S = null;                     // 이번 판 상태
  var hudEl = null;

  function levelParam() {
    if (window.KALTOE_QUICK_LV) return Math.max(1, Math.min(3, +window.KALTOE_QUICK_LV || 0)) || 0;
    var m = /[?&]quick=(\d)/.exec(location.search || '');
    if (!m) return 0;
    return Math.max(1, Math.min(3, +m[1]));
  }

  function gameInit() {
    var gid = window.GAME_ID || '';
    var lv = levelParam();
    if (!lv || !GAMES[gid]) return;
    document.documentElement.classList.add('kaltoe-quick');
    S = { gid: gid, lv: lv, left: MATCH_SEC, t0: 0, timer: null, over: false, bound: false,
      used: { undo: false, pass: false },      // 무료 1회를 이미 썼는가
      extra: { undo: 0, pass: 0 },             // 광고로 충전한 횟수
      uses: { undo: 0, pass: 0 },              // 이번 판에 실제로 쓴 횟수
      pausedAt: 0 };                           // 광고·충전 중 시계 멈춤 시각
    hookStarts();
    var tries = 0;
    (function wait() {
      var G = mod(gid);
      var ready = document.documentElement.classList.contains('app-ready');
      if (!G || typeof G.start !== 'function' || !ready) {
        if (tries++ < 200) return setTimeout(wait, 80);
        return;
      }
      setTimeout(startMatch, 260);          // 첫 화면·이야기 장면이 뜰 틈도 주지 않고 바로 판으로
    })();
  }

  // 판을 새로 시작하면(스타트·다시) 3분 시계와 찬스도 같이 새로 준다
  function resetClock() {
    if (!S) return;
    S.left = MATCH_SEC; S.t0 = Date.now(); S.over = false; S.pausedAt = 0;
    S.used = { undo: false, pass: false }; S.extra = { undo: 0, pass: 0 }; S.uses = { undo: 0, pass: 0 };
    startTimer(); refreshChance();
  }
  function hookStarts() {
    var G = mod(S.gid);
    if (!G || G.__qkStart) return;
    ['start', 'restart'].forEach(function (k) {
      var o = G[k];
      if (typeof o !== 'function') return;
      G[k] = function (m) {
        var r = o.apply(G, arguments);
        // 빠른 한판이 끝난 뒤(메뉴로 나간 뒤) 시작한 레이팅전·승진 도전에는 3분 시계를 붙이지 않는다
        if (S && S.active && (k === 'restart' || m === 'cpu')) resetClock();
        return r;
      };
    });
    G.__qkStart = true;
  }

  function startMatch() {
    if (!S) return;
    var G = mod(S.gid);
    hookStarts();
    closeResult();
    try { window.UIX && UIX.closeResult && UIX.closeResult(true); } catch (e) {}
    if (S.timer) { clearInterval(S.timer); S.timer = null; }
    try { G.start('cpu', S.lv); } catch (e) { console.warn('[quick] start', e); }
    S.left = MATCH_SEC; S.t0 = Date.now(); S.over = false; S.pausedAt = 0; S.active = true;
    S.used = { undo: false, pass: false }; S.extra = { undo: 0, pass: 0 }; S.uses = { undo: 0, pass: 0 };
    document.documentElement.classList.add('kaltoe-quick');
    buildHud();
    bindEnd();
    startTimer();
    refreshChance();    try { var t = window.Toss; if (t && t.log) t.log('quick_match_start', { game: S.gid, level: S.lv }); } catch (e) {}
  }

  function bindEnd() {
    if (!S || S.bound) return;
    S.bound = true;
    try {
      if (window.Meta && Meta.onEnd) Meta.onEnd(function (info) {
        if (!S || S.over || !S.active) return;
        if (info.mode !== 'cpu') return;
        S.over = true; stopTimer();
        setTimeout(function () { showResult(info.result || 'lose'); }, 800);   // UIX 결과 카드 위로 한 겹 더
      });
    } catch (e) { console.warn('[quick] end hook', e); }
  }

  function startTimer() {
    stopTimer();
    paintClock();
    S.setupSeen = 0;
    S.timer = setInterval(function () {
      if (!S) return;
      // 모드 화면(메뉴)으로 나가면 빠른 한판을 끝낸다 — 메뉴 위에서 시계가 흘러 '3분 만료'가 뜨지 않게
      if (S.active && !resEl && setupVisible() && Date.now() - S.t0 > 1500) { if (++S.setupSeen >= 2) { leaveQuick(); return; } }
      else S.setupSeen = 0;
      if (S.over || S.pausedAt) return;                      // 광고·충전 창이 열려 있는 동안은 시계를 멈춘다
      S.left = Math.max(0, MATCH_SEC - Math.round((Date.now() - S.t0) / 1000));
      paintClock();
      if (S.left <= 0) { S.over = true; stopTimer(); showResult('timeup'); }
    }, 500);
  }
  // 빠른 한판 모드에서 나가기: 시계·HUD를 걷고, 이후 대국은 일반 대국으로 둔다
  function leaveQuick() {
    if (!S) return;
    stopTimer();
    S.active = false; S.over = true;
    closeResult();
    if (hudEl && hudEl.parentNode) hudEl.parentNode.removeChild(hudEl);
    hudEl = null;
    document.documentElement.classList.remove('kaltoe-quick');
    document.body.classList.remove('qk-setup');
  }
  function stopTimer() { if (S && S.timer) { clearInterval(S.timer); S.timer = null; } }
  // 시계 멈춤/재개 — 보상형 광고는 30~60초라 그 사이 3분이 흘러가면 안 된다
  function pauseClock() { if (S && !S.pausedAt) S.pausedAt = Date.now(); }
  function resumeClock() { if (S && S.pausedAt) { S.t0 += Date.now() - S.pausedAt; S.pausedAt = 0; paintClock(); } }
  function paintClock() {
    var c = $('#qkClock', hudEl);
    if (!c) return;
    var m = Math.floor(S.left / 60), s = S.left % 60;
    c.querySelector('b').textContent = m + ':' + (s < 10 ? '0' : '') + s;
    c.classList.toggle('low', S.left <= 30);
    // 모드/설정 창이 열리면 찬스·시계는 잠시 숨긴다
    document.body.classList.toggle('qk-setup', setupVisible());
  }
  function setupVisible() {
    try {
      var id = S ? S.gid : (window.GAME_ID || '');
      var e = document.getElementById(id === 'chess' ? 'setup' : id + 'Setup');
      if (!e || e.classList.contains('hidden')) return false;
      var cs = getComputedStyle(e);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && e.offsetParent !== null;
    } catch (err) { return false; }
  }

  function buildHud() {
    if (hudEl) hudEl.parentNode.removeChild(hudEl);
    hudEl = el('div', 'qk-hud');
    hudEl.innerHTML =
      '<div class="qk-clock" id="qkClock"><span>⏳</span><b>3:00</b></div>' +
      '<div class="qk-chance" id="qkChance">' +
        '<div class="qk-panel" id="qkPanel" hidden>' +
          '<p class="qk-ph">오늘의 칼퇴 찬스 <small>한 판 무료 1회 · 광고로 충전</small></p>' +
          '<button type="button" class="qk-skill" data-k="undo">' +
            '<i>🙇</i><span><b>① 사원 찬스</b><small>"잠깐만요!" · 한 수 무르기</small></span><em>1회</em></button>' +
          '<button type="button" class="qk-skill" data-k="pass">' +
            '<i>📄</i><span><b>② 결재 반려</b><small>"부장님 출장 중!" · 상대 한 턴 쉬기</small></span><em>1회</em></button>' +
        '</div>' +
        '<button type="button" class="qk-cbtn" id="qkChBtn"><span>👔</span><b>칼퇴 찬스</b><em>2</em></button>' +
      '</div>';
    document.body.appendChild(hudEl);
    var panel = $('#qkPanel', hudEl), btn = $('#qkChBtn', hudEl);
    btn.onclick = function () {
      panel.hidden = !panel.hidden;
      btn.classList.toggle('open', !panel.hidden);
      haptic();
    };
    hudEl.querySelectorAll('.qk-skill').forEach(function (b) {
      b.onclick = function () { if (b.dataset.k === 'undo') useUndo(); else usePass(); };
    });
  }

  function refreshChance() {
    if (!hudEl || !S) return;
    var left = chargeLeft('undo') + chargeLeft('pass');
    var n = $('#qkChBtn em', hudEl);
    if (n) { n.textContent = left; n.hidden = !left; }
    var b = $('#qkChBtn', hudEl);
    if (b) b.classList.toggle('spent', !left);
    hudEl.querySelectorAll('.qk-skill').forEach(function (x) {
      var k = x.dataset.k, n2 = chargeLeft(k);
      x.classList.toggle('used', !n2);
      x.classList.toggle('full', !S.used[k] && !n2);       // 무료 1회까지 다 썼다 → 광고 충전 차례
      var em = x.querySelector('em');
      if (em) em.textContent = n2 ? (S.used[k] ? '광고 ' + n2 + '회' : '1회') : '🎬 광고';
      var sub = x.querySelector('small');
      if (sub) sub.textContent = n2 ? (k === 'undo' ? '"잠깐만요!" · 한 수 무르기' : '"부장님 출장 중!" · 상대 한 턴 쉬기')
        : (adsPath() === 'free' || adsPath() === 'toss-nogroup'
          ? (k === 'undo' ? '한 수 무르기 · 여긴 광고가 없어요' : '상대 한 턴 쉬기 · 여긴 광고가 없어요')
          : (k === 'undo' ? '한 수 무르기 · 광고 보고 1회 더' : '상대 한 턴 쉬기 · 광고 보고 1회 더'));
    });
  }

  /* ---- 찬스 충전: 무료 1회를 다 쓴 뒤에는 보상형 광고로 채운다 ---- */
  function adsPath() {
    try {
      if (window.Monetize && Monetize.adPath) return Monetize.adPath();
      if (window.Monetize && Monetize.adsOK && Monetize.adsOK()) return 'ok';
    } catch (e) {}
    return 'free';
  }
  function chargeLeft(k) { return ((S.used[k] ? 0 : 1) + (S.extra[k] || 0)); }
  function spendCharge(k) { if (!S.used[k]) S.used[k] = true; else if (S.extra[k] > 0) S.extra[k]--; }

  function grantChance(k, via) {
    S.extra[k] = (S.extra[k] || 0) + 1;
    refreshChance(); sfx('reward'); haptic('tickWeak');
    var name = k === 'undo' ? '사원 찬스' : '결재 반려';
    toast(via === 'free' ? '🎬 광고가 없는 환경이라 ' + name + ' 1회를 채웠어요' : '🎬 ' + name + ' 1회 충전!');
    try { var t = window.Toss; if (t && t.log) t.log('quick_chance_recharge', { skill: k, via: via || '' }); } catch (e) {}
  }

  function offerRecharge(k) {
    var name = k === 'undo' ? '사원 찬스' : '결재 반려';
    var p = adsPath();
    if (p === 'toss-nogroup') {            // 토스인데 광고 그룹이 비어 있음 — 보상을 지어내지 않고 그대로 알린다
      ask({ icon: '🎬', kicker: '찬스 충전', tone: 'ad', title: '지금은 광고를 볼 수 없어요',
        sub: '광고 설정을 확인하는 중이에요. 잠시 뒤 다시 시도해 주세요.', ok: '확인', cancel: '닫기' }, function () {});
      return;
    }
    if (p === 'free') {                    // 웹·미리보기처럼 광고가 없는 환경
      pauseClock();
      ask({ icon: '🎬', kicker: '찬스 충전', tone: 'ad', title: '여기는 광고가 없는 환경이에요',
        sub: '지금은 광고를 재생할 수 없어요. 이번엔 ' + name + ' 1회를 그냥 채워 드릴게요.',
        ok: '무료로 충전', cancel: '닫기', onClose: resumeClock }, function () { grantChance(k, 'free'); });
      return;
    }
    pauseClock();                          // 광고를 고르고 보는 동안에는 3분 시계를 멈춰 둔다
    ask({ icon: '🎬', kicker: '찬스 충전', tone: 'ad', title: name + ' 한 번 더',
      sub: '짧은 광고를 끝까지 보면 ' + name + ' 1회가 충전돼요. 이번 판에서 계속 쓸 수 있어요.',
      ok: '광고 보고 충전', cancel: '닫기', onClose: resumeClock }, function () {
      if (!window.Monetize || !Monetize.reward) { grantChance(k, 'noads'); return; }
      pauseClock();                        // 창이 닫히며 흐른 시간은 다시 멈춘다 (광고 시간은 세지 않는다)
      Monetize.reward('quick_chance_' + k).then(function (ok) {
        resumeClock();
        if (!ok) return;
        grantChance(k, p === 'native' ? 'admob' : 'ad');
      });
    });
  }

  /* ---- 직장인 팝업 ---- */
  function ask(o, ok) {
    var back = el('div', 'qk-pop' + (o.tone ? ' ' + o.tone : ''));
    back.innerHTML =
      '<div class="qk-popbox">' +
        '<div class="qk-popic">' + (o.icon || '👔') + '</div>' +
        '<p class="qk-pk">' + esc(o.kicker || '칼퇴 찬스') + '</p>' +
        '<h3>' + esc(o.title || '') + '</h3>' +
        '<p class="qk-ps">' + esc(o.sub || '') + '</p>' +
        '<div class="qk-pa"><button type="button" class="no">' + esc(o.cancel || '참기') + '</button>' +
        '<button type="button" class="yes">' + esc(o.ok || '쓰기') + '</button></div>' +
      '</div>';
    document.body.appendChild(back);
    requestAnimationFrame(function () { back.classList.add('show'); });
    function close() { back.classList.remove('show'); setTimeout(function () { if (back.parentNode) back.parentNode.removeChild(back); }, 200);
      if (o.onClose) { try { o.onClose(); } catch (e) {} } }
    $('.no', back).onclick = close;
    $('.yes', back).onclick = function () { close(); try { ok(); } catch (e) { console.warn('[quick] skill', e); } };
    back.onclick = function (e) { if (e.target === back) close(); };
  }
  function toast(msg) {
    var t = $('.qk-toast');
    if (!t) { t = el('div', 'qk-toast'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2000);
  }

  /* ---- ① 사원 찬스: 한 수 무르기 ---- */
  function useUndo() {
    if (!S || S.over) return toast('대국이 끝났어요');
    if (chargeLeft('undo') <= 0) return offerRecharge('undo');     // 무료 1회를 썼다 → 광고로 충전
    ask({
      icon: '🙇', kicker: '① 사원 찬스', tone: 'undo',
      title: '부장님, 잠깐만요!',
      sub: '"방금 그 수, 다시 볼까요?" … 내 마지막 수와 상대의 응수를 한 번에 물립니다.',
      ok: '한 수 무르기'
    }, function () {
      var before = (stateOf().plies | 0);
      var G = mod(S.gid), ok = false;
      try {
        if (S.gid === 'chess') { var b = document.getElementById('undoBtn'); if (b) b.click(); }
        else if (G && G.undo) G.undo();
        ok = (stateOf().plies | 0) < before;
      } catch (e) { console.warn('[quick] undo', e); }
      if (!ok) return toast('아직 물릴 수가 없어요');
      spendCharge('undo'); S.uses.undo++; refreshChance(); sfx('select');
      toast('🙇 "잠깐만요!" — 한 수 물렸어요');
      try { var t = window.Toss; if (t && t.log) t.log('quick_skill', { skill: 'undo', game: S.gid }); } catch (e) {}
    });
  }

  /* ---- ② 결재 반려: 상대 한 턴 쉬기 ---- */
  function usePass() {
    if (!S || S.over) return toast('대국이 끝났어요');
    if (chargeLeft('pass') <= 0) return offerRecharge('pass');
    ask({
      icon: '📄', kicker: '② 결재 반려', tone: 'pass',
      title: '부장님 출장 중!',
      sub: '"이번 결재는 다음 주에 하시죠" … 상대가 한 턴을 그냥 흘려보냅니다. 그 사이 한 수 더!',
      ok: '출장 보내기'
    }, function () {
      var G = mod(S.gid), ok = false;
      try { ok = !!(G && G.quickPass && G.quickPass()); } catch (e) { console.warn('[quick] pass', e); }
      if (!ok) return toast('지금은 결재를 반려할 수 없어요');
      spendCharge('pass'); S.uses.pass++; refreshChance(); sfx('select');
      try { var t = window.Toss; if (t && t.log) t.log('quick_skill', { skill: 'pass', game: S.gid }); } catch (e) {}
    });
  }

  /* ========================================================
     결과 — 칼퇴 성공 카드 + 3D 명패
     ======================================================== */
  var resEl = null;
  function resultTitle(kind) {
    return kind === 'win' ? '칼퇴 성공!' : kind === 'lose' ? '야근 확정…' : kind === 'timeup' ? '시간 종료' : '정시 퇴근';
  }
  function plateTitle(kind) {          // 3D 명패에는 느낌표·말줄임 없이 짧게 '이 새겨진다
    return kind === 'win' ? '칼퇴 성공' : kind === 'lose' ? '야근 확정' : kind === 'timeup' ? '시간 종료' : '정시 퇴근';
  }
  function resultEmoji(kind) {
    return kind === 'win' ? '🏃' : kind === 'lose' ? '🌙' : kind === 'timeup' ? '⏰' : '☕';
  }
  function resultLine(kind) {
    return kind === 'win' ? '오늘은 내가 먼저 들어갑니다 👋'
      : kind === 'lose' ? '내일은 꼭 이기고 칼퇴하자…'
      : kind === 'timeup' ? '3분이 다 갔어요. 다음 판에 칼퇴!' : '정시 퇴근도 나쁘지 않아요';
  }

  function closeResult() {
    if (!resEl) return;
    var r = resEl; resEl = null;
    r.classList.remove('show');
    setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 240);
    document.body.classList.remove('qk-res-on');
  }

  function showResult(kind) {
    closeResult();
    stopTimer();
    // 아래에 깔린 일반 결과 카드는 닫는다 — ✕ 로 닫았을 때 결과 카드가 한 번 더 나오지 않게
    try { window.UIX && UIX.closeResult && UIX.closeResult(true); } catch (e) {}
    var g = GAMES[S ? S.gid : 'omok'] || GAMES.omok, L = LV[S ? S.lv : 2] || LV[2];
    var st = stateOf();
    var plies = st.plies | 0;
    var spent = (S ? (MATCH_SEC - S.left) : 0);
    var mm = Math.floor(spent / 60), ss = spent % 60;
    var used = S ? ((S.uses.undo | 0) + (S.uses.pass | 0)) : 0;
    var when = new Date();
    var dateStr = when.getFullYear() + '.' + (when.getMonth() + 1) + '.' + when.getDate();
    var nk = nick(), rk = rankName();

    resEl = el('div', 'qk-res ' + (kind || 'lose'));
    resEl.innerHTML =
      '<div class="qk-rescard">' +
        '<button type="button" class="qk-x" aria-label="닫기">✕</button>' +
        '<p class="qk-rk">☕ 휴게실 빠른 한판 · ' + esc(g.name) + ' ' + esc(L.name) + '</p>' +
        '<h2 class="qk-rt">' + resultEmoji(kind) + ' ' + resultTitle(kind) + '</h2>' +
        '<p class="qk-rs">' + esc(resultLine(kind)) + '</p>' +
        '<div class="qk-platewrap"><div class="qk-plate">' +
          '<span class="qk-pl-top">보드게임 주식회사 · 명패</span>' +
          '<b class="qk-pl-t">' + plateTitle(kind) + '</b>' +
          '<span class="qk-pl-n">' + esc(nk) + (rk ? ' · ' + esc(rk) : '') + '</span>' +
          '<span class="qk-pl-d">' + dateStr + ' · ' + esc(g.ic + ' ' + g.name + ' ' + L.name) + '</span>' +
          '<i class="qk-pl-shine"></i>' +
        '</div></div>' +
        '<div class="qk-stats">' +
          '<span>' + plies + '수 진행</span>' +
          '<span>' + (kind === 'timeup' ? '3분 만료' : '걸린 시간 ' + mm + ':' + (ss < 10 ? '0' : '') + ss) + '</span>' +
          '<span>찬스 ' + used + '회 사용</span>' +
        '</div>' +
        '<div class="qk-ra">' +
          '<button type="button" class="pri" id="qkAgain">🔁 한 판 더</button>' +
          '<button type="button" id="qkShot">🏅 승진 사원증 카드</button>' +
          '<button type="button" id="qkHome">🏠 홈으로</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(resEl);
    document.body.classList.add('qk-res-on');
    requestAnimationFrame(function () { resEl.classList.add('show'); });
    sfx(kind === 'win' ? 'win' : 'lose');
    haptic(kind === 'win' ? 'success' : 'basicMedium');

    $('.qk-x', resEl).onclick = closeResult;
    $('#qkAgain', resEl).onclick = function () { closeResult(); try { window.UIX && UIX.closeResult && UIX.closeResult(true); } catch (e) {} startMatch(); };
    $('#qkHome', resEl).onclick = function () { closeResult(); if (typeof window.kaltoeGoHome === 'function') window.kaltoeGoHome(); else location.replace('../index.html'); };
    $('#qkShot', resEl).onclick = function () {
      // 승리·승진을 1080×1350 사원증 카드로 — 저장·링크 복사는 카드 화면(idcard.js)에서
      if (window.KaltoeCard && KaltoeCard.open) {
        KaltoeCard.open({
          kind: kind === 'win' ? 'win' : 'quick',
          big: kind === 'win' ? '칼퇴 성공' : plateTitle(kind),
          kicker: '☕ 휴게실 빠른 한판 · ' + g.name + ' ' + L.name,
          sub: resultLine(kind)
        });
        return;
      }
      toast('사원증 카드를 만들지 못했어요');
    };
  }

  /* ========================================================
     시작
     ======================================================== */
  Q.openSheet = openSheet;
  Q.start = startMatch;
  Q.leave = leaveQuick;
  // 뒤로가기: 위에 떠 있는 빠른 한판 창(팝업 → 결과 카드 → 종목 시트)부터 한 겹씩 닫는다
  Q.closeTop = function () {
    var pops = document.querySelectorAll('.qk-pop.show');
    if (pops.length) { var no = pops[pops.length - 1].querySelector('.no'); if (no) no.click(); else pops[pops.length - 1].remove(); return true; }
    if (resEl) { closeResult(); return true; }
    if (sheetEl && sheetEl.classList.contains('show')) { closeSheet(); return true; }
    return false;
  };
  Q.anyOpen = function () { return !!(document.querySelector('.qk-pop.show') || resEl || (sheetEl && sheetEl.classList.contains('show'))); };
  Q.result = function (kind) { if (!S) S = { gid: window.GAME_ID || 'omok', lv: 2, left: MATCH_SEC, over: true,
    used: { undo: false, pass: false }, extra: { undo: 0, pass: 0 }, uses: { undo: 0, pass: 0 } }; showResult(kind || 'win'); };
  Q.state = function () { return S; };

  if (document.getElementById('hGrid')) homeInit();
  if (levelParam()) gameInit();
})();

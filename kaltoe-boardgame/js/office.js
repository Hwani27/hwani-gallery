/* 부장님 몰래, 연봉, 출퇴근 3분, 동료 도전장. Presentation and optional modes only. */
(function () {
  'use strict';
  var KEY = 'minigames_v1_commute';
  var BOSS_KEY = 'office_boss';
  var TITLES = ['인턴', '사원', '주임', '대리', '과장', '차장', '부장', '이사', '상무', '전무', '사장'];
  var PENALTY = 30;
  var rawTimeout = window.setTimeout;
  /* 캔버스에 직접 그리는 글자(시말서)도 화면 글자처럼 현재 언어로 — i18n.js 의 I18N.t */
  function T(s) { try { return (window.I18N && I18N.t) ? I18N.t(s) : s; } catch (e) { return s; } }
  var CANVAS_FONT = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Noto Sans JP","Noto Sans TC",sans-serif';
  function fitCanvasText(g, text, x, y, maxW, weight, basePx, minPx) {
    var px = basePx;
    g.font = weight + ' ' + px + 'px ' + CANVAS_FONT;
    try {
      while (px > minPx && g.measureText(text).width > maxW) { px -= 1; g.font = weight + ' ' + px + 'px ' + CANVAS_FONT; }
    } catch (e) {}
    g.fillText(text, x, y, maxW);
  }
  function flatHold() { return !!(window.Office && Office.holding()); }
  window.setTimeout = function (fn, ms) {
    if (!flatHold() || !(ms > 0 && ms < 8000) || typeof fn !== 'function') return rawTimeout.apply(window, arguments);
    return rawTimeout(function () {
      if (flatHold()) window.setTimeout(fn, ms);
      else fn();
    }, ms);
  };

  function kst() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  function dayNum() { return Math.floor((Date.now() + 9 * 3600e3) / 864e5); }
  function loadC() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function saveC(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function todayRec() {
    var c = loadC(); if (c.day !== kst()) { c.day = kst(); c.done = {}; } saveC(c); return c;
  }
  /* 연봉 체계: 레이팅 1,000 = 4,000만원, 1,500 = 8,000만원, 2,000(사장급) = 12,000만원.
     한 판 레이팅 ±20이면 연봉 ±160만원이라 오르내리는 게 체감된다. (예전엔 ±20만원) */
  function pay(r) { return Math.max(1800, (r || 0) * 8 - 4000); }
  function money(n) { return (n || 0).toLocaleString() + '만원'; }
  function payText(r) { return '연봉 ' + money(pay(r)); }
  function payDelta(d) { if (!d) return ''; var v = d * 8; return '연봉 ' + (v > 0 ? '+' : '') + v.toLocaleString() + '만원'; }
  function titleOf(stage) { return TITLES[Math.max(0, Math.min(TITLES.length - 1, stage || 0))]; }
  function foldDaily() { return ID === 'omok' || ID === 'chess' || ID === 'janggi'; }

  var holdT = 0, sheetWhy = '';
  function holding() { return holdT > 0; }
  var adLock = false;
  function hold(on) {
    document.body.classList.toggle('of-hold', !!on);
    if (on && !holdT) holdT = Date.now();
    else if (!on && holdT) {
      var dt = Date.now() - holdT; holdT = 0;
      try { if (window.UIX && UIX.shiftClock) UIX.shiftClock(dt); } catch (e) {}
    }
  }

  function style() {
    if (document.getElementById('ofCss')) return;
    var s = document.createElement('style'); s.id = 'ofCss';
    s.textContent = '.of-btn{position:fixed;right:14px;bottom:calc(118px + var(--sab, env(safe-area-inset-bottom,0px)));z-index:8200;min-height:44px;padding:0 14px;border:0;border-radius:14px;background:#f0cf7a;color:#1a140e;font-weight:900;font-size:15px;cursor:pointer}'
      + '.of-btn:hover{filter:brightness(1.06)}.of-btn:focus-visible{outline:2px solid #fff;outline-offset:2px}'
      + '@media (min-width:900px) and (min-height:560px) and (orientation:landscape){.of-btn{bottom:calc(112px + var(--sab,0px));right:18px;min-height:54px;padding:0 20px;font-size:17px;border-radius:16px}}'
      + '.of-fig{position:fixed;right:8px;top:34%;width:132px;height:196px;z-index:8200;pointer-events:none;border-radius:12px;overflow:hidden;background:#243044;box-shadow:0 8px 24px rgba(0,0,0,.45)}'
      + '.of-fig canvas{display:block;width:100%;height:100%}'
      + '.of-hold .mount3d,.of-hold #app{pointer-events:none}'
      + '.of-layer{position:fixed;inset:0;z-index:9600;display:none;background:#10140f;color:#1a140e}'
      + '.of-layer.show{display:flex;flex-direction:column}'
      + '#ofSheet{background:#e6e6e6;color:#222}'
      + '#ofSheet.of-pop{background:rgba(8,6,4,.72);align-items:center;justify-content:center;padding:18px;overflow:auto}'
      + '.xl{display:flex;flex-direction:column;height:100%;background:#fff;color:#222;font-family:var(--ux-font,system-ui)}'
      + '.xl-title{display:flex;align-items:center;height:40px;padding:0 12px;background:#2c3338;color:#fff;font-size:14px}'
      + '.xl-title b{font-weight:700}.xl-title span{margin-left:auto;color:#f0cf7a;font-weight:800}'
      + '.xl-tabs-top{display:flex;gap:16px;height:32px;align-items:flex-end;padding:0 12px;background:#f3f2f1;border-bottom:1px solid #d0d0d0;font-size:13px;color:#555}'
      + '.xl-tabs-top .on{color:#1a140e;font-weight:800;border-bottom:2px solid #f0cf7a;padding-bottom:6px}'
      + '.xl-ribbon{display:flex;gap:8px;align-items:center;padding:8px 12px;background:#f7f5f2;border-bottom:1px solid #e4e0d8}'
      + '.xl-ribbon span{padding:4px 8px;border:1px solid #ddd;border-radius:4px;background:#fff;font-size:12px}'
      + '.xl-fx{display:flex;align-items:center;height:34px;border-bottom:1px solid #d0d0d0;font-size:14px}'
      + '.xl-fx b{width:56px;text-align:center;border-right:1px solid #d0d0d0;color:#555;font-weight:700}'
      + '.xl-fx span{padding:0 10px;font-family:ui-monospace,monospace}'
      + '.xl-scroll{flex:1;overflow:auto;padding-bottom:8px}'
      + '.xl table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:12px}'
      + '.xl th,.xl td{border:1px solid #e4e4e4;padding:6px 2px;background:#fff;overflow:hidden}'
      + '.xl-fn{font-size:10px;letter-spacing:-0.03em}'
      + '.xl thead th,.xl tbody th{background:#f3f2f1;color:#666;font-weight:700;text-align:center}'
      + '.xl td.num{text-align:right;font-variant-numeric:tabular-nums}'
      + '.xl-sel{box-shadow:inset 0 0 0 2px #f0cf7a;background:#fff8e6!important}'
      + '.xl-chart{margin:16px 12px 8px;padding:8px 10px 22px;border:1px solid #e4e4e4}'
      + '.xl-chart b{display:block;font-size:12px;color:#666;font-weight:700;margin-bottom:8px}'
      + '.xl-bars{display:flex;align-items:flex-end;gap:12px;height:84px}'
      + '.xl-bars i{flex:1;display:block;position:relative;background:#f0cf7a;border-radius:3px 3px 0 0}'
      + '.xl-bars em{position:absolute;left:0;right:0;bottom:-16px;text-align:center;font-style:normal;font-size:10px;color:#666}'
      + '.xl-sheets{display:flex;background:#f3f2f1;border-top:1px solid #d0d0d0}'
      + '.xl-sheets span{padding:8px 16px;font-size:13px;color:#555;border-right:1px solid #e4e4e4}'
      + '.xl-sheets .on{background:#fff;color:#1a140e;font-weight:800;box-shadow:inset 0 2px 0 #f0cf7a}'
      + '#ofCut{z-index:9700;background:rgba(8,6,4,.72);align-items:center;justify-content:center;padding:18px}'
      + '.of-card{width:min(360px,100%);background:#1a140e;color:#f6eedb;border-radius:20px;padding:16px;text-align:center}'
      + '.of-card h2{margin:8px 0;font-size:22px}.of-card p{font-size:15px;line-height:1.45;word-break:keep-all}'
      + '.of-card canvas{width:100%;height:180px;border-radius:12px;background:#141820}'
      + '.of-card button{min-height:48px;width:100%;margin-top:8px;border:0;border-radius:12px;background:#f0cf7a;color:#1a140e;font-weight:900;font-size:16px}'
      + '.of-card button.ghost{background:transparent;color:#f6eedb;border:1px solid rgba(240,207,122,.5)}'
      + '.of-card button{font-family:inherit;cursor:pointer}.of-card p{margin:0 0 14px;color:#d9ccb2}'
      + '.of-list button[data-min]{display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin:0 0 8px;padding:12px;border-radius:14px;border:1px solid rgba(240,207,122,.35);background:#241c14;color:#f6eedb}'
      + '.of-list button[data-min] i{flex:0 0 42px;height:42px;border-radius:12px;display:grid;place-items:center;background:#f0cf7a;color:#1a140e;font-style:normal;font-size:22px;line-height:1}'
      + '.of-list button[data-min] span{flex:1;min-width:0}.of-list button[data-min] em{font-style:normal;font-size:20px;color:#f0cf7a}'
      + '.of-list button.done{opacity:.72}.of-list button.done em{font-size:13px;padding:4px 10px;border-radius:99px;background:rgba(125,211,140,.18);color:#a9ecb6}'
      + '.of-list b{display:block;font-size:16px}.of-list small{font-size:14px;font-weight:600;color:#d9ccb2}'
      + '.of-two{display:flex;gap:8px}.of-two button{flex:1;text-align:center}'
      + '.hstamp .of-pay{font-size:15px;font-weight:900;color:#f0cf7a;white-space:nowrap}';
    document.head.appendChild(s);
  }
  function layer(id) {
    var n = document.getElementById(id);
    if (!n) { n = document.createElement('div'); n.id = id; n.className = 'of-layer'; document.body.appendChild(n); }
    return n;
  }
  function closeTop() {
    var cut = document.getElementById('ofCut'), sheet = document.getElementById('ofSheet');
    if (cut && cut.classList.contains('show')) {
      // 적발 카드는 열릴 때마다 캔버스를 새로 만든다 — 닫을 때 캐릭터의 컨텍스트를 돌려주지 않으면
      // 적발될 때마다 하나씩 쌓여 보드가 쓸 컨텍스트가 밀려난다 (화면 전체 하얗게)
      if (window.Cast3D) { try { Cast3D.clear(cut.querySelector('canvas')); } catch (e) {} }
      cut.classList.remove('show'); hold(false); return true;
    }
    if (sheet && sheet.classList.contains('show')) { sheet.classList.remove('show'); sheetWhy = ''; hold(false); return true; }
    return false;
  }

  var ID = window.GAME_ID;
  function game() {
    try {
      if (ID === 'omok') return Omok;
      if (ID === 'janggi') return Janggi;
      if (ID === 'baduk') return Baduk;
      if (ID === 'chess') return ChessApp;
      if (ID === 'othello') return Othello;
    } catch (e) {}
    return null;
  }
  function inGame() {
    var g = game(); if (!g || !g.state) return false;
    try { var s = g.state(); return s && s.mode && !s.over; } catch (e) { return false; }
  }
  function ratedNow() {
    try { var s = game().state(); return s && s.mode === 'cpu' && s.level > 10; } catch (e) { return false; }
  }
  function bossOn() {
    try { return localStorage.getItem(BOSS_KEY) === '1'; } catch (e) { return false; }
  }
  function commuteBrief() {
    var c = loadC(), n = 0;
    if (c.day === kst() && c.done) ['omok', 'chess', 'janggi'].forEach(function (k) { if (c.done[k]) n++; });
    return n + '/3';
  }

  var warn = null, nextAt = 0, fig = null, excel = null, steps = 0;
  function beep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = beep.ac || (beep.ac = new AC());
      var o = ac.createOscillator(), gn = ac.createGain();
      o.frequency.value = 70; gn.gain.value = 0.03; o.connect(gn); gn.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.07);
    } catch (e) {}
  }
  function showFig(on) {
    if (!fig) { fig = document.createElement('div'); fig.className = 'of-fig'; fig.innerHTML = '<canvas width="128" height="190"></canvas>'; document.body.appendChild(fig); }
    fig.style.display = on ? 'block' : 'none';
    var cv = fig.querySelector('canvas');
    if (!on) { if (window.Cast3D) Cast3D.clear(cv); return; }
    // 이 캔버스는 지금부터 3D(WebGL)를 그린다. 먼저 2D로 한 번 그리면 같은 캔버스에는 WebGL 컨텍스트를
    // 만들 수 없어(한 캔버스 = 한 컨텍스트) 매번 '컨텍스트 생성 실패'만 남고 3D가 안 나온다.
    if (!window.Cast3D) return;
    if (Cast3D.lowEnd()) { Cast3D.draw2d(cv, 7); return; }
    requestAnimationFrame(function () {
      if (fig.style.display === 'none') return;
      Cast3D.show(cv, { rank: 7, office: false, walk: true, close: true });
    });
  }
  function sheetHtml() {
    var rows = [['영업1팀', '김서연', '1,200', '980', '82%'], ['영업2팀', '박민준', '980', '1,010', '103%'], ['개발팀', '이하은', '860', '790', '92%'], ['마케팅팀', '최도윤', '540', '410', '76%']];
    var body = rows.map(function (r, i) {
      var sel = i === 3 ? ' xl-sel' : '';
      return '<tr><th>' + (i + 2) + '</th><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="num">' + r[2] + '</td><td class="num">' + r[3] + '</td><td class="num' + sel + '">' + r[4] + '</td></tr>';
    }).join('');
    return '<div class="xl"><div class="xl-title"><b>2026_4분기_실적보고.xlsx</b><span>닫기</span></div>'
      + '<div class="xl-tabs-top"><span>파일</span><span class="on">홈</span><span>삽입</span><span>보기</span></div>'
      + '<div class="xl-ribbon"><span>붙여넣기</span><span>합계</span><span>%</span><span>정렬</span><span>차트</span></div>'
      + '<div class="xl-fx"><b>E5</b><span>=D5/C5</span></div>'
      + '<div class="xl-scroll"><table><colgroup><col style="width:26px"><col><col><col><col><col></colgroup><thead><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th></tr></thead><tbody>'
      + '<tr><th>1</th><td>부서</td><td>담당자</td><td>목표</td><td>실적</td><td>달성률</td></tr>' + body
      + '<tr><th>6</th><td>합계</td><td></td><td class="num xl-fn">=SUM(C2:C5)</td><td class="num xl-fn">=SUM(D2:D5)</td><td class="num xl-fn">=D6/C6</td></tr>'
      + '</tbody></table><div class="xl-chart"><b>달성률</b><div class="xl-bars">'
      + '<i style="height:82%"><em>영업1</em></i><i style="height:100%"><em>영업2</em></i><i style="height:92%"><em>개발</em></i><i style="height:76%"><em>마케팅</em></i>'
      + '</div></div></div><div class="xl-sheets"><span class="on">실적</span><span>인원</span><span>비용</span></div></div>';
  }
  function openSheet(why) {
    if (adLock) return;
    style(); sheetWhy = why || 'idle'; hold(true);
    var n = layer('ofSheet'); n.classList.remove('of-pop');
    n.innerHTML = sheetHtml();
    n.classList.add('show');
    n.onclick = function () { closeTop(); };
  }
  function caught() {
    showFig(false); warn = null; nextAt = Date.now() + 40000; hold(true); style();
    if (window.Meta) Meta.addPoints(-PENALTY);
    var n = layer('ofCut');
    n.innerHTML = '<div class="of-card"><canvas id="ofBoss"></canvas><h2>적발</h2><p>시말서. 코인 ' + PENALTY + ' 차감.</p>'
      + '<button type="button" id="ofExcuse">' + (window.Monetize && Monetize.adWord ? Monetize.adWord() : '광고 보고 ') + '핑계 대기</button><button type="button" class="ghost" id="ofOk">확인</button></div>';
    n.classList.add('show');
    if (window.Cast3D) Cast3D.show(n.querySelector('canvas'), { rank: 7, office: true, talk: true });
    n.querySelector('#ofOk').onclick = function () { closeTop(); };
    n.querySelector('#ofExcuse').onclick = function () {
      var btn = this; btn.disabled = true;
      var done = function (ok) {
        if (ok && window.Meta) Meta.addPoints(PENALTY);
        if (window.Meta) Meta.toast(ok ? '핑계가 통했어요. 코인을 돌렸어요' : '광고를 끝까지 봐야 핑계가 돼요');
        closeTop();
      };
      adLock = true;
      if (window.Monetize && Monetize.reward) Monetize.reward('boss_excuse').then(function (ok) { adLock = false; done(ok); });
      else { adLock = false; done(true); }
    };
  }
  function nudge() {
    if (warn || ratedNow() || !bossOn()) return;
    warn = { t0: Date.now(), dur: 2200 + ((Date.now() / 7) % 600) };
    showFig(true); beep(); steps = 0;
  }
  function tick() {
    if (!excel) return;
    var on = bossOn() && inGame() && !ratedNow();
    excel.style.display = on ? 'block' : 'none';
    if (!on) { if (warn && !inGame()) { warn = null; showFig(false); } return; }
    var now = Date.now();
    if (!warn && !holding() && now > nextAt) nudge();
    if (warn) {
      if (now - steps > 500) { steps = now; beep(); }
      if (now - warn.t0 > warn.dur) {
        var hiding = document.getElementById('ofSheet') && document.getElementById('ofSheet').classList.contains('show');
        warn = null; showFig(false); nextAt = now + 40000;
        if (hiding && sheetWhy === 'boss') { closeTop(); if (window.Meta) Meta.toast('부장님이 지나갔어요'); }
        else if (!hiding) caught();
      }
    }
  }

  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h; }
  function shortIndex(which) {
    var P = window.PUZZLES || [], cap = which === 'chess' ? 2 : 3, pool = [];
    for (var i = 0; i < P.length; i++) if ((P[i].moves || 9) <= cap) pool.push(i);
    if (!pool.length) for (i = 0; i < P.length; i++) pool.push(i);
    if (!pool.length) return 0;
    return pool[hash(kst() + which) % pool.length];
  }
  function puzzleAt(which, idx) {
    var P = window.PUZZLES || [];
    if (!P.length) return null;
    return P[idx % P.length];
  }
  function startPuzzle(which, idx, cb) {
    var pz = puzzleAt(which, idx); var g = game(); if (!pz || !g || ID !== which) return false;
    if (which === 'omok') g.startPuzzle(String(pz.b).split('').map(Number), pz.moves, cb);
    else if (which === 'baduk') g.startPuzzle(pz, cb);
    else g.startPuzzle(pz.b, pz.moves, cb);
    return true;
  }
  function markDone(which, ms) {
    var c = todayRec(); c.done[which] = ms || 1;
    var all = c.done.omok && c.done.chess && c.done.janggi;
    if (all && c.stamp !== kst()) {
      c.stamp = kst();
      c.streak = (c.lastStamp && (dayNum() - c.lastStamp) === 1 ? (c.streak || 0) : 0) + (c.lastStamp === dayNum() ? 0 : 1);
      if (c.lastStamp !== dayNum()) c.lastStamp = dayNum();
      c.streak = Math.max(1, c.streak || 1);
    }
    saveC(c); return c;
  }
  var MIN = [['omok', '오목 한 수', '다섯을 짧게 이어요', '●'], ['chess', '체스 메이트', '1~2수 안에 끝내요', '♞'], ['janggi', '장기 박보', '짧은 외통이에요', '將']];
  function minLeft(c) { return MIN.filter(function (r) { return !(c.done && c.done[r[0]]); }).map(function (r) { return r[0]; }); }
  function minDay() {
    try { return new Date().toLocaleDateString(document.documentElement.lang || 'ko', { month: 'long', day: 'numeric', weekday: 'long', timeZone: 'Asia/Seoul' }); } catch (e) { return kst(); }
  }
  function listHtml() {
    var c = todayRec(), left = minLeft(c), aw = window.Monetize && Monetize.adWord ? Monetize.adWord() : '광고 보고 ';
    return '<div class="of-card of-list"><h2>출퇴근 문제</h2><p>' + minDay() + ' · ' + (3 - left.length) + '/3</p>' + MIN.map(function (r) {
      var done = c.done && c.done[r[0]];
      return '<button type="button" data-min="' + r[0] + '"' + (done ? ' class="done"' : '') + '><i aria-hidden="true">' + r[3] + '</i><span><b>' + r[1] + '</b><small>' + r[2] + '</small></span><em>' + (done ? '완료' : '›') + '</em></button>';
    }).join('') + '<div class="of-two">' + (left.length ? '<button type="button" class="ghost" id="ofHint">' + (aw ? aw + '힌트' : '힌트 받고 풀기') + '</button>' : '') + '<button type="button" class="ghost" id="ofClose">닫기</button></div></div>';
  }
  function openList() {
    style(); var n = layer('ofSheet'); n.innerHTML = listHtml(); n.classList.add('show', 'of-pop'); sheetWhy = 'list';
    // 출퇴근 문제는 엑셀 위장 화면이 아니라 가운데 뜨는 카드 — 바깥을 누르면 닫히게 (위장 화면의 onclick이 남아 있으면 카드 안을 눌러도 닫혔다)
    n.onclick = function (e) { if (e.target === n) closeTop(); };
    n.querySelector('#ofClose').onclick = function () { closeTop(); };
    n.querySelectorAll('[data-min]').forEach(function (b) { b.onclick = function () { goMin(b.getAttribute('data-min')); }; });
    var h = n.querySelector('#ofHint');
    if (h) h.onclick = function () {
      // 지금 게임의 문제가 남았으면 그것부터, 아니면 남은 첫 문제로
      var left = minLeft(todayRec()), which = left.indexOf(ID) >= 0 ? ID : left[0];
      minReward(function () { goMin(which, true); });
    };
  }
  function minReward(ok) {
    var go = function (y) { if (!y) { if (window.Meta) Meta.toast('광고를 끝까지 봐야 힌트를 받아요'); return; } ok(); };
    if (window.Monetize && Monetize.reward) Monetize.reward('commute_hint').then(go); else go(true);
  }
  // 다른 게임의 문제를 고르면 그 게임으로 가서 바로 시작한다 (전에는 도착해서 목록이 또 떴다)
  function goMin(which, hint) {
    if (which === ID) { playMin(which, hint); return; }
    var q = '?min=1&go=1' + (hint ? '&hint=1' : '');
    if (ID !== 'home' && typeof window.kaltoeGoGame === 'function') window.kaltoeGoGame(which, q); else location.href = (ID === 'home' ? './' : '../') + which + '/index.html' + q;
  }
  // 문제 자료(PUZZLES·PuzzleKit)는 첫 화면이 뜬 뒤에 온다 — 올 때까지 잠깐 기다린다
  function whenPuzzles(fn) {
    var k = 0; (function w() {
      if ((window.PUZZLES || []).length && window.PuzzleKit && game()) return fn();
      if (++k < 50) rawTimeout(w, 160); else if (window.Meta) Meta.toast('문제를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요');
    })();
  }
  function playMin(which, hint) {
    closeTop();
    whenPuzzles(function () {
      var idx = shortIndex(which), t0 = Date.now(), usedHint = false;
      function run(h) {
        if (!startPuzzle(which, idx, fin)) return;
        if (!h) return;
        usedHint = true;
        rawTimeout(function () {
          var g = game(); if (!g || !g.markHint || !PuzzleKit.first) return;
          PuzzleKit.first().then(function (mv) { if (mv >= 0) { g.markHint(mv); if (window.Meta) Meta.toast('💡 초록색이 첫 수예요', 2600); } }).catch(function (e) { console.error('[commute]', e); });
        }, 900);
      }
      function fin(r) {
        if (!r || !r.solved) {
          if (!window.Meta || !Meta.modal) return;
          var noAds = !!(window.Monetize && Monetize.adsOK && !Monetize.adsOK());   // 광고 없는 판에서만 여기서도 힌트를 준다
          Meta.modal({ icon: '🤔', kicker: '출퇴근 문제', title: '아쉬워요', sub: noAds ? '한 번 더 보면 길이 보여요. 막히면 첫 수 힌트를 받아 보세요.' : '한 번 더 보면 길이 보여요.', actions: [
            { label: '다시 풀기', fn: function () { run(false); } }
          ].concat(noAds ? [{ label: '💡 첫 수 힌트', fn: function () { run(true); } }] : [], [
            { label: '그만하기', fn: function () { var g = game(); if (g && g.openSetup) g.openSetup(); } }]) });
          return;
        }
        var ms = Date.now() - t0;
        if (!usedHint && window.Meta && Meta.dailyState && !Meta.dailyState().solvedToday && Meta.markDailySolved) Meta.markDailySolved(10);
        var c = markDone(which, ms);
        minSolved(which, idx, ms, usedHint, c);
        if (c.done.omok && c.done.chess && c.done.janggi && window.Meta) Meta.toast('칼퇴 도장 · ' + c.streak + '일');
      }
      run(hint);
    });
  }
  function minSolved(which, idx, ms, usedHint, c) {
    var left = minLeft(c), nx = left[0], nm = nx && MIN.filter(function (r) { return r[0] === nx; })[0][1], m = 3 - left.length;
    style(); var n = layer('ofCut');
    n.innerHTML = '<div class="of-card"><h2>정답!</h2><p>' + (usedHint ? '힌트로 풀었어요. 오늘 ' + m + '/3' : (ms / 1000).toFixed(1) + '초 만에 풀었어요. 오늘 ' + m + '/3') + '</p>'
      + (nx ? '<button type="button" id="ofNext"><span>다음 문제</span> · <span>' + nm + '</span></button>' : '')
      + (usedHint ? '' : '<button type="button" class="' + (nx ? 'ghost' : '') + '" id="ofSend">동료에게 도전장</button>') + '<button type="button" class="ghost" id="ofNo">닫기</button></div>';
    n.classList.add('show');
    var back = function () { closeTop(); var g = game(); if (g && g.openSetup) g.openSetup(); };
    n.querySelector('#ofNo').onclick = back;
    var a = n.querySelector('#ofNext'); if (a) a.onclick = function () { closeTop(); goMin(nx); };
    var s = n.querySelector('#ofSend'); if (s) s.onclick = function () { var url = shareUrl(which + '.' + idx + '.1.' + ms); send('동료에게 도전장 ' + url, url); };
  }
  function shareUrl(code) {
    // 토스에서는 웹뷰 주소가 친구 폰에서 열리지 않는다 → 이 미니앱의 intoss:// 딥링크로 보낸다 (home.js 가 ?g= 로 게임에 넘김)
    if ((window.PLATFORM || window.APP_PLATFORM) === 'toss') return 'intoss://' + (window.APP_NAME || 'kaltoe-boardgame') + '?g=' + ID + '&chal=' + code;
    var base = location.pathname.indexOf('/' + ID + '/') >= 0 ? location.href.split('?')[0] : location.href;
    return base + '?g=' + ID + '&chal=' + code;
  }
  function shareOffer(which, idx, solved, ms) {
    var code = which + '.' + idx + '.' + (solved ? 1 : 0) + '.' + ms;
    var url = shareUrl(code);
    var msg = '동료에게 도전장 ' + url;
    style(); var n = layer('ofCut');
    n.innerHTML = '<div class="of-card"><h2>도전장</h2><p>' + (ms / 1000).toFixed(1) + '초. 같은 문제를 동료에게 보내요.</p>'
      + '<button type="button" id="ofSend">동료에게 도전장</button><button type="button" class="ghost" id="ofNo">닫기</button></div>';
    n.classList.add('show');
    n.querySelector('#ofNo').onclick = function () { closeTop(); };
    n.querySelector('#ofSend').onclick = function () { send(msg, url); };
  }
  function send(msg, url) {
    if (window.I18N && I18N.t) msg = T(msg);   // 도전장 공유 문구도 현재 언어로
    var t = window.Toss;
    if (t && t.share) { t.share(msg, url); return; }
    if (navigator.share) { navigator.share({ text: msg, url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(msg);
    if (window.Meta) Meta.toast('링크를 복사했어요');
  }
  function compare(parts) {
    style(); var n = layer('ofCut');
    var mine = window.__officeLast || { solved: 0, ms: 0 };
    var win = mine.solved && (!+parts[2] || mine.ms < +parts[3]);
    n.innerHTML = '<div class="of-card"><h2>' + (win ? '이겼어요' : '시말서') + '</h2><p>동료 ' + ((+parts[3]) / 1000).toFixed(1) + '초 · 나 ' + ((mine.ms || 0) / 1000).toFixed(1) + '초</p>'
      + (win ? '' : '<canvas id="ofSlip" width="320" height="180"></canvas>')
      + '<button type="button" id="ofBackShare">돌려 보내기</button><button type="button" class="ghost" id="ofNo2">닫기</button></div>';
    n.classList.add('show');
    if (!win) {
      var cv = n.querySelector('canvas');
      var slipTitle = T('시말서'), slipMsg = T('이번 도전은 동료가 더 빨랐습니다');
      var paintSlip = function () {
        var g = cv.getContext('2d');
        g.fillStyle = '#f4efe4'; g.fillRect(0, 0, 320, 180);
        g.strokeStyle = '#1a140e'; g.lineWidth = 4; g.strokeRect(16, 16, 288, 148);
        g.fillStyle = '#1a140e'; g.textAlign = 'center';
        fitCanvasText(g, slipTitle, 160, 70, 272, 700, 28, 14);
        fitCanvasText(g, slipMsg, 160, 110, 272, 400, 16, 10);
      };
      paintSlip();
      // 웹폰트가 준비된 뒤 한 번 더 그린다 (일본어·번체 중국어 두부 글자 방지)
      try {
        if (document.fonts && document.fonts.load) document.fonts.load('700 28px Pretendard', slipTitle + slipMsg).then(function () {
          if (cv.isConnected) paintSlip();
        }, function () {});
      } catch (e) {}
    }
    n.querySelector('#ofNo2').onclick = function () { closeTop(); };
    n.querySelector('#ofBackShare').onclick = function () {
      var code = parts[0] + '.' + parts[1] + '.' + (mine.solved ? 1 : 0) + '.' + (mine.ms || 0);
      send((win ? '받아라 도전장 ' : '시말서 ') + shareUrl(code), shareUrl(code));
    };
  }
  function readChal() {
    var q; try { q = new URLSearchParams(location.search).get('chal'); } catch (e) { return; }
    if (!q) return;
    var p = q.split('.'); if (p[0] !== ID) return;
    rawTimeout(function () {
      startPuzzle(ID, +p[1] || 0, function () {
        window.__officeLast = { solved: 1, ms: 1000 };
        compare(p);
      });
    }, 600);
  }

  function paintHome(w, games) {
    style();
    var box = document.getElementById('hStamp');
    if (!box) {
      box = document.createElement('div'); box.id = 'hStamp'; box.className = 'hstamp';
      var id = document.getElementById('hId'); if (id && id.parentNode) id.parentNode.insertBefore(box, id.nextSibling);
    }
    var career = (w.growth && w.growth.career) || 0;
    var job = (w.growth && w.growth.title) || titleOf(career);
    var played = Object.keys(games || {}).filter(function (k) { return games[k] && games[k].games > 0; });
    var sum = played.reduce(function (a, k) { return a + (games[k].r || 0); }, 0);
    var avg = played.length ? Math.round(sum / played.length) : 1000;   // 아직 안 뒀으면 시작 레이팅 — 모드 화면의 연봉과 같은 값
    var c = loadC(); var done = c.day === kst() && c.done && c.done.omok && c.done.chess && c.done.janggi;
    var recTot = Object.values((w.records && w.records.byGame) || {}).reduce(function (a, r) { return { w: a.w + (r.w || 0), l: a.l + (r.l || 0), d: a.d + (r.d || 0) }; }, { w: 0, l: 0, d: 0 });
    var recN = recTot.w + recTot.l + recTot.d;
    box.innerHTML = '<span><b>' + job + '</b><small class="of-pay">' + payText(avg) + '</small>'
      + (recN ? '<small>전적 ' + recTot.w + '승 ' + recTot.l + '패' + (recTot.d ? ' ' + recTot.d + '무' : '') + ' · 승률 ' + Math.round(recTot.w / recN * 100) + '%</small>' : '') + '<small>'
      + (done ? '칼퇴 도장 · ' + (c.streak || 1) + '일' : '출퇴근 문제 ' + ((c.day === kst() && c.done) ? Object.keys(c.done).length : 0) + '/3')
      + '</small></span><button type="button">출퇴근 문제</button>';
    box.querySelector('button').onclick = function () { openList(); };
  }

  function boot() {
    if (ID === 'home' || !window.Meta) { if (ID === 'home') return; }
    style();
    excel = document.createElement('button'); excel.className = 'of-btn'; excel.type = 'button'; excel.textContent = '엑셀'; excel.style.display = 'none';
    excel.onclick = function () {
      if (document.getElementById('ofSheet') && document.getElementById('ofSheet').classList.contains('show')) { closeTop(); return; }
      openSheet(warn ? 'boss' : 'idle');
    };
    document.body.appendChild(excel);
    nextAt = Date.now() + 15000;
    setInterval(tick, 400);
    // PC 단축키 B — '부장님 몰래'를 켜고 끈다. 켜져 있는 대국 중에는 엑셀 위장 화면을 열고 닫는다(입력창 제외).
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key !== 'b' && e.key !== 'B') return;
      var t = e.target; if (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]')) return;
      if (ID === 'home' || !ID) return;
      if (bossOn() && inGame()) {
        var sh = document.getElementById('ofSheet');
        if (sh && sh.classList.contains('show')) closeTop(); else openSheet(warn ? 'boss' : 'idle');
        e.preventDefault(); return;
      }
      try { localStorage.setItem(BOSS_KEY, bossOn() ? '0' : '1'); } catch (err) {}
      if (window.Meta) { Meta.renderHub(); Meta.toast(bossOn() ? '👔 부장님 몰래 켜짐 · 대국 중 B 키로 엑셀 화면' : '👔 부장님 몰래 꺼짐'); }
    });
    try { if (window.Meta && Meta.addHubPart) Meta.addHubPart({
      act: 'boss', top: true,
      html: function () {
        if (!ID || ID === 'home') return '';
        return '<button type="button" class="tg-daily" data-act="boss"><span class="tg-d-t"><b>부장님 몰래</b><small>' + (bossOn() ? '켜짐 · 엑셀로 위장' : '꺼짐') + '</small></span><span class="tg-d-st">' + (bossOn() ? '끄기' : '켜기') + '</span></button>';
      },
      click: function () { try { localStorage.setItem(BOSS_KEY, bossOn() ? '0' : '1'); } catch (e) {} if (window.Meta) Meta.renderHub(); }
    }); } catch (e) {}
    try { if (window.Meta && Meta.addHubPart) Meta.addHubPart({
      act: 'min3',
      html: function () {
        if (ID !== 'omok' && ID !== 'chess' && ID !== 'janggi') return '';
        var c = todayRec(); var n = c.done ? Object.keys(c.done).length : 0;
        return '<button type="button" class="tg-daily" data-act="min3"><span class="tg-d-t"><b>출퇴근 문제</b><small>' + n + '/3</small></span><span class="tg-d-st">열기</span></button>';
      },
      click: openList
    }); } catch (e) {}
    try { if (window.Meta && Meta.addResultStat) Meta.addResultStat(function (r) { return r && r.rating ? payDelta(r.rating) : ''; }); } catch (e) {}
    try { if (window.Meta && Meta.addResultButton) Meta.addResultButton(function (R, btn, last) {
      if (!last || !last.info || last.info.mode !== 'arcade' || last.info.result !== 'win') return;
      btn('', 'share', '동료에게 도전장', 'chal', function () {
        shareOffer(ID, last.info.stage || 1, 1, Math.max(1000, (last.info.plies || 10) * 800));
      });
    }); } catch (e) {}
    try { if (window.Meta && Meta.onBack) Meta.onBack(function () { return closeTop(); }); } catch (e) {}
    try { var mq = new URLSearchParams(location.search); if (mq.get('min') === '1') rawTimeout(function () { if (mq.get('go') === '1' && MIN.some(function (r) { return r[0] === ID; })) playMin(ID, mq.get('hint') === '1'); else openList(); }, 500); } catch (e) {}
    readChal();
  }
  // window.Office 를 boot() 보다 먼저 둔다: 웹 빌드(defer)에서는 boot() 가 바로 돌며 모드 화면을 다시 그리는데,
  // 그때 Office 가 없으면 레이팅전 줄에 연봉 대신 '시작'이 나왔다 (원카드처럼 나중에 다시 그릴 일이 없는 게임에서 보였다).
  window.Office = { pay: pay, payText: payText, payDelta: payDelta, titleOf: titleOf, foldDaily: foldDaily, commuteBrief: commuteBrief, bossOn: bossOn, holding: holding, closeTop: closeTop, nudge: nudge, paintHome: paintHome, openList: openList,
    demoCompare: function () { window.__officeLast = { solved: 1, ms: 5200 }; compare(['chess', '3', '1', '3100']); },
    demoCaught: function () { caught(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

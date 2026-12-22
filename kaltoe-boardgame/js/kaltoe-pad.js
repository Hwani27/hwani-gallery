/* 칼퇴 보드게임 — 게임패드 연결(pad-kit.js 위에서).
 * 판 화면: 십자키·왼쪽 스틱으로 칸 이동(화면 기준 방향), A 두기(장기·체스는 고르기→옮기기), B·Start 뒤로/일시정지
 * 메뉴·창: 십자키로 버튼 이동, A 결정, B 뒤로 */
(function () {
  'use strict';
  if (!window.PadKit) return;
  var lastT = 0, lastDir = '';
  function board() { var b = window.__kbBoard; return b && b.live() ? b : null; }
  function modalOpen() {
    // 결과 창·시트·규칙 같은 덮개가 떠 있으면 판 대신 메뉴 이동을 써요.
    var sel = '.sheet.show,.modal.show,.result.show,#resultModal.show,.rules-layer,.story-layer.show,[role="dialog"]';
    var list = document.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) { var r = list[i].getBoundingClientRect(); if (r.width > 40 && r.height > 40 && getComputedStyle(list[i]).visibility !== 'hidden') return true; }
    return false;
  }
  var ko = !window.I18N || I18N.lang === 'ko';
  PadKit.start({
    lang: ko ? 'ko' : 'en',
    hint: { ko: '십자키 칸 이동 · A 두기 · X 힌트 · Y 무르기', en: 'D-pad move · A place · X hint · Y undo' },
    inGame: function () { return !!board() && !modalOpen(); },
    onFrame: function (pad, edge, held, up) {
      var b = board(); if (!b) return;
      var ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
      var dir = held(12) || ay < -0.6 ? 'U' : held(13) || ay > 0.6 ? 'D' : held(14) || ax < -0.6 ? 'L' : held(15) || ax > 0.6 ? 'R' : '';
      var now = performance.now();
      if (dir && (dir !== lastDir || now - lastT > 170)) {
        b.move(dir === 'U' ? 1 : dir === 'D' ? -1 : 0, dir === 'R' ? 1 : dir === 'L' ? -1 : 0);
        lastT = now + (dir !== lastDir ? 140 : 0);
      }
      lastDir = dir;
      if (edge(0)) { if (!b.on) b.move(0, 0); else b.pick(); }
      if (edge(1) || edge(9)) { PadKit.key('keydown', 'Escape', 'Escape'); try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); } catch (e) {} }
    }
  });
})();

if (window.PadKit) PadKit.awake(function () { var b = window.__kbBoard; return !!(b && b.live()); });

/* 판 단축키(PC 키보드 · 패드): Z·Backspace 또는 패드 Y = 무르기, H 또는 패드 X = 힌트.
 * 판이 화면에 있을 때만 동작하고, 입력창에 쓰는 중에는 가로채지 않아요. */
(function () {
  'use strict';
  function btn(kind) { return document.querySelector('button[onclick$=".' + kind + '()"], #' + kind + 'Btn'); }
  function fire(kind) { var b = btn(kind); if (b && !b.disabled) { b.click(); return true; } return false; }
  window.addEventListener('keydown', function (e) {
    var bd = window.__kbBoard; if (!bd || !bd.live() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target; if (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]')) return;
    if (e.code === 'KeyZ' || e.code === 'Backspace') { if (fire('undo')) e.preventDefault(); }
    else if (e.code === 'KeyH') { if (fire('hint')) e.preventDefault(); }
  });
  var prev = [];
  function poll() {
    requestAnimationFrame(poll);
    var bd = window.__kbBoard; if (!bd || !bd.live()) return;
    var pads = navigator.getGamepads ? navigator.getGamepads() : []; var p = null;
    for (var i = 0; i < pads.length; i++) if (pads[i] && pads[i].connected) { p = pads[i]; break; }
    if (!p) return;
    [2, 3].forEach(function (i) { var on = !!(p.buttons[i] && p.buttons[i].pressed); if (on && !prev[i]) fire(i === 3 ? 'undo' : 'hint'); prev[i] = on; });
  }
  window.addEventListener('gamepadconnected', function () { if (!poll.on) { poll.on = 1; requestAnimationFrame(poll); } });
})();

/* 화면 낭독기로 판 읽기: 방향키로 옮긴 칸에 무엇이 있는지와 방금 둔 수를 보이지 않는 안내 칸(aria-live)에 적어요.
 * 낭독기가 이 글을 소리 내어 읽어요. 화면 모양과 놓는 방법은 그대로예요. */
(function () {
  'use strict';
  var A = { omok: function () { return Omok; }, othello: function () { return Othello; }, janggi: function () { return Janggi; }, baduk: function () { return Baduk; }, chess: function () { return ChessApp; } };
  var CH = ['', '폰', '나이트', '비숍', '룩', '퀸', '킹'], el = null, game = '', plies = -1;
  function G(id) { try { return A[id] ? A[id]() : null; } catch (e) { return null; } }
  function cur() {
    if (window.GAME_ID) return window.GAME_ID;
    var s = document.querySelector('.screen.active'); return s && A[s.id] ? s.id : '';
  }
  function say(parts) {
    if (!el) { el = document.createElement('div'); el.id = 'boardVoice'; el.setAttribute('aria-live', 'polite'); el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none'; document.body.appendChild(el); }
    el.textContent = '';
    // 조각마다 따로 넣어야 다른 언어에서도 하나씩 번역돼요
    parts.forEach(function (t) { if (!t) return; var s = document.createElement('span'); s.textContent = t; el.appendChild(s); el.appendChild(document.createTextNode(' ')); });
  }
  function where(id, r, c, g) {
    if (id === 'janggi') return (r + 1) + '-' + (c + 1);
    if (id === 'chess') return String.fromCharCode(65 + c) + (8 - r);
    if (id === 'othello') return String.fromCharCode(65 + c) + (8 - r);   // 힌트 안내와 같은 이름
    if (id === 'baduk') return 'ABCDEFGHJKLMNOPQRST'[c] + ((g.size ? g.size() : 19) - r);
    return String.fromCharCode(65 + c) + (15 - r);
  }
  function what(id, b, r, c) {
    if (id === 'chess' || id === 'janggi') {
      var v = b[r * (id === 'chess' ? 8 : 9) + c]; if (!v) return ['빈칸'];
      return id === 'chess' ? [v & 8 ? '검은색' : '은색', CH[v & 7]] : [v & 8 ? '한' : '초', JG[v & 7]];
    }
    var s = Array.isArray(b[0]) ? b[r][c] : b[r * Math.round(Math.sqrt(b.length)) + c];
    return [s === 1 ? '흑' : s === 2 ? '백' : '빈칸'];
  }
  var JG = ['', '궁', '사', '상', '마', '차', '포', '졸'];
  function boardOf(id, g) { return id === 'chess' ? g.engineState().board : g.board(); }
  function cell() {
    var k = window.__kbBoard, id = cur(), g = G(id), at = k && k.live() && k.at; if (!g || !at) return;
    try { var b = boardOf(id, g); if (b) say([where(id, at[0], at[1], g)].concat(what(id, b, at[0], at[1]))); } catch (e) {}
  }
  function last(id, g) {
    try {
      var D = g.reviewData(), m = D.moves[D.moves.length - 1]; if (!m) return;
      var b = boardOf(id, g), n = D.moves.length - 1, p = m.played, w;
      if (id === 'chess' || id === 'janggi') {
        var W = id === 'chess' ? 8 : 9, f = p & (id === 'chess' ? 63 : 127), t = id === 'chess' ? (p >> 6) & 63 : p >> 7; if (p < 0 || f === t) return;
        w = what(id, b, (t / W) | 0, t % W).concat([where(id, (f / W) | 0, f % W, g) + ' → ' + where(id, (t / W) | 0, t % W, g)]);
      } else {
        if (p < 0) return;
        var N = id === 'omok' ? 15 : id === 'othello' ? 8 : D.N; w = [m.toPlay === 1 ? '흑' : '백', where(id, (p / N) | 0, p % N, g)];
      }
      say([(n + 1) + '.'].concat(w));
    } catch (e) {}
  }
  window.addEventListener('keydown', function (e) { if (/^Arrow/.test(e.key)) setTimeout(cell, 0); });
  setInterval(function () {
    if (document.hidden || document.body.classList.contains('tg-reviewing')) return;
    var id = cur(), g = G(id); if (!g || !g.state || !g.reviewData) return;
    var st; try { st = g.state(); } catch (e) { return; }
    var n = st && st.mode && st.mode !== 'puzzle' ? st.plies | 0 : 0;
    if (id !== game) { game = id; plies = n; return; }
    if (n > plies) last(id, g); plies = n;
  }, 700);
})();

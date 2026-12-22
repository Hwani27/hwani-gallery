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

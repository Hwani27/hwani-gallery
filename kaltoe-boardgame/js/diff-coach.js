/* 칼퇴 보드 — 난이도 코치 (v2026-12-22)
 * CPU 대국에서 같은 난이도로 3연승하면 결과 카드에 「더 어렵게 도전」,
 * 3연패하면 「조금 쉽게 하기」 버튼을 띄우고, 누르면 그 난이도로 바로 새 판을 시작해요.
 * 상태: localStorage 'kaltoe_dc' = { <게임ID>: { lv, w, l } }
 */
(function () {
  'use strict';
  if (!window.Meta || !Meta.onEnd || !Meta.addResultButton) return;
  var KEY = 'kaltoe_dc';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function store(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function game() {
    try {
      switch (Meta.ID) {
        case 'omok': return typeof Omok !== 'undefined' ? Omok : null;
        case 'janggi': return typeof Janggi !== 'undefined' ? Janggi : null;
        case 'baduk': return typeof Baduk !== 'undefined' ? Baduk : null;
        case 'uno': return typeof Uno !== 'undefined' ? Uno : null;
        case 'othello': return typeof Othello !== 'undefined' ? Othello : null;
      }
    } catch (e) {}
    return null;
  }
  function go(lv) {
    var all = load(); all[Meta.ID] = { lv: lv, w: 0, l: 0 }; store(all);
    try { if (window.UIX && UIX.closeResult) UIX.closeResult(true); } catch (e) {}
    if (Meta.ID === 'chess') {
      var mb = document.querySelector('#menuBtn'); if (!mb) return; mb.click();
      setTimeout(function () {
        var c = document.querySelector('#modeCards [data-mode="cpu"]'); if (c) c.click();
        setTimeout(function () { var d = document.querySelector('#diffBox [data-diff="' + lv + '"]'); if (d) d.click(); }, 60);
      }, 60);
      return;
    }
    var G = game();
    try { if (G && G.startCpu) G.startCpu(lv); else if (G && G.start) G.start('cpu', lv); } catch (e) { console.error(e); }
  }
  Meta.onEnd(function (info) {
    if (!info || info.mode !== 'cpu') return;
    var lv = +info.level; if (!(lv >= 1 && lv <= 3)) return;
    var all = load(), s = all[Meta.ID];
    if (!s || s.lv !== lv) s = { lv: lv, w: 0, l: 0 };
    if (info.result === 'win') { s.w++; s.l = 0; } else if (info.result === 'lose') { s.l++; s.w = 0; }
    all[Meta.ID] = s; store(all);
  });
  Meta.addResultButton(function (R, btn, last) {
    if (!last || !last.info || last.info.mode !== 'cpu') return;
    var s = load()[Meta.ID]; if (!s || s.lv !== +last.info.level) return;
    if (s.w >= 3 && s.lv < 3) btn('', 'play', '더 어렵게 도전', 'diffup', function () { go(s.lv + 1); });
    else if (s.l >= 3 && s.lv > 1) btn('', 'play', '조금 쉽게 하기', 'diffdown', function () { go(s.lv - 1); });
  });
  window.__diffCoach = { load: load, go: go };
})();

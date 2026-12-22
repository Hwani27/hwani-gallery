/* ===== 오늘의 목표 3개 (2026-12-22) =====
   하루(KST)마다 목표 3개: '오늘 3판 두기'는 늘 있고, 나머지 2개는 날짜로 골라요(모든 게임에서 같은 목표).
   여섯 게임 어디서 해도 함께 쌓이고, 목표 하나를 채울 때마다 코인 +20, 셋 다 채우면 +30 더.
   저장: localStorage 'kaltoe_goals' { day, play, win, cpuWin, games:[], puzzle, done:[] } */
(function () {
  'use strict';
  if (!window.Meta || window.__dailyGoals) return;
  window.__dailyGoals = 1;
  var KEY = 'kaltoe_goals';
  var POOL = {
    play: { t: '오늘 3판 두기', n: 3 },
    win: { t: '아무 게임에서 1번 이기기', n: 1 },
    cpuWin: { t: 'CPU 상대로 2번 이기기', n: 2 },
    games: { t: '서로 다른 게임 2종 하기', n: 2 },
    puzzle: { t: '출퇴근 문제 1개 풀기', n: 1 }
  };
  var EXTRA = ['win', 'cpuWin', 'games', 'puzzle'];
  function day() { try { return Meta.kstKey ? Meta.kstKey() : new Date().toISOString().slice(0, 10); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function pick(dk) {
    var h = 0; for (var i = 0; i < dk.length; i++) h = (h * 31 + dk.charCodeAt(i)) >>> 0;
    var ia = h % 4, ib = (ia + 1 + ((h >>> 3) % 3)) % 4;
    return ['play', EXTRA[ia], EXTRA[ib]];
  }
  function load() {
    var dk = day(), s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!s || s.day !== dk) s = { day: dk, play: 0, win: 0, cpuWin: 0, games: [], puzzle: 0, done: [] };
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function val(s, id) { return id === 'games' ? (s.games || []).length : (s[id] || 0); }
  function check(s) {
    var ids = pick(s.day), got = 0;
    ids.forEach(function (id) {
      if (s.done.indexOf(id) < 0 && val(s, id) >= POOL[id].n) {
        s.done.push(id); got++;
        try { Meta.addPoints(20); Meta.toast('🎯 오늘의 목표 달성! +20 코인'); } catch (e) {}
      }
    });
    if (got && s.done.length === 3 && s.done.indexOf('all') < 0) {
      s.done.push('all');
      try { Meta.addPoints(30); setTimeout(function () { Meta.toast('🏆 오늘의 목표를 모두 채웠어요! +30 코인'); }, 1600); } catch (e) {}
    }
    save(s);
    try { Meta.renderHub(); } catch (e) {}
  }
  Meta.onEnd(function (info) {
    var s = load();
    s.play++;
    if (info && info.result === 'win') { s.win++; if (info.mode === 'cpu') s.cpuWin++; }
    var g = Meta.ID || window.GAME_ID || '';
    if (g && s.games.indexOf(g) < 0) s.games.push(g);
    check(s);
  });
  var orig = Meta.markDailySolved;
  if (typeof orig === 'function') Meta.markDailySolved = function () { var r = orig.apply(this, arguments); var s = load(); s.puzzle = 1; check(s); return r; };
  Meta.addHubPart({
    act: 'goals',
    html: function () {
      var s = load(), ids = pick(s.day), n = 0;
      var li = ids.map(function (id) {
        var ok = s.done.indexOf(id) >= 0; if (ok) n++;
        var v = Math.min(val(s, id), POOL[id].n);
        return '<li class="' + (ok ? 'ok' : '') + '"><i>' + (ok ? '✓' : '') + '</i><span>' + POOL[id].t + '</span><em>' + v + '/' + POOL[id].n + '</em></li>';
      }).join('');
      return '<div class="tg-goals"><div class="tg-goals-h"><b>오늘의 목표</b><small>' + n + '/3</small></div><ul>' + li + '</ul></div>';
    },
    click: function () {}
  });
})();

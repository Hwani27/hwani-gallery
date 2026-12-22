/* ===== 사내 주간 리그 (2026-12-23) — 같은 기기 기록 =====
   한 주(월~일, KST) 동안 여섯 게임에서 얻은 점수로 잼 회사 동료 10명과 순위를 겨룬다. 서버 없이 이 기기 안에서만 돈다.
   점수: 한 판 끝내면 1, 비기면 2, 이기면 3, 7단계 이상 상대를 이기면 5.
   동료 점수는 주마다 정해진 값이 요일·시간에 따라 차오르는 가상 점수다 (화면에도 그렇게 적는다).
   저장: localStorage 'kaltoe_league' { wk, p, w, g, last:{wk,rank,p,coin} } — 다른 저장은 건드리지 않는다. */
(function () {
  'use strict';
  if (!window.Meta || window.League) return;
  var KEY = 'kaltoe_league';
  var BASE = [6, 10, 16, 23, 31, 40, 50, 62, 76, 92];
  function week() { return Math.floor((Meta.dayNumber() + 3) / 7); }                 // 월요일 시작
  function frac() { var ms = Date.now() + 9 * 3600e3 + 3 * 864e5; return (ms % (7 * 864e5)) / (7 * 864e5); }
  function rnd(a, b) { var h = (a * 2654435761 ^ b * 1597334677) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; }
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function rivals(wk, f) {
    return BASE.map(function (b, i) {
      var c = window.Characters && Characters.ofStrength ? Characters.ofStrength(i + 1) : null;
      var goal = b * (0.75 + rnd(wk, i + 1) * 0.5), e = 0.8 + rnd(wk, i + 51) * 0.6;
      return { id: i + 1, nm: c ? c.name : 'CPU ' + (i + 1), p: Math.floor(goal * Math.pow(f, e)) };
    });
  }
  function table(wk, f, mine) {
    var a = rivals(wk, f); a.push({ me: 1, nm: '나', p: mine });
    a.sort(function (x, y) { return y.p - x.p || (x.me ? -1 : y.me ? 1 : y.id - x.id); });   // 같은 점수면 내가 위
    return a;
  }
  function rankOf(t) { for (var i = 0; i < t.length; i++) if (t[i].me) return i + 1; return t.length; }
  function prize(r) { return r === 1 ? 100 : r <= 3 ? 60 : r <= 5 ? 30 : 10; }
  // 주가 바뀌었으면 지난주를 마감하고 상을 준다 (한 판이라도 둔 주만)
  function roll() {
    var s = read(), wk = week();
    if (s.wk === wk) return s;
    var done = null;
    if (s.wk !== undefined && s.wk < wk && s.p > 0) { var r = rankOf(table(s.wk, 1, s.p)); done = { wk: s.wk, rank: r, p: s.p, coin: prize(r) }; }
    s = { wk: wk, p: 0, w: 0, g: 0, last: done || (s.last && s.last.wk === wk - 1 ? s.last : null) };
    write(s);
    if (done) { try { Meta.addPoints(done.coin); setTimeout(function () { Meta.toast('🏆 지난주 리그 ' + done.rank + '위! +' + done.coin + ' 코인', 3200); }, 1200); } catch (e) {} }
    return s;
  }
  Meta.onEnd(function (info) {
    if (!info || !(info.mode === 'cpu' || info.mode === 'arcade')) return;
    var s = roll(), before = rankOf(table(s.wk, frac(), s.p));
    var lv = info.mode === 'arcade' ? info.stage : info.level > 10 ? info.level - 10 : { 1: 2, 2: 5, 3: 9 }[info.level] || 0;
    s.g++; if (info.result === 'win') s.w++;
    s.p += info.result === 'win' ? (lv >= 7 ? 5 : 3) : info.result === 'draw' ? 2 : 1;
    write(s);
    var after = rankOf(table(s.wk, frac(), s.p));
    if (after < before) setTimeout(function () { Meta.toast('📈 주간 리그 ' + after + '위로 올랐어요', 2400); }, 3600);
  });
  function left() {
    var m = Math.max(1, Math.round((1 - frac()) * 7 * 24 * 60)), dd = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
    return dd ? dd + '일 ' + h + '시간 남음' : h ? h + '시간 남음' : m + '분 남음';
  }
  function open() {
    var s = roll(), t = table(s.wk, frac(), s.p), me = rankOf(t), up = me > 1 ? t[me - 2] : null;
    var h = '<div class="lg-top"><div><small>내 순위</small><b>' + me + '위</b></div><div><small>내 점수</small><b>' + s.p + '점</b></div><div><small>이번 주</small><b class="lg-left">' + left() + '</b></div></div>';
    h += '<p class="tg-note">' + (up ? '<span>' + Math.max(1, up.p - s.p) + '점만 더 얻으면 순위가 올라요.</span>' : '<span>1위예요! 일요일 밤까지 지키면 100코인을 받아요.</span>') + '</p>';
    if (s.last) h += '<p class="tg-note lg-last"><span>지난주 ' + s.last.rank + '위 · ' + s.last.p + '점 · 코인 +' + s.last.coin + '</span></p>';
    h += '<ol class="lg-list">' + t.map(function (r, i) {
      return '<li class="' + (r.me ? 'me' : '') + (i < 3 ? ' top' : '') + '"><i>' + (i + 1) + '</i><canvas width="40" height="48" data-r="' + (r.me ? 0 : r.id) + '" aria-hidden="true"></canvas><b>' + r.nm + '</b><em>' + r.p + '점</em></li>';
    }).join('') + '</ol>';
    h += '<p class="tg-note">판을 끝내면 1점, 비기면 2점, 이기면 3점, 7단계 이상 상대를 이기면 5점이에요. 월요일 0시에 새로 시작해요.</p>';
    h += '<p class="tg-note">상: 1위 100 · 2~3위 60 · 4~5위 30 · 그 밖에 10코인. 동료 점수는 이 기기 안에서 정해지는 가상 점수예요.</p>';
    var box = document.createElement('div'); box.className = 'lg'; box.innerHTML = h;
    Meta.sheet('🏆 사내 주간 리그', box);
    if (window.Cast3D) box.querySelectorAll('canvas').forEach(function (cv) {
      var n = +cv.dataset.r || Math.max(1, Math.min(10, (Meta.data && Meta.data.growth && Meta.data.growth.career) || 1));
      try { Cast3D.draw2d(cv, n); } catch (e) {}
    });
  }
  window.League = { open: open, state: function () { return roll(); }, rank: function () { var s = roll(); return rankOf(table(s.wk, frac(), s.p)); }, table: table, _rnd: rnd };
  Meta.addHubPart({
    act: 'league',
    html: function () {
      var s = roll(), r = rankOf(table(s.wk, frac(), s.p));
      return '<button type="button" class="tg-daily lg-row" data-act="league"><span class="tg-d-ic">🏆</span><span class="tg-d-t"><b>사내 주간 리그</b><small>' + (s.g ? '<span>' + r + '위 · ' + s.p + '점</span>' : '<span>이번 주 첫 판을 두면 순위에 올라요</span>') + '</small></span><span class="tg-d-st">' + left() + '</span></button>';
    },
    click: open
  });
})();

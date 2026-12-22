/* ===== 올해의 기록 · 연말 정산 (2026-12-23) =====
   여섯 게임을 합쳐 한 해(KST) 동안 둔 판을 모아 보여준다: 판수·승률·달마다 둔 판·가장 많이 둔 게임·상대.
   저장: localStorage 'kaltoe_year' { "2026": { g:{omok:{w,l,d}}, o:{"omok:잼부장":{w,l,d}}, m:[12칸], days, last, best, run } }
   새로 쌓는 기록이라 기존 전적은 바꾸지 않는다. 앱이 나온 2026년만 이미 쌓인 전적으로 첫 값을 채운다. */
(function () {
  'use strict';
  if (!window.Meta || window.YearEnd) return;
  var KEY = 'kaltoe_year', FIRST = 2026;
  var GN = { omok: '오목', othello: '오셀로', janggi: '장기', baduk: '바둑', chess: '체스', uno: '원카드' };
  function today() { return Meta.kstKey(); }
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function blank() { return { g: {}, o: {}, m: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], days: 0, last: '', best: 0, run: 0 }; }
  function wld(r) { return { w: (r && r.w) || 0, l: (r && r.l) || 0, d: (r && r.d) || 0 }; }
  function rl(r) { return r.w + '승 ' + r.l + '패' + (r.d ? ' ' + r.d + '무' : ''); }
  function n(r) { return r.w + r.l + r.d; }
  // 그해 칸을 가져온다. 2026년에 처음이면 지금까지의 전적으로 채운다 (seeded)
  function year(all, y) {
    if (all[y]) return { s: all[y], fresh: false };
    var s = blank(), seeded = false;
    if (+y === FIRST) {
      var rec = Meta.records(), by = rec.byGame || {}, op = rec.byOpp || {};
      Object.keys(by).forEach(function (k) { s.g[k] = wld(by[k]); if (n(s.g[k])) seeded = true; s.best = Math.max(s.best, by[k].bestStreak || 0); });
      Object.keys(op).forEach(function (k) { s.o[k] = wld(op[k]); });
      if (Object.keys(s.g).reduce(function (a, k) { return a + n(s.g[k]); }, 0) > 1) s.seeded = 1;
    }
    all[y] = s;
    return { s: s, fresh: seeded };
  }
  function add(map, key, res) { var r = map[key] = wld(map[key]); if (res === 'win') r.w++; else if (res === 'lose') r.l++; else r.d++; }
  Meta.onEnd(function (info) {
    if (!info) return;
    var all = read(), dk = today(), y = dk.slice(0, 4), t = year(all, y), s = t.s;
    if (!t.fresh) {                                    // 방금 채운 값에는 이번 판이 이미 들어 있다
      add(s.g, Meta.ID, info.result);
      var c = window.Characters && Characters.ofStrength, who = null;
      if (c && info.mode === 'arcade') who = c(info.stage || 1);
      else if (c && info.mode === 'cpu' && info.level > 10) who = c(info.level - 10);
      if (who) add(s.o, Meta.ID + ':' + who.name, info.result);
    }
    s.m[+dk.slice(5, 7) - 1]++;
    if (s.last !== dk) { s.days++; s.last = dk; }
    if (info.mode === 'cpu' || info.mode === 'arcade') {
      if (info.result === 'win') { s.run++; if (s.run > s.best) s.best = s.run; } else if (info.result === 'lose') s.run = 0;
    }
    write(all);
  });
  // 그해를 한마디로
  function award(tot, played, top) {
    var c = n(tot), rate = c ? tot.w / c : 0;
    if (!c) return ['신입 대기 중', '아직 올해 둔 판이 없어요. 한 판이면 정산이 시작돼요.'];
    if (c >= 200) return ['올해의 야근왕', '200판을 넘겼어요. 회사 불은 늘 이 자리가 껐어요.'];
    if (c >= 20 && rate >= .7) return ['올해의 에이스', '열 판 중 일곱 판을 넘게 이겼어요.'];
    if (played >= 5) return ['만능 사원', '다섯 게임이 넘는 부서를 두루 거쳤어요.'];
    if (c >= 20 && top && n(top.r) / c >= .7) return ['한 우물 전문가', '한 게임을 깊게 팠어요.'];
    if (c >= 10 && tot.l > tot.w) return ['불굴의 사원', '져도 다시 앉았어요. 내년이 기대돼요.'];
    if (c >= 10) return ['성실 사원', '꾸준히 자리를 지켰어요.'];
    return ['수습 사원', '이제 막 자리를 잡았어요.'];
  }
  function sum(y) {
    var all = read(), s = year(all, y).s, tot = { w: 0, l: 0, d: 0 }, top = null, played = 0, foe = null, prey = null;
    Object.keys(s.g).forEach(function (k) {
      var r = s.g[k]; if (!n(r) || !GN[k]) return;
      played++; tot.w += r.w; tot.l += r.l; tot.d += r.d;
      if (!top || n(r) > n(top.r)) top = { id: k, r: r };
    });
    Object.keys(s.o).forEach(function (k) {
      var r = s.o[k], nm = k.slice(k.indexOf(':') + 1), g = k.slice(0, k.indexOf(':'));
      if (!/^잼/.test(nm) || !GN[g]) return;
      if (r.l && (!foe || r.l > foe.r.l)) foe = { nm: nm, g: g, r: r };
      if (r.w && (!prey || r.w > prey.r.w)) prey = { nm: nm, g: g, r: r };
    });
    return { s: s, tot: tot, top: top, played: played, foe: foe, prey: prey, award: award(tot, played, top) };
  }
  function years() {
    var now = today().slice(0, 4), a = Object.keys(read()).filter(function (y) { return /^20\d\d$/.test(y); });
    if (a.indexOf(now) < 0) a.push(now);
    return a.sort();
  }
  function open(y) {
    y = String(y || today().slice(0, 4));
    var q = sum(y), c = n(q.tot), rate = c ? Math.round(q.tot.w / c * 100) : 0, ys = years();
    var row = function (t, v, s) { return '<div class="tg-row ye-row"><span class="t"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><em class="tg-rb">' + v + '</em></div>'; };
    var h = '';
    if (ys.length > 1) h += '<div class="ye-years" role="tablist">' + ys.map(function (k) { return '<button type="button" role="tab" aria-selected="' + (k === y) + '" data-y="' + k + '"' + (k === y ? ' class="on"' : '') + '>' + k + '년</button>'; }).join('') + '</div>';
    h += '<div class="ye-card"><small>올해의 칭호</small><b>' + q.award[0] + '</b><p>' + q.award[1] + '</p></div>';
    h += '<div class="ye-nums"><div><b>' + c.toLocaleString() + '</b><small>둔 판</small></div><div><b>' + rate + '%</b><small>승률</small></div><div><b>' + q.s.best + '</b><small>최고 연승</small></div></div>';
    if (q.top) h += row('가장 많이 둔 게임', n(q.top.r) + '판', GN[q.top.id]);
    if (q.prey) h += row('가장 많이 이긴 상대', rl(q.prey.r), '<span>' + GN[q.prey.g] + '</span> · <span>' + q.prey.nm + '</span>');
    if (q.foe) h += row('가장 고전한 상대', rl(q.foe.r), '<span>' + GN[q.foe.g] + '</span> · <span>' + q.foe.nm + '</span>');
    var mx = Math.max.apply(null, q.s.m), tracked = q.s.m.reduce(function (a, b) { return a + b; }, 0);
    if (tracked) {
      h += '<p class="tg-note"><b>달마다 둔 판</b></p><div class="ye-bars" role="img" aria-label="달마다 둔 판">' + q.s.m.map(function (v, i) {
        return '<div><em>' + (v || '') + '</em><i style="height:' + (v ? Math.max(6, Math.round(v / mx * 64)) : 2) + 'px"' + (v && v === mx ? ' class="hi"' : '') + '></i><small>' + (i + 1) + '</small></div>';
      }).join('') + '</div>';
    }
    if (q.s.seeded) h += '<p class="tg-note">달마다 둔 판은 이 화면이 생긴 뒤부터 세요. 나머지는 지금까지의 전적을 모두 담았어요.</p>';
    if (c) h += '<button type="button" class="ye-share">자랑하기</button>';
    var box = document.createElement('div'); box.className = 'ye'; box.innerHTML = h;
    box.querySelectorAll('[data-y]').forEach(function (b) { b.onclick = function () { open(b.dataset.y); }; });
    var sh = box.querySelector('.ye-share');
    if (sh) sh.onclick = function () { Meta.share('칼퇴 보드게임 ' + y + '년 정산: ' + c + '판, 승률 ' + rate + '%'); };
    Meta.sheet('🧾 ' + y + '년 연말 정산', box);
  }
  // 12월과 1월에는 전적 칸에서 바로 보이게
  function season() { var m = +today().slice(5, 7); return m === 12 || m === 1; }
  function yearToShow() { var k = today(); if (+k.slice(5, 7) === 1) { var p = String(+k.slice(0, 4) - 1); if (read()[p]) return p; } return k.slice(0, 4); }
  window.YearEnd = { open: function (y) { open(y || yearToShow()); }, season: season, sum: sum };
})();

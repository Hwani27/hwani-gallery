/* 지금 바로 점프 — Phase 2 : 스타 코인 · 타임어택 메달 · 0.3초 즉시 리셋 · 동적 사운드/연출 (v6.9.12)
 *
 * index.html (ko) 과 en.html (en) 이 함께 부르는 공용 스크립트입니다.
 * 게임 본체(BlockAction 클로저)는 아래 5개 지점에서만 이 파일을 호출합니다.
 *   JP2.onStage(def, L, group, save, saveSave)  — 스테이지 월드 생성 직후
 *   JP2.tick(pl, G, L, state)                   — 플레이 틱(코인 판정 직후)
 *   JP2.onFinish(def, G, save, L)               — 클리어 정산(saveSave 직전)
 *   JP2.onOver(kind, el, info, def, G, save)    — 결과/일시정지 오버레이 표시 직후
 *   JP2.onSelect(el, save, STAGES)              — 스테이지 선택 화면 갱신 직후
 *   window.__JP2H.restart()                     — 즉시 재시작(호스트)
 *
 * 기능
 *  1) 스타 코인 3개/스테이지 (전 29스테이지): 타일 지형을 읽어 "도달 가능한 발판 위 점프 위치"에만
 *     자동 배치(공중 2~3칸 위). 수집 상태는 save.best[id].sc (3비트 마스크)로 저장.
 *  2) 타임어택 메달: 클리어 시간(G.clearTime)을 스테이지 기본 제한시간 대비 40%/55%/75% 목표로
 *     골드/실버/브론즈 판정 → save.best[id].medal (0~3, 최고 기록 유지) → 결과창 표시.
 *  3) 0.3초 즉시 리셋: B 키 / HUD ↻ 버튼 / 일시정지·게임오버 오버레이 버튼. 0.15초 페이드 뒤
 *     호스트 restart() 로 같은 스테이지를 인트로 없이 즉시 다시 시작하고 0.3초 안에 복귀.
 *  4) 잔여 시간 30초 미만: 초마다 경고음(남을수록 고음), 10초 미만은 0.5초마다 두 번 + 붉은 비네트·
 *     시간 표시 점멸. 스타 코인 획득 시 팡파레 + 스파클 파티클. 결과창 별·메달·스타 코인 순차 점등.
 */
(function () {
  "use strict";

  var EN = false;
  try { EN = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0; } catch (e) {}

  var T = EN ? {
    sc: "Star Coin", total: "Star Coins", medals: "Medals",
    resetTip: "Quick restart (B)", resetBtn: "\u23e9 Instant restart (B)",
    gold: "Gold", silver: "Silver", bronze: "Bronze", none: "No medal",
    taTitle: { gold: "Time Attack GOLD!", silver: "Time Attack SILVER!", bronze: "Time Attack BRONZE!", none: "No Time Attack medal yet" },
    taGoal: "Goal", taClear: "Clear", sec: "s", newMedal: "NEW!",
    scGot: "Star Coin", scAll: "Star Coins complete!",
    popSc: function (n) { return "\ud83c\udf1f Star Coin " + n + "/3"; },
    popAll: "\ud83c\udf1f All Star Coins collected!",
    hurry: "HURRY UP!", hurrySub: function (s) { return s + "s left!"; },
    rwLine: function (n, c) { return "\ud83c\udf1f " + n + " Star Coins reward: +" + c + " coins"; },
    nxLine: function (need, coin, left) { return "Next reward: " + need + " \u2192 +" + coin + " coins (" + left + " to go)"; },
    nxAll: "All Star Coin rewards claimed!",
    nowLine: function (n, c) { return "\ud83c\udf1f " + n + " Star Coins: +" + c + " coins!"; }
  } : ((window.JPL10N && window.JPL10N.starcoin) || {
    sc: "스타 코인", total: "스타 코인", medals: "메달",
    resetTip: "즉시 재시작 (B)", resetBtn: "\u23e9 즉시 재시작 (B)",
    gold: "골드", silver: "실버", bronze: "브론즈", none: "노메달",
    taTitle: { gold: "타임어택 골드!", silver: "타임어택 실버!", bronze: "타임어택 브론즈!", none: "타임어택 메달 없음" },
    taGoal: "목표", taClear: "클리어", sec: "초", newMedal: "신기록!",
    scGot: "스타 코인", scAll: "스타 코인 올컬렉션!",
    popSc: function (n) { return "\ud83c\udf1f 스타 코인 " + n + "/3"; },
    popAll: "\ud83c\udf1f 스타 코인 3개 완성!",
    hurry: "서둘러요!", hurrySub: function (s) { return "남은 시간 " + s + "초!"; },
    rwLine: function (n, c) { return "🌟 스타 코인 " + n + "개 보상: 코인 +" + c; },
    nxLine: function (need, coin, left) { return "다음 보상: " + need + "개 → 코인 +" + coin + " (" + left + "개 남음)"; },
    nxAll: "스타 코인 보상을 모두 받았어요!",
    nowLine: function (n, c) { return "🌟 스타 코인 " + n + "개 보상 +" + c + "!"; }
  });

  var MEDAL_ICON = ["", "\ud83e\udd49", "\ud83e\udd48", "\ud83e\udd47"];   // 1 bronze, 2 silver, 3 gold
  var MEDAL_KEY = ["none", "bronze", "silver", "bronze", "silver", "gold"];
  function medalKey(m) { return m >= 3 ? "gold" : m === 2 ? "silver" : m === 1 ? "bronze" : "none"; }
  function medalName(m) { return m >= 3 ? T.gold : m === 2 ? T.silver : m === 1 ? T.bronze : T.none; }

  function pop3(m) { m = m | 0; return ((m & 1) ? 1 : 0) + ((m & 2) ? 1 : 0) + ((m & 4) ? 1 : 0); }
  function $(id) { try { return document.getElementById(id); } catch (e) { return null; } }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---- 목표 시간 & 메달 판정 ---------------------------------------------
     스테이지 기본 제한시간(def.time)을 기준으로:
       골드 ≤ 40% · 실버 ≤ 55% · 브론즈 ≤ 75%  (클리어 시간 = G.clearTime, 초) */
  function medalGoals(def) {
    var t = (def && isFinite(def.time) && def.time > 0) ? def.time : 300;
    return { gold: Math.ceil(t * 0.40), silver: Math.ceil(t * 0.55), bronze: Math.ceil(t * 0.75) };
  }
  function medalFor(sec, def) {
    if (!(isFinite(sec) && sec > 0)) return 0;
    var g = medalGoals(def);
    if (sec <= g.gold) return 3;
    if (sec <= g.silver) return 2;
    if (sec <= g.bronze) return 1;
    return 0;
  }

  /* ======================================================================
     스타 코인 배치 (순수 함수)
     타일 지형(L)만 보고 결정론적으로 3곳을 고른다.
      · "설 수 있는 칸"(빈칸 2칸 + 아래 단단한 바닥)을 시작점에서 BFS 로 탐험
      · 이동 움직이는 발판(L.movers)은 가상 발판으로 포함, 점프는 최대 4칸 높이·8칸 수평
      · 그 위 2~3칸 공중(빈칸) 위치만 후보 → 스테이지를 3등분해 한 구역에 하나씩
     ====================================================================== */
  function computeStarSpots(L) {
    var W = L.W, H = L.H, t = L.t;
    function tile(x, y) { if (x < 0 || x >= W) return 1; if (y < 0) return 0; if (y >= H) return 1; return t[y * W + x]; }
    function empty(x, y) { return tile(x, y) === 0; }
    var waterX = {};
    if (L.waterRuns) for (var ri = 0; ri < L.waterRuns.length; ri++) for (var wx = L.waterRuns[ri][0]; wx <= L.waterRuns[ri][1]; wx++) waterX[wx] = 1;
    if (L.water && typeof L.water.forEach === "function") L.water.forEach(function (x) { waterX[x] = 1; });

    /* v6.9.78: 바닥 한 칸 높이(용암 위 디딤돌, y=1)도 설 수 있는 발판으로 본다 */
    function standableReal(x, y) {
      if (x < 1 || x >= W - 1) return false;
      if (y < 1 || y > H - 3) return false;
      if (!empty(x, y) || !empty(x, y + 1)) return false;
      var b = tile(x, y - 1);
      if (b === 0 || b === 4) return false;
      if (waterX[x]) return false;
      return true;
    }

    var virt = {};
    var movers = L.movers || [];
    for (var mi = 0; mi < movers.length; mi++) {
      var m = movers[mi], mw = Math.max(1, Math.round(m.w || 2));
      if (m.axis === "y") {
        for (var vx = Math.floor(m.x0); vx < Math.floor(m.x0) + mw; vx++)
          for (var vy = Math.round(m.top0); vy <= Math.round(m.top0 + m.range); vy++) virt[vx + "," + vy] = 1;
      } else {
        for (var vx2 = Math.floor(m.x0); vx2 < Math.floor(m.x0 + m.range) + mw; vx2++) virt[vx2 + "," + Math.round(m.top0)] = 1;
      }
    }
    function standable(x, y) {
      if (standableReal(x, y)) return true;
      if (virt[x + "," + y] && y >= 1 && y <= H - 3 && empty(x, y) && empty(x, y + 1)) return true;
      return false;
    }

    var startX = Math.floor(L.start[0]), startY = Math.round(L.start[1]);
    var sn = null;
    for (var d0 = 0; d0 < 10 && !sn; d0++) {
      for (var dx0 = -d0; dx0 <= d0 && !sn; dx0++) {
        var cx0 = startX + dx0;
        for (var yy0 = startY + 2; yy0 >= Math.max(1, startY - 2); yy0--) {
          if (standable(cx0, yy0)) { sn = [cx0, yy0]; break; }
        }
      }
    }
    var fallback = [
      { x: Math.floor(W * 0.22) + 0.5, y: 4.5 },
      { x: Math.floor(W * 0.50) + 0.5, y: 4.5 },
      { x: Math.floor(W * 0.78) + 0.5, y: 4.5 }
    ];
    if (!sn) return fallback;

    var vis = {};
    var q = [sn];
    vis[sn[0] + "," + sn[1]] = 1;
    function push(x, y) { var k = x + "," + y; if (!vis[k]) { vis[k] = 1; q.push([x, y]); } }

    /* v6.9.78: 도달 범위 갱신 — 실제 달리기 점프(같은 높이 ~9.5칸)·낙하 이동을 넉넉히 덮고,
       천장(1-2·1-4의 ceil 등)이 가로 점프를 막지 않도록 '지나가는 통로의 머리 위 여유'만 검사한다. */
    function jumpClear(x, y, tx, ty) {
      if (!empty(x, y + 1) || !empty(x, y + 2)) return false;
      if (!empty(tx, ty + 2)) return false;
      var a = Math.min(x, tx), b = Math.max(x, tx);
      var top = Math.max(ty + 2, y + 2);
      for (var c = a + 1; c < b; c++) {
        for (var r = y + 1; r <= top; r++) if (!empty(c, r)) return false;
      }
      return true;
    }
    function fallClear(x, y, x2, y2) {
      for (var r = y2; r < y; r++) if (!empty(x2, r)) return false;
      var a = Math.min(x, x2), b = Math.max(x, x2);
      for (var c = a; c <= b; c++) if (!empty(c, y)) return false;
      return true;
    }

    var guardQ = 0;
    while (q.length && guardQ < 40000) {
      guardQ++;
      var cur = q.shift(), x = cur[0], y = cur[1];
      for (var s = -1; s <= 1; s += 2) {
        if (standable(x + s, y)) push(x + s, y);
        if (standable(x + s, y + 1) && empty(x, y + 2) && empty(x + s, y + 2)) push(x + s, y + 1);
        if (standable(x + s, y - 1)) push(x + s, y - 1);
      }
      for (var dir = -1; dir <= 1; dir += 2) {
        for (var k = 1; k <= 9; k++) {
          var tx = x + dir * k;
          if (tx < 1 || tx >= W - 1) break;
          for (var up = 0; up <= 4; up++) {
            var ty = y + up;
            if (ty > H - 3) break;
            if (up > 0 && k > (up <= 2 ? 8 : 7)) continue;
            if (standable(tx, ty) && jumpClear(x, y, tx, ty)) push(tx, ty);
          }
        }
      }
      for (var dir2 = -1; dir2 <= 1; dir2 += 2) {
        for (var k2 = 1; k2 <= 9; k2++) {
          var fx = x + dir2 * k2;
          if (fx < 1 || fx >= W - 1) break;
          for (var fy = y - 1; fy >= 1; fy--) {
            if (standable(fx, fy) && fallClear(x, y, fx, fy)) { push(fx, fy); break; }
          }
        }
      }
      for (var dy0 = y - 1; dy0 >= 1; dy0--) {
        if (standable(x, dy0)) { push(x, dy0); break; }
      }
    }

    var goalX = L.goal ? L.goal.x : W - 8;
    var arenaX0 = L.arena ? L.arena.x0 : 99999;
    var lo = Math.max(Math.floor(L.start[0]) + 6, 8);
    var hi = Math.min(arenaX0 - 4, goalX - 5);
    if (hi - lo < 24) hi = goalX - 4;
    var span = goalX - L.start[0];

    var enemyX = (L.enemies || []).map(function (e) { return e.x; });
    var coins = L.coins || [];
    var cands = [];
    var keys = Object.keys(vis);
    for (var ki = 0; ki < keys.length; ki++) {
      var p = keys[ki].split(","), px = +p[0], py = +p[1];
      if (!standableReal(px, py)) continue;
      for (var u = 0; u < 2; u++) {
        var dy = u === 0 ? 3 : 2;
        var cy = py + dy;
        if (cy + 1 >= H) continue;
        if (!empty(px, cy) || !empty(px, cy + 1) || !empty(px, py + 2)) continue;
        if (waterX[px]) continue;
        if (px < lo || px > hi) continue;
        var sc = dy === 3 ? 3 : 1;
        if (py >= 3) sc += 2;
        var floor = tile(px, py - 1);
        if (floor === 2 || floor === 3) sc += 2;
        var nearEnemy = false;
        for (var ei = 0; ei < enemyX.length; ei++) if (Math.abs(enemyX[ei] - (px + 0.5)) < 1.6) { nearEnemy = true; break; }
        if (nearEnemy) sc -= 2;
        var nearCoin = false;
        for (var ci = 0; ci < coins.length; ci++) if (Math.abs(coins[ci].x - (px + 0.5)) < 1.5 && Math.abs(coins[ci].y - (cy + 0.5)) < 1.5) { nearCoin = true; break; }
        if (nearCoin) sc -= 1.5;
        if (!standableReal(px - 1, py) && !standableReal(px + 1, py)) sc += 1;
        var hh = (px * 2654435761) >>> 0; sc += ((hh % 1000) / 1000) * 0.4;
        cands.push({ x: px, cy: cy, sy: py, score: sc, pen: (nearEnemy ? 3 : 0) + (nearCoin ? 2 : 0) });
      }
    }

    /* v6.9.78: 3등분 구간의 '최고 점수'가 아니라 진행률 목표점(초반 25% · 중반 55% · 후반 82%)에
       가장 가까운 후보를 하나씩 고른다. 보스 아레나가 있으면 후반 목표는 아레나 바로 앞(hi)으로 당긴다. */
    var targets = [L.start[0] + span * 0.25, L.start[0] + span * 0.55, L.start[0] + span * 0.82];
    targets[2] = Math.min(targets[2], hi - 1);
    targets[1] = Math.min(targets[1], targets[2] - Math.max(8, span * 0.12));
    targets[0] = Math.min(targets[0], targets[1] - Math.max(8, span * 0.12));
    targets[0] = Math.max(targets[0], lo);
    var minGap = Math.max(8, span * 0.12);
    var picked = [];
    for (var ti = 0; ti < 3; ti++) {
      var target = targets[ti], best = null, bestD = 1e9, c2, pi;
      for (var ci2 = 0; ci2 < cands.length; ci2++) {
        c2 = cands[ci2];
        var clash = false;
        for (pi = 0; pi < picked.length; pi++) if (Math.abs(picked[pi].x - c2.x) < minGap) { clash = true; break; }
        if (clash) continue;
        var dd = Math.abs(c2.x - target) + (c2.pen || 0) - c2.score * 0.05;
        if (dd < bestD) { bestD = dd; best = c2; }
      }
      if (!best) {
        for (var ci3 = 0; ci3 < cands.length; ci3++) {
          c2 = cands[ci3];
          var cl3 = false;
          for (pi = 0; pi < picked.length; pi++) if (Math.abs(picked[pi].x - c2.x) < 4) { cl3 = true; break; }
          if (cl3) continue;
          var dd3 = Math.abs(c2.x - target) + (c2.pen || 0) - c2.score * 0.05;
          if (dd3 < bestD) { bestD = dd3; best = c2; }
        }
      }
      if (best) picked.push(best);
    }
    var guard = 0;
    while (picked.length < 3 && guard++ < 50) {
      var fx2 = Math.round(lo + (hi - lo) * (picked.length + 0.5) / 3);
      var fyy = 2;
      for (var sy2 = H - 3; sy2 >= 1; sy2--) { if (standableReal(fx2, sy2)) { fyy = sy2; break; } }
      picked.push({ x: fx2, cy: fyy + 2, sy: fyy, score: -1, pen: 0 });
    }
    picked.sort(function (a, b) { return a.x - b.x; });
    return picked.map(function (c) { return { x: c.x + 0.5, y: c.cy + 0.5, sy: c.sy }; });
  }

  /* ---- 상태 ---------------------------------------------------------------- */
  var S = {
    def: null, L: null, group: null, save: null, saveSave: null, stageId: null,
    mask: 0, medalSnap: 0, coins: [], sparks: [], assets: null,
    t: 0, lastTL: -1, hurry: 0, restarting: false, popT: 0, cssDone: false, booted: false
  };
  var HOST = function () { try { return window.__JP2H || null; } catch (e) { return null; } };

  /* ---- 사운드 (AFX 출력 버스를 쓴다 → 음소거 설정을 그대로 따름) ----------
     주의: 여기서 새 AudioContext 를 만들지 않는다(AFX.ac 호출 금지). 게임 본체가 이미
     띄운 컨텍스트가 running 일 때만 소리를 얹는다 — 오디오 장치가 없는 환경에서
     불필요한 컨텍스트/장치 오류를 만들지 않기 위해서다. */
  var SFXC = { fanfare: 0, medal: 0, beep: 0 };
  function afxBus() {
    try {
      if (typeof AFX === "undefined" || !AFX.on()) return null;
      var c = AFX.ctx ? AFX.ctx() : null;
      if (!c || c.state !== "running") return null;
      var out = AFX.sfxBus();
      return out ? { c: c, out: out } : null;
    } catch (e) { return null; }
  }
  function afxTone(f0, f1, dur, type, gain, delay) {
    try {
      var x = afxBus(); if (!x) return;
      var c = x.c, out = x.out;
      var t = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || "triangle";
      o.frequency.setValueAtTime(Math.max(20, f0), t);
      if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(1e-4, t);
      g.gain.exponentialRampToValueAtTime(gain, t + .01);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + dur + .04);
    } catch (e) {}
  }
  function afxNoise(dur, gain, ftype, f0, f1, delay) {
    try {
      var x = afxBus(); if (!x) return;
      var c = x.c, out = x.out;
      var t = c.currentTime + (delay || 0);
      var len = Math.floor(c.sampleRate * dur);
      var buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = c.createBufferSource(); src.buffer = buf;
      var f = c.createBiquadFilter(); f.type = ftype || "highpass"; f.frequency.setValueAtTime(f0 || 3000, t);
      if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
      var g = c.createGain(); g.gain.setValueAtTime(1e-4, t);
      g.gain.exponentialRampToValueAtTime(gain, t + .015);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      src.connect(f); f.connect(g); g.connect(out);
      src.start(t); src.stop(t + dur + .05);
    } catch (e) {}
  }

  /* 스타 코인 팡파레: 획득할수록 한 키씩 올라간다 */
  function starFanfare(n) {
    SFXC.fanfare++;
    var k = n >= 3 ? 1.122 : n === 2 ? 1.06 : 1;
    var notes = [784, 988, 1175, 1568, 2093];
    for (var i = 0; i < notes.length; i++) afxTone(notes[i] * k, notes[i] * k * 1.02, .17, "triangle", .09, i * .065);
    afxTone(392 * k, 392 * k, .32, "sine", .055, 0);
    afxTone(1568 * k, 2093 * k, .22, "sine", .05, .33);
    afxNoise(.22, .05, "highpass", 5200, 2600, .2);
    afxNoise(.12, .04, "highpass", 7200, 4000, .42);
  }
  function medalSfx(m) {
    SFXC.medal++;
    if (m >= 3) { [523, 659, 784, 1047, 1319].forEach(function (f, i) { afxTone(f, f * 1.02, .2, "triangle", .085, i * .075); }); afxNoise(.3, .05, "highpass", 5000, 2500, .15); }
    else if (m === 2) { [523, 659, 784, 1047].forEach(function (f, i) { afxTone(f, f, .18, "triangle", .075, i * .07); }); }
    else if (m === 1) { [440, 523, 659].forEach(function (f, i) { afxTone(f, f, .16, "triangle", .07, i * .07); }); }
    else afxTone(220, 180, .18, "sine", .05, 0);
  }
  function warnBeep(tl) {
    SFXC.beep++;
    /* 30초에서 1초까지: 남은 시간이 줄수록 음이 올라간다 */
    var k = clamp((30 - tl) / 30, 0, 1);
    var f = 600 + 560 * k;
    afxTone(f, f * 1.03, .085, "square", .05, 0);
    if (tl <= 10) { afxTone(f * 1.5, f * 1.5, .07, "square", .045, .09); afxNoise(.05, .04, "highpass", 3600, 2400, 0); }
  }

  /* ---- 스타일 ---------------------------------------------------------------- */
  var CSS = [
    /* HUD 스타 코인 칩 */
    "#blockaction #baHud .p2-row{gap:2px;border-color:rgba(255,214,110,.42);}",
    "#blockaction #baHud .p2-row .p2-si{font-style:normal;font-size:16px;line-height:1;opacity:.32;color:#fff;transition:transform .18s ease,opacity .18s ease;}",
    "#blockaction #baHud .p2-row .p2-si.on{opacity:1;color:#ffd54a;text-shadow:0 0 10px rgba(255,210,80,.95);transform:scale(1.08);}",
    "#blockaction #baHud .p2-row .p2-num{margin-left:5px;font-size:12px;opacity:.8;}",
    "#blockaction #baHud #baP2Reset{pointer-events:auto;cursor:pointer;font-size:15px;}",
    "#blockaction #baHud #baP2Reset:active{transform:scale(.92);}",
    /* 즉시 리셋 페이드 */
    "#p2Flash{position:absolute;inset:0;z-index:8500;background:#0b0820;opacity:0;pointer-events:none;transition:opacity .15s ease;}",
    "#p2Flash.on{opacity:1;}",
    "#p2Flash.out{opacity:0;transition:opacity .12s ease;}",
    /* 남은 시간 30초 미만 긴장감 */
    "#p2Vig{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .35s ease;",
    "background:radial-gradient(ellipse 80% 80% at 50% 50%,rgba(255,40,40,0) 46%,rgba(255,26,26,.62) 100%);}",
    "#blockaction.p2-hurry #p2Vig{opacity:.75;animation:p2Pulse .95s ease-in-out infinite;}",
    "#blockaction.p2-hurry2 #p2Vig{opacity:1;animation-duration:.4s;}",
    "#blockaction.p2-hurry #baTime{color:#ff6b6b !important;animation:p2Blink .5s steps(2,start) infinite;}",
    "#blockaction.p2-hurry2 #baTime{font-size:1.12em;animation-duration:.25s;}",
    "@keyframes p2Pulse{0%,100%{opacity:.35;}50%{opacity:1;}}",
    "@keyframes p2Blink{0%,100%{opacity:1;}50%{opacity:.35;}}",
    /* 스타 코인 획득 팝업 */
    "#p2Pop{position:absolute;left:50%;top:26%;transform:translate(-50%,0);z-index:40;pointer-events:none;",
    "padding:9px 18px;border-radius:999px;font:900 20px/1 'Pretendard','Segoe UI',system-ui,sans-serif;color:#fff6cf;",
    "background:linear-gradient(180deg,rgba(64,44,10,.88),rgba(24,14,4,.9));border:1px solid rgba(255,214,110,.75);",
    "box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 26px rgba(255,200,60,.45);opacity:0;transition:opacity .18s ease,transform .18s ease;}",
    "#p2Pop.on{opacity:1;transform:translate(-50%,-8px) scale(1.04);}",
    /* 스테이지 선택 총계 */
    "#baSelect .p2-tot{display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:center;align-items:center;margin:8px 0 2px;",
    "font:800 13px/1.4 'Pretendard','Segoe UI',system-ui,sans-serif;color:#fff3cf;}",
    "#baSelect .p2-tot b{color:#ffd54a;font-size:15px;}",
    "#baSelect .p2-tot small{opacity:.7;font-size:11.5px;}",
    "#baSelect .p2-tot .p2-tot-md{color:#ffe7b0;}",
    "#baSelect .p2-tot .p2-tot-nx{flex-basis:100%;font-size:12px;color:#d9f2ff;opacity:.9;}",
    ".p2-rw{margin:6px auto 2px;padding:6px 12px;border-radius:12px;background:rgba(255,214,90,.16);color:#ffe7a0;font:800 13px/1.35 system-ui,sans-serif;text-align:center;max-width:92%;}",
    /* 스테이지 카드의 스타 코인 ★☆☆ + 메달 */
    ".ba-card .p2-sc{display:flex;align-items:center;gap:2px;margin-top:4px;font-size:15px;line-height:1;}",
    ".ba-card .p2-sc .p2-c{font-style:normal;color:rgba(255,255,255,.26);}",
    ".ba-card .p2-sc .p2-c.on{color:#ffd54a;text-shadow:0 0 8px rgba(255,210,80,.9);}",
    ".ba-card .p2-sc .p2-mb{margin-left:auto;font-size:14px;}",
    /* 결과창 */
    ".r53 .p2res{margin:8px auto 4px;display:flex;flex-direction:column;gap:8px;align-items:center;}",
    ".r53 .p2res .p2-medal{display:flex;align-items:center;gap:10px;padding:8px 16px;border-radius:16px;",
    "background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);opacity:0;transform:scale(.55);",
    "transition:opacity .28s ease,transform .42s cubic-bezier(.2,1.8,.3,1);}",
    ".r53 .p2res .p2-medal.on{opacity:1;transform:scale(1);}",
    ".r53 .p2res .p2-medal .ic{font-size:40px;line-height:1;}",
    ".r53 .p2res .p2-medal .tx{text-align:left;display:flex;flex-direction:column;gap:2px;}",
    ".r53 .p2res .p2-medal .tx b{font-size:16px;}",
    ".r53 .p2res .p2-medal .tx small{font-size:11.5px;opacity:.85;font-weight:700;}",
    ".r53 .p2res .p2-medal.m-gold{border-color:rgba(255,214,90,.75);box-shadow:0 0 22px rgba(255,200,60,.35);}",
    ".r53 .p2res .p2-medal.m-silver{border-color:rgba(210,220,235,.7);}",
    ".r53 .p2res .p2-medal.m-bronze{border-color:rgba(220,150,90,.7);}",
    ".r53 .p2res .p2-medal .new{margin-left:4px;padding:2px 7px;border-radius:999px;background:#ffd54a;color:#3a2400;font-size:10.5px;font-weight:900;}",
    ".r53 .p2res .p2-scrow{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;opacity:.95;}",
    ".r53 .p2res .p2-scrow .p2-cc{font-size:24px;line-height:1;color:rgba(255,255,255,.22);",
    "opacity:.35;transform:scale(.5);transition:opacity .25s ease,transform .4s cubic-bezier(.2,1.8,.3,1),color .25s ease;}",
    ".r53 .p2res .p2-scrow .p2-cc.on{color:#ffd54a;opacity:1;transform:scale(1.05);text-shadow:0 0 14px rgba(255,210,80,.95);}",
    ".r53 .p2res .p2-scrow .p2-cc.off{opacity:.5;transform:scale(.85);}",
    "@media (prefers-reduced-motion:reduce){#blockaction.p2-hurry #p2Vig,#blockaction.p2-hurry #baTime{animation:none !important;}}"
  ].join("");

  function installCss() {
    if (S.cssDone || !document.head) return;
    if (!document.getElementById("jumpP2Css")) {
      var st = document.createElement("style");
      st.id = "jumpP2Css";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var root = $("blockaction");
    if (root && !$("p2Vig")) {
      var vig = document.createElement("div"); vig.id = "p2Vig"; vig.setAttribute("aria-hidden", "true");
      var anchor = $("baFlash");
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(vig, anchor.nextSibling);
      else root.appendChild(vig);
    }
    S.cssDone = true;
  }

  /* ---- 3D 에셋 (스테이지마다 새로 만들고, 스테이지 재빌드 때 통째로 해제됨) ---- */
  function starGlowCanvas() {
    var c = document.createElement("canvas"); c.width = c.height = 64;
    var g = c.getContext("2d");
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(.22, "rgba(255,238,160,.9)");
    gr.addColorStop(.55, "rgba(255,200,60,.28)");
    gr.addColorStop(1, "rgba(255,180,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(32, 5); g.lineTo(32, 59); g.moveTo(5, 32); g.lineTo(59, 32); g.stroke();
    g.strokeStyle = "rgba(255,240,190,.65)"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(15, 15); g.lineTo(49, 49); g.moveTo(49, 15); g.lineTo(15, 49); g.stroke();
    return c;
  }
  function starTexFromCanvas(cv) {
    var tx = new THREE.CanvasTexture(cv);
    try { if (THREE.sRGBEncoding) tx.encoding = THREE.sRGBEncoding; } catch (e) {}
    return tx;
  }
  function starGeometry() {
    var sh = new THREE.Shape();
    var R = .37, r = .16;
    for (var i = 0; i < 10; i++) {
      var a = Math.PI / 2 + i * Math.PI / 5;
      var rr = (i % 2) ? r : R;
      var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) sh.moveTo(px, py); else sh.lineTo(px, py);
    }
    sh.closePath();
    var geo = new THREE.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 2, curveSegments: 1, steps: 1 });
    geo.center();
    return geo;
  }

  function buildAssets(group) {
    if (typeof THREE === "undefined") return null;
    var cv = starGlowCanvas();
    var tex = starTexFromCanvas(cv);
    var geo = starGeometry();
    var mat = new THREE.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xff9d00, emissiveIntensity: .62, metalness: .72, roughness: .24 });
    var assets = { tex: tex, geo: geo, mat: mat, sparkTex: tex };

    // 스파클 풀 (18개)
    var pool = [];
    for (var i = 0; i < 18; i++) {
      var sm = new THREE.SpriteMaterial({ map: tex, color: 0xffe98a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
      var sp = new THREE.Sprite(sm);
      sp.visible = false; sp.scale.set(.22, .22, 1); sp.position.set(0, 0, .6);
      sp.name = "coin_spark_p2";
      group.add(sp);
      pool.push({ s: sp, life: 0, max: 1, vx: 0, vy: 0, rot: 0, base: .22 });
    }
    assets.sparks = pool;
    var fm = new THREE.SpriteMaterial({ map: tex, color: 0xfff3b0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    var fs = new THREE.Sprite(fm); fs.visible = false; fs.scale.set(.8, .8, 1); fs.position.set(0, 0, .65); fs.name = "coin_flash_p2";
    fs.userData.material = fm; fs.userData.life = 0;
    group.add(fs);
    assets.flash = fs;
    return assets;
  }

  function makeStarCoin(assets, group, x, y) {
    var g = new THREE.Group();
    g.name = "coin_star_p2";
    var mesh = new THREE.Mesh(assets.geo, assets.mat);
    mesh.castShadow = true;
    mesh.name = "coin_star_p2";
    g.add(mesh);
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: assets.tex, color: 0xffe27a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .72 }));
    glow.name = "coin_glow_p2";
    glow.scale.set(1.15, 1.15, 1);
    g.add(glow);
    var beam = new THREE.Sprite(new THREE.SpriteMaterial({ map: assets.tex, color: 0xffd55a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .2 }));
    beam.name = "coin_beam_p2";
    beam.scale.set(.7, 2.3, 1);
    beam.position.y = .5;
    g.add(beam);
    g.position.set(x, y, .22);
    g.userData.gl = glow; g.userData.bm = beam; g.userData.core = mesh;
    group.add(g);
    return g;
  }

  /* ---- 스테이지 훅 ------------------------------------------------------------ */
  function starMaskOf(save, id) {
    try { var b = save && save.best && save.best[id]; return (b && (b.sc | 0)) & 7; } catch (e) { return 0; }
  }

  function onStage(def, L, group, save, saveSave) {
    try {
      installCss();
      ensureHud();
      S.def = def; S.L = L; S.group = group; S.save = save; S.saveSave = saveSave;
      S.stageId = def && def.id; S.t = 0; S.lastTL = -1; S.hurry = 0;
      S.mask = starMaskOf(save, S.stageId);
      S.medalSnap = 0;
      try { var sb = save && save.best && save.best[S.stageId]; if (sb && sb.medal) S.medalSnap = sb.medal | 0; } catch (e2) {}
      var spots = null;
      try { spots = computeStarSpots(L); } catch (e3) { spots = null; }
      if (!spots || spots.length < 3) {
        var W = L.W || 180;
        spots = [{ x: W * 0.25, y: 5.5 }, { x: W * 0.5, y: 5.5 }, { x: W * 0.75, y: 5.5 }];
      }
      S.assets = null;
      try { S.assets = buildAssets(group); } catch (e4) { S.assets = null; }
      S.coins = [];
      for (var i = 0; i < 3; i++) {
        var bit = 1 << i;
        var c = { x: spots[i].x, y: spots[i].y, bit: bit, taken: !!(S.mask & bit), mesh: null };
        if (!c.taken && S.assets && !(def && def.cut)) {   // 이야기 장면에는 스타 코인을 놓지 않는다 (v6.9.67)
          try { c.mesh = makeStarCoin(S.assets, group, c.x, c.y); } catch (e5) { c.mesh = null; }
        }
        S.coins.push(c);
      }
      S.sparks = (S.assets && S.assets.sparks) ? S.assets.sparks : [];
      setHurry(0);
      updateHud();
    } catch (e) {}
  }

  function spawnSparks(x, y, count) {
    if (!S.sparks || !S.sparks.length) return;
    var n = 0;
    for (var i = 0; i < S.sparks.length && n < count; i++) {
      var p = S.sparks[i];
      if (p.life > 0) continue;
      var a = (n / count) * Math.PI * 2 + Math.random() * .5;
      var sp = .026 + Math.random() * .04;
      p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp + .026;
      p.life = p.max = 36 + Math.floor(Math.random() * 24);
      p.base = .22 + Math.random() * .26;
      p.rot = (Math.random() - .5) * .3;
      p.s.position.set(x, y, .5 + Math.random() * .3);
      p.s.material.opacity = 1;
      p.s.material.color.setHex(n % 3 === 0 ? 0xfff6c8 : n % 3 === 1 ? 0xffd54a : 0xaef0ff);
      p.s.scale.set(p.base, p.base, 1);
      p.s.visible = true;
      n++;
    }
  }
  function updateSparks() {
    var fl = S.assets && S.assets.flash;
    if (fl && fl.userData && fl.userData.life > 0) {
      fl.userData.life--;
      var fk = fl.userData.life / 18;
      var fsc = .8 + (1 - fk) * 2.4;
      fl.scale.set(fsc, fsc, 1);
      fl.userData.material.opacity = fk * .95;
      if (fl.userData.life <= 0) { fl.visible = false; fl.userData.material.opacity = 0; }
    }
    for (var i = 0; i < S.sparks.length; i++) {
      var p = S.sparks[i];
      if (p.life <= 0) continue;
      p.life--;
      var s = p.s;
      s.position.x += p.vx; s.position.y += p.vy; p.vy -= .0011;
      s.material.rotation += p.rot;
      var k = p.life / p.max;
      s.material.opacity = Math.min(1, k * 1.5);
      var sc = p.base * (.45 + .75 * k);
      s.scale.set(sc, sc, 1);
      if (p.life <= 0) { s.visible = false; s.material.opacity = 0; }
    }
  }

  function collect(c) {
    try {
      if (!c || c.taken) return;
      c.taken = true;
      S.mask |= c.bit;
      if (c.mesh) c.mesh.visible = false;
      // 저장
      var save = S.save;
      if (save && save.best) {
        var id = S.stageId;
        var b = save.best[id];
        if (!b) b = save.best[id] = { score: 0, time: 0, clear: false };
        b.sc = ((b.sc | 0) | c.bit) & 7;
        try { if (typeof S.saveSave === "function") S.saveSave(); } catch (e1) {}
      }
      var n = pop3(S.mask);
      starFanfare(n);
      spawnSparks(c.x, c.y, 20);
      spawnSparks(c.x, c.y, 4);
      try {
        var fl = S.assets && S.assets.flash;
        if (fl) { fl.visible = true; fl.position.set(c.x, c.y, .65); fl.scale.set(.8, .8, 1); fl.userData.material.opacity = .95; fl.userData.life = 18; }
      } catch (ef) {}
      popup(n >= 3 ? T.popAll : T.popSc(n));
      updateHud();
    } catch (e) {}
  }

  function tick(pl, G, L, state) {
    try {
      if (!S.L || S.L !== L) return;
      S.t++;
      for (var i = 0; i < S.coins.length; i++) {
        var c = S.coins[i];
        if (c.taken || !c.mesh) continue;
        c.mesh.rotation.y = S.t * 0.05 + i * 1.3;
        c.mesh.position.y = c.y + Math.sin(S.t * 0.085 + i * 2.1) * 0.11;
        if (c.mesh.userData.gl) c.mesh.userData.gl.material.opacity = .55 + Math.sin(S.t * .13 + i) * .2;
        if (c.mesh.userData.bm) c.mesh.userData.bm.material.opacity = .14 + Math.sin(S.t * .1 + i * 1.7) * .08;
      }
      if (pl) {
        for (var j = 0; j < S.coins.length; j++) {
          var cc = S.coins[j];
          if (cc.taken) continue;
          if (Math.abs(cc.x - pl.x) < 0.82 && cc.y > pl.y - 0.35 && cc.y < pl.y + (pl.h || 1) + 0.45) collect(cc);
        }
      }
      updateSparks();
      if (state === "play" && G) {
        var tl = G.timeLeft | 0;
        if (tl !== S.lastTL) {
          S.lastTL = tl;
          if (tl <= 30 && tl > 0) warnBeep(tl);
        }
        if (tl <= 30 && tl > 0) {
          setHurry(tl <= 10 ? 2 : 1);
          if (tl <= 10 && (G.ticks % 60) === 30) warnBeep(tl);
        } else if (S.hurry) setHurry(0);
      }
    } catch (e) {}
  }

  function setHurry(level) {
    if (S.hurry === level) return;
    S.hurry = level;
    try {
      var root = $("blockaction");
      if (!root) return;
      root.classList.toggle("p2-hurry", level >= 1);
      root.classList.toggle("p2-hurry2", level >= 2);
    } catch (e) {}
  }

  /* ---- 클리어 정산 ------------------------------------------------------------ */
  /* ---- 스타 코인 모음 보상 (v6.9.18): 모은 개수에 따라 상점 코인 ---------------------- */
  var SC_RW = [[10, 150], [25, 300], [45, 500], [70, 800], [87, 1500]];
  function scGot(save) {
    var n = 0, B = (save && save.best) || {};
    for (var k in B) if (B[k]) n += pop3(B[k].sc | 0);
    return n;
  }
  function scClaim(save) {
    var out = [];
    try {
      var got = scGot(save);
      if (!Array.isArray(save.p2rw)) save.p2rw = [];
      for (var i = 0; i < SC_RW.length; i++) {
        var need = SC_RW[i][0], coin = SC_RW[i][1];
        if (got >= need && save.p2rw.indexOf(need) < 0) {
          save.p2rw.push(need);
          if (!save.shop || typeof save.shop !== "object") save.shop = { v: 2, w: 100, inv: {}, welcome: 1 };
          save.shop.w = Math.min(999999, Math.floor(+save.shop.w || 0) + coin);
          out.push([need, coin]);
        }
      }
    } catch (e) {}
    return out;
  }
  function scNext(save) {
    var got = scGot(save), c = (save && save.p2rw) || [];
    for (var i = 0; i < SC_RW.length; i++) if (c.indexOf(SC_RW[i][0]) < 0) return { need: SC_RW[i][0], coin: SC_RW[i][1], left: Math.max(0, SC_RW[i][0] - got) };
    return null;
  }

  function onFinish(def, G, save, L) {
    try {
      if (!def || !G || !save) return;
      var id = def.id;
      var time = isFinite(+G.clearTime) ? +G.clearTime : 0;
      var m = medalFor(time, def);
      var goals = medalGoals(def);
      var b = save.best[id];
      if (!b) b = save.best[id] = { score: 0, time: 0, clear: true };
      var prev = S.medalSnap | 0;
      if (S.stageId === id) b.sc = ((b.sc | 0) | S.mask) & 7;
      var bestM = Math.max(prev, m);
      b.medal = bestM;
      G.p2 = { medal: m, bestMedal: bestM, prevMedal: prev, newMedal: m > prev && m > 0, goals: goals, time: time, scMask: b.sc | 0, rw: scClaim(save) };
      S.medalSnap = bestM;
    } catch (e) {}
  }

  /* ---- 결과/오버레이 꾸미기 ---------------------------------------------------- */
  function onOver(kind, el, info, def, G, save) {
    try {
      if (!el) return;
      if (kind === "clear") {
        requestAnimationFrame(function () { decorateResult(el, def, G); });
      } else if (kind === "pause" || kind === "over") {
        addResetButton(el, kind);
      }
    } catch (e) {}
  }

  function addResetButton(el, kind) {
    try {
      var btns = el.querySelector(".ba-btns");
      if (!btns || btns.querySelector(".p2-rb")) return;
      var b = document.createElement("button");
      b.type = "button"; b.className = "p2-rb"; b.textContent = T.resetBtn;
      b.onclick = function (ev) { try { ev.preventDefault(); } catch (e) {} requestRestart(); };
      if (kind === "pause") {
        var first = btns.querySelector("button.pri") || btns.firstChild;
        if (first) btns.insertBefore(b, first.nextSibling); else btns.appendChild(b);
      } else btns.appendChild(b);
    } catch (e) {}
  }

  function decorateResult(el, def, G) {
    try {
      var box = el.querySelector(".r53");
      if (!box || box.querySelector(".p2res")) return;
      var p2 = (G && G.p2) || null;
      var goals = p2 ? p2.goals : medalGoals(def);
      var m = p2 ? p2.medal : 0;
      if (!p2 && G) m = medalFor(+G.clearTime || 0, def);
      var scMask = p2 ? (p2.scMask | 0) : S.mask;
      var nSc = pop3(scMask);

      var res = document.createElement("div");
      res.className = "p2res";

      var med = document.createElement("div");
      med.className = "p2-medal m-" + medalKey(m);
      var ic = document.createElement("span"); ic.className = "ic"; ic.textContent = m ? MEDAL_ICON[m] : "\u23f1";
      var tx = document.createElement("span"); tx.className = "tx";
      var tb = document.createElement("b"); tb.textContent = T.taTitle[medalKey(m)];
      if (p2 && p2.newMedal) { var nw = document.createElement("span"); nw.className = "new"; nw.textContent = T.newMedal; tb.appendChild(nw); }
      var ts = document.createElement("small");
      var tsec = p2 ? p2.time : (+G.clearTime || 0);
      ts.textContent = T.taClear + " " + tsec.toFixed(1) + T.sec + " \u00b7 " + T.taGoal + " " +
        MEDAL_ICON[3] + " " + goals.gold + T.sec + " " + MEDAL_ICON[2] + " " + goals.silver + T.sec + " " + MEDAL_ICON[1] + " " + goals.bronze + T.sec;
      tx.appendChild(tb); tx.appendChild(ts);
      med.appendChild(ic); med.appendChild(tx);
      res.appendChild(med);

      var row = document.createElement("div");
      row.className = "p2-scrow";
      var lab = document.createElement("span"); lab.textContent = "\ud83c\udf1f " + T.sc;
      row.appendChild(lab);
      var cc = [];
      for (var i = 0; i < 3; i++) {
        var sp = document.createElement("span");
        sp.className = "p2-cc" + (scMask & (1 << i) ? " on0" : " off0");
        sp.textContent = (scMask & (1 << i)) ? "\u2605" : "\u2606";
        row.appendChild(sp); cc.push(sp);
      }
      var cnt = document.createElement("small"); cnt.textContent = nSc + "/3"; cnt.style.opacity = ".78";
      row.appendChild(cnt);
      res.appendChild(row);

      var nb = box.querySelector(".nb");
      if (nb) box.insertBefore(res, nb); else box.appendChild(res);
      if (p2 && p2.rw && p2.rw.length) {
        var rw = document.createElement("div");
        rw.className = "p2-rw";
        rw.textContent = p2.rw.map(function (r) { return T.rwLine(r[0], r[1]); }).join("  \u00b7  ");
        res.parentNode.insertBefore(rw, res.nextSibling);
      }

      // 순차 점등: 메달 → 스타 코인 3개 (별 3개는 results53 이 1.15·1.53·1.91초에 켠다)
      var t0 = performance.now();
      var stage = { med: 0, c: [0, 0, 0] };
      var step = function (now) {
        try {
          if (!res.isConnected) return;
          var e = (now - t0) / 1000;
          if (!stage.med && e > 2.02) { stage.med = 1; med.classList.add("on"); medalSfx(m); }
          for (var k = 0; k < 3; k++) {
            if (stage.c[k]) continue;
            if (e > 2.22 + k * 0.2) {
              stage.c[k] = 1;
              if (scMask & (1 << k)) { cc[k].className = "p2-cc on"; afxTone(1175 + k * 220, 1568 + k * 220, .12, "triangle", .05, 0); }
              else { cc[k].className = "p2-cc off"; }
            }
          }
          if (e < 3.2) requestAnimationFrame(step);
        } catch (err) {}
      };
      requestAnimationFrame(step);
    } catch (e) {}
  }

  /* ---- 스테이지 선택 화면 ------------------------------------------------------ */
  function onSelect(el, save, STAGES) {
    try {
      if (!el || !save || !STAGES) return;
      var panel = el.querySelector(".ba-panel"), grid = el.querySelector(".ba-cards");
      if (!panel || !grid) return;
      var total = 0, got = 0, md = [0, 0, 0, 0];
      for (var i = 0; i < STAGES.length; i++) {
        total += 3;
        var b = save.best && save.best[STAGES[i].id];
        if (b) { got += pop3(b.sc | 0); var mv = b.medal | 0; if (mv > 3) mv = 3; md[mv]++; }
      }
      var head = panel.querySelector("#p2Tot");
      if (!head) {
        head = document.createElement("div"); head.id = "p2Tot"; head.className = "p2-tot";
        var hint = panel.querySelector(".ba-hint");
        if (hint && hint.parentNode) hint.parentNode.insertBefore(head, hint.nextSibling);
        else panel.insertBefore(head, grid);
      }
      head.innerHTML = "";
      var a = document.createElement("span"); a.className = "p2-tot-sc";
      a.innerHTML = "\ud83c\udf1f " + T.total + " <b>" + got + "</b><small>/" + total + "</small>";
      var bsp = document.createElement("span"); bsp.className = "p2-tot-md";
      bsp.textContent = "\ud83e\udd47 " + md[3] + " \u00b7 \ud83e\udd48 " + md[2] + " \u00b7 \ud83e\udd49 " + md[1];
      head.appendChild(a); head.appendChild(bsp);
      // 이미 모아 둔 사람도 선택 화면에서 바로 받아요(다음 저장 때 함께 저장돼요).
      var now = scClaim(save);
      var nx = scNext(save);
      var nxe = document.createElement("span"); nxe.className = "p2-tot-nx";
      nxe.textContent = nx ? T.nxLine(nx.need, nx.coin, nx.left) : T.nxAll;
      if (now.length) nxe.textContent = now.map(function (r) { return T.nowLine(r[0], r[1]); }).join(" ") + "  " + nxe.textContent;
      head.appendChild(nxe);

      var cards = grid.children;
      for (var j = 0; j < STAGES.length && j < cards.length; j++) {
        var card = cards[j];
        if (!card || card.querySelector(".p2-sc")) continue;
        var sb = (save.best && save.best[STAGES[j].id]) || {};
        var sm = (sb.sc | 0) & 7, ml = Math.min(3, sb.medal | 0);
        var row = document.createElement("div");
        row.className = "p2-sc";
        row.title = T.sc + " " + pop3(sm) + "/3" + (ml ? " \u00b7 " + T.medals + " " + medalName(ml) : "");
        for (var k = 0; k < 3; k++) {
          var sp = document.createElement("span");
          sp.className = "p2-c" + (sm & (1 << k) ? " on" : "");
          sp.textContent = (sm & (1 << k)) ? "\u2605" : "\u2606";
          row.appendChild(sp);
        }
        var mb = document.createElement("span");
        mb.className = "p2-mb";
        mb.textContent = ml ? MEDAL_ICON[ml] : "";
        row.appendChild(mb);
        var best = card.querySelector(".ba-best");
        if (best && best.parentNode === card) card.insertBefore(row, best);
        else card.appendChild(row);
      }
    } catch (e) {}
  }

  /* ---- HUD ---------------------------------------------------------------------- */
  function ensureHud() {
    try {
      installCss();
      var hud = $("baHud");
      if (!hud) return;
      if (!$("baP2Row")) {
        var row = document.createElement("div");
        row.id = "baP2Row"; row.className = "ba-row p2-row";
        var lab = document.createElement("span"); lab.className = "ba-lab"; lab.textContent = "\ud83c\udf1f";
        row.appendChild(lab);
        for (var i = 0; i < 3; i++) {
          var sp = document.createElement("i");
          sp.className = "p2-si"; sp.dataset.i = String(i); sp.textContent = "\u2605";
          row.appendChild(sp);
        }
        var num = document.createElement("span"); num.className = "p2-num"; num.id = "baP2Num"; num.textContent = "0/3";
        row.appendChild(num);
        hud.appendChild(row);
      }
      var menu = $("baMenu");
      if (menu && !$("baP2Reset") && menu.parentNode) {
        var rb = document.createElement("button");
        rb.type = "button"; rb.id = "baP2Reset"; rb.className = "ba-mini"; rb.textContent = "\u21bb";
        rb.title = T.resetTip; rb.setAttribute("aria-label", T.resetTip);
        rb.addEventListener("click", function (ev) { try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {} requestRestart(); });
        menu.parentNode.insertBefore(rb, menu);
      }
    } catch (e) {}
  }

  function updateHud() {
    try {
      var row = $("baP2Row");
      if (!row) return;
      var its = row.querySelectorAll(".p2-si");
      for (var i = 0; i < its.length; i++) its[i].classList.toggle("on", !!(S.mask & (1 << i)));
      var num = $("baP2Num");
      if (num) num.textContent = pop3(S.mask) + "/3";
    } catch (e) {}
  }

  /* 획득 팝업 (DOM) */
  function popup(text) {
    try {
      var root = $("blockaction"); if (!root) return;
      var el = $("p2Pop");
      if (!el) { el = document.createElement("div"); el.id = "p2Pop"; el.setAttribute("aria-hidden", "true"); root.appendChild(el); }
      el.textContent = text;
      el.classList.remove("on");
      void el.offsetWidth;
      el.classList.add("on");
      clearTimeout(popup.t);
      popup.t = setTimeout(function () { try { el.classList.remove("on"); } catch (e) {} }, 1500);
    } catch (e) {}
  }

  /* ---- 0.3초 즉시 리셋 ------------------------------------------------------------ */
  function requestRestart() {
    try {
      if (S.restarting) return false;
      var H = HOST(); if (!H) return false;
      var st = H.state();
      if (!(st === "play" || st === "intro" || st === "pause" || st === "dying" || st === "clear" || st === "over")) return false;
      S.restarting = true;
      installCss();
      var root = $("blockaction");
      var fl = $("p2Flash");
      if (!fl && root) { fl = document.createElement("div"); fl.id = "p2Flash"; fl.setAttribute("aria-hidden", "true"); root.appendChild(fl); }
      if (fl) { fl.classList.remove("out"); fl.classList.add("on"); }
      afxTone(920, 240, .11, "sawtooth", .045, 0);
      setTimeout(function () {
        try { H.restart(); } catch (e) {}
        if (fl) { fl.classList.remove("on"); fl.classList.add("out"); }
        setTimeout(function () { S.restarting = false; if (fl) fl.classList.remove("out"); }, 120);
      }, 150);
      return true;
    } catch (e) { S.restarting = false; return false; }
  }

  function onKey(e) {
    try {
      if (e.repeat) return;
      var tg = e.target;
      if (tg && (tg.tagName === "INPUT" || tg.tagName === "TEXTAREA" || tg.isContentEditable)) return;
      if (e.code !== "KeyB" && e.code !== "Backspace") return;
      if (e.code === "KeyB") {
        var dk = null; try { dk = localStorage.getItem("ba_dashkey"); } catch (er) {}
        if (dk === "KeyB") return;   // 대시 키로 B 를 고른 사용자 보호
      }
      if (requestRestart()) { e.preventDefault(); e.stopPropagation(); }
    } catch (er) {}
  }

  /* ---- 부팅 -------------------------------------------------------------------- */
  function boot() {
    if (S.booted || typeof document === "undefined") return;
    S.booted = true;
    try { installCss(); } catch (e) {}
    try { ensureHud(); } catch (e2) {}
    try { window.addEventListener("keydown", onKey, true); } catch (e3) {}
    // HUD 가 나중에 다시 만들어지는 경우(재시작 등)를 대비한 저비용 점검
    setInterval(function () { try { if (!$("baP2Row") || !$("baP2Reset")) ensureHud(); } catch (e4) {} }, 1500);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }

  var api = {
    version: "p2.1",
    onStage: onStage, tick: tick, onFinish: onFinish, onOver: onOver, onSelect: onSelect,
    requestRestart: requestRestart, medalGoals: medalGoals, medalFor: medalFor,
    list: function () { return S.coins || []; },
    computeStarSpots: computeStarSpots, starMaskOf: starMaskOf,
    debug: function () {
      return {
        stage: S.stageId, mask: S.mask, hurry: S.hurry, t: S.t, sfx: { fanfare: SFXC.fanfare, medal: SFXC.medal, beep: SFXC.beep },
        coins: (S.coins || []).map(function (c) { return { x: +c.x.toFixed(2), y: +c.y.toFixed(2), taken: !!c.taken }; })
      };
    }
  };
  if (typeof window !== "undefined") window.JP2 = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();

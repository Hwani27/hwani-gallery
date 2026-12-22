/* ===== Feel — 보드 손맛 · 연속 콤보 · 국면 긴장도 · 보스 기믹 (Phase 3) =====
   전 게임 공통 레이어. 규칙·AI 는 건드리지 않고, 각 게임이 부르는 작은 훅만으로 동작한다.
     Feel.start(mode, strength)   새 대국 시작 — 콤보 초기화, 보스 기믹 안내 칩, BGM 시작
     Feel.update({plies, total, crisis})  국면 진행도 → 초반/중반/막판/위기/보스 무드로 BGM 변주
     Feel.combo(kind)             같은 종류의 결정적 수가 이어지면 콤보 배지 + 상승하는 콤보음
     Feel.threat(label)           위협·승부처 짧은 배지 + 경고음
     Feel.end(win)                대국 종료 — BGM 정지, 승리 시 가벼운 종이 조각
     Feel.reset()                 모드 화면으로 나갈 때 정리
     Feel.ripple(x,y,color) / Feel.burst(x,y,color,n) / Feel.boardRipple(gameColor)  DOM 손맛 잔상
   모든 새 문구는 DOM 텍스트로만 넣어 i18n(문서 번역)이 그대로 옮긴다. */
(function () {
  if (window.Feel) return;
  var ID = window.GAME_ID || '';
  var GAME = { omok: { total: 56 }, baduk: { total: 70 }, janggi: { total: 60 }, chess: { total: 60 }, othello: { total: 60 }, uno: { total: 36 } }[ID] || { total: 60 };
  var MOODS = ['calm', 'mid', 'tense', 'crisis', 'boss', 'bossPeak'];
  var LB = { flip: '연속 뒤집기', capture: '연속 따냄', stack: '연속 받아치기', good: '연속 콤보' };

  /* ---------- style (한 번만 주입) ---------- */
  var CSS = ''
    + '#feelLayer{position:fixed;inset:0;pointer-events:none;z-index:8430;overflow:hidden}'
    + '.feel-tap{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:2px solid var(--fc,#ffe2a0);box-shadow:0 0 14px var(--fc,#ffe2a0);animation:feelTap .58s cubic-bezier(.2,.8,.2,1) forwards}'
    + '@keyframes feelTap{0%{transform:scale(.4);opacity:.95}100%{transform:scale(5.6);opacity:0}}'
    + '.feel-dot{position:absolute;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:var(--fc,#ffe2a0);box-shadow:0 0 8px var(--fc,#ffe2a0);animation:feelDot .5s cubic-bezier(.2,.8,.2,1) forwards}'
    + '@keyframes feelDot{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}'
    + '.feel-badge{position:fixed;left:50%;top:calc(206px + var(--ux-st, var(--sat, env(safe-area-inset-top,0px))));transform:translate(-50%,0);display:flex;align-items:center;gap:7px;padding:7px 15px;border-radius:99px;font-weight:900;font-size:15px;color:#2a1d08;background:linear-gradient(180deg,#ffe7a8,#e2b04d);box-shadow:0 10px 26px rgba(0,0,0,.45),0 0 22px rgba(240,200,90,.35);white-space:nowrap;opacity:0;pointer-events:none;z-index:8440}'
    + '.feel-badge em{font-style:normal;font-size:17px}'
    + '.feel-badge.show{animation:feelBadge 1.25s cubic-bezier(.2,1.25,.4,1) both}'
    + '.feel-badge.threat{color:#fff;background:linear-gradient(180deg,#ff8a6a,#d8432f);box-shadow:0 10px 26px rgba(0,0,0,.45),0 0 24px rgba(255,90,60,.45)}'
    + '.feel-badge.threat.show{animation:feelThreat 1.1s cubic-bezier(.2,1.25,.4,1) both}'
    + '@keyframes feelBadge{0%{opacity:0;transform:translate(-50%,14px) scale(.7)}18%{opacity:1;transform:translate(-50%,0) scale(1.08)}30%{transform:translate(-50%,0) scale(1)}78%{opacity:1}100%{opacity:0;transform:translate(-50%,-14px) scale(.96)}}'
    + '@keyframes feelThreat{0%{opacity:0;transform:translate(-50%,0) scale(1.7)}15%{opacity:1;transform:translate(-50%,0) scale(.94)}25%{transform:translate(-50%,0) scale(1.04)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-10px) scale(.98)}}'
    + '#feelBoss{position:fixed;left:12px;top:calc(100px + var(--ux-st, var(--sat, env(safe-area-inset-top,0px))));z-index:8435;display:flex;align-items:center;gap:8px;max-width:min(66vw,300px);padding:7px 11px;border-radius:14px;background:linear-gradient(180deg,rgba(54,30,44,.94),rgba(24,14,22,.96));border:1px solid rgba(255,120,110,.5);color:#ffe9e2;box-shadow:0 10px 26px rgba(0,0,0,.45);opacity:0;transform:translateX(-14px);transition:opacity .35s,transform .35s;pointer-events:none}'
    + '#feelBoss.show{opacity:1;transform:none}'
    + '#feelBoss .fb-ic{font-size:20px;line-height:1}'
    + '#feelBoss .fb-t{display:flex;flex-direction:column;min-width:0;line-height:1.28}'
    + '#feelBoss .fb-t b{font-size:12.5px;font-weight:900;color:#ffd27a}'
    + '#feelBoss .fb-t em{font-style:normal;font-size:12px;color:#ff9d8a;font-weight:800}'
    + '#feelBoss .fb-t span{font-size:11px;color:#e8d7cf;white-space:normal}'
    + '#feelBoss.collapsed{padding:5px 10px;border-radius:99px;gap:5px}'
    + '#feelBoss.collapsed .fb-t span,#feelBoss.collapsed .fb-t b{display:none}'
    + '#feelBoss.pulse{animation:feelBossPulse .6s cubic-bezier(.2,1.5,.4,1)}'
    + '@keyframes feelBossPulse{0%{transform:scale(1)}40%{transform:scale(1.1) rotate(-1.5deg)}100%{transform:scale(1)}}'
    + '.fb-pop{position:fixed;left:14px;top:calc(150px + var(--ux-st, var(--sat, env(safe-area-inset-top,0px))));z-index:8436;padding:5px 12px;border-radius:99px;background:linear-gradient(180deg,#ff9a7a,#d8432f);color:#fff;font-weight:900;font-size:13px;box-shadow:0 8px 20px rgba(0,0,0,.4);pointer-events:none;opacity:0;white-space:nowrap}'
    + '.fb-pop.show{animation:feelPop 1.5s cubic-bezier(.2,1.25,.4,1) both}'
    + '@keyframes feelPop{0%{opacity:0;transform:translateY(10px) scale(.8)}15%{opacity:1;transform:translateY(-12px) scale(1.05)}75%{opacity:1;transform:translateY(-16px)}100%{opacity:0;transform:translateY(-24px) scale(.96)}}'
    + '.feel-conf{position:absolute;width:8px;height:12px;border-radius:2px;opacity:1;animation:feelConf 1.15s cubic-bezier(.2,.7,.3,1) forwards}'
    + '@keyframes feelConf{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}'
    + '@media (prefers-reduced-motion:reduce){.feel-badge.show,.feel-badge.threat.show,.fb-pop.show,.feel-conf,.feel-tap,.feel-dot{animation-duration:.01s!important}}';

  function injectCss() { if (document.getElementById('feelCss')) return; var s = document.createElement('style'); s.id = 'feelCss'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }

  /* ---------- DOM 잔상 (파동·파티클·배지) ---------- */
  var layer = null;
  function ensureLayer() { if (layer && layer.isConnected) return layer; layer = document.createElement('div'); layer.id = 'feelLayer'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); return layer; }
  function rgb(c) { if (typeof c === 'number') return '#' + ('000000' + c.toString(16)).slice(-6); return c || 'rgba(255,226,160,.95)'; }
  function screenCenter(id) { var e = document.querySelector('.screen.active') || document.getElementById(id || ID); if (!e) return { x: innerWidth / 2, y: innerHeight / 2 }; var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, rect: r }; }
  function mountCenter() { var m = document.getElementById(ID === 'chess' ? 'chessMount' : ID + 'Mount'); if (m) { var r = m.getBoundingClientRect(); if (r.width > 20 && r.height > 20) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } return screenCenter(); }
  function ripple(x, y, color) {
    try {
      var L = ensureLayer(), d = document.createElement('div'); d.className = 'feel-tap';
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.setProperty('--fc', rgb(color));
      L.appendChild(d); setTimeout(function () { try { d.remove(); } catch (e) {} }, 640);
    } catch (e) {}
  }
  function burst(x, y, color, n) {
    try {
      var L = ensureLayer(); n = Math.max(4, Math.min(12, n || 7)); var col = rgb(color);
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, dist = 18 + Math.random() * 32;
        var d = document.createElement('div'); d.className = 'feel-dot';
        d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.setProperty('--fc', col);
        d.style.setProperty('--dx', (Math.cos(a) * dist).toFixed(1) + 'px');
        d.style.setProperty('--dy', (Math.sin(a) * dist - 8).toFixed(1) + 'px');
        L.appendChild(d);
        (function (el) { setTimeout(function () { try { el.remove(); } catch (e) {} }, 560); })(d);
      }
    } catch (e) {}
  }
  function boardRipple(color, n) { var c = mountCenter(); ripple(c.x, c.y, color); burst(c.x, c.y, color, n || 6); }

  var badgeEl = null, badgeT = 0;
  function badge(label, count, isThreat) {
    try {
      if (!badgeEl || !badgeEl.isConnected) { badgeEl = document.createElement('div'); badgeEl.className = 'feel-badge'; badgeEl.setAttribute('role', 'status'); document.body.appendChild(badgeEl); }
      var b = badgeEl; b.className = 'feel-badge' + (isThreat ? ' threat' : ''); b.innerHTML = '';
      var ic = document.createElement('span'); ic.textContent = isThreat ? '⚠️' : '🔥'; b.appendChild(ic);
      var lb = document.createElement('span'); lb.textContent = label; b.appendChild(lb);
      if (count > 1) { var em = document.createElement('em'); em.textContent = '×' + count; b.appendChild(em); }
      void b.offsetWidth; b.classList.add('show');
      clearTimeout(badgeT); badgeT = setTimeout(function () { b.classList.remove('show'); }, isThreat ? 1150 : 1300);
    } catch (e) {}
  }

  /* ---------- 보스 기믹 칩 ---------- */
  var bossEl = null, bossT = 0;
  function bossChip(s) {
    var info = window.Characters && Characters.bossInfo ? Characters.bossInfo(s) : null; if (!info) return;
    try {
      if (!bossEl || !bossEl.isConnected) { bossEl = document.createElement('div'); bossEl.id = 'feelBoss'; document.body.appendChild(bossEl); }
      var el = bossEl; el.innerHTML = '';
      var ic = document.createElement('span'); ic.className = 'fb-ic'; ic.textContent = info.ic; el.appendChild(ic);
      var t = document.createElement('span'); t.className = 'fb-t';
      var b = document.createElement('b'); b.textContent = info.name; t.appendChild(b);
      var em = document.createElement('em'); em.textContent = info.g; t.appendChild(em);
      var sp = document.createElement('span'); sp.textContent = info.d; t.appendChild(sp);
      el.appendChild(t);
      el.classList.remove('collapsed'); el.classList.add('show');
      clearTimeout(bossT); bossT = setTimeout(function () { el.classList.add('collapsed'); }, 5600);
    } catch (e) {}
  }
  function bossHide() { try { if (bossEl) bossEl.classList.remove('show', 'collapsed', 'pulse'); } catch (e) {} }
  function bossEvent(text) {
    try {
      if (!bossEl || !bossEl.classList.contains('show')) return;
      bossEl.classList.remove('pulse'); void bossEl.offsetWidth; bossEl.classList.add('pulse');
      var p = document.createElement('div'); p.className = 'fb-pop'; p.textContent = text; document.body.appendChild(p);
      void p.offsetWidth; p.classList.add('show');
      setTimeout(function () { try { p.remove(); } catch (e) {} }, 1650);
      try { SFX.zing && SFX.zing(); } catch (e) {}
    } catch (e) {}
  }

  /* ---------- 상태 ---------- */
  var st = { active: false, combo: 0, kind: '', at: 0, level: -1, boss: 0, floor: 0, last10: 0, peak: false, crisisSeen: false, plies: 0 };

  function setLevel(n) {
    n = Math.max(0, Math.min(5, n | 0));
    if (n === st.level) return;
    var prev = st.level; st.level = n;
    try { SFX.bgm && SFX.bgm(MOODS[n]); } catch (e) {}
    if (prev >= 0 && n > prev && n >= 2) { try { SFX.phaseUp && SFX.phaseUp(); } catch (e) {} }   // 긴장이 한 칸 올라간 순간의 아주 짧은 큐
  }

  function start(mode, strength) {
    injectCss();
    var real = mode && mode !== 'pvp' && mode !== 'local' && mode !== 'mail';
    st.active = true; st.combo = 0; st.kind = ''; st.at = 0; st.plies = 0; st.last10 = 0; st.peak = false; st.crisisSeen = false;
    st.boss = (mode === 'arcade' || mode === 'cpu') && strength >= 7 ? strength : 0;
    st.floor = st.boss >= 10 ? 4 : st.boss >= 9 ? 2 : st.boss >= 7 ? 1 : 0;
    st.level = -1;
    setLevel(st.floor);
    if (st.boss) { bossChip(st.boss); try { SFX.bossIn && SFX.bossIn(st.boss); } catch (e) {} } else bossHide();
  }
  function update(info) {
    if (!st.active) return;
    info = info || {};
    if (typeof info.plies === 'number') st.plies = Math.max(0, info.plies);
    var tot = info.total || GAME.total, frac = tot > 0 ? Math.min(1, st.plies / tot) : 0;
    var lv = frac < 0.3 ? 0 : frac < 0.62 ? 1 : 2;
    if (st.floor) lv = Math.max(lv, st.floor);
    if (info.crisis) lv = Math.max(lv, 3);
    if (st.boss >= 10) { lv = Math.max(lv, 4); if (frac >= 0.6) lv = Math.max(lv, 5); }
    else if (st.boss >= 9 && frac >= 0.6) lv = Math.max(lv, 3);
    // 잼부장 「결재 압박」: 10수마다 기세가 한 칸씩 올라 박자가 빨라진다
    if (st.boss === 7 && st.plies > 0) {
      var tens = Math.floor(st.plies / 10);
      if (tens > st.last10) { st.last10 = tens; if (st.floor < 4) { st.floor++; lv = Math.max(lv, st.floor); } bossEvent('기세 상승!'); }
    }
    // 잼상무 「냉철한 계산」: 위기 국면이 오면 곧바로 승부수를 알린다
    if (st.boss === 9 && info.crisis && !st.crisisSeen) { st.crisisSeen = true; bossEvent('승부처!'); }
    // 잼사장 「최종 결재」: 막판에 최고조
    if (st.boss === 10 && frac >= 0.6 && !st.peak) { st.peak = true; bossEvent('막판 승부!'); }
    setLevel(lv);
  }
  function combo(kind) {
    kind = LB[kind] ? kind : 'good';
    var now = Date.now();
    if (st.kind === kind && now - st.at < 8000) st.combo++; else { st.combo = 1; st.kind = kind; st.chain8 = false; }
    st.at = now;
    if (st.combo >= 2) {
      badge(LB[kind], st.combo, false);
      try { SFX.combo && SFX.combo(st.combo); } catch (e) {}
      // 잼이사 「포트폴리오 재편」: 연속 콤보가 2에 닿으면 견제가 시작된다
      if (st.boss === 8 && !st.chain8) { st.chain8 = true; if (st.floor < 3) st.floor++; bossEvent('견제 시작!'); }
    }
    return st.combo;
  }
  function threat(label) { badge(label || '위협!', 0, true); try { SFX.threat && SFX.threat(); } catch (e) {} }
  function end(win) {
    st.active = false; st.combo = 0;
    try { SFX.bgm && SFX.bgm('off'); } catch (e) {}
    if (win && !(window.A11y && A11y.reduceMotion && A11y.reduceMotion())) {
      try {
        var L = ensureLayer(), cols = ['#ffd86b', '#ff8a6a', '#8ff0a4', '#8fd3ff', '#ffe7a8'];
        for (var i = 0; i < 22; i++) {
          var d = document.createElement('div'); d.className = 'feel-conf';
          d.style.left = (8 + Math.random() * 84) + 'vw'; d.style.top = (-3 - Math.random() * 8) + 'vh';
          d.style.background = cols[i % cols.length];
          d.style.setProperty('--dx', ((Math.random() - .5) * 120).toFixed(0) + 'px');
          d.style.setProperty('--dy', (60 + Math.random() * 50).toFixed(0) + 'vh');
          d.style.setProperty('--rot', (Math.random() * 540 - 270).toFixed(0) + 'deg');
          d.style.animationDelay = (Math.random() * .18).toFixed(2) + 's';
          L.appendChild(d);
          (function (el) { setTimeout(function () { try { el.remove(); } catch (e) {} }, 1500); })(d);
        }
      } catch (e) {}
    }
    setTimeout(bossHide, 900);
  }
  function reset() {
    st.active = false; st.combo = 0; st.kind = ''; st.level = -1; st.boss = 0; st.floor = 0; st.peak = false; st.crisisSeen = false; st.plies = 0; st.last10 = 0;
    try { SFX.bgm && SFX.bgm('off'); } catch (e) {}
    bossHide();
  }

  window.Feel = { start: start, update: update, combo: combo, threat: threat, end: end, reset: reset, ripple: ripple, burst: burst, boardRipple: boardRipple, bossEvent: bossEvent, level: function () { return st.level; }, boss: function () { return st.boss; } };
})();

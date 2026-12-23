/* ===== 테이블탑 2인 대전 — 폰 하나를 탁자 가운데 두고 마주 앉아 하는 대전 모드 (Phase 4) =====
   · 오목·오셀로·장기·바둑·체스: 평소 2인(pvp) 대국을 '테이블탑' 표시와 함께 시작한다.
   · 화면 정가운데 가로 바(#ttBar):
       - 위쪽(반대편) 차례 칩은 180° 돌려 놓아 반대편 사람이 바로 읽는다.
       - 지금 차례인 쪽 칩이 금빛으로 켜지고 [차례] 표시가 붙는다.
       - 오른쪽에 [↺ 다시] · [🏳 기권] 버튼.
   · 차례가 반대편(2P)으로 넘어가면 3D 판(카메라)과 HUD 를 180° 돌린다 → 지금 둘 사람이 위에서 본 듯 바로 읽힌다.
   · 원카드는 손패를 숨겨야 하는 게임이라 기존 '같이 하기'(한 명씩 넘겨 보기)를 그대로 쓴다. */
(function () {
  'use strict';
  if (window.Tabletop) return;
  var ID = window.GAME_ID || '';
  function mod() {
    try {
      switch (ID) {
        case 'omok': return typeof Omok !== 'undefined' ? Omok : null;
        case 'othello': return typeof Othello !== 'undefined' ? Othello : null;
        case 'janggi': return typeof Janggi !== 'undefined' ? Janggi : null;
        case 'baduk': return typeof Baduk !== 'undefined' ? Baduk : null;
        case 'chess': return typeof ChessApp !== 'undefined' ? ChessApp : null;
      }
    } catch (e) {}
    return null;
  }
  var CFG = {
    omok:    { a: 1, b: 2, an: '흑',   bn: '백',     ac: '#1b1b1f', bc: '#f4f1ea' },
    othello: { a: 1, b: 2, an: '흑',   bn: '백',     ac: '#1b1b1f', bc: '#f4f1ea' },
    baduk:   { a: 1, b: 2, an: '흑',   bn: '백',     ac: '#1b1b1f', bc: '#f4f1ea' },
    janggi:  { a: 'r', b: 'b', an: '초',  bn: '한',     ac: '#2a6d7d', bc: '#b84a32' },
    chess:   { a: 'w', b: 'b', an: '은색', bn: '검은색', ac: '#e3e7ee', bc: '#3a3f4a' }
  }[ID];

  var CSS = ''
    + '#ttBar{position:absolute;left:0;right:0;top:0;bottom:0;z-index:13;pointer-events:none;font-family:var(--ux-font,Pretendard,system-ui)}'
    + '#ttBar .tt-chip{position:absolute;left:50%;display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:99px;background:rgba(18,14,10,.88);border:1px solid rgba(255,226,170,.28);color:#f6eedb;font-size:12.5px;font-weight:800;white-space:nowrap;box-shadow:0 8px 22px rgba(0,0,0,.45);transition:border-color .25s,box-shadow .25s,opacity .25s;opacity:.8}'
    + '#ttBar .tt-chip.tt-near{left:calc(12px + env(safe-area-inset-left,0px));bottom:92px}'
    + '#ttBar .tt-chip.tt-far{top:192px;transform:translateX(-50%) rotate(180deg)}'
    + '#ttBar .tt-dot{width:12px;height:12px;border-radius:50%;border:1px solid rgba(255,255,255,.55);box-shadow:0 0 0 2px rgba(0,0,0,.35);flex:0 0 12px}'
    + '#ttBar .tt-turn{display:none;font-style:normal;font-size:11px;font-weight:900;color:#2a1d08;padding:1px 8px;border-radius:99px;background:linear-gradient(180deg,#ffe7a8,#e2b04d)}'
    + '#ttBar .tt-chip.on{opacity:1;border-color:rgba(240,207,122,.85);box-shadow:0 0 0 1px rgba(240,207,122,.35),0 0 22px rgba(240,207,122,.4),0 8px 22px rgba(0,0,0,.45)}'
    + '#ttBar .tt-chip.on .tt-turn{display:inline-block}'
    + '#ttBar.tt-end .tt-chip.on{opacity:.92;border-color:rgba(255,255,255,.3);box-shadow:0 8px 22px rgba(0,0,0,.45)}'
    + '#ttBar.tt-end .tt-chip.on .tt-turn{background:rgba(255,255,255,.16);color:#f6eedb}'
    + '#ttBar .tt-ctl{position:absolute;right:calc(12px + env(safe-area-inset-right,0px));bottom:88px;display:flex;gap:6px;pointer-events:auto}'
    + '#ttBar .tt-btn{appearance:none;display:inline-flex;align-items:center;gap:4px;height:38px;padding:0 11px;border-radius:13px;background:rgba(18,14,10,.9);border:1px solid rgba(255,226,170,.32);color:#f6eedb;font:800 12px/1 var(--ux-font,Pretendard,system-ui);cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.45)}'
    + '#ttBar .tt-btn:active{transform:scale(.95)}'
    + '#ttBar .tt-btn.tt-resign{color:#ffb4a8}'
    + '@media (max-width:419px){html:not([lang="ko"]) #ttBar .tt-btn span{display:none}#ttBar .tt-btn{min-width:42px;justify-content:center}}'
    + '.tt-on #janggiLay{bottom:calc(150px + var(--ux-sb,var(--sab,0px)))!important}.tt-on #coachTut{bottom:calc(142px + var(--ux-sb,var(--sab,0px)))}'
    + '.tt-on .uix-status{display:none!important}'
    + '.tt-flip .uix-top{transform:translateX(-50%) rotate(180deg)!important}'
    + '.tt-flip .uix-match{transform:translateX(-50%) rotate(180deg)!important}'
    + '.tt-flip .uix-status{transform:translateX(-50%) rotate(180deg)!important}'
    + '.tt-flip .uix-dock{transform:translateX(-50%) rotate(180deg)!important}'
    + '.tt-flip .winbanner{transform:translateX(-50%) rotate(180deg)!important}'
    + '.tt-flip .backbar,.tt-flip .zoom3d{transform:rotate(180deg)}'
    + '.tt-flip #chessMount .sidepanel,.tt-flip #chessMount .panel,.tt-flip #chessMount .hint{transform:rotate(180deg)}';

  var bar = null, active = false, starting = false, lastFar = null, lastTurn = null, lastOver = null, graceUntil = 0, timer = 0;

  function injectCss() { if (document.getElementById('ttCss')) return; var s = document.createElement('style'); s.id = 'ttCss'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }

  function buildBar() {
    if (bar && bar.isConnected) return bar;
    var scr = document.getElementById(ID); if (!scr) return null;
    bar = document.createElement('div'); bar.id = 'ttBar'; bar.setAttribute('role', 'group');
    bar.innerHTML = '<div class="tt-chip tt-far"><b class="tt-dot"></b><span class="tt-name"></span><em class="tt-turn"></em></div>'
      + '<div class="tt-chip tt-near"><b class="tt-dot"></b><span class="tt-name"></span><em class="tt-turn"></em></div>'
      + '<div class="tt-ctl"><button type="button" class="tt-btn" data-tt="reset" aria-label="다시">↺ <span>다시</span></button><button type="button" class="tt-btn tt-resign" data-tt="resign" aria-label="기권">🏳 <span>기권</span></button></div>';
    var near = bar.querySelector('.tt-near'), far = bar.querySelector('.tt-far');
    near.querySelector('.tt-name').textContent = '이쪽 · ' + CFG.an;
    far.querySelector('.tt-name').textContent = '저쪽 · ' + CFG.bn;
    near.querySelector('.tt-dot').style.background = CFG.ac;
    far.querySelector('.tt-dot').style.background = CFG.bc;
    bar.querySelector('[data-tt="reset"]').onclick = function () { try { var G = mod(); if (G && G.restart) G.restart(); } catch (e) {} };
    bar.querySelector('[data-tt="resign"]').onclick = function () { try { var G = mod(); if (G && G.resign) G.resign(); } catch (e) {} };
    scr.appendChild(bar);
    return bar;
  }

  // 위 칩은 이름판 바로 아래, 아래 칩과 단추는 단추 줄 바로 위 — 화면 크기가 달라도 판을 가리지 않는다
  function place() {
    if (!bar) return;
    try {
      var scr = bar.parentNode, b = scr.getBoundingClientRect(), vis = function (q) { var e = scr.querySelector(q) || document.querySelector(q); var r = e && e.getBoundingClientRect(); return r && r.height > 4 ? r : null; };
      var m = vis('.uix-match'), d = vis('.uix-dock');
      if (m && m.bottom - b.top < b.height * .45) bar.querySelector('.tt-far').style.top = Math.round(m.bottom - b.top + 8) + 'px';
      if (d && b.bottom - d.top < b.height * .45) { var y = Math.round(b.bottom - d.top + 8); bar.querySelector('.tt-near').style.bottom = (y + 4) + 'px'; bar.querySelector('.tt-ctl').style.bottom = y + 'px'; }
    } catch (e) {}
  }

  function paint(st) {
    if (!bar) return;
    var over = !!st.over, far = !over && st.turn === CFG.b, near = !over && st.turn === CFG.a;
    bar.classList.toggle('tt-end', over);
    var n = bar.querySelector('.tt-near'), f = bar.querySelector('.tt-far');
    n.classList.toggle('on', near || over); f.classList.toggle('on', far || over);
    var lab = over ? '대국 종료' : '차례';
    n.querySelector('.tt-turn').textContent = lab; f.querySelector('.tt-turn').textContent = lab;
  }

  function applyFlip(far) {
    var G = mod();
    try { if (G && G.flip) G.flip(!!far); } catch (e) {}
    document.documentElement.classList.toggle('tt-flip', !!far);
  }

  function tick() {
    if (!active) return;
    var G = mod(); var st = null; try { st = G && G.state ? G.state() : null; } catch (e) {}
    if (!st) return;
    if (st.mode !== 'pvp') { if (Date.now() >= graceUntil) leave(true); return; }
    if (!bar) buildBar(); if (!bar) return;
    place();
    var over = !!st.over, far = !over && st.turn === CFG.b;
    if (far !== lastFar) { lastFar = far; applyFlip(far); }
    if (over !== lastOver || st.turn !== lastTurn) { lastOver = over; lastTurn = st.turn; paint(st); }
  }

  function leave(keepSetup) {
    active = false; starting = false; lastFar = null; lastTurn = null; lastOver = null;
    if (timer) { clearInterval(timer); timer = 0; }
    try { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); } catch (e) {}
    bar = null;
    document.documentElement.classList.remove('tt-flip', 'tt-on');
    applyFlip(false);
  }

  function start() {
    var G = mod(); if (!G || !CFG || !G.start) return;
    injectCss();
    starting = true; active = true; lastFar = null; lastTurn = null; lastOver = null;
    graceUntil = Date.now() + 4000;
    try { G.start('pvp'); } catch (e) { console.error('[tabletop] start', e); }
    starting = false;
    document.documentElement.classList.add('tt-on');
    if (!bar) buildBar();
    if (!timer) timer = setInterval(tick, 180);
    setTimeout(tick, 60); setTimeout(tick, 400);
  }

  function wrap() {
    var G = mod(); if (!G) return;
    ['start', 'restart', 'startStage', 'resume', 'openSetup'].forEach(function (k) {
      var o = G[k]; if (typeof o !== 'function' || o.__ttw) return;
      var w = function () {
        if (k === 'openSetup') { if (active) leave(true); return o.apply(G, arguments); }
        if (k === 'restart') { if (active) { lastFar = null; lastTurn = null; lastOver = null; graceUntil = Date.now() + 2500; } return o.apply(G, arguments); }
        if (!starting && active) leave(true);
        return o.apply(G, arguments);
      };
      w.__ttw = 1; G[k] = w;
    });
  }

  var api = {
    ok: function () { var G = mod(); return !!(G && CFG && typeof G.start === 'function' && typeof G.flip === 'function'); },
    supported: !!CFG,
    isOn: function () { return active; },
    start: start,
    leave: leave
  };
  window.Tabletop = api;
  if (api.ok()) {
    injectCss(); wrap();
    try { if (window.Meta && Meta.addHubPart) Meta.addHubPart({ act: 'tabletop', html: function () { return ''; }, click: function () { start(); } }); } catch (e) {}
  }
})();

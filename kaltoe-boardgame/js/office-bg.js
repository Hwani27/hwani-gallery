/* ===== 칼퇴 보드게임 메뉴 배경: 부장님 몰래 딴짓하기의 사무실 =====
   첫 화면과 다섯 게임의 모드 메뉴 뒤에 사무실 장면을 깐다 (별자국 메뉴 뒤 우주처럼).
   - 모든 기기: 먼저 정지 화면(office-bg/still-p.webp · still-l.webp)을 바로 보여 준다. 가볍다.
   - 여유 있는 기기만: 화면이 뜨고 잠시 뒤 3D 엔진과 사무실 장면을 조용히 받아,
     정지 화면 위로 살아 있는 장면(잼부장이 문 앞을 서성임)을 천천히 겹친다.
     · 데이터 절약·움직임 줄이기·메모리 4GB 미만·코어 4개 미만·화질 '낮음'·WebGL 없음 → 정지 화면만
     · 초당 30장, 해상도 1배, 메뉴가 가려지거나 앱이 뒤로 가면 멈춘다
   사용: OfficeBg.mount(메뉴 요소). 메뉴 요소의 맨 앞에 배경 층을 넣는다. */
(function () {
  'use strict';
  if (window.OfficeBg) return;
  var me = document.currentScript;
  var ROOT = ((me && me.src) || '').replace(/js\/office-bg\.js(\?.*)?$/, '');
  var A = ROOT + 'office-bg/';
  var layers = [], scene = null, loading = null, raf = 0, last = 0, acc = 0, liveOn = false, patrolT = 0, patrolI = 0;
  // 카메라: 복도 끝 부장실 문과 잼부장이 메뉴 제목 아래 빈 곳에 오게 (세로 화면 기준)
  var CAM_P = { x: 0.25, y: 2.35, z: 6.0, ly: 0.15, fov: 58 };
  var CAM_L = { x: 0.25, y: 2.2, z: 6.4, ly: 0.6, fov: 46 };

  function style() {
    if (document.getElementById('obgStyle')) return;
    var s = document.createElement('style'); s.id = 'obgStyle';
    s.textContent =
      '.obg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:#120c0e}' +
      '.obg>.obg-st,.obg>canvas{position:absolute;inset:0;width:100%!important;height:100%!important;filter:saturate(1.08) brightness(.86)}' +
      '.obg>.obg-st{background:#120c0e center/cover no-repeat;transition:opacity .9s}' +
      '.obg>canvas{opacity:0;transition:opacity 1.1s}' +
      '.obg.live>canvas{opacity:1}' +
      /* 시간대 조명 (2026-12-23): 출근(아침)·점심·퇴근·야근. 정지 화면과 3D 장면에 똑같이 덮는 색 한 겹 */
      '.obg>.obg-tm{position:absolute;inset:0;mix-blend-mode:soft-light;transition:background 1.2s}' +
      '.obg[data-tm=am]>.obg-tm{background:linear-gradient(200deg,rgba(170,215,255,.75),rgba(255,236,200,.35))}' +
      '.obg[data-tm=noon]>.obg-tm{background:linear-gradient(180deg,rgba(255,255,240,.6),rgba(255,250,230,.3))}' +
      '.obg[data-tm=eve]>.obg-tm{background:linear-gradient(200deg,rgba(255,150,70,.55),rgba(120,60,90,.35))}' +
      '.obg[data-tm=night]>.obg-tm{mix-blend-mode:multiply;background:linear-gradient(180deg,rgba(70,90,160,.55),rgba(60,70,120,.5))}' +
      /* 세로 화면 모드 메뉴: 제목이 위로 올라가므로 잼부장 이름표·얼굴이 제목 아래로 오게 조금 당겨 내린다 */
      '@media (max-aspect-ratio:1/1){html:not(.platform-toss) :is(.setupmodal,#setup)>.obg>.obg-st,html:not(.platform-toss) :is(.setupmodal,#setup)>.obg>canvas{transform:translateY(10%) scale(1.2)}}' +
      '.obg>.obg-sh{position:absolute;inset:0;background:' +
        'linear-gradient(180deg,rgba(8,6,10,.72) 0%,rgba(8,6,10,.2) 22%,rgba(8,6,10,0) 34%,rgba(8,6,10,.35) 55%,rgba(8,6,10,.78) 100%),' +
        'linear-gradient(110deg,rgba(0,0,0,0) 45%,rgba(255,150,80,.16) 75%,rgba(255,190,120,.22) 100%)}' +
      '@media (min-aspect-ratio:1/1){.obg>.obg-sh{background:' +
        'linear-gradient(180deg,rgba(8,6,10,.6) 0%,rgba(8,6,10,.15) 30%,rgba(8,6,10,.45) 70%,rgba(8,6,10,.8) 100%),' +
        'radial-gradient(70% 90% at 50% 40%,rgba(0,0,0,0) 30%,rgba(8,6,10,.55) 100%),' +
        'linear-gradient(110deg,rgba(0,0,0,0) 45%,rgba(255,150,80,.14) 75%,rgba(255,190,120,.2) 100%)}}';
    (document.head || document.documentElement).appendChild(s);
  }
  function wide() { return (window.innerWidth || 1) > (window.innerHeight || 1) * 1.05; }
  /* 정지 화면도 현재 언어로 — 3D 장면을 그 언어 간판으로 구운 still-{p,l}.{en,ja,zh}.webp 가 있고,
     한국어(또는 파일이 없는 언어)는 원래 still-{p,l}.webp 를 쓴다. */
  function stillFile() {
    var l = (window.I18N && I18N.lang) || 'ko';
    return (wide() ? 'still-l' : 'still-p') + ((l === 'en' || l === 'ja' || l === 'zh') ? '.' + l : '') + '.webp';
  }
  function paintStill(l) { var st = l.querySelector('.obg-st'); if (!st) return;
    var f = stillFile(); st.style.backgroundImage = 'url("' + A + f + '")';
    if (l.dataset.st === f) { paintClock(l); return; }
    var im = new Image(); im.onload = function () { if (f === stillFile()) { l.dataset.st = f; paintClock(l); } }; im.src = A + f;   // 그림이 뜬 뒤에 시계를 얹는다
  }

  function capable() {
    try {
      var n = navigator;
      if (/[?&]obg=still\b/.test(location.search)) return false;
      if (/[?&]obg=live\b/.test(location.search)) return true;
      if (n.connection && n.connection.saveData) return false;
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      if ((n.deviceMemory || 4) < 4) return false;
      if ((n.hardwareConcurrency || 4) < 4) return false;
      if (localStorage.getItem('gq_mode') === 'low') return false;
      var c = document.createElement('canvas');
      if (!(c.getContext('webgl') || c.getContext('experimental-webgl'))) return false;
      return true;
    } catch (e) { return false; }
  }
  function script(src) {
    return new Promise(function (ok, no) {
      var el = document.createElement('script'); el.src = src; el.async = false;
      el.onload = ok; el.onerror = function () { no(new Error(src)); };
      document.head.appendChild(el);
    });
  }
  function three() {
    if (window.THREE) return Promise.resolve();
    if (window.loadThree) return window.loadThree({ quiet: true });
    return script(ROOT + 'js/three.min.js');
  }
  function loadScene() {
    if (loading) return loading;
    window.OBG_TEX = A + 'tex/';
    if (!window.OBG_DPR) window.OBG_DPR = 1;
    loading = three()
      .then(function () { return window.VX ? 0 : script(A + 'voxel.js'); })
      .then(function () { return window.TX ? 0 : script(A + 'textures.js'); })
      .then(function () { return window.OfficeBgScene ? 0 : script(A + 'office-scene.js'); });
    return loading;
  }
  function camera() {
    if (!scene || !scene.ok) return;
    var c = wide() ? CAM_L : CAM_P;
    scene.cameraBase = { x: c.x, y: c.y, z: c.z, ly: c.ly, fov: c.fov };
    // 세로 화면에서는 앞쪽 잼대리가 화면 오른쪽을 크게 가려서 숨긴다 (가로 화면에서는 보인다)
    var dr = scene.chars && scene.chars.jamdaeri;
    if (dr) { dr.visible = wide(); dr.root.visible = dr.visible; }
    // 가로(PC) 화면에서 잼대리는 카메라 바로 앞이라 이름표가 크게 떠서 앱 제목 글자와 겹친다 → 메뉴 배경에서는 이름표만 숨긴다
    if (dr && dr.root) dr.root.children.forEach(function (o) { if (o.isSprite && o.renderOrder === 30) o.visible = false; });
  }
  // 잼부장이 부장실 문 앞을 천천히 오가며 두리번거린다
  var SPOTS = [[-0.25, -6.15], [-0.7, -4.4], [0.45, -5.0], [-0.25, -5.4], [0.9, -6.0]];
  function patrol(dt) {
    var b = scene.chars && scene.chars.jambujang; if (!b) return;
    patrolT -= dt;
    if (patrolT > 0) { if (!b.moving) b.scan = 1; return; }
    patrolI = (patrolI + 1 + Math.floor(Math.random() * 2)) % SPOTS.length;
    b.visible = true; b.root.visible = true; b.scan = 0;
    b.moveSpeed = 0.8;
    b.target = { x: SPOTS[patrolI][0], z: SPOTS[patrolI][1] };
    patrolT = 6 + Math.random() * 5;
  }
  function shown(l) { return l.isConnected && l.parentNode && l.parentNode.getClientRects().length > 0; }
  function host() {
    for (var i = 0; i < layers.length; i++) if (shown(layers[i])) return layers[i];
    return null;
  }
  function tick(ts) {
    raf = 0;
    if (!scene || !scene.ok) return;
    var h = host();
    if (!h || document.hidden) { last = 0; schedule(); return; }
    if (scene.host !== h) {
      try { h.insertBefore(scene.canvas, h.querySelector('.obg-tm')); scene.host = h; scene.resize(); } catch (e) {}
      layers.forEach(function (l) { l.classList.toggle('live', l === h); });
    }
    if (!last) last = ts;
    var dt = Math.min(0.1, (ts - last) / 1000); last = ts; acc += dt;
    if (acc >= 1 / 30) {
      var step = Math.min(0.05, acc); acc = 0;
      try { patrol(step); scene.frame(step); } catch (e) { stop(); return; }
    }
    schedule();
  }
  function schedule() {
    if (raf) return;
    if (!host() || document.hidden) { raf = setTimeout(function () { raf = 0; schedule(); }, 600); return; }
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    liveOn = false;
    layers.forEach(function (l) { l.classList.remove('live'); });
  }
  function startLive() {
    if (liveOn || !capable()) return;
    liveOn = true;
    loadScene().then(function () {
      var h = host() || layers[0];
      if (!h || !window.OfficeBgScene) { stop(); return; }
      scene = new window.OfficeBgScene(h);
      if (!scene.ok) { scene = null; stop(); return; }
      // 캔버스는 정지 화면과 그늘 사이에 둔다
      try { h.insertBefore(scene.canvas, h.querySelector('.obg-tm')); } catch (e) {}
      try { scene.renderer.shadowMap.autoUpdate = true; } catch (e) {}
      camera(); clocks();
      // 첫 장면을 그려 놓고 나서 보이게 (빈 캔버스가 비치지 않게)
      try { scene.frame(0.016); } catch (e) { stop(); return; }
      requestAnimationFrame(function () { if (liveOn) h.classList.add('live'); });
      schedule();
    }).catch(stop);
  }
  function later(fn) {
    var go = function () { (window.requestIdleCallback || function (f) { return setTimeout(f, 200); })(fn, { timeout: 2500 }); };
    if (document.readyState === 'complete') setTimeout(go, 1200); else addEventListener('load', function () { setTimeout(go, 1200); }, { once: true });
  }

  // 회사 시각(한국 시간): 첫 화면의 「지금 15:13 · 칼퇴까지」와 조명·벽시계가 같은 시각을 쓴다
  function company() { return new Date(Date.now() + 9 * 3600e3); }

  /* 벽시계: 정지 화면에 구워진 시계 위에 지금 시각을 가리키는 시계를 덧그린다. 3D 장면의 시계는 office-scene.js 가 돌린다.
     자리는 정지 화면 그림 안의 좌표 [가운데 x, y, 반지름, 이름표에 가린 윗부분 y] */
  var CK = { p: { w: 720, h: 1440, x: 428.7, y: 323, r: 28.4, top: 0 }, l: { w: 1600, h: 960, x: 856, y: 230, r: 24, top: 227 } };
  function paintClock(l) {
    var st = l.querySelector('.obg-st'); if (!st) return;
    var W = st.clientWidth, H = st.clientHeight, c = wide() ? CK.l : CK.p, cv = st.firstChild;
    if (!W || !H || l.dataset.st !== stillFile()) { if (cv) cv.style.display = 'none'; return; }
    if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 192; st.appendChild(cv); }
    var g = cv.getContext('2d'); if (!g) return;
    var s = Math.max(W / c.w, H / c.h), d = c.r * 2 * s, cut = Math.max(0, (c.top - (c.y - c.r)) / (c.r * 2) * 100);
    cv.style.cssText = 'position:absolute;width:' + d + 'px;height:' + d + 'px;left:' + ((W - c.w * s) / 2 + (c.x - c.r) * s) + 'px;top:' + ((H - c.h * s) / 2 + (c.y - c.r) * s) + 'px;clip-path:inset(' + cut + '% 0 0 0)';
    face(g, 192, { face: '#989a9f', rim: '#15181f', tick: '#2b2f33', hand: '#0a0c10', pin: '#8a2636' });
  }
  function face(g, n, c) {
    var t = company(), m = t.getUTCMinutes(), h = t.getUTCHours() % 12 + m / 60, o = n / 2, u = n / 192, i, a;
    function line(a, r0, r1, w, col) { g.beginPath(); g.moveTo(o + Math.sin(a) * r0 * u, o - Math.cos(a) * r0 * u); g.lineTo(o + Math.sin(a) * r1 * u, o - Math.cos(a) * r1 * u); g.lineWidth = w * u; g.strokeStyle = col; g.stroke(); }
    g.clearRect(0, 0, n, n); g.lineCap = 'butt';
    g.beginPath(); g.arc(o, o, 90 * u, 0, Math.PI * 2); g.fillStyle = c.face; g.fill(); g.lineWidth = 8 * u; g.strokeStyle = c.rim; g.stroke();
    for (i = 0; i < 12; i++) line(i / 6 * Math.PI, 68, 79, i % 3 ? 6 : 9, c.tick);
    g.lineCap = 'round';
    line(h / 6 * Math.PI, 0, 44, 11, c.hand); line(m / 30 * Math.PI, 0, 66, 7, c.hand);
    g.beginPath(); g.arc(o, o, 8 * u, 0, Math.PI * 2); g.fillStyle = c.pin; g.fill();
  }
  function clocks() { layers.forEach(paintClock); if (scene && scene.setClock) scene.setClock(face); }
  setInterval(function () { if (!document.hidden) clocks(); }, 15000);

  // 지금 시각에 맞는 조명: am 출근 · noon 점심 · day 오후(원래 색) · eve 퇴근 · night 야근 (?obgtm= 으로 확인)
  function tmNow() {
    var q = /[?&]obgtm=(am|noon|day|eve|night)\b/.exec(location.search); if (q) return q[1];
    var h = company().getUTCHours();
    return h >= 6 && h < 11 ? 'am' : h >= 11 && h < 14 ? 'noon' : h >= 14 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'eve' : 'night';
  }
  function tmPaint() { var t = tmNow(); layers.forEach(function (l) { if (l.dataset.tm !== t) l.dataset.tm = t; }); }
  setInterval(tmPaint, 300000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tmPaint(); clocks(); } });

  function mount(el) {
    if (!el) return null;
    var old = el.querySelector(':scope > .obg'); if (old) return old;
    style();
    var l = document.createElement('div'); l.className = 'obg'; l.setAttribute('aria-hidden', 'true');
    l.innerHTML = '<div class="obg-st"></div><div class="obg-tm"></div><div class="obg-sh"></div>';
    l.dataset.tm = tmNow();
    el.insertBefore(l, el.firstChild);
    el.classList.add('has-obg');
    layers.push(l);
    paintStill(l);
    if (window.ResizeObserver) new ResizeObserver(function () { paintClock(l); }).observe(l);   // 메뉴가 열리거나 창 크기가 바뀌면 시계 자리도 다시 맞춘다
    if (scene) schedule(); else later(startLive);
    return l;
  }
  addEventListener('resize', function () { layers.forEach(paintStill); camera(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && scene) schedule(); });

  window.OfficeBg = { mount: mount, capable: capable, live: function () { return liveOn && !!scene; }, scene: function () { return scene; } };
})();

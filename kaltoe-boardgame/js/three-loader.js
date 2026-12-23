/* ===== 3D 엔진(three.min.js, 약 589KB) 지연 로딩 =====
   예전에는 게임 페이지마다 <script src="…/three.min.js">로 589KB를 먼저 받고 UI를 그렸다.
   이제 3D 보드를 실제로 열 때(모드 선택 → 대국 시작)만 받아 온다.
   사용법:
     window.loadThree().then(() => { …보드 만들기… });
   이미 받았으면 즉시 resolve, 동시에 여러 번 불러도 한 번만 내려받는다. */
(function () {
  var P = null, veil = null, veilT = null, done = false;

  // three.min.js는 이 파일과 같은 js 폴더에 있다 (앱: ../js/, 단일 게임: js/)
  function base() {
    var s = document.currentScript;
    if (s && s.src) return s.src.replace(/[^/]*$/, '');
    var l = document.getElementsByTagName('script');
    for (var i = l.length - 1; i >= 0; i--) {
      var src = l[i].src || '';
      if (/\/js\/[^/]+\.js(\?|$)/.test(src)) return src.replace(/[^/]*$/, '');
    }
    return 'js/';
  }

  function showVeil() {
    if (veil || veilT) return;
    veilT = setTimeout(function () {
      veilT = null;
      if (done) return;
      veil = document.createElement('div');
      veil.id = 'threeVeil';
      veil.setAttribute('role', 'status');
      // 로딩 그림 (2026-12-23): 6시를 향해 도는 벽시계와 판 위에서 통통 뛰는 돌, 아래에 도움말 한 줄
      var tips = ['막히면 힌트로 추천 수를 볼 수 있어요', '도감에서 모은 칭호를 사원증에 달 수 있어요', '18시부터 한 시간은 코인이 두 배예요', '테마를 바꾸면 판과 돌의 색이 달라져요', '같은 상대에게 지면 다음 대사가 달라져요'];
      veil.innerHTML = '<svg class="tv-art" viewBox="0 0 220 132" aria-hidden="true"><path fill="#2a2038" d="M0 0h220v132H0z"/><path fill="#f39a5c" d="M18 14h92v62H18z"/><path fill="#ffc07a" d="M18 50h92v26H18z"/><path fill="#ffe9b0" d="M76 38h20v20H76z"/><path fill="#5a3f63" d="M18 60h14V46h12v14h10V52h14v24H18zM84 76V58h12v-8h14v26z"/><path fill="#d8c7a0" d="M14 10h100v4H14zM14 76h100v5H14zM14 10h4v70h-4zM110 10h4v70h-4zM62 14h4v62h-4z"/><circle cx="164" cy="40" r="23" fill="#e9d6a6"/><circle cx="164" cy="40" r="19" fill="#fffaf0"/><path stroke="#3b2f22" stroke-width="3" stroke-linecap="round" d="M164 40v13"/><path class="tv-min" stroke="#d9473a" stroke-width="2.5" stroke-linecap="round" d="M164 40V25"/><circle cx="164" cy="40" r="2.5" fill="#3b2f22"/><path fill="#6b4a2c" d="M0 104h220v28H0z"/><path fill="#8a6238" d="M0 104h220v5H0z"/><path fill="#c9924e" d="M62 90h96v14H62z"/><path fill="#e3b06c" d="M62 90h96v4H62z"/><g class="tv-st"><ellipse cx="82" cy="86" rx="9" ry="5" fill="#16171a"/><ellipse cx="110" cy="86" rx="9" ry="5" fill="#f6f2ea"/><ellipse cx="138" cy="86" rx="9" ry="5" fill="#16171a"/></g></svg><span class="tv-t">3D 보드를 준비하고 있어요…</span><small>' + tips[Math.floor(Math.random() * tips.length)] + '</small>';
      (document.body || document.documentElement).appendChild(veil);
    }, 150);
  }
  function hasGL() {
    try {
      var c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!g) return false;
      var x = g.getExtension && g.getExtension('WEBGL_lose_context'); if (x && x.loseContext) x.loseContext();   // 확인만 하고 바로 돌려준다
      return true;
    } catch (e) { return false; }
  }
  function hideVeil() {
    if (veilT) { clearTimeout(veilT); veilT = null; }
    if (veil && veil.parentNode) veil.parentNode.removeChild(veil);
    veil = null;
  }

  // quiet: 메뉴 배경(office-bg.js)처럼 뒤에서 조용히 받을 때는 '3D 보드를 준비하고 있어요' 안내를 띄우지 않는다
  function load(o) {
    if (P) { if (!(o && o.quiet) && !done) showVeil(); return P; }
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!(o && o.quiet)) showVeil();
    // 배포 직후나 지하철처럼 받다가 끊기는 때가 있다: 0.6초·2초 뒤 두 번까지 다시 받아 본다
    function get(name, ok, fail, n) {
      var el = document.createElement('script');
      el.src = base() + name; el.async = true;
      el.onload = ok;
      el.onerror = function () { if (el.parentNode) el.parentNode.removeChild(el); if (n < 2) setTimeout(function () { get(name, ok, fail, n + 1); }, n ? 2000 : 600); else fail(); };
      document.head.appendChild(el);
    }
    P = new Promise(function (resolve, reject) {
      get('three.min.js', function () {
        if (!window.THREE) { hideVeil(); P = null; reject(new Error('three.min.js loaded but THREE is missing')); return; }
        // WebGL 이 없는 기기: 판을 CPU 로 그려 주는 soft3d.js 를 마저 받는다 (게임 화면에서만)
        if (window.GAME_ID && window.GAME_ID !== 'home' && !hasGL()) {
          get('soft3d.js', ready, ready, 0);
        } else ready();
      }, function () { hideVeil(); P = null; reject(new Error('three.min.js load failed')); }, 0);
      function ready() {
        done = true; hideVeil();
        // 화질(GQ)처럼 three가 있어야 준비되는 모듈이 이 신호를 듣는다
        try { window.dispatchEvent(new Event('three-ready')); } catch (e) {}
        resolve(window.THREE);
      };
    });
    return P;
  }

  window.loadThree = load;
  window.threeReady = function () { return !!window.THREE && (done || !P); };
})();

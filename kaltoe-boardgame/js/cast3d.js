/* Voxel 잼 cast for story, ID card, and results.
   Quality bar: 별자국 캐릭터 (NestScreen surfaceCharacter) — MeshStandardMaterial
   (roughness .85 · metalness .05), 쿨 앰비언트 + 웜 키 + 블루 림 3점 조명,
   픽셀비율 최대 2, ACES 톤매핑. 복장은 오피스룩이다: 정장 재킷·라펠, 셔츠 칼라,
   넥타이 매듭, 벨트, 광택 구두, 사원증. 별자국 파일은 건드리지 않는다.
   One rig, no binary meshes. Low quality uses a 2D still. */
(function () {
  'use strict';
  if (window.Cast3D) return;

  var SKIN = 0xf0c49b, HAIR = 0x2a231d, EYE = 0x24201c, MOUTH = 0x8d5b4a;
  var LOOKS = [
    { suit: 0xffc53a, shirt: 0xfff4ea, shoe: 0xf7f7f4, tie: 0, hair: 0x3a2a22, pat: 1, kid: 1, shorts: 0x2a6fe0 },
    { suit: 0x3f6fd8, shirt: 0xdfe9ff, shoe: 0x191a20, tie: 0, hair: HAIR, pat: 1, badge: 1 },
    { suit: 0x5b7ea6, shirt: 0xf4f7fb, shoe: 0x2a3038, tie: 0x2f6f4e, hair: HAIR, pat: 1 },
    { suit: 0x4e5968, shirt: 0xe6ebf2, shoe: 0x1c1e24, tie: 0x245c86, hair: 0x241c18, pat: 1, glasses: 1 },
    { suit: 0x6a5344, shirt: 0xf3efe6, shoe: 0x2a2118, tie: 0x8a3a2a, hair: 0x2a221c, pat: 2 },
    { suit: 0x3e5344, shirt: 0xe7efe8, shoe: 0x1e2420, tie: 0x1f3a32, hair: 0x6a645c, pat: 1, gray: 1 },
    { suit: 0x243656, shirt: 0xf7f4ee, shoe: 0x141820, tie: 0xb4332a, hair: 0x1a1614, pat: 2, boss: 1 },
    { suit: 0x2c3038, shirt: 0xe8e6e2, shoe: 0x121418, tie: 0xc6a15a, hair: 0x3a342e, pat: 2 },
    { suit: 0x1c1e24, shirt: 0xd8dbe2, shoe: 0x0e1014, tie: 0x8a909c, hair: 0xb7b2aa, pat: 2, glasses: 1 },
    { suit: 0x16141c, shirt: 0xf3efe4, shoe: 0x100e0c, tie: 0xd6a440, hair: 0x14110e, pat: 2, boss: 1 }
  ];

  function look(rank) { return LOOKS[Math.max(0, Math.min(9, (rank || 1) - 1))]; }

  function lowEnd() {
    try {
      if (window.GQ && GQ.level === 'low') return true;
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    } catch (e) {}
    return false;
  }

  /* The flat still can be asked to draw into a plain container (story stage, uix hero slot),
     not only into a canvas — give that container a canvas of its own.
     A left-over 3D view canvas is dropped first: one canvas cannot be both WebGL and 2D. */
  function stillCanvas(node) {
    if (!node) return null;
    if (node.tagName === 'CANVAS') return node;
    var cv = node.querySelector('canvas.cast-still');
    if (cv) return cv;
    var stale = node.querySelector('canvas.cast-view');
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    cv = document.createElement('canvas');
    cv.className = 'cast-still';
    cv.setAttribute('aria-hidden', 'true');
    node.appendChild(cv);
    return cv;
  }

  /* Flat front view — the still used on the ID card, stage cells, and low-end devices. */
  function draw2d(node, rank) {
    var cv = stillCanvas(node); if (!cv) return false;
    var L = look(rank), dpr = Math.min(2, window.devicePixelRatio || 1);
    var host = cv === node ? cv : node;
    var w = host.clientWidth || cv.width || 48, h = host.clientHeight || cv.height || 64;
    cv.width = Math.max(2, Math.round(w * dpr)); cv.height = Math.max(2, Math.round(h * dpr));
    var cx = cv.getContext('2d'); if (!cx) return false; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, w, h);
    function box(x, y, bw, bh, col) { cx.fillStyle = col; cx.fillRect(x, y, bw, bh); }
    // 위에서 빛이 떨어지는 느낌: 세로 그라데이션 + 오른쪽 그늘 + 바닥 접지 그림자
    function shade(x, y, bw, bh, col) {
      var gr = cx.createLinearGradient(x, y, x + bw, y + bh);
      gr.addColorStop(0, col); gr.addColorStop(0.55, col); gr.addColorStop(1, 'rgba(20,12,6,0.28)');
      cx.fillStyle = col; cx.fillRect(x, y, bw, bh);
      cx.fillStyle = gr; cx.fillRect(x, y, bw, bh);
      cx.fillStyle = 'rgba(255,244,220,0.20)'; cx.fillRect(x, y, Math.max(1, bw * 0.16), bh);
    }
    function groundShadow(cx0, cy0, rw) {
      cx.save(); cx.translate(cx0, cy0); cx.scale(1, 0.32);
      var rg = cx.createRadialGradient(0, 0, rw * 0.1, 0, 0, rw);
      rg.addColorStop(0, 'rgba(0,0,0,0.42)'); rg.addColorStop(0.7, 'rgba(0,0,0,0.20)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      cx.fillStyle = rg; cx.beginPath(); cx.arc(0, 0, rw, 0, Math.PI * 2); cx.fill(); cx.restore();
    }
    var hex = function (n) { return '#' + n.toString(16).padStart(6, '0'); };
    var s = hex(L.suit), sh = hex(L.shirt), sk = '#f0c49b', hr = hex(L.hair);
    if (L.kid) {
      var u0 = Math.min(w, h) / 28;
      var x0 = (w - 16 * u0) / 2, y0 = h - 22 * u0;
      box(x0 + 5 * u0, y0 + 14 * u0, 2.4 * u0, 5 * u0, '#2a6fe0');
      box(x0 + 8.6 * u0, y0 + 14 * u0, 2.4 * u0, 5 * u0, '#2a6fe0');
      box(x0 + 4.6 * u0, y0 + 18.4 * u0, 3.2 * u0, 1.4 * u0, '#f7f7f4');
      box(x0 + 8.2 * u0, y0 + 18.4 * u0, 3.2 * u0, 1.4 * u0, '#f7f7f4');
      box(x0 + 4.2 * u0, y0 + 8.2 * u0, 7.6 * u0, 6.2 * u0, s);
      box(x0 + 11.2 * u0, y0 + 9.2 * u0, 2.2 * u0, 3.4 * u0, '#3aa0a8');
      box(x0 + 3.4 * u0, y0 + 1.2 * u0, 9.2 * u0, 7.4 * u0, sk);
      box(x0 + 5 * u0, y0 + 3.2 * u0, 1.6 * u0, 1.8 * u0, '#24201c');
      box(x0 + 9.2 * u0, y0 + 3.2 * u0, 1.6 * u0, 1.8 * u0, '#24201c');
      box(x0 + 4.2 * u0, y0 + 5.2 * u0, 1.4 * u0, 0.8 * u0, '#ff8fa3');
      box(x0 + 10.2 * u0, y0 + 5.2 * u0, 1.4 * u0, 0.8 * u0, '#ff8fa3');
      box(x0 + 3.2 * u0, y0 + 0.2 * u0, 9.6 * u0, 2.2 * u0, '#ffd24a');
      box(x0 + 6.6 * u0, y0 + 6.6 * u0, 2.4 * u0, 0.4 * u0, '#8d5b4a');
      return;
    }
    var u = Math.min(w, h) / 28;
    var ox = (w - 16 * u) / 2, oy = h - 26 * u;
    groundShadow(ox + 8 * u, oy + 25.2 * u, 6.4 * u);
    shade(ox + 4 * u, oy + 16 * u, 3.2 * u, 8 * u, s);          // 정장 바지
    shade(ox + 8.8 * u, oy + 16 * u, 3.2 * u, 8 * u, s);
    box(ox + 3.2 * u, oy + 15.2 * u, 9.6 * u, 1.1 * u, '#241a12');   // 벨트
    box(ox + 7.3 * u, oy + 15.35 * u, 1.4 * u, 0.8 * u, '#d6a440');  // 버클
    box(ox + 3.6 * u, oy + 23 * u, 4 * u, 1.6 * u, hex(L.shoe));    // 구두
    box(ox + 8.4 * u, oy + 23 * u, 4 * u, 1.6 * u, hex(L.shoe));
    box(ox + 3.9 * u, oy + 23.15 * u, 1.6 * u, 0.4 * u, 'rgba(255,255,255,0.35)');  // 구두 광택
    box(ox + 8.7 * u, oy + 23.15 * u, 1.6 * u, 0.4 * u, 'rgba(255,255,255,0.35)');
    shade(ox + 3.2 * u, oy + 8 * u, 9.6 * u, 8.5 * u, s);       // 재킷
    box(ox + 6.2 * u, oy + 9 * u, 3.2 * u, 6 * u, sh);          // 셔츠
    box(ox + 6.2 * u, oy + 8.6 * u, 3.2 * u, 0.7 * u, sh);      // 셔츠 칼라
    box(ox + 5.7 * u, oy + 8.4 * u, 0.9 * u, 2.6 * u, s);       // 라펠
    box(ox + 9.4 * u, oy + 8.4 * u, 0.9 * u, 2.6 * u, s);
    if (L.tie) { box(ox + 7.45 * u, oy + 8.9 * u, 1.0 * u, 0.9 * u, hex(L.tie));   // 넥타이 매듭
      box(ox + 7.3 * u, oy + 9.7 * u, 1.3 * u, 3.8 * u, hex(L.tie)); }
    if (L.badge) { box(ox + 9.2 * u, oy + 10 * u, 2.2 * u, 2.8 * u, '#f4f1ea'); box(ox + 9.2 * u, oy + 10 * u, 2.2 * u, 0.6 * u, '#f0cf7a'); }
    box(ox + 1.2 * u, oy + 8.4 * u, 2.2 * u, 7 * u, s);
    box(ox + 12.6 * u, oy + 8.4 * u, 2.2 * u, 7 * u, s);
    shade(ox + 4 * u, oy + 1.2 * u, 8 * u, 7.2 * u, sk);
    box(ox + 4.5 * u, oy + 5.4 * u, 1.3 * u, 0.7 * u, 'rgba(255,143,163,0.45)');   // 볼터치
    box(ox + 10.2 * u, oy + 5.4 * u, 1.3 * u, 0.7 * u, 'rgba(255,143,163,0.45)');
    box(ox + 3.6 * u, oy + 0.4 * u, 8.8 * u, 2.4 * u, hr);
    box(ox + 4.4 * u, oy + 0.7 * u, 3.4 * u, 0.5 * u, 'rgba(255,255,255,0.22)');   // 머리 윤기
    box(ox + 3.6 * u, oy + 2.2 * u, 0.7 * u, 3 * u, hr);
    box(ox + 11.7 * u, oy + 2.2 * u, 0.7 * u, 3 * u, hr);
    cx.fillStyle = '#24201c';
    box(ox + 5.6 * u, oy + 3.6 * u, 1.1 * u, 1.3 * u, '#24201c');
    box(ox + 9.2 * u, oy + 3.6 * u, 1.1 * u, 1.3 * u, '#24201c');
    box(ox + 7 * u, oy + 6.2 * u, 2 * u, 0.45 * u, '#8d5b4a');
    if (L.glasses) { cx.strokeStyle = '#d6a440'; cx.lineWidth = Math.max(1, u * 0.35); cx.strokeRect(ox + 5.2 * u, oy + 3.3 * u, 2 * u, 1.8 * u); cx.strokeRect(ox + 8.8 * u, oy + 3.3 * u, 2 * u, 1.8 * u); }
    // container target: the still is the only character on screen, so follow orientation changes
    if (cv !== node) watch(node, rank);
    return true;
  }

  /* Redraw the flat still when its box changes size (tablet rotation, split view). */
  function watch(node, rank) {
    if (!node || node.__cast2dRo || !window.ResizeObserver) return;
    try {
      node.__cast2dRo = new ResizeObserver(function () { draw2d(node, rank); });
      node.__cast2dRo.observe(node);
    } catch (e) { node.__cast2dRo = null; }
  }

  /* motion:false asks for a single rendered frame (동작 줄이기 · 낮은 화질). The scene still gets the
     real 3D character — just without the idle sway — and the flat still stays as the fallback. */
  function wants3d(opts) {
    if (typeof window.loadThree !== 'function') return false;
    if (opts && opts.motion === false) return true;
    return !lowEnd();
  }

  var jobs = new Map();

  /* WebGL 컨텍스트는 페이지마다 몇 개뿐이다 (Chrome 은 16개를 넘기면 가장 오래된 것부터 강제로 뺏는다).
     예전에는 캐릭터를 그릴 때마다 새 컨텍스트를 만들고 놓아주지 않아서, 시나리오 장면이 쌓이면
     마지막에는 보드(공유 렌더러)의 컨텍스트까지 뺏겼다 — 화면 전체가 하얗게 되고 스스로 돌아오지 않는다.
     그래서 (1) 한 자리에서는 쓰던 캔버스·컨텍스트를 이어 쓰고, (2) 자리를 비우면 반드시 돌려주고,
     (3) 동시에 살아 있는 컨텍스트는 MAX_LIVE 개로 묶어 둔다. */
  var MAX_LIVE = 4, live = [];
  function forget(renderer) {
    for (var k = live.length - 1; k >= 0; k--) if (live[k] === renderer) live.splice(k, 1);
    // quality.js 는 만든 렌더러를 모두 들고 있다 — 여기서 빼지 않으면 캔버스·컨텍스트가 GC 되지 않는다
    try { if (window.GQ && GQ.renderers) GQ.renderers = GQ.renderers.filter(function (r) { return r !== renderer; }); } catch (e) {}
  }
  function release(renderer) {
    if (!renderer || renderer.__castDead) return;
    renderer.__castDead = true;
    // forceContextLoss 를 거친 캔버스는 다시 쓸 수 없다 — 다음 그림이 새 캔버스로 갈아 끼우게 표시해 둔다
    try { if (renderer.domElement) renderer.domElement.__castCtxDead = true; } catch (e) {}
    try { var owner = renderer.__castOwner; if (owner && owner.__castRenderer === renderer) owner.__castRenderer = null; } catch (e) {}
    // 그 자리의 그림 루프도 같이 세운다 — 놓아준 렌더러를 계속 그리면 lost 컨텍스트에 매 프레임 렌더를 시도한다
    try { var stopper = renderer.__castStopFn; if (stopper) { renderer.__castStopFn = null; stopper(); } } catch (e) {}
    try { renderer.dispose(); } catch (e) {}
    try { if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (e) {}
    forget(renderer);
  }
  function trimLive() { while (live.length > MAX_LIVE) release(live[0]); }
  /* 화면에서 이미 사라진 캐릭터의 컨텍스트를 돌려준다.
     결과 카드·적발창·시나리오처럼 무대를 통째로 다시 그리는 자리는 예전 캔버스가 DOM 밖으로 나가는데,
     그때 컨텍스트를 놓아주지 않으면 재도전·대사 한 줄마다 하나씩 쌓여 보드의 컨텍스트까지 밀려난다. */
  function sweep() {
    if (!live.length) return;
    for (var k = live.length - 1; k >= 0; k--) {
      var r = live[k];
      if (!r.domElement || !r.domElement.isConnected) release(r);
    }
  }

  function show(canvas, opts) {
    opts = opts || {};
    if (opts.flat || !wants3d(opts)) { try { draw2d(canvas, opts.rank || 1); } catch (e) { console.error('[cast]', e); } return Promise.resolve(false); }
    sweep();
    // 같은 자리에 다시 그린다(장면 다음 대사): 이전 화면은 멈추되 컨텍스트는 남겨 다음 그림이 이어 쓴다
    if (canvas.__castStop) { try { canvas.__castStop(false); } catch (e) {} canvas.__castStop = null; }
    var token = {};
    jobs.set(canvas, token);
    return window.loadThree().then(function () {
      if (jobs.get(canvas) !== token) return false;
      return mount3d(canvas, opts, token);
    }).catch(function (err) { console.error('[cast]', err); try { draw2d(canvas, opts.rank || 1); } catch (e2) { console.error('[cast2d]', e2); } return false; });
  }

  function mount3d(canvas, opts, token) {
    var T = window.THREE, L = look(opts.rank || 1);
    var view = canvas.__castView && canvas.__castView.parentNode ? canvas.__castView : null;
    if (!view) {
      if (canvas.tagName !== 'CANVAS') {
        view = document.createElement('canvas');
        view.className = 'cast-view';
        canvas.appendChild(view);
        canvas.__castView = view;
      } else view = canvas;
    }
    // 컨텍스트를 돌려준(forceContextLoss) 캔버스는 같은 자리에 새 캔버스를 갈아 끼운다
    if (view.__castCtxDead) {
      var fresh = document.createElement('canvas');
      fresh.className = view.className || 'cast-view';
      if (view.parentNode) view.parentNode.replaceChild(fresh, view);
      else if (canvas.tagName !== 'CANVAS') canvas.appendChild(fresh);
      else { try { draw2d(canvas, opts.rank || 1); } catch (e) {} return false; }
      view = fresh;
      canvas.__castView = view;
    }
    view.style.display = '';
    view.style.visibility = '';
    var stale = canvas.querySelector ? canvas.querySelector('canvas.cast-still') : null;
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    /* 같은 캔버스에 WebGLRenderer 를 새로 만들면 안 된다. getContext 는 같은 컨텍스트를 돌려주는데
       새 렌더러의 상태 캐시(프로그램·텍스처·VAO·조명)는 비어 있어 실제 GL 상태와 어긋난다.
       대사 두 번째 줄부터 캐릭터와 사무실이 전부 하얗게 날아가던 원인이 이것이다.
       그래서 같은 자리에서는 렌더러 자체를 주차해 두고 다음 대사가 이어 쓴다. */
    var renderer = canvas.__castRenderer;
    if (renderer && (renderer.__castDead || renderer.domElement !== view)) renderer = null;
    if (renderer) {
      var gl0 = null;
      try { gl0 = renderer.getContext(); } catch (e) {}
      if (!gl0 || (gl0.isContextLost && gl0.isContextLost())) {
        release(renderer); renderer = null;
        // 잃은 컨텍스트의 캔버스는 재사용 불가 — 새 캔버스로 갈아 끼우고 아래에서 렌더러를 새로 만든다
        var fresh2 = document.createElement('canvas');
        fresh2.className = view.className || 'cast-view';
        if (view.parentNode) view.parentNode.replaceChild(fresh2, view);
        else if (canvas.tagName !== 'CANVAS') canvas.appendChild(fresh2);
        else { try { draw2d(canvas, opts.rank || 1); } catch (e) {} return false; }
        view = fresh2;
        canvas.__castView = view;
      }
    }
    if (!renderer) {
      try { renderer = new T.WebGLRenderer({ canvas: view, antialias: true, alpha: true, powerPreference: 'low-power', stencil: false }); }
      catch (e) { console.error('[cast] context', e); try { draw2d(canvas, opts.rank || 1); } catch (e2) {} return false; }
      live.push(renderer); trimLive();
    }
    canvas.__castRenderer = renderer;
    renderer.__castOwner = canvas;
    if (view.__castOnLost) { try { view.removeEventListener('webglcontextlost', view.__castOnLost, false); } catch (e) {} view.__castOnLost = null; }
    // 별자국과 같은 상한(2). 화질(GQ) 설정이 기기별로 다시 캡을 씌운다 — 해상도를 낮추는 경량화가 아니다.
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    var scene = new T.Scene();
    var bgTex = backdropTex(T, opts.office === false ? 0x243044 : roomColor(opts.rank, opts.room));
    scene.background = bgTex;
    var envTex = null;
    try { envTex = studioEnv(T, renderer); scene.environment = envTex; } catch (e) { envTex = null; }
    // 별자국 3점 조명: 쿨 앰비언트/하늘빛 + 웜 키(그림자) + 블루 림
    scene.add(new T.HemisphereLight(0xdfe9ff, 0x3a2c20, 0.55));
    scene.add(new T.AmbientLight(0xdfe9ff, 0.35));
    var dir = new T.DirectionalLight(0xfff2d8, 1.35);
    dir.position.set(2.6, 4.2, 3.2);
    dir.castShadow = true;
    dir.shadow.mapSize.set(2048, 2048);                 // quality.js가 화질 단계로 스케일한다 (낮음 512)
    dir.shadow.camera.left = -2.2; dir.shadow.camera.right = 2.2;
    dir.shadow.camera.top = 2.9; dir.shadow.camera.bottom = -0.6;
    dir.shadow.camera.near = 0.5; dir.shadow.camera.far = 12;
    dir.shadow.bias = -0.0005; dir.shadow.normalBias = 0.02; dir.shadow.radius = 6;
    scene.add(dir);
    var rim = new T.DirectionalLight(0x86b4ff, 0.75);
    rim.position.set(-3.2, 2.4, -2.6);
    scene.add(rim);
    var bounce = new T.DirectionalLight(0xffd9a8, 0.28);
    bounce.position.set(-1.5, 0.8, 3.5);
    scene.add(bounce);
    if (opts.office !== false) {
      // 창문 쪽에서 들어오는 빛: 밤에는 차가운 달빛, 낮에는 따뜻한 햇빛이 어깨를 감싼다
      var night = opts.room === 'night';
      var win = new T.PointLight(night ? 0x7fa6ff : 0xffcf96, night ? 0.55 : 0.7, 4.2, 1.6);
      win.position.set(0.75, 1.45, -0.55);
      scene.add(win);
    }
    var camera = new T.PerspectiveCamera(32, 1, 0.4, 14);
    var box = canvas.tagName === 'CANVAS' ? view : canvas;
    var wide = opts.office !== false && !opts.close && !opts.walk && opts.pose !== 'tattle';
    var loop = opts.motion !== false;   // false: 한 프레임만 그린다 (동작 줄이기 · 낮은 화질)
    var ready = false;
    var headTop = 2.18;                 // 캐릭터를 만든 뒤 실제 머리 끝으로 바꾼다
    function frameWide() {
      // 머리 위 여백을 두고 발끝까지, 그리고 가로로는 책상·창문이 보일 만큼 물러선다
      var y0 = -0.12, y1 = headTop + 0.16, mid = (y0 + y1) / 2;
      var fov = 30, t = Math.tan(fov * Math.PI / 360), asp = camera.aspect || 1;
      var dist = Math.max((y1 - y0) * 1.04 / 2 / t, 1.0 / (t * asp));
      dist = Math.min(dist, 6.4);
      camera.fov = fov;
      camera.position.set(0.05, mid + 0.06, dist);
      camera.lookAt(0, mid, 0.12);
    }
    function fit() {
      var w = box.clientWidth, h = box.clientHeight;
      if (w < 2 || h < 2) return;
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (wide) frameWide();
      camera.updateProjectionMatrix();
      // 16:9 같은 넓은 화면에서는 벽·바닥을 화면 너비만큼 옆으로 늘려 양옆이 비지 않게 한다 (검은 막대 방지)
      if (wide && officeRig) {
        var distW = camera.position.z + 1.0;
        var visW = 2 * distW * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
        var kx = Math.max(1, visW / 4.2);
        if (officeRig.wall) officeRig.wall.scale.x = kx;
        if (officeRig.floor) officeRig.floor.scale.x = Math.max(1, visW / 3.4);
        if (officeRig.tex) officeRig.tex.repeat.x = kx;
        officeRig.kx = kx;
      }
      if (!loop && ready) renderer.render(scene, camera);   // 정지 화면: 크기가 바뀌면 한 장 다시
    }
    fit();
    requestAnimationFrame(fit);
    var ro = null;
    if (window.ResizeObserver) { try { ro = new ResizeObserver(fit); ro.observe(box); } catch (e) {} }
    var shop = workshop(T);
    shop.own(bgTex); if (envTex) shop.own(envTex);
    var officeRig = null;
    if (opts.office !== false) officeRig = buildOffice(shop, T, scene, opts.rank, opts.room);
    var plain = !!opts.plain;
    shop.usePattern(plain ? 0 : (L.pat || 1), plain ? {} : hairMap(L));
    var rig = buildBody(shop, L, plain);
    var baseY = opts.office === false ? 0 : (L.kid ? 0.048 : 0.115);
    rig.root.position.y = baseY;
    scene.add(rig.root);
    try { var bb = new T.Box3().setFromObject(rig.root); if (isFinite(bb.max.y) && bb.max.y > 0.3) { headTop = bb.max.y; fit(); } } catch (e) {}
    var contact = new T.Mesh(new T.PlaneGeometry(1.35, 0.9),
      new T.MeshBasicMaterial({ map: contactTex(T), transparent: true, depthWrite: false, opacity: 0.85 }));
    contact.rotation.x = -Math.PI / 2;
    contact.position.set(0, opts.office === false ? 0.012 : 0.066, 0.04);
    contact.renderOrder = 1;
    scene.add(contact);
    shop.own(contact.geometry); shop.own(contact.material); shop.own(contact.material.map);
    var t0 = Date.now(), raf = 0, alive = true;
    /* 컨텍스트를 잃으면(lost) 그 캔버스는 흰 화면으로 남는다.
       기기·WebView 의 컨텍스트 한도가 빠듯할 때 실제로 일어나는 일이고, 보드가 밀리면 화면 전체가 하얗게 된다.
       잃은 자리는 바로 감추고 2D 스틸로 대체해서 흰 캔버스가 화면에 남지 않게 한다. */
    function onLost(e) {
      try { if (e) e.preventDefault(); } catch (err) {}
      if (!alive) return;
      alive = false; cancelAnimationFrame(raf);
      try { if (ro) ro.disconnect(); } catch (err) {}
      try { shop.dispose(); } catch (err) {}
      try { view.style.visibility = 'hidden'; } catch (err) {}
      if (canvas.__castStop === stop) canvas.__castStop = null;
      if (jobs.get(canvas) === token) jobs.delete(canvas);
      release(renderer);
      try { draw2d(canvas, opts.rank || 1); } catch (err) {}
    }
    view.__castOnLost = onLost;
    view.addEventListener('webglcontextlost', onLost, false);
    function frame() {
      if (!alive || jobs.get(canvas) !== token) return;
      var clock = (Date.now() - t0) / 1000;
      var walk = opts.walk ? Math.min(1, clock / 1.5) : 1;
      rig.root.position.z = opts.walk ? 1.6 * (1 - walk) : 0;
      var hip = rig.hipY == null ? 0.76 : rig.hipY;
      var kid = !!L.kid;
      if (opts.pose === 'tattle') {
        var hop = Math.pow(Math.abs(Math.sin(clock * 6.5)), 1.35);
        rig.root.position.y = baseY + hop * (kid ? 0.1 : 0.06);
        rig.legL.rotation.x = -0.1 - hop * 0.9;
        rig.legR.rotation.x = 0.18;
        rig.armR.rotation.x = -1.5;
        rig.armR.rotation.z = -0.2;
        rig.armL.rotation.x = -0.2;
        rig.armL.rotation.z = 1.2;
        rig.torso.position.y = hip + Math.sin(clock * 6.5) * 0.015;
        rig.torso.rotation.z = Math.sin(clock * 6.5) * 0.05;
        if (rig.face && rig.face.mouth) {
          rig.face.mouth.rotation.z = 0.45;
          rig.face.mouth.scale.set(1.4, 0.35 + Math.abs(Math.sin(clock * 8)) * 0.3, 1);
          rig.face.eyeL.scale.y = 0.62;
          rig.face.eyeR.scale.y = 0.62;
        }
      } else {
        var swing = opts.walk && walk < 1 ? Math.sin(clock * 8) * 0.45 : Math.sin(clock * 1.6) * 0.08;
        rig.armL.rotation.x = swing;
        rig.armR.rotation.x = -swing * 0.8;
        rig.armL.rotation.z = 0;
        rig.armR.rotation.z = 0;
        rig.legL.rotation.x = -swing * 0.7;
        rig.legR.rotation.x = swing * 0.7;
        rig.torso.position.y = hip + Math.sin(clock * 2) * (kid ? 0.01 : 0.015);
        rig.torso.rotation.z = 0;
        if (rig.face && rig.face.mouth) {
          rig.face.mouth.rotation.z = 0;
          rig.face.mouth.scale.set(1, 1 + Math.sin(clock * 6) * (opts.talk ? 0.8 : 0.15), 1);
          rig.face.eyeL.scale.y = 1;
          rig.face.eyeR.scale.y = 1;
        }
      }
      if (!wide) {
        var lookY = kid ? 0.58 : (opts.close ? 1.22 : 1.05);
        var camZ = kid ? (opts.pose === 'tattle' ? 2.15 : 2.25) : (opts.close ? 2.7 : 3.2);
        var camY = kid ? 0.66 : (opts.close ? 1.28 : 1.18);
        camera.position.set(kid ? 0.28 : 0.06, camY, camZ);
        camera.lookAt(0, lookY, 0);
      }
      renderer.render(scene, camera);
      if (loop) raf = requestAnimationFrame(frame);
    }
    frame();
    ready = true;
    function stop(releaseIt) {
      alive = false; cancelAnimationFrame(raf);
      renderer.__castStopFn = null;
      try { if (ro) ro.disconnect(); shop.dispose(); } catch (e) {}
      if (releaseIt === false) {          // 다음 대사가 같은 자리에 그린다: 렌더러·컨텍스트를 주차해 이어 쓴다
        view.style.display = 'none';
        canvas.__castView = view;
        canvas.__castRenderer = renderer;
        return;
      }
      release(renderer);
      // 죽은 캔버스는 자리에 남겨 둔다 — 다음 그림이 새 캔버스로 갈아 끼울 자리 표시가 된다
      view.style.display = 'none';
      canvas.__castView = view;
    }
    canvas.__castStop = stop;
    renderer.__castStopFn = stop;
    return true;
  }

  // 배경: 단색 대신 위가 밝고 아래가 어두운 그라데이션 + 캐릭터 뒤 빛 웅덩이
  function backdropTex(T, hex) {
    var c = new T.Color(hex), cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    var g = cv.getContext('2d');
    var top = c.clone().offsetHSL(0, 0, 0.10), bot = c.clone().offsetHSL(0, 0, -0.05);
    var css = function (col) { return '#' + col.getHexString(); };
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, css(top)); gr.addColorStop(0.55, css(c)); gr.addColorStop(1, css(bot));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    var rg = g.createRadialGradient(128, 104, 8, 128, 104, 150);
    rg.addColorStop(0, 'rgba(255,238,205,0.30)'); rg.addColorStop(0.6, 'rgba(255,238,205,0.08)'); rg.addColorStop(1, 'rgba(255,238,205,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    var vg = g.createRadialGradient(128, 128, 90, 128, 128, 190);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.34)');
    g.fillStyle = vg; g.fillRect(0, 0, 256, 256);
    var tex = new T.CanvasTexture(cv);
    tex.encoding = T.sRGBEncoding;
    return tex;
  }

  // 보드(board3d makeStudioEnv)와 같은 방식의 작은 스튜디오 환경맵 — 구두·안경·넥타이핀 반사용
  function studioEnv(T, renderer) {
    var sc = new T.Scene();
    var cv = document.createElement('canvas'); cv.width = 16; cv.height = 256;
    var x = cv.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#e9eef6'); g.addColorStop(0.48, '#7d8797'); g.addColorStop(0.52, '#4a4440'); g.addColorStop(1, '#1c1816');
    x.fillStyle = g; x.fillRect(0, 0, 16, 256);
    sc.add(new T.Mesh(new T.SphereGeometry(50, 32, 16),
      new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), side: T.BackSide })));
    var panel = function (w, h, px, py, pz, k) {
      var m = new T.Mesh(new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide }));
      m.position.set(px, py, pz); m.lookAt(0, 0, 0); sc.add(m);
    };
    panel(34, 14, 0, 42, 4, 2.6); panel(12, 22, -38, 14, 14, 1.6); panel(12, 22, 36, 12, -16, 1.1);
    var pm = new T.PMREMGenerator(renderer);
    var env = pm.fromScene(sc, 0.035).texture;
    pm.dispose();
    return env;
  }

  function contactTex(T) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 128;
    var g = cv.getContext('2d');
    var rg = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    rg.addColorStop(0, 'rgba(0,0,0,0.50)'); rg.addColorStop(0.55, 'rgba(0,0,0,0.32)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(cv);
  }

  function roomColor(rank, room) {
    if (room === 'boss' || rank >= 10) return 0x1a1208;
    if (room === 'night' || rank >= 7) return 0x141820;
    if (room === 'roof') return 0x2a2118;
    return 0x1c2430;
  }

  function hairMap(L) {
    var m = {}; m[L.shoe] = 5; m[L.hair] = 3; return m;
  }

  /* 옷감 텍스처 128px: 직조(씨실·날실) + 패턴별 질감.
     1=오피스 정장 직조, 2=핀스트라이프 체크, 3=머리카락 결, 5=구두 가죽 결 */
  function clothTex(T, color, pattern) {
    var c = new T.Color(color), cv = document.createElement('canvas');
    var S = 128;
    cv.width = cv.height = S;
    var g = cv.getContext('2d'), img = g.createImageData(S, S), d = img.data;
    var r = Math.round(c.r * 255), gc = Math.round(c.g * 255), b = Math.round(c.b * 255);
    for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
      var n = ((x * 13 + y * 7) % 17) - 8, k = 1;
      var weave = (((x >> 1) + (y >> 1)) % 2) ? 0.965 : 1.035;      // 직조 요철
      if (pattern === 2) {                                          // 핀스트라이프 + 옅은 체크
        k = weave;
        if (x % 32 < 2) k *= 1.22;
        else if (x % 32 === 16) k *= 0.92;
        if (y % 32 < 1) k *= 0.94;
      } else if (pattern === 3) {                                   // 머리카락: 세로 결 + 윤기 띠
        k = 0.88 + ((x * 7 + ((y * y) >> 4)) % 11) * 0.022;
        if (x % 23 < 3) k *= 1.13;
      } else if (pattern === 5) {                                   // 가죽: 셀 단위 결 + 주름
        var cell = ((x >> 2) * 31 + (y >> 2) * 17) % 13;
        k = 0.92 + cell * 0.012;
        if (((x + y * 2) % 41) < 1) k *= 0.9;
      } else {                                                      // 정장 직조 + 슬럽(굵기 변화)
        k = weave * (1 + n * 0.008);
        if (y % 19 === 0) k *= 0.97;
      }
      var i = (y * S + x) * 4;
      d[i] = Math.max(0, Math.min(255, r * k)); d[i + 1] = Math.max(0, Math.min(255, gc * k)); d[i + 2] = Math.max(0, Math.min(255, b * k)); d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    var tex = new T.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }
  function workshop(T) {
    var geos = {}, mats = {}, bin = [];
    function geo(w, h, d) {
      var k = w + 'x' + h + 'x' + d;
      if (!geos[k]) { geos[k] = new T.BoxGeometry(w, h, d); bin.push(geos[k]); }
      return geos[k];
    }
    // 표면별 거칠기: 옷감은 별자국 기본값(.85/.05), 피부·머리·구두·눈은 더 매끈하게 반사한다
    function finish(color, pattern) {
      if (color === EYE) return { roughness: 0.22, metalness: 0.05, envMapIntensity: 0.9 };
      if (color === SKIN) return { roughness: 0.58, metalness: 0.0, envMapIntensity: 0.35 };
      if (color === MOUTH) return { roughness: 0.5, metalness: 0.0, envMapIntensity: 0.4 };
      if (pattern === 3) return { roughness: 0.42, metalness: 0.05, envMapIntensity: 0.7 };   // 머리
      if (pattern === 5) return { roughness: 0.32, metalness: 0.08, envMapIntensity: 0.9 };   // 구두 광택
      if (pattern === 2) return { roughness: 0.78, metalness: 0.05, envMapIntensity: 0.55 };  // 체크 정장
      return { roughness: 0.85, metalness: 0.05, envMapIntensity: 0.5 };
    }
    function mat(color, pattern) {
      var c = new T.Color(color);
      var k = c.getHexString() + ':' + (pattern || 0);
      if (mats[k]) return mats[k];
      var f = finish(color, pattern);
      var m = new T.MeshStandardMaterial({
        color: 0xffffff, map: pattern ? clothTex(T, color, pattern) : null,
        roughness: f.roughness, metalness: f.metalness, envMapIntensity: f.envMapIntensity
      });
      if (!pattern) m.color.copy(c.convertSRGBToLinear());
      mats[k] = m; bin.push(m); if (m.map) bin.push(m.map); return m;
    }
    var pattern = 0, byColor = {};
    function usePattern(p, map) { pattern = p || 0; byColor = map || {}; }
    function patOf(color, w, h, d) {
      if (color === SKIN || color === EYE || color === MOUTH) return 0;
      if (byColor[color]) return byColor[color];
      if (Math.max(w, h, d) < 0.12) return 0;
      return pattern;
    }
    function box(parent, w, h, d, color, x, y, z) {
      var mesh = new T.Mesh(geo(w, h, d), mat(color, patOf(color, w, h, d)));
      mesh.position.set(x || 0, y || 0, z || 0);
      mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    }
    function sphere(parent, r, color, x, y, z) {
      var g = new T.SphereGeometry(r, 20, 14); bin.push(g);
      var mesh = new T.Mesh(g, mat(color, 0));
      mesh.position.set(x || 0, y || 0, z || 0);
      mesh.castShadow = true; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    }
    function decalMat(color) {
      var c = new T.Color(color), k = 'decal:' + c.getHexString();
      if (mats[k]) return mats[k];
      var m = new T.MeshStandardMaterial({ color: c.convertSRGBToLinear(), roughness: 0.45, metalness: 0.05, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -2 });
      mats[k] = m; bin.push(m); return m;
    }
    function decal(parent, w, h, d, color, x, y, z) {
      var mesh = new T.Mesh(geo(w, h, Math.max(d, 0.03)), decalMat(color));
      mesh.position.set(x || 0, y || 0, z || 0); parent.add(mesh); return mesh;
    }
    function limb(parent, w, h, d, color, x, y, z) {
      var g = new T.Group(); g.position.set(x, y, z); parent.add(g); box(g, w, h, d, color, 0, -h / 2, 0); return g;
    }
    function pivot(parent, x, y, z) { var g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; }
    return { box: box, sphere: sphere, decal: decal, limb: limb, pivot: pivot, usePattern: usePattern, own: function (o) { if (o) bin.push(o); }, dispose: function () { bin.forEach(function (o) { try { o.dispose(); } catch (e) {} }); } };
  }

  /* 잼꼬마 is 60% of an adult (hair top 1.96 → 1.18). Head is a near-cube. */
  function buildKid(shop, L) {
    var hoodie = 0xffc53a, shorts = L.shorts || 0x2a6fe0, sneaker = 0xf7f7f4, sole = 0x243036;
    var pack = 0x3aa0a8, strap = 0x245c86, cap = 0xffd24a, cheek = 0xff8fa3;
    shop.usePattern(1, {});
    var model = new (window.THREE.Group)();
    var rootG = new (window.THREE.Group)();
    rootG.add(model);
    var hip = 0.38, legH = 0.30;
    var legL = shop.limb(model, 0.16, legH, 0.18, shorts, -0.09, hip, 0);
    var legR = shop.limb(model, 0.16, legH, 0.18, shorts, 0.09, hip, 0);
    shop.box(legL, 0.22, 0.10, 0.30, sneaker, 0, -0.29, 0.04);
    shop.box(legR, 0.22, 0.10, 0.30, sneaker, 0, -0.29, 0.04);
    shop.box(legL, 0.24, 0.035, 0.32, sole, 0, -0.348, 0.04);
    shop.box(legR, 0.24, 0.035, 0.32, sole, 0, -0.348, 0.04);
    var torso = shop.pivot(model, 0, hip, 0);
    shop.box(torso, 0.44, 0.26, 0.24, hoodie, 0, 0.15, 0);
    shop.box(torso, 0.50, 0.10, 0.30, shorts, 0, 0.01, 0);
    shop.box(torso, 0.28, 0.22, 0.14, pack, 0, 0.16, -0.206);
    shop.box(torso, 0.045, 0.18, 0.04, strap, -0.14, 0.20, 0.158);
    shop.box(torso, 0.045, 0.18, 0.04, strap, 0.14, 0.20, 0.158);
    shop.box(torso, 0.08, 0.05, 0.04, 0xfff6ea, 0.10, 0.20, 0.158);
    shop.decal(torso, 0.08, 0.02, 0.03, cap, 0.10, 0.215, 0.206);
    var armL = shop.pivot(torso, -0.26, 0.22, 0);
    shop.box(armL, 0.12, 0.22, 0.12, hoodie, 0, -0.11, 0);
    shop.box(armL, 0.16, 0.10, 0.15, SKIN, 0, -0.24, 0);
    var armR = shop.pivot(torso, 0.26, 0.22, 0);
    shop.box(armR, 0.12, 0.22, 0.12, hoodie, 0, -0.11, 0);
    shop.box(armR, 0.16, 0.10, 0.15, SKIN, 0, -0.24, 0);
    var head = shop.pivot(torso, 0, 0.30, 0);
    shop.box(head, 0.46, 0.38, 0.42, SKIN, 0, 0.20, 0);
    var eyeL = shop.decal(head, 0.09, 0.08, 0.04, EYE, -0.10, 0.22, 0.248);
    var eyeR = shop.decal(head, 0.09, 0.08, 0.04, EYE, 0.10, 0.22, 0.248);
    shop.decal(head, 0.028, 0.028, 0.025, 0xffffff, -0.12, 0.245, 0.292);
    shop.decal(head, 0.028, 0.028, 0.025, 0xffffff, 0.08, 0.245, 0.292);
    shop.decal(head, 0.07, 0.035, 0.035, cheek, -0.15, 0.13, 0.248);
    shop.decal(head, 0.07, 0.035, 0.035, cheek, 0.15, 0.13, 0.248);
    var mouth = shop.decal(head, 0.08, 0.032, 0.035, MOUTH, 0, 0.08, 0.248);
    shop.box(head, 0.52, 0.09, 0.48, L.hair, 0, 0.415, 0);
    shop.box(head, 0.54, 0.07, 0.50, cap, 0, 0.485, 0);
    shop.box(head, 0.28, 0.04, 0.16, cap, 0, 0.45, 0.32);
    return { root: rootG, torso: torso, armL: armL, armR: armR, legL: legL, legR: legR, face: { eyeL: eyeL, eyeR: eyeR, mouth: mouth }, hipY: hip };
  }

  function buildBody(shop, L, plain) {
    if (L.kid && !plain) return buildKid(shop, L);
    if (!plain) shop.usePattern(L.pat || 1, hairMap(L));
    else shop.usePattern(0, {});
    var model = new (window.THREE.Group)();
    var rootG = new (window.THREE.Group)();
    rootG.add(model);
    var legL = shop.limb(model, 0.2, 0.66, 0.24, L.suit, -0.13, 0.76, 0);
    var legR = shop.limb(model, 0.2, 0.66, 0.24, L.suit, 0.13, 0.76, 0);
    shop.box(legL, 0.26, 0.16, 0.38, L.shoe, 0, -0.70, 0.07);
    shop.box(legR, 0.26, 0.16, 0.38, L.shoe, 0, -0.70, 0.07);
    shop.box(legL, 0.27, 0.035, 0.40, 0x14100c, 0, -0.795, 0.07);             // 구두 밑창
    shop.box(legR, 0.27, 0.035, 0.40, 0x14100c, 0, -0.795, 0.07);
    var torso = shop.pivot(model, 0, 0.76, 0);
    shop.box(torso, 0.54, 0.62, 0.32, L.suit, 0, 0.31, 0);
    shop.box(torso, 0.56, 0.07, 0.34, 0x241a12, 0, 0.035, 0);                 // 벨트
    shop.decal(torso, 0.09, 0.045, 0.03, 0xd6a440, 0, 0.035, 0.19);           // 버클
    shop.box(torso, 0.14, 0.36, 0.045, L.shirt, 0, 0.42, 0.200);
    shop.box(torso, 0.20, 0.055, 0.05, L.shirt, 0, 0.615, 0.185);             // 셔츠 칼라
    if (L.tie) {
      shop.box(torso, 0.075, 0.07, 0.045, L.tie, 0, 0.575, 0.235);            // 넥타이 매듭
      shop.box(torso, 0.055, L.boss ? 0.34 : 0.28, 0.04, L.tie, 0, 0.36, 0.256);
      shop.decal(torso, 0.07, 0.018, 0.03, 0xd6a440, 0, 0.42, 0.30);          // 타이핀
    }
    shop.decal(torso, 0.028, 0.028, 0.03, 0x1c1611, -0.10, 0.16, 0.19);       // 재킷 단추
    shop.decal(torso, 0.028, 0.028, 0.03, 0x1c1611, 0.10, 0.16, 0.19);
    shop.box(torso, 0.10, 0.025, 0.03, L.suit, -0.17, 0.10, 0.185);           // 주머니 덮개
    shop.box(torso, 0.10, 0.025, 0.03, L.suit, 0.17, 0.10, 0.185);
    shop.box(torso, 0.07, 0.30, 0.045, L.suit, -0.145, 0.42, 0.200);
    shop.box(torso, 0.07, 0.30, 0.045, L.suit, 0.145, 0.42, 0.200);
    if (L.badge) {
      shop.box(torso, 0.09, 0.12, 0.04, 0xf2f4f8, 0.16, 0.40, 0.198);
      shop.decal(torso, 0.09, 0.026, 0.03, 0xf0cf7a, 0.16, 0.445, 0.248);
    }
    if (L.boss) shop.box(torso, 0.07, 0.07, 0.04, 0xf7f4ee, -0.14, 0.50, 0.198);
    var armL = shop.pivot(torso, -0.34, 0.54, 0);
    shop.box(armL, 0.15, 0.56, 0.18, L.suit, 0, -0.27, 0);
    shop.box(armL, 0.19, 0.16, 0.22, SKIN, 0, -0.58, 0);
    var armR = shop.pivot(torso, 0.34, 0.54, 0);
    shop.box(armR, 0.15, 0.56, 0.18, L.suit, 0, -0.27, 0);
    shop.box(armR, 0.19, 0.16, 0.22, SKIN, 0, -0.58, 0);
    var head = shop.pivot(torso, 0, 0.66, 0);
    shop.box(head, 0.16, 0.12, 0.16, SKIN, 0, -0.02, 0);                      // 목
    shop.box(head, 0.46, 0.46, 0.42, SKIN, 0, 0.23, 0);
    shop.box(head, 0.05, 0.11, 0.09, SKIN, -0.255, 0.23, 0);                  // 귀
    shop.box(head, 0.05, 0.11, 0.09, SKIN, 0.255, 0.23, 0);
    shop.decal(head, 0.045, 0.07, 0.035, 0xe2a87e, 0, 0.185, 0.248);          // 코
    shop.decal(head, 0.07, 0.04, 0.03, 0xff8fa3, -0.155, 0.14, 0.248);        // 볼터치
    shop.decal(head, 0.07, 0.04, 0.03, 0xff8fa3, 0.155, 0.14, 0.248);
    var eyeL = shop.decal(head, 0.07, 0.08, 0.04, EYE, -0.10, 0.26, 0.248);
    var eyeR = shop.decal(head, 0.07, 0.08, 0.04, EYE, 0.10, 0.26, 0.248);
    shop.decal(head, 0.024, 0.024, 0.025, 0xf7f4ee, -0.112, 0.278, 0.292);
    shop.decal(head, 0.024, 0.024, 0.025, 0xf7f4ee, 0.088, 0.278, 0.292);
    shop.decal(head, 0.11, 0.032, 0.04, L.hair, -0.10, 0.345, 0.248);
    shop.decal(head, 0.11, 0.032, 0.04, L.hair, 0.10, 0.345, 0.248);
    var mouth = shop.decal(head, 0.11, 0.032, 0.04, MOUTH, 0, 0.12, 0.248);
    shop.box(head, 0.56, 0.14, 0.52, L.hair, 0, 0.505, 0);
    shop.box(head, 0.40, 0.26, 0.07, L.hair, 0, 0.32, -0.263);
    shop.box(head, 0.055, 0.24, 0.32, L.hair, -0.276, 0.32, 0.02);
    shop.box(head, 0.055, 0.24, 0.32, L.hair, 0.276, 0.32, 0.02);
    if (L.boss) shop.box(head, 0.14, 0.06, 0.08, L.hair, 0.20, 0.58, 0.04);
    if (L.glasses) {
      shop.decal(head, 0.15, 0.08, 0.035, 0xd6a440, -0.10, 0.26, 0.304);
      shop.decal(head, 0.15, 0.08, 0.035, 0xd6a440, 0.10, 0.26, 0.304);
    }
    return { root: rootG, torso: torso, armL: armL, armR: armR, legL: legL, legR: legR, face: { eyeL: eyeL, eyeR: eyeR, mouth: mouth }, hipY: 0.76 };
  }

  // 벽: 위는 밝은 벽지, 아래는 나무 징두리 판넬, 위쪽에 천장 조명이 번지는 빛
  function wallTex(T, hex) {
    var c = new T.Color(hex), cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    var g = cv.getContext('2d');
    var css = function (col) { return '#' + col.getHexString(); };
    var up = c.clone().offsetHSL(0, -0.05, 0.22), lo = c.clone().offsetHSL(0.02, 0.05, 0.10);
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, css(up.clone().offsetHSL(0, 0, 0.06))); gr.addColorStop(0.62, css(up));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 166);
    for (var i = 0; i < 256; i += 8) { g.fillStyle = 'rgba(255,255,255,' + (i % 16 ? 0.025 : 0.05) + ')'; g.fillRect(i, 0, 1, 166); }
    g.fillStyle = css(lo); g.fillRect(0, 166, 256, 90);
    for (var j = 0; j < 256; j += 32) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(j, 170, 2, 86); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(j + 2, 170, 1, 86); }
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 164, 256, 3);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 248, 256, 8);
    var glow = g.createRadialGradient(128, -10, 10, 128, -10, 170);
    glow.addColorStop(0, 'rgba(255,244,222,0.30)'); glow.addColorStop(1, 'rgba(255,244,222,0)');
    g.fillStyle = glow; g.fillRect(0, 0, 256, 166);
    var tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
    return tex;
  }

  // 창밖: 낮 하늘·노을·밤 야경 위로 빌딩 실루엣과 불 켜진 창
  function viewTex(T, mode) {
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    var g = cv.getContext('2d');
    var sky = mode === 'night' ? ['#0b1430', '#1d2a55', '#3b3f6e'] : mode === 'dusk' ? ['#2f3c78', '#d9786a', '#ffc27a'] : ['#6fa8dc', '#a9d0ee', '#e6f2fb'];
    var gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, sky[0]); gr.addColorStop(0.6, sky[1]); gr.addColorStop(1, sky[2]);
    g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    if (mode === 'night') for (var s = 0; s < 40; s++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + (s % 5) * 0.12) + ')'; g.fillRect((s * 53) % 256, (s * 29) % 60, 1, 1); }
    else if (mode !== 'dusk') { g.fillStyle = 'rgba(255,255,255,0.75)'; [[40, 26, 30], [150, 18, 40], [210, 34, 24]].forEach(function (c) { g.beginPath(); g.ellipse(c[0], c[1], c[2], c[2] * 0.32, 0, 0, Math.PI * 2); g.fill(); }); }
    var far = mode === 'night' ? '#1a2240' : mode === 'dusk' ? '#5a4a6e' : '#8fa7bf';
    var near = mode === 'night' ? '#0d1226' : mode === 'dusk' ? '#33294a' : '#5f7891';
    var lit = mode === 'night' ? 'rgba(255,214,140,0.95)' : mode === 'dusk' ? 'rgba(255,206,130,0.8)' : 'rgba(220,236,250,0.55)';
    [[far, 70, 0.55], [near, 95, 1]].forEach(function (layer, li) {
      var x = li ? -6 : 4;
      while (x < 256) {
        var w = 18 + ((x * 7 + li * 13) % 22), h = layer[1] * (0.35 + ((x * 13 + li * 5) % 50) / 80);
        g.fillStyle = layer[0]; g.fillRect(x, 128 - h, w, h);
        if (li || mode !== 'day') for (var yy = 128 - h + 5; yy < 124; yy += 7) for (var xx = x + 3; xx < x + w - 3; xx += 5)
          if (((xx * 31 + yy * 17) % 7) < (mode === 'day' ? 2 : 3)) { g.fillStyle = lit; g.fillRect(xx, yy, 2, 3); }
        x += w + 3;
      }
    });
    var tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
    return tex;
  }

  function buildOffice(shop, T, scene, rank, room) {
    shop.usePattern(0, {});
    var g = new T.Group();
    // 창밖은 장면의 장소(room)로만 정한다. 직급과 상관없이 아침 로비는 낮, 야근 장면은 밤이다.
    var mode = room === 'night' ? 'night' : room === 'roof' ? 'dusk' : 'day';
    var wt = wallTex(T, roomColor(rank, room)), vt = viewTex(T, mode);
    wt.wrapS = T.RepeatWrapping; wt.needsUpdate = true;   // 16:9 큰 화면에서 벽을 옆으로 늘일 때 무늬가 늘어나지 않게 타일 반복
    shop.own(wt); shop.own(vt);
    var wall = null;
    if (room !== 'roof') {
      wall = new T.Mesh(new T.PlaneGeometry(4.4, 3.2), new T.MeshStandardMaterial({ map: wt, roughness: 0.92, metalness: 0 }));
      wall.position.set(0, 1.5, -1.0); wall.receiveShadow = true; g.add(wall);
      shop.own(wall.geometry); shop.own(wall.material);
    }
    var view = new T.Mesh(new T.PlaneGeometry(room === 'roof' ? 6.0 : 0.86, room === 'roof' ? 2.6 : 0.46), new T.MeshBasicMaterial({ map: vt }));
    if (room === 'roof') view.position.set(0, 1.2, -1.6); else view.position.set(0.7, 1.35, -0.808);
    g.add(view); shop.own(view.geometry); shop.own(view.material);
    shop.box(g, 3.6, 0.08, 3.6, 0x3a3228, 0, 0, 0.8);                        // 바닥 (카메라가 물러서도 끝이 안 보이게)
    var floorMesh = g.children[g.children.length - 1];
    shop.box(g, 1.7, 0.025, 1.25, 0x27435f, 0, 0.045, 0.25);                  // 러그
    shop.box(g, 1.5, 0.028, 1.05, 0x2f5073, 0, 0.048, 0.25);
    shop.box(g, 1.3, 0.08, 0.62, 0x6b5340, 0, 0.72, -0.55);                   // 책상
    shop.box(g, 0.07, 0.68, 0.07, 0x4a3b30, -0.58, 0.36, -0.55);
    shop.box(g, 0.07, 0.68, 0.07, 0x4a3b30, 0.58, 0.36, -0.55);
    shop.box(g, 1.15, 0.56, 0.06, 0x4a3b30, 0, 1.06, -0.91);                  // 파티션
    shop.box(g, 0.44, 0.30, 0.04, 0x14181f, -0.28, 1.02, -0.72);              // 모니터
    shop.box(g, 0.38, 0.24, 0.045, 0x9fd0e8, -0.28, 1.02, -0.695);            // 화면 빛
    shop.box(g, 0.34, 0.025, 0.13, 0x2a2e36, -0.28, 0.775, -0.48);            // 키보드
    shop.box(g, 0.09, 0.12, 0.09, 0xd9473a, 0.34, 0.82, -0.52);               // 머그컵
    shop.box(g, 0.30, 0.04, 0.22, 0xf4f1ea, 0.30, 0.78, -0.38);               // 서류
    shop.box(g, 0.46, 0.7, 0.46, 0x2a241c, -0.98, 0.40, -0.15);               // 캐비닛
    shop.box(g, 1.1, 0.70, 0.06, 0xc9d4e0, 0.7, 1.35, -0.9);                  // 창틀
    shop.box(g, 1.16, 0.05, 0.12, 0xdfe6ee, 0.7, 0.99, -0.86);                // 창턱
    shop.box(g, 0.05, 0.46, 0.045, 0xc9d4e0, 0.7, 1.35, -0.825);
    shop.box(g, 0.22, 0.26, 0.22, 0x9a5a3a, 1.05, 0.17, -0.35);               // 화분
    shop.sphere(g, 0.21, 0x3e7d4a, 1.05, 0.48, -0.35);
    shop.sphere(g, 0.15, 0x4c9459, 0.92, 0.60, -0.30);
    scene.add(g);
    return { wall: wall, floor: floorMesh, tex: wt };
  }

  /* clear(node, keepCtx): keepCtx=true 면 3D 화면만 감추고 컨텍스트는 남긴다 (해설 줄에서 캐릭터만 잠시 빼는 경우).
     장면이 끝날 때는 keepCtx 없이 불러서 캔버스·컨텍스트를 돌려준다. */
  function clear(node, keepCtx) {
    if (!node) return;
    jobs.delete(node);
    if (node.__castStop) { node.__castStop(keepCtx ? false : true); node.__castStop = null; }
    else if (!keepCtx && node.__castRenderer) release(node.__castRenderer);   // 주차된 렌더러도 장면이 끝나면 돌려준다
    if (!keepCtx && node.__castView && node.tagName !== 'CANVAS') {
      try { if (node.__castView.parentNode) node.__castView.parentNode.removeChild(node.__castView); } catch (e) {}
      node.__castView = null;
    } else if (!keepCtx && node.__castView) node.__castView.style.display = 'none';
    if (node.__cast2dRo) { try { node.__cast2dRo.disconnect(); } catch (e) {} node.__cast2dRo = null; }
    sweep();
  }

  function paintQueued() {
    document.querySelectorAll('canvas[data-rank]').forEach(function (cv) { draw2d(cv, +cv.dataset.rank || 1); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintQueued);
  else paintQueued();
  // 앱을 떠나거나 가려질 때 화면에서 사라진 캐릭터의 컨텍스트를 즉시 돌려준다 (돌아왔을 때 보드가 살아 있도록)
  try { window.addEventListener('pagehide', sweep); } catch (e) {}
  try { document.addEventListener('visibilitychange', function () { if (document.hidden) sweep(); }); } catch (e) {}
  /* 전시관 등 외부 씬에 실제 캐릭터 모델을 그대로 세울 수 있게 빌더를 연다.
     반환값은 THREE.Group (성인 키 약 1.96, 잼꼬마 약 1.18). */
  function buildModel(rank) {
    if (!window.THREE) return null;
    var shop = workshop(window.THREE);
    var built = buildBody(shop, look(rank || 10), false);
    return built && built.root ? built.root : null;
  }

  window.Cast3D = { show: show, draw2d: draw2d, clear: clear, look: look, lowEnd: lowEnd, ranks: LOOKS.length, sweep: sweep, buildModel: buildModel,
    live: function () { return live.length; }, maxLive: MAX_LIVE };
})();

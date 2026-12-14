/* Voxel 잼 cast for story, ID card, and results.
   Quality bar: 별자국 surfaceCharacter office skin (cloth pattern, face, hair).
   잼부장 is built here at that same level — 별자국 has no enhanced 부장, and this file
   does not modify 별자국. One rig, no binary meshes. Low quality uses a 2D still. */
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
    box(ox + 4 * u, oy + 16 * u, 3.2 * u, 8 * u, s);
    box(ox + 8.8 * u, oy + 16 * u, 3.2 * u, 8 * u, s);
    box(ox + 3.6 * u, oy + 23 * u, 4 * u, 1.6 * u, hex(L.shoe));
    box(ox + 8.4 * u, oy + 23 * u, 4 * u, 1.6 * u, hex(L.shoe));
    box(ox + 3.2 * u, oy + 8 * u, 9.6 * u, 8.5 * u, s);
    box(ox + 6.2 * u, oy + 9 * u, 3.2 * u, 6 * u, sh);
    if (L.tie) box(ox + 7.3 * u, oy + 9.2 * u, 1.3 * u, 4.2 * u, hex(L.tie));
    if (L.badge) { box(ox + 9.2 * u, oy + 10 * u, 2.2 * u, 2.8 * u, '#f4f1ea'); box(ox + 9.2 * u, oy + 10 * u, 2.2 * u, 0.6 * u, '#f0cf7a'); }
    box(ox + 1.2 * u, oy + 8.4 * u, 2.2 * u, 7 * u, s);
    box(ox + 12.6 * u, oy + 8.4 * u, 2.2 * u, 7 * u, s);
    box(ox + 4 * u, oy + 1.2 * u, 8 * u, 7.2 * u, sk);
    box(ox + 3.6 * u, oy + 0.4 * u, 8.8 * u, 2.4 * u, hr);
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
    var parent = canvas.parentNode;
    var view = canvas;
    if (canvas.tagName !== 'CANVAS') {
      view = canvas.__castView && canvas.__castView.parentNode ? canvas.__castView : null;
      if (!view) {
        view = document.createElement('canvas');
        view.className = 'cast-view';
        canvas.appendChild(view);
        canvas.__castView = view;
      }
    }
    view.style.display = '';
    var stale = canvas.querySelector ? canvas.querySelector('canvas.cast-still') : null;
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    var renderer;
    try { renderer = new T.WebGLRenderer({ canvas: view, antialias: true, alpha: true }); }
    catch (e) { console.error('[cast] context', e); try { draw2d(canvas, opts.rank || 1); } catch (e2) {} return false; }
    live.push(renderer); trimLive();
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    var scene = new T.Scene();
    scene.background = new T.Color(opts.office === false ? 0x243044 : roomColor(opts.rank, opts.room));
    scene.add(new T.AmbientLight(0xffffff, 0.55));
    var dir = new T.DirectionalLight(0xfff4e0, 0.9);
    dir.position.set(2, 4, 3);
    scene.add(dir);
    var camera = new T.PerspectiveCamera(32, 1, 0.4, 14);
    var box = canvas.tagName === 'CANVAS' ? view : canvas;
    var wide = opts.office !== false && !opts.close && !opts.walk && opts.pose !== 'tattle';
    var loop = opts.motion !== false;   // false: 한 프레임만 그린다 (동작 줄이기 · 낮은 화질)
    var ready = false;
    function frameWide() {
      var y0 = -0.18, y1 = 2.18, mid = (y0 + y1) / 2, dist = 4.15;
      var span = (y1 - y0) * 1.06;
      camera.fov = 2 * Math.atan(span / 2 / dist) * 180 / Math.PI;
      camera.position.set(0.04, mid, dist);
      camera.lookAt(0, mid, 0.12);
    }
    function fit() {
      var w = box.clientWidth, h = box.clientHeight;
      if (w < 2 || h < 2) return;
      renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (wide) frameWide();
      camera.updateProjectionMatrix();
      if (!loop && ready) renderer.render(scene, camera);   // 정지 화면: 크기가 바뀌면 한 장 다시
    }
    fit();
    requestAnimationFrame(fit);
    var ro = null;
    if (window.ResizeObserver) { try { ro = new ResizeObserver(fit); ro.observe(box); } catch (e) {} }
    var shop = workshop(T);
    if (opts.office !== false) buildOffice(shop, T, scene, opts.rank);
    var plain = !!opts.plain;
    shop.usePattern(plain ? 0 : (L.pat || 1), plain ? {} : hairMap(L));
    var rig = buildBody(shop, L, plain);
    scene.add(rig.root);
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
        rig.root.position.y = hop * (kid ? 0.1 : 0.06);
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
      if (releaseIt === false) {          // 다음 그림이 같은 자리에 그린다: 컨텍스트는 돌려주지 않고 화면만 감춘다
        try { renderer.dispose(); } catch (e) {}
        forget(renderer);
        view.style.display = 'none';
        canvas.__castView = view;
        return;
      }
      release(renderer);
      if (view !== canvas) {
        try { if (view.parentNode) view.parentNode.removeChild(view); } catch (e) {}
        canvas.__castView = null;
      }
    }
    canvas.__castStop = stop;
    renderer.__castStopFn = stop;
    return true;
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

  function clothTex(T, color, pattern) {
    var c = new T.Color(color), cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    var g = cv.getContext('2d'), img = g.createImageData(64, 64), d = img.data;
    var r = Math.round(c.r * 255), gc = Math.round(c.g * 255), b = Math.round(c.b * 255);
    for (var y = 0; y < 64; y++) for (var x = 0; x < 64; x++) {
      var n = ((x * 13 + y * 7) % 17) - 8, k = 1;
      if (pattern === 2) k = (x % 16 < 2 || y % 16 < 2) ? 0.82 : 1;
      else if (pattern === 3) k = 0.85 + ((y / 3 | 0) % 3) * 0.08;
      else if (pattern === 5) k = 0.9 + ((x / 4 + y / 4 | 0) % 2) * 0.12;
      else k = 1 + n * 0.012;
      var i = (y * 64 + x) * 4;
      d[i] = Math.max(0, Math.min(255, r * k)); d[i + 1] = Math.max(0, Math.min(255, gc * k)); d[i + 2] = Math.max(0, Math.min(255, b * k)); d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    var tex = new T.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }
  function workshop(T) {
    var geos = {}, mats = {}, bin = [];
    function geo(w, h, d) {
      var k = w + 'x' + h + 'x' + d;
      if (!geos[k]) { geos[k] = new T.BoxGeometry(w, h, d); bin.push(geos[k]); }
      return geos[k];
    }
    function mat(color, pattern) {
      var c = new T.Color(color);
      var k = c.getHexString() + ':' + (pattern || 0);
      if (mats[k]) return mats[k];
      var m = new T.MeshLambertMaterial({ color: 0xffffff, map: pattern ? clothTex(T, color, pattern) : null });
      if (!pattern) m.color.copy(c);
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
      mesh.position.set(x || 0, y || 0, z || 0); parent.add(mesh); return mesh;
    }
    function decalMat(color) {
      var c = new T.Color(color), k = 'decal:' + c.getHexString();
      if (mats[k]) return mats[k];
      var m = new T.MeshLambertMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -2 });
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
    return { box: box, decal: decal, limb: limb, pivot: pivot, usePattern: usePattern, dispose: function () { bin.forEach(function (o) { try { o.dispose(); } catch (e) {} }); } };
  }

  /* 잼민이 is 60% of an adult (hair top 1.96 → 1.18). Head is a near-cube. */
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
    var torso = shop.pivot(model, 0, 0.76, 0);
    shop.box(torso, 0.54, 0.62, 0.32, L.suit, 0, 0.31, 0);
    shop.box(torso, 0.14, 0.36, 0.045, L.shirt, 0, 0.42, 0.200);
    if (L.tie) shop.box(torso, 0.055, L.boss ? 0.34 : 0.28, 0.04, L.tie, 0, 0.36, 0.256);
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
    shop.box(head, 0.46, 0.46, 0.42, SKIN, 0, 0.23, 0);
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

  function buildOffice(shop, T, scene, rank) {
    shop.usePattern(0, {});
    var g = new T.Group();
    shop.box(g, 3.2, 0.08, 2.4, 0x3a3228, 0, 0, 0.2);
    shop.box(g, 1.3, 0.08, 0.62, 0x6b5340, 0, 0.72, -0.55);
    shop.box(g, 1.15, 0.56, 0.06, 0x4a3b30, 0, 1.06, -0.91);
    shop.box(g, 0.38, 0.24, 0.045, 0x1a2430, 0, 1.16, -0.838);
    shop.box(g, 0.46, 0.7, 0.46, 0x2a241c, -0.98, 0.40, -0.15);
    shop.box(g, 1.1, 0.70, 0.06, 0xc9d4e0, 0.7, 1.35, -0.9);
    shop.box(g, 0.86, 0.46, 0.04, 0x8eb4d4, 0.7, 1.35, -0.83);
    scene.add(g);
  }

  /* clear(node, keepCtx): keepCtx=true 면 3D 화면만 감추고 컨텍스트는 남긴다 (해설 줄에서 캐릭터만 잠시 빼는 경우).
     장면이 끝날 때는 keepCtx 없이 불러서 캔버스·컨텍스트를 돌려준다. */
  function clear(node, keepCtx) {
    if (!node) return;
    jobs.delete(node);
    if (node.__castStop) { node.__castStop(keepCtx ? false : true); node.__castStop = null; }
    if (!keepCtx && node.__castView) {
      try { if (node.__castView.parentNode) node.__castView.parentNode.removeChild(node.__castView); } catch (e) {}
      node.__castView = null;
    }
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
  window.Cast3D = { show: show, draw2d: draw2d, clear: clear, look: look, lowEnd: lowEnd, ranks: LOOKS.length, sweep: sweep,
    live: function () { return live.length; }, maxLive: MAX_LIVE };
})();

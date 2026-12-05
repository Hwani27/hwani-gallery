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

  /* Flat front view — the still used on the ID card, stage cells, and low-end devices. */
  function draw2d(canvas, rank) {
    var L = look(rank), dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = canvas.clientWidth || canvas.width || 48, h = canvas.clientHeight || canvas.height || 64;
    canvas.width = Math.max(2, Math.round(w * dpr)); canvas.height = Math.max(2, Math.round(h * dpr));
    var cx = canvas.getContext('2d'); if (!cx) return; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
  }

  function wants3d() { return !lowEnd() && typeof window.loadThree === 'function'; }

  var jobs = new Map();

  function show(canvas, opts) {
    opts = opts || {};
    if (!wants3d() || opts.flat) { draw2d(canvas, opts.rank || 1); return Promise.resolve(false); }
    var token = {};
    jobs.set(canvas, token);
    return window.loadThree().then(function () {
      if (jobs.get(canvas) !== token) return false;
      return mount3d(canvas, opts, token);
    }).catch(function (err) { console.error('[cast]', err); draw2d(canvas, opts.rank || 1); return false; });
  }

  function mount3d(canvas, opts, token) {
    var T = window.THREE, L = look(opts.rank || 1);
    var parent = canvas.parentNode;
    var view = canvas;
    if (canvas.tagName !== 'CANVAS') {
      view = document.createElement('canvas');
      view.className = 'cast-view';
      canvas.appendChild(view);
    }
    var renderer = new T.WebGLRenderer({ canvas: view, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
    var scene = new T.Scene();
    scene.background = new T.Color(opts.office === false ? 0x000000 : roomColor(opts.rank, opts.room));
    scene.add(new T.AmbientLight(0xffffff, 0.55));
    var dir = new T.DirectionalLight(0xfff4e0, 0.9);
    dir.position.set(2, 4, 3);
    scene.add(dir);
    var camera = new T.PerspectiveCamera(32, 1, 0.05, 20);
    var box = canvas.tagName === 'CANVAS' ? view : canvas;
    function fit() {
      var w = Math.max(2, box.clientWidth || 280);
      var h = Math.max(2, box.clientHeight || 320);
      renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
      renderer.setSize(w, h, true);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    fit();
    var ro = null;
    if (window.ResizeObserver) { try { ro = new ResizeObserver(fit); ro.observe(box); } catch (e) {} }
    var shop = workshop(T);
    if (opts.office !== false) buildOffice(shop, T, scene, opts.rank);
    var plain = !!opts.plain;
    shop.usePattern(plain ? 0 : (L.pat || 1), plain ? {} : hairMap(L));
    var rig = buildBody(shop, L, plain);
    scene.add(rig.root);
    if (opts.withAdult) {
      var adult = buildBody(shop, look(2), false);
      adult.root.position.x = 0.85;
      rig.root.position.x = -0.55;
      scene.add(adult.root);
    }
    var t0 = Date.now(), raf = 0, alive = true;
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
      var lookX = 0, lookY, camY, camZ, camX;
      if (opts.withAdult) {
        lookX = 0.15; lookY = 0.9; camX = 0.2; camY = 1.0; camZ = 8.2;
      } else if (kid) {
        lookY = 0.58; camX = 0.28; camY = 0.66; camZ = opts.pose === 'tattle' ? 2.15 : 2.25;
      } else {
        lookY = opts.close ? 1.22 : 1.05;
        camX = 0.1; camY = opts.close ? 1.28 : 1.18; camZ = opts.close ? 2.7 : 3.2;
      }
      camera.position.set(camX, camY, camZ);
      camera.lookAt(lookX, lookY, 0);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    frame();
    function stop() {
      alive = false; cancelAnimationFrame(raf);
      try { if (ro) ro.disconnect(); renderer.dispose(); shop.dispose(); } catch (e) {}
    }
    canvas.__castStop = stop;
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
    function limb(parent, w, h, d, color, x, y, z) {
      var g = new T.Group(); g.position.set(x, y, z); parent.add(g); box(g, w, h, d, color, 0, -h / 2, 0); return g;
    }
    function pivot(parent, x, y, z) { var g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; }
    return { box: box, limb: limb, pivot: pivot, usePattern: usePattern, dispose: function () { bin.forEach(function (o) { try { o.dispose(); } catch (e) {} }); } };
  }

  /* 잼민이 — port these boxes to toss-boardgames shared/cast3d.js.
     Adult (buildBody): sole y=0, hip y=0.76, head 0.46×0.46×0.42, hair top y=1.96.
     Kid target height 1.18 (60% of 1.96). Head is a near-cube, wider than tall.
       head     0.46 × 0.38 × 0.42   (32% of height)
       torso    0.44 × 0.26 × 0.24   (wider than the head is deep)
       arm      0.12 × 0.22 × 0.12
       leg      0.16 × 0.30 × 0.18   (25% of height, chunky)
       sneaker  0.20 × 0.08 × 0.26
       pack     0.28 × 0.22 × 0.12
       cap      0.50 × 0.07 × 0.46, brim 0.22 deep
     Stack: hip 0.38, torso top 0.64, head top 1.10, cap top 1.18. */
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
    shop.box(legL, 0.20, 0.08, 0.26, sneaker, 0, -legH + 0.01, 0.05);
    shop.box(legR, 0.20, 0.08, 0.26, sneaker, 0, -legH + 0.01, 0.05);
    shop.box(legL, 0.20, 0.025, 0.26, sole, 0, -legH - 0.02, 0.05);
    shop.box(legR, 0.20, 0.025, 0.26, sole, 0, -legH - 0.02, 0.05);
    var torso = shop.pivot(model, 0, hip, 0);
    shop.box(torso, 0.44, 0.26, 0.24, hoodie, 0, 0.15, 0);
    shop.box(torso, 0.40, 0.08, 0.22, shorts, 0, 0.02, 0.01);
    shop.box(torso, 0.28, 0.22, 0.12, pack, 0, 0.16, -0.16);
    shop.box(torso, 0.05, 0.18, 0.04, strap, -0.12, 0.18, 0.02);
    shop.box(torso, 0.05, 0.18, 0.04, strap, 0.12, 0.18, 0.02);
    shop.box(torso, 0.08, 0.05, 0.012, 0xfff6ea, 0.1, 0.2, 0.13);
    shop.box(torso, 0.08, 0.016, 0.014, cap, 0.1, 0.216, 0.136);
    var armL = shop.pivot(torso, -0.26, 0.22, 0);
    shop.box(armL, 0.12, 0.22, 0.12, hoodie, 0, -0.11, 0);
    shop.box(armL, 0.11, 0.07, 0.1, SKIN, 0, -0.24, 0);
    var armR = shop.pivot(torso, 0.26, 0.22, 0);
    shop.box(armR, 0.12, 0.22, 0.12, hoodie, 0, -0.11, 0);
    shop.box(armR, 0.11, 0.07, 0.1, SKIN, 0, -0.24, 0);
    var head = shop.pivot(torso, 0, 0.30, 0);
    shop.box(head, 0.46, 0.38, 0.42, SKIN, 0, 0.20, 0);
    var eyeL = shop.box(head, 0.1, 0.09, 0.02, EYE, -0.1, 0.22, 0.22);
    var eyeR = shop.box(head, 0.1, 0.09, 0.02, EYE, 0.1, 0.22, 0.22);
    shop.box(head, 0.03, 0.03, 0.01, 0xffffff, -0.12, 0.25, 0.232);
    shop.box(head, 0.03, 0.03, 0.01, 0xffffff, 0.08, 0.25, 0.232);
    shop.box(head, 0.07, 0.04, 0.012, cheek, -0.15, 0.13, 0.22);
    shop.box(head, 0.07, 0.04, 0.012, cheek, 0.15, 0.13, 0.22);
    var mouth = shop.box(head, 0.08, 0.028, 0.014, MOUTH, 0, 0.08, 0.22);
    shop.box(head, 0.48, 0.08, 0.44, L.hair, 0, 0.38, -0.02);
    shop.box(head, 0.50, 0.07, 0.46, cap, 0, 0.42, 0.01);
    shop.box(head, 0.24, 0.03, 0.12, cap, 0, 0.38, 0.26);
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
    shop.box(legL, 0.23, 0.12, 0.34, L.shoe, 0, -0.72, 0.05);
    shop.box(legR, 0.23, 0.12, 0.34, L.shoe, 0, -0.72, 0.05);
    var torso = shop.pivot(model, 0, 0.76, 0);
    shop.box(torso, L.kid ? 0.46 : 0.54, 0.62, 0.32, L.suit, 0, 0.31, 0);
    shop.box(torso, 0.16, 0.36, 0.026, L.shirt, 0, 0.42, 0.166);
    if (L.tie) shop.box(torso, 0.07, L.boss ? 0.34 : 0.28, 0.03, L.tie, 0, 0.36, 0.175);
    shop.box(torso, 0.08, 0.3, 0.03, L.suit, -0.12, 0.42, 0.17);
    shop.box(torso, 0.08, 0.3, 0.03, L.suit, 0.12, 0.42, 0.17);
    if (L.badge) { shop.box(torso, 0.1, 0.13, 0.02, 0xf2f4f8, 0.16, 0.4, 0.18); shop.box(torso, 0.1, 0.028, 0.022, 0xf0cf7a, 0.16, 0.45, 0.19); }
    if (L.boss) shop.box(torso, 0.08, 0.08, 0.02, 0xf7f4ee, -0.14, 0.5, 0.175);
    var armL = shop.pivot(torso, -0.34, 0.54, 0);
    shop.box(armL, 0.15, 0.56, 0.18, L.suit, 0, -0.27, 0);
    shop.box(armL, 0.16, 0.12, 0.19, SKIN, 0, -0.58, 0);
    var armR = shop.pivot(torso, 0.34, 0.54, 0);
    shop.box(armR, 0.15, 0.56, 0.18, L.suit, 0, -0.27, 0);
    shop.box(armR, 0.16, 0.12, 0.19, SKIN, 0, -0.58, 0);
    var head = shop.pivot(torso, 0, 0.66, 0);
    shop.box(head, 0.46, 0.46, 0.42, SKIN, 0, 0.23, 0);
    var eyeL = shop.box(head, 0.07, 0.08, 0.02, EYE, -0.1, 0.26, 0.22);
    var eyeR = shop.box(head, 0.07, 0.08, 0.02, EYE, 0.1, 0.26, 0.22);
    shop.box(head, 0.025, 0.025, 0.012, 0xf7f4ee, -0.115, 0.285, 0.232);
    shop.box(head, 0.025, 0.025, 0.012, 0xf7f4ee, 0.085, 0.285, 0.232);
    shop.box(head, 0.12, 0.03, 0.02, L.hair, -0.1, 0.34, 0.22);
    shop.box(head, 0.12, 0.03, 0.02, L.hair, 0.1, 0.34, 0.22);
    var mouth = shop.box(head, 0.12, 0.03, 0.02, MOUTH, 0, 0.12, 0.22);
    shop.box(head, 0.5, L.gray ? 0.16 : 0.12, 0.46, L.hair, 0, 0.48, 0);
    shop.box(head, 0.5, 0.22, 0.08, L.hair, 0, 0.36, -0.2);
    shop.box(head, 0.05, 0.22, 0.4, L.hair, -0.24, 0.34, 0);
    shop.box(head, 0.05, 0.22, 0.4, L.hair, 0.24, 0.34, 0);
    if (L.boss) shop.box(head, 0.18, 0.06, 0.06, L.hair, 0.16, 0.5, 0.05);
    if (L.glasses) {
      shop.box(head, 0.16, 0.09, 0.02, 0xd6a440, -0.1, 0.26, 0.23);
      shop.box(head, 0.16, 0.09, 0.02, 0xd6a440, 0.1, 0.26, 0.23);
    }
    return { root: rootG, torso: torso, armL: armL, armR: armR, legL: legL, legR: legR, face: { eyeL: eyeL, eyeR: eyeR, mouth: mouth }, hipY: 0.76 };
  }

  function buildOffice(shop, T, scene, rank) {
    shop.usePattern(0, {});
    var g = new T.Group();
    shop.box(g, 3.2, 0.08, 2.4, 0x3a3228, 0, 0, 0.2);
    shop.box(g, 1.3, 0.08, 0.62, 0x6b5340, 0, 0.72, -0.55);
    shop.box(g, 1.15, 0.62, 0.06, 0x4a3b30, 0, 1.05, -0.85);
    shop.box(g, 0.42, 0.28, 0.03, 0x1a2430, 0, 1.12, -0.81);
    shop.box(g, 0.46, 0.7, 0.46, 0x2a241c, -0.85, 0.4, -0.2);
    shop.box(g, 1.1, 0.7, 0.06, 0xc9d4e0, 0.7, 1.35, -0.9);
    shop.box(g, 0.9, 0.5, 0.02, 0x8eb4d4, 0.7, 1.35, -0.86);
    scene.add(g);
  }

  function clear(node) {
    if (!node) return;
    jobs.delete(node);
    if (node.__castStop) { node.__castStop(); node.__castStop = null; }
  }

  function paintQueued() {
    document.querySelectorAll('canvas[data-rank]').forEach(function (cv) { draw2d(cv, +cv.dataset.rank || 1); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintQueued);
  else paintQueued();
  window.Cast3D = { show: show, draw2d: draw2d, clear: clear, look: look, lowEnd: lowEnd, ranks: LOOKS.length };
})();

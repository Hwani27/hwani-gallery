/* ==========================================================================
   HEV vs EV 구동계 3D 분해 스튜디오 — Three.js 스튜디오 엔진
   콘크리트 바닥 · 스튜디오 조명 · PBR 메탈/글래스 · 분해 뷰 · 동력 흐름 · 1인칭 워크
   ========================================================================== */
(function () {
  'use strict';

  var D = window.STUDIO_DATA;
  var PI = Math.PI;

  /* ------------------------------------------------------------------ utils */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function damp(a, b, lambda, dt) { return lerp(a, b, 1 - Math.exp(-lambda * dt)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  var MAX_ANISO = 8;
  function canvasTexture(c, opts) {
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = MAX_ANISO;
    if (opts && opts.repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(opts.repeat[0], opts.repeat[1]);
    }
    return t;
  }

  /* ------------------------------------------------------- procedural maps */
  function concreteCanvas() {
    var s = 1024, c = makeCanvas(s, s), x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#181c21');
    g.addColorStop(0.5, '#14181c');
    g.addColorStop(1, '#111418');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    // mottled patches
    for (var i = 0; i < 90; i++) {
      var r = 40 + Math.random() * 190;
      var rad = x.createRadialGradient(Math.random() * s, Math.random() * s, 0, Math.random() * s, Math.random() * s, r);
      var v = Math.random() * 0.05;
      rad.addColorStop(0, 'rgba(255,255,255,' + v.toFixed(3) + ')');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rad; x.fillRect(0, 0, s, s);
    }
    // fine speckles
    var img = x.getImageData(0, 0, s, s), d = img.data;
    for (var j = 0; j < d.length; j += 4) {
      var n = (Math.random() - 0.5) * 12;
      d[j] += n; d[j + 1] += n; d[j + 2] += n;
    }
    x.putImageData(img, 0, 0);
    // control joints
    x.strokeStyle = 'rgba(8,10,13,0.5)'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(0, s / 2); x.lineTo(s, s / 2); x.stroke();
    x.beginPath(); x.moveTo(s / 2, 0); x.lineTo(s / 2, s); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.045)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, s / 2 + 4); x.lineTo(s, s / 2 + 4); x.stroke();
    // hairline cracks
    x.strokeStyle = 'rgba(12,14,18,0.35)'; x.lineWidth = 1.2;
    for (var k = 0; k < 14; k++) {
      x.beginPath();
      var px = Math.random() * s, py = Math.random() * s;
      x.moveTo(px, py);
      for (var q = 0; q < 6; q++) { px += (Math.random() - 0.5) * 70; py += (Math.random() - 0.5) * 70; x.lineTo(px, py); }
      x.stroke();
    }
    return c;
  }

  function brushedCanvas() {
    var s = 512, c = makeCanvas(s, s), x = c.getContext('2d');
    x.fillStyle = '#8e959e'; x.fillRect(0, 0, s, s);
    for (var i = 0; i < 2600; i++) {
      var y = Math.random() * s;
      x.strokeStyle = 'rgba(' + (Math.random() > 0.5 ? '255,255,255,' : '0,0,0,') + (Math.random() * 0.12).toFixed(3) + ')';
      x.lineWidth = Math.random() * 1.4;
      x.beginPath(); x.moveTo(0, y); x.lineTo(s, y + (Math.random() - 0.5) * 2); x.stroke();
    }
    return c;
  }

  function carbonCanvas() {
    var s = 256, c = makeCanvas(s, s), x = c.getContext('2d');
    x.fillStyle = '#14181e'; x.fillRect(0, 0, s, s);
    var cell = 32;
    for (var yy = 0; yy < s; yy += cell) {
      for (var xx = 0; xx < s; xx += cell) {
        var horiz = ((xx / cell) + (yy / cell)) % 2 === 0;
        x.fillStyle = horiz ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.25)';
        x.fillRect(xx + 1, yy + 1, cell - 2, cell - 2);
        x.strokeStyle = 'rgba(255,255,255,0.03)';
        x.beginPath();
        if (horiz) { x.moveTo(xx + 2, yy + cell / 2); x.lineTo(xx + cell - 2, yy + cell / 2); }
        else { x.moveTo(xx + cell / 2, yy + 2); x.lineTo(xx + cell / 2, yy + cell - 2); }
        x.stroke();
      }
    }
    return c;
  }

  function cellsCanvas() {
    var w = 256, h = 256, c = makeCanvas(w, h), x = c.getContext('2d');
    x.fillStyle = '#1d232c'; x.fillRect(0, 0, w, h);
    var cols = 8, rows = 5, pad = 4, cw = (w - pad * (cols + 1)) / cols, ch = (h - pad * (rows + 1)) / rows;
    for (var r = 0; r < rows; r++) {
      for (var k = 0; k < cols; k++) {
        var g = x.createLinearGradient(0, pad + r * (ch + pad), 0, pad + r * (ch + pad) + ch);
        g.addColorStop(0, '#3b4756'); g.addColorStop(0.5, '#2b3541'); g.addColorStop(1, '#222a34');
        x.fillStyle = g;
        x.fillRect(pad + k * (cw + pad), pad + r * (ch + pad), cw, ch);
        x.strokeStyle = 'rgba(120,190,220,0.14)'; x.lineWidth = 1;
        x.strokeRect(pad + k * (cw + pad) + 0.5, pad + r * (ch + pad) + 0.5, cw - 1, ch - 1);
      }
    }
    // busbar strips
    x.fillStyle = 'rgba(200,130,70,0.55)';
    for (var b = 0; b < rows; b++) x.fillRect(0, pad + b * (ch + pad) - 1.5, w, 1.5);
    return c;
  }

  function radialSprite() {
    var s = 128, c = makeCanvas(s, s), x = c.getContext('2d');
    var g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,0.82)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.6)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function textTexture(text, opt) {
    opt = opt || {};
    var w = opt.w || 512, h = opt.h || 128, c = makeCanvas(w, h), x = c.getContext('2d');
    if (opt.bg) {
      x.fillStyle = opt.bg;
      x.fillRect(0, 0, w, h);
    }
    x.font = (opt.weight || '600') + ' ' + (opt.size || 46) + 'px "Pretendard","Malgun Gothic","Noto Sans CJK KR",sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = opt.color || '#ffffff';
    if (opt.spacing) {
      // manual letter spacing
      var chars = String(text).split('');
      var widths = chars.map(function (ch) { return x.measureText(ch).width + opt.spacing; });
      var total = widths.reduce(function (a, b) { return a + b; }, 0) - opt.spacing;
      var cx = (w - total) / 2;
      chars.forEach(function (ch, i) { x.fillText(ch, cx + widths[i] / 2, h / 2); cx += widths[i]; });
    } else {
      x.fillText(text, w / 2, h / 2);
    }
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = MAX_ANISO;
    return t;
  }

  /* ------------------------------------------------------------- geometry */
  function roundedRectShape(w, h, r) {
    r = Math.min(r, Math.min(w, h) / 2 - 0.0005);
    var s = new THREE.Shape();
    var x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function roundedBoxGeo(w, h, d, r, bev) {
    r = r || 0.03; bev = bev == null ? 0.006 : bev;
    var depth = Math.max(h - 2 * bev, 0.004);
    var geo = new THREE.ExtrudeGeometry(roundedRectShape(w, d, r), {
      depth: depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev,
      bevelSegments: 2, curveSegments: 6, steps: 1
    });
    geo.rotateX(-PI / 2);
    geo.center();
    return geo;
  }

  function gearGeo(radius, teeth, thickness) {
    var s = new THREE.Shape();
    var step = PI * 2 / teeth;
    var r1 = radius, r2 = radius * 1.14;
    function pt(r, a) { return [Math.cos(a) * r, Math.sin(a) * r]; }
    for (var i = 0; i < teeth; i++) {
      var a = i * step;
      var p0 = pt(r1, a), p1 = pt(r2, a + step * 0.16), p2 = pt(r2, a + step * 0.36), p3 = pt(r1, a + step * 0.52);
      if (i === 0) s.moveTo(p0[0], p0[1]); else s.lineTo(p0[0], p0[1]);
      s.lineTo(p1[0], p1[1]); s.lineTo(p2[0], p2[1]); s.lineTo(p3[0], p3[1]);
    }
    s.closePath();
    var hole = new THREE.Path();
    hole.absarc(0, 0, radius * 0.32, 0, PI * 2, true);
    s.holes.push(hole);
    var g = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: false, steps: 1, curveSegments: 2 });
    g.center();
    return g;
  }

  function tubeGeo(points, radius, seg, closed) {
    var curve = new THREE.CatmullRomCurve3(points, !!closed, 'catmullrom', 0.25);
    return new THREE.TubeGeometry(curve, seg || Math.max(16, points.length * 10), radius, 8, !!closed);
  }

  /* ----------------------------------------------------------- mesh helpers */
  function mesh(geo, mat, shadows) {
    var m = new THREE.Mesh(geo, mat);
    m.castShadow = shadows !== false;
    m.receiveShadow = shadows !== false;
    return m;
  }
  function place(parent, obj, x, y, z) {
    obj.position.set(x || 0, y || 0, z || 0);
    parent.add(obj);
    return obj;
  }
  function box(parent, mat, w, h, d, x, y, z, rx, ry, rz) {
    var m = mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }
  function rbox(parent, mat, w, h, d, r, x, y, z, rx, ry, rz) {
    var m = mesh(roundedBoxGeo(w, h, d, r), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }
  function cyl(parent, mat, r1, r2, h, x, y, z, seg, axis) {
    var m = mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 24), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (axis === 'x') m.rotation.z = PI / 2;
    else if (axis === 'z') m.rotation.x = PI / 2;
    parent.add(m);
    return m;
  }
  function tube(parent, mat, pts, radius, seg) {
    var m = mesh(tubeGeo(pts, radius || 0.02, seg), mat);
    parent.add(m);
    return m;
  }
  function plate(parent, text, w, h, x, y, z, ry, color, rx) {
    var tex = textTexture(text, { w: 512, h: 128, size: 54, weight: '700', spacing: 2, color: color || '#e8f4ff' });
    var mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.92 });
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx || 0, ry || 0, 0);
    parent.add(m);
    return m;
  }

  /* ------------------------------------------------------------- materials */
  var M = {};
  function buildMaterials() {
    var brushed = canvasTexture(brushedCanvas(), { repeat: [2, 2] });
    var carbon = canvasTexture(carbonCanvas(), { repeat: [3, 3] });
    var cells = canvasTexture(cellsCanvas());
    // 주물·플라스틱·고무 표면의 미세 요철용 범프 (브러시드 텍스처 재사용, 반복만 다르게)
    var grain = canvasTexture(brushedCanvas(), { repeat: [6, 6] });
    M.cells = cells;

    M.block = new THREE.MeshStandardMaterial({ color: 0x22272e, metalness: 0.85, roughness: 0.48, bumpMap: grain, bumpScale: 0.004, envMapIntensity: 0.85 });
    M.alu = new THREE.MeshStandardMaterial({ color: 0x7d8794, metalness: 1.0, roughness: 0.3, map: brushed, bumpMap: brushed, bumpScale: 0.0015, envMapIntensity: 1.12 });
    M.aluDark = new THREE.MeshStandardMaterial({ color: 0x4d555f, metalness: 0.95, roughness: 0.4, map: brushed, bumpMap: brushed, bumpScale: 0.0015, envMapIntensity: 1.0 });
    M.steel = new THREE.MeshStandardMaterial({ color: 0x78828d, metalness: 1.0, roughness: 0.24, bumpMap: brushed, bumpScale: 0.001, envMapIntensity: 1.18 });
    M.cast = new THREE.MeshStandardMaterial({ color: 0x3d444d, metalness: 0.72, roughness: 0.62, bumpMap: grain, bumpScale: 0.006, envMapIntensity: 0.75 });
    M.copper = new THREE.MeshStandardMaterial({ color: 0xc17a44, metalness: 1.0, roughness: 0.26, envMapIntensity: 1.15 });
    M.plastic = new THREE.MeshStandardMaterial({ color: 0x11151a, metalness: 0.2, roughness: 0.58, bumpMap: grain, bumpScale: 0.002, envMapIntensity: 0.42 });
    M.plasticGray = new THREE.MeshStandardMaterial({ color: 0x1f242b, metalness: 0.25, roughness: 0.55, bumpMap: grain, bumpScale: 0.002, envMapIntensity: 0.42 });
    M.carbon = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.38, map: carbon, bumpMap: carbon, bumpScale: 0.002, clearcoat: 0.85, clearcoatRoughness: 0.22, envMapIntensity: 1.0 });
    M.rubber = new THREE.MeshStandardMaterial({ color: 0x0f1114, metalness: 0.05, roughness: 0.9, bumpMap: grain, bumpScale: 0.003 });
    M.tireTread = new THREE.MeshStandardMaterial({ color: 0x191c20, metalness: 0.08, roughness: 0.85 });
    M.hv = new THREE.MeshStandardMaterial({ color: 0xf07a1e, metalness: 0.25, roughness: 0.42, emissive: 0xff5a00, emissiveIntensity: 0.18 });
    M.hvBlue = new THREE.MeshStandardMaterial({ color: 0x2b7fa8, metalness: 0.4, roughness: 0.4, emissive: 0x0d5f8a, emissiveIntensity: 0.2 });
    M.hev = new THREE.MeshStandardMaterial({ color: 0xffa33c, metalness: 0.45, roughness: 0.35, emissive: 0xff8a1e, emissiveIntensity: 0.55 });
    M.ev = new THREE.MeshStandardMaterial({ color: 0x45e0ff, metalness: 0.45, roughness: 0.32, emissive: 0x18c6ff, emissiveIntensity: 0.6 });
    M.glass = new THREE.MeshPhysicalMaterial({
      color: 0xbfe6f7, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.24,
      clearcoat: 1, clearcoatRoughness: 0.05,
      envMapIntensity: 1.45, side: THREE.DoubleSide, depthWrite: false
    });
    M.window = new THREE.MeshPhysicalMaterial({
      color: 0x8fd4ee, metalness: 0.15, roughness: 0.04, transparent: true, opacity: 0.32,
      clearcoat: 1, clearcoatRoughness: 0.04,
      envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false
    });
    M.lens = new THREE.MeshStandardMaterial({ color: 0xdfefff, metalness: 0.2, roughness: 0.05, emissive: 0x9fdcff, emissiveIntensity: 0.4 });
    M.battery = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.55, roughness: 0.36, map: cells, bumpMap: cells, bumpScale: 0.004, envMapIntensity: 0.95 });
    M.orangeTrim = new THREE.MeshStandardMaterial({ color: 0xd75f14, metalness: 0.5, roughness: 0.5 });
    M.brass = new THREE.MeshStandardMaterial({ color: 0xc8a45c, metalness: 1, roughness: 0.27, envMapIntensity: 1.0 });
    M.dark = new THREE.MeshStandardMaterial({ color: 0x0e1116, metalness: 0.4, roughness: 0.7 });

    /* 바닥 */
    var conc = canvasTexture(concreteCanvas(), { repeat: [16, 12] });
    M.floor = new THREE.MeshStandardMaterial({ color: 0xffffff, map: conc, bumpMap: conc, bumpScale: 0.012, metalness: 0.12, roughness: 0.58, envMapIntensity: 0.8 });
    M.wall = new THREE.MeshStandardMaterial({ color: 0x0d1116, metalness: 0.15, roughness: 0.95, side: THREE.BackSide, envMapIntensity: 0.4 });
  }

  /* --------------------------------------------------------------- helpers */
  function finStack(parent, mat, count, w, h, d, gap, axis) {
    var total = count * gap;
    for (var i = 0; i < count; i++) {
      var off = -total / 2 + gap * (i + 0.5);
      if (axis === 'x') box(parent, mat, d, h, w, off, 0, 0);
      else box(parent, mat, w, h, d, 0, 0, off);
    }
  }

  function boltRing(parent, mat, radius, count, y, r) {
    for (var i = 0; i < count; i++) {
      var a = i / count * PI * 2;
      var m = mesh(new THREE.CylinderGeometry(r || 0.012, r || 0.012, 0.016, 6), mat, false);
      m.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
      parent.add(m);
    }
  }

  function buildWheel(radius, width, rimMat) {
    var g = new THREE.Group();
    var tire = mesh(new THREE.CylinderGeometry(radius, radius, width, 32, 1), M.rubber);
    tire.rotation.z = PI / 2;
    g.add(tire);
    // sidewall shoulders
    [-1, 1].forEach(function (s) {
      var sh = mesh(new THREE.TorusGeometry(radius * 0.92, radius * 0.09, 8, 28), M.tireTread);
      sh.rotation.y = PI / 2;
      sh.position.x = s * width * 0.42;
      g.add(sh);
    });
    var rim = mesh(new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, width * 0.9, 28), rimMat || M.aluDark);
    rim.rotation.z = PI / 2;
    g.add(rim);
    var hub = mesh(new THREE.CylinderGeometry(radius * 0.17, radius * 0.17, width * 0.62, 16), M.plasticGray);
    hub.rotation.z = PI / 2;
    g.add(hub);
    var hubCap = mesh(new THREE.CylinderGeometry(radius * 0.075, radius * 0.075, width * 0.66, 12), M.steel);
    hubCap.rotation.z = PI / 2;
    g.add(hubCap);
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * PI * 2;
      var sp = mesh(new THREE.BoxGeometry(width * 0.8, radius * 1.12, radius * 0.12), M.aluDark);
      sp.rotation.x = a;
      g.add(sp);
    }
    var disc = mesh(new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, 0.02, 24), M.cast);
    disc.rotation.z = PI / 2;
    disc.position.x = width * 0.44;
    g.add(disc);
    var caliper = mesh(roundedBoxGeo(radius * 0.22, radius * 0.3, 0.07, 0.02), M.hev);
    caliper.position.set(width * 0.44, radius * 0.3, -radius * 0.22);
    caliper.rotation.y = PI / 2;
    g.add(caliper);
    return g;
  }

  /* ====================================================================== */
  /*                               STUDIO                                    */
  /* ====================================================================== */
  function Studio(canvas) {
    this.canvas = canvas;
    this.mode = 'compare';
    this.explodeTarget = 0;
    this.explodeValue = 0;
    this.selected = null;
    this.hovered = null;
    this._hlCache = {};
    this._hlPulseMats = [];
    this.labelsOn = true;
    this.autoRotate = false;
    this.walking = false;
    this.flowId = null;
    this.time = 0;
    this.fps = 60;
    this._frames = 0;
    this._fpsT = 0;
    this._flowDirty = false;

    this.parts = {};
    this.anchors = {};
    this.bays = {};

    this.cam = {
      target: new THREE.Vector3(0, 0.95, 0),
      goal: new THREE.Vector3(0, 0.95, 0),
      theta: 0.9, phi: 1.07, radius: 17.5,
      gTheta: 0.9, gPhi: 1.07, gRadius: 17.5
    };
    this.walk = {
      pos: new THREE.Vector3(0, 1.62, 5.2),
      vel: new THREE.Vector3(),
      yaw: PI, pitch: -0.04,
      keys: {}, vector: { x: 0, y: 0 }, saved: null
    };

    this._initRenderer();
    this._initScene();
    this._initControls();
  }

  Studio.prototype._initRenderer = function () {
    var r = new THREE.WebGLRenderer({
      canvas: this.canvas, antialias: true, alpha: false,
      preserveDrawingBuffer: true, powerPreference: 'high-performance'
    });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.setSize(window.innerWidth, window.innerHeight, false);
    r.outputEncoding = THREE.sRGBEncoding;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    if (r.capabilities && r.capabilities.getMaxAnisotropy) {
      MAX_ANISO = Math.min(16, r.capabilities.getMaxAnisotropy());
    }
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.shadowMap.autoUpdate = false;
    r.shadowMap.needsUpdate = true;
    this.renderer = r;
  };

  Studio.prototype._initScene = function () {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05070a);
    this.scene.fog = new THREE.FogExp2(0x06080c, 0.013);
    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.05, 120);
    this.camera.position.set(7.6, 4.4, 9.2);

    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.envGroup = null;
  };

  /* ------------------------------------------------------------- build api */
  Studio.prototype.build = function (onStep) {
    var self = this;
    var steps = [
      ['환경 맵 · PBR 재질', function () { self.buildEnvironment(); }],
      ['스튜디오 바닥 · 조명', function () { self.buildStudio(); }],
      ['가솔린 베이 조립', function () { self.buildExtraBay('gas'); }],
      ['HEV 구동계 조립', function () { self.buildHev(); }],
      ['PHEV 베이 조립', function () { self.buildExtraBay('phev'); }],
      ['EV 스케이트보드 조립', function () { self.buildEv(); }],
      ['FCEV 베이 조립', function () { self.buildExtraBay('fcev'); }],
      ['차체 외관 · 실사 모델 로드', function () {
        self.loadRealModels();
        // 반투명 차체(GLB 5개)는 첫 화면에 필수가 아니므로 유휴 시간에 지연 로드
        self.buildBodyShells();
      }],
      ['동력 흐름 · 라벨', function () { self.buildSelectHelper(); self.setMode('compare', true); self.setFlow('ev-drive', true); }],
      ['스튜디오 준비 완료', function () { self.scene.updateMatrixWorld(true); self.rebuildFlow(); }]
    ];
    return new Promise(function (resolve) {
      var i = 0;
      function next() {
        if (i >= steps.length) { resolve(self); return; }
        onStep && onStep(i, steps.length, steps[i][0]);
        steps[i][1]();
        i++;
        setTimeout(next, 26);
      }
      setTimeout(next, 40);
    });
  };

  Studio.prototype.buildEnvironment = function () {
    buildMaterials();
    var c = makeCanvas(1024, 512), x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#1b232e');
    g.addColorStop(0.42, '#0e131a');
    g.addColorStop(0.55, '#070a0e');
    g.addColorStop(1, '#040609');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    // studio softboxes
    var lights = [
      [120, 90, 220, 110, 0.85], [420, 70, 180, 90, 0.65], [720, 100, 240, 120, 0.8], [900, 260, 160, 90, 0.4]
    ];
    lights.forEach(function (L) {
      var rg = x.createRadialGradient(L[0], L[1], 0, L[0], L[1], Math.max(L[2], L[3]));
      rg.addColorStop(0, 'rgba(255,255,255,' + L[4] + ')');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      x.save(); x.translate(L[0], L[1]); x.scale(1, L[3] / Math.max(L[2], L[3])); x.translate(-L[0], -L[1]);
      x.fillStyle = rg; x.fillRect(0, 0, 1024, 512); x.restore();
    });
    // thin strip lights: 금속 표면에 길게 늘어지는 하이라이트 줄을 만든다
    [[60, 150, 300, 10, 0.95], [520, 120, 360, 8, 0.9], [180, 300, 240, 7, 0.55], [700, 330, 280, 7, 0.5]].forEach(function (L) {
      var sg = x.createLinearGradient(L[0], 0, L[0] + L[2], 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, 'rgba(255,255,255,' + L[4] + ')');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = sg; x.fillRect(L[0], L[1], L[2], L[3]);
    });
    // horizon band: 차체·금속 옆면에 밝은 경계선
    var hg = x.createLinearGradient(0, 246, 0, 272);
    hg.addColorStop(0, 'rgba(190,215,235,0)');
    hg.addColorStop(0.5, 'rgba(190,215,235,0.28)');
    hg.addColorStop(1, 'rgba(190,215,235,0)');
    x.fillStyle = hg; x.fillRect(0, 246, 1024, 26);
    // cyan + amber tint bands
    var cg = x.createLinearGradient(0, 0, 1024, 0);
    cg.addColorStop(0, 'rgba(255,150,60,0.10)');
    cg.addColorStop(0.45, 'rgba(0,0,0,0)');
    cg.addColorStop(0.75, 'rgba(60,200,255,0.10)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = cg; x.fillRect(0, 0, 1024, 512);

    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    var pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    this.envRT = pmrem.fromEquirectangular(tex);
    this.scene.environment = this.envRT.texture;
    this.envTex = tex;
    tex.dispose();
    pmrem.dispose();
  };

  Studio.prototype.buildStudio = function () {
    var self = this;

    /* 바닥 */
    var floorGeo = new THREE.PlaneGeometry(80, 56, 1, 1);
    var floor = new THREE.Mesh(floorGeo, M.floor);
    floor.rotation.x = -PI / 2;
    floor.receiveShadow = true;
    this.root.add(floor);

    /* 바닥 그리드 */
    var grid = new THREE.GridHelper(60, 60, 0x2b3949, 0x18202a);
    grid.material.transparent = true;
    grid.material.opacity = 0.5;
    grid.material.depthWrite = false;
    grid.position.y = 0.004;
    this.root.add(grid);

    /* 사이클로라마 벽 */
    var cylWall = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 12, 72, 1, true), M.wall);
    cylWall.position.y = 5.9;
    cylWall.receiveShadow = true;
    this.root.add(cylWall);

    /* 천장 */
    var ceil = new THREE.Mesh(new THREE.PlaneGeometry(52, 52), new THREE.MeshStandardMaterial({ color: 0x0a0d12, roughness: 1, metalness: 0 }));
    ceil.rotation.x = PI / 2;
    ceil.position.y = 8.4;
    this.root.add(ceil);

    /* 스튜디오 라이트 스트립 */
    var stripMat = new THREE.MeshBasicMaterial({ color: 0xbfd4ea, transparent: true, opacity: 0.34 });
    var stripMatWarm = new THREE.MeshBasicMaterial({ color: 0xffcf9a, transparent: true, opacity: 0.26 });
    for (var i = 0; i < 6; i++) {
      var a = i / 6 * PI * 2 + 0.4;
      var sm = (i % 2 === 0) ? stripMat : stripMatWarm;
      var strip = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 3.2), sm);
      strip.position.set(Math.cos(a) * 25.2, 2.7, Math.sin(a) * 25.2);
      strip.lookAt(0, 2.7, 0);
      this.root.add(strip);
    }

    /* 천장 트러스 */
    var trussMat = M.cast;
    this.truss = new THREE.Group();
    this.root.add(this.truss);
    for (var t = -1; t <= 1; t++) {
      var t1 = box(this.truss, trussMat, 24, 0.14, 0.14, 0, 7.5, t * 3.2); t1.castShadow = false;
      var t2 = box(this.truss, trussMat, 0.12, 0.12, 9, t * 5.2, 7.35, 0); t2.castShadow = false;
    }
    for (var s = -2; s <= 2; s++) { var t3 = box(this.truss, trussMat, 0.1, 0.5, 0.1, s * 3.4, 7.2, 0); t3.castShadow = false; }

    /* 조명 */
    var hemi = new THREE.HemisphereLight(0x8ea8c6, 0x0a0d12, 0.36);
    this.scene.add(hemi);

    var key = new THREE.DirectionalLight(0xfff4e6, 1.42);
    key.position.set(6.5, 9.5, 7.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -14; key.shadow.camera.right = 14;
    key.shadow.camera.top = 12; key.shadow.camera.bottom = -12;
    key.shadow.camera.near = 1; key.shadow.camera.far = 30;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.02;
    this.scene.add(key);

    var fill = new THREE.DirectionalLight(0x8fb8e8, 0.22);
    fill.position.set(-7, 4.5, -5.5);
    this.scene.add(fill);

    D.bayOrder.forEach(function (id) {
      var rim = new THREE.PointLight(D.bays[id].color, 0.55, 9, 2);
      rim.position.set(D.bays[id].x, 2.4, -2.6);
      this.scene.add(rim);
    }, this);

    var topLight = new THREE.PointLight(0xfff2e0, 0.75, 12, 2);
    topLight.position.set(0, 6.2, 0.5);
    this.scene.add(topLight);

    /* 다운라이트 (스포트) */
    D.bayOrder.forEach(function (bayId) {
      var x = D.bays[bayId].x;
      var sp = new THREE.SpotLight(0xfff2e2, 1.35, 12, PI / 6.4, 0.65, 1.5);
      sp.position.set(x, 7.0, 0.4);
      sp.target.position.set(x, 0.4, 0);
      // 베이별 다운라이트 그림자 — 부품이 패드에 닿는 접지감을 만든다
      sp.castShadow = (bayId === 'hev' || bayId === 'ev');
      sp.shadow.mapSize.set(1024, 1024);
      sp.shadow.camera.near = 2; sp.shadow.camera.far = 12;
      sp.shadow.bias = -0.0004;
      sp.shadow.normalBias = 0.015;
      this.scene.add(sp); this.scene.add(sp.target);
    }, this);

    /* 베이 패드 */
    this.buildBayPads();

    /* 백월 콘솔 · 스크린 */
    this.buildBackWall();

    /* 통로 안전선 */
    var laneMat = new THREE.MeshBasicMaterial({ color: 0xffb457, transparent: true, opacity: 0.16, depthWrite: false });
    [-9.75, 9.75].forEach(function (x) {
      var lane = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 11), laneMat);
      lane.rotation.x = -PI / 2;
      lane.position.set(x, 0.012, 0.6);
      this.root.add(lane);
    }, this);
  };

  Studio.prototype.buildBackWall = function () {
    var wallZ = -11.6;
    var panelMat = new THREE.MeshStandardMaterial({ color: 0x141920, metalness: 0.45, roughness: 0.62, envMapIntensity: 0.5 });
    var frameMat = new THREE.MeshStandardMaterial({ color: 0x2a323c, metalness: 0.8, roughness: 0.4 });
    // 벽면 패널 6장
    for (var i = 0; i < 10; i++) {
      var x = -16.2 + i * 3.6;
      box(this.root, panelMat, 3.4, 5.2, 0.12, x, 2.7, wallZ);
      box(this.root, frameMat, 3.46, 0.05, 0.16, x, 5.26, wallZ);
    }
    // 수평 라이트바
    var bar = new THREE.Mesh(new THREE.BoxGeometry(34, 0.05, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xbcd8f4, transparent: true, opacity: 0.3 }));
    bar.position.set(0, 5.0, wallZ + 0.1);
    this.root.add(bar);

    // 스크린 3개
    function screenCanvas(accent) {
      var c = makeCanvas(512, 288), x = c.getContext('2d');
      x.fillStyle = '#0a0f16'; x.fillRect(0, 0, 512, 288);
      x.strokeStyle = 'rgba(120,180,220,0.12)'; x.lineWidth = 1;
      for (var i = 1; i < 8; i++) { x.beginPath(); x.moveTo(0, i * 36); x.lineTo(512, i * 36); x.stroke(); }
      for (var j = 1; j < 10; j++) { x.beginPath(); x.moveTo(j * 51, 0); x.lineTo(j * 51, 288); x.stroke(); }
      x.strokeStyle = accent; x.lineWidth = 3; x.beginPath();
      var y = 200;
      for (var k = 0; k <= 20; k++) {
        y += (Math.sin(k * 0.9) * 22 + (Math.random() - 0.5) * 10);
        var px = k * 25.6;
        if (k === 0) x.moveTo(px, y); else x.lineTo(px, y);
      }
      x.stroke();
      x.fillStyle = accent; x.globalAlpha = 0.85;
      for (var b = 0; b < 6; b++) x.fillRect(24 + b * 26, 232 - b * 12, 14, 20 + b * 12);
      x.globalAlpha = 1;
      x.fillStyle = 'rgba(230,245,255,0.75)';
      x.font = '600 18px monospace';
      x.fillText('POWERTRAIN TELEMETRY', 24, 40);
      x.fillStyle = 'rgba(150,190,220,0.5)';
      x.font = '500 14px monospace';
      x.fillText('TORQUE / TEMP / SOC', 24, 64);
      var t = new THREE.CanvasTexture(c);
      t.encoding = THREE.sRGBEncoding;
      return t;
    }
    var accents = ['#45e0ff', '#ffa33c', '#8cfbdc'];
    for (var si = 0; si < 3; si++) {
      var sx = -6.4 + si * 6.4;
      var frame = box(this.root, frameMat, 2.6, 1.44, 0.1, sx, 2.5, wallZ + 0.14);
      frame.castShadow = false;
      var scr = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.28),
        new THREE.MeshBasicMaterial({ map: screenCanvas(accents[si]), transparent: false, opacity: 0.9 }));
      scr.position.set(sx, 2.5, wallZ + 0.2);
      this.root.add(scr);
    }

    // 장비 카트 · 크레이트
    var cartMat = new THREE.MeshStandardMaterial({ color: 0x3d454f, metalness: 0.7, roughness: 0.5 });
    [[-11.6, -6.6], [11.7, -6.4]].forEach(function (p, idx) {
      var cart = new THREE.Group();
      rbox(cart, cartMat, 0.9, 0.7, 0.55, 0.04, 0, 0.55, 0);
      rbox(cart, M.plasticGray, 0.86, 0.06, 0.51, 0.02, 0, 0.92, 0);
      for (var w = 0; w < 4; w++) {
        var wheel = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 14), M.rubber);
        wheel.rotation.z = PI / 2;
        wheel.position.set((w < 2 ? -0.34 : 0.34), 0.09, (w % 2 ? -0.2 : 0.2));
        cart.add(wheel);
      }
      if (idx === 0) {
        rbox(cart, M.hev, 0.44, 0.1, 0.3, 0.02, 0, 0.99, 0);
        rbox(cart, M.ev, 0.3, 0.08, 0.24, 0.02, 0.1, 1.06, 0);
      } else {
        for (var b = 0; b < 3; b++) rbox(cart, M.cast, 0.5, 0.12, 0.36, 0.02, 0, 0.98 + b * 0.13, 0);
      }
      cart.position.set(p[0], 0, p[1]);
      cart.traverse(function (o) { if (o.isMesh) { o.castShadow = false; } });
      this.root.add(cart);
    }, this);
  };

  Studio.prototype.buildBayPads = function () {
    var self = this;
    D.bayOrder.forEach(function (bayId) {
      var bay = D.bays[bayId];
      var g = new THREE.Group();
      g.userData.bayId = bayId;
      g.position.set(bay.x, 0, bay.z);
      self.root.add(g);

      var padMat = new THREE.MeshStandardMaterial({ color: 0x06080b, metalness: 0.05, roughness: 0.9, envMapIntensity: 0.18 });
      var pad = mesh(roundedBoxGeo(2.9, 0.022, 5.5, 0.09), padMat);
      pad.position.y = 0.016;
      pad.receiveShadow = true;
      g.add(pad);

      // 접지 그림자
      var shTex = self._shadowTex || (self._shadowTex = (function () {
        var sc = makeCanvas(256, 256), sx = sc.getContext('2d');
        var rg = sx.createRadialGradient(128, 128, 8, 128, 128, 126);
        rg.addColorStop(0, 'rgba(0,0,0,0.72)');
        rg.addColorStop(0.55, 'rgba(0,0,0,0.34)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        sx.fillStyle = rg; sx.fillRect(0, 0, 256, 256);
        var tt = new THREE.CanvasTexture(sc);
        tt.encoding = THREE.sRGBEncoding;
        return tt;
      })());
      var shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 5.4),
        new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: 0.85 }));
      shadowPlane.rotation.x = -PI / 2;
      shadowPlane.position.set(0, 0.057, 0);
      shadowPlane.renderOrder = 1;
      g.add(shadowPlane);

      var edgeMat = new THREE.MeshBasicMaterial({ color: bay.color, transparent: true, opacity: 0.5 });
      [[0, 2.74, 2.9, 0.02], [0, -2.74, 2.9, 0.02]].forEach(function (e) {
        var l = new THREE.Mesh(new THREE.BoxGeometry(e[2], 0.006, e[3]), edgeMat);
        l.position.set(e[0], 0.056, e[1]);
        g.add(l);
      });
      [[1.44, 0, 0.02, 5.5], [-1.44, 0, 0.02, 5.5]].forEach(function (e) {
        var l = new THREE.Mesh(new THREE.BoxGeometry(e[2], 0.006, e[3]), edgeMat);
        l.position.set(e[0], 0.056, e[1]);
        g.add(l);
      });

      // 코너 마커
      var cornerMat = new THREE.MeshBasicMaterial({ color: bay.color, transparent: true, opacity: 0.7 });
      [[-1.3, 2.6], [1.3, 2.6], [-1.3, -2.6], [1.3, -2.6]].forEach(function (c) {
        var l1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.008, 0.02), cornerMat);
        l1.position.set(c[0], 0.058, c[1]);
        g.add(l1);
        var l2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.008, 0.28), cornerMat);
        l2.position.set(c[0], 0.058, c[1]);
        g.add(l2);
      });

      // 링 마킹
      var ring = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.09, 64, 1),
        new THREE.MeshBasicMaterial({ color: bay.color, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -PI / 2;
      ring.position.set(0, 0.06, 0);
      g.add(ring);

      // 차량 사이즈 표기
      var dimMat = new THREE.LineBasicMaterial({ color: bay.color, transparent: true, opacity: 0.35 });
      var pts = [
        new THREE.Vector3(-1.15, 0.07, 3.05), new THREE.Vector3(1.15, 0.07, 3.05),
        new THREE.Vector3(-1.15, 0.07, 3.15), new THREE.Vector3(-1.15, 0.07, 2.95),
        new THREE.Vector3(1.15, 0.07, 3.15), new THREE.Vector3(1.15, 0.07, 2.95)
      ];
      var dimGeo = new THREE.BufferGeometry().setFromPoints(pts);
      g.add(new THREE.LineSegments(dimGeo, dimMat));

      var lenTex = textTexture('4,655 mm', { w: 512, h: 128, size: 58, weight: '600', color: '#cfe6ff' });
      var lenSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: lenTex, transparent: true, opacity: 0.4, depthWrite: false }));
      lenSprite.scale.set(0.72, 0.18, 1);
      lenSprite.position.set(0, 0.1, 3.15);
      g.add(lenSprite);

      // 베이 플로어 플레이트 (스텐실 라벨)
      var title = bay.title;
      var tex = textTexture(title, { w: 1024, h: 128, size: 50, weight: '700', spacing: 4, color: '#' + new THREE.Color(bay.color).getHexString() });
      var plateMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.72, depthWrite: false });
      var plate = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.275), plateMat);
      plate.rotation.x = -PI / 2;
      plate.position.set(0, 0.068, 2.66);
      g.add(plate);

      var sub = bay.sub;
      var subTex = textTexture(sub, { w: 1024, h: 96, size: 40, weight: '500', spacing: 3, color: '#c8d6e6' });
      var subPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.18),
        new THREE.MeshBasicMaterial({ map: subTex, transparent: true, opacity: 0.42, depthWrite: false }));
      subPlate.rotation.x = -PI / 2;
      subPlate.position.set(0, 0.067, 2.36);
      g.add(subPlate);

      self.bays[bayId] = { group: g, pad: pad, title: plate, ring: ring, color: bay.color };
    });
  };

  /* --------------------------------------------------------------- parts */
  Studio.prototype.trimShadowCasters = function (root) {
    root.traverse(function (o) {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      var r = o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : 1;
      if (r < 0.11) { o.castShadow = false; o.receiveShadow = false; }
    });
  };

  Studio.prototype.bench = function (n) {
    n = n || 60;
    var times = [];
    // 워밍업
    for (var w = 0; w < 8; w++) {
      this.time += 0.016;
      this.update(0.016);
      this.renderer.render(this.scene, this.camera);
    }
    for (var i = 0; i < n; i++) {
      var t0 = performance.now();
      this.time += 0.016;
      this.update(0.016);
      this.renderer.render(this.scene, this.camera);
      times.push(performance.now() - t0);
    }
    times.sort(function (a, b) { return a - b; });
    var med = times[Math.floor(times.length / 2)];
    var p95 = times[Math.floor(times.length * 0.95)];
    var info = this.renderer.info;
    return {
      frames: n, medianMs: +med.toFixed(2), p95Ms: +p95.toFixed(2),
      fpsMedian: +(1000 / med).toFixed(1),
      triangles: info.render.triangles, calls: info.render.calls,
      width: this.canvas.clientWidth, height: this.canvas.clientHeight
    };
  };

  Studio.prototype.registerPart = function (bayId, def, group, inner) {
    var entry = {
      id: def.id, bay: bayId, def: def, group: group,
      rest: group.position.clone(),
      dir: new THREE.Vector3(def.explode[0], def.explode[1], def.explode[2]),
      focus: def.focus || { dist: 2, theta: 0.8, phi: 1.0 },
      inner: inner || [],
      cat: def.cat, name: def.name
    };
    group.userData.partId = def.id;
    this.parts[def.id] = entry;
    return entry;
  };

  Studio.prototype.innerOffset = function (parentObj, home, dir) {
    return { obj: parentObj, home: home.clone(), dir: dir.clone() };
  };

  /* ============================== HEV ==================================== */
  Studio.prototype.buildHev = function () {
    var self = this;
    var bay = D.bays.hev;
    var root = new THREE.Group();
    root.position.set(bay.x, 0, bay.z);
    this.root.add(root);
    this.bays.hev.modelRoot = root;

    /* ---------------- 엔진 ---------------- */
    var eng = new THREE.Group();
    eng.position.set(-0.44, 0.66, 1.14);
    root.add(eng);
    var inner = [];
    // 블록
    rbox(eng, M.block, 0.6, 0.3, 0.44, 0.03, 0, 0, 0);
    // 실린더 보어 라인
    for (var i = 0; i < 4; i++) {
      box(eng, M.cast, 0.11, 0.02, 0.4, -0.21 + i * 0.14, 0.155, 0);
    }
    // 헤드
    var head = new THREE.Group();
    rbox(head, M.aluDark, 0.58, 0.11, 0.42, 0.02, 0, 0, 0);
    for (var hb = 0; hb < 6; hb++) cyl(head, M.alu, 0.016, 0.016, 0.015, -0.25 + hb * 0.1, 0.062, 0.16, 6, 'y');
    head.position.y = 0.205;
    eng.add(head);
    inner.push(this.innerOffset(head, head.position, new THREE.Vector3(0, 0.26, 0)));
    // 밸브 커버
    var cover = new THREE.Group();
    rbox(cover, M.plasticGray, 0.5, 0.07, 0.36, 0.02, 0, 0, 0);
    for (var cf = 0; cf < 4; cf++) box(cover, M.plastic, 0.46, 0.012, 0.03, 0, 0.042, -0.12 + cf * 0.08);
    plate(cover, '1.6 T-GDi', 0.3, 0.075, 0, 0.042, 0, 0, '#e9f6ff', -PI / 2);
    cover.position.y = 0.25;
    eng.add(cover);
    inner.push(this.innerOffset(cover, cover.position, new THREE.Vector3(0, 0.44, 0)));
    // 오일팬
    rbox(eng, M.aluDark, 0.52, 0.12, 0.38, 0.03, 0, -0.2, 0);
    // 터보차저
    var turbo = new THREE.Group();
    cyl(turbo, M.cast, 0.085, 0.085, 0.16, 0, 0, 0, 20, 'x');
    cyl(turbo, M.steel, 0.062, 0.062, 0.03, 0.085, 0, 0, 20, 'x');
    cyl(turbo, M.alu, 0.05, 0.05, 0.12, -0.10, 0, 0, 16, 'x');
    turbo.position.set(0.24, 0.04, -0.14);
    eng.add(turbo);
    inner.push(this.innerOffset(turbo, turbo.position, new THREE.Vector3(0.3, 0.3, -0.2)));
    // 흡기 매니폴드
    for (var im = 0; im < 4; im++) {
      tube(eng, M.plastic, [
        new THREE.Vector3(0.3, 0.14, -0.09 + im * 0.07),
        new THREE.Vector3(0.36, 0.16, -0.09 + im * 0.07),
        new THREE.Vector3(0.33, 0.2, -0.07 + im * 0.065),
        new THREE.Vector3(0.24, 0.22, -0.06 + im * 0.06)
      ], 0.022, 12);
    }
    rbox(eng, M.plastic, 0.1, 0.11, 0.34, 0.03, 0.38, 0.16, 0);
    // 배기 매니폴드 + 다운파이프
    tube(eng, M.copper, [
      new THREE.Vector3(0.1, 0.08, 0.22), new THREE.Vector3(0.2, 0.02, 0.24),
      new THREE.Vector3(0.26, -0.02, 0.18), new THREE.Vector3(0.26, 0.02, 0.06)
    ], 0.028, 14);
    // 엔진 마운트
    cyl(eng, M.dark, 0.045, 0.045, 0.14, -0.24, -0.12, -0.18, 12, 'y');
    cyl(eng, M.dark, 0.045, 0.045, 0.14, 0.24, -0.12, -0.18, 12, 'y');
    // 풀리
    cyl(eng, M.steel, 0.075, 0.075, 0.03, 0, -0.02, 0.245, 20, 'z');
    this.registerPart('hev', D.parts.hev[0], eng, inner);

    /* ---------------- 모터 + HSG ---------------- */
    var mot = new THREE.Group();
    mot.position.set(0.02, 0.62, 1.14);
    root.add(mot);
    var motInner = [];
    var housing = new THREE.Group();
    cyl(housing, M.aluDark, 0.175, 0.175, 0.28, 0, 0, 0, 28, 'x');
    for (var mr = 0; mr < 7; mr++) {
      var ring = mesh(new THREE.TorusGeometry(0.178, 0.007, 6, 26), M.alu);
      ring.rotation.y = PI / 2;
      ring.position.x = -0.12 + mr * 0.04;
      housing.add(ring);
    }
    cyl(housing, M.alu, 0.19, 0.19, 0.018, 0.145, 0, 0, 26, 'x');
    cyl(housing, M.alu, 0.19, 0.19, 0.018, -0.145, 0, 0, 26, 'x');
    mot.add(housing);
    // 3상 단자함
    rbox(mot, M.hv, 0.11, 0.06, 0.1, 0.012, 0, 0.185, 0);
    tube(mot, M.hv, [
      new THREE.Vector3(0.0, 0.2, 0.02), new THREE.Vector3(0.02, 0.26, 0.06),
      new THREE.Vector3(0.04, 0.28, 0.16)
    ], 0.018, 10);
    cyl(mot, M.steel, 0.035, 0.035, 0.46, 0, 0, 0, 16, 'x');
    // HSG
    var hsg = new THREE.Group();
    cyl(hsg, M.cast, 0.085, 0.085, 0.16, 0, 0, 0, 20, 'x');
    cyl(hsg, M.steel, 0.065, 0.065, 0.025, 0.09, 0, 0, 18, 'x');
    hsg.position.set(-0.02, -0.24, -0.18);
    mot.add(hsg);
    plate(mot, '44.2 kW', 0.22, 0.055, 0, 0.185, 0.0, 0, '#ffe2bd', -PI / 2);
    this.registerPart('hev', D.parts.hev[1], mot, motInner);

    /* ---------------- HPCU ---------------- */
    var hpcu = new THREE.Group();
    hpcu.position.set(-0.02, 1.02, 0.62);
    root.add(hpcu);
    var hInner = [];
    rbox(hpcu, M.alu, 0.46, 0.2, 0.34, 0.03, 0, 0, 0);
    var htop = new THREE.Group();
    rbox(htop, M.plastic, 0.42, 0.05, 0.3, 0.02, 0, 0.11, 0);
    for (var hp = 0; hp < 5; hp++) box(htop, M.plasticGray, 0.36, 0.02, 0.025, 0, 0.14, -0.1 + hp * 0.05);
    plate(htop, 'HPCU', 0.2, 0.06, 0, 0.145, 0.0, 0, '#dff2ff', -PI / 2);
    hpcu.add(htop);
    hInner.push(this.innerOffset(htop, htop.position, new THREE.Vector3(0, 0.3, 0)));
    // 히트싱크
    for (var hf = 0; hf < 9; hf++) box(hpcu, M.aluDark, 0.02, 0.07, 0.3, -0.2 + hf * 0.05, -0.13, 0);
    // 커넥터
    cyl(hpcu, M.hv, 0.032, 0.032, 0.05, -0.12, 0.02, -0.18, 12, 'z');
    cyl(hpcu, M.hvBlue, 0.026, 0.026, 0.05, 0.12, 0.02, -0.18, 12, 'z');
    tube(hpcu, M.hv, [
      new THREE.Vector3(-0.12, 0.02, -0.19), new THREE.Vector3(-0.14, 0.0, -0.3),
      new THREE.Vector3(-0.1, -0.12, -0.36), new THREE.Vector3(0.02, -0.3, -0.3)
    ], 0.018, 12);
    this.registerPart('hev', D.parts.hev[2], hpcu, hInner);

    /* ---------------- 배터리 ---------------- */
    var bat = new THREE.Group();
    bat.position.set(0.02, 0.5, -0.42);
    root.add(bat);
    var bInner = [];
    rbox(bat, M.aluDark, 0.72, 0.17, 0.5, 0.035, 0, 0, 0);
    var bTop = new THREE.Group();
    rbox(bTop, M.plastic, 0.68, 0.035, 0.46, 0.02, 0, 0.1, 0);
    for (var bm = 0; bm < 4; bm++) {
      rbox(bTop, M.aluDark, 0.15, 0.045, 0.42, 0.012, -0.25 + bm * 0.17, 0.115, 0);
      box(bTop, M.battery, 0.12, 0.048, 0.4, -0.25 + bm * 0.17, 0.12, 0);
      box(bTop, M.hev, 0.13, 0.006, 0.03, -0.25 + bm * 0.17, 0.142, 0.19);
    }
    bat.add(bTop);
    bInner.push(this.innerOffset(bTop, bTop.position, new THREE.Vector3(0, 0.34, 0)));
    // 단자 + 케이블
    cyl(bat, M.copper, 0.018, 0.018, 0.06, -0.3, 0.12, 0.18, 8, 'y');
    cyl(bat, M.copper, 0.018, 0.018, 0.06, -0.3, 0.12, 0.1, 8, 'y');
    tube(bat, M.hv, [
      new THREE.Vector3(-0.3, 0.14, 0.18), new THREE.Vector3(-0.36, 0.2, 0.3),
      new THREE.Vector3(-0.36, 0.3, 0.6), new THREE.Vector3(-0.26, 0.34, 0.8)
    ], 0.017, 12);
    plate(bat, '1.49 kWh', 0.26, 0.06, 0.1, 0.118, 0.0, 0, '#ffe0bb', -PI / 2);
    this.registerPart('hev', D.parts.hev[3], bat, bInner);

    /* ---------------- 변속기 ---------------- */
    var tr = new THREE.Group();
    tr.position.set(0.54, 0.62, 1.14);
    root.add(tr);
    var tInner = [];
    rbox(tr, M.aluDark, 0.36, 0.34, 0.4, 0.04, 0.04, 0, 0);
    cyl(tr, M.alu, 0.2, 0.2, 0.1, -0.16, 0, 0, 26, 'x'); // 벨하우징
    // 기어 창
    var gearG = new THREE.Group();
    var gear = mesh(gearGeo(0.12, 16, 0.03), M.steel);
    gear.rotation.y = PI / 2;
    gearG.add(gear);
    var gear2 = mesh(gearGeo(0.075, 12, 0.03), M.brass);
    gear2.rotation.y = PI / 2;
    gear2.position.set(0, -0.13, 0.02);
    gearG.add(gear2);
    gearG.position.set(0.06, 0.12, 0);
    tr.add(gearG);
    var glass = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.012, 24), M.window, false);
    glass.rotation.z = PI / 2;
    glass.position.set(0.19, 0.12, 0);
    tr.add(glass);
    // 차동장치 + 드라이브샤프트
    cyl(tr, M.cast, 0.13, 0.13, 0.16, 0.1, -0.04, -0.02, 22, 'x');
    cyl(tr, M.steel, 0.032, 0.032, 0.52, 0.42, -0.04, -0.02, 14, 'x');
    plate(tr, '6AT', 0.16, 0.05, 0.04, 0.172, 0.06, 0, '#e2f0ff', -PI / 2);
    this.registerPart('hev', D.parts.hev[4], tr, tInner);

    /* ---------------- 연료탱크 ---------------- */
    var tank = new THREE.Group();
    tank.position.set(0.0, 0.46, -1.46);
    root.add(tank);
    rbox(tank, M.plastic, 1.02, 0.24, 0.7, 0.07, 0, 0, 0);
    for (var tk = 0; tk < 3; tk++) box(tank, M.plasticGray, 1.04, 0.26, 0.02, 0, 0, -0.25 + tk * 0.25);
    // 연료 펌프 모듈
    cyl(tank, M.alu, 0.09, 0.09, 0.07, 0.3, 0.14, 0.14, 20, 'y');
    cyl(tank, M.copper, 0.014, 0.014, 0.05, 0.3, 0.18, 0.14, 8, 'y');
    // 필러 넥
    tube(tank, M.plasticGray, [
      new THREE.Vector3(0.52, 0.06, 0.28), new THREE.Vector3(0.6, 0.12, 0.36),
      new THREE.Vector3(0.6, 0.2, 0.6), new THREE.Vector3(0.52, 0.26, 0.72)
    ], 0.028, 12);
    // 마운트 스트랩
    [-0.32, 0.32].forEach(function (z) {
      box(tank, M.dark, 1.05, 0.03, 0.05, 0, -0.12, z);
    });
    plate(tank, '50 L', 0.18, 0.06, -0.25, 0.06, 0.355, 0, '#ffe3bd');
    this.registerPart('hev', D.parts.hev[5], tank, []);

    /* ---------------- 배기계 ---------------- */
    var ex = new THREE.Group();
    ex.position.set(0, 0.34, 0);
    root.add(ex);
    var exPts = [
      new THREE.Vector3(-0.16, 0.28, 1.3), new THREE.Vector3(0.06, 0.12, 1.42),
      new THREE.Vector3(0.42, 0.05, 1.2), new THREE.Vector3(0.48, 0.02, 0.7),
      new THREE.Vector3(0.48, 0.0, -0.2), new THREE.Vector3(0.42, 0.02, -1.0)
    ];
    tube(ex, M.steel, exPts, 0.032, 40);
    // 촉매
    cyl(ex, M.aluDark, 0.075, 0.075, 0.3, 0.3, 0.1, 1.24, 18, 'z').rotation.z = 0.5;
    // 소음기
    rbox(ex, M.aluDark, 0.58, 0.2, 0.32, 0.08, 0.06, 0.06, -1.44);
    tube(ex, M.steel, [
      new THREE.Vector3(0.3, 0.08, -1.5), new THREE.Vector3(0.48, 0.06, -1.62),
      new THREE.Vector3(0.55, 0.05, -1.85)
    ], 0.03, 14);
    // 꼬리관
    cyl(ex, M.steel, 0.04, 0.045, 0.12, 0.58, 0.04, -1.9, 16, 'z');
    // 열차폐
    box(ex, M.alu, 0.34, 0.012, 0.9, 0.4, 0.14, 0.5);
    // 행거
    [-0.6, 0.2].forEach(function (z) { box(ex, M.dark, 0.05, 0.1, 0.02, 0.44, 0.12, z); });
    this.registerPart('hev', D.parts.hev[6], ex, []);

    /* ---------------- 냉각 ---------------- */
    var cool = new THREE.Group();
    cool.position.set(0, 0.72, 1.98);
    root.add(cool);
    var cInner = [];
    rbox(cool, M.aluDark, 1.02, 0.44, 0.06, 0.01, 0, 0, 0);
    // 라디에이터 코어
    for (var rf = 0; rf < 22; rf++) box(cool, M.steel, 0.9, 0.012, 0.075, 0, -0.19 + rf * 0.018, 0.01);
    // 팬
    var fan = new THREE.Group();
    cyl(fan, M.dark, 0.19, 0.19, 0.05, 0, 0, 0, 22, 'z');
    for (var fb = 0; fb < 5; fb++) {
      var blade = box(fan, M.plasticGray, 0.16, 0.06, 0.012, 0, 0, 0);
      blade.rotation.z = fb / 5 * PI * 2;
      blade.position.set(Math.cos(fb / 5 * PI * 2) * 0.1, Math.sin(fb / 5 * PI * 2) * 0.1, 0.03);
    }
    cyl(fan, M.steel, 0.035, 0.035, 0.04, 0, 0, 0.04, 14, 'z');
    fan.position.set(0, 0, -0.09);
    cool.add(fan);
    // 호스
    tube(cool, M.dark, [
      new THREE.Vector3(-0.44, 0.16, 0.02), new THREE.Vector3(-0.56, 0.12, -0.16),
      new THREE.Vector3(-0.54, 0.0, -0.42), new THREE.Vector3(-0.44, -0.06, -0.62)
    ], 0.028, 14);
    tube(cool, M.dark, [
      new THREE.Vector3(0.44, 0.16, 0.02), new THREE.Vector3(0.54, 0.1, -0.2),
      new THREE.Vector3(0.5, -0.02, -0.5), new THREE.Vector3(0.36, -0.06, -0.62)
    ], 0.024, 14);
    // 냉각수 리저버
    rbox(cool, M.plasticGray, 0.2, 0.14, 0.14, 0.02, -0.36, 0.12, -0.1);
    plate(cool, 'RADIATOR', 0.4, 0.09, 0, 0.16, 0.036, 0, '#d8ecff');
    this.registerPart('hev', D.parts.hev[7], cool, cInner);

    /* ---------------- 차체 · 서스펜션 ---------------- */
    var chas = new THREE.Group();
    chas.position.set(0, 0, 0);
    root.add(chas);
    // 레일
    [-0.64, 0.64].forEach(function (x) {
      rbox(chas, M.aluDark, 0.1, 0.13, 3.7, 0.02, x, 0.5, 0);
    });
    for (var cm = 0; cm < 5; cm++) box(chas, M.aluDark, 1.3, 0.08, 0.1, 0, 0.5, -1.5 + cm * 0.75);
    // 플로어 팬
    box(chas, M.plasticGray, 1.3, 0.03, 3.4, 0, 0.44, 0);
    // 서브프레임
    rbox(chas, M.cast, 1.5, 0.12, 0.5, 0.03, 0, 0.44, 1.28);
    rbox(chas, M.cast, 1.4, 0.12, 0.4, 0.03, 0, 0.44, -1.42);
    // 서스펜션
    var wheelPos = [[-0.82, 1.34], [0.82, 1.34], [-0.82, -1.28], [0.82, -1.28]];
    wheelPos.forEach(function (wp) {
      var strut = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52, 12), M.steel);
      strut.position.set(wp[0] * 0.86, 0.66, wp[1]);
      strut.rotation.z = wp[0] > 0 ? 0.16 : -0.16;
      chas.add(strut);
      var spring = mesh(new THREE.TorusGeometry(0.062, 0.012, 6, 18), M.hev);
      spring.rotation.x = PI / 2;
      spring.position.set(wp[0] * 0.8, 0.72, wp[1]);
      chas.add(spring);
      box(chas, M.aluDark, 0.42, 0.06, 0.09, wp[0] * 0.62, 0.42, wp[1], 0, wp[0] > 0 ? 0.2 : -0.2, 0);
    });
    // 드라이브샤프트
    [-1, 1].forEach(function (s) {
      cyl(chas, M.steel, 0.028, 0.028, 0.42, s * 0.6, 0.42, 1.34, 12, 'x');
    });
    this.registerPart('hev', D.parts.hev[8], chas, []);

    /* ---------------- 휠 (앵커) ---------------- */
    var hevWheelNames = ['fl', 'fr', 'rl', 'rr'];
    wheelPos.forEach(function (wp, idx) {
      var w = buildWheel(0.34, 0.24, M.aluDark);
      w.position.set(wp[0], 0.34, wp[1]);
      w.userData.partId = 'hev-chassis';
      w.traverse(function (o) { o.userData.partId = 'hev-chassis'; });
      root.add(w);
      var anchor = new THREE.Object3D();
      anchor.position.set(wp[0], 0.34, wp[1]);
      root.add(anchor);
      self.anchors['hev-wheel-' + hevWheelNames[idx]] = anchor;
    });
    this.trimShadowCasters(root);
  };

  /* =============================== EV ==================================== */
  Studio.prototype.buildEv = function () {
    var self = this;
    var bay = D.bays.ev;
    var root = new THREE.Group();
    root.position.set(bay.x, 0, bay.z);
    this.root.add(root);
    this.bays.ev.modelRoot = root;

    /* ---------------- 배터리 팩 ---------------- */
    var pack = new THREE.Group();
    pack.position.set(0.02, 0.42, -0.06);
    root.add(pack);
    var pInner = [];
    // 프레임
    rbox(pack, M.aluDark, 1.52, 0.14, 2.5, 0.05, 0, 0, 0);
    // 오렌지 트림
    [-0.745, 0.745].forEach(function (x) {
      box(pack, M.orangeTrim, 0.02, 0.12, 2.48, x, 0.02, 0);
    });
    box(pack, M.orangeTrim, 1.5, 0.02, 0.02, 0, 0.075, 1.24);
    box(pack, M.orangeTrim, 1.5, 0.02, 0.02, 0, 0.075, -1.24);
    // 셀 모듈
    var modules = new THREE.Group();
    var moduleRows = [];
    for (var mz = 0; mz < 6; mz++) {
      for (var mx = 0; mx < 2; mx++) {
        var mg = new THREE.Group();
        rbox(mg, M.plastic, 0.62, 0.075, 0.36, 0.015, 0, 0, 0);
        box(mg, M.battery, 0.58, 0.078, 0.32, 0, 0.006, 0);
        mg.position.set(-0.33 + mx * 0.66, 0.1, -1.0 + mz * 0.4);
        modules.add(mg);
        moduleRows.push(mg);
      }
    }
    pack.add(modules);
    pInner.push(this.innerOffset(modules, modules.position, new THREE.Vector3(0, 0.46, 0)));
    // 버스바
    var bus = new THREE.Group();
    for (var bz = 0; bz < 5; bz++) {
      box(bus, M.copper, 1.24, 0.012, 0.02, 0, 0.15, -0.8 + bz * 0.4);
    }
    box(bus, M.copper, 0.02, 0.012, 2.2, -0.66, 0.15, 0);
    box(bus, M.copper, 0.02, 0.012, 2.2, 0.66, 0.15, 0);
    pack.add(bus);
    pInner.push(this.innerOffset(bus, bus.position, new THREE.Vector3(0, 0.62, 0)));
    // 상판
    var lid = new THREE.Group();
    var lidGlass = mesh(roundedBoxGeo(1.46, 0.024, 2.44, 0.02), new THREE.MeshStandardMaterial({
      color: 0x6fa8c8, metalness: 0.15, roughness: 0.06, transparent: true, opacity: 0.3,
      envMapIntensity: 1.2, depthWrite: false
    }), false);
    lid.add(lidGlass);
    for (var lb = 0; lb < 7; lb++) box(lid, M.aluDark, 1.46, 0.028, 0.03, 0, 0.008, -1.02 + lb * 0.34);
    box(lid, M.orangeTrim, 1.48, 0.03, 0.035, 0, 0.006, 1.22);
    box(lid, M.orangeTrim, 1.48, 0.03, 0.035, 0, 0.006, -1.22);
    lid.position.y = 0.19;
    pack.add(lid);
    pInner.push(this.innerOffset(lid, lid.position, new THREE.Vector3(0, 0.78, 0)));
    // 냉각 플레이트
    box(pack, M.hvBlue, 1.42, 0.02, 2.4, 0, -0.08, 0);
    // 정션 박스
    rbox(pack, M.plasticGray, 0.3, 0.12, 0.2, 0.02, 0.5, 0.02, 1.06);
    cyl(pack, M.hv, 0.03, 0.03, 0.06, 0.5, 0.02, 1.16, 12, 'z');
    cyl(pack, M.hv, 0.03, 0.03, 0.06, 0.6, 0.02, 1.16, 12, 'z');
    plate(pack, '84.0 kWh', 0.34, 0.075, -0.2, 0.208, 1.02, 0, '#c8f4ff', -PI / 2);
    this.registerPart('ev', D.parts.ev[0], pack, pInner);

    /* ---------------- 리어 e-Axle ---------------- */
    var rear = new THREE.Group();
    rear.position.set(0.0, 0.46, -1.34);
    root.add(rear);
    var rInner = [];
    cyl(rear, M.aluDark, 0.19, 0.19, 0.3, 0, 0, 0, 28, 'x');
    for (var rr = 0; rr < 6; rr++) {
      var ring2 = mesh(new THREE.TorusGeometry(0.194, 0.008, 6, 26), M.alu);
      ring2.rotation.y = PI / 2;
      ring2.position.x = -0.12 + rr * 0.048;
      rear.add(ring2);
    }
    // 인버터
    var inv = new THREE.Group();
    rbox(inv, M.alu, 0.3, 0.12, 0.28, 0.02, 0, 0, 0);
    for (var ifin = 0; ifin < 7; ifin++) box(inv, M.aluDark, 0.26, 0.06, 0.014, 0, -0.08, -0.1 + ifin * 0.033);
    inv.position.set(-0.02, 0.2, 0);
    rear.add(inv);
    rInner.push(this.innerOffset(inv, inv.position, new THREE.Vector3(0, 0.34, 0)));
    // 감속기
    rbox(rear, M.cast, 0.26, 0.28, 0.3, 0.04, 0.3, -0.02, 0);
    var rgear = mesh(gearGeo(0.085, 14, 0.025), M.steel);
    rgear.rotation.y = PI / 2;
    rgear.position.set(0.44, 0.02, 0.02);
    rear.add(rgear);
    var rglass = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 22), M.window, false);
    rglass.rotation.z = PI / 2;
    rglass.position.set(0.44, 0.02, 0.16);
    rear.add(rglass);
    // 출력축
    cyl(rear, M.steel, 0.03, 0.03, 0.62, -0.48, -0.02, 0, 14, 'x');
    cyl(rear, M.steel, 0.03, 0.03, 0.62, 0.62, -0.02, 0, 14, 'x');
    plate(rear, '168 kW', 0.24, 0.06, -0.05, 0.19, 0.0, 0, '#c9f6ff', -PI / 2);
    this.registerPart('ev', D.parts.ev[1], rear, rInner);

    /* ---------------- 프론트 e-Axle ---------------- */
    var front = new THREE.Group();
    front.position.set(0.0, 0.46, 1.34);
    root.add(front);
    cyl(front, M.aluDark, 0.15, 0.15, 0.24, 0, 0, 0, 26, 'x');
    for (var fr = 0; fr < 5; fr++) {
      var ring3 = mesh(new THREE.TorusGeometry(0.154, 0.007, 6, 24), M.alu);
      ring3.rotation.y = PI / 2;
      ring3.position.x = -0.09 + fr * 0.045;
      front.add(ring3);
    }
    rbox(front, M.cast, 0.24, 0.24, 0.26, 0.03, 0.26, -0.02, 0);
    // 디스커넥터
    cyl(front, M.plasticGray, 0.085, 0.085, 0.12, -0.22, 0, 0, 18, 'x');
    cyl(front, M.steel, 0.026, 0.026, 0.5, -0.34, -0.02, 0, 12, 'x');
    cyl(front, M.steel, 0.026, 0.026, 0.5, 0.5, -0.02, 0, 12, 'x');
    rbox(front, M.alu, 0.2, 0.09, 0.2, 0.02, 0, 0.15, 0);
    plate(front, '74 kW', 0.2, 0.05, 0.0, 0.153, 0.0, 0, '#c9f6ff', -PI / 2);
    this.registerPart('ev', D.parts.ev[2], front, []);

    /* ---------------- ICCU ---------------- */
    var iccu = new THREE.Group();
    iccu.position.set(0.5, 0.76, 0.92);
    root.add(iccu);
    var iInner = [];
    rbox(iccu, M.alu, 0.42, 0.22, 0.34, 0.03, 0, 0, 0);
    var icTop = new THREE.Group();
    rbox(icTop, M.plastic, 0.38, 0.04, 0.3, 0.02, 0, 0.12, 0);
    plate(icTop, 'ICCU · 11 kW', 0.3, 0.06, 0, 0.142, 0.0, 0, '#d8f3ff', -PI / 2);
    iccu.add(icTop);
    iInner.push(this.innerOffset(icTop, icTop.position, new THREE.Vector3(0, 0.28, 0)));
    for (var icf = 0; icf < 8; icf++) box(iccu, M.aluDark, 0.02, 0.07, 0.28, -0.18 + icf * 0.05, -0.14, 0);
    cyl(iccu, M.hv, 0.03, 0.03, 0.05, -0.1, 0.0, -0.18, 12, 'z');
    cyl(iccu, M.hvBlue, 0.024, 0.024, 0.05, 0.12, 0.0, -0.18, 12, 'z');
    tube(iccu, M.hvBlue, [
      new THREE.Vector3(0.12, 0.0, -0.19), new THREE.Vector3(0.18, -0.1, -0.3),
      new THREE.Vector3(0.1, -0.24, -0.4)
    ], 0.016, 12);
    this.registerPart('ev', D.parts.ev[3], iccu, iInner);

    /* ---------------- 열관리 ---------------- */
    var th = new THREE.Group();
    th.position.set(-0.52, 0.76, 0.92);
    root.add(th);
    rbox(th, M.aluDark, 0.5, 0.06, 0.44, 0.02, 0, -0.05, 0);
    // 컴프레서
    cyl(th, M.alu, 0.115, 0.115, 0.2, -0.1, 0.1, 0.02, 24, 'y');
    cyl(th, M.plasticGray, 0.09, 0.09, 0.05, -0.1, 0.22, 0.02, 20, 'y');
    // 칠러
    cyl(th, M.steel, 0.075, 0.075, 0.18, 0.13, 0.08, -0.06, 20, 'x');
    // 컨덴서
    rbox(th, M.alu, 0.44, 0.24, 0.04, 0.01, 0.02, 0.06, 0.17);
    for (var tc = 0; tc < 12; tc++) box(th, M.steel, 0.4, 0.012, 0.05, 0, -0.09 + tc * 0.018, 0.17);
    // 호스
    tube(th, M.hvBlue, [
      new THREE.Vector3(-0.1, 0.2, 0.06), new THREE.Vector3(-0.02, 0.26, 0.14),
      new THREE.Vector3(0.12, 0.26, 0.16), new THREE.Vector3(0.2, 0.16, 0.14)
    ], 0.018, 14);
    tube(th, M.dark, [
      new THREE.Vector3(0.13, 0.02, -0.08), new THREE.Vector3(0.24, -0.02, -0.1),
      new THREE.Vector3(0.28, -0.1, 0.02)
    ], 0.016, 12);
    plate(th, 'HEAT PUMP', 0.32, 0.065, 0.0, 0.06, 0.2, 0, '#d6ecff');
    this.registerPart('ev', D.parts.ev[4], th, []);

    /* ---------------- 충전 포트 ---------------- */
    var chg = new THREE.Group();
    chg.position.set(0.72, 0.62, -1.02);
    root.add(chg);
    cyl(chg, M.plasticGray, 0.085, 0.085, 0.1, 0, 0, 0, 22, 'x');
    cyl(chg, M.steel, 0.075, 0.075, 0.02, 0.05, 0, 0, 22, 'x');
    // 핀
    cyl(chg, M.dark, 0.018, 0.018, 0.03, 0.065, 0.028, 0.028, 10, 'x');
    cyl(chg, M.dark, 0.018, 0.018, 0.03, 0.065, -0.028, 0.028, 10, 'x');
    cyl(chg, M.dark, 0.018, 0.018, 0.03, 0.065, 0.028, -0.028, 10, 'x');
    cyl(chg, M.dark, 0.018, 0.018, 0.03, 0.065, -0.028, -0.028, 10, 'x');
    // 플랩
    var flap = rbox(chg, M.ev, 0.16, 0.16, 0.02, 0.03, -0.01, 0.1, -0.03);
    // 고전압 케이블
    tube(chg, M.hv, [
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.12, -0.1, 0.1),
      new THREE.Vector3(-0.28, -0.12, 0.5), new THREE.Vector3(-0.34, -0.08, 1.0)
    ], 0.026, 20);
    plate(chg, '350 kW', 0.22, 0.055, -0.02, 0.05, 0.11, 0, '#c8f8e8');
    this.registerPart('ev', D.parts.ev[5], chg, []);

    /* ---------------- 섀시 ---------------- */
    var ch = new THREE.Group();
    ch.position.set(0, 0, 0);
    root.add(ch);
    [-0.84, 0.84].forEach(function (x) {
      rbox(ch, M.aluDark, 0.12, 0.18, 3.8, 0.03, x, 0.46, 0);
    });
    // 사이드실
    [-0.9, 0.9].forEach(function (x) {
      rbox(ch, M.cast, 0.1, 0.16, 2.6, 0.03, x, 0.42, 0);
    });
    for (var cx = 0; cx < 5; cx++) box(ch, M.aluDark, 1.7, 0.07, 0.1, 0, 0.44, -1.5 + cx * 0.75);
    rbox(ch, M.cast, 1.75, 0.12, 0.42, 0.03, 0, 0.42, 1.4);
    rbox(ch, M.cast, 1.75, 0.12, 0.42, 0.03, 0, 0.42, -1.4);
    var eWheels = [[-0.86, 1.4], [0.86, 1.4], [-0.86, -1.38], [0.86, -1.38]];
    eWheels.forEach(function (wp) {
      var strut = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.56, 12), M.steel);
      strut.position.set(wp[0] * 0.86, 0.7, wp[1]);
      strut.rotation.z = wp[0] > 0 ? 0.15 : -0.15;
      ch.add(strut);
      var spring = mesh(new THREE.TorusGeometry(0.07, 0.013, 6, 18), M.ev);
      spring.rotation.x = PI / 2;
      spring.position.set(wp[0] * 0.78, 0.76, wp[1]);
      ch.add(spring);
      box(ch, M.aluDark, 0.44, 0.06, 0.09, wp[0] * 0.64, 0.44, wp[1], 0, wp[0] > 0 ? 0.18 : -0.18, 0);
    });
    this.registerPart('ev', D.parts.ev[6], ch, []);

    /* 휠 */
    var evWheelNames = ['fl', 'fr', 'rl', 'rr'];
    eWheels.forEach(function (wp, idx) {
      var w = buildWheel(0.36, 0.26, M.alu);
      w.position.set(wp[0], 0.36, wp[1]);
      w.traverse(function (o) { o.userData.partId = 'ev-chassis'; });
      root.add(w);
      var anchor = new THREE.Object3D();
      anchor.position.set(wp[0], 0.36, wp[1]);
      root.add(anchor);
      self.anchors['ev-wheel-' + evWheelNames[idx]] = anchor;
    });
    this.trimShadowCasters(root);
  };

  /* ================= 가솔린 · PHEV · FCEV 베이 =================
     HEV/EV와 같은 형태: 같은 패드 위에, 같은 차량 좌표(앞 z+)에 부품을 배치하고
     반투명 차체를 씌운다. 부품은 registerPart로 등록돼 클릭·라벨·분해·상세가
     HEV/EV 부품과 똑같이 동작한다. */
  Studio.prototype.buildExtraBay = function (bayId) {
    var self = this;
    var bay = D.bays[bayId];
    var root = new THREE.Group();
    root.position.set(bay.x, 0, bay.z);
    this.root.add(root);
    this.bays[bayId].modelRoot = root;
    var accent = new THREE.MeshStandardMaterial({
      color: bay.color, metalness: 0.45, roughness: 0.32,
      emissive: bay.color, emissiveIntensity: 0.45
    });
    function def(id) {
      return D.parts[bayId].filter(function (d) { return d.id === id; })[0];
    }
    function part(id, x, y, z) {
      var g = new THREE.Group();
      g.position.set(x, y, z);
      root.add(g);
      self.registerPart(bayId, def(id), g, []);
      return g;
    }
    function engine(id, label) {
      var eng = part(id, -0.44, 0.66, 1.14);
      rbox(eng, M.block, 0.6, 0.3, 0.44, 0.03, 0, 0, 0);
      for (var i = 0; i < 4; i++) box(eng, M.cast, 0.11, 0.02, 0.4, -0.21 + i * 0.14, 0.155, 0);
      rbox(eng, M.aluDark, 0.58, 0.11, 0.42, 0.02, 0, 0.205, 0);
      rbox(eng, M.plasticGray, 0.5, 0.07, 0.36, 0.02, 0, 0.29, 0);
      plate(eng, label, 0.34, 0.085, 0, 0.332, 0, 0, '#e9f6ff', -PI / 2);
      rbox(eng, M.aluDark, 0.52, 0.12, 0.38, 0.03, 0, -0.2, 0);
      cyl(eng, M.steel, 0.075, 0.075, 0.03, 0, -0.02, 0.245, 20, 'z');
      cyl(eng, M.dark, 0.045, 0.045, 0.14, -0.24, -0.12, -0.18, 12, 'y');
      cyl(eng, M.dark, 0.045, 0.045, 0.14, 0.24, -0.12, -0.18, 12, 'y');
      return eng;
    }
    function motor(id, label) {
      var mot = part(id, 0.02, 0.62, 1.14);
      cyl(mot, M.aluDark, 0.175, 0.175, 0.28, 0, 0, 0, 28, 'x');
      for (var mr = 0; mr < 7; mr++) {
        var ring = mesh(new THREE.TorusGeometry(0.178, 0.007, 6, 26), M.alu);
        ring.rotation.y = PI / 2;
        ring.position.x = -0.12 + mr * 0.04;
        mot.add(ring);
      }
      cyl(mot, M.alu, 0.19, 0.19, 0.018, 0.145, 0, 0, 26, 'x');
      cyl(mot, M.alu, 0.19, 0.19, 0.018, -0.145, 0, 0, 26, 'x');
      rbox(mot, M.hv, 0.11, 0.06, 0.1, 0.012, 0, 0.185, 0);
      cyl(mot, M.steel, 0.035, 0.035, 0.46, 0, 0, 0, 16, 'x');
      plate(mot, label, 0.26, 0.065, 0, 0.2, 0, 0, '#ffe2bd', -PI / 2);
      return mot;
    }
    function trans(id, label) {
      var tr = part(id, 0.54, 0.62, 1.14);
      rbox(tr, M.aluDark, 0.36, 0.34, 0.4, 0.04, 0.04, 0, 0);
      cyl(tr, M.alu, 0.2, 0.2, 0.1, -0.16, 0, 0, 26, 'x');
      var gear = mesh(gearGeo(0.12, 16, 0.03), M.steel);
      gear.rotation.y = PI / 2;
      gear.position.set(0.06, 0.12, 0);
      tr.add(gear);
      var gear2 = mesh(gearGeo(0.075, 12, 0.03), M.brass);
      gear2.rotation.y = PI / 2;
      gear2.position.set(0.06, -0.01, 0.02);
      tr.add(gear2);
      cyl(tr, M.cast, 0.13, 0.13, 0.16, 0.1, -0.04, -0.02, 22, 'x');
      cyl(tr, M.steel, 0.032, 0.032, 0.52, 0.42, -0.04, -0.02, 14, 'x');
      plate(tr, label, 0.2, 0.06, 0.04, 0.172, 0.06, 0, '#e2f0ff', -PI / 2);
      return tr;
    }
    function cooling(id) {
      var cool = part(id, 0, 0.72, 1.98);
      rbox(cool, M.aluDark, 1.02, 0.44, 0.06, 0.01, 0, 0, 0);
      for (var rf = 0; rf < 22; rf++) box(cool, M.steel, 0.9, 0.012, 0.075, 0, -0.19 + rf * 0.018, 0.01);
      cyl(cool, M.dark, 0.19, 0.19, 0.05, 0, 0, -0.09, 22, 'z');
      for (var fb = 0; fb < 5; fb++) {
        var blade = box(cool, M.plasticGray, 0.16, 0.06, 0.012, 0, 0, -0.06);
        blade.rotation.z = fb / 5 * PI * 2;
        blade.position.set(Math.cos(fb / 5 * PI * 2) * 0.1, Math.sin(fb / 5 * PI * 2) * 0.1, -0.06);
      }
      tube(cool, M.dark, [
        new THREE.Vector3(-0.44, 0.16, 0.02), new THREE.Vector3(-0.56, 0.12, -0.16),
        new THREE.Vector3(-0.54, 0.0, -0.42), new THREE.Vector3(-0.44, -0.06, -0.62)
      ], 0.028, 14);
      tube(cool, M.dark, [
        new THREE.Vector3(0.44, 0.16, 0.02), new THREE.Vector3(0.54, 0.1, -0.2),
        new THREE.Vector3(0.5, -0.02, -0.5), new THREE.Vector3(0.36, -0.06, -0.62)
      ], 0.024, 14);
      plate(cool, 'RADIATOR', 0.4, 0.09, 0, 0.16, 0.036, 0, '#d8ecff');
      return cool;
    }
    function tank(id, label) {
      var tk = part(id, 0.0, 0.46, -1.46);
      rbox(tk, M.plastic, 1.02, 0.24, 0.7, 0.07, 0, 0, 0);
      for (var i = 0; i < 3; i++) box(tk, M.plasticGray, 1.04, 0.26, 0.02, 0, 0, -0.25 + i * 0.25);
      cyl(tk, M.alu, 0.09, 0.09, 0.07, 0.3, 0.14, 0.14, 20, 'y');
      tube(tk, M.plasticGray, [
        new THREE.Vector3(0.52, 0.06, 0.28), new THREE.Vector3(0.6, 0.12, 0.36),
        new THREE.Vector3(0.6, 0.2, 0.6), new THREE.Vector3(0.52, 0.26, 0.72)
      ], 0.028, 12);
      [-0.32, 0.32].forEach(function (z) { box(tk, M.dark, 1.05, 0.03, 0.05, 0, -0.12, z); });
      plate(tk, label, 0.24, 0.07, -0.25, 0.06, 0.355, 0, '#ffe3bd');
      return tk;
    }
    function exhaust(id) {
      var ex = part(id, 0, 0.34, 0);
      tube(ex, M.steel, [
        new THREE.Vector3(-0.16, 0.28, 1.3), new THREE.Vector3(0.06, 0.12, 1.42),
        new THREE.Vector3(0.42, 0.05, 1.2), new THREE.Vector3(0.48, 0.02, 0.7),
        new THREE.Vector3(0.48, 0.0, -0.2), new THREE.Vector3(0.42, 0.02, -1.0)
      ], 0.032, 40);
      cyl(ex, M.aluDark, 0.075, 0.075, 0.3, 0.3, 0.1, 1.24, 18, 'z').rotation.z = 0.5;
      rbox(ex, M.aluDark, 0.58, 0.2, 0.32, 0.08, 0.06, 0.06, -1.44);
      tube(ex, M.steel, [
        new THREE.Vector3(0.3, 0.08, -1.5), new THREE.Vector3(0.48, 0.06, -1.62),
        new THREE.Vector3(0.55, 0.05, -1.85)
      ], 0.03, 14);
      cyl(ex, M.steel, 0.04, 0.045, 0.12, 0.58, 0.04, -1.9, 16, 'z');
      box(ex, M.alu, 0.34, 0.012, 0.9, 0.4, 0.14, 0.5);
      return ex;
    }
    function batterySlab(id, label, w, d) {
      var bat = part(id, 0.0, 0.42, -0.25);
      rbox(bat, M.aluDark, w, 0.17, d, 0.035, 0, 0, 0);
      rbox(bat, M.battery, w - 0.08, 0.05, d - 0.08, 0.02, 0, 0.1, 0);
      box(bat, accent, w - 0.04, 0.018, 0.05, 0, 0.13, d / 2 - 0.08);
      for (var i = 0; i < 6; i++) {
        box(bat, M.plasticGray, 0.02, 0.04, d - 0.16, -w / 2 + 0.16 + i * ((w - 0.32) / 5), 0.115, 0);
      }
      cyl(bat, M.copper, 0.018, 0.018, 0.06, -w / 2 + 0.12, 0.14, d / 2 - 0.14, 8, 'y');
      tube(bat, M.hv, [
        new THREE.Vector3(-w / 2 + 0.12, 0.16, d / 2 - 0.14),
        new THREE.Vector3(-0.5, 0.24, 0.85), new THREE.Vector3(-0.3, 0.3, 1.25)
      ], 0.017, 14);
      plate(bat, label, 0.4, 0.09, 0.12, 0.135, 0, 0, '#ffffff', -PI / 2);
      return bat;
    }
    function chassis(id) {
      var chas = part(id, 0, 0, 0);
      [-0.64, 0.64].forEach(function (x) { rbox(chas, M.aluDark, 0.1, 0.13, 3.7, 0.02, x, 0.5, 0); });
      for (var cm = 0; cm < 5; cm++) box(chas, M.aluDark, 1.3, 0.08, 0.1, 0, 0.5, -1.5 + cm * 0.75);
      box(chas, M.plasticGray, 1.3, 0.03, 3.4, 0, 0.44, 0);
      rbox(chas, M.cast, 1.5, 0.12, 0.5, 0.03, 0, 0.44, 1.28);
      rbox(chas, M.cast, 1.4, 0.12, 0.4, 0.03, 0, 0.44, -1.42);
      var wheelPos = [[-0.82, 1.34], [0.82, 1.34], [-0.82, -1.28], [0.82, -1.28]];
      wheelPos.forEach(function (wp) {
        var strut = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.52, 12), M.steel);
        strut.position.set(wp[0] * 0.86, 0.66, wp[1]);
        strut.rotation.z = wp[0] > 0 ? 0.16 : -0.16;
        chas.add(strut);
        var spring = mesh(new THREE.TorusGeometry(0.062, 0.012, 6, 18), accent);
        spring.rotation.x = PI / 2;
        spring.position.set(wp[0] * 0.8, 0.72, wp[1]);
        chas.add(spring);
        box(chas, M.aluDark, 0.42, 0.06, 0.09, wp[0] * 0.62, 0.42, wp[1], 0, wp[0] > 0 ? 0.2 : -0.2, 0);
      });
      [-1, 1].forEach(function (sd) {
        cyl(chas, M.steel, 0.028, 0.028, 0.42, sd * 0.6, 0.42, 1.34, 12, 'x');
      });
      // 휠은 차체 부품으로 선택된다 (HEV/EV와 동일)
      wheelPos.forEach(function (wp) {
        var w = buildWheel(0.34, 0.24, M.aluDark);
        w.position.set(wp[0], 0.34, wp[1]);
        w.traverse(function (o) { o.userData.partId = id; });
        root.add(w);
      });
      return chas;
    }

    if (bayId === 'gas') {
      engine('gas-engine', '2.5 GDi');
      trans('gas-trans', '8AT');
      cooling('gas-cooling');
      tank('gas-tank', '50 L');
      exhaust('gas-exhaust');
      chassis('gas-chassis');
    } else if (bayId === 'phev') {
      engine('phev-engine', '1.6 T-GDi');
      motor('phev-motor', 'MOTOR');
      trans('phev-trans', '6AT');
      batterySlab('phev-battery', '13.8 kWh', 1.24, 1.9);
      var chg = part('phev-charge', 0.62, 0.82, 1.72);
      rbox(chg, M.plastic, 0.22, 0.2, 0.12, 0.03, 0, 0, 0);
      cyl(chg, accent, 0.065, 0.065, 0.05, 0.12, 0.02, 0, 20, 'x');
      cyl(chg, M.dark, 0.04, 0.04, 0.055, 0.125, 0.02, 0, 16, 'x');
      rbox(chg, M.alu, 0.34, 0.16, 0.26, 0.02, -0.34, -0.04, -0.18);
      plate(chg, 'OBC', 0.18, 0.06, -0.34, 0.05, -0.18, 0, '#e8f4ff', -PI / 2);
      tube(chg, M.hv, [
        new THREE.Vector3(-0.34, -0.12, -0.18), new THREE.Vector3(-0.5, -0.3, -0.6),
        new THREE.Vector3(-0.55, -0.38, -1.3)
      ], 0.018, 14);
      tank('phev-tank', 'FUEL');
      chassis('phev-chassis');
    } else if (bayId === 'fcev') {
      var stack = part('fcev-stack', -0.3, 0.68, 1.14);
      rbox(stack, M.cast, 0.72, 0.5, 0.52, 0.05, 0, 0, 0);
      for (var f = 0; f < 9; f++) box(stack, accent, 0.66, 0.035, 0.02, 0, -0.18 + f * 0.045, 0.27);
      for (var f2 = 0; f2 < 9; f2++) box(stack, M.aluDark, 0.02, 0.44, 0.46, -0.3 + f2 * 0.075, 0, 0);
      cyl(stack, M.steel, 0.045, 0.045, 0.3, -0.22, 0.36, 0, 12, 'y');
      cyl(stack, M.hvBlue, 0.045, 0.045, 0.3, 0.22, 0.36, 0, 12, 'y');
      plate(stack, 'FUEL CELL', 0.42, 0.1, 0, 0.26, 0, 0, '#d8fff0', -PI / 2);
      tube(stack, M.hvBlue, [
        new THREE.Vector3(0.36, 0.1, 0), new THREE.Vector3(0.62, 0.05, 0.1),
        new THREE.Vector3(0.78, -0.05, 0.05)
      ], 0.028, 12);
      var tanks = part('fcev-tanks', 0.0, 0.5, -1.3);
      [-0.34, 0.34].forEach(function (tx) {
        cyl(tanks, M.carbon, 0.19, 0.19, 1.05, tx, 0, 0, 26, 'z');
        [-0.525, 0.525].forEach(function (dz) {
          var cap = mesh(new THREE.SphereGeometry(0.19, 22, 16), M.carbon);
          cap.position.set(tx, 0, dz);
          tanks.add(cap);
        });
        [-0.32, 0, 0.32].forEach(function (dz) {
          var band = mesh(new THREE.TorusGeometry(0.195, 0.018, 8, 30), accent);
          band.position.set(tx, 0, dz);
          tanks.add(band);
        });
        cyl(tanks, M.brass, 0.04, 0.04, 0.12, tx, 0.1, 0.62, 14, 'z');
      });
      tube(tanks, M.hvBlue, [
        new THREE.Vector3(-0.34, 0.14, 0.66), new THREE.Vector3(0, 0.2, 0.85),
        new THREE.Vector3(0.34, 0.14, 0.66)
      ], 0.024, 14);
      plate(tanks, 'H2 · 700 bar', 0.44, 0.1, 0, 0.22, 0, 0, '#d8fff0', -PI / 2);
      motor('fcev-motor', 'MOTOR');
      batterySlab('fcev-battery', 'BUFFER', 1.05, 1.15);
      cooling('fcev-cooling');
      var filler = part('fcev-filler', 0.66, 0.78, -1.72);
      rbox(filler, M.plastic, 0.2, 0.18, 0.12, 0.03, 0, 0, 0);
      cyl(filler, accent, 0.06, 0.06, 0.06, 0.11, 0.02, 0, 20, 'x');
      cyl(filler, M.brass, 0.035, 0.035, 0.07, 0.12, 0.02, 0, 14, 'x');
      tube(filler, M.hvBlue, [
        new THREE.Vector3(-0.08, -0.05, 0.05), new THREE.Vector3(-0.3, -0.16, 0.3),
        new THREE.Vector3(-0.34, -0.24, 0.55)
      ], 0.022, 12);
      plate(filler, 'H2', 0.14, 0.07, 0, 0.12, 0.02, 0, '#d8fff0');
      chassis('fcev-chassis');
    }
    this.trimShadowCasters(root);
  };

  /* ------------------------------------------------------- select helper */
  Studio.prototype.buildSelectHelper = function () {
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(8 * 3 * 2 * 3), 3));
    var mat = new THREE.LineBasicMaterial({ color: 0xa6f4ff, transparent: true, opacity: 0.9, depthWrite: false });
    this.helper = new THREE.LineSegments(geo, mat);
    this.helper.frustumCulled = false;
    this.helper.visible = false;
    this.helper.renderOrder = 8;
    this.scene.add(this.helper);
  };

  Studio.prototype.updateHelperBox = function () {
    if (!this.helper || !this.selected) return;
    var p = this.parts[this.selected];
    if (!p) return;
    var box = new THREE.Box3().setFromObject(p.group);
    if (box.isEmpty()) return;
    var min = box.min, max = box.max;
    var sx = (max.x - min.x) * 0.2, sy = (max.y - min.y) * 0.2, sz = (max.z - min.z) * 0.2;
    var pos = this.helper.geometry.attributes.position;
    var arr = pos.array, o = 0;
    function seg(x1, y1, z1, x2, y2, z2) {
      arr[o++] = x1; arr[o++] = y1; arr[o++] = z1;
      arr[o++] = x2; arr[o++] = y2; arr[o++] = z2;
    }
    for (var i = 0; i < 8; i++) {
      var cx = (i & 1) ? max.x : min.x;
      var cy = (i & 2) ? max.y : min.y;
      var cz = (i & 4) ? max.z : min.z;
      var dx = (i & 1) ? -sx : sx;
      var dy = (i & 2) ? -sy : sy;
      var dz = (i & 4) ? -sz : sz;
      seg(cx, cy, cz, cx + dx, cy, cz);
      seg(cx, cy, cz, cx, cy + dy, cz);
      seg(cx, cy, cz, cx, cy, cz + dz);
    }
    pos.needsUpdate = true;
    this.helper.geometry.computeBoundingSphere();
  };

  /* 부품 하이라이트: 공유 재질을 건드리지 않고 복제본으로 교체한다.
     선택 = 베이 색(HEV 앰버/EV 시안) 발광 펄스, 호버 = 옅은 발광. */
  Studio.prototype._hlMaterial = function (mat, bay, mode) {
    if (!mat || !mat.isMeshStandardMaterial) return mat;
    var key = mat.uuid + '|' + bay + '|' + mode;
    var c = this._hlCache[key];
    if (!c) {
      c = mat.clone();
      c.emissive = new THREE.Color((D.bays[bay] && D.bays[bay].color) || 0x18c6ff);
      c.emissiveIntensity = mode === 'select' ? 0.34 : 0.13;
      if (c.envMapIntensity !== undefined) c.envMapIntensity = Math.min(1.4, (c.envMapIntensity || 0.5) * 1.35);
      c.userData.hlBase = c.emissiveIntensity;
      this._hlCache[key] = c;
      if (mode === 'select') this._hlPulseMats.push(c);
    }
    return c;
  };

  Studio.prototype._applyHighlight = function (id, mode) {
    var p = this.parts[id];
    if (!p) return;
    var self = this;
    var roots = [p.group];
    var rec = this.modelParts && this.modelParts[id];
    if (rec && rec.holder) roots.push(rec.holder);
    roots.forEach(function (root) {
      root.traverse(function (o) {
        if (!o.isMesh || !o.material) return;
        if (o.userData._origMat === undefined) o.userData._origMat = o.material;
        var orig = o.userData._origMat;
        o.material = Array.isArray(orig)
          ? orig.map(function (m) { return self._hlMaterial(m, p.bay, mode); })
          : self._hlMaterial(orig, p.bay, mode);
      });
    });
  };

  Studio.prototype._removeHighlight = function (id) {
    var p = this.parts[id];
    if (!p) return;
    var roots = [p.group];
    var rec = this.modelParts && this.modelParts[id];
    if (rec && rec.holder) roots.push(rec.holder);
    roots.forEach(function (root) {
      root.traverse(function (o) {
        if (o.isMesh && o.userData._origMat !== undefined) o.material = o.userData._origMat;
      });
    });
  };

  Studio.prototype.setHover = function (id) {
    if (id && id.indexOf('bay:') === 0) {
      if (this.hovered) this.setHover(null);
      this.canvas.style.cursor = 'pointer';
      return;
    }
    if (this.hovered === id) return;
    if (this.hovered && this.hovered !== this.selected) this._removeHighlight(this.hovered);
    this.hovered = id;
    if (id && id !== this.selected) this._applyHighlight(id, 'hover');
    this.canvas.style.cursor = id ? 'pointer' : '';
  };

  /* ============================== MODES ================================== */
  Studio.prototype.isBayVisible = function (bayId) {
    return this.mode === 'compare' || this.mode === bayId;
  };

  Studio.prototype.setMode = function (mode, instant) {
    this.mode = mode;
    var self = this;
    D.bayOrder.forEach(function (bayId) {
      var show = self.isBayVisible(bayId);
      var b = self.bays[bayId];
      if (!b) return;
      b.group.visible = show;
      if (b.modelRoot) b.modelRoot.visible = show;
    });

    // 선택 부품이 숨은 베이에 있으면 해제
    if (this.selected) {
      var p = this.parts[this.selected];
      if (p && !this.isBayVisible(p.bay)) this.clearSelection();
    }
    if (this.selected) {
      this.helper.visible = true;
      this.updateHelperBox();
    }
    this.camTargetForMode(instant);
    this.renderer.shadowMap.needsUpdate = true;
    this._flowDirty = true;
  };

  Studio.prototype.camTargetForMode = function (instant) {
    var bayX = D.bays[this.mode] ? D.bays[this.mode].x : 0;
    var radius = this.mode === 'compare'
      ? 17.5 * Math.min(this.aspectMul(), 1.5)
      : 8.6 * this.aspectMul();
    this.camGoal(bayX, 1.0, 0.9, 1.06, radius, instant);
  };

  Studio.prototype.aspectMul = function () {
    var asp = window.innerWidth / Math.max(window.innerHeight, 1);
    return asp < 0.95 ? clamp(0.95 / asp, 1, 1.9) : 1;
  };

  Studio.prototype.setInsets = function (l, r, t, b) {
    this.insets = { l: l || 0, r: r || 0, t: t || 0, b: b || 0 };
  };

  Studio.prototype.camGoal = function (x, y, theta, phi, radius, instant) {
    if (this.walking) return;
    this._baseY = y;
    this._baseR = radius;
    this.cam.goal.set(x, y, 0);
    this.cam.gTheta = theta; this.cam.gPhi = phi; this.cam.gRadius = radius;
    if (instant) {
      this.cam.target.copy(this.cam.goal);
      this.cam.theta = theta; this.cam.phi = phi; this.cam.radius = radius;
    }
  };

  Studio.prototype.view = function (name) {
    if (this.walking) this.exitWalk();
    var bayX = D.bays[this.mode] ? D.bays[this.mode].x : 0;
    if (name === 'close') {
      if (this.selected) { this.focusPart(this.selected); return; }
      name = 'overview';
    }
    var M = this.aspectMul();
    var map = {
      overview: [bayX, 1.0, 0.9, 1.06, this.mode === 'compare' ? 17.5 * Math.min(M, 1.5) : 8.6 * M],
      front: [bayX, 0.85, 0.0, 1.18, (this.mode === 'compare' ? 16.5 : 7.2) * Math.min(M, 1.5)],
      side: [bayX, 0.85, PI / 2, 1.2, (this.mode === 'compare' ? 16.5 : 7.4) * Math.min(M, 1.5)],
      top: [bayX, 0.5, 0.35, 0.16, (this.mode === 'compare' ? 17.0 : 8.0) * Math.min(M, 1.5)]
    };
    var v = map[name] || map.overview;
    this.camGoal(v[0], v[1], v[2], v[3], v[4], false);
  };

  Studio.prototype.focusPart = function (id) {
    var p = this.parts[id];
    if (!p) return;
    if (this.walking) this.exitWalk();
    if (window.innerWidth <= 860) {
      // 모바일: 상세 시트가 화면 절반을 덮으므로 베이 전체를 유지한 채 하이라이트만
      var bayX = D.bays[p.bay] ? D.bays[p.bay].x : 0;
      this.cam.goal.set(bayX, 0.95, 0);
      this.cam.gTheta = 0.9;
      this.cam.gPhi = 1.04;
      this.cam.gRadius = 12.8 * Math.min(this.aspectMul(), 1.3);
      return;
    }
    var box = new THREE.Box3().setFromObject(p.group);
    var c = box.getCenter(new THREE.Vector3());
    var size = box.getSize(new THREE.Vector3()).length();
    var aspMul = this.aspectMul();
    var dist = Math.max(p.focus.dist * aspMul * (aspMul > 1 ? 1.35 : 1), size * 0.9);
    var f = p.focus;
    this.cam.goal.copy(c);
    this._baseY = c.y;
    this._baseR = dist;
    this.cam.gTheta = f.theta;
    this.cam.gPhi = f.phi;
    this.cam.gRadius = dist;
  };

  Studio.prototype.selectPart = function (id) {
    if (!this.parts[id]) return;
    if (this.selected && this.selected !== id) this._removeHighlight(this.selected);
    if (this.hovered === id) this.hovered = null;
    this.selected = id;
    this._applyHighlight(id, 'select');
    this.helper.visible = true;
    this.updateHelperBox();
    this.focusPart(id);
  };

  Studio.prototype.clearSelection = function () {
    if (this.selected) this._removeHighlight(this.selected);
    this.selected = null;
    if (this.helper) this.helper.visible = false;
  };

  Studio.prototype.setExplode = function (v01) {
    this.explodeTarget = clamp(v01, 0, 1);
    this._flowDirty = true;
  };

  Studio.prototype.applyExplode = function () {
    var t = this.explodeValue;
    if (this._lastApplied !== undefined && Math.abs(t - this._lastApplied) < 0.00005) return;
    this._lastApplied = t;
    this.renderer.shadowMap.needsUpdate = true;
    for (var id in this.parts) {
      var p = this.parts[id];
      if (p._delay === undefined) p._delay = clamp(p.dir.length() / 2.4, 0, 1) * 0.22;
      var pt = ease(clamp((t - p._delay) / (1 - 0.22), 0, 1));
      p.group.position.copy(p.rest).addScaledVector(p.dir, pt);
      var it2 = ease(clamp((t - p._delay - 0.14) / (1 - 0.36), 0, 1));
      for (var i = 0; i < p.inner.length; i++) {
        var it = p.inner[i];
        it.obj.position.copy(it.home).addScaledVector(it.dir, it2);
      }
    }
    if (this.selected && this.helper && this.helper.visible) this.updateHelperBox();
    if (!this.walking && this._baseY !== undefined && !this.selected) {
      this.cam.goal.y = this._baseY + 0.55 * t;
      this.cam.gRadius = this._baseR * (1 + 0.14 * t);
    }
  };

  /* ============================== FLOW =================================== */
  Studio.prototype.setFlow = function (id, silent) {
    this.flowId = id;
    var f = D.flows[id];
    if (!f) return;
    if (!silent) {
      if (this.mode !== 'compare' && this.mode !== f.bay) this.setMode(f.bay, false);
      if (this.mode === 'compare') this.setMode(f.bay, false);
      this.view('overview');
    }
    this._flowDirty = true;
    if (this.flowGroup) this.rebuildFlow();
  };

  Studio.prototype.clearFlowObjects = function () {
    if (!this.flowGroup) return;
    for (var i = this.flowGroup.children.length - 1; i >= 0; i--) {
      var o = this.flowGroup.children[i];
      this.flowGroup.remove(o);
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map && o.material.map !== this._sprite) o.material.map.dispose();
        o.material.dispose();
      }
    }
  };

  Studio.prototype.rebuildFlow = function () {
    var self = this;
    var f = D.flows[this.flowId];
    if (!f) return;
    if (!this.flowGroup) {
      this.flowGroup = new THREE.Group();
      this.flowGroup.renderOrder = 6;
      this.scene.add(this.flowGroup);
    }
    this.clearFlowObjects();
    this._flows = [];
    this._lastFlowBuild = this.time;
    this.scene.updateMatrixWorld(true);

    var hidden = !this.isBayVisible(f.bay) || (this.mode !== 'compare' && this.mode !== f.bay);
    this.flowGroup.visible = !hidden;
    if (hidden) return;
    if (!this._sprite) this._sprite = radialSprite();

    var colors = { ev: 0x5ee8ff, hev: 0xffb057, mech: 0xffcf8a, charge: 0x6effc4 };

    f.paths.forEach(function (path, pi) {
      var pts = [];
      path.nodes.forEach(function (n) {
        var v = self.resolveNode(n);
        if (v) pts.push(v);
      });
      if (pts.length < 2) return;
      var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
      var color = colors[path.color] || colors.ev;

      // glow tube
      var tubeGeo2 = new THREE.TubeGeometry(curve, 44, 0.011, 6, false);
      var tubeMat = new THREE.MeshBasicMaterial({
        color: color, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending,
        depthWrite: false, toneMapped: false
      });
      var tubeMesh = new THREE.Mesh(tubeGeo2, tubeMat);
      tubeMesh.renderOrder = 6;
      tubeMat.userData.base = 0.16;
      self.flowGroup.add(tubeMesh);

      // particles
      var count = 22;
      var positions = new Float32Array(count * 3);
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      var mat = new THREE.PointsMaterial({
        color: color, size: 0.085, map: self._sprite, transparent: true, opacity: 0.92,
        blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false
      });
      mat.userData.base = 0.85;
      var points = new THREE.Points(geo, mat);
      points.renderOrder = 7;
      points.frustumCulled = false;
      self.flowGroup.add(points);

      // node markers
      pts.forEach(function (p, idx) {
        if (idx === 0 || idx === pts.length - 1) {
          var dotMat = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
          dotMat.userData.base = 0.85;
          var dot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), dotMat);
          dot.position.copy(p);
          dot.renderOrder = 7;
          self.flowGroup.add(dot);
        }
      });

      self._flows.push({
        curve: curve, points: points, geo: geo, count: count,
        speed: (path.speed || 1) * 0.14, offset: pi * 0.17, phase: Math.random()
      });
    });
  };

  Studio.prototype.resolveNode = function (node) {
    var entry = this.parts[node.part];
    var obj = entry ? entry.group : (this.anchors[node.part] ? this.anchors[node.part] : null);
    if (!obj) return null;
    var v = new THREE.Vector3(node.at[0], node.at[1], node.at[2]);
    obj.updateWorldMatrix(true, false);
    return obj.localToWorld(v);
  };

  Studio.prototype.updateFlow = function (dt) {
    if (!this._flows) return;
    var fade = 1 - 0.82 * clamp(this.explodeValue * 2.2, 0, 1);
    this._flowFade = fade;
    var arr = this._flows;
    for (var i = 0; i < arr.length; i++) {
      var fl = arr[i];
      var pos = fl.geo.attributes.position;
      for (var k = 0; k < fl.count; k++) {
        var t = ((k / fl.count) + (this.time * fl.speed) + fl.phase) % 1;
        var p = fl.curve.getPoint(t);
        pos.setXYZ(k, p.x, p.y, p.z);
      }
      pos.needsUpdate = true;
    }
    if (this.flowGroup) {
      var pulse = 0.85 + 0.15 * Math.sin(this.time * 2.2);
      this.flowGroup.children.forEach(function (o) {
        if (o.material && o.material.userData && o.material.userData.base !== undefined) {
          o.material.opacity = o.material.userData.base * fade * (o.material.blending === THREE.AdditiveBlending ? pulse : 1);
        }
      });
    }
  };

  /* ============================== CONTROLS =============================== */
  Studio.prototype._initControls = function () {
    var self = this;
    var dragging = false, lastX = 0, lastY = 0, pointers = {}, pinch = 0;

    this.canvas.addEventListener('pointerdown', function (e) {
      self.canvas.setPointerCapture && self.canvas.setPointerCapture(e.pointerId);
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pointers).length === 2) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      self.pointerDownAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    });

    this.canvas.addEventListener('pointermove', function (e) {
      if (pointers[e.pointerId]) { pointers[e.pointerId].x = e.clientX; pointers[e.pointerId].y = e.clientY; }
      var ids = Object.keys(pointers);
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) {
          var ratio = pinch / Math.max(d, 1);
          if (self.walking) {
            // no zoom while walking
          } else {
            self.cam.gRadius = clamp(self.cam.gRadius * clamp(ratio, 0.9, 1.1), 1.6, 34);
          }
        }
        pinch = d;
        return;
      }
      if (!dragging) {
        if (e.pointerType === 'mouse' && !self.walking) {
          var now = performance.now();
          if (now - (self._hoverT || 0) > 60) {
            self._hoverT = now;
            self.setHover(self.pick(e.clientX, e.clientY));
          }
        }
        return;
      }
      if (self.hovered) self.setHover(null);
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      if (self.walking) {
        self.walk.yaw -= dx * 0.0045;
        self.walk.pitch = clamp(self.walk.pitch - dy * 0.0035, -1.2, 1.1);
      } else {
        self.cam.gTheta -= dx * 0.0062;
        self.cam.gPhi = clamp(self.cam.gPhi - dy * 0.0048, 0.08, 1.52);
      }
    });

    function endPointer(e) {
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) pinch = 0;
      if (Object.keys(pointers).length === 0) dragging = false;
    }
    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);

    this.canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (self.walking) return;
      self.cam.gRadius = clamp(self.cam.gRadius * (1 + e.deltaY * 0.0011), 1.6, 34);
    }, { passive: false });

    window.addEventListener('keydown', function (e) {
      if (!self.walking) return;
      var k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].indexOf(k) >= 0) {
        self.walk.keys[k] = true;
        if (k.indexOf('arrow') === 0) e.preventDefault();
      }
    });
    window.addEventListener('keyup', function (e) {
      self.walk.keys[e.key.toLowerCase()] = false;
      if (e.key === 'Shift') self.walk.keys.shift = false;
    });
    window.addEventListener('blur', function () { self.walk.keys = {}; });

    this.canvas.addEventListener('dblclick', function (e) {
      if (self.walking) return;
      var hit = self.pick(e.clientX, e.clientY);
      if (hit && hit.indexOf('bay:') !== 0) self.selectPart(hit);
    });
  };

  Studio.prototype.pick = function (cx, cy) {
    var rect = this.canvas.getBoundingClientRect();
    var nx = ((cx - rect.left) / rect.width) * 2 - 1;
    var ny = -((cy - rect.top) / rect.height) * 2 + 1;
    this._ray = this._ray || new THREE.Raycaster();
    this._ray.setFromCamera({ x: nx, y: ny }, this.camera);
    var roots = [];
    var self = this;
    D.bayOrder.forEach(function (bayId) {
      var b = self.bays[bayId];
      if (b && b.modelRoot && b.modelRoot.visible) roots.push(b.modelRoot);
    });
    var hits = this._ray.intersectObjects(roots, true);
    for (var i = 0; i < hits.length; i++) {
      var o = hits[i].object;
      while (o && !o.userData.partId) o = o.parent;
      if (o && o.userData.partId) return o.userData.partId;
    }
    // 부품이 없으면 베이 패드 클릭으로 그 구동계를 선택한다
    var padRoots = [];
    D.bayOrder.forEach(function (bayId) {
      var b = self.bays[bayId];
      if (b && b.group.visible) padRoots.push(b.group);
    });
    var padHits = this._ray.intersectObjects(padRoots, true);
    for (var j = 0; j < padHits.length; j++) {
      var q = padHits[j].object;
      while (q && !q.userData.bayId) q = q.parent;
      if (q && q.userData.bayId) return 'bay:' + q.userData.bayId;
    }
    return null;
  };

  Studio.prototype.setAutoRotate = function (on) { this.autoRotate = !!on; };

  /* ===================== 실사(리터치) GLB 모델 레이어 ===================== */
  Studio.prototype.modelMaterials = function (kind) {
    var cache = this._modelMats || (this._modelMats = {});
    if (cache[kind]) return cache[kind];
    var mat;
    switch (kind) {
      case 'engine':
        mat = new THREE.MeshStandardMaterial({ color: 0x4a525b, metalness: 0.8, roughness: 0.58, envMapIntensity: 0.7 });
        break;
      case 'motor':
        mat = new THREE.MeshStandardMaterial({ color: 0x99a3ad, metalness: 0.95, roughness: 0.4, envMapIntensity: 0.85 });
        break;
      case 'trans':
        mat = new THREE.MeshStandardMaterial({ color: 0x646d76, metalness: 0.85, roughness: 0.47, envMapIntensity: 0.75 });
        break;
      case 'radiator':
        mat = new THREE.MeshStandardMaterial({ color: 0x515a63, metalness: 0.78, roughness: 0.55, envMapIntensity: 0.65 });
        break;
      case 'battery':
        mat = new THREE.MeshStandardMaterial({ color: 0x323c46, metalness: 0.4, roughness: 0.64, envMapIntensity: 0.5 });
        break;
      default:
        mat = new THREE.MeshStandardMaterial({ color: 0x5f6870, metalness: 0.9, roughness: 0.48 });
    }
    mat.color.convertSRGBToLinear();   // 화면에서 지정한 색 그대로 보이도록
    cache[kind] = mat;
    return mat;
  };

  Studio.prototype.modelBodyMaterials = function (bayId) {
    var tint = (D.bays[bayId] && D.bays[bayId].color) || 0x45e0ff;
    var cache = this._bodyMats || (this._bodyMats = {});
    if (cache[bayId]) return cache[bayId];
    var set = cache[bayId] = {
      shell: new THREE.MeshPhysicalMaterial({
        color: tint, metalness: 0.0, roughness: 0.35, transparent: true, opacity: 0.055,
        side: THREE.FrontSide, depthWrite: false, envMapIntensity: 0.35
      }),
      wire: new THREE.LineBasicMaterial({ color: tint, transparent: true, opacity: 0.24, depthWrite: false }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x0f2430, metalness: 0.2, roughness: 0.06, transparent: true, opacity: 0.16,
        depthWrite: false, side: THREE.DoubleSide
      }),
      trim: new THREE.MeshStandardMaterial({ color: 0x1b222a, metalness: 0.7, roughness: 0.5, transparent: true, opacity: 0.45, depthWrite: false })
    };
    return set;
  };

  /* 반투명 차체: 다섯 베이 모두 같은 형태(베이 색 고스트 + 와이어 외곽선).
     가솔린/PHEV/FCEV 차체(GLB)는 전장 4.65m로 정규화하고 길이축을 베이 방향(z)에 맞춘다. */
  Studio.prototype.buildBodyShells = function () {
    var self = this;
    this.bodyShells = {};
    if (!window.STUDIO_MODELS || !THREE.GLTFLoader) return;
    D.bayOrder.forEach(function (bayId) {
      var spec = window.STUDIO_MODELS.bodies[bayId];
      var bayRoot = self.bays[bayId] && self.bays[bayId].modelRoot;
      if (!spec || !bayRoot) return;
      window.STUDIO_MODELS.load(spec.file, function (obj) {
        var box = new THREE.Box3().setFromObject(obj);
        var size = box.getSize(new THREE.Vector3());
        var center = box.getCenter(new THREE.Vector3());
        var holder = new THREE.Group();
        holder.name = 'body-' + bayId;
        if (spec.normalize) {
          var k = 4.65 / Math.max(size.x, size.z);
          obj.scale.setScalar(k);
          obj.position.set(-center.x * k, -box.min.y * k, -center.z * k);
          // 차체 길이축이 x면 90도 돌려 베이 길이축(z)과 맞춘다
          holder.rotation.y = (size.x > size.z ? PI / 2 : 0) + (spec.rot || 0);
        } else {
          obj.position.set(-center.x, -box.min.y, -center.z);
          holder.rotation.y = spec.rot || 0;
          holder.scale.setScalar(spec.scale || 1);
        }
        obj.traverse(function (o) {
          if (!o.isMesh) return;
          var n = (o.name || '').toLowerCase();
          var mats = self.modelBodyMaterials(bayId);
          var drop = (spec.hide && spec.hide.test(n)) || /wheel|tire|tyre/.test(n);
          if (drop) { o.visible = false; return; }
          o.material = /window|glass|windshield|light/.test(n) ? mats.glass : mats.shell;
          o.castShadow = false; o.receiveShadow = false;
          o.renderOrder = 3;
          o.raycast = function () {};          // 차체가 내부 부품 클릭을 가리지 않게
          var edges = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 42), mats.wire);
          edges.renderOrder = 4;
          edges.raycast = function () {};
          o.add(edges);
        });
        holder.position.set(spec.offset ? spec.offset[0] : 0, spec.offset ? spec.offset[1] : 0, spec.offset ? spec.offset[2] : 0);
        holder.add(obj);
        holder.visible = self.bodyShellOn !== false;
        bayRoot.add(holder);
        self.renderer.shadowMap.needsUpdate = true;
        self.bodyShells[bayId] = holder;
        if (self.labels && self.labels.refresh) self.labels.refresh();
      }, function () { /* 모델이 없으면 차체 없이 동작 */ });
    });
  };

  Studio.prototype.setBodyShell = function (on) {
    this.bodyShellOn = !!on;
    var shells = this.bodyShells || {};
    Object.keys(shells).forEach(function (k) { shells[k].visible = !!on; });
    this.renderer.shadowMap.needsUpdate = true;
  };

  Studio.prototype.loadRealModels = function () {
    var self = this;
    this.modelParts = {};
    if (!window.STUDIO_MODELS || !THREE.GLTFLoader) { this.realModelReady = false; return; }
    var on = this.realModelsOn !== false;
    Object.keys(window.STUDIO_MODELS.parts).forEach(function (partId) {
      var entry = self.parts[partId];
      if (!entry) return;
      var list = window.STUDIO_MODELS.parts[partId];
      var holder = new THREE.Group();
      holder.name = 'glb-' + partId;
      holder.visible = on;
      entry.group.add(holder);
      self.modelParts[partId] = { holder: holder, proc: null };
      var ready = 0;
      list.forEach(function (spec) {
        window.STUDIO_MODELS.load(spec.file, function (obj) {
          var box = new THREE.Box3().setFromObject(obj);
          var center = box.getCenter(new THREE.Vector3());
          obj.position.set(-center.x, -box.min.y, -center.z);
          var mat = self.modelMaterials(spec.kind);
          obj.traverse(function (o) {
            if (!o.isMesh) return;
            o.material = mat;
            o.castShadow = true; o.receiveShadow = true;
            o.userData.partId = partId;
          });
          var slot = new THREE.Group();
          slot.rotation.y = spec.rot || 0;
          slot.scale.setScalar(spec.scale || 1);
          slot.position.set(spec.offset[0], spec.offset[1], spec.offset[2]);
          slot.add(obj);
          holder.add(slot);
          ready++;
          if (ready === list.length) self._swapPartToModel(partId, on);
        }, function () { /* 실패 시 기존 절차 모델 유지 */ });
      });
    });
  };

  Studio.prototype._swapPartToModel = function (partId, on) {
    var rec = this.modelParts && this.modelParts[partId];
    var entry = this.parts[partId];
    if (!rec || !entry) return;
    if (!rec.proc) {
      rec.proc = [];
      entry.group.children.forEach(function (c) {
        if (c === rec.holder) return;
        rec.proc.push({ o: c, v: c.visible });
      });
    }
    rec.proc.forEach(function (r) { r.o.visible = r.v && !on; });
    rec.holder.visible = !!on;
    this.renderer.shadowMap.needsUpdate = true;
    this.realModelReady = true;
    if (this.selected === partId) this._applyHighlight(partId, 'select');
    else if (this.hovered === partId) this._applyHighlight(partId, 'hover');
  };

  Studio.prototype.setRealModels = function (on) {
    this.realModelsOn = !!on;
    var self = this;
    Object.keys(this.modelParts || {}).forEach(function (id) {
      var rec = self.modelParts[id];
      if (rec.proc && rec.holder.children.length) self._swapPartToModel(id, self.realModelsOn);
    });
  };

  /* =============================== WALK ================================== */
  Studio.prototype.enterWalk = function () {
    if (this.walking) return;
    this.walking = true;
    this.walk.saved = {
      target: this.cam.goal.clone(), theta: this.cam.gTheta,
      phi: this.cam.gPhi, radius: this.cam.gRadius
    };
    // 활성 베이 정면에서 시작
    var lookX = D.bays[this.mode] ? D.bays[this.mode].x : 0;
    var portrait = window.innerWidth / Math.max(window.innerHeight, 1) < 0.95;
    this.walk.pos.set(lookX, 1.62, portrait ? 4.4 : 5.0);
    this.walk.yaw = PI;
    this.walk.pitch = -0.04;
    this.camera.fov = portrait ? 56 : 46;
    this.camera.updateProjectionMatrix();
    this.walk.keys = {};
    this.walk.vel.set(0, 0, 0);
  };

  Studio.prototype.exitWalk = function () {
    if (!this.walking) return;
    this.walking = false;
    var s = this.walk.saved;
    if (s) {
      this.cam.goal.copy(s.target);
      this.cam.gTheta = s.theta; this.cam.gPhi = s.phi; this.cam.gRadius = s.radius;
    }
    this.camera.fov = 42;
    this.camera.updateProjectionMatrix();
  };

  Studio.prototype.setWalkVector = function (x, y) {
    this.walk.vector.x = clamp(x, -1, 1);
    this.walk.vector.y = clamp(y, -1, 1);
  };

  Studio.prototype.updateWalk = function (dt) {
    var w = this.walk;
    var fwd = (w.keys.w || w.keys.arrowup ? 1 : 0) - (w.keys.s || w.keys.arrowdown ? 1 : 0);
    var strafe = (w.keys.d || w.keys.arrowright ? 1 : 0) - (w.keys.a || w.keys.arrowleft ? 1 : 0);
    fwd += -w.vector.y;
    strafe += w.vector.x;
    var speed = w.keys.shift ? 4.4 : 2.2;
    var len = Math.hypot(fwd, strafe);
    var vx = 0, vz = 0;
    if (len > 0.01) {
      fwd /= Math.max(len, 1); strafe /= Math.max(len, 1);
      var sinY = Math.sin(w.yaw), cosY = Math.cos(w.yaw);
      vx = (sinY * fwd + cosY * strafe) * speed;
      vz = (cosY * fwd - sinY * strafe) * speed;
    }
    w.vel.x = damp(w.vel.x, vx, 9, dt);
    w.vel.z = damp(w.vel.z, vz, 9, dt);
    w.pos.x += w.vel.x * dt;
    w.pos.z += w.vel.z * dt;

    // 경계
    var bx = clamp(w.pos.x, -12.5, 12.5);
    var bz = clamp(w.pos.z, -6.4, 8.6);
    w.pos.x = bx; w.pos.z = bz;

    // 플랫폼 충돌 (원형)
    D.bayOrder.forEach(function (id) {
      var c = D.bays[id];
      var dx = w.pos.x - c.x, dz = w.pos.z - c.z;
      var d = Math.hypot(dx, dz);
      var minD = 2.55;
      if (d < minD && d > 0.0001) {
        w.pos.x = c.x + dx / d * minD;
        w.pos.z = c.z + dz / d * minD;
      }
    });

    var moving = Math.hypot(w.vel.x, w.vel.z);
    var bob = Math.sin(this.time * 8.4) * 0.012 * clamp(moving / 2, 0, 1);
    this.camera.position.set(w.pos.x, 1.62 + bob, w.pos.z);
    var dir = new THREE.Vector3(Math.sin(w.yaw) * Math.cos(w.pitch), Math.sin(w.pitch), Math.cos(w.yaw) * Math.cos(w.pitch));
    this.camera.lookAt(this.camera.position.clone().add(dir));
  };

  /* =============================== LOOP ================================= */
  Studio.prototype.start = function () {
    var self = this;
    this.clock = new THREE.Clock();
    function frame() {
      requestAnimationFrame(frame);
      if (document.hidden) { self.clock.getDelta(); return; }
      var dt = Math.min(self.clock.getDelta(), 0.05);
      self.time += dt;
      self.update(dt);
      self.renderer.render(self.scene, self.camera);
      self._frames++;
      self._fpsT += dt;
      if (self._fpsT > 0.5) {
        self.fps = self._frames / self._fpsT;
        self._frames = 0; self._fpsT = 0;
      }
    }
    frame();
  };

  Studio.prototype.update = function (dt) {
    if (this.walking) {
      this.updateWalk(dt);
    } else {
      if (this.autoRotate) this.cam.gTheta += dt * 0.09;
      var c = this.cam;
      c.target.x = damp(c.target.x, c.goal.x, 7, dt);
      c.target.y = damp(c.target.y, c.goal.y, 7, dt);
      c.target.z = damp(c.target.z, c.goal.z, 7, dt);
      c.theta = damp(c.theta, c.gTheta, 7, dt);
      c.phi = damp(c.phi, c.gPhi, 7, dt);
      c.radius = damp(c.radius, c.gRadius, 6.5, dt);
      var sp = Math.sin(c.phi), cp = Math.cos(c.phi);
      this.camera.position.set(
        c.target.x + c.radius * sp * Math.sin(c.theta),
        c.target.y + c.radius * cp,
        c.target.z + c.radius * sp * Math.cos(c.theta)
      );
      this.camera.lookAt(c.target);
      var ins = this.insets;
      if (ins && (ins.l || ins.r || ins.t || ins.b)) {
        var look = new THREE.Vector3();
        this.camera.getWorldDirection(look);
        var right = new THREE.Vector3().crossVectors(look, this.camera.up).normalize();
        var upv = new THREE.Vector3().crossVectors(right, look).normalize();
        var wpp = 2 * c.radius * Math.tan(this.camera.fov * PI / 360) / Math.max(this.camera.view ? this.camera.view.height : window.innerHeight, 1);
        var sX = (ins.l - ins.r) * 0.5 * wpp;
        var sY = (ins.b - ins.t) * 0.5 * wpp;
        this.camera.position.addScaledVector(right, -sX).addScaledVector(upv, -sY);
        var tgt = c.target.clone().addScaledVector(right, -sX).addScaledVector(upv, -sY);
        this.camera.lookAt(tgt);
      }
    }

    this.explodeValue = damp(this.explodeValue, this.explodeTarget, 8, dt);
    if (Math.abs(this.explodeValue - this.explodeTarget) < 0.0004) this.explodeValue = this.explodeTarget;
    this.applyExplode();

    if (this._flowDirty && this.time - (this._lastFlowBuild || 0) > 0.085) {
      this._flowDirty = false;
      this.rebuildFlow();
    }
    this.updateFlow(dt);

    if (this.helper && this.helper.visible) {
      this.helper.material.opacity = 0.55 + 0.25 * Math.sin(this.time * 3.4);
    }
    if (this.selected && this._hlPulseMats.length) {
      var hp = 0.82 + 0.18 * Math.sin(this.time * 3.4);
      for (var hi = 0; hi < this._hlPulseMats.length; hi++) {
        var hm = this._hlPulseMats[hi];
        hm.emissiveIntensity = hm.userData.hlBase * hp;
      }
    }
    if (this.truss) this.truss.visible = this.camera.position.y < 7.3;
  };

  Studio.prototype.resize = function (w, h) {
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.cam.gRadius *= 1;
    this.camGoal(this.cam.goal.x, this.cam.goal.y, this.cam.gTheta, this.cam.gPhi,
      this.mode === 'compare' ? 17.5 * Math.min(this.aspectMul(), 1.5) : 8.6 * this.aspectMul(), false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
  };

  /* =============================== API ================================== */
  Studio.prototype.project = function (v) {
    var p = v.clone().project(this.camera);
    var w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    return {
      x: (p.x * 0.5 + 0.5) * w,
      y: (-p.y * 0.5 + 0.5) * h,
      visible: p.z < 1 && p.z > -1
    };
  };

  Studio.prototype.labelPoints = function () {
    var self = this;
    var out = [];
    Object.keys(this.parts).forEach(function (id) {
      var p = self.parts[id];
      if (!p.group.visible) return;
      if (!self.isBayVisible(p.bay)) return;
      var box = new THREE.Box3().setFromObject(p.group);
      var c = box.getCenter(new THREE.Vector3());
      var top = box.max.y;
      var v = new THREE.Vector3(c.x, top + 0.42, c.z);
      var s = self.project(v);
      // 카메라 뒤/화면 밖
      if (!s.visible || s.x < -80 || s.x > self.canvas.clientWidth + 80 || s.y < -40 || s.y > self.canvas.clientHeight + 40) return;
      out.push({ id: id, x: s.x, y: s.y, bay: p.bay, selected: self.selected === id, name: p.name });
    });
    return out;
  };

  Studio.prototype.stats = function () {
    var info = this.renderer.info;
    return {
      fps: Math.round(this.fps),
      triangles: info.render.triangles,
      calls: info.render.calls,
      programs: info.programs ? info.programs.length : 0,
      geometries: info.memory.geometries,
      textures: info.memory.textures,
      mode: this.mode,
      explode: Math.round(this.explodeValue * 100),
      flow: this.flowId,
      selected: this.selected,
      walking: this.walking,
      walk: { x: +this.walk.pos.x.toFixed(2), z: +this.walk.pos.z.toFixed(2), yaw: +this.walk.yaw.toFixed(2) },
      camera: { x: +this.camera.position.x.toFixed(2), y: +this.camera.position.y.toFixed(2), z: +this.camera.position.z.toFixed(2) }
    };
  };

  Studio.prototype.snapshot = function () {
    this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL('image/png');
  };

  window.STUDIO3D = {
    create: function (canvas) { return new Studio(canvas); }
  };
})();
